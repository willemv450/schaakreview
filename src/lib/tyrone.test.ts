import { afterEach, describe, expect, it } from 'vitest'
import { setLang, tr } from './i18n'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Avatar, Coach } from '../components/Tyrone'
import { LESSONS } from './lessons'
import { createPicker, MOOD, moodOf, MOODS, reviewMood, SAYINGS, setJokes, type Moment } from './tyrone'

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
  it('heeft voor elke zin een gezicht, in beide talen hetzelfde, en gebruikt elk gezicht', () => {
    const lines = Object.values(SAYINGS).flat()
    expect(lines.filter(([en, nl]) => !MOODS.includes(moodOf(en)!) || moodOf(nl) !== moodOf(en))).toEqual([])
    expect(new Set([...lines.map(([en]) => moodOf(en)), ...Object.values(MOOD)])).toEqual(new Set(MOODS))
    expect(moodOf('Iets anders')).toBeNull()
    expect(moodOf(null)).toBeNull()
  })
  it('kijkt zoals hij praat', () => {
    expect(moodOf('Wah gwaan! Your pieces were already asking for you.')).toBe('waving')
    expect(moodOf('Nuh worry. We have all been there.')).toBe('calm')
    expect(moodOf('Bwoy… that one stings a little.')).toBe('ouch')
    expect(moodOf('Bwoy… even the pawns looked away.')).toBe('hiding')
    expect(moodOf('Mi deh yah. And I never told you this.')).toBe('secret')
    expect(moodOf('Likkle more, queen. We will miss you.')).toBe('sad')
    expect(moodOf('Nuff respect. That hand did not shake.')).toBe('respect')
  })
  it('kijkt nooit blij bij een blunder en nooit verdrietig bij een goede zet', () => {
    const faces = (m: Moment) => SAYINGS[m].map(([en]) => moodOf(en))
    const glad = ['happy', 'cheering', 'laughing', 'proud', 'respect'], down = ['disappointed', 'sad', 'ouch', 'shocked', 'hiding']
    for (const m of ['mistake', 'blunder', 'queenLost', 'wrong'] as Moment[]) expect(faces(m).filter((x) => glad.includes(x!)), m).toEqual([])
    for (const m of ['good', 'brilliant', 'solved', 'mate', 'greeting', 'bye', 'hint'] as Moment[]) expect(faces(m).filter((x) => down.includes(x!)), m).toEqual([])
  })
  it('laat in het wolkje het gezicht van de zin zien, en zonder zin dat van het moment', () => {
    const coach = (says: string | null) => renderToStaticMarkup(createElement(Coach, { mood: 'disappointed', says }))
    const face = (mood: (typeof MOODS)[number]) => renderToStaticMarkup(createElement(Avatar, { mood }))
    expect(coach('Nuh worry. We have all been there.')).toContain(face('calm'))
    expect(coach(null)).toContain(face('disappointed'))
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

describe('Tyrones eigen wolkje', () => {
  const html = (says: string | null) => renderToStaticMarkup(createElement(Coach, { mood: 'shocked', title: 'Blunder', note: 'Winstkans', says }, createElement('p', null, 'De uitleg')))
  it('staat los van het vak met de schaakuitleg, en ervoor', () => {
    const out = html('Bwoy…')
    expect(out).toMatch(/<p class="says">Bwoy…<\/p><div class="bubble">/)
    const card = out.slice(out.indexOf('<div class="bubble">'))
    expect(card).toContain('De uitleg')
    expect(card).not.toContain('Bwoy')
  })
  it('verdwijnt als hij niets zegt, de uitleg blijft', () => {
    expect(html(null)).not.toContain('says')
    expect(html(null)).toContain('De uitleg')
  })
})

describe('Jamaicaanse uitdrukkingen van Tyrone', () => {
  const lines = Object.values(SAYINGS).flat()
  // Uitdrukkingen waarvan de spelling en betekenis zijn nagekeken.
  const WORDS = ['Wah gwaan', 'Mi deh yah', 'One one coco full basket', 'Every mickle mek a muckle', 'Bless up', 'Irie', 'Big up yuhself', 'Nuff respect', 'Everyting criss', 'Yuh dun know', 'Big tings a gwaan', 'Likkle more', 'Walk good', 'Nuh worry', 'Chicken merry, hawk deh near', 'Mash up', 'Wi likkle but wi tallawah', 'Mi soon come', 'Tek time', 'Cho', 'Bwoy']
  const word = (s: string) => WORDS.find((w) => new RegExp(`^${w}(?![a-z])`).test(s))

  it('zitten in elke uitspraak, met dezelfde uitdrukking in het Engels en het Nederlands', () => {
    for (const [en, nl] of lines) { expect(word(en), en).toBeTruthy(); expect(word(nl), nl).toBe(word(en)) }
    expect(new Set(lines.map(([en]) => word(en)))).toEqual(new Set(WORDS))
  })
  it('zijn er genoeg om af te wisselen: minstens drie per moment, met minstens twee verschillende uitdrukkingen', () => {
    for (const m of MOMENTS) {
      expect(SAYINGS[m].length, m).toBeGreaterThanOrEqual(3)
      expect(new Set(SAYINGS[m].map(([en]) => word(en))).size, m).toBeGreaterThanOrEqual(2)
    }
  })
  it('zijn kort, zodat het groene wolkje klein blijft', () => {
    expect(lines.flat().filter((s) => s.length > 75)).toEqual([])
  })
  it('bevatten geen scheldwoorden en geen clichés over Jamaica', () => {
    const bad = /clo?a?t\b|claat|bumbo|bombo|rass|pussy|fuck|shit|damn|\bmon\b|ganja|weed|wiet|spliff|reggae|rasta|marley|\brum\b|beach|strand|island|eiland|jamaica|dread/i
    expect(lines.flat().filter((s) => bad.test(s))).toEqual([])
  })
  it('komen bij gewone zetten meestal voorbij, maar niet altijd', () => {
    const pick = createPicker()
    for (const m of ['good', 'wrong', 'hint'] as Moment[]) {
      const share = Array.from({ length: 400 }, (_, i) => pick(m, `s${i}`)).filter(Boolean).length / 400
      expect(share, m).toBeGreaterThan(0.65)
      expect(share, m).toBeLessThan(0.85)
    }
    expect(Array.from({ length: 50 }, (_, i) => pick('mistake', `m${i}`)).every(Boolean)).toBe(true)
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
