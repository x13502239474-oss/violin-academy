/**
 * Precision Web Audio API Lookahead Metronome
 * Uses hardware audio clock scheduling (25ms lookahead interval, 100ms schedule window)
 * to eliminate JavaScript setInterval timing drift.
 */

export type BeatCallback = (beatIndex: number, measureCount: number, isAccent: boolean) => void;

class MetronomeEngine {
  private ctx: AudioContext | null = null;
  private isRunning = false;
  private bpm = 76;
  private beatsPerMeasure = 4;
  private currentBeat = 0;
  private measureCount = 1;
  private nextNoteTime = 0;
  private timerId: number | null = null;
  private volume = 0.75;
  private onBeat: BeatCallback | null = null;

  private readonly lookaheadMs = 25;
  private readonly scheduleAheadSec = 0.1;

  public configure(opts: { bpm?: number; beatsPerMeasure?: number; volume?: number }) {
    if (opts.bpm !== undefined) this.bpm = Math.max(40, Math.min(208, opts.bpm));
    if (opts.beatsPerMeasure !== undefined) {
      this.beatsPerMeasure = opts.beatsPerMeasure;
      if (this.currentBeat >= this.beatsPerMeasure) this.currentBeat = 0;
    }
    if (opts.volume !== undefined) this.volume = Math.max(0, Math.min(1, opts.volume));
  }

  public start(cb: BeatCallback) {
    if (this.isRunning) return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.onBeat = cb;
    this.isRunning = true;
    this.currentBeat = 0;
    this.measureCount = 1;
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    this.timerId = window.setInterval(() => this.scheduler(), this.lookaheadMs);
  }

  public stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.onBeat = null;
  }

  public getRunning(): boolean {
    return this.isRunning;
  }

  private scheduler() {
    if (!this.ctx || !this.isRunning) return;
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadSec) {
      this.scheduleBeat(this.currentBeat, this.measureCount, this.nextNoteTime);
      this.advanceBeat();
    }
  }

  private scheduleBeat(beatIndex: number, measure: number, time: number) {
    if (!this.ctx) return;
    const isAccent = beatIndex === 0;

    // Warm wooden metronome click (dual-pitched resonant woodblock)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1240 : 880, time);
    osc.frequency.exponentialRampToValueAtTime(isAccent ? 620 : 480, time + 0.032);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime((isAccent ? 0.55 : 0.34) * this.volume, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    osc.connect(gain).connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.065);

    // Sync visual callback precisely to scheduled time
    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    window.setTimeout(() => {
      if (this.isRunning && this.onBeat) {
        this.onBeat(beatIndex, measure, isAccent);
      }
    }, delayMs);
  }

  private advanceBeat() {
    const secondsPerBeat = 60.0 / this.bpm;
    this.nextNoteTime += secondsPerBeat;
    this.currentBeat++;
    if (this.currentBeat >= this.beatsPerMeasure) {
      this.currentBeat = 0;
      this.measureCount++;
    }
  }
}

export const metronomeEngine = new MetronomeEngine();
