const canvas = document.querySelector('#field');
const context = canvas.getContext('2d', { alpha: false });
const cameraControl = document.querySelector('#camera');
const status = document.querySelector('#status');
const keys = new Set();
const movementKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const tau = Math.PI * 2;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const wrap = angle => ((angle + Math.PI) % tau + tau) % tau - Math.PI;
const toward = (current, target, maxChange) => current + clamp(target - current, -maxChange, maxChange);
const launchParams = new URLSearchParams(location.search);
const mapId = launchParams.get('map') ?? 'river-farms';
const map = battlefields.get(mapId);

// +X is east, +Y is south. Zero headings point north and increase clockwise.
const tank = { ...(map?.spawns[0] ?? battlefields.get('river-farms').spawns[0]), speed: 0 };
const view = { width: 0, height: 0, dpr: 1, zoom: 1 };
const camera = { x: tank.x, y: tank.y, angle: 0, cos: 1, sin: 0 };
const tracers = [];
let shotCount = 0;
let lastShot = null;
let pointerTarget = null;
let art;
let battlefield;
let solidContact;
let objectDamage;
let tractorInteraction;
let contactFixture = null;
let groundHandling = firmHandling;
let simulationTime = 0;
let terrain;
let tankShadows;

function resize() {
  const bounds = canvas.getBoundingClientRect();
  view.width = bounds.width;
  view.height = bounds.height;
  view.dpr = Math.min(devicePixelRatio || 1, tuning.camera.maxDpr);
  view.zoom = bounds.width < bounds.height ? clamp(bounds.width / 520, .74, 1) : 1;
  canvas.width = Math.max(1, Math.round(bounds.width * view.dpr));
  canvas.height = Math.max(1, Math.round(bounds.height * view.dpr));
  terrain?.resize(camera, view);
}

// Adapted from Blackwater Bay's paired viewport transforms and heading-up camera.
function screenToWorld(x, y) {
  const dx = (x - view.width / 2) / view.zoom;
  const dy = (y - view.height / 2) / view.zoom;
  return { x: camera.x + dx * camera.cos + dy * camera.sin, y: camera.y - dx * camera.sin + dy * camera.cos };
}

function worldToScreen(x, y) {
  const dx = (x - camera.x) * view.zoom;
  const dy = (y - camera.y) * view.zoom;
  return { x: view.width / 2 + dx * camera.cos - dy * camera.sin, y: view.height / 2 + dx * camera.sin + dy * camera.cos };
}

function updateCamera(dt) {
  camera.angle = cameraControl.value === 'hull' ? -tank.heading : 0;
  camera.cos = Math.cos(camera.angle);
  camera.sin = Math.sin(camera.angle);
  const lead = tuning.camera.lead * clamp(Math.abs(tank.speed) / tuning.tank.forward, 0, 1);
  const amount = 1 - Math.exp(-dt * tuning.camera.follow);
  camera.x += (tank.x + Math.sin(tank.heading) * lead - camera.x) * amount;
  camera.y += (tank.y - Math.cos(tank.heading) * lead - camera.y) * amount;
}

function fire() {
  if (!objectDamage) return;
  const angle = wrap(tank.heading + tank.turret);
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const muzzle = tuning.turret.muzzle;
  const mountX = tank.x - Math.sin(tank.heading) * tuning.hull.mountY;
  const mountY = tank.y + Math.cos(tank.heading) * tuning.hull.mountY;
  const shot = { x: mountX + sin * muzzle, y: mountY - cos * muzzle, dx: sin, dy: -cos, angle, age: 0 };
  tracers.push(shot);
  lastShot = { angle, heading: tank.heading, turret: tank.turret };
  shotCount++;
}

