export type SfxCue =
  | 'click'
  | 'pie_open'
  | 'simoleons'
  | 'level_up'
  | 'aspiration'
  | 'want'
  | 'moodlet_up'
  | 'doorbell'
  | 'repair'
  | 'error';

class ProceduralSfxEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    delaySec: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
  ) {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  play(cue: SfxCue) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      switch (cue) {
        case 'click':
          this.tone(ctx, 560, 0, 0.055, 'triangle', 0.045);
          break;
        case 'pie_open':
          this.tone(ctx, 420, 0, 0.06, 'sine', 0.05);
          this.tone(ctx, 640, 0.035, 0.07, 'sine', 0.045);
          break;
        case 'simoleons':
          this.tone(ctx, 784, 0, 0.09, 'triangle', 0.06);
          this.tone(ctx, 1046.5, 0.06, 0.14, 'triangle', 0.065);
          break;
        case 'want':
          this.tone(ctx, 587.33, 0, 0.09, 'sine', 0.06);
          this.tone(ctx, 880, 0.06, 0.16, 'sine', 0.065);
          break;
        case 'level_up':
          this.tone(ctx, 523.25, 0, 0.11, 'triangle', 0.065);
          this.tone(ctx, 659.25, 0.08, 0.11, 'triangle', 0.065);
          this.tone(ctx, 783.99, 0.16, 0.12, 'triangle', 0.065);
          this.tone(ctx, 1046.5, 0.24, 0.25, 'sine', 0.075);
          break;
        case 'aspiration':
          this.tone(ctx, 440, 0, 0.12, 'triangle', 0.06);
          this.tone(ctx, 554.37, 0.08, 0.12, 'triangle', 0.06);
          this.tone(ctx, 659.25, 0.16, 0.14, 'triangle', 0.065);
          this.tone(ctx, 880, 0.25, 0.3, 'sine', 0.08);
          break;
        case 'moodlet_up':
          this.tone(ctx, 620, 0, 0.08, 'sine', 0.045);
          this.tone(ctx, 780, 0.05, 0.12, 'sine', 0.045);
          break;
        case 'doorbell':
          this.tone(ctx, 659.25, 0, 0.18, 'sine', 0.065);
          this.tone(ctx, 523.25, 0.16, 0.28, 'sine', 0.065);
          break;
        case 'repair':
          this.tone(ctx, 320, 0, 0.07, 'triangle', 0.05);
          this.tone(ctx, 480, 0.07, 0.12, 'triangle', 0.05);
          break;
        case 'error':
          this.tone(ctx, 240, 0, 0.09, 'sawtooth', 0.03);
          this.tone(ctx, 195, 0.08, 0.12, 'sawtooth', 0.03);
          break;
      }
    } catch {
      // Ignore Web Audio errors on restricted mobile browsers
    }
  }
}

export const sfx = new ProceduralSfxEngine();
