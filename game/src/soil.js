// TERRACE FALLS — soil: moisture carries between days, so a dry top tier
// stays dry until you route water to it, and a flooded bottom plot stays
// drowned until you shut its gate. Wet soil is dark and reflective, dry soil
// is pale and cracked, flooded soil is standing water.
export const MOISTURE = {
  wet: { label: 'Wet', pct: 82, soil: '#5d4037', top: '#4e342e' },
  dry: { label: 'Dry', pct: 18, soil: '#bcaaa4', top: '#d7ccc8' },
  flooded: { label: 'Flooded', pct: 100, soil: '#3e2723', top: '#4fc3f7' },
};
export function moistureOf(plot) {
  return MOISTURE[plot.moisture] || MOISTURE.wet;
}
// Overnight: wet soil dries one step unless its channel ran; dry soil stays
// dry; flooded soil drains only if its gate is shut. Returns what changed.
export function overnightSoil(save, gatesOpen) {
  const log = [];
  save.plots.forEach((p, i) => {
    const fed = gatesOpen[p.tier - 1];
    if (p.moisture === 'wet' && !fed) { p.moisture = 'dry'; log.push(`Plot ${i + 1} dried out`); }
    else if (p.moisture === 'dry' && fed) { p.moisture = 'wet'; log.push(`Plot ${i + 1} watered by its channel`); }
    else if (p.moisture === 'flooded' && !fed) { p.moisture = 'wet'; log.push(`Plot ${i + 1} drained`); }
  });
  return log;
}
// A crop only grows overnight when its soil is wet (not dry, not flooded).
export function growsTonight(plot) {
  return plot.moisture === 'wet';
}
