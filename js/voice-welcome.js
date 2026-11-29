"use strict";
(() => {
  const button = document.getElementById("bpVoiceWelcome");
  const status = document.getElementById("bpVoiceStatus");
  if (!button || !status) return;

  const welcomeText =
    "Welcome to BarberPro. Your look, your time. Explore haircut styles, discover haircare guidance, and book your next haircut with ease. Create an account to get started, or sign in to manage your grooming dashboard. BarberPro. Your grooming journey starts here.";

  const speech = window.speechSynthesis;
  const supported = Boolean(
    speech &&
    typeof window.SpeechSynthesisUtterance === "function" &&
    typeof speech.speak === "function"
  );
  let speaking = false;
  let requestId = 0;

  const setStatus = (message) => { status.textContent = message; };
  const setButton = (label, pressed) => {
    button.textContent = label;
    button.setAttribute("aria-pressed", String(pressed));
  };

  const stop = (message) => {
    requestId += 1;
    if (supported) speech.cancel();
    speaking = false;
    setButton("▶ LISTEN TO BARBERPRO", false);
    if (message) setStatus(message);
  };

  const chooseEnglishVoice = () => {
    let voices = [];
    try { voices = speech.getVoices(); } catch (_) {}
    return voices.find(v => /^en(-|_)/i.test(v.lang) && /natural|neural|google|microsoft/i.test(v.name))
      || voices.find(v => /^en(-|_)/i.test(v.lang))
      || null;
  };

  const speak = () => {
    if (!supported) {
      setStatus("This browser does not provide speech playback. You can still use BarberPro normally.");
      return;
    }

    if (speaking || speech.speaking) {
      stop("Welcome voice stopped.");
      return;
    }

    const currentRequest = ++requestId;
    const utterance = new SpeechSynthesisUtterance(welcomeText);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.85;

    const voice = chooseEnglishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.onstart = () => {
      if (currentRequest !== requestId) return;
      speaking = true;
      setButton("■ STOP WELCOME", true);
      setStatus("Playing the BarberPro welcome.");
    };
    utterance.onend = () => {
      if (currentRequest !== requestId) return;
      speaking = false;
      setButton("▶ LISTEN AGAIN", false);
      setStatus("Welcome finished. You can listen again whenever you like.");
    };
    utterance.onerror = (event) => {
      if (currentRequest !== requestId) return;
      speaking = false;
      setButton("▶ TRY VOICE AGAIN", false);
      const reason = event && event.error ? String(event.error) : "playback unavailable";
      setStatus("Voice playback could not start (" + reason + "). Check your phone's media volume and try again.");
    };

    setStatus("Starting the BarberPro welcome voice…");
    setButton("■ STOP WELCOME", true);
    try {
      // The speech request is made directly from the visitor's button tap.
      speech.speak(utterance);
    } catch (error) {
      speaking = false;
      setButton("▶ TRY VOICE AGAIN", false);
      setStatus("Your browser could not start speech playback. You can still use BarberPro normally.");
    }
  };

  button.addEventListener("click", speak);

  // Start speech from the Continue tap; mobile browsers are more likely
  // to allow this than sound that tries to autoplay on page load.
  window.barberProPlayWelcomeVoice = () => {
    if (!supported || speaking || speech.speaking) return false;
    speak();
    return true;
  };

  if (!supported) {
    button.disabled = true;
    button.textContent = "VOICE NOT AVAILABLE";
    setStatus("Speech playback is unavailable in this browser. BarberPro remains fully usable.");
  } else {
    setStatus("Tap Listen to hear a short introduction to BarberPro.");
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (speaking || speech.speaking)) {
      stop("Welcome voice paused because you left this page.");
    }
  });
})();
