"use strict";
(() => {
  const screen = document.getElementById("barberProIntro");
  const continueButton = document.getElementById("bpIntroContinue");
  if (!screen || !continueButton) return;

  // Show the welcome screen whenever BarberPro is opened.
  screen.hidden = false;
  screen.style.display = "grid";
  screen.classList.remove("bp-intro-hidden");
  screen.removeAttribute("data-closing");
  screen.setAttribute("aria-hidden", "false");
  document.body.classList.add("bp-welcome-open");

  const enterApp = (event) => {
    if (event) event.preventDefault();
    if (screen.dataset.closing === "yes") return;

    // Start the spoken welcome from the visitor's Continue tap.
    if (typeof window.barberProPlayWelcomeVoice === "function") {
      window.barberProPlayWelcomeVoice();
    }
    screen.dataset.closing = "yes";
    screen.classList.add("bp-intro-hidden");
    screen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bp-welcome-open");
    window.setTimeout(() => {
      screen.hidden = true;
      screen.style.display = "none";
    }, 480);
  };

  continueButton.addEventListener("click", enterApp);
})();
