// src/utils/voice.js
export function playVoiceAlert(message) {
  if (!('speechSynthesis' in window)) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  
  // Try to find a female/robotic voice (varies by browser/OS, 'Google UK English Female', 'Microsoft Zira' etc.)
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(v => 
    v.name.includes('Female') || 
    v.name.includes('Zira') || 
    v.name.includes('Samantha') ||
    v.name.includes('Victoria')
  );

  if (femaleVoice) {
    utterance.voice = femaleVoice;
  }
  
  utterance.pitch = 0.8; // Slightly lower pitch for a serious robotic tone
  utterance.rate = 0.9;  // Slightly slower for emphasis
  utterance.volume = 1.0;

  window.speechSynthesis.speak(utterance);
}

// Pre-load voices (browser quirk requires this to fire early sometimes)
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}
