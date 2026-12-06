// SUDS & STARS — input: mouse and keyboard, and the walk-then-act rule.
// One job: turn clicks and keys into "Nia walks there, then the hotspot acts".

import { HOTSPOTS } from './config.js';
import { inventorySlots } from './render.js';
import { advanceDialogue, arriveAt, say } from './state.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

export function installInput(canvas, state, sfx) {
  let hoverIndex = -1;

  function setHover(x, y) {
    const hs = state.phase === 'play' ? hotspotAt(x, y) : null;
    state.hover = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPos(canvas, event);
    setHover(x, y);
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPos(canvas, event);
    sfx.blip();

    if (state.phase === 'title') {
      state.phase = 'play';
      say(state, 'NIA', 'Night shift. One dream in the wash, one ghost in the dryers, and a sock with no match.');
      return;
    }
    if (state.phase === 'won') {
      // run it back: a fresh shift, same laundromat
      const fresh = state.__fresh();
      Object.assign(state, fresh);
      state.phase = 'title';
      return;
    }

    // dialogue open: a click advances it, nothing else happens
    if (state.dialogueOpen) {
      advanceDialogue(state);
      return;
    }

    // inventory strip: pick an item up (or put it back down)
    for (const slot of inventorySlots(state)) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
        state.selected = state.selected === slot.id ? null : slot.id;
        sfx.pick();
        return;
      }
    }

    // a hotspot: walk there first, act on arrival
    const hs = hotspotAt(x, y);
    if (hs) {
      sfx.thunk();
      state.nia.walkTo = hs.standX;
      state.nia.pendingHotspot = hs.id;
      return;
    }

    // bare floor: just walk there
    if (y > 480 && y < 640) {
      state.nia.walkTo = Math.max(60, Math.min(1220, x));
      state.nia.pendingHotspot = null;
    }
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const ids = HOTSPOTS.map((h) => h.id);
      hoverIndex = (hoverIndex + 1) % ids.length;
      const hs = HOTSPOTS[hoverIndex];
      state.hover = hs.id;
      state.nia.walkTo = hs.standX;
      state.nia.pendingHotspot = hs.id;
      return;
    }
    if (event.key === 'Enter' && state.hover) {
      const hs = HOTSPOTS.find((h) => h.id === state.hover);
      state.nia.walkTo = hs.standX;
      state.nia.pendingHotspot = hs.id;
      return;
    }
    if (event.key === 'Escape' && state.dialogueOpen) {
      advanceDialogue(state);
    }
    if ((event.key === 'i' || event.key === 'I') && state.inventory.length > 0) {
      state.selected = state.selected
        ? null
        : state.inventory[0];
    }
    // Number keys pick an inventory item straight from the strip.
    if ((event.key === '1' || event.key === '2') && state.inventory.length > 0) {
      const idx = Number(event.key) - 1;
      if (idx < state.inventory.length) {
        state.selected = state.inventory[idx];
        sfx.pick();
      }
    }
    // Space advances a dialogue line, like a click.
    if (event.key === ' ' && state.dialogueOpen) {
      event.preventDefault();
      advanceDialogue(state);
    }
  });

  // Make the canvas focusable so keyboard play works without a click first.
  canvas.tabIndex = 0;
}

// Called every frame by main.js: move Nia, and fire the pending hotspot on arrival.
export function updateWalk(state, dt) {
  const nia = state.nia;
  if (nia.walkTo === null) return;
  const speed = 340; // px per second — brisk, never leaves the player waiting
  const dx = nia.walkTo - nia.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    nia.x = nia.walkTo;
    nia.walkTo = null;
    nia.bob = 0;
    if (nia.pendingHotspot) {
      const id = nia.pendingHotspot;
      nia.pendingHotspot = null;
      arriveAt(state, id, say);
    }
    return;
  }
  nia.facing = dx > 0 ? 1 : -1;
  nia.x += Math.sign(dx) * step;
  nia.bob += dt;
}
