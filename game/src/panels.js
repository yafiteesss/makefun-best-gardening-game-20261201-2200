// Sunpetal Acres — the HUD: top bar, season calendar, seed shop, harvest basket,
// toolbar and overlays. It also owns the hit rectangles input.js uses, so the thing
// you see is the thing you click.

import {
  CROPS,
  LAYOUT,
  SEASONS,
  TOOLS,
  WEATHER,
  cropById,
  salePrice,
  seasonOf,
} from './config.js';
import { drawWateringCan, roundRect } from './crops.js';
import { harvestTotal, levelOf, seasonGoal, seedsTotal } from './state.js';

const FONT = 'Trebuchet MS, Verdana, sans-serif';
const INK = '#2e2a24';
const PANEL = 'rgba(255,251,240,0.96)';
const PANEL_EDGE = '#d8c9a8';

// ---- hit rectangles (shared with input.js) ---------------------------------

export function toolButtonRect(i) {
  const w = 132;
  const gap = 10;
  return { x: LAYOUT.toolbar.x + 14 + i * (w + gap), y: LAYOUT.toolbar.y + 8, w, h: 44 };
}

export function endDayRect() {
  return { x: LAYOUT.toolbar.x + LAYOUT.toolbar.w - 214, y: LAYOUT.toolbar.y + 8, w: 200, h: 44 };
}

export function seedRowRect(i) {
  return { x: LAYOUT.seeds.x + 10, y: LAYOUT.seeds.y + 34 + i * 26, w: LAYOUT.seeds.w - 20, h: 24 };
}

export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 56, y: r.y + 2, w: 52, h: 20 };
}

export function sellButtonRect() {
  return { x: LAYOUT.harvest.x + 10, y: LAYOUT.harvest.y + LAYOUT.harvest.h - 38, w: LAYOUT.harvest.w - 20, h: 30 };
}

export function pondRect() {
  return LAYOUT.pond;
}

export function topButtonRect(kind) {
  // kind: 'help' | 'mute' — top-right corner buttons.
  const x = kind === 'help' ? 1280 - 96 : 1280 - 52;
  return { x, y: 10, w: 36, h: 36 };
}

export function continueRect() {
  return { x: 1280 / 2 - 90, y: 430, w: 180, h: 44 };
}

export function pointIn(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// ---- small drawing helpers -------------------------------------------------

function panel(ctx, r, title) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = INK;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, r.x + 12, r.y + 21);
  }
}

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ---- top bar ----------------------------------------------------------------

