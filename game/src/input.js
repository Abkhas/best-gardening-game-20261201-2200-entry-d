// TERRACE FALLS — input: mouse + keyboard. Click a plot to tend it with the
// selected tool, click a sluice gate to open or shut it, click Bibi to chase
// her off the tier, click End Day to sleep. Keys 1-5 pick a tool; SPACE ends
// the day; G toggles the nearest gate.
import { plotRectByIndex, gatePos } from './render.js';
import { toggleGate } from './water.js';
import { harvestPlot, plantSeed } from './plants.js';
import { chaseGoat } from './goat.js';
import { CROP_ORDER } from './config.js';

export const ACTION_NONE = 0;
export const ACTION_END_DAY = 1;
export const ACTION_CHASE = 2;

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
function plotAt(x, y) {
  for (let i = 0; i < 16; i += 1) {
    const r = plotRectByIndex(i);
    if (inside(x, y, { x: r.x, y: r.y, w: r.w, h: r.h + 22 })) return i;
  }
  return -1;
}
function gateAt(x, y) {
  for (let i = 0; i < 6; i += 1) {
    const p = gatePos(i);
    if (inside(x, y, { x: p.x - 16, y: p.y - 12, w: 32, h: 44 })) return i;
  }
  return -1;
}
function goatAt(save, x, y) {
  const r = plotRectByIndex(7);
  return inside(x, y, { x: r.x + r.w - 90, y: r.y - 20, w: 100, h: 90 });
}
function endDayAt(x, y) {
  return inside(x, y, { x: 468, y: 758, w: 88, h: 30 });
}

export function createInput(canvas, save, hooks) {
  let seedCycle = 0;
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  function useToolOnPlot(i) {
    const plot = save.plots[i];
    const tool = save.selectedTool;
    if (tool === 0) {
      // Watering can: wet a dry plot (or re-wet a flooded one back to wet).
      if (plot.moisture !== 'wet') { plot.moisture = 'wet'; return 'Watered.'; }
      return 'Already wet.';
    }
    if (tool === 1) return 'Use the Sluice Key on a gate, not a plot.';
    if (tool === 2) {
      if (plot.crop) return 'Already planted.';
      const crop = CROP_ORDER[seedCycle % CROP_ORDER.length];
      seedCycle += 1;
      return plantSeed(save, i, crop) ? `Planted ${crop}.` : `No ${crop} seeds left.`;
    }
    if (tool === 3) {
      const coins = harvestPlot(save, i);
      return coins > 0 ? `Harvested! +${coins} coins.` : 'Nothing ready here.';
    }
    if (tool === 4) {
      return hooks.fence ? hooks.fence() : 'Fence the tier from the goat banner.';
    }
    return '';
  }
  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(event);
    const g = gateAt(x, y);
    if (g >= 0) { hooks.announce(`Gate ${g + 1} ${toggleGate(save, g) ? 'open' : 'shut'}.`); return; }
    if (goatAt(save, x, y)) { hooks.announce(chaseGoat(save)); return; }
    if (endDayAt(x, y)) { hooks.endDay(); return; }
    const p = plotAt(x, y);
    if (p >= 0) {
      save.hoverPlot = p;
      hooks.announce(useToolOnPlot(p));
    }
  });
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(event);
    const p = plotAt(x, y);
    if (p >= 0) save.hoverPlot = p;
  });
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '5') save.selectedTool = Number(event.key) - 1;
    else if (event.key === ' ') { event.preventDefault(); hooks.endDay(); }
    else if (event.key === 'g' || event.key === 'G') {
      const i = save.gates.findIndex((open) => !open);
      if (i >= 0) hooks.announce(`Gate ${i + 1} ${toggleGate(save, i) ? 'open' : 'shut'}.`);
    }
  });
  return {};
}
