// LANTERN MARKET audio. Tiny WebAudio blips — no assets, no network.
// Every sound is a short oscillator envelope; the context is created on
// the first user gesture so browsers allow it.
let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type = 'sine', gain = 0.08) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}

export const sfx = {
  flipper() { blip(220, 0.06, 'square', 0.05); },
  bumper() { blip(520, 0.08, 'triangle', 0.07); },
  target() { blip(660, 0.09, 'sine', 0.08); },
  order() { blip(523, 0.12, 'sine', 0.09); setTimeout(() => blip(784, 0.16, 'sine', 0.09), 90); },
  ride() { blip(880, 0.2, 'sine', 0.08); setTimeout(() => blip(1174, 0.24, 'sine', 0.08), 110); },
  launch() { blip(330, 0.15, 'triangle', 0.06); },
  jackpot() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.2, 'sine', 0.1), i * 100));
  },
  drain() { blip(180, 0.3, 'sawtooth', 0.05); },
};
