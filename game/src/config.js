// TERRACE FALLS — config: every crop, price, tier and blend in one place.
// I chose the numbers so the plant-now vs festival-reward choice is real:
// fast rice pays safe coins on the wet bottom tier, slow tea only pays if its
// sunny top-tier channel stays open until the Day 25 festival doubles it.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const SEED = 7;
export const FESTIVAL_DAY = 25;
export const SEASON_END_DAY = 28;
export const SEASON_DAYS = 28;
export const GOAL_TARGET = 300;
export const TOOL_NAMES = ['Watering Can', 'Sluice Key', 'Trowel', 'Basket', 'Fence Kit'];
export const GATE_COUNT = 6;
export const FEAT_COUNT = 12;

// crop: days to grow, sell price, festival price, colour, stage-4 look.
export const CROPS = {
  rice: { name: 'Rice', days: 4, price: 14, festivalPrice: 14, leaf: '#7fb069', fruit: '#e9f5c8', height: 46 },
  tea: { name: 'Tea', days: 6, price: 30, festivalPrice: 60, leaf: '#1f6b3a', fruit: '#9fe870', height: 40 },
  tomato: { name: 'Tomato', days: 5, price: 22, festivalPrice: 22, leaf: '#2e7d32', fruit: '#e53935', height: 44 },
  carrot: { name: 'Carrot', days: 3, price: 12, festivalPrice: 12, leaf: '#43a047', fruit: '#fb8c00', height: 30 },
  sunflower: { name: 'Sunflower', days: 5, price: 18, festivalPrice: 18, leaf: '#558b2f', fruit: '#fdd835', height: 62 },
  strawberry: { name: 'Strawberry', days: 4, price: 26, festivalPrice: 26, leaf: '#388e3c', fruit: '#d81b60', height: 26 },
  pumpkin: { name: 'Pumpkin', days: 6, price: 34, festivalPrice: 34, leaf: '#2e7d32', fruit: '#ef6c00', height: 34 },
};
export const CROP_ORDER = ['rice', 'tea', 'tomato', 'carrot', 'sunflower', 'strawberry', 'pumpkin'];
export const CROP_DOT = { rice: '#a8d08d', tea: '#1f6b3a', tomato: '#e53935', carrot: '#fb8c00', sunflower: '#fdd835', strawberry: '#d81b60', pumpkin: '#ef6c00' };

// Shop strip on the cover face: name + price in coins.
export const SHOP = [
  { name: 'Tea Seeds', price: 40 },
  { name: 'Sluice Gate', price: 90 },
  { name: 'Rain Barrel', price: 120 },
  { name: 'Blend Book', price: 200 },
];
// Orders board: one is already delivered (ticked), one still open.
export const ORDERS = [
  { text: 'Deliver 8 Rice', reward: 120, done: true },
  { text: 'Deliver 5 Tea', reward: 150, done: false },
];
export const SCALE_LINE = '8 crops · 4 tiers · 6 sluice gates · 5 tools · 12 feats';
export const STORM_TEXT = '⛈ Storm Day 25 — divert the flood channel!';
export const GOAT_TEXT = 'Bibi the goat is eating the carrots! Chase her or fence the tier (60c)';
