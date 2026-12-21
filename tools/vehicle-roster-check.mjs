import assert from 'node:assert/strict';

export async function verifyVehicleRoster({ evaluate, snapshot, until, camera, layout, send, mouse, touch, key, screenshot, launchUrl }) {
  const engineer = 'field-engineer-truck';
  const spare = 'field-engineer-truck-spare';
  const medicalJeep = 'field-post-medical-jeep';
  const target = 'east-bridge-light-tank';
  const civilian = 'west-farm-saloon';
  const original = 'player-tank';
  const initial = await until(async () => (await snapshot())?.exploration && snapshot(), 'River Farms startup');
  const startingRoster = await evaluate(`[...fleet.vehicles.values()]
    .filter(vehicle => vehicle.allied && vehicle !== fleet.active)
    .map(({ prop }) => {
      const plan = fleet.previewTransfer(prop.id, exploration.hasDiscovered(prop.id));
      if (plan && !plan.reason) return { id: prop.id, available: true };
      const box = footprintBox(prop.x, prop.y, prop.angle, prop.footprint);
      const blockers = solidContact.fixtures.filter(fixture => fixture.id !== prop.id)
        .map(fixture => ({ id: fixture.id, separation: footprintSeparation(box, fixture) }))
        .filter(fixture => fixture.separation <= 0);
      return { id: prop.id, available: false, reason: plan?.reason ?? 'Missing from roster', blockers };
    })`);
  const unavailable = startingRoster.filter(vehicle => !vehicle.available);
  assert.deepEqual(unavailable, [], JSON.stringify(unavailable));
  const vehicle = (state, id) => state.vehicles.find(item => item.id === id);
  const active = state => state.vehicles.find(item => item.occupied);
  const samePose = (a, b) => {
    assert.deepEqual([a.x, a.y], [b.x, b.y]);
    assert(Math.abs(a.heading - b.heading) < 1e-8);
  };
  const waitForVehicle = id => until(async () => {
    const state = await snapshot();
    return state && active(state).id === id && state;
  }, `control of ${id}`, 24000);
  const point = selector => evaluate(`(() => {
    const { x, y, width, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  })()`);
  const click = async selector => {
    const { x, y } = await point(selector);
    await mouse('mousePressed', x, y);
    await mouse('mouseReleased', x, y);
  };
  const tap = async selector => {
    await touch('touchStart', [await point(selector)]);
    await touch('touchEnd', []);
  };
  const choose = async (input, id) => {
    const selector = `[data-roster-vehicle="${id}"]`;
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'nearest'})`);
    await input(selector);
  };
  const plan = id => evaluate(`(() => {
    const p = fleet.previewTransfer('${id}', exploration.hasDiscovered('${id}'));
    return p && { remote: p.remote, distance: p.distance, reason: p.reason };
  })()`);
  const waitForCrew = (test, label) => until(async () => {
    const state = await snapshot();
    return state.vehicleCrew && test(state) && state;
  }, label);
  const open = input => input('[data-open-roster]');
  const start = input => input('[data-confirm-transfer]');
  assert(vehicle(initial, 'field-post-recovery-rig').allied);
  assert.equal(await plan(civilian), null);
  assert.equal(await evaluate(`fleet.beginTransfer('${civilian}', true)`), false, 'civilian cannot be taken remotely');
  const nearby = await plan(engineer);
  const distant = await plan(target);
  assert.equal((await plan(medicalJeep)).reason, '');
  const medicalJeepClearance = await evaluate(`(() => {
    const { prop } = fleet.vehicles.get('${medicalJeep}');
    const mess = solidContact.fixtures.find(fixture => fixture.id === 'field-post-mess');
    const clearance = x => footprintSeparation(footprintBox(x, prop.y, prop.angle, prop.footprint), mess);
    return { original: clearance(-3120), parked: clearance(prop.x) };
  })()`);
  assert(medicalJeepClearance.parked > 0);
  assert.equal(nearby.reason, '');
  assert.equal(distant.reason, '');
  assert.equal(nearby.remote, false);
  assert.equal(distant.remote, true);
  await layout(1280, 1000, false);
  await until(async () => (await snapshot()).view.height === 1000, 'taller desktop viewport');
  assert.equal((await plan(spare)).remote, false);
  await layout(414, 860, true);
  await until(async () => (await snapshot()).view.width === 414, 'portrait viewport');
  assert.equal((await plan(spare)).remote, true);
  await layout(1280, 800, false);
  await until(async () => (await snapshot()).view.width === 1280, 'desktop viewport restored');
  assert.equal((await plan(spare)).remote, true);
  await camera('hull');
  assert.equal((await plan(spare)).remote, false);
  await camera('north');
  assert.equal((await plan(spare)).remote, true);
  await evaluate("document.querySelector('[data-fog]').click(); document.querySelector('[data-require-exploration]').click()");
  assert.equal((await snapshot()).exploration.fog, false);
  assert.equal((await plan(engineer)).remote, false);
  assert.equal((await plan(target)).remote, true);

  await click('[data-open-map]');
  const marker = await evaluate(`(() => {
    const map = document.querySelector('#tactical-map');
    const { x, y, width, height } = map.getBoundingClientRect();
    const { prop } = fleet.vehicles.get('${engineer}');
    const scale = Math.min(width, height) / 2420;
    return { x: x + width / 2 + (prop.x-tank.x)*scale, y: y + height / 2 + (prop.y-tank.y)*scale };
  })()`);
  await mouse('mousePressed', marker.x, marker.y);
  await mouse('mouseReleased', marker.x, marker.y);
  await click('[data-map-transfer]');
  assert(await evaluate(`document.querySelector('[data-roster-vehicle="${engineer}"]').getAttribute('aria-pressed') === 'true'`));
  const rosterLabel = id => evaluate(`document.querySelector('[data-roster-vehicle="${id}"]').firstChild.textContent`);
  assert.equal(await rosterLabel(engineer), 'Engineer Truck 1');
  assert.equal(await rosterLabel(spare), 'Engineer Truck 2');
  assert.deepEqual(await Promise.all([1, 2, 3].map(number => rosterLabel(`field-post-pool-tank-${number}`))),
    ['Motor Pool Tank 1', 'Motor Pool Tank 2', 'Motor Pool Tank 3']);
  const preview = () => evaluate(`(() => {
    const sprite = document.querySelector('[data-roster-sprite]');
    const map = document.querySelector('[data-roster-map]');
    const center = map.getContext('2d').getImageData(Math.floor(map.width / 2), Math.floor(map.height / 2), 1, 1).data;
    const pixels = sprite.getContext('2d').getImageData(0, 0, sprite.width, sprite.height).data;
    const painted = pixels.some((value, index) => index % 4 === 3 && value > 100);
    return { sprite: sprite.getAttribute('aria-label'), map: map.getAttribute('aria-label'),
      width: map.clientWidth, height: map.clientHeight,
      painted, pin: Array.from(center), highlight: vehicleRoster.highlighted?.prop.id ?? null };
  })()`);
  const verifyFullMap = async (id, label, input) => {
    const before = await until(async () => {
      const state = await snapshot();
      return Math.hypot(state.camera.x - state.tank.x, state.camera.y - state.tank.y) < .02 && state;
    }, 'camera has settled after the prior transfer');
    await evaluate("document.querySelector('[data-roster-preview]').scrollIntoView({block:'nearest'})");
    await input('[data-roster-preview]');
    const result = await evaluate(`(() => {
      const dialog = document.querySelector('#field-map');
      const canvas = dialog.querySelector('#tactical-map');
      const { width, height, clientWidth:w, clientHeight:h } = canvas;
      const { prop } = fleet.vehicles.get('${id}');
      const scale = Math.min(w / map.width, h / map.height);
      const x = w / 2 + (prop.x - ((map.left ?? 0) + map.width / 2)) * scale;
      const y = h / 2 + (prop.y - ((map.top ?? 0) + map.height / 2)) * scale;
      const ctx = canvas.getContext('2d');
      const ring = ctx.getImageData(Math.round((x + 11) * width / w), Math.round(y * height / h), 1, 1).data;
      return { open: dialog.open, rosterClosed: !document.querySelector('#vehicle-roster').open,
        viewToggle: dialog.querySelector('[data-map-scale]').textContent,
        vehicle: dialog.querySelector('[data-map-vehicle]').textContent,
        ring: Array.from(ring) };
    })()`);
    assert(result.open && result.rosterClosed);
    assert.equal(result.viewToggle, 'Local map');
    assert.equal(result.vehicle, label);
    assert(result.ring[0] > 235 && result.ring[1] > 216 && result.ring[2] > 160, 'selection ring at the full-world map coordinates');
    await screenshot(`roster-full-map-${id}`);
    assert(await evaluate("!document.querySelector('#vehicle-recovery').open"), 'recovery controls do not cover the tactical map');
    await input('[data-map-close]');
    await until(() => evaluate(`document.querySelector('#vehicle-roster').open &&
      document.querySelector('[data-roster-vehicle="${id}"]').getAttribute('aria-pressed') === 'true'`),
    'same roster vehicle is selected after closing the full map');
    const after = await snapshot();
    samePose(before.tank, after.tank);
    assert(Math.hypot(before.camera.x - after.camera.x, before.camera.y - after.camera.y) < .05);
    return result;
  };
  const nearbyPreview = await preview();
  const hasPin = ({ pin }) => pin.every((value, index) => Math.abs(value - [255, 240, 180, 255][index]) <= 2);
  assert.equal(nearbyPreview.sprite, 'Overhead view of Engineer Truck 1');
  assert.equal(nearbyPreview.map, 'Map centered on Engineer Truck 1');
  assert(nearbyPreview.painted);
  assert(hasPin(nearbyPreview));
  assert(nearbyPreview.width > 360 && nearbyPreview.height > 170);
  assert.equal(nearbyPreview.highlight, engineer);
  await screenshot('roster-near');
  const beforeLocate = await snapshot();
  await click('[data-roster-locate]');
  assert(await evaluate("document.querySelector('#vehicle-roster').classList.contains('roster-locate')"));
  const duringLocate = await snapshot();
  samePose(duringLocate.tank, beforeLocate.tank);
  assert(Math.hypot(duringLocate.camera.x - beforeLocate.camera.x, duringLocate.camera.y - beforeLocate.camera.y) < .01);
  await screenshot('roster-field-highlight');
  await click('[data-roster-locate]');
  assert.equal(await evaluate("document.querySelector('#vehicle-roster').classList.contains('roster-locate')"), false);
  assert.equal((await preview()).highlight, engineer);
  await evaluate("solidContact.moveFixture({ id:'crew-detour', x:-2889, y:1304, angle:0 }, { width:24, length:10 })");
  await start(click);
  const local = await waitForCrew(state => state.vehicleCrew.y >= 1300 && state.vehicleCrew.y <= 1308,
    'soldier runs around the obstacle between the two vehicles');
  assert.deepEqual(local.pendingVehicleTransfer, { id: engineer, remote: false });
  assert.equal(active(local).id, original);
  assert(Math.abs(local.vehicleCrew.x - (-2889)) >= 16.5, 'soldier clears the side of the obstruction');
  await screenshot('driver-runs-around-obstacle');
  const boarded = await waitForVehicle(engineer);
  await evaluate("solidContact.removeFixture({ id:'crew-detour' })");
  samePose(vehicle(initial, original), vehicle(boarded, original));
  samePose(vehicle(initial, engineer), vehicle(boarded, engineer));

  await open(click);
  await choose(click, target);
  const distantPreview = await preview();
  assert.equal(distantPreview.sprite, 'Overhead view of East Bridge Light Tank');
  assert.equal(distantPreview.map, 'Map centered on East Bridge Light Tank');
  assert.equal(distantPreview.highlight, null);
  assert(hasPin(distantPreview));
  assert(await evaluate("document.querySelector('[data-roster-locate]').hidden"));
  await screenshot('roster-remote');
  const offScreenFullMap = await verifyFullMap(target, 'East Bridge Light Tank', click);
  await start(click);
  const during = await snapshot();
  assert.deepEqual(during.pendingVehicleTransfer, { id: target, remote: true });
  samePose(vehicle(boarded, engineer), active(during));
  samePose(vehicle(initial, target), vehicle(during, target));
  await until(() => evaluate("!document.querySelector('[data-cancel-transfer]').hidden"), 'cancel button is visible');
  await click('[data-cancel-transfer]');
  const cancelled = await until(async () => {
    const state = await snapshot();
    return !state.pendingVehicleTransfer && state;
  }, 'transfer is cancelled');
  assert.match(cancelled.vehicleTransfer, /cancelled/);
  samePose(active(boarded), active(cancelled));

  await open(click);
  await choose(click, target);
  await start(click);
  await evaluate(`fleet.vehicles.get('${target}').fire = 0;`);
  await until(async () => (await snapshot()).vehicleTransfer === 'Vehicle is burning.', 'invalid destination cancels transfer');
  await evaluate(`fleet.vehicles.get('${target}').fire = null;`);
  assert.equal(active(await snapshot()).id, engineer);

  await open(click);
  await choose(click, target);
  await start(click);
  const offScreenStart = await waitForCrew(state => state.pendingVehicleTransfer?.id === target, 'driver exits for off-screen transfer');
  const departure = await waitForCrew(state => state.vehicleCrew.x > offScreenStart.vehicleCrew.x + 13 &&
    state.pendingVehicleTransfer?.id === target, 'driver runs toward the off-screen vehicle');
  assert.equal(active(departure).id, engineer);
  assert.match(departure.vehicleTransfer, /^Running toward /);
  assert(Math.hypot(departure.camera.x - boarded.tank.x, departure.camera.y - boarded.tank.y) < 12);
  await screenshot('driver-departs-for-offscreen-vehicle');
  const arrived = await waitForVehicle(target);
  const departureSeconds = arrived.simulationTime - offScreenStart.simulationTime;
  assert(departureSeconds < 1.15, 'a distant vehicle requires only the short departure animation');
  samePose(vehicle(initial, target), vehicle(arrived, target));
  samePose(vehicle(boarded, engineer), vehicle(arrived, engineer));
  assert(Math.hypot(arrived.camera.x - arrived.tank.x, arrived.camera.y - arrived.tank.y) < .01);

  // Put the stopped source next to the saloon to exercise the real boarding control.
  await evaluate(`(() => {
    const target = fleet.vehicles.get('${civilian}').prop;
    const initial = { ...tank };
    for (const r of [75, 90, 105]) {
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        const x = target.x + Math.cos(angle) * r, y = target.y + Math.sin(angle) * r;
        Object.assign(tank, { x, y, heading: target.angle, speed: 0 });
        if (solidContact.canOccupy(tank, worldBounds, fleet.active.prop.footprint) &&
            fleet.previewTransfer('${civilian}', false, true)?.reason === '') {
          fleet.sync();
          exploration.update();
          return;
        }
      }
    }
    Object.assign(tank, initial);
    throw Error('No safe boarding fixture near West Farm');
  })()`);
  assert(explorationContact(await snapshot(), civilian)?.discovered);
  assert.equal(await plan(civilian), null);
  await until(async () => evaluate(`document.querySelector('[data-switch-vehicle]').textContent.includes('Blue civilian saloon')`), 'local civilian offer');
  await key('e', true);
  await key('e', false);
  const commandeered = await waitForVehicle(civilian);
  assert(vehicle(commandeered, civilian).commandeered && vehicle(commandeered, civilian).allied);
  assert(commandeered.exploration.sources.some(({ id }) => id === civilian));
  await open(click);
  await choose(click, original);
  await start(click);
  const back = await waitForVehicle(original);
  samePose(vehicle(commandeered, civilian), vehicle(back, civilian));
  const nowEligible = await plan(civilian);
  assert.equal(nowEligible.reason, '');
  assert(nowEligible.remote);

  await evaluate(`fleet.active.integrity = 0;`);
  await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'destroyed-vehicle dialog');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await layout(414, 860, true);
  await until(async () => (await snapshot()).view.width === 414, 'portrait touch');
  await tap('[data-open-roster-recovery]');
  await choose(tap, civilian);
  assert.equal((await preview()).map, 'Map centered on West Farm Saloon');
  await screenshot('roster-portrait');
  const touchFullMap = await verifyFullMap(civilian, 'West Farm Saloon', tap);
  await layout(860, 414, true);
  await until(async () => (await snapshot()).view.width === 860, 'landscape touch');
  await screenshot('roster-landscape');
  await start(tap);
  const recovered = await waitForVehicle(civilian);
  assert.equal(vehicle(recovered, original).integrity, 0);
  samePose(vehicle(recovered, original), vehicle(back, original));
  assert.deepEqual(recovered.damage, initial.damage);

  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await layout(1800, 1200, false);
  await until(async () => (await snapshot()).view.width === 1800, 'wide base access view');
  async function verifyGate({ id, destination, source, axis, boundary, aperture, direction }) {
    await evaluate(`(() => {
      const at = ${JSON.stringify({ ...source, speed: 0 })};
      if (!solidContact.canOccupy(at, worldBounds, fleet.active.prop.footprint)) throw Error('Blocked approach fixture');
      Object.assign(tank, at);
      Object.assign(camera, { x: at.x, y: at.y });
      riverTraversal.reset(tank);
      fleet.sync();
      exploration.update();
    })()`);
    const closed = await until(async () => {
      const state = await snapshot();
      const gate = state.checkpointGates[id];
      return gate.blocking && gate.height === 0 && state;
    }, `${id} has lowered before the switch`);
    assert.deepEqual(await plan(destination), { remote: false,
      distance: Math.hypot(vehicle(closed, destination).x - source.x, vehicle(closed, destination).y - source.y), reason: '' });
    await open(click);
    await choose(click, destination);
    await start(click);
    const approaching = await waitForCrew(state => state.pendingVehicleTransfer?.id === destination &&
      state.checkpointGates[id].height > 0 && (state.vehicleCrew[axis] - boundary) * direction < -12,
    `the driver opens ${id} from the outside`);
    const across = axis === 'x' ? 'y' : 'x';
    const crossing = await waitForCrew(state => Math.abs(state.vehicleCrew[axis] - boundary) < 8 &&
      state.vehicleCrew[across] > aperture[0] && state.vehicleCrew[across] < aperture[1],
    `the driver runs through the opening at ${id}`);
    assert.equal(crossing.checkpointGates[id].blocking, false);
    assert.equal(active(crossing).id, active(closed).id);
    await screenshot(`crew-through-${id}`);
    const boarded = await waitForVehicle(destination);
    samePose(active(closed), vehicle(boarded, active(closed).id));
    await until(async () => (await snapshot()).checkpointGates[id].height === 0, `${id} closes after boarding`);
    return { id, approaching: approaching.vehicleCrew, crossing: crossing.vehicleCrew };
  }
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${spare}'), {x:-3040,y:2760,heading:0})`);
  const gates = [
    await verifyGate({ id: 'field-checkpoint-arm', destination: 'field-post-recovery-rig',
      source: { x: -2102, y: 1260, heading: -Math.PI / 2 }, axis: 'x', boundary: -2659, aperture: [1199, 1328], direction: -1 }),
    await verifyGate({ id: 'field-motor-pool-arm', destination: spare,
      source: { x: -3040, y: 3040, heading: 0 }, axis: 'y', boundary: 2900, aperture: [-3143, -2938], direction: -1 }),
  ];

  await open(click);
  await choose(click, medicalJeep);
  await start(click);
  const inMedicalJeep = await waitForVehicle(medicalJeep);
  const parkedSpare = vehicle(initial, spare);
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${spare}'), {x:${parkedSpare.x},y:${parkedSpare.y},heading:${parkedSpare.heading}})`);
  samePose(vehicle(initial, medicalJeep), active(inMedicalJeep));
  let medicalJeepDriven;
  await key('w', true);
  try {
    medicalJeepDriven = await until(async () => {
      const state = await snapshot();
      return state.tank.x < inMedicalJeep.tank.x - 40 && state;
    }, 'Medical Jeep drives out of its parking spot');
  } finally { await key('w', false); }

  const jeep = 'field-post-duty-jeep', recoveryRig = 'field-post-recovery-rig';
  const jeepSetup = await evaluate(`(() => {
    for (let y = 2350; y <= 3450; y += 100) for (let x = -2260; x <= -1050; x += 160) {
      const area = footprintBox(x, y, Math.PI / 2, { width: 245, length: 470 });
      if (solidContact.fixtures.some(fixture => footprintSeparation(area, fixture) < 3)) continue;
      const heading = Math.PI / 2;
      const at = { x: x - 150, y, heading, speed: 0 };
      Object.assign(tank, at);
      Object.assign(camera, { x: at.x, y: at.y });
      fleet.sync();
      riverTraversal.reset(tank);
      fleet.moveParkedVehicle(fleet.vehicles.get('${jeep}'), { x, y, heading });
      fleet.moveParkedVehicle(fleet.vehicles.get('${recoveryRig}'), { x: x + 108, y, heading });
      exploration.update();
      return { x, y };
    }
    throw Error('No clear ground for the Jeep boarding check');
  })()`);
  await open(click);
  await choose(click, jeep);
  await start(click);
  const inJeep = await waitForVehicle(jeep);
  assert(await evaluate(`[-1, 1].every(side => {
    const id = 'rig-door-' + side;
    const x = ${jeepSetup.x} + 108 + 123 * .16, y = ${jeepSetup.y} + (67 / 2 + 8) * side;
    solidContact.moveFixture({ id, x, y, angle: 0 }, { width: 9, length: 9 });
    return !solidContact.canOccupy({ x, y, heading: 0 }, worldBounds, { width: 9, length: 9 });
  })`), 'both door approach points are obstructed');
  await until(() => evaluate("document.querySelector('[data-switch-vehicle]').textContent.includes('Heavy recovery rig')"),
    'nearby recovery rig offer');
  await key('e', true);
  await key('e', false);
  const inRig = await waitForVehicle(recoveryRig);
  samePose(active(inJeep), vehicle(inRig, jeep));
  assert.equal(vehicle(inRig, recoveryRig).x, jeepSetup.x + 108);

  const classicUrl = new URL(launchUrl);
  classicUrl.searchParams.set('roster', 'classic');
  await send('Page.navigate', { url: classicUrl.href });
  await until(() => evaluate("new URLSearchParams(location.search).get('roster') === 'classic' && Boolean(window.ironSalvoVerification?.())"),
    'classic roster run loads');
  await open(click);
  await choose(click, engineer);
  assert.equal(await rosterLabel(engineer), 'Army engineer truck');
  assert.equal(await rosterLabel(spare), 'Army engineer truck');
  assert(await evaluate("document.querySelector('[data-roster-preview]').hidden && document.querySelector('[data-roster-locate]').hidden && vehicleRoster.highlighted === null"));
  await screenshot('roster-classic');
  const wrecker = 'field-post-wrecker';
  const outside = { x: -2558, y: 1510, heading: Math.PI, speed: 0 };
  await evaluate(`(() => {
    const at = ${JSON.stringify(outside)};
    if (!solidContact.canOccupy(at, worldBounds, fleet.active.prop.footprint)) throw Error('Blocked tank test position');
    Object.assign(tank, at);
    Object.assign(camera, { x: at.x, y: at.y });
    riverTraversal.reset(tank);
    fleet.sync();
    exploration.update();
  })()`);
  await choose(click, wrecker);
  assert.deepEqual(await plan(wrecker), { remote: false,
    distance: Math.hypot(-2920 - outside.x, 1495 - outside.y), reason: '' });
  await start(click);
  assert.deepEqual((await snapshot()).pendingVehicleTransfer, { id: wrecker, remote: false },
    await evaluate("document.querySelector('[data-roster-status]').textContent"));
  const wreckerGateCrossing = await waitForCrew(state => state.pendingVehicleTransfer?.id === wrecker &&
    Math.abs(state.vehicleCrew.x - (-2659)) < 8 && state.vehicleCrew.y > 1199 && state.vehicleCrew.y < 1328,
  'the driver detours north through the main checkpoint to reach the wrecker');
  assert.equal(wreckerGateCrossing.checkpointGates['field-checkpoint-arm'].blocking, false);
  await screenshot('wrecker-run-through-checkpoint');
  const inWrecker = await waitForVehicle(wrecker);
  assert.equal(vehicle(inWrecker, original).x, outside.x);

  assert(await evaluate(`[-1, 1].map(side => {
    const { prop } = fleet.vehicles.get('${original}');
    const radius = prop.footprint.width / 2 + 8;
    const forward = prop.footprint.length * .16;
    const x = prop.x + Math.cos(prop.angle) * side * radius + Math.sin(prop.angle) * forward;
    const y = prop.y + Math.sin(prop.angle) * side * radius - Math.cos(prop.angle) * forward;
    solidContact.moveFixture({ id: 'tank-door-' + side, x, y, angle: 0 }, { width: 9, length: 9 });
    return !solidContact.canOccupy({ x, y, heading: 0 }, worldBounds, { width: 9, length: 9 });
  }).every(Boolean)`), 'the on-screen tank has neither boarding door available');
  await open(click);
  await choose(click, original);
  assert.equal((await plan(original)).reason, '');
  await start(click);
  const fallbackDeparture = await waitForCrew(state => state.pendingVehicleTransfer?.id === original,
    'roster switch starts a short departure with both doors obstructed');
  const backInTank = await waitForVehicle(original);
  assert.equal(backInTank.tank.x, outside.x);
  assert(backInTank.simulationTime - fallbackDeparture.simulationTime < 1.2, 'the route fallback cuts to the tank');
  await evaluate("[-1, 1].forEach(side => solidContact.removeFixture({id:'tank-door-' + side}))");

  await open(click);
  await choose(click, wrecker);
  await start(click);
  await waitForCrew(state => state.pendingVehicleTransfer?.id === wrecker &&
    Math.hypot(state.vehicleCrew.x - outside.x, state.vehicleCrew.y - outside.y) > 70,
  'the driver is running before the route changes');
  await evaluate(`(() => {
    const { x, y } = fleet.crew;
    solidContact.moveFixture({ id:'interrupted-crew-route', x, y, angle:0 }, { width:20, length:20 });
  })()`);
  const continued = await waitForVehicle(wrecker);
  samePose(active(inWrecker), active(continued));
  await evaluate("solidContact.removeFixture({id:'interrupted-crew-route'})");

  return { localDetourPosition: local.vehicleCrew, remoteDeparturePosition: departure.vehicleCrew, departureSeconds,
    viewportReclassifiedTarget: spare, cameraModes: ['north', 'hull'], fogOff: true,
    cancellation: true, invalidatedTarget: true, commandeered: vehicle(recovered, civilian).commandeered,
    switchedFromWreck: true, preservedWorld: true, touchLayouts: ['portrait', 'landscape'], gates,
    nearbyPreview, distantPreview, offScreenFullMap, touchFullMap, distinctRosterNames: true, classicRosterSwitch: true,
    jeepToRigWithBlockedDoorApproaches: true, medicalJeepClearance,
    medicalJeepDriveDistance: inMedicalJeep.tank.x - medicalJeepDriven.tank.x, startingRoster,
    wreckerGateCrossing: wreckerGateCrossing.vehicleCrew, rosterFallbackWithBlockedDoors: true, interruptedRunCompleted: true };
}

function explorationContact(state, id) {
  return state.exploration.contacts.find(vehicle => vehicle.id === id);
}
