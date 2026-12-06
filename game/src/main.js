// SUDS & STARS — main: the game loop and the wiring between the files.
// One job: boot the canvas, run the frame loop, and keep the scene's time.

import { freshState } from './state.js';
import { render } from './render.js';
import { installInput, updateWalk } from './input.js';
import { makeSfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = freshState();
// Replay hook used by input.js: hand it a factory for a fresh shift.
state.__fresh = () => freshState();

const sfx = makeSfx();
installInput(canvas, state, sfx);

// A screenshot pose (?shot=...) sets the scene before the first frame.
applyShot(state, window.location.search);

let last = performance.now();
let prevPhase = state.phase;

// A hidden tab freezes requestAnimationFrame; reset the clock on return so
// Nia does not teleport across the laundromat on the next frame.
document.addEventListener('visibilitychange', () => {
  last = performance.now();
});

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  updateWalk(state, dt);

  // Dawn breaks slowly once the dream is free; the dream floats home.
  if (state.flags.dreamReturned && state.dawn < 1) {
    state.dawn = Math.min(1, state.dawn + dt * 0.4);
  }
  if (state.dream.visible && state.dream.y > 240) {
    state.dream.y -= dt * 26;
  }
  if (state.phase === 'won' && prevPhase !== 'won') {
    sfx.win();
  }
  prevPhase = state.phase;

  render(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
