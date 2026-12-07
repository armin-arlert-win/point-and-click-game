// Warung Jamu Mbah Sari — the game's memory: what the player carries, what
// is in the pot, who has been served, and what Mbah Sari remembers. Every
// module reads this one object; nothing else keeps game truth.

import { CUSTOMERS, INGREDIENTS } from './config.js';

// A mulberry32 generator so stars, fireflies and steam rise in the same
// places every run when a seed is given (screenshots), and wander freely
// when it is not.
export function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fresh state for a new night at the stall.
export function newGame(seed = 20261207) {
  const rand = makeRandom(seed);
  return {
    seed,
    rand,
    time: 0,                 // animation clock, seconds
    frozen: false,           // screenshot mode: clock does not advance
    phase: 'serving',        // 'serving' | 'ending'
    customerIndex: 0,        // which of CUSTOMERS is at the stall now
    served: [],              // ids of customers already served, in order
    shelfTaken: [],          // ingredient ids already taken from the shelf
    inventory: ['jahe', 'gula'], // ingredient / cup ids the player holds
    selected: 0,             // index into inventory, -1 = nothing selected
    pot: [],                 // ingredient ids currently in the pot (max 2)
    brewed: null,            // recipe id of the cup waiting to be served
    dialogue: '',            // line shown in the dialogue bar
    speaker: 'Mbah Sari',
    toast: '',               // short floating note above the counter
    toastUntil: 0,
    hovered: null,           // hotspot id under the pointer, or null
    focused: 0,              // keyboard focus index into HOTSPOTS
    mouse: { x: -100, y: -100, inside: false },
    stars: Array.from({ length: 70 }, () => ({
      x: rand() * 1280, y: rand() * 190, r: 0.6 + rand() * 1.4, tw: rand() * 6.28,
    })),
    fireflies: Array.from({ length: 14 }, () => ({
      x: rand() * 1280, y: 300 + rand() * 220, ph: rand() * 6.28, sp: 0.3 + rand() * 0.7,
    })),
    steam: [],               // rising puffs above the pot
    servedCount: 0,
    brewsMade: 0,
    wrongMixes: 0,
    startedAt: Date.now(),
  };
}

export function currentCustomer(state) {
  return CUSTOMERS[state.customerIndex] ?? null;
}

export function hasIngredient(state, id) {
  return state.inventory.includes(id);
}

export function addIngredient(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeIngredient(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selected >= state.inventory.length) state.selected = state.inventory.length - 1;
}

// The name the inventory strip shows for an id (a brewed cup shows the
// jamu's name; an ingredient shows its own).
const CUP_NAMES = {
  wedangJahe: 'Wedang Jahe',
  kunyitBeras: 'Kunyit Beras',
  berasKencur: 'Beras Kencur',
};

export function itemName(state, id) {
  if (id.startsWith('cup:')) return CUP_NAMES[id.slice(4)] ?? 'Jamu';
  return INGREDIENTS[id]?.name ?? id;
}

export function itemColour(state, id) {
  if (id.startsWith('cup:')) return '#f2c14e';
  return INGREDIENTS[id]?.colour ?? '#cccccc';
}

// What Mbah Sari remembers: a one-line summary of the night so far, used by
// the dialogue module when a customer leaves.
export function memoryLine(state) {
  if (state.served.length === 0) return 'Malam masih muda — pelanggan pertama sudah di depanmu.';
  const names = state.served.map((id) => CUSTOMERS.find((c) => c.id === id)?.name ?? id);
  return `Mbah Sari mengingat: ${names.join(', ')} sudah pulang tersenyum.`;
}
