// Sunpetal Acres — shared constants: canvas size, layout, crops, seasons, tools.
// Every number the simulation and the renderer agree on lives here, so a screenshot
// staged by shots.js and a real play session draw the same garden.

export const VIEW = { width: 1280, height: 720 };

// Garden grid: 4 columns x 3 rows of beds.
export const GRID = {
  cols: 4,
  rows: 3,
  x: 28,
  y: 92,
  plotW: 196,
  plotH: 146,
  gapX: 14,
  gapY: 14,
};

// Layout rectangles, shared by the renderer (draw) and the input handler (hit tests).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  garden: { x: 16, y: 80, w: 868, h: 556 },
  pond: { x: 28, y: 560, w: 220, h: 64 },
  sidebar: { x: 900, y: 80, w: 364, h: 556 },
  calendar: { x: 900, y: 80, w: 364, h: 168 },
  seeds: { x: 900, y: 260, w: 364, h: 196 },
  harvest: { x: 900, y: 468, w: 364, h: 168 },
  toolbar: { x: 16, y: 648, w: 1248, h: 60 },
};

export const SEASONS = [
  {
    id: 'spring',
    name: 'Spring',
    days: 10,
    sky: ['#bfe8ff', '#e8f7d9'],
    grass: '#7cc46a',
    grassDark: '#5da854',
    soil: '#8a5a33',
    accent: '#ff8fb3',
    goal: 120,
  },
  {
    id: 'summer',
    name: 'Summer',
    days: 10,
    sky: ['#9fdcff', '#fff3c4'],
    grass: '#69b455',
    grassDark: '#4f9a44',
    soil: '#7d5028',
    accent: '#ffb703',
    goal: 180,
  },
  {
    id: 'autumn',
    name: 'Autumn',
    days: 10,
    sky: ['#ffd9a0', '#ffe9c9'],
    grass: '#a8a04e',
    grassDark: '#8a8140',
    soil: '#6e4522',
    accent: '#e36414',
    goal: 240,
  },
  {
    id: 'winter',
    name: 'Winter',
    days: 10,
    sky: ['#cdd9e8', '#eef3f8'],
    grass: '#cfe0d8',
    grassDark: '#aec6bb',
    soil: '#5d4630',
    accent: '#7fb3d5',
    goal: 300,
  },
];

// Crops: days to mature, seed price, sale price, seasons they love, and their colours.
// Growth is a 0..1 progress; the renderer turns it into 5 visible stages.
export const CROPS = [
  {
    id: 'radish',
    name: 'Crimson Radish',
    short: 'Radish',
    days: 2,
    seedCost: 4,
    sell: 9,
    seasons: ['spring', 'autumn'],
    leaf: '#3f9e4d',
    fruit: '#d94f5c',
    stem: '#2f7d3a',
    blurb: 'Fast and forgiving. Ready in 2 days.',
  },
  {
    id: 'lettuce',
    name: 'Moonlettuce',
    short: 'Lettuce',
    days: 3,
    seedCost: 6,
    sell: 14,
    seasons: ['spring', 'summer'],
    leaf: '#8fce62',
    fruit: '#c9e89a',
    stem: '#5da854',
    blurb: 'Leafy and quick. Ready in 3 days.',
  },
  {
    id: 'tomato',
    name: 'Sun Tomato',
    short: 'Tomato',
    days: 4,
    seedCost: 10,
    sell: 26,
    seasons: ['summer'],
    leaf: '#3f9e4d',
    fruit: '#e63946',
    stem: '#2f7d3a',
    blurb: 'Loves the summer sun. Ready in 4 days.',
  },
  {
    id: 'kale',
    name: 'Frost Kale',
    short: 'Kale',
    days: 4,
    seedCost: 8,
    sell: 20,
    seasons: ['winter'],
    leaf: '#4c956c',
    fruit: '#a7d7b5',
    stem: '#386641',
    blurb: 'Thrives in the cold. Ready in 4 days.',
  },
  {
    id: 'sunflower',
    name: 'Golden Sunflower',
    short: 'Sunflower',
    days: 5,
    seedCost: 14,
    sell: 38,
    seasons: ['summer', 'autumn'],
    leaf: '#3f9e4d',
    fruit: '#ffb703',
    stem: '#2f7d3a',
    blurb: 'Tall and proud. Ready in 5 days.',
  },
  {
    id: 'pumpkin',
    name: 'Ember Pumpkin',
    short: 'Pumpkin',
    days: 6,
    seedCost: 18,
    sell: 55,
    seasons: ['autumn'],
    leaf: '#3f9e4d',
    fruit: '#e36414',
    stem: '#2f7d3a',
    blurb: 'Slow, heavy, worth it. Ready in 6 days.',
  },
];

export const cropById = (id) => CROPS.find((c) => c.id === id) ?? null;

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till the soil' },
  { id: 'seeds', name: 'Seeds', key: '2', hint: 'Plant a seed' },
  { id: 'can', name: 'Watering Can', key: '3', hint: 'Water a bed (refill at the pond)' },
  { id: 'harvest', name: 'Harvest', key: '4', hint: 'Pick ripe crop' },
  { id: 'shovel', name: 'Shovel', key: '5', hint: 'Clear withered' },
];

export const WATER_MAX = 10;
export const START_COINS = 60;
export const WEATHER = {
  sunny: { label: 'Sunny', icon: '☀', weight: 0.6 },
  cloudy: { label: 'Cloudy', icon: '☁', weight: 0.25 },
  rainy: { label: 'Rainy', icon: '🌧', weight: 0.15 },
};

// Growth stage boundaries over progress 0..1: seed, sprout, young, growing, ready.
export function stageOf(progress) {
  if (progress < 0.05) return 0;
  if (progress < 0.35) return 1;
  if (progress < 0.65) return 2;
  if (progress < 0.95) return 3;
  return 4;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIdx];
}

export function seasonName(state) {
  return seasonOf(state).name;
}

// 1.4x in a loved season, 0.65x out of season, 1x when the crop has no preference
// (every crop here names at least one season, so this is a real choice).
export function seasonFactor(crop, seasonId) {
  return crop.seasons.includes(seasonId) ? 1.4 : 0.65;
}

// Sale price: base, +50% in a loved season (the market wants what is in season).
export function salePrice(crop, seasonId) {
  return crop.seasons.includes(seasonId) ? Math.round(crop.sell * 1.5) : crop.sell;
}
