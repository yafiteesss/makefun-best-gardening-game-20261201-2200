// Sunpetal Acres — the scene: sky, grass, the twelve beds, the pond, and the
// gardener standing at the plot under the cursor with the selected tool in hand.
// The HUD (top bar, calendar, inventories, toolbar) lives in panels.js.

import { GRID, LAYOUT, cropById, seasonOf, stageOf } from './config.js';
import { drawCrop, drawGardener, plotJitter, roundRect } from './crops.js';
import {
  drawCalendar,
  drawHarvest,
  drawHelp,
  drawSeeds,
  drawSummary,
  drawTitle,
  drawToast,
  drawToolbar,
  drawTopBar,
} from './panels.js';
import { plotRect } from './state.js';

function drawSky(ctx, state, time) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Sun.
  ctx.fillStyle = 'rgba(255,214,64,0.95)';
  ctx.beginPath();
  ctx.arc(1210, 92, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,64,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1210, 92, 38, 0, Math.PI * 2);
  ctx.stroke();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 6 + i * 430) % 1500) - 120;
    const cy = 70 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rain streaks on a rainy day.
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(90,140,200,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const rx = (i * 97 + time * 160) % 1280;
      const ry = (i * 61 + time * 420) % 720;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
}

function drawGrass(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = season.grass;
  roundRect(ctx, LAYOUT.garden.x, LAYOUT.garden.y, LAYOUT.garden.w, LAYOUT.garden.h, 14);
  ctx.fill();
  // Grass tufts, deterministic per cell so the lawn does not shimmer between frames.
  ctx.fillStyle = season.grassDark;
  for (let gx = 0; gx < 22; gx += 1) {
    for (let gy = 0; gy < 14; gy += 1) {
      if ((gx * 7 + gy * 13) % 5 !== 0) continue;
      const x = LAYOUT.garden.x + 14 + gx * 38;
      const y = LAYOUT.garden.y + 14 + gy * 38;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y - 7);
      ctx.lineTo(x + 6, y);
      ctx.fill();
    }
  }
  if (season.id === 'winter') {
    // Snow dusting on the lawn.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 60; i += 1) {
      const sx = LAYOUT.garden.x + ((i * 53) % LAYOUT.garden.w);
      const sy = LAYOUT.garden.y + ((i * 97) % LAYOUT.garden.h);
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBed(ctx, state, col, row, time) {
  const plot = state.plots[row * 4 + col];
  const r = plotRect(col, row);
  const season = seasonOf(state);
  const hovered = state.hover && state.hover.col === col && state.hover.row === row;
  const cursorHere = state.cursor.col === col && state.cursor.row === row;

  // Bed frame.
  ctx.fillStyle = hovered || cursorHere ? '#a9713f' : '#7a5230';
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = plot.tilled ? season.soil : '#6f8f4e';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();

  if (plot.tilled) {
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      const fy = r.y + (r.h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    // Moisture: dark damp soil vs pale dry soil with cracks.
    if (plot.moisture > 0.5) {
      ctx.fillStyle = 'rgba(40,25,10,0.25)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 6);
      ctx.fill();
    } else if (plot.moisture <= 0.25) {
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r.x + 30, r.y + 20);
      ctx.lineTo(r.x + 44, r.y + 34);
      ctx.lineTo(r.x + 38, r.y + 50);
      ctx.moveTo(r.x + 130, r.y + 90);
      ctx.lineTo(r.x + 148, r.y + 104);
      ctx.stroke();
    }
  } else {
    // Untilled grass tufts on the bed.
    ctx.fillStyle = '#5da854';
    for (let i = 0; i < 5; i += 1) {
      const tx = r.x + 24 + i * 34;
      ctx.beginPath();
      ctx.moveTo(tx, r.y + r.h - 18);
      ctx.lineTo(tx + 4, r.y + r.h - 34);
      ctx.lineTo(tx + 8, r.y + r.h - 18);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'italic 13px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('untilled — hoe it!', r.x + r.w / 2, r.y + 26);
  }

  if (plot.crop) {
    const crop = cropById(plot.crop.id);
    const jitter = plotJitter(col, row);
    const cx = r.x + r.w / 2;
    const base = r.y + r.h - 34;
    if (plot.withered) {
      // Withered: grey, drooping stems.
      ctx.strokeStyle = '#8a7d63';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, base);
      ctx.quadraticCurveTo(cx - 12, base - 20, cx - 22, base - 8);
      ctx.moveTo(cx, base);
      ctx.quadraticCurveTo(cx + 10, base - 24, cx + 20, base - 10);
      ctx.stroke();
      ctx.fillStyle = '#b0a892';
      ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('withered', cx, r.y + 24);
    } else {
      drawCrop(ctx, crop, plot.crop.growth, cx, base, 1.05, time, jitter);
      // Growth-stage pips, so the stage reads even shrunk to a thumbnail.
      const stage = stageOf(plot.crop.growth);
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = i <= stage ? '#ffb703' : 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(r.x + 18 + i * 13, r.y + r.h - 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (stage === 4) {
        ctx.font = 'bold 13px Trebuchet MS, Verdana, sans-serif';
        ctx.textAlign = 'right';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.strokeText('READY!', r.x + r.w - 10, r.y + 22);
        ctx.fillStyle = '#ffd94d';
        ctx.fillText('READY!', r.x + r.w - 10, r.y + 22);
      }
      // Water drop when the bed is thirsty.
      if (plot.moisture <= 0.25 && !plot.withered) {
        ctx.fillStyle = '#5aaaff';
        ctx.font = '15px Trebuchet MS, Verdana, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('💧', r.x + 8, r.y + 24);
      }
    }
  }

  if (hovered || cursorHere) {
    ctx.strokeStyle = hovered ? '#ffffff' : '#ffb703';
    ctx.lineWidth = hovered ? 3 : 2;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.stroke();
  }
}

function drawPond(ctx, state, time) {
  const r = LAYOUT.pond;
  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  grad.addColorStop(0, '#7cc4e8');
  grad.addColorStop(1, '#3a86c8');
  ctx.fillStyle = grad;
  roundRect(ctx, r.x, r.y, r.w, r.h, 30);
  ctx.fill();
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ripples, kept low so they never cross the pond's text.
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    const ph = (time * 0.5 + i / 3) % 1;
    ctx.beginPath();
    ctx.ellipse(r.x + 70 + i * 40, r.y + 50, 6 + ph * 16, 3 + ph * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('💧 Pond — click to refill the can', r.x + 14, r.y + 16);
  ctx.font = '12px Trebuchet MS, Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(state.water >= state.waterMax ? 'Your can is full.' : `Your can: ${state.water}/${state.waterMax}`, r.x + 14, r.y + 40);
}

function drawGardenerAtCursor(ctx, state, time) {
  // Stand at the bottom edge of the hovered plot (or the keyboard cursor's plot),
  // tool in hand — the watering can, tilted, droplets and all, when it is selected.
  const target = state.hover ?? state.cursor;
  const r = plotRect(target.col, target.row);
  const x = r.x + r.w / 2 + 62;
  const y = r.y + r.h - 6;
  const pouring = state.tool === 'can' && state.hover !== null;
  drawGardener(ctx, x, y, 1, state.tool, time, pouring);
  // Name tag.
  ctx.fillStyle = 'rgba(46,42,36,0.8)';
  roundRect(ctx, x - 34, y + 4, 68, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 11px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('You', x, y + 14);
}

/** Draw one frame of the whole game. */
export function draw(ctx, state) {
  const time = state.time;
  drawSky(ctx, state, time);
  drawGrass(ctx, state);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) drawBed(ctx, state, col, row, time);
  }
  drawPond(ctx, state, time);
  drawGardenerAtCursor(ctx, state, time);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawSeeds(ctx, state);
  drawHarvest(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
  if (!state.started) drawTitle(ctx, state);
  else if (state.showHelp) drawHelp(ctx, state);
  else if (state.showSummary) drawSummary(ctx, state);
}
