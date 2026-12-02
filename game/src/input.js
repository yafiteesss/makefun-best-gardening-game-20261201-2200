// Sunpetal Acres — mouse and keyboard. Clicks land on the same rectangles the
// panels draw; keys mirror every toolbar action so the game plays without a mouse.

import { CROPS, GRID, LAYOUT, TOOLS, cropById } from './config.js';
import {
  continueRect,
  endDayRect,
  pointIn,
  pondRect,
  seedBuyRect,
  seedRowRect,
  sellButtonRect,
  toolButtonRect,
  topButtonRect,
} from './panels.js';
import { buySeed, endDay, refillCan, sellHarvest, useTool } from './sim.js';
import { plotAt, plotRect, say } from './state.js';

export function plotFromPoint(x, y) {
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      const r = plotRect(col, row);
      if (pointIn(r, x, y)) return { col, row };
    }
  }
  return null;
}

function canvasPos(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

/**
 * Wire the canvas. `sfx` is the sound module's play functions; `onAction` fires
 * after any successful action so main.js can refresh (it is a no-op for the loop,
 * which redraws every frame anyway).
 */
export function attachInput(canvas, state, sfx) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPos(event, canvas);
    state.hover = plotFromPoint(x, y);
    if (state.hover) state.cursor = state.hover;
  });
  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPos(event, canvas);
    if (!state.started) {
      state.started = true;
      sfx.click();
      return;
    }
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    if (state.showSummary) {
      if (pointIn(continueRect(), x, y) || true) state.showSummary = null;
      return;
    }
    handleClick(state, x, y, sfx);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!state.started) {
      state.started = true;
      sfx.click();
      return;
    }
    if (state.showHelp) {
      if (key === 'h' || key === 'escape') state.showHelp = false;
      return;
    }
    if (state.showSummary) {
      state.showSummary = null;
      return;
    }
    if (key === 'h') {
      state.showHelp = true;
      return;
    }
    if (key === 'm') {
      state.muted = !state.muted;
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    if (key === 'e') {
      endDay(state);
      sfx.chime();
      return;
    }
    if (key === 'r') {
      if (refillCan(state)) sfx.water();
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) {
      state.tool = tool.id;
      say(state, `${tool.name} selected — ${tool.hint}.`, 3);
      sfx.click();
      return;
    }
    const moves = {
      arrowleft: [-1, 0], a: [-1, 0],
      arrowright: [1, 0], d: [1, 0],
      arrowup: [0, -1], w: [0, -1],
      arrowdown: [0, 1], s: [0, 1],
    };
    if (moves[key]) {
      event.preventDefault();
      const [dx, dy] = moves[key];
      state.cursor.col = Math.max(0, Math.min(GRID.cols - 1, state.cursor.col + dx));
      state.cursor.row = Math.max(0, Math.min(GRID.rows - 1, state.cursor.row + dy));
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (applyToolAtCursor(state, sfx)) sfxFor(state, sfx);
    }
  });
}

function sfxFor(state, sfx) {
  if (state.tool === 'can') sfx.water();
  else if (state.tool === 'harvest') sfx.harvest();
  else if (state.tool === 'seeds') sfx.plant();
  else sfx.click();
}

function applyToolAtCursor(state, sfx) {
  const ok = useTool(state, state.cursor.col, state.cursor.row);
  if (ok) sfxFor(state, sfx);
  else sfx.error();
  return ok;
}

function handleClick(state, x, y, sfx) {
  // Toolbar tools.
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (pointIn(toolButtonRect(i), x, y)) {
      state.tool = TOOLS[i].id;
      say(state, `${TOOLS[i].name} selected — ${TOOLS[i].hint}.`, 3);
      sfx.click();
      return;
    }
  }
  if (pointIn(endDayRect(), x, y)) {
    endDay(state);
    sfx.chime();
    return;
  }
  if (pointIn(topButtonRect('help'), x, y)) {
    state.showHelp = true;
    sfx.click();
    return;
  }
  if (pointIn(topButtonRect('mute'), x, y)) {
    state.muted = !state.muted;
    say(state, state.muted ? 'Sound off.' : 'Sound on.');
    sfx.click();
    return;
  }
  // Seed pouch: buy button, else select the crop.
  for (let i = 0; i < CROPS.length; i += 1) {
    if (pointIn(seedBuyRect(i), x, y)) {
      if (buySeed(state, CROPS[i].id)) sfx.coin();
      else sfx.error();
      return;
    }
    if (pointIn(seedRowRect(i), x, y)) {
      state.selectedCrop = CROPS[i].id;
      state.tool = 'seeds';
      say(state, `${cropById(CROPS[i].id).name} selected — click a tilled bed to plant.`, 3);
      sfx.click();
      return;
    }
  }
  // Sell the harvest.
  if (pointIn(sellButtonRect(), x, y)) {
    if (sellHarvest(state)) sfx.coin();
    else sfx.error();
    return;
  }
  // The pond refills the can.
  if (pointIn(pondRect(), x, y)) {
    if (refillCan(state)) sfx.water();
    else sfx.error();
    return;
  }
  // A garden bed: use the selected tool there.
  const plot = plotFromPoint(x, y);
  if (plot) {
    state.cursor = plot;
    if (useTool(state, plot.col, plot.row)) sfxFor(state, sfx);
    else sfx.error();
    return;
  }
  void plotAt;
  void LAYOUT;
}
