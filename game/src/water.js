// TERRACE FALLS — water: the irrigation puzzle. River water enters at the
// top of the hill and flows downhill tier by tier through sluice gates.
// A tier only grows while its channel runs; water that reaches the bottom
// tier is spent. Leave every gate open and the bottom tier floods; shut the
// wrong gate and the top tier dries out. The storm on Day 25 fills every
// channel free — if you diverted the flood channel in time.
export const GATE_LABELS = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'];
// Which tier each gate feeds (gates sit on the channel above their tier).
export const GATE_TIER = [1, 1, 2, 3, 3, 4];
export function gateOpen(save, i) {
  return !!save.gates[i];
}
export function toggleGate(save, i) {
  save.gates[i] = !save.gates[i];
  return save.gates[i];
}
// Water reaches a tier only if every gate above it on the slope is open.
export function tierWatered(save, tier) {
  for (let i = 0; i < GATE_COUNT; i += 1) {
    if (GATE_TIER[i] < tier && !save.gates[i]) return false;
  }
  return save.gates.some((open, i) => open && GATE_TIER[i] === tier);
}
export function openGateCount(save) {
  return save.gates.filter(Boolean).length;
}
// Storm plan: with the flood channel diverted, the storm fills all channels.
export function stormFillsAll(save) {
  return !save.gates[5];
}
