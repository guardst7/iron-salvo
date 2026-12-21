const fogPreference = 'iron-salvo:fog-of-war';
const explorationPreference = 'iron-salvo:require-exploration';

function createSceneMemory(battlefield, fleet, gates, inSight, structureStanding) {
  const props = () => [...battlefield.memoryProps, ...battlefield.hayBales];
  const positions = new Map();
  const rememberedGates = new Map();
  const rememberedVehicles = new Map();
  const snapshotProp = prop => ({
    id: prop.id, type: prop.type, x: prop.x, y: prop.y, angle: prop.angle, anchor: prop.anchor,
    width: prop.width, height: prop.height, image: prop.image, damageSurface: prop.damageSurface,
    standing: structureStanding(prop.id),
    shadowSurface: prop.shadowSurface, bridgeMaterial: prop.bridgeMaterial,
    bridgeSections: prop.bridgeSections?.map(section => ({
      ...section, marks: section.marks.map(mark => ({ ...mark })),
    })),
  });

  // Baseline stationary scenery is the known layout when exploration is disabled.
  for (const prop of props()) {
    if (!fleet.vehicles.has(prop.id) && !prop.parent) positions.set(prop.id, snapshotProp(prop));
  }
  for (const gate of gates) rememberedGates.set(gate.id, { ...gate });

  function observe() {
    const currentProps = props();
    const currentIds = new Set(currentProps.map(prop => prop.id));
    for (const [id, old] of positions) {
      if (!currentIds.has(id) && inSight(old.x, old.y)) positions.delete(id);
    }
    for (const prop of currentProps) {
      if (fleet.vehicles.has(prop.id)) continue;
      const old = positions.get(prop.id);
      if (inSight(prop.x, prop.y)) {
        if (prop.bales && prop.moving || prop.parent && !prop.moving) positions.delete(prop.id);
        else positions.set(prop.id, snapshotProp(prop));
      } else if (old && inSight(old.x, old.y)) {
        positions.delete(prop.id);
      }
    }
    for (const vehicle of fleet.vehicles.values()) {
      const { prop, profile, integrity, turret, marks, glass } = vehicle;
      const old = rememberedVehicles.get(prop.id);
      if (inSight(prop.x, prop.y)) {
        const sameDamage = old && old.prop.image === prop.image && old.damageSource === vehicle.collisionLayer &&
          JSON.stringify(old.marks) === JSON.stringify(marks);
        const observed = sameDamage ? old : {
          profile, marks: marks.map(mark => ({ ...mark })), glass: [...glass], damageSource: vehicle.collisionLayer,
          collisionLayer: vehicle.collisionLayer,
        };
        Object.assign(observed, { prop: snapshotProp(prop), integrity, turret, submerged: vehicle.submerged });
        rememberedVehicles.set(prop.id, observed);
      } else if (old && inSight(old.prop.x, old.prop.y)) {
        rememberedVehicles.delete(prop.id);
      }
    }
    for (const gate of gates) {
      if (inSight(gate.fixture.x, gate.fixture.y)) rememberedGates.set(gate.id, { ...gate });
    }
  }

  function draw(g, bounds, depth, drawVehicle, drawGate) {
    const inFrame = prop => {
      const margin = Math.max(prop.width, prop.height) + 35;
      return prop.x + margin >= bounds[0] && prop.x - margin <= bounds[2] &&
        prop.y + margin >= bounds[1] && prop.y - margin <= bounds[3];
    };
    const drawables = battlefield.staticMemoryProps(bounds).filter(inFrame).map(prop => ({ prop }));
    for (const prop of positions.values()) {
      if (!inFrame(prop)) continue;
      if (prop.bridgeMaterial) battlefield.drawRememberedDeck(g, prop);
      else {
        if (prop.type && prop.width >= 35) battlefield.drawShadow(g, prop);
        drawables.push({ prop });
      }
    }
    for (const vehicle of rememberedVehicles.values()) {
      if (vehicle.submerged || !inFrame(vehicle.prop)) continue;
      if (vehicle.prop.type.id !== 'player-tank') battlefield.drawShadow(g, vehicle.prop);
      drawables.push({ prop: vehicle.prop, vehicle });
    }
    drawables.sort((a, b) => depth(a.prop) - depth(b.prop));
    for (const { prop, vehicle } of drawables) {
      if (vehicle) drawVehicle(g, vehicle, { x: prop.x, y: prop.y, heading: prop.angle, turret: vehicle.turret });
      else drawProp(g, prop);
    }
    for (const gate of rememberedGates.values()) drawGate(g, gate);
  }
  return { observe, draw, scenery: () => positions.values(), inspect: () => [...positions.values()].map(prop => ({
    id: prop.id, x: prop.x, y: prop.y, image: prop.image.src, standing: prop.standing,
  })) };
}

