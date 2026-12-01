// Sunvale Garden — the fixed 1280x800 layout every panel shares.
// render.js draws these rects; input.js hit-tests against them.
export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: W, h: 58 };
export const CALENDAR = { x: 8, y: 62, w: W - 16, h: 56 };

export const LEFT = { x: 8, y: 126, w: 224, h: 666 };
export const GARDEN = { x: 244, y: 126, w: 784, h: 522 };
export const RIGHT = { x: 1040, y: 126, w: 232, h: 666 };
export const GARDENER_STRIP = { x: 244, y: 656, w: 784, h: 44 };
export const HINT_BAR = { x: 244, y: 708, w: 784, h: 84 };

// Seed cards: five stacked cards inside the left panel.
export function seedCardRect(i) {
  return { x: LEFT.x + 8, y: LEFT.y + 34 + i * 74, w: LEFT.w - 16, h: 66 };
}
export function seedBuyRect(i) {
  const c = seedCardRect(i);
  return { x: c.x + c.w - 62, y: c.y + 34, w: 54, h: 24 };
}

// Tool buttons: three stacked buttons under the seed cards.
export function toolRect(i) {
  return { x: LEFT.x + 8, y: LEFT.y + 414 + i * 46, w: LEFT.w - 16, h: 38 };
}

// Garden beds: 4 columns x 3 rows inside GARDEN.
export function plotRect(i) {
  const cols = 4;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const cw = GARDEN.w / cols;
  const ch = GARDEN.h / 3;
  return {
    x: GARDEN.x + col * cw + 8,
    y: GARDEN.y + row * ch + 8,
    w: cw - 16,
    h: ch - 16,
  };
}

// Right panel buttons.
export const SELL_BUTTON = { x: RIGHT.x + 8, y: RIGHT.y + 330, w: RIGHT.w - 16, h: 40 };
export const END_DAY_BUTTON = { x: RIGHT.x + 8, y: RIGHT.y + 380, w: RIGHT.w - 16, h: 52 };
export const MUTE_BUTTON = { x: W - 108, y: 10, w: 96, h: 38 };

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
