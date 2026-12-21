/**
 * Pure Web Audio API sound effects and relaxing marimba background music engine.
 * Zero external audio dependencies — works 100% offline in PWA and Android APK/AAB.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private soundEnabled = true;
  private musicEnabled = true;
  private hapticsEnabled = true;
  private unlocked = false;
  private readonly MUSIC_FULL_GAIN = 0.58;
  private readonly SFX_FULL_GAIN = 1.0;

  // Warm F-major pentatonic botanical melody
  private readonly melodyNotes = [
    349.23, 440.0, 523.25, 0, 587.33, 523.25, 440.0, 0,
    392.0, 440.0, 523.25, 0, 659.25, 523.25, 392.0, 0,
    349.23, 523.25, 587.33, 0, 698.46, 587.33, 523.25, 440.0,
    392.0, 0, 440.0, 392.0, 349.23, 0, 261.63, 0,
  ];
  private readonly bassNotes = [
    174.61, 0, 0, 0, 174.61, 0, 0, 0,
    130.81, 0, 0, 0, 196.0, 0, 0, 0,
    146.83, 0, 0, 0, 174.61, 0, 0, 0,
    130.81, 0, 0, 0, 174.61, 0, 0, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -8;
      this.compressor.knee.value = 12;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.12;
      this.compressor.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.MUSIC_FULL_GAIN : 0;
      this.sfxGain.gain.value = this.soundEnabled ? this.SFX_FULL_GAIN : 0;
      this.musicGain.connect(this.compressor);
      this.sfxGain.connect(this.compressor);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    this.unlocked = true;
    this.ensureContext();
    if (this.musicEnabled) {
      this.startMusic();
    }
  }

  public configure(opts: { soundEnabled: boolean; musicEnabled: boolean; hapticsEnabled: boolean }) {
    this.soundEnabled = opts.soundEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.hapticsEnabled = opts.hapticsEnabled;

    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(opts.soundEnabled ? this.SFX_FULL_GAIN : 0, this.ctx.currentTime, 0.03);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(opts.musicEnabled ? this.MUSIC_FULL_GAIN : 0, this.ctx.currentTime, 0.08);
    }

    if (opts.musicEnabled && this.unlocked) {
      this.startMusic();
    } else if (!opts.musicEnabled) {
      this.stopMusic();
    }
  }

  public startMusic() {
    if (this.musicTimer !== null || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.musicStep % this.melodyNotes.length;
      const note = this.melodyNotes[idx];
      const bass = this.bassNotes[idx];

      if (note > 0) {
        this.playMarimbaNote(note, now, 0.42, 0.58, this.musicGain!);
      }
      if (bass > 0) {
        this.playMarimbaNote(bass, now, 0.8, 0.42, this.musicGain!, 'sine');
      }
      this.musicStep++;
    }, 340);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playMarimbaNote(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    destination: AudioNode,
    type: OscillatorType = 'triangle'
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public vibrate(pattern: number | number[]) {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }

  public playTileTap(pitchStep = 0) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const base = 420 * Math.pow(1.06, Math.min(pitchStep, 6));
    this.playMarimbaNote(base, now, 0.1, 0.72, this.sfxGain, 'sine');
    this.playMarimbaNote(base * 1.5, now, 0.06, 0.36, this.sfxGain, 'triangle');
    this.vibrate(10);
  }

  public playBlocked() {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.12);
    gain.gain.setValueAtTime(0.68, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
    this.vibrate([12, 18, 12]);
  }

  public playMatch(combo = 1) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const mult = Math.pow(1.05, Math.min(combo - 1, 7));
    const notes = [523.25 * mult, 659.25 * mult, 783.99 * mult, 1046.5 * mult];
    notes.forEach((f, i) => {
      this.playMarimbaNote(f, now + i * 0.055, 0.3, 0.68, this.sfxGain!, 'triangle');
    });
    this.vibrate([18, 25, 22]);
  }

  public playPowerUp(kind: 'hint' | 'shuffle' | 'undo') {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    if (kind === 'hint') {
      [659.25, 880, 1174.66].forEach((f, i) => {
        this.playMarimbaNote(f, now + i * 0.06, 0.26, 0.62, this.sfxGain!, 'sine');
      });
    } else if (kind === 'shuffle') {
      [392, 493.88, 587.33, 440, 523.25].forEach((f, i) => {
        this.playMarimbaNote(f, now + i * 0.045, 0.18, 0.58, this.sfxGain!, 'triangle');
      });
    } else {
      this.playMarimbaNote(493.88, now, 0.1, 0.62, this.sfxGain, 'sine');
      this.playMarimbaNote(392.0, now + 0.06, 0.15, 0.58, this.sfxGain, 'sine');
    }
    this.vibrate(14);
  }

  public playLevelComplete() {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((f, i) => {
      this.playMarimbaNote(f, now + i * 0.09, 0.48, 0.72, this.sfxGain!, 'triangle');
    });
    this.vibrate([30, 40, 30, 40, 55]);
  }

  public playGameOver() {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [392, 349.23, 311.13, 261.63].forEach((f, i) => {
      this.playMarimbaNote(f, now + i * 0.11, 0.38, 0.62, this.sfxGain!, 'sine');
    });
    this.vibrate([45, 45, 70]);
  }

  public playCoin() {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playMarimbaNote(987.77, now, 0.13, 0.6, this.sfxGain, 'sine');
    this.playMarimbaNote(1318.5, now + 0.065, 0.3, 0.6, this.sfxGain, 'sine');
    this.vibrate(16);
  }

  public playButton() {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    this.playMarimbaNote(560, ctx.currentTime, 0.08, 0.56, this.sfxGain, 'sine');
    this.vibrate(8);
  }
}

export const soundEngine = new SoundEngine();
