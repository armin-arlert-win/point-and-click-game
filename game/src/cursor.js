// Warung Jamu Mbah Sari — cursor and keyboard: what the pointer hovers,
// what the tooltip names, and how Tab, arrows, Enter and Escape play the
// whole game without a mouse.

import { HOTSPOTS } from './config.js';
import { slotAt } from './inventory.js';

// Which hotspot, if any, holds the point (view coordinates). Hotspots are
// checked last-to-first so the customer, drawn on top, wins an overlap.
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Refresh the hover state from the pointer position, and the cursor style
// that answers back: pointer over something usable, default elsewhere.
export function updateHover(state, canvas, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  const hot = hotspotAt(x, y);
  state.hovered = hot ? hot.id : null;
  const overSlot = slotAt(state, x, y) >= 0;
  canvas.style.cursor = hot || overSlot ? 'pointer' : 'default';
  return hot;
}

// The tooltip line for the hovered hotspot, or null.
export function hoverLabel(state) {
  if (!state.hovered) return null;
  const hot = HOTSPOTS.find((h) => h.id === state.hovered);
  return hot ? `${hot.label} — ${hot.hint}` : null;
}

// Move keyboard focus to the next hotspot (Tab / ArrowRight) or the
// previous one (Shift+Tab / ArrowLeft). Returns the focused hotspot.
export function moveFocus(state, direction) {
  const n = HOTSPOTS.length;
  state.focused = (state.focused + direction + n) % n;
  state.hovered = HOTSPOTS[state.focused].id;
  return HOTSPOTS[state.focused];
}

// The focused hotspot, for the keyboard outline.
export function focusedHotspot(state) {
  return HOTSPOTS[state.focused];
}

// Handle a key press. `activate` runs the focused hotspot, `selectSlot`
// picks an inventory slot by number, `escape` clears the selection.
// Returns an action string for main.js, or null.
export function handleKey(state, event) {
  if (event.key === 'Tab') {
    event.preventDefault();
    moveFocus(state, event.shiftKey ? -1 : 1);
    return 'focus';
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault();
    moveFocus(state, 1);
    return 'focus';
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault();
    moveFocus(state, -1);
    return 'focus';
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    return 'activate-focused';
  }
  if (event.key === 'Escape') {
    state.selected = -1;
    state.hovered = null;
    return 'escape';
  }
  if (/^[1-9]$/.test(event.key)) {
    const index = Number(event.key) - 1;
    if (index < state.inventory.length) {
      state.selected = index;
      return 'select-slot';
    }
  }
  return null;
}
