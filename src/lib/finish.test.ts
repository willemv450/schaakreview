import { describe, expect, it } from 'vitest'
import type { Color, PositionEval, Score } from './analysis'
import type { Game } from './chesscom'
import { afterTry, backText, chooseWon, culprit, judgeMoves, statusOf, undoTo, winningTurns, type Attempt, type Judged, type Won } from './finish'
import type { GameReview } from './review'

const cp = (pawns: number): Score => ({ kind: 'cp', value: pawns * 100 })
const mate = (n: number): Score => ({ kind: 'mate', value: n })
/** Oordelen vóór elke zet, vanuit wit; wit begint. De stelling is hier alleen een naam. */
const review = (scores: Score[], id = 'g'): GameReview => ({
  gameId: id, moves: scores.map((s, i) => ({ color: i % 2 ? 'b' : 'w', fenBefore: `${id}-${i}`, scoreBefore: s, scoreAfter: s })),
} as unknown as GameReview)
const plies = (scores: Score[], me: Color = 'w') => winningTurns(review(scores), me).map((x) => x.ply)

describe('de startstelling', () => {
  it('is je laatste beurt op +3 of beter, voordat het voordeel wegzakt', () => {
    expect(plies([cp(0), cp(3), cp(3), cp(4), cp(5), cp(1), cp(1), cp(0)])[0]).toBe(4)
  })
  it('is je laatste beurt op +3 als het voordeel nooit wegzakte, bijvoorbeeld bij verlies op tijd', () => {
    expect(plies([cp(0), cp(3), cp(4), cp(4), cp(6), cp(6)])[0]).toBe(4)
  })
  it('telt +3 alleen als jij aan zet bent, en rekent voor zwart andersom', () => {
    expect(plies([cp(0), cp(9), cp(2.99), cp(9)])).toEqual([])
    expect(plies([cp(-9), cp(-3), cp(-9), cp(-2)], 'b')).toEqual([1])
  })
  it('slaat mat in 1 en 2 over en neemt dan een eerdere beurt', () => {
    expect(plies([cp(4), cp(4), mate(3), mate(2), mate(2), mate(1), mate(1)])).toEqual([2, 0])
    expect(plies([mate(-3), cp(0)])).toEqual([])
  })
})

let n = 0
const game = (id: string, timeClass = 'rapid', o: Partial<Game> = {}): Game => ({
  id, url: '', pgn: '', endTime: 1000 + ++n, timeClass, timeControl: '600', rated: true, opening: '',
  white: { name: 'ik', rating: 1, result: 'timeout' }, black: { name: 'Ander', rating: 1, result: 'win' }, ...o,
})
const good = (s: Score): PositionEval => ({ score: s, lines: [] })
const pick = (games: Game[], o: { won?: Record<string, Won>; reviews?: Record<string, GameReview>; evaluate?: (fen: string) => Promise<PositionEval> } = {}) =>
  chooseWon({ games, notWon: games, username: 'ik', won: o.won ?? {}, today: '2026-12-25' }, async (id) => o.reviews?.[id] ?? review([cp(4), cp(4)], id), o.evaluate ?? (async () => good(cp(4))))
const again = (due: string, o: Partial<Won> = {}): Won => ({ step: 0, due, at: 1, ply: 6, fen: 'bewaard', me: 'w', score: cp(5), ...o })

describe('de volgorde', () => {
  it('is rapid, blitz, bullet, en daarbinnen de nieuwste eerst', async () => {
    const a = game('bullet', 'bullet'), b = game('blitz-oud', 'blitz'), c = game('blitz-nieuw', 'blitz'), d = game('rapid')
    const list = [a, b, c, d], out: string[] = []
    while (list.length) { const { game: id } = (await pick([...list]))!; out.push(id); list.splice(list.findIndex((g) => g.id === id), 1) }
    expect(out).toEqual(['rapid', 'blitz-nieuw', 'blitz-oud', 'bullet'])
  })
  it('geeft voorrang aan wat vandaag terugkomt, het langst wachtende eerst, met de bewaarde stelling', async () => {
    const games = [game('nieuw'), game('later'), game('vandaag'), game('gisteren')]
    const won = { later: again('2026-12-26'), vandaag: again('2026-12-25'), gisteren: again('2026-12-24', { step: 2 }) }
    expect(await pick(games, { won })).toMatchObject({ game: 'gisteren', fen: 'bewaard', ply: 6, why: { again: 7 } })
  })
  it('neemt een stelling die later terugkomt of klaar is niet als nieuwe', async () => {
    expect(await pick([game('a'), game('b')], { won: { a: again('2026-12-26'), b: again('', { step: 4 }) } })).toBeUndefined()
  })
  it('bewaart wat je vooraf wilt weten: tegenstander, datum, voordeel en afloop', async () => {
    const g = game('a', 'rapid', { endTime: 77 })
    expect(await pick([g])).toMatchObject({ kind: 'finish', game: 'a', ply: 0, me: 'w', score: cp(4), opponent: 'Ander', date: 77, result: 'loss', how: 'timeout', ucis: [], judged: [], helped: false, why: {} })
  })
  it('controleert de stelling op volle sterkte en neemt anders een eerdere beurt of de volgende partij', async () => {
    const x = game('x'), y = game('y')
    const evaluate = async (fen: string) => good(fen === 'y-2' ? cp(2) : cp(3.5))
    expect(await pick([x, y], { reviews: { y: review([cp(4), cp(4), cp(4)], 'y') }, evaluate })).toMatchObject({ game: 'y', ply: 0, score: cp(3.5) })
    expect(await pick([x, y], { evaluate: async (fen) => good(fen.startsWith('y') ? mate(1) : cp(3)) })).toMatchObject({ game: 'x' })
  })
  it('vertrouwt op de review als de schaakengine niet start', async () => {
    expect(await pick([game('a')], { evaluate: async () => { throw new Error('kapot') } })).toMatchObject({ game: 'a', score: cp(4) })
  })
})

