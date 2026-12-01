// Sunvale Garden — staged scenes for the entry's screenshots.
// ?shot=cover|water|harvest|winter sets up a real, playable garden state
// (the same code path as normal play) so a screenshot shows the game at
// its best: beds at several growth stages, the can in hand, inventories
// full and the season calendar on screen.
import { CROPS } from './config.js';

function plot(crop, progress, water = 1, wilted = false) {
  return { crop, progress, water, dryDays: water ? 0 : 1, wilted };
}

export function applyShot(state, name) {
  state.time = 6; // fixed clouds and sun for a steady picture
  state.demoCursor = null;
  if (name === 'cover') {
    state.day = 12;
    state.coins = 184;
    state.earned = 152;
    state.weather = 'sunny';
    state.seeds = { sunberry: 4, moonmelon: 3, starcarrot: 2, goldpumpkin: 1, frostberry: 2 };
    state.harvest = { sunberry: 5, moonmelon: 2, starcarrot: 1 };
    state.selectedSeed = 'moonmelon';
    state.tool = 'can';
    state.plots = [
      plot('sunberry', 1, 1), plot('moonmelon', 0.55, 1), plot('goldpumpkin', 0.8, 1), plot('starcarrot', 0.35, 0),
      plot('sunberry', 0.3, 1), plot('moonmelon', 1, 1), plot('sunberry', 1, 1), plot('starcarrot', 0.65, 1),
      plot('goldpumpkin', 0.45, 0), plot('moonmelon', 0.2, 1), plot('starcarrot', 1, 1), plot('sunberry', 0.6, 1),
    ];
    state.messages = [
      'Day 12: the Summer sun is ripening the Moonmelons!',
      'Goldpumpkins are almost ready — worth 32c each.',
      'Watered beds grow when the day ends.',
    ];
    // the can hovers over a thirsty bed, mid-watering
    state.demoCursor = { x: 660, y: 330, inside: true };
    state.particles = [
      { kind: 'drop', x: 640, y: 350, vy: 90, life: 0.9 },
      { kind: 'drop', x: 655, y: 365, vy: 90, life: 0.8 },
      { kind: 'drop', x: 625, y: 360, vy: 90, life: 0.85 },
      { kind: 'spark', x: 940, y: 220, vy: -20, life: 0.9 },
    ];
  } else if (name === 'water') {
    state.day = 6;
    state.coins = 62;
    state.earned = 30;
    state.weather = 'sunny';
    state.seeds = { sunberry: 2, moonmelon: 3, starcarrot: 2, goldpumpkin: 1, frostberry: 1 };
    state.harvest = { sunberry: 2 };
    state.selectedSeed = 'sunberry';
    state.tool = 'can';
    state.plots = [
      plot('sunberry', 0.25, 0), plot('sunberry', 0.4, 1), plot('moonmelon', 0.15, 0), plot(null, 0, 0),
      plot('sunberry', 0.55, 1), plot(null, 0, 0), plot('moonmelon', 0.3, 0), plot(null, 0, 0),
      plot(null, 0, 0), plot('sunberry', 0.1, 0), plot(null, 0, 0), plot(null, 0, 0),
    ];
    state.messages = [
      'Day 6: Spring rain is coming — water the sprouts first!',
      'Planted Sunberry in bed 1. Water it!',
      'Watered beds grow when the day ends.',
    ];
    state.demoCursor = { x: 470, y: 300, inside: true };
    state.particles = [
      { kind: 'drop', x: 450, y: 320, vy: 90, life: 0.9 },
      { kind: 'drop', x: 465, y: 335, vy: 90, life: 0.8 },
      { kind: 'drop', x: 440, y: 330, vy: 90, life: 0.85 },
      { kind: 'drop', x: 475, y: 350, vy: 90, life: 0.7 },
    ];
  } else if (name === 'harvest') {
    state.day = 18;
    state.coins = 246;
    state.earned = 214;
    state.weather = 'sunny';
    state.seeds = { sunberry: 1, moonmelon: 1, starcarrot: 3, goldpumpkin: 2, frostberry: 0 };
    state.harvest = { goldpumpkin: 3, starcarrot: 4, moonmelon: 2, sunberry: 6 };
    state.selectedSeed = 'goldpumpkin';
    state.tool = 'basket';
    state.plots = [
      plot('goldpumpkin', 1, 1), plot('starcarrot', 1, 1), plot('goldpumpkin', 1, 1), plot('moonmelon', 0.7, 1),
      plot('starcarrot', 1, 1), plot('goldpumpkin', 0.9, 1), plot('sunberry', 1, 1), plot('starcarrot', 0.5, 1),
      plot('moonmelon', 1, 1), plot('goldpumpkin', 1, 1), plot('starcarrot', 1, 1), plot('sunberry', 0.85, 0),
    ];
    state.messages = [
      'Day 18: Autumn harvest! Goldpumpkins are worth 48c in season!',
      'Picked a ripe Goldpumpkin! Sell it at the market.',
      'Sold 6 crops for 96 coins!',
    ];
    state.demoCursor = { x: 850, y: 210, inside: true };
    state.particles = [
      { kind: 'spark', x: 830, y: 200, vy: -20, life: 0.9 },
      { kind: 'spark', x: 870, y: 230, vy: -20, life: 0.8 },
      { kind: 'spark', x: 470, y: 210, vy: -20, life: 0.85 },
    ];
    state.floaters = [
      { text: '+1 harvest', x: 850, y: 190, life: 0.9, color: '#2d6a2e' },
    ];
  } else if (name === 'winter') {
    state.day = 22;
    state.coins = 158;
    state.earned = 126;
    state.weather = 'snow';
    state.seeds = { sunberry: 0, moonmelon: 0, starcarrot: 1, goldpumpkin: 0, frostberry: 4 };
    state.harvest = { frostberry: 3, starcarrot: 2 };
    state.selectedSeed = 'frostberry';
    state.tool = 'can';
    state.plots = [
      plot('frostberry', 0.6, 1), plot('frostberry', 1, 1), plot('frostberry', 0.3, 1), plot('starcarrot', 0.8, 0),
      plot('frostberry', 0.45, 1), plot(null, 0, 0), plot('frostberry', 1, 1), plot('starcarrot', 0.2, 0),
      plot(null, 0, 0), plot('frostberry', 0.75, 1), plot(null, 0, 0), plot('frostberry', 0.15, 0),
    ];
    state.messages = [
      'Day 22: snow over Sunvale. Frostberries love it.',
      'Winter has arrived! Frostberry crops grow faster now.',
      'Frostberries sell for 27c in Winter.',
    ];
    state.demoCursor = { x: 560, y: 480, inside: true };
    state.particles = [
      { kind: 'drop', x: 545, y: 500, vy: 90, life: 0.9 },
      { kind: 'drop', x: 560, y: 515, vy: 90, life: 0.8 },
    ];
  }
  void CROPS;
}
