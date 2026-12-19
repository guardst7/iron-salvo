const vehicleProfiles = {
  'field-jeep': { label: 'Army Jeep', integrity: 65, ignition: .4, rates: [187, 66, 235, 346, 2.5], depth: .46 },
  'field-wrecker': { label: 'Light wrecker', integrity: 92, ignition: .38, rates: [145, 58, 175, 289, 1.9], depth: .58 },
  'field-recovery-rig': { label: 'Heavy recovery rig', integrity: 145, ignition: .32, rates: [112, 53, 135, 260, 1.5], depth: .63 },
  'engineer-truck': { label: 'Army engineer truck', integrity: 84, ignition: .38, rates: [142, 56, 165, 294, 1.95], depth: .57 },
  'player-tank': { label: 'Medium tank', armed: true, track: true, integrity: 150, ignition: .28, movement: tuning.tank, water: tuning.tankWater },
  'light-tank': { label: 'Light tank', armed: true, track: true, integrity: 118, ignition: .32, rates: [175, 97, 260, 365, 2.18], depth: .66 },
  'red-tractor': { label: 'Red farm tractor', integrity: 42, ignition: .48, rates: [89, 43, 150, 245, 2.6], depth: .48 },
  'green-tractor': { label: 'Green farm tractor', integrity: 46, ignition: .48, rates: [95, 45, 155, 250, 2.5], depth: .50 },
  'civilian-sedan': { label: 'Maroon civilian sedan', integrity: 54, ignition: .40, rates: [190, 70, 251, 380, 2.75], depth: .33,
    glass: [[.50, .402, .49, .054], [.50, .820, .38, .032]] },
  'civilian-saloon': { label: 'Blue civilian saloon', integrity: 58, ignition: .40, rates: [201, 74, 262, 395, 2.72], depth: .34,
    glass: [[.49, .362, .46, .039], [.50, .812, .36, .041]] },
  'civilian-lorry': { label: 'Civilian cargo truck', integrity: 71, ignition: .37, rates: [151, 61, 183, 305, 2.15], depth: .55,
    glass: [[.50, .207, .45, .028], [.50, .398, .53, .035]] },
  'fuel-truck': { label: 'Army fuel truck', integrity: 82, ignition: .70, rates: [141, 56, 169, 290, 1.92], depth: .54, fuel: true,
    glass: [[.48, .165, .43, .025], [.48, .334, .41, .029]] },
  'maintenance-truck': { label: 'Army maintenance truck', integrity: 88, ignition: .38, rates: [145, 58, 171, 298, 2], depth: .60,
    glass: [[.48, .165, .43, .025]] },
};

const vehicleImpactMinimum = 24;
const vehicleRepairTime = 3.5;
const nearbyBoardingRange = 120;
const boardingTime = .72;
const runningSpeed = 112;
const exitTime = .25;
const vehicleImpactAngle = { front: 0, right: Math.PI / 2, rear: Math.PI, left: -Math.PI / 2 };

