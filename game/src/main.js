// Warung Jamu Mbah Sari — main: boot the canvas, wire mouse and keyboard,
// run the frame loop, and hand every click to the puzzles. Nothing here
// knows a recipe; it only moves the pointer into the game.

import { VIEW_H, VIEW_W } from './config.js';
import { newGame } from './state.js';
import { render } from './scene.js';
import { activateHotspot } from './puzzles.js';
import { customerArrives, openingLines } from './dialogue.js';
import { focusedHotspot, handleKey, hotspotAt, updateHover } from './cursor.js';
import { slotAt } from './inventory.js';
import {
  brewSound, clickSound, endingSound, ensureAudio, errorSound,
  pickupSound, serveSound,
} from './audio.js';
import { shotFromUrl, stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

canvas.width = VIEW_W;
canvas.height = VIEW_H;

// A screenshot state replaces normal play; anything else starts a new night
// with Mbah Sari's greeting and the first customer's clue.
const shot = shotFromUrl(window.location.href);
let state = shot ? stateForShot(shot.name, shot.seed) : newGame();
if (!shot) {
  openingLines(state);
  customerArrives(state);
}

let lastFrame = performance.now();

// Announce the dialogue line for screen readers.
function announce() {
  if (status) status.textContent = `${state.speaker}: ${state.dialogue}`;
}

// Convert a pointer event to view coordinates (the canvas is scaled by CSS).
function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

// One frame: advance the clock and steam, then paint everything.
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.frozen) {
    state.time += dt;
    for (const puff of state.steam) {
      puff.y -= puff.vy * dt;
      puff.r += 6 * dt;
    }
    state.steam = state.steam.filter((p) => p.y > 300 && p.r < 26);
    // A gentle idle simmer keeps the pot alive between actions.
    if (state.pot.length > 0 && state.steam.length < 4 && Math.random() < dt * 2) {
      state.steam.push({ x: 795 + Math.random() * 60, y: 396, r: 4, vy: 24 });
    }
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}

// Play the sound that matches what just happened at a hotspot.
function soundFor(hotspotId, ok, brewedBefore) {
  if (!ok) {
    errorSound();
    return;
  }
  if (hotspotId === 'pelanggan') {
    if (state.phase === 'ending') endingSound();
    else serveSound();
    return;
  }
  if (hotspotId === 'panci' && state.brewed !== brewedBefore) {
    brewSound();
    return;
  }
  clickSound();
}

canvas.addEventListener('pointermove', (event) => {
  const p = toView(event);
  updateHover(state, canvas, p.x, p.y);
});

canvas.addEventListener('pointerleave', () => {
  state.mouse.inside = false;
  state.hovered = null;
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toView(event);
  const slot = slotAt(state, p.x, p.y);
  if (slot >= 0) {
    state.selected = slot;
    pickupSound();
    announce();
    return;
  }
  const hot = hotspotAt(p.x, p.y);
  if (!hot) return;
  const before = state.dialogue;
  const brewedBefore = state.brewed;
  const ok = activateHotspot(state, hot.id);
  soundFor(hot.id, ok, brewedBefore);
  if (state.dialogue !== before) announce();
});

document.addEventListener('keydown', (event) => {
  if ((event.key === 'r' || event.key === 'R') && state.phase === 'ending') {
    state = newGame();
    openingLines(state);
    customerArrives(state);
    announce();
    return;
  }
  const action = handleKey(state, event);
  if (action === 'activate-focused') {
    ensureAudio();
    const hot = focusedHotspot(state);
    const brewedBefore = state.brewed;
    const ok = activateHotspot(state, hot.id);
    soundFor(hot.id, ok, brewedBefore);
    announce();
  }
});

// A double-click on the customer re-hears their clue.
canvas.addEventListener('dblclick', (event) => {
  const p = toView(event);
  const hot = hotspotAt(p.x, p.y);
  if (hot && hot.id === 'pelanggan') customerArrives(state);
  announce();
});

announce();
requestAnimationFrame(frame);

// Hooks the play-test reads: window.__warung is the live state, and any
// uncaught error is recorded on the document for the headless check.
window.__warung = {
  get state() { return state; },
  restart() { state = newGame(); openingLines(state); customerArrives(state); },
};
window.addEventListener('error', (event) => {
  document.documentElement.setAttribute('data-error', String(event.message || event.error));
});
