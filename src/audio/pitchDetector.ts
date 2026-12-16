import { VIOLIN_STRINGS, frequencyToMidi, midiToNoteName, midiToFrequency } from '../data/violinMusic';
import type { StringId } from '../types';

export interface PitchResult {
  frequency: number;
  clarity: number; // 0..1
  noteName: string;
  midi: number;
  cents: number; // -50 .. +50 relative to target
  targetFrequency: number;
  targetNoteName: string;
  closestString: StringId;
  rms: number;
}

/**
 * YIN Pitch Detection Algorithm (de Cheveigné & Kawahara 2002)
 * Uses a 4096-sample window (~85-93ms) so low G3 (196Hz) has >16 full cycles,
 * preventing octave/overtone misdetection on acoustic violins.
 */
export function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number,
  threshold = 0.14,
  minFreq = 165,
  maxFreq = 1600
): { frequency: number; clarity: number; rms: number } | null {
  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < 0.01) return null; // Noise gate

  const halfLen = Math.floor(buffer.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(halfLen - 2, Math.ceil(sampleRate / minFreq));

  if (maxTau <= minTau) return null;

  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference function (CMNDF)
  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // Absolute threshold: pick first local minimum below threshold
  let bestTau = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  // Fallback: global minimum if strong periodicity exists
  if (bestTau === -1) {
    let minVal = 1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.24) return null;
  }

  // Parabolic interpolation around bestTau for sub-sample precision
  let refinedTau = bestTau;
  if (bestTau > 1 && bestTau < maxTau) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-8) {
      refinedTau = bestTau + (s2 - s0) / denom;
    }
  }

  const frequency = sampleRate / refinedTau;
  if (!Number.isFinite(frequency) || frequency < minFreq || frequency > maxFreq) {
    return null;
  }

  const clarity = Math.max(0, Math.min(1, 1 - cmndf[bestTau]));
  return { frequency, clarity, rms };
}

export function analyzeViolinPitch(
  frequency: number,
  clarity: number,
  rms: number,
  options?: {
    targetString?: StringId | null;
    targetFrequency?: number | null;
    targetNoteName?: string | null;
    a4Reference?: number;
  }
): PitchResult {
  const a4 = options?.a4Reference ?? 440;
  const midiFloat = frequencyToMidi(frequency, a4);
  const nearestMidi = Math.round(midiFloat);
  const noteName = midiToNoteName(nearestMidi);

  // Closest violin open string
  let closestString: StringId = 'A';
  let smallestSemitoneDist = Infinity;
  for (const s of VIOLIN_STRINGS) {
    const scaledFreq = s.frequency * (a4 / 440);
    const dist = Math.abs(12 * Math.log2(frequency / scaledFreq));
    if (dist < smallestSemitoneDist) {
      smallestSemitoneDist = dist;
      closestString = s.id;
    }
  }

  let targetFrequency: number;
  let targetNoteName: string;

  if (options?.targetFrequency) {
    targetFrequency = options.targetFrequency;
    targetNoteName = options.targetNoteName ?? noteName;
  } else if (options?.targetString) {
    const spec = VIOLIN_STRINGS.find((s) => s.id === options.targetString)!;
    targetFrequency = Number((spec.frequency * (a4 / 440)).toFixed(2));
    targetNoteName = spec.openNote;
    closestString = spec.id;
  } else {
    // Auto mode: snap to nearest open violin string if within ±3.5 semitones, else chromatic note
    const spec = VIOLIN_STRINGS.find((s) => s.id === closestString)!;
    const scaledOpenFreq = spec.frequency * (a4 / 440);
    const distSemi = Math.abs(12 * Math.log2(frequency / scaledOpenFreq));
    if (distSemi <= 3.5) {
      targetFrequency = Number(scaledOpenFreq.toFixed(2));
      targetNoteName = spec.openNote;
    } else {
      targetFrequency = midiToFrequency(nearestMidi, a4);
      targetNoteName = noteName;
    }
  }

  const centsRaw = 1200 * Math.log2(frequency / targetFrequency);
  const cents = Math.max(-50, Math.min(50, Math.round(centsRaw)));

  return {
    frequency: Number(frequency.toFixed(1)),
    clarity,
    noteName,
    midi: nearestMidi,
    cents,
    targetFrequency,
    targetNoteName,
    closestString,
    rms,
  };
}

export class MicrophonePitchTracker {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId: number | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private history: number[] = [];
  private active = false;

  public async start(
    onReading: (raw: { frequency: number; clarity: number; rms: number } | null) => void
  ): Promise<{ ok: true } | { ok: false; code: string; message: string }> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return {
        ok: false,
        code: 'UNSUPPORTED',
        message: '当前浏览器不支持麦克风音频采集。请使用 iOS Safari 14+、Android Chrome 或现代桌面浏览器，并确保通过 HTTPS 访问。',
      };
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    } catch (err) {
      const e = err as DOMException;
      if (e?.name === 'NotAllowedError' || e?.name === 'PermissionDeniedError') {
        return {
          ok: false,
          code: 'DENIED',
          message: '麦克风权限已被拒绝。请在浏览器地址栏或手机“设置 → 隐私 → 麦克风”中允许本网站访问麦克风，然后重新点击开始。',
        };
      }
      if (e?.name === 'NotFoundError') {
        return {
          ok: false,
          code: 'NOT_FOUND',
          message: '未检测到可用的麦克风设备，请检查麦克风连接或系统录音权限。',
        };
      }
      return {
        ok: false,
        code: 'ERROR',
        message: `无法打开麦克风（${e?.message || '未知错误'}）。请确认页面运行在 HTTPS 或 localhost 环境下。`,
      };
    }

    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const source = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 4096; // High resolution for low G3 (196Hz)
    this.analyser.smoothingTimeConstant = 0;
    source.connect(this.analyser);

    this.buffer = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));
    this.history = [];
    this.active = true;

    const tick = () => {
      if (!this.active || !this.analyser || !this.buffer || !this.ctx) return;
      this.analyser.getFloatTimeDomainData(this.buffer);
      const detected = detectPitchYIN(this.buffer, this.ctx.sampleRate);
      if (detected) {
        this.history.push(detected.frequency);
        if (this.history.length > 5) this.history.shift();
        // Median filter to stabilize vibrato & overtone glitches
        const sorted = [...this.history].sort((a, b) => a - b);
        const medianFreq = sorted[Math.floor(sorted.length / 2)];
        onReading({
          frequency: medianFreq,
          clarity: detected.clarity,
          rms: detected.rms,
        });
      } else {
        if (this.history.length > 0) this.history.shift();
        onReading(null);
      }
      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
    return { ok: true };
  }

  public stop() {
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.analyser = null;
    this.buffer = null;
    this.history = [];
  }
}
