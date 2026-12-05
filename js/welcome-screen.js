"use strict";
(() => {
  const intro = document.getElementById("barberProIntro");
  const splash = document.getElementById("bpAppSplash");
  const continueButton = document.getElementById("bpIntroContinue");
  const voiceStatus = document.getElementById("bpVoiceStatus");
  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");
  const loginEmail = document.getElementById("loginEmail");
  const videoStage = document.getElementById("bpVideoStage");
  const introVideo = document.getElementById("bpIntroVideo");
  const videoSkip = document.getElementById("bpVideoSkip");


  if (!intro || !continueButton) return;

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

  const showIntro = () => {
    intro.hidden = false;
    intro.style.display = "grid";
    intro.classList.remove("bp-intro-hidden");
    intro.removeAttribute("data-closing");
    intro.setAttribute("aria-hidden", "false");
    document.body.classList.add("bp-welcome-open");
  };

  const closeIntro = () => {
    intro.classList.add("bp-intro-hidden");
    intro.setAttribute("aria-hidden", "true");
    document.body.classList.remove("bp-welcome-open");
    window.setTimeout(() => { intro.hidden = true; }, 450);
  };

  window.setTimeout(() => {
    hideSplash();
    document.documentElement.classList.remove("bp-starting");
    if (shouldShowIntro) {
      window.setTimeout(showIntro, 180);
    } else {
      document.body.classList.remove("bp-welcome-open");
    }
  }, 1050);

  const enterApp = async (event) => {
    if (event) event.preventDefault();
    if (continueButton.dataset.loading === "yes") return;

    continueButton.dataset.loading = "yes";
    continueButton.disabled = true;
    const originalText = continueButton.dataset.originalText || continueButton.textContent.trim();
    continueButton.dataset.originalText = originalText;
    continueButton.textContent = "CHECKING YOUR ACCOUNT…";
    if (voiceStatus) voiceStatus.textContent = "Connecting to your BarberPro account…";

    try {
      // Reuse the single Supabase client created by auth.js.
      // Creating another client on the same page can conflict over the saved session.
      const client = window.barberProSupabase;
      if (!client?.auth) {
        throw new Error("BarberPro's account connection is not ready. Refresh the app and try again.");
      }

      const result = await Promise.race([
        client.auth.getSession(),
        new Promise((_, reject) => window.setTimeout(
          () => reject(new Error("The account check took too long. Check your connection and try again.")),
          12000
        ))
      ]);

      if (result.error) throw result.error;

      try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}

      if (result.data?.session?.user) {
        if (voiceStatus) voiceStatus.textContent = "Account connected. Opening your dashboard…";
        window.location.replace("dashboard.html");
        return;
      }

      // A signed-out customer must authenticate before the protected dashboard can open.
      closeIntro();
      if (loginMessage) {
        loginMessage.textContent = "Please log in to continue to your BarberPro dashboard.";
        loginMessage.style.color = "#23D5E8";
      }
      if (loginForm) {
        loginForm.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => loginEmail?.focus({ preventScroll: true }), 500);
      } else {
        window.location.replace("index.html?returnTo=dashboard.html");
      }
    } catch (error) {
      console.error("BarberPro Continue to Dashboard failed:", error);
      if (voiceStatus) voiceStatus.textContent = error?.message || "Could not connect. Please try again.";
      continueButton.textContent = "TRY AGAIN";
      continueButton.disabled = false;
      continueButton.dataset.loading = "no";
    }
  };


  const finishVideo = () => {
    if (!videoStage || videoStage.hidden) return;
    videoStage.hidden = true;
    videoStage.setAttribute("aria-hidden", "true");
    if (introVideo) {
      introVideo.pause();
      try { introVideo.currentTime = 0; } catch (_) {}
    }
    enterApp();
  };

  const startVideo = async (event) => {
    if (event) event.preventDefault();
    if (!videoStage || !introVideo) {
      enterApp();
      return;
    }
    videoStage.hidden = false;
    videoStage.setAttribute("aria-hidden", "false");
    if (voiceStatus) voiceStatus.textContent = "Now playing the BarberPro cinematic introduction.";
    try {
      await introVideo.play();
    } catch (error) {
      const hint = document.getElementById("bpVideoHint");
      if (hint) hint.textContent = "Tap Play on the video, or skip to continue to BarberPro.";
      introVideo.controls = true;
    }
  };

  continueButton.addEventListener("click", startVideo);
  if (introVideo) introVideo.addEventListener("ended", finishVideo);
  if (videoSkip) videoSkip.addEventListener("click", finishVideo);

})();