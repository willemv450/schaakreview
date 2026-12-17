import { describe, expect, it } from 'vitest'
import { clocks, colorOf, endReason, isFinal, openingName, openingOf, parseGame, resultOf } from './chesscom'
import { setLang } from './i18n'
import { loadMoves, parseInfo } from './engine'
import { readFileSync } from 'node:fs'
import { OPENINGS } from './openings'
import { applyResult, judge, mistakePuzzles, parseLibrary, pickPuzzle, SETS, THEMES, toPuzzle } from './puzzles'
import { applyUci } from './review'
import { lessonProgress, mainTimeClass, nextOpening, ratingSeries } from './stats'
import { DEFAULT_STATS, parseBackup, type Summary } from './store'

const raw = {
  url: 'https://www.chess.com/game/live/123', rules: 'chess', time_class: 'rapid', time_control: '900+10', rated: true, end_time: 1797454415,
  pgn: '[White "A"]\n[Black "Ik"]\n\n1. e4 {[%clk 0:15:08.3]} 1... c6 {[%clk 1:05:07]} 1-0', eco: 'https://www.chess.com/openings/Caro-Kann-Defense-Advance-4.dxc5',
  white: { username: 'A', rating: 616, result: 'win' }, black: { username: 'Ik', rating: 558, result: 'resigned' },
}

describe('chess.com', () => {
  it('leest een partij', () => {
    const g = parseGame(raw)!
    expect([g.id, g.opening, colorOf(g, 'IK'), resultOf(g.black), endReason(g)]).toEqual(['123', 'Caro Kann Defense Advance', 'b', 'loss', 'resigned'])
    setLang('nl')
    expect(endReason(g)).toBe('opgegeven')
    setLang('en')
    expect(clocks(g.pgn)).toEqual(['15:08', '1:05:07'])
    expect(loadMoves(g.pgn).moves.map((m) => m.san)).toEqual(['e4', 'c6'])
  })
  it('slaat varianten over en kent remises', () => {
    expect(parseGame({ ...raw, rules: 'chess960' })).toBeNull()
    expect(resultOf({ name: '', rating: 0, result: 'timevsinsufficient' })).toBe('draw')
    // De opgeslagen naam blijft gelijk, zodat bewaarde partijen niet opnieuw hoeven; het tonen gebeurt in je eigen taal.
    const unknown = { ...parseGame(raw)!, opening: openingName(undefined) }
    expect(unknown.opening).toBe('Onbekende opening')
    expect(openingOf(unknown)).toBe('Unknown opening')
    setLang('nl')
    expect(openingOf(unknown)).toBe('Onbekende opening')
    setLang('en')
  })
  it('ververst alleen de lopende maand', () => {
    expect(isFinal('2026/12', Date.UTC(2026, 11, 16))).toBe(false)
    expect(isFinal('2026/11', Date.UTC(2026, 11, 16))).toBe(true)
  })
  it('kan een partij zonder zetten lezen', () => expect(loadMoves('[White "A"]\n[Result "1-0"]\n\n1-0').moves).toEqual([]))
})

describe('engine-uitvoer', () => {
  it('draait scores naar wit en negeert grenswaarden', () => {
    const l = 'info depth 12 seldepth 18 multipv 2 score cp 35 nodes 100 nps 5 hashfull 1 tbhits 0 time 20 pv e7e5 g1f3'
    expect(parseInfo(l, 'b')).toEqual({ index: 1, line: { uci: 'e7e5', pv: ['e7e5', 'g1f3'], score: { kind: 'cp', value: -35 } } })
    expect(parseInfo(l.replace('cp 35', 'cp 35 lowerbound'), 'w')).toBeNull()
    expect(parseInfo(l.replace('cp 35', 'mate -3'), 'w')!.line.score).toEqual({ kind: 'mate', value: -3 })
  })
})

