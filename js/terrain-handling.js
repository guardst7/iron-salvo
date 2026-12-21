const firmHandling = Object.freeze({ speed: 1, acceleration: 1, braking: 1, turn: 1 });

function createTerrainHandling({ mainRoad, lanes, trails, yard, river, map, decks, surfaces, roadWidth, laneWidth, waterWidth, water }) {
  const geometry = document.createElement('canvas').getContext('2d');
  geometry.lineCap = geometry.lineJoin = 'round';
  const firmYards = surfaces.filter(surface => surface.handling === 'firm');
  // The deep center is painted last and takes precedence over the shallow skirt.
  const mudPatches = surfaces.filter(surface => surface.handling === 'mud' || surface.handling === 'deep-mud').reverse();
  const deckFootprints = water ? [] : [...decks].map(({ x, y, angle, width, height }) => ({
    x, y, cos: Math.cos(angle), sin: Math.sin(angle), halfWidth: width / 2, halfHeight: height / 2,
  }));
  const profiles = Array.from({ length: 7 }, (_, firmSamples) => {
    const grassShare = (6 - firmSamples) / 6;
    const blend = rate => 1 + (terrainProfiles.grass.tuning[rate] - 1) * grassShare;
    return Array.from({ length: firmSamples + 1 }, (_, roadSamples) => Object.freeze({
      firmSamples, roadSamples,
      speed: blend('speed') + (terrainProfiles.road.tuning.speedMultiplier - 1) * roadSamples / 6,
      acceleration: blend('acceleration'), braking: blend('braking'), turn: blend('turn'),
    }));
  });
  let lastX, lastY, lastHeading, lastRevision, lastShape, lastTraction, last;

  function inBounds(bounds, x, y) {
    return bounds && x >= bounds[0] && x <= bounds[2] && y >= bounds[1] && y <= bounds[3];
  }

  function onStroke(path, bounds, width, x, y) {
    if (!inBounds(bounds, x, y)) return false;
    geometry.lineWidth = width;
    return geometry.isPointInStroke(path, x, y);
  }

  function surfaceAt(x, y) {
    if (water?.deckAt(x, y)) return 'deck';
    for (const deck of deckFootprints) {
      const dx = x - deck.x, dy = y - deck.y;
      if (Math.abs(dx * deck.cos + dy * deck.sin) <= deck.halfWidth &&
          Math.abs(dy * deck.cos - dx * deck.sin) <= deck.halfHeight) return 'deck';
    }
    if (onStroke(river, map.waterway?.bounds, waterWidth, x, y)) return 'water';
    for (const surface of mudPatches) {
      if (inBounds(surface.bounds, x, y) && geometry.isPointInPath(surface.outline, x, y)) return surface.handling;
    }
    if (onStroke(mainRoad, map.road?.bounds, roadWidth, x, y)) return 'road';
    if (onStroke(lanes, map.lanes?.bounds, laneWidth, x, y)) return 'lane';
    for (const trail of trails) {
      if (onStroke(trail.ruts, trail.bounds, trail.rutWidth, x, y)) return 'lane';
    }
    if (inBounds(map.yard?.bounds, x, y) && geometry.isPointInPath(yard, x, y)) return 'yard';
    for (const surface of firmYards) {
      if (inBounds(surface.bounds, x, y) && geometry.isPointInPath(surface.outline, x, y)) return 'yard';
    }
    return 'grass';
  }

  function sample({ x, y, heading }, revision = 0, footprint = vehicleProfiles['player-tank'].collisionFootprint,
    traction = terrainProfiles.mud.tuning.tracked) {
    if (x === lastX && y === lastY && heading === lastHeading && revision === lastRevision &&
        footprint === lastShape && traction === lastTraction) return last;
    const trackX = footprint.width * .36, trackY = footprint.length * .32;
    const cos = Math.cos(heading), sin = Math.sin(heading);
    let firmSamples = 0;
    let roadSamples = 0;
    let mudSamples = 0;
    let bogSamples = 0;
    for (let side = -1; side <= 1; side += 2) {
      for (let position = -1; position <= 1; position++) {
        const px = trackX * side, py = trackY * position;
        const surface = surfaceAt(x + px * cos - py * sin, y + px * sin + py * cos);
        if (surface === 'mud' || surface === 'deep-mud') {
          mudSamples++;
          if (surface === 'deep-mud') bogSamples++;
        } else {
          if (surface !== 'grass') firmSamples++;
          if (surface === 'road' || surface === 'lane') roadSamples++;
        }
      }
    }
    lastX = x;
    lastY = y;
    lastHeading = heading;
    lastRevision = revision;
    lastShape = footprint;
    lastTraction = traction;
    const base = profiles[firmSamples][roadSamples];
    last = base;
    if (mudSamples) {
      const blendMud = (rate, shallow, deep) => base[rate] +
        ((shallow - terrainProfiles.grass.tuning[rate]) * (mudSamples - bogSamples) + (deep - terrainProfiles.grass.tuning[rate]) * bogSamples) / 6;
      last = { firmSamples, roadSamples, mudSamples, bogSamples,
        bogged: traction.bogSamples != null && bogSamples >= traction.bogSamples,
        speed: blendMud('speed', traction.shallow, traction.deep),
        acceleration: blendMud('acceleration', traction.shallow, traction.deep),
        braking: blendMud('braking', .80, .75), turn: blendMud('turn', .58, .40) };
    }
    return last;
  }

  function fuelClass(pose, footprint) {
    const offsets = [[-.36,-.32],[-.36,0],[-.36,.32],[.36,-.32],[.36,0],[.36,.32]];
    let paved = 0, firm = 0;
    const cos = Math.cos(pose.heading), sin = Math.sin(pose.heading);
    for (const [sx, sy] of offsets) {
      const x = pose.x + sx * footprint.width * cos - sy * footprint.length * sin;
      const y = pose.y + sx * footprint.width * sin + sy * footprint.length * cos;
      const surface = surfaceAt(x, y);
      if (surface === 'road') paved++;
      else if (surface === 'lane' || surface === 'yard' || surface === 'deck') firm++;
    }
    return paved >= 3 ? 'paved' : paved + firm >= 3 ? 'unpaved' : 'offRoad';
  }

  return { sample, surfaceAt, fuelClass };
}