/** Wit: koning e1, dame d1, toren a1. Zwart: alleen koning e8. */
const FEN = '4k3/8/8/8/8/8/8/R2QK3 w - - 0 1'
const judged = (after: number | Score, before: number | Score = 9, best = 'd1d7'): Judged => ({ before: typeof before === 'number' ? cp(before) : before, best, after: typeof after === 'number' ? cp(after) : after })
/** Heen en weer lopen met koning en toren, zonder dat dezelfde stelling drie keer voorkomt. */
const long = (moves: number): string[] => {
  const mine = ['a1a2', 'a2a3', 'a3a4', 'a4a5', 'a5a6', 'a6b6', 'b6b5', 'b5b4', 'b4b3', 'b3b2', 'b2b1', 'b1c1', 'c1c2', 'c2c3', 'c3c4', 'c4c5', 'c5c6'], his = ['e8f8', 'f8g8', 'g8h8', 'h8g8', 'g8f8', 'f8e8']
  return Array.from({ length: moves * 2 - 1 }, (_, i) => (i % 2 ? his[((i - 1) / 2) % his.length] : mine[i / 2]))
}
const attempt = (moves: number, last: number | Score, o: Partial<Attempt> = {}): Attempt => ({ ucis: long(moves), judged: Array.from({ length: moves }, (_, i) => judged(i === moves - 1 ? last : 9)), helped: false, ...o })

describe('het einde', () => {
  it('is gehaald na 15 eigen zetten op +5 of beter, en niet eerder', () => {
    expect(statusOf(FEN, 'w', attempt(14, 9))).toBe('playing')
    expect(statusOf(FEN, 'w', attempt(15, 5))).toBe('achieved')
    expect(statusOf(FEN, 'w', attempt(15, mate(4)))).toBe('achieved')
  })
  it('gaat door als je na 15 zetten tussen +1 en +5 staat', () => {
    expect(statusOf(FEN, 'w', attempt(15, 4.9))).toBe('playing')
    expect(statusOf(FEN, 'w', attempt(16, 5))).toBe('achieved')
  })
  it('is weggegeven onder +1, maar niet op +1', () => {
    expect(statusOf(FEN, 'w', attempt(3, 1))).toBe('playing')
    expect(statusOf(FEN, 'w', attempt(3, 0.99))).toBe('lost')
    expect(statusOf(FEN, 'w', attempt(3, mate(-5)))).toBe('lost')
  })
  it('is gehaald bij schaakmat, en weggegeven bij pat', () => {
    const almost = '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1'
    expect(statusOf(almost, 'w', { ucis: ['g1g7'], judged: [], helped: false })).toBe('achieved')
    expect(statusOf('7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', 'w', { ucis: ['g1g6'], judged: [judged(0)], helped: false })).toBe('lost')
  })
  it('wacht op het oordeel over je laatste zet', () => {
    expect(statusOf(FEN, 'w', { ...attempt(3, 0), judged: [judged(9), judged(9)] })).toBe('playing')
  })
  it('rekent voor zwart andersom', () => {
    const black = '4K3/8/8/8/8/8/8/r2qk3 b - - 0 1'
    expect(statusOf(black, 'b', { ucis: ['a1a2'], judged: [judged(-9)], helped: false })).toBe('playing')
    expect(statusOf(black, 'b', { ucis: ['a1a2'], judged: [judged(-0.5)], helped: false })).toBe('lost')
  })
})

