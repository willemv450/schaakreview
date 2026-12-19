import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import type { PositionEval, Score } from './analysis'
import { hasMoves, remaining, runBatch, unreviewed, type BatchProgress } from './batch'
import type { Game } from './chesscom'
import { clockOf, clockSeconds, clockStats, startSeconds } from './clock'
import { averageAfter, capped, factsOf, isEndgame, positions, skills, type GameFacts } from './facts'
import { insights } from './insights'
import { buildReview, type GameReview } from './review'
import { parseBackup, type Batch, type Summary } from './store'

let n = 0
const game = (o: { me?: 'w' | 'b'; result?: string; clk?: string[]; control?: string; opening?: string; pgn?: string; time?: number } = {}): Game => {
  const { me = 'w', result = 'win', clk = [], control = '60', opening = 'Italian Game' } = o
  const ik = { name: 'ik', rating: 500, result }, zij = { name: 'zij', rating: 500, result: result === 'win' ? 'resigned' : result === 'agreed' ? 'agreed' : 'win' }
  return { id: String(++n), url: '', pgn: o.pgn ?? clk.map((c) => `{[%clk ${c}]}`).join(' '), endTime: o.time ?? n, timeClass: 'bullet', timeControl: control, rated: true, opening, white: me === 'w' ? ik : zij, black: me === 'w' ? zij : ik }
}

describe('klok', () => {
  it('leest begintijd en kloktijden met tienden', () => {
    expect([startSeconds('600'), startSeconds('120+1'), startSeconds('1/604800'), startSeconds('')]).toEqual([600, 120, null, null])
    expect(clockSeconds('1. e4 {[%clk 0:09:47.1]} 1... c5 {[%clk 1:00:05]}')).toEqual([587.1, 3605])
  })
  it('vindt per kleur de eerste eigen zet onder 10% van de begintijd', () => {
    const clk = ['0:00:50', '0:00:58', '0:00:06', '0:00:40', '0:00:05.9', '0:00:30']
    // Precies 6 van de 60 seconden is nog geen tijdnood, 5,9 wel.
    expect(clockOf(game({ clk }), 'ik')).toEqual({ start: 60, left: 5.9, troubleAt: 3 })
    expect(clockOf(game({ clk, me: 'b' }), 'ik')).toEqual({ start: 60, left: 30, troubleAt: null })
  })
  it('telt door je tijd gaan als 0 seconden over, en als tijdnood', () => {
    expect(clockOf(game({ clk: ['0:00:50', '0:00:58', '0:00:20'], result: 'timeout' }), 'ik')).toEqual({ start: 60, left: 0, troubleAt: 3 })
  })
  it('slaat partijen zonder klok over', () => {
    expect(clockOf(game({ control: '1/604800', clk: ['0:00:50'] }), 'ik')).toBeNull()
    expect(clockOf(game(), 'ik')).toBeNull()
    expect(clockStats([game()], 'ik')).toBeNull()
  })
  it('telt alles samen', () => {
    const low = ['0:00:30', '0:00:50', '0:00:03']
    const s = clockStats([
      game({ clk: low, result: 'timeout' }), game({ clk: low, result: 'win' }), game({ clk: ['0:00:30'], result: 'win' }), game({ clk: ['0:00:30'], result: 'resigned' }), game(),
    ], 'ik')!
    // Over: 0, 3, 30 en 30 van de 60 seconden.
    expect(s).toMatchObject({ games: 4, losses: 2, onTime: 1, leftSeconds: 15.75, leftPercent: 26.25 })
    expect(s.trouble).toMatchObject({ games: 2, move: 2, tally: { win: 1, loss: 1, score: 50 } })
    expect(s.calm).toMatchObject({ games: 2, win: 1, loss: 1 })
  })
  it('telt met increment nooit meer dan je hele begintijd', () => {
    expect(clockStats([game({ control: '60+1', clk: ['0:01:30'] })], 'ik')!.leftPercent).toBe(100)
  })
})

