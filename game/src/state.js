// SUDS & STARS — state: the one mutable game state, and the verbs that change it.
// One job: hold flags, inventory, Nia's walk, and the puzzle rules.

import { ITEMS } from './config.js';

export function freshState() {
  return {
    phase: 'title', // title | play | won
    time: 0,
    nia: { x: 640, y: 592, walkTo: null, facing: 1, bob: 0 },
    hover: null, // hotspot id under the cursor
    selected: null, // inventory item id, or null
    inventory: [ITEMS.sock.id, ITEMS.coin.id],
    flags: {
      metGhost: false,
      sockInWasher: false,
      moonlightBought: false,
      dreamReturned: false,
      wrongWasherTries: 0,
      lookedWindow: false,
      binOpened: false,
    },
    dialogue: [], // queued { speaker, text }
    dialogueOpen: false,
    toast: '',
    toastUntil: 0,
    dawn: 0, // 0..1, rises when the dream returns
    dream: { x: 463, y: 360, vy: 0, visible: false },
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selected === id) state.selected = null;
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  state.dialogueOpen = true;
}

export function sayAll(state, lines) {
  for (const [speaker, text] of lines) say(state, speaker, text);
}

export function advanceDialogue(state) {
  state.dialogue.shift();
  if (state.dialogue.length === 0) state.dialogueOpen = false;
}

export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2.6;
}

// The puzzle, in one place: what happens when Nia arrives at a hotspot.
export function arriveAt(state, hotspotId, sayFn) {
  const f = state.flags;
  switch (hotspotId) {
    case 'sockbin': {
      if (!f.binOpened) {
        f.binOpened = true;
        sayFn(state, 'NIA', 'One sock. Blue, one stripe, utterly alone. Somebody on the 4th floor is hopping on one foot right now.');
        sayFn(state, 'NIA', 'I will keep it in the lost-and-found. Or, you know. In my pocket.');
      } else {
        showToast(state, 'Just lint and one very smug dust bunny now.');
      }
      return;
    }
    case 'washer6': {
      f.wrongWasherTries += 1;
      if (f.wrongWasherTries === 1) {
        sayFn(state, 'NIA', 'Washer #6. Towels only. It smells like rain and gives nothing back.');
      } else {
        sayFn(state, 'NIA', 'Still #6. Still towels. The dream is in #7, I know it is.');
      }
      return;
    }
    case 'washer7': {
      if (f.dreamReturned) {
        showToast(state, 'Washer #7 hums a happy little tune now.');
        return;
      }
      if (state.selected === ITEMS.sock.id && !f.sockInWasher) {
        f.sockInWasher = true;
        takeItem(state, ITEMS.sock.id);
        sayFn(state, 'WASHER #7', '*slurp* ... *hmmmm* ... The hum changes key. It sounds almost hopeful.');
        sayFn(state, 'NIA', 'It took the sock! Now it needs moonlight, or the dream will come out wrinkled.');
        return;
      }
      if (state.selected === ITEMS.moonlight.id && f.sockInWasher) {
        takeItem(state, ITEMS.moonlight.id);
        f.dreamReturned = true;
        state.dream.visible = true;
        state.phase = 'won';
        sayFn(state, 'WASHER #7', '*DING!*');
        sayFn(state, 'PIP THE DREAM', 'I remember now! I belong to the kid on the 4th floor! Thank you, thank you —');
        return;
      }
      if (!f.sockInWasher) {
        sayFn(state, 'WASHER #7', 'Something small and blue is tumbling in there, humming a lullaby in a key I do not know.');
        sayFn(state, 'NIA', 'A dream got left in the wash. It needs its sock back before it can go home — and a thimble of moonlight, Mop says.');
      } else {
        sayFn(state, 'NIA', 'The sock is in. The hum is waiting on moonlight — the vending machine sells it for one coin.');
      }
      return;
    }
    case 'dryer3': {
      if (!f.metGhost) {
        f.metGhost = true;
        sayFn(state, 'DRYER GHOST', 'Oh! A customer! I am Mop. I live in Dryer #3. I remember every sock this place ever ate.');
        sayFn(state, 'MOP', 'Washer #7 swallowed a dream tonight. Dreams need their sock back, plus a thimble of moonlight, or they come out wrinkled.');
        sayFn(state, 'NIA', 'Moonlight. From the vending machine, I bet. One coin, one thimble.');
      } else if (f.wrongWasherTries > 0 && !f.dreamReturned) {
        sayFn(state, 'MOP', `You tried Washer #${f.wrongWasherTries > 1 ? '6 again' : '6'}? It still only eats towels. The dream is in #7. I keep the books, I know.`);
      } else if (f.dreamReturned) {
        sayFn(state, 'MOP', 'Pip got home safe. The kid will dream in colour tonight. You did good, night shift.');
      } else {
        sayFn(state, 'MOP', 'Sock in #7, moonlight from the machine. That is the whole recipe. I have seen it a hundred times.');
      }
      return;
    }
    case 'vending': {
      if (f.moonlightBought) {
        showToast(state, 'SOLD OUT of moonlight. The machine blinks, almost apologetic.');
        return;
      }
      if (state.selected === ITEMS.coin.id) {
        takeItem(state, ITEMS.coin.id);
        giveItem(state, ITEMS.moonlight.id);
        f.moonlightBought = true;
        sayFn(state, 'VENDING MACHINE', '*clunk* One thimble of moonlight, bottled at 2 a.m. Handle with both hands.');
        sayFn(state, 'NIA', 'It glows through the glass. Washer #7 is waiting.');
      } else {
        sayFn(state, 'VENDING MACHINE', 'MOONLIGHT — 1 coin. Also: crisps. But mostly moonlight.');
        sayFn(state, 'NIA', 'One coin for a thimble of moonlight. I have exactly one coin.');
      }
      return;
    }
    case 'window': {
      f.lookedWindow = true;
      if (f.dreamReturned) {
        sayFn(state, 'NIA', 'Dawn over the rooftops. The city looks washed clean. Fitting, really.');
      } else {
        sayFn(state, 'NIA', '3 a.m. The city is asleep, except us. Somewhere a kid is dreaming with one sock on.');
      }
      return;
    }
    default:
      return;
  }
}
