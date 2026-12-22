const canvas = document.querySelector('#field');
const context = canvas.getContext('2d', { alpha: false });
const cameraControl = document.querySelector('#camera');
const status = document.querySelector('#status');
const fuelStatus = document.querySelector('#fuel-status');
const updateEngineGauge = createFuelGauge('Engine');
const updateAuxiliaryGauge = createFuelGauge('Auxiliary');
const damageGauge = document.querySelector('.damage-gauge');
const damageFill = damageGauge.querySelector('.damage-fill');
let lastIntegrityFraction;
const fuelSelfButton = document.querySelector('[data-fuel-self]');
const fuelTransferButton = document.querySelector('[data-fuel-transfer]');
const fuelTransferAuxButton = document.querySelector('[data-fuel-transfer-aux]');
const fuelTransferStatus = document.querySelector('[data-fuel-transfer-status]');
const fuelTransferProgress = document.querySelector('[data-fuel-transfer-progress]');
const fuelDepotButton = document.querySelector('[data-fuel-depot]');
const fuelDepotAuxButton = document.querySelector('[data-fuel-depot-aux]');
const fuelDumpButton = document.querySelector('[data-fuel-dump]');
const fuelDumpAuxButton = document.querySelector('[data-fuel-dump-aux]');
const fuelMenu = document.querySelector('.fuel-menu');
const ammunitionMenu = document.querySelector('.ammunition-menu');
const ammunitionGauge = document.querySelector('[data-ammunition-gauge]');
const ammunitionFill = ammunitionGauge.querySelector('.damage-fill');
const ammunitionStatus = document.querySelector('[data-ammunition-status]');
const ammunitionResupplyButton = document.querySelector('[data-ammunition-resupply]');
const ammunitionFeedback = document.querySelector('[data-ammunition-feedback]');
const fieldActions = document.getElementById('field-actions');
const menuToggle = document.querySelector('.menu-toggle');
menuToggle.addEventListener('click', () => {
  fuelMenu.open = false;
  ammunitionMenu.open = false;
  fieldActions.inert = !fieldActions.inert;
  menuToggle.setAttribute('aria-expanded', String(!fieldActions.inert));
  menuToggle.title = fieldActions.inert ? 'Show menu' : 'Collapse menu';
  menuToggle.setAttribute('aria-label', menuToggle.title);
});
const debugMenu = document.querySelector('[data-debug-menu]');
const debugMenuItems = debugMenu.querySelector('[data-debug-menu-items]');
const debugMenuStatus = debugMenu.querySelector('[data-debug-status]');
const debugMenuClose = debugMenu.querySelector('[data-debug-close]');
let debugTeleportSelect;
let debugVehicleSelect;
let debugSwapSelect;
const debugMenuSequence = ['KeyU', 'KeyI', 'KeyO'];
let debugMenuSequenceIndex = 0;
const recoveryDialog = document.querySelector('#vehicle-recovery');
const recoverVehicle = recoveryDialog.querySelector('[data-recover-vehicle]');
const recoveryTitle = recoveryDialog.querySelector('h2');
const vehicleAction = document.querySelector('.vehicle-action');
const bridgeAction = vehicleAction.querySelector('[data-bridge-action]');
const vehicleSwitch = vehicleAction.querySelector('[data-switch-vehicle]');
const vehicleRepair = vehicleAction.querySelector('[data-repair-vehicle]');
const vehicleStatus = vehicleAction.querySelector('[data-switch-status]');
const cancelVehicleSwitch = vehicleAction.querySelector('[data-cancel-transfer]');
const recoveryRosterButton = recoveryDialog.querySelector('[data-open-roster-recovery]');
const keys = new Set();
const movementKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const tau = Math.PI * 2;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const wrap = angle => ((angle + Math.PI) % tau + tau) % tau - Math.PI;
const toward = (current, target, maxChange) => current + clamp(target - current, -maxChange, maxChange);
const launchParams = new URLSearchParams(location.search);
const mapId = launchParams.get('map') ?? 'river-farms';
const map = battlefields.get(mapId);
const checkpointGates = (map?.checkpointGates ?? []).map(gate => {
  const angle = gate.angle ?? Math.PI / 2;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  return {
    ...gate, angle, dx, dy, height: 0, blocking: null,
    fixture: { id: gate.id, x: gate.x + dx * gate.length / 2, y: gate.y + dy * gate.length / 2, angle: angle - Math.PI / 2 },
    shape: { width: 8, length: gate.length },
  };
});

// +X is east, +Y is south. Zero headings point north and increase clockwise.
const spawn = launchParams.get('spawn') === 'field-post' ? map?.spawns[0] :
  launchParams.get('spawn') === 'fuel-depot' && map?.fuelDepot?.bay
    ? { x: map.fuelDepot.bay.x, y: map.fuelDepot.bay.y, heading: 0, turret: 0 }
    : map?.fuelDepot?.bay
      ? { x: map.fuelDepot.bay.x, y: map.fuelDepot.bay.y, heading: 0, turret: 0 }
      : map?.mudRecoverySpawn ?? map?.spawns[0];
const tank = { ...(spawn ?? battlefields.get('river-farms').spawns[0]), speed: 0 };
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
let bridgeDamage;
let tractorInteraction;
const deployedPortableBridges = new Map();
let bridgeMessage = '';
let contactFixture = null;
let groundHandling = firmHandling;
let simulationTime = 0;
let terrain;
let rememberedTerrain;
let tankShadows;
let riverTraversal;
let fleet;
let fuelTransferAction = null;
let ammunitionAction = null;
let ammunitionMessage = '';
let ammunitionVehicleId;
let exploration;
let vehicleRoster;
let vehicleRecovery;
const worldBounds = map && [map.left ?? 0, map.top ?? 0, (map.left ?? 0) + map.width, (map.top ?? 0) + map.height];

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

function vehicleOnScreen(prop) {
  const { x, y } = worldToScreen(prop.x, prop.y);
  return x >= 0 && x <= view.width && y >= 0 && y <= view.height;
}

function updateCamera(dt) {
  camera.angle = cameraControl.value === 'hull' ? -tank.heading : 0;
  camera.cos = Math.cos(camera.angle);
  camera.sin = Math.sin(camera.angle);
  const lead = tuning.camera.lead * clamp(Math.abs(tank.speed) / (fleet?.active.movement.forward ?? vehicleProfiles['player-tank']?.movement.forward ?? 1), 0, 1);
  const amount = 1 - Math.exp(-dt * tuning.camera.follow);
  const focus = fleet?.followCrew ?? tank;
  camera.x += (focus.x + Math.sin(tank.heading) * lead - camera.x) * amount;
  camera.y += (focus.y - Math.cos(tank.heading) * lead - camera.y) * amount;
}

function fire() {
  if (!objectDamage || !fleet?.active.profile.armed || !fleet.active.integrity || fleet.switching || riverTraversal?.sunk) return;
  const weapon = weaponProfiles[fleet.active.profile.weaponId];
  if (!weapon) return;
  const { mountY, muzzle } = vehicleGun(fleet.active);
  const angle = wrap(tank.heading + tank.turret);
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const mountX = tank.x - Math.sin(tank.heading) * mountY;
  const mountWorldY = tank.y + Math.cos(tank.heading) * mountY;
  const shot = { x: mountX + sin * muzzle, y: mountWorldY - cos * muzzle, dx: sin, dy: -cos, angle, age: 0,
    projectileSpeed: weapon.projectileSpeed, maxFlightTime: weapon.maxFlightTime,
    firingVehicle: fleet.active.prop.id,
    firingDeck: bridgeDamage?.firingDeck(tank.x, tank.y) };
  if (!fleet.consumeAmmunition(fleet.active, weapon.roundsPerShot)) return;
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

function registerDebugMenuItem(title, build) {
  const section = document.createElement('details');
  section.className = 'debug-menu-item';
  section.dataset.debugMenuItem = title.toLowerCase().replaceAll(' ', '-');
  const summary = document.createElement('summary');
  summary.textContent = title;
  const controls = document.createElement('div');
  controls.className = 'debug-menu-controls';
  section.append(summary, controls);
  debugMenuItems.append(section);
  build(controls);
  return controls;
}

function debugTeleportLocations() {
  const locations = [];
  const add = (id, label, point) => {
    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) {
      locations.push({ id, label, x: point.x, y: point.y, heading: point.heading });
    }
  };
  (map.spawns ?? []).forEach((point, index) => add(`field-post-${index + 1}`,
    index ? `Field Repair Post spawn ${index + 1}` : 'Field Repair Post', point));
  add('service-bay', 'Service Bay', map.recoveryBay);
  add('fuel-depot', 'Fuel Depot', map.fuelDepot?.bay);
  add('armory-depot', 'Armory Depot', map.armoryDepot?.bay);
  add('mud-proving-ground', 'Mud Proving Ground', map.mudRecoverySpawn);
  for (const ford of map.fords ?? []) {
    const label = ford.id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
    add(ford.id, label, ford);
  }
  const bridges = [map.bridge, ...(map.bridges ?? [])].filter(Boolean);
  const bridgeCounts = new Map();
  for (const bridge of bridges) {
    const material = bridge.material ?? 'bridge';
    const index = (bridgeCounts.get(material) ?? 0) + 1;
    bridgeCounts.set(material, index);
    const materialName = material[0].toUpperCase() + material.slice(1);
    add(`${material}-bridge-${index}`, index === 1 ? `${materialName} Bridge` : `${materialName} Bridge ${index}`, bridge);
  }
  return locations;
}

