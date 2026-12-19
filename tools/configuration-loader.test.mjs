import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';

const source = await readFile(new URL('../js/configuration-loader.js', import.meta.url), 'utf8');

function loaderFor(fetchJson, baseUrl = 'https://example.test/iron-salvo/index.html') {
  const scope = vm.createContext({ URL });
  vm.runInContext(source, scope, { filename: 'js/configuration-loader.js' });
  return scope.createConfigurationLoader({ fetchJson, baseUrl });
}

function response(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, text: async () => body };
}

test('loads project-relative JSON, validates it, and reuses the parsed value', async () => {
  let requests = 0;
  const urls = [];
  const loader = loaderFor(async url => {
    requests++;
    urls.push(url);
    return response('{"speed":120,"massLb":32000}');
  });
  const validate = value => Number.isFinite(value.speed) && value.massLb > 0 ? [] : ['speed and massLb must be valid'];
  const first = await loader.load('config/vehicles/light-tank/tuning.json', { label: 'Light tank tuning', validate });
  const second = await loader.load('config/vehicles/light-tank/tuning.json', { label: 'Light tank tuning', validate });
  assert.equal(first, second);
  assert.deepEqual({ ...first }, { speed: 120, massLb: 32000 });
  assert.equal(requests, 1);
  assert.equal(urls[0], 'https://example.test/iron-salvo/config/vehicles/light-tank/tuning.json');
});

test('reports schema validation errors with the entity label', async () => {
  const loader = loaderFor(async () => response('{"speed":"fast"}'));
  await assert.rejects(loader.load('config/vehicles/light-tank/tuning.json', {
    label: 'Light tank tuning',
    validate: value => Number.isFinite(value.speed) ? [] : ['speed must be a finite number'],
  }), /Light tank tuning.*speed must be a finite number/);
});

test('reports invalid JSON and HTTP failures clearly', async () => {
  const invalid = loaderFor(async () => response('{broken'));
  await assert.rejects(invalid.load('config/vehicles/light-tank/definition.json', {
    label: 'Light tank definition', validate: () => [],
  }), /Light tank definition.*invalid JSON/);

  const missing = loaderFor(async () => response('missing', 404));
  await assert.rejects(missing.load('config/buildings/house/definition.json', {
    label: 'House definition', validate: () => [],
  }), /House definition.*HTTP 404/);
});

test('rejects missing validators and paths outside the project', async () => {
  const loader = loaderFor(async () => response('{}'));
  await assert.rejects(loader.load('config/test.json'), /a validator is required/);
  await assert.rejects(loader.load('../private.json', { validate: () => [] }), /inside the application directory/);
  await assert.rejects(loader.load('https://elsewhere.test/config.json', { validate: () => [] }), /project-relative JSON path/);
});
