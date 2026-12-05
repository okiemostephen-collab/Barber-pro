"use strict";
(() => {
  const intro = document.getElementById("barberProIntro");
  const splash = document.getElementById("bpAppSplash");
  const introVideo = document.getElementById("bpIntroVideo");
  const websiteCta = document.getElementById("bpWebsiteCta");
  if (!intro) return;

  const INTRO_KEY = "barberpro-intro-seen-v1";
  const replayRequested = new URLSearchParams(window.location.search).get("welcome") === "1";
  let hasSeenIntro = false;
  try { hasSeenIntro = localStorage.getItem(INTRO_KEY) === "yes"; } catch (_) {}
  const shouldShowIntro = replayRequested || !hasSeenIntro;

  const hideSplash = () => {
    if (!splash) return;
    splash.classList.add("bp-splash-hidden");
    window.setTimeout(() => { splash.hidden = true; }, 420);
  };

  const closeIntro = () => {
    intro.classList.add("bp-intro-hidden");
    intro.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bp-welcome-open");
    window.setTimeout(() => { intro.hidden = true; }, 450);
  };

  const showIntro = () => {
    intro.hidden = false;
    intro.style.display = "grid";
    intro.classList.remove("bp-intro-hidden");
    intro.removeAttribute("data-closing");
    intro.setAttribute("aria-hidden", "false");
    document.body.classList.add("bp-welcome-open");

    if (introVideo) {
      introVideo.muted = true;
      introVideo.volume = 1;
      introVideo.controls = false;
      introVideo.playbackRate = 1.667;
      const playPromise = introVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          const status = document.getElementById("bpVoiceStatus");
          if (status) status.textContent = "Tap the video to start the introduction. Your website will open automatically.";
          introVideo.controls = true;
        });
      }
    }

    // Reveal the normal public BarberPro homepage after nine seconds.
    window.setTimeout(() => {
      if (intro.hidden) return;
      try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}
      if (introVideo) introVideo.pause();
      closeIntro();
    }, 9000);
  };

  window.setTimeout(() => {
    hideSplash();
    document.documentElement.classList.remove("bp-starting");
    if (shouldShowIntro) window.setTimeout(showIntro, 180);
    else document.body.classList.remove("bp-welcome-open");
  }, 1050);

  if (websiteCta) {
    websiteCta.addEventListener("click", () => {
      try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}
      if (introVideo) introVideo.pause();
      closeIntro();
    });
  }
})();