const bridgeMaterialIds = Object.freeze(['wood', 'steel', 'masonry', 'portable']);
const bridgeProfiles = Object.fromEntries(bridgeMaterialIds.map(id => [id, null]));

function bridgeArtwork(material) {
  const { sprite, impact, debris, ignition, collapsedSprite } = bridgeProfiles[material];
  return [sprite, impact, debris, ...(collapsedSprite ? [collapsedSprite] : []), ...(ignition ? ['barn-flame', 'barn-smoke'] : [])];
}

function bridgeWorldPoint(deck, along, across = 0) {
  const cos = Math.cos(deck.angle), sin = Math.sin(deck.angle);
  return { x: deck.x + along * cos - across * sin, y: deck.y + along * sin + across * cos };
}

function bridgeStage(section, profile) {
  if (!section.integrity) return 'failed';
  if (section.integrity <= profile.integrity / 3) return 'severe';
  if (section.integrity < profile.integrity) return 'damaged';
  return 'intact';
}

function createBridgeDamage(decks, art, water, refresh) {
  const targets = new Map();
  const burning = new Set();
  const states = [];
  const blast = 28;
  const spreadAge = 1.25;
  const burnTime = 9;

  function registerDeck(deck) {
    if (states.some(state => state.deck.id === deck.id)) return false;
    const profile = bridgeProfiles[deck.bridgeMaterial];
    if (!profile) return false;
    const radius = Math.hypot(deck.width, deck.height) / 2 + 24;
    const state = { deck, profile, bounds: [deck.x - radius, deck.y - radius, deck.x + radius, deck.y + radius] };
    states.push(state);
    const length = deck.width / 3;
    deck.bridgeSections = Array.from({ length: 3 }, (_, index) => {
      const offset = (index - 1) * length;
      const center = bridgeWorldPoint(deck, offset);
      const section = { index, offset, length, center, state, integrity: profile.integrity, marks: [], fire: null };
      const target = footprintBox(center.x, center.y, deck.angle + Math.PI / 2, { width: deck.height, length });
      target.id = `${deck.id}/section-${index + 1}`;
      target.bridgeId = deck.id;
      target.active = () => section.integrity > 0;
      targets.set(target.id, { section, target });
      return section;
    });
    deck.image = art[profile.sprite];
    deck.collapseForLoad = massLb => {
      if (!profile.collapseMassLb || massLb < profile.collapseMassLb || deck.collapsing) return false;
      deck.collapsing = true;
      for (const section of deck.bridgeSections) apply(section, section.integrity);
      water.invalidateDecks();
      refresh(state.bounds);
      return true;
    };
    water.registerDeck?.(deck);
    refresh(state.bounds);
    return true;
  }
  function unregisterDeck(id) {
    const index = states.findIndex(state => state.deck.id === id);
    if (index < 0) return false;
    const [state] = states.splice(index, 1);
    for (const section of state.deck.bridgeSections ?? []) {
      targets.delete(`${id}/section-${section.index + 1}`);
      burning.delete(section);
    }
    water.unregisterDeck?.(id);
    refresh(state.bounds);
    return true;
  }
  for (const deck of decks) registerDeck(deck);

  function firingDeck(x, y) {
    return states.find(({ deck }) => {
      const dx = x - deck.x, dy = y - deck.y;
      const cos = Math.cos(deck.angle), sin = Math.sin(deck.angle);
      return Math.abs(dx * cos + dy * sin) < deck.width / 2 && Math.abs(dy * cos - dx * sin) < deck.height / 2;
    })?.deck.id;
  }

  function apply(section, amount, mark) {
    if (!section.integrity) return;
    const { profile, bounds } = section.state;
    const previous = bridgeStage(section, profile);
    section.integrity = Math.max(0, section.integrity - amount);
    if (mark) {
      if (section.marks.length === 5) section.marks.shift();
      section.marks.push(mark);
    }
    if (!section.integrity) water.invalidateDecks();
    if (mark || previous !== bridgeStage(section, profile)) refresh(bounds);
  }

  function ignite(section, origin) {
    if (!section?.integrity || section.fire) return;
    section.fire = { ...origin, age: 0 };
    burning.add(section);
  }

  function shell(hit) {
    const section = targets.get(hit.fixture)?.section;
    if (!section?.integrity) return;
    const { deck, profile } = section.state;
    const dx = hit.x - deck.x, dy = hit.y - deck.y;
    const cos = Math.cos(deck.angle), sin = Math.sin(deck.angle);
    const along = Math.max(section.offset - section.length / 2 + 5, Math.min(section.offset + section.length / 2 - 5, dx * cos + dy * sin));
    const across = Math.max(-deck.height / 2 + 9, Math.min(deck.height / 2 - 9, dy * cos - dx * sin));
    apply(section, blast, { along, across });
    if (profile.ignition && Math.random() < profile.ignition) ignite(section, bridgeWorldPoint(deck, along, across));
  }

  function update(dt) {
    for (const { deck, bounds } of states) {
      if (deck.animationScale === undefined) continue;
      deck.animationScale = Math.min(1, deck.animationScale + dt / 1.6);
      refresh(bounds);
      if (deck.animationScale >= 1) delete deck.animationScale;
    }
    for (const section of burning) {
      const { fire, index, state: { deck } } = section;
      const age = fire.age;
      fire.age += dt;
      if (age < spreadAge && fire.age >= spreadAge && section.integrity) {
        for (const neighbor of [deck.bridgeSections[index - 1], deck.bridgeSections[index + 1]]) {
          if (neighbor) ignite(neighbor, neighbor.center);
        }
      }
      if (section.integrity) apply(section, 13 * dt);
      if (fire.age >= burnTime) {
        section.fire = null;
        burning.delete(section);
      }
    }
  }

  function drawFire(g, [left, top, right, bottom]) {
    for (const { fire, center, integrity } of burning) {
      if (center.x < left - 66 || center.x > right + 66 || center.y < top - 66 || center.y > bottom + 66) continue;
      const size = Math.min(1.6, .9 + fire.age * .31);
      const fade = integrity ? 1 : Math.min(.66, (burnTime - fire.age) * .28);
      drawDamageFire(g, art['barn-flame'], art['barn-smoke'], fire, fade, size);
      if (fire.age > .48 && integrity) {
        drawDamageFire(g, art['barn-flame'], art['barn-smoke'], { x: center.x - 14, y: center.y + 13, age: fire.age + .31 }, .84, size * .85);
        drawDamageFire(g, art['barn-flame'], art['barn-smoke'], { x: center.x + 13, y: center.y - 14, age: fire.age + .65 }, .84, size * .84);
      }
    }
  }

  return { get projectileTargets() { return Array.from(targets.values(), item => item.target); }, registerDeck, unregisterDeck, firingDeck, shell, update, drawFire,
    inspect: () => states.map(({ deck, profile }) => ({ id: deck.id, material: deck.bridgeMaterial, x: deck.x, y: deck.y,
      sections: deck.bridgeSections.map(section => ({ integrity: section.integrity, stage: bridgeStage(section, profile),
        fire: section.fire?.age ?? null, marks: section.marks.length })) })) };
}

