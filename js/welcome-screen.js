"use strict";
(() => {
  const intro = document.getElementById("barberProIntro");
  const splash = document.getElementById("bpAppSplash");
  const continueButton = document.getElementById("bpIntroContinue");
  // The welcome intro and Continue button must work even when an optional\n  // splash element is not present on this page.\n  if (!intro || !continueButton) return;

  const INTRO_KEY = "barberpro-intro-seen-v1";
  const replayRequested = new URLSearchParams(window.location.search).get("welcome") === "1";
  let hasSeenIntro = false;
  try { hasSeenIntro = localStorage.getItem(INTRO_KEY) === "yes"; } catch (_) {}

  const shouldShowIntro = replayRequested || !hasSeenIntro;
  const hideSplash = () => {
    splash.classList.add("bp-splash-hidden");
    window.setTimeout(() => { splash.hidden = true; }, 420);
  };
  const showIntro = () => {
    intro.hidden = false;
    intro.style.display = "grid";
    intro.classList.remove("bp-intro-hidden");
    intro.removeAttribute("data-closing");
    intro.setAttribute("aria-hidden", "false");
    document.body.classList.add("bp-welcome-open");
  };

  // Every launch begins with the short animated splash. First launch and
  // an intentional replay continue into the full welcome introduction.
  window.setTimeout(() => {
    hideSplash();
    document.documentElement.classList.remove("bp-starting");
    if (shouldShowIntro) {
      window.setTimeout(showIntro, 180);
    } else {
      document.body.classList.remove("bp-welcome-open");
    }
  }, 1050);

  const enterApp = (event) => {
    if (event) event.preventDefault();
    if (intro.dataset.closing === "yes") return;
    try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}

    // Preserve the existing tap-to-play welcome narration behaviour.
    if (typeof window.barberProPlayWelcomeVoice === "function") {
      window.barberProPlayWelcomeVoice();
    }
    intro.dataset.closing = "yes";
    intro.classList.add("bp-intro-hidden");
    intro.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bp-welcome-open");
    window.setTimeout(() => {
      intro.hidden = true;
      intro.style.display = "none";
    }, 480);

    // Remove the replay query so a later refresh behaves like a normal launch.
    if (replayRequested) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("welcome");
      window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    }
  };
  continueButton.addEventListener("click", enterApp);
})();