// SUDS & STARS — audio: tiny WebAudio bleeps, generated, no sound files.
// One job: click, pickup and win chimes. Silent until the player interacts.

export function makeSfx() {
  let ctx = null;
  function audio() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain) {
    const ac = audio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }
  return {
    blip() { tone(660, 0.08, 'triangle', 0.04); },
    pick() { tone(880, 0.07, 'triangle', 0.05); tone(1320, 0.09, 'sine', 0.03); },
    thunk() { tone(180, 0.12, 'sine', 0.06); tone(120, 0.14, 'triangle', 0.04); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => {
        setTimeout(() => tone(f, 0.28, 'sine', 0.06), i * 110);
      });
    },
  };
}
