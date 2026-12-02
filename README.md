# Terrace Falls — a hillside garden above the valley river

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-d/rank.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-d/reward.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)

Entry for the make.fun bounty **best-gardening-game-20261201-2200** — "Make the best gardening game". A complete 2D gardening game that plays offline in a desktop browser from its own static files, no network requests.

## The game

You tend a terraced hillside garden above a valley river. Four stone tiers step down the slope, linked by water channels and sluice gates — and **water flows downhill**. Open a gate and the tier below drinks; shut it and the tier above dries out. The real choice today (Spring Day 22) is where the water goes:

- **Fast rice** on the wet bottom tier for safe coins, or **slow tea** on the sunny top tier — worth double at the Harvest Festival on Day 25.
- **A storm is coming on Day 25 too**: leave the flood channel open and it drowns the bottom tier; divert it in time and the storm fills every channel free.
- **Bibi the goat** is eating the carrots — chase her off, or fence the tier for 60 coins.

Planting still matters: fast carrots vs slow tomatoes vs festival-priced tea, and terrace blends (tea beside sunflower) birth new crops in the discovery log. Water and soil carry between days: moisture drains overnight, dry plots stall growth, and the season ends on Day 28.

## The save state (same in every screenshot)

Spring Day 22/28 · 3,486 coins · Garden Level 9 · 84 harvests · 16 plots on 4 tiers (13/16 watered) · Festival Basket 214/300 · 2/6 blends found. Seeds: Rice ×6, Tea ×4, Tomato ×5, Carrot ×8, Sunflower ×3, Strawberry ×4, Pumpkin ×2. Basket: Rice ×16, Sunflower ×11, Carrot ×7, Tomato ×6.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome.

- **Click a plot** to use the selected tool; **1–5** select Water / Plant / Harvest / Sluice Key / Fence.
- **G** toggles the nearest sluice gate, **B** chases Bibi the goat, **N** ends the day.
- Screenshots are fixed renders of the game's own code: `?shot=1`, `?shot=2`, `?shot=3`, `?shot=4` (seed 7).

## Structure

- `game/src/config.js` — crops, blends, prices, tiers, palette
- `game/src/save.js` — the shared Day-22 save state
- `game/src/soil.js` — moisture carry-over between days
- `game/src/water.js` — channels, sluice gates, flow downhill
- `game/src/plants.js` — four growth stages, one silhouette per crop
- `game/src/blends.js` — terrace-blend rules and the discovery log
- `game/src/goat.js` — Bibi the goat, the fence, the storm countdown
- `game/src/render.js` — morning light, terraced 3/4 view
- `game/src/hud.js` — inventory, calendar, goal bar, orders and shop panels
- `game/src/input.js` — mouse and keyboard play
- `game/src/shots.js` — `?shot=` camera presets, fixed seed
- `game/src/main.js` — loop and day end
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Runs twice, byte-identical. MIT licensed.
