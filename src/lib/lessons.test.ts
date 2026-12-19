import { Chess } from 'chess.js'
import { afterEach, describe, expect, it } from 'vitest'
import type { Score } from './analysis'
import { ENDGAMES } from './endgames'
import { setLang, type Text } from './i18n'
import { CATEGORIES, claimHolds, evalNote, evalOf, frames, goodEnough, LESSONS, lessonsOf, lessonText, lossOf, marksOf, nextLesson, type Frame } from './lessons'
import { SETS, THEMES } from './puzzles'
import { mergeLesson, parseBackup } from './store'

afterEach(() => setLang('en'))
const cp = (value: number): Score => ({ kind: 'cp', value })
const mate = (value: number): Score => ({ kind: 'mate', value })

/** Elke stap en vraag met zijn uitgerekende stelling. */
const parts = LESSONS.flatMap((l) => [
  ...frames(l.steps, l.side).map((f, i) => ({ where: `${l.id} stap ${i + 1}`, f, s: l.steps[i], asked: l.steps[i].ask?.move, texts: [l.steps[i].text, ...(l.steps[i].ask ? [l.steps[i].ask!.good] : [])] as Text[] })),
  ...frames(l.quiz, l.side).map((f, i) => ({ where: `${l.id} vraag ${i + 1}`, f, s: l.quiz[i], asked: l.quiz[i].move, texts: [l.quiz[i].text, l.quiz[i].why, ...(l.quiz[i].options ?? [])] as Text[] })),
])

const passed = (fen: string) => { const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; return p.join(' ') }
/** Kan deze zet ergens in de lijn van de uitleg? Ook als de andere kant eerst nog iets doet. */
function playable(f: Frame, sans: string[]): string[] {
  const spots = [f.before, ...f.line.map((m) => m.fen), f.fen, ...f.goals]
  return sans.filter((san) => {
    const found = spots.flatMap((x) => [x, passed(x)]).flatMap((x) => { try { const c = new Chess(x); c.move(san); return [c.fen()] } catch { return [] } })
    spots.push(...found)
    return !found.length
  })
}

describe('lessen', () => {
  it('hebben de afgesproken aantallen', () => {
    expect(CATEGORIES.map(([id]) => [id, lessonsOf(id).length])).toEqual([['strategy', 12], ['tactics', 6], ['endings', 6], ['masters', 8], ['tempo', 9]])
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length)
  })
  it.each(LESSONS.map((l) => [l.id, l] as const))('%s heeft stappen, vragen onderweg en drie quizvragen', (_id, l) => {
    expect(l.steps.length).toBeGreaterThanOrEqual(4)
    expect(l.steps.some((s) => s.ask)).toBe(true)
    expect(l.quiz).toHaveLength(3)
    for (const q of l.quiz) {
      expect(!!q.options).not.toBe(!!q.move)
      if (q.options) expect(q.options[q.right!]).toBeDefined()
    }
    if (l.category === 'tactics') expect(THEMES.map(([id]) => id)).toContain(l.theme)
    if (l.theme) expect([...THEMES, ...SETS.middenspel, ...SETS.eindspel].map(([id]) => id)).toContain(l.theme)
  })
  it('laten het goede antwoord niet steeds op dezelfde plek staan', () => {
    const at = LESSONS.flatMap((l) => l.quiz.flatMap((q) => (q.options ? [q.right!] : [])))
    for (const i of [0, 1, 2]) expect(at.filter((x) => x === i).length).toBeGreaterThan(at.length / 5)
  })
  it('verwijzen naar bestaande eindspelen, en samen naar alle tien', () => {
    const used = LESSONS.flatMap((l) => l.practice ?? [])
    expect([...new Set(used)].sort()).toEqual(ENDGAMES.map((e) => e.id).sort())
  })
  it('hebben per speeltempo drie lessen', () => {
    expect(lessonsOf('tempo').map((l) => l.tempo)).toEqual(['bullet', 'bullet', 'bullet', 'blitz', 'blitz', 'blitz', 'rapid', 'rapid', 'rapid'])
  })
  it('stellen in de quiz nooit dezelfde vraag als eerder in de les', () => {
    const twice = LESSONS.flatMap((l) => {
      const asked = [...frames(l.steps, l.side), ...frames(l.quiz, l.side)].flatMap((f) => (f.goals.length ? [f.goals[0]] : []))
      return asked.some((x, i) => asked.indexOf(x) !== i) ? [l.id] : []
    })
    expect(twice).toEqual([])
  })
  it('leggen uit in hooguit drie zinnen, en wijzen in elke stap iets aan', () => {
    const count = (text: string) => text.replace(/\[[^\]]+\]/g, 'x').split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length
    expect(parts.flatMap((p) => p.texts.flat().filter((x) => count(x) > 3).map((x) => `${p.where}: ${x}`))).toEqual([])
    expect(parts.filter((p) => p.where.includes('stap') && !p.s.marks).map((p) => p.where)).toEqual([])
  })
  it('maken een onmogelijke zet onmogelijk', () => {
    expect(() => frames([{ fen: 'start', moves: 'e4 e5 Ke3' }], 'w')).toThrow()
  })
})

