import { afterEach, describe, expect, it } from 'vitest'
import { setLang, tr } from './i18n'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Avatar } from '../components/Tyrone'
import { createPicker, MOOD, MOODS, reviewMood, SAYINGS, setJokes, type Moment } from './tyrone'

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
  it('gebruikt elk gezicht behalve denkend en trots bij een vast moment', () => {
    const used = new Set(Object.values(MOOD))
    expect(MOODS.filter((m) => !used.has(m)).sort()).toEqual(['proud', 'thinking'])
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
