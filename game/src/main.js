// Sunpetal Acres — bootstrap: build the state, wire input and sound, run the loop.
// ?shot=spring|summer|autumn|winter stages a deterministic screenshot scene;
// ?seed=N picks the world seed (default: the day's date, so every day feels new).

import { VIEW } from './config.js';
import { sfx } from './audio.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { createState } from './state.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isFinite(seedParam)
  ? seedParam
  : (new Date().getFullYear() * 372 + (new Date().getMonth() + 1) * 31 + new Date().getDate()) * 7919;

const state = createState(seed);
window.__game = state;

const shot = params.get('shot');
if (shot) stageShot(shot, state);

attachInput(canvas, state, sfx);
sfx.unlock();

let last = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.time += dt;
  sfx.setMuted(state.muted);
  draw(ctx, state);
  frames += 1;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
