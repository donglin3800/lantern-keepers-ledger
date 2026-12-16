// audio.js — every sound is synthesised with WebAudio; the game ships no
// audio files. A soft music-box arpeggio rewards finds, a low thud marks a
// miss, and a little fanfare closes a finished picture.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// One enveloped sine/triangle note.
function note(freq, delay, length, type = "sine", gain = 0.16) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

// A find chimes higher as the combo grows.
export function playFind(combo) {
  const base = SCALE[Math.min(combo, SCALE.length - 1)];
  note(base, 0, 0.5, "sine", 0.18);
  note(base * 1.5, 0.07, 0.55, "sine", 0.12);
  note(base * 2, 0.14, 0.6, "triangle", 0.07);
}

export function playMiss() {
  note(146.83, 0, 0.28, "triangle", 0.16);
  note(110, 0.05, 0.34, "sine", 0.14);
}

export function playHint() {
  note(1567.98, 0, 0.4, "sine", 0.08);
  note(2093, 0.12, 0.5, "sine", 0.06);
}

export function playClick() {
  note(739.99, 0, 0.12, "triangle", 0.06);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    note(f, i * 0.13, 0.7, "sine", 0.15),
  );
  note(261.63, 0, 1.1, "triangle", 0.08);
}

export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => note(f, i * 0.18, 0.6, "triangle", 0.12));
}

export function playTick() {
  note(1174.66, 0, 0.08, "square", 0.025);
}
