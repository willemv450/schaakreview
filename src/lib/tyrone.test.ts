import { afterEach, describe, expect, it } from 'vitest'
import { setLang, tr } from './i18n'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Avatar } from '../components/Tyrone'
import { LESSONS } from './lessons'
import { createPicker, JAMAICAN, MOOD, MOODS, reviewMood, SAYINGS, setJokes, type Moment } from './tyrone'

afterEach(() => { setJokes(true); setLang('en') })

const MOMENTS = Object.keys(SAYINGS) as Moment[]

describe('uitspraken van Tyrone', () => {
  it('heeft er minstens 10 per taal, en voor elk moment minstens twee', () => {
    const all = Object.values(SAYINGS).flat()
    expect(all.length).toBeGreaterThanOrEqual(10)
    expect(new Set(all.map(([en]) => en)).size).toBe(all.length)
    expect(new Set(all.map(([, nl]) => nl)).size).toBe(all.length)
    for (const m of MOMENTS) expect(SAYINGS[m].length, m).toBeGreaterThanOrEqual(2)
  })
  it('heeft voor elk moment een gezicht', () => {
    expect(Object.keys(MOOD).sort()).toEqual([...MOMENTS].sort())
    expect([MOOD.blunder, MOOD.brilliant, MOOD.good, MOOD.hint, MOOD.solved, MOOD.wrong]).toEqual(['shocked', 'amazed', 'happy', 'wink', 'cheering', 'disappointed'])
  })
  it('heeft minstens acht gezichten die er allemaal anders uitzien', () => {
    expect(MOODS.length).toBeGreaterThanOrEqual(8)
    expect(new Set(MOODS.map((mood) => renderToStaticMarkup(createElement(Avatar, { mood })))).size).toBe(MOODS.length)
  })
  it('gebruikt elk gezicht behalve denkend bij een vast moment', () => {
    const used = new Set(Object.values(MOOD))
    expect(MOODS.filter((m) => !used.has(m)).sort()).toEqual(['thinking'])
  })
  it('kijkt in de review passend bij de zet, ook bij die van je tegenstander', () => {
    expect(reviewMood('great', true, 'good', false)).toBe('proud')
    expect(reviewMood('best', true, 'good', false)).toBe('happy')
    expect(reviewMood('blunder', true, 'blunder', false)).toBe('shocked')
    expect(reviewMood('brilliant', true, 'brilliant', false)).toBe('amazed')
    expect(reviewMood('inaccuracy', true, null, false)).toBe('thinking')
    expect(reviewMood('good', true, null, false)).toBe('happy')
    expect(reviewMood('blunder', false, null, false)).toBe('amazed')
    expect(reviewMood('best', false, null, false)).toBe('thinking')
    // Je tegenstander zet je mat: dan staat hij niet blij te kijken.
    expect(reviewMood('best', false, null, true)).toBe('disappointed')
  })
  it('kiest bij hetzelfde moment en dezelfde puzzel steeds dezelfde uitspraak', () => {
    const pick = createPicker()
    const first = pick('blunder', 'puzzel 1')
    expect(pick('blunder', 'puzzel 1')).toBe(first)
    expect(pick('blunder', 'puzzel 1')).toBe(first)
  })
  it('kiest alleen uit de uitspraken bij dat moment, in de gekozen taal', () => {
    const pick = createPicker()
    expect(SAYINGS.queenLost.map(tr)).toContain(pick('queenLost', 'a'))
    setLang('nl')
    expect(SAYINGS.mate.map(tr)).toContain(pick('mate', 'b'))
  })
  it('zegt nooit twee keer achter elkaar hetzelfde', () => {
    const pick = createPicker()
    let last: string | null = null
    for (let i = 0; i < 300; i++) {
      const s = pick(MOMENTS[i % 3 === 0 ? 0 : 6], `zet ${i}`)
      if (s) { expect(s).not.toBe(last); last = s }
    }
  })
  it('maakt niet bij elke gewone zet een grap, wel bij een blunder', () => {
    const pick = createPicker()
    const good = Array.from({ length: 60 }, (_, i) => pick('good', `g${i}`))
    expect(good.filter((s) => s === null).length).toBeGreaterThan(5)
    expect(good.filter((s) => s !== null).length).toBeGreaterThan(20)
    expect(Array.from({ length: 30 }, (_, i) => pick('blunder', `b${i}`)).every(Boolean)).toBe(true)
  })
  it('zegt met grapjes uit geen enkele vaste uitspraak meer, ook niet een die al gekozen was', () => {
    const pick = createPicker()
    const before = pick('blunder', 'x')
    expect(before).not.toBeNull()
    setJokes(false)
    for (const m of MOMENTS) for (let i = 0; i < 20; i++) expect(pick(m, `seed ${i}`)).toBeNull()
    expect(pick('blunder', 'x')).toBeNull()
    setJokes(true)
    expect(pick('blunder', 'x')).toBe(before)
  })
})