function createDebugSelect(parent, labelText, ariaLabel) {
  const label = document.createElement('label');
  label.append(document.createTextNode(labelText));
  const select = document.createElement('select');
  select.setAttribute('aria-label', ariaLabel);
  label.append(select);
  parent.append(label);
  return select;
}

const teleportLocations = debugTeleportLocations();
registerDebugMenuItem('Teleport location', controls => {
  debugTeleportSelect = createDebugSelect(controls, 'Location', 'Teleport location');
  for (const location of teleportLocations) {
    const option = document.createElement('option');
    option.value = location.id;
    option.textContent = location.label;
    debugTeleportSelect.append(option);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Teleport vehicle';
  button.addEventListener('click', () => {
    const location = teleportLocations.find(item => item.id === debugTeleportSelect.value);
    if (!location || !fleet) return;
    if (vehicleRecovery?.winching || vehicleRecovery?.load) {
      debugMenuStatus.textContent = 'Release the winch or detach the tow before teleporting.';
      return;
    }
    const heading = Number.isFinite(location.heading) ? location.heading : tank.heading;
    const footprint = fleet.active.prop.footprint;
    let destination = null;
    for (const radius of [0, 24, 48, 72, 96, 120, 144, 168, 192]) {
      const count = radius ? 16 : 1;
      for (let step = 0; step < count; step++) {
        const angle = step * Math.PI * 2 / count;
        const candidate = { x: location.x + Math.cos(angle) * radius,
          y: location.y + Math.sin(angle) * radius, heading };
        if (solidContact.canOccupy(candidate, worldBounds, footprint, fleet.active.prop.id)) {
          destination = candidate;
          break;
        }
      }
      if (destination) break;
    }
    if (!destination) {
      debugMenuStatus.textContent = `No clear vehicle-sized space near ${location.label}.`;
      return;
    }
    resetInput();
    Object.assign(tank, { x: destination.x, y: destination.y, heading: destination.heading, speed: 0 });
    fleet.sync();
    Object.assign(camera, { x: tank.x, y: tank.y });
    riverTraversal?.reset(tank);
    pointerTarget = null;
    updateCheckpointGates(.2);
    debugMenuStatus.textContent = `Teleported ${fleet.active.profile.label} to ${location.label}.`;
    render();
  });
  controls.append(button);
});

registerDebugMenuItem('Change vehicle', controls => {
  debugVehicleSelect = createDebugSelect(controls, 'Vehicle', 'Debug vehicle selection');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Change vehicle';
  button.addEventListener('click', () => {
    if (!fleet) return;
    if (vehicleRecovery?.winching || vehicleRecovery?.load) {
      debugMenuStatus.textContent = 'Release the winch or detach the tow before changing vehicles.';
      return;
    }
    const result = fleet.debugTakeControl(debugVehicleSelect.value);
    if (!result.ok) {
      debugMenuStatus.textContent = result.reason;
      return;
    }
    resetInput();
    pointerTarget = null;
    configureActiveVehicle();
    riverTraversal?.reset(tank);
    Object.assign(camera, { x: tank.x, y: tank.y });
    updateCheckpointGates(.2);
    debugMenuStatus.textContent = result.current ? `Already driving ${fleet.active.profile.label}.` :
      `Now driving ${fleet.active.profile.label}.`;
    populateDebugVehicles();
    populateDebugSwapTypes();
    showVehicleAction();
    render();
  });
  controls.append(button);
});

registerDebugMenuItem('Swap vehicle', controls => {
  debugSwapSelect = createDebugSelect(controls, 'Vehicle type', 'Vehicle type to swap into');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Swap vehicle';
  button.addEventListener('click', () => {
    if (!fleet) return;
    if (vehicleRecovery?.winching || vehicleRecovery?.load) {
      debugMenuStatus.textContent = 'Release the winch or detach the tow before swapping vehicle type.';
      return;
    }
    const result = fleet.debugSwapType(debugSwapSelect.value);
    if (!result.ok) {
      debugMenuStatus.textContent = result.reason;
      return;
    }
    resetInput();
    pointerTarget = null;
    configureActiveVehicle();
    riverTraversal?.reset(tank);
    Object.assign(camera, { x: tank.x, y: tank.y });
    updateCheckpointGates(.2);
    if (map.exploration?.rosterNames) map.exploration.rosterNames[fleet.active.prop.id] = fleet.active.profile.label;
    debugMenuStatus.textContent = result.current ? `Already driving ${fleet.active.profile.label}.` :
      `Swapped vehicle to ${fleet.active.profile.label} at the current location.`;
    populateDebugSwapTypes();
    showVehicleAction();
    render();
  });
  controls.append(button);
});

function populateDebugVehicles() {
  if (!fleet || !debugVehicleSelect) return;
  const previous = debugVehicleSelect.value;
  const vehicles = [...fleet.vehicles.values()].sort((a, b) =>
    (a === fleet.active ? a.profile.label : map.exploration?.rosterNames?.[a.prop.id] ?? a.profile.label).localeCompare(
      b === fleet.active ? b.profile.label : map.exploration?.rosterNames?.[b.prop.id] ?? b.profile.label));
  debugVehicleSelect.replaceChildren();
  for (const vehicle of vehicles) {
    const current = vehicle === fleet.active;
    const plan = current ? null : fleet.previewTransfer(vehicle.prop.id, true);
    const option = document.createElement('option');
    option.value = vehicle.prop.id;
    const label = current ? vehicle.profile.label : map.exploration?.rosterNames?.[vehicle.prop.id] ?? vehicle.profile.label;
    option.textContent = `${label} · ${vehicle.prop.id}${
      current ? ' (current)' : plan?.reason ? ` — ${plan.reason}` : ''}`;
    option.disabled = Boolean(!current && plan?.reason);
    debugVehicleSelect.append(option);
  }
  debugVehicleSelect.value = vehicles.some(vehicle => vehicle.prop.id === previous) ? previous : fleet.active.prop.id;
}

function populateDebugSwapTypes() {
  if (!fleet || !debugSwapSelect) return;
  const previous = debugSwapSelect.value;
  debugSwapSelect.replaceChildren();
  for (const vehicle of fleet.debugVehicleTypes()) {
    const option = document.createElement('option');
    option.value = vehicle.id;
    option.textContent = `${vehicle.label} · ${vehicle.id}${vehicle.id === fleet.active.prop.type.id ? ' (current)' : ''}`;
    debugSwapSelect.append(option);
  }
  debugSwapSelect.value = fleet.debugVehicleTypes().some(vehicle => vehicle.id === previous) ? previous : fleet.active.prop.type.id;
}

function openDebugMenu() {
  if (debugMenu.open) return;
  if (document.querySelector('dialog[open]') && !recoveryDialog.open) return;
  if (recoveryDialog.open) recoveryDialog.close();
  resetInput();
  if (fleet) {
    if (fleet.switching) fleet.cancelTransfer('Developer debug menu opened.');
    tank.speed = 0;
    fleet.sync();
  }
  populateDebugVehicles();
  populateDebugSwapTypes();
  debugMenuStatus.textContent = '';
  debugMenu.showModal();
}

document.querySelector('[data-open-debug]').addEventListener('click', () => {
  document.querySelector('#field-settings').close();
  openDebugMenu();
});
debugMenuClose.addEventListener('click', () => debugMenu.close());
debugMenu.addEventListener('close', resetInput);

function requestSwitch() {
  if (vehicleRecovery?.winching) { vehicleRecovery.report('Release the active winch before switching vehicles.'); return; }
  if (!fleet || riverTraversal?.sunk || !fleet.begin()) return;
  resetInput();
  pointerTarget = null;
}

function requestRosterTransfer(id, discovered) {
  if (!fleet || !vehicleRoster?.isOpen) return false;
  if (!fleet.beginTransfer(id, discovered, riverTraversal?.sunk)) return false;
  resetInput();
  pointerTarget = null;
  return true;
}

function openVehicleRoster(id) {
  if (vehicleRecovery?.winching) { vehicleRecovery.report('Release the active winch before switching vehicles.'); return; }
  if (!vehicleRoster || fleet.switching || vehicleRoster.isOpen) return;
  if (recoveryDialog.open) recoveryDialog.close();
  if (document.querySelector('dialog[open]')) return;
  resetInput();
  vehicleRoster.open(id);
}

function requestRepair() {
  if (!fleet || riverTraversal?.sunk) return;
  if (vehicleRecovery?.canRepairActive()) {
    requestTow('serviceAction');
    return;
  }
  if (!fleet.beginRepair()) return;
  resetInput();
}

function showVehicleAction() {
  const phase = fleet.phase || fleet.repairStatus;
  const message = phase || bridgeMessage || (groundHandling.bogged ? 'Bogged down. Use a recovery vehicle to winch free.' : '');
  const label = vehicleRecovery?.winching ? null : fleet.offer;
  const repairLabel = fleet.repairOffer;
  const buttonText = label ? `${fleet.offerCommandeer ? 'Commandeer' : 'Switch to'} ${label}` : '';
  const repairText = repairLabel ? `Repair ${repairLabel}` : '';
  const bridgeVehicle = fleet.active.profile.id === 'bridgelayer';
  bridgeAction.hidden = !bridgeVehicle || Boolean(phase);
  const nearbyPortable = bridgeVehicle && Array.from(deployedPortableBridges.values())
    .find(bridge => Math.hypot(fleet.active.prop.x - bridge.x, fleet.active.prop.y - bridge.y) <= 170);
  if (bridgeVehicle) bridgeAction.textContent = nearbyPortable ? 'Retrieve bridge' :
    (fleet.active.prop.carriesBridge ? 'Deploy bridge' : 'Load bridge at service bay');
  vehicleAction.hidden = !fleet.switching && (riverTraversal?.sunk || recoveryDialog.open || (!message && !label && !repairLabel && !bridgeVehicle));
  vehicleStatus.hidden = !message;
  vehicleSwitch.hidden = !label || Boolean(phase);
  vehicleRepair.hidden = !repairLabel || Boolean(phase);
  cancelVehicleSwitch.hidden = !fleet.switching;
  if (vehicleSwitch.textContent !== buttonText) vehicleSwitch.textContent = buttonText;
  if (vehicleRepair.textContent !== repairText) vehicleRepair.textContent = repairText;
  if (vehicleStatus.textContent !== message) vehicleStatus.textContent = message;
}

function bridgeActionRequest() {
  const { prop, profile } = fleet.active;
  if (profile.id !== 'bridgelayer') return;
  const bay = map.recoveryBay;
  const atBay = bay && Math.abs(prop.x - bay.x) <= bay.width / 2 && Math.abs(prop.y - bay.y) <= bay.length / 2;
  if (!prop.carriesBridge && atBay) {
    prop.carriesBridge = true;
    prop.image = art[profile.asset];
    showVehicleAction();
    return;
  }
  const nearbyBridge = Array.from(deployedPortableBridges.values())
    .find(candidate => Math.hypot(prop.x - candidate.x, prop.y - candidate.y) <= 170);
  if (nearbyBridge) {
    const bridge = nearbyBridge;
    battlefield.removeBridge(bridge, bridgeDamage);
    const bounds = [bridge.x - 190, bridge.y - 190, bridge.x + 190, bridge.y + 190];
    terrain.refresh(bounds); rememberedTerrain?.refresh(bounds);
    deployedPortableBridges.delete(bridge.id);
    prop.carriesBridge = true;
    prop.image = art[profile.asset];
    showVehicleAction();
    return;
  }
  if (!prop.carriesBridge) return;
  const heading = prop.angle;
  const halfSpan = bridgeProfiles.portable.span / 2;
  const deckAngle = heading - Math.PI / 2;
  const channelWidth = battlefield.water?.waterWidth ?? 0;
  const placementTolerance = Math.min(24, channelWidth / 5);
  let placement = null;
  if (channelWidth) for (let distance = 0; distance <= 360 && !placement; distance += 8) {
    const preferred = Math.atan2(-Math.cos(heading), Math.sin(heading));
    for (let step = 0; step < 16; step++) {
      const angle = preferred + step * Math.PI / 8;
      const x = prop.x + Math.cos(angle) * distance;
      const y = prop.y + Math.sin(angle) * distance;
      if (battlefield.water.inChannel(x, y, placementTolerance)) {
        placement = { x, y };
        break;
      }
    }
  }
  if (!placement) {
    bridgeMessage = 'Move closer to the river to deploy the bridge.';
    showVehicleAction();
    return;
  }
  bridgeMessage = '';
  const { x, y } = placement;
  const bridge = battlefield.addBridge({ id: `portable-bridge-${Math.round(performance.now())}`,
    x, y, width: bridgeProfiles.portable.span, height: bridgeProfiles.portable.deckWidth, angle: deckAngle, material: 'portable' }, bridgeDamage);
  if (!bridge) return;
  bridge.animationScale = 0.04;
  deployedPortableBridges.set(bridge.id, bridge);
  const bounds = [x - 190, y - 190, x + 190, y + 190];
  terrain.refresh(bounds); rememberedTerrain?.refresh(bounds);
  prop.carriesBridge = false;
  prop.image = art[profile.emptyAsset];
  showVehicleAction();
}
bridgeAction.addEventListener('click', bridgeActionRequest);

function configureActiveVehicle() {
  const { prop, profile, water } = fleet.active;
  document.body.classList.toggle('vehicle-unarmed', !profile.armed);
  if (battlefield.water) {
    riverTraversal = createRiverTraversal(battlefield.water, prop.footprint, water,
      pose => solidContact.canOccupy(pose, worldBounds, prop.footprint), tank);
  }
}

vehicleSwitch.addEventListener('click', requestSwitch);
vehicleRepair.addEventListener('click', requestRepair);
const closeFuelMenu = () => { fuelMenu.open = false; };
function requestFuelTransfer(tank) {
  if (!fleet) return;
  if (fuelTransferAction?.tank === tank) {
    fuelTransferAction = null;
    return;
  }
  const targetId = fleet.nearestFuelTarget();
  if (!targetId) return;
  fuelTransferAction = { targetId, tank, sourceId: fleet.active.prop.id };
}
fuelMenu.addEventListener('toggle', () => {
  if (fuelMenu.open) ammunitionMenu.open = false;
});
ammunitionMenu.addEventListener('toggle', () => {
  if (ammunitionMenu.open) closeFuelMenu();
});
document.addEventListener('pointerdown', event => {
  if (fuelMenu.open && !fuelMenu.contains(event.target)) closeFuelMenu();
  if (ammunitionMenu.open && !ammunitionMenu.contains(event.target)) ammunitionMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.code === 'Escape' && (fuelMenu.open || fuelTransferAction)) {
    fuelTransferAction = null;
    closeFuelMenu();
  }
  if (event.code === 'Escape' && ammunitionAction) stopAmmunitionResupply('Ammunition resupply canceled.');
  if (event.code === 'Escape' && ammunitionMenu.open) {
    if (ammunitionMenu.contains(document.activeElement)) ammunitionMenu.querySelector('summary').focus();
    ammunitionMenu.open = false;
  }
});
fuelSelfButton.addEventListener('click', () => { fleet?.refuelSelf(.5); closeFuelMenu(); });
fuelTransferButton.addEventListener('click', () => {
  requestFuelTransfer('engine');
});
fuelTransferAuxButton.addEventListener('click', () => {
  requestFuelTransfer('auxiliary');
});
fuelDepotButton.addEventListener('click', () => { fleet?.depotRefuel(1, false); closeFuelMenu(); });
fuelDepotAuxButton.addEventListener('click', () => { fleet?.depotRefuel(1, true); closeFuelMenu(); });
fuelDumpButton.addEventListener('click', () => {
  if (fleet?.active) {
    fleet.active.engineFuel = 0;
    tank.speed = 0;
  }
  closeFuelMenu();
});
fuelDumpAuxButton.addEventListener('click', () => {
  if (fleet?.active) fleet.active.auxiliaryFuel = 0;
  closeFuelMenu();
});
function stopAmmunitionResupply(message) {
  ammunitionAction = null;
  ammunitionMessage = message;
}

