/**
 * Web Audio API Procedural Sound Synthesizer & High-Energy Procedural Background Music
 * Delivers full, punchy, continuous arcade/cinematic soundtrack and rich SFX.
 * Zero external audio files required, 100% reliable standalone audio.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private soundEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private volume: number = 0.95;
  private musicInterval: number | null = null;
  private musicStep: number = 0;
  private isMusicPlaying: boolean = false;
  private lastClackTime: number = 0;
  private unlocked: boolean = false;

  constructor() {
    // Auto-unlock AudioContext on first user gesture anywhere on the window
    if (typeof window !== 'undefined') {
      const unlock = () => {
        if (!this.unlocked) {
          this.unlocked = true;
          this.initCtx();
          if (this.musicEnabled && !this.isMusicPlaying) {
            this.startBackgroundMusic();
          }
        }
      };

      ['click', 'pointerdown', 'touchstart', 'keydown'].forEach(evt => {
        window.addEventListener(evt, unlock, { once: true, passive: true });
      });
    }
  }

  public initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();

        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        // Music Gain (Loud, full mix)
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.setValueAtTime(0.72 * this.volume, this.ctx.currentTime);
        this.musicGain.connect(this.masterGain);

        // SFX Gain
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.setValueAtTime(0.85 * this.volume, this.ctx.currentTime);
        this.sfxGain.connect(this.masterGain);
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(0.72 * this.volume, this.ctx.currentTime);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(0.85 * this.volume, this.ctx.currentTime);
    }
  }

  public toggleSound(enabled?: boolean) {
    this.soundEnabled = enabled !== undefined ? enabled : !this.soundEnabled;
    return this.soundEnabled;
  }

  public toggleMusic(enabled?: boolean) {
    this.musicEnabled = enabled !== undefined ? enabled : !this.musicEnabled;
    if (this.musicEnabled) {
      this.startBackgroundMusic();
    } else {
      this.stopBackgroundMusic();
    }
    return this.musicEnabled;
  }

  public isSoundOn(): boolean {
    return this.soundEnabled;
  }

  public isMusicOn(): boolean {
    return this.musicEnabled;
  }

  // --- High Energy Background Music Synthesizer ---

  public startBackgroundMusic() {
    this.initCtx();
    if (this.isMusicPlaying || !this.musicEnabled || !this.ctx || !this.musicGain) return;

    this.isMusicPlaying = true;
    this.musicStep = 0;

    // Rich Pentatonic/Dorian Synth Progression (C Minor / F Minor / Ab Major / Bb Major)
    const melodyScale = [
      130.81, 155.56, 174.61, 196.0, 233.08, // Low Octave
      261.63, 311.13, 349.23, 392.0, 466.16, 523.25, // Mid Octave
      622.25, 698.46, 783.99, 932.33, 1046.5 // High Lead
    ];

    // Driving Bass progression
    const bassline = [
      65.41, 65.41, 65.41, 77.78, // C -> Eb
      87.31, 87.31, 77.78, 98.0,  // F -> G
      58.27, 58.27, 65.41, 77.78, // Bb -> C
      82.41, 82.41, 87.31, 98.0   // Ab -> G
    ];

    const bpm = 128;
    const stepTimeMs = (60 / bpm / 4) * 1000; // 16th notes ~117ms

    const playStep = () => {
      if (!this.isMusicPlaying || !this.musicEnabled || !this.ctx || !this.musicGain) return;

      const now = this.ctx.currentTime;
      const step = this.musicStep;

      // 1. Kick Drum (on every quarter note: steps 0, 4, 8, 12, 16...)
      if (step % 4 === 0) {
        try {
          const kickOsc = this.ctx.createOscillator();
          const kickGain = this.ctx.createGain();

          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(140, now);
          kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.12);

          kickGain.gain.setValueAtTime(0.65, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

          kickOsc.connect(kickGain);
          kickGain.connect(this.musicGain);

          kickOsc.start(now);
          kickOsc.stop(now + 0.18);
        } catch {
          // Audio safety
        }
      }

      // 2. Snare / Clap (on 2nd and 4th beats: steps 4, 12, 20...)
      if (step % 8 === 4) {
        try {
          const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
          }

          const noiseSrc = this.ctx.createBufferSource();
          noiseSrc.buffer = noiseBuffer;

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(800, now);

          const snareGain = this.ctx.createGain();
          snareGain.gain.setValueAtTime(0.35, now);
          snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

          noiseSrc.connect(filter);
          filter.connect(snareGain);
          snareGain.connect(this.musicGain);

          noiseSrc.start(now);
        } catch {
          // Audio safety
        }
      }

      // 3. Hi-Hat Ticks (on every 16th note with velocity groove)
      if (step % 2 === 0) {
        try {
          const hatBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.04, this.ctx.sampleRate);
          const data = hatBuffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.15));
          }

          const hatSrc = this.ctx.createBufferSource();
          hatSrc.buffer = hatBuffer;

          const hatFilter = this.ctx.createBiquadFilter();
          hatFilter.type = 'highpass';
          hatFilter.frequency.setValueAtTime(6000, now);

          const hatGain = this.ctx.createGain();
          const hatVol = step % 4 === 2 ? 0.22 : 0.12;
          hatGain.gain.setValueAtTime(hatVol, now);
          hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

          hatSrc.connect(hatFilter);
          hatFilter.connect(hatGain);
          hatGain.connect(this.musicGain);

          hatSrc.start(now);
        } catch {
          // Audio safety
        }
      }

      // 4. Pumping Synth Bass (every 8th note)
      if (step % 2 === 0) {
        const bassFreq = bassline[Math.floor(step / 4) % bassline.length];
        try {
          const bassOsc = this.ctx.createOscillator();
          const bassFilter = this.ctx.createBiquadFilter();
          const bassGain = this.ctx.createGain();

          bassOsc.type = 'sawtooth';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassFilter.type = 'lowpass';
          bassFilter.frequency.setValueAtTime(280, now);
          bassFilter.frequency.exponentialRampToValueAtTime(110, now + (stepTimeMs * 1.8) / 1000);

          bassGain.gain.setValueAtTime(0.48, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + (stepTimeMs * 1.9) / 1000);

          bassOsc.connect(bassFilter);
          bassFilter.connect(bassGain);
          bassGain.connect(this.musicGain);

          bassOsc.start(now);
          bassOsc.stop(now + (stepTimeMs * 2) / 1000);
        } catch {
          // Audio safety
        }
      }

      // 5. Energetic Arpeggiated Lead Synth
      const arpNotes = [5, 7, 10, 12, 7, 10, 13, 10, 6, 8, 11, 13, 8, 10, 12, 14];
      const noteIdx = arpNotes[step % arpNotes.length];
      const leadFreq = melodyScale[noteIdx % melodyScale.length];

      try {
        const leadOsc = this.ctx.createOscillator();
        const leadFilter = this.ctx.createBiquadFilter();
        const leadGain = this.ctx.createGain();

        leadOsc.type = 'square';
        leadOsc.frequency.setValueAtTime(leadFreq, now);

        leadFilter.type = 'lowpass';
        leadFilter.frequency.setValueAtTime(1800, now);
        leadFilter.frequency.exponentialRampToValueAtTime(600, now + (stepTimeMs * 0.9) / 1000);

        leadGain.gain.setValueAtTime(0.19, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + (stepTimeMs * 0.9) / 1000);

        leadOsc.connect(leadFilter);
        leadFilter.connect(leadGain);
        leadGain.connect(this.musicGain);

        leadOsc.start(now);
        leadOsc.stop(now + (stepTimeMs * 0.95) / 1000);
      } catch {
        // Audio safety
      }

      // 6. Warm Stereo Chords on Bar Transitions (every 16 steps)
      if (step % 16 === 0) {
        const chordSets = [
          [261.63, 311.13, 392.0], // Cm
          [349.23, 415.30, 523.25], // Fm
          [207.65, 261.63, 311.13], // Ab
          [233.08, 293.66, 349.23]  // Bb
        ];
        const chord = chordSets[Math.floor(step / 16) % chordSets.length];

        chord.forEach(cFreq => {
          if (!this.ctx || !this.musicGain) return;
          try {
            const padOsc = this.ctx.createOscillator();
            const padGain = this.ctx.createGain();
            padOsc.type = 'triangle';
            padOsc.frequency.setValueAtTime(cFreq, now);

            padGain.gain.setValueAtTime(0.001, now);
            padGain.gain.linearRampToValueAtTime(0.15, now + 0.3);
            padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

            padOsc.connect(padGain);
            padGain.connect(this.musicGain);

            padOsc.start(now);
            padOsc.stop(now + 1.9);
          } catch {
            // Audio safety
          }
        });
      }

      this.musicStep++;
    };

    if (this.musicInterval) clearInterval(this.musicInterval);
    this.musicInterval = window.setInterval(playStep, stepTimeMs);
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  // --- Attractive & High Impact SFX ---

  /** Realistic crisp marble/ball clacking collisions with dynamic velocity pitch */
  public playMarbleClack(force: number = 1.0) {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    const now = performance.now();
    if (now - this.lastClackTime < 25) return; // Throttle dense bursts
    this.lastClackTime = now;

    try {
      const audioNow = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const freq = 1200 + Math.random() * 800 + force * 200;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioNow);
      osc.frequency.exponentialRampToValueAtTime(300, audioNow + 0.03);

      const vol = Math.min(0.35, 0.08 + force * 0.15);
      gain.gain.setValueAtTime(vol * this.volume, audioNow);
      gain.gain.exponentialRampToValueAtTime(0.001, audioNow + 0.035);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(audioNow);
      osc.stop(audioNow + 0.04);
    } catch {
      // Audio safety
    }
  }

  /** Pinball bumper elastic bounce */
  public playBumperBoing(pitch: number = 1.0) {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(140 * pitch, now + 0.14);

      gain.gain.setValueAtTime(0.45 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Audio safety
    }
  }

  /** Speed booster laser whoosh */
  public playSpeedBoost() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(1100, now + 0.18);

      gain.gain.setValueAtTime(0.35 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // Audio safety
    }
  }

  /** Portal escape celestial chime */
  public playEscapePortal() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const chord = [587.33, 739.99, 880.0, 1174.66]; // D Major Sparkle
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const offset = idx * 0.04;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);

        gain.gain.setValueAtTime(0.28 * this.volume, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.35);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + offset);
        osc.stop(now + offset + 0.36);
      });
    } catch {
      // Audio safety
    }
  }

  public playBubblePop() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320 + Math.random() * 240, now);
      osc.frequency.exponentialRampToValueAtTime(950 + Math.random() * 300, now + 0.08);

      gain.gain.setValueAtTime(0.5 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Audio safety
    }
  }

  public playSplash() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.18;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(700, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.18);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.45 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      whiteNoise.start(now);
    } catch {
      // Audio safety
    }
  }

  public playTongueSnap() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);

      gain.gain.setValueAtTime(0.6 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // Audio safety
    }
  }

  public playAnimalRoar(animalType: string) {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (animalType === 'dinosaur' || animalType === 'dragon') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.55);
        gain.gain.setValueAtTime(0.55 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      } else if (animalType === 'whale' || animalType === 'kraken') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.35);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.8);
        gain.gain.setValueAtTime(0.6 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      } else if (animalType === 'eagle' || animalType === 'bat') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.28);
        gain.gain.setValueAtTime(0.4 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.35);
        gain.gain.setValueAtTime(0.45 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      }

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.85);
    } catch {
      // Audio safety
    }
  }

  public playChampionshipFanfare() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    try {
      const notes = [
        { f: 523.25, d: 0.14 },
        { f: 659.25, d: 0.14 },
        { f: 783.99, d: 0.18 },
        { f: 659.25, d: 0.1 },
        { f: 783.99, d: 0.16 },
        { f: 1046.5, d: 0.7 }
      ];

      let offset = 0;
      notes.forEach(({ f, d }) => {
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.55 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + d);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + d + 0.02);

        offset += d * 0.88;
      });
    } catch {
      // Audio safety
    }
  }

  public playBounce(pitch: number = 1.0) {
    this.playBumperBoing(pitch);
  }
}

export const soundEngine = new SoundEngine();
