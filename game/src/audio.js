// Warung Jamu Mbah Sari — sound: everything is synthesized with WebAudio,
// no audio files. A soft pentatonic pluck for clicks, a low bubble for the
// pot, a little gamelan-like arpeggio when a jamu is served.

let audioCtx = null;
let muted = false;

// Created lazily on the first player gesture, so the browser's autoplay
// policy never blocks the game.
export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

// One plucked note: a triangle wave with a fast decay, like a siter string.
function pluckNote(freq, when, length, gain) {
  if (!audioCtx || muted) return;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

// Slendro-ish pentatonic ladder, low to high.
const LADDER = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

export function clickSound() {
  if (!ensureAudio()) return;
  pluckNote(LADDER[2], audioCtx.currentTime, 0.25, 0.12);
}

export function pickupSound() {
  if (!ensureAudio()) return;
  const t = audioCtx.currentTime;
  pluckNote(LADDER[3], t, 0.3, 0.12);
  pluckNote(LADDER[5], t + 0.07, 0.3, 0.1);
}

export function brewSound() {
  if (!ensureAudio()) return;
  const t = audioCtx.currentTime;
  // Rising bubbles: three short low notes climbing.
  [196.0, 246.94, 293.66].forEach((f, i) => pluckNote(f, t + i * 0.12, 0.35, 0.1));
}

export function serveSound() {
  if (!ensureAudio()) return;
  const t = audioCtx.currentTime;
  // A small ascending arpeggio when the customer smiles.
  [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) => pluckNote(f, t + i * 0.09, 0.5, 0.11));
}

export function errorSound() {
  if (!ensureAudio()) return;
  const t = audioCtx.currentTime;
  pluckNote(174.61, t, 0.3, 0.09);
  pluckNote(164.81, t + 0.1, 0.35, 0.09);
}

export function endingSound() {
  if (!ensureAudio()) return;
  const t = audioCtx.currentTime;
  [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => pluckNote(f, t + i * 0.13, 0.7, 0.1));
}