// Adapted from Blackwater Bay's captured pointer lifecycle and radial dead zone.
function joystick(surface, centerTap) {
  const stick = { pointer: null, x: 0, y: 0, moved: false };
  function release(event) {
    if (event && event.pointerId !== stick.pointer) return;
    const pointer = stick.pointer;
    if (pointer === null) return;
    if (centerTap && event?.type === 'pointerup' && stick.centered && !stick.moved &&
        Math.hypot(event.clientX - stick.ox, event.clientY - stick.oy) <= tuning.input.tapMovement &&
        performance.now() - stick.started <= tuning.input.tapTime) centerTap();
    Object.assign(stick, { pointer: null, x: 0, y: 0, moved: false });
    surface.style.removeProperty('--stick-x');
    surface.style.removeProperty('--stick-y');
    if (surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer);
  }

  surface.addEventListener('pointerdown', event => {
    if (event.button !== 0 || stick.pointer !== null) return;
    event.preventDefault();
    const rect = surface.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    Object.assign(stick, {
      pointer: event.pointerId, ox: event.clientX, oy: event.clientY, started: performance.now(),
      centered: Math.hypot(event.clientX - ox, event.clientY - oy) <= tuning.input.tapRadius,
      travel: rect.width * .28,
    });
    pointerTarget = null;
    surface.setPointerCapture(event.pointerId);
  });

  surface.addEventListener('pointermove', event => {
    if (stick.pointer !== event.pointerId) return;
    const dx = event.clientX - stick.ox;
    const dy = event.clientY - stick.oy;
    const distance = Math.hypot(dx, dy);
    if (distance > tuning.input.tapMovement) stick.moved = true;
    const dead = stick.travel * tuning.input.deadZone;
    const power = clamp((distance - dead) / (stick.travel - dead), 0, 1);
    const amount = distance ? power / distance : 0;
    stick.x = dx * amount;
    stick.y = dy * amount;
    const visual = distance ? Math.min(1, stick.travel / distance) : 0;
    surface.style.setProperty('--stick-x', `${dx * visual}px`);
    surface.style.setProperty('--stick-y', `${dy * visual}px`);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(type, release);
  stick.release = release;
  return stick;
}

const drive = joystick(document.querySelector('#drive'));
const aim = joystick(document.querySelector('#aim'), fire);

function resetInput() {
  keys.clear();
  drive.release();
  aim.release();
}

window.addEventListener('resize', () => {
  drive.release();
  aim.release();
  resize();
});
window.addEventListener('blur', resetInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetInput(); });
window.addEventListener('keydown', event => {
  if (event.target === cameraControl || !movementKeys.includes(event.code)) return;
  event.preventDefault();
  keys.add(event.code);
});
window.addEventListener('keyup', event => keys.delete(event.code));
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') document.body.classList.add('touch');
}, { capture: true, passive: true });
canvas.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') pointerTarget = screenToWorld(event.clientX, event.clientY);
});
canvas.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button === 0) fire();
});

function pressed(key, alternate) {
  return Number(keys.has(key) || keys.has(alternate));
}

