// Sunpetal Acres — all sound is synthesised with WebAudio: no audio files, no
// network, nothing to load. A lazy AudioContext starts on the first user gesture.

let ctx = null;
let muted = false;

function ac() {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const audio = ac();
  if (!audio || muted) return;
  const t0 = audio.currentTime + when;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, when = 0) {
  const audio = ac();
  if (!audio || muted) return;
  const t0 = audio.currentTime + when;
  const len = Math.floor(audio.sampleRate * dur);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audio.createBufferSource();
  src.buffer = buf;
  const g = audio.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  src.connect(filter);
  filter.connect(g);
  g.connect(audio.destination);
  src.start(t0);
}

export const sfx = {
  unlock() {
    ac();
  },
  setMuted(m) {
    muted = m;
  },
  click() {
    tone(660, 0.07, 'sine', 0.12);
  },
  plant() {
    tone(420, 0.12, 'sine', 0.16, 0, 640);
    tone(840, 0.1, 'sine', 0.08, 0.06);
  },
  water() {
    noise(0.45, 0.18);
    tone(300, 0.3, 'sine', 0.05, 0, 180);
  },
  harvest() {
    tone(523, 0.1, 'triangle', 0.16);
    tone(659, 0.1, 'triangle', 0.16, 0.08);
    tone(784, 0.16, 'triangle', 0.16, 0.16);
  },
  coin() {
    tone(988, 0.09, 'sine', 0.14);
    tone(1319, 0.18, 'sine', 0.14, 0.08);
  },
  error() {
    tone(160, 0.16, 'square', 0.07, 0, 110);
  },
  chime() {
    tone(392, 0.14, 'sine', 0.12);
    tone(523, 0.14, 'sine', 0.12, 0.12);
    tone(659, 0.22, 'sine', 0.12, 0.24);
  },
};
