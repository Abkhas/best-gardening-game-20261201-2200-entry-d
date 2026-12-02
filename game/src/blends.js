// TERRACE FALLS — blends: terrace blends are born when two crops grow side
// by side on the same tier. Two of six are found; the log on the right panel
// names them with a star, and the Blend Book in the shop lists the rest as
// undiscovered silhouettes. Finding all six is the season-long arc.
export const ALL_BLENDS = [
  { name: 'Sun-Tea', parents: 'tea + sunflower', found: true },
  { name: 'Ricewine Melon', parents: 'rice + pumpkin', found: true },
  { name: 'Ember Tomato', parents: 'tomato + pumpkin', found: false },
  { name: 'Honey Carrot', parents: 'carrot + sunflower', found: false },
  { name: 'Berry Rice', parents: 'strawberry + rice', found: false },
  { name: 'Storm Tea', parents: 'tea + rice', found: false },
];
export function foundBlends() {
  return ALL_BLENDS.filter((b) => b.found);
}
export function blendCountText(save) {
  return `${save.blendsFound}/${save.blendsTotal} blends`;
}
// Two neighbouring plots on one tier with the right pair of crops discover a blend.
export function checkBlend(save, a, b) {
  const pair = [save.plots[a]?.crop, save.plots[b]?.crop].sort().join('+');
  const hit = ALL_BLENDS.find((blend) => {
    const want = blend.parents.split(' + ').sort().join('+');
    return want === pair && !blend.found;
  });
  if (hit) {
    hit.found = true;
    save.blendsFound += 1;
    save.blends.push({ name: hit.name, parents: hit.parents });
    return hit.name;
  }
  return null;
}