function update(dt) {
  simulationTime += dt;
  objectDamage.update(dt);
  tractorInteraction.update(dt, tank);
  const throttle = clamp(pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') - drive.y, -1, 1);
  const turn = clamp(pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + drive.x, -1, 1);
  const tune = tuning.tank;
  groundHandling = battlefield.handling?.sample(tank) ?? firmHandling;
  const speedLimit = groundHandling.speed * (throttle < 0 ? tune.reverse : tune.forward);
  const speedTarget = throttle * speedLimit;
  const accelerating = throttle && Math.abs(tank.speed) <= speedLimit &&
    (tank.speed === 0 || Math.sign(throttle) === Math.sign(tank.speed));
  const rate = accelerating ? tune.acceleration * groundHandling.acceleration : tune.braking * groundHandling.braking;
  tank.speed = toward(tank.speed, speedTarget, rate * dt);
  const heading = tank.heading + turn * tune.turn * groundHandling.turn * dt;
  const distance = tank.speed * dt;
  const left = map.left ?? 0;
  const top = map.top ?? 0;
  const targetPose = {
    heading,
    x: clamp(tank.x + Math.sin(heading) * distance, left + 40, left + map.width - 40),
    y: clamp(tank.y - Math.cos(heading) * distance, top + 40, top + map.height - 40),
  };
  let hit = solidContact.sweep(tank, targetPose);
  const initialFixture = hit?.fixture;
  const yielded = tractorInteraction.push(hit, tank.speed, dt);
  if (yielded) hit = solidContact.sweep(hit.pose, targetPose);
  const accepted = hit?.pose ?? targetPose;
  tank.x = accepted.x;
  tank.y = accepted.y;
  tank.heading = wrap(accepted.heading);
  contactFixture = hit?.fixture ?? null;
  objectDamage.bump(hit, tank, tank.speed);
  if (hit && (!yielded || hit.fixture !== initialFixture)) tank.speed = 0;
  updateCamera(dt);

  let target = null;
  if (Math.hypot(aim.x, aim.y) > .09) target = Math.atan2(aim.x, -aim.y) - camera.angle;
  else if (pointerTarget && Math.hypot(pointerTarget.x - tank.x, pointerTarget.y - tank.y) > 6) {
    target = Math.atan2(pointerTarget.x - tank.x, tank.y - pointerTarget.y);
  }
  if (target !== null) {
    const difference = wrap(target - tank.heading - tank.turret);
    tank.turret = wrap(tank.turret + clamp(difference, -tune.aim * dt, tune.aim * dt));
  }

  for (const shot of tracers) {
    const previous = shot.age * 720;
    shot.age += dt;
    if (shot.stop !== undefined || previous >= .55 * 720) continue;
    const travel = Math.min(shot.age, .55) * 720 - previous;
    const impact = solidContact.trace(shot.x + shot.dx * previous, shot.y + shot.dy * previous, shot.dx, shot.dy, travel);
    if (impact) {
      shot.stop = previous + impact.distance;
      objectDamage.shell(impact);
      tractorInteraction.shell(impact);
    }
  }
  while (tracers.length && tracers[0].age > .55) tracers.shift();
}

function sprite(image, geometry) {
  const { width, height, pivotX, pivotY } = geometry;
  context.drawImage(image, -width * pivotX, -height * pivotY, width, height);
}

function tankShadow(shadow, geometry, opacity) {
  const inset = shadow.inset;
  context.globalAlpha = opacity;
  context.drawImage(shadow.surface, -geometry.width * geometry.pivotX - inset,
    -geometry.height * geometry.pivotY - inset, geometry.width + 2 * inset, geometry.height + 2 * inset);
  context.globalAlpha = 1;
}

function drawTank() {
  const g = context;
  g.save();
  g.translate(tank.x + worldShadow.x * 50, tank.y + worldShadow.y * 50);
  g.rotate(tank.heading);
  tankShadow(tankShadows.hull, tuning.hull, .38);
  g.restore();
  g.save();
  g.translate(tank.x, tank.y);
  g.rotate(tank.heading);
  sprite(art.hull, tuning.hull);
  g.translate(0, tuning.hull.mountY);
  g.rotate(tank.turret);
  // Counter-rotate the cast-shadow offset into turret-local space.
  const heading = tank.heading + tank.turret;
  const x = 12 * (worldShadow.x * Math.cos(heading) + worldShadow.y * Math.sin(heading));
  const y = 12 * (worldShadow.y * Math.cos(heading) - worldShadow.x * Math.sin(heading));
  g.translate(x, y);
  tankShadow(tankShadows.turret, tuning.turret, .29);
  g.translate(-x, -y);
  sprite(art.turret, tuning.turret);
  g.restore();
}

function drawTracers() {
  const g = context;
  for (const shot of tracers) {
    g.save();
    g.translate(shot.x, shot.y);
    g.rotate(shot.angle);
    if (shot.age < .075) {
      g.globalAlpha = 1 - shot.age / .075;
      const flash = g.createRadialGradient(0, -4, 1, 0, -4, 16);
      flash.addColorStop(0, '#ffffdf');
      flash.addColorStop(.3, '#ffd787');
      flash.addColorStop(1, '#eb882000');
      g.fillStyle = flash;
      g.fillRect(-16, -20, 32, 32);
    }
    const reach = Math.min(shot.age * 720, shot.stop ?? Infinity);
    g.globalAlpha = 1 - shot.age / .55;
    g.strokeStyle = '#ffe6a2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -reach);
    g.lineTo(0, -Math.max(0, reach - 16));
    g.stroke();
    g.restore();
  }
}

function render() {
  const g = context;
  g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  g.fillStyle = '#4d573c';
  g.fillRect(0, 0, view.width, view.height);
  g.save();
  // Apply the Blackwater Bay-style camera transform once for all world layers.
  g.translate(view.width / 2, view.height / 2);
  g.rotate(camera.angle);
  g.scale(view.zoom, view.zoom);
  g.translate(-camera.x, -camera.y);
  const speed = tank.speed * 1.5;
  terrain.draw(g, camera, view, Math.sin(tank.heading) * speed, -Math.cos(tank.heading) * speed);
  const visible = battlefield.visibleProps(visibleTerrain(camera, view)).filter(prop => {
    const p = worldToScreen(prop.x, prop.y);
    return p.x > -170 && p.x < view.width + 170 && p.y > -170 && p.y < view.height + 170;
  });
  for (const prop of visible) if (prop.moving) battlefield.drawShadow(g, prop);
  // As in Blackwater Bay, projected depth keeps occlusion consistent after camera rotation.
  const depth = prop => prop.x * camera.sin + prop.y * camera.cos;
  visible.push(tank);
  visible.sort((a, b) => depth(a) - depth(b));
  for (const prop of visible) {
    if (prop === tank) drawTank();
    else {
      if (prop.pushProfile) tractorInteraction.draw(g, prop);
      else drawProp(g, prop);
    }
  }
  objectDamage.drawFire(g);
  tractorInteraction.drawEffects(g);
  drawTracers();
  g.restore();
}

async function start() {
  const launch = performance.now();
  if (!map) {
    status.textContent = `Battlefield unavailable: ${mapId}`;
    return;
  }
  const verifying = launchParams.has('verify');
  resize();
  const extraAssets = new Set(map.rollingHay ? ['hay-bale-rolling'] : []);
  const buildingProfiles = new Set(Object.values(map.damageTypes ?? {}));
  for (const placement of map.objects ?? []) {
    if (placement.damageProfile) buildingProfiles.add(placement.damageProfile);
    if (placement.pushProfile) {
      for (const name of Object.values(tractorProfiles[placement.pushProfile].art)) extraAssets.add(name);
    }
  }
  for (const id of buildingProfiles) {
    const profile = damageProfiles[id];
    for (const name of [...Object.values(profile.art), ...Object.values(profile.impactArt ?? {})]) extraAssets.add(name);
  }
  art = await loadArtwork(extraAssets);
  tankShadows = {
    hull: shadowSprite(art.hull, Math.ceil(tuning.hull.width), 4),
    turret: shadowSprite(art.turret, Math.ceil(tuning.turret.width), 1.5),
  };
  battlefield = composeBattlefield(art, map, verifying && launchParams.get('crossing') === 'diagonal' ? .46 : undefined);
  const interactivePlacements = [...battlefield.placements, ...battlefield.hayBales];
  solidContact = createSolidContact(interactivePlacements, tuning.hullFootprint, map.solidBuildings);
  terrain = createTerrainChunks(battlefield.paintGround);
  objectDamage = createObjectDamage(battlefield.placements, art, solidContact, bounds => terrain.refresh(bounds));
  tractorInteraction = createTractorInteraction(interactivePlacements, art, solidContact, map, bounds => terrain.refresh(bounds));
  await terrain.prime(camera, view);
  terrain.resize(camera, view);
  render();
  const startupMs = performance.now() - launch;
  status.hidden = true;
  let previous = performance.now();
  function frame(now) {
    update(clamp((now - previous) / 1000, 0, .05));
    previous = now;
    render();
    requestAnimationFrame(frame);
  }

  if (verifying) {
    // Opt-in read-only inspection for the browser acceptance checks.
    window.ironSalvoVerification = () => ({
      tank: { ...tank }, camera: { ...camera, mode: cameraControl.value }, view: { ...view },
      startupMs, shotCount, lastShot, canvas: { width: canvas.width, height: canvas.height },
      tankScreen: worldToScreen(tank.x, tank.y),
      hullTip: worldToScreen(tank.x + Math.sin(tank.heading) * 50, tank.y - Math.cos(tank.heading) * 50),
      fixedWorldPoint: worldToScreen(940, 700),
      map: { id: map.id, width: map.width, height: map.height, left: map.left ?? 0, top: map.top ?? 0 },
      terrain: terrain.inspect(),
      groundHandling,
      simulationTime,
      contactFixture,
      damage: objectDamage.inspect(),
      tractors: tractorInteraction.inspect(),
      hayBales: tractorInteraction.inspectHay(),
    });
    window.ironSalvoEnvironmentVerification = () => {
      const { bridge, placements, crossing } = battlefield;
      if (!bridge || !crossing) return null;
      const { west, east } = crossing;
      const sample = prop => {
        const { type: { id: key }, x, y, angle } = prop;
        return {
          key, x, y, angle, screen: worldToScreen(x, y),
          axis: worldToScreen(x + 25 * Math.cos(angle), y + 25 * Math.sin(angle)),
          shadow: worldToScreen(x + 50 * worldShadow.x, y + 50 * worldShadow.y),
        };
      };
      const approaches = [west, east].map(end => {
        const ratio = (bridge.width / 2 + 2) / Math.hypot(end.x - bridge.x, end.y - bridge.y);
        const x = bridge.x + (end.x - bridge.x) * ratio;
        const y = bridge.y + (end.y - bridge.y) * ratio;
        const onRoad = battlefield.onCrossingRoad(x, y);
        return { x, y, onRoad };
      });
      return {
        bridge: sample(bridge), approaches,
        house: sample(placements.find(prop => prop.type.id === 'house')),
        trees: placements.filter(prop => ['oak', 'gold-tree', 'conifer'].includes(prop.type.id)).map(prop => prop.angle),
        buildings: placements.filter(prop => prop.type.building).map(prop => prop.angle),
        roadClearance: battlefield.inspectRoadClearance(),
      };
    };
  }
  requestAnimationFrame(frame);
}

start().catch(error => {
  status.textContent = 'Could not load the battlefield artwork.';
  console.error(error);
});
