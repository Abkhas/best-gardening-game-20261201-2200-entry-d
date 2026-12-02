// TERRACE FALLS — render: bright morning light over a terraced hillside.
// The garden is drawn in world space under a camera (cover / irrigation
// close-up / harvest close-up / proof); the HUD is drawn in screen space
// on top, so the numbers never move between shots.
import { CANVAS_W, CANVAS_H, CROPS, CROP_DOT } from './config.js';
import { moistureOf } from './soil.js';
import { plantHeight, stageLabel } from './plants.js';
import { GATE_LABELS } from './water.js';
import { drawHud } from './hud.js';

export const GARDEN = { x: 148, y: 46, w: 984, h: 602 };
export const TIER_H = 118;
export const SKY_H = 72;
export const BANNER_H = 28;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// Tier band top (world coords) for tier 1..4.
export function tierTop(tier) {
  return GARDEN.y + SKY_H + BANNER_H + (tier - 1) * TIER_H;
}
// Plot rectangles: 4 plots per tier, terracotta path down the left edge.
export function plotRect(tier, col) {
  const top = tierTop(tier);
  const x0 = GARDEN.x + 44;
  const w = (GARDEN.w - 44 - 24) / 4;
  return { x: x0 + col * w + 6, y: top + 26, w: w - 12, h: 62 };
}
export function plotRectByIndex(i) {
  const tier = Math.floor(i / 4) + 1;
  return plotRect(tier, i % 4);
}
export function gatePos(i) {
  // Six sluice gates on the channels: two above tier 1, one above tier 2,
  // two above tier 3, one above tier 4.
  const spots = [
    { tier: 1, x: 330 }, { tier: 1, x: 760 },
    { tier: 2, x: 545 },
    { tier: 3, x: 380 }, { tier: 3, x: 820 },
    { tier: 4, x: 600 },
  ];
  const s = spots[i];
  return { x: s.x, y: tierTop(s.tier) + 2, tier: s.tier };
}

function drawSky(ctx, t) {
  const g = GARDEN;
  const sky = ctx.createLinearGradient(0, g.y, 0, g.y + SKY_H);
  sky.addColorStop(0, '#bfe8ff'); sky.addColorStop(1, '#e8f7ff');
  ctx.fillStyle = sky; ctx.fillRect(g.x, g.y, g.w, SKY_H);
  // Sun with rays, top right of the sky band.
  const sx = g.x + g.w - 90, sy = g.y + 34;
  ctx.strokeStyle = 'rgba(255, 213, 74, 0.9)'; ctx.lineWidth = 3;
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2 + t * 0.05;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(ang) * 26, sy + Math.sin(ang) * 26);
    ctx.lineTo(sx + Math.cos(ang) * 36, sy + Math.sin(ang) * 36);
    ctx.stroke();
  }
  circle(ctx, sx, sy, 22, '#ffdf4d');
  circle(ctx, sx, sy, 15, '#fff176');
  // Mountains + river valley behind the top tier.
  ctx.fillStyle = '#7fb069';
  ctx.beginPath(); ctx.moveTo(g.x, g.y + SKY_H);
  ctx.lineTo(g.x + 120, g.y + 18); ctx.lineTo(g.x + 260, g.y + SKY_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d9b4f';
  ctx.beginPath(); ctx.moveTo(g.x + 180, g.y + SKY_H);
  ctx.lineTo(g.x + 360, g.y + 8); ctx.lineTo(g.x + 560, g.y + SKY_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8bc34a';
  ctx.beginPath(); ctx.moveTo(g.x + 480, g.y + SKY_H);
  ctx.lineTo(g.x + 640, g.y + 22); ctx.lineTo(g.x + 820, g.y + SKY_H); ctx.closePath(); ctx.fill();
  // (No river in the sky band: a winding stroke there read as a scratch.)
  text(ctx, 'TERRACE FALLS', g.x + 18, g.y + 30, 26, '#1b5e20', 'bold');
  text(ctx, 'a hillside garden above the valley river', g.x + 18, g.y + 56, 13, '#33691e');
}

function drawChannel(ctx, tier, open, t) {
  const y = tierTop(tier) + 4;
  ctx.fillStyle = open ? '#0288d1' : '#b0bec5';
  ctx.fillRect(GARDEN.x + 44, y, GARDEN.w - 44 - 12, 12);
  if (open) {
    // Animated flow lines: dashes slide downhill with frozen time in shots.
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    const off = (t * 40) % 26;
    for (let x = GARDEN.x + 44 - off; x < GARDEN.x + GARDEN.w; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 12, y + 6); ctx.stroke();
    }
    circle(ctx, GARDEN.x + GARDEN.w - 30, y + 6, 3, '#e1f5fe');
    circle(ctx, GARDEN.x + GARDEN.w - 60, y + 6, 2, '#e1f5fe');
  } else {
    text(ctx, 'DRY', GARDEN.x + GARDEN.w - 70, y + 6, 10, '#546e7a');
  }
}

