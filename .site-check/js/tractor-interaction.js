const tractorProfileIds = Object.freeze(['red-tractor', 'green-tractor', 'farm-wagon', 'hay-bale']);
const tractorProfiles = Object.fromEntries(tractorProfileIds.map(id => [id, null]));

function createTractorInteraction(placements, art, solidContact, map, refresh) {
  const tractors = new Map();
  const active = new Set();
  const left = map.left ?? 0, top = map.top ?? 0;
  const bounds = [left, top, left + map.width, top + map.height];
  for (const prop of placements) {
    if (!prop.pushProfile) continue;
    tractors.set(prop.id, {
      prop, profile: tractorProfiles[prop.pushProfile], stage: 'upright', originalImage: prop.image,
      vx: 0, vy: 0, spin: 0, contactAge: Infinity, tipAge: 0, explosion: null, detonations: 0,
      rollAngle: 0, rollHeading: 0, tumbleTime: 0, tumbles: 0,
    });
  }

  function footprint({ profile, stage, prop }) {
    const changed = profile[stage];
    if (!changed) return prop.footprint;
    const scale = prop.width / (profile.baseWidth ?? 35);
    return {
      width: Math.min(changed.width * scale, prop.footprint.width),
      length: Math.min(changed.length * scale, prop.footprint.length),
      offsetX: prop.footprint.offsetX, offsetY: prop.footprint.offsetY,
    };
  }

  function activate(state) {
    const { prop } = state;
    if (prop.moving) return;
    const original = prop.parent ?? prop;
    original.moving = true;
    for (const bale of original.bales ?? []) bale.moving = true;
    const radius = Math.hypot(original.width, original.height) + terrainGutter;
    refresh([original.x - radius, original.y - radius, original.x + radius, original.y + radius]);
  }

  function move(state, dx, dy, turn, tank, impulse = 0, pushed, driverFootprint = vehicleProfiles['player-tank'].collisionFootprint) {
    const { prop } = state;
    const start = { x: prop.x, y: prop.y, heading: prop.angle };
    const target = { x: start.x + dx, y: start.y + dy, heading: start.heading + turn };
    const blocker = { id: 'player-hull', ...orientedRectangle(tank.x, tank.y, tank.heading, driverFootprint) };
    const constraints = { ignore: prop.id, blocker, bounds };
    let blocked = solidContact.sweep(start, target, footprint(state), constraints);
    const neighbor = state.profile.rolling && tractors.get(blocked?.fixture);
    if (neighbor?.profile.rolling && !(pushed?.has(neighbor.prop.id))) {
      pushed ??= new Set();
      pushed.add(prop.id);
      const travel = Math.hypot(dx, dy);
      if (travel) {
        const shifted = move(neighbor, dx * .82, dy * .82, 0, tank, impulse * .7, pushed, driverFootprint);
        if (shifted.distance > .005) {
          const kick = impulse * .37 / travel;
          neighbor.vx = dx * kick;
          neighbor.vy = dy * kick;
          active.add(neighbor);
          blocked = solidContact.sweep(start, target, footprint(state), constraints);
        }
      }
    }
    const accepted = blocked?.pose ?? target;
    const distance = Math.hypot(accepted.x - start.x, accepted.y - start.y);
    if (distance || accepted.heading !== start.heading) {
      activate(state);
      Object.assign(prop, { x: accepted.x, y: accepted.y, angle: wrap(accepted.heading) });
      solidContact.moveFixture(prop, footprint(state));
      if (state.profile.rolling && distance) {
        state.rollAngle += distance / prop.footprint.radius;
        state.rollHeading = Math.atan2(accepted.y - start.y, accepted.x - start.x);
      }
    }
    return { blocked, distance };
  }

  function push(hit, speed, dt, driverFootprint, driverProfile) {
    const state = tractors.get(hit?.fixture);
    if (!state || state.prop.driven || !speed || !dt) return null;
    const { prop, profile } = state;
    let [nx, ny] = hit.normal;
    const rx = prop.x - hit.pose.x, ry = prop.y - hit.pose.y;
    if (nx * rx + ny * ry < 0) { nx = -nx; ny = -ny; }
    const vx = Math.sin(hit.pose.heading) * speed, vy = -Math.cos(hit.pose.heading) * speed;
    const force = vx * nx + vy * ny;
    if (force <= 0) return null;
    const transverse = -vx * ny + vy * nx;
    const lever = clamp((-rx * ny + ry * nx) / 38, -1, 1);
    const response = vehicleCollisionResponse(driverProfile, profile);
    const targetNormal = state.vx * nx + state.vy * ny;
    const closing = force - targetNormal;
    if (closing <= .05) return null;
    const newImpact = state.contactAge > .22;
    state.contactAge = 0;
    const tipSpeed = profile.tipSpeed ?? 95;
    if (!profile.rolling && newImpact && state.stage === 'upright' && Math.abs(speed) >= tipSpeed && force >= 25) {
      const chance = clamp(.12 + (Math.abs(speed) - tipSpeed) * .006 +
        Math.abs(transverse / speed) * .24 + Math.abs(lever) * .20, 0, .82);
      if (Math.random() < chance) {
        activate(state);
        state.stage = 'tipped';
        state.tipAge = .24;
        prop.image = art[profile.art.tipped];
        solidContact.moveFixture(prop, footprint(state));
      }
    }
    if (newImpact) {
      const targetDelta = closing * response.driverShare;
      state.vx += nx * targetDelta;
      state.vy += ny * targetDelta;
      const alignment = Math.sin(hit.pose.heading) * nx - Math.cos(hit.pose.heading) * ny;
      const sourceSpeed = Math.abs(alignment) > .05 ? speed - closing * response.targetShare / alignment : speed;
      if (!profile.rolling) state.spin += clamp((-lever * closing * response.driverShare + transverse * .45) * .019, -2.4, 2.4);
      if (profile.rolling && force > 75) {
        state.tumbleTime = .62;
        state.tumbles++;
      }
      activate(state);
      active.add(state);
      const start = { x: prop.x, y: prop.y, heading: prop.angle };
      const next = { x: prop.x + state.vx * dt, y: prop.y + state.vy * dt,
        heading: prop.angle + state.spin * dt };
      const blocker = { id: 'player-hull', ...orientedRectangle(hit.pose.x, hit.pose.y, hit.pose.heading, driverFootprint) };
      const obstruction = solidContact.sweep(start, next, footprint(state), { bounds, ignore: prop.id, blocker });
      const reachable = obstruction?.pose ?? next;
      const canMove = Math.hypot(reachable.x - prop.x, reachable.y - prop.y) > .001 || reachable.heading !== prop.angle;
      return { yielded: canMove, sourceSpeed };
    }
    const engineSpeed = response.engineAcceleration * dt;
    state.vx += nx * engineSpeed;
    state.vy += ny * engineSpeed;
    activate(state);
    active.add(state);
    return { yielded: true, sourceSpeed: speed };
  }

  function wreck(id, explode = false) {
    const state = tractors.get(id);
    if (!state || state.profile.shellImmune || state.stage === 'wreck') return;
    activate(state);
    state.stage = 'wreck';
    state.tipAge = 0;
    state.vx = state.vy = state.spin = 0;
    state.prop.image = art[state.profile.art.wreck];
    state.explosion = explode ? state.profile.burstTime ?? 1.1 : 0;
    state.detonations++;
    if (!state.prop.driven) solidContact.moveFixture(state.prop, footprint(state));
    active.add(state);
  }

  function update(dt, tank, driverFootprint) {
    for (const state of tractors.values()) state.contactAge += dt;
    for (const state of active) {
      if (!state.prop.driven && (state.vx || state.vy || state.spin)) {
        const { blocked } = move(state, state.vx * dt, state.vy * dt, state.spin * dt, tank, Math.hypot(state.vx, state.vy), undefined, driverFootprint);
        const drag = Math.exp(-dt * (state.profile.rolling ? 2.8 : state.stage === 'upright' ? 4.4 : 6.5));
        state.vx *= drag;
        state.vy *= drag;
        state.spin *= drag;
        if (blocked || Math.hypot(state.vx, state.vy, state.spin * 12) < 1) {
          state.vx = state.vy = state.spin = 0;
        }
      }
      state.tipAge = Math.max(0, state.tipAge - dt);
      state.explosion = Math.max(0, state.explosion - dt);
      state.tumbleTime = Math.max(0, state.tumbleTime - dt);
      if (!state.explosion && !state.tipAge && !state.tumbleTime && !state.vx && !state.vy && !state.spin) active.delete(state);
    }
  }

  function draw(g, prop) {
    const state = tractors.get(prop.id);
    if (state.profile.rolling) {
      const blend = Math.min(1, state.rollAngle / 1.18);
      const turn = state.tumbleTime ? Math.sin(state.tumbleTime / .62 * Math.PI * 2) : 0;
      const end = 1 - blend + blend * Math.abs(turn) * .75;
      g.save();
      g.translate(prop.x, prop.y);
      const size = prop.width;
      if (end < 1) {
        g.save();
        g.rotate(state.rollHeading);
        g.scale(1 + Math.sin(state.rollAngle * 2) * .045, 1 - Math.abs(turn) * .2);
        g.globalAlpha = 1 - end;
        g.drawImage(art['hay-bale-rolling'], -size / 2, -size / 2, size, size);
        g.restore();
      }
      if (end > 0) {
        g.rotate(prop.angle + state.rollAngle);
        g.globalAlpha = end;
        g.drawImage(prop.image, -size / 2, -size / 2, size, size);
      }
      g.restore();
      return;
    }
    const squash = 1 - .27 * Math.sin(Math.PI * state.tipAge / .24);
    drawProp(g, prop, squash);
  }

  function drawEffects(g) {
    for (const { prop, profile, explosion } of active) {
      if (!explosion) continue;
      const age = (profile.burstTime ?? 1.1) - explosion;
      g.save();
      const flash = profile.burstTime ? .16 : .45;
      if (age < flash) {
        const size = profile.burstTime ? 15 + age * 98 : 26 + age * 108;
        g.globalAlpha = 1 - age / flash;
        g.drawImage(art[profile.art.flame], prop.x - size / 2, prop.y - size / 2, size, size);
      }
      for (let i = 0; i < 3; i++) {
        const drift = age - i * .08;
        if (drift <= 0) continue;
        const size = 19 + drift * 41;
        g.globalAlpha = Math.min(1, drift * 8) * explosion * .55;
        g.drawImage(art[profile.art.smoke], prop.x - size / 2 + (i - 1) * drift * 18,
          prop.y - size / 2 - drift * (14 + i * 5), size, size);
      }
      g.restore();
    }
  }

  return {
    push, shell: hit => wreck(hit.fixture, true), wreck, update, draw, drawEffects,
    towReady: id => {
      const state = tractors.get(id);
      return !state || !(state.vx || state.vy || state.spin || state.tipAge || state.explosion);
    },
    restoreTowable(id) {
      const state = tractors.get(id);
      if (!state) return;
      state.stage = 'upright';
      state.prop.image = state.originalImage;
      state.tipAge = 0;
      state.explosion = null;
      state.vx = state.vy = state.spin = 0;
    },
    isParked: id => {
      const state = tractors.get(id);
      return !state || (state.stage === 'upright' && !state.vx && !state.vy && !state.spin);
    },
    inspect: () => Array.from(tractors.values()).filter(item => !item.profile.rolling).map(({ prop, stage, explosion, tipAge, detonations, vx, vy, spin }) => ({
      id: prop.id, x: prop.x, y: prop.y, angle: prop.angle, stage, explosion, tipAge, detonations, vx, vy, spin,
    })),
    inspectHay: () => Array.from(tractors.values()).filter(item => item.profile.rolling).map(({ prop, rollAngle, tumbleTime, tumbles, vx, vy }) => ({
      id: prop.id, stack: prop.parent.id, x: prop.x, y: prop.y, rollAngle, tumbleTime, tumbles, vx, vy, radius: prop.footprint.radius,
    })),
  };
}
