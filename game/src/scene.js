// Warung Jamu Mbah Sari — scene: every pixel of the night market is painted
// here with canvas 2D. Sky, rooftops, lanterns, the stall, Mbah Sari, Rani,
// the customer, the dialogue bar and the ending panel. No image files.

import {
  DIALOGUE, ENDING_SUB, ENDING_TITLE, HOTSPOTS, MBAH_LINES, PALETTE,
  VIEW_H, VIEW_W,
} from './config.js';
import { currentCustomer, memoryLine } from './state.js';
import { drawInventory, roundRect } from './inventory.js';
import { hoverLabel } from './cursor.js';

// Split a line into rows that fit `maxWidth` at the current font.
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    const trial = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(trial).width <= maxWidth || row === '') row = trial;
    else {
      rows.push(row);
      row = word;
    }
  }
  if (row !== '') rows.push(row);
  return rows;
}

export function render(ctx, state) {
  drawSky(ctx, state);
  drawRooftops(ctx, state);
  drawStringLights(ctx, state);
  drawAwning(ctx, state);
  drawShelf(ctx, state);
  drawMbah(ctx, state);
  drawRani(ctx, state);
  drawCounter(ctx, state);
  drawPot(ctx, state);
  drawMortar(ctx, state);
  drawCustomer(ctx, state);
  drawHotspotMarks(ctx, state);
  drawMemoryStrip(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawToast(ctx, state);
  drawTooltip(ctx, state);
  if (state.phase === 'ending') drawEnding(ctx, state);
}

// ---- sky and street -----------------------------------------------------

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 330);
  // Stars, twinkling gently unless the frame is frozen for a screenshot.
  for (const s of state.stars) {
    const a = state.frozen ? 0.8 : 0.45 + 0.35 * Math.sin(state.time * 1.5 + s.tw);
    ctx.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A low full moon over the rooftops, in the open sky between Mbah Sari
  // and the customer, where neither the awning nor the shelf covers it.
  ctx.fillStyle = '#f7e9c4';
  ctx.beginPath();
  ctx.arc(985, 185, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,233,196,0.25)';
  ctx.beginPath();
  ctx.arc(985, 185, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0cda0';
  ctx.beginPath();
  ctx.arc(976, 178, 5, 0, Math.PI * 2);
  ctx.arc(995, 194, 4, 0, Math.PI * 2);
  ctx.fill();
  // Street: warm dark ground below the horizon.
  ctx.fillStyle = '#2a1a2e';
  ctx.fillRect(0, 320, VIEW_W, VIEW_H - 320);
  // Fireflies drifting over the street.
  for (const f of state.fireflies) {
    const x = state.frozen ? f.x : f.x + Math.sin(state.time * f.sp + f.ph) * 18;
    const y = state.frozen ? f.y : f.y + Math.cos(state.time * f.sp * 0.8 + f.ph) * 10;
    const a = state.frozen ? 0.7 : 0.3 + 0.4 * Math.abs(Math.sin(state.time * 1.2 + f.ph));
    ctx.fillStyle = `rgba(220,255,170,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRooftops(ctx, state) {
  ctx.fillStyle = PALETTE.roofFar;
  ctx.beginPath();
  ctx.moveTo(0, 320);
  ctx.lineTo(0, 260); ctx.lineTo(120, 260); ctx.lineTo(150, 230); ctx.lineTo(180, 260);
  ctx.lineTo(330, 260); ctx.lineTo(360, 235); ctx.lineTo(400, 260);
  ctx.lineTo(560, 260); ctx.lineTo(560, 320);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(700, 320);
  ctx.lineTo(700, 250); ctx.lineTo(820, 250); ctx.lineTo(850, 222); ctx.lineTo(880, 250);
  ctx.lineTo(1000, 250); ctx.lineTo(1030, 268); ctx.lineTo(1060, 250);
  ctx.lineTo(1280, 250); ctx.lineTo(1280, 320);
  ctx.closePath();
  ctx.fill();
  // A few lit windows in the far houses.
  ctx.fillStyle = 'rgba(242,179,94,0.85)';
  for (const [x, y] of [[760, 272], [920, 272], [1120, 272], [240, 272], [430, 272]]) {
    ctx.fillRect(x, y, 14, 18);
  }
}

function drawStringLights(ctx, state) {
  // Two sagging strings of warm bulbs across the stall front.
  for (const [y0, sag] of [[96, 26], [128, 30]]) {
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(640, y0 + sag, 1280, y0);
    ctx.stroke();
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = t * 1280;
      const y = y0 + sag * 2 * t * (1 - t) + 6;
      const glow = state.frozen ? 0.5 : 0.35 + 0.2 * Math.sin(state.time * 2 + i * 1.7);
      ctx.fillStyle = `rgba(255,190,90,${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawAwning(ctx, state) {
  // Striped batik awning over the stall, with a scalloped edge.
  const x0 = 30, x1 = 1250, y0 = 44, y1 = 108;
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    const sx = x0 + ((x1 - x0) / 14) * i;
    ctx.fillRect(sx, y0, (x1 - x0) / 14 + 1, y1 - y0);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x0, y1 - 10, x1 - x0, 10);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningRed : PALETTE.awningCream;
    const sx = x0 + ((x1 - x0) / 14) * i;
    ctx.beginPath();
    ctx.arc(sx + (x1 - x0) / 28, y1, (x1 - x0) / 28, 0, Math.PI);
    ctx.fill();
  }
  // The stall's painted name board hangs from the awning.
  ctx.fillStyle = '#2c1d12';
  roundRect(ctx, 440, 118, 400, 46, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.clothGold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WARUNG JAMU MBAH SARI', 640, 142);
}

// ---- the stall ----------------------------------------------------------

function drawShelf(ctx, state) {
  // The rak: a wooden shelf left of the stall with jars of ingredients.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(48, 218, 250, 190);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(56, 292, 234, 12);
  ctx.fillRect(56, 372, 234, 12);
  const jars = [
    { x: 76, y: 240, c: '#e07820', label: 'Kunyit' },
    { x: 140, y: 240, c: '#f3ead2', label: 'Beras' },
    { x: 204, y: 240, c: '#c9b489', label: 'Kencur' },
    { x: 76, y: 322, c: '#d9a441', label: 'Jahe' },
    { x: 140, y: 322, c: '#7a4a21', label: 'Gula Aren' },
    { x: 204, y: 322, c: '#8a5a2e', label: 'Kayu Manis' },
  ];
  for (const j of jars) {
    const taken = state.shelfTaken.includes(j.label.toLowerCase()) ||
      (j.label === 'Kencur' && state.shelfTaken.includes('kencur'));
    ctx.globalAlpha = taken ? 0.35 : 1;
    ctx.fillStyle = j.c;
    roundRect(ctx, j.x, j.y, 46, 52, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(j.x + 6, j.y + 6, 6, 40);
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(j.x + 6, j.y - 6, 34, 8);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(j.label, j.x + 23, j.y + 66);
  }
}

function drawCounter(ctx, state) {
  // Counter top and batik front.
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(24, 458, 1232, 16);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(24, 474, 1232, 136);
  ctx.fillStyle = PALETTE.cloth;
  ctx.fillRect(24, 474, 1232, 136);
  // Batik diamonds on the cloth.
  ctx.fillStyle = PALETTE.clothGold;
  for (let x = 60; x < 1240; x += 72) {
    for (const y of [510, 566]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + 12, y);
      ctx.lineTo(x, y + 12);
      ctx.lineTo(x - 12, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(24, 474, 1232, 8);
  // A basket of limes and a folded cloth on the counter's left end.
  ctx.fillStyle = '#6b4a26';
  ctx.beginPath();
  ctx.ellipse(330, 452, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae4e';
  for (const [dx, dy] of [[-18, -6], [0, -10], [18, -6], [-8, 2], [10, 2]]) {
    ctx.beginPath();
    ctx.arc(330 + dx, 448 + dy, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- people ---------------------------------------------------------------

function drawMbah(ctx, state) {
  // Mbah Sari behind the counter: kebaya, sanggul bun, round glasses.
  const cx = 625;
  ctx.fillStyle = '#5d1f3a';
  ctx.beginPath();
  ctx.moveTo(cx - 62, 470);
  ctx.lineTo(cx - 48, 268);
  ctx.quadraticCurveTo(cx, 246, cx + 48, 268);
  ctx.lineTo(cx + 62, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.clothGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 48, 268);
  ctx.quadraticCurveTo(cx, 246, cx + 48, 268);
  ctx.stroke();
  // Arms resting on the counter.
  ctx.strokeStyle = '#c98d5f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 44, 300);
  ctx.quadraticCurveTo(cx - 70, 380, cx - 52, 452);
  ctx.moveTo(cx + 44, 300);
  ctx.quadraticCurveTo(cx + 70, 380, cx + 52, 452);
  ctx.stroke();
  // Head, bun and face.
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath();
  ctx.arc(cx, 210, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(cx, 182, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.ellipse(cx, 188, 28, 10, 0, Math.PI, 0);
  ctx.fill();
  // Round glasses and a warm smile.
  ctx.strokeStyle = '#2c1d12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 12, 208, 8, 0, Math.PI * 2);
  ctx.arc(cx + 12, 208, 8, 0, Math.PI * 2);
  ctx.moveTo(cx - 4, 208);
  ctx.lineTo(cx + 4, 208);
  ctx.stroke();
  ctx.fillStyle = '#2c1d12';
  ctx.beginPath();
  ctx.arc(cx - 12, 208, 2, 0, Math.PI * 2);
  ctx.arc(cx + 12, 208, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a22';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, 222, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawRani(ctx, state) {
  // Rani, the young helper, at the counter's left end: small, teal kebaya,
  // hair in a side ponytail, holding a tray.
  const cx = 408;
  ctx.fillStyle = '#2e6b5e';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 470);
  ctx.lineTo(cx - 26, 330);
  ctx.quadraticCurveTo(cx, 316, cx + 26, 330);
  ctx.lineTo(cx + 34, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a06b';
  ctx.beginPath();
  ctx.arc(cx, 296, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1d12';
  ctx.beginPath();
  ctx.ellipse(cx, 282, 22, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 24, 300, 7, 16, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1d12';
  ctx.beginPath();
  ctx.arc(cx - 8, 294, 1.8, 0, Math.PI * 2);
  ctx.arc(cx + 8, 294, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 304, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The tray she holds.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(cx + 8, 428, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCustomer(ctx, state) {
  const customer = currentCustomer(state);
  if (!customer || state.phase === 'ending') return;
  const cx = 1142;
  // Legs and sarong.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(cx - 26, 452, 20, 66);
  ctx.fillRect(cx + 6, 452, 20, 66);
  // Shirt.
  ctx.fillStyle = customer.shirt;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 452);
  ctx.lineTo(cx - 36, 300);
  ctx.quadraticCurveTo(cx, 284, cx + 36, 300);
  ctx.lineTo(cx + 44, 452);
  ctx.closePath();
  ctx.fill();
  // Arms, one raised in greeting.
  ctx.strokeStyle = customer.skin;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 34, 320);
  ctx.quadraticCurveTo(cx - 52, 390, cx - 40, 440);
  ctx.moveTo(cx + 34, 320);
  ctx.quadraticCurveTo(cx + 58, 280, cx + 52, 250);
  ctx.stroke();
  // Head.
  ctx.fillStyle = customer.skin;
  ctx.beginPath();
  ctx.arc(cx, 258, 26, 0, Math.PI * 2);
  ctx.fill();
  if (customer.hat) {
    // Pak Darto's caping hat.
    ctx.fillStyle = customer.hat;
    ctx.beginPath();
    ctx.moveTo(cx - 40, 244);
    ctx.quadraticCurveTo(cx, 196, cx + 40, 244);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c1d12';
    ctx.beginPath();
    ctx.ellipse(cx, 240, 24, 9, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#2c1d12';
  ctx.beginPath();
  ctx.arc(cx - 9, 256, 2, 0, Math.PI * 2);
  ctx.arc(cx + 9, 256, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d3a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 268, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // Name tag above the customer.
  ctx.fillStyle = 'rgba(24,14,38,0.85)';
  roundRect(ctx, cx - 78, 148, 156, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${customer.name} · ${customer.role}`, cx, 162);
}

// ---- the pot and the mortar ------------------------------------------------

function drawPot(ctx, state) {
  const cx = 827;
  // Little clay stove under the pot.
  ctx.fillStyle = '#4a3a2e';
  ctx.fillRect(cx - 58, 452, 116, 18);
  ctx.fillStyle = '#e07820';
  for (const fx of [cx - 30, cx, cx + 30]) {
    ctx.beginPath();
    ctx.moveTo(fx - 7, 452);
    ctx.quadraticCurveTo(fx, 434, fx + 7, 452);
    ctx.closePath();
    ctx.fill();
  }
  // Iron pot with a brass rim, and the jamu inside when the pot is full.
  ctx.fillStyle = PALETTE.potIron;
  ctx.beginPath();
  ctx.moveTo(cx - 62, 402);
  ctx.lineTo(cx + 62, 402);
  ctx.lineTo(cx + 52, 458);
  ctx.lineTo(cx - 52, 458);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(cx, 402, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.pot.length > 0) {
    ctx.fillStyle = state.pot.length === 2 ? '#c65a1e' : '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(cx, 402, 52, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Steam puffs.
  ctx.fillStyle = PALETTE.steam;
  for (const puff of state.steam) {
    ctx.globalAlpha = Math.max(0, 0.5 - (392 - puff.y) / 160);
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A wooden ladle leaning on the pot.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 70, 392);
  ctx.lineTo(cx + 96, 348);
  ctx.stroke();
}

function drawMortar(ctx, state) {
  // The ulekan: a stone mortar and pestle on the counter's right end.
  const cx = 1005;
  ctx.fillStyle = '#6b6b72';
  ctx.beginPath();
  ctx.moveTo(cx - 42, 428);
  ctx.lineTo(cx + 42, 428);
  ctx.lineTo(cx + 32, 462);
  ctx.lineTo(cx - 32, 462);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a4a52';
  ctx.beginPath();
  ctx.ellipse(cx, 428, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.ellipse(cx, 428, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 18, 430);
  ctx.lineTo(cx + 46, 396);
  ctx.stroke();
}

// ---- overlays ----------------------------------------------------------------

function drawHotspotMarks(ctx, state) {
  const pulse = state.frozen ? 0.55 : 0.4 + 0.18 * Math.sin(state.time * 2.2);
  for (const hot of HOTSPOTS) {
    const active = state.hovered === hot.id || HOTSPOTS[state.focused]?.id === hot.id;
    ctx.strokeStyle = `rgba(255,217,122,${active ? 0.95 : pulse.toFixed(2)})`;
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, hot.x, hot.y, hot.w, hot.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small name chip on every hotspot, so the cover shows three (here
    // five) usable places at a glance. Mbah Sari's chip hangs below her
    // hotspot so it never covers the stall's name board.
    const label = `${hot.label}`;
    ctx.font = 'bold 12px Georgia, serif';
    const tw = ctx.measureText(label).width + 18;
    const chipX = hot.x + hot.w / 2 - tw / 2;
    const chipY = hot.id === 'mbah' ? hot.y + hot.h + 6 : hot.y - 12;
    ctx.fillStyle = active ? '#e8b64c' : 'rgba(24,14,38,0.88)';
    roundRect(ctx, chipX, chipY, tw, 22, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#2c1d12' : '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, chipX + tw / 2, chipY + 11);
  }
}

function drawMemoryStrip(ctx, state) {
  if (state.served.length === 0) return;
  const line = memoryLine(state);
  ctx.font = '13px Georgia, serif';
  const tw = ctx.measureText(line).width + 24;
  ctx.fillStyle = 'rgba(24,14,38,0.85)';
  roundRect(ctx, 24, 168, tw, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✦ ${line}`, 36, 182);
}

function drawDialogue(ctx, state) {
  const bar = DIALOGUE;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.clothGold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker || 'Mbah Sari', bar.x + 18, bar.y + 24);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px Georgia, serif';
  const rows = wrapText(ctx, state.dialogue || '', bar.w - 36).slice(0, 2);
  rows.forEach((row, i) => ctx.fillText(row, bar.x + 18, bar.y + 50 + i * 22));
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.font = 'bold 16px Georgia, serif';
  const tw = ctx.measureText(state.toast).width + 28;
  ctx.fillStyle = 'rgba(24,14,38,0.9)';
  roundRect(ctx, 640 - tw / 2, 470, tw, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#8fd18a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, 640, 487);
}

function drawTooltip(ctx, state) {
  if (!state.mouse.inside) return;
  const label = hoverLabel(state);
  if (!label) return;
  ctx.font = '13px Georgia, serif';
  const tw = ctx.measureText(label).width + 20;
  let x = state.mouse.x + 16;
  let y = state.mouse.y - 34;
  if (x + tw > VIEW_W - 8) x = state.mouse.x - tw - 12;
  if (y < 8) y = state.mouse.y + 18;
  ctx.fillStyle = 'rgba(24,14,38,0.95)';
  roundRect(ctx, x, y, tw, 26, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.clothGold;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 10, y + 13);
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(20,10,35,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#241a3d';
  roundRect(ctx, 290, 150, 700, 380, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.clothGold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, 640, 215);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const rows = wrapText(ctx, ENDING_SUB, 620);
  rows.forEach((row, i) => ctx.fillText(row, 640, 258 + i * 26));
  ctx.fillStyle = PALETTE.good;
  ctx.font = '16px Georgia, serif';
  const servedNames = state.served.map((id) => {
    const c = { darto: 'Pak Darto', ratna: 'Bu Ratna', yoga: 'Mas Yoga' }[id] ?? id;
    return `✓ ${c}`;
  });
  servedNames.forEach((name, i) => ctx.fillText(name, 640, 330 + i * 26));
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Jamu diracik: ${state.brewsMade}  ·  Campuran salah: ${state.wrongMixes}`, 640, 440);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Tekan R untuk membuka warung lagi', 640, 490);
}
