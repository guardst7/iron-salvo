import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => readFile(path.join(root, relative), 'utf8');

async function jsonFiles(directory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) output.push(...await jsonFiles(absolute));
    else if (entry.name.endsWith('.json')) output.push(absolute);
  }
  return output;
}

test('all migrated entity configuration loads and validates before use', async t => {
  const scope = vm.createContext({ console, URL });
  for (const script of ['js/config.js', 'js/ammunition-logistics.js', 'js/map-objects.js', 'js/bridge-damage.js', 'js/vehicle-fleet.js',
    'js/tractor-interaction.js', 'js/object-damage.js', 'js/entity-configuration.js']) {
    vm.runInContext(await read(script), scope, { filename: script });
  }
  const loadedConfigurations = new Set();
  const loader = {
    async load(resource, { validate }) {
      const value = JSON.parse(await read(resource));
      const errors = validate(value);
      assert.deepEqual([...errors], [], `${resource}: ${errors.join('; ')}`);
      loadedConfigurations.add(path.join(root, resource));
      return value;
    },
  };
  await scope.loadEntityConfigurations(loader);

  const state = JSON.parse(vm.runInContext(`JSON.stringify({
    vehicleIds: vehicleProfileIds,
    globalFuelMultiplier: fuelConsumptionMultiplier,
    vehicles: vehicleProfiles,
    buildingIds: buildingTypeIds,
    buildings: mapObjectTypes,
    damage: damageProfiles,
    bridgeIds: bridgeMaterialIds,
    bridges: bridgeProfiles,
    ammunition: ammunitionProfiles,
    terrain: terrainProfiles,
    weapons: weaponProfiles,
    pushables: tractorProfiles,
  })`, scope));

  assert.equal(state.vehicles['player-tank'].massLb, 66140);
  assert.equal(state.vehicles['player-tank'].fuelConsumptionMultiplier, 1);
  assert.equal(state.vehicles['light-tank'].movement.forward, 175);
  assert.equal(state.vehicles['player-tank'].water.wadingDepth, 0.72);
  assert.equal(state.buildings['field-canvas-tent'].damageProfile, 'field-canvas');
  assert.equal(state.buildings['field-large-tent'].damageProfile, 'field-canvas');
  assert.equal(state.buildings['field-large-tent'].rotates, true);
  assert.equal(state.damage['field-canvas'].fitRuin, true);
  assert.equal(state.damage['corrugated-barn'].ramSpeed, 110);
  assert.equal(state.damage['red-barn'].fitRuin, undefined);
  assert.equal(state.bridges.wood.integrity, 80);
  assert.ok(state.terrain.mud.tuning.tracked);
  assert.equal(state.weapons['tank-cannon'].projectileSpeed, 720);
  assert.equal(state.weapons['tank-cannon'].ammunitionType, 'tank-shell');
  assert.equal(state.weapons['tank-cannon'].roundsPerShot, 1);
  assert.equal(state.ammunition['tank-shell'].maximumVehicleLoad, 48);
  assert.equal(state.vehicles['player-tank'].ammunitionCapacity['tank-shell'], 48);
  await t.test('the dedicated ammunition truck supplies rounds and the maintenance truck does not', async () => {
    const supplyTruck = state.vehicles['ammunition-truck'];
    assert.equal(supplyTruck.ammunitionSupply['tank-shell'], 120);
    assert.equal(supplyTruck.armed, false);
    assert.equal(state.vehicles['maintenance-truck'].ammunitionSupply, undefined);
    assert.equal(state.buildings['ammunition-truck'].asset, 'ammunition-truck');
    const sprite = await readFile(path.join(root, 'assets', 'ammunition-truck.png'));
    assert.equal(sprite.toString('hex', 0, 8), '89504e470d0a1a0a');
  });
  assert.equal(state.pushables['farm-wagon'].transfer, 0.95);
  assert.ok(state.pushables['hay-bale'].rolling);

  const configurations = await jsonFiles(path.join(root, 'config'));
  assert.deepEqual([...loadedConfigurations].sort(), configurations.sort(),
    'Every per-entity configuration file should be loaded and validated.');
  for (const file of configurations) {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    assert.ok(parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Object.keys(parsed).length,
      `${file} must contain a non-empty JSON object.`);
  }
  await t.test('rejects an armed vehicle inventory that cannot cover one shot', async () => {
    const invalidLoader = {
      async load(resource, options) {
        const value = await loader.load(resource, options);
        if (resource === 'config/vehicles/player-tank/definition.json') value.ammunitionCapacity['tank-shell'] = 0;
        return value;
      },
    };
    await assert.rejects(scope.loadEntityConfigurations(invalidLoader), /ammunition capacity must cover at least one shot/);
  });
});
