"use strict";
(() => {
  let installPrompt = null;
  const getButton = () => document.getElementById("installBarberPro");
  const getHelp = () => document.getElementById("installHelp");
  const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const message = text => { const el=getHelp(); if(el) el.textContent=text; };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt=event;
    const btn=getButton();
    if(btn && !isInstalled()) btn.hidden=false;
    message("BarberPro is ready to install on this device.");
  });
  window.addEventListener("appinstalled", () => {
    installPrompt=null;
    const btn=getButton(); if(btn) btn.hidden=true;
    message("BarberPro has been installed successfully.");
  });
  document.addEventListener("DOMContentLoaded", () => {
    const btn=getButton();
    if(isInstalled()) {
      if(btn) btn.hidden=true;
      message("BarberPro is already installed on this device. Open it from your home screen.");
      return;
    }
    if(btn) btn.addEventListener("click", async () => {
      if(!installPrompt) {
        message("Chrome has not offered an install prompt. Open Chrome's ⋮ menu and choose Install app or Add to Home screen.");
        return;
      }
      try {
        await installPrompt.prompt();
        const result=await installPrompt.userChoice;
        installPrompt=null;
        message(result.outcome==="accepted" ? "BarberPro installation accepted." : "Installation was cancelled. You can install later from Chrome's menu.");
        btn.hidden=true;
      } catch(error) {
        message("Chrome could not open the install prompt. Use Chrome's ⋮ menu and choose Install app or Add to Home screen.");
        console.warn("BarberPro install prompt error:",error);
      }
    });
  });
  if("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(error=>console.warn("BarberPro app support:",error)));
  }
})();