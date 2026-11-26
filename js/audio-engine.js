/**
 * ANALOG DARKROOM: 1988 — PROCEDURAL WEB AUDIO ENGINE
 * Synthesizes late-night 1988 Tokyo Citypop/Lo-Fi chords, vinyl crackle,
 * mechanical Nikon SLR shutter clicks, liquid developer sloshing, and rarity fanfares.
 */
class DarkroomAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.step = 0;
    this.masterGain = null;
    this.lastSloshTime = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.42;
    this.masterGain.connect(this.ctx.destination);

    this.startVinylCrackle();
    this.startBGM();
  }

  toggleMute() {
    this.init();
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.05);
    }
    return !this.muted;
  }

  // Subtle warm analog vinyl surface noise
  startVinylCrackle() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const r = Math.random();
      data[i] = r > 0.9985 ? (Math.random() * 0.35 - 0.175) : (Math.random() * 0.008 - 0.004);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.18;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  // Late-night 1988 Tokyo Rhodes/Synth Citypop loop
  startBGM() {
    if (this.bgmRunning || !this.ctx) return;
    this.bgmRunning = true;

    // Lush 4-bar chord progression: Fmaj7 -> Em7 -> Dm7 -> G13
    const chords = [
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [164.81, 196.00, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [196.00, 246.94, 293.66, 329.63]  // G13
    ];
    const bassNotes = [87.31, 82.41, 73.42, 98.00];

    const playStep = () => {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const bar = Math.floor(this.step / 4) % chords.length;
      const beatInBar = this.step % 4;

      // Play warm electric piano chord on beat 0 and syncopated beat 2.5
      if (beatInBar === 0 || beatInBar === 2) {
        const chord = chords[bar];
        chord.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const filter = this.ctx.createBiquadFilter();

          osc.type = idx % 2 === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, now);

          filter.type = "lowpass";
          filter.frequency.setValueAtTime(950, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.045, now + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);

          osc.start(now);
          osc.stop(now + 1.45);
        });
      }

      // Soft warm bass on beat 0 & 3
      if (beatInBar === 0 || beatInBar === 3) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = "sine";
        bassOsc.frequency.setValueAtTime(bassNotes[bar], now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(0.08, now + 0.03);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        bassOsc.connect(bassGain);
        bassGain.connect(this.masterGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.6);
      }

      this.step++;
    };

    playStep();
    this.bgmTimer = setInterval(playStep, 520);
  }

  // Mechanical SLR Aperture Dial Click
  playHoverTick() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  // Authentic Mechanical SLR Shutter Slap + Film Advance + Xenon Flash
  playShutterSnap() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Mirror slap & shutter curtain noise burst
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.14, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const env = Math.exp(-i / (this.ctx.sampleRate * 0.028));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2200, now);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);

    // 2. Xenon flash high-voltage capacitor discharge ping
    const flashOsc = this.ctx.createOscillator();
    const flashGain = this.ctx.createGain();
    flashOsc.type = "sine";
    flashOsc.frequency.setValueAtTime(3200, now + 0.01);
    flashOsc.frequency.exponentialRampToValueAtTime(980, now + 0.18);
    flashGain.gain.setValueAtTime(0.14, now + 0.01);
    flashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    flashOsc.connect(flashGain);
    flashGain.connect(this.masterGain);
    flashOsc.start(now + 0.01);
    flashOsc.stop(now + 0.2);

    // 3. Film advance lever ratchet (0.22s later)
    for (let k = 0; k < 4; k++) {
      const t = now + 0.22 + k * 0.032;
      const rOsc = this.ctx.createOscillator();
      const rGain = this.ctx.createGain();
      rOsc.type = "square";
      rOsc.frequency.setValueAtTime(900 + k * 140, t);
      rGain.gain.setValueAtTime(0.07, t);
      rGain.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
      rOsc.connect(rGain);
      rGain.connect(this.masterGain);
      rOsc.start(t);
      rOsc.stop(t + 0.025);
    }
  }

  // Wrong answer mechanical shutter lock buzz
  playErrorBuzz() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.24);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  // Developer tray liquid slosh Foley
  playTraySlosh(intensity = 0.5) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastSloshTime < 0.16) return;
    this.lastSloshTime = now;

    const dur = 0.18;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin((i / data.length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420 + intensity * 550, now);
    filter.Q.value = 3.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08 + intensity * 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  // Rarity-scaled harmonic reveal fanfare
  playRevealFanfare(rarityLevel = 1) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const baseArp = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6
    const epicArp = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98]; // Cmaj9#11 sparkle
    const notes = rarityLevel >= 4 ? epicArp : baseArp;

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = rarityLevel >= 5 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.75);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.78);
    });
  }
}