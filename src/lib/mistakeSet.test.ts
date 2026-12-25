import { describe, expect, it } from 'vitest'
import type { Game } from './chesscom'
import { answerSet, carried, chooseSet, createSet, finished, mergeSet, roundOf, setToday, stopwatch, unsure, type MistakeSet } from './mistakeSet'
import type { Mistake, Summary } from './store'

let n = 0
const game = (id: string, o: Partial<Game> = {}): Game => ({
  id, url: '', pgn: '', endTime: 1000 + ++n, timeClass: 'rapid', timeControl: '600', rated: true, opening: '',
  white: { name: 'ik', rating: 1, result: 'win' }, black: { name: 'Ander', rating: 1, result: 'resigned' }, ...o,
})
const FORK = { fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', best: 'd5c7' }
const mistake = (ply: number, loss: number, o: Partial<Mistake> = {}): Mistake => ({ ply, color: 'w', played: 'a1a2', label: 'blunder', loss, fen: `7k/8/8/8/8/8/8/K7 w - - ${ply} ${loss}`, best: 'a1b1', ...o })
/** Witte koning op dit veld, zwarte in een hoek: een eigen stelling zonder herkenbaar idee. */
const at = (sq: string) => { const f = 'abcdefgh'.indexOf(sq[0]), r = 8 - +sq[1]; const rows = Array.from({ length: 8 }, () => Array(8).fill('1')); rows[r][f] = 'K'; rows[rows[7][7] === '1' && r !== 7 ? 7 : 0][7] = 'k'; return `${rows.map((x) => x.join('').replace(/1+/g, (m) => String(m.length))).join('/')} w - - 0 1` }
const SQUARES = [...'abcdef'].flatMap((f) => [2, 3, 4, 5].map((r) => `${f}${r}`))
/** Elke fout krijgt een eigen stelling. */
const many = (games: number, each: number, loss = (i: number) => 90 - i) => {
  let i = 0
  const list = Array.from({ length: games }, (_, g) => game(`g${g}`))
  const summaries = Object.fromEntries(list.map((g) => [g.id, sum(Array.from({ length: each }, (_, p) => { const sq = SQUARES[i % SQUARES.length]; const m = mistake(p * 2, loss(i), { fen: at(sq), best: `${sq}${sq[0]}${+sq[1] + 1}` }); i++; return m }))]))
  return { games: list, summaries }
}
const sum = (mistakes: Mistake[]) => ({ createdAt: 1, mistakes } as unknown as Summary)
const base = { username: 'ik', mistakes: {} }
const ids = (k: Parameters<typeof chooseSet>[0], win = {}, extra = []) => chooseSet(k, win, extra).map((p) => p.id)

describe('de set samenstellen', () => {
  it('neemt de 20 fouten met de meeste verloren winstkans, de grootste eerst', () => {
    const k = { ...base, ...many(12, 2) }
    const list = ids(k)
    expect(list).toHaveLength(20)
    expect(list.slice(0, 3)).toEqual(['g0:0', 'g0:2', 'g1:0'])
  })
  it('neemt hoogstens 2 fouten per partij', () => {
    const k = { ...base, ...many(3, 5) }
    expect(ids(k)).toEqual(['g0:0', 'g0:2', 'g1:0', 'g1:2', 'g2:0', 'g2:2'])
  })
  it('neemt een stelling niet dubbel, ook niet uit een andere partij of met een andere zetteller', () => {
    const a = game('a'), b = game('b')
    const same = (move: number) => ({ fen: `7k/8/8/8/8/8/8/K7 w - - ${move} ${move}` })
    expect(ids({ ...base, games: [a, b], summaries: { a: sum([mistake(0, 40, same(1))]), b: sum([mistake(0, 50, same(9))]) } })).toEqual(['b:0'])
  })
  it('laat fouten weg met minder dan 10% van de starttijd over', () => {
    const clock = (...left: string[]) => left.map((x, i) => `${i + 1}. a4 {[%clk 0:${x}]} a5 {[%clk 0:09:00]}`).join(' ')
    const g = game('a', { pgn: clock('10:00', '01:00', '00:59', '00:40') })
    // Zet 3 begon hij met precies 60 van de 600 seconden, zet 4 met 59.
    expect(ids({ ...base, games: [g], summaries: { a: sum([mistake(4, 50, { fen: at('a2') }), mistake(6, 60, { fen: at('b2') })]) } })).toEqual(['a:4'])
  })
  it('houdt fouten uit partijen zonder klok', () => {
    const g = game('a', { timeControl: '1/86400' })
    expect(ids({ ...base, games: [g], summaries: { a: sum([mistake(4, 50)]) } })).toEqual(['a:4'])
  })
  it('laat stellingen weg waarin de winstkans vooraf onder 20% lag', () => {
    const k = { ...base, games: [game('a')], summaries: { a: sum([mistake(0, 15, { fen: at('a2') }), mistake(2, 12, { fen: at('b2') })]) } }
    expect(unsure(k)).toEqual({ a: [0, 2] })
    expect(ids(k, { 'a:0': 19.9, 'a:2': 20 })).toEqual(['a:2'])
  })
  it('hoeft de winstkans niet op te zoeken als er al 20 of meer verloren ging', () => {
    expect(unsure({ ...base, games: [game('a')], summaries: { a: sum([mistake(0, 20)]) } })).toEqual({})
  })
  it('zet een fout met een idee dat 3 keer voorkomt hoger', () => {
    const fork = (i: number) => ({ fen: `r3k3/8/8/3N4/8/8/${i || ''}P${7 - i}/4K3 w - - 0 1`, best: FORK.best })
    const games = ['a', 'b', 'c', 'd'].map((x) => game(x))
    const summaries = { a: sum([mistake(0, 45, fork(0))]), b: sum([mistake(0, 44, fork(1))]), c: sum([mistake(0, 30, fork(2))]), d: sum([mistake(0, 50)]) }
    expect(ids({ ...base, games, summaries })).toEqual(['a:0', 'b:0', 'd:0', 'c:0'])
    // Twee keer is niet vaker: dan telt alleen de verloren winstkans.
    expect(ids({ ...base, games, summaries: { ...summaries, c: sum([]) } })).toEqual(['d:0', 'a:0', 'b:0'])
  })
  it('laat opgeloste fouten en fouten van de tegenstander weg', () => {
    const k = { username: 'ik', mistakes: { 'a:0': { tries: 1, solvedAt: 5, lastAt: 5 } }, games: [game('a')], summaries: { a: sum([mistake(0, 50), mistake(1, 60, { color: 'b' }), mistake(2, 40, { fen: at('c3') })]) } }
    expect(ids(k)).toEqual(['a:2'])
  })
  it('neemt wat in de laatste ronde fout ging altijd mee, vooraan, zonder dubbelen', () => {
    const k = { ...base, ...many(12, 2) }
    const old = chooseSet({ ...base, ...many(2, 1, () => 1) }, {}, []).map((p) => ({ ...p, id: `oud:${p.id}` }))
    const list = chooseSet(k, {}, old)
    expect(list).toHaveLength(20)
    expect(list.slice(0, 2)).toEqual(old)
    expect(new Set(list.map((p) => p.fen)).size).toBe(20)
  })
})

const items = (count: number) => chooseSet({ ...base, ...many(12, 2) }, {}, []).slice(0, count)
const play = (s: MistakeSet, ok: (id: string) => boolean = () => true, ms = 1000) => { const round = s.rounds.length - 1; for (const p of setToday(s)) s = answerSet(s, round, p.id, ok(p.id), ms, 9); return s }
const days = (s: MistakeSet, count: number, ok?: (id: string) => boolean, ms?: number) => { for (let i = 0; i < count; i++) s = play(s, ok, ms); return s }

describe('vier rondes', () => {
  it('geeft 5 per dag, dus een ronde van 20 duurt 4 dagen en de set 16', () => {
    let s = createSet(items(20), 1)
    const seen: string[] = []
    for (let i = 0; i < 4; i++) { expect(setToday(s)).toHaveLength(5); seen.push(...setToday(s).map((p) => p.id)); s = play(s) }
    expect(new Set(seen).size).toBe(20)
    expect(s.rounds).toHaveLength(2)
    s = days(s, 11)
    expect(finished(s)).toBe(false)
    s = play(s)
    expect([finished(s), setToday(s), s.rounds.length]).toEqual([true, [], 4])
  })
  it('houdt dezelfde stellingen, elke ronde in een andere volgorde', () => {
    const s = days(createSet(items(20), 1), 16)
    const orders = s.rounds.map((r) => r.order)
    for (const o of orders) expect([...o].sort()).toEqual(items(20).map((p) => p.id).sort())
    for (let i = 1; i < 4; i++) expect(orders[i]).not.toEqual(orders[i - 1])
    // Ook als het toeval dezelfde volgorde zou geven.
    const small = days(createSet(items(5), 1, () => 0.999999), 4)
    for (let i = 1; i < 4; i++) expect(small.rounds[i].order).not.toEqual(small.rounds[i - 1].order)
  })
  it('geeft bij een kleinere set op de laatste dag van de ronde wat er over is', () => {
    let s = createSet(items(7), 1)
    s = play(s)
    expect(setToday(s)).toHaveLength(2)
    expect(roundOf(play(s), 0)).toEqual({ right: 7, size: 7, ms: 7000 })
  })
  it('telt per ronde wat in één keer goed ging en de totale tijd', () => {
    const wrong = items(20)[3].id
    const s = days(createSet(items(20), 1), 4, (id) => id !== wrong, 2500)
    expect(roundOf(s, 0)).toEqual({ right: 19, size: 20, ms: 50_000 })
    expect(roundOf(s, 1)).toBeNull()
  })
  it('telt een antwoord maar één keer, en alleen in de ronde waar het bij hoort', () => {
    const s = createSet(items(20), 1), [p] = setToday(s)
    const once = answerSet(s, 0, p.id, false, 10, 2)
    expect(answerSet(once, 0, p.id, true, 10, 3)).toBe(once)
    expect(answerSet(once, 1, p.id, true, 10, 3)).toBe(once)
    expect(answerSet(once, 0, 'onbekend', true, 10, 3)).toBe(once)
    expect(once.at).toBe(2)
  })
  it('geeft na ronde 4 door wat in die laatste ronde fout ging', () => {
    const [a, b] = items(20)
    let s = days(createSet(items(20), 1), 12, (id) => id !== a.id)
    s = days(s, 4, (id) => id !== b.id)
    expect(carried(s)).toEqual([b])
    expect(carried(undefined)).toEqual([])
    expect(carried(createSet(items(20), 1))).toEqual([])
  })
  it('kiest bij een back-up de set waar je het laatst aan werkte', () => {
    const old = createSet(items(20), 1), now = play(old)
    expect([mergeSet(now, old), mergeSet(old, now), mergeSet(undefined, old)]).toEqual([now, now, old])
  })
})

describe('de tijd', () => {
  it('staat stil als de app niet in beeld is', () => {
    let now = 0
    const w = stopwatch(() => now)
    now = 1000; w.pause(); w.pause()
    now = 60_000; w.resume(); w.resume()
    now = 60_500
    expect(w.read()).toBe(1500)
    w.pause()
    now = 99_999
    expect(w.read()).toBe(1500)
  })
})