function paintBridge(g, deck, art, paintShadow) {
  const sections = deck.bridgeSections;
  const profile = bridgeProfiles[deck.bridgeMaterial];
  if (sections?.every(section => !section.integrity) && profile?.collapsedSprite) {
    drawProp(g, { ...deck, image: art[profile.collapsedSprite] });
    return;
  }
  if (!sections || !profile || sections.every(section => !section.marks.length && section.integrity === profile.integrity)) {
    drawProp(g, deck, deck.animationScale ?? 1);
    return;
  }
  const hasGap = sections.some(section => !section.integrity);
  const height = deck.height;
  for (const { offset, length, integrity, index, marks } of sections) {
    const left = offset - length / 2, right = left + length;
    if (!integrity) {
      g.save();
      g.translate(deck.x, deck.y);
      g.rotate(deck.angle);
      // Retain modest debris at failed joints without painting a continuous deck across water.
      const image = art[profile.debris];
      const edge = index === 2 ? right - 9 : left + 9;
      g.globalAlpha = .82;
      g.drawImage(image, edge - 11, -height * .36, 22, height * .29);
      g.drawImage(image, edge - 7, height * .15, 19, height * .23);
      g.restore();
      continue;
    }
    g.save();
    g.translate(deck.x, deck.y);
    g.rotate(deck.angle);
    const leftBreak = index > 0 && !sections[index - 1].integrity;
    const rightBreak = index < 2 && !sections[index + 1].integrity;
    g.beginPath();
    g.moveTo(left, -height);
    g.lineTo(right, -height);
    for (let row = 0; row <= 8; row++) {
      const y = -height / 2 + row * height / 8;
      g.lineTo(right + (rightBreak ? [1, -4, 2, -3][row % 4] : 0), y);
    }
    g.lineTo(right, height);
    g.lineTo(left, height);
    for (let row = 8; row >= 0; row--) {
      const y = -height / 2 + row * height / 8;
      g.lineTo(left + (leftBreak ? [2, 4, -1, 3][row % 4] : 0), y);
    }
    g.closePath();
    g.clip();
    g.rotate(-deck.angle);
    g.translate(-deck.x, -deck.y);
    if (hasGap) paintShadow(g, deck);
    drawProp(g, deck);
    g.translate(deck.x, deck.y);
    g.rotate(deck.angle);
    const severe = integrity <= profile.integrity / 3;
    for (const { along, across } of marks) {
      const size = severe ? 45 : 29;
      g.drawImage(art[profile.impact], along - size / 2, across - size / 2, size, size);
    }
    g.restore();
  }
}
