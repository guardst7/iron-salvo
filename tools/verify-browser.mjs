import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const evidence = join(root, 'evidence', 'northwest-settlements');
const browserPath = process.env.IRON_SALVO_CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium',
].find(existsSync);
assert(browserPath, 'Set IRON_SALVO_CHROME to a local Chromium browser executable.');

async function until(check, description, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const result = await check();
    if (result) return result;
    await delay(50);
  }
  throw new Error(`Timed out waiting for ${description}`);
}

async function connect(url, onEvent) {
  const socket = new WebSocket(url);
  const pending = new Map();
  let sequence = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (!message.id) {
      onEvent(message);
      return;
    }
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(Error(`${request.method}: ${message.error.message}`));
    else request.resolve(message.result);
  });
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  return {
    send(method, params = {}) {
      const id = ++sequence;
      let timeout;
      return new Promise((resolve, reject) => {
        pending.set(id, { method, resolve, reject });
        timeout = setTimeout(() => { pending.delete(id); reject(Error(`Chromium did not respond: ${method}`)); }, 150000);
        socket.send(JSON.stringify({ id, method, params }));
      }).finally(() => clearTimeout(timeout));
    },
    close: () => socket.close(),
  };
}

const profile = await mkdtemp(join(root, '.browser-verification-'));
const log = [];
const errors = [];
const observations = {};
let stage = 'browser launch';
const browser = spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking',
  '--no-sandbox',
  '--disable-crash-reporter', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
browser.stderr.on('data', data => log.push(data.toString()));
let cdp;

