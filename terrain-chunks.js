const terrainChunkSize = 384;
const terrainGutter = 48;

function chunkRange([left, top, right, bottom]) {
  return [Math.floor(left / terrainChunkSize), Math.floor(top / terrainChunkSize),
    Math.ceil(right / terrainChunkSize) - 1, Math.ceil(bottom / terrainChunkSize) - 1];
}

function* chunkCells([left, top, right, bottom]) {
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) yield { x, y, key: `${x},${y}` };
  }
}

function indexTerrainItems(items, radius) {
  const cells = new Map();
  items.forEach((item, order) => {
    const r = radius(item);
    for (const { key } of chunkCells(chunkRange([item.x - r, item.y - r, item.x + r, item.y + r]))) {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(order);
    }
  });
  return bounds => {
    const found = new Set();
    for (const { key } of chunkCells(chunkRange(bounds))) {
      for (const order of cells.get(key) ?? []) found.add(order);
    }
    return Array.from(found).sort((a, b) => a - b).map(order => items[order]);
  };
}

function visibleTerrain(camera, view) {
  const w = view.width / (2 * view.zoom);
  const h = view.height / (2 * view.zoom);
  const x = Math.abs(camera.cos) * w + Math.abs(camera.sin) * h + 2;
  const y = Math.abs(camera.sin) * w + Math.abs(camera.cos) * h + 2;
  return [camera.x - x, camera.y - y, camera.x + x, camera.y + y];
}

function createTerrainChunks(paintGround) {
  const size = terrainChunkSize;
  const gutter = terrainGutter;
  const cache = new Map();
  const scratch = document.createElement('canvas');
  scratch.width = scratch.height = size + 2 * gutter;
  const paint = scratch.getContext('2d', { alpha: false });
  const assembled = document.createElement('canvas');
  const stitch = assembled.getContext('2d', { alpha: false });
  const stats = { initialChunks: 0, backgroundBuilds: 0, visibleMisses: 0,
    resizeBuilds: 0, evictions: 0, peakChunks: 0, maxBakeMs: 0 };
  let wanted = [];
  let wantedKey;
  let viewKey;
  let pending = false;
  let priming = true;

  function bake({ x, y, key }) {
    const start = performance.now();
    paintGround(paint, x * size - gutter, y * size - gutter, scratch.width);
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    tile.getContext('2d', { alpha: false }).drawImage(scratch, gutter, gutter, size, size, 0, 0, size, size);
    cache.set(key, tile);
    stats.peakChunks = Math.max(stats.peakChunks, cache.size);
    stats.maxBakeMs = Math.max(stats.maxBakeMs, performance.now() - start);
  }

  function schedule() {
    if (pending || priming || wanted.every(cell => cache.has(cell.key))) return;
    pending = true;
    const run = () => {
      pending = false;
      const next = wanted.find(cell => !cache.has(cell.key));
      if (next) {
        bake(next);
        stats.backgroundBuilds++;
      }
      schedule();
    };
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 32 });
    else window.setTimeout(run, 0);
  }

  function track(camera, view, dx = 0, dy = 0) {
    // The diagonal covers any hull heading. A full extra chunk buys preparation time.
    const radius = Math.hypot(view.width, view.height) / (2 * view.zoom) + size + 2;
    const range = chunkRange([camera.x - radius, camera.y - radius, camera.x + radius, camera.y + radius]);
    const signature = range.join(',');
    if (signature !== wantedKey) {
      wantedKey = signature;
      wanted = Array.from(chunkCells(range));
      const keep = new Set(wanted.map(cell => cell.key));
      for (const key of cache.keys()) {
        if (!keep.has(key)) {
          cache.delete(key);
          stats.evictions++;
        }
      }
    }
    // Bias the order toward motion without dropping the ring behind the tank.
    const aimX = (camera.x + dx) / size;
    const aimY = (camera.y + dy) / size;
    const distance = cell => (cell.x + .5 - aimX) ** 2 + (cell.y + .5 - aimY) ** 2;
    wanted.sort((a, b) => distance(a) - distance(b));
    schedule();
  }

  function fillVisible(camera, view, counter) {
    const range = chunkRange(visibleTerrain(camera, view));
    for (const cell of chunkCells(range)) {
      if (!cache.has(cell.key)) {
        bake(cell);
        stats[counter]++;
      }
    }
    return range;
  }

  return {
    refresh(bounds) {
      for (const cell of chunkCells(chunkRange(bounds))) {
        if (cache.has(cell.key)) bake(cell);
      }
      viewKey = null;
    },
    async prime(camera, view) {
      track(camera, view);
      for (const cell of wanted) {
        bake(cell);
        stats.initialChunks++;
        if (stats.initialChunks % 4 === 0) await new Promise(resolve => window.setTimeout(resolve, 0));
      }
      priming = false;
    },
    resize(camera, view) {
      if (priming) return;
      track(camera, view);
      fillVisible(camera, view, 'resizeBuilds');
    },
    draw(context, camera, view, dx, dy) {
      track(camera, view, dx, dy);
      const range = fillVisible(camera, view, 'visibleMisses');
      const signature = range.join(',');
      const [left, top, right, bottom] = range;
      if (signature !== viewKey) {
        viewKey = signature;
        const width = (right - left + 1) * size;
        const height = (bottom - top + 1) * size;
        if (assembled.width !== width) assembled.width = width;
        if (assembled.height !== height) assembled.height = height;
        // Join at integer pixel boundaries, then rotate the whole surface in one draw.
        for (const { x, y, key } of chunkCells(range)) {
          stitch.drawImage(cache.get(key), (x - left) * size, (y - top) * size);
        }
      }
      context.drawImage(assembled, left * size, top * size);
    },
    inspect() {
      return {
        ...stats, cachedChunks: cache.size, targetChunks: wanted.length,
        buffered: wanted.every(cell => cache.has(cell.key)),
        rasterBytes: (cache.size * size * size + assembled.width * assembled.height +
          scratch.width * scratch.height) * 4,
      };
    },
  };
}
