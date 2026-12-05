"use strict";
(() => {
  const button = document.getElementById("bpVideoSound");
  const status = document.getElementById("bpVoiceStatus");
  const speech = window.speechSynthesis;
  const supported = Boolean(speech && typeof window.SpeechSynthesisUtterance === "function" && typeof speech.speak === "function");
  const welcomeText = "Welcome to BarberPro. Your look, your time. Explore haircut styles, discover haircare guidance, and book your next haircut with ease. Your grooming journey starts here.";
  let speaking = false;

  const setStatus = (message) => { if (status) status.textContent = message; };
  const stop = () => {
    if (supported) speech.cancel();
    speaking = false;
    if (button) { button.textContent = "▶ PLAY BARBERPRO VOICE"; button.setAttribute("aria-pressed", "false"); }
    setStatus("Welcome voice stopped.");
  };

  const play = () => {
    if (!supported) {
      setStatus("Voice playback is not supported by this browser. You can still use BarberPro.");
      return false;
    }
    if (speaking || speech.speaking) { stop(); return false; }
    const utterance = new SpeechSynthesisUtterance(welcomeText);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    const voices = speech.getVoices();
    const voice = voices.find(v => /^en(-|_)/i.test(v.lang) && /natural|neural|google|microsoft/i.test(v.name))
      || voices.find(v => /^en(-|_)/i.test(v.lang));
    if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
    utterance.onstart = () => {
      speaking = true;
      if (button) { button.textContent = "■ STOP BARBERPRO VOICE"; button.setAttribute("aria-pressed", "true"); }
      setStatus("Playing the BarberPro welcome voice.");
    };
    utterance.onend = () => {
      speaking = false;
      if (button) { button.textContent = "▶ PLAY BARBERPRO VOICE"; button.setAttribute("aria-pressed", "false"); }
      setStatus("Welcome voice finished.");
    };
    utterance.onerror = () => {
      speaking = false;
      if (button) { button.textContent = "▶ PLAY BARBERPRO VOICE"; button.setAttribute("aria-pressed", "false"); }
      setStatus("Voice playback could not start. Check media volume and try again.");
    };
    try { speech.speak(utterance); return true; }
    catch (_) { setStatus("Your browser could not start the welcome voice."); return false; }
  };

  window.barberProPlayWelcomeVoice = play;
  if (button) button.addEventListener("click", play);
  if (!supported && button) button.disabled = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && speaking) stop();
  });
})();