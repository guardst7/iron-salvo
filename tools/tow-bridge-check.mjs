import assert from 'node:assert/strict';

export async function verifyTowBridge({ evaluate, snapshot, until, key, screenshot }) {
  const rigId = 'field-post-recovery-rig';
  const loadId = 'player-tank';
  const east = Math.PI / 2;
  await until(() => snapshot(), 'game startup');
  const started = await evaluate(`fleet.beginTransfer(${JSON.stringify(rigId)}, true)`);
  assert(started, 'the parked heavy recovery rig is available for the bridge test');
  const rigControl = await until(async () => {
    const state = await snapshot();
    return state.vehicles.find(vehicle => vehicle.id === rigId)?.occupied && state;
  }, 'take control of the heavy recovery rig');
  const setup = await evaluate(`(() => {
    const deck = Array.from(battlefield.decks).find(item => item.bridgeMaterial === 'wood');
    const rig = fleet.active;
    const load = fleet.vehicles.get(${JSON.stringify(loadId)});
    if (!deck || deck.bridgeSections.some(section => section.integrity <= 0)) throw Error('Starting bridge is not intact');
    const gap = 26;
    const loadX = deck.x - (rig.prop.footprint.length + load.prop.footprint.length) / 2 - gap;
    fleet.moveParkedVehicle(load, {x:loadX, y:deck.y, heading:${east}});
    load.integrity = 0;
    const start = {x:deck.x, y:deck.y, heading:${east}};
    if (!solidContact.canOccupy(start, worldBounds, rig.prop.footprint, new Set([rig.prop.id, load.prop.id]))) {
      throw Error('Recovery rig test pose is blocked');
    }
    Object.assign(tank, {...start, speed:0, turret:0});
    fleet.sync();
    Object.assign(camera, {x:deck.x,y:deck.y});
    exploration.update();
    return {x:deck.x,y:deck.y,loadX,rigLength:rig.prop.footprint.length,loadLength:load.prop.footprint.length,
      sections:deck.bridgeSections.map(section => section.integrity)};
  })()`);
  assert(rigControl.vehicles.find(vehicle => vehicle.id === rigId).occupied);
  await screenshot('loaded-tow-west-approach');
  await key('t', true); await key('t', false);
  const attached = await until(async () => {
    const state = await snapshot();
    return state.vehicleRecovery.attached === loadId ? state : null;
  }, 'attach the disabled tank at the bridge approach');
  assert.equal(attached.vehicleRecovery.message.includes('supported ground'), false);
  await key('w', true);
  let midpoint;
  let crossed;
  try {
    midpoint = await until(async () => {
      const state = await snapshot();
      if (/unsupported water|clear of the river/i.test(state.vehicleRecovery.message)) {
        throw Error(`Tow was rejected on the bridge: ${state.vehicleRecovery.message}`);
      }
      return state.tank.x > setup.x + 75 ? state : null;
    }, 'both tow vehicles enter the intact bridge', 14000);
    await screenshot('loaded-tow-on-intact-bridge');
    crossed = await until(async () => {
      const state = await snapshot();
      if (/unsupported water|clear of the river/i.test(state.vehicleRecovery.message)) {
        throw Error(`Tow was rejected on the bridge: ${state.vehicleRecovery.message}`);
      }
      const rig = state.vehicles.find(vehicle => vehicle.id === rigId);
      const load = state.vehicles.find(vehicle => vehicle.id === loadId);
      return rig.x > setup.x + 310 && load.x > setup.x + 172 ? state : null;
    }, 'recovery rig and full tank footprint clear the eastern bank', 18000);
  } finally {
    await key('w', false);
  }
  assert.equal(crossed.vehicleRecovery.attached, loadId);
  assert(crossed.tank.x > midpoint.tank.x);
  await screenshot('loaded-tow-across-intact-bridge');
  const damagedDeck = await evaluate(`(() => {
    const deck = Array.from(battlefield.decks).find(item => item.bridgeMaterial === 'wood');
    const rig = fleet.active, load = fleet.vehicles.get(${JSON.stringify(loadId)});
    deck.bridgeSections[1].integrity = 0;
    const loadX = deck.x - (rig.prop.footprint.length + load.prop.footprint.length) / 2 - 26;
    fleet.moveParkedVehicle(load, {x:loadX,y:deck.y,heading:${east}});
    Object.assign(tank,{x:deck.x,y:deck.y,heading:${east},speed:0});
    fleet.sync();
    return vehicleRecovery.moveLoaded({x:deck.x+1,y:deck.y,heading:${east}},null,false);
  })()`);
  assert.match(damagedDeck?.reason ?? '', /unsupported water/,
    'a collapsed bridge section does not count as support for the loaded pair');
  return {
    bridge: {x:setup.x,y:setup.y,material:'wood',sectionIntegrity:setup.sections},
    rigId, loadId, initialLoadX:setup.loadX,
    rigLength:setup.rigLength, loadLength:setup.loadLength,
    midpoint:{rigX:midpoint.tank.x,loadX:midpoint.vehicles.find(vehicle => vehicle.id === loadId).x},
    crossed:{rigX:crossed.tank.x,loadX:crossed.vehicles.find(vehicle => vehicle.id === loadId).x},
    towStayedAttached:true, collapsedDeckBlocked:damagedDeck.reason,
  };
}
