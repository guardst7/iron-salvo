#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFile } = require('node:child_process');

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
}

const root = path.resolve(option('--root', path.join(__dirname, '..')));
const port = Number(option('--port', process.env.IRON_SALVO_DEV_PORT || 4173));
const shouldOpen = process.argv.includes('--open');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Invalid port. Choose a number from 1 to 65535 with --port.');
  process.exit(2);
}

const mime = new Map([
  ['.css', 'text/css; charset=utf-8'], ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'], ['.jpeg', 'image/jpeg'], ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'], ['.otf', 'font/otf'], ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'], ['.ttf', 'font/ttf'], ['.wasm', 'application/wasm'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'], ['.webp', 'image/webp'],
  ['.woff', 'font/woff'], ['.woff2', 'font/woff2'], ['.xml', 'application/xml; charset=utf-8'],
]);

function runtimeFiles() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"?#]+)" defer>/g)]
    .map(match => match[1].split('/').join(path.sep));
  const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="([^"?#]+)">/g)]
    .map(match => match[1].split('/').join(path.sep));
  return new Set(['index.html', ...stylesheets, ...scripts]);
}

let runtime;
try {
  runtime = runtimeFiles();
} catch (error) {
  console.error(`Cannot read the application entry point in ${root}: ${error.message}`);
  process.exit(2);
}

function allowed(relative) {
  if (runtime.has(relative)) return true;
  if (relative.startsWith(`assets${path.sep}`) || relative.startsWith('assets/')) return true;
  return (relative.startsWith(`config${path.sep}`) || relative.startsWith('config/')) &&
    path.extname(relative).toLowerCase() === '.json';
}

function withinRoot(candidate) {
  const relative = path.relative(root, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

const server = http.createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }
  if (pathname.includes('\0') || pathname.includes('\\')) {
    response.writeHead(400).end('Bad request');
    return;
  }
  if (pathname === '/') pathname = '/index.html';
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some(segment => segment === '.' || segment === '..')) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  const relative = segments.join(path.sep);
  if (!allowed(relative)) {
    response.writeHead(404).end('Not found');
    return;
  }

  const target = path.resolve(root, relative);
  if (!withinRoot(target)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const real = await fs.promises.realpath(target);
    if (!withinRoot(real)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const info = await fs.promises.stat(real);
    if (!info.isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    const type = mime.get(path.extname(real).toLowerCase());
    if (!type) {
      response.writeHead(415).end('Unsupported file type');
      return;
    }
    response.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(real).pipe(response);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500)
      .end(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 'Not found' : 'Server error');
  }
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Close the other server or start with --port <number>.`);
  } else {
    console.error(`Development server failed: ${error.message}`);
  }
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`Iron Salvo development server: ${url}`);
  console.log('Serving application files from the repository; press Ctrl+C to stop.');
  if (shouldOpen) {
    const command = process.platform === 'win32' ? 'cmd.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/d', '/s', '/c', 'start', '""', url] : [url];
    execFile(command, args, error => {
      if (error) console.error(`Could not open the browser automatically. Visit ${url}`);
    });
  }
});
