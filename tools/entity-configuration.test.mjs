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

test('all migrated entity configuration loads and validates before use', async () => {
  const scope = vm.createContext({ console, URL });
  for (const script of ['js/config.js', 'js/map-objects.js', 'js/bridge-damage.js', 'js/vehicle-fleet.js',
    'js/tractor-interaction.js', 'js/object-damage.js', 'js/entity-configuration.js']) {
    vm.runInContext(await read(script), scope, { filename: script });
  }
  const loader = {
    async load(resource, { validate }) {
      const value = JSON.parse(await read(resource));
      const errors = validate(value);
      assert.deepEqual([...errors], [], `${resource}: ${errors.join('; ')}`);
      return value;
    },
  };
  await scope.loadEntityConfigurations(loader);

  const state = JSON.parse(vm.runInContext(`JSON.stringify({
    vehicleIds: vehicleProfileIds,
    vehicles: vehicleProfiles,
    buildingIds: buildingTypeIds,
    buildings: mapObjectTypes,
    damage: damageProfiles,
    bridgeIds: bridgeMaterialIds,
    bridges: bridgeProfiles,
    terrain: terrainProfiles,
    weapons: weaponProfiles,
    pushables: tractorProfiles,
  })`, scope));

  assert.equal(state.vehicles['player-tank'].massLb, 66140);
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
  assert.equal(state.pushables['farm-wagon'].transfer, 0.95);
  assert.ok(state.pushables['hay-bale'].rolling);

  const configurations = await jsonFiles(path.join(root, 'config'));
  assert.equal(configurations.length, 106, 'Expected every applicable per-entity configuration file.');
  for (const file of configurations) {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    assert.ok(parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Object.keys(parsed).length,
      `${file} must contain a non-empty JSON object.`);
  }
});
