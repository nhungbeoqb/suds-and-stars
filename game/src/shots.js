// SUDS & STARS — shots: fixed poses for the maker's screenshots.
// One job: read ?shot= from the URL and set the scene to that moment, so each
// screenshot is a real render of the game code at a chosen beat.
//   ?shot=start    — title card over the bright laundromat
//   ?shot=play     — mid-play: Nia at Washer #7, sock in the wash, ghost peeking
//   ?shot=dialogue — the dryer ghost talking, dialogue bar open
//   ?shot=end      — the dream returned, dawn in the window, win card up

import { say, sayAll } from './state.js';

export function applyShot(state, search) {
  const shot = new URLSearchParams(search).get('shot');
  if (!shot) return;
  if (shot === 'start') {
    state.phase = 'title';
    state.nia.x = 640;
    return;
  }
  state.phase = 'play';
  if (shot === 'play') {
    state.nia.x = 463;
    state.flags.metGhost = true;
    state.flags.binOpened = true;
    state.flags.sockInWasher = true;
    state.inventory = ['coin'];
    state.selected = 'coin';
    state.hover = 'vending';
    say(state, 'WASHER #7', '*slurp* ... *hmmmm* ... The hum changes key. It sounds almost hopeful.');
    return;
  }
  if (shot === 'dialogue') {
    state.nia.x = 961;
    state.flags.metGhost = true;
    sayAll(state, [
      ['DRYER GHOST', 'Oh! A customer! I am Mop. I live in Dryer #3. I remember every sock this place ever ate.'],
      ['MOP', 'Washer #7 swallowed a dream tonight. Dreams need their sock back, plus a thimble of moonlight.'],
    ]);
    return;
  }
  if (shot === 'end') {
    state.nia.x = 463;
    state.flags.metGhost = true;
    state.flags.sockInWasher = true;
    state.flags.moonlightBought = true;
    state.flags.dreamReturned = true;
    state.inventory = [];
    state.selected = null;
    state.dialogue = [];
    state.dialogueOpen = false;
    state.dream.visible = true;
    state.dream.x = 463;
    state.dream.y = 300;
    state.dawn = 1;
    state.phase = 'won';
    return;
  }
}