try {
  const activePort = join(profile, 'DevToolsActivePort');
  await until(() => existsSync(activePort), 'Chromium debugging port');
  const port = (await readFile(activePort, 'utf8')).split('\n')[0].trim();
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(15000) })).json();
  const page = targets.find(target => target.type === 'page');
  cdp = await connect(page.webSocketDebuggerUrl, message => {
    const { method, params } = message;
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      errors.push(params.args.map(value => value.description || value.value).join(' '));
    }
    if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(params.entry.text);
  });
  const { send } = cdp;
  const evaluate = async (expression, awaitPromise = false) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
    if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  const snapshot = () => evaluate('window.ironSalvoVerification?.()');
  const environment = () => evaluate('window.ironSalvoEnvironmentVerification?.()');
  const wrap = n => Math.atan2(Math.sin(n), Math.cos(n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const key = (letter, down) => send('Input.dispatchKeyEvent', {
    type: down ? 'keyDown' : 'keyUp', code: `Key${letter.toUpperCase()}`, key: letter,
    windowsVirtualKeyCode: letter.toUpperCase().charCodeAt(0),
  });
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 });
  const camera = async mode => {
    await evaluate(`document.querySelector('#camera').value = '${mode}'`);
    return until(async () => {
      const state = await snapshot();
      const expected = mode === 'hull' ? -state.tank.heading : 0;
      return state.camera.mode === mode && Math.abs(state.camera.angle - expected) < .001 && state;
    }, `${mode} camera transform`);
  };
  const layout = (width, height, mobile) => send('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: mobile ? 2 : 1, mobile,
    screenOrientation: { type: width < height ? 'portraitPrimary' : 'landscapePrimary', angle: width < height ? 0 : 90 },
  });
  const screenshot = async name => {
    const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    await writeFile(join(evidence, `${name}.png`), Buffer.from(data, 'base64'));
  };
  const touch = (type, touchPoints) => send('Input.dispatchTouchEvent', { type, touchPoints });
  const point = (id, x, y) => ({ id, x, y });
  const center = id => evaluate(`(() => { const r = document.querySelector('#${id}').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}; })()`);
  const still = () => until(async () => {
    const state = await snapshot();
    return state.tank.speed === 0 && state;
  }, 'stopped tank');

  await mkdir(evidence, { recursive: true });
  stage = 'battlefield startup';
  await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable'].map(method => send(method)));
  await layout(1280, 800, false);
  const navigationStarted = performance.now();
  await send('Page.navigate', { url: new URL('../index.html?verify', import.meta.url).href });
  const start = await until(async () => {
    assert.deepEqual(errors, [], 'Page reported an error during startup');
    return snapshot();
  }, 'battlefield startup', 150000);
  assert.equal(start.map.id, 'river-farms');
  assert.deepEqual([start.map.left, start.map.top, start.map.width, start.map.height], [-3400, -2800, 13000, 10000]);
  assert.deepEqual([start.tank.x, start.tank.y], [1100, 930]);
  assert(start.terrain.buffered, 'surrounding chunks ready before the first playable frame');
  assert.equal(start.terrain.visibleMisses, 0);
  const northEnvironment = await environment();
  assert.deepEqual(northEnvironment.roadClearance.overlaps, []);
  assert.deepEqual(northEnvironment.roadClearance.blockedAuthored, [], 'Authored scenery blocks a road or path');
  assert.equal(northEnvironment.roadClearance.buildingTypes.length, 15);
  console.log(`Battlefield ready in ${Math.round(performance.now() - navigationStarted)} ms; application startup ${Math.round(start.startupMs)} ms.`);
  observations.browser = await evaluate('navigator.userAgent');
  observations.start = start;
  assert.equal(start.camera.mode, 'north');
  assert.equal(start.camera.angle, 0);
  assert.equal(northEnvironment.bridge.angle, 0);
  assert(northEnvironment.buildings.length > 0 && northEnvironment.buildings.every(angle => angle === 0));
  assert(northEnvironment.trees.length > 0 && northEnvironment.trees.every(angle => angle === 0));
  assert(northEnvironment.approaches.every(entrance => entrance.onRoad));
  await screenshot('desktop-north');
  stage = 'desktop movement and pivot';

  await key('w', true);
  const forward = await until(async () => {
    const state = await snapshot();
    return distance(state.tank, start.tank) > 112 && state;
  }, 'forward displacement');
  await key('w', false);
  const forwardStopped = await still();
  const progress = (from, to) => (to.x - from.x) * Math.sin(from.heading) - (to.y - from.y) * Math.cos(from.heading);
  assert(progress(start.tank, forward.tank) > 112);
  assert(distance(start.fixedWorldPoint, forward.fixedWorldPoint) > 80, 'defined landmark scrolled');

  await key('s', true);
  const reverse = await until(async () => {
    const state = await snapshot();
    return distance(state.tank, forwardStopped.tank) > 55 && state;
  }, 'reverse displacement');
  await key('s', false);
  const stopped = await still();
  assert(progress(forwardStopped.tank, reverse.tank) < -55);
  observations.movement = { forward: forward.tank, reverse: reverse.tank, forwardFrom: start.tank, reverseFrom: forwardStopped.tank,
    forwardDistance: distance(start.tank, forward.tank), reverseDistance: distance(forwardStopped.tank, reverse.tank),
    landmarkScroll: distance(start.fixedWorldPoint, forward.fixedWorldPoint) };

  let last = stopped.tank.heading;
  let total = 0;
  let largest = 0;
  let steps = 0;
  await key('d', true);
  const rotated = await until(async () => {
    const state = await snapshot();
    const step = wrap(state.tank.heading - last);
    assert(step >= -.002 && step < .75, `unexpected change in sampled hull angle: ${step}`);
    total += step;
    largest = Math.max(largest, step);
    last = state.tank.heading;
    steps++;
    return total > 2 * Math.PI + .25 && state;
  }, 'continuous full hull turn');
  await key('d', false);
  assert(distance(stopped.tank, rotated.tank) < .01, 'pivot did not translate the tank');
  assert(Math.abs(wrap(rotated.tank.turret - stopped.tank.turret)) < .001, 'relative turret persists while hull turns');
  observations.pivot = { radians: total, largestSampledStep: largest, samples: steps, displacement: distance(stopped.tank, rotated.tank) };

  stage = 'camera, aim and bridge approach';
  const beforeCamera = await snapshot();
  const hullView = await camera('hull');
  assert.deepEqual(hullView.tank, beforeCamera.tank);
  assert(Math.abs(hullView.hullTip.x - hullView.tankScreen.x) < .01 && hullView.hullTip.y < hullView.tankScreen.y - 40);
  const [aimX, aimY] = [hullView.tankScreen.x + 166, hullView.tankScreen.y - 130];
  await mouse('mouseMoved', aimX, aimY);
  const aimed = await until(async () => {
    const state = await snapshot();
    return Math.abs(wrap(state.tank.turret - Math.atan2(166, 130))) < .035 && state;
  }, 'world-relative mouse aim projected into hull-up screen');
  assert.equal(aimed.tank.heading, hullView.tank.heading);
  assert.equal(aimed.camera.angle, hullView.camera.angle);
  await mouse('mousePressed', aimX, aimY);
  await mouse('mouseReleased', aimX, aimY);
  const shot = await snapshot();
  assert.equal(shot.shotCount, 1);
  assert(Math.abs(wrap(shot.lastShot.angle - shot.lastShot.heading - shot.lastShot.turret)) < .001);
  observations.camera = { northAngle: start.camera.angle, hullAngle: hullView.camera.angle,
    hullHeading: hullView.tank.heading, hullTip: hullView.hullTip, tankScreen: hullView.tankScreen, unchangedTank: true };
  observations.aim = { relativeTurret: aimed.tank.turret, expectedRelativeTurret: Math.atan2(166, 130), ...shot.lastShot };

  // Move right towards the bridge, then frame the crossing at a different position and heading.
  await key('d', true);
  await until(async () => (await snapshot()).tank.heading > 1.47, 'heading east');
  await key('d', false);
  const approach = await snapshot();
  await key('w', true);
  await until(async () => (await snapshot()).tank.x > approach.tank.x + 212, 'crossing approach');
  await key('w', false);
  const crossing = await still();
  await delay(250);
  await screenshot('desktop-hull');
  observations.crossing = crossing.tank;
  await camera('north');

  stage = 'driving through the former playable limits';
  await key('w', true);
  const beyondEast = await until(async () => {
    const state = await snapshot();
    return state.tank.x > 3570 && state;
  }, 'full-speed drive to the east hamlet', 30000);
  await key('w', false);
  await still();
  await key('d', true);
  await until(async () => {
    const { heading } = (await snapshot()).tank;
    return heading > 3.04 || heading < -3.04;
  }, 'heading south');
  await key('d', false);
  // Stop near the hamlet's main street before continuing down the connecting road.
  if ((await snapshot()).tank.y < 798) {
    await key('w', true);
    await until(async () => (await snapshot()).tank.y > 798, 'hamlet main street');
    await key('w', false);
  }
  const hamlet = await still();
  await screenshot('east-hamlet');
  await key('w', true);
  const beyondSouth = await until(async () => {
    const state = await snapshot();
    return state.tank.y > 2220 && state;
  }, 'full-speed drive beyond the old southern boundary', 30000);
  await key('w', false);
  const south = await still();
  assert.equal(south.terrain.visibleMisses, 0);
  assert(south.terrain.evictions > 0 && south.terrain.backgroundBuilds > 0);
  await screenshot('south-road');
  observations.expansion = {
    east: beyondEast.tank, south: beyondSouth.tank, eastStop: hamlet.tank,
    previousMap: { width: 2380, height: 1730 }, terrain: south.terrain,
  };

  stage = 'mobile gestures and orientation';
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await layout(414, 860, true);
  const portrait = await until(async () => {
    const state = await snapshot();
    return state.view.width === 414 && state.view.height === 860 && state;
  }, 'portrait viewport');
  assert.deepEqual(portrait.tank, (await snapshot()).tank);
  assert.equal(portrait.canvas.height, 1720);
  const [drive, aim] = await Promise.all([center('drive'), center('aim')]);
  assert(drive.w > 80 && aim.w > 80);
  assert(drive.y > 730 && aim.y > 730);
  await screenshot('mobile-portrait');

  await touch('touchStart', [point(1, drive.x, drive.y)]);
  await touch('touchStart', [point(1, drive.x, drive.y), point(2, aim.x, aim.y)]);
  await touch('touchMove', [point(1, drive.x + 11, drive.y - 27), point(2, aim.x - 29, aim.y - 13)]);
  const touchMoved = await until(async () => {
    const state = await snapshot();
    return distance(portrait.tank, state.tank) > 45 && Math.abs(wrap(state.tank.turret - portrait.tank.turret)) > .4 && state;
  }, 'simultaneous touch drive and turret aim');
  await touch('touchEnd', []);
  const touchStopped = await still();
  assert.equal(touchStopped.shotCount, portrait.shotCount, 'aim drag did not fire');
  await touch('touchStart', [point(3, aim.x, aim.y)]);
  await touch('touchEnd', []);
  const tapped = await until(async () => {
    const state = await snapshot();
    return state.shotCount === portrait.shotCount + 1 && state;
  }, 'center tap fired exactly once');
  await touch('touchStart', [point(4, drive.x, drive.y)]);
  await touch('touchMove', [point(4, drive.x, drive.y - 34)]);
  await until(async () => (await snapshot()).tank.speed > 12, 'touch before cancellation');
  await touch('touchCancel', []);
  const beforeLandscape = await still();
  await layout(860, 414, true);
  const landscape = await until(async () => {
    const state = await snapshot();
    return state.view.width === 860 && state.view.height === 414 && state;
  }, 'landscape viewport');
  assert.deepEqual(landscape.tank, beforeLandscape.tank, 'orientation preserved simulation state');
  assert.equal(landscape.shotCount, tapped.shotCount);
  assert.equal(landscape.camera.mode, beforeLandscape.camera.mode);
  const hullLandscape = await camera('hull');
  assert.deepEqual(hullLandscape.tank, landscape.tank);
  assert((await center('aim')).y < 380);
  await screenshot('mobile-landscape');
  observations.mobile = { portrait: portrait.view, landscape: landscape.view, simultaneousDistance: distance(portrait.tank, touchMoved.tank),
    simultaneousTurretChange: wrap(touchMoved.tank.turret - portrait.tank.turret), firedOnTap: tapped.shotCount - portrait.shotCount,
    dragShots: touchStopped.shotCount - portrait.shotCount, cancelledDriveStopped: true, statePreservedOnResize: true };

  stage = 'environment at multiple camera and crossing angles';
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await layout(1280, 800, false);
  await send('Page.navigate', { url: new URL('../index.html?verify', import.meta.url).href });
  await until(snapshot, 'fresh north-up battlefield', 150000);
  const comparison = [];
  for (const [label, target] of [['hull-up-1', .64], ['hull-up-2', 2.02]]) {
    await key('d', true);
    await until(async () => (await snapshot()).tank.heading >= target, label);
    await key('d', false);
    const state = await camera('hull');
    const inspected = await environment();
    assert.deepEqual(inspected.buildings, northEnvironment.buildings);
    assert.deepEqual(inspected.trees, northEnvironment.trees);
    assert.deepEqual(state.tank.x, start.tank.x);
    assert.deepEqual(state.tank.y, start.tank.y);
    assert.equal(state.tank.turret, start.tank.turret);
    for (const name of ['house', 'bridge']) {
      const fixed = northEnvironment[name];
      const actual = inspected[name];
      assert.deepEqual([actual.x, actual.y, actual.angle], [fixed.x, fixed.y, fixed.angle]);
      assert.deepEqual(inspected.approaches, northEnvironment.approaches);
      for (const feature of ['axis', 'shadow']) {
        const vector = (prop, point) => Math.atan2(prop[point].y - prop.screen.y, prop[point].x - prop.screen.x);
        const change = wrap(vector(actual, feature) - vector(fixed, feature));
        assert(Math.abs(wrap(change - state.camera.angle)) < .001);
      }
    }
    comparison.push({ label, heading: state.tank.heading, cameraAngle: state.camera.angle, bridge: inspected.bridge, house: inspected.house });
    await screenshot(label);
  }

  await send('Page.navigate', { url: new URL('../index.html?verify&crossing=diagonal', import.meta.url).href });
  const diagonal = await until(async () => {
    const scene = await environment();
    return scene?.bridge.angle === .46 && scene;
  }, 'diagonal crossing');
  assert.equal((await snapshot()).camera.angle, 0);
  assert(diagonal.approaches.every(entrance => entrance.onRoad));
  assert.deepEqual(diagonal.buildings, northEnvironment.buildings);
  // The diagonal fixture changes the road footprint, which can clear different vegetation.
  assert(diagonal.trees.every(angle => angle === 0));
  assert.deepEqual(diagonal.roadClearance.overlaps, []);
  await screenshot('diagonal-crossing');
  observations.environment = { north: northEnvironment, comparison, diagonal };

  stage = 'rendering distant landmarks on the production battlefield';
  await send('Page.navigate', { url: new URL('../index.html?verify', import.meta.url).href });
  await until(async () => (await environment())?.bridge.angle === 0, 'original crossing map');
  // Survey distant locations in the real renderer. The driving checks above used only live input.
  observations.landmarkViews = [];
  for (const [name, x, y, heading] of [
    ['south-crossing', 2005, 4320, Math.PI / 2],
    ['southern-fields', 3590, 4465, Math.PI / 2],
    ['quarry', 6660, 3360, Math.PI / 2],
    ['woodland-outpost', 7680, 5390, -.7],
    ['west-farm', -2180, 762, -Math.PI / 2],
    ['north-village', -220, -1540, Math.PI / 2],
    ['northwest-cabin', -2890, -1570, -.3],
    ['north-crossing', 1510, -1640, Math.PI / 2],
  ]) {
    await evaluate(`Object.assign(tank, { x: ${x}, y: ${y}, heading: ${heading}, speed: 0 });
      Object.assign(camera, { x: ${x}, y: ${y} });
      new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));`, true);
    await until(async () => {
      const state = await snapshot();
      return state.tank.x === x && state.tank.y === y && state.terrain.buffered;
    }, `buffer near ${name}`);
    await screenshot(name);
    observations.landmarkViews.push({ name, x, y });
  }

  stage = 'driving across the former north and west boundaries';
  observations.northwestDrives = [];
  for (const [name, x, y, heading, reached] of [
    ['former-west-edge', 215, 1140, -Math.PI / 2, state => state.tank.x < -525],
    ['former-north-edge', 675, 205, 0, state => state.tank.y < -540],
  ]) {
    await evaluate(`Object.assign(tank, { x: ${x}, y: ${y}, heading: ${heading}, speed: 0 });
      Object.assign(camera, { x: ${x}, y: ${y} });
      new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));`, true);
    const departure = await until(async () => {
      const state = await snapshot();
      return state.tank.x === x && state.tank.y === y && state.terrain.buffered && state;
    }, `buffer before ${name}`);
    await key('w', true);
    const crossed = await until(async () => {
      const state = await snapshot();
      return reached(state) && state.tank.speed >= 155 && state;
    }, name);
    await key('w', false);
    await still();
    assert.equal(crossed.terrain.visibleMisses, departure.terrain.visibleMisses);
    observations.northwestDrives.push({ name, from: departure.tank, to: crossed.tank, visibleCacheMisses: 0 });
    await screenshot(name);
  }

  stage = 'large alternate battlefield and terrain cache';
  const alternate = {
    id: 'large-verification-map', width: 96000, height: 72000,
    spawns: [{ x: 1800, y: 1450, heading: Math.PI / 2, turret: .3 }],
    terrain: { seed: 8241 },
    road: { path: 'M -900 1450 L 96900 1450', bounds: [-900, 1400, 96900, 1500] },
    waterway: { path: 'M 2304 -900 L 2304 72900', bounds: [2190, -900, 2418, 72900] },
    bridge: { x: 2304, y: 1450, width: 243, height: 94, angle: 0 },
    objects: [['house', 2070, 1260, 129], ['conifer', 2220, 1518, 76], ['barn', 2475, 1610, 125]],
  };
  const injected = await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `globalThis.ironSalvoTestMaps = ${JSON.stringify([alternate])};`,
  });
  await send('Page.navigate', { url: new URL('../index.html?verify&map=large-verification-map', import.meta.url).href });
  const wideStart = await until(async () => {
    const state = await snapshot();
    return state?.map.id === alternate.id && state;
  }, 'large battlefield startup', 30000);
  assert.equal(wideStart.map.width, 96000);
  assert.equal(wideStart.map.height, 72000);
  assert.equal(wideStart.tank.x, alternate.spawns[0].x);
  assert(wideStart.terrain.buffered);
  // Measure live input while passing several chunk boundaries. A cold visible chunk
  // increments visibleMisses even when the renderer recovers it before paint.
  await key('w', true);
  await until(async () => {
    const state = await snapshot();
    return state.tank.x > wideStart.tank.x + 950 && state.tank.speed > 155;
  }, 'full-speed terrain streaming across chunk boundaries');
  await key('w', false);
  const wideForward = await still();
  assert(wideForward.terrain.backgroundBuilds > 0);
  assert(wideForward.terrain.evictions > 0);
  assert.equal(wideForward.terrain.visibleMisses, 0);
  await camera('hull');
  await key('d', true);
  await until(async () => (await snapshot()).tank.heading < -2.5, 'rapid hull-up camera rotation');
  await key('d', false);
  const reverseFrom = await snapshot();
  await key('s', true);
  await until(async () => distance((await snapshot()).tank, reverseFrom.tank) > 435, 'reverse across a chunk boundary');
  await key('s', false);
  const wideReverse = await still();
  assert.equal(wideReverse.terrain.visibleMisses, 0);
  const settled = await until(async () => {
    const state = await snapshot();
    return state.terrain.buffered && state;
  }, 'surrounding chunks replenished');
  assert.equal(settled.terrain.cachedChunks, settled.terrain.targetChunks);
  assert(settled.terrain.peakChunks <= Math.max(start.terrain.targetChunks, settled.terrain.targetChunks) + 10);
  await screenshot('large-map-hull-up');
  observations.streaming = {
    map: wideStart.map, spawn: wideStart.tank, forward: wideForward.tank,
    reverseFrom: reverseFrom.tank, reverse: wideReverse.tank,
    startup: wideStart.terrain, final: settled.terrain,
  };
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected.identifier });
  observations.pageErrors = errors;
  assert.deepEqual(errors, []);
  await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
  console.log('Browser acceptance checks passed. Evidence is in evidence/northwest-settlements/.');
} catch (error) {
  console.error(`Browser verification failed during ${stage}.`, error);
  if (errors.length) console.error('Page errors', errors);
  if (log.length) console.error(log.join('').slice(-2500));
  process.exitCode = 1;
} finally {
  cdp?.close();
  browser.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 160 }).catch(() => {});
}
