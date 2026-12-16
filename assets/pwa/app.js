(() => {
  const release = document.querySelector('meta[name="iron-salvo-release"]')?.content;
  if (!release || !window.isSecureContext || !('serviceWorker' in navigator)) return;

  const worker = navigator.serviceWorker;
  const panel = document.querySelector('.app-panel');
  const install = panel.querySelector('[data-install-app]');
  const update = panel.querySelector('[data-update-app]');
  const status = panel.querySelector('[data-app-status]');
  const help = panel.querySelector('[data-install-help]');
  let prompt;
  let registration;
  let controller = worker.controller;
  let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let updateRequested = false;
  let reloadReady = false;
  let lastCheck = 0;
  let checkPending = false;
  let preparationFailed = false;

  function render() {
    panel.hidden = false;
    install.hidden = installed;
    update.hidden = !(reloadReady || registration?.waiting && controller);
    update.disabled = updateRequested;
    const message = updateRequested ? 'Opening the update…'
      : !update.hidden ? 'Update ready.'
      : controller ? 'Ready to play offline.'
      : preparationFailed ? 'Reconnect to prepare offline play.' : 'Preparing offline play…';
    if (status.textContent !== message) status.textContent = message;
  }

  function watch(candidate) {
    if (!candidate) return;
    candidate.addEventListener('statechange', () => {
      if (candidate.state === 'redundant' && !controller) preparationFailed = true;
      render();
    });
  }

  async function checkForUpdate() {
    if (!registration || !navigator.onLine || checkPending || Date.now() - lastCheck < 5000) return;
    lastCheck = Date.now();
    checkPending = true;
    try {
      await registration.update();
    } catch {
      // Keep the complete installed release when the update server is unavailable.
    } finally {
      checkPending = false;
      render();
    }
  }

  function showInstallHelp() {
    help.textContent = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
      ? 'In Safari, use Share → Add to Home Screen.'
      : 'Open the browser menu and look for Install app or Add to Home Screen.';
    help.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    prompt = undefined;
    help.hidden = true;
    render();
  });
  install.addEventListener('click', async () => {
    const current = prompt;
    if (!current) return showInstallHelp();
    prompt = undefined;
    help.hidden = true;
    try { await current.prompt(); } catch { showInstallHelp(); }
  });
  update.addEventListener('click', () => {
    if (reloadReady) return location.reload();
    if (!registration?.waiting) return;
    updateRequested = true;
    registration.waiting.postMessage('activate-update');
    render();
  });
  worker.addEventListener('controllerchange', () => {
    if (controller && worker.controller && controller !== worker.controller) {
      if (updateRequested) return location.reload();
      reloadReady = true;
    }
    controller = worker.controller;
    render();
  });
  window.addEventListener('online', () => {
    lastCheck = 0;
    checkForUpdate();
  });
  window.addEventListener('pageshow', checkForUpdate);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForUpdate();
  });
  setInterval(() => {
    if (!document.hidden) checkForUpdate();
  }, 15 * 60 * 1000);

  render();
  worker.register('./service-worker.js', { updateViaCache: 'none' }).then(result => {
    registration = result;
    registration.addEventListener('updatefound', () => watch(registration.installing));
    watch(registration.installing);
    render();
    if (controller) checkForUpdate();
  }).catch(() => {
    preparationFailed = true;
    render();
  });
})();
