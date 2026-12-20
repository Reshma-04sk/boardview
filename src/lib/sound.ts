/**
 * Lab ambience, synthesised with WebAudio so there are no audio files:
 * a quiet 50 Hz mains hum (with its 100 Hz and 150 Hz harmonics, low-passed)
 * and short relay-like clicks for interactions. Off by default; the AudioContext
 * is only created after the visitor turns sound on (browsers require a gesture).
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let humNodes: OscillatorNode[] = []
let enabled = false

const STORAGE_KEY = 'silicon:sound'

function ensureContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
  }
  return ctx
}

function startHum() {
  const ac = ensureContext()
  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 320
  filter.connect(master!)
  humNodes = [50, 100, 150].map((freq, i) => {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.frequency.value = freq
    gain.gain.value = [0.05, 0.022, 0.008][i]
    osc.connect(gain).connect(filter)
    osc.start()
    return osc
  })
}

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? '1' : '0')
  } catch {
    // private mode: the preference just isn't remembered
  }
  if (on) {
    const ac = ensureContext()
    void ac.resume()
    if (humNodes.length === 0) startHum()
    master!.gain.setTargetAtTime(0.5, ac.currentTime, 0.4)
  } else if (ctx && master) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
  }
}

/** Whether the visitor turned sound on last time. Only read; never auto-starts audio. */
export function savedSoundPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/** A short, filtered noise burst: the click of a relay contact. */
export function click(strength = 1) {
  if (!enabled || !ctx || !master) return
  const ac = ctx
  const length = Math.floor(ac.sampleRate * 0.018)
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  const src = ac.createBufferSource()
  src.buffer = buffer
  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 2400
  band.Q.value = 0.9
  const gain = ac.createGain()
  gain.gain.value = 0.35 * strength
  src.connect(band).connect(gain).connect(master)
  src.start()
}
