import { existsSync, readdirSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setSoundEnabled, speak } from './sound'
import { SAYINGS, VOICES, voiceOf } from './tyrone'

describe('ingesproken zinnen van Tyrone', () => {
  it('horen bij een Engelse zin die hij echt zegt', () => {
    const english = Object.values(SAYINGS).flat().map(([en]) => en)
    expect(Object.keys(VOICES).filter((s) => !english.includes(s))).toEqual([])
  })
  it('hebben elk een eigen bestand, en er ligt geen bestand ongebruikt', () => {
    const files = Object.values(VOICES).map((name) => `${name}.mp3`)
    expect(new Set(files).size).toBe(files.length)
    expect(readdirSync('public/voice').sort()).toEqual(files.sort())
    expect(existsSync('public/voice/wah-gwaan-pieces.mp3')).toBe(true)
  })
  it('klinken alleen bij precies die tekst, dus niet bij de Nederlandse zin of een zin zonder opname', () => {
    expect(voiceOf('Wah gwaan! Your pieces were already asking for you.')).toBe('voice/wah-gwaan-pieces.mp3')
    expect(voiceOf('Big up yuhself! Did you really just do that?')).toBe('voice/big-up-yuhself-really.mp3')
    expect(voiceOf('Bwoy… even the pawns looked away.')).toBe('voice/bwoy-pawns-looked-away.mp3')
    expect(voiceOf('Wah gwaan! Je stukken vroegen al naar je.')).toBeNull()
    expect(voiceOf('Bless up! Your knights are already jumping about.')).toBeNull()
    expect(voiceOf(null)).toBeNull()
  })
})

describe('een zin afspelen', () => {
  const start = vi.fn(), stop = vi.fn()
  const load = vi.fn(async (_url: string) => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }))
  const wait = () => new Promise((r) => setTimeout(r, 5))
  beforeEach(() => {
    vi.stubGlobal('AudioContext', class { state = 'running'; destination = {}; decodeAudioData = async () => ({}) })
    vi.stubGlobal('AudioBufferSourceNode', class { connect = (to: unknown) => to; start = start; stop = stop })
    vi.stubGlobal('fetch', load)
  })
  afterEach(() => { setSoundEnabled(true); vi.unstubAllGlobals(); vi.clearAllMocks() })

  it('start zodra het bestand binnen is en stopt als het wolkje verdwijnt', async () => {
    const end = speak('voice/a.mp3')
    await wait()
    expect(start).toHaveBeenCalledTimes(1)
    end()
    expect(stop).toHaveBeenCalledTimes(1)
  })
  it('haalt hetzelfde bestand maar één keer op', async () => {
    speak('voice/b.mp3'); await wait()
    speak('voice/b.mp3'); await wait()
    expect(load).toHaveBeenCalledTimes(1)
    expect(start).toHaveBeenCalledTimes(2)
  })
  it('begint niet meer als het wolkje al weg is voordat het bestand binnen is', async () => {
    speak('voice/c.mp3')()
    await wait()
    expect(start).not.toHaveBeenCalled()
  })
  it('blijft stil als het geluid uit staat, ook als dat pas tijdens het laden blijkt', async () => {
    setSoundEnabled(false)
    speak('voice/d.mp3'); await wait()
    expect(load).not.toHaveBeenCalled()
    setSoundEnabled(true)
    speak('voice/d.mp3'); setSoundEnabled(false); await wait()
    expect(start).not.toHaveBeenCalled()
  })
  it('stopt meteen als je het geluid uitzet terwijl hij praat', async () => {
    speak('voice/f.mp3'); await wait()
    setSoundEnabled(false)
    expect(stop).toHaveBeenCalledTimes(1)
  })
  it('probeert het later opnieuw als laden mislukt, zonder foutmelding', async () => {
    load.mockRejectedValueOnce(new Error('geen internet'))
    speak('voice/e.mp3'); await wait()
    expect(start).not.toHaveBeenCalled()
    speak('voice/e.mp3'); await wait()
    expect(start).toHaveBeenCalledTimes(1)
  })
})
