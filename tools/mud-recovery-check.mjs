import assert from 'node:assert/strict';

export async function verifyMudRecovery({ evaluate, snapshot, until, key, screenshot }, rigId, capture = false) {
  const tankId = 'player-tank';
  const truckId = 'mud-practice-truck';
  const find = (state, id) => state.vehicles.find(vehicle => vehicle.id === id);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const wait = (predicate, label) => until(async () => {
    const state = await snapshot();
    return state && predicate(state) && state;
  }, label, 25000);
  const initial = await wait(state => find(state, tankId).occupied && state.tank.x === -3460 && state.tank.y === 2770,
    'temporary spawn by the mud hole');
  const staged = await evaluate(`['player-tank', 'mud-practice-truck', 'mud-practice-recovery-rig', 'mud-practice-wrecker'].map(id => {
    const { prop, mudTraction } = fleet.vehicles.get(id);
    const at = { x:prop.x, y:prop.y, heading:prop.angle };
    const handling = battlefield.handling.sample(at, battlefield.water.revision, prop.footprint, mudTraction);
    return {
      id, clear: solidContact.canOccupy(at, worldBounds, prop.footprint, id), muddy: Boolean(handling.mudSamples),
      canBoard: id === 'player-tank' || fleet.previewTransfer(id, exploration.hasDiscovered(id))?.reason === '',
    };
  })`);
  assert(staged.every(({ clear, muddy, canBoard }) => clear && !muddy && canBoard));
  const handlingByVehicle = await evaluate(`Object.fromEntries([
    'player-tank', 'field-post-service-tank', 'mud-practice-recovery-rig', 'mud-practice-truck',
    'mud-practice-wrecker', 'field-post-duty-jeep', 'starting-farm-sedan', 'starting-farm-tractor',
  ].map(id => {
    const { prop, mudTraction, movement } = fleet.vehicles.get(id);
    const deep = battlefield.handling.sample({ x:-3125, y:2770, heading:Math.PI/2 },
      battlefield.water.revision, prop.footprint, mudTraction);
    return [id, { deepSamples: deep.bogSamples, bogged: deep.bogged, bogAt: mudTraction.bogSamples ?? null,
      forwardSpeed: deep.bogged ? 0 : movement.forward * deep.speed }];
  }))`);
  for (const sample of Object.values(handlingByVehicle)) assert.equal(sample.deepSamples, 6);
  assert.deepEqual(Object.values(handlingByVehicle).map(sample => sample.bogAt), [null, null, null, 4, 5, 6, 3, 6]);
  for (const id of [tankId, 'field-post-service-tank', 'mud-practice-recovery-rig']) {
    assert(handlingByVehicle[id].forwardSpeed > 0);
  }
  for (const id of [truckId, 'mud-practice-wrecker', 'field-post-duty-jeep', 'starting-farm-sedan', 'starting-farm-tractor']) {
    assert(handlingByVehicle[id].bogged);
  }
  await evaluate(`for (const selector of ['[data-require-exploration]', '[data-fog]']) {
    const toggle = document.querySelector(selector);
    if (toggle.checked) toggle.click();
  }`);
  if (capture) await screenshot('mud-practice-spawn');

  let tankInMud, tankBeyondMud, bogged;
  await key('w', true);
  try {
    tankInMud = await wait(state => state.groundHandling.bogSamples === 6 && state.tank.speed > 10 &&
      state.tank.speed < 40 && !state.groundHandling.bogged, 'the tank crawls through deep mud');
    if (capture) await screenshot('tracked-tank-crosses-deep-mud');
    tankBeyondMud = await wait(state => state.tank.x > tankInMud.tank.x + 240 && !state.groundHandling.mudSamples,
      'the tank reaches firm ground on the other side');
  } finally { await key('w', false); }
  await wait(state => Math.abs(state.tank.speed) < .01, 'the tank is parked beyond the mud');

  async function switchTo(id) {
    await evaluate(`document.querySelector('[data-open-roster]').click();
      document.querySelector('[data-roster-vehicle="${id}"]').click();
      document.querySelector('[data-confirm-transfer]').click();`);
    return wait(state => find(state, id).occupied, 'switch to ' + id);
  }
  await switchTo(truckId);
  await key('w', true);
  try {
    bogged = await wait(state => state.groundHandling.bogged && Math.abs(state.tank.speed) < .01, 'the truck bogs down in deep mud');
    const pushing = await wait(state => state.simulationTime > bogged.simulationTime + .55, 'forward input while bogged');
    assert(distance(pushing.tank, bogged.tank) < .01);
  } finally { await key('w', false); }
  await key('s', true);
  try {
    const reversing = await wait(state => state.simulationTime > bogged.simulationTime + 1.1, 'reverse input while bogged');
    assert(distance(reversing.tank, bogged.tank) < .01);
  } finally { await key('s', false); }
  if (capture) await screenshot('bogged-practice-truck');
  const pressT = async () => { await key('t', true); await key('t', false); };
  const rig = await switchTo(rigId);
  assert(distance(find(rig, truckId), bogged.tank) < .01);
  assert(distance(rig.tank, find(initial, rigId)) < .01);
  await pressT();
  const winching = await wait(state => state.vehicleRecovery.winching === truckId, 'winch reaches into the mud');
  const winchLength = winching.vehicleRecovery.winchCableLength;
  assert(winchLength > 50);
  await wait(state => distance(find(state, truckId), bogged.tank) > 20 && state.vehicleRecovery.winching === truckId,
    'winch moves the bogged truck while the rig stays parked');
  if (capture) await screenshot('winch-pulls-practice-truck-from-mud');
  const attached = await wait(state => state.vehicleRecovery.attached === truckId, 'tow bar attaches after the pull');
  assert(distance(rig.tank, attached.tank) < .01);
  assert(distance(find(attached, truckId), bogged.tank) > 60);

  const mudUnderLoad = () => evaluate(`(() => {
    const { prop, mudTraction } = fleet.vehicles.get('${truckId}');
    return battlefield.handling.sample({ x: prop.x, y: prop.y, heading: prop.angle },
      battlefield.water.revision, prop.footprint, mudTraction).mudSamples ?? 0;
  })()`);
  if (await mudUnderLoad()) {
    await key('w', true);
    try {
      await until(async () => await mudUnderLoad() === 0, 'tow the truck onto firm ground', 15000);
    } finally { await key('w', false); }
  }
  const onFirm = await wait(state => Math.abs(state.tank.speed) < .01, 'recovery rig parked on firm ground');
  assert.equal(await mudUnderLoad(), 0);
  await pressT();
  await wait(state => !state.vehicleRecovery.attached, 'tow released');
  const freed = await switchTo(truckId);
  assert(!freed.groundHandling.bogged);
  const parkedRig = find(freed, rigId);
  const facingRig = (parkedRig.x - freed.tank.x) * Math.sin(freed.tank.heading) -
    (parkedRig.y - freed.tank.y) * Math.cos(freed.tank.heading) > 0;
  const driveAway = facingRig ? 's' : 'w';
  await key(driveAway, true);
  let driving;
  try {
    driving = await wait(state => distance(state.tank, freed.tank) > 22 && Math.abs(state.tank.speed) > 15,
      'freed truck moves under its own power');
  } finally { await key(driveAway, false); }
  if (capture) await screenshot('truck-drives-after-extraction');

  return { rigId, staged, handlingByVehicle, tankCrawlSpeed: tankInMud.tank.speed,
    tankMudCrossingDistance: tankBeyondMud.tank.x - tankInMud.tank.x,
    boggedAt: { x: bogged.tank.x, y: bogged.tank.y }, winchLength,
    winchDistance: distance(find(attached, truckId), bogged.tank),
    recoveredDistance: distance(find(onFirm, truckId), bogged.tank), drivingDistance: distance(driving.tank, freed.tank) };
}
