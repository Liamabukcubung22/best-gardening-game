// Sunvale Garden — everything drawn on the 1280x800 canvas.
// Canvas shapes only: no image files, no network, no fonts to fetch.
import { CROPS, CROP_LIST, GOAL_COINS, SEASONS, TOOLS } from './config.js';
import {
  dayInSeason, growthStage, harvestValue, isInSeason, isReady,
  seasonOf, sellPrice,
} from './state.js';
import {
  CALENDAR, END_DAY_BUTTON, GARDEN, GARDENER_STRIP, H, HINT_BAR, LEFT,
  MUTE_BUTTON, RIGHT, SELL_BUTTON, TOP_BAR, W,
  plotRect, pointInRect, seedBuyRect, seedCardRect, toolRect,
} from './layout.js';
import { isMuted } from './audio.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color, lineH = 15) {
  ctx.fillStyle = color;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const words = String(s).split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineH - y;
}

function drawStar(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSun(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.1);
  ctx.fillStyle = '#ffd93b';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(r + 2, -4);
    ctx.lineTo(r + 14, 0);
    ctx.lineTo(r + 2, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f00';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.2, 2.5, 0, Math.PI * 2);
  ctx.arc(r * 0.35, -r * 0.1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, r * 0.2, r * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, s, color = 'rgba(255,255,255,0.9)') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 18 * s, y - 6 * s, 13 * s, 0, Math.PI * 2);
  ctx.arc(x + 36 * s, y, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 16 * s, y, 52 * s, 12 * s);
}

