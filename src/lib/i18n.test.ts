import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { LABEL_INFO } from '../components/labels'
import { ENDGAMES, LEVEL } from './endgames'
import { lang, locale, setLang, t, tr, type Text } from './i18n'
import { CATEGORIES, LESSONS } from './lessons'
import { itemsOf, OPENINGS, parseLine } from './openings'
import { SETS, THEMES } from './puzzles'
import { STRENGTHS } from './play'
import { SAYINGS } from './tyrone'
import { DEFAULT_SETTINGS, parseBackup } from './store'

afterEach(() => setLang('en'))

/** Woorden die alleen in die ene taal voorkomen. */
const DUTCH = /\b(de|het|een|je|jij|jouw|zet|zetten|van|niet|naar|voor|wordt|kan|kun|loper|paard|toren|dame|koning|pion|wit|zwart|stelling|partij|ook|maar|dan|nog|wint|speel|sla|dekt)\b/i
const ENGLISH = /\b(the|you|your|and|with|move|moves|piece|white|black|king|queen|knight|bishop|rook|pawn|game|takes|from|this|that|attack|attacks|defends)\b/i
/** Stukletters in notatie: in het Engels N B R Q, in het Nederlands P L T D. */
const DUTCH_SAN = /\b[PLTD][a-h]?x?[a-h][1-8]/
const ENGLISH_SAN = /\b[NBRQ][a-h]?x?[a-h][1-8]/

/** Zetten tussen [haken] toont het scherm als stuksymbool, dus die tellen niet mee als taal. */
const plain = (x: Text): Text => [x[0].replace(/\[[^\]]+\]/g, ''), x[1].replace(/\[[^\]]+\]/g, '')]
const notes = OPENINGS.flatMap((o) => itemsOf(o).flatMap(({ line }) => parseLine(line.moves).flatMap((m) => (m.note ? [m.note] : []))))
const texts: [string, Text][] = [
  ...OPENINGS.flatMap((o): [string, Text][] => [[`opening ${o.id}`, o.name], [`idea ${o.id}`, o.idea], ...o.plans.map((p): [string, Text] => [`plan ${o.id}`, p]), ...itemsOf(o).map((x): [string, Text] => [x.key, x.line.name])]),
  ...notes.map((n): [string, Text] => ['note', n]),
  ...ENDGAMES.flatMap((e): [string, Text][] => [[`endgame ${e.id}`, e.name], ...e.tips.map((tip): [string, Text] => [`tip ${e.id}`, tip])]),
  ...CATEGORIES.flatMap(([id, name, idea]): [string, Text][] => [[`categorie ${id}`, name], [`categorie ${id}`, idea]]),
  ...LESSONS.flatMap((l): [string, Text][] => [
    [`les ${l.id}`, l.name], [`les ${l.id}`, l.idea],
    ...l.steps.flatMap((s): [string, Text][] => [[`stap ${l.id}`, plain(s.text)], ...(s.ask ? [[`antwoord ${l.id}`, plain(s.ask.good)] as [string, Text]] : [])]),
    ...l.quiz.flatMap((q): [string, Text][] => [[`vraag ${l.id}`, plain(q.text)], [`waarom ${l.id}`, plain(q.why)], ...(q.options ?? []).filter((o) => o[0][0] !== '[').map((o): [string, Text] => [`keuze ${l.id}`, plain(o)])]),
  ]),
  ...STRENGTHS.map((s): [string, Text] => ['sterkte', s.name]),
  ...Object.values(LEVEL).map((l): [string, Text] => ['level', l]),
  ...THEMES.map(([id, name]): [string, Text] => [`theme ${id}`, name]),
  ...[...SETS.middlegame, ...SETS.endgame].flatMap(([id, name, text]): [string, Text][] => [[`set ${id}`, name], [`set ${id}`, text]]),
  ...Object.entries(LABEL_INFO).map(([id, l]): [string, Text] => [`label ${id}`, l.name]),
  ...Object.entries(SAYINGS).flatMap(([id, list]) => list.map((s): [string, Text] => [`Tyrone ${id}`, s])),
]

