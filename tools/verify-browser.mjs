import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../', import.meta.url));
async function listConfigurationJson(directory = join(root, 'config'), prefix = 'config') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async entry => entry.isDirectory()
    ? listConfigurationJson(join(directory, entry.name), `${prefix}/${entry.name}`)
    : entry.name.endsWith('.json') ? [`${prefix}/${entry.name}`] : []));
  return files.flat().sort();
}
const exploration = process.argv.includes('--exploration');
const vehicleRoster = process.argv.includes('--vehicle-roster');
const loadedTow = process.argv.includes('--loaded-tow');
const towBridge = process.argv.includes('--tow-bridge');
const mudRecovery = process.argv.includes('--mud-recovery');
const fuelDepot = process.argv.includes('--fuel-depot');
const debugMenuTest = process.argv.includes('--debug-menu');
const settingsCameraTest = process.argv.includes('--settings-camera');
const damageDashboardTest = process.argv.includes('--damage-dashboard');
const fuelDashboardTest = damageDashboardTest || process.argv.includes('--fuel-dashboard') || process.argv.includes('--fuel-gauge-position');
const driveSmokeTest = process.argv.includes('--drive-smoke');
const ammunitionTest = process.argv.includes('--ammunition');
const eastRoadGate = process.argv.includes('--east-road-gate');
const vehicleShellArt = process.argv.includes('--vehicle-shell-art');
const vehicleCollisions = process.argv.includes('--vehicle-collisions');
const towTrain = process.argv.includes('--tow-train');
const towPractice = process.argv.includes('--tow-practice');
const repairPostSurvey = process.argv.includes('--repair-post-survey');
const repairPost = process.argv.includes('--repair-post');
const buildingRepair = process.argv.includes('--building-repair');
const pwaIcons = process.argv.includes('--pwa-icons');
const lightTankConfigurationPwa = process.argv.includes('--light-tank-config-pwa');
const entityConfigurationPwa = process.argv.includes('--entity-config-pwa');
const lightTankConfigurationTest = process.argv.includes('--light-tank-config-test');
const entityConfigurationSmoke = process.argv.includes('--entity-config-smoke');
const bridgelayerTest = process.argv.includes('--bridgelayer');
const configurationPwa = process.argv.includes('--configuration-pwa') || lightTankConfigurationPwa || entityConfigurationPwa;
const entityConfigurationPaths = entityConfigurationPwa ? await listConfigurationJson() : [];
const pwa = pwaIcons || configurationPwa || process.argv.includes('--pwa');
const vehicleGuide = process.argv.includes('--vehicle-guide');
const vehicleBoarding = process.argv.includes('--vehicle-boarding');
const vehicleService = process.argv.includes('--vehicle-service');
const serviceBayRepairTest = process.argv.includes('--service-bay-repair');
const driveableVehicles = vehicleGuide || vehicleBoarding || vehicleService || process.argv.includes('--vehicles');
const fordTraversal = process.argv.includes('--fords');
const riverGuide = process.argv.includes('--river-guide');
const riverRegression = process.argv.includes('--river-regression');
const bridgeDestruction = process.argv.includes('--bridge-damage');
const riverTraversal = fordTraversal || riverGuide || bridgeDestruction || process.argv.includes('--river');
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
const riverVisualBaseline = join(root, 'evidence', 'river-farms', 'visual-baseline', 'browser-results.json');
const newVisualBaseline = join(roadWidthRoot, 'baseline', 'browser-results.json');
const intactBaseline = existsSync(riverVisualBaseline) ? riverVisualBaseline :
  existsSync(rolloutVisualBaseline) ? rolloutVisualBaseline : existsSync(newVisualBaseline) ? newVisualBaseline :
  join(root, 'evidence', 'building-contact', 'baseline', 'browser-results.json');
const visualRoot = roadWidthTuning || existsSync(newVisualBaseline) ? roadWidthRoot :
  join(root, 'evidence', buildingContact ? 'building-contact' : 'map-visual');