function drawGate(ctx, save, i, t) {
  const p = gatePos(i);
  const open = save.gates[i];
  ctx.fillStyle = '#6d4c41';
  rr(ctx, p.x - 11, p.y - 4, 22, 26, 3); ctx.fill();
  ctx.fillStyle = open ? '#4fc3f7' : '#8d6e63';
  ctx.fillRect(p.x - 7, p.y + 2, 14, 14);
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2;
  ctx.strokeRect(p.x - 11, p.y - 4, 22, 26);
  // Handle wheel on top.
  circle(ctx, p.x, p.y - 6, 5, '#ffca28');
  ctx.strokeStyle = '#4e342e'; ctx.beginPath(); ctx.arc(p.x, p.y - 6, 5, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${GATE_LABELS[i]} ${open ? 'OPEN' : 'SHUT'}`, p.x, p.y + 32, 9, open ? '#01579b' : '#607d8b', 'bold', 'center');
  if (open) {
    // Water spilling down from an open gate.
    ctx.strokeStyle = 'rgba(3,169,244,0.8)'; ctx.lineWidth = 3;
    const wob = Math.sin(t * 3 + i) * 2;
    ctx.beginPath(); ctx.moveTo(p.x + wob, p.y + 22); ctx.lineTo(p.x - wob, p.y + 40); ctx.stroke();
  }
}

function drawPlant(ctx, crop, stage, cx, baseY, t) {
  if (!crop || stage === 0) return;
  const c = CROPS[crop];
  const h = plantHeight(crop, stage);
  const sway = Math.sin(t * 1.2 + cx * 0.01) * (stage >= 3 ? 2 : 1);
  ctx.strokeStyle = c.leaf; ctx.lineWidth = stage === 1 ? 2 : 3; ctx.lineCap = 'round';
  if (crop === 'rice') {
    // Pale-green stalks standing in water.
    for (let s = -2; s <= 2; s += 1) {
      ctx.beginPath(); ctx.moveTo(cx + s * 7, baseY);
      ctx.quadraticCurveTo(cx + s * 7 + sway, baseY - h * 0.7, cx + s * 8 + sway, baseY - h);
      ctx.stroke();
      if (stage >= 3) circle(ctx, cx + s * 8 + sway, baseY - h, 3, c.fruit);
    }
    return;
  }
  if (crop === 'sunflower' && stage >= 3) {
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - h); ctx.stroke();
    ellipse(ctx, cx - 8, baseY - h * 0.5, 8, 4, c.leaf);
    ellipse(ctx, cx + 8, baseY - h * 0.4, 8, 4, c.leaf);
    if (stage === 4) {
      circle(ctx, cx + sway, baseY - h - 8, 16, '#fdd835');
      circle(ctx, cx + sway, baseY - h - 8, 8, '#6d4c41');
    } else {
      circle(ctx, cx + sway, baseY - h - 4, 7, '#c0ca33');
    }
    return;
  }
  if (crop === 'carrot') {
    for (let s = -2; s <= 2; s += 1) {
      ctx.beginPath(); ctx.moveTo(cx + s * 5, baseY - 2);
      ctx.lineTo(cx + s * 6 + sway, baseY - h * 0.8); ctx.stroke();
    }
    if (stage >= 3) { circle(ctx, cx - 6, baseY - 2, 4, c.fruit); circle(ctx, cx + 6, baseY - 2, 4, c.fruit); }
    return;
  }
  // Bushy crops: tea, tomato, strawberry, pumpkin.
  const bushR = 10 + stage * 5;
  ellipse(ctx, cx, baseY - h * 0.45, bushR, h * 0.42, c.leaf);
  ellipse(ctx, cx - bushR * 0.5, baseY - h * 0.3, bushR * 0.6, h * 0.3, c.leaf);
  ellipse(ctx, cx + bushR * 0.5, baseY - h * 0.3, bushR * 0.6, h * 0.3, c.leaf);
  if (stage === 1) {
    ctx.strokeStyle = '#66bb6a';
    ctx.beginPath(); ctx.moveTo(cx - 6, baseY); ctx.lineTo(cx - 8, baseY - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 6, baseY); ctx.lineTo(cx + 8, baseY - 10); ctx.stroke();
    return;
  }
  const fruits = stage === 2 ? 0 : stage === 3 ? 2 : 5;
  const spots = [[-8, -14], [7, -18], [0, -8], [-13, -6], [12, -7]];
  for (let f = 0; f < fruits; f += 1) {
    const [dx, dy] = spots[f];
    if (crop === 'strawberry') {
      circle(ctx, cx + dx, baseY + dy, 5, c.fruit);
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.moveTo(cx + dx - 5, baseY + dy + 2); ctx.lineTo(cx + dx, baseY + dy + 9); ctx.lineTo(cx + dx + 5, baseY + dy + 2); ctx.closePath(); ctx.fill();
    } else if (crop === 'pumpkin') {
      ellipse(ctx, cx + dx, baseY + dy + 4, 9, 7, c.fruit);
    } else {
      circle(ctx, cx + dx, baseY + dy, stage === 3 ? 4 : 6, c.fruit);
    }
  }
  if (stage === 4) {
    // READY glow so the harvestable tier shines on the cover.
    ctx.strokeStyle = 'rgba(255, 235, 59, 0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, baseY - h * 0.4, bushR + 8, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPlot(ctx, save, i, t) {
  const p = save.plots[i];
  const r = plotRectByIndex(i);
  const m = moistureOf(p);
  // Soil bed: wet dark + reflective, dry pale + cracked, flooded standing water.
  ctx.fillStyle = m.soil; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
  if (p.moisture === 'wet') {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, r.x + 6, r.y + 5, r.w - 12, 10, 5); ctx.fill();
  }
  if (p.moisture === 'flooded') {
    ctx.fillStyle = 'rgba(79,195,247,0.55)';
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + 18); ctx.lineTo(r.x + 40, r.y + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w - 46, r.y + 34); ctx.lineTo(r.x + r.w - 18, r.y + 34); ctx.stroke();
  }
  if (p.moisture === 'dry') {
    ctx.strokeStyle = 'rgba(93,64,55,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(r.x + 20, r.y + 12); ctx.lineTo(r.x + 34, r.y + 26); ctx.lineTo(r.x + 30, r.y + 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + r.w - 30, r.y + 14); ctx.lineTo(r.x + r.w - 44, r.y + 30); ctx.stroke();
  }
  // Three plants per plot, staggered.
  if (p.crop) {
    for (let k = 0; k < 3; k += 1) {
      const cx = r.x + r.w * (0.25 + k * 0.25);
      drawPlant(ctx, p.crop, p.stage, cx, r.y + r.h - 8, t + k);
    }
  }
  // Crop dot + stage label under the bed.
  if (p.crop) {
    circle(ctx, r.x + 10, r.y + r.h + 11, 5, CROP_DOT[p.crop]);
    text(ctx, `${CROPS[p.crop].name} · ${stageLabel(p)}`, r.x + 20, r.y + r.h + 11, 11, p.stage === 4 ? '#f9a825' : '#4e342e');
    if (p.moisture === 'flooded') text(ctx, 'FLOODED', r.x + r.w - 8, r.y + r.h + 11, 10, '#0277bd', 'bold', 'right');
    if (p.moisture === 'dry') text(ctx, 'DRY', r.x + r.w - 8, r.y + r.h + 11, 10, '#8d6e63', 'bold', 'right');
  }
}

function drawTier(ctx, save, tier, t) {
  const top = tierTop(tier);
  const g = GARDEN;
  // Emerald terrace band.
  const grad = ctx.createLinearGradient(0, top, 0, top + TIER_H);
  grad.addColorStop(0, '#66bb6a'); grad.addColorStop(1, '#43a047');
  ctx.fillStyle = grad; ctx.fillRect(g.x, top, g.w, TIER_H);
  // White stone wall along the front edge of the tier.
  ctx.fillStyle = '#fafafa'; ctx.fillRect(g.x, top + TIER_H - 16, g.w, 16);
  ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 1;
  for (let x = g.x + 20; x < g.x + g.w; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, top + TIER_H - 16); ctx.lineTo(x, top + TIER_H); ctx.stroke();
  }
  ctx.fillStyle = '#eeeeee';
  for (let x = g.x + 8; x < g.x + g.w; x += 46) ctx.fillRect(x, top + TIER_H - 16, 10, 4);
  // Tier label on the stone wall, past the terracotta path.
  text(ctx, `TIER ${tier}`, g.x + 48, top + TIER_H - 8, 10, '#757575', 'bold');
  drawChannel(ctx, tier, tier <= 3, t);
  for (let col = 0; col < 4; col += 1) drawPlot(ctx, save, (tier - 1) * 4 + col, t);
}

function drawPath(ctx) {
  // Terracotta path down the left edge of the garden.
  const g = GARDEN;
  const top = g.y + SKY_H + BANNER_H;
  ctx.fillStyle = '#d98c5f'; ctx.fillRect(g.x, top, 40, TIER_H * 4);
  ctx.fillStyle = '#c97a4e';
  for (let y = top + 8; y < g.y + g.h - 20; y += 26) ctx.fillRect(g.x + 6, y, 28, 14);
  ctx.strokeStyle = '#a8643c'; ctx.lineWidth = 2;
  ctx.strokeRect(g.x + 1, top, 38, TIER_H * 4 - 2);
}

function drawGoat(ctx, save, t) {
  // Bibi at the tier-2 fence, mid-nibble on the carrot plot (plot 8).
  const r = plotRectByIndex(7);
  const gx = r.x + r.w - 30, gy = r.y + r.h - 26;
  const bob = Math.sin(t * 2) * 2;
  // Fence posts behind her.
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(gx - 52, gy - 34, 6, 40); ctx.fillRect(gx + 34, gy - 34, 6, 40);
  ctx.fillRect(gx - 52, gy - 30, 92, 5); ctx.fillRect(gx - 52, gy - 16, 92, 5);
  // Body, head down at the carrot tops.
  ctx.fillStyle = '#f5f5f5';
  ellipse(ctx, gx, gy + bob, 26, 16, '#f5f5f5');
  ellipse(ctx, gx - 24, gy - 12 + bob, 11, 9, '#f5f5f5');
  // Horns + beard + ear.
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gx - 28, gy - 20 + bob, 6, Math.PI, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#e0e0e0';
  ctx.beginPath(); ctx.moveTo(gx - 34, gy - 2 + bob); ctx.lineTo(gx - 30, gy + 8 + bob); ctx.lineTo(gx - 26, gy - 2 + bob); ctx.closePath(); ctx.fill();
  // Legs + tail.
  ctx.strokeStyle = '#eeeeee'; ctx.lineWidth = 4;
  for (const dx of [-16, -6, 8, 18]) {
    ctx.beginPath(); ctx.moveTo(gx + dx, gy + 10 + bob); ctx.lineTo(gx + dx, gy + 26); ctx.stroke();
  }
  ctx.strokeStyle = '#f5f5f5'; ctx.beginPath(); ctx.moveTo(gx + 26, gy - 6 + bob); ctx.lineTo(gx + 34, gy - 12 + bob); ctx.stroke();
  circle(ctx, gx - 28, gy - 14 + bob, 2, '#212121');
  text(ctx, 'BIBI 🐐', gx, gy - 40 + bob, 12, '#5d4037', 'bold', 'center');
}

function drawGardener(ctx, save, t, mode) {
  // Gardener mid-chase on tier 2, watering can IN HAND, water arc + droplets.
  const r = plotRectByIndex(5);
  // Harvest mode: she works the bottom-tier rice (plot 13), not the sunflower bed.
  const gx = mode === 'harvest' ? 330 : r.x + r.w + 60;
  const gy = mode === 'harvest' ? tierTop(4) + 84 : r.y + r.h - 10;
  const run = Math.sin(t * 6) * 4;
  // Legs mid-stride.
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx, gy - 26); ctx.lineTo(gx - 12, gy + run * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx, gy - 26); ctx.lineTo(gx + 12, gy - run * 0.4); ctx.stroke();
  // Body: green apron over shirt.
  ctx.fillStyle = '#2e7d32'; rr(ctx, gx - 11, gy - 52, 22, 30, 6); ctx.fill();
  ctx.fillStyle = '#fff8e1'; circle(ctx, gx, gy - 60, 10, '#ffccbc');
  // Straw hat.
  ctx.fillStyle = '#ffd54f'; ellipse(ctx, gx, gy - 66, 16, 5, '#ffd54f');
  ctx.fillStyle = '#ffb300'; ellipse(ctx, gx, gy - 69, 9, 5, '#ffb300');
  // Arm + watering can in hand, tilted forward, water arcing out.
  ctx.strokeStyle = '#ffccbc'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(gx + 8, gy - 46); ctx.lineTo(gx + 24, gy - 38); ctx.stroke();
  ctx.fillStyle = '#78909c'; rr(ctx, gx + 20, gy - 44, 18, 13, 3); ctx.fill();
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gx + 38, gy - 40); ctx.lineTo(gx + 46, gy - 34); ctx.stroke();
  // Water arc + droplets.
  ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(gx + 46, gy - 34);
  ctx.quadraticCurveTo(gx + 66, gy - 18, gx + 74, gy + 2); ctx.stroke();
  for (let d = 0; d < 5; d += 1) {
    const f = ((t * 0.9 + d * 0.2) % 1);
    circle(ctx, gx + 46 + f * 30, gy - 34 + f * 38 - Math.sin(f * Math.PI) * 8, 2.5, '#29b6f6');
  }
  if (mode === 'harvest') {
    // Rice-cutting: a sickle flash + a cut sheaf beside her.
    ctx.strokeStyle = '#ffeb3b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(gx + 30, gy - 40, 10, 0.4, 2.6); ctx.stroke();
    ctx.strokeStyle = '#a8d08d'; ctx.lineWidth = 2;
    for (let s = 0; s < 4; s += 1) {
      ctx.beginPath(); ctx.moveTo(gx + 52 + s * 5, gy + 4); ctx.lineTo(gx + 54 + s * 5, gy - 22); ctx.stroke();
    }
  }
}

function drawBanner(ctx, save) {
  // Goat warning ribbon across the top of the garden (screen space).
  const g = GARDEN;
  const y = g.y + SKY_H;
  ctx.fillStyle = '#ffecb3';
  ctx.fillRect(g.x, y, g.w, BANNER_H);
  ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 2;
  ctx.strokeRect(g.x + 1, y + 1, g.w - 2, BANNER_H - 2);
  text(ctx, '⚠ ' + 'Bibi the goat is eating the carrots! Chase her or fence the tier (60c)', g.x + 12, y + BANNER_H / 2 + 1, 14, '#4e342e');
  text(ctx, 'FESTIVAL IN 3 DAYS', g.x + g.w - 12, y + BANNER_H / 2 + 1, 13, '#bf360c', 'bold', 'right');
}

function drawProof(ctx, save) {
  // Day-22 summary over the dimmed garden: big numbers, same state.
  ctx.fillStyle = 'rgba(27, 60, 30, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 760, h = 470, x = (CANVAS_W - w) / 2, y = 150;
  ctx.fillStyle = '#fffde7'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4; ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  text(ctx, '☀ DAY 22 SUMMARY — SPRING', x + w / 2, y + 38, 24, '#1b5e20', 'bold', 'center');
  text(ctx, 'Terrace Falls · Garden Level 9', x + w / 2, y + 68, 15, '#5d4037', 'bold', 'center');
  const rows = [
    ['HARVESTED', '84'],
    ['COINS', '3,486'],
    ['BLENDS FOUND', '2 / 6'],
    ['PLOTS PLANTED', '16 / 16'],
    ['WATERED TODAY', '13 / 16'],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 118 + i * 52;
    text(ctx, label, x + 48, ry, 20, '#4e342e');
    text(ctx, value, x + w - 48, ry, 26, '#1b5e20', 'bold', 'right');
    if (i < rows.length - 1) {
      ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 40, ry + 26); ctx.lineTo(x + w - 40, ry + 26); ctx.stroke();
    }
  });
  text(ctx, 'NEXT: HARVEST FESTIVAL — DAY 25', x + w / 2, y + 398, 20, '#bf360c', 'bold', 'center');
  text(ctx, 'Tea sells ×2 · Storm coming — divert the flood channel!', x + w / 2, y + 428, 15, '#5d4037', 'bold', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function drawGarden(save, view, t) {
    ctx.save();
    ctx.beginPath(); ctx.rect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h); ctx.clip();
    ctx.translate(view.cx, view.cy);
    ctx.scale(view.zoom, view.zoom);
    ctx.translate(-view.cx, -view.cy);
    drawSky(ctx, t);
    for (let tier = 1; tier <= 4; tier += 1) drawTier(ctx, save, tier, t);
    drawPath(ctx);
    for (let i = 0; i < 6; i += 1) drawGate(ctx, save, i, t);
    drawGoat(ctx, save, t);
    drawGardener(ctx, save, t, view.mode);
    // Valley river along the bottom of the garden.
    const g = GARDEN;
    ctx.fillStyle = '#4fc3f7';
    ctx.fillRect(g.x, g.y + g.h - 30, g.w, 30);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    const off = (t * 30) % 40;
    for (let x = g.x - off; x < g.x + g.w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, g.y + g.h - 15); ctx.lineTo(x + 18, g.y + g.h - 15); ctx.stroke();
    }
    text(ctx, 'VALLEY RIVER — water spent here flows on', g.x + 12, g.y + g.h - 15, 11, '#01579b', 'bold');
    ctx.restore();
    drawBanner(ctx, save);
    if (view.mode === 'harvest') {
      // "+186 coins" float text over the bottom tier, clear of the gardener.
      const fy = 540 + Math.sin(t * 2) * 4;
      ctx.font = 'bold 30px Verdana, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = '#fffde7';
      ctx.strokeText('+186 coins', 470, fy);
      ctx.fillStyle = '#f9a825'; ctx.fillText('+186 coins', 470, fy);
      text(ctx, 'Rice cut · basket +3', 470, fy + 32, 15, '#1b5e20', 'bold');
    }
  }
  function draw(save, view, t, screen) {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    // Morning backdrop behind everything.
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bg.addColorStop(0, '#e3f2fd'); bg.addColorStop(1, '#f1f8e9');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawGarden(save, view, t);
    drawHud(ctx, save, screen, view.mode);
    if (view.mode === 'proof') drawProof(ctx, save);
    if (screen === 'title') {
      ctx.fillStyle = 'rgba(255, 253, 231, 0.92)';
      rr(ctx, 340, 300, 600, 150, 14); ctx.fill();
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3; ctx.strokeRect(343, 303, 594, 144);
      text(ctx, 'TERRACE FALLS', 640, 340, 34, '#1b5e20', 'bold', 'center');
      text(ctx, 'Route the river. Grow the festival basket.', 640, 378, 16, '#5d4037', 'bold', 'center');
      text(ctx, 'Click a plot to tend it · Click a gate to open it · SPACE ends the day', 640, 414, 13, '#33691e', 'bold', 'center');
    }
  }
  return { draw };
}
