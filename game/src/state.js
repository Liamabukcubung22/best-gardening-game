// Sunvale Garden — game state: beds, inventory, day and season.
// Pure data plus the rules that move it; rendering lives in render.js.
import {
  CROPS, CROP_LIST, DAYS_PER_SEASON, GOAL_COINS, PLOTS,
  RAIN_CHANCE, SEASONS, START_COINS, START_SEEDS, TOTAL_DAYS,
} from './config.js';

export function createGameState() {
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,          // coins earned from selling, for the goal
    seeds: { ...START_SEEDS },
    harvest: {},        // cropId -> count picked and not yet sold
    plots: Array.from({ length: PLOTS }, () => emptyPlot()),
    tool: 'can',
    selectedSeed: 'sunberry',
    weather: 'sunny',   // sunny | rain | snow
    over: false,
    won: false,
    messages: ['Welcome to Sunvale Garden! Pick a seed, plant it, water it.'],
    particles: [],
    floaters: [],       // floating "+9" texts
    mouse: { x: -100, y: -100, inside: false },
    demoCursor: null,   // set by ?shot= scenes so screenshots show the can
    time: 0,            // seconds since load, drives clouds and sparkles
  };
}

export function emptyPlot() {
  return { crop: null, progress: 0, water: 0, dryDays: 0, wilted: false };
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonName(state) {
  return seasonOf(state.day).name;
}

export function growthStage(plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 1) return 3;
  return Math.min(2, Math.floor(plot.progress * 3));
}

export function isReady(plot) {
  return !!plot.crop && plot.progress >= 1 && !plot.wilted;
}

export function isInSeason(state, crop) {
  return seasonOf(state.day).id === crop.season;
}

export function sellPrice(state, crop) {
  return isInSeason(state, crop) ? Math.round(crop.sell * 1.5) : crop.sell;
}

export function addMessage(state, text) {
  state.messages.unshift(text);
  if (state.messages.length > 5) state.messages.length = 5;
}

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const crop = CROPS[state.selectedSeed];
  if (!plot || plot.crop) return 'That bed is already planted.';
  if ((state.seeds[crop.id] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more!`;
  state.seeds[crop.id] -= 1;
  state.plots[plotIndex] = { crop: crop.id, progress: 0, water: 0, dryDays: 0, wilted: false };
  addMessage(state, `Planted ${crop.name} in bed ${plotIndex + 1}. Water it!`);
  return null;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return 'Nothing planted here to water.';
  if (plot.wilted) {
    plot.wilted = false;
    plot.water = 1;
    plot.dryDays = 0;
    addMessage(state, `Revived the wilted ${CROPS[plot.crop].name}!`);
    return null;
  }
  plot.water = 1;
  plot.dryDays = 0;
  return null;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return 'Nothing to pick here.';
  if (!isReady(plot)) return `${CROPS[plot.crop].name} is not ripe yet — wait for it to grow.`;
  const crop = CROPS[plot.crop];
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + 1;
  state.plots[plotIndex] = emptyPlot();
  addMessage(state, `Picked a ripe ${crop.name}! Sell it at the market.`);
  return null;
}

export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return 'This bed is already empty.';
  if (!plot.wilted) return 'Only wilted beds need the hoe — this one is fine.';
  const name = CROPS[plot.crop].name;
  state.plots[plotIndex] = emptyPlot();
  addMessage(state, `Cleared the wilted ${name}. The bed is ready again.`);
  return null;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) return `Not enough coins for ${crop.name} seeds (${crop.cost}c).`;
  state.coins -= crop.cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  addMessage(state, `Bought 1 ${crop.name} seed for ${crop.cost}c.`);
  return null;
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROP_LIST) {
    const n = state.harvest[crop.id] ?? 0;
    if (n > 0) {
      total += n * sellPrice(state, crop);
      count += n;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return 'Nothing harvested to sell yet.';
  state.coins += total;
  state.earned += total;
  addMessage(state, `Sold ${count} crop${count > 1 ? 's' : ''} for ${total} coins!`);
  return null;
}

export function harvestValue(state) {
  let total = 0;
  for (const crop of CROP_LIST) total += (state.harvest[crop.id] ?? 0) * sellPrice(state, crop);
  return total;
}

// Advance one day: crops on watered beds grow, dry beds risk wilting,
// the weather rolls, and the season may turn.
export function endDay(state, rng = Math.random) {
  if (state.over) return;
  const season = seasonOf(state.day);
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted) continue;
    if (plot.water > 0) {
      const crop = CROPS[plot.crop];
      const boost = isInSeason(state, crop) ? 1.5 : 1;
      plot.progress = Math.min(1, plot.progress + (boost / crop.days));
      plot.water = 0;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.wilted = true;
        addMessage(state, `A ${CROPS[plot.crop].name} wilted — it went two days without water!`);
      }
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
    addMessage(state, state.won
      ? `Season complete! You earned ${state.earned} coins — goal reached!`
      : `Season complete! You earned ${state.earned} of ${GOAL_COINS} coins.`);
    return;
  }
  const next = seasonOf(state.day);
  if (next.id !== season.id) {
    addMessage(state, `${next.name} has arrived! ${next.name} crops grow faster now.`);
  }
  if (next.id === 'winter') {
    state.weather = rng() < 0.5 ? 'snow' : 'sunny';
  } else {
    state.weather = rng() < RAIN_CHANCE ? 'rain' : 'sunny';
  }
  if (state.weather === 'rain') {
    for (const plot of state.plots) if (plot.crop && !plot.wilted) { plot.water = 1; plot.dryDays = 0; }
    addMessage(state, `Day ${state.day}: rain showers watered every bed for free!`);
  } else if (state.weather === 'snow') {
    addMessage(state, `Day ${state.day}: snow over Sunvale. Frostberries love it.`);
  } else {
    addMessage(state, `Day ${state.day} — ${next.name}, day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}.`);
  }
}
