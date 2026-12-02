// TERRACE FALLS — hud: every panel on the edges only, never over the garden.
// The same numbers in every screenshot: Day 22, 3,486 coins, Level 9,
// Festival Basket 214/300, both inventories, the 28-day calendar.
import { CANVAS_W, CROPS, CROP_ORDER, CROP_DOT, SHOP, ORDERS, STORM_TEXT, TOOL_NAMES, GOAL_TARGET, SEASON_DAYS, FESTIVAL_DAY, SEASON_END_DAY } from './config.js';
import { moistureOf } from './soil.js';
import { wateredCount, plantedCount } from './save.js';
import { ALL_BLENDS } from './blends.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = '#fffde7') {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function dot(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}

function drawTopBar(ctx, save) {
  ctx.fillStyle = '#1b5e20'; ctx.fillRect(0, 0, CANVAS_W, 46);
  ctx.fillStyle = '#2e7d32'; ctx.fillRect(0, 42, CANVAS_W, 4);
  text(ctx, '☀ Morning', 14, 24, 16, '#fffde7');
  text(ctx, `Spring · Day ${save.day}/28`, 130, 24, 16, '#ffffff');
  text(ctx, `🪙 ${save.coins.toLocaleString('en-US')} coins`, 330, 24, 16, '#ffecb3');
  text(ctx, `Garden Lv ${save.level}`, 500, 24, 16, '#ffffff');
  text(ctx, `🌱 ${save.harvests} harvests`, 640, 24, 16, '#c8e6c9');
  text(ctx, STORM_TEXT, 1266, 24, 14, '#ffcc80', 'bold', 'right');
}

function drawLeftPanel(ctx, save) {
  panel(ctx, 6, 52, 136, 596);
  text(ctx, '🌱 SEEDS', 74, 72, 14, '#1b5e20', 'bold', 'center');
  CROP_ORDER.forEach((crop, i) => {
    const y = 100 + i * 34;
    dot(ctx, 22, y, 7, CROP_DOT[crop]);
    text(ctx, CROPS[crop].name, 36, y, 13, '#3e2723');
    text(ctx, `×${save.seeds[crop]}`, 134, y, 14, '#1b5e20', 'bold', 'right');
  });
  ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(16, 344); ctx.lineTo(132, 344); ctx.stroke();
  text(ctx, '🧰 TOOLS', 74, 362, 14, '#1b5e20', 'bold', 'center');
  TOOL_NAMES.forEach((name, i) => {
    const y = 390 + i * 30;
    const sel = save.selectedTool === i;
    if (sel) { ctx.fillStyle = '#c8e6c9'; rr(ctx, 12, y - 13, 124, 26, 6); ctx.fill(); }
    text(ctx, `${i + 1} ${name}`, 20, y, 12, sel ? '#1b5e20' : '#5d4037');
  });
  ctx.strokeStyle = '#d7ccc8';
  ctx.beginPath(); ctx.moveTo(16, 546); ctx.lineTo(132, 546); ctx.stroke();
  const hover = save.plots[save.hoverPlot];
  const m = moistureOf(hover);
  text(ctx, `SOIL — PLOT ${save.hoverPlot + 1}`, 74, 564, 12, '#1b5e20', 'bold', 'center');
  text(ctx, hover.crop ? `${CROPS[hover.crop].name} · ${m.label}` : `Empty · ${m.label}`, 74, 586, 12, '#3e2723', 'bold', 'center');
  ctx.fillStyle = '#e0e0e0'; rr(ctx, 16, 600, 116, 12, 6); ctx.fill();
  ctx.fillStyle = m.pct > 50 ? '#0288d1' : '#bcaaa4';
  rr(ctx, 16, 600, Math.round(116 * m.pct / 100), 12, 6); ctx.fill();
  text(ctx, `Moisture ${m.pct}%`, 74, 630, 11, '#5d4037', 'bold', 'center');
}

function drawRightPanel(ctx, save) {
  panel(ctx, 1138, 52, 136, 596);
  text(ctx, '🧺 HARVEST', 1206, 72, 14, '#1b5e20', 'bold', 'center');
  const basket = [['rice', save.basket.rice], ['sunflower', save.basket.sunflower], ['carrot', save.basket.carrot], ['tomato', save.basket.tomato]];
  basket.forEach(([crop, n], i) => {
    const y = 100 + i * 34;
    dot(ctx, 1154, y, 7, CROP_DOT[crop]);
    text(ctx, CROPS[crop].name, 1168, y, 13, '#3e2723');
    text(ctx, `×${n}`, 1266, y, 14, '#1b5e20', 'bold', 'right');
  });
  ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(1148, 244); ctx.lineTo(1264, 244); ctx.stroke();
  text(ctx, '✦ DISCOVERY', 1206, 262, 14, '#1b5e20', 'bold', 'center');
  text(ctx, `${save.blendsFound}/${save.blendsTotal} blends`, 1206, 284, 12, '#5d4037', 'bold', 'center');
  save.blends.forEach((b, i) => {
    const y = 310 + i * 30;
    text(ctx, `★ ${b.name}`, 1152, y, 12, '#6a1b9a');
    text(ctx, b.parents, 1152, y + 14, 10, '#8d6e63');
  });
  const locked = ALL_BLENDS.filter((b) => !b.found);
  locked.forEach((b, i) => {
    const y = 386 + i * 26;
    text(ctx, `? ${b.name}`, 1152, y, 11, '#bcaaa4');
  });
  ctx.strokeStyle = '#d7ccc8';
  ctx.beginPath(); ctx.moveTo(1148, 556); ctx.lineTo(1264, 556); ctx.stroke();
  text(ctx, 'SCALE', 1206, 574, 12, '#1b5e20', 'bold', 'center');
  text(ctx, '8 crops · 4 tiers', 1206, 596, 11, '#3e2723', 'bold', 'center');
  text(ctx, '6 gates · 5 tools', 1206, 616, 11, '#3e2723', 'bold', 'center');
  text(ctx, '12 feats', 1206, 636, 11, '#3e2723', 'bold', 'center');
}

