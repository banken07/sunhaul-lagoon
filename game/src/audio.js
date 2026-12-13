// SUNHAUL LAGOON — tiny WebAudio synth: no audio files, everything is
// generated (cast whoosh, splash, reel clicks, catch chime, market bell).

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, filterFreq, gain = 0.1, delay = 0, type = 'lowpass') {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, (dur * a.sampleRate) | 0);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  cast()    { noise(0.35, 2400, 0.06, 0, 'bandpass'); tone(520, 0.3, 'sine', 0.03, 980); },
  splash(big = false) { noise(big ? 0.5 : 0.28, big ? 900 : 1400, big ? 0.16 : 0.09); },
  bite()    { tone(880, 0.09, 'square', 0.05); tone(1174, 0.12, 'square', 0.05, null, 0.09); },
  hook()    { tone(330, 0.16, 'triangle', 0.12, 660); noise(0.2, 1000, 0.1); },
  reel()    { tone(1500 + Math.random() * 500, 0.03, 'square', 0.015); },
  strain()  { tone(140, 0.2, 'sawtooth', 0.035, 110); },
  snap()    { noise(0.12, 3200, 0.14, 0, 'highpass'); tone(1200, 0.25, 'sawtooth', 0.06, 180); },
  escape()  { tone(660, 0.3, 'sine', 0.07, 330); noise(0.3, 800, 0.07); },
  caught(rarity = 0) {
    const base = [523, 587, 659, 784, 1046][Math.min(4, rarity)];
    [0, 4, 7, 12].forEach((semi, i) =>
      tone(base * Math.pow(2, semi / 12), 0.34, 'triangle', 0.1, null, i * 0.09));
    noise(0.4, 700, 0.08);
  },
  coin()    { tone(1568, 0.1, 'square', 0.04); tone(2093, 0.16, 'square', 0.04, null, 0.07); },
  buy()     { tone(784, 0.12, 'triangle', 0.09); tone(1046, 0.2, 'triangle', 0.09, null, 0.1); },
  denied()  { tone(196, 0.22, 'square', 0.06, 147); },
  bell()    { tone(1318, 0.7, 'sine', 0.07); tone(1975, 0.5, 'sine', 0.03); },
  gull()    { tone(1400, 0.18, 'sine', 0.025, 900); tone(1250, 0.22, 'sine', 0.02, 820, 0.22); },
  wave()    { noise(1.4, 500, 0.028); },
};
