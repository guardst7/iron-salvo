import assert from 'node:assert/strict';

export async function verifyPracticeRigs({ evaluate, snapshot, until, key, screenshot }) {
  const ids = [1, 2, 3].map(number => `train-practice-rig-${number}`);
  const get = (state, id) => state.vehicles.find(vehicle => vehicle.id === id);
  const wait = (test, label) => until(async () => {
    const data = await snapshot();
    return data && test(data) && data;
  }, label, 24000);
  const initial = await wait(data => data.vehicleRecovery, 'fresh River Farms spawn');
  assert(ids.every(id => get(initial, id)?.allied && get(initial, id).integrity > 0));
  assert(ids.every(id => initial.exploration.contacts.some(contact => contact.id === id && contact.discovered)));
  assert(await evaluate(`(() => {
    const shape = {width:67,length:123};
    const line = y => ({x:-3158,y,heading:0});
    return !solidContact.sweep(line(2500),line(1930), shape,
      {bounds:worldBounds,ignore:'field-motor-pool-arm'});
  })()`), 'heavy rig has a clear northbound path to the south gate and bay');
  async function switchTo(id) {
    await evaluate(`document.querySelector('[data-open-roster]').click();
      document.querySelector('[data-roster-vehicle="${id}"]').click();
      document.querySelector('[data-confirm-transfer]').click();`);
    await wait(state => get(state, id).occupied, `switch to ${id}`);
  }
  const attach = async () => { await key('t', true); await key('t', false); };
  await switchTo(ids[1]);
  await attach();
  await wait(state => state.vehicleRecovery.attached === ids[2], 'Rig 2 attaches Rig 3 at the parking spot');
  await switchTo(ids[0]);
  await attach();
  const hooked = await wait(state => state.vehicleRecovery.links.length === 2, 'Rig 1 attaches to the front of Rig 2');
  assert.deepEqual(hooked.vehicleRecovery.links, [{ rig: ids[1], load: ids[2] }, { rig: ids[0], load: ids[1] }]);
  for (const id of ids) {
    assert.deepEqual([get(hooked,id).x,get(hooked,id).y], [get(initial,id).x,get(initial,id).y]);
  }
  await screenshot('three-practice-rigs');
  await key('w', true);
  let driven;
  try {
    driven = await wait(state => ids.every(id => get(state,id).x - get(hooked,id).x > 25),
      'all three staged vehicles leave the pad under player control');
  } finally { await key('w', false); }
  await wait(state => Math.abs(state.tank.speed) < .01, 'driven train stops');
  await attach();
  const detached = await wait(state => !state.vehicleRecovery.attached, 'only the lead bar detaches');
  const rearLink = [{ rig: ids[1], load: ids[2] }];
  const position = (state, id) => {
    const { x, y, heading } = get(state, id);
    return [x, y, heading];
  };
  assert.deepEqual(detached.vehicleRecovery.links, rearLink);
  await key('w', true);
  try {
    await wait(state => get(state, ids[0]).x - get(detached, ids[0]).x > 105,
      'lead drives out of short bar range');
  } finally { await key('w', false); }
  const ready = await wait(state => Math.abs(state.tank.speed) < .01, 'lead is parked within cable reach');
  for (const id of ids.slice(1)) assert.deepEqual(position(ready, id), position(detached, id));

  const obstacle = 'practice-winch-tail-obstacle';
  // Offset the fixture beyond the light rig's side and inside the heavy tail's path.
  await evaluate(`solidContact.moveFixture({ id:'${obstacle}', x:${get(ready, ids[2]).x + 100},
    y:${get(ready, ids[2]).y + 28}, angle:0 }, { width:9, length:9 })`);
  await attach();
  const reeling = await snapshot();
  assert.equal(reeling.vehicleRecovery.winching, ids[1], JSON.stringify(reeling.vehicleRecovery));
  assert(reeling.vehicleRecovery.winchCableLength > 100);
  const blocked = await wait(state => !state.vehicleRecovery.winching &&
    /A towed vehicle is blocked/.test(state.vehicleRecovery.message), 'tail obstacle stops the winch');
  assert.deepEqual(blocked.vehicleRecovery.links, rearLink);
  assert.deepEqual(position(blocked, ids[0]), position(ready, ids[0]));
  const blockedTravel = ids.slice(1).map(id => get(blocked, id).x - get(ready, id).x);
  assert(blockedTravel[1] > 15 && blockedTravel[1] < 34.5, 'tail reaches the fixture and stops before overlap');
  const rearBarSpan = get(blocked, ids[1]).x - get(blocked, ids[2]).x - (107 + 123) / 2;
  assert(Math.abs(rearBarSpan - 26) < .01, 'a blocked step does not move only the front load');
  const held = await wait(state => state.simulationTime > blocked.simulationTime + .35, 'blocked winch remains stopped');
  assert.deepEqual(ids.map(id => position(held, id)), ids.map(id => position(blocked, id)));

  await evaluate(`solidContact.removeFixture({id:'${obstacle}'})`);
  await attach();
  await wait(state => state.vehicleRecovery.winching === ids[1] && get(state, ids[2]).x > get(blocked, ids[2]).x + 5,
    'the cleared train resumes winching');
  await screenshot('train-winching');
  const winched = await wait(state => !state.vehicleRecovery.winching && state.vehicleRecovery.attached === ids[1],
    'lead tow bar attaches automatically');
  assert.deepEqual(winched.vehicleRecovery.links, hooked.vehicleRecovery.links);
  assert.deepEqual(position(winched, ids[0]), position(ready, ids[0]));
  const winchTravel = ids.slice(1).map(id => get(winched, id).x - get(ready, id).x);
  assert(winchTravel.every(units => units > 70));
  assert(Math.abs(winched.vehicleRecovery.barSpan - 26) < .01);
  return { ids, links: hooked.vehicleRecovery.links, driveDistances: ids.map(id => get(driven,id).x - get(hooked,id).x),
    approachesClear: true, noVehicleRepositioning: true, winchCableUnits: reeling.vehicleRecovery.winchCableLength,
    blockedTravel, rearBarSpanAtStop: rearBarSpan, winchTravel, winchingRigStayedParked: true, autoAttached: true };
}