describe('juistheid volgens Stockfish', () => {
  it.each(parts.map((p) => [p.where, p] as const))('%s', (_where, { f, s, asked, texts }) => {
    const judged = evalOf(f.fen)
    expect(judged, 'draai node scripts/keur-lessen.mjs').toBeDefined()
    if (s.claim) expect(claimHolds(s.claim, judged!.score)).toBe(true)
    expect(f.goals).toHaveLength(asked?.split('|').length ?? 0)
    for (const g of f.goals) expect(lossOf(judged!.score, evalOf(g)!.score, f.turn)).toBeLessThanOrEqual(3)
    if (s.side && asked) expect(s.side).toBe(f.turn)
    for (const m of marksOf(s.marks)) {
      expect(m.color).toBeDefined()
      for (const sq of [m.from, m.to]) if (sq) expect(sq).toMatch(/^[a-h][1-8]$/)
    }
    for (const [en, nl] of texts) {
      const moves = (x: string) => [...x.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1])
      expect(moves(nl)).toEqual(moves(en))
      expect(playable(f, moves(en))).toEqual([])
    }
  })
  it('keurt een bewering af die niet klopt', () => {
    expect([claimHolds('w', cp(60)), claimHolds('w', cp(-60)), claimHolds('b', cp(-60)), claimHolds('=', cp(60)), claimHolds('w+', cp(60)), claimHolds('b+', mate(-3))]).toEqual([true, false, true, false, false, true])
  })
  it('kent mat op het bord', () => {
    const f = frames([{ fen: '6k1/5ppp/8/8/8/8/r4PPP/3R2K1 w - - 0 1', moves: 'Rd8#' }], 'w')[0]
    expect(evalOf(f.fen)!.score).toEqual({ kind: 'mate', value: 0, winner: 'w' })
    expect(evalNote(evalOf(f.fen)!.score)).toBe('Checkmate.')
  })
})

describe('lesspeler', () => {
  it('gaat na een vraag verder met de gevraagde zet', () => {
    const [a, b] = frames([{ fen: 'start', ask: { move: 'e4|d4' } }, { moves: 'e5' }], 'w')
    expect(a.goals).toHaveLength(2)
    expect([b.before.split(' ')[0], b.line.map((m) => m.san), b.turn]).toEqual(['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR', ['e5'], 'w'])
  })
  it('keurt een andere goede zet goed, maar niet als er mat in zit', () => {
    expect(goodEnough(cp(50), cp(40), 'w')).toBe(true)
    expect(goodEnough(cp(50), cp(-100), 'w')).toBe(false)
    expect(goodEnough(cp(-50), cp(-40), 'b')).toBe(true)
    expect(goodEnough(mate(1), cp(900), 'w')).toBe(false)
    expect(goodEnough(mate(3), mate(2), 'w')).toBe(true)
    expect(goodEnough(mate(-2), mate(-1), 'b')).toBe(true)
    expect(goodEnough(mate(3), mate(-2), 'w')).toBe(false)
  })
  it('zegt het oordeel in gewone woorden, in beide talen', () => {
    expect([evalNote(cp(20)), evalNote(cp(-60)), evalNote(cp(150)), evalNote(cp(400)), evalNote(mate(2))]).toEqual([
      'Stockfish: +0.2, about equal.', 'Stockfish: -0.6, Black is slightly better.', 'Stockfish: +1.5, White is better.', 'Stockfish: +4.0, White is winning.', 'Stockfish: White mates in 2.'])
    setLang('nl')
    expect(evalNote(cp(-60))).toBe('Stockfish: -0,6, zwart staat iets beter.')
  })
  it('toont zetten als stuksymbool', () => {
    expect(lessonText(['Play [Nf3] now', 'Speel nu [Nf3]'])).not.toContain('[')
    expect(lessonText(['Play [e4].', 'Speel [e4].'])).toBe('Play e4.')
  })
})

describe('voortgang', () => {
  const [first, second, third] = LESSONS
  it('gaat eerst verder met een begonnen les, daarna met de eerste nieuwe', () => {
    expect(nextLesson({})).toBe(first)
    expect(nextLesson({ [third.id]: { step: 2 } })).toBe(third)
    expect(nextLesson({ [first.id]: { doneAt: 1, score: 3 } })).toBe(second)
    expect(nextLesson({}, first.id)).toBe(second)
    expect(nextLesson({}, LESSONS.at(-1)!.id)).toBe(first)
    expect(nextLesson(Object.fromEntries(LESSONS.map((l) => [l.id, { doneAt: 1 }])))).toBeUndefined()
  })
  it('bewaart de beste quizscore', () => {
    expect(mergeLesson({ score: 3, doneAt: 1 }, { score: 1, doneAt: 2, step: undefined })).toEqual({ score: 3, doneAt: 2, step: undefined })
    expect(mergeLesson(undefined, { step: 2 })).toEqual({ step: 2 })
    expect(mergeLesson({ score: 2, doneAt: 1 }, { step: 1 })).toEqual({ score: 2, doneAt: 1, step: 1 })
  })
  it('gaat mee in de back-up, en een oude back-up zonder lessen blijft geldig', () => {
    const file = (data: object) => JSON.stringify({ app: 'schaaksite', version: 1, data })
    expect(parseBackup(file({ lessonProgress: { fork: { score: 3, doneAt: 5 } } }))).toEqual({ lessonProgress: { fork: { score: 3, doneAt: 5 } } })
    const old = { summaries: {}, puzzleStats: { rating: 900 }, mistakeProgress: {}, openingProgress: { 'italiaans:0': 2 }, endgameProgress: {} }
    expect(parseBackup(file(old))).toEqual(old)
  })
})
