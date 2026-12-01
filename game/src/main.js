// Sunvale Garden — boot, game loop and wiring.
// Canvas is a fixed 1280x800; the page never loads anything over the network.
import { createGameState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, updateParticles } from './input.js';
import { applyShot } from './scenes.js';
import { startMusic } from './audio.js';
import { H, W } from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createGameState();

function restart() {
  state = createGameState();
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) applyShot(state, shot);
}

// A ?shot= name stages a real garden state for screenshots (see scenes.js).
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  state.mouse = { x, y, inside: true };
  state.demoCursor = null; // a real mouse takes over from the staged one
});

canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
});

canvas.addEventListener('click', (event) => {
  startMusic();
  const { x, y } = toGameCoords(event);
  handleClick(state, x, y, restart);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  startMusic();
  handleKey(state, event.key, restart);
});

// Test hook for local playtests: read-only inspection of the live state.
window.__sunvale = {
  state: () => state,
  restart,
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateParticles(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
