function createVehicleRoster(fleet, pose, hasDiscovered, startTransfer, { enhanced, names, drawSprite, drawMap, openMap, locateSide }) {
  const dialog = document.querySelector('#vehicle-roster');
  const list = dialog.querySelector('[data-roster-list]');
  const name = dialog.querySelector('[data-roster-name]');
  const location = dialog.querySelector('[data-roster-location]');
  const status = dialog.querySelector('[data-roster-status]');
  const confirm = dialog.querySelector('[data-confirm-transfer]');
  const preview = dialog.querySelector('[data-roster-preview]');
  const sprite = dialog.querySelector('[data-roster-sprite]');
  const map = dialog.querySelector('[data-roster-map]');
  const locate = dialog.querySelector('[data-roster-locate]');
  const directions = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  let selection, selectedVehicle, lastSignature, transferError;
  let lastUpdate = -Infinity;
  const replies = new Map();
  dialog.classList.toggle('roster-enhanced', enhanced);

  const label = vehicle => (enhanced && names[vehicle.prop.id]) || vehicle.profile.label;

  function setText(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  function paintPreview(canvas, paint, vehicle) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * dpr), pixelsHigh = Math.round(height * dpr);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const g = canvas.getContext('2d');
    g.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    g.clearRect(0, 0, width, height);
    paint(g, width, height, vehicle);
  }

  function update(force = false) {
    if (!dialog.open) return;
    const now = performance.now();
    if (!force && now - lastUpdate < 120) return;
    lastUpdate = now;
    const entries = [...fleet.vehicles.values()]
      .map(({ prop }) => fleet.previewTransfer(prop.id, hasDiscovered(prop.id))).filter(Boolean)
      .sort((a, b) => a.distance - b.distance || label(a.target).localeCompare(label(b.target)));
    const signature = entries.map(({ target }) => target.prop.id).join('|');
    if (signature !== lastSignature) {
      const fragment = document.createDocumentFragment();
      replies.clear();
      for (const { target } of entries) {
        const id = target.prop.id;
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.rosterVehicle = id;
        button.append(document.createTextNode(label(target)), document.createElement('small'));
        fragment.append(button);
        replies.set(id, button);
      }
      list.replaceChildren(fragment);
      lastSignature = signature;
    }
    if (!entries.some(plan => plan.target.prop.id === selection)) {
      selection = (entries.find(plan => !plan.reason) ?? entries.find(plan => plan.target !== fleet.active))?.target.prop.id;
    }
    for (const plan of entries) {
      const button = replies.get(plan.target.prop.id);
      const tag = plan.target === fleet.active ? 'Current' : plan.reason ?
        plan.reason === 'Stop your current vehicle first.' ? 'Stop to switch' : 'Unavailable' :
        plan.remote ? 'Off screen' : 'On screen';
      setText(button.lastElementChild, tag);
      if (button.getAttribute('aria-pressed') !== String(plan.target.prop.id === selection)) {
        button.setAttribute('aria-pressed', String(plan.target.prop.id === selection));
      }
    }
    const chosen = entries.find(plan => plan.target.prop.id === selection);
    selectedVehicle = chosen?.target;
    setText(name, chosen ? label(chosen.target) : 'No other Allied vehicles found');
    if (chosen && chosen.distance >= 1) {
      const heading = Math.atan2(chosen.x - pose.x, pose.y - chosen.y);
      const direction = directions[(Math.round(heading / (Math.PI / 4)) + 8) % 8];
      setText(location, `${Math.round(chosen.distance)} map units ${direction}`);
    } else setText(location, '');
    setText(status, chosen ? chosen.reason || transferError ||
      (chosen.remote ? 'Run toward vehicle, then switch' : 'Run to vehicle and board') : '');
    confirm.disabled = !chosen || Boolean(chosen.reason);
    if (enhanced) {
      const dock = selectedVehicle && locateSide(selectedVehicle);
      locate.hidden = !dock;
      if (!dock) dialog.classList.remove('roster-locate');
      else dialog.dataset.dock = dock;
      setText(locate, dialog.classList.contains('roster-locate') ? 'Back to roster' : 'Show on battlefield');
      preview.hidden = !chosen;
      sprite.hidden = !chosen;
      if (chosen && !dialog.classList.contains('roster-locate')) {
        const title = label(chosen.target);
        preview.setAttribute('aria-label', `Open full map for ${title}`);
        sprite.setAttribute('aria-label', `Overhead view of ${title}`);
        map.setAttribute('aria-label', `Map centered on ${title}`);
        paintPreview(sprite, drawSprite, chosen.target);
        paintPreview(map, drawMap, chosen.target);
      }
    }
  }

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-roster-vehicle]');
    if (!button) return;
    selection = button.dataset.rosterVehicle;
    transferError = '';
    update(true);
  });
  confirm.addEventListener('click', () => {
    if (selection && startTransfer(selection, hasDiscovered(selection))) dialog.close();
    else {
      transferError = fleet.phase;
      update(true);
    }
  });
  locate.addEventListener('click', () => {
    dialog.classList.toggle('roster-locate');
    update(true);
  });
  preview.addEventListener('click', () => {
    if (!selectedVehicle) return;
    const id = selectedVehicle.prop.id;
    const title = label(selectedVehicle);
    dialog.close();
    openMap(id, title, () => {
      open(id);
      preview.focus();
    });
  });

  function open(id) {
    selection = id;
    transferError = '';
    dialog.classList.remove('roster-locate');
    dialog.showModal();
    update(true);
  }

  return {
    open,
    update,
    get highlighted() {
      return enhanced && dialog.open && selectedVehicle && locateSide(selectedVehicle) ? selectedVehicle : null;
    },
    get isOpen() { return dialog.open; },
  };
}
