import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
const pwa = process.argv.includes('--pwa');
const hosted = process.argv.includes('--hosted');
const terrainResistance = process.argv.includes('--terrain-resistance');
const terrainRegression = process.argv.includes('--terrain-regression');
const terrainTuning = process.argv.includes('--terrain-tuning');
const roadWidthTuning = process.argv.includes('--road-width-tuning');
const farmTrail = process.argv.includes('--farm-trail');
const trailRollout = process.argv.includes('--farm-trail-rollout');
const hayRollout = process.argv.includes('--hay-rollout');
const hayRegression = process.argv.includes('--hay-regression');
const baseline = process.argv.includes('--baseline');
const visual = process.argv.includes('--map-visual') || trailRollout;
const contact = process.argv.includes('--solid-contact');
const buildingContact = process.argv.includes('--building-contact');
const barnRegression = process.argv.includes('--tractor-barn-regression');
const rolloutBarn = process.argv.includes('--rollout-barn-regression');
const rolloutIntegration = process.argv.includes('--rollout-integration');
const impactRegression = process.argv.includes('--barn-impact-regression');
const impactLocations = process.argv.includes('--barn-impact-locations');
const damage = process.argv.includes('--barn-damage') || barnRegression || impactRegression || rolloutBarn;
const mobileTractor = process.argv.includes('--tractor-interaction');
const barnRollout = process.argv.includes('--barn-rollout');
const pushRollout = process.argv.find(arg => arg.startsWith('--push-rollout='))?.split('=')[1];
const buildingRollout = process.argv.find(arg => arg.startsWith('--building-rollout='))?.split('=')[1];
const roadWidthRoot = join(root, 'evidence', 'road-width');
const trailRolloutRoot = join(root, 'evidence', 'farm-trail-rollout');
const rolloutVisualBaseline = join(trailRolloutRoot, 'verified', 'browser-results.json');
const newVisualBaseline = join(roadWidthRoot, 'baseline', 'browser-results.json');
const intactBaseline = existsSync(rolloutVisualBaseline) ? rolloutVisualBaseline : existsSync(newVisualBaseline) ? newVisualBaseline :
  join(root, 'evidence', 'building-contact', 'baseline', 'browser-results.json');
const visualRoot = roadWidthTuning || existsSync(newVisualBaseline) ? roadWidthRoot :
  join(root, 'evidence', buildingContact ? 'building-contact' : 'map-visual');
