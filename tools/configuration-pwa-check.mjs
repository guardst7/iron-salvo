import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const lightTank = process.argv.includes('--light-tank');
const allEntities = process.argv.includes('--all-entities');
const configDirectory = join(root, 'config');
const fixture = join(configDirectory, 'phase2-offline-check.json');
const madeDirectory = !existsSync(configDirectory);
if (!lightTank && !allEntities) assert(!existsSync(fixture), 'Refusing to replace an existing configuration file.');

function configurationPaths(directory = configDirectory, prefix = 'config') {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? configurationPaths(join(directory, entry.name), `${prefix}/${entry.name}`)
    : entry.name.endsWith('.json') ? [`${prefix}/${entry.name}`] : []).sort();
}

try {
  if (!lightTank && !allEntities) {
    if (madeDirectory) mkdirSync(configDirectory);
    writeFileSync(fixture, '{"phase2":"offline-cache-check","schemaVersion":1}\n');
  }
  const verifyArguments = ['--configuration-pwa'];
  if (lightTank) verifyArguments.push('--light-tank-config-pwa');
  if (allEntities) verifyArguments.push('--entity-config-pwa');
  execFileSync(process.execPath, [join(root, 'tools', 'verify-browser.mjs'), ...verifyArguments], {
    cwd: root, stdio: 'inherit',
  });
  const resultsDirectory = lightTank ? 'configuration/light-tank-pwa' : allEntities ? 'configuration/phase3-pwa' : 'configuration-infrastructure';
  const evidenceDirectory = process.env.IRON_SALVO_EVIDENCE || join(root, 'evidence', resultsDirectory);
  const results = JSON.parse(readFileSync(join(evidenceDirectory, 'browser-results.json'), 'utf8'));
  if (lightTank) {
    for (const name of ['tuning', 'definition']) {
      const path = `config/vehicles/light-tank/${name}.json`;
      const expected = JSON.parse(readFileSync(join(configDirectory, 'vehicles', 'light-tank', `${name}.json`), 'utf8'));
      assert.deepEqual(results.lightTankFilesInInstallCache[path], expected);
      assert.deepEqual(results.lightTankFilesFetchedOffline[path], expected);
    }
    console.log('Both light-tank JSON files were included in the offline release and fetched from cache with the server offline.');
  } else if (allEntities) {
    const paths = configurationPaths();
    assert.deepEqual(Object.keys(results.entityConfigurationFilesInInstallCache).sort(), paths);
    assert.deepEqual(results.entityConfigurationFilesFetchedOffline, results.entityConfigurationFilesInInstallCache);
    for (const path of paths) {
      const expected = JSON.parse(readFileSync(join(root, path), 'utf8'));
      assert.deepEqual(results.entityConfigurationFilesFetchedOffline[path], expected, `${path} differs from production JSON.`);
    }
    console.log(`All ${paths.length} production entity JSON files were cached and fetched with the origin offline.`);
  } else {
    assert.deepEqual(results.configurationInInstallCache, { phase2: 'offline-cache-check', schemaVersion: 1 });
    assert.deepEqual(results.configurationFetchedOffline, { phase2: 'offline-cache-check', schemaVersion: 1 });
    console.log('Configuration JSON was included in the versioned offline release and fetched successfully with the server offline.');
  }
} finally {
  if (!lightTank && !allEntities) {
    if (existsSync(fixture)) unlinkSync(fixture);
    if (madeDirectory && existsSync(configDirectory)) rmdirSync(configDirectory);
  }
}
