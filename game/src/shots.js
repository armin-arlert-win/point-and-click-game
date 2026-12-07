// Warung Jamu Mbah Sari — screenshot states: four fixed moments of the
// same night, set from the URL (?shot=start|brew|serve|ending&seed=1) so a
// screenshot is the same render every time it is taken.

import { MBAH_LINES } from './config.js';
import { say, sayMbah } from './dialogue.js';
import { newGame } from './state.js';

export const SHOT_NAMES = ['start', 'brew', 'serve', 'ending'];

// Build a frozen state for one named shot. The clock is stopped, the seed
// is fixed, and every line and object is placed by hand — nothing is left
// to chance or to animation timing.
export function stateForShot(name, seed = 1) {
  const state = newGame(seed);
  state.frozen = true;
  state.time = 1.6; // a fixed moment, so steam and lights sit still

  if (name === 'start') {
    // The cover: the stall, Mbah Sari, the first customer, two objects in
    // the inventory, and Mbah Sari's opening line.
    sayMbah(state, MBAH_LINES.intro);
    state.hovered = 'panci';
    return state;
  }

  if (name === 'brew') {
    // Mid-puzzle: jahe and gula aren are in the pot, steam is rising, and
    // Mbah Sari urges the player to boil.
    state.pot = ['jahe', 'gula'];
    for (let i = 0; i < 8; i++) {
      state.steam.push({ x: 792 + i * 9, y: 396 - i * 7, r: 5 + (i % 3) * 2, vy: 0 });
    }
    sayMbah(state, MBAH_LINES.potFull);
    state.hovered = 'panci';
    return state;
  }

  if (name === 'serve') {
    // The second customer has arrived; the player holds a steaming cup of
    // Kunyit Beras, selected and ready to serve.
    state.shelfTaken = ['kunyit', 'beras'];
    state.inventory = ['jahe', 'gula', 'kunyit', 'beras', 'cup:kunyitBeras'];
    state.selected = 4;
    state.served = ['darto'];
    state.customerIndex = 1;
    state.servedCount = 1;
    state.brewsMade = 2;
    say(state, 'Bu Ratna', '“Tenggorokanku gatal sejak pagi, Nak… jamu kuning dari kunyit dicampur beras itu yang paling manjur.”');
    state.hovered = 'pelanggan';
    return state;
  }

  if (name === 'ending') {
    // The night is over: all three customers served, Mbah Sari's closing
    // line, and the ending panel.
    state.shelfTaken = ['kunyit', 'beras', 'kencur'];
    state.inventory = ['jahe', 'gula', 'kunyit', 'beras', 'kencurHalus'];
    state.selected = 0;
    state.served = ['darto', 'ratna', 'yoga'];
    state.servedCount = 3;
    state.brewsMade = 3;
    state.customerIndex = 2;
    state.phase = 'ending';
    sayMbah(state, MBAH_LINES.ending);
    return state;
  }

  return state;
}

// Read the shot name from the page's URL, or null for normal play.
export function shotFromUrl(url) {
  const params = new URL(url).searchParams;
  const shot = params.get('shot');
  if (!shot || !SHOT_NAMES.includes(shot)) return null;
  const seed = Number(params.get('seed') ?? '1');
  return { name: shot, seed: Number.isFinite(seed) ? seed : 1 };
}