function drawCalendar(ctx, save) {
  const x0 = 148, y0 = 652, w = 984, h = 44;
  panel(ctx, x0, y0, w, h, '#fff8e1');
  const cw = w / SEASON_DAYS;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const cx = x0 + (d - 1) * cw;
    if (d === save.day) { ctx.fillStyle = '#ffd54f'; ctx.fillRect(cx + 1, y0 + 4, cw - 2, h - 8); }
    if (d === FESTIVAL_DAY) { ctx.fillStyle = '#ff7043'; ctx.fillRect(cx + 1, y0 + 4, cw - 2, h - 8); }
    if (d === SEASON_END_DAY) { ctx.strokeStyle = '#c62828'; ctx.lineWidth = 2; ctx.strokeRect(cx + 2, y0 + 5, cw - 4, h - 10); }
    text(ctx, String(d), cx + cw / 2, y0 + 16, 11, d === FESTIVAL_DAY ? '#ffffff' : '#3e2723', 'bold', 'center');
    if (d === FESTIVAL_DAY) text(ctx, '🎪⛈', cx + cw / 2, y0 + 34, 10, '#ffffff', 'bold', 'center');
    else if (d === save.day) text(ctx, 'TODAY', cx + cw / 2, y0 + 34, 8, '#4e342e', 'bold', 'center');
    else if (d === SEASON_END_DAY) text(ctx, 'END', cx + cw / 2, y0 + 34, 8, '#c62828', 'bold', 'center');
  }
}

function drawBottomRow(ctx, save) {
  const y0 = 702, h = 92;
  // Goal bar + orders (centre-left).
  panel(ctx, 148, y0, 420, h);
  text(ctx, `🎪 Festival Basket ${save.goalPoints}/${GOAL_TARGET}`, 164, y0 + 18, 15, '#1b5e20');
  ctx.fillStyle = '#e0e0e0'; rr(ctx, 164, y0 + 32, 388, 14, 7); ctx.fill();
  ctx.fillStyle = '#ff8f00'; rr(ctx, 164, y0 + 32, Math.round(388 * save.goalPoints / GOAL_TARGET), 14, 7); ctx.fill();
  text(ctx, `${Math.round(save.goalPoints / GOAL_TARGET * 100)}% to the festival`, 164, y0 + 62, 11, '#5d4037');
  text(ctx, `Watered ${wateredCount(save)}/16 · Planted ${plantedCount(save)}/16`, 164, y0 + 80, 11, '#33691e');
  // Orders board (centre).
  panel(ctx, 580, y0, 280, h);
  text(ctx, '📋 ORDERS', 594, y0 + 18, 14, '#1b5e20');
  ORDERS.forEach((o, i) => {
    const y = y0 + 42 + i * 24;
    text(ctx, o.done ? '☑' : '☐', 594, y, 14, o.done ? '#2e7d32' : '#8d6e63');
    text(ctx, `${o.text} → ${o.reward}c`, 616, y, 12, o.done ? '#9e9e9e' : '#3e2723');
  });
  // Priced shop strip (right): all four items, two per row.
  panel(ctx, 872, y0, 260, h);
  text(ctx, '🛒 SHOP', 886, y0 + 18, 14, '#1b5e20');
  SHOP.forEach((item, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 886 + col * 130, y = y0 + 44 + row * 24;
    text(ctx, item.name, x, y, 12, '#3e2723');
    text(ctx, `${item.price}c`, x + 112, y, 12, '#bf360c', 'bold', 'right');
  });
  // End Day button, right side of the goal panel (the shop keeps all 4 rows clear).
  ctx.fillStyle = '#2e7d32'; rr(ctx, 468, y0 + 56, 88, 30, 8); ctx.fill();
  text(ctx, 'End Day ▶', 512, y0 + 72, 12, '#ffffff', 'bold', 'center');
}

export function drawHud(ctx, save, screen, mode) {
  drawTopBar(ctx, save);
  drawLeftPanel(ctx, save);
  drawRightPanel(ctx, save);
  drawCalendar(ctx, save);
  drawBottomRow(ctx, save);
}
