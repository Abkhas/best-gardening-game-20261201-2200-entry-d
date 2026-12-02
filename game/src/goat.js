// TERRACE FALLS — goat: Bibi the goat, the visible threat on the cover.
// She stands at the tier-2 fence mid-nibble on a carrot top. Chase her with
// the watering can (click her) or fence the tier for 60 coins; until then she
// eats one carrot a day. The storm warning rides with her: three days to the
// Day 25 storm, and the flood channel must be diverted before it arrives.
export const FENCE_COST = 60;
export function goatPlot(save) {
  return save.plots[7];
}
// Clicking Bibi chases her off the tier for today; she comes back tomorrow
// unless the tier is fenced.
export function chaseGoat(save) {
  if (save.goat.chased) return 'Bibi is already off the tier — for today.';
  save.goat.chased = true;
  return 'Bibi scampers off! The carrots are safe — today.';
}
export function fenceTier(save) {
  if (save.coins < FENCE_COST) return false;
  save.coins -= FENCE_COST;
  save.goat.fenced = true;
  return true;
}
// Overnight the goat eats one carrot if she was not chased and the tier is unfenced.
export function goatOvernight(save) {
  if (save.goat.chased || save.goat.fenced) { save.goat.chased = false; return null; }
  const plot = goatPlot(save);
  if (plot && plot.crop === 'carrot' && plot.stage > 1) {
    plot.stage -= 1;
    return 'Bibi ate a carrot top overnight!';
  }
  return null;
}
export function stormCountdown(save) {
  return Math.max(0, 25 - save.day);
}
