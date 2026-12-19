import assert from 'node:assert/strict';

export async function verifyVehicleCollisions({ evaluate, snapshot, until, key, screenshot, delay }) {
  await until(() => snapshot(), 'game startup');
  await evaluate(`for (const selector of ['[data-require-exploration]', '[data-fog]']) {
    const toggle = document.querySelector(selector);
    if (toggle?.checked) toggle.click();
  }`);
  const vehicle = (state, id) => state.vehicles.find(item => item.id === id);

  async function stage(targetId) {
    return evaluate(`(() => {
      const source = fleet.active;
      const target = fleet.vehicles.get(${JSON.stringify(targetId)});
      const ignore = new Set([source.prop.id, target.prop.id]);
      const parkedTank = fleet.vehicles.get('player-tank');
      if (parkedTank !== source && parkedTank !== target) {
        for (let y = 5700; y < 8500; y += 100) for (let x = 5000; x < 8500; x += 100) {
          const pose = {x, y, heading:0};
          if (!solidContact.canOccupy(pose, worldBounds, parkedTank.prop.footprint, parkedTank.prop.id)) continue;
          fleet.moveParkedVehicle(parkedTank, pose);
          parkedTank.collisionMotion = null;
          y = 9000; break;
        }
      }
      const spacing = (source.prop.footprint.length + target.prop.footprint.length) / 2 + 22;
      for (let y = 2950; y < 4900; y += 48) for (let x = -2150; x < -850; x += 48) {
        const targetPose = {x, y, heading:0};
        const sourcePose = {x, y:y+spacing, heading:0};
        if (!solidContact.canOccupy(targetPose, worldBounds, target.prop.footprint, ignore) ||
            !solidContact.canOccupy(sourcePose, worldBounds, source.prop.footprint, ignore) ||
            solidContact.sweep(sourcePose, {x, y:y+spacing/2, heading:0}, source.prop.footprint, {bounds:worldBounds, ignore}) ||
            solidContact.sweep(targetPose, {x, y:y-400, heading:0}, target.prop.footprint, {bounds:worldBounds, ignore})) continue;
        fleet.moveParkedVehicle(target, targetPose);
        target.collisionMotion = null;
        if (target.prop.pushProfile) tractorInteraction.restoreTowable(target.prop.id);
        Object.assign(tank, {...sourcePose, speed:0, turret:0});
        fleet.sync();
        Object.assign(camera, {x, y:sourcePose.y});
        return {sourceId:source.prop.id, targetId:${JSON.stringify(targetId)}, x, y, spacing, sourceMass:source.profile.massLb,
          sourceHorsepower:source.profile.horsepower, targetMass:target.profile.massLb,
          targetHorsepower:target.profile.horsepower};
      }
      throw new Error('Could not find clear collision test space for '+targetId);
    })()`);
  }

  async function collide(targetId, screenshotName, expectedMin, expectedMax = Infinity) {
    const staged = await stage(targetId);
    const before = await snapshot();
    const targetBefore = vehicle(before, targetId);
    await screenshot(`${screenshotName}-staged`);
    await key('w', true);
    let contact;
    try {
      contact = await until(async () => {
        const state = await snapshot();
        const target = vehicle(state, targetId);
        return state.contactFixture === targetId || Math.hypot(target.x - targetBefore.x, target.y - targetBefore.y) > .8 ? state : null;
      }, `${staged.sourceId} contacts ${targetId}`, 6000);
    } catch (error) {
      await key('w', false);
      const last = await snapshot();
      throw new Error(`${error.message}; staged=${JSON.stringify(staged)}; before=${JSON.stringify({tank:before.tank,target:targetBefore})}; last=${JSON.stringify({tank:last.tank,target:vehicle(last,targetId),contactFixture:last.contactFixture})}`);
    }
    const samples = [];
    const contactSpeed = Math.abs(contact.tank.speed);
    for (let i = 0; i < 25; i++) {
      await delay(100);
      const state = await snapshot();
      const moving = vehicle(state, targetId);
      samples.push({ time: (i + 1) / 10, x: moving.x, y: moving.y,
        speed: Math.hypot(moving.collisionVelocity?.x ?? 0, moving.collisionVelocity?.y ?? 0),
        sourceSpeed: state.tank.speed });
    }
    await key('w', false);
    const after = await snapshot();
    const targetAfter = vehicle(after, targetId);
    const moved = Math.hypot(targetAfter.x - targetBefore.x, targetAfter.y - targetBefore.y);
    assert(moved >= expectedMin, `${targetId} moved ${moved.toFixed(2)}, expected at least ${expectedMin}`);
    assert(moved <= expectedMax, `${targetId} moved ${moved.toFixed(2)}, expected at most ${expectedMax}`);
    const minimumSourceSpeed = Math.min(...samples.map(sample => Math.abs(sample.sourceSpeed)));
    if (staged.sourceMass > staged.targetMass * 4) {
      assert(minimumSourceSpeed >= Math.max(10, contactSpeed * .65),
        `${staged.sourceId} should maintain power while pushing ${targetId}; contact speed ${contactSpeed.toFixed(1)}, minimum ${minimumSourceSpeed.toFixed(1)}`);
    }
    await screenshot(screenshotName);
    return { staged, before:{x:targetBefore.x,y:targetBefore.y,sourceSpeed:before.tank.speed},
      contact:{targetX:vehicle(contact,targetId).x,targetY:vehicle(contact,targetId).y,sourceSpeed:contact.tank.speed},
      samples, contactSpeed, minimumSourceSpeed,
      after:{x:targetAfter.x,y:targetAfter.y,sourceSpeed:after.tank.speed}, displacement:moved };
  }

  async function collideFarmWagon() {
    const staged = await evaluate(`(() => {
      const source = fleet.active;
      const target = battlefield.placements.find(prop => prop.id === 'west-farm-cart');
      tractorInteraction.restoreTowable(target.id);
      const ignore = new Set([source.prop.id, target.id]);
      const spacing = (source.prop.footprint.length + target.footprint.length) / 2 + 22;
      for (let y = 2950; y < 4900; y += 48) for (let x = -2150; x < -850; x += 48) {
        const targetPose = {x, y, heading:0};
        const sourcePose = {x, y:y+spacing, heading:0};
        if (!solidContact.canOccupy(targetPose, worldBounds, target.footprint, ignore) ||
            !solidContact.canOccupy(sourcePose, worldBounds, source.prop.footprint, ignore) ||
            solidContact.sweep(sourcePose, {x, y:y+spacing/2, heading:0}, source.prop.footprint, {bounds:worldBounds, ignore})) continue;
        Object.assign(target, {x, y, angle:0});
        solidContact.moveFixture(target, target.footprint);
        Object.assign(tank, {...sourcePose, speed:0, turret:0});
        fleet.sync();
        Object.assign(camera, {x, y:sourcePose.y});
        return {id:target.id, x, y, spacing};
      }
      throw new Error('Could not find clear collision test space for west-farm-cart');
    })()`);
    const before = (await snapshot()).tractors.find(item => item.id === staged.id);
    await screenshot('tank-pushes-farm-cart-staged');
    await key('w', true);
    const contact = await until(async () => {
      const item = (await snapshot()).tractors.find(target => target.id === staged.id);
      return Math.hypot(item.x - before.x, item.y - before.y) > .8 ? item : null;
    }, 'tank contacts and moves farm cart', 6000);
    const samples = [];
    for (let i = 0; i < 25; i++) {
      await delay(100);
      const state = await snapshot();
      const item = state.tractors.find(target => target.id === staged.id);
      samples.push({time:(i+1)/10, x:item.x, y:item.y, sourceSpeed:state.tank.speed});
    }
    await key('w', false);
    const after = (await snapshot()).tractors.find(item => item.id === staged.id);
    const displacement = Math.hypot(after.x - before.x, after.y - before.y);
    assert(displacement > 1, `tank moves farm cart; measured ${displacement.toFixed(2)}`);
    await screenshot('tank-pushes-farm-cart');
    return {staged, before, contact, samples, after, displacement};
  }

  const tankPush = await collide('starting-farm-sedan', 'tank-pushes-sedan', 16);
  assert(tankPush.samples.some(sample => sample.sourceSpeed > 8), 'tank retains drive while shoving the sedan');
  await until(async () => Math.abs((await snapshot()).tank.speed) < 1, 'tank settles after the sedan shove', 5000);
  const tankVsHeavyRig = await collide('mud-practice-recovery-rig', 'tank-meets-heavy-recovery-rig', 0);
  await until(async () => Math.abs((await snapshot()).tank.speed) < 1, 'tank settles after the recovery rig impact', 5000);
  const tankVsTractor = await collide('west-farm-red-tractor', 'tank-pushes-red-tractor', 1);
  await until(async () => Math.abs((await snapshot()).tank.speed) < 1, 'tank settles after the tractor impact', 5000);
  const tankVsCart = await collideFarmWagon();

  const sedanId = 'starting-farm-sedan';
  await until(async () => Math.abs((await snapshot()).tank.speed) < 1, 'tank settles after the shove', 5000);
  await evaluate(`fleet.restoreRecoveredVehicle(fleet.vehicles.get(${JSON.stringify(sedanId)}));`);
  const positionedCivilian = await evaluate(`(() => {
    const sedan = fleet.vehicles.get(${JSON.stringify(sedanId)});
    const source = fleet.active;
    sedan.allied = true;
    sedan.commandeered = true;
    for (const offset of [120, 145, 175, 205, -120, -145]) {
      const pose = {x:tank.x+offset, y:tank.y, heading:0};
      if (!solidContact.canOccupy(pose, worldBounds, sedan.prop.footprint, source.prop.id)) continue;
      fleet.moveParkedVehicle(sedan, pose);
      sedan.collisionMotion = null;
      return true;
    }
    return false;
  })()`);
  assert(positionedCivilian, 'the test sedan has a clear nearby commandeered parking position');
  const transferStatus = await evaluate(`(() => {
    const preview = fleet.previewTransfer(${JSON.stringify(sedanId)}, true);
    return {started:fleet.beginTransfer(${JSON.stringify(sedanId)}, true), reason:preview?.reason,
      position:{x:preview?.target?.prop.x,y:preview?.target?.prop.y}, active:fleet.active.prop.id};
  })()`);
  assert(transferStatus.started, `sedan transfer starts for the reverse-weight tests: ${JSON.stringify(transferStatus)}`);
  await until(async () => vehicle(await snapshot(), sedanId)?.occupied, 'board the sedan', 15000);
  const sedanVsTank = await collide('player-tank', 'sedan-meets-tank', 0);
  assert(sedanVsTank.displacement < tankPush.displacement * .05,
    'sedan displacement of a tank stays below 5% of a tank shoving a sedan');
  const sedanVsPickup = await collide('starting-field-lorry', 'sedan-moves-pickup', 3);
  assert(tankVsHeavyRig.displacement < tankPush.displacement * .8,
    'the heavier recovery rig moves less than the sedan under the same tank push');
  const state = await snapshot();
  const profiles = state.vehicles.map(({id,massLb,horsepower}) => ({id,massLb,horsepower}));
  assert(profiles.every(({massLb,horsepower}) => massLb > 0 && horsepower >= 0), 'all driveable vehicle profiles declare mass and horsepower');
  return {tankPush, tankVsHeavyRig, tankVsTractor, tankVsCart, sedanVsTank, sedanVsPickup, profileCount:profiles.length, profiles};
}