function createExploration(map, battlefield, fleet, pose, resetInput, structureStanding, gates, openVehicleRoster) {
  const { vehicleSight, structureSight, fortificationSight, alliedStructures } = map.exploration;
  const left = map.left ?? 0, top = map.top ?? 0;
  const right = left + map.width, bottom = top + map.height;
  const cell = 16;
  const columns = Math.ceil(map.width / cell), rows = Math.ceil(map.height / cell);
  const known = new Uint8Array(columns * rows);
  const records = new Map();
  const mapDialog = document.querySelector('#field-map');
  const settings = document.querySelector('#field-settings');
  const mapCanvas = document.querySelector('#tactical-map');
  const mapContext = mapCanvas.getContext('2d');
  const mapScale = mapDialog.querySelector('[data-map-scale]');
  const mapClose = mapDialog.querySelector('[data-map-close]');
  const mapVehicle = mapDialog.querySelector('[data-map-vehicle]');
  const fogInput = settings.querySelector('[data-fog]');
  const explorationInput = settings.querySelector('[data-require-exploration]');
  const contacts = mapDialog.querySelector('[data-map-contacts]');
  const mapCount = mapDialog.querySelector('[data-map-count]');
  const mapTransfer = mapDialog.querySelector('[data-map-transfer]');
  const chartImage = document.createElement('canvas');
  const chartScale = Math.min(1536 / map.width, 1536 / map.height, 1);
  chartImage.width = Math.ceil(map.width * chartScale);
  chartImage.height = Math.ceil(map.height * chartScale);
  let fog = true, requireExploration = true, full = false, listSignature = '';
  let exploredCount = 0, mapFrame, markers = [], selectedId = null, rosterMap;
  let sources = [];
  let previousSources = new Map();
  try {
    fog = localStorage.getItem(fogPreference) !== 'off';
    requireExploration = localStorage.getItem(explorationPreference) !== 'off';
  } catch { /* Storage may be unavailable. */ }
  const mobileLayout = matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 700px)').matches;
  if (mobileLayout) {
    fog = false;
    try { localStorage.setItem(fogPreference, 'off'); } catch { /* Keep the setting for this run. */ }
  }
  fogInput.checked = fog;
  explorationInput.checked = requireExploration;
  fogInput.disabled = mobileLayout;
  if (mobileLayout) fogInput.title = 'Fog of War is disabled on mobile.';

  const vehicles = [...fleet.vehicles.values()];
  const allied = vehicle => vehicle.allied;
  const structures = battlefield.placements.filter(prop => alliedStructures.includes(prop.id));
  const fortifications = [
    ...battlefield.placements.filter(prop => prop.type.id === 'field-sandbags'),
    ...gates.map(gate => gate.fixture),
  ];
  const inSight = (x, y) => sources.some(source => (x - source.x) ** 2 + (y - source.y) ** 2 <= source.radius ** 2);
  const seenAt = (x, y) => x >= left && x < right && y >= top && y < bottom &&
    Boolean(known[Math.floor((y - top) / cell) * columns + Math.floor((x - left) / cell)]);
  const isLive = (x, y) => inSight(x, y) || !fog && (!requireExploration || seenAt(x, y));
  const scene = createSceneMemory(battlefield, fleet, gates, inSight, structureStanding);
  const memoryLayer = document.createElement('canvas');
  const memoryMask = document.createElement('canvas');

  function gridBounds([x0, y0, x1, y1]) {
    return [Math.max(0, Math.floor((x0 - left) / cell)), Math.max(0, Math.floor((y0 - top) / cell)),
      Math.min(columns, Math.ceil((x1 - left) / cell)), Math.min(rows, Math.ceil((y1 - top) / cell))];
  }

  function reveal({ x, y, radius }) {
    const [x0, y0, x1, y1] = gridBounds([x - radius, y - radius, x + radius, y + radius]);
    for (let row = y0; row < y1; row++) {
      for (let col = x0; col < x1; col++) {
        const index = row * columns + col;
        if (known[index] || (left + (col + .5) * cell - x) ** 2 + (top + (row + .5) * cell - y) ** 2 > radius ** 2) continue;
        known[index] = 1;
        exploredCount++;
      }
    }
  }

  function record(vehicle) {
    const { id, x, y } = vehicle.prop;
    records.set(id, { id, x, y, allied: allied(vehicle), label: vehicle.profile.label, disabled: !vehicle.integrity });
  }

  function update() {
    sources = [
      ...vehicles.filter(vehicle => allied(vehicle) && vehicle.integrity && !vehicle.submerged)
        .map(({ prop }) => ({ id: prop.id, x: prop.x, y: prop.y, radius: vehicleSight })),
      ...structures.filter(prop => structureStanding(prop.id))
        .map(({ id, x, y }) => ({ id, x, y, radius: structureSight })),
      ...fortifications.map(({ id, x, y }) => ({ id, x, y, radius: fortificationSight })),
    ];
    for (const source of sources) {
      const previous = previousSources.get(source.id);
      if (!previous || Math.hypot(previous.x - source.x, previous.y - source.y) >= cell / 4) {
        reveal(source);
        previousSources.set(source.id, source);
      }
    }
    for (const id of previousSources.keys()) if (!sources.some(source => source.id === id)) previousSources.delete(id);
    for (const vehicle of vehicles) {
      const { id, x, y } = vehicle.prop;
      const last = records.get(id);
      if (inSight(x, y)) record(vehicle);
      else if (last && inSight(last.x, last.y)) last.vacated = true;
    }
    scene.observe();
    if (mapDialog.open) drawMap();
  }

  function buildChart() {
    const g = chartImage.getContext('2d');
    const { river, waterWidth, roadWidth, mainRoad, lanes, laneWidth, surfaces, trails } = battlefield.chart;
    g.setTransform(chartScale, 0, 0, chartScale, -left * chartScale, -top * chartScale);
    g.fillStyle = '#65765a';
    g.fillRect(left, top, map.width, map.height);
    g.strokeStyle = '#242f2734';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x < right - left; x += 400) {
      g.moveTo(left + x, top); g.lineTo(left + x, bottom);
    }
    for (let y = 0; y < bottom - top; y += 400) {
      g.moveTo(left, top + y); g.lineTo(right, top + y);
    }
    g.stroke();
    for (const surface of surfaces) {
      if (surface.material !== 'dirt') continue;
      g.fillStyle = surface.handling === 'deep-mud' ? '#514334' :
        surface.handling === 'mud' ? '#77624a' : '#9a895e';
      g.fill(surface.outline);
    }
    g.lineCap = 'round';
    g.lineJoin = 'round';
    function path(route, color, width) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(route);
    }
    for (const trail of trails) path(trail.centerline, '#a29573', 24);
    path(lanes, '#ada17e', laneWidth);
    path(mainRoad, '#d1bf91', roadWidth);
    path(river, '#385a66', waterWidth + 12);
    for (const prop of battlefield.placements) {
      const wall = prop.type.id === 'field-sandbags';
      if (!wall && (!prop.type.building || prop.damageProfile)) continue;
      g.save();
      g.translate(prop.x, prop.y);
      g.rotate(prop.angle ?? 0);
      g.fillStyle = wall ? '#d4c099' : '#554939';
      const height = prop.height;
      g.fillRect(-prop.width / 2, -height / 2, prop.width, height);
      g.restore();
    }
  }

  function drawChartScenery(g, remembered) {
    const props = remembered ? scene.scenery() : battlefield.memoryProps;
    for (const prop of props) {
      if (!prop.type?.building && !prop.bridgeMaterial) continue;
      g.save();
      g.translate(prop.x, prop.y);
      g.rotate(prop.angle ?? 0);
      if (prop.bridgeMaterial) {
        g.fillStyle = '#c7b99d';
        if (prop.bridgeSections) {
          for (const section of prop.bridgeSections) if (section.integrity) {
            g.fillRect(section.offset - section.length / 2, -prop.height / 4, section.length, prop.height / 2);
          }
        } else g.fillRect(-prop.width / 2, -prop.height / 4, prop.width, prop.height / 2);
      } else {
        const standing = remembered ? prop.standing : structureStanding(prop.id);
        g.fillStyle = standing ? '#554939' : '#877864';
        g.fillRect(-prop.width / 2, -prop.height / 2, prop.width, prop.height);
      }
      g.restore();
    }
  }

  function coverage(bounds, includeExplored) {
    const path = new Path2D();
    if (includeExplored) {
      const [x0, y0, x1, y1] = gridBounds(bounds);
      const isKnown = (col, row) => col >= 0 && col < columns && row >= 0 && row < rows && known[row * columns + col];
      for (let row = y0; row < y1; row++) {
        let start = -1;
        for (let col = x0; col <= x1; col++) {
          const knownHere = col < x1 && isKnown(col, row);
          if (knownHere) {
            if (start < 0) start = col;
          } else if (start >= 0) {
            path.rect(left + start * cell, top + row * cell, (col - start) * cell, cell);
            start = -1;
          }
        }
      }
    }
    for (const { x, y, radius } of sources) {
      if (x + radius < bounds[0] || y + radius < bounds[1] || x - radius > bounds[2] || y - radius > bounds[3]) continue;
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, Math.PI * 2);
      path.closePath();
    }
    return path;
  }

  function renderVisibility(g, bounds, drawMemory, drawLive) {
    if (!fog && !requireExploration) {
      drawLive();
      return;
    }
    const [x0, y0, x1, y1] = bounds;
    g.fillStyle = '#0b110e';
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const live = coverage(bounds, !fog);
    if (fog) {
      const width = g.canvas.width, height = g.canvas.height;
      if (memoryLayer.width !== width || memoryLayer.height !== height) {
        memoryLayer.width = memoryMask.width = width;
        memoryLayer.height = memoryMask.height = height;
      }
      const layer = memoryLayer.getContext('2d');
      const mask = memoryMask.getContext('2d');
      const transform = g.getTransform();
      layer.setTransform(transform);
      layer.clearRect(x0 - cell, y0 - cell, x1 - x0 + cell * 2, y1 - y0 + cell * 2);
      drawMemory(layer);
      layer.globalCompositeOperation = 'saturation';
      layer.fillStyle = '#80808066';
      layer.fillRect(x0, y0, x1 - x0, y1 - y0);
      layer.globalCompositeOperation = 'source-over';
      layer.fillStyle = '#262c2c28';
      layer.fillRect(x0, y0, x1 - x0, y1 - y0);
      layer.globalCompositeOperation = 'destination-in';
      mask.setTransform(transform);
      mask.clearRect(x0 - cell, y0 - cell, x1 - x0 + cell * 2, y1 - y0 + cell * 2);
      // Soften only the presentation mask; known[] remains the authoritative exploration grid.
      mask.filter = 'blur(15px)';
      mask.fillStyle = '#fff';
      mask.fill(coverage(bounds, true));
      mask.filter = 'none';
      layer.setTransform(1, 0, 0, 1, 0, 0);
      layer.drawImage(memoryMask, 0, 0);
      layer.globalCompositeOperation = 'source-over';
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(memoryLayer, 0, 0);
      g.restore();
    }
    g.save();
    g.clip(live);
    drawLive();
    g.restore();
  }

  function vehicleMarker(vehicle) {
    const { id, x, y } = vehicle.prop;
    const live = isLive(x, y);
    const info = live ? { id, x, y, label: vehicle.profile.label, allied: allied(vehicle),
      disabled: !vehicle.integrity } : records.get(id);
    return info && (live || !info.vacated) && { ...info, live, discovered: records.has(id), active: vehicle === fleet.active };
  }

  function vehicleMarkers() {
    return vehicles.map(vehicleMarker).filter(Boolean);
  }

  function status(marker) {
    if (marker.active) return 'Current vehicle';
    if (!marker.discovered) return marker.allied ? 'Allied · Unscouted' : 'Civilian · Unscouted';
    if (marker.disabled) return marker.live ? 'Disabled' : 'Last seen disabled';
    if (!marker.live) return 'Last seen';
    return marker.allied ? 'Allied' : 'Civilian';
  }

  function updateContacts() {
    const sorted = [...markers].sort((a, b) => Number(b.active) - Number(a.active) ||
      Number(b.id === selectedId) - Number(a.id === selectedId) ||
      Math.hypot(a.x - pose.x, a.y - pose.y) - Math.hypot(b.x - pose.x, b.y - pose.y));
    const signature = JSON.stringify(sorted.map(marker => [marker.id, marker.label, status(marker), marker.id === selectedId]));
    if (signature === listSignature) return;
    listSignature = signature;
    mapCount.textContent = `(${sorted.length})`;
    const fragment = document.createDocumentFragment();
    for (const marker of sorted) {
      const row = document.createElement('li');
      const label = document.createElement('span');
      const detail = document.createElement('small');
      label.textContent = marker.label;
      detail.textContent = status(marker);
      if (marker.id === selectedId) row.className = 'map-selected';
      row.append(label, detail);
      fragment.append(row);
    }
    contacts.replaceChildren(fragment);
  }

  function drawChart(g, width, height, { x, y, scale }) {
    g.fillStyle = '#0b110e';
    g.fillRect(0, 0, width, height);
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    const ground = (remembered, target = g) => {
      target.drawImage(chartImage, left, top, map.width, map.height);
      drawChartScenery(target, remembered);
    };
    renderVisibility(g, [-x / scale, -y / scale, (width - x) / scale, (height - y) / scale],
      target => ground(true, target), () => ground(false));
    g.restore();
  }

  function drawNorth(g, width) {
    g.fillStyle = '#f1e8ca';
    g.font = 'bold 12px system-ui';
    g.fillText('N ↑', width - 30, 19);
  }

  function drawRosterMap(g, width, height, vehicle) {
    const marker = vehicleMarker(vehicle);
    if (!marker) return;
    const scale = Math.min(width / 1200, height / 760);
    const cx = width / 2, cy = height / 2;
    const x = cx - marker.x * scale, y = cy - marker.y * scale;
    drawChart(g, width, height, { x, y, scale });
    if (!marker.active) {
      g.beginPath();
      g.arc(x + pose.x * scale, y + pose.y * scale, 3, 0, Math.PI * 2);
      g.fillStyle = '#fff0b4';
      g.fill();
    }
    g.beginPath();
    g.arc(cx, cy, 7, 0, Math.PI * 2);
    g.fillStyle = '#172219';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#fff0b4';
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 2, 0, Math.PI * 2);
    g.fillStyle = '#fff0b4';
    g.fill();
    drawNorth(g, width);
  }

  function drawMap() {
    const width = mapCanvas.clientWidth, height = mapCanvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (mapCanvas.width !== Math.round(width * dpr) || mapCanvas.height !== Math.round(height * dpr)) {
      mapCanvas.width = Math.round(width * dpr);
      mapCanvas.height = Math.round(height * dpr);
    }
    const g = mapContext;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const scale = full ? Math.min(width / map.width, height / map.height) : Math.min(width, height) / 2420;
    const cx = full ? (left + right) / 2 : pose.x;
    const cy = full ? (top + bottom) / 2 : pose.y;
    const x = width / 2 - cx * scale, y = height / 2 - cy * scale;
    mapFrame = { x, y, scale };
    drawChart(g, width, height, mapFrame);
    markers = vehicleMarkers();
    const selected = markers.find(marker => marker.id === selectedId);
    const selectedLabel = selected && (selectedId === rosterMap?.id ? rosterMap.label : selected.label);
    mapVehicle.hidden = !rosterMap || !selected;
    if (!mapVehicle.hidden && mapVehicle.textContent !== selectedLabel) mapVehicle.textContent = selectedLabel;
    mapTransfer.hidden = !selected?.allied || !selected.discovered || selected.active;
    if (!mapTransfer.hidden) {
      const label = `Switch to ${selectedLabel}…`;
      if (mapTransfer.textContent !== label) mapTransfer.textContent = label;
    }
    for (const marker of [...markers.filter(item => !item.active), ...markers.filter(item => item.active)]) {
      const color = marker.active ? '#fff0b4' : marker.allied ? '#a6df9a' : '#f4bd83';
      g.beginPath();
      g.arc(x + marker.x * scale, y + marker.y * scale, marker.active ? 5 : 3.5, 0, Math.PI * 2);
      g.strokeStyle = marker.live ? '#253328' : color;
      g.lineWidth = 1.5;
      g.fillStyle = color;
      if (marker.live) g.fill();
      g.stroke();
    }
    if (selected) {
      g.beginPath();
      g.arc(x + selected.x * scale, y + selected.y * scale, rosterMap ? 11 : 8, 0, Math.PI * 2);
      g.strokeStyle = '#fff0b4';
      g.lineWidth = rosterMap ? 2.5 : 1.5;
      g.stroke();
    }
    drawNorth(g, width);
    updateContacts();
  }

  function open(dialog) {
    if (document.querySelector('dialog[open]')) return;
    resetInput();
    dialog.showModal();
    if (dialog === mapDialog) drawMap();
  }

  function setMapScale(showFullMap) {
    full = showFullMap;
    mapScale.textContent = full ? 'Local map' : 'Full map';
  }

  function openRosterMap(id, label, returnToRoster) {
    rosterMap = { id, label, returnToRoster, previousFull: full, previousSelection: selectedId,
      contactsOpen: contacts.parentElement.open };
    selectedId = id;
    setMapScale(true);
    mapClose.textContent = 'Back to roster';
    mapDialog.classList.add('map-from-roster');
    open(mapDialog);
  }

  mapDialog.addEventListener('close', () => {
    if (!rosterMap) return;
    const { previousFull, previousSelection, returnToRoster, contactsOpen } = rosterMap;
    rosterMap = null;
    selectedId = previousSelection;
    setMapScale(previousFull);
    contacts.parentElement.open = contactsOpen;
    mapClose.textContent = 'Close';
    mapVehicle.hidden = true;
    mapDialog.classList.remove('map-from-roster');
    returnToRoster?.();
  });

  document.querySelector('.field-tools').hidden = false;
  document.querySelector('[data-open-map]').addEventListener('click', () => open(mapDialog));
  document.querySelector('[data-open-settings]').addEventListener('click', () => open(settings));
  mapScale.addEventListener('click', () => {
    setMapScale(!full);
    drawMap();
  });
  mapCanvas.addEventListener('click', event => {
    if (!mapFrame) return;
    const bounds = mapCanvas.getBoundingClientRect();
    const { x, y, scale } = mapFrame;
    let nearest = 14;
    selectedId = null;
    for (const marker of markers) {
      const distance = Math.hypot(event.clientX - bounds.left - x - marker.x * scale,
        event.clientY - bounds.top - y - marker.y * scale);
      if (distance >= nearest) continue;
      nearest = distance;
      selectedId = marker.id;
    }
    if (selectedId) contacts.parentElement.open = true;
    drawMap();
  });
  mapTransfer.addEventListener('click', () => {
    if (mapTransfer.hidden) return;
    const id = selectedId;
    if (rosterMap) rosterMap.returnToRoster = null;
    mapDialog.close();
    openVehicleRoster(id);
  });
  function bindPreference(input, key, apply) {
    input.addEventListener('change', () => {
      apply(input.checked);
      try { localStorage.setItem(key, input.checked ? 'on' : 'off'); } catch { /* Keep the setting for this run. */ }
    });
  }
  bindPreference(fogInput, fogPreference, value => { fog = value; });
  bindPreference(explorationInput, explorationPreference, value => { requireExploration = value; });

  buildChart();
  update();

  function visibilityAt(x, y) {
    return isLive(x, y) ? 'live' : !requireExploration || seenAt(x, y) ? 'remembered' : 'hidden';
  }
  return { update, renderVisibility, drawRosterMap, openRosterMap, scene, visibilityAt, hasDiscovered: id => records.has(id),
    get panelOpen() { return mapDialog.open || settings.open || Boolean(rosterMap); },
    inspect: () => ({ fog, requireExploration, exploredCount, contacts: vehicleMarkers(), sources,
      discovered: [...records.values()], sample: Object.fromEntries(vehicles.map(({ prop }) =>
        [prop.id, visibilityAt(prop.x, prop.y)])) }),
  };
}
