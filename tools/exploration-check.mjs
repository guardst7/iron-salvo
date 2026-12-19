import assert from 'node:assert/strict';

export async function verifyExploration({ evaluate, snapshot, until, layout, send, mouse, touch, key, screenshot }) {
  const barn = 'lower-west-farm-barn';
  const movingContact = 'east-hamlet-saloon';
  const testArea = { x: -2180, y: 1920 };
  const observeFrom = { x: -2350, y: 1910 };
  const withdrawTo = { x: -2580, y: 1420 };
  const mark = state => state.exploration.contacts.find(vehicle => vehicle.id === movingContact);
  const initial = await until(async () => (await snapshot())?.exploration && snapshot(), 'first exploration frame');
  assert(initial.exploration.fog && initial.exploration.requireExploration);
  const sources = initial.exploration.sources.map(({ id }) => id);
  assert(sources.includes('field-post-recovery-rig') && sources.includes('field-guard-shack-south'));
  assert(sources.includes('east-bridge-light-tank'), 'parked Allied vehicle away from player shares sight');
  assert(!sources.includes('west-farm-saloon'));
  assert.equal(mark(initial), undefined);
  await key('w', true);
  try {
    await until(async () => (await snapshot()).tank.x > -2525, 'keyboard drive through the main gate', 20000);
  } finally { await key('w', false); }
  const relocate = async ({ x, y }) => {
    await evaluate(`Object.assign(tank, {x:${x}, y:${y}, speed:0}); fleet.sync(); exploration.update();`);
    return snapshot();
  };
  const viewState = point => evaluate(`exploration.visibilityAt(${point.x}, ${point.y})`);
  const remember = () => evaluate(`exploration.scene.inspect().find(prop => prop.id === '${barn}')`);
  const watch = async name => {
    await evaluate(`Object.assign(camera, { x: -2440, y: 1870 }); render();`);
    await screenshot(name);
  };
  const pixels = () => evaluate(`(() => {
    Object.assign(camera, {x:-2440,y:1870});
    render();
    const p = worldToScreen(${testArea.x},${testArea.y});
    return Array.from(context.getImageData(p.x - 25, p.y - 25, 50, 50).data);
  })()`);
  const delta = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;

  assert.equal(await viewState(testArea), 'hidden');
  await relocate(observeFrom);
  assert.equal(await viewState(testArea), 'live');
  const intact = await remember();
  await watch('live-intact');
  await relocate(withdrawTo);
  assert.equal(await viewState(testArea), 'remembered');
  const before = await pixels();
  await evaluate(`(() => {
    for (let i = 0; i < 20; i++) objectDamage.shell({fixture:'${barn}', x:-2180, y:1920, nx:0, ny:1});
    const { prop } = fleet.vehicles.get('${movingContact}');
    Object.assign(prop, {x:-2168, y:1870});
    exploration.update();
  })()`);
  assert.equal((await snapshot()).damage.find(({ id }) => id === barn).stage, 'ruined');
  assert.deepEqual(await remember(), intact);
  assert(delta(before, await pixels()) < 2, 'rendered roof is unchanged while no Allied source can see it');
  assert.equal(mark(await snapshot()), undefined, 'new contact stays hidden outside Allied sight');
  await watch('remembered-intact');

  const uiPoint = selector => evaluate(`(() => {
    const { x, y, width, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return { x:x+width/2, y:y+height/2 };
  })()`);
  const click = async selector => {
    const { x, y } = await uiPoint(selector);
    await mouse('mousePressed', x, y);
    await mouse('mouseReleased', x, y);
  };
  const tap = async selector => {
    await touch('touchStart', [await uiPoint(selector)]);
    await touch('touchEnd', []);
  };
  async function options(input, indexes) {
    await input('[data-open-settings]');
    assert(await evaluate("document.querySelector('#field-settings').open"));
    for (const selector of indexes) await input(selector);
    await input('#field-settings form button');
  }

  const far = { x: 4300, y: 4300 };
  await options(click, ['[data-fog]']);
  assert.equal(await viewState(testArea), 'live', 'explored area stays live with fog off');
  assert.equal(await viewState(far), 'hidden');
  assert(mark(await snapshot())?.live);
  await options(click, ['[data-require-exploration]']);
  assert.equal(await viewState(far), 'live');
  await options(click, ['[data-fog]']);
  assert.equal(await viewState(far), 'remembered');
  assert.equal(await viewState(testArea), 'remembered');
  assert.deepEqual(await remember(), intact, 'options never overwrite observed history');
  await options(click, ['[data-require-exploration]']);
  assert.equal(await viewState(far), 'hidden');

  await relocate(observeFrom);
  assert.equal(await viewState(testArea), 'live');
  assert(mark(await snapshot())?.live);
  assert(intact.standing && !(await remember()).standing);
  assert(delta(before, await pixels()) > 10, 'live ruined building differs from the frozen intact roof');
  await watch('live-return');

  // Two off-camera parked support vehicles cover the same point.
  const overlap = { x: 1960, y: 980 };
  assert.equal(await viewState(overlap), 'live');
  await evaluate(`fleet.vehicles.get('east-bridge-light-tank').integrity = 0; exploration.update();`);
  assert.equal(await viewState(overlap), 'live');
  await evaluate(`
    fleet.vehicles.get('east-bridge-maintenance').integrity = 0;
    fleet.vehicles.get('east-bridge-fuel-truck').integrity = 0;
    exploration.update();
  `);
  assert.equal(await viewState(overlap), 'remembered');
  const southOfPost = { x: -3295, y: 2430 };
  // The practice pad overlaps the shack's sight. Remove those sources for this isolation check.
  await evaluate(`(() => {
    for (const vehicle of fleet.vehicles.values()) if (vehicle.prop.id.startsWith('train-practice-rig-')) {
      vehicle.integrity = 0;
    }
    exploration.update();
  })()`);
  assert.equal(await viewState(southOfPost), 'live', 'a remote guard shack reveals nearby terrain');
  await evaluate(`(() => {
    for (let i = 0; i < 20; i++) {
      objectDamage.shell({ fixture: 'field-guard-shack-south', x: -3295, y: 2067, nx: 0, ny: 1 });
    }
    exploration.update();
  })()`);
  assert.equal(await viewState(southOfPost), 'remembered', 'destroyed Allied structure stops contributing sight');

  const beforeTravel = await snapshot();
  await evaluate("document.querySelector('#camera').value = 'hull'");
  for (const point of [{ x: 1200, y: 725 }, { x: 3900, y: 870 }, { x: 3820, y: 4330 }, observeFrom]) {
    await relocate(point);
    await evaluate('Object.assign(camera,{x:tank.x,y:tank.y}); render()');
  }
  const afterTravel = await snapshot();
  assert.equal(afterTravel.camera.mode, 'hull');
  assert(afterTravel.rememberedTerrain.evictions > beforeTravel.rememberedTerrain.evictions);
  assert((await remember()).standing === false, 'remembered scenery survives terrain cache eviction');
  await evaluate("document.querySelector('#camera').value = 'north'");
  const warmRenderMs = await evaluate(`(() => Array.from({length: 12}, () => {
    const start = performance.now();
    render();
    return performance.now() - start;
  }))()`);

  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
  await layout(414, 860, true);
  await until(async () => (await snapshot()).view.width === 414, 'portrait layout');
  await tap('[data-open-settings]');
  await screenshot('portrait-settings');
  await tap('[data-require-exploration]');
  await tap('#field-settings form button');
  await layout(860, 414, true);
  await until(async () => (await snapshot()).view.width === 860, 'landscape layout');
  await tap('[data-open-map]');
  assert(await evaluate("document.querySelector('#field-map').open"));
  await screenshot('landscape-map');
  await tap('#field-map form button');
  await options(tap, ['[data-fog]']);
  await send('Page.reload');
  const relaunched = await until(async () => {
    const state = await snapshot();
    return state?.exploration && !state.exploration.fog && !state.exploration.requireExploration && state;
  }, 'both preferences persisted across relaunch');
  assert.equal(relaunched.exploration.exploredCount, initial.exploration.exploredCount);
  return { sharedSightSources: sources, rememberedBuilding: intact, hiddenChangesVerified: true,
    contactAppearsOnReturn: true, fourSettingCombinations: true, touchLayouts: ['portrait', 'landscape'],
    preferencesPersisted: true, originalExploredCells: initial.exploration.exploredCount,
    terrainCache: { live: afterTravel.terrain, remembered: afterTravel.rememberedTerrain },
    warmRenderMs };
}
