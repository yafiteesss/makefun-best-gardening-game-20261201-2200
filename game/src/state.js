// Sunpetal Acres — the whole game state in one plain object, and the helpers that
// build a fresh game or reset it. No DOM, no canvas here: sim.js moves it forward,
// render.js draws it, input.js pokes it.

import { CROPS, GRID, SEASONS, START_COINS, WATER_MAX } from './config.js';
import { makeRng } from './random.js';

export function emptyPlot() {
  return { tilled: false, crop: null, moisture: 0, dryDays: 0, withered: false };
}

export function createState(seed) {
  const rng = makeRng(seed);
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) {
    seeds[c.id] = 0;
    harvest[c.id] = 0;
  }
  // A starter seed pouch, so the first minutes are planting, not shopping.
  seeds.radish = 4;
  seeds.lettuce = 3;
  seeds.tomato = 2;
  seeds.kale = 2;
  seeds.sunflower = 2;
  seeds.pumpkin = 1;

  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(emptyPlot());

  return {
    rng,
    seed,
    year: 1,
    seasonIdx: 0,
    day: 1,
    coins: START_COINS,
    earnedThisSeason: 0,
    totalEarned: 0,
    totalHarvested: 0,
    weather: 'sunny',
    plots,
    seeds,
    harvest,
    selectedCrop: 'radish',
    tool: 'can',
    water: 8,
    waterMax: WATER_MAX,
    cursor: { col: 1, row: 1 },
    hover: null,
    message: 'Welcome to Sunpetal Acres! Till a bed, plant a seed, water it.',
    messageUntil: 0,
    goalMet: false,
    goalBonusPaid: false,
    started: false,
    showHelp: false,
    showSummary: null,
    muted: false,
    time: 0,
    dayFlashes: 0,
  };
}

export function seasonGoal(state) {
  return SEASONS[state.seasonIdx].goal;
}

export function levelOf(state) {
  return 1 + Math.floor(state.totalEarned / 250);
}

export function seedsTotal(state) {
  return CROPS.reduce((n, c) => n + state.seeds[c.id], 0);
}

export function harvestTotal(state) {
  return CROPS.reduce((n, c) => n + state.harvest[c.id], 0);
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  return state.plots[row * GRID.cols + col];
}

export function plotRect(col, row) {
  return {
    x: GRID.x + col * (GRID.plotW + GRID.gapX),
    y: GRID.y + row * (GRID.plotH + GRID.gapY),
    w: GRID.plotW,
    h: GRID.plotH,
  };
}

export function say(state, text, seconds = 4) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}
