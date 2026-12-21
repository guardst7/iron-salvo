function createRiverWater({ river, waterway, waterWidth, decks, fords }) {
  const g = document.createElement('canvas').getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  const bridgeFrames = new Map(Array.from(decks, deck => [deck.id, { deck, cos: Math.cos(deck.angle), sin: Math.sin(deck.angle) }]));
  const channel = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  channel.setAttribute('d', waterway.path);
  const length = channel.getTotalLength();
  const centerline = Array.from({ length: Math.ceil(length / 48) + 1 }, (_, i) => channel.getPointAtLength(Math.min(i * 48, length)));
  let revision = 0;

  function inChannel(x, y, width) {
    const [left, top, right, bottom] = waterway.bounds;
    if (x < left - width / 2 || x > right + width / 2 || y < top || y > bottom) return false;
    g.lineWidth = width;
    return g.isPointInStroke(river, x, y);
  }

  function depthAt(x, y) {
    if (!inChannel(x, y, waterWidth)) return 0;
    for (const { path, width, depth, bounds: [left, top, right, bottom] } of fords) {
      if (x < left || x > right || y < top || y > bottom) continue;
      g.lineWidth = width;
      if (g.isPointInStroke(path, x, y)) return depth;
    }
    return inChannel(x, y, waterway.deepWidth) ? 1.35 : .36;
  }

  function deckAt(x, y, massLb = 0) {
    for (const { deck, cos, sin } of bridgeFrames.values()) {
      const dx = x - deck.x, dy = y - deck.y;
      const along = dx * cos + dy * sin + deck.width / 2;
      if (along < 0 || along >= deck.width || Math.abs(dy * cos - dx * sin) > deck.height / 2) continue;
      if (massLb && deck.collapseForLoad?.(massLb)) continue;
      const sections = deck.bridgeSections;
      if (!sections || sections[Math.floor(along * sections.length / deck.width)].integrity > 0) return true;
    }
    return false;
  }

  function bankAt(x, y) {
    let low = 0, high = centerline.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (centerline[mid].y < y) low = mid;
      else high = mid;
    }
    const a = centerline[low], b = centerline[high];
    const fraction = Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y || 1)));
    return x < a.x + (b.x - a.x) * fraction ? -1 : 1;
  }

  return { depthAt, deckAt, bankAt, inChannel, waterWidth, get revision() { return revision; },
    registerDeck(deck) { bridgeFrames.set(deck.id, { deck, cos: Math.cos(deck.angle), sin: Math.sin(deck.angle) }); revision++; },
    unregisterDeck(id) { if (bridgeFrames.delete(id)) revision++; },
    invalidateDecks() { revision++; } };
}

function createRiverTraversal(water, footprint, profile, canPlace, start) {
  const radius = Math.hypot(footprint.width, footprint.length) / 2;
  const wetEnvelope = water.waterWidth + radius * 2;
  let anchor, immersion, condition, exposure, sunkAge, deepTracks, wetTracks;
  let lastX, lastY, lastHeading, lastRevision;

  function reset(pose) {
    anchor = { x: pose.x, y: pose.y, heading: pose.heading, bank: water.bankAt(pose.x, pose.y) };
    immersion = exposure = sunkAge = deepTracks = wetTracks = 0;
    condition = 'dry';
    lastX = undefined;
  }
  reset(start);

  function dry(pose) {
    return !water.inChannel(pose.x, pose.y, wetEnvelope);
  }

  function evaluate(pose, revision) {
    const { x, y, heading } = pose;
    if (x === lastX && y === lastY && heading === lastHeading && revision === lastRevision) return;
    lastX = x; lastY = y; lastHeading = heading; lastRevision = revision;
    wetTracks = deepTracks = 0;
    if (dry(pose)) {
      anchor = { x, y, heading, bank: water.bankAt(x, y) };
      return;
    }
    const cos = Math.cos(heading), sin = Math.sin(heading);
    for (const side of [-1, 1]) {
      for (let row = -1; row <= 1; row++) {
        const dx = side * footprint.width * .36, dy = row * footprint.length * .32;
        const px = x + dx * cos - dy * sin, py = y + dx * sin + dy * cos;
        const depth = water.depthAt(px, py);
        if (!depth || water.deckAt(px, py, profile.massLb)) continue;
        wetTracks++;
        if (depth > profile.wadingDepth) deepTracks++;
      }
    }
  }

  function update(pose, dt, revision) {
    if (condition === 'sunk') {
      sunkAge += dt;
    } else {
      evaluate(pose, revision);
      exposure = deepTracks >= profile.unsupportedTracks ? exposure + dt : 0;
      condition = deepTracks ? 'submerged' : wetTracks ? 'wading' : 'dry';
      if (exposure >= profile.sinkDelay) condition = 'sunk';
    }
    const target = condition === 'sunk' ? 1 : deepTracks ? .46 : wetTracks ? .18 : 0;
    immersion += (target - immersion) * Math.min(1, dt * (condition === 'sunk' ? 3.8 : 7));
  }

  function recoveryPose() {
    const safe = pose => dry(pose) && water.bankAt(pose.x, pose.y) === anchor.bank && canPlace(pose);
    if (safe(anchor)) return { ...anchor };
    // Search locally on the recorded bank when a prop has moved onto the original pose.
    for (const distance of [32, 64, 96, 128, 160]) {
      for (let step = 0; step < 8; step++) {
        const angle = step * Math.PI / 4;
        const pose = { ...anchor, x: anchor.x + Math.cos(angle) * distance, y: anchor.y + Math.sin(angle) * distance };
        if (safe(pose)) return pose;
      }
    }
    return null;
  }

  return {
    update, reset, recoveryPose,
    get sunk() { return condition === 'sunk'; },
    get recoveryReady() { return condition === 'sunk' && sunkAge >= .75; },
    get immersion() { return immersion; },
    get speedScale() { return deepTracks ? .46 : wetTracks ? 1 - .52 * wetTracks / 6 : 1; },
    inspect: () => ({ condition, immersion, deepTracks, wetTracks, anchor: { ...anchor } }),
  };
}
