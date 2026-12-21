const assetNames = [
  'hull', 'turret', 'grass', 'dirt', 'water', 'bank', ...Object.keys(mapObjectTypes),
];

const worldShadow = { x: .10, y: .12 };
const laneWidth = 29;
const detailAssets = new Set(['grass', 'dirt', 'bank', 'oak', 'gold-tree', 'conifer', 'shrub', 'rocks', 'tuft', 'reeds']);

async function loadArtwork(extraAssets = []) {
  const always = assetNames.filter(name => !vehicleProfiles[name] || tractorProfiles[name]);
  const pairs = await Promise.all(Array.from(new Set([...always, ...extraAssets]), async name => {
    const image = new Image();
    const folder = detailAssets.has(name) ? 'assets/detail' : 'assets';
    image.src = `${folder}/${name}.png`;
    await image.decode();
    return [name, image];
  }));
  return Object.fromEntries(pairs);
}

function crossingRoad(bridge, road) {
  const { x, y, width, angle } = bridge;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const joint = width / 2 + 48;
  const west = { x: x - dx * joint, y: y - dy * joint };
  const east = { x: x + dx * joint, y: y + dy * joint };
  const path = new Path2D(road.approach);
  path.bezierCurveTo(...road.westControl, west.x - dx * 54, west.y - dy * 54, west.x, west.y);
  path.lineTo(east.x, east.y);
  path.bezierCurveTo(east.x + dx * 82, east.y + dy * 82, ...road.eastControl, ...road.eastJoin);
  path.bezierCurveTo(...road.exit);
  for (const segment of road.continuation ?? []) path.bezierCurveTo(...segment);
  if (road.branches) path.addPath(new Path2D(road.branches));
  if (road.extensions) path.addPath(new Path2D(road.extensions));
  return { path, west, east };
}

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mirroredTile(image, size) {
  // Reflected edges keep a continuously textured surface across tile joins.
  const tile = document.createElement('canvas');
  tile.width = tile.height = size * 2;
  const context = tile.getContext('2d');
  for (const x of [0, 1]) {
    for (const y of [0, 1]) {
      context.setTransform(x ? -1 : 1, 0, 0, y ? -1 : 1, x * size * 2, y * size * 2);
      context.drawImage(image, 0, 0, size, size);
    }
  }
  return tile;
}

function shadowSprite(image, width, blur) {
  const inset = Math.ceil(blur * 3);
  const height = Math.ceil(width * (image.naturalHeight ?? image.height) / (image.naturalWidth ?? image.width));
  const surface = document.createElement('canvas');
  surface.width = width + 2 * inset;
  surface.height = height + 2 * inset;
  const paint = surface.getContext('2d');
  paint.filter = `brightness(0) blur(${blur}px)`;
  paint.drawImage(image, inset, inset, width, height);
  return { surface, inset, width, height };
}

function composeTwoTrackTrail({ path, rutSpacing, rutWidth }) {
  const centerline = new Path2D(path);
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curve.setAttribute('d', path);
  const length = curve.getTotalLength();
  const segments = Math.ceil(length / 7);
  const ruts = new Path2D();
  const left = new Path2D(), right = new Path2D();
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let step = 0; step <= segments; step++) {
    const distance = length * step / segments;
    const point = curve.getPointAtLength(distance);
    const before = curve.getPointAtLength(Math.max(0, distance - 1));
    const after = curve.getPointAtLength(Math.min(length, distance + 1));
    const dx = after.x - before.x, dy = after.y - before.y;
    const scale = rutSpacing / (2 * Math.hypot(dx, dy));
    const method = step === 0 ? 'moveTo' : 'lineTo';
    left[method](point.x - dy * scale, point.y + dx * scale);
    right[method](point.x + dy * scale, point.y - dx * scale);
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }
  ruts.addPath(left);
  ruts.addPath(right);
  const feather = 1.6;
  const pad = Math.ceil((rutSpacing + rutWidth) / 2 + 3 * feather);
  const bounds = [Math.floor(minX - pad), Math.floor(minY - pad), Math.ceil(maxX + pad), Math.ceil(maxY + pad)];
  return { centerline, ruts, bounds, rutWidth, feather };
}

