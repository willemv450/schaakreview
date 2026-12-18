import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Score } from './analysis'
import { parseGame } from './chesscom'
import { trainingFor } from './insights'
import { evalOf, frames, goodEnough } from './lessons'
import { itemsOf, OPENINGS, parseLine, playedIn, quizOf } from './openings'
import { openingItems, problems } from './openings/check'
import { parseBackup } from './store'

const EVALS = JSON.parse(readFileSync('src/lib/openings/evals.json', 'utf8')) as Record<string, [Score['kind'], number, string?]>
const read = (fen: string): Score => {
  const e = EVALS[fen]
  if (!e) throw new Error(`Geen oordeel: draai node scripts/keur-lessen.mjs (${fen})`)
  return { kind: e[0], value: e[1], winner: e[0] === 'mate' && !e[1] ? (fen.split(' ')[1] === 'w' ? 'b' : 'w') : undefined }
}
const byId = (id: string) => OPENINGS.find((o) => o.id === id)!

describe('openingen', () => {
  it('zijn er 21, met 3 tot 5 varianten, plannen, een valkuil en een quiz', () => {
    expect(OPENINGS).toHaveLength(21)
    for (const o of OPENINGS) {
      expect(o.lines.length, o.id).toBeGreaterThanOrEqual(3)
      expect(o.lines.length, o.id).toBeLessThanOrEqual(5)
      expect([o.plans.length >= 3, o.traps.length >= 1, o.quiz.length], o.id).toEqual([true, true, 3])
    }
  })
  it('houden hun oude nummers, zodat je voortgang blijft kloppen', () => {
    const old: [string, string[]][] = [
      ['italiaans', ['Rustige hoofdvariant', 'Tegen het tweepaardenspel', 'Aanval op f7']], ['weens', ['Gambiet aangenomen', 'Zwart slaat terug met d5', 'Tegen Pc6']],
      ['londen', ['Hoofdopstelling', 'Als zwart b2 aanvalt', 'Tegen Konings-Indisch']], ['damegambiet', ['Geweigerd', 'Aangenomen', 'Slavisch']], ['schots', ['Tegen Pf6', 'Tegen Lc5']],
      ['carokann', ['Doorschuifvariant met Lf5', 'Doorschuifvariant met c5', 'Ruilvariant', 'Hoofdvariant', 'Tweepaardenvariant']], ['e5', ['Tegen herdersmat', 'Tegen Italiaans', 'Tegen Pg5', 'Tegen Spaans']],
      ['frans', ['Doorschuifvariant', 'Ruilvariant', 'Klassiek']], ['siciliaans', ['Draak', 'Tegen c3', 'Gesloten']], ['geweigerd', ['Hoofdvariant', 'Tegen Londen']], ['koningsindisch', ['Klassiek', 'Tegen Londen']],
    ]
    for (const [id, names] of old) expect(byId(id).lines.slice(0, names.length).map((l) => l.name[1]), id).toEqual(names)
  })
  it('geven valkuilen een eigen sleutel die oude back-ups niet raakt', () => {
    expect(itemsOf(byId('vroege-dame')).map((x) => x.key)).toEqual(['vroege-dame:0', 'vroege-dame:1', 'vroege-dame:2', 'vroege-dame:v0', 'vroege-dame:v1'])
    const file = JSON.stringify({ app: 'schaaksite', version: 1, data: { openingProgress: { 'carokann:4': 2, 'londen:v0': 1 } } })
    expect(parseBackup(file)).toEqual({ openingProgress: { 'carokann:4': 2, 'londen:v0': 1 } })
  })
})

describe('openingen volgens Stockfish', () => {
  it.each(openingItems().map((x) => [x.key, x] as const))('%s', (_key, x) => {
    for (const m of x.moves) expect(read(m.after)).toBeDefined()
    expect(problems(x, read)).toEqual([])
  })
  it('keurt een slechte zet en een tegenvallende valkuil af', () => {
    const x = openingItems().find((i) => i.key === 'londen:v0')!
    const flat = (): Score => ({ kind: 'cp', value: 0 })
    expect(problems(x, flat)).toEqual(['levert te weinig op (50%)'])
    expect(problems(x, (fen) => ({ kind: 'cp', value: fen === x.last.after ? -300 : 0 }))[0]).toContain('Nxd5 kost')
  })
})

describe('quiz bij een opening', () => {
  it.each(OPENINGS.map((o) => [o.id, o] as const))('%s: drie verschillende vragen met jou aan zet', (_id, o) => {
    const quiz = quizOf(o), frs = frames(quiz.quiz, quiz.side)
    expect(new Set(frs.map((f) => f.fen)).size).toBe(3)
    for (const f of frs) {
      expect(f.turn).toBe(o.side)
      expect(evalOf(f.fen), 'draai node scripts/keur-lessen.mjs').toBeDefined()
      for (const g of f.goals) expect(goodEnough(evalOf(f.fen)!.score, evalOf(g)!.score, f.turn)).toBe(true)
    }
  })
})

describe('herkennen in je eigen partijen', () => {
  const game = (moves: string, opening: string) => parseGame({
    url: 'https://www.chess.com/game/live/1', rules: 'chess', time_class: 'blitz', time_control: '180', rated: true, end_time: 1, eco: `https://www.chess.com/openings/${opening}`,
    pgn: `[White "A"]\n[Black "Ik"]\n\n${moves}`, white: { username: 'A', rating: 500, result: 'win' }, black: { username: 'Ik', rating: 500, result: 'resigned' },
  })!
  const clocked = '1. e4 {[%clk 0:02:59]} 1... c6 {[%clk 0:02:58.1]} 2. Bc4 {[%clk 0:02:57]} 2... d5 1-0'
  it('kijkt naar de zetten waar de naam te grof is', () => {
    const g = game(clocked, 'Caro-Kann-Defense')
    expect([playedIn(byId('carokann-zij'), g, 'ik'), playedIn(byId('carokann'), g, 'ik'), playedIn(byId('carokann-zij'), g, 'a')]).toEqual([true, true, false])
    expect(playedIn(byId('carokann-zij'), game('1. e4 c6 2. d4 d5 1-0', 'Caro-Kann-Defense'), 'ik')).toBe(false)
    expect(playedIn(byId('tegen-petroff'), game('1. e4 e5 2. Nf3 Nf6 3. Bc4 Nc6 1-0', 'Italian-Game'), 'a')).toBe(true)
    expect(playedIn(byId('vroege-dame'), game('1. e4 e5 2. Qh5 Nf6 3. Qxe5+ Be7 1-0', 'Kings-Pawn-Opening'), 'ik')).toBe(true)
  })
  it('stuurt vanuit Insights naar de preciezere opening', () => {
    expect([trainingFor('Petrovs Defense', 'w'), trainingFor('Petrovs Defense', 'b'), trainingFor('Scandinavian Defense', 'w'), trainingFor('Caro Kann Defense', 'b'), trainingFor('Italian Game', 'w'), trainingFor('Kings Pawn Opening', 'b')])
      .toEqual(['tegen-petroff', 'petroff', 'tegen-scandinavisch', 'carokann', 'italiaans', 'vroege-dame'])
  })
})

it('elke openingszet in beide talen telt hooguit twee zinnen', () => {
  const long = openingItems().flatMap((x) => x.moves.flatMap((m) => m.note ?? [])).filter((s) => (s.match(/[.!?](\s|$)/g) ?? []).length > 2)
  expect(long).toEqual([])
  expect(parseLine('e4 {One. | Een.}')[0].note).toEqual(['One.', 'Een.'])
})
