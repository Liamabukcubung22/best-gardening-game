// Sunvale Garden — tiny synthesised sounds and a gentle music loop.
// Everything is made with the Web Audio API; no audio files are loaded.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A soft pentatonic walk, one note every ~2.4 s, quiet enough to ignore.
const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 440.0, 523.25];

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  else startMusic();
  return muted;
}

function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted) return;
  try {
    const ac = audioCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ac.currentTime + when;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch { /* audio is a garnish, never a crash */ }
}

export function playPlant() {
  tone(392, 0.18, 'triangle', 0.14);
  tone(523.25, 0.22, 'triangle', 0.1, 0.08);
}

export function playWater() {
  tone(880, 0.12, 'sine', 0.07);
  tone(659.25, 0.14, 'sine', 0.07, 0.07);
  tone(523.25, 0.2, 'sine', 0.07, 0.14);
}

export function playHarvest() {
  tone(523.25, 0.14, 'triangle', 0.14);
  tone(659.25, 0.14, 'triangle', 0.14, 0.09);
  tone(783.99, 0.26, 'triangle', 0.14, 0.18);
}

export function playCoin() {
  tone(987.77, 0.12, 'sine', 0.1);
  tone(1318.5, 0.24, 'sine', 0.1, 0.08);
}

export function playError() {
  tone(160, 0.18, 'square', 0.05);
}

export function playDay() {
  tone(440, 0.16, 'triangle', 0.09);
  tone(554.37, 0.2, 'triangle', 0.09, 0.1);
}

export function startMusic() {
  if (muted || musicTimer) return;
  try {
    audioCtx();
  } catch { return; }
  musicTimer = window.setInterval(() => {
    if (muted) return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    tone(note, 1.6, 'sine', 0.035);
  }, 2400);
}

export function stopMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
}
