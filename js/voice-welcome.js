"use strict";
(() => {
  const button = document.getElementById("bpVoiceWelcome");
  const status = document.getElementById("bpVoiceStatus");
  if (!button || !status) return;

  const welcomeText =
    "Welcome to BarberPro. Your look, your time. Explore haircut styles, discover haircare guidance, and book your next haircut with ease. Sign in to manage your grooming dashboard, or create an account to get started. BarberPro. Your grooming journey starts here.";

  const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let speaking = false;

  const setStatus = (message) => { status.textContent = message; };
  const setButton = (label, pressed) => {
    button.textContent = label;
    button.setAttribute("aria-pressed", String(pressed));
  };

  const stop = () => {
    if (supported) window.speechSynthesis.cancel();
    speaking = false;
    setButton("▶ LISTEN TO BARBERPRO", false);
  };

  const speak = () => {
    if (!supported) {
      setStatus("Voice playback is not available in this browser. You can still use every BarberPro feature.");
      return;
    }
    if (speaking || window.speechSynthesis.speaking) {
      stop();
      setStatus("Welcome voice stopped.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(welcomeText);
    utterance.lang = "en-NG";
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 0.72;

    utterance.onstart = () => {
      speaking = true;
      setButton("■ STOP WELCOME", true);
      setStatus("Playing the BarberPro welcome.");
    };
    utterance.onend = () => {
      speaking = false;
      setButton("▶ LISTEN AGAIN", false);
      setStatus("Welcome to BarberPro. You can listen again at any time.");
    };
    utterance.onerror = () => {
      speaking = false;
      setButton("▶ TRY VOICE AGAIN", false);
      setStatus("Your browser could not play the welcome voice. The website is still fully available.");
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  button.addEventListener("click", speak);

  // Attempt a gentle one-time greeting. Browsers may block sound until the
  // visitor interacts; the visible button always remains available.
  if (supported) {
    window.setTimeout(() => {
      const intro = document.getElementById("barberProIntro");
      if (intro && !intro.hidden && !document.hidden) {
        speak();
      }
    }, 1100);
  } else {
    setStatus("Voice playback is not supported here. Tap Continue to explore BarberPro.");
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && speaking) stop();
  });
})();
