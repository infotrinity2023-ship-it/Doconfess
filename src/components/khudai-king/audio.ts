type Sfx = "dig" | "find" | "pickup" | "smash" | "taunt" | "cheer" | "power" | "mud";

export class KhudaiAudio {
  private ctx: AudioContext | null = null;
  muted = false;

  unlock() {
    if (this.muted) return;
    const ctx = this.context();
    if (ctx.state === "suspended") void ctx.resume();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  play(kind: Sfx) {
    if (this.muted) return;
    const ctx = this.context();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    if (kind === "dig") this.tone(now, 90, 0.08, "square", 0.05);
    else if (kind === "find") {
      this.tone(now, 520, 0.12, "triangle", 0.06);
      this.tone(now + 0.1, 740, 0.14, "triangle", 0.05);
    } else if (kind === "pickup") this.tone(now, 660, 0.1, "sine", 0.05);
    else if (kind === "smash") {
      this.noise(now, 0.16, 0.08);
      this.tone(now, 140, 0.12, "sawtooth", 0.04);
    } else if (kind === "taunt") this.tone(now, 240, 0.09, "square", 0.035);
    else if (kind === "cheer") {
      this.tone(now, 480, 0.1, "triangle", 0.04);
      this.tone(now + 0.08, 620, 0.12, "triangle", 0.04);
    } else if (kind === "power") this.tone(now, 380, 0.16, "sine", 0.05);
    else this.noise(now, 0.12, 0.05);
  }

  private context(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext();
    return this.ctx;
  }

  private tone(at: number, freq: number, dur: number, type: OscillatorType, gain: number) {
    const ctx = this.context();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    amp.gain.setValueAtTime(gain, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  private noise(at: number, dur: number, gain: number) {
    const ctx = this.context();
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    const amp = ctx.createGain();
    src.buffer = buffer;
    amp.gain.setValueAtTime(gain, at);
    src.connect(amp);
    amp.connect(ctx.destination);
    src.start(at);
  }
}