const trailRoot = join(root, 'evidence', 'farm-trail');
const evidence = process.env.IRON_SALVO_EVIDENCE || (ammunitionTest ? join(root, 'evidence', 'compact-ammunition') :
  towPractice ? join(root, 'evidence', 'tow-practice') :
  eastRoadGate ? join(root, 'evidence', 'field-repair-post', 'east-road-gate') :
  debugMenuTest ? join(root, 'evidence', 'debug-menu') :
  settingsCameraTest ? join(root, 'evidence', 'menu-cleanup', 'camera-selector') :
  damageDashboardTest ? join(root, 'evidence', 'damage-dashboard') :
  fuelDashboardTest ? join(root, 'evidence', 'menu-cleanup', 'fuel-dashboard') :
  fuelDepot ? join(root, 'evidence', 'fuel-logistics') :
  towBridge ? join(root, 'evidence', 'tow-bridge') :
  towTrain ? join(root, 'evidence', 'tow-train') :
  mudRecovery ? join(root, 'evidence', 'mud-recovery') :
  vehicleCollisions ? join(root, 'evidence', 'vehicle-collisions') :
  vehicleShellArt ? join(root, 'evidence', 'vehicle-shell-art') :
  entityConfigurationSmoke ? join(root, 'evidence', 'configuration', 'phase3-gameplay') :
  lightTankConfigurationTest ? join(root, 'evidence', 'configuration', 'light-tank') :
  loadedTow ? join(root, 'evidence', 'loaded-tow') :
  serviceBayRepairTest ? join(root, 'evidence', 'field-repair-post', 'service-bay-repair') :
  vehicleRoster ? join(root, 'evidence', 'vehicle-roster') :
  exploration ? join(root, 'evidence', 'exploration') :
  repairPostSurvey ? join(root, 'evidence', 'field-repair-post', 'survey') :
  buildingRepair ? join(root, 'evidence', 'field-repair-post', 'building-repair') :
  repairPost ? join(root, 'evidence', 'field-repair-post', 'outpost') :
  vehicleService ? join(root, 'evidence', 'vehicle-service') :
  driveableVehicles ? join(root, 'evidence', 'driveable-vehicles', ...(vehicleGuide ? ['guide'] : vehicleBoarding ? ['boarding'] : [])) :
  riverTraversal ? join(root, 'evidence', 'river-farms', fordTraversal ? 'fords' : bridgeDestruction ? 'bridges' : riverGuide ? 'guide' : 'traversal') :
  riverRegression ? join(root, 'evidence', 'river-farms', pwa ? 'offline-regression' :
    visual ? (baseline ? 'visual-baseline' : 'map-regression') : 'handling-regression') :
  hosted ? join(root, 'evidence', 'pwa', 'hosted') : pwaIcons ? join(root, 'evidence', 'pwa', 'icons') : configurationPwa ? join(root, 'evidence', entityConfigurationPwa ? 'configuration/phase3-pwa' : lightTankConfigurationPwa ? 'configuration/light-tank-pwa' : 'configuration-infrastructure') : pwa ? join(root, 'evidence', 'pwa') :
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
  join(visual ? visualRoot : join(root, 'evidence', 'phase-1'), baseline ? 'baseline' : 'verified'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
// The approved Field Repair Post spawn replaced the older farm-bridge startup view.
const fieldPostStartupHash = hash(await readFile(join(root, 'evidence', 'fuel-logistics', 'terrain-startup-baseline.png')));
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
  async function markedScreenshot(name, labels) {
    await evaluate(`${JSON.stringify(labels)}.forEach(([name,x,y]) => {
      const position = worldToScreen(x,y);
      const label = document.createElement('span');
      label.dataset.guideMarker = '';
      label.textContent = name;
      Object.assign(label.style, {position:'fixed', left:position.x+'px', top:position.y+'px',
        transform:'translate(-50%,calc(-100% - 10px))', border:'1px solid #e4d6a2', borderRadius:'4px',
        background:'#172019', color:'#fff5d3', padding:'5px 8px', font:'bold 15px system-ui', zIndex:5});
      document.body.append(label);
      const marker = document.createElement('span');
      marker.dataset.guideMarker = '';
      Object.assign(marker.style, {position:'fixed', left:position.x+'px', top:position.y+'px',
        transform:'translate(-50%,-50%)', width:'9px', height:'9px', borderRadius:'50%',
        border:'2px solid #172019', background:'#ffe290', zIndex:5});
      document.body.append(marker);
    })`);
    await screenshot(name);
    await evaluate(`document.querySelectorAll('[data-guide-marker]').forEach(marker => marker.remove())`);
  }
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
  if (!hosted) {
    if (pwa) for (const version of (pwaIcons ? ['test-a'] : ['test-a', 'test-b'])) {
      execFileSync(process.execPath, [join(root, 'build-site.cjs'), join(profile, version), version]);
    }
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
      '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
    siteServer = createServer(async (request, response) => {
      const url = new URL(request.url, 'http://localhost');
      const developmentRoot = (debugMenuTest || settingsCameraTest || fuelDashboardTest || ammunitionTest) && !url.pathname.startsWith('/iron-salvo/');
      const file = developmentRoot ? (url.pathname.slice(1) || 'index.html') :
        url.pathname.slice('/iron-salvo/'.length) || 'index.html';
      const allowedPath = developmentRoot ? /^\/[\w/.-]*$/.test(url.pathname) : /^\/iron-salvo\/[\w/.-]*$/.test(url.pathname);
      if (!networkAvailable || !allowedPath || file.includes('..') || !types[extname(file)]) {
        response.writeHead(networkAvailable ? 404 : 503).end();
        return;
      }
      try {
        const bytes = await readFile(join(pwa ? join(profile, release) : root, file));
        response.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' }).end(bytes);
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise(resolve => siteServer.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${siteServer.address().port}`;
    launchUrl = debugMenuTest || settingsCameraTest || fuelDashboardTest || ammunitionTest || driveSmokeTest ? `${origin}/?verify&spawn=field-post` : `${origin}/iron-salvo/?verify`;
  }
  if (!mudRecovery && !debugMenuTest && !settingsCameraTest && !fuelDashboardTest) launchUrl += '&spawn=field-post';
  const verificationUrl = overrides => {
    const url = new URL(launchUrl);
    for (const [key, value] of Object.entries(overrides ?? {})) {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    return url.href;
  };
  if (fuelDepot) launchUrl = verificationUrl({ spawn: 'fuel-depot' });
  await send('Page.navigate', { url: launchUrl });
  if (damageDashboardTest) {
    stage = 'vehicle integrity dashboard';
    await until(snapshot, 'game startup', 150000);
    const states = [];
    const capture = async (name, percent, color) => {
      const view = await evaluate(`(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const dash = box('#fuel-dashboard'), icon = box('.damage-gauge svg'), track = box('.damage-track');
        const modal = box('#vehicle-recovery');
        return { vehicle: fleet.active.prop.id, integrity: fleet.active.integrity, max: fleet.active.profile.integrity,
          fill: box('.damage-fill').width / (track.width - 2), color: getComputedStyle(damageFill).backgroundColor,
          iconColor: getComputedStyle(damageGauge.querySelector('svg')).color,
          width: dash.width, trackWidth: track.width, auxiliary: !document.querySelector('.fuel-absent').getBoundingClientRect().width,
          fits: icon.left >= dash.left && icon.right < track.left && track.right <= dash.right &&
            icon.top >= box('.fuel-gauges').bottom && icon.bottom <= dash.bottom &&
            (!document.body.classList.contains('touch') || (dash.left >= box('#drive').right && dash.right <= innerWidth - box('#drive').right)),
          covered: modal.bottom > dash.top && modal.left < dash.right && modal.right > dash.left && modal.top < dash.bottom };
      })()`);
      states.push({name,...view});
      await screenshot(name);
      assert(view.fits && !view.covered, JSON.stringify(view));
      assert(Math.abs(view.fill - percent/100) < .001, JSON.stringify(view));
      if (color) assert.equal(view.color, color);
    };
    await capture('desktop',100,'rgb(123, 227, 43)');
    await layout(390,844,true);
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await touch('touchStart',[point(10,195,420)]); await touch('touchEnd',[]);
    for (const [percent,name,color] of [[65,'yellow','rgb(255, 220, 47)'],[35,'orange','rgb(255, 139, 33)'],[10,'red','rgb(255, 64, 56)']]) {
      await evaluate(`fleet.active.integrity = fleet.active.profile.integrity * ${percent}/100`);
      await until(() => evaluate(`damageGauge.dataset.level === '${name}'`), name);
      await capture(name,percent,color);
    }
    await layout(320,568,true);
    await evaluate("fleet.debugTakeControl('fuel-depot-truck'); configureActiveVehicle()");
    await until(() => evaluate("damageGauge.dataset.level === 'green'"), 'truck integrity');
    await capture('auxiliary',100);
    assert(states.at(-1).auxiliary && !states[1].auxiliary);
    await layout(844,390,true);
    await evaluate("fleet.debugTakeControl('player-tank'); configureActiveVehicle()");
    await until(() => evaluate("damageGauge.dataset.level === 'red'"), 'original tank condition');
    await capture('landscape',10);
    await evaluate('fleet.shell({fixture:fleet.active.prop.id,x:tank.x,y:tank.y})');
    await until(() => evaluate('recoveryDialog.open'), 'disabled tank');
    const pose = () => evaluate('({x:tank.x,y:tank.y,time:simulationTime})');
    const before = await pose();
    await key('w',true);
    const phases = [];
    for (const opacity of ['1','0','1']) {
      await until(() => evaluate(`getComputedStyle(damageGauge.querySelector('svg')).opacity === '${opacity}'`), 'icon blink');
      phases.push(await evaluate('({time:performance.now(),width:damageFill.getBoundingClientRect().width})'));
    }
    await key('w',false);
    const after = await pose();
    assert(after.time > before.time && distance(before,after) === 0 && phases.every(p => p.width === 0));
    await evaluate(`(() => {
      const blink = damageGauge.querySelector('svg').getAnimations()[0];
      blink.pause();
      blink.currentTime = 0;
    })()`);
    await capture('disabled',0);
    assert.equal(states.at(-1).iconColor,'rgb(255, 51, 46)');
    await layout(568,320,true);
    await capture('disabled-short',0);
    assert.deepEqual(errors,[]);
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({states,phases,before,after,errors},null,2)+'\n');
    console.log('Damage dashboard and disabled driving verified.');
    break verification;
  }
  if (fuelDashboardTest) {
    stage = 'responsive in-game fuel dashboard and live vehicle fuel values';
    const initialState = await until(() => snapshot(), 'fuel dashboard game startup', 150000);
    await evaluate('fleet.active.engineFuel=undefined');
    const recoveredFuel = await until(async () => {
      const state = await snapshot();
      return Number.isFinite(state.vehicles.find(v=>v.id==='player-tank')?.engineFuel) ? state : false;
    }, 'game recovers from a missing fuel value');
    assert(recoveredFuel.vehicles.find(v=>v.id==='player-tank').engineFuel > 0);
    await key('w', true);
    const moved = await until(async () => {
      const state = await snapshot();
      return Math.hypot(state.tank.x-initialState.tank.x,state.tank.y-initialState.tank.y)>5 ? state : false;
    }, 'tank movement after fuel recovery');
    await key('w', false);
    const desktopViews = [];
    for (const [width,height,name] of [[1280,720,'16x9'],[1280,960,'4x3'],[2560,1080,'ultrawide']]) {
      await layout(width,height,false);
      const view = await evaluate(`(() => {const dashboard=document.querySelector('#fuel-dashboard'), box=dashboard.getBoundingClientRect();
        return {width:innerWidth,height:innerHeight,display:getComputedStyle(dashboard).display,
          left:box.left,right:innerWidth-box.right,top:box.top,bottom:innerHeight-box.bottom,
          engine:dashboard.querySelector('[data-fuel-gauge="engine"]').getAttribute('aria-label'),
          auxiliary:dashboard.querySelector('[data-fuel-gauge="auxiliary"]').getAttribute('aria-label'),
          forbiddenText:dashboard.textContent.includes('90/90 gal')||dashboard.textContent.includes('N/A')};})()`);
      assert.notEqual(view.display,'none',JSON.stringify(view));
      assert(view.right>=0&&view.right<=14&&view.bottom>=0&&view.bottom<=14,JSON.stringify(view));
      assert.equal(view.engine,'Engine fuel 90.0 of 90 gallons');
      assert.equal(view.auxiliary,'Auxiliary fuel not available'); assert.equal(view.forbiddenText,false);
      desktopViews.push({name,...view});
      if (name==='16x9') await screenshot('fuel-dashboard-desktop-16x9');
    }
    const changedVehicle = await evaluate(`(() => {const result=fleet.debugTakeControl('fuel-depot-truck');
      if (!result.ok) throw new Error(result.reason); configureActiveVehicle(); return fleet.active.prop.id; })()`);
    assert.equal(changedVehicle,'fuel-depot-truck');
    const fullFuelTruck = await until(async () => {const values=await evaluate(`(() => ({engine:document.querySelector('[data-fuel-gauge="engine"]').getAttribute('aria-label'),
      auxiliary:document.querySelector('[data-fuel-gauge="auxiliary"]').getAttribute('aria-label')}))()`);
      return values.engine==='Engine fuel 120.0 of 120 gallons'&&values.auxiliary==='Auxiliary fuel 800.0 of 800 gallons'&&values;},
      'live engine and auxiliary gauges for the fuel truck');
    assert.equal(fullFuelTruck.engine,'Engine fuel 120.0 of 120 gallons');
    assert.equal(fullFuelTruck.auxiliary,'Auxiliary fuel 800.0 of 800 gallons');
    // Measure the displayed needle relative to its hub, independent of the ARIA text.
    const checkDials = async () => {
      const dials = await evaluate(`Array.from(document.querySelectorAll('.fuel-gauge'), gauge => {
        const engine = gauge.dataset.fuelGauge === 'engine';
        const fraction = engine ? fleet.active.engineFuel / fleet.active.profile.fuelTankCapacityGallons
          : fleet.active.auxiliaryFuel / fleet.active.profile.auxiliaryFuelCapacityGallons;
        const hub = gauge.querySelector('.fuel-hub').getBoundingClientRect();
        const needle = gauge.querySelector('[data-fuel-needle]');
        const matrix = needle.getScreenCTM();
        const pivot = new DOMPoint(32,30).matrixTransform(matrix);
        const tip = new DOMPoint(32,7).matrixTransform(matrix);
        return {fraction, width:hub.width, pivotError:Math.hypot(pivot.x-hub.x-hub.width/2,pivot.y-hub.y-hub.height/2),
          angle:Math.atan2(tip.x-pivot.x,pivot.y-tip.y)*180/Math.PI,
          fill:1-Number(gauge.querySelector('.fuel-level').getAttribute('stroke-dashoffset')),
          empty:gauge.classList.contains('empty'), low:gauge.classList.contains('low')};
      })`);
      for (const dial of dials) {
        assert(dial.width > 0 && dial.pivotError < .1, JSON.stringify(dial));
        assert(Math.abs(dial.angle - (180 * dial.fraction - 90)) < .01, JSON.stringify(dial));
        assert(Math.abs(dial.fill - dial.fraction) < .0001);
        assert.equal(dial.empty, dial.fraction === 0);
        assert.equal(dial.low, dial.fraction > 0 && dial.fraction <= .2);
      }
      return dials;
    };
    const readings = {full:await checkDials()};
    await evaluate('fleet.consumeFuel(60 * 6.2 * 5280, 1); fleet.active.auxiliaryFuel=80');
    await until(() => evaluate("fuelStatus.textContent.includes('Engine 60.0')"), 'half tank after consumption');
    readings.mixed = await checkDials();
    await evaluate('fleet.active.engineFuel=12');
    await until(() => evaluate("fuelStatus.textContent.includes('Engine 12.0')"), 'low engine fuel');
    readings.low = await checkDials();
    const lowFuelTruck = await evaluate(`(() => ({engine:document.querySelector('[data-fuel-gauge="engine"]').getAttribute('aria-label'),
      auxiliary:document.querySelector('[data-fuel-gauge="auxiliary"]').getAttribute('aria-label'),
      engineLow:document.querySelector('[data-fuel-gauge="engine"]').classList.contains('low'),
      auxiliaryLow:document.querySelector('[data-fuel-gauge="auxiliary"]').classList.contains('low')}))()`);
    assert.equal(lowFuelTruck.engine,'Engine fuel 12.0 of 120 gallons');
    assert.equal(lowFuelTruck.auxiliary,'Auxiliary fuel 80.0 of 800 gallons');
    assert.equal(lowFuelTruck.engineLow,true); assert.equal(lowFuelTruck.auxiliaryLow,true);
    await evaluate('fuelDumpButton.click()');
    await until(() => evaluate("fuelStatus.textContent.includes('Engine 0.0')"), 'dumped engine');
    readings.emptyEngine = await checkDials();
    await evaluate('fuelSelfButton.click()');
    await until(() => evaluate("fleet.active.engineFuel>0 && !document.querySelector('.fuel-gauge.empty')"), 'self refuel');
    readings.refueled = await checkDials();
    await evaluate('fuelDumpAuxButton.click()');
    await until(() => evaluate("fuelStatus.textContent.includes('Auxiliary 0.0')"), 'dumped auxiliary');
    readings.emptyAux = await checkDials();
    await evaluate(`(() => {const result=fleet.debugTakeControl('player-tank');
      if (!result.ok) throw new Error(result.reason); configureActiveVehicle(); })()`);
    await layout(390,844,true);
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await touch('touchStart',[point(10,195,420)]); await touch('touchEnd',[]);
    const touchViews=[];
    for (const [width,height,name] of [[390,844,'portrait'],[320,568,'narrow-portrait'],[844,390,'landscape'],
      [320,568,'truck'],[351,640,'truck-tight'],[844,390,'truck-landscape']]) {
      if (name==='truck') {
        await evaluate(`fleet.debugTakeControl('fuel-depot-truck'); configureActiveVehicle();
          fleet.active.engineFuel=60; fleet.active.auxiliaryFuel=80`);
        await until(() => evaluate("fuelStatus.textContent.includes('Engine 60.0')"), 'truck after switching');
      }
      if (name==='truck-landscape') {
        await evaluate('fuelDumpButton.click()');
        await until(() => evaluate("fuelStatus.textContent.includes('Engine 0.0')"), 'empty on touch screen');
      }
      await layout(width,height,true);
      if (name.startsWith('truck')) await checkDials();
      const view=await evaluate(`(() => {const dashboard=document.querySelector('#fuel-dashboard').getBoundingClientRect();
        const left=document.querySelector('#drive').getBoundingClientRect(), right=document.querySelector('#aim').getBoundingClientRect();
        const action=document.querySelector('.vehicle-action'), actionBox=action.getBoundingClientRect();
        return {width:innerWidth,height:innerHeight,left:dashboard.left,right:dashboard.right,
          gaugeWidth:dashboard.width,gaugeHeight:dashboard.height,
          absent:document.querySelector('.fuel-absent').getBoundingClientRect().width>0,
          display:getComputedStyle(document.querySelector('#fuel-dashboard')).display,
          driveRight:left.right,aimLeft:right.left,
          clearOfControls:dashboard.left>=left.right&&dashboard.right<=
            (document.body.classList.contains('vehicle-unarmed') ? innerWidth-left.right : right.left),
          overlapsAction:!action.hidden&&dashboard.left<actionBox.right&&dashboard.right>actionBox.left&&
            dashboard.top<actionBox.bottom&&dashboard.bottom>actionBox.top};})()`);
      assert.notEqual(view.display,'none',JSON.stringify(view));
      assert(view.clearOfControls,JSON.stringify(view));
      assert.equal(view.absent,!name.startsWith('truck'));
      assert.equal(view.overlapsAction,false,JSON.stringify(view));
      touchViews.push({name,...view});
      if (name==='portrait') await screenshot('fuel-dashboard-mobile-portrait');
      if (name==='narrow-portrait') await screenshot('fuel-dashboard-mobile-narrow-portrait');
      if (name==='landscape') await screenshot('fuel-dashboard-mobile-landscape');
      if (name==='truck' || name==='truck-landscape') await screenshot('fuel-dashboard-'+name);
    }
    assert.deepEqual(errors,[],'Fuel dashboard reports no runtime errors.');
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({desktopViews,fullFuelTruck,lowFuelTruck,readings,touchViews,runtimeErrors:errors},null,2)+'\n');
    console.log('The live fuel dashboard displays actual engine and auxiliary levels across desktop and touch aspect ratios, including narrow portrait.');
    break verification;
  }
  if (settingsCameraTest) {
    stage = 'camera selector under Settings on desktop and mobile';
    await until(() => snapshot(), 'camera settings game startup', 150000);
    const placement = await evaluate(`(() => { const camera=document.querySelector('#camera');
      const settings=document.querySelector('#field-settings'); return {inside:settings.contains(camera),
        visibleInHud:Boolean(camera.closest('.hud-tools')),initial:camera.value}; })()`);
    assert.deepEqual(placement,{inside:true,visibleInHud:false,initial:'north'});
    assert.equal((await snapshot()).camera.mode,'north');
    const openSettings = async method => {
      const action = await evaluate(`(() => { const b=document.querySelector('[data-open-settings]');
        const r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,width:innerWidth,height:innerHeight}; })()`);
      assert(action.x>0&&action.x<action.width&&action.y>0&&action.y<action.height);
      if (method === 'touch') {
        await touch('touchStart',[point(9,action.x,action.y)]);
        await touch('touchEnd',[]);
      } else {
        await mouse('mousePressed',action.x,action.y);
        await mouse('mouseReleased',action.x,action.y);
      }
      await until(() => evaluate("document.querySelector('#field-settings').open"),`${method} opens Settings`);
    };
    await openSettings('mouse');
    await screenshot('settings-camera-desktop');
    await camera('hull');
    assert.equal((await snapshot()).camera.mode,'hull');
    await evaluate("document.querySelector('#field-settings').close()");
    await layout(390,844,true);
    await openSettings('touch');
    await screenshot('settings-camera-mobile');
    await camera('north');
    assert.equal((await snapshot()).camera.mode,'north');
    assert.deepEqual(errors,[],'Settings camera controls report no runtime errors.');
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({placement,desktop:'hull-heading-up',mobile:'north-up',runtimeErrors:errors},null,2)+'\n');
    console.log('Camera selection is under Settings, absent from the always-visible HUD, and both camera modes remain available by mouse and touch.');
    break verification;
  }
  if (debugMenuTest) {
    stage = 'hidden debug menu sequence and teleport/switch actions';
    await until(() => snapshot(), 'debug menu game startup', 150000);
    const menuOpen = () => evaluate("document.querySelector('[data-debug-menu]').open");
    assert.equal(await menuOpen(), false, 'The debug menu starts closed.');
    const typeSequence = async () => {
      for (const letter of ['u','i','o']) { await key(letter,true); await key(letter,false); }
    };
    await typeSequence();
    await until(menuOpen, 'u-i-o opens the debug menu');
    const menuItems = await evaluate(`Array.from(document.querySelectorAll('[data-debug-menu-item]'))
      .map(item=>({id:item.dataset.debugMenuItem,label:item.querySelector('summary').textContent}))`);
    assert.deepEqual(menuItems.map(item=>item.id), ['teleport-location','change-vehicle','swap-vehicle']);
    const locationOptions = await evaluate(`Array.from(document.querySelector('[data-debug-menu-item="teleport-location"] select').options)
      .map(({value,textContent})=>({value,label:textContent}))`);
    for (const label of ['Field Repair Post','Service Bay','Fuel Depot','Mud Proving Ground','North Meadow Ford',
      'South Meadow Ford','Lower River Ford','Wood Bridge','Steel Bridge']) {
      assert(locationOptions.some(option=>option.label===label),`Missing teleport location: ${label}`);
    }
    await screenshot('debug-menu-open');
    const beforeTeleport = await evaluate(`(() => {
      const active=fleet.active; active.engineFuel=Math.max(0,active.engineFuel-5); Math.random=()=>.99;
      fleet.crash({fixture:'debug-menu-test-impact',point:{x:tank.x,y:tank.y-18},normal:[0,-1],
        pose:{x:tank.x,y:tank.y,heading:tank.heading}},62,false);
      return {id:active.prop.id,integrity:active.integrity,fuel:active.engineFuel,marks:active.marks.length,
        url:location.href};
    })()`);
    await evaluate(`(() => { const section=document.querySelector('[data-debug-menu-item="teleport-location"]');
      section.open=true; const select=section.querySelector('select'); select.value='fuel-depot';
      section.querySelector('button').click(); })()`);
    const teleported = await until(async()=>{const state=await snapshot(); return state.tank.x < -2840 && state.tank.x > -3240 &&
      state.tank.y > 2350 && state.tank.y < 2750 && state;},'teleport to the Fuel Depot without a page reload');
    const afterTeleport = await evaluate(`({id:fleet.active.prop.id,integrity:fleet.active.integrity,fuel:fleet.active.engineFuel,
      marks:fleet.active.marks.length,url:location.href,status:document.querySelector('[data-debug-status]').textContent})`);
    assert.equal(afterTeleport.id,beforeTeleport.id);
    assert.equal(afterTeleport.integrity,beforeTeleport.integrity);
    assert.equal(afterTeleport.fuel,beforeTeleport.fuel);
    assert.equal(afterTeleport.marks,beforeTeleport.marks);
    assert.equal(afterTeleport.url,beforeTeleport.url);
    assert(afterTeleport.status.includes('Fuel Depot'));
    const targetBefore=await evaluate(`(() => { const target=fleet.vehicles.get('starting-farm-tractor');
      const option=document.querySelector('[data-debug-menu-item="change-vehicle"] select option[value="starting-farm-tractor"]');
      return {id:target.prop.id,x:target.prop.x,y:target.prop.y,integrity:target.integrity,fuel:target.engineFuel,
        allied:target.allied,disabled:option.disabled}; })()`);
    assert.equal(targetBefore.allied,false,'The remote civilian vehicle starts undiscovered and uncommandeered.');
    assert.equal(targetBefore.disabled,false,JSON.stringify(targetBefore));
    await evaluate(`(() => { const section=document.querySelector('[data-debug-menu-item="change-vehicle"]');
      section.open=true; const select=section.querySelector('select'); select.value='starting-farm-tractor';
      section.querySelector('button').click(); })()`);
    const changedVehicle=await until(async()=>{const state=await snapshot();
      return state.vehicles.find(vehicle=>vehicle.id==='starting-farm-tractor')?.occupied && state;},
      'direct switch to the selected remote civilian tractor');
    const targetAfter=await evaluate(`(() => { const v=fleet.active; return {id:v.prop.id,x:v.prop.x,y:v.prop.y,
      integrity:v.integrity,fuel:v.engineFuel,allied:v.allied,commandeered:v.commandeered,
      previous:fleet.vehicles.get('${beforeTeleport.id}').prop}; })()`);
    assert.equal(targetAfter.id,'starting-farm-tractor');
    assert.equal(targetAfter.x,targetBefore.x); assert.equal(targetAfter.y,targetBefore.y);
    assert.equal(targetAfter.integrity,targetBefore.integrity); assert.equal(targetAfter.fuel,targetBefore.fuel);
    assert.equal(targetAfter.allied,true); assert.equal(targetAfter.commandeered,true);
    const previousAfter=changedVehicle.vehicles.find(vehicle=>vehicle.id===beforeTeleport.id);
    assert.equal(previousAfter.occupied,false); assert.equal(previousAfter.integrity,beforeTeleport.integrity);
    assert.equal(previousAfter.engineFuel,beforeTeleport.fuel);
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await layout(414,860,true);
    const touchTeleport=await evaluate(`(() => { const section=document.querySelector('[data-debug-menu-item="teleport-location"]');
      section.open=true; section.querySelector('select').value='service-bay';
      const b=section.querySelector('button').getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2,
        width:innerWidth,height:innerHeight}; })()`);
    assert(touchTeleport.x>0&&touchTeleport.x<touchTeleport.width&&touchTeleport.y>0&&touchTeleport.y<touchTeleport.height);
    await touch('touchStart',[point(7,touchTeleport.x,touchTeleport.y)]); await touch('touchEnd',[]);
    const touchTeleported=await until(async()=>{const state=await snapshot(); return Math.abs(state.tank.x+3158)<200&&
      Math.abs(state.tank.y-2001)<200&&state;},'touch teleports the selected vehicle to the service bay');
    await screenshot('debug-menu-touch-teleport');
    const beforeSwap = await evaluate(`(() => ({id:fleet.active.prop.id,type:fleet.active.prop.type.id,
      x:tank.x,y:tank.y,heading:tank.heading,otherVehicles:fleet.inspect().filter(v=>v.id!==fleet.active.prop.id)
        .map(({id,type,x,y,heading,integrity,engineFuel})=>({id,type,x,y,heading,integrity,engineFuel}))}))()`);
    const swapOptions = await evaluate(`Array.from(document.querySelector('[data-debug-menu-item="swap-vehicle"] select').options)
      .map(({value,textContent})=>({value,label:textContent}))`);
    assert(swapOptions.some(option=>option.value==='field-jeep'),'Swap vehicle lists vehicle types, including the field Jeep.');
    const swapButton = await evaluate(`(() => { const section=document.querySelector('[data-debug-menu-item="swap-vehicle"]');
      section.open=true; const select=section.querySelector('select'); select.value='field-jeep';
      const b=section.querySelector('button').getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2,
        width:innerWidth,height:innerHeight}; })()`);
    assert(swapButton.x>0&&swapButton.x<swapButton.width&&swapButton.y>0&&swapButton.y<swapButton.height);
    await touch('touchStart',[point(8,swapButton.x,swapButton.y)]); await touch('touchEnd',[]);
    const swapped = await until(async()=>{const state=await snapshot();return state.vehicles.find(v=>v.id===beforeSwap.id)?.type==='field-jeep'&&state;},
      'touch swaps the current vehicle type at the same location');
    const afterSwap = await evaluate(`(() => ({id:fleet.active.prop.id,type:fleet.active.prop.type.id,
      x:tank.x,y:tank.y,heading:tank.heading,integrity:fleet.active.integrity,integrityCapacity:fleet.active.profile.integrity,
      engineFuel:fleet.active.engineFuel,engineFuelCapacity:fleet.active.profile.fuelTankCapacityGallons,
      auxiliaryFuel:fleet.active.auxiliaryFuel,auxiliaryFuelCapacity:fleet.active.profile.auxiliaryFuelCapacityGallons,
      otherVehicles:fleet.inspect().filter(v=>v.id!==fleet.active.prop.id)
        .map(({id,type,x,y,heading,integrity,engineFuel})=>({id,type,x,y,heading,integrity,engineFuel})),
      status:document.querySelector('[data-debug-status]').textContent}))()`);
    assert.equal(afterSwap.id,beforeSwap.id); assert.equal(afterSwap.type,'field-jeep');
    assert.equal(afterSwap.x,beforeSwap.x); assert.equal(afterSwap.y,beforeSwap.y);
    assert.equal(afterSwap.heading,beforeSwap.heading);
    assert.equal(afterSwap.integrity,afterSwap.integrityCapacity);
    assert.equal(afterSwap.engineFuel,afterSwap.engineFuelCapacity);
    assert.equal(afterSwap.auxiliaryFuel,afterSwap.auxiliaryFuelCapacity);
    assert.deepEqual(afterSwap.otherVehicles,beforeSwap.otherVehicles,'Swapping leaves all other map vehicles untouched.');
    assert(afterSwap.status.includes('Swapped vehicle to'));
    await screenshot('debug-menu-touch-swap-vehicle');
    await evaluate("document.querySelector('[data-debug-menu]').close()");
    await screenshot('debug-menu-swapped-vehicle-gameplay');
    const localOrigin=new URL(launchUrl).origin;
    await send('Page.navigate',{url:`${localOrigin}/iron-salvo/?verify&spawn=field-post`});
    await until(()=>snapshot(),'packaged debug menu startup',150000);
    assert.equal(await menuOpen(),false);
    await typeSequence();
    await until(menuOpen,'u-i-o opens debug menu on packaged path');
    const packagedMenu=await evaluate(`({path:location.pathname,items:Array.from(document.querySelectorAll('[data-debug-menu-item]'))
      .map(item=>item.dataset.debugMenuItem)})`);
    assert.deepEqual(packagedMenu,{path:'/iron-salvo/',items:['teleport-location','change-vehicle','swap-vehicle']});
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({sequence:['u','i','o'],menuItems,locationOptions,
      beforeTeleport,afterTeleport,targetBefore,targetAfter,beforeSwap,afterSwap,swapOptions,packagedMenu,
      touchTeleport:{x:touchTeleported.tank.x,y:touchTeleported.tank.y},runtimeErrors:errors},null,2)+'\n');
    console.log('The u-i-o debug menu teleported, switched to an existing remote vehicle, swapped the current vehicle type in place, and handled touch on local and packaged paths.');
    break verification;
  }
  if (serviceBayRepairTest) {
    stage = 'board the damaged Jeep at the service bay';
    await until(() => snapshot(), 'service-bay repair game startup', 150000);
    await evaluate(`(() => {
      const bay={x:-3158,y:2001,width:152,length:140}, jeep=fleet.vehicles.get('field-post-medical-jeep');
      fleet.moveParkedVehicle(jeep,{x:bay.x,y:bay.y,heading:0});
      return fleet.beginTransfer(jeep.prop.id,true);
    })()`);
    await until(() => evaluate("fleet.active.prop.id==='field-post-medical-jeep'"),'take control of the staged Jeep',15000);
    const damageByCrash = async () => evaluate(`(() => {
      const force=68, pose={x:-3158,y:2001,heading:0};
      Object.assign(tank,{...pose,speed:0}); Object.assign(camera,{x:pose.x,y:pose.y});
      fleet.sync(); Math.random=()=>.99;
      fleet.crash({fixture:'service-bay-test-impact',point:{x:pose.x,y:pose.y-18},normal:[0,-1],pose},force,false);
      render(); const v=fleet.active; return {id:v.prop.id,integrity:v.integrity,max:v.profile.integrity,
        marks:v.marks.length,glass:[...v.glass],fire:v.fire};
    })()`);
    const jeepDamage = await damageByCrash();
    assert(jeepDamage.integrity < jeepDamage.max && jeepDamage.marks > 0 && jeepDamage.fire === null,JSON.stringify(jeepDamage));
    const serviceButton='[data-tow-service]';
    await until(() => evaluate(`!document.querySelector('${serviceButton}').hidden`),'Jeep repair offer inside the full-footprint bay');
    const jeepOffer=await evaluate(`(() => {const b=document.querySelector('${serviceButton}'); return {label:b.textContent,key:b.dataset.key,
      disabled:b.disabled,inside:vehicleRecovery.canRepairActive()};})()`);
    assert.deepEqual(jeepOffer,{label:'Repair vehicle',key:'R',disabled:false,inside:true});
    await screenshot('jeep-repair-offer');
    await evaluate(`Object.assign(tank,{x:-3158+152/2-5,y:2001,speed:0}); fleet.sync(); render();`);
    await until(() => evaluate(`document.querySelector('${serviceButton}').hidden`),'repair rejected when the Jeep footprint crosses the bay outline');
    await evaluate(`Object.assign(tank,{x:-3158+152/2+80,y:2001,speed:0}); fleet.sync(); render();`);
    await until(() => evaluate(`document.querySelector('${serviceButton}').hidden`),'repair offer hidden outside the service bay');
    await evaluate(`Object.assign(tank,{x:-3158,y:2001,speed:0}); fleet.sync(); render();`);
    await until(() => evaluate(`!document.querySelector('${serviceButton}').hidden`),'Jeep repair offer returns inside the bay');
    await key('r',true); await key('r',false);
    await until(() => evaluate("vehicleRecovery.inspect().service?.target==='field-post-medical-jeep'"),'R starts timed Jeep bay service');
    await screenshot('jeep-repair-in-progress');
    const jeepRepaired=await until(async()=>{const state=await snapshot();const v=state.vehicles.find(item=>item.id==='field-post-medical-jeep');
      return v?.integrity===jeepDamage.max && v.marks===0 && v.glass.every(value=>value===0) && state;},'Jeep repair completes',10000);
    const jeepRestored=jeepRepaired.vehicles.find(item=>item.id==='field-post-medical-jeep');
    assert.equal(jeepRestored.stage,'intact'); assert.equal(jeepRestored.marks,0); assert(jeepRestored.glass.every(value=>value===0));
    assert(jeepRestored.occupied,'The driver remains in the repaired Jeep.');
    await screenshot('jeep-repaired');

    stage='click starts repair for a non-Jeep vehicle';
    await evaluate("fleet.beginTransfer('field-post-service-tank',true)");
    await until(() => evaluate("fleet.active.prop.id==='field-post-service-tank'"),'take control of a non-Jeep tank',15000);
    const tankDamage=await damageByCrash();
    assert(tankDamage.integrity<tankDamage.max && tankDamage.marks>0,JSON.stringify(tankDamage));
    await until(() => evaluate(`!document.querySelector('${serviceButton}').hidden`),'light tank bay repair offer');
    await evaluate(`document.querySelector('${serviceButton}').click()`);
    await until(() => evaluate("vehicleRecovery.inspect().service?.target==='field-post-service-tank'"),'mouse click starts light tank bay service');
    await evaluate(`Object.assign(tank,{x:-3158+152/2+80,y:2001,speed:0}); fleet.sync(); render();`);
    await until(() => evaluate("vehicleRecovery.inspect().service===null"),'leaving the bay interrupts active vehicle service');
    const interrupted=await evaluate("({integrity:fleet.active.integrity,service:vehicleRecovery.inspect().service,servicing:fleet.active.inRecoveryService})");
    assert(interrupted.integrity<tankDamage.max && interrupted.service===null && !interrupted.servicing,JSON.stringify(interrupted));
    await evaluate(`Object.assign(tank,{x:-3158,y:2001,speed:0}); fleet.sync(); render();`);
    await until(() => evaluate(`!document.querySelector('${serviceButton}').hidden`),'light tank repair offer returns');
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await layout(414,860,true);
    await until(() => evaluate(`!document.querySelector('${serviceButton}').hidden`),'touch-layout light tank repair offer');
    const pointOnButton=await evaluate(`(() => {const r=document.querySelector('${serviceButton}').getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await touch('touchStart',[point(2,pointOnButton.x,pointOnButton.y)]); await touch('touchEnd',[]);
    await until(() => evaluate("vehicleRecovery.inspect().service?.target==='field-post-service-tank'"),'touch starts light tank bay service');
    await screenshot('light-tank-touch-repair');
    const tankRepaired=await until(async()=>{const state=await snapshot();const v=state.vehicles.find(item=>item.id==='field-post-service-tank');
      return v?.stage==='intact' && v.marks===0 && v.glass.every(value=>value===0) && state;},'touch repair completes for non-Jeep tank',10000);
    const lightTankRestored=tankRepaired.vehicles.find(item=>item.id==='field-post-service-tank');
    assert(lightTankRestored.occupied && lightTankRestored.integrity===tankDamage.max,JSON.stringify(lightTankRestored));
    assert.deepEqual(errors,[]);
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({jeep:{damage:jeepDamage,offer:jeepOffer,
      restored:{integrity:jeepRestored.integrity,max:jeepDamage.max,marks:jeepRestored.marks,glass:jeepRestored.glass}},
      lightTank:{damage:tankDamage,interrupted,restored:{integrity:lightTankRestored.integrity,max:tankDamage.max,
        marks:lightTankRestored.marks,glass:lightTankRestored.glass}},runtimeErrors:errors},null,2)+'\n');
    console.log('Any active damaged vehicle can be repaired in the bay; Jeep R, click, touch, outside-bay rejection, interruption and repair completion passed.');
    break verification;
  }
  if (eastRoadGate) {
    stage = 'east road gate';
    let state = await until(() => snapshot(), 'east road gate startup');
    const closed = await evaluate(`(() => {
      const id='field-east-road-arm';
      const crossings=[2150,2240,2330].map(y => solidContact.trace(-2780,y,1,0,100)?.fixture ?? null);
      const north=solidContact.trace(-2780,2040,1,0,100)?.fixture ?? null;
      const south=solidContact.trace(-2780,2440,1,0,100)?.fixture ?? null;
      const shacks=['field-guard-shack-east-road','field-guard-shack-depot'].map(id => {
        const prop=battlefield.placements.find(item=>item.id===id);
        return prop ? {id:prop.id,x:prop.x,y:prop.y} : null;
      });
      return {gate:checkpointGates.find(g=>g.id===id)?.fixture?.id ?? null,crossings,north,south,
        shacks,checkpointGates:checkpointGates.map(g=>g.id)};
    })()`);
    assert.deepEqual(closed.crossings, ['field-east-road-arm','field-east-road-arm','field-east-road-arm'],JSON.stringify(closed));
    assert(closed.north?.startsWith('field-wall-') && closed.south?.startsWith('field-wall-'),JSON.stringify(closed));
    assert.deepEqual(closed.shacks,[
      {id:'field-guard-shack-east-road',x:-2780,y:2070},
      {id:'field-guard-shack-depot',x:-3225,y:2855},
    ],JSON.stringify(closed));
    await layout(1280,800,false);
    await evaluate(`Object.assign(tank,{x:-2930,y:2240,heading:Math.PI/2,speed:0});
      camera.x=-2730; camera.y=2240; view.zoom=.72; fleet.sync(); render();`);
    await screenshot('east-road-gate-closed');
    await key('w',true);
    let raised;
    try {
      state=await until(async()=>{
        const current=await snapshot();
        if(!raised && !current.checkpointGates['field-east-road-arm'].blocking && current.checkpointGates['field-east-road-arm'].height>.9){
          raised=current; await screenshot('east-road-gate-open');
        }
        return current.tank.x>-2490 && current;
      },'tank exiting through east road gate');
    } finally { await key('w',false); }
    assert(raised, 'Automatic east gate must rise for an approaching vehicle.');
    await until(async()=>{const current=await snapshot(); const g=current.checkpointGates['field-east-road-arm'];
      return g.blocking && g.height===0 && current;},'east road gate closing after exit');
    await key('s',true);
    let returned;
    try {
      returned=await until(async()=>{const current=await snapshot();
        return current.tank.x<-2780 && !current.checkpointGates['field-east-road-arm'].blocking && current;},
      'tank returning through east road gate');
    } finally { await key('s',false); }
    assert(!returned.checkpointGates['field-east-road-arm'].blocking);
    await key('s',true);
    try { await until(async()=>{const current=await snapshot(); return current.tank.x<-2930 && current;},'tank clearing the east gate on return'); }
    finally { await key('s',false); }
    await until(async()=>{const current=await snapshot(); const g=current.checkpointGates['field-east-road-arm'];
      return g.blocking && g.height===0 && current;},'east road gate closing after return');
    await evaluate('camera.x=-2730; camera.y=2240; fleet.sync(); render()');
    await screenshot('east-road-gate-gameplay');
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify({closed,exited:state.tank,raised:raised.checkpointGates['field-east-road-arm'],returned:returned.tank},null,2)+'\n');
    console.log('East road gate spans the road, opens for vehicles in both directions, and closes after each crossing.');
    break verification;
  }
  if (fuelDepot) {
    const state = await until(() => snapshot(), 'fuel depot runtime startup');
    assert.equal(state.tank.x, -3040);
    assert.equal(state.tank.y, 2550);
    const depot = await evaluate(`(() => {
      const bay = map.fuelDepot.bay;
      const footprint = vehicleProfiles['field-recovery-rig'].collisionFootprint;
      const poses = [{ x:bay.x,y:bay.y,heading:0 },{ x:bay.x,y:bay.y-170,heading:0 },{ x:bay.x,y:bay.y+170,heading:0 }];
      const maneuver = [{x:bay.x,y:bay.y-280,heading:0},{x:bay.x,y:bay.y,heading:0},
        {x:bay.x+35,y:bay.y+25,heading:Math.PI/2},{x:bay.x,y:bay.y,heading:0},{x:bay.x,y:bay.y+280,heading:0}];
      const swept = maneuver.slice(1).map((pose,index) => solidContact.sweep(maneuver[index],pose,footprint,{bounds:worldBounds}));
      const tents=['service-bay-large-tent','fuel-depot-large-tent','fuel-depot-large-tent-south']
        .map(id => battlefield.placements.find(p=>p.id===id));
      const depotTents=tents.slice(1);
      return { surface:battlefield.handling.fuelClass(poses[0],fleet.active.prop.footprint),
        clear:poses.map(p=>solidContact.canOccupy(p,worldBounds,footprint)),
        maneuverClear:swept.every(result=>result===null),maneuverSegments:swept,
        bulkTanks:battlefield.placements.filter(p=>p.type.id==='field-bulk-fuel-tank').length,
        pump:battlefield.placements.some(p=>p.type.id==='field-fuel-pump'),fuelTruck:fleet.vehicles.has('fuel-depot-truck'),
        tents:tents.map(p=>p&&{id:p.id,x:p.x,y:p.y,angle:p.angle}),
        depotTentsClear:depotTents.every(tent=>tent && solidContact.canOccupy({x:tent.x,y:tent.y,heading:tent.angle},worldBounds,tent.footprint,tent.id)) };
    })()`);
    assert.equal(depot.surface, 'unpaved');
    assert(depot.clear.every(Boolean), 'Largest recovery vehicle must clear the depot approach, bay and exit.');
    assert(depot.maneuverClear, JSON.stringify(depot.maneuverSegments));
    assert.equal(depot.bulkTanks, 2);
    assert(depot.pump && depot.fuelTruck);
    assert.deepEqual(depot.tents,[
      {id:'service-bay-large-tent',x:-3325,y:2000,angle:0},
      {id:'fuel-depot-large-tent',x:-3410,y:2550,angle:Math.PI/2},
      {id:'fuel-depot-large-tent-south',x:-3410,y:2675,angle:Math.PI/2},
    ],JSON.stringify(depot.tents));
    assert(depot.depotTentsClear,'Rotated depot tents must fit between the west wall and storage tanks and stay clear of each other.');
    const summaryRect = await evaluate(`(() => { const r=document.querySelector('.fuel-menu > summary').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await mouse('mousePressed',summaryRect.x,summaryRect.y); await mouse('mouseReleased',summaryRect.x,summaryRect.y);
    const desktopMenu = await evaluate(`(() => { const menu=document.querySelector('.fuel-menu'),r=menu.querySelector('.fuel-menu-options').getBoundingClientRect();
      return {open:menu.open,actions:menu.querySelectorAll('button').length,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}; })()`);
    assert(desktopMenu.open && desktopMenu.actions===7 && desktopMenu.inside,JSON.stringify(desktopMenu));
    await screenshot('fuel-menu-open');
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    assert.equal(await evaluate("document.querySelector('.fuel-menu').open"),false);
    await evaluate('document.activeElement.blur()');
    await screenshot('fuel-depot-gameplay');
    await layout(390,844,true);
    const mobileSummary = await evaluate(`(() => { const r=document.querySelector('.fuel-menu > summary').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await touch('touchStart',[point(4,mobileSummary.x,mobileSummary.y)]); await touch('touchEnd',[]);
    const mobileMenu = await evaluate(`(() => { const menu=document.querySelector('.fuel-menu'),r=menu.querySelector('.fuel-menu-options').getBoundingClientRect();
      return {open:menu.open,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
        buttonHeights:[...menu.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)}; })()`);
    assert(mobileMenu.open && mobileMenu.inside && mobileMenu.buttonHeights.every(height=>height>=44),JSON.stringify(mobileMenu));
    const mobileDepot = await evaluate(`(() => { const r=document.querySelector('[data-fuel-depot]').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await touch('touchStart',[point(5,mobileDepot.x,mobileDepot.y)]); await touch('touchEnd',[]);
    assert.equal(await evaluate("document.querySelector('.fuel-menu').open"),false);
    await layout(844,390,true);
    const landscapeSummary = await evaluate(`(() => { const r=document.querySelector('.fuel-menu > summary').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await touch('touchStart',[point(6,landscapeSummary.x,landscapeSummary.y)]); await touch('touchEnd',[]);
    const landscapeMenu = await evaluate(`(() => { const menu=document.querySelector('.fuel-menu'),r=menu.querySelector('.fuel-menu-options').getBoundingClientRect();
      return {open:menu.open,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
        buttonHeights:[...menu.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)}; })()`);
    assert(landscapeMenu.open && landscapeMenu.inside && landscapeMenu.buttonHeights.every(height=>height>=44),JSON.stringify(landscapeMenu));
    await touch('touchStart',[point(7,20,200)]); await touch('touchEnd',[]);
    assert.equal(await evaluate("document.querySelector('.fuel-menu').open"),false);
    await layout(1280,800,false);
    await layout(332,189,true);
    await until(() => snapshot().then(state => state.view.width === 332 && state.view.height === 189 && state), 'compact recovery HUD viewport');
    const towFuelLayout = await evaluate(`(() => {
      const panel=document.querySelector('.tow-actions'), coupling=panel.querySelector('[data-tow-coupling]');
      const service=panel.querySelector('[data-tow-service]'), status=document.querySelector('#fuel-status');
      const old={panelHidden:panel.hidden,couplingHidden:coupling.hidden,serviceHidden:service.hidden,statusText:status.textContent};
      panel.hidden=false; coupling.hidden=false; coupling.textContent='Winch in'; service.hidden=true;
      status.textContent='Practice Rig 1 (heavy) · Engine 299.9 / 300 gal';
      const a=status.getBoundingClientRect(), b=panel.getBoundingClientRect();
      const dashboard=document.querySelector('#fuel-dashboard').getBoundingClientRect();
      panel.hidden=old.panelHidden; coupling.hidden=old.couplingHidden; service.hidden=old.serviceHidden; status.textContent=old.statusText;
      return {fuel:{top:a.top,bottom:a.bottom}, dashboard:dashboard.toJSON(), tow:b.toJSON(),
        overlap:a.bottom>b.top&&b.bottom>a.top,
        dashboardOverlap:dashboard.left<b.right&&dashboard.right>b.left&&dashboard.top<b.bottom&&dashboard.bottom>b.top};
    })()`);
    assert.equal(towFuelLayout.overlap,false,JSON.stringify(towFuelLayout));
    assert.equal(towFuelLayout.dashboardOverlap,false,JSON.stringify(towFuelLayout));
    await layout(1280,800,false);
    await evaluate(`fleet.active.profile.auxiliaryFuelCapacityGallons=5; fleet.active.auxiliaryFuel=2;
      fleet.active.engineFuel=12; tank.speed=0; fleet.sync();`);
    const dumpBefore = await snapshot();
    await evaluate("document.querySelector('.fuel-menu > summary').click()");
    const dumpRect = await evaluate(`(() => { const b=document.querySelector('[data-fuel-dump]'),r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:b.disabled}; })()`);
    assert.equal(dumpRect.disabled,false);
    await mouse('mousePressed',dumpRect.x,dumpRect.y); await mouse('mouseReleased',dumpRect.x,dumpRect.y);
    const dumpedState = await until(async () => { const s=await snapshot(); return s.vehicles.find(v=>v.id==='player-tank').engineFuel===0 && s; },'engine tank dump action');
    assert.equal(dumpedState.tank.speed,0);
    assert.equal(dumpedState.vehicles.find(v=>v.id==='player-tank').auxiliaryFuel,2);
    assert.equal(dumpedState.vehicles.find(v=>v.id==='field-post-duty-jeep').engineFuel,
      dumpBefore.vehicles.find(v=>v.id==='field-post-duty-jeep').engineFuel);
    const dumpDisabled = await until(() => evaluate("document.querySelector('[data-fuel-dump]').disabled"),'empty-tank dump button state');
    assert.equal(dumpDisabled,true);
    await evaluate("document.querySelector('.fuel-menu > summary').click()");
    const dumpAuxRect = await evaluate(`(() => { const b=document.querySelector('[data-fuel-dump-aux]'),r=b.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:b.disabled}; })()`);
    assert.equal(dumpAuxRect.disabled,false);
    const otherAuxBeforeDump = (await snapshot()).vehicles.find(v=>v.id==='field-post-duty-jeep').auxiliaryFuel;
    await mouse('mousePressed',dumpAuxRect.x,dumpAuxRect.y); await mouse('mouseReleased',dumpAuxRect.x,dumpAuxRect.y);
    const dumpedAuxState = await until(async () => { const s=await snapshot(); return s.vehicles.find(v=>v.id==='player-tank').auxiliaryFuel===0 && s; },'auxiliary tank dump action');
    const dumpAuxDisabled = await until(() => evaluate("document.querySelector('[data-fuel-dump-aux]').disabled"),'empty auxiliary tank dump button state');
    assert.equal(dumpedAuxState.vehicles.find(v=>v.id==='player-tank').engineFuel,0);
    assert.equal(dumpedAuxState.vehicles.find(v=>v.id==='field-post-duty-jeep').auxiliaryFuel,otherAuxBeforeDump);
    assert.equal(dumpAuxDisabled,true);
    await evaluate("document.querySelector('.fuel-menu > summary').click()");
    const depotRect = await evaluate(`(() => { const r=document.querySelector('[data-fuel-depot]').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await mouse('mousePressed',depotRect.x,depotRect.y); await mouse('mouseReleased',depotRect.x,depotRect.y);
    const dumpRefuelState = await snapshot();
    assert(dumpRefuelState.vehicles.find(v=>v.id==='player-tank').engineFuel>0);
    const dumpTest = {engineFuelAfterDump:dumpedState.vehicles.find(v=>v.id==='player-tank').engineFuel,
      auxiliaryFuelAfterDump:dumpedState.vehicles.find(v=>v.id==='player-tank').auxiliaryFuel,
      auxiliaryFuelAfterAuxDump:dumpedAuxState.vehicles.find(v=>v.id==='player-tank').auxiliaryFuel,
      otherVehicleEngineFuelUnchanged:true,
      otherVehicleAuxiliaryFuelUnchanged:true,stoppedSpeed:dumpedState.tank.speed,dumpDisabled,dumpAuxDisabled,
      restoredEngineFuel:dumpRefuelState.vehicles.find(v=>v.id==='player-tank').engineFuel};
    await evaluate(`fleet.active.profile.auxiliaryFuelCapacityGallons=0; fleet.active.auxiliaryFuel=0;
      fleet.active.engineFuel=fleet.active.profile.fuelTankCapacityGallons; fleet.sync();`);
    const driveFuel = await evaluate(`fleet.active.engineFuel=fleet.active.profile.fuelTankCapacityGallons; fleet.sync(); ({start:{x:tank.x,y:tank.y},fuel:fleet.active.engineFuel})`);
    await key('w', true);
    const forwardFuel = await until(async () => {
      const s = await snapshot();
      return Math.hypot(s.tank.x-driveFuel.start.x,s.tank.y-driveFuel.start.y) >= 80 && s;
    }, 'forward-drive fuel sample');
    await key('w', false);
    const forwardRest = await still();
    await key('s', true);
    const reverseFuel = await until(async () => {
      const s = await snapshot();
      return Math.hypot(s.tank.x-forwardRest.tank.x,s.tank.y-forwardRest.tank.y) >= 80 && s;
    }, 'reverse-drive fuel sample');
    await key('s', false);
    const reverseRest = await still();
    const drivenFuel = {
      forwardWorldUnits: Math.hypot(forwardRest.tank.x-driveFuel.start.x,forwardRest.tank.y-driveFuel.start.y),
      forwardGallons: driveFuel.fuel-forwardRest.vehicles.find(v=>v.id==='player-tank').engineFuel,
      reverseWorldUnits: Math.hypot(reverseRest.tank.x-forwardRest.tank.x,reverseRest.tank.y-forwardRest.tank.y),
      reverseGallons: forwardRest.vehicles.find(v=>v.id==='player-tank').engineFuel-reverseRest.vehicles.find(v=>v.id==='player-tank').engineFuel,
    };
    assert(drivenFuel.forwardGallons>0 && drivenFuel.reverseGallons>0, JSON.stringify(drivenFuel));
    await evaluate(`Object.assign(tank,{x:-3040,y:2550,heading:0,speed:0}); camera.x=-3040; camera.y=2550; fleet.sync(); render();`);
    const audit = await evaluate(`(() => {
      const required = ['fuelTankCapacityGallons','pavedRoadMPG','unpavedRoadMPG','offRoadMPG',
        'auxiliaryFuelCapacityGallons','allowAuxiliaryRefillFromVehicles','fuelTransferRateGPM','fuelTransferReachFeet'];
      const missing = fleet.inspect().filter(v => required.some(k => typeof fleet.vehicles.get(v.id).profile[k] === 'undefined')).map(v => v.id);
      return { profiles:fleet.inspect().length, missing };
    })()`);
    assert.deepEqual(audit.missing, []);
    const fuelSurfaces = await evaluate(`({road:battlefield.handling.fuelClass({x:-870,y:1209,heading:0},fleet.active.prop.footprint),
      yard:battlefield.handling.fuelClass({x:960,y:690,heading:0},fleet.active.prop.footprint),
      grass:battlefield.handling.fuelClass({x:-870,y:1320,heading:0},fleet.active.prop.footprint)})`);
    assert.deepEqual(fuelSurfaces, {road:'paved',yard:'unpaved',grass:'offRoad'});
    const mpgRuns = await evaluate(`fleet.inspect().filter((v,i,all)=>all.findIndex(x=>x.type===v.type)===i).flatMap(v => {
      const vehicle=fleet.vehicles.get(v.id);
      return [['pavedRoadMPG','paved'],['unpavedRoadMPG','unpaved'],['offRoadMPG','offRoad']].map(([field,surface]) => {
        const capacity=vehicle.profile.fuelTankCapacityGallons, mpg=vehicle.profile[field]; vehicle.engineFuel=capacity;
        const consumed=fleet.consumeFuelForTest(v.id,capacity*mpg*5280*6.2,mpg);
        return {id:v.id,surface,capacity,mpg,consumed,empty:vehicle.engineFuel===0};
      });
    })`);
    assert.equal(mpgRuns.length, 45);
    assert(mpgRuns.every(v=>v.empty && Math.abs(v.consumed-v.capacity)<1e-8));
    const vehicleFuelRuns = await evaluate(`fleet.inspect().filter((v,i,all)=>all.findIndex(x=>x.type===v.type)===i).map(v => {
      const vehicle=fleet.vehicles.get(v.id), mpg=vehicle.profile.offRoadMPG;
      vehicle.engineFuel=vehicle.profile.fuelTankCapacityGallons;
      const full=vehicle.engineFuel, miles=full*mpg;
      const consumed=fleet.consumeFuelForTest(v.id,miles*5280*6.2,mpg);
      return {id:v.id,capacity:full,mpg,consumed,empty:vehicle.engineFuel===0};
    })`);
    assert.equal(vehicleFuelRuns.length, 15);
    assert(vehicleFuelRuns.every(v=>v.empty && Math.abs(v.consumed-v.capacity)<1e-9));
    const initial = await snapshot();
    await evaluate('fleet.active.engineFuel=0.000001;');
    await key('w', true);
    const empty = await until(async () => {
      const state = await snapshot();
      return state.vehicles.find(v=>v.id==='player-tank').engineFuel === 0 && state;
    }, 'powered fuel exhaustion', 10000);
    await key('w', false);
    await new Promise(resolve => setTimeout(resolve, 500));
    const stopped = await snapshot();
    assert.equal(stopped.tank.speed, 0);
    assert(empty.vehicles.find(v=>v.id==='player-tank').engineFuel === 0);
    await evaluate("document.querySelector('[data-fuel-depot]').click()");
    const refueled = await snapshot();
    assert(refueled.vehicles.find(v=>v.id==='player-tank').engineFuel > 0);
    const transfers = await evaluate(`(() => {
      const source=fleet.active, jeep=fleet.vehicles.get('field-post-duty-jeep'), tankTarget=fleet.vehicles.get('field-post-pool-tank-1');
      const jeepHome={x:jeep.prop.x,y:jeep.prop.y,heading:jeep.prop.angle}, tankHome={x:tankTarget.prop.x,y:tankTarget.prop.y,heading:tankTarget.prop.angle};
      fleet.moveParkedVehicle(jeep,{x:-2920,y:2550,heading:0});
      fleet.moveParkedVehicle(tankTarget,{x:-2800,y:2670,heading:0});
      jeep.collisionMotion=null; tankTarget.collisionMotion=null;
      source.profile.auxiliaryFuelCapacityGallons=5; source.auxiliaryFuel=1; source.engineFuel=0;
      const selfBefore=source.auxiliaryFuel+source.engineFuel; fleet.refuelSelf(1);
      const selfMoved=source.engineFuel; const selfConserved=Math.abs(selfBefore-source.auxiliaryFuel-source.engineFuel)<1e-9;
      source.auxiliaryFuel=1; jeep.engineFuel=jeep.profile.fuelTankCapacityGallons-1;
      const engineBefore=source.auxiliaryFuel+jeep.engineFuel;
      const nearest=fleet.nearestFuelTarget();
      const engineButton=document.querySelector('[data-fuel-transfer]'); engineButton.disabled=false;
      const engineMoved=fleet.transferFuel(jeep.prop.id,'engine',1);
      const engineConserved=Math.abs(engineBefore-source.auxiliaryFuel-jeep.engineFuel)<1e-9;
      source.auxiliaryFuel=1; jeep.profile.auxiliaryFuelCapacityGallons=5; jeep.profile.allowAuxiliaryRefillFromVehicles=true; jeep.auxiliaryFuel=0;
      const auxiliaryButton=document.querySelector('[data-fuel-transfer-aux]'); auxiliaryButton.disabled=false;
      const auxMoved=fleet.transferFuel(jeep.prop.id,'auxiliary',1);
      fleet.moveParkedVehicle(tankTarget,{x:-2920,y:2550,heading:0}); tankTarget.collisionMotion=null;
      tankTarget.profile.auxiliaryFuelCapacityGallons=5; tankTarget.profile.allowAuxiliaryRefillFromVehicles=false; tankTarget.auxiliaryFuel=0;
      const prohibited=fleet.transferFuel(tankTarget.prop.id,'auxiliary',1);
      source.auxiliaryFuel=0; const emptySource=fleet.transferFuel(jeep.prop.id,'engine',1);
      source.auxiliaryFuel=1; jeep.engineFuel=jeep.profile.fuelTankCapacityGallons; const fullTank=fleet.transferFuel(jeep.prop.id,'engine',1);
      jeep.engineFuel=0; fleet.moveParkedVehicle(jeep,{x:-2700,y:2550,heading:0}); const outOfReach=fleet.transferFuel(jeep.prop.id,'engine',1);
      fleet.moveParkedVehicle(jeep,{x:-2920,y:2550,heading:0}); jeep.collisionMotion=null; tank.speed=1; const moving= fleet.transferFuel(jeep.prop.id,'engine',1); tank.speed=0;
      source.profile.auxiliaryFuelCapacityGallons=5; source.auxiliaryFuel=0;
      const auxButton=document.querySelector('[data-fuel-depot-aux]'); auxButton.disabled=false; auxButton.click();
      const depotAux=source.auxiliaryFuel;
      fleet.moveParkedVehicle(jeep,jeepHome); fleet.moveParkedVehicle(tankTarget,tankHome);
      source.profile.auxiliaryFuelCapacityGallons=0; source.auxiliaryFuel=0; source.engineFuel=source.profile.fuelTankCapacityGallons;
      return {selfMoved,selfConserved,engineMoved,engineConserved,auxMoved,prohibited,emptySource,fullTank,outOfReach,moving,depotAux,nearest,
        receiverMovementMarker:jeep.prop.moving,buttonDisabled:engineButton.disabled};
    })()`);
    assert(Math.abs(transfers.selfMoved-1)<1e-9 && transfers.selfConserved);
    assert(Math.abs(transfers.engineMoved-1)<1e-9 && transfers.engineConserved, JSON.stringify(transfers));
    assert.equal(transfers.receiverMovementMarker,true,'A parked receiver retains its spatial-index movement marker without being treated as physically moving.');
    assert(Math.abs(transfers.auxMoved-1)<1e-9);
    assert.equal(transfers.prohibited,0); assert.equal(transfers.emptySource,0); assert.equal(transfers.fullTank,0);
    assert.equal(transfers.outOfReach,0); assert.equal(transfers.moving,0); assert.equal(transfers.depotAux,2);
    const fieldTruck = await evaluate(`(() => { const truck=fleet.vehicles.get('fuel-depot-truck');
      fleet.moveParkedVehicle(truck,{x:-2930,y:2550,heading:Math.PI/2});
      const tankVehicle=fleet.vehicles.get('player-tank'); tankVehicle.engineFuel=0; tankVehicle.auxiliaryFuel=0;
      return {switchStarted:fleet.begin(),truckAuxiliary:truck.auxiliaryFuel,truckId:truck.prop.id}; })()`);
    assert(fieldTruck.switchStarted,JSON.stringify(fieldTruck));
    await until(() => evaluate("fleet.active.prop.id==='fuel-depot-truck'"),'board the staged fuel truck');
    const activeFuelLabel = await until(() => evaluate("fuelStatus.textContent"),'fuel gauge names the active fuel truck');
    assert(activeFuelLabel.includes('Fuel Truck'),activeFuelLabel);
    const fieldTransferButtons = await evaluate(`({engine:document.querySelector('[data-fuel-transfer]').disabled,
      auxiliary:document.querySelector('[data-fuel-transfer-aux]').disabled})`);
    assert.deepEqual(fieldTransferButtons,{engine:false,auxiliary:true});
    const fieldSource = await evaluate(`({active:fleet.active.prop.id,sourceAux:fleet.active.auxiliaryFuel,target:fleet.nearestFuelTarget()})`);
    assert.equal(fieldSource.active,'fuel-depot-truck');
    assert.equal(fieldSource.target,'player-tank',JSON.stringify(fieldSource));
    await evaluate("document.querySelector('.fuel-menu > summary').click(); document.querySelector('[data-fuel-transfer]').click(); true");
    const partialTransfer = await until(() => evaluate(`({fuel:fleet.vehicles.get('player-tank').engineFuel,
      progress:document.querySelector('[data-fuel-transfer-progress]').value,
      active:!!fuelTransferAction})`).then(result => result.fuel > .1 ? result : false),
      'field transfer progress after starting with one click', 2500);
    await evaluate("document.querySelector('[data-fuel-transfer]').click(); true");
    const cancelledTransfer = await evaluate(`({fuel:fleet.vehicles.get('player-tank').engineFuel,
      source:fleet.active.auxiliaryFuel,active:!!fuelTransferAction})`);
    assert(partialTransfer.active && partialTransfer.progress > 0 && !cancelledTransfer.active && cancelledTransfer.fuel > 0,
      JSON.stringify({fieldTruck,fieldSource,partialTransfer,cancelledTransfer}));
    await evaluate(`fleet.vehicles.get('player-tank').engineFuel=0; fleet.active.auxiliaryFuel=800;
      window.__fuelTransferStartedAt=performance.now(); document.querySelector('[data-fuel-transfer]').click(); true`);
    const midTransfer = await until(() => evaluate(`({fuel:fleet.vehicles.get('player-tank').engineFuel,
      progress:document.querySelector('[data-fuel-transfer-progress]').value,
      status:document.querySelector('[data-fuel-transfer-status]').textContent,
      source:fleet.active.auxiliaryFuel,active:!!fuelTransferAction})`).then(result => result.fuel >= 45 ? result : false),
      'visible transfer progress near half full', 25000);
    await screenshot('field-transfer-progress');
    const completedTransfer = await until(() => evaluate(`({fuel:fleet.vehicles.get('player-tank').engineFuel,
      source:fleet.active.auxiliaryFuel,active:!!fuelTransferAction,
      elapsed:(performance.now()-window.__fuelTransferStartedAt)/1000})`).then(result => result.fuel >= 89.999 && !result.active ? result : false),
      'single-click refill to full at game-paced rate', 55000);
    const engineFromTruck = completedTransfer.fuel;
    assert(midTransfer.active && midTransfer.progress >= .49 && midTransfer.status.includes('140 gal/min'),JSON.stringify(midTransfer));
    assert(engineFromTruck >= 89.999 && completedTransfer.elapsed >= 35 && completedTransfer.elapsed <= 45,
      JSON.stringify({fieldTruck,fieldSource,midTransfer,completedTransfer}));
    assert(Math.abs(engineFromTruck - (fieldSource.sourceAux - completedTransfer.source)) < 1e-8,
      'Continuous field transfer conserves fuel between the truck auxiliary tank and receiver engine tank.');
    const auxiliaryToTank = await evaluate(`fleet.transferFuel('player-tank','auxiliary',1)`);
    assert.equal(auxiliaryToTank,0,'The player tank has no configured auxiliary tank; its engine is filled by engine transfer.');
    const fieldTruckTransfer = {sourceId:fieldSource.active,activeFuelLabel,sourceAuxiliary:fieldSource.sourceAux,targetId:fieldSource.target,
      buttons:fieldTransferButtons,
      engineGallonsAfterButton:engineFromTruck,sourceAuxiliaryAfterButton:completedTransfer.source,
      elapsedSeconds:completedTransfer.elapsed,midTransferProgress:midTransfer.progress,
      manualCancellationGallons:cancelledTransfer.fuel,activeAfterStop:completedTransfer.active,
      auxiliaryGallonsAccepted:auxiliaryToTank};
    await evaluate('fleet.begin()');
    await until(() => evaluate("fleet.active.prop.id==='player-tank'"),'return to the staged tank');
    await evaluate(`Object.assign(tank,{x:-3040,y:2550,heading:0,speed:0}); camera.x=-3040; camera.y=2550; fleet.sync(); render();`);
    await key('w', true);
    const moving = await until(async () => { const s=await snapshot(); return Math.hypot(s.tank.x-refueled.tank.x,s.tank.y-refueled.tank.y)>2 && s; }, 'mobility restoration after depot refuel', 5000);
    await key('w', false);
    await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('fuel-depot-truck'), {x:-3040,y:2550,heading:0});
      Object.assign(tank,{x:-3040,y:2720,heading:0,speed:0}); fleet.sync(); render();`);
    await screenshot('fuel-truck-in-refueling-square');
    await evaluate("document.querySelector('.fuel-menu').open=false");
    await send('Emulation.setTouchEmulationEnabled',{enabled:false});
    await layout(1280,800,false);
    await until(() => snapshot().then(current => current.view.width===1280 && current.view.height===800 && current), 'desktop depot overview layout');
    await evaluate('camera.x=-2970; camera.y=1905; view.zoom=.3; render();');
    await screenshot('fuel-depot-base-overview');
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ state, depot, fuelMenu:{desktop:desktopMenu,mobile:mobileMenu,landscape:landscapeMenu}, towFuelLayout, dumpTest, fieldTruckTransfer, audit, fuelSurfaces, mpgRuns, vehicleFuelRuns, drivenFuel, initial, transfers,
      empty: { fuel: empty.vehicles.find(v=>v.id==='player-tank').engineFuel, stoppedSpeed: stopped.tank.speed },
      refueledFuel: refueled.vehicles.find(v=>v.id==='player-tank').engineFuel,
      restoredDisplacement: Math.hypot(moving.tank.x-refueled.tank.x,moving.tank.y-refueled.tank.y) }, null, 2) + '\n');
    console.log('Fuel depot runtime geometry, largest-vehicle swept maneuver, all-profile tuning, exhaustion, depot refueling and mobility restoration passed.');
    break verification;
  }
  if (mudRecovery) {
    const { verifyMudRecovery } = await import('./mud-recovery-check.mjs');
    const check = { evaluate, snapshot, until, key, screenshot };
    stage = 'mud recovery with the heavy rig';
    const heavy = await verifyMudRecovery(check, 'mud-practice-recovery-rig', true);
    await send('Page.navigate', { url: launchUrl });
    stage = 'mud recovery with the light wrecker';
    const light = await verifyMudRecovery(check, 'mud-practice-wrecker');
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ heavy, light, runtimeErrors: errors }, null, 2) + '\n');
    console.log('The tank crossed deep mud under its own power. Both staged recovery vehicles winched the bogged truck free.');
    break verification;
  }
  if (vehicleShellArt) {
    stage = 'vehicle shell damage decals and wreck';
    const { verifyVehicleShellArt } = await import('./vehicle-shell-art-check.mjs');
    const results = await verifyVehicleShellArt({ evaluate, snapshot, until, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Localized vehicle hit decals and wreck artwork passed.');
    break verification;
  }
  if (vehicleCollisions) {
    stage = 'mass and horsepower vehicle collision response';
    const { verifyVehicleCollisions } = await import('./vehicle-collision-check.mjs');
    const results = await verifyVehicleCollisions({ evaluate, snapshot, until, key, screenshot, delay });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Vehicle collision movement and mass/horsepower response passed.');
    break verification;
  }
  if (pwaIcons) {
    stage = 'built app icon manifest and offline cache';
    await until(() => evaluate(`document.querySelector('[data-app-status]')?.textContent === 'Ready to play offline.'`),
      'complete offline icon cache', 60000);
    const icons = await evaluate(`(async () => {
      const manifestUrl = document.querySelector('link[rel="manifest"]').href;
      const manifest = await fetch(manifestUrl).then(response => response.json());
      const [cacheName] = await caches.keys();
      const cache = await caches.open(cacheName);
      const urls = manifest.icons.map(icon => ({
        url: new URL(icon.src, manifestUrl).href, sizes: icon.sizes, purpose: icon.purpose,
      }));
      const favicon = document.querySelector('link[rel="icon"]').href;
      const appleTouch = document.querySelector('link[rel="apple-touch-icon"]').href;
      if (favicon !== urls[0].url) throw new Error('The favicon and standard 192px icon should use the same artwork');
      urls.push({ url: appleTouch, sizes: '180x180', purpose: 'apple-touch' });
      return Promise.all(urls.map(async ({ url, sizes, purpose }) => {
        const cached = await cache.match(url);
        if (!cached) throw new Error('Icon missing from the offline cache: ' + url);
        const blob = await cached.blob();
        const bitmap = await createImageBitmap(blob);
        const { width, height } = bitmap;
        bitmap.close();
        const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
        const sha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        return { file: new URL(url).pathname.split('/').pop(), sizes, purpose, width, height, sha256 };
      }));
    })()`, true);
    assert.deepEqual(icons.map(({ file, purpose }) => [file, purpose]), [
      ['icon-192.png', 'any'], ['icon-512.png', 'any'], ['icon-maskable-512.png', 'maskable'], ['icon-180.png', 'apple-touch'],
    ]);
    for (const { file, sizes, width, height, sha256 } of icons) {
      assert.equal(`${width}x${height}`, sizes);
      assert.equal(sha256, createHash('sha256').update(await readFile(join(root, 'assets', 'pwa', file))).digest('hex'));
    }
    const { installabilityErrors } = await send('Page.getInstallabilityErrors');
    assert.deepEqual(installabilityErrors, []);
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ icons, installabilityErrors }, null, 2) + '\n');
    console.log('The favicon, install icons, and Apple touch icon match the built offline cache.');
    break verification;
  }
  if (towPractice) {
    stage = 'assembling the staged practice rigs';
    const { verifyPracticeRigs } = await import('./tow-train-check.mjs');
    const results = await verifyPracticeRigs({ evaluate, snapshot, until, key, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('The staged rigs were driven as a train. The winch stopped at a tail obstruction and attached automatically after retry.');
    break verification;
  }
  if (towTrain) {
    stage = 'parked tow connections and three-vehicle train';
    const { verifyTowTrain } = await import('./tow-train-check.mjs');
    const results = await verifyTowTrain({ evaluate, snapshot, until, layout, send, key, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Parked links, loaded train, tail obstruction, and downstream link persistence verified.');
    break verification;
  }
  if (loadedTow) {
    stage = 'loaded tow through the south gate';
    const { verifyLoadedTow } = await import('./loaded-tow-check.mjs');
    const results = await verifyLoadedTow({ evaluate, snapshot, until, layout, send, mouse, touch, key, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Heavy loaded tow, blocked load, south gate, service, and reboarding verified.');
    break verification;
  }
  if (towBridge) {
    stage = 'loaded recovery tow crosses intact starting bridge';
    const { verifyTowBridge } = await import('./tow-bridge-check.mjs');
    const result = await verifyTowBridge({ evaluate, snapshot, until, key, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...result, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Loaded recovery rig and tank crossed the intact bridge without a water-block message.');
    break verification;
  }
  if (vehicleRoster) {
    stage = 'Allied roster, on-screen and off-screen driver runs, and commandeering';
    const { verifyVehicleRoster } = await import('./vehicle-roster-check.mjs');
    const results = await verifyVehicleRoster({ evaluate, snapshot, until, camera, layout, send, mouse, touch, key, screenshot, launchUrl });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Visible driver transfers, viewport classification, cancellation, and civilian commandeering verified.');
    break verification;
  }
  if (exploration) {
    stage = 'shared Allied sight and remembered scenery';
    const { verifyExploration } = await import('./exploration-check.mjs');
    const results = await verifyExploration({ evaluate, snapshot, until, layout, send, mouse, touch, key, screenshot });
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'shared-sight-results.json'), JSON.stringify({ ...results, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Shared Allied sight, frozen scenery, four visibility modes, and touch settings verified.');
    break verification;
  }
  if (repairPost || buildingRepair) {
    stage = 'verifying the Field Repair Post';
    const initial = await until(async () => {
      const state = await snapshot();
      return state?.terrain.buffered && state;
    }, 'Field Repair Post spawn');
    assert.deepEqual([initial.tank.x, initial.tank.y], [-2905, 1260]);
    const fixtures = await evaluate(`battlefield.placements.filter(prop => prop.id.startsWith('field-post-'))
      .map(({id, x, y, width, height}) => ({id, x, y, width, height}))`);
    assert.equal(fixtures.length, 17);
    const southernTents = fixtures.filter(({id}) =>
      ['field-post-medical', 'field-post-billets', 'field-post-mess', 'field-post-crew-tent'].includes(id));
    assert.equal(southernTents.length, 4);
    observations.tentClearance = Math.min(...southernTents.flatMap((a, index) =>
      southernTents.slice(index + 1).map(b => Math.hypot(
        Math.max(0, Math.abs(a.x - b.x) - (a.width + b.width) / 2),
        Math.max(0, Math.abs(a.y - b.y) - (a.height + b.height) / 2),
      ))));
    assert(observations.tentClearance >= 25);
    const civilianClearance = await evaluate(`battlefield.placements
      .filter(prop => prop.type.building && !prop.id.startsWith('field-post-') && prop.type.id !== 'field-guard-shack')
      .map(({id, x, y, width, height}) => ({
        id,
        clearance: Math.min(
          Math.hypot(Math.max(-3370 - x, 0, x + 2520), Math.max(1030 - y, 0, y - 1620)),
          Math.hypot(Math.max(-3335 - x, 0, x + 2630), Math.max(1600 - y, 0, y - 1870)))
          - Math.hypot(width, height) / 2,
      }))
      .sort((a, b) => a.clearance - b.clearance)[0]`);
    assert(civilianClearance.clearance > 250);
    const perimeter = await evaluate(`({
      walls: solidContact.fixtures.filter(fixture => fixture.id.startsWith('field-wall-')).length,
      missing: fieldPostSandbags().filter(prop => !solidContact.fixtures.some(fixture => fixture.id === prop.id)).map(prop => prop.id),
      gate: solidContact.fixtures.filter(fixture => fixture.id.startsWith('field-gate-')).length,
      guards: solidContact.fixtures.filter(fixture => fixture.id.startsWith('field-guard-shack')).length,
      expansionClear: [-3200, -3050, -2900].every(x =>
        solidContact.canOccupy({x,y:1960,heading:Math.PI / 2}, worldBounds, {width:72,length:220})),
      westAisleClear: !solidContact.sweep({x:-3425,y:1110,heading:Math.PI},
        {x:-3425,y:1880,heading:Math.PI}, {width:72,length:150}, {bounds:worldBounds}),
      eastAisleSweep: solidContact.sweep({x:-2800,y:1150,heading:Math.PI},
        {x:-2800,y:1870,heading:Math.PI}, {width:88,length:150}, {bounds:worldBounds})?.fixture ?? null,
    })`);
    const authoredWallCount = await evaluate('fieldPostSandbags().length');
    assert.deepEqual(perimeter, { walls: authoredWallCount, missing: [], gate: 4, guards: 3, expansionClear: true, westAisleClear: true, eastAisleSweep: 'field-post-bridgelayer' });
    observations.perimeter = perimeter;
    const mainGate = state => state.checkpointGates['field-checkpoint-arm'];
    const poolGate = state => state.checkpointGates['field-motor-pool-arm'];
    assert.deepEqual(mainGate(initial), { height: 0, blocking: true });
    assert.deepEqual(poolGate(initial), { height: 0, blocking: true });
    assert(await evaluate(`[1211,1260,1314].every(y =>
      solidContact.trace(-2700,y,1,0,92)?.fixture === 'field-checkpoint-arm')`), 'closed boom spans the entrance');
    assert(await evaluate(`[-3128,-3040,-2952].every(x =>
      solidContact.trace(x,2875,0,1,50)?.fixture === 'field-motor-pool-arm')`), 'motor-pool boom spans the south opening around the depot access');
    assert(await evaluate(`solidContact.trace(-2760,1650,1,0,100)?.fixture.startsWith('field-wall-')`),
      'solid sandbags close the old opening');
    await layout(1400, 900, false);
    await camera('north');
    await screenshot('spawn-north');
    await camera('hull');
    await screenshot('spawn-hull');
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
    for (const [name, width, height] of [['portrait', 414, 860], ['landscape', 860, 414]]) {
      await layout(width, height, true);
      await until(async () => (await snapshot())?.view.width === width, name);
      await screenshot(name);
    }
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await layout(1400, 900, false);
    await camera('north');
    await key('w', true);
    let exit;
    let raised;
    try {
      exit = await until(async () => {
        const state = await snapshot();
        if (!raised && !mainGate(state).blocking && mainGate(state).height > .9) {
          raised = state;
          await screenshot('gate-raised');
        }
        return state.tank.x > -2530 && state;
      }, 'tank driving out onto the west road');
    } finally {
      await key('w', false);
    }
    assert(raised && raised.tank.x < -2659, 'boom lifts ahead of the departing tank');
    const closed = await until(async () => {
      const state = await snapshot();
      return mainGate(state).height === 0 && mainGate(state).blocking && mainGate(state);
    }, 'boom lowers after departure');
    await key('s', true);
    try {
      await until(async () => {
        const state = await snapshot();
        return state.tank.x < -2700 && !mainGate(state).blocking;
      }, 'boom lifts for the returning tank');
    } finally {
      await key('s', false);
    }
    observations.checkpointGate = { closed: mainGate(initial), raised: mainGate(raised), afterDeparture: closed };
    await evaluate(`Object.assign(tank, {x: -3040, y: 2730, heading: Math.PI, speed: 0});
      Object.assign(camera, {x: -3040, y: 2820});`);
    await until(async () => (await snapshot())?.terrain.buffered, 'motor pool terrain');
    await screenshot('motor-pool');
    await key('w', true);
    let motorPoolRaised;
    try {
      observations.motorPoolExit = await until(async () => {
        const state = await snapshot();
        if (!motorPoolRaised && poolGate(state).height > .9 && !poolGate(state).blocking) {
          motorPoolRaised = state;
          await screenshot('motor-pool-gate-raised');
        }
        return state.tank.y > 3030 && state.tank;
      }, 'tank driving south out of the motor pool');
    } finally {
      await key('w', false);
    }
    assert(motorPoolRaised && motorPoolRaised.tank.y < 2900);
    const poolClosed = await until(async () => {
      const state = await snapshot();
      return poolGate(state).height === 0 && poolGate(state).blocking && poolGate(state);
    }, 'motor-pool boom lowers after departure');
    await key('s', true);
    try {
      await until(async () => {
        const state = await snapshot();
        return state.tank.y < 2850 && !poolGate(state).blocking;
      }, 'motor-pool boom lifts for the returning tank');
    } finally {
      await key('s', false);
    }
    observations.motorPoolGate = { closed: poolGate(initial), raised: poolGate(motorPoolRaised), afterDeparture: poolClosed };
    await layout(1460, 1340, false);
    await evaluate(`Object.assign(tank, {x:-2800,y:1660,heading:Math.PI / 2,speed:0});
      Object.assign(camera, {x:-3020,y:1510});`);
    await until(async () => (await snapshot())?.terrain.buffered, 'whole perimeter terrain');
    await screenshot('perimeter-overview');
    await layout(1400, 900, false);
    await evaluate(`Object.assign(tank, {x:-2800,y:1150,heading:Math.PI,speed:0});
      Object.assign(camera, {x:-2800,y:1150});`);
    await key('w', true);
    try {
      observations.eastAisleDrive = await until(async () => {
        const state = await snapshot();
        return state.tank.y > 1840 && state.tank;
      }, 'tank drives the full length of the widened interior aisle');
    } finally {
      await key('w', false);
    }
    await evaluate(`Object.assign(tank, {x:-3170,y:1960,heading:-Math.PI / 2,speed:0});
      Object.assign(camera, {x:-3170,y:1960});`);
    await key('w', true);
    try {
      observations.wallContact = await until(async () => {
        const state = await snapshot();
        return state.contactFixture?.startsWith('field-wall-') && { x: state.tank.x, fixture: state.contactFixture };
      }, 'sandbag wall stops the tank');
    } finally {
      await key('w', false);
    }
    observations.spawn = initial.tank;
    observations.exit = exit.tank;
    observations.fixtures = fixtures;
    observations.civilianClearance = civilianClearance;
    const shootAt = async (id, x, y) => {
      await evaluate(`Object.assign(tank, {x: ${x - 210}, y: ${y}, heading: Math.PI / 2, turret: 0, speed: 0});
        Object.assign(camera, {x: ${x - 145}, y: ${y}});
        fire();`);
      return until(async () => {
        const item = (await snapshot()).damage.find(entry => entry.id === id);
        return item?.shelled && item;
      }, `shell hits ${id}`);
    };
    const tentId = 'field-post-workshop';
    const tentHit = await shootAt(tentId, -3180, 1165);
    assert(tentHit.fire || tentHit.burning || tentHit.stage === 'ruined',
      `A shell should ignite the canvas. Observed ${JSON.stringify(tentHit)}`);
    await screenshot('tent-fire');
    const ruin = await until(async () => {
      const item = (await snapshot()).damage.find(entry => entry.id === tentId);
      return item.stage === 'ruined' && item;
    }, 'burning canvas collapses');
    await screenshot('tent-ruined');
    const houseHit = await shootAt('house:842:652:0', 842, 652);
    assert.notEqual(houseHit.stage, 'ruined');
    observations.damage = { tentHit, ruin, houseHit };
    if (buildingRepair) {
      stage = 'rebuilding the workshop tent and farmhouse';
      const houseId = 'house:842:652:0';
      const condition = async id => (await snapshot()).damage.find(entry => entry.id === id);
      assert.equal(await evaluate(`objectDamage.rebuildTarget({x:-3270,y:1165,heading:0},
        {width:43,length:101}) !== null`), false, 'burning workshop must not be repairable');
      while ((await condition(houseId)).stage !== 'ruined') {
        const { impacts } = await condition(houseId);
        await evaluate('fire()');
        await until(async () => (await condition(houseId)).impacts > impacts, 'next farmhouse shell');
      }
      const position = (x, y) => evaluate(`Object.assign(tank, {x: ${x}, y: ${y}, heading: 0, speed: 0});
        Object.assign(camera, {x: ${x}, y: ${y}});`);
      const engineers = (await snapshot()).vehicles.filter(vehicle => vehicle.type === 'engineer-truck');
      assert.deepEqual(engineers.map(({id}) => id).sort(), ['field-engineer-truck', 'field-engineer-truck-spare']);
      await evaluate(`for (let hit = 0; hit < 4; hit++) fleet.shell({fixture:'field-engineer-truck', x:-2915, y:1348});`);
      assert.equal((await snapshot()).vehicles.find(vehicle => vehicle.id === 'field-engineer-truck').stage, 'wreck');
      await position(-3204, 1622);
      const switchButton = '[data-switch-vehicle]';
      await until(() => evaluate(`document.querySelector('${switchButton}')?.textContent.includes('engineer truck')`),
        'engineer truck boarding prompt');
      await key('e', true);
      await key('e', false);
      await until(() => evaluate("fleet.active.prop.id === 'field-engineer-truck-spare'"), 'board spare engineer truck');
      observations.engineerBackup = (await snapshot()).vehicles.filter(vehicle => vehicle.type === 'engineer-truck');
      await key('w', true);
      try {
        await until(async () => (await snapshot()).tank.speed > 15, 'drive the engineer truck');
      } finally {
        await key('w', false);
      }
      await until(async () => !(await condition(tentId)).fire && !(await condition(houseId)).fire, 'both fires are out');
      const repairButton = '[data-repair-vehicle]';
      const offered = () => evaluate(`!document.querySelector('${repairButton}').hidden`);
      await position(-3180, 1165);
      await delay(150);
      assert.equal(await offered(), false, 'truck inside rubble must block rebuilding');
      await position(-3270, 1165);
      await until(offered, 'workshop repair prompt');
      await key('r', true);
      await key('r', false);
      await until(async () => (await snapshot()).vehicleRepair.startsWith('Rebuilding'), 'keyboard starts rebuilding');
      await key('w', true);
      try {
        await until(async () => (await snapshot()).vehicleRepair === 'Repair interrupted', 'driving interrupts rebuilding');
      } finally {
        await key('w', false);
      }
      assert.equal((await condition(tentId)).stage, 'ruined');
      await position(-3270, 1165);
      await until(offered, 'workshop repair can be retried');
      await key('r', true);
      await key('r', false);
      await screenshot('rebuilding-workshop');
      observations.rebuiltTent = await until(async () => {
        const result = await condition(tentId);
        return result.stage === 'intact' && result;
      }, 'workshop restored');
      assert(await evaluate(`solidContact.fixtures.some(fixture => fixture.id === '${tentId}')`));
      await screenshot('rebuilt-workshop');
      await position(745, 652);
      await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
      await layout(414, 860, true);
      await until(offered, 'farmhouse repair prompt');
      const button = await evaluate(`(() => { const r = document.querySelector('${repairButton}').getBoundingClientRect();
        return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
      await touch('touchStart', [point(1, button.x, button.y)]);
      await touch('touchEnd', []);
      observations.rebuiltHouse = await until(async () => {
        const result = await condition(houseId);
        return result.stage === 'intact' && result;
      }, 'touch repair restores farmhouse');
      assert(await evaluate(`solidContact.fixtures.some(fixture => fixture.id === '${houseId}')`));
      await screenshot('rebuilt-farmhouse-portrait');
      stage = 'rebuilding the West Farm shed followed by the adjacent red barn';
      const shed = 'machine-shed:-2290:738:0', barn = 'red-barn:-2325:596:0';
      await evaluate(`for (const [fixture, x, y] of [[ '${shed}', -2290, 738], ['${barn}', -2325, 596]]) {
        for (let shot = 0; shot < 8; shot++) objectDamage.shell({fixture, x, y});
      }`);
      await until(async () => {
        const states = await Promise.all([condition(shed), condition(barn)]);
        return states.every(item => item.stage === 'ruined' && !item.fire);
      }, 'both neighboring West Farm buildings collapsed and out');
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await layout(1400, 900, false);
      for (const [id, x, y, label] of [[shed, -2290, 838, 'machine shed'], [barn, -2325, 441, 'red barn']]) {
        await position(x, y);
        await evaluate('tank.heading = Math.PI / 2');
        await until(() => evaluate(`document.querySelector('${repairButton}').textContent === 'Repair ${label}' &&
          !document.querySelector('${repairButton}').hidden`), `${label} repair prompt`);
        await key('r', true);
        await key('r', false);
        await until(async () => (await condition(id)).stage === 'intact', `${label} rebuilt`);
      }
      observations.westFarm = await Promise.all([condition(shed), condition(barn)]);
      await screenshot('west-farm-rebuilt');
    }
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    break verification;
  }
  if (repairPostSurvey) {
    await until(async () => (await snapshot())?.terrain.buffered, 'initial map terrain');
    await layout(1400, 900, false);
    await camera('north');
    await evaluate(`Object.assign(tank, { x: -2920, y: 1240, heading: 0, speed: 0 });
      Object.assign(camera, { x: -2920, y: 1240 });`);
    await until(async () => {
      const state = await snapshot();
      return state.tank.x === -2920 && state.terrain.buffered;
    }, 'west clearing terrain');
    observations.civilianBuildings = await evaluate(`battlefield.placements
      .filter(prop => prop.type.building)
      .map(({ id, x, y, width, height }) => ({ id, x, y, width, height, distance: Math.hypot(x + 2920, y - 1240) }))
      .sort((a, b) => a.distance - b.distance).slice(0, 8)`);
    await screenshot('west-clearing');
    observations.pageErrors = errors;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    break verification;
  }
  const start = await until(async () => {
    if (!driveSmokeTest) assert.deepEqual(errors, [], 'Page reported an error during startup');
    return snapshot();
  }, 'battlefield startup', 150000);
  assert.equal(start.map.id, 'river-farms');
  if (ammunitionTest) {
    const summary = '.ammunition-menu > summary';
    const resupply = '[data-ammunition-resupply]';
    const gauge = '[data-ammunition-gauge]';
    const select = selector => `document.querySelector(${JSON.stringify(selector)})`;
    const rect = selector => evaluate(`${select(selector)}.getBoundingClientRect().toJSON()`);
    const isOpen = selector => evaluate(`${select(selector)}.open`);
    const click = async (selector, mobile = false) => {
      const { x, y, width, height } = await rect(selector);
      assert(width > 0 && height > 0, `${selector} must be visible`);
      const cx = x + width / 2, cy = y + height / 2;
      if (mobile) {
        await touch('touchStart', [point(5, cx, cy)]);
        await touch('touchEnd', []);
      } else {
        await mouse('mousePressed', cx, cy);
        await mouse('mouseReleased', cx, cy);
      }
    };
    const clickResupply = async (mobile = false) => {
      if (!await isOpen('.ammunition-menu')) await click(summary, mobile);
      await click(resupply, mobile);
    };
    const meter = () => evaluate(`(() => {
      const row = ${select(gauge)}, fill = row.querySelector('.damage-fill'), icon = row.querySelector('svg');
      const track = row.querySelector('.damage-track'), integrity = document.querySelector('.damage-gauge:not([data-ammunition-gauge])');
      const rect = node => node.getBoundingClientRect().toJSON();
      const style = getComputedStyle(icon);
      return { percent: Number(row.getAttribute('aria-valuenow')), level: row.dataset.level,
        width: rect(fill).width, color: getComputedStyle(fill).backgroundColor,
        icon: { ...rect(icon), color: style.color, opacity: Number(style.opacity),
          animation: style.animationName, duration: style.animationDuration, timing: style.animationTimingFunction },
        track: rect(track), integrity: rect(integrity.querySelector('.damage-track')) };
    })()`);
    const expectPercent = (percent, label) => until(async () => {
      const current = await meter();
      return Math.abs(current.percent - percent) < .01 && current;
    }, label);

    stage = 'desktop compact ammunition interface';
    assert.equal(await evaluate("document.querySelectorAll('.ammunition-panel').length"), 0);
    assert.equal(await isOpen('.ammunition-menu'), false);
    assert.equal(await evaluate(`${select(resupply)}.checkVisibility()`), false);
    assert.equal(await evaluate(`${select('[data-ammunition-status]')}.checkVisibility()`), false);
    const fuelButton = await rect('.fuel-menu > summary');
    const ammoButton = await rect(summary);
    assert.equal(ammoButton.width, fuelButton.width);
    assert.equal(ammoButton.height, fuelButton.height);
    assert.equal(await evaluate(`${select(summary)}.getAttribute('aria-label')`), 'Ammunition');
    const full = await expectPercent(100, 'full ammunition meter');
    assert.equal(full.track.left, full.integrity.left);
    assert.equal(full.track.width, full.integrity.width);
    assert.equal(full.track.height, full.integrity.height);
    assert(full.track.top > full.integrity.bottom && full.icon.right < full.track.left);
    assert(Math.abs(full.width - (full.track.width - 2)) < .05);
    await screenshot('desktop-full-menu-closed');
    await click(summary);
    assert.equal(await isOpen('.ammunition-menu'), true);
    assert.match(await evaluate('ammunitionStatus.textContent'), /48\s*\/\s*48/);
    await screenshot('desktop-ammunition-menu-open');
    await click(summary);
    assert.equal(await isOpen('.ammunition-menu'), false);
    await click(summary);
    await click('.fuel-menu > summary');
    assert.equal(await isOpen('.ammunition-menu'), false);
    assert.equal(await isOpen('.fuel-menu'), true);
    await click(summary);
    assert.equal(await isOpen('.fuel-menu'), false);
    assert.equal(await isOpen('.ammunition-menu'), true);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    assert.equal(await isOpen('.ammunition-menu'), false);
    await click(summary);
    await click('canvas');
    assert.equal(await isOpen('.ammunition-menu'), false);
    await expectPercent(47 / 48 * 100, 'inventory updates after actual desktop mouse shot');
    await evaluate("fleet.active.ammunition['tank-shell'] = 31");
    const partial = await expectPercent(31 / 48 * 100, 'partially depleted inventory');
    assert.equal(partial.level, 'yellow');
    assert(Math.abs(partial.width - full.width * 31 / 48) < .05);
    await screenshot('desktop-partial-ammunition');

    stage = 'ammunition depletion and Armory access';
    const firing = await evaluate(`(() => {
      fleet.active.ammunition['tank-shell'] = 2;
      const before = shotCount;
      const integrity = fleet.active.integrity;
      fleet.active.integrity = 0;
      fire();
      const blocked = { count: shotCount, rounds: fleet.active.ammunition['tank-shell'] };
      fleet.active.integrity = integrity;
      fire();
      const first = { count: shotCount, rounds: fleet.active.ammunition['tank-shell'] };
      fire();
      fire();
      return { before, blocked, first, empty: { count: shotCount, rounds: fleet.active.ammunition['tank-shell'] } };
    })()`);
    assert.deepEqual(firing.blocked, { count: firing.before, rounds: 2 });
    assert.deepEqual(firing.first, { count: firing.before + 1, rounds: 1 });
    assert.deepEqual(firing.empty, { count: firing.before + 2, rounds: 0 });
    const empty = await expectPercent(0, 'depleted ammunition meter');
    assert.equal(empty.width, 0);
    assert.equal(empty.icon.color, 'rgb(255, 51, 46)');
    assert.equal(empty.icon.animation, 'crash-warning');
    assert.equal(empty.icon.duration, '1.2s');
    assert.equal(empty.icon.timing, 'steps(1)');
    const flash = [];
    for (const opacity of [1, 0, 1]) {
      await until(async () => (await meter()).icon.opacity === opacity, 'live red shell flash');
      flash.push({ opacity, time: await evaluate('performance.now()') });
    }
    await screenshot('desktop-empty-ammunition');
    await evaluate(`Object.assign(tank, {x:-2570,y:2240,heading:-Math.PI/2,speed:0});
      Object.assign(camera,{x:tank.x,y:tank.y}); fleet.sync();`);
    await clickResupply();
    await until(() => evaluate("!ammunitionFeedback.hidden && ammunitionFeedback.textContent.includes('Move into the Armory Depot bay.')"),
      'resupply failure feedback');
    await key('w', true);
    await until(() => evaluate('tank.x < -2820'), 'drive through the east gate');
    await until(() => evaluate('tank.x < map.armoryDepot.bay.x + 35'), 'drive into the Armory bay');
    await key('w', false);
    const bayStop = await still();
    assert(Math.abs(bayStop.tank.x + 3260) < 78 && Math.abs(bayStop.tank.y - 2240) < 73);
    await screenshot('armory-bay');
    await clickResupply();
    await until(() => evaluate("fleet.active.ammunition['tank-shell'] >= 2"), 'Armory refill over live frames');
    const replenished = await expectPercent(2 / 48 * 100, 'meter follows live Armory resupply');
    assert(replenished.width > 0);
    assert.equal(replenished.icon.animation, 'none');
    assert.equal(replenished.icon.opacity, 1);
    const refill = await evaluate(`(() => {
      const before = fleet.active.ammunition['tank-shell'], shots = shotCount;
      fire();
      return {before, after:fleet.active.ammunition['tank-shell'], fired:shotCount-shots};
    })()`);
    assert.deepEqual(refill, {before:2,after:1,fired:1});
    await clickResupply();
    assert(await evaluate("ammunitionAction === null && ammunitionMessage.includes('canceled')"));

    stage = 'dedicated truck field transfer and interruption';
    assert(await evaluate("fleet.debugTakeControl('field-post-maintenance').ok"));
    await evaluate('configureActiveVehicle()');
    await until(async () => (await rect(gauge)).height === 0, 'hide meter for maintenance truck');
    if (!await isOpen('.ammunition-menu')) await click(summary);
    assert.equal(await evaluate('ammunitionStatus.textContent'), 'This vehicle carries no ammunition.');
    assert.equal((await rect(resupply)).height, 0);
    await click(summary);
    const boarded = await evaluate(`(() => {
      const result = fleet.debugTakeControl('field-post-ammunition');
      configureActiveVehicle();
      return {result,x:tank.x};
    })()`);
    assert(boarded.result.ok, JSON.stringify(boarded));
    await expectPercent(100, 'supply-truck inventory on switch');
    await key('w', true);
    await until(() => evaluate(`tank.x > ${boarded.x+12}`), 'drive the dedicated truck away from its parking spot');
    await key('w', false);
    const drivenTruck = await still();
    const field = await evaluate(`(() => {
      const maintenance = fleet.vehicles.get('field-post-maintenance');
      const tankVehicle = fleet.vehicles.get('player-tank');
      Object.assign(tank,{x:tankVehicle.prop.x,y:tankVehicle.prop.y+98,heading:-Math.PI/2,speed:0});
      fleet.sync();
      tankVehicle.ammunition['tank-shell'] = 46;
      const truck = fleet.active, stock = truck.ammunitionSupply['tank-shell'];
      const box = v => footprintBox(v.prop.x,v.prop.y,v.prop.angle,v.prop.footprint);
      return {stock,gap:footprintSeparation(box(truck),box(tankVehicle)),
        maintenance:maintenance.ammunitionSupply};
    })()`);
    assert.deepEqual(field.maintenance, {});
    assert(field.gap > 0 && field.gap <= 62, JSON.stringify(field));
    await clickResupply();
    await until(() => evaluate("ammunitionFeedback.textContent.includes('Transferred 2 rounds')"), 'field transfer completion');
    const after = await evaluate(`({stock:fleet.active.ammunitionSupply['tank-shell'],
      recipient:fleet.vehicles.get('player-tank').ammunition['tank-shell']})`);
    assert.deepEqual(after,{stock:field.stock-2, recipient:48});

    const interruption = await evaluate(`(() => {
      const source=fleet.active, target=fleet.vehicles.get('player-tank');
      target.ammunition['tank-shell']=0;
      source.fire=0;
      const burned=fleet.beginAmmunitionResupply();
      source.fire=null;
      const {action}=fleet.beginAmmunitionResupply();
      for (let i=0;i<25;i++) fleet.tickAmmunitionResupply(action,.02);
      target.prop.speed=1;
      const message=fleet.tickAmmunitionResupply(action,.02);
      target.prop.speed=0;
      return {moved:action.moved, message, burned:!burned.action,
        stock:source.ammunitionSupply['tank-shell'], recipient:target.ammunition['tank-shell']};
    })()`);
    assert.deepEqual(interruption,{moved:1,message:'Ammunition resupply interrupted.',
      burned:true,stock:field.stock-3,recipient:1});

    const colors = [];
    for (const [rounds, level, color] of [
      [85, 'green', 'rgb(123, 227, 43)'], [84, 'yellow', 'rgb(255, 220, 47)'],
      [49, 'yellow', 'rgb(255, 220, 47)'], [48, 'orange', 'rgb(255, 139, 33)'],
      [19, 'orange', 'rgb(255, 139, 33)'], [18, 'red', 'rgb(255, 64, 56)'],
    ]) {
      await evaluate(`fleet.active.ammunitionSupply['tank-shell'] = ${rounds}`);
      const current = await expectPercent(rounds / 120 * 100, 'supply meter percentage');
      assert.equal(current.level, level);
      assert.equal(current.color, color);
      colors.push({ rounds, level, color });
    }
    await evaluate("fleet.active.ammunitionSupply['tank-shell'] = 0");
    const emptySupply = await expectPercent(0, 'empty supply truck meter');
    assert.equal(emptySupply.icon.animation, empty.icon.animation);

    stage = 'truck replenishment and mobile controls';
    await evaluate(`(() => {
      const recipient=fleet.vehicles.get('player-tank'), bay=map.armoryDepot.bay;
      fleet.moveParkedVehicle(recipient,{x:bay.x+160,y:bay.y,heading:-Math.PI/2});
      Object.assign(tank,{x:bay.x,y:bay.y,heading:-Math.PI/2,speed:0});
      Object.assign(camera,{x:tank.x,y:tank.y}); fleet.sync();
      fleet.active.ammunitionSupply['tank-shell']=119;
    })()`);
    const disjoint = (a,b) => a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top;
    await layout(390, 844, true);
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
    if (await isOpen('.ammunition-menu')) await click(summary, true);
    await click(summary, true);
    assert.match(await evaluate('ammunitionStatus.textContent'), /119\s*\/\s*120/);
    await click(resupply, true);
    await until(() => evaluate("fleet.active.ammunitionSupply['tank-shell'] === 120 && !ammunitionFeedback.hidden && ammunitionFeedback.textContent.includes('Armory supplied')"),
      'touch-initiated supply replenishment and confirmation');
    await expectPercent(100, 'truck meter refreshed to full');
    await screenshot('portrait-supply-truck');
    await click(summary, true);

    assert(await evaluate(`fleet.debugTakeControl('player-tank').ok`));
    await evaluate('configureActiveVehicle()');
    await expectPercent(100 / 48, 'switch back to tank inventory');
    const mobileLayouts = [];
    for (const [width,height] of [[320,640],[390,844],[844,390]]) {
      await layout(width,height,true);
      await until(() => snapshot().then(state => state.view.width === width), 'armed mobile resize');
      await evaluate("fleet.active.ammunition['tank-shell'] = 1");
      await click(summary, true);
      assert.equal(await isOpen('.ammunition-menu'), true);
      const hud = await evaluate(`(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
        return {toolbar:[...document.querySelectorAll('#field-actions > button, #field-actions summary, .menu-toggle')].map(node =>
          node.getBoundingClientRect().toJSON()), summary:box(${JSON.stringify(summary)}), menu:box('.ammunition-menu-options'),
          action:box(${JSON.stringify(resupply)}), ammo:box(${JSON.stringify(gauge)}),
          drive:box('#drive'),aim:box('#aim'),dashboard:box('#fuel-dashboard'),shots:shotCount};
      })()`);
      const inViewport = box => box.left >= 0 && box.top >= 0 && box.right <= width && box.bottom <= height;
      assert(hud.aim.width > 0 && hud.summary.height >= 44 && hud.action.height >= 42, JSON.stringify(hud));
      assert([hud.menu, hud.ammo, hud.dashboard, ...hud.toolbar].every(inViewport), JSON.stringify(hud));
      assert([hud.menu, hud.dashboard].every(box => [hud.drive, hud.aim].every(control => disjoint(box, control))), JSON.stringify(hud));
      assert(hud.toolbar.every((box, i) => hud.toolbar.slice(i + 1).every(other => disjoint(box, other))), JSON.stringify(hud));
      await screenshot(`mobile-${width}x${height}-menu-open`);
      await click(summary, true);
      assert.equal(await isOpen('.ammunition-menu'), false);
      assert.equal(await evaluate(`${select(resupply)}.checkVisibility()`), false);
      await screenshot(`mobile-${width}x${height}-gameplay`);
      await click('.fuel-menu > summary', true);
      assert.equal(await isOpen('.fuel-menu'), true);
      const fuelMenuBounds = await rect('.fuel-menu-options');
      assert(inViewport(fuelMenuBounds), 'Fuel menu fits alongside Ammunition');
      await click('.fuel-menu > summary', true);
      await touch('touchStart',[point(5,hud.aim.x+hud.aim.width/2,hud.aim.y+hud.aim.height/2)]);
      await touch('touchEnd',[]);
      await until(() => evaluate(`shotCount === ${hud.shots+1}`), 'armed touch shot');
      await expectPercent(0, 'mobile depletion');
      mobileLayouts.push({width,height,...hud,fuelMenuBounds});
    }
    assert.deepEqual(errors, []);
    const results = {full,partial,empty,flash,replenished,colors,firing,bayStop:bayStop.tank,refill,
      truckDrive:{startX:boarded.x,stop:drivenTruck.tank},field,after,interruption,mobileLayouts,errors};
    await mkdir(evidence,{recursive:true});
    await writeFile(join(evidence,'browser-results.json'),JSON.stringify(results,null,2));
    console.log(JSON.stringify(results));
    break verification;
  }
  if (driveSmokeTest) {
    const initial = await evaluate(`({tank:{...tank}, fuel:fleet.active.engineFuel, capacity:fleet.active.profile.fuelTankCapacityGallons,
      integrity:fleet.active.integrity, bogged:groundHandling.bogged, speed:groundHandling.speed, keys:[...keys]})`);
    await key('w', true);
    await new Promise(resolve => setTimeout(resolve, 1600));
    const after = await evaluate(`({tank:{...tank}, fuel:fleet.active.engineFuel, speed:groundHandling.speed,
      throttle:keys.has('KeyW'), keys:[...keys], active:fleet.active.prop.id})`);
    await key('w', false);
    console.log(JSON.stringify({initial,after,delta:Math.hypot(after.tank.x-initial.tank.x,after.tank.y-initial.tank.y)}));
    assert(Math.hypot(after.tank.x-initial.tank.x,after.tank.y-initial.tank.y)>5, 'Tank failed to move under held W input');
    break verification;
  }
  assert.deepEqual([start.map.left, start.map.top, start.map.width, start.map.height], [-3610, -2800, 13210, 10000]);
  assert.deepEqual([start.tank.x, start.tank.y], [start.map.spawn?.x, start.map.spawn?.y]);
  assert(start.terrain.buffered, 'surrounding chunks ready before the first playable frame');
  assert.equal(start.terrain.visibleMisses, 0);
  if (lightTankConfigurationTest) {
    stage = 'light-tank JSON profile and runtime behavior';
    const configured = await evaluate(`(() => {
      const vehicle = fleet.vehicles.get('field-post-service-tank');
      return {
        profile: vehicle.profile,
        movement: vehicle.movement,
        water: vehicle.water,
        hullAsset: vehicle.prop.image.src.split('/').pop(),
        turretAsset: art['light-tank-turret']?.src.split('/').pop(),
      };
    })()`);
    assert.deepEqual({
      id: configured.profile.id, label: configured.profile.label, mud: configured.profile.mud,
      track: configured.profile.track, armed: configured.profile.armed,
      massLb: configured.profile.massLb, horsepower: configured.profile.horsepower,
      integrity: configured.profile.integrity, ignition: configured.profile.ignition,
      movement: configured.profile.movement, depth: configured.profile.depth,
    }, {
      id: 'light-tank', label: 'Light tank', mud: 'tracked', track: true, armed: true,
      massLb: 32000, horsepower: 500, integrity: 118, ignition: 0.32,
      movement: { forward: 175, reverse: 97, acceleration: 260, braking: 365, turn: 2.18 }, depth: 0.66,
    });
    assert.equal(configured.movement.aim, 4.7);
    assert.equal(configured.water.wadingDepth, 0.66);
    assert.equal(configured.hullAsset, 'light-tank.png');
    assert.equal(configured.turretAsset, 'light-tank-turret.png');
    await screenshot('light-tank-config-loaded');
    assert.equal(await evaluate(`fleet.beginTransfer('field-post-service-tank', true)`), true);
    const boarded = await until(async () => {
      const state = await snapshot();
      return state.vehicles.some(vehicle => vehicle.id === 'field-post-service-tank' && vehicle.occupied) && state;
    }, 'board the configured light tank', 12000);
    const beforeDrive = boarded.vehicles.find(vehicle => vehicle.id === 'field-post-service-tank');
    await key('W', true);
    let moved;
    try {
      moved = await until(async () => {
        const state = await snapshot();
        const lightTank = state.vehicles.find(vehicle => vehicle.id === 'field-post-service-tank');
        return Math.hypot(lightTank.x - beforeDrive.x, lightTank.y - beforeDrive.y) > 16 && state;
      }, 'configured light tank movement', 7000);
    } finally {
      await key('W', false);
    }
    await screenshot('light-tank-config-movement');
    const movedTank = moved.vehicles.find(vehicle => vehicle.id === 'field-post-service-tank');
    assert(Math.hypot(movedTank.x - beforeDrive.x, movedTank.y - beforeDrive.y) > 16);
    await evaluate(`Object.assign(tank, { x: 1100, y: 2370, heading: Math.PI / 2, speed: 0 });
      Object.assign(camera, { x: 1100, y: 2370 }); fleet.sync(); riverTraversal.reset(tank);`);
    const wadingStates = [];
    await key('W', true);
    let crossed;
    try {
      crossed = await until(async () => {
        const state = await snapshot();
        if (state.river?.condition === 'wading') wadingStates.push(state.river.condition);
        return state.tank.x > 1820 && state.river?.condition === 'dry' && state;
      }, 'configured light tank ford crossing', 15000);
    } finally {
      await key('W', false);
    }
    assert(wadingStates.length > 0, 'The light tank should enter wading state in the south meadow ford.');
    assert.notEqual(crossed.river.condition, 'sunk');
    assert(crossed.tank.x > 1820);
    observations.lightTankConfiguration = {
      profile: configured.profile,
      movement: configured.movement,
      water: configured.water,
      assets: { hull: configured.hullAsset, turret: configured.turretAsset },
      movementDistance: Math.hypot(movedTank.x - beforeDrive.x, movedTank.y - beforeDrive.y),
      ford: { observedWading: wadingStates.length > 0, finalCondition: crossed.river.condition, finalX: crossed.tank.x },
    };
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), JSON.stringify({ ...observations, runtimeErrors: errors }, null, 2) + '\n');
    console.log('Light-tank JSON profile loaded, the tank moved and crossed the shallow ford in wading state.');
    break verification;
  }
  if (entityConfigurationSmoke) {
    stage = 'Phase 3 entity configuration gameplay smoke check';
    observations.configurationGameplay = await evaluate(`(() => {
      const building = battlefield.placements.find(item => item.damageProfile);
      const beforeBuilding = objectDamage.inspect().find(item => item.id === building.id).integrity;
      objectDamage.shell({ fixture: building.id, x: building.x, y: building.y });
      const afterBuilding = objectDamage.inspect().find(item => item.id === building.id).integrity;
      const deck = bridgeDamage.inspect()[0];
      const section = bridgeDamage.projectileTargets.find(item => item.bridgeId === deck.id);
      const beforeBridge = deck.sections[0].integrity;
      bridgeDamage.shell({ fixture: section.id, x: section.x, y: section.y });
      const afterBridge = bridgeDamage.inspect().find(item => item.id === deck.id).sections[0].integrity;
      const portable = battlefield.addBridge({ id: 'verification-portable-bridge', x: 1461, y: 2370,
        width: bridgeProfiles.portable.span, height: bridgeProfiles.portable.deckWidth, angle: 0, material: 'portable' }, bridgeDamage);
      const lightLoadSupport = battlefield.water.deckAt(portable.x, portable.y, vehicleProfiles['light-tank'].massLb);
      const heavyLoadSupport = battlefield.water.deckAt(portable.x, portable.y, vehicleProfiles['field-recovery-rig'].massLb);
      const collapsed = bridgeDamage.inspect().find(item => item.id === portable.id).sections.every(section => section.integrity === 0);
      const targetCountAfterCollapse = bridgeDamage.projectileTargets.filter(item => item.bridgeId === portable.id).length;
      const collapsedSpriteLoaded = Boolean(art[bridgeProfiles.portable.collapsedSprite]);
      Object.assign(camera, { x: portable.x, y: portable.y }); render();
      const ground = battlefield.handling.sample(tank, battlefield.water?.revision,
        fleet.active.prop.footprint, fleet.active.mudTraction);
      fire();
      const shot = tracers.at(-1);
      return {
        vehicleProfiles: vehicleProfileIds.length,
        activeMassLb: fleet.active.profile.massLb,
        building: { id: building.id, profile: building.damageProfile, before: beforeBuilding, after: afterBuilding },
        bridge: { material: deck.material, before: beforeBridge, after: afterBridge },
        portableBridge: { configuredSpan: bridgeProfiles.portable.span, collapseMassLb: bridgeProfiles.portable.collapseMassLb,
          lightLoadSupport, heavyLoadSupport, collapsed, targetCountAfterCollapse, collapsedSpriteLoaded },
        terrain: { surface: battlefield.handling.surfaceAt(tank.x, tank.y), speed: ground.speed },
        cannon: { projectileSpeed: shot?.projectileSpeed, maxFlightTime: shot?.maxFlightTime },
        wagon: { transfer: tractorProfiles['farm-wagon'].transfer },
        hayBale: { rolling: tractorProfiles['hay-bale'].rolling, transfer: tractorProfiles['hay-bale'].transfer },
      };
    })()`);
    assert.equal(observations.configurationGameplay.vehicleProfiles, 14);
    assert(observations.configurationGameplay.activeMassLb > 30000);
    assert(observations.configurationGameplay.building.after < observations.configurationGameplay.building.before);
    assert(observations.configurationGameplay.bridge.after < observations.configurationGameplay.bridge.before);
    assert(observations.configurationGameplay.portableBridge.lightLoadSupport);
    assert.equal(observations.configurationGameplay.portableBridge.heavyLoadSupport, false);
    assert(observations.configurationGameplay.portableBridge.collapsed);
    assert.equal(observations.configurationGameplay.portableBridge.targetCountAfterCollapse, 3);
    assert(observations.configurationGameplay.portableBridge.collapsedSpriteLoaded);
    await screenshot('portable-bridge-collapsed');
    observations.configurationGameplay.portableBridge.removed = await evaluate(`(() => {
      const bridge = [...battlefield.decks].find(item => item.bridgeMaterial === 'portable');
      battlefield.removeBridge(bridge, bridgeDamage);
      return !battlefield.decks.has(bridge) && !battlefield.water.deckAt(bridge.x, bridge.y);
    })()`);
    assert(observations.configurationGameplay.portableBridge.removed);
    assert(Number.isFinite(observations.configurationGameplay.terrain.speed));
    assert.equal(observations.configurationGameplay.cannon.projectileSpeed, 720);
    assert.equal(observations.configurationGameplay.cannon.maxFlightTime, 0.55);
    assert.equal(observations.configurationGameplay.wagon.transfer, 0.95);
    assert.equal(observations.configurationGameplay.hayBale.rolling, true);
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Loaded entity profiles drove vehicle, building, bridge, terrain, pushable-object, and cannon runtime behavior.');
    break verification;
  }
  if (bridgelayerTest) {
    stage = 'mobile bridgelayer deploy, retrieve, and reload gameplay';
    await evaluate(`Object.assign(tank, { x: -2900, y: 1260, heading: 0, speed: 0 }); fleet.sync();`);
    const boardingPlan = await evaluate(`(() => { const result = fleet.beginTransfer('field-post-bridgelayer', true); return { result, tank: { x:tank.x,y:tank.y }, vehicle:fleet.inspect().find(v=>v.id==='field-post-bridgelayer') }; })()`);
    assert.equal(boardingPlan.result, true, JSON.stringify(boardingPlan));
    await until(async () => (await snapshot()).vehicles.find(vehicle => vehicle.id === 'field-post-bridgelayer')?.occupied,
      'board the bridgelayer', 12000);
    const startingState = await snapshot();
    await key('W', true);
    let driven;
    try {
      driven = await until(async () => {
        const state = await snapshot();
        return Math.hypot(state.tank.x - startingState.tank.x, state.tank.y - startingState.tank.y) > 18 && state;
      }, 'drive bridgelayer from its authored start', 6000);
    } finally { await key('W', false); }
    const drivenDistance = Math.hypot(driven.tank.x - startingState.tank.x, driven.tank.y - startingState.tank.y);
    await evaluate(`Object.assign(tank, { x: 1363, y: 2370, heading: Math.PI / 2, speed: 0 });
      Object.assign(camera, { x: tank.x, y: tank.y }); fleet.sync(); render();`);
    const deployState = await evaluate(`(() => { bridgeActionRequest(); const p=fleet.active.prop; const b=battlefield.water; return { carrying:p.carriesBridge, message:bridgeMessage, center:b.inChannel(1461,2370,1), ends:[b.inChannel(1341,2370,1),b.inChannel(1581,2370,1)], active:fleet.active.profile.id }; })()`);
    const deployed = await snapshot();
    assert(deployed.bridges.some(bridge => bridge.material === 'portable'), `Portable bridge should appear in live bridge state: ${JSON.stringify(deployState)}`);
    await delay(1800);
    const bridgeVehicleAtDeploy = deployed.vehicles.find(vehicle => vehicle.id === 'field-post-bridgelayer');
    await key('S', true);
    let bridgeVehicleMovedAway;
    try {
      bridgeVehicleMovedAway = await until(async () => {
        const state = await snapshot();
        const vehicle = state.vehicles.find(item => item.id === 'field-post-bridgelayer');
        return Math.hypot(vehicle.x - bridgeVehicleAtDeploy.x, vehicle.y - bridgeVehicleAtDeploy.y) > 45 && state;
      }, 'drive the bridgelayer away from its deployed bridge', 6000);
    } finally { await key('S', false); }
    await screenshot('bridgelayer-deployed');
    await evaluate('bridgeActionRequest()');
    const retrieved = await snapshot();
    assert(!retrieved.bridges.some(bridge => bridge.material === 'portable'), 'Pickup should remove the independent deployed bridge.');
    await delay(350);
    await screenshot('bridgelayer-retrieved');
    await evaluate(`Object.assign(tank, { x: 1363, y: 2370, heading: Math.PI / 2, speed: 0 });
      Object.assign(camera, { x: tank.x, y: tank.y }); fleet.sync(); bridgeActionRequest(); render();`);
    const redeployed = await snapshot();
    assert(redeployed.bridges.some(bridge => bridge.material === 'portable'), 'Bridge should redeploy after pickup.');
    await evaluate(`Object.assign(tank, { x: map.recoveryBay.x, y: map.recoveryBay.y, heading: Math.PI / 2, speed: 0 }); fleet.sync(); bridgeActionRequest();`);
    const reloaded = await snapshot();
    assert(reloaded.bridges.some(bridge => bridge.material === 'portable'), 'Deployed bridge should remain after replacement is loaded.');
    assert.equal(await evaluate('fleet.active.prop.carriesBridge'), true);
    observations.bridgelayer = { drivenDistance, movedAwayAfterDeployment: true, deployed: true, retrieved: true, redeployed: true, replacementLoadedAtServiceBay: true };
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'bridgelayer-gameplay.json'), `${JSON.stringify({ ...observations, runtimeErrors: errors }, null, 2)}\n`);
    console.log('Bridgelayer boarded, deployed, retrieved, redeployed, and loaded a replacement at the service bay.');
    break verification;
  }
  const northEnvironment = await environment();
  assert.deepEqual(northEnvironment.roadClearance.overlaps, []);
  assert.deepEqual(northEnvironment.roadClearance.blockedAuthored, [], 'Authored scenery blocks a road or path');
  assert.equal(northEnvironment.roadClearance.buildingTypes.length, 21);
  console.log(`Battlefield ready in ${Math.round(performance.now() - navigationStarted)} ms; application startup ${Math.round(start.startupMs)} ms.`);
  observations.browser = await evaluate('navigator.userAgent');
  observations.start = start;
  assert.equal(start.camera.mode, 'north');
  assert.equal(start.camera.angle, 0);
  assert.equal(northEnvironment.bridge.angle, 0);
  const rotatedBuildings = northEnvironment.buildings.filter(({ angle }) => Math.abs(angle) > .001);
  assert.deepEqual(rotatedBuildings.map(({ id }) => id).sort(),
    ['fuel-depot-large-tent', 'fuel-depot-large-tent-south']);
  assert(northEnvironment.buildings.filter(({ angle }) => Math.abs(angle) <= .001).length > 0);
  assert(northEnvironment.trees.length > 0 && northEnvironment.trees.every(angle => angle === 0));
  assert(northEnvironment.approaches.every(entrance => entrance.onRoad));
  await screenshot('desktop-north');
  if (vehicleGuide) {
    const guide = [
      ['starting-farm', 1080, 883, ['starting-farm-tractor','starting-farm-sedan','starting-field-lorry']],
      ['east-bridge', 1785, 1050, ['east-bridge-fuel-truck','east-bridge-light-tank','east-bridge-maintenance']],
      ['east-hamlet', 3730, 1015, ['east-hamlet-saloon']],
    ];
    for (const [name,x,y,ids] of guide) {
      await evaluate(`Object.assign(tank,{x:${x},y:${y},heading:0,speed:0});
        Object.assign(camera,{x:${x},y:${y}}); riverTraversal.reset(tank);`);
      await until(async () => (await snapshot()).terrain.buffered, `vehicle guide near ${name}`);
      const labels = await evaluate(`${JSON.stringify(ids)}.map(id => {
        const vehicle = fleet.vehicles.get(id);
        return [vehicle.profile.label,vehicle.prop.x,vehicle.prop.y];
      })`);
      await markedScreenshot(name, labels);
    }
    assert.deepEqual(errors, []);
    console.log('Vehicle playtest locations captured.');
    break verification;
  }
  if (driveableVehicles) {
    const occupied = state => state.vehicles.find(vehicle => vehicle.occupied);
    const fleetPose = (x, y, heading = 0) => evaluate(`Object.assign(tank, {x:${x},y:${y},heading:${heading},speed:0,turret:0});
      Object.assign(camera,{x:${x},y:${y}}); riverTraversal.reset(tank); pointerTarget=null;`);
    const travel = async (button, check, description) => {
      await key(button, true);
      try { return await until(async () => { const state = await snapshot(); return check(state) && state; }, description, 6800); }
      catch (error) {
        const last = await snapshot();
        error.message += `; last tank state ${JSON.stringify(last?.tank)}`;
        throw error;
      }
      finally { await key(button, false); }
    };
    const transferTo = async id => until(async () => {
      const state = await snapshot();
      return occupied(state).id === id && state;
    }, `control transferred to ${id}`, 6500);
    if (vehicleService) {
      const sedanId = 'starting-farm-sedan', truckId = 'east-bridge-maintenance', obstacleId = 'east-bridge-light-tank';
      const parked = (state, id) => state.vehicles.find(vehicle => vehicle.id === id);
      const placeParked = (id, x, y, angle = 0) => evaluate(`(() => {
        const {prop} = fleet.vehicles.get(${JSON.stringify(id)});
        Object.assign(prop, {x:${x}, y:${y}, angle:${angle}, moving:true});
        solidContact.moveFixture(prop, prop.footprint);
      })()`);
      const useKey = async letter => { await key(letter, true); await key(letter, false); };
      const enterNearby = async id => {
        await until(() => evaluate(`fleet.offer === fleet.vehicles.get(${JSON.stringify(id)}).profile.label`), `offer for ${id}`);
        await useKey('e');
        await transferTo(id);
      };
      stage = 'sedan front and reverse contact with a parked light tank';
      await fleetPose(1145, 600, Math.PI / 2);
      await enterNearby(sedanId);
      await placeParked(obstacleId, 2500, 1400);
      await fleetPose(2500, 1560);
      const front = await travel('w', state => occupied(state).impacts.some(mark => mark.face === 'front'), 'a contact-localized front dent');
      assert(front.tank.y < 1540 && occupied(front).glass[0] > 0);
      assert(occupied(front).impacts.every(mark => mark.cause === 'collision'));
      await screenshot('front-impact');
      await fleetPose(2500, 1250);
      const rear = await travel('s', state => occupied(state).impacts.some(mark => mark.face === 'rear'), 'a contact-localized rear dent');
      assert(rear.tank.y > 1280 && occupied(rear).glass[1] > 0);
      assert(occupied(rear).integrity < occupied(front).integrity && occupied(rear).integrity > 0);
      await screenshot('rear-impact');

      stage = 'maintenance truck strikes the parked sedan broadside';
      await placeParked(truckId, 2405, 1250);
      await fleetPose(2500, 1250);
      await enterNearby(truckId);
      await placeParked(obstacleId, 2700, 1400);
      await fleetPose(2380, 1250, Math.PI / 2);
      const side = await travel('w', state => parked(state, sedanId).impacts.some(mark => mark.face === 'left'), 'a localized sedan side dent');
      const damaged = parked(side, sedanId);
      assert(damaged.integrity > 0 && damaged.integrity < occupied(rear).integrity);
      assert(damaged.impacts.every(mark => mark.cause === 'collision'));
      await screenshot('side-impact');
      await evaluate(`Math.random = () => .99; fleet.shell({fixture:'${obstacleId}',x:2700,y:1400});`);
      const shell = parked(await snapshot(), obstacleId);
      assert(shell.impacts.some(mark => mark.cause === 'shell' && !mark.face));

      stage = 'repair-truck action takes time and interrupts when the truck moves';
      await fleetPose(2422, 1275);
      const repairButton = '[data-repair-vehicle]';
      await until(async () => parked(await snapshot(), sedanId).collisionVelocity === null,
        'damaged sedan settles before maintenance');
      const repairStartState = parked(await snapshot(), sedanId);
      await until(() => evaluate(`!document.querySelector('${repairButton}').hidden`), 'repair offer');
      await evaluate(`document.querySelector('${repairButton}').click()`);
      const started = await until(async () => { const state = await snapshot(); return state.vehicleRepair.startsWith('Repairing') && state; }, 'click starts timed field repair');
      assert.equal(parked(started, sedanId).integrity, repairStartState.integrity);
      const interrupted = await travel('w', state => state.vehicleRepair === 'Repair interrupted', 'driving interrupts repair');
      assert.equal(parked(interrupted, sedanId).integrity, damaged.integrity);

      stage = 'emulated touch repair restores the parked sedan';
      await fleetPose(2422, 1275);
      await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
      await layout(414, 860, true);
      await until(() => evaluate(`!document.querySelector('${repairButton}').hidden`), 'touch repair offer');
      const button = await evaluate(`(() => { const r=document.querySelector('${repairButton}').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
      await touch('touchStart', [point(1,button.x,button.y)]); await touch('touchEnd', []);
      await until(async () => (await snapshot()).vehicleRepair.startsWith('Repairing'), 'touch starts timed field repair');
      await screenshot('repair-in-progress');
      const completed = await until(async () => { const state = await snapshot(); return state.vehicleRepair.startsWith('Repaired') && state; }, 'repair completes', 6500);
      const restored = parked(completed, sedanId);
      assert.equal(restored.stage, 'intact');
      assert.deepEqual(restored.impacts, []);
      assert.deepEqual(restored.glass, []);
      assert.equal(distance(restored, repairStartState), 0);
      assert.equal(restored.heading, repairStartState.heading);
      assert.equal(parked(completed, obstacleId).integrity, shell.integrity);
      await screenshot('repaired');
      assert.deepEqual(errors, []);
      observations.vehicleService = { front: occupied(front), rear: occupied(rear), side: damaged, shell,
        keyboardStarted: started.vehicleRepair, interrupted: interrupted.vehicleRepair, restored };
      await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
      console.log('Localized crash damage, glass, shell separation, and keyboard/touch field repair passed.');
      break verification;
    }
    stage = 'approach a tractor and switch through normal keyboard input';
    await fleetPose(1185, 879);
    const approaching = await travel('w', state => state.tank.y < 830, 'approach the red tractor');
    assert(approaching.tank.speed > 5);
    await key('e', true); await key('e', false);
    assert.equal(occupied(await snapshot()).id, 'player-tank');
    const byTractor = await still();
    await until(() => evaluate(`document.querySelector('[data-switch-vehicle]').textContent.includes('Red farm tractor')`), 'tractor offer');
    await screenshot('tractor-offer');
    await evaluate(`solidContact.moveFixture({ id:'test-walk-blocker', x:1149, y:tank.y-22, angle:0 }, {width:6,length:170})`);
    await key('e', true); await key('e', false);
    await until(async () => (await snapshot()).vehicleCrew, 'visible crew despite the blocked straight approach');
    await screenshot('walk-to-tractor');
    const tractor = await transferTo('starting-farm-tractor');
    await evaluate(`solidContact.removeFixture({id:'test-walk-blocker'})`);
    assert.equal(tractor.shotCount, byTractor.shotCount);
    const parkedTank = tractor.vehicles.find(vehicle => vehicle.id === 'player-tank');
    assert(distance(parkedTank, byTractor.tank) < .01);
    await mouse('mousePressed', 690, 300); await mouse('mouseReleased', 690, 300);
    assert.equal((await snapshot()).shotCount, tractor.shotCount, 'unarmed tractor cannot fire');
    const driven = await travel('s', state => distance(state.tank, tractor.tank) > 20, 'reverse the tractor into the open yard');
    assert(driven.tank.speed < 96);
    await still();
    await evaluate(`Math.random = () => .99; fleet.shell({fixture:'starting-farm-tractor',x:tank.x,y:tank.y});`);
    const tractorIntegrity = occupied(await snapshot()).integrity;
    assert(tractorIntegrity > 0 && tractorIntegrity < occupied(tractor).integrity);
    stage = 'switch back with the touch control';
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await layout(414, 860, true);
    await until(() => evaluate(`!document.querySelector('.vehicle-action').hidden && document.querySelector('[data-switch-vehicle]').textContent.includes('Medium tank')`), 'touch offer for the parked tank');
    const button = await evaluate(`(() => { const r=document.querySelector('[data-switch-vehicle]').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await touch('touchStart', [point(1,button.x,button.y)]); await touch('touchEnd', []);
    const returned = await transferTo('player-tank');
    assert(distance(returned.tank, parkedTank) < .01);
    const parkedTractor = returned.vehicles.find(vehicle => vehicle.id === 'starting-farm-tractor');
    assert(distance(parkedTractor, tractor.tank) > 20);
    assert.equal(parkedTractor.integrity, tractorIntegrity);
    await send('Emulation.setTouchEmulationEnabled',{enabled:false});
    await layout(1280, 800, false);
    await evaluate(`document.body.classList.remove('touch')`);
    observations.switching = { parkedTank, tractor: occupied(tractor), driven: driven.tank, returned: returned.tank };
    if (vehicleBoarding) {
      assert.deepEqual(errors, []);
      await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
      console.log('Vehicle boarding, obstruction, and touch switching passed.');
      break verification;
    }
    stage = 'parked roster, collision clearance, and light tank controls';
    const roster = await evaluate(`map.vehicles.map(({id}) => {
      const vehicle = fleet.vehicles.get(id);
      if (!vehicle) return {id,missing:true};
      const p = vehicle.prop;
      return {id,type:p.type.id,clear:solidContact.canOccupy({x:p.x,y:p.y,heading:p.angle},worldBounds,p.footprint,id)};
    })`);
    assert(roster.length >= 8 && roster.every(item => item.clear), JSON.stringify(roster));
    observations.roster = roster;
    const enter = async (id, x, y, heading = 0) => {
      await fleetPose(x,y,heading);
      await until(() => evaluate(`fleet.offer === fleet.vehicles.get(${JSON.stringify(id)}).profile.label`), `switch offer for ${id}`);
      await key('e', true); await key('e', false);
      return transferTo(id);
    };
    const tanker = await enter('east-bridge-fuel-truck',1695,1140);
    const drivenTanker = await travel('s', state => distance(state.tank, tanker.tank) > 14, 'drive the army tanker');
    observations.drivenTanker = drivenTanker.tank;
    await fleetPose(1765,1140);
    await until(() => evaluate(`fleet.offer === 'Medium tank'`), 'tank available after parking the tanker');
    await key('e', true); await key('e', false);
    await transferTo('player-tank');
    const light = await enter('east-bridge-light-tank',1890,1144);
    let aimed = await camera('hull');
    await mouse('mouseMoved', 917, 518);
    aimed = await until(async () => {
      const state = await snapshot();
      return Math.abs(wrap(state.tank.turret - light.tank.turret)) > .28 && state;
    }, 'light tank turret aims independently');
    assert.equal(aimed.tank.heading, light.tank.heading);
    await camera('north');
    await screenshot('light-tank');
    observations.lightTank = { turretChange: wrap(aimed.tank.turret - light.tank.turret), tank: aimed.tank };

    stage = 'a fuel truck takes localized shots, ignites, and explodes';
    const fuel = state => state.vehicles.find(vehicle => vehicle.id === 'east-bridge-fuel-truck');
    const tankerParking = fuel(await snapshot());
    await fleetPose(tankerParking.x, tankerParking.y + 195, 0);
    const fireAtFuel = async ignite => {
      const initial = await snapshot();
      await evaluate(`pointerTarget=null; tank.turret=0; Math.random=() => ${ignite ? '0' : '.99'};`);
      await mouse('mousePressed', 640, 270); await mouse('mouseReleased', 640, 270);
      return until(async () => {
        const state = await snapshot();
        return state.shotCount > initial.shotCount && (fuel(state).marks > fuel(initial).marks || fuel(state).stage === 'wreck') && state;
      }, 'player projectile damages the fuel truck', 5000);
    };
    const hit = await fireAtFuel(false);
    assert.equal(fuel(hit).stage, 'damaged');
    assert.equal(fuel(hit).fire, null);
    await screenshot('fuel-truck-damaged');
    const burning = await fireAtFuel(true);
    assert(fuel(burning).fire !== null && fuel(burning).integrity > 0);
    await screenshot('fuel-truck-burning');
    let destroyed = await fireAtFuel(false);
    if (fuel(destroyed).integrity) destroyed = await fireAtFuel(false);
    assert.equal(fuel(destroyed).stage, 'wreck');
    assert(fuel(destroyed).burst > 2.8);
    await until(async () => fuel(await snapshot()).burst < 3.4, 'fuel explosion reaches its expanding fireball');
    await screenshot('fuel-truck-explosion');
    await delay(425);
    await screenshot('fuel-truck-smoke');
    assert.notEqual(hash(await readFile(join(evidence, 'fuel-truck-explosion.png'))), hash(await readFile(join(evidence, 'fuel-truck-smoke.png'))));
    observations.fuelTruck = { hit: fuel(hit), burning: fuel(burning), destroyed: fuel(destroyed) };

    stage = 'vehicle-specific water depth and recovery';
    await enter('starting-farm-sedan',1145,600,Math.PI / 2);
    await fleetPose(1365, -430, Math.PI / 2);
    const sunk = await travel('w', state => state.river?.condition === 'sunk', 'civilian sedan cannot wade the deeper ford');
    assert.equal(occupied(sunk).id, 'starting-farm-sedan');
    assert(sunk.river.deepTracks >= 4);
    await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'sedan recovery choices');
    await screenshot('sedan-sunk');
    await evaluate("document.querySelector('[data-recover-vehicle]').click()");
    const recovered = await until(async () => {
      const state = await snapshot();
      return state.river.condition === 'dry' && state;
    }, 'recover the same sedan to its entry bank');
    assert.equal(occupied(recovered).id, 'starting-farm-sedan');
    assert.equal(recovered.river.anchor.bank, -1);
    await enter('starting-field-lorry',715,1210);
    await fleetPose(1365, -430, Math.PI / 2);
    const wading = await travel('w', state => state.tank.x > 1543, 'cargo truck wades the northern ford');
    assert.equal(wading.river.condition, 'wading');
    await screenshot('truck-ford');
    const otherBank = await travel('w', state => state.tank.x > 1730, 'cargo truck clears the ford');
    assert.equal(otherBank.river.condition, 'dry');
    observations.vehicleWater = { sedan: sunk.river, recovered: recovered.tank, truck: wading.river, otherBank: otherBank.tank };
    stage = 'drive the maintenance truck';
    const workshopTruck = await enter('east-bridge-maintenance',2055,1124);
    observations.maintenance = (await travel('s', state => distance(state.tank, workshopTruck.tank) > 15, 'move the maintenance truck')).tank;
    assert.deepEqual(errors, []);
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Keyboard and touch switching, vehicle handling, light tank aiming, fuel-truck damage, and vehicle-specific fording passed.');
    break verification;
  }
  if (riverTraversal) {
    const east = Math.PI / 2;
    const pose = async (x, y, heading) => {
      await evaluate(`Object.assign(tank,{x:${x},y:${y},heading:${heading},speed:0,turret:0});
        riverTraversal.reset(tank); pointerTarget = null; Object.assign(camera, {x:${x},y:${y}});`);
      await until(async () => (await snapshot()).terrain.buffered, 'river test view');
    };
    if (riverGuide) {
      stage = 'marked river playtest locations';
      const sites = [
        ['starting-bridge', 1100, 930, [['Wooden bridge', 1360, 855], ['Deep-water test', 1356, 957], ['Start here', 1100, 930]]],
        ['north-meadow', 1420, -430, [['North Meadow Ford', 1550, -430]]],
        ['south-meadow', 1290, 2370, [['South Meadow Ford', 1461, 2370]]],
        ['lower-river', 2060, 5770, [['Lower River Ford', 2278, 5770]]],
        ['steel-bridge', 1850, 4395, [['Steel Bridge', 2010, 4320], ['Southern road', 1685, 4308]]],
        ['stone-concrete-bridge', 1315, -1545, [['Stone and concrete bridge', 1504, -1640], ['North Village road', 1240, -1640]]],
      ];
      for (const [name,x,y,labels] of sites) {
        await pose(x,y,east);
        await evaluate(`${JSON.stringify(labels)}.forEach(([name,x,y]) => {
          const position = worldToScreen(x,y);
          const label = document.createElement('span');
          label.dataset.guideMarker = '';
          label.textContent = name;
          Object.assign(label.style, {position:'fixed', left:position.x+'px', top:position.y+'px',
            transform:'translate(-50%,calc(-100% - 10px))', border:'1px solid #e4d6a2', borderRadius:'4px',
            background:'#172019', color:'#fff5d3', padding:'5px 8px', font:'bold 15px system-ui', zIndex:5});
          document.body.append(label);
          const marker = document.createElement('span');
          marker.dataset.guideMarker = '';
          Object.assign(marker.style, {position:'fixed', left:position.x+'px', top:position.y+'px',
            transform:'translate(-50%,-50%)', width:'9px', height:'9px', borderRadius:'50%',
            border:'2px solid #172019', background:'#ffe290', zIndex:5});
          document.body.append(marker);
        })`);
        await screenshot(name);
        await evaluate(`document.querySelectorAll('[data-guide-marker]').forEach(marker => marker.remove())`);
      }
      assert.deepEqual(errors, []);
      console.log('North-up river playtest directions captured.');
      break verification;
    }
    const travel = async (letter, condition, label) => {
      await key(letter, true);
      try { return await until(async () => { const state = await snapshot(); return condition(state) && state; }, label, 12000); }
      finally { await key(letter, false); }
    };
    const recover = async (bank, useTouch = false) => {
      await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'recovery dialog');
      const sunk = await snapshot();
      assert.equal(sunk.tank.speed, 0);
      assert.equal(sunk.river.anchor.bank, bank);
      await key('w', true);
      await delay(100);
      await key('w', false);
      assert.deepEqual((await snapshot()).tank, sunk.tank, 'Sunk tank must stay put');
      if (useTouch) {
        await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
        await layout(414, 860, true);
        const button = await evaluate(`(() => { const r = document.querySelector('[data-recover-vehicle]').getBoundingClientRect();
          return { x:r.x+r.width/2, y:r.y+r.height/2 }; })()`);
        await screenshot('recovery-touch');
        await touch('touchStart', [point(1, button.x, button.y)]);
        await touch('touchEnd', []);
      } else {
        assert(await evaluate("document.activeElement.matches('[data-recover-vehicle]')"), 'focus should start on the recovery choice');
        const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 };
        await send('Input.dispatchKeyEvent', { ...enter, type: 'keyDown', text: '\r', unmodifiedText: '\r' });
        await send('Input.dispatchKeyEvent', { ...enter, type: 'keyUp' });
      }
      const recovered = await until(async () => { const state = await snapshot(); return state.river.condition === 'dry' && state; }, 'dry bank recovery');
      assert.equal(recovered.river.anchor.bank, bank);
      assert.equal(recovered.tank.speed, 0);
      assert.deepEqual(recovered.damage, sunk.damage);
      if (useTouch) {
        await send('Emulation.setTouchEmulationEnabled', { enabled: false });
        await layout(1280, 800, false);
        await evaluate("document.body.classList.remove('touch')");
      }
      return { sunk: sunk.tank, anchor: sunk.river.anchor, recovered: recovered.tank };
    };
    if (bridgeDestruction) {
      const bridgeOf = async material => (await snapshot()).bridges.find(item => item.material === material);
      async function checkExposedWater({ x, y }) {
        const pixels = await evaluate(`(() => {
          const canvas = document.createElement('canvas');
          const size = 128, x = ${x} - size / 2, y = ${y} - size / 2;
          canvas.width = canvas.height = size;
          const context = canvas.getContext('2d');
          battlefield.paintGround(context,x,y,size);
          return [[64,58],[64,64],[64,70]].map(([px,py]) => Array.from(context.getImageData(px,py,1,1).data).slice(0,3));
        })()`);
        assert(pixels.every(([r,g,b]) => g > r + 10 && b > r + 10), 'Collapsed opening should show river water instead of a dirt color');
        return pixels;
      }
      const takeHit = async (bridge, section, ignite = false) => {
        const expected = bridge.sections[section].integrity;
        // Inject an incoming shell, as a future opponent would, through the normal projectile loop.
        await evaluate(`Math.random = ${ignite ? '() => 0' : '() => .99'};
          (() => {
            const deck = [...battlefield.decks].find(deck => deck.bridgeMaterial === '${bridge.material}');
            const x = deck.bridgeSections[${section}].center.x;
            const weapon = weaponProfiles['tank-cannon'];
            tracers.push({x, y: deck.y - deck.height / 2 - 10, dx:0, dy:1, angle:Math.PI, age:0,
              projectileSpeed:weapon.projectileSpeed, maxFlightTime:weapon.maxFlightTime});
          })()`);
        return until(async () => { const next = await bridgeOf(bridge.material); return next.sections[section].integrity < expected && next; }, 'incoming shell registered');
      };
      stage = 'tank-fired localized hit on the wooden bridge';
      await pose(1140, 855, east);
      await evaluate('Math.random = () => .99');
      const shot = await snapshot();
      await mouse('mousePressed', 640, 370);
      await mouse('mouseReleased', 640, 370);
      const damaged = await until(async () => {
        const result = await bridgeOf('wood');
        return result.sections[0].marks > 0 && result;
      }, 'normal player fire damages the near wooden section');
      assert.equal((await snapshot()).shotCount, shot.shotCount + 1);
      assert.deepEqual(damaged.sections.map(section => section.stage), ['damaged','intact','intact']);
      await screenshot('wood-hit');
      await travel('w', state => state.tank.x > 1320, 'partly damaged bridge still supports the tank');
      await still();
      const stopped = await snapshot();
      assert.equal(stopped.river.condition, 'dry');
      stage = 'fire spreads and drops a stationary tank into the river';
      await takeHit(await bridgeOf('wood'), 1, true);
      const fire = await until(async () => {
        const result = await bridgeOf('wood');
        return result.sections.every(section => section.fire !== null) && result;
      }, 'fire spreads to both adjoining wooden sections');
      await screenshot('wood-fire');
      await delay(220);
      await screenshot('wood-fire-later');
      assert.notEqual(hash(await readFile(join(evidence, 'wood-fire.png'))), hash(await readFile(join(evidence, 'wood-fire-later.png'))));
      const lost = await until(async () => {
        const state = await snapshot();
        return state.river.condition === 'sunk' && state;
      }, 'stationary tank sinks after actual bridge damage');
      assert.equal(lost.tank.x, stopped.tank.x);
      assert.equal(lost.tank.y, stopped.tank.y);
      observations.wood = { damaged, fire, recovery: await recover(-1) };
      await pose(1200, 855, east);
      observations.wood.waterPixels = await checkExposedWater(await bridgeOf('wood'));
      await screenshot('wood-gap');

      stage = 'compare steel and masonry collapse resistance';
      observations.materials = {};
      for (const material of ['steel', 'masonry']) {
        let bridge = await bridgeOf(material);
        await pose(bridge.x - 210, bridge.y + 88, east);
        await screenshot(`${material}-intact`);
        let shots = 0;
        while (bridge.sections[1].integrity > 0 && shots < 12) {
          if (material === 'masonry' && bridge.sections[1].integrity <= 28) {
            stage = 'collapse under a moving tank near the opposite bank';
            await pose(bridge.x - 185, bridge.y, east);
            await travel('w', state => state.tank.x > bridge.x - 19, 'drive over the weak central section');
            await still();
            const poised = await snapshot();
            assert.equal(poised.river.anchor.bank, -1);
            assert.equal(poised.river.condition, 'dry');
            await key('w', true);
            try {
              await until(async () => (await snapshot()).tank.speed > 16, 'move before the deck fails');
              bridge = await takeHit(bridge, 1);
            } finally { await key('w', false); }
            const exposed = await until(async () => {
              const state = await snapshot();
              return state.river.deepTracks >= 4 && state;
            }, 'moving tank loses most of its track support');
            assert(exposed.tank.x > bridge.x, 'the tank should be nearer the opposite bank');
            observations.movingCollapse = await recover(-1);
            await pose(bridge.x - 210, bridge.y + 88, east);
          } else {
            bridge = await takeHit(bridge, 1);
          }
          shots++;
        }
        assert.equal(bridge.sections[1].integrity, 0);
        assert(bridge.sections.every(section => section.fire === null));
        assert.equal(bridge.sections[0].stage, 'intact');
        assert.equal(bridge.sections[2].stage, 'intact');
        await screenshot(`${material}-gap`);
        observations.materials[material] = { shots, bridge, waterPixels: await checkExposedWater(bridge) };
      }
      assert(observations.materials.steel.shots > 3 && observations.materials.masonry.shots > observations.materials.steel.shots);

      stage = 'adjacent failure leaves a stopped vehicle supported';
      let steel = await bridgeOf('steel');
      await pose(steel.x + 91, steel.y, east);
      for (let i = 0; i < observations.materials.steel.shots; i++) steel = await takeHit(steel, 0);
      assert.equal(steel.sections[0].stage, 'failed');
      assert.equal((await snapshot()).river.condition, 'dry');
      assert.equal((await snapshot()).river.deepTracks, 0);

      assert.deepEqual(errors, []);
      await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
      console.log('Localized bridge damage, spreading fire, collapse and material resistance passed.');
      break verification;
    }
    if (fordTraversal) {
      observations.fords = {};
      const fords = await evaluate(`battlefield.fords.map(({id,x,y}) => ({id,x,y}))`);
      const bridges = await evaluate(`Array.from(battlefield.decks, ({x,y}) => ({x,y}))`);
      for (const { id, x, y } of fords) {
        const nearestBridge = Math.min(...bridges.map(bridge => Math.hypot(x - bridge.x, y - bridge.y)));
        assert(nearestBridge > 1100, 'Fords should offer an off-road detour away from the bridges');
        const shoreline = await evaluate(`(() => {
          const size = 640, left = ${x} - size / 2, top = ${y} - size / 2;
          const layer = document.createElement('canvas');
          layer.width = layer.height = size;
          const paint = layer.getContext('2d');
          const draw = () => {
            paint.reset();
            battlefield.paintGround(paint,left,top,size);
            return paint.getImageData(0,0,size,size).data;
          };
          const withFord = draw();
          const index = battlefield.fords.findIndex(ford => ford.id === ${JSON.stringify(id)});
          const [ford] = battlefield.fords.splice(index,1);
          let withoutFord;
          try { withoutFord = draw(); } finally { battlefield.fords.splice(index,0,ford); }
          const water = battlefield.water;
          let inWater = 0, onLand = 0;
          const straySamples = [];
          for (let offset = 0; offset < withFord.length; offset += 4) {
            // Ignore small RGB rounding variations between Canvas readbacks.
            const delta = Math.max(Math.abs(withFord[offset] - withoutFord[offset]),
              Math.abs(withFord[offset+1] - withoutFord[offset+1]), Math.abs(withFord[offset+2] - withoutFord[offset+2]));
            if (delta <= 3) continue;
            const pixel = offset / 4;
            const px = left + pixel % size + .5, py = top + Math.floor(pixel / size) + .5;
            if (water.inChannel(px, py, water.waterWidth + 2)) inWater++;
            else {
              onLand++;
              if (straySamples.length < 3) straySamples.push([px,py,delta]);
            }
          }
          return {inWater,onLand,straySamples};
        })()`);
        assert(shoreline.inWater > 1000, 'The shallows should be visible through water');
        assert.equal(shoreline.onLand, 0, `The ford must not draw onto dry ground: ${JSON.stringify(shoreline.straySamples)}`);
        stage = `${id} in both directions`;
        const runs = [];
        for (const direction of [1, -1]) {
          await pose(x - 185 * direction, y, east * direction);
          const section = await travel('w', state => Math.abs(state.tank.x - x) < 7, 'reach the middle of the ford');
          assert.equal(section.river.condition, 'wading');
          assert.equal(section.river.wetTracks, 6);
          assert(section.tank.speed > 35 && section.tank.speed < 100, 'ford speed should be reduced');
          if (direction === 1) {
            await still();
            await screenshot(id);
          }
          const exit = await travel('w', state => (state.tank.x - x) * direction > 175, 'reach the other bank with the full hull');
          assert.equal(exit.river.condition, 'dry');
          assert.equal(exit.river.anchor.bank, direction);
          runs.push({ wading: section.tank, samples: section.river.wetTracks, exit: exit.tank });
        }
        observations.fords[id] = { nearestBridge, shoreline, runs };
      }
      stage = 'leave the marked ford into deep water';
      const [ford] = fords;
      await pose(ford.x - 185, ford.y, east);
      await travel('w', state => state.tank.x > ford.x - 8, 'approach ford middle');
      await still();
      await travel('d', state => state.tank.heading > Math.PI - .045, 'turn downstream on the ford');
      await travel('w', state => state.river.condition === 'sunk', 'sink after exiting the marked corridor');
      observations.fordRecovery = await recover(-1);
      assert.deepEqual(errors, []);
      await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
      console.log('Ford crossings and off-ford sinking passed.');
      break verification;
    }
    stage = 'intact starting bridge, from both banks';
    await pose(1115, 855, east);
    const crossedEast = await travel('w', state => state.tank.x > 1535, 'cross the bridge to east bank');
    assert.equal(crossedEast.river.condition, 'dry');
    assert.equal(crossedEast.river.anchor.bank, 1);
    await pose(1560, 855, -east);
    const crossedWest = await travel('w', state => state.tank.x < 1205, 'cross back to west bank');
    assert.equal(crossedWest.river.condition, 'dry');
    assert.equal(crossedWest.river.anchor.bank, -1);
    observations.bridge = { east: crossedEast.tank, west: crossedWest.tank };

    stage = 'slight bridge edge overlap and shallow-water retreat';
    await pose(1180, 872, east);
    const overlap = await travel('w', state => state.tank.x > 1525, 'clear crossing with slight overhang');
    assert.equal(overlap.river.condition, 'dry');
    await pose(1200, 951, east);
    const shallows = await travel('w', state => state.river.condition === 'wading', 'wet but supported shallows');
    assert.equal(shallows.river.deepTracks, 0);
    await still();
    await screenshot('shallow-bank');
    const retreated = await travel('s', state => state.river.condition === 'dry' && state.tank.x < 1220, 'back out of shallow water');
    observations.shallow = { entered: shallows.tank, retreated: retreated.tank };

    stage = 'deep water and recovery from each entry bank';
    observations.recovery = [];
    for (const [x, direction, bank] of [[1200, east, -1], [1570, -east, 1]]) {
      await pose(x, 951, direction);
      const sunk = await travel('w', state => state.river.condition === 'sunk', 'deep-water sinking');
      assert(sunk.river.deepTracks >= 4);
      if (bank === -1) {
        await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'recovery choices');
        await screenshot('vehicle-sunk');
      }
      observations.recovery.push(await recover(bank, bank === 1));
    }

    stage = 'stationary tank loses support without a pose change';
    await pose(1200, 855, east);
    const deckStart = await travel('w', state => state.tank.x > 1320, 'drive onto the bridge');
    await still();
    assert.equal(deckStart.river.anchor.bank, -1);
    const resting = await snapshot();
    assert.equal(resting.river.condition, 'dry');
    await evaluate(`battlefield.bridge.bridgeSections[1].integrity = 0;
      battlefield.water.invalidateDecks();`);
    const unsupported = await until(async () => { const state = await snapshot(); return state.river.deepTracks > 0 && state; }, 'lost deck support at the same pose');
    assert.equal(unsupported.tank.x, resting.tank.x);
    assert.equal(unsupported.tank.y, resting.tank.y);
    const anchor = unsupported.river.anchor;
    await evaluate(`solidContact.moveFixture({id:'recovery-test-obstacle',x:${anchor.x},y:${anchor.y},angle:${anchor.heading}},
      {width:58,length:78})`);
    observations.collapse = await recover(-1);
    assert(distance(observations.collapse.recovered, anchor) > 25, 'a blocked anchor needs a clear location on the same bank');
    const safe = await evaluate(`(() => { const pose = tank; const m = battlefield.water; const {left,top,width,height} = map;
      return m.depthAt(pose.x,pose.y) === 0 && solidContact.canOccupy(pose,[left,top,left+width,top+height]); })()`);
    assert(safe, 'the recovered vehicle must be outside the blocking fixture and water');
    stage = 'restart from the sunk vehicle dialog';
    await pose(1200, 951, east);
    await travel('w', state => state.river.condition === 'sunk', 'sink before restarting');
    await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'restart choice');
    await evaluate("document.querySelector('[data-restart-game]').click(); true");
    const restarted = await until(async () => {
      const state = await snapshot();
      return state?.tank.x === 1100 && state.tank.y === 930 && state;
    }, 'restart resets the run', 120000);
    assert.equal(restarted.shotCount, 0);
    assert(restarted.bridges.every(bridge => bridge.sections.every(section => section.stage === 'intact')));
    observations.restart = restarted.tank;
    assert.deepEqual(errors, []);
    observations.pageErrors = errors;
    await writeFile(join(evidence, 'browser-results.json'), `${JSON.stringify(observations, null, 2)}\n`);
    console.log('Bridge support, water depth, stationary support loss, and recovery passed.');
    break verification;
  }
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
    if (configurationPwa && !lightTankConfigurationPwa && !entityConfigurationPwa) {
      observations.configurationInInstallCache = await evaluate(`(async () => {
        const registration = await navigator.serviceWorker.ready;
        const url = new URL('config/phase2-offline-check.json', registration.scope).href;
        const [cacheName] = await caches.keys();
        const response = await (await caches.open(cacheName)).match(url);
        return response ? response.json() : null;
      })()`, true);
      assert.deepEqual(observations.configurationInInstallCache, { phase2: 'offline-cache-check', schemaVersion: 1 });
    }
    if (entityConfigurationPwa) {
      observations.entityConfigurationFilesInInstallCache = await evaluate(`(async () => {
        const registration = await navigator.serviceWorker.ready;
        const cacheName = (await caches.keys())[0];
        const cache = await caches.open(cacheName);
        const paths = ${JSON.stringify(entityConfigurationPaths)};
        const entries = await Promise.all(paths.map(async path => {
          const response = await cache.match(new URL(path, registration.scope).href);
          if (!response) throw new Error(path + ' is missing from the offline install cache');
          return [path, await response.json()];
        }));
        return Object.fromEntries(entries);
      })()`, true);
      assert.deepEqual(Object.keys(observations.entityConfigurationFilesInInstallCache).sort(), entityConfigurationPaths);
    }
    if (lightTankConfigurationPwa) {
      observations.lightTankFilesInInstallCache = await evaluate(`(async () => {
        const registration = await navigator.serviceWorker.ready;
        const [cacheName] = await caches.keys();
        const cache = await caches.open(cacheName);
        const paths = ['config/vehicles/light-tank/tuning.json', 'config/vehicles/light-tank/definition.json'];
        const entries = await Promise.all(paths.map(async path => {
          const response = await cache.match(new URL(path, registration.scope).href);
          if (!response) throw new Error(path + ' is missing from the offline install cache');
          return [path, await response.json()];
        }));
        return Object.fromEntries(entries);
      })()`, true);
      assert.deepEqual(Object.keys(observations.lightTankFilesInInstallCache).sort(), [
        'config/vehicles/light-tank/definition.json', 'config/vehicles/light-tank/tuning.json',
      ]);
    }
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
    if (configurationPwa && !lightTankConfigurationPwa && !entityConfigurationPwa) {
      observations.configurationFetchedOffline = await evaluate(`fetch(new URL('config/phase2-offline-check.json', document.baseURI))
        .then(response => { if (!response.ok) throw new Error('offline JSON request failed: ' + response.status); return response.json(); })`, true);
      assert.deepEqual(observations.configurationFetchedOffline, { phase2: 'offline-cache-check', schemaVersion: 1 });
    }
    if (entityConfigurationPwa) {
      observations.entityConfigurationFilesFetchedOffline = await evaluate(`(async () => {
        const paths = ${JSON.stringify(entityConfigurationPaths)};
        const entries = await Promise.all(paths.map(async path => {
          const response = await fetch(new URL(path, document.baseURI));
          if (!response.ok) throw new Error(path + ' failed offline with HTTP ' + response.status);
          return [path, await response.json()];
        }));
        return Object.fromEntries(entries);
      })()`, true);
      assert.deepEqual(observations.entityConfigurationFilesFetchedOffline, observations.entityConfigurationFilesInInstallCache);
    }
    if (lightTankConfigurationPwa) {
      observations.lightTankFilesFetchedOffline = await evaluate(`(async () => {
        const paths = ['config/vehicles/light-tank/tuning.json', 'config/vehicles/light-tank/definition.json'];
        const entries = await Promise.all(paths.map(async path => {
          const response = await fetch(new URL(path, document.baseURI));
          if (!response.ok) throw new Error(path + ' failed with HTTP ' + response.status);
          return [path, await response.json()];
        }));
        return Object.fromEntries(entries);
      })()`, true);
      assert.deepEqual(observations.lightTankFilesFetchedOffline, observations.lightTankFilesInInstallCache);
    }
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
        assert.equal(observations.screenshots['desktop-north'], fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
        tank: rectangleSeparation(item, orientedRectangle(tank.x,tank.y,tank.heading,vehicleProfiles['player-tank'].collisionFootprint)) };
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
    await random(.99);
    await put(1114, 855, 0);
    await evaluate('drive.y = -.25');
    let againstBarn;
    try {
      againstBarn = await until(async () => {
        const state = await snapshot();
        const separation = await gaps();
        return separation.barn >= 0 && separation.barn < .25 &&
          state.contactFixture === original.id && { item: state.tractors[0], separation };
      }, 'low-speed push reaches barn without overlap', 6000);
    } catch (error) {
      const state = await snapshot();
      error.message += `; last tractor ${JSON.stringify(state?.tractors?.[0])}, tank ${JSON.stringify(state?.tank)}, gaps ${JSON.stringify(await gaps())}`;
      throw error;
    } finally {
      await evaluate('drive.y = 0');
    }
    const pinned = await until(async () => {
      const state = await snapshot();
      const separation = await gaps();
      return state.tank.speed === 0 && separation.tank >= 0 && separation.barn >= 0 &&
        separation.barn < .25 && { item: state.tractors[0], separation };
    }, 'tractor pinned without overlap', 6000);
    assert.equal(againstBarn.item.stage, 'upright');
    assert.equal(pinned.item.stage, 'upright');
    assert(pinned.separation.tank >= 0);
    await screenshot('pinned-at-barn');
    await key('w', false);
    observations.tractor.pinned = pinned;

    stage = 'reload and hard hit without rollover';
    await send('Page.navigate', { url: verificationUrl() });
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
    const movedTractor = await tractor();
    await put(movedTractor.x, movedTractor.y + 180, 0);
    await fireAlong(0);
    const exploded = await until(async () => {
      const state = await snapshot();
      const item = state.tractors[0];
      const vehicle = state.vehicles.find(vehicle => vehicle.id === item.id);
      return item.stage === 'wreck' && vehicle.burst > .65 && { ...item, burst: vehicle.burst };
    }, 'tank shell destroys the moved tractor and triggers its vehicle burst');
    assert(distance(exploded, tipped) < .01);
    assert.equal(exploded.detonations, 1);
    await screenshot('explosion');
    const wreck = await until(async () => {
      const state = await snapshot();
      const item = state.tractors[0];
      const vehicle = state.vehicles.find(vehicle => vehicle.id === item.id);
      return item.stage === 'wreck' && vehicle.burst === 0 && item;
    }, 'vehicle burst settles to a wreck');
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
    assert.equal(hash(await readFile(join(evidence, 'desktop-north.png'))), fieldPostStartupHash);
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
      const hull = orientedRectangle(tank.x, tank.y, tank.heading, vehicleProfiles['player-tank'].collisionFootprint);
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
    const travelKey = buildingContact || trailRollout || riverRegression ? 's' : 'w';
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
    if (baseline && riverRegression) {
      const old = JSON.parse(await readFile(rolloutVisualBaseline, 'utf8'));
      assert.deepEqual(observations.placements, old.placements, 'The river update must preserve existing scenery placements');
      for (const name of ['north-village', 'woodland-outpost']) {
        assert.equal(observations.screenshots[name], old.screenshots[name], `Unexpected change away from the river at ${name}`);
      }
      assert.notEqual(observations.screenshots['desktop-north'], old.screenshots['desktop-north'], 'Expected the corrected river and road overlap');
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
  await send('Page.navigate', { url: verificationUrl() });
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

  await send('Page.navigate', { url: verificationUrl({ crossing: 'diagonal' }) });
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
  await send('Page.navigate', { url: verificationUrl() });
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
  await send('Page.navigate', { url: verificationUrl({ map: 'large-verification-map' }) });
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
