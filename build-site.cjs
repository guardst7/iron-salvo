const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const output = path.resolve(process.argv[2] || '_site');
if (output === root || root.startsWith(output + path.sep)) throw new Error('Choose a separate output directory.');

const workerSource = 'assets/pwa/sw.js';
const read = name => fs.readFileSync(path.join(root, name));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const htmlSource = read('index.html').toString('utf8');
const worker = read(workerSource).toString('utf8');
const scripts = Array.from(htmlSource.matchAll(/<script src="([^"/][^"]*)" defer>/g), match => match[1]);
const stylesheets = Array.from(htmlSource.matchAll(/<link rel="stylesheet" href="([^"/][^"]*)">/g), match => match[1]);
const assets = fs.readdirSync(path.join(root, 'assets'), { recursive: true }).map(name => name.split(path.sep).join('/'))
  .filter(name => name.endsWith('.png') || name === 'pwa/manifest.webmanifest')
  .map(name => `assets/${name}`);
const configuration = fs.existsSync(path.join(root, 'config'))
  ? fs.readdirSync(path.join(root, 'config'), { recursive: true }).map(name => name.split(path.sep).join('/'))
    .filter(name => name.endsWith('.json')).map(name => `config/${name}`)
  : [];
const sources = [...new Set([...stylesheets, ...scripts, ...assets, ...configuration])].sort().map(name => [name, read(name)]);
const release = process.argv[3] || hash(JSON.stringify([htmlSource, worker, sources.map(([name, bytes]) => [name, hash(bytes)])])).slice(0, 16);
if (!/^[a-z0-9-]+$/i.test(release)) throw new Error('Invalid release identifier.');

const htmlMarker = '<meta name="iron-salvo-release" content="">';
const workerMarker = '// BUILD_DATA';
const manifestMarker = '<!-- APP_MANIFEST -->';
if (!htmlSource.includes(htmlMarker) || !htmlSource.includes(manifestMarker) || !worker.includes(workerMarker)) throw new Error('Missing release marker.');
const html = Buffer.from(htmlSource.replace(htmlMarker, `<meta name="iron-salvo-release" content="${release}">`)
  .replace(manifestMarker, '<link rel="manifest" href="assets/pwa/manifest.webmanifest">'));
const files = [['index.html', html], ...sources];
const inventory = files.map(([name, bytes]) => [name, hash(bytes)]);
const builtWorker = worker.replace(workerMarker,
  `const RELEASE = ${JSON.stringify(release)};\nconst INVENTORY = ${JSON.stringify(inventory, null, 2)};`);

for (const [name, contents] of [...files, ['service-worker.js', builtWorker], ['.nojekyll', '']]) {
  const destination = path.join(output, name);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, contents);
}
console.log(`Built Iron Salvo ${release} with ${inventory.length} offline files.`);