const cp = (value: number): PositionEval => ({ score: { kind: 'cp', value }, lines: [{ uci: 'a1a1', pv: [], score: { kind: 'cp', value } }] })
/** Een echte zettenreeks met zelfgekozen oordelen: één voor de beginstelling en één na elke zet. */
function review(moves: string, values: number[], fen?: string): GameReview {
  const chess = new Chess(fen)
  for (const m of moves.split(' ')) chess.move(m)
  return { ...buildReview('x', chess.history({ verbose: true }), values.map(cp)), createdAt: 7 }
}
const shuffle = (plies: number) => Array.from({ length: plies }, (_, i) => ['Nf3', 'Nf6', 'Ng1', 'Ng8'][i % 4]).join(' ')

describe('cijfers uit een review', () => {
  it('pakt het oordeel na zet 10, 15 en 30, begrensd op 10 pionnen', () => {
    const values = Array.from({ length: 41 }, (_, i) => (i === 20 ? 80 : i === 30 ? -4000 : 0))
    expect(factsOf(review(shuffle(40), values))).toMatchObject({ v: 1, at: 7, after: { 10: 80, 15: -1000, 30: null } })
    const mates: Score[] = [{ kind: 'mate', value: 3 }, { kind: 'mate', value: -2 }, { kind: 'mate', value: 0, winner: 'b' }]
    expect(mates.map(capped)).toEqual([1000, -1000, -1000])
  })
  it('onthoudt wie er +3 stond', () => {
    expect(factsOf(review('e4 e5', [0, 299, -300])).won).toEqual({ w: false, b: true })
    expect(factsOf(review('e4 e5', [0, 300, 0])).won).toEqual({ w: true, b: false })
  })
  it('telt een fout van de tegenstander als kans, en een goed antwoord als raak', () => {
    // Zwart geeft met zijn eerste zet veel weg; wit houdt dat vast. Daarna gooit zwart weer iets weg en mist wit het.
    const f = factsOf(review('e4 e5 Nf3 Nc6 Bc4', [0, 0, 200, 200, 500, 200]))
    expect(f.chances).toEqual({ w: { count: 2, hit: 1 }, b: { count: 0, hit: 0 } })
  })
  it('kent een eindspel: hooguit zes stukken naast koningen en pionnen', () => {
    expect(isEndgame('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(false)
    expect(isEndgame('r2qk2r/pppppppp/8/8/8/8/PPPPPPPP/R2QK2R w KQkq - 0 1')).toBe(true)
    expect(isEndgame('r1bqk2r/pppppppp/8/8/8/8/PPPPPPPP/R2QK2R w KQkq - 0 1')).toBe(false)
    expect(factsOf(review('e4 e5', [0, 0, 0])).endgame).toBeNull()
    const f = factsOf(review('Kf8 Kf1 Ke7 Ke2', [0, 0, 0, 0, 0], '6k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1'))
    expect(f.endgame).toEqual({ w: { moves: 2, accuracy: 100 }, b: { moves: 2, accuracy: 100 } })
  })
})

const facts = (o: Partial<GameFacts> = {}): GameFacts => ({
  v: 1, at: 1, after: { 10: 0, 15: 0, 30: null }, won: { w: false, b: false }, chances: { w: { count: 0, hit: 0 }, b: { count: 0, hit: 0 } }, endgame: null, ...o,
})

describe('stellingen en vaardigheden', () => {
  it('rekent oordelen om naar jouw kant en middelt per kleur', () => {
    const a = game(), b = game({ me: 'b' }), c = game({ me: 'b' })
    const f = { [a.id]: facts({ after: { 10: 100, 15: 50, 30: 10 } }), [b.id]: facts({ after: { 10: 100, 15: -50, 30: null } }) }
    expect(averageAfter([a, b, c], f, 'ik', 10)).toEqual({ value: 0, games: 2 })
    const p = positions([a, b, c], f, 'ik')
    expect(p.games).toBe(2)
    expect(p.after.w[15]).toEqual({ value: 50, games: 1 })
    expect(p.after.b).toEqual({ 10: { value: -100, games: 1 }, 15: { value: 50, games: 1 }, 30: null })
  })
  it('telt gewonnen stellingen die je niet won, nieuwste eerst; remise hoort daarbij', () => {
    const list = [game({ result: 'win' }), game({ result: 'resigned' }), game({ result: 'agreed' }), game({ me: 'b', result: 'resigned' })]
    const f = Object.fromEntries(list.map((g) => [g.id, facts({ won: { w: true, b: false } })]))
    const { won } = positions(list, f, 'ik')
    expect(won.games).toBe(3)
    expect(won.notWon.map((g) => g.id)).toEqual([list[2].id, list[1].id])
  })
  it('berekent elke score, en pas vanaf 10 partijen', () => {
    const clk = ['0:00:30', '0:00:50', '0:00:03']
    const list = Array.from({ length: 10 }, (_, i) => game({ result: i < 7 ? 'win' : 'resigned', clk: i < 4 ? clk : clk.slice(0, 1) }))
    const f = Object.fromEntries(list.map((g, i) => [g.id, facts({
      won: { w: true, b: false }, chances: { w: { count: 2, hit: i < 5 ? 2 : 1 }, b: { count: 9, hit: 0 } },
      endgame: { w: { moves: i ? 10 : 110, accuracy: i ? 80 : 50 }, b: { moves: 1, accuracy: 0 } },
    })]))
    const of = (games: Game[]) => Object.fromEntries(skills(games, f, clockStats(games, 'ik'), 'ik').map((s) => [s.key, [s.score, s.games, s.count]]))
    expect(of(list)).toEqual({
      opening: [50, 10, 10], // overal precies gelijk
      tactics: [75, 10, 20], // 15 van de 20 kansen
      endgame: [64, 10, 200], // (110 × 50 + 90 × 80) / 200 = 63,5
      conversion: [70, 10, 10],
      clock: [60, 10, 10], // 4 van de 10 in tijdnood
    })
    expect(Object.values(of(list.slice(0, 9))).map(([score]) => score)).toEqual([null, null, null, null, null])
  })
  it('geeft zonder reviews alleen een klokscore', () => {
    const list = Array.from({ length: 10 }, () => game({ clk: ['0:00:30'] }))
    expect(skills(list, {}, clockStats(list, 'ik'), 'ik').map((s) => [s.key, s.score])).toEqual([['opening', null], ['tactics', null], ['endgame', null], ['conversion', null], ['clock', 100]])
  })
})

describe('sterke en zwakke openingen', () => {
  it('telt vanaf 3 partijen, ten opzichte van je gemiddelde, met cijfers uit reviews', () => {
    const many = (count: number, o: Parameters<typeof game>[0]) => Array.from({ length: count }, () => game(o))
    const italian = many(6, { opening: 'Italian Game' }), scotch = many(6, { opening: 'Scotch Game', result: 'resigned' })
    const list = [...italian, ...scotch, ...many(3, { opening: 'Vienna Game' }), ...many(2, { opening: 'Bird Opening', result: 'resigned' })]
    const s = { createdAt: 1, accuracy: { w: 70, b: 10 }, counts: { w: {}, b: {} }, mistakes: [] } as unknown as Summary
    const i = insights(list, { [scotch[0].id]: s }, 'ik', { [scotch[0].id]: facts({ after: { 10: -120, 15: null, 30: null } }) })
    expect(i.overall.score).toBe(53)
    expect(i.lines.w.strong.map((r) => r.name)).toEqual(['Italian Game', 'Vienna Game'])
    expect(i.lines.w.weak).toMatchObject([{ name: 'Scotch Game', tally: { games: 6, win: 0, draw: 0, loss: 6 }, accuracy: { value: 70, games: 1 }, exit: { value: -120, games: 1 } }])
    expect(i.lines.b).toEqual({ strong: [], weak: [] })
  })
})

describe('reviews in één keer', () => {
  const moves = '[Event "x"]\n\n1. e4 {[%clk 0:00:59]} 1... e5 1-0'
  const list = Array.from({ length: 4 }, (_, i) => game({ pgn: moves, time: 100 + i }))
  const empty = game({ pgn: '[Event "1. e4"]\n\n1-0', time: 999 })
  const done = (id: string) => ({ [id]: {} as Summary })

  it('kiest de nieuwste partijen zonder review en met zetten', () => {
    expect([hasMoves(list[0]), hasMoves(empty)]).toEqual([true, false])
    expect(unreviewed([empty, ...list], done(list[3].id)).map((g) => g.id)).toEqual([list[2].id, list[1].id, list[0].id])
  })
  it('weet wat er na een onderbreking over is', () => {
    const batch: Batch = { ids: [list[2].id, 'weg', list[0].id], total: 4 }
    expect(remaining(batch, list, done(list[2].id)).map((g) => g.id)).toEqual([list[0].id])
    expect(remaining(undefined, list, {})).toEqual([])
  })

  function fake(stopAfter = Infinity) {
    const ctrl = new AbortController(), stored: (Batch | undefined)[] = [], saved: string[] = [], seen: BatchProgress[] = []
    let clock = 0
    const deps = {
      readable: (g: Game) => g !== empty, now: () => clock,
      analyse: async (g: Game, _s: AbortSignal, on: (p: number) => void) => {
        if (saved.length >= stopAfter) { ctrl.abort(); throw ctrl.signal.reason }
        clock += 10_000; on(1)
        return { gameId: g.id } as GameReview
      },
      save: async (r: GameReview) => { saved.push(r.gameId) }, store: async (b: Batch | undefined) => { stored.push(b) },
    }
    return { run: (games: Game[], total: number) => runBatch(games, total, ctrl.signal, (p) => seen.push(p), () => {}, deps), stored, saved, seen }
  }
  it('bewaart na elke partij wat er nog moet, en ruimt aan het eind op', async () => {
    const f = fake()
    expect(await f.run(list.slice(0, 2), 2)).toBe(0)
    expect(f.saved).toEqual([list[0].id, list[1].id])
    expect(f.stored).toEqual([{ ids: [list[0].id, list[1].id], total: 2 }, { ids: [list[1].id], total: 2 }, undefined])
    expect(f.seen.at(0)).toEqual({ done: 0, total: 2, part: 0, seconds: null })
    // Na één partij van 10 seconden is er nog één te gaan.
    expect(f.seen.find((p) => p.done === 1)).toEqual({ done: 1, total: 2, part: 0, seconds: 10 })
  })
  it('kan stoppen en later verdergaan zonder iets dubbel te doen', async () => {
    const f = fake(1)
    await expect(f.run(list, 4)).rejects.toThrow()
    expect(f.saved).toEqual([list[0].id])
    const rest = f.stored.at(-1)!
    expect(rest).toEqual({ ids: list.slice(1).map((g) => g.id), total: 4 })
    const again = fake()
    await again.run(remaining(rest, list, done(list[0].id)), rest.total)
    expect(again.saved).toEqual(list.slice(1).map((g) => g.id))
    expect(again.seen[0]).toMatchObject({ done: 1, total: 4 })
  })
  it('slaat een onleesbare partij over', async () => {
    const f = fake()
    expect(await f.run([empty, list[0]], 2)).toBe(1)
    expect(f.saved).toEqual([list[0].id])
    expect(f.stored.at(-1)).toBeUndefined()
  })
})

describe('back-up', () => {
  it('neemt de nieuwe gegevens mee, en een oude back-up zonder blijft geldig', () => {
    const file = (data: object) => JSON.stringify({ app: 'schaaksite', version: 1, data })
    const fresh = { reviewFacts: { a: facts() }, reviewBatch: { ids: ['a'], total: 2 } }
    expect(parseBackup(file(fresh))).toEqual(fresh)
    const old = { 'review:1': { moves: [], accuracy: {}, counts: {} }, summaries: {}, settings: {}, lessonProgress: {} }
    expect(parseBackup(file(old))).toEqual(old)
  })
})