describe('Jamaicaanse zinnetjes van Tyrone', () => {
  const lines = Object.values(JAMAICAN).flat()
  // Uitdrukkingen waarvan de spelling en betekenis zijn nagekeken.
  const WORDS = ['Wah gwaan', 'Mi deh yah', 'One one coco full basket', 'Irie', 'Big up yuhself', 'Nuff respect', 'Everyting criss', 'Likkle more', 'Walk good', 'Nuh worry', 'Mi soon come', 'Tek time', 'Cho', 'Bwoy']
  const word = (s: string) => WORDS.find((w) => s.startsWith(w))

  it('zijn er ongeveer 15 per taal, met dezelfde uitdrukking in het Engels en het Nederlands', () => {
    expect(lines.length).toBeGreaterThanOrEqual(14)
    expect(lines.length).toBeLessThanOrEqual(18)
    for (const [en, nl] of lines) { expect(word(en), en).toBeTruthy(); expect(word(nl), nl).toBe(word(en)) }
    expect(new Set(lines.map(([en]) => word(en)))).toEqual(new Set(WORDS))
  })
  it('horen allemaal bij de uitspraken, dus de schakelaar voor grapjes geldt ook hier', () => {
    expect(lines.filter((l) => !Object.values(SAYINGS).flat().includes(l))).toEqual([])
  })
  it('bevatten geen scheldwoorden en geen clichés over Jamaica', () => {
    const bad = /clo?a?t\b|claat|bumbo|bombo|rass|pussy|fuck|shit|damn|\bmon\b|ganja|weed|wiet|spliff|reggae|rasta|marley|\brum\b|beach|strand|island|eiland|jamaica|dread/i
    expect(Object.values(SAYINGS).flat().flat().filter((s) => bad.test(s))).toEqual([])
  })
  it('komen af en toe voorbij, niet elke keer', () => {
    const pick = createPicker()
    const said = Array.from({ length: 400 }, (_, i) => pick(MOMENTS[i % MOMENTS.length], `s${i}`)).filter((s): s is string => s !== null)
    const share = said.filter((s) => word(s)).length / said.length
    expect(share).toBeGreaterThan(0.2)
    expect(share).toBeLessThan(0.7)
  })
  it('wisselen af: binnen een moment komen eerst de andere zinnetjes aan de beurt', () => {
    for (const m of MOMENTS) {
      const pick = createPicker()
      const said = Array.from({ length: 80 }, (_, i) => pick(m, `w${i}`)).filter((s): s is string => s !== null)
      const n = SAYINGS[m].length
      expect(new Set(said).size, m).toBe(n)
      for (let i = 0; i + n <= said.length; i += n) expect(new Set(said.slice(i, i + n)).size, `${m} ${i}`).toBe(n)
    }
  })
  it('staan nooit in de schaakuitleg van de lessen', () => {
    expect(WORDS.filter((w) => new RegExp(`\\b${w}\\b`).test(JSON.stringify(LESSONS)))).toEqual([])
  })
})