export function drawTopBar(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = 'rgba(46,42,36,0.88)';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#fff8e7';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('☀ Sunpetal Acres', 18, 29);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`Year ${state.year} · Level ${levelOf(state)}`, 250, 30);

  // Coins.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(420, 28, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.font = 'bold 12px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('¢', 420, 29);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 20px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 438, 29);

  // Season + day + weather.
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${season.name} · Day ${state.day}/${season.days}  ${WEATHER[state.weather].icon} ${WEATHER[state.weather].label}`,
    700, 24,
  );

  // Season goal progress.
  const goal = seasonGoal(state);
  const done = Math.min(1, state.earnedThisSeason / goal);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`Season goal: earn ${goal}c  (${state.earnedThisSeason}/${goal})`, 700, 42);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 560, 50, 280, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = done >= 1 ? '#7ed957' : '#ffb703';
  roundRect(ctx, 560, 50, 280 * done, 5, 2.5);
  ctx.fill();

  // Help / mute buttons.
  for (const kind of ['help', 'mute']) {
    const r = topButtonRect(kind);
    pill(ctx, r.x, r.y, r.w, r.h, 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0.35)');
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 18px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(kind === 'help' ? '?' : state.muted ? '🔇' : '🔊', r.x + 18, r.y + 19);
  }
}

// ---- calendar ---------------------------------------------------------------

export function drawCalendar(ctx, state) {
  const r = LAYOUT.calendar;
  const season = seasonOf(state);
  panel(ctx, r, `📅 ${season.name} — Year ${state.year}`);
  // Season dots with labels: one dot per season, the current one filled with the
  // season's colour, so the year's shape reads at a glance.
  SEASONS.forEach((s, i) => {
    const cx = r.x + 42 + i * 88;
    ctx.fillStyle = i === state.seasonIdx ? s.accent : 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.arc(cx, r.y + 36, 7, 0, Math.PI * 2);
    ctx.fill();
    if (i === state.seasonIdx) {
      ctx.strokeStyle = '#2e2a24';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = i === state.seasonIdx ? INK : '#8a7d63';
    ctx.font = `${i === state.seasonIdx ? 'bold ' : ''}11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.name, cx, r.y + 52);
  });
  // 10 day cells, 5 per row.
  for (let d = 1; d <= season.days; d += 1) {
    const col = (d - 1) % 5;
    const row = Math.floor((d - 1) / 5);
    const cw = 62;
    const ch = 44;
    const x = r.x + 12 + col * (cw + 6);
    const y = r.y + 60 + row * (ch + 6);
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? season.accent : isPast ? '#e6dcc3' : '#fff';
    roundRect(ctx, x, y, cw, ch, 8);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#2e2a24' : '#d8c9a8';
    ctx.lineWidth = isToday ? 2.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = isToday ? '#fff' : INK;
    ctx.font = `bold ${isToday ? 17 : 15}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isPast ? `✓${d}` : `${d}`, x + cw / 2, y + ch / 2 + 1);
  }
  ctx.fillStyle = '#6b5d43';
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Water carries over: a bed watered today stays damp tomorrow.', r.x + 12, r.y + r.h - 10);
}

// ---- seed shop / inventory --------------------------------------------------

export function drawSeeds(ctx, state) {
  const r = LAYOUT.seeds;
  panel(ctx, r, `🌱 Seed Pouch & Shop  (${seedsTotal(state)} seeds)`);
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = state.selectedCrop === crop.id;
    if (selected) {
      ctx.fillStyle = 'rgba(255,183,3,0.22)';
      roundRect(ctx, row.x, row.y, row.w, row.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(row.x + 12, row.y + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `${selected ? 'bold ' : ''}13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${crop.name} · ${crop.days}d`, row.x + 26, row.y + 13);
    const inSeason = crop.seasons.includes(seasonOf(state).id);
    if (inSeason) {
      ctx.fillStyle = '#2f7d3a';
      ctx.font = 'bold 11px ' + FONT;
      ctx.fillText('★ in season', row.x + 168, row.y + 13);
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[crop.id]}`, row.x + row.w - 62, row.y + 13);
    const buy = seedBuyRect(i);
    const afford = state.coins >= crop.seedCost;
    ctx.fillStyle = afford ? '#2f7d3a' : '#b0a892';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`+ ${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + 11);
  });
}

// ---- harvest basket ----------------------------------------------------------

export function drawHarvest(ctx, state) {
  const r = LAYOUT.harvest;
  panel(ctx, r, `🧺 Harvest Basket  (${harvestTotal(state)} picked)`);
  const season = seasonOf(state);
  let total = 0;
  let shown = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n <= 0) continue;
    const y = r.y + 40 + shown * 20;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 20, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '13px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const price = salePrice(crop, season.id);
    ctx.fillText(`${crop.name} ×${n}  —  ${price}c each`, r.x + 34, y);
    ctx.textAlign = 'right';
    ctx.fillText(`${n * price}c`, r.x + r.w - 14, y);
    total += n * price;
    shown += 1;
  }
  if (shown === 0) {
    ctx.fillStyle = '#8a7d63';
    ctx.font = 'italic 13px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText('Nothing picked yet — harvest a ripe crop,', r.x + 12, r.y + 52);
    ctx.fillText('then sell it here for coins.', r.x + 12, r.y + 72);
  }
  const sell = sellButtonRect();
  const hasAny = harvestTotal(state) > 0;
  ctx.fillStyle = hasAny ? '#e36414' : '#b0a892';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(hasAny ? `Sell harvest — ${total} coins` : 'Sell harvest', sell.x + sell.w / 2, sell.y + 20);
}

// ---- toolbar -----------------------------------------------------------------

export function drawToolbar(ctx, state) {
  const bar = LAYOUT.toolbar;
  ctx.fillStyle = 'rgba(46,42,36,0.88)';
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffb703' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Icon.
    ctx.save();
    ctx.translate(r.x + 24, r.y + 22);
    if (tool.id === 'can') drawWateringCan(ctx, 0, 0, 0.8, false);
    else if (tool.id === 'hoe' || tool.id === 'shovel') {
      ctx.strokeStyle = '#e8dcc3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, 10);
      ctx.lineTo(8, -10);
      ctx.stroke();
      ctx.fillStyle = '#cfd6dd';
      ctx.beginPath();
      if (tool.id === 'hoe') ctx.rect(6, -14, 12, 6);
      else ctx.ellipse(10, -12, 4, 7, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (tool.id === 'seeds') {
      ctx.fillStyle = '#8fce62';
      ctx.beginPath();
      ctx.arc(-4, -4, 6, 0, Math.PI * 2);
      ctx.arc(5, 3, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#d94f5c';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f9e4d';
      ctx.beginPath();
      ctx.ellipse(0, -10, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = selected ? '#2e2a24' : '#fff8e7';
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tool.name, r.x + 46, r.y + 16);
    ctx.fillStyle = selected ? '#5d4a12' : '#cbbd9a';
    ctx.font = `11px ${FONT}`;
    ctx.fillText(`[${tool.key}] ${tool.id === 'can' ? `water ${state.water}/${state.waterMax}` : tool.hint}`, r.x + 46, r.y + 33);
    if (tool.id === 'can') {
      // Water gauge under the button.
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      roundRect(ctx, r.x + 8, r.y + r.h - 6, r.w - 16, 4, 2);
      ctx.fill();
      ctx.fillStyle = '#5aaaff';
      roundRect(ctx, r.x + 8, r.y + r.h - 6, (r.w - 16) * (state.water / state.waterMax), 4, 2);
      ctx.fill();
    }
  });
  // End Day button.
  const end = endDayRect();
  ctx.fillStyle = '#2f7d3a';
  roundRect(ctx, end.x, end.y, end.w, end.h, 9);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day  [E]', end.x + end.w / 2, end.y + 23);
}

// ---- overlays ----------------------------------------------------------------

export function drawToast(ctx, state) {
  if (!state.message || state.time > state.messageUntil) return;
  ctx.font = `14px ${FONT}`;
  const w = Math.min(760, ctx.measureText(state.message).width + 36);
  const x = 640 - w / 2;
  const y = 606;
  ctx.fillStyle = 'rgba(46,42,36,0.92)';
  roundRect(ctx, x, y, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, y + 16);
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(30,45,25,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 64px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('☀ Sunpetal Acres', 640, 190);
  ctx.font = '22px ' + FONT;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('A cozy gardening game — plant, water, harvest, and chase the season.', 640, 240);
  ctx.font = '17px ' + FONT;
  ctx.fillStyle = '#fff8e7';
  const lines = [
    '1–5  choose a tool    ·    Click a bed to use it    ·    E  end the day',
    'Crops grow faster watered and in season — check the calendar.',
    'Sell your harvest at the market, buy seeds, and meet the season goal!',
    'Rain waters every bed for free. A dry crop withers after 2 thirsty days.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 30));
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillStyle = '#ffb703';
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click anywhere or press any key to start', 640, 470);
  ctx.globalAlpha = 1;
}

export function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(30,45,25,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PANEL;
  roundRect(ctx, 340, 110, 600, 440, 16);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('How to play', 640, 155);
  ctx.font = '16px ' + FONT;
  ctx.textAlign = 'left';
  const lines = [
    ['Hoe [1]', 'Till an untilled bed so it can hold a seed.'],
    ['Seeds [2]', 'Plant the selected seed (pick it in the seed pouch).'],
    ['Watering Can [3]', 'Water a bed. The can holds 10 — refill at the pond.'],
    ['Harvest [4]', 'Pick a ripe crop into your basket.'],
    ['Shovel [5]', 'Clear a withered crop so the bed can be reused.'],
    ['End Day [E]', 'Crops grow overnight. Watered beds grow 1.5×.'],
    ['Weather', 'Rain waters every bed for free.'],
    ['Seasons', 'Each crop loves some seasons (+40% growth, +50% price)'],
    ['', 'and sulks in others. Watch the calendar!'],
    ['Goal', 'Earn the season goal in coins for a +40 bonus.'],
    ['Move', 'Arrow keys / WASD move the gardener, Space uses the tool.'],
  ];
  lines.forEach(([k, v], i) => {
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText(k, 380, 200 + i * 30);
    ctx.font = '15px ' + FONT;
    ctx.fillText(v, 520, 200 + i * 30);
  });
  ctx.font = 'bold 16px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f7d3a';
  ctx.fillText('Press H or click anywhere to close', 640, 520);
}

export function drawSummary(ctx, state) {
  const s = state.showSummary;
  if (!s) return;
  ctx.fillStyle = 'rgba(30,45,25,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PANEL;
  roundRect(ctx, 440, 180, 400, 250, 16);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 28px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(s.title, 640, 225);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = '#6b5d43';
  ctx.fillText(`${WEATHER[s.weather].icon} ${WEATHER[s.weather].label} today`, 640, 255);
  ctx.font = '16px ' + FONT;
  ctx.fillStyle = INK;
  s.lines.forEach((line, i) => ctx.fillText(`• ${line}`, 640, 292 + i * 26));
  if (s.lines.length === 0) ctx.fillText('A quiet night in the garden.', 640, 292);
  const btn = continueRect();
  ctx.fillStyle = '#2f7d3a';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px ' + FONT;
  ctx.fillText('Continue', 640, btn.y + 23);
}
