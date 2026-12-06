// SUDS & STARS — render: everything the player sees, painted on one canvas.
// One job: draw the laundromat, the people in it, and the UI. No logic lives here
// except "what does this state look like".

import { PALETTE as P, VIEW, HOTSPOTS, ITEMS } from './config.js';
import { currentLine, speakerStyle, wrapText } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMachine(ctx, x, y, w, h, body, number, glow, porthole) {
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, x, y, w, 26, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`#${number}`, x + 14, y + 21);
  // round porthole window
  const cx = x + w / 2, cy = y + 92;
  ctx.fillStyle = '#12333d';
  ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = porthole || P.washerDoor;
  ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
  if (glow) {
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(cx - 10, cy - 10, 10, 0, Math.PI * 2); ctx.fill();
  }
  // little control dots
  ctx.fillStyle = '#fff8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x + w - 26 - i * 18, y + 46, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGhost(ctx, x, y, t) {
  const bob = Math.sin(t * 2.2) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = P.ghost;
  ctx.beginPath();
  ctx.moveTo(-26, 26);
  ctx.quadraticCurveTo(-30, -22, 0, -26);
  ctx.quadraticCurveTo(30, -22, 26, 26);
  ctx.quadraticCurveTo(13, 16, 0, 26);
  ctx.quadraticCurveTo(-13, 16, -26, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303f';
  ctx.beginPath(); ctx.arc(-10, -4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -4, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 10, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawNia(ctx, x, y, facing, bob, walking) {
  ctx.save();
  ctx.translate(x, y);
  const step = walking ? Math.sin(bob * 10) * 5 : 0;
  // legs
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-10 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(10 - step, 0); ctx.stroke();
  // apron body — the yellow silhouette that reads at 300px
  ctx.fillStyle = P.apron;
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.quadraticCurveTo(-24, -104, 0, -106);
  ctx.quadraticCurveTo(24, -104, 20, -58);
  ctx.quadraticCurveTo(0, -48, -20, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(-20, -100, 40, 16);
  // head
  ctx.fillStyle = P.skin;
  ctx.beginPath(); ctx.arc(0, -122, 17, 0, Math.PI * 2); ctx.fill();
  // hair bun + fringe
  ctx.fillStyle = P.hair;
  ctx.beginPath(); ctx.arc(0, -126, 17, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -140, 8, 0, Math.PI * 2); ctx.fill();
  // eyes
  ctx.fillStyle = '#22303f';
  ctx.beginPath(); ctx.arc(-6 * facing, -122, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6 * facing, -122, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDream(ctx, x, y, t) {
  const pulse = 1 + Math.sin(t * 3) * 0.08;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 8);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a2) * 10, Math.sin(a2) * 10);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303f';
  ctx.beginPath(); ctx.arc(-6, -2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSockIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 44, s / 44);
  ctx.fillStyle = ITEMS.sock.color;
  ctx.beginPath();
  ctx.moveTo(-14, -20); ctx.lineTo(10, -20); ctx.lineTo(10, 4);
  ctx.quadraticCurveTo(22, 8, 20, 16); ctx.quadraticCurveTo(14, 22, 2, 18);
  ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ITEMS.sock.stripe;
  ctx.fillRect(-14, -14, 24, 7);
  ctx.restore();
}

function drawCoinIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
  ctx.fillStyle = ITEMS.coin.color; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9a227'; ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.font = `bold ${Math.round(s * 0.55)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('☾', 0, 1);
  ctx.restore();
}

function drawMoonlightIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255, 243, 176, 0.9)';
  roundRect(ctx, -s * 0.28, -s * 0.42, s * 0.56, s * 0.84, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, -s * 0.12, s * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8fd0ff';
  ctx.beginPath(); ctx.arc(0, -s * 0.12, s * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, s) {
  if (id === 'sock') drawSockIcon(ctx, x, y, s);
  else if (id === 'coin') drawCoinIcon(ctx, x, y, s);
  else if (id === 'moonlight') drawMoonlightIcon(ctx, x, y, s);
}

export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({
    id, x: 520 + i * 84, y: 646, w: 68, h: 52,
  }));
}

