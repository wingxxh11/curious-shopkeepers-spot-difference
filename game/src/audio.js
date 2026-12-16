// audio.js — tiny WebAudio chimes, created on first user gesture so
// the game stays silent (and error-free) until the player clicks.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  find(combo = 0) {
    const base = 660 + Math.min(combo, 6) * 55;
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
    tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
  },
  miss() {
    tone(180, 0, 0.18, 'triangle', 0.14);
    tone(140, 0.08, 0.22, 'triangle', 0.12);
  },
  hint() {
    tone(990, 0, 0.14, 'sine', 0.1);
    tone(1320, 0.1, 0.2, 'sine', 0.1);
  },
  complete() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.15));
  },
};