const trailRoot = join(root, 'evidence', 'farm-trail');
const evidence = hosted ? join(root, 'evidence', 'pwa', 'hosted') : pwa ? join(root, 'evidence', 'pwa') :
  trailRollout ? join(trailRolloutRoot, baseline ? 'baseline' : 'verified') :
  farmTrail ? join(trailRoot, baseline ? 'lower-west-baseline' : existsSync(rolloutVisualBaseline) ? 'rollout-regression' : 'verified') :
  terrainResistance && existsSync(rolloutVisualBaseline) ? join(trailRolloutRoot, 'handling-regression') :
  roadWidthTuning ? join(roadWidthRoot, baseline ? 'baseline' : damage ? 'barn-regression' : visual ? 'verified' : 'handling') :
  terrainTuning ? join(root, 'evidence', 'terrain-tuning', damage ? 'barn-regression' : '') :
  terrainResistance || terrainRegression ?
  join(root, 'evidence', 'terrain-resistance', terrainRegression ? (damage ? 'barn-regression' : 'regression') : '') :
  hayRollout || hayRegression ? join(root, 'evidence', 'hay-rollout', hayRegression ? 'regression' : '') :
  rolloutIntegration || rolloutBarn ? join(root, 'evidence', 'object-rollout', rolloutBarn ? 'barn-regression' : 'integration') :
  buildingRollout || pushRollout ? join(root, 'evidence', 'object-rollout', buildingRollout ?? pushRollout) :
  barnRollout ? join(root, 'evidence', 'object-rollout', 'barn') :
  impactLocations || impactRegression ? join(root, 'evidence', 'barn-impact-locations', impactRegression ? 'progression' : 'contacts') :
  mobileTractor ? join(root, 'evidence', 'tractor-interaction') :
  barnRegression ? join(root, 'evidence', 'tractor-interaction', 'barn-regression') :
  damage ? join(root, 'evidence', 'barn-damage') : contact ? join(root, 'evidence', 'solid-contact') :
  join(visual ? visualRoot : join(root, 'evidence', 'phase-1'), baseline ? 'baseline' : 'verified');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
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
let siteServer;
const browser = spawn(browserPath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking',
  '--no-sandbox',
  '--disable-crash-reporter', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
browser.stderr.on('data', data => log.push(data.toString()));
let cdp;

verification: try {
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
  const startingBarn = state => state.damage.find(item => item.id === 'starting-farm-barn');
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

  async function checkMobileControls() {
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
  }

  await mkdir(evidence, { recursive: true });
  stage = 'battlefield startup';
  await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable'].map(method => send(method)));
  await layout(1280, 800, false);
  const navigationStarted = performance.now();
  let release = 'test-a', networkAvailable = true;
  let launchUrl = hosted ? 'https://guardst7.github.io/iron-salvo/?verify' : new URL('../index.html?verify', import.meta.url).href;
  if (pwa) {
    for (const version of ['test-a', 'test-b']) {
      execFileSync(process.execPath, [join(root, 'build-site.cjs'), join(profile, version), version]);
    }
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
      '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
    siteServer = createServer(async (request, response) => {
      const url = new URL(request.url, 'http://localhost');
      const file = url.pathname.slice('/iron-salvo/'.length) || 'index.html';
      if (!networkAvailable || !/^\/iron-salvo\/[\w/.-]*$/.test(url.pathname) || file.includes('..')) {
        response.writeHead(networkAvailable ? 404 : 503).end();
        return;
      }
      try {
        const bytes = await readFile(join(profile, release, file));
        response.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' }).end(bytes);
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise(resolve => siteServer.listen(0, '127.0.0.1', resolve));
    launchUrl = `http://127.0.0.1:${siteServer.address().port}/iron-salvo/?verify`;
  }
  await send('Page.navigate', { url: launchUrl });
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
  if (hosted) {
    stage = 'public release and offline readiness';
    observations.release = await evaluate(`document.querySelector('meta[name="iron-salvo-release"]')?.content`);
    observations.nativeInstallApi = await evaluate(`typeof navigator.install === 'function'`);
    assert.match(observations.release, /^[0-9a-f]{40}$/);
    if (process.env.IRON_SALVO_RELEASE) assert.equal(observations.release, process.env.IRON_SALVO_RELEASE);
    await until(() => evaluate(`document.querySelector('[data-app-status]').textContent === 'Ready to play offline.'`), 'complete deployed offline release', 150000);
    const installability = await send('Page.getInstallabilityErrors');
    assert.deepEqual(installability.installabilityErrors, []);
    await send('Page.navigate', { url: 'about:blank' });
    await send('Network.enable');
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await send('Page.navigate', { url: launchUrl });
    await until(async () => (await snapshot())?.map.id === 'river-farms', 'offline launch of the deployed app');
    observations.offlineColdLaunch = true;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log(`Brave verified the published release ${observations.release} and launched it offline.`);
    break verification;
  }
  if (pwa) {
    const buildVersion = () => evaluate(`document.querySelector('meta[name="iron-salvo-release"]')?.content`);
    const installClick = () => mouse('mousePressed', installCenter.x, installCenter.y)
      .then(() => mouse('mouseReleased', installCenter.x, installCenter.y));
    stage = 'offline install readiness and scope';
    assert.equal(await buildVersion(), release);
    await until(() => evaluate(`document.querySelector('[data-app-status]').textContent === 'Ready to play offline.'`), 'complete offline release');
    observations.install = await evaluate(`(async () => {
      const registration = await navigator.serviceWorker.ready;
      const link = document.querySelector('link[rel="manifest"]');
      const manifest = await fetch(link.href).then(response => response.json());
      const [cacheName] = await caches.keys();
      const cache = await caches.open(cacheName);
      return { id: new URL(manifest.id, link.href).pathname, manifestStart: new URL(manifest.start_url, link.href).pathname,
        scope: new URL(registration.scope).pathname, display: manifest.display,
        files: (await cache.keys()).length };
    })()`, true);
    assert.deepEqual({ ...observations.install, files: undefined }, {
      id: '/iron-salvo/', manifestStart: '/iron-salvo/', scope: '/iron-salvo/', display: 'standalone', files: undefined,
    });
    assert(observations.install.files >= 100);
    observations.install.nativeInstallApi = await evaluate(`typeof navigator.install === 'function'`);
    const installCenter = await evaluate(`(() => { const rect = document.querySelector('[data-install-app]').getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; })()`);
    // Use the app's real click handler with a synthetic prompt to avoid installing on the host OS.
    await evaluate(`(() => {
      const event = new Event('beforeinstallprompt', { cancelable: true });
      window.promptCalls = 0;
      event.prompt = async () => { window.promptCalls++; };
      window.dispatchEvent(event);
    })()`);
    await installClick();
    assert.equal(await evaluate('window.promptCalls'), 1);
    if (!observations.install.nativeInstallApi) {
      assert.equal(await evaluate(`document.querySelector('[data-install-app]').textContent`), 'Install help');
      await installClick();
      assert.equal(await evaluate(`document.querySelector('[data-install-help]').hidden`), false);
    }
    observations.install.promptWiring = true;

    stage = 'cold launch with the origin unavailable';
    await send('Page.navigate', { url: 'about:blank' });
    networkAvailable = false;
    await send('Network.enable');
    const connectivity = offline => send('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await connectivity(true);
    await send('Page.navigate', { url: launchUrl });
    await until(async () => (await snapshot())?.map.id === 'river-farms', 'offline battlefield startup');
    assert.equal(await buildVersion(), 'test-a');
    await checkMobileControls();
    observations.offlineColdLaunch = true;

    stage = 'complete update and controlled restart';
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await layout(1280, 800, false);
    release = 'test-b';
    networkAvailable = true;
    await connectivity(false);
    await evaluate(`navigator.serviceWorker.ready.then(registration => registration.update())`, true);
    await until(() => evaluate(`!document.querySelector('[data-update-app]').hidden`), 'verified waiting release');
    assert.equal(await buildVersion(), 'test-a', 'update must wait while the current game is open');
    const beforeUpdate = await snapshot();
    await delay(150);
    assert.deepEqual((await snapshot()).tank, beforeUpdate.tank);
    await evaluate(`document.querySelector('[data-update-app]').click()`);
    await until(async () => await buildVersion() === 'test-b' && (await snapshot())?.map.id === 'river-farms', 'restart on the new release');
    const cachesAfter = await evaluate('caches.keys()', true);
    assert(cachesAfter.length === 1 && cachesAfter[0].endsWith('test-b'));
    await send('Page.navigate', { url: 'about:blank' });
    networkAvailable = false;
    await connectivity(true);
    await send('Page.navigate', { url: launchUrl });
    await until(async () => await buildVersion() === 'test-b' && (await snapshot())?.map.id === 'river-farms', 'new release starts offline');
    observations.update = { from: 'test-a', to: 'test-b', waitedForRestart: true, newReleaseOffline: true };
    observations.pageErrors = errors;
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    assert.deepEqual(errors, []);
    console.log('Install controls, offline play, mobile controls, and release update passed in Chromium.');
    break verification;
  }
  if (terrainResistance || farmTrail) {
    const put = (x, y, heading, speed = 0) => evaluate(`(() => {
      Object.assign(tank, {x:${x},y:${y},heading:${heading},speed:${speed},turret:0});
      Object.assign(camera, {x:${x},y:${y}}); pointerTarget = null;
      return { ...tank, time: simulationTime };
    })()`);
    const record = (startTime, condition) => evaluate(`new Promise((resolve, reject) => {
      const frames = [];
      const start = performance.now();
      function capture() {
        const frame = { x:tank.x, y:tank.y, speed:tank.speed, heading:tank.heading,
          t:simulationTime-${startTime}, firm:groundHandling.firmSamples, road:groundHandling.roadSamples, contact:contactFixture };
        if (frame.t !== frames.at(-1)?.t) frames.push(frame);
        if (${condition}) resolve(frames);
        else if (performance.now() - start > 7000) reject(new Error('Terrain sample timed out'));
        else requestAnimationFrame(capture);
      }
      requestAnimationFrame(capture);
    })`, true);
    if (farmTrail) {
      stage = 'lower-west spur screenshots and placement baseline';
      const placements = await evaluate(`battlefield.placements.map(({id,type,x,y,width,height,angle,anchor}) =>
        [id,type.id,x,y,width,height,angle,anchor])`);
      observations.placements = { count: placements.length, sha256: hash(JSON.stringify(placements)) };
      const views = ['desktop-north', 'west-farm', 'spur-bend', 'spur-junction'];
      for (const [name, x, y] of [[views[1], -2480, 1090], [views[2], -2240, 1320], [views[3], -2530, 1280]]) {
        await put(x, y, 0);
        await until(async () => (await snapshot()).terrain.buffered, `terrain for ${name}`);
        await screenshot(name);
      }
      observations.screenshots = {};
      for (const name of views) observations.screenshots[name] = hash(await readFile(join(evidence, `${name}.png`)));
      const trailPoint = (t, offset = 0) => {
        const x = -2510 + 360 * t - 60 * t * t;
        const y = 1210 + 80 * t + 230 * t * t;
        const dx = 360 - 120 * t, dy = 80 + 460 * t;
        const length = Math.hypot(dx, dy);
        return [x - offset * dy / length, y + offset * dx / length];
      };
      const trailHeading = (from, to) => {
        const [x1, y1] = trailPoint(from), [x2, y2] = trailPoint(to);
        return Math.atan2(x2 - x1, y1 - y2);
      };
      async function drive(x, y, angle, seconds) {
        const initial = await put(x, y, angle);
        await key('w', true);
        const frames = await record(initial.time, `frame.t >= ${seconds}`);
        await key('w', false);
        assert(frames.every(frame => !frame.contact), 'The chosen drive must clear existing props');
        for (let index = 1; index < frames.length; index++) {
          const previous = frames[index - 1], next = frames[index];
          assert(Math.abs(next.speed - previous.speed) <= 312 * (next.t - previous.t) + .01, 'Surface changes must preserve speed continuity');
        }
        return { frames, distance: distance(initial, frames.at(-1)), speed: frames.at(-1).speed };
      }
      stage = 'lower-west spur keyboard drives';
      const heading = trailHeading(.58, .70);
      observations.centered = await drive(...trailPoint(.58), heading, .78);
      observations.offset = await drive(...trailPoint(.58, 8), heading, .78);
      observations.junction = await drive(...trailPoint(0, 6), trailHeading(0, .33), 1.14);
      if (!baseline) {
        const prior = JSON.parse(await readFile(join(trailRoot, 'lower-west-baseline', 'browser-results.json'), 'utf8'));
        assert.deepEqual(observations.placements, prior.placements);
        const spawnBaseline = existsSync(rolloutVisualBaseline) ? JSON.parse(await readFile(rolloutVisualBaseline, 'utf8')) : prior;
        assert.equal(observations.screenshots['desktop-north'], spawnBaseline.screenshots['desktop-north']);
        for (const name of views.slice(1)) assert.notEqual(observations.screenshots[name], prior.screenshots[name]);
        stage = 'rut, verge, and junction surface probes';
        const probes = [.3, .7].flatMap(t => [-14, 14, 0, 22].map(offset => trailPoint(t, offset)));
        probes.push(trailPoint(0));
        observations.surfaces = await evaluate(`${JSON.stringify(probes)}.map(([x,y]) => battlefield.handling.surfaceAt(x,y))`);
        assert.deepEqual(observations.surfaces, ['lane','lane','grass','grass','lane','lane','grass','grass','road']);
        assert(observations.centered.frames.every(frame => frame.road === 0));
        assert(observations.offset.frames.every(frame => frame.road === 3));
        assert(observations.offset.distance > observations.centered.distance + 5);
        assert(observations.junction.frames.some(frame => frame.road >= 4));
        // The fixed heading cuts across the curve after leaving the main road.
        const exitSamples = observations.junction.frames.at(-1).road;
        assert(exitSamples >= 1 && exitSamples <= 3, 'The junction drive must finish with partial rut contact');
        stage = 'drive the spur with heading-up camera';
        await put(...trailPoint(.58, 8), heading);
        const north = await until(async () => {
          const state = await snapshot();
          return state.camera.mode === 'north' && state.groundHandling.roadSamples === 3 && state;
        }, 'three north-up rut samples');
        assert.deepEqual((await camera('hull')).groundHandling, north.groundHandling);
        observations.hullCamera = await drive(...trailPoint(.58, 8), heading, .78);
        assert(observations.hullCamera.frames.every(frame => frame.road === 3));
        await still();
        await screenshot('spur-hull-camera');
        await camera('north');
        stage = 'unaffected road and grass forward handling';
        const road = await drive(-870, 1209, Math.PI / 2, 1.6);
        const grass = await drive(-870, 1320, Math.PI / 2, 1.6);
        assert(road.frames.every(frame => frame.road === 6));
        assert(grass.frames.every(frame => frame.firm === 0));
        assert(Math.abs(road.speed - 168) < .01 && Math.abs(grass.speed - 111.3) < .01);
        observations.existing = { road, grass };
      }
      assert.deepEqual(errors, []);
      observations.pageErrors = errors;
      await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
      console.log(baseline ? 'Lower-west spur baseline and drive clearances captured.' : 'Lower-west spur trail and regression checks passed.');
      break verification;
    }
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const roadY = 1209, grassY = 1320, east = Math.PI / 2;
    const surfaces = await evaluate(`({
      road: battlefield.handling.surfaceAt(-870,${roadY}),
      grass: battlefield.handling.surfaceAt(-870,${grassY}),
      yard: battlefield.handling.surfaceAt(960,690),
      deck: battlefield.handling.surfaceAt(1360,855),
      water: battlefield.handling.surfaceAt(1358,762),
    })`);
    assert.deepEqual(surfaces, { road:'road', grass:'grass', yard:'yard', deck:'deck', water:'water' });
    observations.surfaces = surfaces;
    observations.runs = {};
    for (const [name, y, expectedFirm] of [['road', roadY, 6], ['grass', grassY, 0]]) {
      stage = `${name} forward acceleration and settled speed`;
      const initial = await put(-870, y, east);
      await key('w', true);
      const forward = await record(initial.time, 'frame.t >= 2.2');
      await key('w', false);
      assert(forward.every(frame => frame.firm === expectedFirm && !frame.contact), 'Forward route must stay on the selected clear surface');
      const full = forward.at(-1);
      const at80 = forward.find(frame => frame.speed >= 80);
      assert(at80);
      observations.runs[name] = {
        forward, speed: full.speed, distance: distance(initial, full), timeTo80: at80.t,
      };
      await still();
      stage = `${name} braking at the same speed`;
      const brakingFrom = await put(-870, y, east, 80);
      const braking = await record(brakingFrom.time, 'frame.speed === 0');
      assert(braking.every(frame => frame.firm === expectedFirm && !frame.contact));
      observations.runs[name].braking = braking;
      observations.runs[name].brakingDistance = distance(brakingFrom, braking.at(-1));
      stage = `${name} stationary turn`;
      const turnFrom = await put(-870, y, east);
      await key('d', true);
      const turning = await record(turnFrom.time, 'frame.t >= .24');
      await key('d', false);
      const first = turning[0], last = turning.at(-1);
      assert(distance(first, last) < .001 && turning.every(frame => !frame.contact));
      observations.runs[name].turnRate = wrap(last.heading - first.heading) / (last.t - first.t);
      stage = `${name} reverse`;
      const reverseFrom = await put(-590, y, east);
      await key('s', true);
      const reverse = await record(reverseFrom.time, 'frame.t >= 1.1');
      await key('s', false);
      assert(reverse.every(frame => frame.firm === expectedFirm && !frame.contact));
      assert(reverse.at(-1).x < reverseFrom.x - 40);
      observations.runs[name].reverse = reverse;
      observations.runs[name].reverseSpeed = reverse.at(-1).speed;
      await still();
    }
    const { road, grass } = observations.runs;
    assert(Math.abs(road.speed - 168) < .01);
    assert(grass.timeTo80 - road.timeTo80 >= .12);
    assert(grass.distance / road.distance < .78);
    assert(Math.abs(grass.speed - 111.3) < .01);
    assert(grass.turnRate / road.turnRate >= .80 && grass.turnRate / road.turnRate <= .90);
    assert(grass.brakingDistance > road.brakingDistance);
    assert(Math.abs(grass.reverseSpeed + 63.7) < .01);
    assert(Math.abs(road.reverseSpeed + 96.15) < .02);

    stage = 'full road speed with a small steering offset';
    const offset = await put(-870, roadY - 12, east);
    await key('w', true);
    const offsetRun = await record(offset.time, 'frame.t >= 1.3');
    await key('w', false);
    assert(offsetRun.every(frame => frame.road === 6 && !frame.contact),
      'A tank running 12 units off the road center must still keep both tracks on this straight section');
    assert(Math.abs(offsetRun.at(-1).speed - 168) < .01);
    observations.offsetRoad = offsetRun;
    await still();
    await screenshot('road-offset');

    stage = 'cross the road from grass';
    const crossFrom = await put(-710, 1320, 0);
    await key('w', true);
    // Cross far enough for the rear track samples to leave the road too.
    const crossing = await record(crossFrom.time, 'frame.y < 1130');
    await key('w', false);
    assert(crossing.every(frame => !frame.contact));
    assert(crossing.some(frame => frame.firm > 0 && frame.firm < 6));
    assert(crossing.some(frame => frame.firm >= 4));
    assert.equal(crossing[0].firm, 0);
    assert.equal(crossing.at(-1).firm, 0);
    for (let i = 1; i < crossing.length; i++) {
      const prev = crossing[i - 1], next = crossing[i];
      assert(Math.abs(next.speed - prev.speed) <= 312 * (next.t - prev.t) + .01, 'Road edge must not snap speed');
    }
    observations.crossing = crossing;
    await still();
    await screenshot('road-crossing');

    stage = 'narrow lane and camera-independent handling';
    // The previous location at (897, 1740) is now part of the starting farm's paired ruts.
    const lanePose = existsSync(rolloutVisualBaseline) ? [863, 2230, Math.PI] : [897, 1740, Math.PI];
    const laneStart = await put(...lanePose);
    await key('w', true);
    const lane = await record(laneStart.time, 'frame.t >= .65');
    await key('w', false);
    assert(lane.every(frame => frame.firm > 0 && frame.firm < 6 && !frame.contact));
    observations.lane = lane;
    await still();
    await put(...lanePose);
    const north = await camera('north');
    const rotated = await camera('hull');
    assert(rotated.groundHandling.firmSamples > 0 && rotated.groundHandling.firmSamples < 6);
    assert.deepEqual(north.groundHandling, rotated.groundHandling);
    const aimedAt = rotated.tank.heading;
    const turretBefore = rotated.tank.turret;
    await mouse('mouseMoved', 824, 364);
    const aimed = await until(async () => {
      const state = await snapshot();
      return Math.abs(wrap(state.tank.turret - turretBefore)) > .4 && state;
    }, 'turret aims independently on lane');
    assert.equal(aimed.tank.heading, aimedAt);
    assert.equal(aimed.camera.angle, rotated.camera.angle);
    observations.mixedHandling = rotated.groundHandling;
    await screenshot('mixed-lane');
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('River Farms terrain resistance checks passed.');
    break verification;
  }
  if (hayRollout) {
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    assert.equal(start.hayBales.length, 15);
    assert.equal(new Set(start.hayBales.map(bale => bale.stack)).size, 5);
    const parkedOverlaps = await evaluate(`(() => {
      const boxes = solidContact.fixtures;
      return boxes.filter(box => box.radius).flatMap(box =>
        boxes.filter(other => other.id !== box.id && footprintSeparation(box, other) < 0)
          .map(other => [box.id, other.id]));
    })()`);
    assert.deepEqual(parkedOverlaps, [], 'Stacks must start clear of other fixtures');
    const initial = start.hayBales.filter(bale => bale.stack.startsWith('hay-bales:1167:716:'));
    assert.equal(initial.length, 3);
    const stack = async () => (await snapshot()).hayBales.filter(bale => bale.stack === initial[0].stack);
    await evaluate(`Object.assign(tank, {x:1179, y:495, heading:Math.PI, speed:0, turret:0});
      Object.assign(camera, {x:1179, y:495}); pointerTarget = null;`);
    stage = 'tank hits the near hay stack';
    await key('w', true);
    const tumble = await until(async () => {
      const current = await stack();
      return current.some(bale => bale.tumbles > 0 && bale.tumbleTime > 0 && bale.rollAngle > .18) && current;
    }, 'a bale rolls and tumbles after a moving tank hit', 6500);
    await screenshot('tumbling');
    await key('w', false);
    const settled = await until(async () => {
      const current = await stack();
      return current.every(bale => !bale.vx && !bale.vy && !bale.tumbleTime) && current;
    }, 'bales settle after throttle release', 7000);
    const moved = settled.filter((bale, i) => distance(bale, initial[i]) > 3);
    assert(moved.length >= 2, 'The tank should scatter individual bales in this stack');
    assert(moved.every(bale => bale.rollAngle > .3));
    assert.equal(await evaluate("battlefield.placements.find(prop => prop.id.startsWith('hay-bales:1167:716:')).moving"), true);
    for (const bale of settled) {
      const fixture = await evaluate(`solidContact.fixtures.find(box => box.id === ${JSON.stringify(bale.id)})`);
      assert.deepEqual([fixture.x, fixture.y], [bale.x, bale.y]);
      assert.equal(fixture.radius, bale.radius);
    }
    await delay(250);
    assert.deepEqual(await stack(), settled);
    await screenshot('settled');
    observations.hay = { initial, tumble, settled, displaced: moved.map(bale => bale.id) };
    assert.deepEqual(errors, []);
    observations.pageErrors = errors;
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Rolling hay checks passed.');
    break verification;
  }
  if (rolloutIntegration) {
    const rollout = await evaluate(`battlefield.placements
      .filter(prop => prop.type.building || ['red-tractor', 'green-tractor', 'farm-wagon'].includes(prop.type.id))
      .map(prop => ({ id: prop.id, type: prop.type.id, building: prop.type.building }))`);
    const buildings = rollout.filter(item => item.building);
    const vehicles = rollout.filter(item => !item.building);
    assert.equal(buildings.length, 55);
    assert.equal(new Set(buildings.map(item => item.type)).size, 15);
    assert.equal(vehicles.length, 11);
    assert.deepEqual(new Set(start.damage.map(item => item.id)), new Set(buildings.map(item => item.id)));
    assert.deepEqual(new Set(start.tractors.map(item => item.id)), new Set(vehicles.map(item => item.id)));
    observations.coverage = rollout;
  }
  if (buildingRollout) {
    const rollout = {
      'red-barn': { id: 'red-barn:795:1292:0', count: 4, outcome: 'breached' },
      'town-cottage': { id: 'town-cottage:660:1350:0', count: 5 },
      'inn': { id: 'inn:3655:676:0', count: 2 },
      'market-shed': { id: 'market-shed:-505:-1427:0', count: 3, outcome: 'ruined' },
      'store': { id: 'store:3450:684:0', count: 2 },
      'chapel': { id: 'chapel:166:-1340:0', count: 1 },
      'slate-farmhouse': { id: 'slate-farmhouse:1738:620:0', count: 5 },
      'granary': { id: 'granary:2470:-1410:0', count: 4 },
      'workshop': { id: 'workshop:4085:965:0', count: 3 },
      'machine-shed': { id: 'machine-shed:1970:675:0', count: 5 },
      'cabin': { id: 'cabin:1230:1110:0', count: 3 },
      'privy': { id: 'privy:785:735:0', count: 6, shellX: 4 },
      shed: { id: 'shed:6725:3150:0', count: 3, outcome: 'ruined' },
      house: { id: 'house:842:652:0', count: 6 },
    }[buildingRollout];
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const all = await evaluate(`battlefield.placements.filter(prop => prop.type.id === ${JSON.stringify(buildingRollout)})
      .map(prop => ({ id:prop.id, x:prop.x, y:prop.y, profile:prop.damageProfile }))`);
    assert.equal(all.length, rollout.count);
    assert(all.every(prop => prop.profile === buildingRollout && start.damage.some(state => state.id === prop.id)));
    const { x, y } = all.find(prop => prop.id === rollout.id);
    const boxes = await evaluate(`solidContact.fixtures.filter(fixture => fixture.id === ${JSON.stringify(rollout.id)})`);
    const face = Math.max(...boxes.filter(box => Math.abs(box.x - x) <= box.halfWidth + 30.5)
      .map(box => box.y + box.halfLength));
    const stateFor = async () => (await snapshot()).damage.find(item => item.id === rollout.id);
    const put = (x, y) => evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:0, speed:0, turret:0});
      Object.assign(camera, {x:${x}, y:${y}}); pointerTarget = null;`);
    const fire = async () => {
      await mouse('mouseMoved', 640, 180);
      await mouse('mousePressed', 640, 180);
      await mouse('mouseReleased', 640, 180);
    };
    stage = `${buildingRollout} localized contact`;
    await put(x, face + 58);
    await key('w', true);
    const bump = await until(async () => {
      const state = await stateFor();
      return state.lastImpact?.cause === 'bump' && state;
    }, 'localized bump');
    assert.equal(bump.lastImpact.location, 'south');
    await key('w', false);
    await screenshot('bump');
    stage = `${buildingRollout} localized cannon hit`;
    await evaluate('Math.random = () => .99');
    await put(x + (rollout.shellX ?? 13), y + 242);
    await fire();
    const shell = await until(async () => {
      const state = await stateFor();
      return state.lastImpact?.cause === 'shell' && state;
    }, 'localized shell wound', 4500);
    assert(shell.integrity < bump.integrity && shell.marks.length === 2);
    await screenshot('mixed-damage');
    if (rollout.outcome) {
      stage = `${buildingRollout} structural failure`;
      await put(x, y + 267);
      await key('w', true);
      const breached = await until(async () => {
        const state = await stateFor();
        return state.stage === rollout.outcome && state;
      }, 'structural failure from a hard ram', 5500);
      await until(async () => (await snapshot()).tank.y < y - 104, 'cross the opening', 6500);
      await key('w', false);
      await still();
      observations.breached = breached;
      await screenshot('through-breach');
    } else {
      stage = `${buildingRollout} repeated shell collapse`;
      for (let shot = 0; shot < 12; shot++) {
        const before = await stateFor();
        if (before.stage === 'ruined') break;
        await fire();
        await until(async () => (await stateFor()).impacts > before.impacts, 'another shell hits', 4500);
      }
      const ruined = await stateFor();
      assert.equal(ruined.stage, 'ruined');
      assert.equal(await evaluate(`solidContact.fixtures.some(fixture => fixture.id === ${JSON.stringify(rollout.id)})`), false);
      observations.ruin = ruined;
      await screenshot('ruin');
    }
    assert.deepEqual(errors, []);
    observations.rollout = { all, bump, shell };
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log(`${buildingRollout} rollout passed.`);
    break verification;
  }
  if (pushRollout) {
    const profiles = {
      'red-tractor': { id: 'west-farm-red-tractor', total: 2, heading: 0 },
      'green-tractor': { id: 'west-farm-green-tractor', total: 3, heading: 0 },
      'farm-wagon': { id: 'starting-farm-cart', total: 6, heading: 0, approachX: 16 },
    };
    const { id, total, heading, approachX = -13 } = profiles[pushRollout];
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const enabled = await evaluate(`battlefield.placements.filter(prop => prop.type.id === ${JSON.stringify(pushRollout)})
      .map(prop => [prop.id, prop.pushProfile])`);
    assert.equal(enabled.length, total);
    assert(enabled.every(([, profile]) => profile === pushRollout));
    assert(enabled.every(([id]) => start.tractors.some(item => item.id === id)));
    const overlaps = await evaluate(`(() => {
      const ids = new Set(${JSON.stringify(enabled.map(([id]) => id))});
      const boxes = solidContact.fixtures;
      return boxes.filter(box => ids.has(box.id)).flatMap(box =>
        boxes.filter(other => other.id !== box.id && rectangleSeparation(box, other) < 0)
          .map(other => [box.id, other.id]));
    })()`);
    assert.deepEqual(overlaps, [], 'Interactive objects must start clear of other solid fixtures');
    const locate = async () => (await snapshot()).tractors.find(item => item.id === id);
    const original = await locate();
    const put = (x, y, heading) => evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:${heading}, speed:0, turret:0});
      Object.assign(camera, {x:${x}, y:${y}}); pointerTarget = null;`);
    stage = `${pushRollout} shove and roll`;
    await put(original.x + approachX, original.y + 209, heading);
    await evaluate('Math.random = () => 0');
    await key('w', true);
    await until(async () => (await locate()).stage === 'tipped', 'rollover from player input', 7000);
    await key('w', false);
    const tipped = await until(async () => {
      const object = await locate();
      return distance(object, original) > 5 && !object.vx && !object.vy && !object.spin && object;
    }, 'settled tipped object', 6000);
    assert(Math.abs(wrap(tipped.angle - original.angle)) > .015);
    await screenshot('tipped');
    stage = `${pushRollout} cannon impact`;
    await put(tipped.x, tipped.y - 180, Math.PI);
    await mouse('mouseMoved', 640, 570);
    await mouse('mousePressed', 640, 570);
    await mouse('mouseReleased', 640, 570);
    const wreck = await until(async () => {
      const object = await locate();
      return object.stage === 'wreck' && object;
    }, 'shell reaches moved object', 4500);
    assert(distance(wreck, tipped) < .01);
    assert.equal(wreck.detonations, 1);
    await until(async () => (await locate()).explosion === 0, 'destruction effects settle', 4500);
    await screenshot('wreck');
    assert.deepEqual(errors, []);
    observations.rollout = { enabled, original, tipped, wreck };
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log(`${pushRollout} rollout passed.`);
    break verification;
  }
  if (barnRollout) {
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const ids = ['starting-farm-barn', 'south-farm-barn', 'lower-west-farm-barn'];
    assert.deepEqual(start.damage.filter(state => ids.includes(state.id)).map(state => state.id), ids);
    const fixtures = await evaluate(`solidContact.fixtures.filter(box => ${JSON.stringify(ids)}.includes(box.id))`);
    observations.rollout = [];
    for (const fixture of fixtures.slice(1)) {
      stage = fixture.id;
      const x = fixture.x;
      const y = fixture.y + fixture.halfLength + 50;
      const stateFor = async () => (await snapshot()).damage.find(item => item.id === fixture.id);
      await evaluate(`Object.assign(tank,{x:${x},y:${y + 8},heading:0,speed:0,turret:0});
        Object.assign(camera,{x:${x},y:${y + 8}}); pointerTarget = null;`);
      await key('w', true);
      const bump = await until(async () => {
        const state = await stateFor();
        return state.lastImpact?.cause === 'bump' && state;
      }, 'barn takes a localized bump', 4000);
      assert.equal(bump.lastImpact.location, 'south');
      assert.equal(bump.integrity, 93);
      await key('w', false);
      await screenshot(`${fixture.id}-bump`);
      for (let ram = 0; ram < 2; ram++) {
        await evaluate(`Object.assign(tank,{x:${x},y:${y + 128},heading:0,speed:0,turret:0});
          Object.assign(camera,{x:${x},y:${y + 128}});`);
        await key('w', true);
        await until(async () => (await stateFor()).impacts === ram + 2, 'hard ram', 5000);
        if (!ram) await key('w', false);
      }
      const through = await until(async () => {
        const state = await snapshot();
        // The west cottage stops a straight run just beyond the barn.
        const crossing = fixture.id === 'lower-west-farm-barn' ? 51 : 70;
        return state.tank.y < fixture.y - crossing && state;
      }, 'drive through enlarged barn breach', 5000);
      await key('w', false);
      await still();
      const damage = await stateFor();
      assert.equal(damage.stage, 'breached');
      const remaining = await evaluate(`solidContact.fixtures.find(box => box.id === ${JSON.stringify(fixture.id)})`);
      assert(remaining.x - fixture.x > 46 && remaining.halfWidth > 11.5);
      observations.rollout.push({ id: fixture.id, damage, through: through.tank, remaining });
      await screenshot(`${fixture.id}-breach`);
    }
    assert.equal((await snapshot()).damage.find(item => item.id === ids[0]).integrity, 100);
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('All corrugated barn placements are enabled and both additional barns passed.');
    break verification;
  }
  if (impactLocations) {
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const put = (x, y, heading) => evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:${heading}, speed:0, turret:0});
      Object.assign(camera, {x:${x}, y:${y}}); pointerTarget = null;`);

    // Use normal controls to clear space for the southeast approach.
    stage = 'clear space around the barn';
    await put(990, 786, Math.PI / 2);
    await key('w', true);
    await until(async () => (await snapshot()).tractors[0].x > 1215, 'shove tractor clear of corner', 6000);
    await key('w', false);
    await still();

    observations.impacts = [];
    const left = 1017.5, right = 1132.5, top = 683.5, bottom = 734.5;
    for (const [location, x, y, dx, dy] of [
      ['north', 1062, top, 0, 1], ['south', 1050, bottom, 0, -1],
      ['east', right, 709, -1, 0], ['west', left, 709, 1, 0],
      ['northwest', left, top, 1, 1], ['northeast', right, top, -1, 1],
      ['southwest', left, bottom, 1, -1], ['southeast', right, bottom, -1, -1],
    ]) {
      stage = `barn impact on ${location}`;
      const heading = Math.atan2(dx, -dy);
      const approach = 58 / Math.hypot(dx, dy);
      await put(x - dx * approach, y - dy * approach, heading);
      await key('w', true);
      const next = observations.impacts.length + 1;
      const stopped = await until(async () => {
        const state = await snapshot();
        return state.contactFixture === 'starting-farm-barn' && startingBarn(state).impacts === next && state;
      }, `contact on ${location}`, 5500);
      const { lastImpact, marks } = startingBarn(stopped);
      assert.equal(lastImpact.location, location);
      assert.equal(lastImpact.cause, 'bump');
      assert(Math.hypot(lastImpact.x - x, lastImpact.y - y) < .02,
        `Expected ${location} contact at (${x}, ${y}); got (${lastImpact.x}, ${lastImpact.y})`);
      assert.equal(marks.length, next, 'Earlier damage marks must remain visible');
      await key('w', false);
      await key('s', true);
      // The neighboring house limits the western runout.
      const clearance = location.includes('west') ? 8 : 24;
      await until(async () => distance(stopped.tank, (await snapshot()).tank) > clearance, 'back clear of contact');
      await key('s', false);
      await still();
      await screenshot(location);
      observations.impacts.push({ expected: { x, y, location }, actual: lastImpact, marks });
    }
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('All eight localized barn contacts passed.');
    break verification;
  }
  if (mobileTractor) {
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const original = start.tractors[0];
    const tractor = async () => (await snapshot()).tractors[0];
    const put = (x, y, heading) => evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:${heading}, speed:0, turret:0});
      Object.assign(camera, {x:${x}, y:${y}}); pointerTarget = null;`);
    const settle = () => until(async () => {
      const state = await snapshot();
      const item = state.tractors[0];
      return state.tank.speed === 0 && !item.vx && !item.vy && !item.spin && item;
    }, 'tractor and tank at rest', 8000);
    const gaps = () => evaluate(`(() => {
      const item = solidContact.fixtures.find(box => box.id === 'starting-farm-tractor');
      const barn = solidContact.fixtures.find(box => box.id === 'starting-farm-barn');
      return { barn: rectangleSeparation(item, barn),
        tank: rectangleSeparation(item, orientedRectangle(tank.x,tank.y,tank.heading,tuning.hullFootprint)) };
    })()`);
    const fireAlong = async heading => {
      const x = 640 + Math.sin(heading) * 180, y = 400 - Math.cos(heading) * 180;
      await mouse('mouseMoved', x, y);
      await until(async () => Math.abs((await snapshot()).tank.turret) < .02, 'turret aimed');
      await mouse('mousePressed', x, y);
      await mouse('mouseReleased', x, y);
    };
    const random = async draw => evaluate(`Math.random = () => ${draw}`);
    observations.tractor = { original };

    stage = 'slow push against barn';
    await random(0);
    await put(1114, 855, 0);
    await key('w', true);
    await until(async () => original.y - (await tractor()).y > 4, 'tractor shoved toward barn');
    const pinned = await until(async () => {
      const state = await snapshot();
      const separation = await gaps();
      return separation.barn >= 0 && separation.barn < .25 && state.tank.speed === 0 &&
        state.contactFixture === original.id && { item: state.tractors[0], separation };
    }, 'tractor pinned without overlap', 6000);
    assert.equal(pinned.item.stage, 'upright');
    assert(pinned.separation.tank >= 0);
    await screenshot('pinned-at-barn');
    await key('w', false);
    observations.tractor.pinned = pinned;

    stage = 'reload and hard hit without rollover';
    await send('Page.navigate', { url: new URL('../index.html?verify', import.meta.url).href });
    await until(async () => (await snapshot())?.tractors?.[0]?.x === original.x, 'reload intact tractor');
    await random(.99);
    await put(1330, 789, -Math.PI / 2);
    await key('w', true);
    await until(async () => original.x - (await tractor()).x > 12, 'hard hit displaces tractor');
    await key('w', false);
    const upright = await settle();
    assert.equal(upright.stage, 'upright');
    assert(Math.abs(wrap(upright.angle - original.angle)) > .04, 'Off-center impact must turn tractor');
    await screenshot('shoved-upright');
    observations.tractor.upright = upright;

    stage = 'hard hit rolls tractor';
    await random(0);
    await put(upright.x + 209, upright.y + 14, -Math.PI / 2);
    await key('w', true);
    await until(async () => (await tractor()).stage === 'tipped', 'tractor rolls on hard hit');
    await key('w', false);
    const tipped = await settle();
    assert(distance(tipped, upright) > 5, 'Rollover also displaces tractor');
    await screenshot('tipped');
    observations.tractor.tipped = tipped;

    stage = 'shot through the old tractor position';
    const diagonal = Math.atan2(-3, -4);
    await put(original.x - Math.sin(diagonal) * 180, original.y + Math.cos(diagonal) * 180, diagonal);
    await fireAlong(diagonal);
    await delay(570);
    assert.equal((await tractor()).stage, 'tipped');
    assert.equal(startingBarn(await snapshot()).stage, 'intact');

    stage = 'explosion and wreck at moved position';
    await put(tipped.x, tipped.y + 180, 0);
    await fireAlong(0);
    const exploded = await until(async () => {
      const item = await tractor();
      return item.stage === 'wreck' && item.explosion > .65 && item;
    }, 'cannon detonates moved tractor');
    assert(distance(exploded, tipped) < .01);
    assert.equal(exploded.detonations, 1);
    await screenshot('explosion');
    const wreck = await until(async () => {
      const item = await tractor();
      return item.stage === 'wreck' && item.explosion === 0 && item;
    }, 'explosion settles to wreck');
    await screenshot('wreck');
    await fireAlong(0);
    await delay(550);
    assert.equal((await tractor()).detonations, 1, 'Wreck detonated again');
    const wreckFootprint = await evaluate("solidContact.fixtures.find(box => box.id === 'starting-farm-tractor')");
    assert.deepEqual([wreckFootprint.x, wreckFootprint.y], [wreck.x, wreck.y]);
    assert.equal(wreckFootprint.halfWidth, 14.5);
    observations.tractor.wreck = wreck;
    observations.tractor.exploded = exploded;
    observations.tractor.footprint = wreckFootprint;
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Tractor shove, rollover, and explosion checks passed.');
    break verification;
  }
  if (damage) {
    const prior = JSON.parse(await readFile(intactBaseline, 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), prior.screenshots['desktop-north']);
    const barn = 'starting-farm-barn';
    assert(start.damage.some(item => item.id === barn));
    const condition = async () => startingBarn(await snapshot());
    const put = (x, y, heading) => evaluate(`Object.assign(tank, { x:${x}, y:${y}, heading:${heading}, speed:0, turret:0 });
      Object.assign(camera, { x:${x}, y:${y} }); pointerTarget = null;`);
    const fireSouth = async () => {
      await mouse('mouseMoved', 640, 570);
      await until(async () => Math.abs((await snapshot()).tank.turret) < .02, 'turret aimed south');
      await mouse('mousePressed', 640, 570);
      await mouse('mouseReleased', 640, 570);
    };
    const parts = () => evaluate(`solidContact.fixtures.filter(box => box.id === ${JSON.stringify(barn)})`);
    observations.damage = {};
    // Exercise the other probability branch with an isolated copy of the same
    // profile. The live barn below still receives its shell through input.
    const dryHit = await evaluate(`(() => {
      const prop = { ...battlefield.placements.find(prop => prop.id === ${JSON.stringify(barn)}) };
      const copy = createObjectDamage([prop], art, solidContact, () => {});
      const random = Math.random;
      try {
        Math.random = () => .95;
        copy.shell({ fixture: prop.id, x: prop.x, y: prop.y });
        return copy.inspect()[0];
      } finally { Math.random = random; }
    })()`);
    assert.equal(dryHit.fire, null);
    assert.equal(dryHit.integrity, 76);
    observations.damage.unlitShell = dryHit;

    stage = 'light bump and sustained throttle';
    await put(1050, 792.5, 0);
    await key('w', true);
    const bumped = await until(async () => {
      const state = await snapshot();
      return startingBarn(state).lastImpact?.cause === 'bump' && state.tank.speed === 0 && state;
    }, 'light bump');
    await delay(550);
    assert.equal((await condition()).impacts, 1, 'Holding throttle repeated the damage');
    assert.equal(startingBarn(bumped).integrity, 93);
    assert.equal((await parts()).length, 1, 'A light bump opened the barn');
    await screenshot('bump-damage');
    await key('w', false);
    await key('s', true);
    await until(async () => (await snapshot()).tank.y > 824, 'retreat from the barn');
    await key('s', false);
    await still();
    observations.damage.bump = startingBarn(bumped);

    stage = 'shell impact and animated fire';
    await put(1099, 565, Math.PI);
    // Exercise the probability branch repeatably while keeping a real shot and flight.
    await evaluate('window.damageTestRandom = Math.random; Math.random = () => .1');
    await fireSouth();
    const ignited = await until(async () => {
      const value = await condition();
      return value.fire && value;
    }, 'projectile ignition');
    await evaluate('Math.random = window.damageTestRandom; delete window.damageTestRandom');
    assert.equal(ignited.lastImpact.cause, 'shell');
    assert(ignited.integrity <= 69 && ignited.integrity > 66);
    assert.equal(ignited.impacts, 2);
    assert.equal((await parts()).length, 1);
    const firstFireFrame = await until(async () => {
      const value = await condition();
      return value.fire?.age > .75 && value;
    }, 'visible flames and smoke');
    await screenshot('shell-fire');
    await delay(260);
    await screenshot('shell-fire-later');
    const secondFireFrame = await condition();
    assert(secondFireFrame.fire.age > firstFireFrame.fire.age);
    assert.notEqual(hash(await readFile(join(evidence, 'shell-fire.png'))),
      hash(await readFile(join(evidence, 'shell-fire-later.png'))), 'Fire frames must visually change');
    const burned = await until(async () => {
      const value = await condition();
      return !value.fire && value;
    }, 'fire burnout');
    assert(Math.abs(burned.integrity - 41) < .01, 'Fire did not add the expected damage over time');
    await screenshot('shell-and-bump');
    observations.damage.ignited = ignited;
    observations.damage.animationFrames = [firstFireFrame.fire.age, secondFireFrame.fire.age];
    observations.damage.afterFire = burned;

    stage = 'ram, breach, and drive through';
    await put(1050, 947, 0);
    await key('w', true);
    const breached = await until(async () => {
      const state = await snapshot();
      return startingBarn(state).stage === 'breached' && state;
    }, 'hard ram breaches weakened barn');
    assert.equal(startingBarn(breached).lastImpact.cause, 'ram');
    assert.equal(startingBarn(breached).impacts, 3);
    const remaining = await parts();
    assert.equal(remaining.length, 1);
    assert(remaining[0].x > 1110 && remaining[0].halfWidth < 12, 'Only the east end should stay solid');
    await screenshot('breach');
    const crossed = await until(async () => {
      const state = await snapshot();
      return state.tank.y < 630 && state;
    }, 'tank crosses the visible breach');
    assert.equal(crossed.contactFixture, null);
    await key('w', false);
    await still();
    await screenshot('through-breach');
    observations.damage.breach = startingBarn(breached);
    observations.through = { before: breached.tank, after: crossed.tank };

    stage = 'standing barn remnant and ruin';
    await put(1112, 643, Math.PI / 2);
    await key('d', true);
    const remnant = await until(async () => {
      const state = await snapshot();
      return state.contactFixture === barn && state.tank.speed === 0 && state;
    }, 'standing end remains solid');
    await key('d', false);
    assert.equal(startingBarn(remnant).stage, 'breached');
    assert.equal(startingBarn(remnant).impacts, 3, 'A stationary pivot must leave the standing end intact');
    await put(1120, 565, Math.PI);
    await fireSouth();
    const ruined = await until(async () => {
      const value = await condition();
      return value.stage === 'ruined' && value;
    }, 'remaining barn destroyed by a second shell');
    assert.equal(ruined.lastImpact.cause, 'shell');
    assert.equal(ruined.impacts, 4);
    assert.equal((await parts()).length, 0);
    await screenshot('ruin');
    observations.damage.remnantContact = remnant.tank;
    observations.damage.ruin = ruined;
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Barn damage, animated fire, and breach checks passed.');
    break verification;
  }
  async function verifySolidContact() {
    const barn = 'starting-farm-barn';
    const tractor = 'starting-farm-tractor';
    const contactTolerance = .05;
    const holdTolerance = .001;
    const putTank = async (x, y, heading) => {
      await evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:${heading}, speed:0});
        Object.assign(camera, {x:${x}, y:${y}});`);
      return snapshot();
    };
    const gap = id => evaluate(`(() => {
      const hull = orientedRectangle(tank.x, tank.y, tank.heading, tuning.hullFootprint);
      return Math.min(...solidContact.fixtures.filter(fixture => fixture.id === ${JSON.stringify(id)})
        .map(fixture => rectangleSeparation(hull, fixture)));
    })()`);
    const stopAt = id => until(async () => {
      const state = await snapshot();
      return state.contactFixture === id && state.tank.speed === 0 && state;
    }, `solid contact with ${id}`, 6000);
    const afterFrames = () => evaluate(`new Promise(resolve => {
      let remaining = 8;
      function frame() {
        if (--remaining) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    })`, true);
    observations.fixtures = await evaluate('solidContact.fixtures');
    const buildings = await evaluate(`battlefield.placements.filter(prop => prop.type.building)
      .map(prop => ({ id: prop.id, type: prop.type.id }))`);
    const fixtureIds = new Set(observations.fixtures.map(fixture => fixture.id));
    assert.deepEqual(fixtureIds, new Set([...buildings.map(building => building.id),
      ...(start.tractors?.map(item => item.id) ?? [tractor]), ...(start.hayBales?.map(item => item.id) ?? [])]));
    assert(observations.fixtures.every(box => box.radius > 0 || (box.halfWidth > 0 && box.halfLength > 0)));
    observations.buildingCoverage = { count: buildings.length, types: new Set(buildings.map(building => building.type)).size };
    assert.equal(observations.buildingCoverage.types, 15);
    assert.equal(observations.start.terrain.visibleMisses, 0);
    const visualBaseline = JSON.parse(await readFile(join(visualRoot, 'baseline', 'browser-results.json'), 'utf8'));
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), visualBaseline.screenshots['desktop-north']);
    const tractorApproach = -.4;
    observations.drives = [];
    await camera('north');
    for (const [name, id, x, y, heading, drive, retreat, expectedY] of [
      ['barn-south', barn, 1040, 930, 0, 'w', 's', 784.5],
      ['barn-north-in-reverse', barn, 1040, 562, 0, 's', 'w', 633.5],
      ...(start.tractors?.some(item => item.id === tractor) ? [] : [
        ['tractor-oblique', tractor, 1112 - Math.sin(tractorApproach) * 168,
          774 + Math.cos(tractorApproach) * 168, tractorApproach, 'w', 's', null],
      ]),
      ...(buildingContact ? [
        ['west-farmhouse', 'slate-farmhouse:-2020:708:0', -2052, 970, 0, 'w', 's', null],
        ['north-village-chapel', 'chapel:166:-1340:0', 98, -1520, Math.PI, 'w', 's', null],
        ['woodland-workshop', 'workshop:8010:5300:0', 8040, 5550, 0, 'w', 's', null],
      ] : []),
    ]) {
      stage = name;
      const before = await putTank(x, y, heading);
      await key(drive, true);
      const hit = await stopAt(id);
      assert(distance(before.tank, hit.tank) > 60);
      if (expectedY !== null) assert(Math.abs(hit.tank.y - expectedY) < contactTolerance);
      if (name === 'north-village-chapel') {
        assert(hit.tank.y > -1440 && hit.tank.y < -1390, 'Tank must enter the open corner before contacting the chapel wing');
      }
      await afterFrames();
      const held = await stopAt(id);
      assert(distance(hit.tank, held.tank) < holdTolerance, 'Tank crept forward under held throttle');
      const separation = await gap(id);
      assert(separation >= 0 && separation < contactTolerance, `Unexpected contact gap ${separation}`);
      if (drive === 'w') await screenshot(name);
      await key(drive, false);
      await key(retreat, true);
      // Clear the chapel's adjacent wing as well as the face we drove into.
      const retreatDistance = name === 'north-village-chapel' ? 70 : 30;
      const backed = await until(async () => {
        const state = await snapshot();
        return distance(held.tank, state.tank) > retreatDistance && state.contactFixture === null && state;
      }, `backing clear of ${id}`, 5000);
      await key(retreat, false);
      const backedGap = await gap(id);
      assert(backedGap > 20, 'Retreat did not clear the obstacle');
      observations.drives.push({ name, id, from: before.tank, stopped: held.tank, separation, backed: backed.tank, backedGap });
      await still();
    }
    stage = 'pivot beside the barn corner';
    // Mirror the approach when the east corner has a solid hay stack.
    const pivotFromWest = Boolean(start.hayBales?.length);
    const pivotX = pivotFromWest ? 986 : 1164;
    const pivotKey = pivotFromWest ? 'a' : 'd';
    await putTank(pivotX, 675, 0);
    await key(pivotKey, true);
    const pivoted = await stopAt(barn);
    const pivotGap = await gap(barn);
    assert(pivotGap >= 0 && pivotGap < contactTolerance);
    const turnAmount = pivoted.tank.heading * (pivotFromWest ? -1 : 1);
    assert(turnAmount > .005 && turnAmount < .25);
    await afterFrames();
    const heldPivot = await stopAt(barn);
    assert(Math.abs(heldPivot.tank.heading - pivoted.tank.heading) < holdTolerance);
    assert.deepEqual([heldPivot.tank.x, heldPivot.tank.y], [pivotX, 675]);
    await key(pivotKey, false);
    observations.pivot = { pose: heldPivot.tank, separation: pivotGap };

    stage = 'drive through nearby hay stack';
    await putTank(1180, 610, Math.PI);
    await key('w', true);
    const through = await until(async () => {
      const state = await snapshot();
      return state.tank.y > 735 && state;
    }, 'pass through the hay stack', 5000);
    await key('w', false);
    const originalHay = new Map((start.hayBales ?? []).map(bale => [bale.id, bale]));
    if (originalHay.size) assert(through.hayBales.some(bale => distance(bale, originalHay.get(bale.id)) > 2));
    else assert.equal(through.contactFixture, null);
    observations.decorativePassage = through.tank;
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('River Farms solid-contact checks passed.');
  }
  if (contact) {
    await verifySolidContact();
    break verification;
  }
  if (visual) {
    stage = 'matched River Farms views';
    const placements = await evaluate(`battlefield.placements.map(({type,key,x,y,width,height,angle,anchor}) =>
      [type?.id ?? key,x,y,width,height,angle,anchor])`);
    observations.placements = { count: placements.length, sha256: hash(JSON.stringify(placements)) };
    if (!baseline) {
      const ids = await evaluate('battlefield.placements.map(prop => prop.id)');
      assert(ids.every(id => typeof id === 'string' && id.length));
      assert.equal(new Set(ids).size, placements.length, 'Map instance IDs must be unique');
    }
    observations.views = [];
    for (const [name, x, y, heading, mode] of [
      ['north-village', -220, -1540, Math.PI / 2, 'north'],
      ['woodland-outpost', 7680, 5390, -.7, 'hull'],
    ]) {
      await evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:${heading}, speed:0});
        Object.assign(camera, {x:${x}, y:${y}});`);
      await camera(mode);
      const view = await until(async () => {
        const state = await snapshot();
        return state.terrain.buffered && state.camera.x === x && state.camera.y === y && state;
      }, `buffer near ${name}`);
      observations.views.push({ name, tank: view.tank, camera: view.camera, view: view.view });
      await screenshot(name);
    }
    stage = 'River Farms driving smoke check';
    const before = await snapshot();
    // The original forward route from the outpost now leads into a solid cabin.
    const travelKey = buildingContact || trailRollout ? 's' : 'w';
    await key(travelKey, true);
    const driven = await until(async () => {
      const state = await snapshot();
      return distance(before.tank, state.tank) > 112 && state;
    }, 'open-ground displacement');
    await key(travelKey, false);
    await still();
    observations.driving = { worldUnits: distance(before.tank, driven.tank) };
    if (trailRollout) {
      stage = 'near-spawn field trail and east bridge trail';
      for (const [name, x, y] of [['starting-farm-trail', 1045, 1055], ['east-bridge-trail', 1695, 791]]) {
        await evaluate(`Object.assign(tank, {x:${x}, y:${y}, heading:0, speed:0, turret:0});
          Object.assign(camera, {x:${x}, y:${y}}); pointerTarget = null;`);
        await camera('north');
        await until(async () => {
          const state = await snapshot();
          return state.terrain.buffered && state.camera.x === x && state.camera.y === y;
        }, `buffer near ${name}`);
        await screenshot(name);
      }
      if (!baseline) {
        const probes = [[1170.25, 1014.375, 74, 445], [1847.875, 765.125, -27, -411]];
        observations.materials = await evaluate(`${JSON.stringify(probes)}.map(([x,y,dx,dy]) => {
          const length = Math.hypot(dx,dy);
          return [-14,0,14,22].map(d => battlefield.handling.surfaceAt(x - d * dy / length, y + d * dx / length));
        })`);
        assert.deepEqual(observations.materials, Array(2).fill(['lane','grass','lane','grass']));
      }
    }
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    observations.screenshots = {};
    const screenshotNames = ['desktop-north', 'north-village', 'woodland-outpost'];
    if (trailRollout) screenshotNames.push('starting-farm-trail', 'east-bridge-trail');
    for (const name of screenshotNames) {
      observations.screenshots[name] = hash(await readFile(join(evidence, `${name}.png`)));
    }
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    if (!baseline) {
      const baselinePath = trailRollout ? join(trailRolloutRoot, 'baseline', 'browser-results.json') : intactBaseline;
      const prior = JSON.parse(await readFile(baselinePath, 'utf8'));
      assert.equal(observations.browser, prior.browser);
      assert.deepEqual(observations.views, prior.views);
      let comparablePlacements = placements;
      if (observations.placements.sha256 !== prior.placements.sha256 && start.hayBales?.length) {
        // The east stack moved 13 units south to clear the red barn wall.
        const shifted = placements.filter(([type, x, y]) => type === 'hay-bales' && x === 2290 && y === -1197);
        assert.equal(shifted.length, 1);
        comparablePlacements = placements.map(row => row === shifted[0] ? [row[0], row[1], -1210, ...row.slice(3)] : row);
        observations.authorizedPlacementChange = { type: 'hay-bales', x: 2290, previousY: -1210, currentY: -1197 };
      }
      assert.deepEqual({ count: comparablePlacements.length, sha256: hash(JSON.stringify(comparablePlacements)) }, prior.placements);
      for (const name of screenshotNames) {
        if (trailRollout && !['north-village', 'woodland-outpost'].includes(name)) {
          assert.notEqual(observations.screenshots[name], prior.screenshots[name], `Expected new ruts at ${name}`);
        } else {
          assert.equal(observations.screenshots[name], prior.screenshots[name], `Unexpected visual change at ${name}`);
        }
      }
    }
    if (baseline && roadWidthTuning) {
      const old = JSON.parse(await readFile(join(root, 'evidence', 'terrain-resistance', 'regression', 'browser-results.json'), 'utf8'));
      assert.deepEqual(observations.placements, old.placements, 'Road widening must preserve existing object placements');
      assert.notEqual(observations.screenshots['desktop-north'], old.screenshots['desktop-north'], 'Expected visible road widening');
    }
    console.log(baseline ? 'River Farms visual baseline captured.' : trailRollout ? 'Two more farm trails verified. Scenery and unaffected views match.' :
      observations.authorizedPlacementChange ? 'River Farms screenshots and all other placements match the baseline.' :
        'River Farms screenshots and placements match the baseline.');
    if (buildingContact && !baseline) await verifySolidContact();
    break verification;
  }
  observations.northUpFrameSample = await evaluate(`new Promise(resolve => {
    const intervals = [];
    function sample(previous) {
      requestAnimationFrame(now => {
        if (previous !== undefined) intervals.push(now - previous);
        if (intervals.length < 120) sample(now);
        else resolve(intervals);
      });
    }
    sample();
  })`, true);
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

  await checkMobileControls();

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
  siteServer?.closeAllConnections();
  siteServer?.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 160 }).catch(() => {});
}
