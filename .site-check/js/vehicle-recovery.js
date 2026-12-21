const recoveryServiceSeconds = 8;
const minimumTowGap = 7;
const maximumWinchGap = 400;
const towReach = maximumWinchGap + 146;
const towLineLimit = Math.PI / 2 - .12;
const towBarLength = 26;
const winchSpeed = 34;

function createTowConnections() {
  const outgoing = new Map(), incoming = new Map();
  function chain(id) {
    const links = [];
    for (let link = outgoing.get(id); link; link = outgoing.get(link.target.prop.id)) links.push(link);
    return links;
  }
  function problem(rigId, loadId) {
    if (rigId === loadId || chain(loadId).some(link => link.target.prop.id === rigId)) return 'A tow train cannot form a loop.';
    if (outgoing.has(rigId)) return 'That rig already has an outgoing tow bar.';
    if (incoming.has(loadId)) return 'That vehicle already has an incoming tow bar.';
    return '';
  }
  return {
    problem, chain,
    outgoing: id => outgoing.get(id), incoming: id => incoming.get(id),
    links: () => outgoing.values(),
    attach(link) {
      const rigId = link.rig.prop.id, loadId = link.target.prop.id;
      if (problem(rigId, loadId)) return false;
      outgoing.set(rigId, link);
      incoming.set(loadId, link);
      return true;
    },
    detach(id) {
      const link = outgoing.get(id);
      if (!link) return false;
      incoming.delete(link.target.prop.id);
      outgoing.delete(id);
      return true;
    },
  };
}

