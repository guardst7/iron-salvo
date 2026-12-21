import assert from 'node:assert/strict';

export async function verifyLoadedTow({ evaluate, snapshot, until, layout, send, mouse, touch, key, screenshot }) {
  const tankId = 'player-tank';
  const rigId = 'field-post-recovery-rig';
  const gateId = 'field-motor-pool-arm';
  const bayX = -3158;
  const state = await until(async () => (await snapshot())?.vehicleRecovery && snapshot(), 'recovery startup');
  const vehicle = (data, id) => data.vehicles.find(item => item.id === id);
  const load = data => vehicle(data, tankId);
  const rig = data => vehicle(data, rigId);
  const wait = (predicate, label) => until(async () => {
    const data = await snapshot();
    return predicate(data) && data;
  }, label, 35000);
  const waitStopped = () => wait(data => Math.abs(data.tank.speed) < .01, 'vehicle stopped');
  const coords = vehicle => [vehicle.x, vehicle.y, Number(vehicle.heading.toFixed(9))];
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
  const action = async letter => { await key(letter, true); await key(letter, false); };
  const attach = async (id, label) => {
    await action('t');
    return wait(data => data.vehicleRecovery.attached === id, label);
  };
  const moveFixture = (id, x, y, size) => evaluate(`solidContact.moveFixture(
    { id:'${id}', x:${x}, y:${y}, angle:0 }, { width:${size}, length:${size} })`);
  const removeFixture = id => evaluate(`solidContact.removeFixture({ id:'${id}' })`);
  const relocateActive = (x, y, heading = 0) => evaluate(`(() => {
    const p = { x:${x}, y:${y}, heading:${heading}, speed:0 };
    if (!solidContact.canOccupy(p,worldBounds,fleet.active.prop.footprint)) throw Error('Test pose obstructed: ' + JSON.stringify(p));
    Object.assign(tank,p);
    Object.assign(camera,{x:p.x,y:p.y});
    fleet.sync();
    exploration.update();
  })()`);
  const clearing = await evaluate(`(() => {
    for (let y = 3150; y <= 5900; y += 175) {
      for (let x = -2150; x <= -700; x += 175) {
        const area = footprintBox(x, y + 125, 0, { width: 460, length: 860 });
        if (solidContact.fixtures.every(fixture => footprintSeparation(area, fixture) > 5)) return {x,y};
      }
    }
    throw Error('No fixture-free turning area was found');
  })()`);

  async function reverseTurn(direction, label) {
    await key('s', true);
    let last, progress = 0, foldedProgress = 0, maximumArticulation = 0, minimum = Infinity;
    try {
      const first = await wait(data => data.tank.speed < -7, `${label} reaches reverse speed`);
      last = first;
      await key(direction, true);
      let finish;
      try {
        finish = await wait(data => {
          if (data.simulationTime - last.simulationTime >= .16) {
            const moved = Math.hypot(data.tank.x - last.tank.x, data.tank.y - last.tank.y);
            assert(moved > .8, `${label} keeps moving under held steering`);
            progress += moved;
            if (last.vehicleRecovery.folded && data.vehicleRecovery.folded) foldedProgress += moved;
            maximumArticulation = Math.max(maximumArticulation, data.vehicleRecovery.articulation);
            minimum = Math.min(minimum, -data.tank.speed);
            last = data;
          }
          return data.simulationTime - first.simulationTime > 4;
        }, label);
      } finally { await key(direction, false); }
      assert.equal(finish.vehicleRecovery.attached, tankId);
      assert(Math.abs(finish.vehicleRecovery.barSpan - first.vehicleRecovery.barSpan) < .1);
      assert(Math.abs(finish.tank.heading - first.tank.heading) > .35, `${label} meaningfully changes heading`);
      assert(progress > 38 && minimum > 7, `${label} maintains reverse travel`);
      assert(foldedProgress > 6 && maximumArticulation > .9, `${label} travels while the bar is visibly folded`);
      return { distance: progress, foldedDistance: foldedProgress, maximumArticulation, minimumSpeed: minimum };
    } finally { await key('s', false); }
  }

  // Stage the player's disabled tank on the dry south approach and preserve unrelated damage.
  await relocateActive(bayX, 2390);
  await evaluate(`(() => {
    const other = battlefield.placements.find(prop => prop.id === 'lower-west-farm-barn');
    objectDamage.shell({ fixture: other.id, x: other.x, y: other.y, nx: 0, ny: 1 });
    fleet.active.integrity = 0;
  })()`);
  const disabled = await wait(data => !load(data).integrity, 'tank disabled');
  await until(() => evaluate("document.querySelector('#vehicle-recovery').open"), 'wreck recovery dialog');
  await click('[data-open-roster-recovery]');
  const rigOption = `[data-roster-vehicle="${rigId}"]`;
  await evaluate(`document.querySelector(${JSON.stringify(rigOption)}).scrollIntoView({block:'nearest'})`);
  await click(rigOption);
  await click('[data-confirm-transfer]');
  const handedOff = await wait(data => rig(data).occupied, 'switch to heavy rig at its real parking spot');
  assert.deepEqual(coords(load(handedOff)), coords(load(disabled)));
  assert.deepEqual(coords(rig(handedOff)), coords(rig(state)));

  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${clearing.x}, y:${clearing.y + 130}, heading:0 })`);
  await relocateActive(clearing.x, clearing.y, .22);
  await attach(tankId, 'attach heavy rig at an angle for continuous reverse steering');
  const heavyReverseTurn = await reverseTurn('d', 'heavy rig reverses through a right turn with the tank');
  await waitStopped();
  await screenshot('heavy-reverse-turn');
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);

  await relocateActive(bayX, 2190);
  await moveFixture('verify-winch-obstacle', bayX - 23, 2328, 10);
  await action('t');
  await wait(data => data.vehicleRecovery.winching === tankId, 'winch starts from outside bar range');
  const winchBlocked = await wait(data => !data.vehicleRecovery.winching && /obstruct|blocked/i.test(data.vehicleRecovery.message),
    'winch stops at an obstacle outside the line');
  assert.equal(winchBlocked.tank.y, 2190);
  assert(load(winchBlocked).y > 2360);
  await removeFixture('verify-winch-obstacle');
  await action('t');
  await wait(data => data.vehicleRecovery.winching === tankId, 'winch resumes after clearing obstruction');
  await screenshot('winch-line');
  const fromWinch = await wait(data => data.vehicleRecovery.attached === tankId && !data.vehicleRecovery.winching,
    'winch automatically attaches the short bar without a second input');
  assert.equal(fromWinch.tank.y, 2190);
  assert(load(fromWinch).y < load(winchBlocked).y - 30);
  assert(fromWinch.vehicleRecovery.lineLength <= 26);
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);

  // The rear winch can reach diagonally. The tank should move without lining up both hulls.
  await relocateActive(bayX, 2248, .35);
  const diagonal = await attach(tankId, 'diagonal hookup');
  await key('w', true);
  try {
    await wait(data => Math.hypot(load(data).x - load(diagonal).x, load(data).y - load(diagonal).y) > 8,
      'diagonally attached tank moves with the rig');
  } finally { await key('w', false); }
  await waitStopped();
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);

  // Side-on without a usable attachment point still gets a clear explanation.
  await relocateActive(bayX, 2248, Math.PI / 2);
  await action('t');
  assert.equal((await snapshot()).vehicleRecovery.attached, null);
  assert.match((await snapshot()).vehicleRecovery.message, /rear winch/);

  await relocateActive(bayX, 2260);
  await evaluate(`fleet.vehicles.get('${tankId}').integrity = 25`);
  const runningTank = await attach(tankId, 'heavy rig attaches an operational tank');
  await key('w', true);
  try { await wait(data => load(data).y < load(runningTank).y - 8, 'heavy rig moves the operational tank'); }
  finally { await key('w', false); }
  await waitStopped();
  await action('t');
  assert.equal(load(await snapshot()).integrity, 25);
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);
  await relocateActive(bayX, 2260);
  await evaluate(`fleet.vehicles.get('${tankId}').integrity = 0`);
  await moveFixture('verify-hookup-obstacle', bayX, 2326, 9);
  await action('t');
  const denied = await snapshot();
  assert.equal(denied.vehicleRecovery.attached, null);
  assert.match(denied.vehicleRecovery.message, /obstructed/);
  await removeFixture('verify-hookup-obstacle');
  const attached = await attach(tankId, 'tank attached');
  assert.equal(attached.vehicleRecovery.lineLength, 26, 'traveling connection uses the short bar');
  await screenshot('hooked-up');
  await action('y');
  assert.equal((await snapshot()).vehicleRecovery.attached, tankId, 'drop off is unavailable outside the bay');

  await key('s', true);
  let reversed;
  try {
    reversed = await wait(data => rig(data).y > rig(attached).y + 22 && load(data).y > load(attached).y + 22,
      'heavy rig reverses with the tank still attached');
  } finally { await key('s', false); }
  assert.equal(reversed.vehicleRecovery.attached, tankId);
  assert(Math.abs(reversed.vehicleRecovery.barSpan - attached.vehicleRecovery.barSpan) < .1);
  await screenshot('reversing-with-tank');
  const beforeReverseBlock = await waitStopped();
  await moveFixture('verify-reverse-obstacle', bayX - 23, load(beforeReverseBlock).y + 61, 10);
  await key('s', true);
  let reverseBlocked;
  try {
    reverseBlocked = await wait(data => data.contactFixture === 'verify-reverse-obstacle', 'load stops the pair against a rear obstacle');
  } finally { await key('s', false); }
  assert.equal(reverseBlocked.tank.speed, 0);
  assert.equal(reverseBlocked.vehicleRecovery.attached, tankId);
  await removeFixture('verify-reverse-obstacle');
  await waitStopped();
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);
  await relocateActive(bayX, 2260);
  await attach(tankId, 'attach for forward obstruction check');

  // The obstruction is beside the tow line and ahead of the tank, behind the rig.
  await moveFixture('verify-load-obstacle', bayX - 23, 2328, 10);
  await key('w', true);
  let blocked;
  try {
    blocked = await wait(data => data.contactFixture === 'verify-load-obstacle', 'trailing tank collision stops the pair');
    assert.equal(blocked.tank.speed, 0);
    const slack = attached.vehicleRecovery.lineLength - attached.vehicleRecovery.gap;
    assert(load(blocked).y > 2360 && rig(blocked).y > 2218 - slack);
  } finally { await key('w', false); }
  await removeFixture('verify-load-obstacle');
  const beforeDetach = await waitStopped();
  await action('t');
  assert.equal((await snapshot()).vehicleRecovery.attached, null);
  assert.deepEqual(coords(load(await snapshot())), coords(load(beforeDetach)));
  await action('t');
  await wait(data => data.vehicleRecovery.attached === tankId, 'reattach at the stopped pose');

  let bent;
  await key('w', true);
  await key('d', true);
  try {
    await wait(data => data.tank.heading > .16, 'rig steers into a bend');
  } finally {
    await key('d', false);
  }
  try {
    bent = await wait(data => load(data).heading > .035 && load(data).x > bayX + 1, 'trailing tank follows the new direction');
  } finally {
    await key('w', false);
  }
  await waitStopped();
  await screenshot('loaded-bend');
  await action('t');
  assert.equal((await snapshot()).vehicleRecovery.attached, null);

  // Cross the relocated outer wall at the clear fuel-depot approach, then stage for the service-bay check.
  const gateX = -3040;
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${gateX}, y:3115, heading:0 })`);
  await relocateActive(gateX, 2995);
  await attach(tankId, 'attach south of the relocated perimeter gate');
  await key('w', true);
  let crossing;
  try {
    crossing = await wait(data => data.tank.y < 2787 && load(data).y > 2900,
      'rig crosses the new south wall while the load remains outside');
    assert.equal(crossing.checkpointGates[gateId].blocking, false);
    await screenshot('loaded-gate');
    await wait(data => load(data).y < 2850, 'loaded tank clears the new south wall');
  } finally { await key('w', false); }
  await waitStopped();
  await action('t');

  // Re-stage the vehicles for a separate clearance measurement on the bay centerline.
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 })`);
  await relocateActive(bayX, 2260);
  await attach(tankId, 'attach on the service centerline');
  await key('w', true);
  let serviceApproach;
  try {
    serviceApproach = await wait(data => data.tank.y < 1987 && load(data).y > 2100, 'rig tows tank into the service bay');
    await wait(data => load(data).y <= 2007, 'tank enters the service bay');
  } finally { await key('w', false); }
  const atBay = await waitStopped();
  assert(Math.abs(load(atBay).y - 2001) <= 11, 'whole tank is in the drop zone');
  assert.equal(load(atBay).integrity, 0);

  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await layout(414, 860, true);
  await wait(data => data.view.width === 414, 'portrait recovery controls');
  await screenshot('service-bay-portrait');
  await tap('[data-tow-service]');
  const servicing = await wait(data => data.vehicleRecovery.service?.remaining > 0, 'timed post service begins');
  assert.equal(servicing.vehicleRecovery.attached, null);
  assert.deepEqual(coords(load(servicing)), coords(load(atBay)));
  await layout(860, 414, true);
  await evaluate("document.querySelector('#camera').value = 'hull'");
  await wait(data => data.view.width === 860 && data.camera.mode === 'hull', 'landscape and hull camera during service');
  const repaired = await wait(data => load(data).integrity > 0, 'original tank repaired');
  assert.equal(load(repaired).marks, 0);
  assert.deepEqual(coords(load(repaired)), coords(load(atBay)));
  await tap('[data-tow-service]');
  const boarded = await wait(data => load(data).occupied, 'board the same repaired tank');
  assert.deepEqual(coords(rig(boarded)), coords(rig(atBay)));
  assert.notEqual(boarded.damage.find(({ id }) => id === 'lower-west-farm-barn').stage,
    state.damage.find(({ id }) => id === 'lower-west-farm-barn').stage);
  await key('s', true);
  try { await wait(data => data.tank.y > boarded.tank.y + 12, 'repaired tank drives under player control'); }
  finally { await key('s', false); }
  await waitStopped();

  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await layout(1280, 800, false);
  const wrecker = 'field-post-wrecker', saloon = 'west-farm-saloon';
  await click('[data-open-roster]');
  const lightOption = `[data-roster-vehicle="${wrecker}"]`;
  await evaluate(`document.querySelector(${JSON.stringify(lightOption)}).scrollIntoView({block:'nearest'})`);
  await click(lightOption);
  await click('[data-confirm-transfer]');
  await wait(data => vehicle(data, wrecker).occupied, 'switch to light wrecker');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${saloon}'), { x:${bayX}, y:2390, heading:0 })`);
  await relocateActive(bayX, 2225);
  const runningCar = await attach(saloon, 'light wrecker attaches an operational civilian car');
  await key('w', true);
  try { await wait(data => vehicle(data, saloon).y < vehicle(runningCar, saloon).y - 8, 'light wrecker moves the running car'); }
  finally { await key('w', false); }
  await waitStopped();
  const beforeCarReverse = await snapshot();
  await key('s', true);
  try {
    await wait(data => vehicle(data, saloon).y > vehicle(beforeCarReverse, saloon).y + 8 &&
      data.tank.y > beforeCarReverse.tank.y + 8 && data.vehicleRecovery.attached === saloon,
    'light wrecker reverses with an operational car attached');
  } finally { await key('s', false); }
  await waitStopped();
  await screenshot('light-wrecker-running-car');
  await action('t');
  const released = vehicle(await snapshot(), saloon);
  assert.equal(released.integrity, vehicle(runningCar, saloon).integrity);
  assert.equal(released.allied, false, 'towing does not commandeer the car');
  await evaluate(`(() => {
    fleet.moveParkedVehicle(fleet.vehicles.get('${saloon}'), { x:-1870, y:817, heading:.67 });
    fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'), { x:${bayX}, y:2390, heading:0 });
  })()`);
  await relocateActive(bayX, 2272);
  const lightTankTow = await attach(tankId, 'light wrecker can also attach a tank');
  await key('w', true);
  try { await wait(data => load(data).y < load(lightTankTow).y - 8, 'light wrecker moves the tank'); }
  finally { await key('w', false); }
  await waitStopped();
  await action('t');

  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'),
    {x:${clearing.x},y:${clearing.y + 465},heading:0})`);
  await relocateActive(clearing.x, clearing.y);
  await action('t');
  const longWinch = await wait(data => data.vehicleRecovery.winching === tankId, 'long cable reaches a distant tank');
  assert(longWinch.vehicleRecovery.winchCableLength > 300);
  await screenshot('long-winch-line');
  const longAttached = await wait(data => data.vehicleRecovery.attached === tankId, 'long winch completes the automatic bar handoff');
  assert.deepEqual(coords(vehicle(longAttached, wrecker)), coords(vehicle(longWinch, wrecker)));
  assert(load(longWinch).y - load(longAttached).y > 290);
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'),
    {x:${clearing.x},y:${clearing.y + 122},heading:0})`);
  await relocateActive(clearing.x, clearing.y);
  await attach(tankId, 'attach for open-ground turning');
  const turnSamples = [];
  await key('w', true);
  try {
    const beforeTurn = await wait(data => data.tank.y < clearing.y - 48 && data.tank.speed > 35, 'tow reaches forward speed');
    await key('d', true);
    try {
      await wait(data => {
        turnSamples.push({ x: data.tank.x, y: data.tank.y, speed: data.tank.speed });
        return data.simulationTime - beforeTurn.simulationTime > 2.2;
      }, 'sustained turn with the tow attached');
    } finally { await key('d', false); }
    const endTurn = await snapshot();
    assert.equal(endTurn.vehicleRecovery.attached, tankId);
    assert(turnSamples.every(sample => sample.speed > 30), 'articulation does not reset the rig speed');
    assert(turnSamples.at(-1).x - turnSamples[0].x > 70, 'rig keeps moving through the steering limit');
    await screenshot('continuous-loaded-turn');
  } finally { await key('w', false); }
  await waitStopped();
  await action('t');
  await evaluate(`fleet.moveParkedVehicle(fleet.vehicles.get('${tankId}'),
    {x:${clearing.x},y:${clearing.y + 122},heading:0})`);
  await relocateActive(clearing.x, clearing.y, -.22);
  await attach(tankId, 'attach light wrecker at an angle for continuous reverse steering');
  const lightReverseTurn = await reverseTurn('a', 'light wrecker reverses through a left turn with the tank');
  return {
    tankId, rigId, blockedFixture: blocked.contactFixture, attachedGap: attached.vehicleRecovery.gap,
    diagonalHookup: true,
    bend: { rigHeading: bent.tank.heading, tankHeading: load(bent).heading },
    gateOpenWithTrailingTank: !crossing.checkpointGates[gateId].blocking,
    loadedDistance: load(attached).y - load(atBay).y, dropOff: coords(load(atBay)),
    repairSeconds: servicing.vehicleRecovery.service.remaining, repairedIntegrity: load(boarded).integrity,
    touch: ['portrait drop-off', 'landscape reboard'], preservedWorldDamage: true,
    operatingTankWithHeavyRig: true, operatingCivilianCarWithLightWrecker: true, tankWithLightWrecker: true,
    shortTowBarLength: attached.vehicleRecovery.lineLength, stationaryWinchAndObstruction: true,
    lightWreckerWinch: true,
    automaticBarAfterWinching: true, longCableUnitsObserved: longWinch.vehicleRecovery.winchCableLength,
    heavyReverseDistance: load(reversed).y - load(attached).y, reverseBarSpan: reversed.vehicleRecovery.barSpan,
    reverseObstacleStop: true, lightWreckerReversesWithCar: true,
    heavyReverseTurn, lightReverseTurn,
    sustainedTurnMinSpeed: Math.min(...turnSamples.map(sample => sample.speed)),
  };
}
