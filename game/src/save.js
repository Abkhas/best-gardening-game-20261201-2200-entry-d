// TERRACE FALLS — save: the one shared Day-22 state every screenshot shows.
// These numbers are the same in all four shots on purpose: Day 22 of 28,
// 3,486 coins, Garden Level 9, 84 harvests, 16 plots on 4 tiers.
// A shot that disagrees with this file is a bug, not a different day.
export const SAVE = {
  season: 'Spring',
  day: 22,
  coins: 3486,
  level: 9,
  harvests: 84,
  goalPoints: 214,
  weather: 'Morning · Sunny',
  stormInDays: 3,
  // 16 plots: tier, crop, growth stage 1-4, days left, moisture.
  // moisture: 'wet' | 'dry' | 'flooded'. 13 wet, 2 dry (top tier), 1 flooded (bottom).
  plots: [
    { tier: 1, crop: 'tea', stage: 2, daysLeft: 4, moisture: 'dry' },
    { tier: 1, crop: 'tea', stage: 2, daysLeft: 4, moisture: 'wet' },
    { tier: 1, crop: 'tea', stage: 2, daysLeft: 4, moisture: 'dry' },
    { tier: 1, crop: 'sunflower', stage: 4, daysLeft: 0, moisture: 'wet' },
    { tier: 2, crop: 'tomato', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 2, crop: 'tomato', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 2, crop: 'tomato', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 2, crop: 'carrot', stage: 2, daysLeft: 2, moisture: 'wet' },
    { tier: 3, crop: 'rice', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 3, crop: 'rice', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 3, crop: 'carrot', stage: 2, daysLeft: 2, moisture: 'wet' },
    { tier: 3, crop: 'strawberry', stage: 1, daysLeft: 4, moisture: 'wet' },
    { tier: 4, crop: 'rice', stage: 3, daysLeft: 2, moisture: 'wet' },
    { tier: 4, crop: 'rice', stage: 3, daysLeft: 2, moisture: 'flooded' },
    { tier: 4, crop: 'sunflower', stage: 4, daysLeft: 0, moisture: 'wet' },
    { tier: 4, crop: 'pumpkin', stage: 2, daysLeft: 4, moisture: 'wet' },
  ],
  seeds: { rice: 6, tea: 4, tomato: 5, carrot: 8, sunflower: 3, strawberry: 4, pumpkin: 2 },
  basket: { rice: 16, sunflower: 11, carrot: 7, tomato: 6 },
  blends: [
    { name: 'Sun-Tea', parents: 'tea + sunflower' },
    { name: 'Ricewine Melon', parents: 'rice + pumpkin' },
  ],
  blendsFound: 2,
  blendsTotal: 6,
  // Sluice gates: true = open (water flows), false = closed (dry channel).
  // Channels run to tiers 1-3; the tier-4 gate is shut so the storm cannot drown it.
  gates: [true, true, false, true, true, false],
  goat: { tier: 2, plot: 3, chased: false },
  selectedTool: 0,
  hoverPlot: 7,
};
export function cloneSave() {
  return JSON.parse(JSON.stringify(SAVE));
}
export function wateredCount(save) {
  return save.plots.filter((p) => p.moisture === 'wet').length;
}
export function plantedCount(save) {
  return save.plots.filter((p) => p.crop).length;
}
export function readyCount(save) {
  return save.plots.filter((p) => p.stage === 4).length;
}
