function materialDamage(material, ruin, { maximum, bump, ram, shell, ignitionChance, collapseAt = 0, tint = 'none' }) {
  return {
    maximum, bump, ram, shell, ignitionChance, collapseAt, ramSpeed: 110, burnTime: 7, burnRate: 4,
    fitRuin: true, tint,
    art: {
      impact: `${material}-impact`, shellImpact: `${material}-shell`, ruin,
      flame: 'barn-flame', smoke: 'barn-smoke',
    },
  };
}

const damageProfiles = {
  'field-canvas': materialDamage('canvas', 'canvas-ruin', {
    maximum: 32, bump: 9, ram: 36, shell: 18, ignitionChance: 1,
  }),
  'corrugated-barn': {
    maximum: 100, bump: 7, ram: 34, shell: 24, ramSpeed: 110,
    breachAt: 45, ignitionChance: .32, burnTime: 7, burnRate: 4,
    remnants: [{ offset: 46, width: 23, length: 51 }],
    art: {
      shell: 'barn-shot', breach: 'barn-breached', ruin: 'barn-ruined',
      flame: 'barn-flame', smoke: 'barn-smoke',
    },
    impactArt: {
      north: 'barn-impact-north', east: 'barn-impact-east', south: 'barn-impact-south', west: 'barn-impact-west',
      northwest: 'barn-impact-northwest', northeast: 'barn-impact-northeast',
      southwest: 'barn-impact-southwest', southeast: 'barn-impact-southeast',
    },
  },
  'red-barn': {
    maximum: 100, bump: 7, ram: 34, shell: 24, ramSpeed: 110,
    breachAt: 45, ignitionChance: .32, burnTime: 7, burnRate: 4, baseWidth: 120,
    remnants: [{ offset: 46, width: 24, length: 143 }],
    art: {
      impact: 'red-barn-impact', shellImpact: 'red-barn-shell-impact',
      breach: 'red-barn-breached', ruin: 'red-barn-ruined', flame: 'barn-flame', smoke: 'barn-smoke',
    },
  },
    'town-cottage': materialDamage('clay-roof', 'clay-roof-rubble-heavy', { maximum: 105, bump: 5, ram: 25, shell: 26, ignitionChance: .23 }),
    'inn': materialDamage('clay-roof', 'clay-roof-rubble-heavy', { maximum: 150, bump: 4, ram: 18, shell: 30, ignitionChance: .20 }),
    'market-shed': materialDamage('clay-roof', 'clay-roof-rubble-light', { maximum: 65, bump: 8, ram: 36, shell: 23, ignitionChance: .35, collapseAt: 12, tint: 'saturate(.65) brightness(1.08)' }),
  'store': materialDamage('slate-roof', 'slate-roof-rubble-heavy', { maximum: 130, bump: 4, ram: 21, shell: 28, ignitionChance: .17 }),
  'chapel': materialDamage('slate-roof', 'slate-roof-rubble-heavy', { maximum: 175, bump: 3, ram: 16, shell: 32, ignitionChance: .12 }),
  'slate-farmhouse': materialDamage('slate-roof', 'slate-roof-rubble-heavy', { maximum: 150, bump: 4, ram: 19, shell: 28, ignitionChance: .16 }),
  'granary': materialDamage('slate-roof', 'slate-roof-rubble-light', { maximum: 93, bump: 6, ram: 28, shell: 25, ignitionChance: .25 }),
  'workshop': materialDamage('metal-roof', 'metal-roof-rubble-heavy', { maximum: 125, bump: 5, ram: 23, shell: 28, ignitionChance: .21 }),
  'machine-shed': materialDamage('metal-roof', 'metal-roof-rubble-light', { maximum: 95, bump: 6, ram: 31, shell: 26, ignitionChance: .24 }),
  'cabin': materialDamage('wood-roof', 'wood-roof-rubble-heavy', { maximum: 90, bump: 6, ram: 31, shell: 25, ignitionChance: .36 }),
  'privy': materialDamage('wood-roof', 'wood-roof-rubble-light', { maximum: 47, bump: 8, ram: 34, shell: 22, ignitionChance: .36 }),
  shed: materialDamage('clay-roof', 'clay-roof-rubble-light', {
    maximum: 75, bump: 7, ram: 35, shell: 24, ignitionChance: .32, collapseAt: 12,
  }),
  house: materialDamage('clay-roof', 'clay-roof-rubble-heavy', {
    maximum: 125, bump: 4, ram: 20, shell: 26, ignitionChance: .20,
  }),
};

