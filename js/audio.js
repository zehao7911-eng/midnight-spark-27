// Authentic Web Audio NYE Pyrotechnic Engine: Sparkler Fuse Harp, Thundercloud Shatter, Crystal Ball Surge & 2027 Fanfare!

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Celebratory C-Major-9 / Champagne Pentatonic Constellation Scale
const CHAIN_SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88];

// Festive Uplifting NYE Gala Chord Progression (Fmaj7 -> G6 -> Em7 -> Am9)
const GALA_CHORDS = [
  [53, 57, 60, 64],
  [55, 59, 62, 64],
  [52, 55, 59, 62],
  [57, 60, 64, 67],
];

// Iconic Joyful Auld-Lang-Syne-Inspired 2027 Midnight Brass Phrase
const FINALE_FANFARE = [
  { t: 0.00, n: 60, d: 0.28 },
  { t: 0.24, n: 65, d: 0.42 },
  { t: 0.54, n: 65, d: 0.24 },
  { t: 0.74, n: 69, d: 0.42 },
  { t: 1.04, n: 67, d: 0.34 },
  { t: 1.32, n: 65, d: 0.28 },
  { t: 1.56, n: 67, d: 0.32 },
  { t: 1.84, n: 69, d: 0.42 },
  { t: 2.16, n: 72, d: 0.95 },
];