ammunitionResupplyButton.addEventListener('click', () => {
  if (ammunitionAction) {
    stopAmmunitionResupply('Ammunition resupply canceled.');
    return;
  }
  if (!fleet || riverTraversal?.sunk) return;
  const result = fleet.beginAmmunitionResupply();
  if (result.action) ammunitionAction = result.action;
  else stopAmmunitionResupply(result.reason);
});
cancelVehicleSwitch.addEventListener('click', () => fleet?.cancelTransfer());
document.querySelector('[data-open-roster]').addEventListener('click', () => openVehicleRoster());
recoveryRosterButton.addEventListener('click', () => openVehicleRoster());
function requestTow(action) {
  if (vehicleRecovery?.[action]()) resetInput();
}
document.querySelector('[data-tow-coupling]').addEventListener('click', () => requestTow('couplingAction'));
document.querySelector('[data-tow-service]').addEventListener('click', () => requestTow('serviceAction'));

recoveryDialog.addEventListener('cancel', event => event.preventDefault());
recoveryDialog.querySelector('[data-restart-game]').addEventListener('click', () => location.reload());
recoverVehicle.addEventListener('click', () => {
  if (!riverTraversal?.sunk || !fleet.active.integrity) return;
  const pose = riverTraversal.recoveryPose();
  if (!pose) {
    recoveryDialog.querySelector('[data-recovery-message]').textContent = 'The entry bank is blocked. Restart the game to continue.';
    recoverVehicle.disabled = true;
    return;
  }
  Object.assign(tank, { x: pose.x, y: pose.y, heading: pose.heading, speed: 0 });
  Object.assign(camera, { x: pose.x, y: pose.y });
  riverTraversal.reset(tank);
  resetInput();
  pointerTarget = contactFixture = null;
  recoveryDialog.close();
});

