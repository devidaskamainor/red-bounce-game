// Web Audio API Retro Arcade Synthesizer

class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.volume = 0.82;
    this.sfxEnabled = true;
    this.musicEnabled = false;
    this.bgmStyle = 'modern';
    this.musicTimer = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure({ masterVolume, sfxEnabled, musicEnabled, bgmStyle }) {
    if (typeof masterVolume === 'number') this.volume = Math.max(0, Math.min(1, masterVolume / 100));
    if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
    if (typeof bgmStyle === 'string') this.bgmStyle = bgmStyle;
    if (typeof musicEnabled === 'boolean') {
      const changed = this.musicEnabled !== musicEnabled;
      this.musicEnabled = musicEnabled;
      if (changed) {
        if (this.musicEnabled) {
          this.startMusic();
        } else {
          this.stopMusic();
        }
      }
    }
  }

  playTone(freq, endFreq, duration, type = 'sine', gainScale = 0.25, delay = 0) {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gainScale * this.volume);
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(220, 520, 0.14, 'sine', 0.24);
  }

  playBounce() {
    this.playTone(160, 260, 0.08, 'triangle', 0.14);
  }

  playSpring() {
    this.playTone(260, 780, 0.22, 'triangle', 0.28);
  }

  playRing() {
    this.playTone(880, 880, 0.08, 'sine', 0.22, 0);
    this.playTone(1318.5, 1318.5, 0.16, 'sine', 0.22, 0.07);
  }

  playCheckpoint() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.22, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.22, 0.08);
    this.playTone(783.99, 783.99, 0.18, 'triangle', 0.24, 0.16);
  }

  playPop() {
    this.playTone(300, 70, 0.22, 'sawtooth', 0.26);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.16, 'triangle', 0.24, idx * 0.1);
    });
  }

  playGameOver() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.2, 'sawtooth', 0.18, idx * 0.14);
    });
  }

  playClick() {
    this.playTone(600, 720, 0.05, 'sine', 0.12);
  }

  startMusic() {
    if (this.musicTimer || !this.musicEnabled) return;
    const melody = [
      261.63, 329.63, 392.0, 523.25,
      392.0, 329.63, 293.66, 349.23,
      392.0, 440.0, 392.0, 329.63,
      293.66, 329.63, 261.63, 0,
    ];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || this.volume <= 0) return;
      const note = melody[this.step % melody.length];
      this.step += 1;
      if (!note) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.bgmStyle === 'chiptune' ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(note, now);
      const peak = Math.max(0.001, 0.06 * this.volume);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const arcadeAudio = new ArcadeAudio();
