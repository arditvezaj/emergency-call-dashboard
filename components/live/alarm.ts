/** A looping two-tone alarm generated in the browser; no sound file needed. */
export class Alarm {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;

  constructor(private readonly onReadyChange: (ready: boolean) => void) {}

  /** Browsers only allow sound after a click or key press. */
  async unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.ctx.onstatechange = () => this.report();
    }
    if (this.ctx.state !== "running") {
      // Stays pending while the browser blocks audio, so do not wait for it
      void this.ctx.resume().then(
        () => this.report(),
        () => this.report(),
      );
    }
    this.report();
  }

  start() {
    if (!this.ctx || this.source) return;
    // A looping buffer runs on the audio clock, so unlike timers it is not
    // slowed down when the tab is in the background.
    const { sampleRate } = this.ctx;
    const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / sampleRate;
      const tone = Math.floor(t / 0.15);
      if (tone >= 4) break;
      const envelope = Math.min(1, ((t % 0.15) / 0.15) * 15, (1 - (t % 0.15) / 0.15) * 15);
      const frequency = tone % 2 === 0 ? 880 : 660;
      samples[i] = Math.sign(Math.sin(2 * Math.PI * frequency * t)) * 0.25 * envelope;
    }
    this.source = this.ctx.createBufferSource();
    this.source.buffer = buffer;
    this.source.loop = true;
    this.source.connect(this.ctx.destination);
    this.source.start();
  }

  stop() {
    this.source?.stop();
    this.source?.disconnect();
    this.source = null;
  }

  close() {
    this.stop();
    if (this.ctx) {
      this.ctx.onstatechange = null;
      void this.ctx.close();
    }
    this.ctx = null;
  }

  private report() {
    this.onReadyChange(this.ctx?.state === "running");
  }
}
