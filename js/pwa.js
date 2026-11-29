"use strict";
(() => {
  let installPrompt = null;
  let installButton = null;
  let helpText = null;

  const isInstalled = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;

  const showButton = () => {
    if (installButton && !isInstalled()) installButton.hidden = false;
  };

  const hideButton = () => {
    if (installButton) installButton.hidden = true;
  };

  const say = (text) => {
    if (helpText) helpText.textContent = text;
  };

  const installInstructions =
    "One-tap install is not available yet. In Chrome, open the ⋮ menu and choose Install app or Add to Home screen. If BarberPro is already installed, open it from your home screen.";

  const startInstall = async () => {
    if (isInstalled()) {
      hideButton();
      say("BarberPro is already open as an installed app.");
      return;
    }

    // Use the newer browser install API when the browser supports it.
    if (typeof navigator.install === "function") {
      try {
        await navigator.install();
        say("BarberPro installation was opened by your browser.");
      } catch (error) {
        console.warn("BarberPro navigator.install:", error);
        say(installInstructions);
      }
      return;
    }

    // beforeinstallprompt is available in Chromium browsers when install is ready.
    if (installPrompt) {
      const promptEvent = installPrompt;
      installPrompt = null; // Each browser prompt can only be used once.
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
        say(installInstructions);
      }
      return;
    }

    // A browser cannot be forced to display its install sheet without its API/event.
    say(installInstructions);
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
      // Keep the action visible even while Chrome is deciding whether to offer its prompt.
      showButton();
      say("Install BarberPro on your device for quicker access.");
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

  // Service workers support offline use; they are not a Supabase dependency.
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" })
        .catch((error) => console.warn("BarberPro service worker:", error));
    }, { once: true });
  }
})();
