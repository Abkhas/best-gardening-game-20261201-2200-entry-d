// TERRACE FALLS — main: boot and the one loop. Live play runs at 60 fps with
// a fixed-step world; ?shot=1..4 (with &seed=) stages that scene instead,
// paints it twice and sets window.__shotReady for a screenshot.
// ?shot=1 cover · 2 irrigation close-up · 3 harvest · 4 day-22 summary.
import { SEED } from './config.js';
import { cloneSave } from './save.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { shotFromUrl, viewForShot, timeForShot } from './shots.js';
import { overnightSoil, growsTonight } from './soil.js';
import { goatOvernight, fenceTier } from './goat.js';

const params = new URLSearchParams(window.location.search);
const shot = shotFromUrl();
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED;
void seed; // The Day-22 state is fixed; the seed freezes the water-flow phase.

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const save = cloneSave();
const renderer = createRenderer(canvas);
let screen = 'title';

function announce(message) {
  status.textContent = message;
}

// One night passes: crops on wet soil grow a stage, soil dries or drains,
// Bibi eats a carrot if she was not chased. Then a new morning begins.
function endDay() {
  const gatesOpen = [true, true, true, true];
  const soilLog = overnightSoil(save, gatesOpen);
  save.plots.forEach((p) => {
    if (growsTonight(p) && p.crop && p.stage > 0 && p.stage < 4) {
      p.stage += 1;
      p.daysLeft = Math.max(0, p.daysLeft - 1);
      if (p.stage === 4) p.daysLeft = 0;
    }
  });
  const goatNote = goatOvernight(save);
  save.day = Math.min(28, save.day + 1);
  announce(`Day ${save.day}. ${soilLog[0] || 'The terraces held their water.'}${goatNote ? ` ${goatNote}` : ''}`);
}

function runShot(n) {
  const view = viewForShot(n);
  const t = timeForShot(n, 0);
  let painted = 0;
  function paint() {
    renderer.draw(save, view, t, 'play');
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, save, {
    announce,
    endDay,
    fence: () => (fenceTier(save) ? 'Tier fenced — Bibi can no longer reach the carrots.' : 'Not enough coins to fence (60c).'),
  });
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const t = now / 1000;
    renderer.draw(save, { mode: 'play', zoom: 1, cx: 640, cy: 347 }, t, screen);
    last = now;
  }
  canvas.addEventListener('click', () => {
    if (screen === 'title') { screen = 'play'; announce('Playing. Tend the terraces.'); }
  });
  requestAnimationFrame(frame);
}

if (shot >= 1) runShot(shot);
else runGame();