export async function verifyTowTrain({ evaluate, snapshot, until, layout, send, key, screenshot }) {
  const heavy = 'field-post-recovery-rig', light = 'field-post-wrecker', tankId = 'player-tank';
  const vehicle = (state, id) => state.vehicles.find(item => item.id === id);
  const ids = [heavy, light, tankId];
  const links = state => state.vehicleRecovery.links;
  const positions = state => ids.map(id => {
    const { x, y, heading } = vehicle(state, id);
    return [x, y, Number(heading.toFixed(8))];
  });
  const wait = (predicate, label) => until(async () => {
    const data = await snapshot();
    return data && predicate(data) && data;
  }, label, 32000);
  const stopped = () => wait(data => Math.abs(data.tank.speed) < .01, 'train stops');
  const press = async letter => { await key(letter, true); await key(letter, false); };
  const switchTo = async id => {
    await evaluate(`document.querySelector('[data-open-roster]').click();
      document.querySelector('[data-roster-vehicle="${id}"]').click();
      document.querySelector('[data-confirm-transfer]').click();`);
    return wait(data => vehicle(data, id).occupied, `switch to ${id}`);
  };
  const place = (id, x, y) => evaluate(`(() => {
    const vehicle = fleet.vehicles.get('${id}');
    const next = { x:${x},y:${y},heading:0,speed:0 };
    if (!solidContact.canOccupy(next, worldBounds, vehicle.prop.footprint, vehicle.prop.id)) {
      throw Error('Test pose is obstructed for ${id}');
    }
    if (vehicle === fleet.active) {
      Object.assign(tank, next);
      Object.assign(camera, {x:next.x,y:next.y});
      fleet.sync();
    } else fleet.moveParkedVehicle(vehicle, next);
    exploration.update();
  })()`);

  await wait(data => data.vehicleRecovery, 'River Farms loaded');
  const clearing = await evaluate(`(() => {
    for (let y=2950; y<5850; y+=170) for (let x=-2750; x<-500; x+=150) {
      const space = footprintBox(x,y+80,0,{width:440,length:640});
      if (solidContact.fixtures.every(fixture => footprintSeparation(space,fixture) > 6)) return {x,y};
    }
    throw Error('No clear space for a three-vehicle train');
  })()`);
  const { x, y } = clearing;
  await switchTo(light);
  await place(light, x, y + 134);
  await place(tankId, x, y + 256);
  await place(heavy, x, y);
  await press('t');
  const oneBar = await wait(data => data.vehicleRecovery.attached === tankId, 'light rig attaches the tank');
  await switchTo(heavy);
  const parked = await snapshot();
  assert.deepEqual(positions(parked), positions(oneBar));
  assert.deepEqual(links(parked), [{ rig: light, load: tankId }]);
  assert.match(await evaluate(`fleet.previewTransfer('${tankId}', true)?.reason`), /incoming tow bar/);
  await press('t');
  const hitched = await wait(data => links(data).length === 2, 'heavy rig attaches to the front of the light rig');
  assert.deepEqual(links(hitched), [{ rig: light, load: tankId }, { rig: heavy, load: light }]);
  assert.match(await evaluate(`vehicleRecovery.connectionProblem('${tankId}', '${heavy}')`), /loop/);
  assert.match(await evaluate(`vehicleRecovery.connectionProblem('third-rig', '${tankId}')`), /already has/);
  assert.match(await evaluate(`fleet.previewTransfer('${light}', true)?.reason`), /incoming tow bar/);
  await screenshot('three-vehicle-train');

  await key('w', true);
  try {
    await wait(data => ids.every(id => vehicle(data, id).y < vehicle(hitched, id).y - 22),
      'all three move forward under keyboard control');
  } finally { await key('w', false); }
  const forward = await stopped();
  await key('s', true);
  try {
    await wait(data => ids.every(id => vehicle(data, id).y > vehicle(forward, id).y + 12),
      'all three reverse under keyboard control');
  } finally { await key('s', false); }
  const reverse = await stopped();

  await evaluate(`solidContact.moveFixture({id:'train-tail-obstacle',x:${x - 20},
    y:${vehicle(reverse,tankId).y - 62},angle:0},{width:9,length:9})`);
  await key('w', true);
  let blocked;
  try {
    blocked = await wait(data => data.contactFixture === 'train-tail-obstacle', 'tail alone meets an obstacle');
    assert.equal(blocked.tank.speed, 0);
    const held = await wait(data => data.simulationTime > blocked.simulationTime + .35, 'continue applying throttle at the obstruction');
    const initialPositions = positions(blocked);
    const heldPositions = positions(held);
    const advances = heldPositions.map((point, index) => point[1] - initialPositions[index][1]);
    assert(Math.max(...advances.map(Math.abs)) < .25, 'the train settles against the obstacle');
    assert(Math.max(...advances) - Math.min(...advances) < .001, 'a tail obstruction commits no partial movement');
    assert.equal(links(held).length, 2);
  } finally { await key('w', false); }
  await evaluate("solidContact.removeFixture({id:'train-tail-obstacle'})");
  await stopped();

  await key('w', true);
  await key('d', true);
  try {
    await wait(data => data.tank.heading > .12, 'lead rig enters a gentle bend');
  } finally { await key('d', false); }
  let bend;
  try {
    bend = await wait(data => vehicle(data, tankId).heading > .025 && vehicle(data, light).heading > .04,
      'both downstream vehicles follow the bend');
  } finally { await key('w', false); }
  assert.equal(links(bend).length, 2);
  await stopped();

  // Stage the already connected train on the south approach to check the actual gate.
  const southGate = 'field-motor-pool-arm';
  const lane = -3158;
  await place(heavy, lane, 2220);
  await place(light, lane, 2354);
  await place(tankId, lane, 2476);
  await key('w', true);
  let crossing;
  try {
    crossing = await wait(data => vehicle(data, tankId).y < 2100 && vehicle(data, heavy).y < 1910,
      'trailing tank reaches the gate after both rigs pass it');
    assert.equal(crossing.checkpointGates[southGate].blocking, false);
    await screenshot('train-through-south-gate');
  } finally { await key('w', false); }
  await stopped();
  await press('t');
  const split = await wait(data => links(data).length === 1, 'detach the first bar');
  assert.deepEqual(links(split), [{ rig: light, load: tankId }]);
  const newHead = await switchTo(light);
  assert.equal(newHead.vehicleRecovery.attached, tankId);
  assert.deepEqual(positions(newHead), positions(split));
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await layout(860, 414, true);
  await wait(data => data.view.width === 860 && data.vehicleRecovery.attached === tankId, 'parked link survives layout change');

  return {
    preservedParkedLink: true, loopRejected: true, duplicateLoadRejected: true, boardingAttachedLoadRejected: true,
    forwardMovement: ids.map(id => vehicle(hitched, id).y - vehicle(forward, id).y),
    reverseMovement: ids.map(id => vehicle(reverse, id).y - vehicle(forward, id).y),
    tailObstacle: blocked.contactFixture, blockedPositions: positions(blocked),
    preservedDownstreamLink: links(newHead), bendHeadings: ids.map(id => vehicle(bend, id).heading),
    tailGateOpen: !crossing.checkpointGates[southGate].blocking,
  };
}
