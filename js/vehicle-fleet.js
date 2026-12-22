const vehicleProfileIds = Object.freeze([
  'player-tank', 'light-tank', 'field-jeep', 'field-wrecker', 'field-recovery-rig', 'engineer-truck',
  'red-tractor', 'green-tractor', 'civilian-sedan', 'civilian-saloon', 'civilian-lorry', 'fuel-truck', 'maintenance-truck',
  'ammunition-truck', 'bridgelayer',
]);
const vehicleProfiles = Object.fromEntries(vehicleProfileIds.map(id => [id, null]));
const ammunitionLogistics = createAmmunitionLogistics(ammunitionProfiles);

const vehicleImpactMinimum = 24;
const vehicleRepairTime = 3.5;
const nearbyBoardingRange = 120;
const boardingTime = .72;
const runningSpeed = 112;
const exitTime = .25;
const vehicleImpactAngle = { front: 0, right: Math.PI / 2, rear: Math.PI, left: -Math.PI / 2 };

function createVehicleFleet({ props, art, pose, contact, bounds, water, map, tractorInteraction, objectDamage, refresh,
  onScreen, evacuationPoint, gateIds = new Set(), alliedIds = [] }) {
  const tankDefinition = vehicleProfiles['player-tank'];
  const initial = { id: 'player-tank', type: { id: 'player-tank' }, image: art[tankDefinition.asset], x: pose.x, y: pose.y, angle: pose.heading,
    footprint: tankDefinition.collisionFootprint, width: tankDefinition.hullGeometry.width,
    height: tankDefinition.hullGeometry.height, anchor: tankDefinition.hullGeometry.pivotY };
  const vehicles = new Map();
  const effects = new Set();
  const walkerFootprint = { width: 9, length: 9 };
  const alliedVehicles = new Set(['player-tank', ...alliedIds]);
  let active, offer, transfer, repair, repairOffer, repairMessage, repairMessageTime = 0;
  let transferMessage = '', transferMessageTime = 0;
  const collisionCooldown = new Map();
  let attachedAsLoad = () => false;
  let fuelHose = null;

  for (const prop of [initial, ...props]) {
    const baseProfile = vehicleProfiles[prop.type.id];
    if (!baseProfile) continue;
    const profile = prop.name ? { ...baseProfile, label: prop.name } : baseProfile;
    const vehicle = { prop, profile, integrity: profile.integrity, marks: [], glass: [], collisionLayer: null, collisionMotion: null,
      fire: null, burst: 0, turret: 0, allied: alliedVehicles.has(prop.id), commandeered: false, submerged: false,
      engineFuel: profile.fuelTankCapacityGallons, auxiliaryFuel: profile.auxiliaryFuelCapacityGallons,
      movement: { ...profile.movement, aim: weaponProfiles['tank-cannon'].aimRate },
      mudTraction: terrainProfiles.mud.tuning[profile.mudClass],
      water: profile.water };
    ammunitionLogistics.initialize(vehicle, profile.ammunitionCapacity, profile.ammunitionSupply);
    if (prop.type.id === 'bridgelayer') prop.carriesBridge ??= true;
    vehicles.set(prop.id, vehicle);
  }
  active = vehicles.get(initial.id);
  active.turret = pose.turret;
  active.prop.driven = true;

  function dryPosition(x, y, footprint) {
    return !water?.inChannel(x, y, water.waterWidth + Math.hypot(footprint.width, footprint.length));
  }

  function available(vehicle) {
    return vehicle !== active && !vehicle.prop.driven && vehicle.integrity > 0 && vehicle.fire === null &&
      !vehicle.submerged && !vehicle.inRecoveryService && !attachedAsLoad(vehicle.prop.id) && tractorInteraction.isParked(vehicle.prop.id) &&
      dryPosition(vehicle.prop.x, vehicle.prop.y, vehicle.prop.footprint);
  }

  function doors(prop, heading) {
    const radius = prop.footprint.width / 2 + 8;
    const forward = prop.footprint.length * .16;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    return [-1, 1].map(side => ({ x: prop.x + cos * side * radius + sin * forward,
      y: prop.y + sin * side * radius - cos * forward, heading: 0 }));
  }

  function walkTo(vehicle, maxDistance = 100, ignore) {
    let best;
    for (const from of doors({ ...pose, footprint: active.prop.footprint }, pose.heading)) {
      if (!contact.canOccupy(from, bounds, walkerFootprint, ignore)) continue;
      for (const to of doors(vehicle.prop, vehicle.prop.angle)) {
        const distance = Math.hypot(to.x - from.x, to.y - from.y);
        if (distance > maxDistance || (best && distance >= best.distance)) continue;
        if (!contact.canOccupy(to, bounds, walkerFootprint, ignore) ||
            contact.sweep(from, to, walkerFootprint, { bounds, ignore })) continue;
        best = { from, to, distance };
      }
    }
    return best;
  }

  const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function runRoute(points) {
    let distance = 0;
    const legs = points.slice(1).map((to, i) => {
      const from = points[i];
      const length = distanceBetween(from, to);
      const leg = { from, to, length, start: distance };
      distance += length;
      return leg;
    });
    return { legs, distance };
  }

  function runnerClear(from, to, blocker, ignore) {
    const start = { x: from.x, y: from.y, heading: 0 };
    const end = { x: to.x, y: to.y, heading: 0 };
    if (!contact.canOccupy(end, bounds, walkerFootprint, ignore) ||
        contact.sweep(start, end, walkerFootprint, { bounds, blocker, ignore })) return false;
    if (!water) return true;
    const samples = Math.max(1, Math.ceil(distanceBetween(from, to) / 9));
    for (let i = 0; i <= samples; i++) {
      const x = from.x + (to.x - from.x) * i / samples;
      const y = from.y + (to.y - from.y) * i / samples;
      if (water.depthAt(x, y) && !water.deckAt(x, y)) return false;
    }
    return true;
  }

  function detour(starts, ends, clear, margin) {
    const step = 16;
    const points = [...starts, ...ends];
    const left = Math.min(...points.map(p => p.x)) - margin, right = Math.max(...points.map(p => p.x)) + margin;
    const top = Math.min(...points.map(p => p.y)) - margin, bottom = Math.max(...points.map(p => p.y)) + margin;
    const offsets = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => [x, y]));
    const open = [];
    const costs = new Map();
    const estimate = point => Math.min(...ends.map(end => distanceBetween(point, end)));
    function queue(point, previous, length, id) {
      if (length >= (costs.get(id) ?? Infinity)) return;
      costs.set(id, length);
      open.push({ point, previous, length, id, score: length + estimate(point) });
    }
    for (const [i, start] of starts.entries()) queue(start, null, 0, `door-${i}`);
    while (open.length) {
      open.sort((a, b) => b.score - a.score);
      const node = open.pop();
      if (node.length !== costs.get(node.id)) continue;
      const { point } = node;
      if (node.id === 'destination') {
        const route = [];
        for (let next = node; next; next = next.previous) route.unshift(next.point);
        return runRoute(route);
      }
      for (const end of ends) {
        const length = distanceBetween(point, end);
        if (length <= step * 2 && clear(point, end)) queue(end, node, node.length + length, 'destination');
      }
      for (const [dx, dy] of offsets) {
        const x = Math.round(point.x / step) + dx, y = Math.round(point.y / step) + dy;
        const next = { x: x * step, y: y * step, heading: 0 };
        if (next.x < left || next.x > right || next.y < top || next.y > bottom) continue;
        const id = `${x},${y}`;
        const length = node.length + distanceBetween(point, next);
        if (length < (costs.get(id) ?? Infinity) && clear(point, next)) queue(next, node, length, id);
      }
    }
  }

  function planRun(target, remote, bank) {
    const { x, y, heading } = pose;
    const shape = active.prop.footprint;
    const blocker = footprintBox(x, y, heading, shape);
    // A checkpoint can open during the run. Only ignore its boom when planning.
    const clear = (from, to) => runnerClear(from, to, blocker, gateIds);
    const starts = (bank ? [{ ...bank, heading: 0 }] : doors({ x, y, footprint: shape }, heading))
      .filter(point => clear(point, point));
    if (!starts.length) return null;
    if (remote) {
      const origin = bank ?? pose;
      const direction = Math.atan2(target.prop.y - origin.y, target.prop.x - origin.x);
      const ordered = [...starts].sort((a, b) => distanceBetween(a, target.prop) - distanceBetween(b, target.prop));
      // Use the same short departure for any distance. Try a clear angle if the direct line is blocked.
      for (const length of [72, 48, 28]) {
        for (const turn of [0, -.45, .45, -.85, .85, -1.3, 1.3]) {
          for (const from of ordered) {
            const to = { x: from.x + Math.cos(direction + turn) * length,
              y: from.y + Math.sin(direction + turn) * length, heading: 0 };
            if (clear(from, to)) return { route: runRoute([from, to]), blocker };
          }
        }
      }
      return null;
    }
    const ends = doors(target.prop, target.prop.angle).filter(point => clear(point, point));
    if (!ends.length) return null;
    const direct = starts.flatMap(from => ends.map(to => ({ from, to, distance: distanceBetween(from, to) })))
      .sort((a, b) => a.distance - b.distance).find(({ from, to }) => clear(from, to));
    const route = direct ? runRoute([direct.from, direct.to]) :
      detour(starts, ends, clear, 144) ?? detour(starts, ends, clear, 320);
    return route ? { route, blocker } : null;
  }

  function currentOffer() {
    if (transfer || repair || active.integrity <= 0 || Math.abs(pose.speed) > 5 || !dryPosition(pose.x, pose.y, active.prop.footprint)) return null;
    let closest = nearbyBoardingRange, candidate;
    for (const vehicle of vehicles.values()) {
      const distance = Math.hypot(vehicle.prop.x - pose.x, vehicle.prop.y - pose.y);
      if (distance < closest && available(vehicle)) {
        closest = distance;
        candidate = vehicle;
      }
    }
    return candidate ?? null;
  }

  function targetProblem(target) {
    if (target === active || target.prop.driven) return 'Vehicle is occupied.';
    if (attachedAsLoad(target.prop.id)) return 'Detach its incoming tow bar before boarding.';
    if (!target.integrity) return 'Vehicle is disabled.';
    if (target.inRecoveryService) return 'Vehicle is in the service bay.';
    if (target.fire !== null) return 'Vehicle is burning.';
    const { id, x, y, angle, footprint } = target.prop;
    if (target.submerged || !dryPosition(x, y, footprint)) return 'Vehicle is in the water.';
    if (!tractorInteraction.isParked(id)) return 'Vehicle is moving or tipped.';
    if (!contact.canOccupy({ x, y, heading: angle }, bounds, footprint, id)) return 'Vehicle is blocked.';
    return '';
  }

  function previewTransfer(id, discovered, localAction = false) {
    const target = vehicles.get(id);
    if (!target || (!localAction && (!discovered || !target.allied))) return null;
    const { x, y, angle } = target.prop;
    const distance = Math.hypot(x - pose.x, y - pose.y);
    if (localAction && distance >= nearbyBoardingRange) return null;
    const remote = !localAction && !onScreen(target.prop);
    const reason = targetProblem(target) || (transfer ? 'A transfer is already in progress.' :
      repair ? 'Finish or interrupt the current repair first.' :
      Math.abs(pose.speed) > 5 ? 'Stop your current vehicle first.' : '');
    return { target, x, y, angle, remote, distance, reason };
  }

  function reportTransfer(message) {
    transferMessage = message;
    transferMessageTime = 3.5;
  }

  function startTransfer(plan) {
    if (!plan || plan.reason) {
      if (plan?.reason) reportTransfer(plan.reason);
      return false;
    }
    pose.speed = 0;
    transfer = { ...plan, age: 0, sourceWasOperable: active.integrity > 0 };
    transferMessageTime = 0;
    offer = null;
    return true;
  }

  function beginTransfer(id, discovered, sourceSubmerged = false) {
    return startDriverTransfer(previewTransfer(id, discovered), sourceSubmerged);
  }

  function debugTakeControl(id) {
    const target = vehicles.get(id);
    if (!target) return { ok: false, reason: 'Vehicle not found.' };
    if (target === active) return { ok: true, current: true };
    if (transfer) cancelTransfer('Developer vehicle change.');
    const reason = targetProblem(target);
    if (reason) return { ok: false, reason };
    sync();
    active.prop.driven = false;
    if (!active.submerged) contact.moveFixture(active.prop, active.prop.footprint);
    unbake(target.prop);
    contact.removeFixture(target.prop);
    active = target;
    active.prop.driven = true;
    if (!active.allied) { active.allied = true; active.commandeered = true; }
    Object.assign(pose, { x: active.prop.x, y: active.prop.y, heading: active.prop.angle, turret: active.turret, speed: 0 });
    offer = transfer = null;
    return { ok: true, current: false };
  }

  function debugSwapType(typeId) {
    const profile = vehicleProfiles[typeId];
    if (!profile) return { ok: false, reason: 'Vehicle type not found.' };
    if (transfer) return { ok: false, reason: 'Finish or cancel the vehicle transfer first.' };
    if (active.submerged) return { ok: false, reason: 'Recover the vehicle before swapping its type.' };
    if (active.prop.type.id === typeId) return { ok: true, current: true };
    const example = [...vehicles.values()].find(vehicle => vehicle.prop.type.id === typeId);
    const footprint = profile.collisionFootprint ?? example?.prop.footprint;
    const width = profile.hullGeometry?.width ?? example?.prop.width;
    const height = profile.hullGeometry?.height ?? example?.prop.height;
    const anchor = profile.hullGeometry?.pivotY ?? example?.prop.anchor ?? .5;
    if (!footprint || !Number.isFinite(width) || !Number.isFinite(height)) {
      return { ok: false, reason: `${profile.label} has no configured world dimensions.` };
    }
    sync();
    const prop = active.prop;
    const poseAtCurrentLocation = { x: prop.x, y: prop.y, heading: prop.angle };
    if (!contact.canOccupy(poseAtCurrentLocation, bounds, footprint, prop.id)) {
      return { ok: false, reason: `${profile.label} will not fit at this location.` };
    }
    const oldRadius = Math.hypot(prop.width, prop.height) + terrainGutter;
    prop.type = { id: typeId };
    prop.image = art[profile.asset];
    prop.footprint = footprint;
    prop.width = width;
    prop.height = height;
    prop.anchor = anchor;
    prop.driven = true;
    if (typeId === 'bridgelayer') prop.carriesBridge = true;
    else delete prop.carriesBridge;
    active.profile = profile;
    active.integrity = profile.integrity;
    active.marks = [];
    active.glass = [];
    active.collisionLayer = null;
    active.collisionMotion = null;
    active.fire = null;
    active.burst = 0;
    active.turret = 0;
    active.engineFuel = profile.fuelTankCapacityGallons;
    active.auxiliaryFuel = profile.auxiliaryFuelCapacityGallons;
    active.movement = { ...profile.movement, aim: weaponProfiles['tank-cannon'].aimRate };
    active.mudTraction = terrainProfiles.mud.tuning[profile.mudClass];
    active.water = profile.water;
    active.submerged = false;
    active.commandeered = false;
    pose.turret = 0;
    pose.speed = 0;
    contact.moveFixture(prop, footprint);
    const newRadius = Math.hypot(prop.width, prop.height) + terrainGutter;
    refresh([prop.x - Math.max(oldRadius, newRadius), prop.y - Math.max(oldRadius, newRadius),
      prop.x + Math.max(oldRadius, newRadius), prop.y + Math.max(oldRadius, newRadius)]);
    return { ok: true, current: false };
  }

  function startDriverTransfer(plan, sourceSubmerged = false) {
    if (!plan || plan.reason) return startTransfer(plan);
    const bank = sourceSubmerged ? evacuationPoint() : null;
    let cut = plan.remote;
    let run = null;
    if (!sourceSubmerged || bank) {
      run = planRun(plan.target, cut, bank);
      if (!run && !cut) {
        cut = true;
        run = planRun(plan.target, true, bank);
      }
    }
    cut ||= !run;
    const walkTime = run ? Math.max(.15, run.route.distance / runningSpeed) : 0;
    return startTransfer({ ...plan, ...run, walkTime, running: true, cut, fromBank: Boolean(bank), sourceWasSubmerged: sourceSubmerged,
      duration: (cut ? exitTime : boardingTime) + walkTime });
  }

  function begin() {
    const target = currentOffer();
    return Boolean(target && startDriverTransfer(previewTransfer(target.prop.id, false, true)));
  }

  function boardServiced(vehicle) {
    if (transfer || repair || targetProblem(vehicle) || Math.abs(pose.speed) > 5) return false;
    const maxWalk = 200;
    const route = walkTo(vehicle, maxWalk, gateIds);
    if (!route) return false;
    const walkTime = Math.max(.3, route.distance / 66);
    const { x, y, angle } = vehicle.prop;
    return startTransfer({ target: vehicle, x, y, angle, remote: false, route, maxWalk, walkTime, duration: boardingTime + walkTime });
  }

  function moveParkedVehicle(vehicle, next) {
    const { prop } = vehicle;
    unbake(prop);
    Object.assign(prop, { x: next.x, y: next.y, angle: next.heading });
    contact.moveFixture(prop, prop.footprint);
  }

  function restoreRecoveredVehicle(vehicle) {
    tractorInteraction.restoreTowable(vehicle.prop.id);
    vehicle.inRecoveryService = false;
    vehicle.integrity = vehicle.profile.integrity;
    vehicle.marks.length = vehicle.glass.length = 0;
    vehicle.collisionLayer = null;
    vehicle.fire = null;
    vehicle.burst = 0;
  }

  function cancelTransfer(message = 'Vehicle transfer cancelled.') {
    if (!transfer) return false;
    transfer = null;
    reportTransfer(message);
    return true;
  }

  function canService() {
    return ['maintenance-truck', 'engineer-truck'].includes(active.prop.type.id) && active.integrity > 0 && active.fire === null &&
      !transfer && Math.abs(pose.speed) <= 5 && dryPosition(pose.x, pose.y, active.prop.footprint);
  }

  function needsService(vehicle) {
    return vehicle.integrity < vehicle.profile.integrity && vehicle.fire === null && available(vehicle);
  }

  function findRepair() {
    if (!canService()) return null;
    if (active.prop.type.id === 'engineer-truck') {
      const target = objectDamage.rebuildTarget(pose, active.prop.footprint);
      if (!target) return null;
      const labels = { 'field-workshop-tent': 'workshop tent', 'field-medical-tent': 'medical tent', 'field-canvas-tent': 'canvas tent', 'field-large-tent': 'large tent' };
      return { target, label: labels[target.prop.type.id] ?? target.prop.type.id.replaceAll('-', ' '), structure: true, duration: 6 };
    }
    let best, nearest = 110;
    for (const vehicle of vehicles.values()) {
      const distance = Math.hypot(vehicle.prop.x - pose.x, vehicle.prop.y - pose.y);
      if (distance >= nearest || !needsService(vehicle) || !walkTo(vehicle)) continue;
      best = vehicle;
      nearest = distance;
    }
    return best ? { target: best, label: best.profile.label, structure: false, duration: vehicleRepairTime } : null;
  }

  function beginRepair() {
    if (repair) return false;
    const job = findRepair();
    if (!job) return false;
    const { target } = job;
    pose.speed = 0;
    repair = { ...job, x: target.prop.x, y: target.prop.y, angle: target.prop.angle,
      condition: target.integrity, truckCondition: active.integrity, truckX: pose.x, truckY: pose.y, elapsed: 0 };
    offer = repairOffer = null;
    repairMessageTime = 0;
    return true;
  }

  function tickRepair(dt, interrupted) {
    repairMessageTime = Math.max(0, repairMessageTime - dt);
    if (!repair) {
      repairOffer = interrupted ? null : findRepair();
      return;
    }
    const { target, x, y, angle, condition, truckCondition, structure, duration, label } = repair;
    const eligible = structure ? objectDamage.canRebuild(target, pose, active.prop.footprint) &&
      Math.hypot(pose.x - repair.truckX, pose.y - repair.truckY) < .1 : needsService(target);
    if (interrupted || !canService() || !eligible || target.integrity !== condition ||
        active.integrity !== truckCondition || target.prop.x !== x || target.prop.y !== y || target.prop.angle !== angle) {
      repairMessage = 'Repair interrupted';
    } else {
      repair.elapsed += dt;
      if (repair.elapsed < duration) return;
      if (structure) objectDamage.rebuild(target);
      else {
        target.integrity = target.profile.integrity;
        target.marks.length = target.glass.length = 0;
        target.collisionLayer = null;
      }
      repairMessage = `${structure ? 'Rebuilt' : 'Repaired'} ${label}`;
    }
    repair = null;
    repairMessageTime = 1.8;
  }

  function sync() {
    Object.assign(active.prop, { x: pose.x, y: pose.y, angle: pose.heading });
    active.turret = pose.turret;
  }

  function unbake(prop) {
    if (prop.moving) return;
    prop.moving = true;
    const radius = Math.hypot(prop.width, prop.height) + terrainGutter;
    refresh([prop.x - radius, prop.y - radius, prop.x + radius, prop.y + radius]);
  }

  function tickTransfer(dt, sourceSubmerged) {
    transferMessageTime = Math.max(0, transferMessageTime - dt);
    if (!transfer) {
      offer = currentOffer();
      return false;
    }
    const { target, x, y, angle, remote, duration, running, blocker, sourceWasSubmerged, sourceWasOperable } = transfer;
    const problem = targetProblem(target);
    if (problem) { cancelTransfer(problem); return false; }
    if (target.prop.x !== x || target.prop.y !== y || target.prop.angle !== angle) {
      cancelTransfer('The destination vehicle moved.');
      return false;
    }
    if (sourceWasOperable && !active.integrity) {
      cancelTransfer('Transfer interrupted by vehicle damage.');
      return false;
    }
    transfer.waitingForGate = false;
    if (running && sourceSubmerged && !sourceWasSubmerged) {
      cancelTransfer('Transfer interrupted as the current vehicle sank.');
      return false;
    }
    const before = transfer.route && crewPosition(transfer.age);
    const after = transfer.route && crewPosition(transfer.age + dt);
    if (running && before) {
      const clear = ignore => before.leg === after.leg ? runnerClear(before, after, blocker, ignore) :
        runnerClear(before, before.leg.to, blocker, ignore) && runnerClear(before.leg.to, after, blocker, ignore);
      if (!clear()) {
        if (clear(gateIds)) transfer.waitingForGate = true;
        else {
          transfer.cut = true;
          transfer.duration = Math.max(exitTime, transfer.age);
          transfer.route = null;
        }
        return false;
      }
    } else if (before && gateIds.size && gateIds.has(contact.sweep(before, after, walkerFootprint, { bounds })?.fixture)) {
      transfer.waitingForGate = true;
      return false;
    }
    transfer.age += dt;
    if (transfer.age < duration) return false;
    if (!running && (sourceSubmerged || !walkTo(target, transfer.maxWalk, gateIds))) {
      cancelTransfer('The boarding route is blocked.');
      return false;
    }
    sync();
    active.prop.driven = false;
    active.submerged = Boolean(sourceSubmerged);
    if (!active.submerged) contact.moveFixture(active.prop, active.prop.footprint);
    unbake(target.prop);
    contact.removeFixture(target.prop);
    active = target;
    active.prop.driven = true;
    if (!active.allied && !remote) {
      active.allied = true;
      active.commandeered = true;
    }
    Object.assign(pose, { x: active.prop.x, y: active.prop.y, heading: active.prop.angle, turret: active.turret, speed: 0 });
    offer = transfer = null;
    return true;
  }

  function stage(vehicle) {
    if (!vehicle.integrity) return 'wreck';
    const health = vehicle.integrity / vehicle.profile.integrity;
    return health <= .36 ? 'critical' : health < 1 ? 'damaged' : 'intact';
  }

  function damage(vehicle, amount, mark, ignition) {
    if (!vehicle?.integrity) return;
    const { prop, profile } = vehicle;
    vehicle.integrity = Math.max(0, vehicle.integrity - amount);
    if (mark) {
      const similar = mark.face && vehicle.marks.find(previous => previous.face === mark.face &&
        Math.hypot(previous.x - mark.x, previous.y - mark.y) < prop.width * .36);
      if (similar) similar.severity = Math.min(1, similar.severity + mark.severity * .65);
      else {
        const matching = vehicle.marks.filter(previous => previous.cause === mark.cause);
        if (matching.length >= (mark.face ? 8 : 5)) vehicle.marks.splice(vehicle.marks.indexOf(matching[0]), 1);
        vehicle.marks.push(mark);
      }
      vehicle.collisionLayer = null;
      unbake(prop);
    }
    if (!vehicle.integrity) {
      if (prop.pushProfile) tractorInteraction.wreck(prop.id);
      if (ignition || vehicle.fire !== null) {
        vehicle.burst = profile.fuel ? 3.6 : 1.12;
        vehicle.fire ??= 0;
        effects.add(vehicle);
      }
    } else if (ignition && vehicle.fire === null && Math.random() < profile.ignition) {
      vehicle.fire = 0;
      effects.add(vehicle);
    }
  }

  function updateDamage(dt) {
    if (fuelHose && (fuelHose.time -= dt) <= 0) fuelHose = null;
    for (const [fixture, remaining] of collisionCooldown) {
      if (remaining <= dt) collisionCooldown.delete(fixture);
      else collisionCooldown.set(fixture, remaining - dt);
    }
    for (const vehicle of effects) {
      vehicle.burst = Math.max(0, vehicle.burst - dt);
      if (vehicle.fire !== null) {
        vehicle.fire += dt;
        damage(vehicle, (vehicle.profile.fuel ? 10 : 3) * dt, null, false);
        if (vehicle.fire > (vehicle.profile.fuel ? 18 : 7)) vehicle.fire = null;
      }
      if (vehicle.fire === null && !vehicle.burst) effects.delete(vehicle);
    }
    updatePushedVehicles(dt);
  }

  function updatePushedVehicles(dt) {
    for (const vehicle of vehicles.values()) {
      const motion = vehicle.collisionMotion;
      if (!motion) continue;
      const { prop } = vehicle;
      if (vehicle === active || prop.driven || vehicle.inRecoveryService || attachedAsLoad(prop.id) || vehicle.submerged) {
        vehicle.collisionMotion = null;
        continue;
      }
      const start = { x: prop.x, y: prop.y, heading: prop.angle };
      const target = { x: prop.x + motion.vx * dt, y: prop.y + motion.vy * dt,
        heading: prop.angle + motion.spin * dt };
      const blocked = contact.sweep(start, target, prop.footprint, { bounds, ignore: prop.id });
      const next = blocked?.pose ?? target;
      if (Math.hypot(next.x - prop.x, next.y - prop.y) > .001 || next.heading !== prop.angle) {
        unbake(prop);
        Object.assign(prop, { x: next.x, y: next.y, angle: next.heading });
        contact.moveFixture(prop, prop.footprint);
      }
      if (blocked) {
        motion.vx = motion.vy = motion.spin = 0;
      } else {
        const drag = Math.exp(-dt * (vehicle.profile.track ? 2.2 : vehicle.profile.mud === 'car' ? 4 : 3.2));
        motion.vx *= drag;
        motion.vy *= drag;
        motion.spin *= Math.exp(-dt * 4.5);
      }
      motion.contactAge += dt;
      if (Math.hypot(motion.vx, motion.vy) < .45 && Math.abs(motion.spin) < .02) vehicle.collisionMotion = null;
    }
  }

  function push(hit, speed, dt, driverFootprint, driverProfile) {
    const target = vehicles.get(hit?.fixture);
    if (!target || target === active || target.prop.driven || target.prop.pushProfile ||
        target.inRecoveryService || attachedAsLoad(target.prop.id) || !hit.normal || !dt) return null;
    let [nx, ny] = hit.normal;
    const rx = target.prop.x - hit.pose.x, ry = target.prop.y - hit.pose.y;
    if (nx * rx + ny * ry < 0) { nx = -nx; ny = -ny; }
    const sourceVx = Math.sin(hit.pose.heading) * speed;
    const sourceVy = -Math.cos(hit.pose.heading) * speed;
    const motion = target.collisionMotion ?? { vx: 0, vy: 0, spin: 0, sourceId: '', contactAge: Infinity };
    const closing = sourceVx * nx + sourceVy * ny - motion.vx * nx - motion.vy * ny;
    if (closing <= .05) return { yielded: false, sourceSpeed: speed };
    const response = vehicleCollisionResponse(driverProfile, target.profile);
    const newImpact = motion.sourceId !== active.prop.id || motion.contactAge > .22;
    let sourceSpeed = speed;
    if (newImpact) {
      // A low-speed vehicle collision is treated as inelastic: the normal
      // momentum is shared according to the two vehicles' masses.
      const alignment = Math.sin(hit.pose.heading) * nx - Math.cos(hit.pose.heading) * ny;
      const targetDelta = closing * response.driverShare;
      motion.vx += nx * targetDelta;
      motion.vy += ny * targetDelta;
      if (Math.abs(alignment) > .05) sourceSpeed -= (closing * response.targetShare) / alignment;
      const contactX = hit.point?.x ?? target.prop.x;
      const contactY = hit.point?.y ?? target.prop.y;
      const lever = ((contactX - target.prop.x) * ny - (contactY - target.prop.y) * nx) /
        Math.max(1, target.prop.width / 2);
      motion.spin += Math.max(-1.1, Math.min(1.1, lever * closing * response.driverShare / 85));
      motion.sourceId = active.prop.id;
    } else {
      // Engine power controls continued pushing after the impact has transferred
      // momentum; it does not create a second impact impulse every frame.
      const engineSpeed = response.engineAcceleration * dt;
      motion.vx += nx * engineSpeed;
      motion.vy += ny * engineSpeed;
    }
    motion.contactAge = 0;
    target.collisionMotion = motion;
    const start = { x: target.prop.x, y: target.prop.y, heading: target.prop.angle };
    const next = { x: start.x + motion.vx * dt, y: start.y + motion.vy * dt,
      heading: start.heading + motion.spin * dt };
    const obstruction = contact.sweep(start, next, target.prop.footprint, { bounds, ignore: target.prop.id });
    const reachable = obstruction?.pose ?? next;
    const canMove = Math.hypot(reachable.x - start.x, reachable.y - start.y) > .001 || reachable.heading !== start.heading;
    return { yielded: canMove, sourceSpeed };
  }

  function localPoint(point, x, y, heading) {
    const dx = point.x - x, dy = point.y - y;
    const cos = Math.cos(heading), sin = Math.sin(heading);
    return { x: dx * cos + dy * sin, y: dy * cos - dx * sin };
  }

  function shell(hit) {
    const vehicle = vehicles.get(hit.fixture);
    if (!vehicle?.integrity) return;
    const { prop } = vehicle;
    const { x, y } = localPoint(hit, prop.x, prop.y, prop.angle);
    damage(vehicle, 26, { cause: 'shell', x: clamp(x, -prop.width * .34, prop.width * .34),
      y: clamp(y, -prop.height * .39, prop.height * .39) }, true);
  }

  function dent(vehicle, point, location, force, amount) {
    if (!vehicle?.integrity) return;
    const { prop } = vehicle;
    const { x, y } = localPoint(point, location.x, location.y, location.heading);
    const { width, length, offsetX = 0, offsetY = 0 } = prop.footprint;
    const side = Math.abs(x - offsetX) / width > Math.abs(y - offsetY) / length + .025;
    const face = side ? (x < offsetX ? 'left' : 'right') : (y < offsetY ? 'front' : 'rear');
    const severity = clamp(.24 + (force - vehicleImpactMinimum) / 115, .24, 1) * (vehicle.profile.track ? .58 : 1);
    const top = -prop.height * prop.anchor, bottom = top + prop.height;
    const mark = { cause: 'collision', face, severity,
      x: side ? Math.sign(x) * prop.width * .36 : clamp(x, -prop.width * .36, prop.width * .36),
      y: side ? clamp(y, top + prop.height * .16, bottom - prop.height * .16) :
        (face === 'front' ? top + prop.height * .095 : bottom - prop.height * .095) };
    if (force >= 38 && vehicle.profile.glass?.length) {
      const panes = vehicle.profile.glass;
      let index = 0;
      for (let i = 1; i < panes.length; i++) {
        if (Math.abs(top + panes[i][1] * prop.height - y) < Math.abs(top + panes[index][1] * prop.height - y)) index = i;
      }
      if (face !== 'rear' || panes[index][1] > .65) {
        if (!side || Math.abs(top + panes[index][1] * prop.height - y) < prop.height * .22) {
          vehicle.glass[index] = Math.min(1, (vehicle.glass[index] ?? 0) + severity);
        }
      }
    }
    damage(vehicle, amount, mark, false);
  }

  function crash(hit, speed, yielded) {
    if (!hit?.point || collisionCooldown.has(hit.fixture)) return;
    const [nx, ny] = hit.normal;
    const force = Math.abs((nx * Math.sin(hit.pose.heading) - ny * Math.cos(hit.pose.heading)) * speed);
    if (force < vehicleImpactMinimum) return;
    collisionCooldown.set(hit.fixture, .5);
    const target = vehicles.get(hit.fixture);
    if (target) dent(target, hit.point, hit.vehiclePose, force, Math.min(24, (force - 16) * (yielded ? .14 : .23)));
    const resistance = (force - 18) * (active.profile.track ? .08 : .24) * (yielded ? .28 : 1);
    if (resistance >= 1.5) dent(active, hit.point, hit.pose, force, Math.min(22, resistance));
  }

  function drawDamagedHull(g, vehicle) {
    const { prop, marks, glass } = vehicle;
    if (!marks.some(mark => mark.face)) return false;
    if (vehicle.collisionLayer?.image !== prop.image) {
      const canvas = document.createElement('canvas');
      const scale = 3;
      canvas.width = Math.ceil(prop.width * scale);
      canvas.height = Math.ceil(prop.height * scale);
      const layer = canvas.getContext('2d');
      const left = -prop.width / 2, top = -prop.height * prop.anchor;
      layer.scale(scale, scale);
      layer.translate(-left, -top);
      function fold({ face, x, y, severity }, cutEdge = false) {
        if (!face || (cutEdge && (severity < .65 || vehicle.profile.track))) return;
        const side = face === 'left' || face === 'right';
        const width = prop.width * (side ? .71 + severity * .71 : .57 + severity * .48);
        const height = width * (side ? .33 : .42);
        layer.save();
        layer.translate(x, y);
        layer.rotate(vehicleImpactAngle[face]);
        const edgeOffset = (side ? prop.width * .14 : prop.height * .095) + height * (.55 - severity * .29);
        layer.globalAlpha = cutEdge ? .88 : .40 + severity * .48;
        layer.drawImage(art[side ? 'vehicle-side-crush' : 'vehicle-end-crush'],
          -width / 2, -height / 2 - (cutEdge ? edgeOffset : 0), width, height);
        layer.restore();
      }
      for (const mark of marks) fold(mark);
      glass.forEach((severity, i) => {
        const [cx, cy, w, h] = vehicle.profile.glass[i];
        const width = w * prop.width, height = h * prop.height;
        const x = left + cx * prop.width - width / 2, y = top + cy * prop.height - height / 2;
        const spread = Math.min(1, .31 + severity * .69);
        layer.globalAlpha = .48 + severity * .40;
        layer.drawImage(art['vehicle-glass-cracks'], x + (1 - spread) * width / 2, y, width * spread, height);
      });
      layer.globalAlpha = 1;
      layer.globalCompositeOperation = 'destination-in';
      layer.drawImage(prop.image, left, top, prop.width, prop.height);
      layer.globalCompositeOperation = 'destination-over';
      layer.drawImage(prop.image, left, top, prop.width, prop.height);
      layer.globalCompositeOperation = 'destination-out';
      for (const mark of marks) fold(mark, true);
      vehicle.collisionLayer = { image: prop.image, canvas };
    }
    g.drawImage(vehicle.collisionLayer.canvas, -prop.width / 2, -prop.height * prop.anchor,
      prop.width, prop.height);
    return true;
  }

  function drawMarks(g, vehicle) {
    const hits = vehicle.marks.filter(mark => mark.cause === 'shell');
    if (!hits.length) return;
    const { prop } = vehicle;
    function drawDecal(image, { x, y }, width) {
      const height = width * image.height / image.width;
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(y, x));
      g.drawImage(image, -width / 2, -height / 2, width, height);
      g.restore();
    }

    g.save();
    g.globalAlpha *= .86;
    if (!vehicle.integrity) {
      g.filter = 'saturate(.62) brightness(.70)';
      if (!prop.pushProfile) drawDecal(art['vehicle-shell-debris'], hits.at(-1), prop.width * .32);
    }
    // Keep shell impacts easy to read on narrow cars at normal gameplay zoom.
    // Cap the size on larger hulls so the marks stay localized.
    const carHit = vehicle.profile.mud === 'car';
    const hitWidth = Math.min(prop.width * (carHit ? .55 : .48), carHit ? 24 : 34);
    const image = art[carHit ? 'vehicle-car-shell-hit' : 'vehicle-armor-shell-hit'];
    const hitHeight = hitWidth * image.height / image.width;
    for (const hit of hits) {
      const position = {
        x: clamp(hit.x, -prop.width / 2 + hitWidth / 2, prop.width / 2 - hitWidth / 2),
        y: clamp(hit.y, -prop.height * prop.anchor + hitHeight / 2,
          prop.height * (1 - prop.anchor) - hitHeight / 2),
      };
      drawDecal(image, position, hitWidth);
    }
    g.restore();
  }

  function crewPosition(age) {
    const { route, walkTime } = transfer;
    const fraction = clamp((age - exitTime) / walkTime, 0, 1);
    const distance = fraction * route.distance;
    const leg = route.legs?.find(leg => distance < leg.start + leg.length) ?? route.legs?.at(-1);
    const { from, to } = leg ?? route;
    const progress = leg?.length ? clamp((distance - leg.start) / leg.length, 0, 1) : fraction;
    return { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress,
      heading: Math.atan2(to.x - from.x, from.y - to.y), leg };
  }

  function visibleCrew() {
    if (!transfer?.route || transfer.age < .15 || transfer.age > exitTime + transfer.walkTime + .14) return null;
    return crewPosition(transfer.age);
  }

  function drawCrew(g) {
    const crew = visibleCrew();
    if (!crew || !art['vehicle-crew']) return;
    const { age, running } = transfer;
    g.save();
    const stride = Math.sin(age * (running ? 38 : 28));
    g.translate(crew.x, crew.y);
    g.rotate(crew.heading + stride * .09);
    g.drawImage(art['vehicle-crew'], -5, -9, 10, 18);
    g.restore();
  }

  function drawEffects(g, [left, top, right, bottom]) {
    if (fuelHose) {
      g.save(); g.strokeStyle = '#27231b'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(fuelHose.from.x, fuelHose.from.y);
      g.bezierCurveTo(fuelHose.from.x, fuelHose.from.y + 28, fuelHose.to.x, fuelHose.to.y + 28, fuelHose.to.x, fuelHose.to.y);
      g.stroke(); g.restore();
    }
    for (const vehicle of effects) {
      const { prop, profile, fire, burst } = vehicle;
      if (prop.x < left - 180 || prop.x > right + 180 || prop.y < top - 180 || prop.y > bottom + 180) continue;
      if (fire !== null) {
        drawDamageFire(g, art['barn-flame'], art['barn-smoke'], { x: prop.x, y: prop.y, age: fire }, .84, profile.fuel ? 1.6 : .85);
      }
      if (!burst) continue;
      const age = (profile.fuel ? 3.6 : 1.12) - burst;
      g.save();
      g.translate(prop.x, prop.y);
      if (profile.fuel && age < .55) {
        const radius = 28 + 239 * age;
        const glow = g.createRadialGradient(0, 0, 1, 0, 0, radius);
        glow.addColorStop(0, '#fff4ce');
        glow.addColorStop(.24, '#ffd35f');
        glow.addColorStop(.55, '#ed731f90');
        glow.addColorStop(1, '#ca4b0c00');
        g.globalAlpha = 1 - age / .55;
        g.fillStyle = glow;
        g.fillRect(-radius, -radius, radius * 2, radius * 2);
        const wave = 23 + 208 * age;
        g.beginPath();
        g.ellipse(0, 0, wave, wave * .83, prop.angle, 0, Math.PI * 2);
        g.lineWidth = 2 + 8 * age;
        g.strokeStyle = '#f4c882';
        g.globalAlpha = .46 * (1 - age / .55);
        g.stroke();
        const flash = Math.sin(age / .55 * Math.PI);
        g.globalAlpha = flash * .86;
        for (let i = 0; i < 5; i++) {
          const direction = prop.angle + i * Math.PI * .4;
          const drift = 10 + age * 128;
          const diameter = 47 + age * 147;
          g.drawImage(art['barn-flame'], Math.cos(direction) * drift - diameter / 2,
            Math.sin(direction) * drift - diameter / 2, diameter, diameter);
        }
      }
      if (age < (profile.fuel ? .6 : .36)) {
        const width = profile.fuel ? 50 + age * 320 : 28 + age * 115;
        g.globalAlpha = Math.max(0, 1 - age / (profile.fuel ? .6 : .36));
        g.drawImage(art['barn-flame'], -width / 2, -width / 2, width, width);
      }
      const columns = profile.fuel ? 7 : 3;
      for (let i = 0; i < columns; i++) {
        const elapsed = age - i * .065;
        if (elapsed < 0) continue;
        const angle = i * 2.4;
        const radius = Math.min(1.45, elapsed) * (profile.fuel ? 36 : 15);
        const size = (profile.fuel ? 37 : 20) + elapsed * (profile.fuel ? 37 : 24);
        g.globalAlpha = Math.min(.7, burst * .45);
        g.drawImage(art['barn-smoke'], Math.cos(angle) * radius - size / 2,
          Math.sin(angle) * radius - elapsed * 22 - size / 2, size, size);
      }
      g.restore();
    }
  }

  function consumeFrom(vehicle, distanceUnits, mpg) {
    if (!vehicle || !(distanceUnits > 0) || !(mpg > 0)) return 0;
    const before = vehicle.engineFuel;
    vehicle.engineFuel = Math.max(0, before - distanceUnits / (6.2 * 5280) / mpg *
      window.fuelConsumptionMultiplier * vehicle.profile.fuelConsumptionMultiplier);
    return before - vehicle.engineFuel;
  }

  function consumeFuel(distanceUnits, mpg) { return consumeFrom(active, distanceUnits, mpg); }
  function consumeFuelForTest(id, distanceUnits, mpg) { return consumeFrom(vehicles.get(id), distanceUnits, mpg); }

  function refuelSelf(dt) {
    if (!active || active.profile.auxiliaryFuelCapacityGallons <= 0 || active.auxiliaryFuel <= 0) return 0;
    const moved = Math.min(active.auxiliaryFuel, active.profile.fuelTransferRateGPM * dt / 60,
      active.profile.fuelTankCapacityGallons - active.engineFuel);
    if (moved > 0) { active.auxiliaryFuel -= moved; active.engineFuel += moved; }
    return moved;
  }

  function transferFuel(targetId, tank, dt) {
    const target = vehicles.get(targetId);
    if (!target || target === active || active.profile.auxiliaryFuelCapacityGallons <= 0 || active.auxiliaryFuel <= 0 ||
        Math.abs(pose.speed) > 0.1 || Math.hypot(target.collisionMotion?.vx ?? 0, target.collisionMotion?.vy ?? 0) > .1 ||
        Math.abs(target.prop.speed ?? 0) > 0.1 || target.integrity <= 0) return 0;
    if (tank === 'auxiliary' && (!target.profile.allowAuxiliaryRefillFromVehicles || target.profile.auxiliaryFuelCapacityGallons <= 0)) return 0;
    const clearance = Math.hypot(pose.x - target.prop.x, pose.y - target.prop.y) -
      Math.hypot(active.prop.footprint.width, active.prop.footprint.length) / 2 -
      Math.hypot(target.prop.footprint.width, target.prop.footprint.length) / 2;
    if (clearance > active.profile.fuelTransferReachFeet * 6.2) return 0;
    const capacity = tank === 'auxiliary' ? target.profile.auxiliaryFuelCapacityGallons : target.profile.fuelTankCapacityGallons;
    const key = tank === 'auxiliary' ? 'auxiliaryFuel' : 'engineFuel';
    const moved = Math.min(active.auxiliaryFuel, active.profile.fuelTransferRateGPM * dt / 60, capacity - target[key]);
    if (moved > 0) {
      active.auxiliaryFuel -= moved; target[key] += moved;
      if (active.prop.type.id === 'fuel-truck') fuelHose = { from: { x: pose.x, y: pose.y }, to: { x: target.prop.x, y: target.prop.y }, time: .8 };
    }
    return moved;
  }

  function nearestFuelTarget() {
    let best = null, gap = Infinity;
    for (const target of vehicles.values()) {
      if (target === active || target.integrity <= 0 || target.fire !== null) continue;
      const edge = Math.hypot(pose.x - target.prop.x, pose.y - target.prop.y) -
        Math.hypot(active.prop.footprint.width, active.prop.footprint.length) / 2 -
        Math.hypot(target.prop.footprint.width, target.prop.footprint.length) / 2;
      if (edge < gap && edge <= active.profile.fuelTransferReachFeet * 6.2) { gap = edge; best = target; }
    }
    return best?.prop.id ?? null;
  }

  function depotRefuel(dt, auxiliary = false) {
    const bay = map.fuelDepot?.bay;
    if (!bay || Math.abs(pose.speed) > .1 || Math.abs(pose.x - bay.x) > bay.width / 2 ||
        Math.abs(pose.y - bay.y) > bay.length / 2) return 0;
    const key = auxiliary ? 'auxiliaryFuel' : 'engineFuel';
    const capacity = auxiliary ? active.profile.auxiliaryFuelCapacityGallons : active.profile.fuelTankCapacityGallons;
    const amount = Math.min(capacity - active[key], 120 * dt / 60);
    if (amount > 0) {
      active[key] += amount;
      fuelHose = { from: { ...map.fuelDepot.pump }, to: { x: pose.x, y: pose.y }, time: .8 };
    }
    return amount;
  }

  function consumeAmmunition(vehicle, rounds) {
    const weapon = weaponProfiles[vehicle?.profile?.weaponId];
    return weapon ? ammunitionLogistics.consume(vehicle, weapon.ammunitionType, rounds ?? weapon.roundsPerShot) : false;
  }

  function ammunitionVehicleReady(vehicle) {
    return vehicle.integrity > 0 && vehicle.fire === null && !vehicle.submerged && !vehicle.inRecoveryService &&
      Math.abs(vehicle.prop.speed ?? 0) <= .1 &&
      Math.hypot(vehicle.collisionMotion?.vx ?? 0, vehicle.collisionMotion?.vy ?? 0) <= .1;
  }

  function inArmoryBay() {
    const bay = map.armoryDepot?.bay;
    return Boolean(bay && Math.abs(pose.x - bay.x) <= bay.width / 2 && Math.abs(pose.y - bay.y) <= bay.length / 2);
  }

  function ammunitionGap(target) {
    return footprintSeparation(footprintBox(pose.x, pose.y, pose.heading, active.prop.footprint),
      footprintBox(target.prop.x, target.prop.y, target.prop.angle, target.prop.footprint));
  }

  function fieldAmmunitionLoads(target, gap) {
    return Object.keys(active.ammunitionSupply).filter(id => active.ammunitionSupply[id] > 0 &&
      target.ammunition[id] < target.ammunitionCapacity[id] &&
      gap <= (active.profile.ammunitionTransferReachFeet ?? ammunitionProfiles[id].transferReachFeet) * 6.2);
  }

  function depotAmmunitionLoads(vehicle) {
    const needed = (capacity, inventory, supply) => Object.keys(capacity)
      .filter(id => inventory[id] < capacity[id]).map(id => ({ id, supply, credit: 0 }));
    return [...needed(vehicle.ammunitionCapacity, vehicle.ammunition, false),
      ...needed(vehicle.ammunitionSupplyCapacity, vehicle.ammunitionSupply, true)];
  }

  function beginAmmunitionResupply() {
    if (transfer || Math.abs(pose.speed) > .1 || !ammunitionVehicleReady(active)) {
      return { reason: 'Stop and use an operable vehicle.' };
    }
    if (inArmoryBay()) {
      const loads = depotAmmunitionLoads(active);
      return loads.length ? { action: { source: active, target: active, depot: true, loads, moved: 0 } } :
        { reason: 'No compatible ammunition needed.' };
    }
    if (!Object.keys(active.ammunitionSupplyCapacity).length) return { reason: 'Move into the Armory Depot bay.' };
    let action;
    let distance = Infinity;
    for (const candidate of vehicles.values()) {
      if (candidate === active || !ammunitionVehicleReady(candidate)) continue;
      const gap = ammunitionGap(candidate);
      if (gap >= distance) continue;
      const loads = fieldAmmunitionLoads(candidate, gap).map(id => ({ id, credit: 0 }));
      if (!loads.length) continue;
      action = { source: active, target: candidate, depot: false, loads, moved: 0 };
      distance = gap;
    }
    return action ? { action } : { reason: 'No stopped vehicle in range can use the available stock.' };
  }

  function tickAmmunitionResupply(action, dt) {
    if (transfer || action.source !== active || Math.abs(pose.speed) > .1 || !ammunitionVehicleReady(active) ||
        (action.depot ? !inArmoryBay() : !ammunitionVehicleReady(action.target))) {
      return 'Ammunition resupply interrupted.';
    }
    const gap = action.depot ? 0 : ammunitionGap(action.target);
    if (!action.depot && action.loads.some(({ id }) =>
      gap > (active.profile.ammunitionTransferReachFeet ?? ammunitionProfiles[id].transferReachFeet) * 6.2)) {
      return 'Ammunition resupply interrupted.';
    }
    for (const load of action.loads) {
      const profile = ammunitionProfiles[load.id];
      const rate = action.depot ? profile.depotRateRoundsPerSecond :
        (active.profile.ammunitionTransferRateRoundsPerSecond ?? profile.transferRateRoundsPerSecond);
      load.credit += rate * dt;
      const rounds = Math.floor(load.credit + 1e-9);
      if (!rounds) continue;
      load.credit = Math.max(0, load.credit - rounds);
      action.moved += action.depot ? ammunitionLogistics.refill(active, load.id, rounds, load.supply) :
        ammunitionLogistics.transfer(active, action.target, load.id, rounds);
    }
    if (action.depot ? depotAmmunitionLoads(active).length : fieldAmmunitionLoads(action.target, gap).length) return '';
    const amount = `${action.moved} ${action.moved === 1 ? 'round' : 'rounds'}`;
    return action.depot ? `Armory supplied ${amount}.` : `Transferred ${amount} to ${action.target.profile.label}.`;
  }

  return { begin, beginRepair, tickTransfer, tickRepair, sync, updateDamage, push, shell, crash, drawDamagedHull, drawMarks, drawCrew, drawEffects, vehicles, consumeFuel, consumeFuelForTest, refuelSelf, transferFuel, nearestFuelTarget, depotRefuel, consumeAmmunition, beginAmmunitionResupply, tickAmmunitionResupply,
    previewTransfer, beginTransfer, debugTakeControl, debugSwapType,
    debugVehicleTypes: () => vehicleProfileIds.map(id => ({ id, label: vehicleProfiles[id].label })),
    boardServiced, moveParkedVehicle, restoreRecoveredVehicle, towReady: tractorInteraction.towReady,
    setTowBoardingGuard: guard => { attachedAsLoad = guard; },
    cancelTransfer, reportTransfer,
    get active() { return active; }, get switching() { return Boolean(transfer); }, get offer() { return offer?.profile.label; },
    get offerCommandeer() { return offer && !offer.allied; },
    get pending() { return transfer && { id: transfer.target.prop.id, remote: transfer.remote }; },
    get cutOnTransfer() { return transfer && (!transfer.running || transfer.cut); },
    get transferCrewPosition() { return transfer?.route && crewPosition(transfer.age); },
    get crew() {
      const crew = visibleCrew();
      return crew && { x: crew.x, y: crew.y, heading: crew.heading };
    },
    get followCrew() {
      return transfer?.route && transfer.running && (!transfer.cut || transfer.fromBank) ? crewPosition(transfer.age) : null;
    },
    get repairOffer() { return repairOffer?.label; },
    get repairStatus() {
      if (repair) return `${repair.structure ? 'Rebuilding' : 'Repairing'} ${repair.label} · ${Math.ceil(repair.duration - repair.elapsed)}s`;
      return repairMessageTime ? repairMessage : '';
    },
    get phase() {
      if (!transfer) return transferMessageTime ? transferMessage : '';
      if (transfer.waitingForGate) return 'Waiting for the gate to open…';
      if (transfer.age < exitTime && !transfer.fromBank) return 'Exiting vehicle…';
      const sinceWalk = transfer.age - exitTime - transfer.walkTime;
      if (sinceWalk < 0) return transfer.running ? `Running toward ${transfer.target.profile.label}…` : 'Walking to vehicle…';
      return sinceWalk < .19 ? 'Entering vehicle…' : 'Starting engine…';
    },
    get parkedTank() { return active.prop === initial ? null : initial; },
    get speedMultiplier() { return stage(active) === 'critical' ? .57 : 1; },
    get projectileTarget() { return active.integrity > 0 ? { id: active.prop.id, active: () => true,
      ...footprintBox(pose.x, pose.y, pose.heading, active.prop.footprint) } : null; },
    inspect: () => Array.from(vehicles.values(), vehicle => ({ id: vehicle.prop.id, type: vehicle.prop.type.id,
      x: vehicle.prop.x, y: vehicle.prop.y, heading: vehicle.prop.angle, integrity: vehicle.integrity,
      massLb: vehicle.profile.massLb, horsepower: vehicle.profile.horsepower,
      collisionVelocity: vehicle.collisionMotion ? { x: vehicle.collisionMotion.vx, y: vehicle.collisionMotion.vy } : null,
      stage: stage(vehicle), marks: vehicle.marks.length, impacts: vehicle.marks.map(mark => ({ ...mark })),
      glass: [...vehicle.glass], fire: vehicle.fire, burst: vehicle.burst, occupied: vehicle === active,
      engineFuel: vehicle.engineFuel, engineFuelCapacity: vehicle.profile.fuelTankCapacityGallons,
      auxiliaryFuel: vehicle.auxiliaryFuel, auxiliaryFuelCapacity: vehicle.profile.auxiliaryFuelCapacityGallons,
      ammunition: { ...vehicle.ammunition }, ammunitionCapacity: { ...vehicle.ammunitionCapacity },
      ammunitionSupply: { ...vehicle.ammunitionSupply }, ammunitionSupplyCapacity: { ...vehicle.ammunitionSupplyCapacity },
      allied: vehicle.allied, commandeered: vehicle.commandeered, submerged: vehicle.submerged })),
  };
}