describe('puzzels', () => {
  const library = parseLibrary(readFileSync('public/puzzles.csv', 'utf8'))
  const sample = parseLibrary('TcEzN,r2qkb1r/pp1n1ppp/4pn2/2pp2B1/3P4/4PN1P/PPP1BPP1/R2QK2R w KQkq - 0 9,e2b5 d8a5 c2c3 a5b5,894,fork')[0]
  it('zet een Lichess-puzzel klaar met de oplosser aan zet', async () => {
    const p = toPuzzle(sample)
    expect(p.fen.split(' ')[1]).toBe('b')
    expect(p.lastMove).toBe('e2b5')
    expect(await judge(p, p.fen, p.solution[0], 'd8a5')).toBe('correct')
    expect(await judge(p, p.fen, p.solution[0], 'a7a6')).toBe('wrong')
  })
  it('kiest op thema, kleur en niveau en slaat geziene puzzels over', () => {
    const stats = { ...DEFAULT_STATS, rating: 1200 }
    const seen: string[] = []
    for (let i = 0; i < 40; i++) {
      const p = pickPuzzle(library, 'fork', 'b', { ...stats, seen })
      expect(p.fen.split(' ')[1]).toBe('b')
      expect(p.themes).toContain('fork')
      expect(Math.abs(p.rating! - 1200)).toBeLessThan(150)
      expect(seen).not.toContain(p.id)
      seen.push(p.id)
    }
  })
  it('heeft genoeg puzzels voor elk onderdeel van de site, met beide kleuren', () => {
    const themes = [...THEMES, ...SETS.middenspel, ...SETS.eindspel].map(([t]) => t).filter((t) => t !== 'mix')
    for (const t of themes) for (const c of ['w', 'b']) expect(library.filter((p) => p.side === c && p.themes.includes(t)).length, t + c).toBeGreaterThan(150)
    for (const o of OPENINGS) expect(library.filter((p) => p.side === o.side && p.themes.includes(o.puzzles)).length, o.id).toBeGreaterThan(150)
  })
  it('bevat alleen unieke puzzels met een speelbare oplossing', () => {
    expect(new Set(library.map((p) => p.id)).size).toBe(library.length)
    for (const l of library) {
      const p = toPuzzle(l)
      expect(p.solution.length % 2).toBe(1)
      p.solution.reduce((fen, uci) => applyUci(fen, uci).after, p.fen)
    }
  }, 60_000)
  it('rekent elke matzet goed', async () => {
    const p = { ...toPuzzle(sample), fen: '6k1/5ppp/8/8/8/8/8/RR4K1 w - - 0 1' }
    expect(await judge(p, p.fen, 'a1a8', 'b1b8')).toBe('correct')
  })
  it('past rating en reeks aan', () => {
    const up = applyResult(DEFAULT_STATS, { id: 'a', rating: 1000 }, true)
    expect([up.rating, up.streak, up.solved]).toEqual([1014, 1, 1])
    const down = applyResult(up, { id: 'b', rating: 1014 }, false)
    expect([down.rating, down.streak, down.bestStreak, down.played]).toEqual([1000, 0, 1, 2])
  })
  it('kiest alleen eigen fouten, onopgeloste eerst', () => {
    const g = parseGame(raw)!
    const m = { fen: 'f', played: 'a', best: 'b', label: 'blunder' as const, loss: 30 }
    const s = { mistakes: [{ ...m, ply: 1, color: 'b' }, { ...m, ply: 2, color: 'w' }, { ...m, ply: 3, color: 'b' }] } as unknown as Summary
    const ids = mistakePuzzles([g], { 123: s }, { '123:1': { tries: 1, lastAt: 5, solvedAt: 5 } }, 'ik').map((p) => p.id)
    expect(ids).toEqual(['123:3', '123:1'])
  })
})

describe('back-up', () => {
  const file = (data: unknown) => JSON.stringify({ app: 'schaaksite', version: 1, data })
  it('accepteert een goede back-up', () => expect(parseBackup(file({ settings: { username: 'x' } }))).toEqual({ settings: { username: 'x' } }))
  it.each(['geen json', '{}', file({ onbekend: {} }), file({ 'review:1': { moves: 'kapot' } }), file({ settings: null })])('weigert een kapot bestand (%#)', (t) => {
    expect(() => parseBackup(t)).toThrow()
  })
})

describe('startpagina', () => {
  const base = parseGame(raw)!
  const game = (id: string, days: number, timeClass: string, rating: number, rated = true) =>
    ({ ...base, id, endTime: Date.UTC(2026, 11, 17) - days * 86_400_000, timeClass, rated, black: { ...base.black, rating } })
  const now = Date.UTC(2026, 11, 17)
  const games = [game('a', 1, 'rapid', 520), game('b', 3, 'rapid', 510), game('c', 2, 'blitz', 300), game('d', 5, 'rapid', 500, false), game('e', 200, 'bullet', 400), game('f', 210, 'bullet', 410), game('g', 220, 'bullet', 420)]

  it('volgt je rating per tempo, alleen rated en oudste eerst', () => {
    expect(ratingSeries(games, 'ik', 'rapid').map((p) => p.rating)).toEqual([510, 520])
    expect(ratingSeries(games, 'ik', 'bullet', now - 205 * 86_400_000).map((p) => p.rating)).toEqual([400])
  })
  it('kiest het tempo dat je de laatste 90 dagen het meest speelde', () => {
    expect(mainTimeClass(games, now)).toBe('rapid')
    expect(mainTimeClass(games.filter((g) => g.timeClass === 'bullet'), now)).toBe('bullet')
    expect(mainTimeClass([], now)).toBeNull()
  })
  it('telt geleerde varianten en gelukte eindspelen', () => {
    const p = lessonProgress({ 'italiaans:0': 1, 'italiaans:1': 2, 'onbekend:0': 1 }, { dame: 1, verdwenen: 3 })
    expect(p.lines.done).toBe(2)
    expect(p.lines.total).toBe(OPENINGS.reduce((n, o) => n + o.lines.length, 0))
    expect(p.endgames).toEqual({ done: 1, total: 10 })
  })
  it('stelt de volgende opening voor in jouw kleur', () => {
    const allItalian = Object.fromEntries(OPENINGS[0].lines.map((_, i) => [`${OPENINGS[0].id}:${i}`, 1]))
    expect(nextOpening({}, 'w')).toBe(OPENINGS[0].id)
    expect(nextOpening(allItalian, 'w')).toBe(OPENINGS[1].id)
    expect(OPENINGS.find((o) => o.id === nextOpening({}, 'b'))!.side).toBe('b')
  })
})
