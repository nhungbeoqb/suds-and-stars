// SUDS & STARS — config: every number the scene is built from.
// One job: constants, palette, hotspot geometry, item definitions.

export const VIEW = { width: 1280, height: 720, floorY: 592 };

export const PALETTE = {
  wall: '#f6ead2',
  wallShadow: '#e8d5ae',
  floor: '#c98f5f',
  floorDark: '#a96f45',
  tile: '#e9b949',
  washerBody: '#2e7f8f',
  washerBodyAlt: '#3a9aa8',
  washerDoor: '#bfe8ef',
  washerGlow: '#ffe066',
  dryerBody: '#8f5fa8',
  vendingBody: '#d94f4f',
  binBody: '#5b8c5a',
  ink: '#2b2118',
  cream: '#fff6e0',
  night: '#232a4d',
  moon: '#ffe9a8',
  apron: '#f2c230',
  skin: '#f0c297',
  hair: '#4a2c1a',
  ghost: '#eaf6ff',
  dialogueBg: '#fffdf4',
  inventoryBg: '#2b2118',
};

export const HOTSPOTS = [
  {
    id: 'washer7', label: 'Washer #7 — it hums a lullaby',
    x: 388, y: 268, w: 150, h: 212, standX: 463, verb: 'Open',
  },
  {
    id: 'dryer3', label: 'Dryer #3 — something peeks out',
    x: 886, y: 268, w: 150, h: 212, standX: 961, verb: 'Talk',
  },
  {
    id: 'vending', label: 'Vending machine — MOONLIGHT, 1 coin',
    x: 1056, y: 268, w: 168, h: 212, standX: 1140, verb: 'Buy',
  },
  {
    id: 'sockbin', label: 'Lost-sock bin — one sock, unmatched',
    x: 36, y: 500, w: 150, h: 108, standX: 111, verb: 'Look',
  },
  {
    id: 'washer6', label: 'Washer #6 — smells like rain',
    x: 224, y: 268, w: 150, h: 212, standX: 299, verb: 'Open',
  },
  {
    id: 'window', label: 'The big window — 3 a.m. over the city',
    x: 84, y: 84, w: 300, h: 150, standX: 234, verb: 'Look',
  },
];

export const ITEMS = {
  sock: { id: 'sock', name: 'Lost sock', color: '#7fb3ff', stripe: '#ff7f9e' },
  coin: { id: 'coin', name: 'Moonlight coin', color: '#ffe066', stripe: '#c9a227' },
  moonlight: { id: 'moonlight', name: 'Thimble of moonlight', color: '#fff3b0', stripe: '#8fd0ff' },
};

export const DREAM = { name: 'Pip', owner: 'a kid on the 4th floor' };
