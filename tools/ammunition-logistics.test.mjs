import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../js/ammunition-logistics.js', import.meta.url), 'utf8');
const context = { globalThis: null };
context.globalThis = context;
vm.createContext(context);
vm.runInContext(source, context);
const create = context.createAmmunitionLogistics;
const profiles = { 'tank-shell': {}, 'machine-gun-round': {} };
const vehicle = (capacity = {}, supply = {}) => create(profiles).initialize({}, capacity, supply);

test('initializes independent full inventories', () => {
  const a = vehicle({ 'tank-shell': 48 });
  const b = vehicle({ 'tank-shell': 30 });
  assert.equal(a.ammunition['tank-shell'], 48);
  assert.equal(b.ammunition['tank-shell'], 30);
  assert.notEqual(a.ammunition, b.ammunition);
});

test('consumes only valid available whole rounds and never goes negative', () => {
  const logistics = create(profiles);
  const tank = logistics.initialize({}, { 'tank-shell': 2 });
  assert.equal(logistics.consume(tank, 'tank-shell', 1), true);
  assert.equal(logistics.consume(tank, 'tank-shell', 2), false);
  assert.equal(logistics.consume(tank, 'tank-shell', 0), false);
  assert.equal(logistics.consume(tank, 'tank-shell', 1.5), false);
  assert.equal(tank.ammunition['tank-shell'], 1);
});

test('supports independent ammunition types', () => {
  const logistics = create(profiles);
  const tank = logistics.initialize({}, { 'tank-shell': 2, 'machine-gun-round': 10 });
  assert.equal(logistics.consume(tank, 'tank-shell', 1), true);
  assert.equal(tank.ammunition['machine-gun-round'], 10);
});

test('transfers conserve stock and clamp source and recipient limits', () => {
  const logistics = create(profiles);
  const truck = logistics.initialize({}, {}, { 'tank-shell': 5 });
  const tank = logistics.initialize({}, { 'tank-shell': 3 });
  tank.ammunition['tank-shell'] = 0;
  assert.equal(logistics.transfer(truck, tank, 'tank-shell', 9), 3);
  assert.equal(truck.ammunitionSupply['tank-shell'] + tank.ammunition['tank-shell'], 5);
  assert.equal(logistics.transfer(truck, tank, 'tank-shell', 1), 0);
  assert.equal(logistics.transfer(truck, tank, 'machine-gun-round', 1), 0);
  assert.equal(logistics.transfer(tank, truck, 'tank-shell', 1), 0);
  assert.equal(logistics.transfer(truck, tank, 'tank-shell', -1), 0);
});

test('Armory replenishes supply stock up to configured capacity', () => {
  const logistics = create(profiles);
  const truck = logistics.initialize({}, {}, { 'tank-shell': 8 });
  truck.ammunitionSupply['tank-shell'] = 2;
  assert.equal(logistics.refillSupply(truck, 'tank-shell', 10), 6);
  assert.equal(truck.ammunitionSupply['tank-shell'], 8);
});

test('Armory refills combat ammunition without changing its supply stock', () => {
  const logistics = create(profiles);
  const vehicle = logistics.initialize({}, { 'tank-shell': 3 }, { 'tank-shell': 8 });
  vehicle.ammunition['tank-shell'] = 1;
  assert.equal(logistics.refill(vehicle, 'tank-shell', 1.5), 0);
  assert.equal(logistics.refill(vehicle, 'tank-shell', 5), 2);
  assert.equal(vehicle.ammunition['tank-shell'], 3);
  assert.equal(vehicle.ammunitionSupply['tank-shell'], 8);
});

test('rejects invalid configured inventory values', () => {
  const logistics = create(profiles);
  assert.throws(() => logistics.initialize({}, { 'tank-shell': -1 }));
  assert.throws(() => logistics.initialize({}, { unknown: 3 }));
  assert.throws(() => logistics.initialize({}, {}, { 'tank-shell': 1.2 }));
});

