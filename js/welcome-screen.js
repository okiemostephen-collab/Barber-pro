"use strict";
(() => {
  const KEY = "barberpro-welcome-seen-v2";
  const screen = document.getElementById("barberProIntro");
  const continueButton = document.getElementById("bpIntroContinue");
  if (!screen || !continueButton) return;
  const closeWelcome = () => {
    if (screen.dataset.closing === "yes") return;
    screen.dataset.closing = "yes";
    screen.classList.add("bp-intro-hidden");
    screen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bp-welcome-open");
    try { localStorage.setItem(KEY, "yes"); } catch (_) {}
    window.setTimeout(() => {
      screen.hidden = true;
      screen.style.display = "none";
    }, 480);
  };
  let seen = false;
  try {
    seen = localStorage.getItem(KEY) === "yes" ||
      localStorage.getItem("barberpro-welcome-seen-v1") === "yes";
  } catch (_) {}
  if (seen) {
    screen.hidden = true;
    screen.style.display = "none";
    screen.setAttribute("aria-hidden", "true");
    return;
  }
  document.body.classList.add("bp-welcome-open");
  screen.hidden = false;
  screen.style.display = "grid";
  screen.setAttribute("aria-hidden", "false");
  continueButton.addEventListener("click", (event) => {
    event.preventDefault();
    closeWelcome();
  });
})();