// A watering can, drawn at (x, y) as its handle anchor, pointing left.
export function drawWateringCan(ctx, x, y, scale, tilt = 0, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // spout
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-34, -20);
  ctx.stroke();
  // rose (sprinkler head)
  ctx.fillStyle = '#6c7a89';
  ctx.beginPath();
  ctx.arc(-36, -21, 7, 0, Math.PI * 2);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -22, 0, 18);
  grad.addColorStop(0, '#7fb069');
  grad.addColorStop(1, '#4c8a3f');
  ctx.fillStyle = grad;
  rr(ctx, -6, -22, 44, 40, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a6b30';
  ctx.lineWidth = 2;
  ctx.stroke();
  // handle
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(16, -22, 16, Math.PI, 0);
  ctx.stroke();
  // water drops from the rose when pouring
  if (pouring) {
    ctx.fillStyle = '#4aa8dd';
    for (let i = 0; i < 4; i++) {
      const dy = 4 + i * 9;
      ctx.beginPath();
      ctx.arc(-38 - i * 3, -12 + dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBasket(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b07d4f';
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(16, -4);
  ctx.lineTo(12, 14);
  ctx.lineTo(-12, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.lineTo(16, 4);
  ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(-7, -8, 5, 0, Math.PI * 2);
  ctx.arc(5, -9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHoe(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(0, -14);
  ctx.stroke();
  ctx.fillStyle = '#9aa5b1';
  ctx.beginPath();
  ctx.moveTo(-2, -14);
  ctx.lineTo(16, -20);
  ctx.lineTo(16, -8);
  ctx.lineTo(-2, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// One crop plant, drawn rooted at (cx, baseY), at growth stage 0..3.
function drawPlant(ctx, crop, stage, cx, baseY, s, wilted, t) {
  const sway = Math.sin(t * 1.4 + cx * 0.05) * (wilted ? 0 : 2);
  ctx.save();
  ctx.translate(cx + sway, baseY);
  ctx.scale(s, s);
  if (wilted) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -18, 16, -22);
    ctx.stroke();
    ctx.fillStyle = '#a67c52';
    ctx.beginPath();
    ctx.ellipse(18, -22, 8, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(dx, -3, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // stem
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = stage === 1 ? 3 : 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2, -18, 0, stage === 1 ? -18 : -34);
  ctx.stroke();
  // leaves
  ctx.fillStyle = crop.leaf;
  const leaf = (dx, dy, rot, len) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, len, len * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  if (stage === 1) {
    leaf(-8, -12, -0.7, 9);
    leaf(8, -14, 0.7, 9);
  } else {
    leaf(-11, -16, -0.8, 12);
    leaf(11, -18, 0.8, 12);
    leaf(-9, -28, -0.6, 10);
    leaf(10, -28, 0.6, 10);
  }
  if (stage >= 2) {
    // buds / fruit, crop-specific shapes
    ctx.fillStyle = crop.berry;
    if (crop.id === 'moonmelon') {
      ctx.beginPath();
      ctx.arc(0, -30, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c7a44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -30, 13, 0.6, 2.2);
      ctx.stroke();
    } else if (crop.id === 'goldpumpkin') {
      ctx.beginPath();
      ctx.ellipse(0, -26, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c47f00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -36);
      ctx.quadraticCurveTo(-8, -16, -8, -16);
      ctx.moveTo(8, -36);
      ctx.quadraticCurveTo(8, -16, 8, -16);
      ctx.stroke();
    } else if (crop.id === 'starcarrot') {
      ctx.fillStyle = '#f4842b';
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.lineTo(9, -2);
      ctx.lineTo(0, -18);
      ctx.closePath();
      ctx.fill();
      drawStar(ctx, 0, -34, 6, '#ffd93b');
    } else if (crop.id === 'frostberry') {
      for (const [dx, dy] of [[-10, -28], [8, -32], [0, -22]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      for (const [dx, dy] of [[-10, -28], [8, -32], [0, -22]]) {
        ctx.beginPath();
        ctx.arc(dx - 1.5, dy - 1.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // sunberry: a cluster of red berries
      for (const [dx, dy] of [[-11, -26], [0, -32], [11, -26], [-5, -20], [6, -20]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8fa3';
        ctx.beginPath();
        ctx.arc(dx - 1.5, dy - 1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.berry;
      }
    }
  }
  ctx.restore();
}

function drawPlot(ctx, plot, rect, state, t) {
  const { x, y, w, h } = rect;
  // bed frame
  ctx.fillStyle = '#8b5a2b';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  // soil
  const soil = plot.water > 0 ? '#4a2f1d' : '#6b4423';
  ctx.fillStyle = soil;
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 9);
  ctx.fill();
  // soil speckles
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x + 18 + i * 26, y + h - 16 - (i % 2) * 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const cx = x + w / 2;
  const baseY = y + h - 34;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(plot);
    const scale = stage === 3 ? 1.15 : 0.9 + stage * 0.12;
    drawPlant(ctx, crop, stage, cx, baseY, scale, plot.wilted, t);
    // stage label, at the bottom of the bed so it never collides with
    // the moisture note at the top
    const label = plot.wilted ? 'WILTED' : isReady(plot) ? 'READY!' : `Stage ${stage + 1}/4`;
    const pulse = isReady(plot) ? 0.75 + Math.sin(t * 4) * 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = pulse;
    text(ctx, label, cx, y + h - 14, 12, isReady(plot) ? '#ffd93b' : '#f5e6c8', 'bold', 'center');
    ctx.restore();
    if (isReady(plot)) drawStar(ctx, x + w - 18, y + 18, 9, '#ffd93b');
  } else {
    text(ctx, `Bed ${state.plots.indexOf(plot) + 1}`, cx, y + h / 2 - 6, 13, 'rgba(245,230,200,0.55)', 'bold', 'center');
    text(ctx, 'empty — plant a seed', cx, y + h / 2 + 12, 11, 'rgba(245,230,200,0.45)', 'normal', 'center');
  }
  // moisture indicator
  if (plot.crop && !plot.wilted) {
    if (plot.water > 0) {
      ctx.fillStyle = '#4aa8dd';
      ctx.beginPath();
      ctx.arc(x + 16, y + 16, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + 14, y + 14, 2, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, 'watered', x + 26, y + 17, 10, '#bfe3f5', 'bold');
    } else if (plot.dryDays > 0) {
      text(ctx, 'dry!', x + 14, y + 17, 11, '#ffb703', 'bold');
    }
  }
  if (plot.wilted) {
    ctx.fillStyle = 'rgba(120,60,20,0.35)';
    rr(ctx, x + 6, y + 6, w - 12, h - 12, 9);
    ctx.fill();
    text(ctx, 'Hoe it to clear', cx, y + 16, 11, '#ffd6a5', 'bold', 'center');
  }
}

function drawTopBar(ctx, state) {
  const season = seasonOf(state.day);
  const grad = ctx.createLinearGradient(0, 0, 0, TOP_BAR.h);
  grad.addColorStop(0, '#2d6a2e');
  grad.addColorStop(1, '#1f4d20');
  ctx.fillStyle = grad;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  drawSun(ctx, 34, 29, 13, state.time);
  text(ctx, 'Sunvale Garden', 58, 30, 24, '#ffffff');
  // coins
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath();
  ctx.arc(268, 29, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f00';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'c', 268, 30, 12, '#7a5200', 'bold', 'center');
  text(ctx, `${state.coins} coins`, 286, 30, 18, '#ffffff');
  text(ctx, `Goal ${state.earned}/${GOAL_COINS}c earned`, 420, 30, 14, '#ffe9a3');
  // day + season + weather
  const dayText = `Day ${state.day}/28 · ${season.name} ${dayInSeason(state.day)}/7 · ${state.weather}`;
  text(ctx, dayText, 700, 30, 15, '#e8f5e9', 'bold', 'center');
  // mute button
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  text(ctx, isMuted() ? 'Sound: OFF' : 'Sound: ON', MUTE_BUTTON.x + 48, 29, 12, '#ffffff', 'bold', 'center');
}

function drawCalendar(ctx, state) {
  ctx.fillStyle = '#f8f3e3';
  rr(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const cellW = (CALENDAR.w - 20) / 28;
  const cellH = 26;
  const cy = CALENDAR.y + 24;
  SEASONS.forEach((s, si) => {
    const sx = CALENDAR.x + 10 + si * 7 * cellW;
    ctx.fillStyle = s.light;
    rr(ctx, sx, cy, 7 * cellW - 2, cellH, 5);
    ctx.fill();
    text(ctx, s.name, sx + (7 * cellW - 2) / 2, CALENDAR.y + 11, 10, '#5d5340', 'bold', 'center');
    for (let d = 0; d < 7; d++) {
      const day = si * 7 + d + 1;
      const dx = sx + d * cellW;
      ctx.strokeStyle = '#b8ab7e';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 1, cy + 1, cellW - 3, cellH - 2);
      if (day < state.day) {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(dx + cellW / 2, cy + cellH / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (day === state.day) {
        ctx.fillStyle = '#ffd93b';
        ctx.fillRect(dx + 1, cy + 1, cellW - 3, cellH - 2);
        ctx.fillStyle = '#5d3a00';
        ctx.font = `bold 12px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(day), dx + cellW / 2, cy + cellH / 2 + 0.5);
      }
    }
  });
}

function drawSeedPanel(ctx, state) {
  ctx.fillStyle = '#fdf8ec';
  rr(ctx, LEFT.x, LEFT.y, LEFT.w, LEFT.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'SEED INVENTORY', LEFT.x + 12, LEFT.y + 18, 13, '#5d5340');
  CROP_LIST.forEach((crop, i) => {
    const r = seedCardRect(i);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b705' : '#e0d6b8';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    // crop dot
    ctx.fillStyle = crop.berry;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 20, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(r.x + 18, r.y + 8, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + 34, r.y + 16, 14, '#3a2f1d');
    text(ctx, `[${crop.key}]`, r.x + 34, r.y + 34, 11, '#8a7d4f');
    text(ctx, `x${state.seeds[crop.id] ?? 0} seeds`, r.x + 70, r.y + 34, 11, '#5d5340');
    if (isInSeason(state, crop)) drawStar(ctx, r.x + r.w - 14, r.y + 14, 7, '#f2b705');
    // buy button
    const b = seedBuyRect(i);
    ctx.fillStyle = state.coins >= crop.cost ? '#7fb069' : '#c9c2a8';
    rr(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `Buy ${crop.cost}c`, b.x + 27, b.y + 13, 11, '#ffffff', 'bold', 'center');
    text(ctx, `Sell ${sellPrice(state, crop)}c${isInSeason(state, crop) ? ' ★' : ''}`, r.x + 34, r.y + 52, 11, '#5d5340');
  });
  // tools
  const toolsY = LEFT.y + 414;
  text(ctx, 'TOOLS', LEFT.x + 12, toolsY - 8, 13, '#5d5340');
  Object.values(TOOLS).forEach((tool, i) => {
    const r = toolRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#dcefe0' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#2d6a2e' : '#d9cfae';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (tool.id === 'can') drawWateringCan(ctx, r.x + 26, r.y + 22, 0.45);
    if (tool.id === 'basket') drawBasket(ctx, r.x + 26, r.y + 20, 0.8);
    if (tool.id === 'hoe') drawHoe(ctx, r.x + 26, r.y + 20, 0.8);
    text(ctx, tool.name, r.x + 48, r.y + 15, 13, '#3a2f1d');
    text(ctx, `[${tool.key}] ${tool.desc}`, r.x + 48, r.y + 29, 10, '#8a7d4f');
  });
  // in-hand box
  const boxY = LEFT.y + 560;
  ctx.fillStyle = '#eaf4e6';
  rr(ctx, LEFT.x + 8, boxY, LEFT.w - 16, 96, 10);
  ctx.fill();
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'IN HAND', LEFT.x + 20, boxY + 16, 11, '#2d6a2e');
  text(ctx, TOOLS[state.tool].name, LEFT.x + 20, boxY + 36, 15, '#1f4d20');
  if (state.tool === 'can') {
    drawWateringCan(ctx, LEFT.x + LEFT.w - 58, boxY + 34, 0.75, -0.15, true);
  } else if (state.tool === 'basket') {
    drawBasket(ctx, LEFT.x + LEFT.w - 44, boxY + 32, 1.2);
  } else {
    drawHoe(ctx, LEFT.x + LEFT.w - 44, boxY + 32, 1.2);
  }
  text(ctx, state.tool === 'can' ? 'Click a bed to water it' : state.tool === 'basket' ? 'Click a ripe crop to pick it' : 'Click a wilted bed to clear it',
    LEFT.x + 20, boxY + 84, 10, '#5d5340');
}

function drawGarden(ctx, state) {
  // sky + grass backdrop, clipped to the garden panel so clouds, rain and
  // snow never spill over the neighbouring panels
  const season = seasonOf(state.day);
  const sky = ctx.createLinearGradient(0, GARDEN.y, 0, GARDEN.y + GARDEN.h);
  sky.addColorStop(0, season.id === 'winter' ? '#cfe6f5' : '#bfe3f0');
  sky.addColorStop(1, '#e8f5d8');
  ctx.fillStyle = sky;
  rr(ctx, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h, 12);
  ctx.fill();
  ctx.save();
  rr(ctx, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h, 12);
  ctx.clip();
  // clouds drifting
  const cx1 = GARDEN.x + ((state.time * 6) % (GARDEN.w + 160)) - 80;
  drawCloud(ctx, cx1, GARDEN.y + 26, 0.8);
  drawCloud(ctx, GARDEN.x + GARDEN.w - ((state.time * 4) % (GARDEN.w + 160)) + 40, GARDEN.y + 52, 0.6);
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(74,168,221,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = GARDEN.x + ((i * 97 + state.time * 260) % GARDEN.w);
      const ry = GARDEN.y + ((i * 53 + state.time * 420) % GARDEN.h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  }
  if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 30; i++) {
      const sx = GARDEN.x + ((i * 113 + state.time * 30) % GARDEN.w);
      const sy = GARDEN.y + ((i * 71 + state.time * 60) % GARDEN.h);
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  state.plots.forEach((plot, i) => drawPlot(ctx, plot, plotRect(i), state, state.time));
}

function drawGardener(ctx, state) {
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, GARDENER_STRIP.x, GARDENER_STRIP.y, GARDENER_STRIP.w, GARDENER_STRIP.h, 10);
  ctx.fill();
  // gardener: straw hat, face, green overalls, holding the watering can
  const gx = GARDENER_STRIP.x + 60;
  const gy = GARDENER_STRIP.y + 34;
  ctx.fillStyle = '#2f7d32';
  ctx.fillRect(gx - 9, gy - 16, 18, 18); // body
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(gx, gy - 22, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 29, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(gx - 8, gy - 34, 16, 6);
  ctx.fillStyle = '#3a2f1d';
  ctx.beginPath();
  ctx.arc(gx - 3, gy - 23, 1.4, 0, Math.PI * 2);
  ctx.arc(gx + 3, gy - 23, 1.4, 0, Math.PI * 2);
  ctx.fill();
  // arm + can in hand
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx + 8, gy - 12);
  ctx.lineTo(gx + 26, gy - 4);
  ctx.stroke();
  drawWateringCan(ctx, gx + 30, gy - 2, 0.55, -0.2, state.tool === 'can');
  text(ctx, 'Mira the gardener — her watering can is always in hand.', gx + 84, GARDENER_STRIP.y + 16, 13, '#5d5340');
  text(ctx, 'Plant with a seed selected, water every day, pick when READY, sell at the market.',
    gx + 84, GARDENER_STRIP.y + 33, 11, '#8a7d4f');
}

function drawRightPanel(ctx, state) {
  ctx.fillStyle = '#fdf8ec';
  rr(ctx, RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'HARVEST INVENTORY', RIGHT.x + 12, RIGHT.y + 18, 13, '#5d5340');
  let y = RIGHT.y + 44;
  let anyHarvest = false;
  for (const crop of CROP_LIST) {
    const n = state.harvest[crop.id] ?? 0;
    if (n === 0) continue;
    anyHarvest = true;
    ctx.fillStyle = crop.berry;
    ctx.beginPath();
    ctx.arc(RIGHT.x + 22, y, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} x${n}`, RIGHT.x + 36, y, 13, '#3a2f1d');
    text(ctx, `${n * sellPrice(state, crop)}c`, RIGHT.x + RIGHT.w - 14, y, 13, '#2d6a2e', 'bold', 'right');
    y += 24;
  }
  if (!anyHarvest) {
    text(ctx, 'Nothing picked yet.', RIGHT.x + 12, y, 12, '#8a7d4f', 'normal');
    y += 24;
  }
  text(ctx, `Harvest value: ${harvestValue(state)}c`, RIGHT.x + 12, y + 6, 12, '#2d6a2e', 'bold');
  // market (positioned after the harvest list, however long it is)
  const my = y + 34;
  text(ctx, 'MARKET PRICES', RIGHT.x + 12, my, 13, '#5d5340');
  let myy = my + 24;
  for (const crop of CROP_LIST) {
    text(ctx, crop.name, RIGHT.x + 12, myy, 12, '#3a2f1d', 'normal');
    const price = `${sellPrice(state, crop)}c`;
    text(ctx, price, RIGHT.x + RIGHT.w - 30, myy, 12, '#2d6a2e', 'bold', 'right');
    if (isInSeason(state, crop)) drawStar(ctx, RIGHT.x + RIGHT.w - 18, myy, 6, '#f2b705');
    myy += 19;
  }
  text(ctx, '★ = in season: +50% price, faster growth', RIGHT.x + 12, myy + 4, 10, '#8a7d4f', 'normal');
  // sell button
  ctx.fillStyle = harvestValue(state) > 0 ? '#2d6a2e' : '#c9c2a8';
  rr(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 8);
  ctx.fill();
  text(ctx, `SELL ALL  [S]  (${harvestValue(state)}c)`, SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 21, 14, '#ffffff', 'bold', 'center');
  // end day button
  ctx.fillStyle = '#e07b39';
  rr(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  text(ctx, 'END DAY  [Space]', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 21, 16, '#ffffff', 'bold', 'center');
  text(ctx, 'Crops on watered beds grow', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 40, 11, '#ffe9d6', 'normal', 'center');
  // messages
  const logY = RIGHT.y + 452;
  text(ctx, 'GARDEN NEWS', RIGHT.x + 12, logY, 13, '#5d5340');
  let ly = logY + 18;
  for (const msg of state.messages) {
    ly += wrapText(ctx, `• ${msg}`, RIGHT.x + 12, ly, RIGHT.w - 24, 12, '#5d5340');
    ly += 4;
  }
}

function drawHintBar(ctx) {
  ctx.fillStyle = '#fdf8ec';
  rr(ctx, HINT_BAR.x, HINT_BAR.y, HINT_BAR.w, HINT_BAR.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9cfae';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', HINT_BAR.x + 12, HINT_BAR.y + 16, 12, '#5d5340');
  const lines = [
    '1–5 pick a seed · click a bed to plant · W watering can · B basket · H hoe',
    'Click a bed with the can to water it — watered beds grow when the day ends.',
    'Pick ripe crops with the basket, sell them at the market, buy more seeds.',
    'Season crops (★) grow faster and sell for more. Reach 300 coins by Day 28!',
  ];
  lines.forEach((line, i) => text(ctx, line, HINT_BAR.x + 12, HINT_BAR.y + 34 + i * 15, 12, '#5d5340', 'normal'));
}

function drawCursorTool(ctx, state) {
  if (state.over) return;
  const cursor = state.demoCursor ?? (state.mouse.inside ? state.mouse : null);
  if (!cursor) return;
  const { x, y } = cursor;
  const inGarden = pointInRect(x, y, GARDEN);
  if (!inGarden && !state.demoCursor) return;
  ctx.save();
  ctx.globalAlpha = 0.95;
  if (state.tool === 'can') {
    const pouring = state.particles.some((p) => p.kind === 'drop');
    drawWateringCan(ctx, x + 34, y + 6, 0.9, -0.35, pouring);
  } else if (state.tool === 'basket') {
    drawBasket(ctx, x + 20, y + 10, 1.1);
  } else {
    drawHoe(ctx, x + 16, y + 8, 1.1);
  }
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(74,168,221,${Math.max(0, p.life)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      drawStar(ctx, p.x, p.y, 5, '#ffd93b');
      ctx.restore();
    }
  }
  for (const f of state.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 15, f.color, 'bold', 'center');
    ctx.restore();
  }
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fdf8ec';
  rr(ctx, W / 2 - 260, H / 2 - 130, 520, 260, 16);
  ctx.fill();
  ctx.strokeStyle = '#f2b705';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, state.won ? 'Harvest Hero!' : 'Season Complete', W / 2, H / 2 - 92, 30, '#2d6a2e', 'bold', 'center');
  text(ctx, `You earned ${state.earned} coins in 28 days (goal: ${GOAL_COINS}).`,
    W / 2, H / 2 - 48, 16, '#3a2f1d', 'normal', 'center');
  const ripe = state.plots.filter(isReady).length;
  text(ctx, `Coins in pocket: ${state.coins} · Beds still growing: ${state.plots.filter((p) => p.crop).length} · Ripe now: ${ripe}`,
    W / 2, H / 2 - 18, 14, '#5d5340', 'normal', 'center');
  text(ctx, state.won
    ? 'Sunvale blooms because of you. Play again to beat your own score!'
    : 'So close — plant season crops early and water every single day.',
    W / 2, H / 2 + 14, 14, '#5d5340', 'normal', 'center');
  text(ctx, 'Press R to play again', W / 2, H / 2 + 56, 16, '#e07b39', 'bold', 'center');
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  // page background
  ctx.fillStyle = '#a8d5a2';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawSeedPanel(ctx, state);
  drawGarden(ctx, state);
  drawGardener(ctx, state);
  drawRightPanel(ctx, state);
  drawHintBar(ctx, state);
  drawParticles(ctx, state);
  drawCursorTool(ctx, state);
  if (state.over) drawEndOverlay(ctx, state);
}