function drawDamageFire(g, flameArt, smokeArt, fire, fade, scale = 1) {
  const flame = (20 + 3 * Math.sin(fire.age * 17) + 2 * Math.sin(fire.age * 29)) * scale;
  g.save();
  g.globalAlpha = fade;
  g.drawImage(flameArt, fire.x - flame / 2, fire.y - flame / 2, flame, flame);
  for (let i = 0; i < 4; i++) {
    const drift = (fire.age + i * .36) % 1.44;
    const size = (18 + drift * 17) * scale;
    g.globalAlpha = fade * .48 * Math.sin(Math.PI * drift / 1.44);
    g.drawImage(smokeArt, fire.x + drift * 16 - size / 2, fire.y - drift * 22 - size / 2, size, size);
  }
  g.restore();
}

function createObjectDamage(placements, art, contact, refresh) {
  const states = new Map();
  for (const prop of placements) {
    if (!prop.damageProfile) continue;
    const profile = damageProfiles[prop.damageProfile];
    const scale = prop.width / (profile.baseWidth ?? 121);
    states.set(prop.id, {
      prop, profile, scale, integrity: profile.maximum, stage: 'intact',
      original: prop.image, marks: [], bumped: false, shelled: false,
      fire: null, episode: null, lastImpact: null, impacts: 0,
    });
  }
  const burning = new Set();
  const patches = new Map();
  let touching = null;

  function markPosition(prop, point) {
    const cos = Math.cos(prop.angle), sin = Math.sin(prop.angle);
    const dx = point.x - prop.x, dy = point.y - prop.y;
    const x = dx * cos + dy * sin, y = -dx * sin + dy * cos;
    const halfWidth = prop.footprint ? prop.footprint.width / 2 : prop.width * .475;
    const halfLength = prop.footprint ? prop.footprint.length / 2 : prop.height * .475;
    const endDistance = halfWidth - Math.abs(x);
    const eaveDistance = halfLength - Math.abs(y);
    const end = x < 0 ? 'west' : 'east', eave = y < 0 ? 'north' : 'south';
    const location = endDistance < 9 && eaveDistance < 8 ? eave + end :
      endDistance < eaveDistance ? end : eave;
    return { location, x, y };
  }

  function impactPatch(name, location) {
    if (patches.has(name)) return patches.get(name);
    const image = art[name];
    const width = image.naturalWidth, height = image.naturalHeight;
    const mask = document.createElement('canvas');
    const stamp = document.createElement('canvas');
    mask.width = stamp.width = width;
    mask.height = stamp.height = height;
    const fade = mask.getContext('2d');
    fade.fillRect(0, 0, width, height);
    fade.globalCompositeOperation = 'destination-in';
    // Soften only the interior seams. Keep the outside edges fully covered
    // so a torn sprite edge can replace the original, including its alpha.
    for (const [side, x, y, innerX, innerY] of [
      ['west', 0, 0, 26, 0], ['east', width, 0, width - 26, 0],
      ['north', 0, 0, 0, 24], ['south', 0, height, 0, height - 24],
    ]) {
      if (location.includes(side)) continue;
      const gradient = fade.createLinearGradient(x, y, innerX, innerY);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, '#000');
      fade.fillStyle = gradient;
      fade.fillRect(0, 0, width, height);
    }
    const paint = stamp.getContext('2d');
    paint.drawImage(image, 0, 0);
    paint.globalCompositeOperation = 'destination-in';
    paint.drawImage(mask, 0, 0);
    const patch = { stamp, mask, width, height };
    patches.set(name, patch);
    return patch;
  }

  function compositeMarks({ prop, marks, stage, profile, original }) {
    if (stage === 'ruined' && profile.fitRuin) {
      const surface = document.createElement('canvas');
      surface.width = original.naturalWidth;
      surface.height = original.naturalHeight;
      const paint = surface.getContext('2d');
      paint.filter = profile.tint;
      paint.drawImage(art[profile.art.ruin], 0, 0, surface.width, surface.height);
      paint.filter = 'none';
      paint.globalCompositeOperation = 'destination-in';
      paint.drawImage(original, 0, 0);
      prop.damageSurface = surface;
      prop.shadowSurface = surface;
      return;
    }
    if (stage !== 'damaged' || !marks.length) {
      prop.damageSurface = null;
      return;
    }
    // Fog memory can retain the previous observed surface.
    const surface = document.createElement('canvas');
    const { naturalWidth: width, naturalHeight: height } = prop.image;
    surface.width = width;
    surface.height = height;
    const paint = surface.getContext('2d');
    paint.drawImage(prop.image, 0, 0);
    if (!profile.impactArt) {
      // These buildings use material-matched cutouts at the collision point.
      // Clip the wound to the existing roof so it cannot float outside an eave.
      paint.filter = profile.tint ?? 'none';
      for (const { location, x, y, cause } of marks) {
        const patch = art[cause === 'shell' ? profile.art.shellImpact : profile.art.impact];
        const size = (cause === 'shell' ? .24 : .27) * width;
        const patchHeight = size * patch.naturalHeight / patch.naturalWidth;
        const inwardX = location.includes('west') ? 6 : location.includes('east') ? -6 : 0;
        const inwardY = location.includes('north') ? 6 : location.includes('south') ? -6 : 0;
        paint.drawImage(patch, ((x + inwardX) / prop.width + .5) * width - size / 2,
          ((y + inwardY) / prop.height + prop.anchor) * height - patchHeight / 2, size, patchHeight);
      }
      paint.filter = 'none';
      paint.globalCompositeOperation = 'destination-in';
      paint.drawImage(prop.image, 0, 0);
      prop.damageSurface = surface;
      return;
    }
    // Blend face marks first so adjoining corner damage remains readable.
    const ordered = [...marks].sort((a, b) => a.location.length - b.location.length);
    for (const { location, x, y } of ordered) {
      const patch = impactPatch(profile.impactArt[location], location);
      const left = location.includes('west') ? 0 : location.includes('east') ? width - patch.width :
        clamp(Math.round((x / prop.width + .5) * width - patch.width / 2), 0, width - patch.width);
      const top = location.includes('north') ? 0 : location.includes('south') ? height - patch.height :
        clamp(Math.round((y / prop.height + prop.anchor) * height - patch.height / 2), 0, height - patch.height);
      paint.globalCompositeOperation = 'destination-out';
      paint.drawImage(patch.mask, left, top);
      paint.globalCompositeOperation = 'lighter';
      paint.drawImage(patch.stamp, left, top);
    }
    prop.damageSurface = surface;
  }

  function apply(state, cause, amount, point, canBreach = false, mark = null) {
    const { prop, profile } = state;
    const previous = state.stage;
    state.integrity = Math.max(0, state.integrity - amount);
    if (cause === 'ram' && state.integrity <= profile.collapseAt) state.integrity = 0;
    if (cause !== 'fire') {
      state.lastImpact = { cause, x: point.x, y: point.y, ...(mark && { location: mark.location }) };
      state.impacts++;
    }
    if (mark && !state.marks.some(existing => existing.location === mark.location && existing.cause === mark.cause &&
        Math.hypot(existing.x - mark.x, existing.y - mark.y) < 6)) state.marks.push(mark);
    if (!state.integrity) state.stage = 'ruined';
    else if (canBreach && state.integrity <= profile.breachAt) state.stage = 'breached';
    else if (state.stage === 'intact') state.stage = 'damaged';
    if (state.stage === 'ruined' && previous !== 'ruined') contact.replace(prop, []);
    if (state.stage === 'breached' && previous !== 'breached') {
      const parts = profile.remnants.map(({ offset, width, length }) =>
        ({ offset: offset * state.scale, width: width * state.scale, length: length * state.scale }));
      contact.replace(prop, parts);
      if (state.fire && parts.length) state.fire.x = prop.x + parts[0].offset;
    }
    const image = art[{
      ruined: profile.art.ruin, breached: profile.art.breach,
      damaged: state.shelled ? profile.art.shell : null,
    }[state.stage]] ?? state.original;
    const imageChanged = image !== prop.image;
    if (imageChanged) prop.image = image;
    if (cause !== 'fire' || previous !== state.stage) compositeMarks(state);
    if (imageChanged || (mark && prop.width < 35)) {
      // Include the old and new shadows and the terrain tile gutters.
      const radius = Math.hypot(prop.width, prop.height) + terrainGutter;
      refresh([prop.x - radius, prop.y - radius, prop.x + radius, prop.y + radius]);
    }
  }

  function bump(hit, tank, speed) {
    const state = states.get(hit?.fixture);
    if (touching && ((state && state !== touching) ||
        Math.hypot(tank.x - touching.episode.x, tank.y - touching.episode.y) > 3)) {
      touching.episode = null;
      touching = null;
    }
    if (!state || state.episode) return;
    const [nx, ny] = hit.normal;
    const normalSpeed = Math.abs(speed * (Math.sin(tank.heading) * nx - Math.cos(tank.heading) * ny));
    if (normalSpeed < 9) return;
    const { prop, profile } = state;
    const ram = normalSpeed >= profile.ramSpeed;
    const mark = { ...markPosition(prop, hit.point), cause: ram ? 'ram' : 'bump' };
    const acrossEave = Math.abs(-Math.sin(prop.angle) * nx + Math.cos(prop.angle) * ny) > .75;
    state.episode = { x: tank.x, y: tank.y };
    touching = state;
    state.bumped = true;
    apply(state, ram ? 'ram' : 'bump', ram ? profile.ram : profile.bump, hit.point,
      ram && acrossEave && mark.x > -32 * state.scale && mark.x < 18 * state.scale, mark);
  }

  function shell(hit) {
    const state = states.get(hit.fixture);
    if (!state) return;
    const { prop, profile } = state;
    state.shelled = true;
    const mark = profile.art.shellImpact ? { ...markPosition(prop, hit), cause: 'shell' } : null;
    apply(state, 'shell', profile.shell, hit, false, mark);
    if (!state.fire && state.stage !== 'ruined' && Math.random() < profile.ignitionChance) {
      state.fire = {
        age: 0,
        x: prop.x + clamp(hit.x - prop.x, -43, 43),
        y: prop.y + clamp(hit.y - prop.y, -14, 14),
      };
      burning.add(state);
    }
  }

  function update(dt) {
    for (const state of burning) {
      const { profile, fire } = state;
      const elapsed = Math.min(dt, profile.burnTime - fire.age);
      fire.age += elapsed;
      if (state.integrity) apply(state, 'fire', profile.burnRate * elapsed, fire);
      if (fire.age >= profile.burnTime) {
        state.fire = null;
        burning.delete(state);
      }
    }
  }

  function drawFire(g) {
    for (const { fire, profile } of burning) {
      const fade = Math.min(1, (profile.burnTime - fire.age) * 2);
      drawDamageFire(g, art[profile.art.flame], art[profile.art.smoke], fire, fade);
    }
  }

  function canRebuild(state, pose, shape) {
    return state.stage === 'ruined' && !state.fire && contact.canRestore(state.prop, pose, shape);
  }

  function rebuildTarget(pose, shape) {
    let target = null, nearest = 70;
    for (const state of states.values()) {
      const { x, y, width, height } = state.prop;
      const distance = Math.hypot(Math.max(0, Math.abs(x - pose.x) - width / 2),
        Math.max(0, Math.abs(y - pose.y) - height / 2));
      if (distance >= nearest || !canRebuild(state, pose, shape)) continue;
      target = state;
      nearest = distance;
    }
    return target;
  }

  function rebuild(state) {
    const { prop, original, profile } = state;
    Object.assign(state, { integrity: profile.maximum, stage: 'intact', bumped: false,
      shelled: false, episode: null, lastImpact: null, impacts: 0 });
    state.marks.length = 0;
    if (touching === state) touching = null;
    Object.assign(prop, { image: original, damageSurface: null, shadowSurface: null });
    contact.restore(prop);
    const radius = Math.hypot(prop.width, prop.height) + terrainGutter;
    refresh([prop.x - radius, prop.y - radius, prop.x + radius, prop.y + radius]);
  }

  return {
    bump, shell, update, drawFire,
    isStanding: id => (states.get(id)?.integrity ?? 1) > 0,
    rebuildTarget, canRebuild, rebuild,
    inspect: () => Array.from(states, ([id, { integrity, stage, bumped, shelled, fire, lastImpact, impacts, marks }]) =>
      ({ id, integrity, stage, bumped, shelled, fire: fire && { ...fire }, lastImpact, impacts, marks })),
  };
}