export class HarborAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.muted = false;

    this.musicActive = false;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.lastSizzleTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.92;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 4.2;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.50;
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1.0;

      this.musicBus.connect(comp);
      this.sfxBus.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      const len = Math.floor(this.ctx.sampleRate * 1.6);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  startShowMusic() {
    this.ensureContext();
    this.musicActive = true;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  stopShowMusic() {
    this.musicActive = false;
  }

  updateMusic(dt, hype = 0, inFinalTen = false) {
    if (!this.musicActive || !this.ctx || this.muted) return;
    const stepDur = inFinalTen ? 0.24 : 0.28;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer += stepDur;

    const t = this.ctx.currentTime + 0.02;
    const step = this.musicStep++;
    const barBeat = step % 8;
    const chord = GALA_CHORDS[Math.floor(step / 8) % GALA_CHORDS.length];

    if (barBeat % 2 === 0) {
      this._playPulseKick(t, barBeat === 0 ? 0.23 : 0.15);
    }
    if (barBeat % 2 === 1) {
      this._playShimmerHat(t, 0.045 + hype * 0.04);
    }
    if (barBeat === 0) {
      chord.forEach((m, idx) => {
        this._playCelesta(t + idx * 0.018, midiToFreq(m), stepDur * 5.2, 0.048 + hype * 0.018, this.musicBus);
      });
    }
    if (hype > 0.22 || inFinalTen) {
      const note = chord[step % chord.length] + (inFinalTen ? 24 : 12);
      this._playCelesta(t, midiToFreq(note), stepDur * 1.4, 0.034 + hype * 0.022, this.musicBus);
    }
  }

  _playPulseKick(time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.12);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.20);
  }

  _playShimmerHat(time, vol) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.055);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.065);
  }

  _playCelesta(time, freq, dur, vol, bus = null) {
    const ctx = this.ctx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, time);
    o2.frequency.setValueAtTime(freq * 2.002, time);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(bus || this.sfxBus);
    o1.start(time);
    o2.start(time);
    o1.stop(time + dur + 0.03);
    o2.stop(time + dur + 0.03);
  }

  _playBrass(time, freq, dur, vol, bus = null) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(2400, time);
    flt.frequency.exponentialRampToValueAtTime(880, time + dur);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(bus || this.sfxBus);
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  // ---- SIGNATURE V3.0 CREATIVE MECHANIC FOLEY ----

  // Crisp Musical Sky-Harp Snap as Sparkler Fuse links each 2027 Wish Star!
  playFuseSnap(linkCount = 1) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const idx = Math.min(CHAIN_SCALE.length - 1, Math.max(0, linkCount - 1));
    const midi = CHAIN_SCALE[idx] + 12;
    this._playCelesta(t, midiToFreq(midi), 0.42, 0.22, this.sfxBus);
    this._playCelesta(t + 0.025, midiToFreq(midi + 7), 0.35, 0.11, this.sfxBus);
  }

  // Subtle Sparkler Sizzle while tracing a golden fuse across the sky
  playFuseSizzle() {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    if (t - this.lastSizzleTime < 0.085) return;
    this.lastSizzleTime = t;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 5400 + Math.random() * 2400;
    bp.Q.value = 2.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.075);
  }

  // Cheeky Thundercloud Short-Circuit Zap when Fuse touches a 2026 Storm Cloud!
  playFuseZap() {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.linearRampToValueAtTime(92, t + 0.18);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.24);

    // Quick electric crackle
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.17);
  }

  // Thundercloud Shatter OR Magical Golden Lasso-Purify Arpeggio!
  playCloudBlast(isPerfectSnap = false, isLassoPurify = false) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this.playFireworkBurst(isLassoPurify ? 9 : (isPerfectSnap ? 6 : 3), isLassoPurify || isPerfectSnap);
    if (isLassoPurify) {
      [72, 76, 79, 84, 88, 91].forEach((m, i) => {
        this._playCelesta(t + i * 0.036, midiToFreq(m), 0.55, 0.14, this.sfxBus);
      });
      this.playCrowdCheer(0.26, 0.8);
    } else if (isPerfectSnap) {
      [72, 79, 84].forEach((m, i) => {
        this._playCelesta(t + i * 0.03, midiToFreq(m), 0.45, 0.15, this.sfxBus);
      });
    }
  }

  // Freehand Sky-Art Sparkler Bloom!
  playSkyArtBloom() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this.playFireworkBurst(4, false);
    [72, 74, 76, 79, 84].forEach((m, i) => {
      this._playCelesta(t + i * 0.032, midiToFreq(m), 0.42, 0.11, this.sfxBus);
    });
  }

  // Monumental 3D Crystal Ball Surge Wave!
  playCrystalSurge() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this.playMortarLaunch(true);
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => {
      this._playBrass(t + i * 0.035, midiToFreq(m - 12), 0.52, 0.09, this.sfxBus);
      this._playCelesta(t + i * 0.035, midiToFreq(m), 0.72, 0.14, this.sfxBus);
    });
    this.playCrowdCheer(0.30, 1.1);
  }

  playMortarLaunch(isSalvo = false) {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isSalvo ? 168 : 148, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(isSalvo ? 0.36 : 0.28, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.20);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(850, t);
    bp.frequency.exponentialRampToValueAtTime(2800, t + 0.34);
    bp.Q.value = 3.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.14, t + 0.04);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.38);
  }

  playFireworkBurst(chainLevel = 1, isSuper = false) {
    this.ensureContext();
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(isSuper ? 128 : 108, t);
    boom.frequency.exponentialRampToValueAtTime(32, t + (isSuper ? 0.36 : 0.26));
    bg.gain.setValueAtTime(0.001, t);
    bg.gain.linearRampToValueAtTime(isSuper ? 0.48 : 0.34, t + 0.006);
    bg.gain.exponentialRampToValueAtTime(0.001, t + (isSuper ? 0.42 : 0.30));
    boom.connect(bg);
    bg.connect(this.sfxBus);
    boom.start(t);
    boom.stop(t + 0.45);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isSuper ? 3400 : 2500, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + 0.38);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(isSuper ? 0.34 : 0.24, t + 0.008);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxBus);
    src.start(t);
    src.stop(t + 0.45);

    const pops = isSuper ? 5 : 3;
    for (let i = 0; i < pops; i++) {
      const pt = t + 0.09 + i * 0.048 + Math.random() * 0.025;
      const psrc = ctx.createBufferSource();
      psrc.buffer = this.noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 4200 + Math.random() * 2600;
      hp.Q.value = 2.2;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.001, pt);
      pg.gain.linearRampToValueAtTime(0.11, pt + 0.002);
      pg.gain.exponentialRampToValueAtTime(0.0008, pt + 0.032);
      psrc.connect(hp);
      hp.connect(pg);
      pg.connect(this.sfxBus);
      psrc.start(pt);
      psrc.stop(pt + 0.04);
    }

    const noteMidi = CHAIN_SCALE[Math.min(CHAIN_SCALE.length - 1, Math.max(0, chainLevel - 1))];
    this._playCelesta(t, midiToFreq(noteMidi + 12), 0.55, 0.16, this.sfxBus);
    if (chainLevel >= 3 || isSuper) {
      this._playCelesta(t + 0.04, midiToFreq(noteMidi + 16), 0.58, 0.12, this.sfxBus);
      this.playCrowdCheer(Math.min(0.24, 0.10 + chainLevel * 0.025), 0.55);
    }
  }

  play2026DigitBlast(idx = 0) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const base = [72, 76, 79, 84][idx % 4];
    this.playFireworkBurst(4 + idx, true);
    this._playBrass(t, midiToFreq(base - 12), 0.36, 0.13, this.sfxBus);
    this._playCelesta(t + 0.03, midiToFreq(base), 0.65, 0.18, this.sfxBus);
  }

  playCometShimmer() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    [72, 76, 79, 84, 88].forEach((m, i) => {
      this._playCelesta(t + i * 0.045, midiToFreq(m), 0.38, 0.11, this.sfxBus);
    });
  }

  playCometCatch() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    this.playFireworkBurst(8, true);
    [60, 67, 72, 76, 79].forEach((m, i) => {
      this._playBrass(t + i * 0.03, midiToFreq(m), 0.45, 0.11, this.sfxBus);
    });
  }

  playCountdownBell(secLeft) {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const pitch = secLeft <= 3 ? 76 : (secLeft <= 5 ? 74 : 72);
    this._playCelesta(t, midiToFreq(pitch), 0.72, secLeft <= 3 ? 0.22 : 0.14, this.sfxBus);
    this._playCelesta(t, midiToFreq(pitch - 12), 0.85, 0.10, this.sfxBus);
  }

  playCrowdCheer(intensity = 0.20, dur = 0.65) {
    if (!this.ctx || !this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1050, t);
    bp.frequency.linearRampToValueAtTime(1850, t + dur * 0.55);
    bp.Q.value = 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(intensity, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  playMidnight2027Finale() {
    this.ensureContext();
    const t = this.ctx.currentTime;

    [48, 55].forEach((m) => {
      this._playBrass(t, midiToFreq(m), 1.25, 0.14, this.sfxBus);
    });

    FINALE_FANFARE.forEach((step) => {
      this._playBrass(t + step.t, midiToFreq(step.n), step.d, 0.11, this.sfxBus);
      this._playCelesta(t + step.t, midiToFreq(step.n + 12), step.d + 0.25, 0.10, this.sfxBus);
    });

    this.playCrowdCheer(0.32, 1.5);
  }
}
