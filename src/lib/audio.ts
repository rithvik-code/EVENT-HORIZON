/**
 * Procedural ambience. Nothing is streamed or loaded: the drone is synthesised
 * in the browser so the experience owns every sound it makes.
 */
class AmbientEngine {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private filter: BiquadFilterNode | null = null
  private oscillators: OscillatorNode[] = []
  private noise: AudioBufferSourceNode | null = null
  private stopTimer: number | null = null
  private started = false

  get playing(): boolean {
    return this.started
  }

  private build(): AudioContext {
    if (this.context) return this.context

    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const context = new AudioCtx()
    const master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)

    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 520
    filter.Q.value = 0.9
    filter.connect(master)

    const droneGain = context.createGain()
    droneGain.gain.value = 0.5
    droneGain.connect(filter)

    const partials: Array<[number, OscillatorType, number]> = [
      [55, 'sine', 0.34],
      [82.41, 'sine', 0.18],
      [110, 'triangle', 0.08],
      [164.81, 'sine', 0.05],
    ]

    for (const [frequency, type, level] of partials) {
      const osc = context.createOscillator()
      osc.type = type
      osc.frequency.value = frequency
      osc.detune.value = (Math.random() - 0.5) * 6
      const gain = context.createGain()
      gain.gain.value = level
      osc.connect(gain)
      gain.connect(droneGain)
      osc.start()
      this.oscillators.push(osc)
    }

    // Slow filter sweep — the room breathes.
    const lfo = context.createOscillator()
    lfo.frequency.value = 0.045
    const lfoGain = context.createGain()
    lfoGain.gain.value = 190
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()
    this.oscillators.push(lfo)

    // Filtered brown noise for the interstellar wind.
    const noiseBuffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }
    const noise = context.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true
    const noiseGain = context.createGain()
    noiseGain.gain.value = 0.16
    noise.connect(noiseGain)
    noiseGain.connect(filter)
    noise.start()

    this.context = context
    this.master = master
    this.filter = filter
    this.noise = noise
    return context
  }

  async start(): Promise<void> {
    const context = this.build()
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer)
      this.stopTimer = null
    }
    if (context.state === 'suspended') await context.resume()
    this.master?.gain.cancelScheduledValues(context.currentTime)
    this.master?.gain.setValueAtTime(this.master.gain.value, context.currentTime)
    this.master?.gain.linearRampToValueAtTime(0.22, context.currentTime + 2.4)
    this.started = true
  }

  stop(): void {
    const context = this.context
    if (!context || !this.master) {
      this.started = false
      return
    }
    this.master.gain.cancelScheduledValues(context.currentTime)
    this.master.gain.setValueAtTime(this.master.gain.value, context.currentTime)
    this.master.gain.linearRampToValueAtTime(0.0001, context.currentTime + 1.1)
    this.started = false
    this.stopTimer = window.setTimeout(() => {
      void this.context?.suspend()
    }, 1300)
  }

  /** Shift the drone's colour as the journey moves between chapters. */
  setMood(chapter: number): void {
    if (!this.context || !this.filter) return
    const target = [420, 560, 760, 300][Math.min(chapter, 3)] ?? 420
    this.filter.frequency.linearRampToValueAtTime(target, this.context.currentTime + 4)
  }

  dispose(): void {
    for (const osc of this.oscillators) {
      try {
        osc.stop()
      } catch {
        // already stopped
      }
    }
    this.oscillators = []
    this.noise?.stop()
    this.noise = null
    void this.context?.close()
    this.context = null
    this.master = null
    this.filter = null
    this.started = false
  }
}

export const ambient = new AmbientEngine()