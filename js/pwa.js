"use strict";
(() => {
  let installPrompt = null;
  let installButton = null;
  let helpText = null;

  const isInstalled = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;

  const isFirefox = () => /firefox|fennec/i.test(navigator.userAgent);

  const showButton = () => {
    if (installButton && !isInstalled()) installButton.hidden = false;
  };

  const hideButton = () => {
    if (installButton) installButton.hidden = true;
  };

  const say = (message) => {
    if (helpText) helpText.textContent = message;
  };

  const firefoxInstructions =
    "In Firefox, open the ⋮ menu. If you see Install, tap it and confirm Add to Home Screen. If Install is missing, tap More in the menu, then choose Add to Home Screen. On some versions the menu may show Add to Home Screen directly. This creates a home-screen shortcut; Firefox may not offer a standalone app install for every site.";

  const otherBrowserInstructions =
    "To add BarberPro, open your browser menu and choose Install app or Add to Home screen. Follow the confirmation on your device.";

  const startInstall = async () => {
    if (isInstalled()) {
      hideButton();
      say("BarberPro is already open as an installed app. Open its icon from your home screen.");
      return;
    }

    // Firefox for Android does not support the Chromium beforeinstallprompt event.
    // Its supported route is Firefox menu > Install > Add to Home Screen.
    if (isFirefox()) {
      say(firefoxInstructions);
      return;
    }

    // Chromium browsers expose the install sheet through beforeinstallprompt.
    if (installPrompt) {
      const promptEvent = installPrompt;
      installPrompt = null;
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          hideButton();
          say("BarberPro installation was accepted. Follow your browser's confirmation.");
        } else {
          showButton();
          say("Installation was cancelled. You can try again later.");
        }
      } catch (error) {
        console.warn("BarberPro install prompt:", error);
        showButton();
        say(otherBrowserInstructions);
      }
      return;
    }

    say(otherBrowserInstructions);
  };

  const initialise = () => {
    installButton = document.getElementById("installBarberPro");
    helpText = document.getElementById("installHelp");
    if (!installButton) return;

    installButton.addEventListener("click", startInstall);

    if (isInstalled()) {
      hideButton();
      say("BarberPro is already installed on this device. Open it from your home screen.");
    } else {
      showButton();
      if (isFirefox()) {
        installButton.textContent = "＋ ADD BARBERPRO TO HOME SCREEN";
        say("Firefox on Android does not use the Chrome-style install prompt. Tap this button for the correct Firefox and Android steps.");
      } else {
        installButton.textContent = "＋ INSTALL BARBERPRO APP";
        say("Install BarberPro on your device for quicker access.");
      }
    }
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    showButton();
    say("BarberPro is ready to install on this device.");
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    hideButton();
    say("BarberPro has been installed successfully.");
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialise, { once: true });
  } else {
    initialise();
  }

  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" })
        .catch((error) => console.warn("BarberPro service worker:", error));
    }, { once: true });
  }
})();
