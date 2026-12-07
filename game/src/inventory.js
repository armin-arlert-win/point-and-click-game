// Warung Jamu Mbah Sari — inventory: the strip at the bottom of the screen.
// It draws each carried object as a painted slot, names it, and marks the
// selected one, so the player always sees what they hold and what is ready
// to use on a hotspot.

import { INVENTORY, PALETTE } from './config.js';
import { itemColour, itemName } from './state.js';

// Geometry of one slot, in view coordinates.
export function slotRect(index) {
  return {
    x: INVENTORY.x + 150 + index * (INVENTORY.slot + INVENTORY.gap),
    y: INVENTORY.y + 8,
    w: INVENTORY.slot,
    h: INVENTORY.slot - 8,
  };
}

// Which slot, if any, holds the point (view coordinates). -1 when none.
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Draw the whole strip: label, slots, the object inside each, and the
// selected slot's gold edge.
export function drawInventory(ctx, state) {
  const bar = INVENTORY;
  ctx.fillStyle = PALETTE.slotBg;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.slotEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.clothGold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAS RANI', bar.x + 16, bar.y + bar.h / 2 - 12);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('klik untuk memilih', bar.x + 16, bar.y + bar.h / 2 + 12);

  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = i === state.selected;
    ctx.fillStyle = selected ? '#3a2a4d' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.slotPicked : PALETTE.slotEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 26, selected);
    ctx.fillStyle = selected ? '#ffe9b0' : PALETTE.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemName(state, id), r.x + r.w / 2, r.y + r.h - 10);
  });

  // The pot's contents, shown at the strip's right end.
  const potX = bar.x + bar.w - 210;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Dalam panci:', potX, bar.y + 22);
  const potText = state.pot.length === 0
    ? '— kosong —'
    : state.pot.map((id) => itemName(state, id)).join(' + ');
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(potText, potX, bar.y + 44);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(state.brewed ? 'Siap disajikan!' : 'Pilih bahan, klik panci', potX, bar.y + 64);
}

// One inventory object, painted small: a jar for an ingredient, a steaming
// cup for a brewed jamu.
export function drawItemIcon(ctx, id, cx, cy, selected) {
  if (id.startsWith('cup:')) {
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 6);
    ctx.lineTo(cx + 14, cy - 6);
    ctx.lineTo(cx + 11, cy + 12);
    ctx.lineTo(cx - 11, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a83232';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 16, cy + 2, 6, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,235,220,0.7)';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 10);
    ctx.quadraticCurveTo(cx - 8, cy - 18, cx - 4, cy - 24);
    ctx.moveTo(cx + 5, cy - 10);
    ctx.quadraticCurveTo(cx + 9, cy - 18, cx + 5, cy - 24);
    ctx.stroke();
    return;
  }
  const colour = itemColour(null, id);
  ctx.fillStyle = colour;
  roundRect(ctx, cx - 12, cy - 12, 24, 26, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(cx - 9, cy - 9, 4, 20);
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(cx - 8, cy - 17, 16, 6);
  if (selected) {
    ctx.strokeStyle = 'rgba(255,217,122,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
