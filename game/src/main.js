// SUNHAUL LAGOON — boot, input wiring and the frame loop.

import { Game, stageShot } from './game.js';
import { draw, W, H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const G = new Game();
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(G, shot);
else if (!G.contract) G.pickContract();

if (params.get('help') === '1') G.overlay = 'help';

// Debug / audit handle: lets a headless check drive the real state machine.
window.__sunhaul = G;

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const p = canvasPos(ev);
  G.mouseX = p.x;
  G.mouseAim = true;
});
canvas.addEventListener('pointerdown', (ev) => {
  ev.preventDefault();
  canvas.setPointerCapture?.(ev.pointerId);
  const p = canvasPos(ev);
  G.mouseX = p.x;
  G.mouseAim = true;
  G.press();
});
canvas.addEventListener('pointerup', (ev) => {
  ev.preventDefault();
  G.release();
});
canvas.addEventListener('pointercancel', () => G.release());

const HANDLED = new Set([
  'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyA', 'KeyB', 'KeyD', 'KeyH', 'KeyJ', 'KeyM', 'KeyN', 'KeyS', 'KeyW',
  'Enter', 'Escape',
]);

window.addEventListener('keydown', (ev) => {
  if (HANDLED.has(ev.code)) ev.preventDefault();
  if (ev.repeat) return;
  G.keys[ev.code] = true;
  if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight' ||
      ev.code === 'KeyA' || ev.code === 'KeyD') G.mouseAim = false;
  G.key(ev.code);
});
window.addEventListener('keyup', (ev) => {
  G.keys[ev.code] = false;
  if (ev.code === 'Space') G.release();
});

// Ambient lagoon soundscape on a loose timer (only after first interaction,
// which the browser requires before audio can start anyway).
let ambientIn = 6;
function ambient(dt) {
  ambientIn -= dt;
  if (ambientIn <= 0) {
    ambientIn = 7 + Math.random() * 9;
    if (Math.random() < 0.55) sfx.wave(); else sfx.gull();
  }
}

let last = performance.now();
function frame(tms) {
  const dt = Math.min(0.05, (tms - last) / 1000);
  last = tms;
  G.update(dt);
  ambient(dt);
  draw(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
