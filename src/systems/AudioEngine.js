/**
 * WIRATAMA: Jawara Nusantara
 * Sintesis Audio Prosedural Web Audio API (Slendro/Pelog Gamelan Ambience & Combat SFX)
 */

export class AudioEngine {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.bgmTimer = null;
    this.bgmMode = "none";
    this.stepIndex = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  updateSettings(settings) {
    this.settings = settings;
  }

  _gainValue(type) {
    const master = this.settings.masterVolume ?? 0.8;
    const sub = type === "music" ? (this.settings.musicVolume ?? 0.6) : (this.settings.sfxVolume ?? 0.85);
    return Math.max(0, Math.min(1, master * sub));
  }

  playTone(freq, duration = 0.14, type = "triangle", volume = 0.25, slideTo = null) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const gainLvl = this._gainValue("sfx") * volume;
    if (gainLvl <= 0.001) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLvl, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration = 0.12, volume = 0.22, bandpassFreq = 900) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const gainLvl = this._gainValue("sfx") * volume;
    if (gainLvl <= 0.001) return;

    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = bandpassFreq;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(gainLvl, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playCue(cueName) {
    this.unlock();
    switch (cueName) {
      case "menuSelect":
        this.playTone(528, 0.09, "sine", 0.2, 660);
        break;
      case "footstep":
        this.playNoise(0.05, 0.08, 280);
        break;
      case "swing":
        this.playNoise(0.11, 0.24, 1100);
        this.playTone(260, 0.09, "sine", 0.12, 120);
        break;
      case "lightHit":
        this.playNoise(0.1, 0.34, 650);
        this.playTone(170, 0.12, "triangle", 0.32, 65);
        break;
      case "heavyHit":
        this.playNoise(0.18, 0.45, 420);
        this.playTone(125, 0.24, "sawtooth", 0.38, 42);
        break;
      case "block":
        this.playTone(340, 0.11, "square", 0.22, 190);
        break;
      case "parry":
        this.playTone(880, 0.16, "sine", 0.34, 1320);
        this.playTone(1174, 0.22, "triangle", 0.26);
        break;
      case "evade":
        this.playNoise(0.14, 0.18, 1500);
        break;
      case "bossCue":
        this.playTone(98, 0.55, "sawtooth", 0.35, 65);
        this.playTone(146.8, 0.5, "triangle", 0.28);
        break;
      case "victory":
        [392, 440, 523.25, 659.25].forEach((n, idx) => {
          setTimeout(() => this.playTone(n, 0.28, "triangle", 0.26), idx * 110);
        });
        break;
      case "defeat":
        [293.66, 261.63, 220, 164.81].forEach((n, idx) => {
          setTimeout(() => this.playTone(n, 0.32, "sawtooth", 0.22), idx * 140);
        });
        break;
      default:
        break;
    }
  }

  startMusic(mode = "menu") {
    if (this.bgmMode === mode && this.bgmTimer) return;
    this.stopMusic();
    this.bgmMode = mode;
    this.stepIndex = 0;

    // Tangga nada Slendro & Pelog Nusantara (Hz)
    const scales = {
      menu: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
      combat: [196.0, 220.0, 261.63, 293.66, 329.63, 293.66, 220.0, 196.0],
      boss: [146.83, 155.56, 196.0, 220.0, 233.08, 196.0, 155.56, 146.83]
    };

    const intervalMs = mode === "boss" ? 310 : mode === "combat" ? 380 : 540;
    const notes = scales[mode] || scales.menu;

    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running") return;
      const gainLvl = this._gainValue("music") * 0.14;
      if (gainLvl <= 0.001) return;

      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex++;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = mode === "boss" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainLvl, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + (intervalMs / 1000) * 0.92);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + intervalMs / 1000);
    }, intervalMs);
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmMode = "none";
  }
}
