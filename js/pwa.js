"use strict";
(() => {
  let deferredPrompt = null, button = null, help = null;
  const ua = navigator.userAgent || "";
  const android = /android/i.test(ua);
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const firefox = /firefox|fennec/i.test(ua);
  const edge = /edg\//i.test(ua);
  const samsung = /samsungbrowser/i.test(ua);
  const chrome = /chrome|crios/i.test(ua) && !edge && !samsung;
  const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
  const say = text => { if (help) help.textContent = text; };
  const show = () => { if (button && !isInstalled()) button.hidden = false; };
  const hide = () => { if (button) button.hidden = true; };

  const browserSteps = () => {
    if (ios) return "iPhone/iPad: open this page in Safari, tap Share, choose Add to Home Screen, then tap Add. Apple does not let websites force installation.";
    if (firefox && android) return "Firefox for Android: tap ⋮, choose Install (or Add to Home screen), then confirm. Firefox requires this browser-menu step.";
    if (firefox) return "Firefox desktop does not expose the standard website-install prompt. Use Chrome or Edge to install BarberPro as an app, or bookmark it in Firefox.";
    if (samsung) return "Samsung Internet: open the browser menu, choose Add page to, then Home screen, and confirm.";
    if (edge) return "Microsoft Edge: open ⋯, choose Apps, then Install this site as an app.";
    if (chrome) return "Chrome: open ⋮ and choose Install app (or Add to Home screen), then confirm.";
    if (android) return "Open your browser menu and choose Install app or Add to Home screen if offered. Confirm the prompt.";
    return "Open your browser menu and choose Install app or Add to Home screen if available. Some browsers only support a home-screen shortcut.";
  };

  const install = async () => {
    if (isInstalled()) { hide(); say("BarberPro is already installed on this device."); return; }
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      deferredPrompt = null;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          hide();
          say("Installation accepted. Follow your browser's confirmation to finish.");
        } else {
          show();
          say("Installation was cancelled. You can try again.");
        }
      } catch (error) {
        console.warn("BarberPro install prompt:", error);
        say(browserSteps());
      }
    } else {
      say(browserSteps());
    }
  };

  const initialise = () => {
    button = document.getElementById("installBarberPro");
    help = document.getElementById("installHelp");
    if (!button) return;
    button.addEventListener("click", install);
    if (isInstalled()) {
      hide();
      say("BarberPro is already installed. Open it from your home screen.");
    } else {
      show();
      button.textContent = "＋ INSTALL BARBERPRO APP";
      say("Tap here to install BarberPro where your browser supports it, or see the exact steps.");
    }
  };

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    show();
    say("BarberPro is ready to install. Tap Install BarberPro App.");
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    hide();
    say("BarberPro has been installed successfully.");
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialise, { once: true });
  else initialise();

  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" })
        .catch(error => console.warn("BarberPro service worker:", error));
    }, { once: true });
  }
})();
