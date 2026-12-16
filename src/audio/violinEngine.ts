import type { BowArticulation, StringId } from '../types';
import { noteNameToFrequency } from '../data/violinMusic';

/**
 * Acoustic Bowed-Violin Sound Engine (Web Audio API)
 *
 * Uses Helmholtz slip-stick sawtooth harmonics + rosin bow-hair friction noise
 * routed through a 4-band acoustic violin body formant resonator (A0, B1-, B1+, Bridge Hill)
 * and a synthesized wooden recital-room convolution reverb.
 *
 * Supports:
 * - Register-aware timbre across G3, D4, A4, E5 strings
 * - Polyphonic double-stops & sustained interactive bowing
 * - Bow articulations: detache, legato, staccato, spiccato, pizzicato
 * - Delayed natural vibrato (toggleable for straight-tone intonation practice)
 * - Automatic iOS Safari / mobile AudioContext unlock
 */

interface ActiveVoice {
  id: string;
  stop: (releaseSec?: number) => void;
  setFrequency: (freq: number, glideSec?: number) => void;
}

class ViolinAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bodyInput: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeVoices = new Map<string, ActiveVoice>();
  private volume = 0.78;
  private vibratoEnabled = true;
  private unlocked = false;
  private listeners = new Set<() => void>();

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx?.state === 'running';
  }

  public onStateChange(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emitState() {
    this.listeners.forEach((cb) => cb());
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public setVibrato(enabled: boolean) {
    this.vibratoEnabled = enabled;
  }

  public async unlock(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
      this.setupAcousticBodyGraph(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Will retry on next user gesture
      }
    }

    // iOS Safari silent buffer unlock trick
    if (!this.unlocked && this.ctx.state === 'running') {
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
        this.emitState();
      } catch {
        // Ignore
      }
    } else if (this.ctx.state === 'running' && !this.unlocked) {
      this.unlocked = true;
      this.emitState();
    }

    return this.ctx;
  }

  public getContextSync(): AudioContext | null {
    if (!this.ctx) {
      void this.unlock();
    } else if (this.ctx.state === 'suspended') {
      void this.ctx.resume().then(() => {
        if (this.ctx?.state === 'running' && !this.unlocked) {
          this.unlocked = true;
          this.emitState();
        }
      });
    }
    return this.ctx;
  }

  private setupAcousticBodyGraph(ctx: AudioContext) {
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.volume * 0.85;

    // Gentle soft limiter / dynamics compressor to prevent clipping on double-stops
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.14;

    this.bodyInput = ctx.createGain();
    this.bodyInput.gain.value = 1.0;

    // Acoustic violin body formants (parallel resonant filter bank modeled on Stradivarius response)
    const dryMix = ctx.createGain();
    dryMix.gain.value = 0.32;

    const a0Air = ctx.createBiquadFilter();
    a0Air.type = 'bandpass';
    a0Air.frequency.value = 278; // A0 Helmholtz f-hole air resonance
    a0Air.Q.value = 3.2;
    const a0Gain = ctx.createGain();
    a0Gain.gain.value = 0.65;

    const b1Wood = ctx.createBiquadFilter();
    b1Wood.type = 'bandpass';
    b1Wood.frequency.value = 505; // B1- / B1+ main spruce/maple corpus resonance
    b1Wood.Q.value = 2.6;
    const b1Gain = ctx.createGain();
    b1Gain.gain.value = 0.72;

    const midWarmth = ctx.createBiquadFilter();
    midWarmth.type = 'peaking';
    midWarmth.frequency.value = 1050;
    midWarmth.Q.value = 1.4;
    midWarmth.gain.value = 2.5;

    const bridgeHill = ctx.createBiquadFilter();
    bridgeHill.type = 'bandpass';
    bridgeHill.frequency.value = 2550; // Signature violin "Bridge Hill" singing brilliance
    bridgeHill.Q.value = 1.8;
    const bridgeGain = ctx.createGain();
    bridgeGain.gain.value = 0.44;

    // Smooth upper-frequency rolloff so sawtooth never sounds harsh/buzzy
    const silkLowpass = ctx.createBiquadFilter();
    silkLowpass.type = 'lowpass';
    silkLowpass.frequency.value = 5400;
    silkLowpass.Q.value = 0.7;

    // Sum bus before reverb
    const bodyBus = ctx.createGain();
    bodyBus.gain.value = 0.92;

    this.bodyInput.connect(dryMix).connect(midWarmth).connect(silkLowpass).connect(bodyBus);
    this.bodyInput.connect(a0Air).connect(a0Gain).connect(bodyBus);
    this.bodyInput.connect(b1Wood).connect(b1Gain).connect(bodyBus);
    this.bodyInput.connect(bridgeHill).connect(bridgeGain).connect(bodyBus);

    // Warm wooden room impulse response reverb (100% offline synthesized IR)
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this.createRoomImpulse(ctx, 1.35, 2.4);

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.24;
    const dryOutGain = ctx.createGain();
    dryOutGain.gain.value = 0.84;

    bodyBus.connect(dryOutGain).connect(compressor);
    bodyBus.connect(this.reverbNode).connect(wetGain).connect(compressor);
    compressor.connect(this.masterGain).connect(ctx.destination);

    // Pre-generate filtered rosin noise buffer
    this.noiseBuffer = this.createRosinNoiseBuffer(ctx, 2.0);
  }

  private createRoomImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        // Slightly damped warm reflections
        const white = Math.random() * 2 - 1;
        prev = prev * 0.45 + white * 0.55;
        data[i] = prev * env * 0.65;
      }
    }
    return impulse;
  }

  private createRosinNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const buf = ctx.createBuffer(1, length, rate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.052;
      data[i] = (b0 + b1 + white * 0.12) * 0.6;
    }
    return buf;
  }

  /**
   * Starts a sustained bowed voice (for interactive fingerboard/bow hold)
   */
  public startVoice(
    voiceId: string,
    frequency: number,
    options?: {
      articulation?: BowArticulation;
      stringId?: StringId;
      bowSpeed?: number; // 0.4 .. 1.4
      contactPoint?: number; // 0 (sul tasto warm) .. 1 (sul ponticello bright)
      gainScale?: number;
    }
  ): void {
    const ctx = this.getContextSync();
    if (!ctx || !this.bodyInput) return;

    // Replace existing voice with same ID gracefully
    const existing = this.activeVoices.get(voiceId);
    if (existing) {
      existing.stop(0.05);
      this.activeVoices.delete(voiceId);
    }

    const now = ctx.currentTime;
    const articulation = options?.articulation ?? 'detache';
    const bowSpeed = options?.bowSpeed ?? 1.0;
    const contactPoint = options?.contactPoint ?? 0.5;
    const gainScale = options?.gainScale ?? 1.0;

    // Register adaptation based on frequency
    const isLow = frequency < 280; // G string warmth
    const isHigh = frequency > 640; // E string brilliance

    // Two slightly detuned Helmholtz-rich oscillators (sawtooth + soft triangle sub-harmonic fullness)
    const oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.setValueAtTime(frequency, now);

    const oscBody = ctx.createOscillator();
    oscBody.type = 'triangle';
    oscBody.frequency.setValueAtTime(frequency, now);
    oscBody.detune.setValueAtTime(2.4, now); // subtle organic string thickness

    // Harmonic shaping filter per note & contact point
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    const baseCutoff = isLow
      ? Math.min(2600, frequency * 7.5)
      : isHigh
      ? Math.min(6200, frequency * 5.2)
      : Math.min(4400, frequency * 6.2);
    const cutoff = baseCutoff * (0.72 + contactPoint * 0.56) * (0.85 + bowSpeed * 0.18);
    toneFilter.frequency.setValueAtTime(Math.max(500, cutoff), now);
    toneFilter.Q.value = 1.1;

    const mainMix = ctx.createGain();
    mainMix.gain.value = articulation === 'pizzicato' ? 0.35 : 0.62;
    const bodyMix = ctx.createGain();
    bodyMix.gain.value = articulation === 'pizzicato' ? 0.7 : 0.38;

    // Rosin bow-hair friction noise (critical for realistic bowed attack!)
    let noiseSrc: AudioBufferSourceNode | null = null;
    const noiseGain = ctx.createGain();
    if (this.noiseBuffer && articulation !== 'pizzicato') {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      noiseSrc.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = Math.min(4200, Math.max(1200, frequency * 3.8));
      noiseFilter.Q.value = 1.6;

      // Short initial rosin bite + subtle continuous bow air
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.linearRampToValueAtTime(0.085 * bowSpeed * gainScale, now + 0.032);
      noiseGain.gain.exponentialRampToValueAtTime(0.022 * bowSpeed * gainScale, now + 0.18);

      noiseSrc.connect(noiseFilter).connect(noiseGain);
      noiseSrc.start(now, Math.random() * 1.2);
    }

    // Delayed natural violin vibrato
    let vibOsc: OscillatorNode | null = null;
    if (this.vibratoEnabled && articulation !== 'pizzicato' && articulation !== 'staccato' && articulation !== 'spiccato') {
      vibOsc = ctx.createOscillator();
      vibOsc.type = 'sine';
      vibOsc.frequency.value = 5.4 + Math.random() * 0.5;
      const vibGain = ctx.createGain();
      const maxVibHz = frequency * 0.0085; // ~14 cents subtle lyrical vibrato
      vibGain.gain.setValueAtTime(0.0001, now);
      vibGain.gain.setValueAtTime(0.0001, now + 0.2);
      vibGain.gain.linearRampToValueAtTime(maxVibHz, now + 0.58);
      vibOsc.connect(vibGain);
      vibGain.connect(oscMain.frequency);
      vibGain.connect(oscBody.frequency);
      vibOsc.start(now);
    }

    // Envelope by articulation
    const envGain = ctx.createGain();
    const peakGain = 0.34 * gainScale * Math.min(1.25, 0.72 + bowSpeed * 0.32);

    if (articulation === 'pizzicato') {
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(peakGain * 1.18, now + 0.008);
      envGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
      toneFilter.frequency.setValueAtTime(Math.max(900, cutoff * 1.2), now);
      toneFilter.frequency.exponentialRampToValueAtTime(Math.max(400, frequency * 2.0), now + 0.5);
    } else if (articulation === 'staccato' || articulation === 'spiccato') {
      const atk = articulation === 'spiccato' ? 0.022 : 0.018;
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(peakGain * 1.05, now + atk);
      envGain.gain.exponentialRampToValueAtTime(peakGain * 0.72, now + atk + 0.08);
    } else if (articulation === 'legato') {
      const atk = isLow ? 0.11 : 0.085;
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(peakGain, now + atk);
    } else {
      // detache
      const atk = isLow ? 0.075 : 0.055;
      envGain.gain.setValueAtTime(0.0001, now);
      envGain.gain.linearRampToValueAtTime(peakGain, now + atk);
      envGain.gain.setTargetAtTime(peakGain * 0.9, now + atk + 0.04, 0.12);
    }

    oscMain.connect(mainMix).connect(toneFilter);
    oscBody.connect(bodyMix).connect(toneFilter);
    toneFilter.connect(envGain);
    noiseGain.connect(envGain);
    envGain.connect(this.bodyInput);

    oscMain.start(now);
    oscBody.start(now);

    let stopped = false;
    const stop = (releaseSec = 0.14) => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      const rel = Math.max(0.03, releaseSec);
      try {
        envGain.gain.cancelScheduledValues(t);
        envGain.gain.setValueAtTime(Math.max(0.0002, envGain.gain.value), t);
        envGain.gain.exponentialRampToValueAtTime(0.0001, t + rel);
        noiseGain.gain.cancelScheduledValues(t);
        noiseGain.gain.setTargetAtTime(0.0001, t, rel * 0.4);

        const cleanupTime = t + rel + 0.04;
        oscMain.stop(cleanupTime);
        oscBody.stop(cleanupTime);
        noiseSrc?.stop(cleanupTime);
        vibOsc?.stop(cleanupTime);

        window.setTimeout(() => {
          try {
            oscMain.disconnect();
            oscBody.disconnect();
            noiseSrc?.disconnect();
            vibOsc?.disconnect();
            toneFilter.disconnect();
            envGain.disconnect();
          } catch {
            // already disconnected
          }
        }, (rel + 0.12) * 1000);
      } catch {
        // Ignore teardown race
      }
      this.activeVoices.delete(voiceId);
    };

    const setFrequency = (nextFreq: number, glideSec = 0.04) => {
      if (stopped) return;
      const t = ctx.currentTime;
      oscMain.frequency.setTargetAtTime(nextFreq, t, glideSec);
      oscBody.frequency.setTargetAtTime(nextFreq, t, glideSec);
    };

    this.activeVoices.set(voiceId, { id: voiceId, stop, setFrequency });

    if (articulation === 'pizzicato') {
      window.setTimeout(() => stop(0.08), 760);
    }
  }

  public stopVoice(voiceId: string, releaseSec = 0.14) {
    const voice = this.activeVoices.get(voiceId);
    if (voice) {
      voice.stop(releaseSec);
    }
  }

  public glideVoice(voiceId: string, frequency: number, glideSec = 0.035) {
    const voice = this.activeVoices.get(voiceId);
    if (voice) {
      voice.setFrequency(frequency, glideSec);
    }
  }

  public stopAll(releaseSec = 0.1) {
    Array.from(this.activeVoices.values()).forEach((v) => v.stop(releaseSec));
    this.activeVoices.clear();
  }

  /**
   * Plays a timed single note (used by courses, ear training, repertoire playback, scale demos)
   */
  public playNote(
    noteOrFreq: string | number,
    durationSec = 0.75,
    options?: {
      articulation?: BowArticulation;
      stringId?: StringId;
      bowSpeed?: number;
      contactPoint?: number;
      gainScale?: number;
      voiceId?: string;
    }
  ): string {
    const freq = typeof noteOrFreq === 'number' ? noteOrFreq : noteNameToFrequency(noteOrFreq);
    const art = options?.articulation ?? 'detache';
    const id = options?.voiceId ?? `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const effectiveDur =
      art === 'spiccato'
        ? Math.min(durationSec * 0.45, 0.22)
        : art === 'staccato'
        ? Math.min(durationSec * 0.55, 0.3)
        : art === 'pizzicato'
        ? Math.min(durationSec, 0.65)
        : durationSec;

    this.startVoice(id, freq, options);

    if (art !== 'pizzicato') {
      const release = art === 'legato' ? 0.18 : art === 'spiccato' ? 0.06 : 0.12;
      window.setTimeout(() => {
        this.stopVoice(id, release);
      }, Math.max(60, effectiveDur * 1000));
    }
    return id;
  }

  /**
   * Plays a pure-ish warm reference tone for A4 440Hz or open string tuning
   */
  public playReferenceTone(freq: number, durationSec = 2.4) {
    this.playNote(freq, durationSec, {
      articulation: 'legato',
      bowSpeed: 0.9,
      contactPoint: 0.45,
      gainScale: 0.95,
      voiceId: 'tuner-reference',
    });
  }
}

export const violinEngine = new ViolinAudioEngine();
