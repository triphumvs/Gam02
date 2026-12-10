class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.12,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainLevel, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  public playClick(): void {
    this.tone(540 + (Math.random() - 0.5) * 40, 0.07, 'triangle', 0.08);
  }

  public playLockIn(): void {
    this.tone(440, 0.08, 'sine', 0.1, 0);
    this.tone(660, 0.12, 'triangle', 0.11, 0.06);
  }

  public playCountdownTick(urgent = false): void {
    this.tone(urgent ? 880 : 620, 0.07, 'sine', urgent ? 0.11 : 0.07);
  }

  public playQuestionStart(): void {
    this.tone(392, 0.1, 'triangle', 0.09, 0);
    this.tone(523.25, 0.12, 'triangle', 0.1, 0.08);
    this.tone(659.25, 0.16, 'triangle', 0.11, 0.16);
  }

  public playCorrect(streak = 1): void {
    const pitchBoost = Math.min(streak - 1, 4) * 35;
    this.tone(523.25 + pitchBoost, 0.12, 'triangle', 0.12, 0);
    this.tone(659.25 + pitchBoost, 0.14, 'triangle', 0.12, 0.09);
    this.tone(783.99 + pitchBoost, 0.24, 'sine', 0.13, 0.18);
  }

  public playWrong(): void {
    this.tone(240, 0.16, 'sawtooth', 0.06, 0);
    this.tone(185, 0.26, 'sawtooth', 0.06, 0.12);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.45 : 0.14, 'triangle', 0.12, idx * 0.1);
    });
  }

  public playReaction(): void {
    this.tone(720 + Math.random() * 140, 0.06, 'sine', 0.06);
  }
}

export const soundEngine = new SoundEngine();
