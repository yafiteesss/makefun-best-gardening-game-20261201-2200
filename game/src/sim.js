// Sunpetal Acres — the rules. Every action a tool can do, the overnight growth step,
// weather, the shop and the season goal. Pure state in, state out; the sounds and the
// drawing live elsewhere.

import {
  CROPS,
  WEATHER,
  cropById,
  salePrice,
  seasonFactor,
  seasonOf,
} from './config.js';
import { pickWeighted } from './random.js';
import { plotAt, say, seasonGoal } from './state.js';

export function rollWeather(state) {
  const entries = Object.entries(WEATHER).map(([value, w]) => ({ value, weight: w.weight }));
  state.weather = pickWeighted(state.rng, entries);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) {
      if (plot.tilled) plot.moisture = 1;
    }
  }
}

function growthPerDay(state, crop) {
  const season = seasonOf(state);
  let rate = 1 / crop.days;
  rate *= seasonFactor(crop, season.id);
  return rate;
}

/** Use the selected tool on one plot. Returns true when something happened. */
export function useTool(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  switch (state.tool) {
    case 'hoe': return till(state, plot);
    case 'seeds': return plant(state, plot, state.selectedCrop);
    case 'can': return water(state, plot);
    case 'harvest': return harvest(state, plot);
    case 'shovel': return clearPlot(state, plot);
    default: return false;
  }
}

export function till(state, plot) {
  if (plot.tilled) {
    say(state, 'This bed is already tilled. Plant a seed in it!');
    return false;
  }
  plot.tilled = true;
  plot.moisture = 0.25;
  say(state, 'Bed tilled — rich dark soil, ready for seeds.');
  return true;
}

export function plant(state, plot, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (!plot.tilled) {
    say(state, 'Till the bed with the hoe first.');
    return false;
  }
  if (plot.crop) {
    say(state, 'Something already grows here.');
    return false;
  }
  if (plot.withered) {
    say(state, 'Clear the withered plant with the shovel first.');
    return false;
  }
  if (state.seeds[cropId] <= 0) {
    say(state, `Out of ${crop.name} seeds — buy more in the seed shop.`);
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = { id: cropId, growth: 0, wateredToday: false };
  plot.moisture = Math.max(plot.moisture, 0.3);
  say(state, `Planted ${crop.name}. Water it and it will grow!`);
  return true;
}

export function water(state, plot) {
  if (!plot.tilled) {
    say(state, 'Nothing to water here — till the bed first.');
    return false;
  }
  if (state.water <= 0) {
    say(state, 'The can is empty! Click the pond to refill it.');
    return false;
  }
  state.water -= 1;
  plot.moisture = 1;
  plot.dryDays = 0;
  if (plot.crop) plot.crop.wateredToday = true;
  return true;
}

export function harvest(state, plot) {
  if (!plot.crop || plot.withered) {
    say(state, 'Nothing ripe to pick here.');
    return false;
  }
  if (plot.crop.growth < 0.95) {
    say(state, 'Not ripe yet — give it another day or two.');
    return false;
  }
  const crop = cropById(plot.crop.id);
  state.harvest[crop.id] += 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.moisture = 0.5;
  say(state, `Harvested a ${crop.name}! It is in your basket — sell it for coins.`);
  return true;
}

export function clearPlot(state, plot) {
  if (!plot.withered && !plot.crop) {
    say(state, 'Nothing to clear here.');
    return false;
  }
  if (plot.crop && !plot.withered) {
    say(state, 'That crop is still alive! Only withered plants can be cleared.');
    return false;
  }
  plot.crop = null;
  plot.withered = false;
  plot.moisture = 0.4;
  say(state, 'Cleared. The bed is ready for a fresh seed.');
  return true;
}

export function refillCan(state) {
  if (state.water >= state.waterMax) {
    say(state, 'The can is already full.');
    return false;
  }
  state.water = state.waterMax;
  say(state, 'Can refilled at the pond — cold, clear water.');
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Sell a harvest first.`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

export function sellHarvest(state) {
  const season = seasonOf(state);
  let gained = 0;
  let sold = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n <= 0) continue;
    gained += n * salePrice(crop, season.id);
    sold += n;
    state.harvest[crop.id] = 0;
  }
  if (sold === 0) {
    say(state, 'Your basket is empty — harvest a ripe crop first.');
    return false;
  }
  state.coins += gained;
  state.totalEarned += gained;
  state.earnedThisSeason += gained;
  say(state, `Sold ${sold} crops at the market for ${gained} coins!`);
  return true;
}

/**
 * End the day: crops drink and grow, dry beds threaten their plants, the calendar
 * moves, the weather rolls. Water and soil moisture carry between days, so a bed
 * watered today still helps tomorrow.
 */
export function endDay(state) {
  const season = seasonOf(state);
  const rainy = state.weather === 'rainy';
  let grown = 0;
  let withered = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (!plot.crop) {
      plot.moisture = Math.max(0, plot.moisture - 0.15);
      continue;
    }
    const crop = cropById(plot.crop.id);
    const wet = plot.moisture > 0.25 || rainy || plot.crop.wateredToday;
    if (wet) {
      const rate = growthPerDay(state, crop) * (plot.moisture > 0.5 ? 1.5 : 1);
      const before = plot.crop.growth;
      plot.crop.growth = Math.min(1, plot.crop.growth + rate);
      if (plot.crop.growth > before) grown += 1;
      if (before < 0.95 && plot.crop.growth >= 0.95) ripened += 1;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.withered = true;
        withered += 1;
      }
    }
    plot.crop.wateredToday = false;
    plot.moisture = Math.max(0, plot.moisture - 0.35);
  }

  state.day += 1;
  let seasonChanged = false;
  let yearChanged = false;
  if (state.day > season.days) {
    state.day = 1;
    state.seasonIdx += 1;
    seasonChanged = true;
    if (state.seasonIdx >= 4) {
      state.seasonIdx = 0;
      state.year += 1;
      yearChanged = true;
    }
    // Season goal: hitting it pays a bonus and the next season asks for more.
    if (state.earnedThisSeason >= seasonGoal(state)) {
      state.coins += 40;
      state.totalEarned += 40;
      state.goalMet = true;
    }
    state.earnedThisSeason = 0;
  }
  rollWeather(state);
  state.dayFlashes = 1;

  const bits = [];
  if (grown > 0) bits.push(`${grown} crop${grown > 1 ? 's' : ''} grew`);
  if (ripened > 0) bits.push(`${ripened} ripened — ready to pick!`);
  if (withered > 0) bits.push(`${withered} withered from thirst`);
  if (state.weather === 'rainy') bits.push('rain watered every bed');
  let text = `Day ${state.day} of ${seasonOf(state).name}, Year ${state.year}. ${bits.join(', ') || 'A quiet night in the garden.'}`;
  if (seasonChanged) {
    text = yearChanged
      ? `A new year! Year ${state.year} begins in ${seasonOf(state).name}. ${bits.join(', ') || ''}`
      : `${seasonOf(state).name} arrives! ${bits.join(', ') || ''}`;
  }
  if (state.goalMet && seasonChanged) text += ' Season goal met: +40 bonus coins!';
  state.showSummary = {
    title: yearChanged ? `Year ${state.year}` : `${seasonOf(state).name} · Day ${state.day}`,
    lines: bits,
    weather: state.weather,
    seasonChanged,
    yearChanged,
  };
  say(state, text, 6);
  return { grown, ripened, withered, seasonChanged, yearChanged };
}

export function dismissSummary(state) {
  state.showSummary = null;
}