window.addEventListener('resize', () => {
  drive.release();
  aim.release();
  resize();
});
window.addEventListener('blur', resetInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetInput(); });
window.addEventListener('keydown', event => {
  if (!event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey &&
      !event.target.closest?.('input, select, textarea, [contenteditable="true"]')) {
    const expected = debugMenuSequence[debugMenuSequenceIndex];
    if (event.code === expected) {
      debugMenuSequenceIndex += 1;
      if (debugMenuSequenceIndex === debugMenuSequence.length) {
        event.preventDefault();
        debugMenuSequenceIndex = 0;
        openDebugMenu();
        return;
      }
    } else {
      debugMenuSequenceIndex = event.code === debugMenuSequence[0] ? 1 : 0;
    }
  }
  if (debugMenu.open) return;
  if (exploration?.panelOpen || vehicleRoster?.isOpen) return;
  if (event.code === 'Escape' && fleet?.switching) {
    event.preventDefault();
    fleet.cancelTransfer();
    return;
  }
  if (vehicleRecovery && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey &&
      !recoveryDialog.open && (event.code === 'KeyT' || event.code === 'KeyY')) {
    requestTow(event.code === 'KeyT' ? 'couplingAction' : 'serviceAction');
    return;
  }
  if ((event.code === 'KeyE' || event.code === 'KeyR') && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
    if (event.code === 'KeyE') requestSwitch();
    else requestRepair();
    return;
  }
  if (event.code === 'KeyF' && !event.repeat && fleet?.active.auxiliaryFuel > 0) {
    event.preventDefault(); fleet.refuelSelf(.5); closeFuelMenu(); return;
  }
  if ((event.code === 'KeyX' || event.code === 'KeyH') && !event.repeat && fleet) {
    event.preventDefault();
    if (event.code === 'KeyH') fleet.depotRefuel(1, event.shiftKey);
    else {
      requestFuelTransfer(event.shiftKey ? 'auxiliary' : 'engine');
    }
    return;
  }
  if (event.code === 'KeyG' && !event.repeat && fleet?.active.profile.id === 'bridgelayer') {
    event.preventDefault();
    bridgeActionRequest();
    return;
  }
  if (event.target === cameraControl || fleet?.switching || riverTraversal?.sunk || vehicleRecovery?.winching ||
      !movementKeys.includes(event.code)) return;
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

function createFuelGauge(tankName) {
  const element = document.querySelector(`[data-fuel-gauge="${tankName.toLowerCase()}"]`);
  element.prepend(document.querySelector('#fuel-dial').content.cloneNode(true));
  const needle = element.querySelector('[data-fuel-needle]');
  const level = element.querySelector('.fuel-level');
  let lastGallons, lastCapacity;
  return (gallons, capacity) => {
    if (gallons === lastGallons && capacity === lastCapacity) return;
    lastGallons = gallons;
    lastCapacity = capacity;
    const fraction = capacity > 0 ? Math.max(0, Math.min(1, gallons / capacity)) : 0;
    element.classList.toggle('unavailable', capacity <= 0);
    element.classList.toggle('empty', capacity > 0 && fraction === 0);
    element.classList.toggle('low', fraction > 0 && fraction <= .2);
    element.setAttribute('aria-label', capacity <= 0 ? `${tankName} fuel not available` :
      `${tankName} fuel ${gallons.toFixed(1)} of ${capacity} gallons`);
    needle.setAttribute('transform', `rotate(${fraction * 180 - 90} 32 30)`);
    level.setAttribute('stroke-dashoffset', 1 - fraction);
  };
}

function updateDamageGauge(vehicle) {
  const fraction = clamp(vehicle.integrity / vehicle.profile.integrity, 0, 1);
  if (fraction === lastIntegrityFraction) return;
  lastIntegrityFraction = fraction;
  damageFill.style.width = `${fraction * 100}%`;
  damageGauge.dataset.level = meterLevel(fraction, 'disabled');
  damageGauge.setAttribute('aria-valuenow', fraction * 100);
  damageGauge.setAttribute('aria-valuetext', fraction === 0 ? 'Vehicle disabled' :
    `${Math.ceil(fraction * 100)}% remaining`);
}

function meterLevel(fraction, zeroLevel) {
  return fraction === 0 ? zeroLevel : fraction <= .15 ? 'red' :
    fraction <= .4 ? 'orange' : fraction <= .7 ? 'yellow' : 'green';
}

function updateCheckpointGates(dt) {
  const crew = fleet.transferCrewPosition;
  for (const gate of checkpointGates) {
    const { x, y, dx, dy, length, fixture, shape } = gate;
    const approaching = point => {
      const along = (point.x - x) * dx + (point.y - y) * dy;
      const across = (point.x - x) * dy - (point.y - y) * dx;
      return Math.abs(across) <= 108 && along >= -48 && along <= length + 48;
    };
    const approach = approaching(tank) || (crew && approaching(crew)) || vehicleRecovery?.loads.some(approaching);
    const barrier = footprintBox(fixture.x, fixture.y, fixture.angle, shape);
    const occupied = approach || vehicleRecovery?.holdsGate(barrier) || Array.from(fleet.vehicles.values()).some(({ prop }) =>
      prop !== fleet.active.prop && !prop.driven &&
      footprintSeparation(barrier, footprintBox(prop.x, prop.y, prop.angle, prop.footprint)) < 4);
    gate.height = toward(gate.height, occupied ? 1 : 0, dt * (occupied ? 7 : 2.5));
    const blocking = gate.height < .85;
    if (blocking === gate.blocking) continue;
    gate.blocking = blocking;
    if (blocking) solidContact.moveFixture(fixture, shape);
    else solidContact.removeFixture(fixture);
  }
}

function updateAmmunition(dt) {
  if (ammunitionVehicleId !== fleet.active.prop.id) {
    ammunitionVehicleId = fleet.active.prop.id;
    ammunitionMessage = '';
  }
  if (ammunitionAction) {
    const result = riverTraversal?.sunk ? 'Ammunition resupply interrupted.' : fleet.tickAmmunitionResupply(ammunitionAction, dt);
    if (result) stopAmmunitionResupply(result);
  }
  const { ammunition, ammunitionCapacity, ammunitionSupply, ammunitionSupplyCapacity } = fleet.active;
  const weaponStock = Object.keys(ammunitionCapacity).length > 0;
  const capacity = weaponStock ? ammunitionCapacity : ammunitionSupplyCapacity;
  const inventory = weaponStock ? ammunition : ammunitionSupply;
  const types = Object.keys(capacity);
  const maximum = types.reduce((sum, id) => sum + capacity[id], 0);
  const amount = types.reduce((sum, id) => sum + inventory[id], 0);
  ammunitionGauge.hidden = maximum === 0;
  if (maximum > 0) {
    const fraction = clamp(amount / maximum, 0, 1);
    const percent = String(fraction * 100);
    const valueText = `${amount} of ${maximum} rounds`;
    if (ammunitionGauge.getAttribute('aria-valuetext') !== valueText) {
      ammunitionFill.style.width = `${percent}%`;
      ammunitionGauge.dataset.level = meterLevel(fraction, 'empty');
      ammunitionGauge.setAttribute('aria-valuenow', percent);
      ammunitionGauge.setAttribute('aria-valuetext', valueText);
    }
  }

  const loads = (inventory, capacity, supply) => Object.keys(capacity).map(id => {
    const amount = inventory[id];
    const label = ammunitionProfiles[id].label;
    return `${supply ? `${label} supply` : label}: ${amount} / ${capacity[id]} rounds`;
  });
  const statusText = [...loads(ammunition, ammunitionCapacity, false), ...loads(ammunitionSupply, ammunitionSupplyCapacity, true)].join(' · ') ||
    'This vehicle carries no ammunition.';
  if (ammunitionStatus.textContent !== statusText) ammunitionStatus.textContent = statusText;
  ammunitionResupplyButton.hidden = maximum === 0;
  const actionText = ammunitionAction ? 'Stop ammunition resupply' : 'Resupply ammunition';
  if (ammunitionResupplyButton.textContent !== actionText) ammunitionResupplyButton.textContent = actionText;
  const message = ammunitionAction ? (ammunitionAction.depot ? 'Resupplying at the Armory…' :
    `Resupplying ${ammunitionAction.target.profile.label}…`) : maximum > 0 ? ammunitionMessage : '';
  ammunitionFeedback.hidden = !message;
  if (ammunitionFeedback.textContent !== message) ammunitionFeedback.textContent = message;
}

function update(dt) {
  simulationTime += dt;
  updateCheckpointGates(dt);
  objectDamage.update(dt);
  bridgeDamage?.update(dt);
  fleet.updateDamage(dt);
  if (fuelTransferAction) {
    if (fleet.active.prop.id !== fuelTransferAction.sourceId ||
        fleet.transferFuel(fuelTransferAction.targetId, fuelTransferAction.tank, dt) <= 0) {
      fuelTransferAction = null;
    }
  }
  vehicleRecovery?.update(dt);
  if (!fleet.active.integrity) tank.speed = 0;
  tractorInteraction.update(dt, tank, fleet.active.prop.footprint);
  const cutToDestination = fleet.cutOnTransfer;
  if (fleet.tickTransfer(dt, riverTraversal?.sunk)) {
    configureActiveVehicle();
    resetInput();
    pointerTarget = contactFixture = null;
    if (cutToDestination) Object.assign(camera, { x: tank.x, y: tank.y });
    recoveryDialog.close();
  }
  const { prop, mudTraction } = fleet.active;
  const engineCapacity = fleet.active.profile.fuelTankCapacityGallons;
  // Older and partially configured vehicle states can lack the fuel fields.
  // The frame loop must still run so steering and movement stay available.
  if (!Number.isFinite(fleet.active.engineFuel) || fleet.active.engineFuel < 0) {
    fleet.active.engineFuel = Math.max(0, engineCapacity || 0);
  }
  if (!Number.isFinite(fleet.active.auxiliaryFuel) || fleet.active.auxiliaryFuel < 0) fleet.active.auxiliaryFuel = 0;
  const currentEngineFuel = fleet.active.engineFuel;
  const currentEngineCapacity = Number.isFinite(engineCapacity) && engineCapacity > 0 ? engineCapacity : 0;
  const engineFuel = currentEngineFuel;
  const activeVehicleName = fleet.active.profile.label ?? fleet.active.prop.type.id.replaceAll('-', ' ');
  if (currentEngineFuel <= 0) tank.speed = 0;
  const fuelDescription = `${activeVehicleName} · Engine ${currentEngineFuel.toFixed(1)} / ${currentEngineCapacity} gal` +
    (fleet.active.profile.auxiliaryFuelCapacityGallons > 0 ? ` · Auxiliary ${fleet.active.auxiliaryFuel.toFixed(1)} / ${fleet.active.profile.auxiliaryFuelCapacityGallons} gal` : '');
  if (fuelStatus.textContent !== fuelDescription) fuelStatus.textContent = fuelDescription;
  const auxiliaryCapacity = fleet.active.profile.auxiliaryFuelCapacityGallons;
  fuelStatus.classList.toggle('low', (currentEngineCapacity > 0 && currentEngineFuel / currentEngineCapacity <= .2) ||
    (auxiliaryCapacity > 0 && fleet.active.auxiliaryFuel / auxiliaryCapacity <= .2));
  fuelStatus.classList.toggle('empty', currentEngineFuel <= 0);
  fuelSelfButton.disabled = auxiliaryCapacity <= 0 || fleet.active.auxiliaryFuel <= 0;
  const transferTargetId = fleet.nearestFuelTarget();
  const transferTarget = transferTargetId ? fleet.vehicles.get(transferTargetId) : null;
  const targetStopped = transferTarget &&
    Math.abs(transferTarget.prop.speed ?? 0) <= .1 &&
    Math.hypot(transferTarget.collisionMotion?.vx ?? 0, transferTarget.collisionMotion?.vy ?? 0) <= .1;
  const canTransferFromActive = auxiliaryCapacity > 0 && fleet.active.auxiliaryFuel > 0 &&
    transferTarget && targetStopped && transferTarget.integrity > 0 && transferTarget.fire === null;
  const targetName = transferTarget?.profile.label ?? transferTarget?.prop.type.id.replaceAll('-', ' ') ?? 'vehicle';
  const activeEngineTransfer = fuelTransferAction?.tank === 'engine';
  const activeAuxTransfer = fuelTransferAction?.tank === 'auxiliary';
  fuelTransferButton.textContent = activeEngineTransfer ? `Stop transfer to ${targetName}` : 'Transfer to engine tank';
  fuelTransferAuxButton.textContent = activeAuxTransfer ? `Stop transfer to ${targetName}` : 'Transfer to auxiliary tank';
  fuelTransferStatus.hidden = !fuelTransferAction;
  fuelTransferProgress.hidden = !fuelTransferAction;
  if (fuelTransferAction) {
    const receiving = fleet.vehicles.get(fuelTransferAction.targetId);
    const auxiliary = fuelTransferAction.tank === 'auxiliary';
    const amount = auxiliary ? receiving?.auxiliaryFuel ?? 0 : receiving?.engineFuel ?? 0;
    const capacity = auxiliary ? receiving?.profile.auxiliaryFuelCapacityGallons ?? 0 : receiving?.profile.fuelTankCapacityGallons ?? 0;
    fuelTransferStatus.textContent = `Transferring at ${fleet.active.profile.fuelTransferRateGPM} gal/min: ${amount.toFixed(1)} / ${capacity} gal. Tap the transfer button again or press Esc to stop.`;
    fuelTransferProgress.value = capacity > 0 ? amount / capacity : 0;
  }
  fuelTransferButton.disabled = !canTransferFromActive ||
    (!activeEngineTransfer && transferTarget.engineFuel >= transferTarget.profile.fuelTankCapacityGallons);
  fuelTransferAuxButton.disabled = !canTransferFromActive ||
    (!activeAuxTransfer && (transferTarget.profile.auxiliaryFuelCapacityGallons <= transferTarget.auxiliaryFuel ||
      !transferTarget.profile.allowAuxiliaryRefillFromVehicles));
  fuelDepotAuxButton.disabled = auxiliaryCapacity <= 0;
  fuelDumpButton.disabled = engineFuel <= 0;
  fuelDumpAuxButton.disabled = fleet.active.auxiliaryFuel <= 0;
  groundHandling = battlefield.handling?.sample(tank, battlefield.water?.revision, prop.footprint, mudTraction) ?? firmHandling;
  if (!riverTraversal?.sunk && !fleet.switching && fleet.active.integrity && fleet.active.engineFuel > 0 && !vehicleRecovery?.winching) driveTank(dt);
  else updateCamera(dt);
  updateEngineGauge(fleet.active.engineFuel, currentEngineCapacity);
  updateAuxiliaryGauge(fleet.active.auxiliaryFuel, auxiliaryCapacity);
  fleet.sync();
  advanceShots(dt);
  updateDamageGauge(fleet.active);
  if (riverTraversal) {
    const wasSunk = riverTraversal.sunk;
    riverTraversal.update(tank, dt, battlefield.water.revision);
    if (!wasSunk && riverTraversal.sunk) {
      tank.speed = 0;
      resetInput();
      pointerTarget = null;
    }
    if (riverTraversal.recoveryReady && !recoveryDialog.open && !exploration?.panelOpen && !vehicleRoster?.isOpen && !fleet.switching) {
      recoverVehicle.hidden = !fleet.active.integrity;
      recoverVehicle.disabled = !fleet.active.integrity;
      recoveryTitle.textContent = 'Vehicle sunk';
      recoveryDialog.querySelector('[data-recovery-message]').textContent = 'Recover to the bank where you entered the river or start a new run.';
      recoveryDialog.showModal();
    }
  }
  updateAmmunition(dt);
  if (!fleet.active.integrity && !recoveryDialog.open && !riverTraversal?.sunk &&
      !exploration?.panelOpen && !vehicleRoster?.isOpen && !fleet.switching &&
      fleet.active.burst < (fleet.active.profile.fuel ? 2.8 : .72)) {
    tank.speed = 0;
    resetInput();
    recoveryTitle.textContent = 'Vehicle destroyed';
    recoveryDialog.querySelector('[data-recovery-message]').textContent = fleet.phase ||
      (vehicleRoster ? 'Switch to an Allied vehicle to continue this run, or restart.' : 'Restart to begin a new run.');
    recoverVehicle.hidden = true;
    recoveryDialog.showModal();
  }
  fleet.tickRepair(dt, riverTraversal?.sunk || keys.size > 0 || Math.hypot(drive.x, drive.y) > .09);
  exploration?.update();
  vehicleRoster?.update();
  vehicleRecovery?.updatePanel();
  showVehicleAction();
}

function driveTank(dt) {
  const throttle = clamp(pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') - drive.y, -1, 1);
  const turn = clamp(pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + drive.x, -1, 1);
  const { movement: tune, prop: { footprint }, profile } = fleet.active;
  const waterScale = riverTraversal?.speedScale ?? 1;
  const towing = Boolean(vehicleRecovery?.load);
  const towSpeed = towing ? (throttle < 0 ? .30 : .56) : 1;
  const speedLimit = fleet.speedMultiplier * waterScale * groundHandling.speed * towSpeed * (throttle < 0 ? tune.reverse : tune.forward);
  const speedTarget = groundHandling.bogged || fleet.active.engineFuel <= 0 ? 0 : throttle * speedLimit;
  const accelerating = speedTarget && Math.abs(tank.speed) <= speedLimit &&
    (tank.speed === 0 || Math.sign(throttle) === Math.sign(tank.speed));
  const rate = accelerating ? waterScale * tune.acceleration * groundHandling.acceleration * (towing ? .55 : 1) :
    tune.braking * groundHandling.braking;
  tank.speed = toward(tank.speed, speedTarget, rate * dt);
  const steeringScale = groundHandling.bogged ? 0 : profile.track ? 1 : clamp(tank.speed / 32, -1, 1);
  const maximumStep = Math.abs(steeringScale) * tune.turn * groundHandling.turn * dt;
  const requestedStep = turn * steeringScale * tune.turn * groundHandling.turn * dt;
  const distance = tank.speed * dt;
  const left = map.left ?? 0;
  const top = map.top ?? 0;
  const targetAt = step => {
    const heading = tank.heading + step;
    return {
      heading,
      x: clamp(tank.x + Math.sin(heading) * distance, left + 40, left + map.width - 40),
      y: clamp(tank.y - Math.cos(heading) * distance, top + 40, top + map.height - 40),
    };
  };
  const targetPose = targetAt(towing ? vehicleRecovery.steerLoaded(requestedStep, maximumStep, distance) : requestedStep);
  const sweepOptions = { bounds: worldBounds, impact: Math.abs(tank.speed) >= vehicleImpactMinimum,
    ignore: vehicleRecovery?.ignoredFixtures() };
  const firstHit = solidContact.sweep(tank, targetPose, footprint, sweepOptions);
  if (towing) {
    let accepted = targetPose;
    let blocked = vehicleRecovery.moveLoaded(accepted, firstHit, distance < 0);
    if (blocked?.limited && maximumStep > 0) {
      for (const step of [vehicleRecovery.straightenLoaded(maximumStep), 0]) {
        const alternative = targetAt(step);
        const hit = solidContact.sweep(tank, alternative, footprint, sweepOptions);
        if (hit || vehicleRecovery.moveLoaded(alternative, hit, distance < 0)) continue;
        accepted = alternative;
        blocked = null;
        break;
      }
    }
    if (blocked) {
      if (Math.abs(tank.speed) > .05) vehicleRecovery.report(blocked.reason);
      if (!blocked.limited) tank.speed = 0;
      contactFixture = blocked.fixture ?? null;
    } else {
      const poweredDistance = Math.hypot(accepted.x - tank.x, accepted.y - tank.y);
      if (poweredDistance > 0) {
        const category = battlefield.handling?.fuelClass(accepted, footprint) ?? 'offRoad';
        fleet.consumeFuel(poweredDistance, profile[category === 'paved' ? 'pavedRoadMPG' : category === 'unpaved' ? 'unpavedRoadMPG' : 'offRoadMPG']);
      }
      Object.assign(tank, accepted, { heading: wrap(accepted.heading) });
      contactFixture = null;
    }
    updateCamera(dt);
    return;
  }
  const hitVehicle = firstHit?.point && fleet.vehicles.get(firstHit.fixture)?.prop;
  if (hitVehicle) firstHit.vehiclePose = { x: hitVehicle.x, y: hitVehicle.y, heading: hitVehicle.angle };
  const initialFixture = firstHit?.fixture;
  let hit = firstHit;
  const impactSpeed = tank.speed;
  let pushResult = tractorInteraction.push(hit, impactSpeed, dt, footprint, fleet.active.profile);
  if (!pushResult) pushResult = fleet.push(hit, impactSpeed, dt, footprint, fleet.active.profile);
  const yielded = typeof pushResult === 'object' ? Boolean(pushResult?.yielded) : Boolean(pushResult);
  if (typeof pushResult === 'object' && Number.isFinite(pushResult?.sourceSpeed)) tank.speed = pushResult.sourceSpeed;
  if (yielded) hit = solidContact.sweep(hit.pose, targetPose, footprint, sweepOptions);
  const accepted = hit?.pose ?? targetPose;
  const poweredDistance = Math.hypot(accepted.x - tank.x, accepted.y - tank.y);
  if (poweredDistance > 0 && !vehicleRecovery?.winching) {
    const category = battlefield.handling?.fuelClass(accepted, footprint) ?? 'offRoad';
    fleet.consumeFuel(poweredDistance, profile[category === 'paved' ? 'pavedRoadMPG' : category === 'unpaved' ? 'unpavedRoadMPG' : 'offRoadMPG']);
  }
  tank.x = accepted.x;
  tank.y = accepted.y;
  tank.heading = wrap(accepted.heading);
  contactFixture = hit?.fixture ?? null;
  objectDamage.bump(hit, tank, impactSpeed);
  fleet.crash(firstHit, impactSpeed, yielded);
  if (hit && hit.fixture !== initialFixture) {
    const secondVehicle = fleet.vehicles.get(hit.fixture)?.prop;
    if (secondVehicle) hit.vehiclePose = { x: secondVehicle.x, y: secondVehicle.y, heading: secondVehicle.angle };
    fleet.crash(hit, tank.speed, false);
  }
  if (hit && !yielded) tank.speed = 0;
  updateCamera(dt);
  if (!profile.armed) return;
  let target = null;
  if (Math.hypot(aim.x, aim.y) > .09) target = Math.atan2(aim.x, -aim.y) - camera.angle;
  else if (pointerTarget && Math.hypot(pointerTarget.x - tank.x, pointerTarget.y - tank.y) > 6) {
    target = Math.atan2(pointerTarget.x - tank.x, tank.y - pointerTarget.y);
  }
  if (target !== null) {
    const difference = wrap(target - tank.heading - tank.turret);
    tank.turret = wrap(tank.turret + clamp(difference, -tune.aim * dt, tune.aim * dt));
  }
}

function advanceShots(dt) {
  if (!tracers.length) return;
  const activeTarget = fleet.projectileTarget;
  const targets = [...(bridgeDamage?.projectileTargets ?? []), ...(activeTarget ? [activeTarget] : [])];
  for (const shot of tracers) {
    const previous = Math.min(shot.age, shot.maxFlightTime) * shot.projectileSpeed;
    shot.age += dt;
    if (shot.stop !== undefined || previous >= shot.maxFlightTime * shot.projectileSpeed) continue;
    const travel = Math.min(shot.age, shot.maxFlightTime) * shot.projectileSpeed - previous;
    const impact = solidContact.trace(shot.x + shot.dx * previous, shot.y + shot.dy * previous, shot.dx, shot.dy, travel,
      targets, shot.firingDeck, shot.firingVehicle);
    if (impact) {
      shot.stop = previous + impact.distance;
      objectDamage.shell(impact);
      bridgeDamage?.shell(impact);
      if (fleet.vehicles.has(impact.fixture)) fleet.shell(impact);
      else tractorInteraction.shell(impact);
    }
  }
  while (tracers.length && tracers[0].age > tracers[0].maxFlightTime) tracers.shift();
}

function sprite(g, image, geometry) {
  const { width, height, pivotX, pivotY } = geometry;
  g.drawImage(image, -width * pivotX, -height * pivotY, width, height);
}

function tankShadow(g, shadow, geometry, opacity) {
  const inset = shadow.inset;
  const alpha = g.globalAlpha;
  g.globalAlpha = opacity * alpha;
  g.drawImage(shadow.surface, -geometry.width * geometry.pivotX - inset,
    -geometry.height * geometry.pivotY - inset, geometry.width + 2 * inset, geometry.height + 2 * inset);
  g.globalAlpha = alpha;
}

function vehicleGun(vehicle) {
  if (vehicle.profile.turretGeometry) return { ...vehicle.profile.turretGeometry, mountY: vehicle.profile.hullGeometry.mountY };
  return { width: vehicle.prop.width * .62, height: vehicle.prop.height * .66, pivotX: .5, pivotY: .70,
    mountY: -vehicle.prop.height * .072, muzzle: vehicle.prop.height * .51 };
}

function vehicleHull(vehicle) {
  const { prop } = vehicle;
  return vehicle.profile.hullGeometry ?? { width: prop.width, height: prop.height, pivotX: .5, pivotY: prop.anchor };
}

function drawRosterSprite(g, width, height, vehicle) {
  const hull = vehicleHull(vehicle);
  const scale = Math.min((width - 14) / hull.width, (height - 14) / (hull.height * 1.18));
  if (scale <= 0) return;
  g.save();
  g.translate(width / 2, height / 2 + (hull.pivotY - .5) * hull.height * scale);
  g.scale(scale, scale);
  sprite(g, vehicle.prop.image, hull);
  if (vehicle.profile.armed) {
    const gun = vehicleGun(vehicle);
    g.translate(0, gun.mountY);
    sprite(g, art[vehicle.profile.turretAsset], gun);
  }
  g.restore();
}

function drawVehicle(g, vehicle, display, immersion = 0) {
  const { prop, profile } = vehicle;
  const medium = prop.type.id === 'player-tank';
  const hull = vehicleHull(vehicle);
  const turret = profile.armed ? vehicleGun(vehicle) : null;
  const turretImage = art[vehicle.profile.turretAsset];
  if (medium) {
    g.save();
    g.translate(display.x + worldShadow.x * 50, display.y + worldShadow.y * 50);
    g.rotate(display.heading);
    tankShadow(g, tankShadows.hull, hull, .38 * (1 - immersion));
    g.restore();
  } else if (display === tank) {
    g.save();
    g.globalAlpha = 1 - immersion;
    battlefield.drawShadow(g, prop);
    g.restore();
  }
  g.save();
  g.translate(display.x, display.y);
  g.rotate(display.heading);
  g.globalAlpha = Math.max(0, 1 - immersion * 1.06);
  if (!vehicle.integrity) g.filter = 'saturate(.38) brightness(.58)';
  if (!fleet.drawDamagedHull(g, vehicle)) sprite(g, prop.image, hull);
  g.filter = 'none';
  fleet.drawMarks(g, vehicle);
  if (turret) {
    g.translate(0, turret.mountY);
    g.rotate(display.turret);
    if (medium) {
      // Counter-rotate the existing cast-shadow offset into turret-local space.
      const heading = display.heading + display.turret;
      const x = 12 * (worldShadow.x * Math.cos(heading) + worldShadow.y * Math.sin(heading));
      const y = 12 * (worldShadow.y * Math.cos(heading) - worldShadow.x * Math.sin(heading));
      g.translate(x, y);
      tankShadow(g, tankShadows.turret, turret, .29);
      g.translate(-x, -y);
    }
    if (!vehicle.integrity) g.filter = 'saturate(.38) brightness(.58)';
    sprite(g, turretImage, turret);
  }
  g.restore();
  if (immersion > .005) drawWaterDisturbance(g, immersion);
}

function drawWaterDisturbance(g, immersion) {
  const fade = riverTraversal.sunk ? 1 - immersion : .65;
  if (fade < .005) return;
  g.save();
  g.translate(tank.x, tank.y);
  g.rotate(tank.heading);
  g.lineWidth = 1.3;
  g.strokeStyle = '#c5d8bb';
  for (let i = 0; i < 3; i++) {
    const age = (simulationTime * .82 + i / 3) % 1;
    g.globalAlpha = fade * Math.min(.55, immersion + .12) * (1 - age);
    g.beginPath();
    g.ellipse(0, 3, 28 + age * 35, 43 + age * 30, 0, .24, 2.9);
    g.stroke();
  }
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
    const reach = Math.min(Math.min(shot.age, shot.maxFlightTime) * shot.projectileSpeed, shot.stop ?? Infinity);
    g.globalAlpha = 1 - shot.age / shot.maxFlightTime;
    g.strokeStyle = '#ffe6a2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -reach);
    g.lineTo(0, -Math.max(0, reach - 16));
    g.stroke();
    g.restore();
  }
}

function drawGate(g, { x, y, angle, length, height }) {
  const projection = Math.max(.07, Math.cos(height * Math.PI / 2));
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.drawImage(art['field-gate-arm'], 0, -3.5, length * projection, 7);
  g.restore();
}

function drawLiveWorld(g, visibleBounds, depth) {
  const speed = tank.speed * 1.5;
  terrain.draw(g, camera, view, Math.sin(tank.heading) * speed, -Math.cos(tank.heading) * speed);
  if (map.fuelDepot) {
    const { bay, storage } = map.fuelDepot;
    // Render below the equipment so all three pipe ends disappear under their fittings.
    if (storage) g.drawImage(art['field-fuel-pipes'], storage.x + 16.5, storage.y - 37, 33, 80);
    g.save();
    const markerWidth = 152, markerLength = 140;
    g.translate(bay.x, bay.y);
    g.lineWidth = 3;
    g.strokeStyle = '#d6bb76b8';
    g.setLineDash([13, 8]);
    g.strokeRect(-markerWidth / 2, -markerLength / 2, markerWidth, markerLength);
    g.setLineDash([]);
    g.fillStyle = '#ebd8a5';
    g.font = 'bold 10px system-ui';
    g.textAlign = 'center';
    g.fillText('FUEL DEPOT', 0, markerLength / 2 - 7);
    g.restore();
  }
  if (map.armoryDepot?.bay) {
    const { x, y, width, length } = map.armoryDepot.bay;
    g.save();
    g.strokeStyle = '#dcd3a8bd';
    g.lineWidth = 3;
    g.setLineDash([9, 6]);
    g.strokeRect(x - width / 2, y - length / 2, width, length);
    g.fillStyle = '#f2e9c8';
    g.font = 'bold 12px system-ui';
    g.textAlign = 'center';
    g.fillText('ARMORY DEPOT', x, y + length / 2 - 8);
    g.restore();
  }
  vehicleRecovery?.draw(g);
  const visible = battlefield.visibleProps(visibleBounds).filter(prop => {
    if (prop.driven || fleet.vehicles.get(prop.id)?.submerged) return false;
    const p = worldToScreen(prop.x, prop.y);
    return p.x > -170 && p.x < view.width + 170 && p.y > -170 && p.y < view.height + 170;
  });
  for (const prop of visible) if (prop.moving) battlefield.drawShadow(g, prop);
  // As in Blackwater Bay, projected depth keeps occlusion consistent after camera rotation.
  const parkedTank = fleet.parkedTank;
  if (parkedTank && !fleet.vehicles.get(parkedTank.id).submerged) {
    const p = worldToScreen(parkedTank.x, parkedTank.y);
    if (p.x > -170 && p.x < view.width + 170 && p.y > -170 && p.y < view.height + 170) visible.push(parkedTank);
  }
  visible.push(tank);
  visible.sort((a, b) => depth(a) - depth(b));
  for (const prop of visible) {
    if (prop === tank) drawVehicle(g, fleet.active, tank, riverTraversal?.immersion ?? 0);
    else if (fleet.vehicles.has(prop.id)) {
      const vehicle = fleet.vehicles.get(prop.id);
      if (prop.pushProfile && !vehicle.marks.length && vehicle.integrity) tractorInteraction.draw(g, prop);
      else drawVehicle(g, vehicle, { x: prop.x, y: prop.y, heading: prop.angle, turret: vehicle.turret });
    } else if (prop.pushProfile) tractorInteraction.draw(g, prop);
    else drawProp(g, prop);
  }
  for (const gate of checkpointGates) drawGate(g, gate);
  vehicleRecovery?.drawTowLine(g);
  fleet.drawCrew(g);
  objectDamage.drawFire(g);
  bridgeDamage?.drawFire(g, visibleBounds);
  tractorInteraction.drawEffects(g);
  fleet.drawEffects(g, visibleBounds);
  drawTracers();
  const highlighted = vehicleRoster?.highlighted;
  if (highlighted) {
    const { x, y, angle, footprint } = highlighted.prop;
    const width = footprint.width + 14 / view.zoom, length = footprint.length + 14 / view.zoom;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.roundRect(-width / 2, -length / 2, width, length, 5 / view.zoom);
    g.strokeStyle = '#18231c';
    g.lineWidth = 4 / view.zoom;
    g.stroke();
    g.strokeStyle = '#fff0b4';
    g.lineWidth = 2 / view.zoom;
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
  // Apply the same world transform to current and remembered scenery.
  g.translate(view.width / 2, view.height / 2);
  g.rotate(camera.angle);
  g.scale(view.zoom, view.zoom);
  g.translate(-camera.x, -camera.y);
  const bounds = visibleTerrain(camera, view);
  const depth = prop => prop.x * camera.sin + prop.y * camera.cos;
  const live = () => drawLiveWorld(g, bounds, depth);
  if (exploration) exploration.renderVisibility(g, bounds, target => {
    rememberedTerrain.draw(target, camera, view);
    vehicleRecovery?.draw(target);
    exploration.scene.draw(target, bounds, depth, drawVehicle, drawGate);
  }, live);
  else live();
  g.restore();
}

async function start() {
  const launch = performance.now();
  if (!map) {
    status.textContent = `Battlefield unavailable: ${mapId}`;
    return;
  }
  try {
    await loadEntityConfigurations(createConfigurationLoader());
  } catch (error) {
    console.error(error);
    status.textContent = `Required game configuration could not be loaded: ${error.message}`;
    return;
  }
  const verifying = launchParams.has('verify');
  resize();
  const extraAssets = new Set(map.rollingHay ? ['hay-bale-rolling'] : []);
  const buildingProfiles = new Set();
  const placedVehicles = [...(map.vehicles ?? [])];
  for (const placement of map.objects ?? []) {
    const type = Array.isArray(placement) ? placement[0] : placement.type;
    if (vehicleProfiles[type]) placedVehicles.push({ type });
    const damageProfile = (Array.isArray(placement) ? null : placement.damageProfile) ?? mapObjectTypes[type]?.damageProfile;
    if (damageProfile) buildingProfiles.add(damageProfile);
    if (placement.pushProfile) {
      for (const name of Object.values(tractorProfiles[placement.pushProfile].art)) extraAssets.add(name);
    }
  }
  for (const id of buildingProfiles) {
    const profile = damageProfiles[id];
    for (const name of [...Object.values(profile.art), ...Object.values(profile.impactArt ?? {})]) extraAssets.add(name);
  }
  for (const deck of [map.bridge, ...(map.bridges ?? [])]) {
    if (deck?.material) for (const name of bridgeArtwork(deck.material)) extraAssets.add(name);
  }
  for (const name of bridgeArtwork('portable')) extraAssets.add(name);
  for (const profile of Object.values(vehicleProfiles)) {
    if (profile.asset) extraAssets.add(profile.asset);
    if (profile.emptyAsset) extraAssets.add(profile.emptyAsset);
    if (profile.turretAsset) extraAssets.add(profile.turretAsset);
  }
  for (const name of ['barn-flame', 'barn-smoke', 'vehicle-shell-hit', 'vehicle-car-shell-hit', 'vehicle-armor-shell-hit', 'vehicle-shell-debris',
    'vehicle-end-crush', 'vehicle-side-crush', 'vehicle-glass-cracks']) extraAssets.add(name);
  if (checkpointGates.length) extraAssets.add('field-gate-arm');
  if (map.fuelDepot?.storage) extraAssets.add('field-fuel-pipes');
  if (placedVehicles.length) {
    for (const vehicle of placedVehicles) {
      extraAssets.add(vehicleProfiles[vehicle.type]?.asset ?? vehicle.type);
      if (vehicleProfiles[vehicle.type]?.emptyAsset) extraAssets.add(vehicleProfiles[vehicle.type].emptyAsset);
    }
    extraAssets.add('vehicle-crew');
    for (const vehicle of placedVehicles) {
      const turretAsset = vehicleProfiles[vehicle.type]?.turretAsset;
      if (turretAsset) extraAssets.add(turretAsset);
    }
  }
  art = await loadArtwork(extraAssets);
  tankShadows = {
    hull: shadowSprite(art[vehicleProfiles['player-tank'].asset], Math.ceil(vehicleProfiles['player-tank'].hullGeometry.width), 4),
    turret: shadowSprite(art[vehicleProfiles['player-tank'].turretAsset], Math.ceil(vehicleProfiles['player-tank'].turretGeometry.width), 1.5),
  };
  battlefield = composeBattlefield(art, map, verifying && launchParams.get('crossing') === 'diagonal' ? .46 : undefined);
  const interactivePlacements = [...battlefield.placements, ...battlefield.hayBales];
  solidContact = createSolidContact(interactivePlacements, vehicleProfiles['player-tank'].collisionFootprint, map.solidBuildings);
  terrain = createTerrainChunks(battlefield.paintGround);
  if (battlefield.water) bridgeDamage = createBridgeDamage(battlefield.decks, art, battlefield.water, bounds => terrain.refresh(bounds));
  objectDamage = createObjectDamage(battlefield.placements, art, solidContact, bounds => terrain.refresh(bounds));
  tractorInteraction = createTractorInteraction(interactivePlacements, art, solidContact, map, bounds => terrain.refresh(bounds));
  fleet = createVehicleFleet({ props: battlefield.placements, art, pose: tank, contact: solidContact,
    bounds: worldBounds, water: battlefield.water, map, tractorInteraction, objectDamage, refresh: bounds => terrain.refresh(bounds),
    gateIds: new Set(checkpointGates.map(gate => gate.id)),
    onScreen: vehicleOnScreen, evacuationPoint: () => riverTraversal?.recoveryPose(), alliedIds: map.exploration?.alliedVehicles });
  if (map.exploration) {
    rememberedTerrain = createTerrainChunks(battlefield.paintMemoryGround);
    exploration = createExploration(map, battlefield, fleet, tank, resetInput, objectDamage.isStanding, checkpointGates, openVehicleRoster);
    vehicleRoster = createVehicleRoster(fleet, tank, exploration.hasDiscovered, requestRosterTransfer, {
      enhanced: launchParams.get('roster') !== 'classic',
      names: map.exploration.rosterNames ?? {},
      drawSprite: drawRosterSprite,
      drawMap: exploration.drawRosterMap,
      openMap: exploration.openRosterMap,
      locateSide(vehicle) {
        const { prop, submerged } = vehicle;
        if (submerged || !vehicleOnScreen(prop) || exploration.visibilityAt(prop.x, prop.y) !== 'live') return null;
        return worldToScreen(prop.x, prop.y).y >= view.height / 2 ? 'top' : 'bottom';
      },
    });
    recoveryRosterButton.hidden = false;
  }
  if (map.recoveryBay && exploration) {
    vehicleRecovery = createVehicleRecovery({ fleet, pose: tank, bay: map.recoveryBay, contact: solidContact,
      bounds: worldBounds });
  }
  updateCheckpointGates(0);
  configureActiveVehicle();
  await terrain.prime(camera, view);
  await rememberedTerrain?.prime(camera, view);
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
      map: { id: map.id, width: map.width, height: map.height, left: map.left ?? 0, top: map.top ?? 0,
        spawn: map.spawns?.[0] ? { x: map.spawns[0].x, y: map.spawns[0].y } : null },
      terrain: terrain.inspect(),
      rememberedTerrain: rememberedTerrain?.inspect(),
      groundHandling,
      river: riverTraversal?.inspect(),
      simulationTime,
      contactFixture,
      checkpointGates: Object.fromEntries(checkpointGates.map(({ id, height, blocking }) => [id, { height, blocking }])),
      damage: objectDamage.inspect(),
      bridges: bridgeDamage?.inspect(),
      vehicles: fleet.inspect(), vehicleTransfer: fleet.phase, vehicleRepair: fleet.repairStatus, pendingVehicleTransfer: fleet.pending,
      vehicleCrew: fleet.crew,
      vehicleRecovery: vehicleRecovery?.inspect(),
      exploration: exploration?.inspect(),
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
        buildings: placements.filter(prop => prop.type.building).map(({ id, angle }) => ({ id, angle })),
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