function createVehicleRecovery({ fleet, pose, bay, contact, bounds }) {
  const connections = createTowConnections();
  const activeId = () => fleet.active.prop.id;
  const activeTow = () => connections.outgoing(activeId());
  const activeChain = () => connections.chain(activeId());
  fleet.setTowBoardingGuard(id => Boolean(connections.incoming(id)));
  let winch, service, message = '', messageTime = 0;
  const panel = document.querySelector('.tow-actions');
  const couplingButton = panel.querySelector('[data-tow-coupling]');
  const serviceButton = panel.querySelector('[data-tow-service]');
  const status = panel.querySelector('[data-tow-status]');
  const serviceReach = 190;

  const forward = (point, heading, distance) => ({
    x: point.x + Math.sin(heading) * distance, y: point.y - Math.cos(heading) * distance,
  });
  const bearing = (from, to) => Math.atan2(to.x - from.x, from.y - to.y);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const directions = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  const location = (point, from = pose) => `${Math.round(distance(from, point))} units ${directions[
    (Math.round(bearing(from, point) / (Math.PI / 4)) + 8) % 8]}`;
  const atVehicle = ({ prop }) => ({ x: prop.x, y: prop.y, heading: prop.angle });
  const rigRear = (at, rig = fleet.active) => forward(at, at.heading, -rig.prop.footprint.length / 2);
  const end = (at, target, sign) => forward(at, at.heading, sign * target.prop.footprint.length / 2);
  const isRecoveryRig = (vehicle = fleet.active) => ['field-recovery-rig', 'field-wrecker'].includes(vehicle.prop.type.id);
  const rigOperational = vehicle => isRecoveryRig(vehicle) && vehicle.integrity > 0 && vehicle.fire === null && !vehicle.submerged;
  const rigReady = () => rigOperational(fleet.active) && !fleet.switching && !connections.incoming(activeId());
  const stopped = () => Math.abs(pose.speed) <= 3;

  function nearbyVehicles() {
    return [...fleet.vehicles.values()].filter(vehicle =>
      vehicle !== fleet.active && !vehicle.prop.driven && distance(pose, vehicle.prop) <= towReach);
  }

  function cableBlocked(hitch, pin, ignore) {
    const start = { ...hitch, heading: 0 };
    const finish = { ...pin, heading: 0 };
    return contact.sweep(start, finish, { width: 3, length: 3 }, { bounds, ignore });
  }

  function nearEndDistance(hitch, target) {
    const at = atVehicle(target);
    return Math.min(distance(hitch, end(at, target, 1)), distance(hitch, end(at, target, -1)));
  }

  function hookup(target) {
    const rig = fleet.active;
    const parked = atVehicle(target);
    const hitch = rigRear(pose);
    const connectionProblem = connections.problem(rig.prop.id, target.prop.id);
    if (connectionProblem) return { reason: connectionProblem };
    if (target.inRecoveryService) return { reason: 'That vehicle is being serviced.' };
    if (target.fire !== null || target.burst) return { reason: 'Wait for the vehicle to stop burning.' };
    if (!fleet.towReady(target.prop.id)) return { reason: 'Wait for the vehicle to stop moving.' };
    if (target.submerged) return { reason: 'That vehicle is submerged.' };
    if (!contact.canOccupy(parked, bounds, target.prop.footprint, target.prop.id)) return { reason: 'The vehicle is obstructed.' };
    if (footprintSeparation(footprintBox(pose.x, pose.y, pose.heading, rig.prop.footprint),
      footprintBox(parked.x, parked.y, parked.heading, target.prop.footprint)) <= 2) {
      return { reason: 'Too close to attach. Pull the rig forward a little.' };
    }
    const hasTail = connections.outgoing(target.prop.id);
    const choices = (hasTail ? [1] : [1, -1]).map(sign => {
      const pin = end(parked, target, sign);
      return { sign, pin, gap: distance(hitch, pin) };
    }).sort((a, b) => a.gap - b.gap);
    for (const { sign, pin, gap } of choices) {
      const pull = bearing(pin, hitch);
      const outward = parked.heading + (sign < 0 ? Math.PI : 0);
      if (Math.abs(wrap(pull - outward)) > towLineLimit || Math.abs(wrap(pull - pose.heading)) > towLineLimit) continue;
      if (gap < minimumTowGap) return { reason: 'Too close to attach. Pull the rig forward a little.' };
      if (gap > maximumWinchGap) return { reason: 'Back the rig closer to get the winch line within reach.' };
      if (cableBlocked(hitch, pin, target.prop.id)) return { reason: 'The tow line is obstructed.' };
      return { rig, target, sign, gap, lineLength: towBarLength };
    }
    return { reason: 'Bring the rear winch toward either end of the vehicle.' };
  }

  function report(text) {
    message = text;
    messageTime = 3;
  }

  function couplingAction() {
    if (!rigReady()) {
      report(isRecoveryRig() ? 'The recovery vehicle must be operational and clear of fire.' :
        'Use the heavy recovery rig or light wrecker to tow.');
      return false;
    }
    if (!stopped()) { report('Stop the rig before changing the hookup.'); return false; }
    if (winch) {
      winch = null;
      report('Winch released.');
      return true;
    }
    if (activeTow()) {
      connections.detach(activeId());
      pose.speed = 0;
      report('Tow detached.');
      return true;
    }
    const hitch = rigRear(pose);
    const candidates = nearbyVehicles().sort((a, b) => nearEndDistance(hitch, a) - nearEndDistance(hitch, b));
    const attempts = candidates.map(hookup);
    const plan = attempts.find(attempt => !attempt.reason);
    if (!plan) { report(attempts[0]?.reason ?? 'No parked vehicle is within tow range.'); return false; }
    pose.speed = 0;
    if (plan.gap > towBarLength + .01) {
      winch = plan;
    } else {
      connections.attach(plan);
      report(`Tow bar attached to ${plan.target.profile.label}.`);
    }
    return true;
  }

  function updateWinch(dt) {
    const { rig, target, sign } = winch;
    const hitch = rigRear(pose, rig);
    const current = atVehicle(target);
    const oldPin = end(current, target, sign);
    const gap = distance(hitch, oldPin);
    const pin = forward(oldPin, bearing(oldPin, hitch), Math.min(winchSpeed * dt, Math.max(0, gap - towBarLength)));
    const outward = bearing(current, pin);
    const shape = target.prop.footprint;
    const heading = outward + (sign < 0 ? Math.PI : 0);
    const next = { ...forward(pin, outward, -shape.length / 2), heading: current.heading + wrap(heading - current.heading) };
    const train = planTrain(target, current, next, false);
    const rigBox = footprintBox(pose.x, pose.y, pose.heading, rig.prop.footprint);
    if (train.reason ||
        contact.sweep(current, next, shape, { bounds, ignore: train.ignore }) ||
        !contact.canOccupy(next, bounds, shape, train.ignore) ||
        cableBlocked(hitch, pin, train.ignore) ||
        train.bodies.some(body => [.5, 1].some(fraction =>
          footprintSeparation(sweptBox(body.current, body.next, body.shape, fraction), rigBox) <= 2))) {
      winch = null;
      report(train.reason ? `Winch stopped. ${train.reason}` : 'Winch stopped. The vehicle or line is blocked.');
      return;
    }
    fleet.moveParkedVehicle(target, next);
    commitTrain(train.plans);
    if (distance(hitch, pin) <= towBarLength + .01) {
      winch = null;
      const plan = hookup(target);
      if (plan.reason || plan.gap > towBarLength + .01) {
        report(plan.reason ?? 'The tow bar is out of reach.');
        return;
      }
      connections.attach(plan);
      report(`Winched in. Tow bar attached to ${target.profile.label}.`);
    }
  }

  function steerLoaded(step, maximumStep, travel) {
    if (travel < 0) return step;
    const tow = activeTow();
    const load = atVehicle(tow.target);
    const hitch = rigRear(pose);
    const pin = end(load, tow.target, tow.sign);
    if (distance(hitch, pin) < tow.lineLength * .65) return step;
    const error = wrap(bearing(pin, hitch) - pose.heading);
    const amount = Math.abs(error);
    const remaining = clamp((towLineLimit - amount) / .72, 0, 1);
    if (step * error < 0) step *= remaining;
    // At the edge, steer toward the line rather than cutting throttle.
    const correction = Math.sign(error) * maximumStep * clamp((amount - .78) / .48, 0, 1);
    return clamp(step + correction, -maximumStep, maximumStep);
  }

  function straightenLoaded(maximumStep) {
    const tow = activeTow();
    const pin = end(atVehicle(tow.target), tow.target, tow.sign);
    const error = wrap(bearing(pin, rigRear(pose)) - pose.heading);
    return clamp(error, -maximumStep, maximumStep);
  }

  function foldedTrailer(hitch, oldPin, oldHitch, current, before, next, sign, span, halfLength) {
    // Roll the existing folded pair together at the limit instead of
    // forcing either hull to straighten or allowing them to intersect.
    const turn = wrap(next.heading - before.heading);
    const pin = forward(hitch, bearing(oldHitch, oldPin) + turn, span);
    const heading = current.heading + turn;
    const outward = heading + (sign < 0 ? Math.PI : 0);
    return { pin, trailer: { ...forward(pin, outward, -halfLength), heading } };
  }

  function sweptBox(from, to, shape, fraction) {
    return footprintBox(from.x + (to.x - from.x) * fraction, from.y + (to.y - from.y) * fraction,
      from.heading + wrap(to.heading - from.heading) * fraction, shape);
  }

  function planLoad(link, before, next, reversing) {
    const { rig, target, sign, lineLength } = link;
    const rigShape = rig.prop.footprint, loadShape = target.prop.footprint;
    const current = atVehicle(target);
    const oldHitch = rigRear(before, rig);
    const hitch = rigRear(next, rig);
    const oldPin = end(current, target, sign);
    // In reverse the bar bears compression, so keep the current pin spacing.
    const span = reversing ? distance(oldHitch, oldPin) : lineLength;
    const travel = distance(before, next);
    const movesLoad = reversing ? travel > .00001 : distance(hitch, oldPin) > span;
    let pin = movesLoad ? forward(hitch, bearing(hitch, oldPin), span) : oldPin;
    const outward = bearing(current, pin);
    const heading = outward + (sign < 0 ? Math.PI : 0);
    let trailer = movesLoad ?
      { ...forward(pin, outward, -loadShape.length / 2), heading: current.heading + wrap(heading - current.heading) } : current;
    const pull = bearing(pin, hitch);
    const clipsPair = Math.abs(wrap(pull - next.heading)) >= Math.PI / 2 ||
      Math.abs(wrap(pull - outward)) >= Math.PI / 2 ||
      [.5, 1].some(fraction => footprintSeparation(sweptBox(before, next, rigShape, fraction),
        sweptBox(current, trailer, loadShape, fraction)) <= 2);
    if (clipsPair) {
      if (!reversing) return { limited: true, reason: 'Steer toward the tow bar to straighten it.' };
      ({ pin, trailer } = foldedTrailer(hitch, oldPin, oldHitch, current, before, next, sign, span, loadShape.length / 2));
    }
    return { link, current, trailer, hitch, pin, folded: reversing && clipsPair };
  }

  function planTrain(lead, before, next, reversing) {
    const chain = connections.chain(lead.prop.id);
    const ignore = new Set([lead.prop.id, ...chain.map(link => link.target.prop.id)]);
    const plans = [];
    const bodies = [{ current: before, next, shape: lead.prop.footprint }];
    for (const link of chain) {
      const leader = bodies[bodies.length - 1];
      const planned = planLoad(link, leader.current, leader.next, reversing);
      if (planned.reason) return planned;
      const { current, trailer, hitch, pin } = planned;
      const shape = link.target.prop.footprint;
      const trailerHit = contact.sweep(current, trailer, shape, { bounds, ignore });
      if (trailerHit || !contact.canOccupy(trailer, bounds, shape, ignore)) {
        return { reason: 'A towed vehicle is blocked. Clear the route or detach.', fixture: trailerHit?.fixture };
      }
      if (cableBlocked(hitch, pin, ignore)) return { reason: 'A tow bar is obstructed.' };
      for (const other of bodies.slice(0, -1)) {
        if ([.5, 1].some(fraction => footprintSeparation(sweptBox(current, trailer, shape, fraction),
          sweptBox(other.current, other.next, other.shape, fraction)) <= 2)) {
          return { limited: true, reason: 'The tow train needs more room to turn.' };
        }
      }
      plans.push(planned);
      bodies.push({ current, next: trailer, shape });
    }
    return { plans, bodies, ignore };
  }

  function commitTrain(plans) {
    for (const { link, current, trailer, folded } of plans) {
      if (current.x !== trailer.x || current.y !== trailer.y || current.heading !== trailer.heading) {
        fleet.moveParkedVehicle(link.target, trailer);
      }
      link.folded = folded;
    }
  }

  function moveLoaded(next, rigHit, reversing) {
    if (rigHit) return { reason: 'The recovery rig is blocked.', fixture: rigHit.fixture };
    const train = planTrain(fleet.active, pose, next, reversing);
    if (train.reason) return train;
    commitTrain(train.plans);
    return null;
  }

  function insideBay(target) {
    const { x, y, angle, footprint } = target.prop;
    const box = footprintBox(x, y, angle, footprint);
    const halfX = Math.abs(box.axes[0][0]) * box.halfWidth + Math.abs(box.axes[1][0]) * box.halfLength;
    const halfY = Math.abs(box.axes[0][1]) * box.halfWidth + Math.abs(box.axes[1][1]) * box.halfLength;
    return Math.abs(box.x - bay.x) + halfX <= bay.width / 2 &&
      Math.abs(box.y - bay.y) + halfY <= bay.length / 2;
  }

  function serviceAction() {
    if (winch || !stopped() || fleet.switching) return false;
    const tow = activeTow();
    if (tow) {
      if (connections.outgoing(tow.target.prop.id)) { report('Drop off one vehicle at a time.'); return false; }
      if (!insideBay(tow.target)) { report('Bring the entire vehicle inside the marked bay.'); return false; }
      if (service?.remaining > 0) { report('The service bay is occupied.'); return false; }
      service = { target: tow.target, remaining: recoveryServiceSeconds };
      tow.target.inRecoveryService = true;
      pose.speed = 0;
      connections.detach(activeId());
      messageTime = 0;
      return true;
    }
    if (canRepairActive()) {
      service = { target: fleet.active, remaining: recoveryServiceSeconds, self: true };
      fleet.active.inRecoveryService = true;
      pose.speed = 0;
      messageTime = 0;
      return true;
    }
    if (service && !service.remaining && service.target !== fleet.active && distance(pose, service.target.prop) <= serviceReach) {
      if (fleet.boardServiced(service.target)) return true;
      report('Move to a clear side of the repaired vehicle.');
    }
    return false;
  }

  function activeRepairCandidate() {
    const vehicle = fleet.active;
    return Boolean(!winch && !activeTow() && !fleet.switching && !service?.remaining &&
      vehicle?.integrity > 0 && vehicle.integrity < vehicle.profile.integrity && vehicle.fire === null && insideBay(vehicle));
  }

  function canRepairActive() { return activeRepairCandidate() && stopped(); }

  function update(dt) {
    messageTime = Math.max(0, messageTime - dt);
    const failedConnection = connection => !rigOperational(connection.rig) ||
      connection.target.fire !== null || !fleet.towReady(connection.target.prop.id);
    for (const link of connections.links()) {
      if (!failedConnection(link)) continue;
      connections.detach(link.rig.prop.id);
      report('Recovery interrupted. The towed vehicle has been left in place.');
    }
    if (winch && (winch.rig !== fleet.active || failedConnection(winch))) {
      winch = null;
      report('Recovery interrupted. The towed vehicle has been left in place.');
    }
    if (winch) updateWinch(dt);
    if (service?.remaining > 0) {
      if (service.self && (!stopped() || !insideBay(service.target) || service.target.fire !== null)) {
        service.target.inRecoveryService = false;
        service = null;
        report('Repair interrupted. Stay stopped inside the service bay.');
      } else {
        service.remaining = Math.max(0, service.remaining - dt);
        if (!service.remaining) {
          fleet.restoreRecoveredVehicle(service.target);
          if (service.self) {
            service = null;
            report('Vehicle repaired.');
          }
        }
      }
    }
    if (service?.target === fleet.active && !service.self) service = null;
  }

  function updatePanel() {
    const tow = activeTow();
    const rig = rigReady();
    const nearby = rig && !tow && !winch ? nearbyVehicles() : [];
    const canBoard = !winch && service && !service.remaining && service.target !== fleet.active &&
      distance(pose, service.target.prop) <= serviceReach;
    const repairCandidate = activeRepairCandidate();
    const canRepair = canRepairActive();
    couplingButton.hidden = !rig || (!tow && !winch && !nearby?.length);
    couplingButton.disabled = !stopped();
    const coupling = tow ? 'Detach tow bar' : winch ? 'Release winch' :
      nearby?.some(target => nearEndDistance(rigRear(pose), target) <= towBarLength + .01) ? 'Attach tow bar' : 'Winch in';
    if (couplingButton.textContent !== coupling) couplingButton.textContent = coupling;
    serviceButton.hidden = !tow && !canBoard && !repairCandidate && !(service?.self && service.remaining);
    serviceButton.disabled = !stopped() || Boolean(service?.self ||
      (tow && (!insideBay(tow.target) || connections.outgoing(tow.target.prop.id)))) || fleet.switching;
    const action = tow ? 'Drop off for repair' : repairCandidate || service?.self ? 'Repair vehicle' : 'Board repaired vehicle';
    if (serviceButton.textContent !== action) serviceButton.textContent = action;
    serviceButton.dataset.key = repairCandidate || service?.self ? 'R' : 'Y';
    const text = winch ? 'Winching in. Press T or tap Release winch to stop.' : messageTime ? message : service?.remaining > 0 ?
      `Repairing vehicle · ${Math.ceil(service.remaining)}s` :
      canBoard ? 'Vehicle repaired.' : repairCandidate && !canRepair ? 'Stop inside the service bay to repair.' :
      canRepair ? 'Stopped inside service bay · Repair vehicle' :
      tow ? `${activeChain().length > 1 ? 'Tow train' : 'Load'} to service bay · ${location(bay, tow.target.prop)}` : '';
    status.hidden = !text;
    if (status.textContent !== text) status.textContent = text;
    panel.hidden = !text && couplingButton.hidden && serviceButton.hidden;
  }

  function draw(g) {
    g.save();
    g.translate(bay.x, bay.y);
    g.lineWidth = 3;
    g.strokeStyle = '#d6bb76b8';
    g.setLineDash([13, 8]);
    g.strokeRect(-bay.width / 2, -bay.length / 2, bay.width, bay.length);
    g.setLineDash([]);
    g.fillStyle = '#ebd8a5';
    g.font = 'bold 10px system-ui';
    g.textAlign = 'center';
    g.fillText('SERVICE BAY', 0, bay.length / 2 - 7);
    g.restore();
  }

  function drawConnection(g, connection, bar) {
    const hitch = rigRear(atVehicle(connection.rig), connection.rig);
    const pin = end(atVehicle(connection.target), connection.target, connection.sign);
    g.save();
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(hitch.x, hitch.y);
    g.lineTo(pin.x, pin.y);
    g.strokeStyle = '#21251d';
    g.lineWidth = bar ? 5 : 2;
    g.stroke();
    g.strokeStyle = '#b8a584';
    g.lineWidth = bar ? 2 : 1;
    g.stroke();
    if (bar) {
      for (const joint of [hitch, pin]) {
        g.beginPath();
        g.arc(joint.x, joint.y, 3, 0, Math.PI * 2);
        g.fillStyle = '#625c4a';
        g.fill();
      }
    }
    g.restore();
  }

  function drawTowLine(g) {
    for (const link of connections.links()) drawConnection(g, link, true);
    if (winch) drawConnection(g, winch, false);
  }

  function holdsGate(barrier) {
    const links = winch ? [winch, ...connections.links()] : connections.links();
    for (const link of links) {
      const hitch = rigRear(atVehicle(link.rig), link.rig);
      const pin = end(atVehicle(link.target), link.target, link.sign);
      const bar = footprintBox((hitch.x + pin.x) / 2, (hitch.y + pin.y) / 2, bearing(hitch, pin),
        { width: 4, length: distance(hitch, pin) });
      if (footprintSeparation(barrier, bar) < 4) return true;
    }
    return false;
  }

  function articulation(tow) {
    if (!tow) return null;
    const load = atVehicle(tow.target);
    const pin = end(load, tow.target, tow.sign);
    const pull = bearing(pin, rigRear(pose, tow.rig));
    const outward = load.heading + (tow.sign < 0 ? Math.PI : 0);
    return Math.max(Math.abs(wrap(pull - pose.heading)), Math.abs(wrap(pull - outward)));
  }

  return { couplingAction, serviceAction, canRepairActive, update, updatePanel, moveLoaded, steerLoaded, straightenLoaded, report, draw, drawTowLine, holdsGate,
    get load() { return activeTow()?.target; },
    get loads() {
      if (winch) return [winch.target.prop, ...connections.chain(winch.target.prop.id).map(link => link.target.prop)];
      return activeChain().map(link => link.target.prop);
    },
    ignoredFixtures() {
      return activeTow() ? new Set(activeChain().map(link => link.target.prop.id)) : undefined;
    },
    connectionProblem: connections.problem,
    get winching() { return Boolean(winch); },
    inspect() {
      const tow = activeTow();
      return {
        attached: tow?.target.prop.id ?? null, gap: tow?.gap ?? null, lineLength: tow?.lineLength ?? null, message,
        links: [...connections.links()].map(link => ({ rig: link.rig.prop.id, load: link.target.prop.id })),
        folded: Boolean(tow?.folded), articulation: articulation(tow),
        barSpan: tow ? distance(rigRear(pose, tow.rig), end(atVehicle(tow.target), tow.target, tow.sign)) : null,
        winching: winch?.target.prop.id ?? null,
        winchCableLength: winch ? distance(rigRear(pose, winch.rig), end(atVehicle(winch.target), winch.target, winch.sign)) : null,
        service: service && { target: service.target.prop.id, remaining: service.remaining },
      };
    },
  };
}
