// TERRACE FALLS — shots: the four ?shot= camera presets, one fixed seed.
// Same save state, same seed, same frozen clock in every shot, so the
// numbers and the garden agree across the whole contact sheet.
export const SHOT_TIMES = { 1: 6.0, 2: 9.5, 3: 12.0, 4: 15.0 };
// Camera: zoom + centre in garden pixels (garden spans x 148..1132, y 46..648).
export const SHOT_PRESETS = {
  1: { mode: 'cover', zoom: 1.0, cx: 640, cy: 347 },
  2: { mode: 'irrigation', zoom: 1.7, cx: 620, cy: 400 },
  3: { mode: 'harvest', zoom: 1.3, cx: 640, cy: 520 },
  4: { mode: 'proof', zoom: 1.0, cx: 640, cy: 347 },
};
export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const n = parseInt(q.get('shot') || '0', 10);
  if (n >= 1 && n <= 4) return n;
  return 0;
}
export function viewForShot(n) {
  if (n >= 1 && n <= 4) return { ...SHOT_PRESETS[n] };
  return { mode: 'play', zoom: 1.0, cx: 640, cy: 347 };
}
export function timeForShot(n, liveNow) {
  if (n >= 1 && n <= 4) return SHOT_TIMES[n];
  return liveNow;
}
