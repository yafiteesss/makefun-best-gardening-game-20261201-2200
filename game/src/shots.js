// Sunpetal Acres — the screenshot scenes behind ?shot=spring|summer|autumn|winter.
// Each one sets a real game state (no fake pixels: the beds, the inventories and
// the calendar are the game's own state, drawn by the same renderer a player
// sees), with crops at several growth stages, the watering can in hand, a stocked
// seed pouch, a harvest basket, and the season's calendar on screen.

import { CROPS } from './config.js';
import { emptyPlot } from './state.js';

function setPlot(state, col, row, patch) {
  const plot = state.plots[row * 4 + col];
  Object.assign(plot, emptyPlot(), patch);
}

function plantIn(state, col, row, cropId, growth, moisture = 0.8) {
  setPlot(state, col, row, {
    tilled: true,
    moisture,
    crop: { id: cropId, growth, wateredToday: true },
  });
}

function tillEmpty(state, col, row, moisture = 0.6) {
  setPlot(state, col, row, { tilled: true, moisture });
}

/**
 * Stage `name` (spring, summer, autumn, winter; anything else is spring) into
 * `state` and return the screen the game should show (always the garden itself).
 */
export function stageShot(name, state) {
  // Reset the garden to a clean slate, then lay out the scene.
  for (let i = 0; i < state.plots.length; i += 1) state.plots[i] = emptyPlot();
  for (const c of CROPS) {
    state.seeds[c.id] = 0;
    state.harvest[c.id] = 0;
  }
  state.started = true;
  state.showHelp = false;
  state.showSummary = null;
  state.tool = 'can';
  state.water = 8;
  state.cursor = { col: 1, row: 1 };
  state.hover = { col: 1, row: 1 };
  state.time = 12.3;

  if (name === 'summer') {
    state.year = 1;
    state.seasonIdx = 1;
    state.day = 6;
    state.weather = 'sunny';
    state.coins = 214;
    state.earnedThisSeason = 96;
    state.totalEarned = 218;
    state.totalHarvested = 11;
    plantIn(state, 0, 0, 'tomato', 1.0);
    plantIn(state, 1, 0, 'tomato', 0.72);
    plantIn(state, 2, 0, 'sunflower', 0.9);
    plantIn(state, 3, 0, 'sunflower', 0.45);
    plantIn(state, 0, 1, 'lettuce', 1.0);
    plantIn(state, 1, 1, 'tomato', 0.3);
    plantIn(state, 2, 1, 'radish', 0.12);
    plantIn(state, 3, 1, 'sunflower', 1.0);
    plantIn(state, 0, 2, 'lettuce', 0.55);
    plantIn(state, 1, 2, 'tomato', 0.98);
    tillEmpty(state, 2, 2, 0.2);
    plantIn(state, 3, 2, 'radish', 0.8, 0.3);
    state.seeds = { radish: 5, lettuce: 4, tomato: 3, kale: 1, sunflower: 2, pumpkin: 2 };
    state.harvest = { radish: 2, lettuce: 3, tomato: 1, kale: 0, sunflower: 0, pumpkin: 0 };
    state.selectedCrop = 'tomato';
    return 'garden';
  }

  if (name === 'autumn') {
    state.year = 1;
    state.seasonIdx = 2;
    state.day = 8;
    state.weather = 'cloudy';
    state.coins = 342;
    state.earnedThisSeason = 187;
    state.totalEarned = 401;
    state.totalHarvested = 19;
    plantIn(state, 0, 0, 'pumpkin', 1.0);
    plantIn(state, 1, 0, 'pumpkin', 0.78);
    plantIn(state, 2, 0, 'sunflower', 1.0);
    plantIn(state, 3, 0, 'pumpkin', 0.4);
    plantIn(state, 0, 1, 'radish', 1.0);
    plantIn(state, 1, 1, 'pumpkin', 0.92);
    plantIn(state, 2, 1, 'lettuce', 0.2);
    plantIn(state, 3, 1, 'sunflower', 0.62);
    plantIn(state, 0, 2, 'radish', 0.5);
    plantIn(state, 1, 2, 'pumpkin', 1.0);
    tillEmpty(state, 2, 2, 0.15);
    plantIn(state, 3, 2, 'radish', 0.06, 0.35);
    state.seeds = { radish: 6, lettuce: 2, tomato: 1, kale: 3, sunflower: 1, pumpkin: 2 };
    state.harvest = { radish: 4, lettuce: 1, tomato: 2, kale: 0, sunflower: 2, pumpkin: 1 };
    state.selectedCrop = 'pumpkin';
    return 'garden';
  }

  if (name === 'winter') {
    state.year = 1;
    state.seasonIdx = 3;
    state.day = 3;
    state.weather = 'sunny';
    state.coins = 268;
    state.earnedThisSeason = 54;
    state.totalEarned = 512;
    state.totalHarvested = 26;
    plantIn(state, 0, 0, 'kale', 1.0);
    plantIn(state, 1, 0, 'kale', 0.7);
    plantIn(state, 2, 0, 'kale', 0.35);
    plantIn(state, 3, 0, 'kale', 0.08);
    plantIn(state, 0, 1, 'kale', 0.95);
    plantIn(state, 1, 1, 'radish', 0.5, 0.3);
    tillEmpty(state, 2, 1, 0.2);
    plantIn(state, 3, 1, 'kale', 0.6);
    plantIn(state, 0, 2, 'kale', 0.22);
    plantIn(state, 1, 2, 'kale', 1.0);
    setPlot(state, 2, 2, { tilled: true, moisture: 0.1 });
    plantIn(state, 3, 2, 'kale', 0.45, 0.25);
    state.seeds = { radish: 3, lettuce: 1, tomato: 0, kale: 5, sunflower: 0, pumpkin: 1 };
    state.harvest = { radish: 1, lettuce: 0, tomato: 0, kale: 4, sunflower: 1, pumpkin: 2 };
    state.selectedCrop = 'kale';
    return 'garden';
  }

  // spring (the cover): Spring Day 4, the garden in full swing.
  state.year = 1;
  state.seasonIdx = 0;
  state.day = 4;
  state.weather = 'sunny';
  state.coins = 132;
  state.earnedThisSeason = 62;
  state.totalEarned = 96;
  state.totalHarvested = 6;
  plantIn(state, 0, 0, 'radish', 1.0);
  plantIn(state, 1, 0, 'lettuce', 0.68);
  plantIn(state, 2, 0, 'radish', 0.3);
  plantIn(state, 3, 0, 'tomato', 0.12);
  plantIn(state, 0, 1, 'lettuce', 1.0);
  plantIn(state, 1, 1, 'tomato', 0.55);
  plantIn(state, 2, 1, 'lettuce', 0.38);
  plantIn(state, 3, 1, 'radish', 0.85, 0.3);
  plantIn(state, 0, 2, 'tomato', 0.9);
  plantIn(state, 1, 2, 'radish', 0.06);
  tillEmpty(state, 2, 2, 0.25);
  plantIn(state, 3, 2, 'lettuce', 0.72);
  state.seeds = { radish: 4, lettuce: 3, tomato: 2, kale: 2, sunflower: 2, pumpkin: 1 };
  state.harvest = { radish: 3, lettuce: 2, tomato: 0, kale: 0, sunflower: 0, pumpkin: 0 };
  state.selectedCrop = 'radish';
  return 'garden';
}