describe('taal', () => {
  it('begint in het Engels en wisselt naar Nederlands', () => {
    expect(DEFAULT_SETTINGS.language).toBe('en')
    expect([lang(), t('Save', 'Opslaan'), tr(['Games', 'Partijen']), locale()]).toEqual(['en', 'Save', 'Games', 'en-GB'])
    setLang('nl')
    expect([lang(), t('Save', 'Opslaan'), tr(['Games', 'Partijen']), locale()]).toEqual(['nl', 'Opslaan', 'Partijen', 'nl-NL'])
  })
  it('valt bij een onbekende taal terug op Engels', () => {
    setLang('fr')
    expect(lang()).toBe('en')
  })
  it('accepteert een oude back-up zonder taalkeuze', () => {
    const old = JSON.stringify({ app: 'schaaksite', version: 1, data: { settings: { username: 'x', depth: 'normaal', sound: true, side: 'both' } } })
    expect(parseBackup(old)).toEqual({ settings: { username: 'x', depth: 'normaal', sound: true, side: 'both' } })
  })
})

describe('vertalingen', () => {
  it('hebben bij elke openingszet uitleg in beide talen', () => {
    expect(notes.length).toBeGreaterThan(200)
    expect(() => parseLine('e4 {Alleen Nederlands.}')).toThrow()
  })
  it.each(texts)('%s is in beide talen ingevuld', (_where, [en, nl]) => {
    expect(en.trim()).not.toBe('')
    expect(nl.trim()).not.toBe('')
  })
  it('bevatten geen Nederlands in het Engels en andersom', () => {
    const wrongEn = texts.filter(([, [en]]) => DUTCH.test(en) || DUTCH_SAN.test(en)).map(([w, [en]]) => `${w}: ${en}`)
    const wrongNl = texts.filter(([, [, nl]]) => ENGLISH.test(nl) || ENGLISH_SAN.test(nl)).map(([w, [, nl]]) => `${w}: ${nl}`)
    expect(wrongEn).toEqual([])
    expect(wrongNl).toEqual([])
  })
})

/** Losse tekst in de schermen zou in beide talen hetzelfde blijven: alles moet via t() of tr(). */
describe('schermen', () => {
  const dirs = ['src/components', 'src/pages', 'src']
  const files = dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.tsx')).map((f) => `${d}/${f}`))
  const ALLOWED = /^(Chess Review|chess\.com|Stockfish|Lichess|elevenlabs\.io|English|Nederlands|[\d\s.,:%×+–-]*)$/

  it.each(files)('%s heeft geen onvertaalde tekst', (file) => {
    const code = readFileSync(file, 'utf8').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    const jsxText = [...code.matchAll(/>([^<>{}()=;&|\n]*[A-Za-zÀ-ÿ]{2}[^<>{}()=;&|\n]*)</g)].map((m) => m[1].trim()).filter((s) => s && !ALLOWED.test(s))
    const attributes = [...code.matchAll(/\b(aria-label|title|placeholder|alt)="([^"]*[A-Za-z][^"]*)"/g)].map((m) => m[2])
    const messages = [...code.matchAll(/\b(setMessage|setError|alert|confirm|new Error)\(\s*['`]([^'`]*)/g)].map((m) => m[2]).filter(Boolean)
    expect([...jsxText, ...attributes, ...messages]).toEqual([])
  })
  it('vindt echt onvertaalde tekst', () => {
    const code = '<p>Hallo daar</p><button aria-label="Sluiten">x</button>'
    expect([...code.matchAll(/>([^<>{}()=;&|\n]*[A-Za-zÀ-ÿ]{2}[^<>{}()=;&|\n]*)</g)].length).toBe(1)
  })
})
