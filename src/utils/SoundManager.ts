export class SoundManager {
  private static ctx: AudioContext | null = null;

  private static getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  static play(type: string) {
    try {
      const ctx = this.getContext();
      switch (type) {
        case 'arrow':   this.osc(ctx, 750, 0.07, 'sine', 0.12, 550); break;
        case 'cannon':  this.noise(ctx, 0.12, 0.25); break;
        case 'ice':     this.osc(ctx, 1100, 0.1, 'sine', 0.08, 700); break;
        case 'lightning': this.osc(ctx, 350, 0.08, 'sawtooth', 0.06, 80); break;
        case 'sniper':  this.osc(ctx, 180, 0.18, 'square', 0.15, 40); break;
        case 'hit':     this.osc(ctx, 280, 0.05, 'square', 0.08, 180); break;
        case 'crit':    this.osc(ctx, 900, 0.12, 'sine', 0.12, 1400); break;
        case 'gold':    this.osc(ctx, 1100, 0.06, 'sine', 0.08, 1500); break;
        case 'wave':    this.osc(ctx, 500, 0.25, 'sine', 0.1, 800); break;
        case 'click':   this.osc(ctx, 450, 0.03, 'sine', 0.06, 250); break;
        case 'lose':    this.osc(ctx, 200, 0.4, 'sawtooth', 0.12, 60); break;
        case 'victory': this.osc(ctx, 600, 0.3, 'sine', 0.1, 1000); break;
      }
    } catch {
      // Audio unavailable, silently ignore
    }
  }

  private static osc(ctx: AudioContext, freq: number, dur: number, type: OscillatorType, vol: number, endFreq?: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  private static noise(ctx: AudioContext, dur: number, vol: number) {
    const bufSize = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }
}
