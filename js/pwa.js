"use strict";
(() => {
  let installPrompt = null;
  const button = () => document.getElementById("installBarberPro");
  const help = () => document.getElementById("installHelp");
  function explainInstalled() {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (standalone && help()) help().textContent = "BarberPro is installed on this device.";
    return standalone;
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (button() && !explainInstalled()) button().hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    if (button()) button().hidden = true;
    if (help()) help().textContent = "BarberPro has been installed successfully.";
  });
  document.addEventListener("DOMContentLoaded", () => {
    const cta = button();
    if (explainInstalled() && cta) cta.hidden = true;
    if (cta) cta.addEventListener("click", async () => {
      if (!installPrompt) {
        if (help()) help().textContent = "To install, open your browser menu and choose Install app or Add to Home screen.";
        return;
      }
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (help()) help().textContent = choice.outcome === "accepted" ? "Thanks for installing BarberPro." : "You can install BarberPro later from your browser menu.";
      cta.hidden = true;
    });
  });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" })
        .catch(error => console.warn("BarberPro app support could not start:", error));
    });
  }
})();