"use strict";
(() => {
  const intro = document.getElementById("barberProIntro");
  const splash = document.getElementById("bpAppSplash");
  const continueButton = document.getElementById("bpIntroContinue");
  const voiceStatus = document.getElementById("bpVoiceStatus");
  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");
  const loginEmail = document.getElementById("loginEmail");
  const introVideo = document.getElementById("bpIntroVideo");
  const videoSoundButton = document.getElementById("bpVideoSound");
  const websiteCta = document.getElementById("bpWebsiteCta");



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

    // Keep the welcome short: reveal the public homepage automatically after 9 seconds.
    window.setTimeout(() => {
      if (intro.hidden) return;
      try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}
      if (introVideo) introVideo.pause();
      closeIntro();
    }, 9000);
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


  const startVideo = async () => {
    if (!introVideo) return;
    if (voiceStatus) voiceStatus.textContent = "Your BarberPro introduction is playing.";
    introVideo.muted = true;
    introVideo.volume = 1;
    introVideo.controls = true;
    introVideo.playbackRate = 1.667;
    try {
      await introVideo.play();
    } catch (error) {
      // Keep the video visible with native controls if the browser blocks autoplay.
      introVideo.controls = true;
      if (voiceStatus) voiceStatus.textContent = "Tap Play on the video to start your BarberPro introduction.";
    }
  };

  // The supplied video is silent; this button plays a clear spoken narration over it.
  if (videoSoundButton) {
    videoSoundButton.addEventListener("click", () => {
      const synth = window.speechSynthesis;
      if (synth && synth.speaking) {
        synth.cancel();
        videoSoundButton.textContent = "▶ PLAY BARBERPRO VOICE";
        videoSoundButton.setAttribute("aria-pressed", "false");
        if (voiceStatus) voiceStatus.textContent = "Welcome voice stopped.";
        return;
      }
      const playVoice = window.barberProPlayWelcomeVoice;
      if (typeof playVoice === "function") {
        const started = playVoice();
        if (started) {
          videoSoundButton.textContent = "■ STOP BARBERPRO VOICE";
          videoSoundButton.setAttribute("aria-pressed", "true");
        } else if (voiceStatus) {
          voiceStatus.textContent = "Voice playback is unavailable in this browser. Please try another supported browser.";
        }
      } else if (voiceStatus) {
        voiceStatus.textContent = "Preparing the spoken welcome. Please tap again in a moment.";
      }
    });
  }

  // This CTA closes the welcome overlay and reveals the public BarberPro website.
  if (websiteCta) {
    websiteCta.addEventListener("click", () => {
      try { localStorage.setItem(INTRO_KEY, "yes"); } catch (_) {}
      if (introVideo) introVideo.pause();
      closeIntro();
    });
  }

  // Show the real video inside the welcome screen and start it as soon as the welcome appears.
  if (shouldShowIntro && introVideo) {
    continueButton.textContent = "INTRO PLAYING…";
    continueButton.disabled = true;
    introVideo.addEventListener("error", () => {
      if (voiceStatus) voiceStatus.textContent = "The intro video could not load. Please check your connection and refresh.";
      continueButton.textContent = "CONTINUE TO BARBERPRO";
      continueButton.disabled = false;
      continueButton.addEventListener("click", enterApp, { once: true });
    }, { once: true });
    window.setTimeout(() => {
      if (!intro.hidden) startVideo();
    }, 250);
  }

})();