function composeBattlefield(art, map, crossingAngle) {
  const waterWidth = terrainProfiles.water.tuning.channelWidth;
  const roadWidth = map.road?.width ?? 65;
  const bridge = map.bridge && { ...map.bridge, angle: crossingAngle ?? map.bridge.angle };
  const crossing = bridge && map.road?.approach ? crossingRoad(bridge, map.road) : null;
  const mainRoad = crossing?.path ?? new Path2D(map.road?.path);
  const river = new Path2D(map.waterway?.path);
  const fords = (map.fords ?? []).map(ford => ({ ...ford, path: new Path2D(ford.path) }));
  const lanes = new Path2D(map.lanes?.path);
  if (map.lanes?.extensions) lanes.addPath(new Path2D(map.lanes.extensions));
  const trails = (map.twoTrackTrails ?? []).map(composeTwoTrackTrail);
  const laneClearance = new Path2D(lanes);
  for (const trail of trails) laneClearance.addPath(trail.centerline);
  const yard = new Path2D(map.yard?.path);
  const surfaces = (map.surfaces ?? []).map(surface => {
    const outline = new Path2D();
    if (surface.relocatedY) outline.addPath(new Path2D(surface.path), new DOMMatrix().translate(0, surface.relocatedY));
    else outline.addPath(new Path2D(surface.path));
    return { ...surface, bounds: surface.relocatedY
      ? [surface.bounds[0], surface.bounds[1] + surface.relocatedY, surface.bounds[2], surface.bounds[3] + surface.relocatedY]
      : surface.bounds, outline };
  });
  const g = document.createElement('canvas').getContext('2d');
  const driveRoutes = [[mainRoad, Math.max(73, roadWidth)], [laneClearance, 35]];
  const patterns = Object.fromEntries([
    ['grass', 463], ['dirt', 210], ['bank', 176], ['water', 430],
  ].map(([key, size]) => [key, g.createPattern(mirroredTile(art[key], size), 'repeat')]));
  const { seed, tintCount = 0, detailCount = 0, tintMargin = 0, baseSize = [map.width, map.height] } = map.terrain;
  const [baseWidth, baseHeight] = baseSize;
  const random = seededRandom(seed);
  const tints = [];
  // Broad, low-contrast glades and damp areas break up the underlying material repeat.
  function addTints([left, top, right, bottom], count, rng) {
    for (let i = 0; i < count; i++) {
      const x = left + rng() * (right - left);
      const y = top + rng() * (bottom - top);
      const r = 36 + rng() * 175;
      tints.push({ x, y, r, color: ['209,176,87', '40,64,39', '126,113,61'][i % 3], opacity: .11 + rng() * .17 });
    }
  }
  addTints([-tintMargin, -tintMargin, baseWidth + tintMargin, baseHeight + tintMargin], tintCount, random);

  function stroke(g, path, material, width, softEdge) {
    g.save();
    g.strokeStyle = material;
    g.lineWidth = width;
    g.lineCap = g.lineJoin = 'round';
    if (softEdge) g.filter = `blur(${softEdge}px)`;
    g.stroke(path);
    g.restore();
  }

  const layer = document.createElement('canvas');
  const mask = layer.getContext('2d', { willReadFrequently: true });
  function featheredMaterial(g, path, material, bounds, width, feather, clipToRiver = false) {
    const [x, y, right, bottom] = bounds;
    const w = right - x, h = bottom - y;
    mask.clearRect(0, 0, layer.width, layer.height);
    mask.save();
    mask.translate(-x, -y);
    // Feather the silhouette, then apply the full-detail texture through its alpha.
    mask.filter = `blur(${feather}px)`;
    if (width) {
      mask.lineWidth = width;
      mask.lineCap = mask.lineJoin = 'round';
      mask.stroke(path);
    } else {
      mask.fill(path);
    }
    mask.filter = 'none';
    mask.globalCompositeOperation = 'source-in';
    mask.fillStyle = material;
    mask.fillRect(x, y, w, h);
    if (clipToRiver) {
      mask.globalCompositeOperation = 'destination-in';
      mask.lineWidth = waterWidth - 1;
      mask.stroke(river);
    }
    g.drawImage(layer, 0, 0, w, h, x, y, w, h);
    mask.restore();
  }

  const props = [];
  const placementsAtPose = new Map();
  const placementCells = new Map();
  const placementCellSize = 72;
  const blockedAuthored = [];
  let authoring = true;

  function onDriveRoute(x, y, margin = 0) {
    for (const [path, width] of driveRoutes) {
      g.lineWidth = width + margin * 2;
      g.lineCap = g.lineJoin = 'round';
      if (g.isPointInStroke(path, x, y)) return true;
    }
    return false;
  }

  function overlapsRoute(prop) {
    const { x, y, width, height, anchor, angle } = prop;
    const farY = height * Math.max(anchor, 1 - anchor);
    if (!onDriveRoute(x, y, Math.hypot(width / 2, farY))) return false;

    // Cover the rotated sprite rectangle with sample disks. The radius reaches
    // the corners of each sample cell, including the corners of the sprite.
    const nx = Math.ceil(width / 12), ny = Math.ceil(height / 12);
    const dx = width / nx, dy = height / ny;
    const radius = Math.hypot(dx, dy) / 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let j = 0; j < ny; j++) {
      const v = (j + .5) * dy - height * anchor;
      for (let i = 0; i < nx; i++) {
        const u = (i + .5) * dx - width / 2;
        if (onDriveRoute(x + u * cos - v * sin, y + u * sin + v * cos, radius)) return true;
      }
    }
    return false;
  }

  function place(key, x, y, width, angle = 0, anchor = .5, height, solid) {
    const type = mapObjectTypes[key];
    const image = art[key];
    const prop = {
      type, image, x, y, width, height: height ?? width * image.naturalHeight / image.naturalWidth,
      angle: type.rotates ? angle : 0, anchor,
    };
    if (key !== 'bridge-overhead' && overlapsRoute(prop)) {
      if (authoring) blockedAuthored.push({ key, x, y });
      return null;
    }
    // Legacy placements have no authored IDs. Distinct positions remain stable
    // when unrelated props are inserted or when render chunks come and go.
    const positionKey = `${key}:${x}:${y}`;
    const occurrence = placementsAtPose.get(positionKey) ?? 0;
    placementsAtPose.set(positionKey, occurrence + 1);
    prop.id = solid?.id ?? `${positionKey}:${occurrence}`;
    if (solid?.name) prop.name = solid.name;
    if (solid) prop.footprint = solid.footprint;
    const damageProfile = solid?.damageProfile ?? type.damageProfile;
    if (damageProfile) prop.damageProfile = damageProfile;
    if (solid?.pushProfile) prop.pushProfile = solid.pushProfile;
    props.push(prop);
    const cell = `${Math.floor(x / placementCellSize)},${Math.floor(y / placementCellSize)}`;
    if (!placementCells.has(cell)) placementCells.set(cell, []);
    placementCells.get(cell).push(prop);
    return prop;
  }

  function nearPlacement(x, y) {
    const cx = Math.floor(x / placementCellSize), cy = Math.floor(y / placementCellSize);
    for (let j = cy - 1; j <= cy + 1; j++) {
      for (let i = cx - 1; i <= cx + 1; i++) {
        const neighbors = placementCells.get(`${i},${j}`) ?? [];
        for (const prop of neighbors) {
          const clearance = prop.type.building ? 68 : 29;
          if ((prop.x - x) ** 2 + (prop.y - y) ** 2 < clearance ** 2) return true;
        }
      }
    }
    return false;
  }

  function placeBridge({ x, y, width, angle, height, material }) {
    const prop = place('bridge-overhead', x, y, width, angle, .5, height);
    prop.bridgeMaterial = material;
    return prop;
  }
  const bridgeProp = bridge && placeBridge(bridge);
  const decks = new Set(bridgeProp ? [bridgeProp] : []);
  for (const deck of map.bridges ?? []) decks.add(placeBridge(deck));
  for (const object of map.objects ?? []) {
    if (Array.isArray(object)) place(...object);
    else {
      const { type, x, y, width, angle, anchor, height } = object;
      place(type, x, y, width, angle, anchor, height, object);
    }
  }

  for (const [x, y, heading, steps] of map.fences ?? []) {
    for (let i = 0; i < steps; i++) {
      place('fence-overhead', x + Math.cos(heading) * i * 36, y + Math.sin(heading) * i * 36, 40, heading);
    }
  }
  authoring = false;
  const buildingIndex = indexTerrainItems(props.filter(prop => prop.type.building),
    prop => Math.hypot(prop.width / 2, prop.height) + 25);
  function nearBuilding(x, y, margin) {
    return buildingIndex([x - margin, y - margin, x + margin, y + margin]).some(prop =>
      Math.abs(prop.x - x) < prop.width / 2 + margin &&
      y > prop.y - prop.height * prop.anchor - margin &&
      y < prop.y + prop.height * (1 - prop.anchor) + margin);
  }

  for (const [x, y] of map.riverSide ?? []) {
    const width = 22 + random() * 24;
    const variation = .96 + random() * .08;
    if (!onDriveRoute(x, y)) place('reeds', x, y, width * variation);
    if (random() < .7) {
      const size = (20 + random() * 25) * (.96 + random() * .08);
      if (!onDriveRoute(x - 22, y + 18)) place('rocks', x - 22, y + 18, size);
    }
  }

  function onRoute(x, y, margin = 0) {
    g.lineWidth = 192 + margin * 2;
    return g.isPointInStroke(river, x, y) || onDriveRoute(x, y, margin);
  }

  function onSurface(x, y) {
    return surfaces.some(({ bounds, outline }) => x >= bounds[0] && x <= bounds[2] &&
      y >= bounds[1] && y <= bounds[3] && g.isPointInPath(outline, x, y));
  }

  function plantGroves(groves, rng, routeClearance) {
    for (const [cx, cy, radius, count] of groves) {
      for (let i = 0; i < count; i++) {
        const angle = rng() * Math.PI * 2;
        const r = radius * Math.sqrt(rng());
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r * .77;
        if (routeClearance && (onRoute(x, y, routeClearance) || onSurface(x, y))) continue;
        if (nearBuilding(x, y, 32)) continue;
        if (nearPlacement(x, y)) continue;
        const species = ['oak', 'oak', 'gold-tree', 'conifer', 'shrub'][Math.floor(rng() * 5)];
        const width = 41 + rng() * (species === 'shrub' ? 15 : 52);
        place(species, x, y, width * (.94 + rng() * .12), 0, species === 'conifer' ? .5 : .58);
      }
    }
  }

  function scatterDetail([left, top, right, bottom], count, rng) {
    for (let i = 0; i < count; i++) {
      const x = left + rng() * (right - left);
      const y = top + rng() * (bottom - top);
      if (onRoute(x, y) || onSurface(x, y) || nearBuilding(x, y, 14)) continue;
      const key = i % 11 === 0 ? 'rocks' : i % 7 === 0 ? 'shrub' : 'tuft';
      place(key, x, y, 12 + rng() * 21, rng() * Math.PI * 2);
    }
  }

  plantGroves(map.groves ?? [], random, 0);
  scatterDetail([0, 0, baseWidth, baseHeight], detailCount, random);
  for (const region of map.regions ?? []) {
    const rng = seededRandom(region.seed);
    addTints(region.bounds, region.tintCount, rng);
    plantGroves(region.groves, rng, region.groveSpacing ?? 30);
    scatterDetail(region.bounds, region.detailCount, rng);
  }
  // Add parked vehicles after seeded scenery so expanding the fleet doesn't reseed the map.
  for (const vehicle of map.vehicles ?? []) {
    const { type, x, y, width, angle, height } = vehicle;
    place(type, x, y, width, angle, .5, height, vehicle);
  }

  const tintIndex = indexTerrainItems(tints, item => item.r);
  let propIndex = indexTerrainItems(props, item => Math.hypot(item.width / 2, item.height) + 38);
  const hayBales = [];
  if (map.rollingHay) {
    const image = art['hay-bales'];
    // Keep the original stacked sprite until a bale is disturbed. These
    // cutouts reuse its individual ends when the stack separates.
    const ends = [[111, 62], [57, 155], [161, 155]].map(([x, y]) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 108;
      const paint = canvas.getContext('2d');
      paint.beginPath();
      paint.arc(54, 54, 53, 0, Math.PI * 2);
      paint.clip();
      paint.drawImage(image, 54 - x, 54 - y);
      return { image: canvas, x, y };
    });
    for (const parent of props.filter(prop => prop.type.id === 'hay-bales')) {
      const cos = Math.cos(parent.angle), sin = Math.sin(parent.angle);
      const scale = parent.width / image.naturalWidth;
      parent.bales = ends.map((end, index) => {
        const dx = (end.x - image.naturalWidth / 2) * scale;
        const dy = (end.y - image.naturalHeight * parent.anchor) * scale;
        return {
          id: `${parent.id}:bale-${index + 1}`, parent, image: end.image, shadowSurface: end.image,
          x: parent.x + dx * cos - dy * sin, y: parent.y + dx * sin + dy * cos,
          width: 108 * scale, height: 108 * scale, angle: parent.angle, anchor: .5,
          footprint: { radius: 49 * scale }, pushProfile: 'hay-bale',
        };
      });
      hayBales.push(...parent.bales);
    }
  }
  const pushableProps = [...props.filter(prop => prop.pushProfile || vehicleProfiles[prop.type.id]), ...hayBales];
  const shadows = new Map();
  const ruinShadows = new WeakMap();
  let roadClearance;

  const water = map.waterway?.deepWidth ? createRiverWater({ river, waterway: map.waterway, waterWidth, decks, fords }) : null;
  const handling = map.terrainResistance ? createTerrainHandling({
    mainRoad, lanes, trails, yard, river, map, decks, surfaces, roadWidth, laneWidth, waterWidth, water,
  }) : null;

  function drawShadow(g, prop) {
    g.save();
    const stackedSandbags = prop.type.id === 'field-sandbags';
    const shadowSize = stackedSandbags ? 112 : decks.has(prop) ? 68 : prop.width;
    g.translate(prop.x + shadowSize * worldShadow.x, prop.y + shadowSize * worldShadow.y);
    g.rotate(prop.angle);
    g.globalAlpha = stackedSandbags ? .33 : .27;
    const width = Math.ceil(prop.width / 16) * 16;
    const key = `${prop.image.src}/${width}`;
    const cache = prop.shadowSurface ? ruinShadows : shadows;
    const cacheKey = prop.shadowSurface ?? key;
    if (!cache.has(cacheKey)) cache.set(cacheKey, shadowSprite(prop.shadowSurface ?? prop.image, width, 4));
    const shadow = cache.get(cacheKey);
    const insetX = shadow.inset * prop.width / shadow.width;
    const insetY = shadow.inset * prop.height / shadow.height;
    g.drawImage(shadow.surface, -prop.width / 2 - insetX, -prop.height * prop.anchor - insetY,
      prop.width + 2 * insetX, prop.height + 2 * insetY);
    g.restore();
  }

  const rememberedSeparately = prop => decks.has(prop) || prop.damageProfile || prop.pushProfile ||
    prop.bales || vehicleProfiles[prop.type.id];

  function paintGround(g, x, y, size, memory = false) {
    const tile = [x, y, x + size, y + size];
    if (layer.width !== size || layer.height !== size) layer.width = layer.height = size;
    g.setTransform(1, 0, 0, 1, -x, -y);
    g.fillStyle = patterns.grass;
    g.fillRect(x, y, size, size);
    for (const { x, y, r, color, opacity } of tintIndex(tile)) {
      const tint = g.createRadialGradient(x, y, 0, x, y, r);
      tint.addColorStop(0, `rgba(${color},${opacity})`);
      tint.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = tint;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    function localBounds(feature) {
      if (!feature) return null;
      const [left, top, right, bottom] = feature.bounds;
      const overlap = [Math.max(left, x), Math.max(top, y), Math.min(right, x + size), Math.min(bottom, y + size)];
      return overlap[0] < overlap[2] && overlap[1] < overlap[3] ? overlap : null;
    }
    const yardBounds = localBounds(map.yard);
    const laneBounds = localBounds(map.lanes);
    const riverBounds = localBounds(map.waterway);
    const roadBounds = localBounds(map.road);
    if (yardBounds) featheredMaterial(g, yard, patterns.dirt, yardBounds, 0, 6);
    for (const surface of surfaces) {
      const bounds = localBounds(surface);
      if (!bounds) continue;
      featheredMaterial(g, surface.outline, patterns[surface.material], bounds, 0, 6);
      if (surface.tint) featheredMaterial(g, surface.outline, surface.tint, bounds, 0, 6);
    }
    if (laneBounds) {
      featheredMaterial(g, lanes, patterns.dirt, laneBounds, laneWidth, 3.2);
      stroke(g, lanes, '#d7ba8044', 11, 2);
    }
    for (const trail of trails) {
      const bounds = localBounds(trail);
      if (bounds) featheredMaterial(g, trail.ruts, patterns.dirt, bounds, trail.rutWidth, trail.feather);
    }
    if (riverBounds) {
      featheredMaterial(g, river, patterns.bank, riverBounds, 202, 7);
      stroke(g, river, '#3e5448', 173, 5);
    }
    if (roadBounds) {
      featheredMaterial(g, mainRoad, patterns.dirt, roadBounds, roadWidth, 4.5);
      stroke(g, mainRoad, '#b899612a', roadWidth - 16, 3);
      stroke(g, mainRoad, '#e2c39120', roadWidth - 38, 2);
    }
    if (riverBounds) {
      // Roads reach both bridge approaches. Water covers the road centerline under every span.
      featheredMaterial(g, river, patterns.water, riverBounds, waterWidth, 3);
      stroke(g, river, '#1e494c55', 112, 12);
      stroke(g, river, '#7eaba428', 26, 13);
      // The gravel shelf is visible through the water and ends at the waterline.
      for (const ford of fords) {
        const bounds = localBounds(ford);
        if (!bounds) continue;
        g.save();
        g.globalAlpha = .5;
        featheredMaterial(g, ford.path, patterns.bank, bounds, ford.width, 12, true);
        g.restore();
      }
    }
    const localProps = propIndex(tile);
    for (const prop of localProps) {
      if (memory && rememberedSeparately(prop)) continue;
      if (prop.moving || decks.has(prop) && prop.bridgeSections?.some(section => !section.integrity)) continue;
      if (prop.width < 35) {
        drawProp(g, prop);
        continue;
      }
      drawShadow(g, prop);
    }
    if (!memory) for (const prop of localProps) if (decks.has(prop)) paintBridge(g, prop, art, drawShadow);
  }

  return {
    paintGround, crossing, bridge: bridgeProp, decks, fords, water, placements: props, hayBales, handling,
    addBridge(spec, damage) {
      const deck = placeBridge(spec);
      if (!deck) return null;
      decks.add(deck);
      damage?.registerDeck(deck);
      water?.registerDeck(deck);
      propIndex = indexTerrainItems(props, item => Math.hypot(item.width / 2, item.height) + 38);
      return deck;
    },
    removeBridge(deck, damage) {
      if (!decks.delete(deck)) return false;
      damage?.unregisterDeck(deck.id);
      water?.unregisterDeck(deck.id);
      const index = props.indexOf(deck);
      if (index >= 0) props.splice(index, 1);
      propIndex = indexTerrainItems(props, item => Math.hypot(item.width / 2, item.height) + 38);
      return true;
    },
    chart: { mainRoad, lanes, river, roadWidth, waterWidth, laneWidth, surfaces, trails },
    paintMemoryGround: (g, x, y, size) => paintGround(g, x, y, size, true),
    get memoryProps() { return props.filter(rememberedSeparately); },
    staticMemoryProps: bounds => propIndex(bounds).filter(prop => !rememberedSeparately(prop) && prop.width >= 35),
    drawRememberedDeck(g, prop) {
      if (!prop.bridgeSections?.some(section => !section.integrity)) drawShadow(g, prop);
      paintBridge(g, prop, art, drawShadow);
    },
    visibleProps: bounds => [
      ...propIndex(bounds).filter(prop => !prop.moving && prop.width >= 35 && !decks.has(prop)),
      ...pushableProps.filter(prop => prop.moving),
    ],
    drawShadow,
    inspectRoadClearance() {
      if (roadClearance) return roadClearance;
      const checked = props.filter(prop => !decks.has(prop));
      roadClearance = { inspected: checked.length, blockedAuthored,
        overlaps: checked.filter(overlapsRoute).map(({ type, x, y }) => ({ key: type.id, x, y })),
        buildingTypes: Array.from(new Set(checked.filter(prop => prop.type.building).map(prop => prop.type.id))) };
      return roadClearance;
    },
    onCrossingRoad(x, y) {
      g.lineWidth = 4;
      return g.isPointInStroke(mainRoad, x, y);
    },
  };
}

function drawProp(g, prop, widthScale = 1) {
  g.save();
  g.translate(prop.x, prop.y);
  if (prop.angle) g.rotate(prop.angle);
  if (widthScale !== 1) g.scale(widthScale, 1);
  g.drawImage(prop.damageSurface ?? prop.image, -prop.width / 2, -prop.height * prop.anchor, prop.width, prop.height);
  g.restore();
}
