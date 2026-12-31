// ===== Sound and music (synthesised with WebAudio) =====
// Phones start sound only after a touch; a silent looping HTML audio element keeps it audible on an iPhone in silent mode.
const SND = {
  ctx: null, on: true, mus: true, master: null, mg: null, el: null,
  init() {
    try {
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; this.master = this.ctx.createGain(); this.master.gain.value = 2.3; this.mg = this.ctx.createGain(); this.mg.gain.value = 1.05; this.mg.connect(comp); this.master.connect(comp); comp.connect(this.ctx.destination); }
      try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
      if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => { }); }
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0); this.keepAlive();
    } catch (e) { }
  },
  keepAlive() {
    if (!this.on && !this.mus) { if (this.el) try { this.el.pause(); } catch (e) { } return; }
    try {
      if (!this.el) { const n = 4000, buf = new Uint8Array(44 + n), v = new DataView(buf.buffer), str = (o, t) => { for (let i = 0; i < t.length; i++) buf[o + i] = t.charCodeAt(i); }; str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) buf[44 + i] = 128; let bin = ''; for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]); const el = document.createElement('audio'); el.src = 'data:audio/wav;base64,' + btoa(bin); el.loop = true; el.setAttribute('playsinline', ''); el.setAttribute('x-webkit-airplay', 'deny'); try { el.disableRemotePlayback = true; } catch (e) { } this.el = el; }
      if (this.el.paused) { const p = this.el.play(); if (p && p.catch) p.catch(() => { }); }
    } catch (e) { }
  },
  tone(type, f0, f1, dur, vol, delay, out, at) {
    const c = this.ctx; if (!c) return; const t = at === undefined ? c.currentTime + (delay || 0) : at, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = type; lp.type = 'lowpass'; lp.frequency.value = 3200; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(lp); lp.connect(g); g.connect(out || this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, delay, freq, q, out, at) { const c = this.ctx; if (!c) return; const t = at === undefined ? c.currentTime + (delay || 0) : at, n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1800; if (q) f.Q.value = q; s.buffer = b; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out || this.master); s.start(t); },
  play(n) {
    if (!this.ctx || !this.on) return; const T = (a, b, c, d, e) => this.tone(a, b, c, d, e[0], e[1] || 0);
    switch (n) {
      case 'tap': T('square', 900, 1200, 0.05, [0.035]); break;
      case 'step': this.noise(0.04, 0.03, 0, 900 + Math.random() * 500); break;
      case 'talk': T('triangle', 420 + Math.random() * 180, 480, 0.05, [0.04]); break;
      case 'good': [523, 659, 784, 1047].forEach((f, i) => T('triangle', f, f, 0.14, [0.08, i * 0.07])); break;
      case 'big': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { T('triangle', f, f, 0.24, [0.08, i * 0.09]); T('square', f / 2, f / 2, 0.2, [0.03, i * 0.09]); }); break;
      case 'bad': T('square', 300, 140, 0.35, [0.06]); break;
      case 'door': this.noise(0.08, 0.09, 0, 500); T('triangle', 200, 120, 0.12, [0.07, 0.05]); break;
      case 'coin': T('square', 880, 880, 0.08, [0.05]); T('square', 1320, 1320, 0.16, [0.05, 0.08]); break;
      case 'idea': [1200, 1500, 2000].forEach((f, i) => T('sine', f, f * 1.05, 0.12, [0.05, i * 0.07])); break;
      case 'hit': T('square', 700, 1050, 0.09, [0.06]); break;
      case 'miss': T('square', 240, 180, 0.14, [0.05]); break;
      case 'phone': [0, 0.12, 0.24].forEach(d => { T('square', 1180, 1180, 0.06, [0.045, d]); T('square', 940, 940, 0.06, [0.035, d + 0.06]); }); break;
      case 'engine': T('sawtooth', 60, 130, 1.2, [0.03]); this.noise(1.2, 0.03, 0, 220, 0.8); break;
      case 'bell': T('sine', 1568, 1568, 0.9, [0.06]); T('sine', 784, 784, 1.2, [0.05]); break;
      case 'woof': T('square', 420, 700, 0.12, [0.07]); T('square', 450, 720, 0.12, [0.07, 0.2]); break;
      case 'meow': T('sawtooth', 560, 900, 0.36, [0.04]); break;
      case 'night': [523, 440, 392, 330].forEach((f, i) => T('sine', f, f, 0.3, [0.06, i * 0.2])); break;
      case 'tick': T('square', 1500, 1500, 0.03, [0.05]); break;
      case 'boom': this.noise(0.7, 0.16, 0, 160, 0.5); this.noise(0.4, 0.05, 0.08, 2400, 0.7); break;
      case 'fail': [392, 370, 349, 262].forEach((f, i) => T('triangle', f, f, 0.36, [0.08, i * 0.28])); break;
    }
  },
  // --- music: a small sequencer ---
  song: null, step: 0, next: 0, tm: null, jing: 0,
  music(name) { if (this.song === name) return; this.song = name; this.step = 0; this.next = 0; if (!this.tm) this.tm = setInterval(() => this.tickMusic(), 90); },
  tickMusic() {
    const c = this.ctx, S = SONGS[this.song]; if (!c || !S || !this.mus || c.state !== 'running' || document.hidden) { this.next = 0; return; } if (!this.next) this.next = c.currentTime + 0.06;
    while (this.next < c.currentTime + 0.36) { const i = this.step % S.len, t = this.next, bar = Math.floor(i / 8), ch = S.ch[bar % S.ch.length]; const m = S.mel[i]; if (m) this.tone(S.lead || 'triangle', NF(m), NF(m), S.dur || 0.42, S.v || 0.09, 0, this.mg, t);
      if (S.harm && m) this.tone('sine', NF(m) * 2, NF(m) * 2, 0.3, 0.018, 0, this.mg, t); if (i % 8 === 0) this.tone('triangle', NF(ch[0]) / 2, NF(ch[0]) / 2, 0.7, 0.1, 0, this.mg, t); if (i % 8 === 4) this.tone('triangle', NF(ch[2]) / 2, NF(ch[2]) / 2, 0.5, 0.07, 0, this.mg, t); if (S.arp && i % 2 === 0) { const n = ch[[0, 1, 2, 1][(i >> 1) % 4]]; this.tone('sine', NF(n), NF(n), 0.3, 0.035, 0, this.mg, t); }
      if (this.jing > 1 && i % 2 === 0) this.noise(0.05, i % 4 === 0 ? 0.03 : 0.016, 0, 7600, 2.4, this.mg, t); this.next += S.t; this.step++; }
  },
  setSnd(v) { this.on = v; this.init(); if (v) this.play('good'); }, setMus(v) { this.mus = v; this.init(); if (!v) this.next = 0; }
};
const NN = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const NFC = {}; function NF(n) { if (NFC[n]) return NFC[n]; const o = +n.slice(-1), k = NN[n.slice(0, -1)]; return NFC[n] = 440 * Math.pow(2, (k - 9) / 12 + (o - 4)); }
const mel = (s) => s.trim().split(/\s+/).map(q => q === '.' ? null : q);
const SONGS = {
  day: { t: 0.26, len: 128, arp: 1, ch: [['G4', 'B4', 'D5'], ['E4', 'G4', 'B4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['G4', 'B4', 'D5'], ['B3', 'D4', 'F#4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4']], mel: mel('B4 . D5 . G5 . D5 . E5 . . D5 B4 . . . C5 . E5 . G5 . E5 . D5 . . . A4 . B4 C5 B4 . D5 . G5 . A5 . F#5 . . E5 D5 . . . E5 . D5 . C5 . B4 . A4 . B4 . G4 . . . D5 . . B4 G4 . . . B4 . . A4 G4 . . . E5 . D5 . C5 . . . D5 . C5 B4 A4 . . . B4 . . . D5 . . . F#5 . E5 . D5 . . . C5 . B4 . A4 . C5 . B4 . A4 . G4 . . .') },
  night: { t: 0.34, len: 64, arp: 1, v: 0.06, dur: 0.7, lead: 'sine', ch: [['E4', 'G4', 'B4'], ['C4', 'E4', 'G4'], ['G4', 'B4', 'D5'], ['D4', 'F#4', 'A4']], mel: mel('B4 . . . . . G4 . E5 . . . . . D5 . D5 . . . B4 . . . A4 . . . . . . . G4 . . . B4 . . . E5 . . . G5 . . . F#5 . . . D5 . . . A4 . . . . . . .') },
  title: { t: 0.24, len: 64, arp: 1, harm: 1, ch: [['G4', 'B4', 'D5'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['G4', 'B4', 'D5'], ['E4', 'G4', 'B4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['G4', 'B4', 'D5']], mel: mel('D5 . G5 . B5 . A5 G5 E5 . G5 . C6 . B5 . A5 . F#5 . D5 . E5 F#5 G5 . . . . . D5 . G5 . B5 . B5 . A5 G5 E5 . C5 . E5 . G5 . F#5 . A5 . D5 . F#5 . G5 . . . . . . .') },
  // Auld Lang Syne: traditional melody (public domain)
  auld: { t: 0.27, len: 128, arp: 1, harm: 1, v: 0.1, dur: 0.5, ch: [['F4', 'A4', 'C5'], ['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['A#3', 'D4', 'F4'], ['F4', 'A4', 'C5'], ['C4', 'E4', 'G4'], ['D4', 'F4', 'A4'], ['F4', 'A4', 'C5']], mel: mel('F4 . . F4 F4 . A4 . G4 . . F4 G4 . A4 . F4 . . F4 A4 . C5 . D5 . . . . . D5 . C5 . . A4 A4 . F4 . G4 . . F4 G4 . A4 . F4 . . D4 D4 . C4 . F4 . . . . . D5 . C5 . . A4 A4 . F4 . G4 . . F4 G4 . D5 . C5 . . A4 A4 . C5 . D5 . . . . . D5 . C5 . . A4 A4 . F4 . G4 . . F4 G4 . A4 . F4 . . D4 D4 . C4 . F4 . . . . . C4 .') }
};
(function () {
  const evs = ['pointerup', 'touchend', 'click', 'keydown'], unlock = () => { SND.init(); if (SND.ctx && SND.ctx.state === 'running') evs.forEach(ev => document.removeEventListener(ev, unlock, true)); }; evs.forEach(ev => document.addEventListener(ev, unlock, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (SND.el) try { SND.el.pause(); } catch (e) { } } else if (SND.ctx) SND.init(); });
})();
