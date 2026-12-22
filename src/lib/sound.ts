/** De geluiden van het bord worden hier zelf gemaakt. Alleen de stem van Tyrone komt uit bestanden, zie `speak`. */
export type Sound = 'move' | 'capture' | 'castle' | 'check' | 'promote' | 'end' | 'right' | 'wrong'

let context: AudioContext | null = null
let enabled = true
/** De zin die Tyrone nu uitspreekt. */
let talking: AudioBufferSourceNode | null = null
export const setSoundEnabled = (on: boolean) => {
  enabled = on
  if (!on) talking?.stop()
}

export function soundFor(san: string): Sound {
  if (san.includes('#')) return 'end'
  if (san.includes('+')) return 'check'
  if (san.includes('=')) return 'promote'
  if (san.startsWith('O-O')) return 'castle'
  return san.includes('x') ? 'capture' : 'move'
}

/** Hout op hout: een korte tik ruis met een snel uitdovende lage toon. */
function knock(ac: AudioContext, at: number, pitch: number, volume: number) {
  const length = 0.05
  const buffer = ac.createBuffer(1, ac.sampleRate * length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.14))
  const noise = new AudioBufferSourceNode(ac, { buffer })
  const filter = new BiquadFilterNode(ac, { type: 'bandpass', frequency: pitch * 6, Q: 1.1 })
  const noiseGain = new GainNode(ac, { gain: volume * 1.3 })
  noise.connect(filter).connect(noiseGain).connect(ac.destination)
  noise.start(at)

  const body = new OscillatorNode(ac, { type: 'sine', frequency: pitch })
  body.frequency.setValueAtTime(pitch * 1.5, at)
  body.frequency.exponentialRampToValueAtTime(pitch, at + 0.02)
  fade(ac, body, at, 0.09, volume)
}

function tone(ac: AudioContext, at: number, pitch: number, length: number, volume: number, type: OscillatorType = 'triangle') {
  fade(ac, new OscillatorNode(ac, { type, frequency: pitch }), at, length, volume)
}

function fade(ac: AudioContext, source: OscillatorNode, at: number, length: number, volume: number) {
  const gain = new GainNode(ac, { gain: 0 })
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(volume, at + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  source.connect(gain).connect(ac.destination)
  source.start(at)
  source.stop(at + length)
}

const PLAY: Record<Sound, (ac: AudioContext, t: number) => void> = {
  move: (ac, t) => knock(ac, t, 230, 0.45),
  capture: (ac, t) => { knock(ac, t, 330, 0.5); knock(ac, t + 0.035, 190, 0.5) },
  castle: (ac, t) => { knock(ac, t, 230, 0.4); knock(ac, t + 0.11, 210, 0.45) },
  check: (ac, t) => { knock(ac, t, 260, 0.45); tone(ac, t + 0.02, 740, 0.16, 0.12) },
  promote: (ac, t) => { knock(ac, t, 230, 0.4); [523, 659, 784].forEach((f, i) => tone(ac, t + 0.05 + i * 0.06, f, 0.16, 0.12)) },
  end: (ac, t) => { knock(ac, t, 200, 0.5); [392, 494, 587].forEach((f) => tone(ac, t + 0.06, f, 0.7, 0.09)) },
  right: (ac, t) => { tone(ac, t, 587, 0.12, 0.13); tone(ac, t + 0.09, 880, 0.24, 0.13) },
  wrong: (ac, t) => { tone(ac, t, 196, 0.14, 0.18); tone(ac, t + 0.1, 156, 0.24, 0.18) },
}

function awake(): AudioContext {
  context ??= new AudioContext()
  // iOS zet geluid na een telefoontje of vergrendeling op 'interrupted'.
  if (context.state !== 'running') void context.resume()
  return context
}

export function play(sound: Sound, delay = 0) {
  if (!enabled) return
  try {
    const ac = awake()
    PLAY[sound](ac, ac.currentTime + delay)
  } catch { /* Geen geluidsapparaat: de site werkt gewoon door. */ }
}
export const playMove = (san: string) => play(soundFor(san))

/** Een browser laat pas geluid toe na een tik of toets. Tyrone praat vanzelf, dus zetten we het geluid bij elke tik vast klaar. */
export function wakeSound() {
  if (!enabled) return
  try { awake() } catch { /* Geen geluidsapparaat: de site werkt gewoon door. */ }
}

const recordings = new Map<string, Promise<AudioBuffer>>()
function recording(ac: AudioContext, url: string) {
  const known = recordings.get(url)
  if (known) return known
  const loading = fetch(url).then((r) => {
    if (!r.ok) throw new Error(url)
    return r.arrayBuffer()
  }).then((data) => ac.decodeAudioData(data))
  recordings.set(url, loading)
  loading.catch(() => recordings.delete(url))
  return loading
}

/**
 * Speelt een ingesproken zin af en geeft een functie terug die hem stopt. `onStart`: hij is echt begonnen.
 * Is er nog niet getikt, dan wacht de zin op de eerste tik.
 */
export function speak(file: string, onStart?: () => void): () => void {
  let source: AudioBufferSourceNode | null = null, gone = false
  const begin = async () => {
    const ac = awake()
    const buffer = await recording(ac, `${import.meta.env.BASE_URL}${file}`)
    if (gone || !enabled) return
    source = new AudioBufferSourceNode(ac, { buffer })
    source.connect(ac.destination)
    source.start()
    talking = source
    onStart?.()
  }
  // Geen geluidsapparaat of geen internet: de zin staat ook gewoon in het wolkje.
  if (enabled) begin().catch(() => {})
  return () => { gone = true; source?.stop() }
}
