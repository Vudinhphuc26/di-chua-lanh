/**
 * Bộ trộn âm thanh Web Audio 4 kênh (Master <- MusicDuck/Music, SFX, Ambience, UI)
 * Tổng hợp âm thanh trực tiếp bằng code (0KB tải ngoài, hỗ trợ ducking và biến thiên cao độ).
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private musicBus: GainNode | null = null;
  private musicDuckBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private uiBus: GainNode | null = null;

  private musicTimer: number | null = null;
  private noteIndex = 0;

  private faucetSource: AudioBufferSourceNode | null = null;
  private faucetLfo: OscillatorNode | null = null;
  private faucetGain: GainNode | null = null;
  private faucetDesired = false;

  public masterSlider = 0.7; // 0..1
  public musicEnabled = true;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedVol = window.localStorage.getItem('dcl_audio_vol');
      const savedMusic = window.localStorage.getItem('dcl_music_on');
      if (savedVol !== null) {
        this.masterSlider = Math.max(0, Math.min(1, Number(savedVol) || 0));
      }
      if (savedMusic !== null) {
        this.musicEnabled = savedMusic === '1';
      }
      const unlock = () => {
        this.ensureContext();
        if (this.musicEnabled) {
          this.startMusicLoop();
        }
        if (this.faucetDesired) {
          this.setFaucetRunningSound(true);
        }
      };
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
      window.addEventListener('keydown', unlock, { once: true, passive: true });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();

      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -3;
      this.limiter.ratio.value = 12;

      this.masterGain = this.ctx.createGain();
      this.applyMasterGain();

      this.musicDuckBus = this.ctx.createGain();
      this.musicDuckBus.gain.value = 1.0;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.24;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.72;

      this.uiBus = this.ctx.createGain();
      this.uiBus.gain.value = 0.55;

      this.musicBus.connect(this.musicDuckBus);
      this.musicDuckBus.connect(this.masterGain);
      this.sfxBus.connect(this.masterGain);
      this.uiBus.connect(this.masterGain);

      this.masterGain.connect(this.limiter);
      this.limiter.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private applyMasterGain(): void {
    if (!this.masterGain) return;
    // Quy luật bình phương thanh trượt theo skill audio-design
    const gain = this.masterSlider <= 0 ? 0 : this.masterSlider * this.masterSlider;
    this.masterGain.gain.value = gain;
  }

  public setMasterVolume(slider01: number): void {
    this.masterSlider = Math.max(0, Math.min(1, slider01));
    window.localStorage.setItem('dcl_audio_vol', String(this.masterSlider));
    this.ensureContext();
    this.applyMasterGain();
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    window.localStorage.setItem('dcl_music_on', this.musicEnabled ? '1' : '0');
    this.ensureContext();
    if (this.musicEnabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
    return this.musicEnabled;
  }

  public duckMusic(durationMs = 700): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicDuckBus) return;
    const now = ctx.currentTime;
    this.musicDuckBus.gain.cancelScheduledValues(now);
    this.musicDuckBus.gain.setTargetAtTime(0.22, now, 0.025);
    this.musicDuckBus.gain.setTargetAtTime(1.0, now + durationMs / 1000, 0.18);
  }

  private pitchJitter(baseHz: number, semitones = 1.0): number {
    const offset = (Math.random() * 2 - 1) * semitones;
    return baseHz * Math.pow(2, offset / 12);
  }

  private playTone(
    bus: 'sfx' | 'ui' | 'music',
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    peakGain = 0.35,
    freqEnd?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.masterSlider <= 0) return;

    const targetBus = bus === 'ui' ? this.uiBus : bus === 'music' ? this.musicBus : this.sfxBus;
    if (!targetBus) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationSec);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    env.connect(targetBus);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public startMusicLoop(): void {
    if (this.musicTimer !== null || !this.musicEnabled) return;
    const pentatonic = [261.63, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63, 293.66];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || this.masterSlider <= 0) return;
      const freq = pentatonic[this.noteIndex % pentatonic.length];
      this.noteIndex++;
      this.playTone('music', freq, 0.42, 'sine', 0.22);
      if (this.noteIndex % 4 === 1) {
        this.playTone('music', freq / 2, 0.55, 'triangle', 0.16);
      }
    }, 520);
  }

  public stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playUiClick(): void {
    this.playTone('ui', this.pitchJitter(680, 0.8), 0.06, 'triangle', 0.25, 860);
  }

  public playPackItem(packed: boolean): void {
    if (packed) {
      this.playTone('sfx', this.pitchJitter(360, 1.0), 0.12, 'triangle', 0.35, 620);
    } else {
      this.playTone('sfx', this.pitchJitter(520, 1.0), 0.11, 'sine', 0.28, 300);
    }
  }

  public playSwitchToggle(): void {
    this.playTone('ui', this.pitchJitter(440, 0.5), 0.05, 'square', 0.15, 290);
  }

  public playFootstep(): void {
    this.playTone('sfx', this.pitchJitter(120, 1.5), 0.045, 'triangle', 0.12, 70);
  }

  public playSandalSlap(): void {
    this.duckMusic(450);
    this.playTone('sfx', this.pitchJitter(340, 1.2), 0.11, 'sawtooth', 0.48, 85);
    window.setTimeout(() => {
      this.playTone('sfx', this.pitchJitter(220, 0.8), 0.14, 'triangle', 0.42, 60);
    }, 35);
  }

  public playHeadBonk(): void {
    this.duckMusic(450);
    this.playTone('sfx', this.pitchJitter(240, 1.0), 0.16, 'sine', 0.55, 95);
    this.playTone('sfx', 540, 0.14, 'triangle', 0.22, 320);
  }

  public playAirportChime(): void {
    this.duckMusic(1100);
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        this.playTone('sfx', n, 0.45, 'sine', 0.3);
      }, idx * 160);
    });
  }

  public playXRayAlarm(): void {
    this.duckMusic(900);
    this.playTone('sfx', 880, 0.16, 'sawtooth', 0.35, 660);
    window.setTimeout(() => {
      this.playTone('sfx', 980, 0.18, 'sawtooth', 0.35, 720);
    }, 180);
  }

  public playCountdownTick(isShutter: boolean): void {
    if (isShutter) {
      this.duckMusic(600);
      this.playTone('sfx', 1100, 0.08, 'square', 0.3, 350);
      window.setTimeout(() => {
        this.playTone('sfx', 1400, 0.09, 'triangle', 0.35, 880);
      }, 40);
    } else {
      this.playTone('ui', 640, 0.09, 'sine', 0.28, 600);
    }
  }

  public playCashPenalty(): void {
    this.playTone('sfx', 480, 0.1, 'triangle', 0.3, 320);
    window.setTimeout(() => {
      this.playTone('sfx', 300, 0.22, 'sawtooth', 0.24, 180);
    }, 90);
  }

  public playBrokeTrombone(): void {
    this.duckMusic(1300);
    const notes = [311.13, 293.66, 277.18, 246.94];
    notes.forEach((n, i) => {
      window.setTimeout(() => {
        this.playTone('sfx', n, i === 3 ? 0.55 : 0.22, 'sawtooth', 0.24, i === 3 ? n * 0.88 : undefined);
      }, i * 210);
    });
  }

  public playWaterDrip(): void {
    this.playTone('sfx', this.pitchJitter(520, 1.0), 0.085, 'sine', 0.16, 1080);
  }

  public setFaucetRunningSound(running: boolean): void {
    this.faucetDesired = running;
    const ctx = this.ctx;
    if (!running) {
      if (this.faucetGain && ctx) {
        const now = ctx.currentTime;
        this.faucetGain.gain.cancelScheduledValues(now);
        this.faucetGain.gain.setTargetAtTime(0.0001, now, 0.04);
      }
      const src = this.faucetSource;
      const lfo = this.faucetLfo;
      this.faucetSource = null;
      this.faucetLfo = null;
      window.setTimeout(() => {
        try {
          src?.stop();
          src?.disconnect();
          lfo?.stop();
          lfo?.disconnect();
        } catch {
          // Ignore already stopped audio nodes
        }
      }, 180);
      return;
    }

    if (!ctx || !this.sfxBus || ctx.state !== 'running' || this.masterSlider <= 0) {
      return;
    }
    if (this.faucetSource) return;

    const bufLen = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = white * 0.45 + last * 1.8;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 520;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1320;
    bp.Q.value = 1.3;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 3.4;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 240;
    lfo.connect(lfoDepth);
    lfoDepth.connect(bp.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.065, ctx.currentTime + 0.14);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxBus);

    src.start();
    lfo.start();
    this.faucetSource = src;
    this.faucetLfo = lfo;
    this.faucetGain = gain;
  }
}

export const soundManager = new SoundManager();
