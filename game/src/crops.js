// Sunpetal Acres — the drawing primitives: every crop at every growth stage, the
// tools, and the gardener. All art is code (no image files, nothing to download),
// so the game stays a handful of static files and the screenshots are renders of
// this code alone.

import { stageOf } from './config.js';

// Deterministic wobble per plot, so two beds of the same crop at the same stage do
// not look cloned. A hash of the plot index, not the clock.
export function plotJitter(col, row) {
  const h = (col * 73 + row * 149) % 97;
  return (h / 97 - 0.5) * 10;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruitCircle(ctx, x, y, r, color, shine = true) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (shine) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw one crop centred at (x, y) — the plant's base sits on y, it grows upward.
 * `s` scales the whole plant; `time` animates a gentle sway.
 */
export function drawCrop(ctx, crop, progress, x, y, s, time, jitter = 0) {
  const stage = stageOf(progress);
  const sway = Math.sin(time * 1.4 + jitter) * (stage >= 2 ? 2.5 : 1);
  ctx.save();
  ctx.translate(x + sway, y);

  if (stage === 0) {
    // Seeds: three tiny dots pressed into the soil.
    ctx.fillStyle = crop.fruit;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(dx * s, -3 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (stage === 1) {
    // Sprout: two small leaves breaking the surface.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -10 * s);
    ctx.stroke();
    leaf(ctx, 0, -10 * s, 13 * s, -0.7, crop.leaf);
    leaf(ctx, 0, -10 * s, 13 * s, 0.7, crop.leaf);
    ctx.restore();
    return;
  }

  if (stage === 2) {
    // Young plant: a short stem with a ring of leaves.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -20 * s);
    ctx.stroke();
    for (const a of [-1.1, -0.45, 0.25, 0.9]) leaf(ctx, 0, -20 * s, 16 * s, a, crop.leaf);
    ctx.restore();
    return;
  }

  // Stages 3 (growing) and 4 (ready) are drawn per crop, bigger when ready.
  const big = stage === 4 ? 1.25 : 1;
  drawMatureCrop(ctx, crop, x, y, s * big, stage, time);
  ctx.restore();
}

function drawMatureCrop(ctx, crop, x, y, s, stage, time) {
  const ready = stage === 4;
  switch (crop.id) {
    case 'radish': {
      // Leafy top with the red root peeking out of the soil.
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -16 * s);
      ctx.stroke();
      for (const a of [-1.2, -0.5, 0.2, 0.9]) leaf(ctx, 0, -16 * s, 20 * s, a, crop.leaf);
      fruitCircle(ctx, 0, -2 * s, (ready ? 13 : 9) * s, crop.fruit);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, -8 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lettuce': {
      // A round leafy head.
      for (let i = 0; i < 6; i += 1) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.42;
        leaf(ctx, 0, -6 * s, 26 * s, a, i % 2 ? crop.leaf : crop.fruit);
      }
      fruitCircle(ctx, 0, -12 * s, (ready ? 15 : 10) * s, crop.fruit);
      break;
    }
    case 'tomato': {
      // Bushy plant hung with red tomatoes.
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3.5 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -30 * s);
      ctx.stroke();
      for (const a of [-1.3, -0.7, -0.1, 0.5, 1.1]) leaf(ctx, 0, -26 * s, 20 * s, a, crop.leaf);
      const spots = ready
        ? [[-13, -18, 8], [11, -24, 8], [0, -10, 7], [-4, -30, 6]]
        : [[-10, -16, 5], [9, -22, 5]];
      for (const [dx, dy, r] of spots) fruitCircle(ctx, dx * s, dy * s, r * s, crop.fruit);
      break;
    }
    case 'kale': {
      // Broad blue-green leaves fanning out.
      for (let i = 0; i < 7; i += 1) {
        const a = -Math.PI / 2 + (i - 3) * 0.38;
        leaf(ctx, 0, -4 * s, 30 * s, a, i % 2 ? crop.leaf : crop.fruit);
      }
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -12 * s);
      ctx.stroke();
      break;
    }
    case 'sunflower': {
      // Tall stem, one big golden face that follows the sun.
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(3 * s, -22 * s, 0, -44 * s);
      ctx.stroke();
      leaf(ctx, 0, -22 * s, 18 * s, -0.9, crop.leaf);
      leaf(ctx, 0, -30 * s, 18 * s, 0.8, crop.leaf);
      const headR = (ready ? 17 : 12) * s;
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(0, -50 * s, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * headR, -50 * s + Math.sin(a) * headR,
          headR * 0.42, headR * 0.22, a, 0, Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.arc(0, -50 * s, headR * 0.55, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pumpkin': {
      // A fat pumpkin squatting on the soil, vines curling away.
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(0, -4 * s);
      ctx.quadraticCurveTo(-18 * s, -14 * s, -26 * s, -6 * s);
      ctx.stroke();
      leaf(ctx, -14 * s, -10 * s, 16 * s, -0.6, crop.leaf);
      leaf(ctx, 12 * s, -8 * s, 15 * s, 0.7, crop.leaf);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -8 * s, (ready ? 22 : 15) * s, (ready ? 16 : 11) * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2 * s;
      for (const dx of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.ellipse(dx * s, -8 * s, 4 * s, (ready ? 15 : 10) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.fillRect(-2.5 * s, -26 * s, 5 * s, 8 * s);
      break;
    }
    default:
      break;
  }
  if (ready) {
    // A ready crop sparkles so the eye finds it at a glance.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const tw = 0.6 + 0.4 * Math.sin(time * 3 + x);
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(16 * s, -34 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.arc(-18 * s, -26 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** A watering can, tilted as if mid-pour. Drawn at (x, y), size s. */
export function drawWateringCan(ctx, x, y, s, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  // Body.
  ctx.fillStyle = '#3a86c8';
  roundRect(ctx, -16 * s, -12 * s, 30 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ctx.fillRect(-16 * s, -12 * s, 30 * s, 5 * s);
  // Spout.
  ctx.strokeStyle = '#3a86c8';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(13 * s, -6 * s);
  ctx.lineTo(26 * s, -16 * s);
  ctx.stroke();
  // Rose (the sprinkler head).
  ctx.fillStyle = '#2f6da3';
  ctx.beginPath();
  ctx.arc(28 * s, -18 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath();
  ctx.arc(-4 * s, -12 * s, 10 * s, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  if (pouring) {
    ctx.fillStyle = 'rgba(90,170,255,0.85)';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc((30 + i * 3) * s, (-12 + i * 7) * s, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** The gardener: straw hat, overalls, holding whatever tool is selected. */
export function drawGardener(ctx, x, y, s, tool, time, pouring) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(time * 2) * 1.5 * s;
  // Legs / overalls.
  ctx.fillStyle = '#4a6fa5';
  roundRect(ctx, -11 * s, -22 * s + bob, 22 * s, 22 * s, 4 * s);
  ctx.fill();
  // Shirt.
  ctx.fillStyle = '#e36414';
  roundRect(ctx, -13 * s, -40 * s + bob, 26 * s, 20 * s, 6 * s);
  ctx.fill();
  // Arms reaching forward, holding the tool.
  ctx.strokeStyle = '#e36414';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10 * s, -34 * s + bob);
  ctx.lineTo(24 * s, -26 * s + bob);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -48 * s + bob, 11 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(0, -54 * s + bob, 19 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -58 * s + bob, 11 * s, 6 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(-4 * s, -49 * s + bob, 1.4 * s, 0, Math.PI * 2);
  ctx.arc(4 * s, -49 * s + bob, 1.4 * s, 0, Math.PI * 2);
  ctx.fill();
  // The tool in hand, drawn at the hands.
  const hx = 26 * s;
  const hy = -26 * s + bob;
  if (tool === 'can') drawWateringCan(ctx, hx + 6 * s, hy + 2 * s, s * 0.9, pouring);
  else if (tool === 'hoe' || tool === 'shovel') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(hx - 8 * s, hy + 14 * s);
    ctx.lineTo(hx + 10 * s, hy - 16 * s);
    ctx.stroke();
    ctx.fillStyle = tool === 'hoe' ? '#9aa0a6' : '#7d8597';
    ctx.beginPath();
    if (tool === 'hoe') {
      ctx.moveTo(hx + 10 * s, hy - 16 * s);
      ctx.lineTo(hx + 22 * s, hy - 12 * s);
      ctx.lineTo(hx + 20 * s, hy - 6 * s);
      ctx.lineTo(hx + 8 * s, hy - 10 * s);
    } else {
      ctx.ellipse(hx + 13 * s, hy - 18 * s, 5 * s, 8 * s, 0.5, 0, Math.PI * 2);
    }
    ctx.fill();
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#b07a3a';
    ctx.beginPath();
    ctx.ellipse(hx + 6 * s, hy + 2 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d94f5c';
    ctx.beginPath();
    ctx.arc(hx + 2 * s, hy - 2 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(hx + 10 * s, hy - 1 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#c9a86a';
    roundRect(ctx, hx - 4 * s, hy - 10 * s, 20 * s, 16 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = '#8a6d3b';
    ctx.font = `bold ${10 * s}px Trebuchet MS, Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEED', hx + 6 * s, hy - 2 * s);
  }
  ctx.restore();
}
