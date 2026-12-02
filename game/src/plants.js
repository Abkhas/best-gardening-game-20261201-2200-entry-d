// TERRACE FALLS — plants: four growth stages with a distinct silhouette and
// colour per crop at every stage, so a sprout, a bush, a budding plant and a
// fruiting plant all read at a glance even on the small contact-sheet shots.
// Stage 4 crops glow READY and can be harvested.
import { CROPS } from './config.js';
export const STAGE_LABEL = { 1: 'Sprout', 2: 'Growing', 3: 'Budding', 4: 'READY' };
export function stageLabel(plot) {
  return plot.stage === 4 ? 'READY' : `${STAGE_LABEL[plot.stage]} · ${plot.daysLeft}d`;
}
// Height of the drawn plant grows with its stage: sprout < bush < budding < full.
export function plantHeight(crop, stage) {
  const full = CROPS[crop].height;
  return Math.round(full * [0, 0.3, 0.55, 0.8, 1][stage]);
}
export function isReady(plot) {
  return plot.stage === 4;
}
// Harvest a ready plot: basket gains one, the plot is replanted empty (stage 0)
// and the goal bar gains festival points. Returns coins earned.
export function harvestPlot(save, index) {
  const plot = save.plots[index];
  if (!plot || plot.stage !== 4) return 0;
  const crop = CROPS[plot.crop];
  const price = save.day >= 25 ? crop.festivalPrice : crop.price;
  save.basket[plot.crop] = (save.basket[plot.crop] || 0) + 1;
  save.harvests += 1;
  save.coins += price;
  save.goalPoints = Math.min(300, save.goalPoints + 12);
  plot.crop = null;
  plot.stage = 0;
  plot.daysLeft = 0;
  return price;
}
// Plant a seed from the inventory into an empty plot.
export function plantSeed(save, index, crop) {
  const plot = save.plots[index];
  if (!plot || plot.crop || (save.seeds[crop] || 0) <= 0) return false;
  save.seeds[crop] -= 1;
  plot.crop = crop;
  plot.stage = 1;
  plot.daysLeft = CROPS[crop].days;
  return true;
}
