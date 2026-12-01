// Sunvale Garden — mouse and keyboard input, wired to the layout rects.
import { CROP_LIST, TOOLS } from './config.js';
import {
  buySeed, clearPlot, endDay, harvestPlot, isReady, plantSeed, sellAll,
  waterPlot,
} from './state.js';
import {
  END_DAY_BUTTON, GARDEN, MUTE_BUTTON, SELL_BUTTON,
  plotRect, pointInRect, seedBuyRect, seedCardRect, toolRect,
} from './layout.js';
import {
  playCoin, playDay, playError, playHarvest, playPlant, playWater, toggleMute,
} from './audio.js';

function spawnDrops(state, rect) {
  for (let i = 0; i < 10; i++) {
    state.particles.push({
      kind: 'drop',
      x: rect.x + 20 + Math.random() * (rect.w - 40),
      y: rect.y + 20 + Math.random() * 30,
      vy: 90 + Math.random() * 60,
      life: 1,
    });
  }
}

function spawnSparks(state, rect) {
  for (let i = 0; i < 8; i++) {
    state.particles.push({
      kind: 'spark',
      x: rect.x + 15 + Math.random() * (rect.w - 30),
      y: rect.y + 15 + Math.random() * (rect.h - 30),
      vy: -30,
      life: 1,
    });
  }
}

function fail(state, msg) {
  if (msg) {
    playError();
    state.messages.unshift(msg);
    if (state.messages.length > 5) state.messages.length = 5;
  }
}

export function handleClick(state, px, py, onRestart) {
  // Mute toggle
  if (pointInRect(px, py, MUTE_BUTTON)) {
    toggleMute();
    return;
  }
  // Seed cards and their buy buttons
  for (let i = 0; i < CROP_LIST.length; i++) {
    if (pointInRect(px, py, seedBuyRect(i))) {
      fail(state, buySeed(state, CROP_LIST[i].id));
      if (!state.messages[0]?.startsWith('Not enough')) playCoin();
      return;
    }
    if (pointInRect(px, py, seedCardRect(i))) {
      state.selectedSeed = CROP_LIST[i].id;
      state.tool = 'can';
      return;
    }
  }
  // Tool buttons
  const toolIds = Object.keys(TOOLS);
  for (let i = 0; i < toolIds.length; i++) {
    if (pointInRect(px, py, toolRect(i))) {
      state.tool = toolIds[i];
      return;
    }
  }
  // Sell + End Day
  if (pointInRect(px, py, SELL_BUTTON)) {
    const msg = sellAll(state);
    if (msg) fail(state, msg);
    else playCoin();
    return;
  }
  if (pointInRect(px, py, END_DAY_BUTTON)) {
    endDay(state);
    playDay();
    return;
  }
  // Garden beds
  if (pointInRect(px, py, GARDEN)) {
    for (let i = 0; i < state.plots.length; i++) {
      const rect = plotRect(i);
      if (!pointInRect(px, py, rect)) continue;
      if (state.tool === 'can') {
        const plot = state.plots[i];
        if (!plot.crop) {
          const msg = plantSeed(state, i);
          if (msg) fail(state, msg);
          else {
            playPlant();
            spawnDrops(state, rect);
          }
        } else {
          const msg = waterPlot(state, i);
          if (msg) fail(state, msg);
          else {
            playWater();
            spawnDrops(state, rect);
          }
        }
      } else if (state.tool === 'basket') {
        const before = state.harvest;
        const msg = harvestPlot(state, i);
        if (msg) fail(state, msg);
        else {
          playHarvest();
          spawnSparks(state, rect);
          const crop = Object.keys(state.harvest).find((k) => state.harvest[k] !== before[k]);
          void crop;
          state.floaters.push({ text: '+1 harvest', x: rect.x + rect.w / 2, y: rect.y + 20, life: 1, color: '#2d6a2e' });
        }
      } else if (state.tool === 'hoe') {
        const msg = clearPlot(state, i);
        if (msg) fail(state, msg);
        else playPlant();
      }
      return;
    }
  }
  void onRestart;
}

export function handleKey(state, key, onRestart) {
  const k = key.toLowerCase();
  if (state.over) {
    if (k === 'r') onRestart();
    return;
  }
  const crop = CROP_LIST.find((c) => c.key === k);
  if (crop) {
    state.selectedSeed = crop.id;
    state.tool = 'can';
    return;
  }
  if (k === 'w') { state.tool = 'can'; return; }
  if (k === 'b') { state.tool = 'basket'; return; }
  if (k === 'h') { state.tool = 'hoe'; return; }
  if (k === 's') {
    const msg = sellAll(state);
    if (msg) fail(state, msg);
    else playCoin();
    return;
  }
  if (k === 'm') { toggleMute(); return; }
  if (k === ' ' || k === 'enter') {
    endDay(state);
    playDay();
  }
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.y += (p.vy ?? 0) * dt;
    p.life -= dt * 1.4;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 40 * dt;
    f.life -= dt * 0.9;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
}

export { isReady };
