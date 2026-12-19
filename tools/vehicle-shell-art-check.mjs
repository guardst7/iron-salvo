import assert from 'node:assert/strict';

export async function verifyVehicleShellArt({ evaluate, snapshot, until, screenshot }) {
  const rigId = 'mud-practice-recovery-rig';
  const carId = 'starting-farm-sedan';
  const rigIn = state => state.vehicles.find(vehicle => vehicle.id === rigId);
  const carIn = state => state.vehicles.find(vehicle => vehicle.id === carId);
  const wait = (predicate, label) => until(async () => {
    const state = await snapshot();
    return state && predicate(rigIn(state)) && state;
  }, label);
  const initial = await wait(rig => rig?.integrity === 145, 'intact heavy recovery rig');
  await evaluate(`for (const selector of ['[data-require-exploration]', '[data-fog]']) {
    const toggle = document.querySelector(selector);
    if (toggle.checked) toggle.click();
  }`);
  await evaluate(`(() => {
    for (let y = 3000; y < 5000; y += 120) for (let x = -2200; x < -900; x += 120) {
      const area = footprintBox(x, y, 0, { width:560, length:560 });
      if (solidContact.fixtures.some(fixture => footprintSeparation(area, fixture) <= 0)) continue;
      const rig = fleet.vehicles.get('${rigId}');
      fleet.moveParkedVehicle(rig, { x, y, heading:rig.prop.angle });
      return;
    }
    throw new Error('No clear area for the vehicle damage playtest');
  })()`);

  const angles = [[0, 205, 0], [210, 0, -Math.PI / 2], [14, -175, Math.PI]];
  const shoot = async (targetId, currentState, index) => {
    const [x, y, heading] = angles[index % angles.length];
    await evaluate(`(() => {
      const target = fleet.vehicles.get('${targetId}').prop;
      const position = { x: target.x + ${x}, y: target.y + ${y}, heading: ${heading}, turret:0, speed:0 };
      if (!solidContact.canOccupy(position, worldBounds, fleet.active.prop.footprint)) {
        throw new Error('Shot position is obstructed at ' + position.x + ', ' + position.y);
      }
      Object.assign(tank, position);
      Object.assign(camera, { x:tank.x, y:tank.y });
      fleet.sync();
      riverTraversal.reset(tank);
      pointerTarget = null;
      fire();
    })()`);
    const expected = Math.max(0, currentState.integrity - 26);
    return until(async () => {
      const state = await snapshot();
      const target = state?.vehicles.find(vehicle => vehicle.id === targetId);
      return target?.integrity === expected && state;
    }, `shell hits ${targetId}`);
  };
  // Isolate the hit decals from random ignition until the wreck state.
  await evaluate("window.restoreShellTestRandom = Math.random; Math.random = () => .99");
  let damaged;
  try {
    for (let index = 0; index < 3; index++) damaged = await shoot(rigId, index ? damaged.vehicles.find(vehicle => vehicle.id === rigId) : rigIn(initial), index);
    assert.equal(rigIn(damaged).stage, 'damaged');
    assert.equal(new Set(rigIn(damaged).impacts.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)).size, 3);
    await screenshot('three-localized-vehicle-hits');
    const renderedAssets = () => evaluate(`(() => {
      const rig = fleet.vehicles.get('${rigId}');
      const ctx = document.createElement('canvas').getContext('2d');
      const drawn = [];
      ctx.drawImage = (image, x, y, width, height) => drawn.push({
        file: new URL(image.src).pathname.split('/').pop(), width, height,
      });
      fleet.drawMarks(ctx, rig);
      return drawn;
    })()`);
    const hits = await renderedAssets();
    assert.equal(hits.length, 3);
    assert(hits.every(hit => hit.file === 'vehicle-armor-shell-hit.png' && hit.width <= 34));

    // Put a real civilian sedan in the same clear test area and verify its hit
    // is both rendered and large enough to read at gameplay scale.
    const sedanInitial = await snapshot();
    assert(carIn(sedanInitial)?.integrity > 0, 'civilian sedan is available for the hit check');
    await evaluate(`(() => {
      const car = fleet.vehicles.get('${carId}');
      const rig = fleet.vehicles.get('${rigId}');
      fleet.moveParkedVehicle(rig, { x: rig.prop.x + 500, y: rig.prop.y, heading: rig.prop.angle });
      fleet.moveParkedVehicle(car, { x: rig.prop.x - 500, y: rig.prop.y, heading: car.prop.angle });
    })()`);
    const sedanState = await snapshot();
    const carDamaged = await shoot(carId, carIn(sedanState), 0);
    assert.equal(carIn(carDamaged).integrity, carIn(sedanState).integrity - 26);
    assert.equal(carIn(carDamaged).impacts.length, 1);
    await screenshot('civilian-car-shell-hit');
    const carDecals = await evaluate(`(() => {
      const car = fleet.vehicles.get('${carId}');
      const ctx = document.createElement('canvas').getContext('2d');
      const drawn = [];
      ctx.drawImage = (image, x, y, width, height) => drawn.push({ file:new URL(image.src).pathname.split('/').pop(), width, height });
      fleet.drawMarks(ctx, car);
      return drawn;
    })()`);
    assert.equal(carDecals.length, 1);
    assert.equal(carDecals[0].file, 'vehicle-car-shell-hit.png');
    assert(carDecals[0].width >= 20 && carDecals[0].width <= 21);

    for (let index = 3; index < 6; index++) {
      const state = await snapshot();
      await shoot(rigId, rigIn(state), index);
    }
    const wreck = await wait(rig => rig.stage === 'wreck' && rig.fire === null && !rig.burst, 'wreck fire and burst clear');
    const wreckDecals = await renderedAssets();
    assert.equal(wreckDecals.filter(hit => hit.file === 'vehicle-shell-debris.png').length, 1);
    assert(wreckDecals.every(hit => hit.width <= 34 && !hit.file.includes('roof')));
    await screenshot('vehicle-wreck-after-fire');
    const vehicleCoverage = await evaluate(`(() => [...fleet.vehicles.values()].map(vehicle => {
      const previous = vehicle.marks;
      vehicle.marks = [{ cause:'shell', x:0, y:0 }];
      const ctx = document.createElement('canvas').getContext('2d');
      const drawn = [];
      ctx.drawImage = (image, x, y, width) => drawn.push({ file:new URL(image.src).pathname.split('/').pop(), width });
      fleet.drawMarks(ctx, vehicle);
      vehicle.marks = previous;
      return { id:vehicle.prop.id, category:vehicle.profile.mud ?? vehicle.prop.type.id, file:drawn.find(item => item.file.includes('shell-hit'))?.file };
    }))()`);
    assert(vehicleCoverage.every(vehicle => vehicle.file === (vehicle.category === 'car' ? 'vehicle-car-shell-hit.png' : 'vehicle-armor-shell-hit.png')));
    return { hits: rigIn(damaged).impacts, decals: hits, civilianCar: { integrity:carIn(carDamaged).integrity, decals:carDecals }, vehicleCoverage, wreckDecals, wreckIntegrity: rigIn(wreck).integrity };
  } finally {
    await evaluate('Math.random = window.restoreShellTestRandom; delete window.restoreShellTestRandom');
  }
}
