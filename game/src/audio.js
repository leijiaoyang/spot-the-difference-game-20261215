// audio.js — every sound in Double Take is synthesised with WebAudio:
// no audio files, nothing to download, and it works fully offline.
// The context is created lazily on the first user gesture, as browsers ask.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, { dur = 0.16, type = 'sine', gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, { dur: 0.07, type: 'triangle', gain: 0.1 }); }

  // A found difference: a bright two-note chime that climbs with the streak.
  find(streak = 0) {
    const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
    this.tone(base, { dur: 0.18, type: 'triangle', gain: 0.18 });
    this.tone(base * 1.5, { dur: 0.26, type: 'triangle', gain: 0.16, delay: 0.07 });
    this.tone(base * 2, { dur: 0.3, gain: 0.07, delay: 0.14 });
  }

  wrong() {
    this.tone(196, { dur: 0.22, type: 'sawtooth', gain: 0.07, slide: -70 });
    this.tone(147, { dur: 0.26, type: 'sawtooth', gain: 0.06, delay: 0.05, slide: -40 });
  }

  hint() {
    this.tone(1046.5, { dur: 0.3, gain: 0.1 });
    this.tone(1568, { dur: 0.42, gain: 0.07, delay: 0.1 });
  }

  tick() { this.tone(1180, { dur: 0.05, type: 'square', gain: 0.035 }); }

  win() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, { dur: 0.34, type: 'triangle', gain: 0.16, delay: i * 0.13 }));
    this.tone(1318.5, { dur: 0.7, gain: 0.1, delay: 0.8 });
  }

  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      this.tone(f, { dur: 0.36, type: 'triangle', gain: 0.13, delay: i * 0.19 }));
  }

  star(i) { this.tone(880 * Math.pow(2, i * 4 / 12), { dur: 0.4, type: 'triangle', gain: 0.15 }); }
}
