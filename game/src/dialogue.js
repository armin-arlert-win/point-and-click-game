// Warung Jamu Mbah Sari — dialogue: the line in the dialogue bar, who is
// speaking, and how the line changes because Mbah Sari remembers what the
// player has already done.

import { MBAH_LINES } from './config.js';
import { currentCustomer, memoryLine } from './state.js';

// Show a line. `speaker` is 'Mbah Sari' or the current customer's name.
export function say(state, speaker, line) {
  state.speaker = speaker;
  state.dialogue = line;
}

export function sayMbah(state, line) {
  say(state, 'Mbah Sari', line);
}

// The opening line of the night, and the first customer's clue right after.
export function openingLines(state) {
  sayMbah(state, MBAH_LINES.intro);
}

// When a customer arrives, they speak their clue — the puzzle itself.
export function customerArrives(state) {
  const customer = currentCustomer(state);
  if (!customer) return;
  say(state, customer.name, customer.clue);
}

// After a customer is served, Mbah Sari comments from memory: she names who
// has already gone home, so a returning player hears the night accumulate.
export function afterServing(state) {
  const served = state.served.length;
  if (served === 1) sayMbah(state, MBAH_LINES.afterDarto);
  else if (served === 2) sayMbah(state, MBAH_LINES.afterRatna);
  else sayMbah(state, MBAH_LINES.ending);
  return memoryLine(state);
}

// A short floating note above the counter ("+ Kencur", "Jamu jadi!").
export function toast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2.2;
}
