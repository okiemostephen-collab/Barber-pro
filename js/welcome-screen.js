"use strict";
(() => {
  const KEY = "barberpro-welcome-seen-v1";
  const screen = document.getElementById("barberProIntro");
  const continueButton = document.getElementById("bpIntroContinue");
  if (!screen || !continueButton) return;

  let seen = false;
  try { seen = localStorage.getItem(KEY) === "yes"; } catch (_) {}
  if (seen) {
    screen.hidden = true;
    return;
  }

  const enterApp = () => {
    screen.classList.add("bp-intro-hidden");
    try { localStorage.setItem(KEY, "yes"); } catch (_) {}
    window.setTimeout(() => { screen.hidden = true; }, 500);
  };

  continueButton.addEventListener("click", enterApp);
})();