export function render(ctx, state) {
  const t = state.time;
  const dawn = state.dawn;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);

  // ---- wall & floor ----
  ctx.fillStyle = P.wall;
  ctx.fillRect(0, 0, VIEW.width, 480);
  ctx.fillStyle = P.wallShadow;
  ctx.fillRect(0, 452, VIEW.width, 28);
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 480, VIEW.width, 240);
  ctx.fillStyle = P.floorDark;
  for (let x = 0; x < VIEW.width; x += 96) {
    ctx.fillRect(x, 480, 4, 240);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let x = 48; x < VIEW.width; x += 96) {
    ctx.fillRect(x, 560, 92, 4);
  }

  // ---- big window, night turning to dawn ----
  const wx = 84, wy = 84, ww = 300, wh = 150;
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  if (dawn > 0.05) {
    sky.addColorStop(0, '#f7b267');
    sky.addColorStop(0.6, '#f4845f');
    sky.addColorStop(1, '#ffd6a5');
  } else {
    sky.addColorStop(0, '#1b2247');
    sky.addColorStop(1, '#3d4a7a');
  }
  ctx.fillStyle = sky;
  roundRect(ctx, wx, wy, ww, wh, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 8;
  roundRect(ctx, wx, wy, ww, wh, 10);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  if (dawn <= 0.05) {
    ctx.fillStyle = P.moon;
    ctx.beginPath(); ctx.arc(wx + 228, wy + 42, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    const stars = [[40, 30], [90, 60], [150, 24], [120, 110], [200, 110], [260, 70], [60, 120]];
    for (const [sx, sy] of stars) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + sx);
      ctx.beginPath(); ctx.arc(wx + sx, wy + sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(wx + 150, wy + 96, 30, 0, Math.PI * 2); ctx.fill();
  }
  // city rooftops in the window
  ctx.fillStyle = dawn > 0.05 ? '#7a4a3a' : '#141a33';
  ctx.fillRect(wx + 8, wy + wh - 34, 60, 34);
  ctx.fillRect(wx + 80, wy + wh - 48, 70, 48);
  ctx.fillRect(wx + 170, wy + wh - 28, 60, 28);
  ctx.fillRect(wx + 240, wy + wh - 42, 52, 42);

  // ---- title strip ----
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUDS & STARS', 420, 122);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#6b5a44';
  ctx.fillText('the laundromat that washes other people\u2019s dreams  ·  3:12 AM', 420, 150);
  ctx.fillStyle = '#2e7f8f';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('NIGHT SHIFT — NIA', 420, 178);

  // ---- washers #5 #6 #7 #8 ----
  const washerGlow = state.flags.sockInWasher
    ? (state.flags.dreamReturned ? '#7dffb0' : '#ffe066')
    : null;
  drawMachine(ctx, 60, 268, 150, 212, P.washerBodyAlt, 5, null, '#cfe9ef');
  drawMachine(ctx, 224, 268, 150, 212, P.washerBody, 6, null, '#cfe9ef');
  drawMachine(ctx, 388, 268, 150, 212, P.washerBody, 7, washerGlow, washerGlow ? '#fff6c9' : '#bfe8ef');
  drawMachine(ctx, 552, 268, 150, 212, P.washerBodyAlt, 8, null, '#cfe9ef');
  // the lost dream tumbling inside #7
  if (!state.flags.dreamReturned) {
    const cx = 463, cy = 360;
    ctx.fillStyle = '#7fb3ff';
    ctx.beginPath(); ctx.arc(cx + Math.sin(t * 1.4) * 14, cy + Math.cos(t * 1.1) * 10, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + Math.sin(t * 1.4) * 14 - 4, cy + Math.cos(t * 1.1) * 10 - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + Math.sin(t * 1.4) * 14 + 4, cy + Math.cos(t * 1.1) * 10 - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  // ---- dryers #2 #3, Mop the ghost in #3 ----
  drawMachine(ctx, 722, 268, 150, 212, P.dryerBody, 2, null, '#d9c2e8');
  drawMachine(ctx, 886, 268, 150, 212, P.dryerBody, 3, null, '#d9c2e8');
  drawGhost(ctx, 961, 360, t);

  // ---- vending machine ----
  ctx.fillStyle = P.vendingBody;
  roundRect(ctx, 1056, 268, 168, 212, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOONLIGHT', 1140, 300);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('1 coin · bottled 2 a.m.', 1140, 324);
  ctx.fillStyle = '#7d2a2a';
  roundRect(ctx, 1080, 340, 120, 84, 8);
  ctx.fill();
  ctx.fillStyle = state.flags.moonlightBought ? '#3a2a1c' : '#fff3b0';
  ctx.beginPath(); ctx.arc(1140, 382, 26, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.moonlightBought) {
    ctx.fillStyle = '#8fd0ff';
    ctx.beginPath(); ctx.arc(1140, 382, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(state.flags.moonlightBought ? 'SOLD OUT' : 'INSERT COIN ↓', 1140, 452);

  // ---- lost-sock bin ----
  ctx.fillStyle = P.binBody;
  roundRect(ctx, 36, 500, 150, 108, 10);
  ctx.fill();
  ctx.fillStyle = '#3f6b3e';
  roundRect(ctx, 36, 500, 150, 18, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOST SOCKS', 111, 592);
  if (!state.flags.binOpened) drawSockIcon(ctx, 111, 486, 40);

  // ---- folding table ----
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(700, 500, 130, 10);
  ctx.fillRect(712, 510, 10, 82);
  ctx.fillRect(808, 510, 10, 82);
  ctx.fillStyle = '#bfe8ef';
  roundRect(ctx, 712, 478, 106, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ff7f9e';
  roundRect(ctx, 724, 470, 82, 16, 6);
  ctx.fill();

  // ---- hotspot hover glow + label ----
  if (state.hover && state.phase === 'play') {
    const hs = HOTSPOTS.find((h) => h.id === state.hover);
    if (hs) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      roundRect(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 16);
      ctx.stroke();
      ctx.fillStyle = 'rgba(43,33,24,0.92)';
      ctx.font = 'bold 16px system-ui, sans-serif';
      const w = ctx.measureText(hs.label).width + 24;
      const lx = Math.max(8, Math.min(VIEW.width - w - 8, hs.x + hs.w / 2 - w / 2));
      roundRect(ctx, lx, hs.y - 36, w, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.textAlign = 'center';
      ctx.fillText(hs.label, lx + w / 2, hs.y - 16);
    }
  }

  // ---- the dream, once freed ----
  if (state.dream.visible) {
    drawDream(ctx, state.dream.x, state.dream.y, t);
  }

  // ---- Nia ----
  const walking = state.nia.walkTo !== null;
  drawNia(ctx, state.nia.x, VIEW.floorY, state.nia.facing, state.nia.bob, walking);

  // ---- dialogue box ----
  const line = currentLine(state);
  if (line) {
    const style = speakerStyle(line.speaker);
    ctx.fillStyle = P.dialogueBg;
    roundRect(ctx, 180, 512, 920, 118, 14);
    ctx.fill();
    ctx.strokeStyle = style.color;
    ctx.lineWidth = 4;
    roundRect(ctx, 180, 512, 920, 118, 14);
    ctx.stroke();
    ctx.fillStyle = style.color;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(style.tag, 204, 540);
    ctx.fillStyle = P.ink;
    ctx.font = '19px system-ui, sans-serif';
    const wrapped = wrapText(ctx, line.text, 872);
    wrapped.slice(0, 3).forEach((l, i) => ctx.fillText(l, 204, 568 + i * 24));
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', 1076, 620);
  }

  // ---- toast ----
  if (state.toast && t < state.toastUntil) {
    ctx.fillStyle = 'rgba(43,33,24,0.92)';
    ctx.font = '16px system-ui, sans-serif';
    const w = ctx.measureText(state.toast).width + 28;
    roundRect(ctx, (VIEW.width - w) / 2, 486, w, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, 506);
  }

  // ---- inventory strip ----
  ctx.fillStyle = P.inventoryBg;
  ctx.fillRect(0, 640, VIEW.width, 80);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', 24, 676);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('click an item, then a machine', 24, 698);
  for (const slot of inventorySlots(state)) {
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#ffe066' : '#4a3d2c';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fill();
    drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + slot.h / 2, 40);
    ctx.fillStyle = selected ? '#2b2118' : '#fff6e0';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const name = ITEMS[slot.id].name;
    ctx.fillText(name, slot.x + slot.w / 2, slot.y + slot.h + 13);
  }
  ctx.fillStyle = '#cbb98f';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.flags.dreamReturned ? '★ dream returned ★' : 'one dream, still in the wash', 1256, 676);

  // ---- title overlay ----
  if (state.phase === 'title') {
    ctx.fillStyle = 'rgba(28,35,64,0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUDS & STARS', VIEW.width / 2, 300);
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.fillText('the laundromat that washes other people\u2019s dreams', VIEW.width / 2, 344);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('A dream got left in Washer #7. Nia is on the night shift.', VIEW.width / 2, 400);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('— click anywhere to start the shift —', VIEW.width / 2, 452);
  }

  // ---- win card: a panel low in the scene, like a dialogue box, so the
  // dawn window stays fully visible above it ----
  if (state.phase === 'won') {
    ctx.fillStyle = 'rgba(28,35,64,0.94)';
    roundRect(ctx, 240, 496, 800, 132, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3;
    roundRect(ctx, 240, 496, 800, 132, 14);
    ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ DREAM RETURNED ★', VIEW.width / 2, 544);
    ctx.fillStyle = '#ffe066';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Pip is on the way home to the kid on the 4th floor.', VIEW.width / 2, 576);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Dawn breaks over the laundromat — click anywhere to run it back', VIEW.width / 2, 604);
  }
}
