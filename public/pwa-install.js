window.addEventListener("beforeinstallprompt", function (event) {
  event.preventDefault();
  window.__deferredPwaInstallPrompt = event;
});