function createVehicleFleet({ props, art, pose, contact, bounds, water, tractorInteraction, objectDamage, refresh,
  onScreen, evacuationPoint, gateIds = new Set(), alliedIds = [] }) {
  const initial = { id: 'player-tank', type: { id: 'player-tank' }, image: art.hull, x: pose.x, y: pose.y, angle: pose.heading,
    footprint: tuning.hullFootprint, width: tuning.hull.width, height: tuning.hull.height, anchor: tuning.hull.pivotY };
  const vehicles = new Map();
  const effects = new Set();
  const walkerFootprint = { width: 9, length: 9 };
  const alliedVehicles = new Set(['player-tank', ...alliedIds]);
  let active, offer, transfer, repair, repairOffer, repairMessage, repairMessageTime = 0;
  let transferMessage = '', transferMessageTime = 0;
  const collisionCooldown = new Map();
  let attachedAsLoad = () => false;

  for (const prop of [initial, ...props]) {
    const baseProfile = vehicleProfiles[prop.type.id];
    if (!baseProfile) continue;
    const profile = prop.name ? { ...baseProfile, label: prop.name } : baseProfile;
    const [forward, reverse, acceleration, braking, turn] = profile.rates ?? [];
    const vehicle = { prop, profile, integrity: profile.integrity, marks: [], glass: [], collisionLayer: null,
      fire: null, burst: 0, turret: 0, allied: alliedVehicles.has(prop.id), commandeered: false, submerged: false,
      movement: profile.movement ?? { forward, reverse, acceleration, braking, turn, aim: tuning.tank.aim },
      water: profile.water ?? { ...tuning.tankWater, wadingDepth: profile.depth } };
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

  function detour(starts, ends, clear) {
    const step = 16, margin = 144;
    const points = [...starts, ...ends];
    const left = Math.min(...points.map(p => p.x)) - margin, right = Math.max(...points.map(p => p.x)) + margin;
    const top = Math.min(...points.map(p => p.y)) - margin, bottom = Math.max(...points.map(p => p.y)) + margin;
    const offsets = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => [x, y])).filter(([x, y]) => x || y);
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
    const route = direct ? runRoute([direct.from, direct.to]) : detour(starts, ends, clear);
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
    return { target, x, y, angle, remote, localAction, distance, reason };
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
    const plan = previewTransfer(id, discovered);
    if (!plan || plan.reason) return startTransfer(plan);
    const bank = sourceSubmerged ? evacuationPoint() : null;
    const run = !sourceSubmerged || bank ? planRun(plan.target, plan.remote, bank) : null;
    if (!run) {
      reportTransfer(plan.remote ? 'There is no clear way to run toward that vehicle.' : 'There is no clear route to that vehicle.');
      return false;
    }
    return startRun(plan, run, plan.remote, Boolean(bank));
  }

  function startRun(plan, run, cut, fromBank = false) {
    const walkTime = run ? Math.max(.15, run.route.distance / runningSpeed) : 0;
    return startTransfer({ ...plan, ...run, walkTime, running: true, cut, fromBank,
      duration: (cut ? exitTime : boardingTime) + walkTime });
  }

  function begin() {
    const target = currentOffer();
    if (!target) return false;
    const plan = previewTransfer(target.prop.id, false, true);
    if (!plan || plan.reason) return startTransfer(plan);
    const run = planRun(target, false);
    return run ? startRun(plan, run, false) : startRun(plan, planRun(target, true), true);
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
      const labels = { 'field-workshop-tent': 'workshop tent', 'field-medical-tent': 'medical tent', 'field-canvas-tent': 'canvas tent' };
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
    const { target, x, y, angle, remote, duration, running, blocker, fromBank, sourceWasOperable } = transfer;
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
    if (running && sourceSubmerged && !fromBank) {
      cancelTransfer('The boarding route is blocked.');
      return false;
    }
    const before = transfer.route && crewPosition(transfer.age);
    const after = transfer.route && crewPosition(transfer.age + dt);
    if (running && before) {
      const clear = ignore => before.leg === after.leg ? runnerClear(before, after, blocker, ignore) :
        runnerClear(before, before.leg.to, blocker, ignore) && runnerClear(before.leg.to, after, blocker, ignore);
      if (!clear()) {
        if (clear(gateIds)) transfer.waitingForGate = true;
        else if (transfer.localAction) {
          transfer.cut = true;
          transfer.duration = Math.max(exitTime, transfer.age);
          transfer.route = null;
        }
        else cancelTransfer('The boarding route is blocked.');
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
    if (!vehicle.marks.length && vehicle.integrity) return;
    const { prop } = vehicle;
    const wreck = !vehicle.integrity;
    const size = prop.width * (wreck ? .77 : stage(vehicle) === 'critical' ? .56 : .36);
    for (const { x, y, cause } of vehicle.marks) {
      if (cause !== 'shell') continue;
      const image = art[prop.type.id === 'civilian-lorry' && y > 0 ? 'wood-roof-shell' : 'metal-roof-shell'];
      g.drawImage(image, x - size / 2, y - size / 2, size, size);
    }
    if (wreck && !prop.pushProfile && vehicle.marks.some(mark => mark.cause === 'shell')) {
      const debris = art['metal-roof-rubble-light'];
      g.drawImage(debris, -prop.width * .52, -prop.height * .31, prop.width * 1.04, prop.height * .62);
    }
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

  return { begin, beginRepair, tickTransfer, tickRepair, sync, updateDamage, shell, crash, drawDamagedHull, drawMarks, drawCrew, drawEffects, vehicles,
    previewTransfer, beginTransfer,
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
      stage: stage(vehicle), marks: vehicle.marks.length, impacts: vehicle.marks.map(mark => ({ ...mark })),
      glass: [...vehicle.glass], fire: vehicle.fire, burst: vehicle.burst, occupied: vehicle === active,
      allied: vehicle.allied, commandeered: vehicle.commandeered, submerged: vehicle.submerged })),
  };
}
