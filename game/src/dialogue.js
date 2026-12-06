// SUDS & STARS — dialogue: who is speaking, and how their name looks.
// One job: speaker styles and the current line. The words live in state.js.

export const SPEAKERS = {
  NIA: { color: '#b8860b', tag: 'NIA · night shift' },
  MOP: { color: '#5b7fa6', tag: 'MOP · dryer ghost' },
  'DRYER GHOST': { color: '#5b7fa6', tag: 'MOP · dryer ghost' },
  'WASHER #7': { color: '#2e7f8f', tag: 'WASHER #7' },
  'VENDING MACHINE': { color: '#b03a3a', tag: 'VENDING MACHINE' },
  'PIP THE DREAM': { color: '#7a5fc0', tag: 'PIP · the dream' },
};

export function currentLine(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

export function linesLeft(state) {
  return state.dialogue.length;
}

export function speakerStyle(speaker) {
  return SPEAKERS[speaker] || { color: '#2b2118', tag: speaker };
}

// Wrap a line to fit a pixel width, using the canvas font metrics.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}
