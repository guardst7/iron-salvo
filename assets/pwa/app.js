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
  let installPending = false;
  let updateRequested = false;
  let reloadReady = false;
  let lastCheck = 0;
  let checkPending = false;
  let preparationFailed = false;
  const canRequestInstall = typeof navigator.install === 'function';
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

  function render() {
    panel.hidden = false;
    install.hidden = installed;
    install.disabled = installPending;
    install.textContent = prompt || canRequestInstall ? 'Install app' : 'Install help';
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
    help.textContent = isAppleMobile ? 'In Safari, use Share → Add to Home Screen.'
      : matchMedia('(pointer: coarse)').matches ? 'Use your browser menu to install or add Iron Salvo to the home screen.'
      : 'Look for Install Iron Salvo in the address bar or under Save and share. If the browser offers to open another app, try a separate browser profile.';
    help.hidden = false;
  }

  function markInstalled() {
    installed = true;
    prompt = undefined;
    help.hidden = true;
    render();
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event;
    help.hidden = true;
    render();
  });
  window.addEventListener('appinstalled', markInstalled);
  install.addEventListener('click', async () => {
    if (installPending) return;
    const current = prompt;
    prompt = undefined;
    help.hidden = true;
    installPending = true;
    install.disabled = true;
    try {
      if (current) await current.prompt();
      else if (canRequestInstall) {
        await navigator.install();
        markInstalled();
      }
      else showInstallHelp();
    } catch (error) {
      if (error.name !== 'AbortError') showInstallHelp();
    } finally {
      installPending = false;
      render();
    }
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