describe('de zet die het voordeel weggaf', () => {
  it('is de grootste daling, ook als dat niet je laatste zet was', () => {
    const a: Attempt = { ucis: long(3), judged: [judged(9), judged(2, 9, 'd1d4'), judged(0.9, 2)], helped: false }
    expect(culprit(FEN, 'w', a)).toMatchObject({ index: 1, played: 'a2a3', best: 'd1d4', before: cp(9), after: cp(2) })
  })
  it('is je laatste zet als de partij daarna door herhaling remise wordt', () => {
    const back = ['a1a2', 'e8f8', 'a2a1', 'f8e8', 'a1a2', 'e8f8', 'a2a1', 'f8e8']
    const a: Attempt = { ucis: back, judged: [judged(8.5), judged(9), judged(9), judged(9)], helped: false }
    expect(statusOf(FEN, 'w', a)).toBe('lost')
    expect(culprit(FEN, 'w', a)).toMatchObject({ index: 3, after: cp(0) })
  })
  it('terugnemen gaat naar vlak voor die zet en telt als hulp', () => {
    const a: Attempt = { ucis: long(3), judged: [judged(9), judged(2), judged(0.9)], helped: false }
    expect(undoTo(a, 1)).toEqual({ ucis: ['a1a2', 'e8f8'], judged: [judged(9)], helped: true })
    expect(undoTo(a, 0)).toEqual({ ucis: [], judged: [], helped: true })
  })
})

describe('je zet beoordelen', () => {
  const evals = (map: Record<string, PositionEval>) => { const asked: string[] = []; return { asked, ask: async (fen: string) => { asked.push(fen); const e = map[fen.split(' ').slice(0, 2).join(' ')]; if (!e) throw new Error(`onverwacht: ${fen}`); return e } } }
  const line = (uci: string, score: Score): PositionEval => ({ score, lines: [{ uci, pv: [uci], score }] })
  it('onthoudt het oordeel ervoor, de beste zet en het oordeel erna', async () => {
    const { ask } = evals({ '4k3/8/8/8/8/8/8/R2QK3 w': line('d1d7', cp(9)), '4k3/8/8/8/8/8/R7/3QK3 b': line('e8f8', cp(8)) })
    expect(await judgeMoves(FEN, { ucis: ['a1a2'], judged: [], helped: true }, ask)).toEqual({ ucis: ['a1a2'], judged: [{ before: cp(9), best: 'd1d7', after: cp(8) }], helped: true })
  })
  it('beoordeelt alleen wat nog niet beoordeeld is', async () => {
    const { ask, asked } = evals({})
    const a: Attempt = { ucis: ['a1a2', 'e8f8'], judged: [judged(8)], helped: false }
    expect(await judgeMoves(FEN, a, ask)).toBe(a)
    expect(asked).toEqual([])
  })
  it('geeft remise door herhaling het oordeel 0, wat Stockfish er ook van vindt', async () => {
    const ucis = ['a1a2', 'e8f8', 'a2a1', 'f8e8', 'a1a2', 'e8f8', 'a2a1', 'f8e8', 'a1a2']
    const { ask } = evals({ '4k3/8/8/8/8/8/8/R2QK3 w': line('d1d7', cp(9)), '4k3/8/8/8/8/8/R7/3QK3 b': line('e8f8', cp(8)) })
    const a = await judgeMoves(FEN, { ucis, judged: [judged(9), judged(9), judged(9), judged(9)], helped: false }, ask)
    expect([a.judged[4].after, statusOf(FEN, 'w', a)]).toEqual([cp(0), 'lost'])
  })
})

describe('herhalen', () => {
  it('zegt wanneer de stelling terugkomt', () => {
    expect(backText('2026-12-26', '2026-12-25')).toContain('tomorrow')
    expect(backText('2027-01-01', '2026-12-25')).toContain('7 days')
    expect(backText('', '2026-12-25')).toContain('finished')
  })
  it('komt zonder hulp terug na 1, 3, 7 en 14 dagen, en is dan klaar', () => {
    let r = afterTry(undefined, true, '2026-12-25', 1)
    const due = [r.due]
    for (let i = 0; i < 4; i++) { r = afterTry(r, true, r.due, 2 + i); due.push(r.due) }
    expect(due).toEqual(['2026-12-26', '2026-12-29', '2027-01-05', '2027-01-19', ''])
  })
  it('komt met hulp of niet gehaald morgen terug, ook de eerste keer, en begint opnieuw', () => {
    expect(afterTry(undefined, false, '2026-12-31', 5)).toEqual({ step: 0, due: '2027-01-01', at: 5 })
    expect(afterTry({ step: 3, due: '2026-12-25', at: 1 }, false, '2026-12-25', 5)).toEqual({ step: 0, due: '2026-12-26', at: 5 })
  })
})
