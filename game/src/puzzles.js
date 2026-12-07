// Warung Jamu Mbah Sari — puzzles: taking ingredients from the shelf,
// grinding kencur in the ulekan, brewing in the pot, and serving the right
// jamu to the right customer. Every rule lives here; the scene only draws
// what this module decides.

import { INGREDIENTS, MBAH_LINES, RECIPES } from './config.js';
import { addIngredient, currentCustomer, hasIngredient, itemName, removeIngredient } from './state.js';
import { afterServing, customerArrives, say, sayMbah, toast } from './dialogue.js';

// What the shelf still holds, in the order the player takes them.
const SHELF_ORDER = ['kunyit', 'beras', 'kencur'];

// Take the next ingredient off the shelf into the inventory. Each one is
// given once; the shelf remembers what it already handed over.
export function takeFromShelf(state) {
  const available = SHELF_ORDER.filter((id) => !state.shelfTaken.includes(id));
  const pick = available[0];
  if (!pick) {
    sayMbah(state, MBAH_LINES.rakEmpty);
    return false;
  }
  state.shelfTaken.push(pick);
  addIngredient(state, pick);
  state.selected = state.inventory.indexOf(pick);
  toast(state, `+ ${INGREDIENTS[pick].name}`);
  if (state.inventory.length <= 3) sayMbah(state, MBAH_LINES.rakFirst);
  return true;
}

// Pound the selected ingredient in the ulekan. Only raw kencur changes:
// it becomes Kencur Halus, the form the third recipe needs.
export function grindInMortar(state) {
  const selectedId = state.inventory[state.selected];
  if (selectedId === 'kencur') {
    removeIngredient(state, 'kencur');
    addIngredient(state, 'kencurHalus');
    state.selected = state.inventory.indexOf('kencurHalus');
    toast(state, 'Kencur diulek halus!');
    sayMbah(state, MBAH_LINES.stir);
    return true;
  }
  if (selectedId === 'kencurHalus') {
    sayMbah(state, '“Kencurnya sudah halus, Nak. Tinggal campur ke panci.”');
    return false;
  }
  sayMbah(state, '“Ulekan itu untuk kencur, Nak. Pilih kencur dulu di inventory.”');
  return false;
}

// Stir the pot: flavour and a little steam, no state change.
export function stirPot(state) {
  for (let i = 0; i < 6; i++) {
    state.steam.push({ x: 800 + Math.random() * 50, y: 392, r: 4 + Math.random() * 5, vy: 22 + Math.random() * 14 });
  }
  sayMbah(state, MBAH_LINES.stir);
}

// Click the pot: with an ingredient selected, drop it in; with two inside,
// brew. A wrong pair is tipped out and Mbah Sari explains why.
export function usePot(state) {
  const selectedId = state.inventory[state.selected];
  if (state.pot.length >= 2) return brewPot(state);
  if (!selectedId || selectedId.startsWith('cup:')) {
    if (state.pot.length === 1) sayMbah(state, MBAH_LINES.potOne);
    else sayMbah(state, '“Pilih dulu bahan dari inventory, lalu klik panci.”');
    return false;
  }
  if (selectedId === 'kencur') {
    sayMbah(state, MBAH_LINES.needGrind);
    return false;
  }
  if (state.pot.includes(selectedId)) {
    sayMbah(state, '“Bahan itu sudah di dalam panci, Nak.”');
    return false;
  }
  state.pot.push(selectedId);
  toast(state, `${INGREDIENTS[selectedId].name} masuk panci`);
  sayMbah(state, state.pot.length === 1 ? MBAH_LINES.potOne : MBAH_LINES.potFull);
  return true;
}

// Brew the two ingredients in the pot into a cup, or tip out a wrong pair.
export function brewPot(state) {
  if (state.pot.length < 2) {
    sayMbah(state, '“Panci butuh dua bahan, Nak.”');
    return false;
  }
  const [a, b] = state.pot;
  const recipe = Object.values(RECIPES).find(
    (r) => (r.needs[0] === a && r.needs[1] === b) || (r.needs[0] === b && r.needs[1] === a),
  );
  state.pot = [];
  if (!recipe) {
    state.wrongMixes += 1;
    sayMbah(state, MBAH_LINES.wrongMix);
    return false;
  }
  const cupId = `cup:${recipe.id}`;
  addIngredient(state, cupId);
  state.selected = state.inventory.indexOf(cupId);
  state.brewed = recipe.id;
  state.brewsMade += 1;
  for (let i = 0; i < 10; i++) {
    state.steam.push({ x: 790 + Math.random() * 70, y: 390, r: 5 + Math.random() * 7, vy: 26 + Math.random() * 18 });
  }
  toast(state, `${recipe.name} jadi!`);
  sayMbah(state, MBAH_LINES.brewed(recipe.name));
  return true;
}

// Serve the selected cup to the customer at the stall.
export function serveCustomer(state) {
  const customer = currentCustomer(state);
  if (!customer || state.phase === 'ending') return false;
  const selectedId = state.inventory[state.selected];
  if (!selectedId || !selectedId.startsWith('cup:')) {
    sayMbah(state, MBAH_LINES.serveEmpty);
    return false;
  }
  const recipeId = selectedId.slice(4);
  if (recipeId !== customer.want) {
    say(state, customer.name, customer.wrong);
    return false;
  }
  removeIngredient(state, selectedId);
  state.brewed = null;
  state.served.push(customer.id);
  state.servedCount += 1;
  say(state, customer.name, customer.thanks);
  if (state.customerIndex < 2) {
    state.customerIndex += 1;
    // Mbah Sari remembers the one who just left before the next speaks.
    afterServing(state);
    customerArrives(state);
  } else {
    state.phase = 'ending';
    afterServing(state);
  }
  return true;
}

// Ask Mbah Sari for a hint about the current customer.
export function askMbah(state) {
  const customer = currentCustomer(state);
  if (!customer || state.phase === 'ending') {
    sayMbah(state, MBAH_LINES.ending);
    return;
  }
  const recipe = RECIPES[customer.want];
  sayMbah(state, `“${customer.name} itu butuh ${recipe.name}. Dengar baik-baik keluhannya — jawabannya ada di sana.”`);
}

// Dispatch one hotspot click to the right puzzle action. Returns true when
// the click did something the player can see.
export function activateHotspot(state, hotspotId) {
  switch (hotspotId) {
    case 'rak': return takeFromShelf(state);
    case 'ulekan': return grindInMortar(state);
    case 'panci': return usePot(state);
    case 'pelanggan': return serveCustomer(state);
    case 'mbah': askMbah(state); return true;
    default: return false;
  }
}
