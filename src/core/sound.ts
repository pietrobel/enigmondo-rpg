/**
 * Web Audio API procedural sound synthesizer for Terrarkana.
 * Zero external audio assets required. Safe across all browsers with user gesture detection.
 */

import { PRNG } from './prng.ts';

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Pleasant ascending harmonic chime for correct answers.
   */
  public playCorrectChime() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.36);
      });
    } catch {
      // Audio not permitted or supported; silently ignore
    }
  }

  /**
   * Resonant low tone for incorrect responses.
   */
  public playWrongBuzzer() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.25);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // Audio fail silent
    }
  }

  /**
   * Majestic arpeggiated fanfare for territory liberation or achievement.
   */
  public playVictoryFanfare() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [392.0, 523.25, 659.25, 783.99, 1046.5]; // G4, C5, E5, G5, C6
      const delays = [0, 0.12, 0.24, 0.36, 0.52];

      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + delays[idx]);

        gain.gain.setValueAtTime(0.001, now + delays[idx]);
        gain.gain.exponentialRampToValueAtTime(0.25, now + delays[idx] + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delays[idx] + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(now + delays[idx]);
        osc.stop(now + delays[idx] + 0.65);
      });
    } catch {
      // Audio fail silent
    }
  }

  /**
   * Subtle click / parchment turn for UI interaction.
   */
  public playClick() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // Audio fail silent
    }
  }

  public playSuccessBeep() {
    this.playCorrectChime();
  }

  public playErrorBuzzer() {
    this.playWrongBuzzer();
  }

  // ==========================================
  // PROCEDURAL FANTASY AMBIENT MUSIC GENERATOR
  // ==========================================
  public musicEnabled: boolean = false;
  private musicTimer: any = null;
  private masterMusicGain: GainNode | null = null;
  private currentScaleIndex: number = 0;
  private musicPrng: PRNG = new PRNG(Date.now());

  // Serene Dorian / Pentatonic medieval frequencies (D, F, G, A, C)
  private readonly ambientNotes = [
    146.83, // D3 (Drone)
    174.61, // F3
    196.00, // G3
    220.00, // A3
    261.63, // C4
    293.66, // D4
    329.63, // E4
    349.23, // F4
    392.00, // G4
    440.00, // A4
    523.25, // C5
  ];

  public toggleAmbientMusic(): boolean {
    if (this.musicEnabled) {
      this.stopAmbientMusic();
      return false;
    } else {
      this.startAmbientMusic();
      return true;
    }
  }

  public startAmbientMusic() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
      this.musicEnabled = true;

      const now = this.ctx.currentTime;
      // Master music volume
      if (!this.masterMusicGain) {
        this.masterMusicGain = this.ctx.createGain();
        this.masterMusicGain.connect(this.ctx.destination);
      }
      this.masterMusicGain.gain.cancelScheduledValues(now);
      this.masterMusicGain.gain.setValueAtTime(0.045, now); // gentle background level

      this.scheduleNextAmbientChord();
    } catch {
      this.musicEnabled = false;
    }
  }

  private scheduleNextAmbientChord() {
    if (!this.musicEnabled || !this.ctx || !this.masterMusicGain) return;

    try {
      const now = this.ctx.currentTime;
      // Select 2 or 3 harmonic notes from medieval scale
      const rootNote = this.ambientNotes[0]; // continuous gentle D3 foundation
      const melodyNote1 = this.ambientNotes[1 + Math.floor(this.musicPrng.nextFloat() * 5)];
      const melodyNote2 = this.ambientNotes[5 + Math.floor(this.musicPrng.nextFloat() * 5)];

      const chord = [rootNote, melodyNote1, melodyNote2];

      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.masterMusicGain) return;
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        // Warm sine/triangle blend
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.18);

        // Soft, swelling envelope (Lute / Harp chime)
        const noteStart = now + idx * 0.18;
        const duration = 2.4 + this.musicPrng.nextFloat() * 1.2;

        noteGain.gain.setValueAtTime(0.0001, noteStart);
        noteGain.gain.linearRampToValueAtTime(0.06 / (idx + 1), noteStart + 0.4);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);

        osc.connect(noteGain);
        noteGain.connect(this.masterMusicGain);

        osc.start(noteStart);
        osc.stop(noteStart + duration + 0.1);
      });

      // Schedule next chord in 3 to 4.5 seconds
      const nextDelayMs = 2800 + this.musicPrng.nextFloat() * 1600;
      this.musicTimer = setTimeout(() => {
        this.scheduleNextAmbientChord();
      }, nextDelayMs);
    } catch {
      // Audio handle safely
    }
  }

  public stopAmbientMusic() {
    this.musicEnabled = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.masterMusicGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.masterMusicGain.gain.cancelScheduledValues(now);
        this.masterMusicGain.gain.setValueAtTime(Math.max(0.0001, this.masterMusicGain.gain.value), now);
        this.masterMusicGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      } catch {
        // Safe fail
      }
    }
  }
}

export const soundFx = new SoundSynthesizer();

