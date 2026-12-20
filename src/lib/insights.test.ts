import { describe, expect, it } from 'vitest'
import type { Label } from './analysis'
import type { Game } from './chesscom'
import { insights, patterns, periodStart, ratedTimeClasses, ratingsBefore, strengthOf, tally, trainingFor, verdict } from './insights'
import type { Summary } from './store'

let n = 0
/** Een partij van "ik" met uitslag, kleur, ratings en opening. */
function game(o: { me?: 'w' | 'b'; result?: string; mine?: number; theirs?: number; opening?: string; rated?: boolean; timeClass?: string; days?: number } = {}): Game {
  const { me = 'w', result = 'win', mine = 500, theirs = 500, opening = 'Italian Game', rated = true, timeClass = 'rapid', days = 1 } = o
  const other = result === 'win' ? 'resigned' : result === 'agreed' ? 'agreed' : 'win'
  const ik = { name: 'ik', rating: mine, result }, zij = { name: 'zij', rating: theirs, result: other }
  return { id: String(++n), url: '', pgn: '', endTime: Date.UTC(2026, 11, 17) - days * 86_400_000, timeClass, timeControl: '600', rated, opening,
    white: me === 'w' ? ik : zij, black: me === 'w' ? zij : ik }
}
const many = (count: number, o: Parameters<typeof game>[0]) => Array.from({ length: count }, () => game(o))

describe('tellen', () => {
  it('telt winst, remise en verlies met een score', () => {
    expect(tally([game(), game({ result: 'agreed' }), game({ result: 'timeout' }), game({ result: 'checkmated' })], 'ik'))
      .toEqual({ games: 4, win: 1, draw: 1, loss: 2, score: 38 })
    expect(tally([], 'ik').score).toBe(0)
  })
  it('noemt een sterk of zwak punt pas vanaf 10 partijen', () => {
    const all = tally([...many(10, {}), ...many(10, { result: 'resigned' })], 'ik')
    expect(verdict(tally(many(9, {}), 'ik'), all)).toBeNull()
    expect(verdict(tally(many(10, {}), 'ik'), all)).toBe('strong')
    expect(verdict(tally(many(10, { result: 'resigned' }), 'ik'), all)).toBe('weak')
  })
  it('deelt tegenstanders in met een marge van 25 punten', () => {
    expect([474, 475, 525, 526].map((them) => strengthOf({ me: 500, them }))).toEqual(['lower', 'equal', 'equal', 'higher'])
  })
  it('rekent terug naar de ratings van vóór de partij, want chess.com geeft die van erna', () => {
    // Nieuwste eerst, zoals de site ze bewaart. Je wint 8 punten, dus je tegenstander verloor er ongeveer 8.
    const first = game({ days: 9, mine: 500 }), won = game({ days: 8, mine: 508, theirs: 480 }), lost = game({ days: 7, mine: 499, theirs: 530, result: 'resigned' })
    const blitz = game({ days: 6, mine: 300, timeClass: 'blitz' }), casual = game({ days: 5, mine: 499, theirs: 530, rated: false, result: 'resigned' }), jump = game({ days: 4, mine: 620, theirs: 600 })
    const before = ratingsBefore([jump, casual, blitz, lost, won, first], 'ik')
    expect(before.get(won.id)).toEqual({ me: 500, them: 488 })
    expect(before.get(lost.id)).toEqual({ me: 508, them: 521 })
    // Zonder rating op het spel verandert er niets.
    expect(before.get(casual.id)).toEqual({ me: 499, them: 530 })
    // Een grote sprong, zoals bij een nieuw account, geldt niet ook voor je tegenstander.
    expect(before.get(jump.id)).toEqual({ me: 499, them: 620 })
    // Van de eerste partij per tempo is je rating ervoor niet bekend.
    expect([before.has(first.id), before.has(blitz.id)]).toEqual([false, false])
  })
  it('zet een gelijke tegenstander niet bij lager of hoger omdat je won of verloor', () => {
    const win = game({ days: 2, mine: 515, theirs: 485 }), start = game({ days: 3, mine: 500 }), loss = game({ days: 1, mine: 500, theirs: 530, result: 'resigned' })
    const { byStrength } = insights([loss, win, start], {}, 'ik')
    expect([byStrength.lower.games, byStrength.equal.games, byStrength.higher.games]).toEqual([0, 2, 0])
  })
})

describe('inzichten', () => {
  const games = [
    ...many(12, { me: 'w', opening: 'Italian Game Two Knights', theirs: 450 }),
    ...many(10, { me: 'b', result: 'timeout', opening: 'Caro Kann Defense', theirs: 560 }),
    ...many(2, { me: 'b', result: 'checkmated', opening: 'Onbekende opening' }), game({ me: 'b', result: 'checkmated', opening: 'Undefined' }),
    game({ me: 'b', result: 'abandoned', theirs: 400 }),
    game({ me: 'w', result: 'stalemate', theirs: 510 }),
  ]
  const i = insights(games, {}, 'ik')

  it('splitst per kleur en per sterkte van de tegenstander, met hun gemiddelde rating', () => {
    expect(i.byColor.w).toMatchObject({ games: 13, win: 12, draw: 1 })
    expect(i.byColor.b).toMatchObject({ games: 14, loss: 14 })
    expect(i.byStrength.lower).toMatchObject({ games: 13, win: 12, loss: 1, opponent: Math.round((12 * 450 + 400) / 13) })
    expect(i.byStrength.higher).toMatchObject({ games: 10, opponent: 560 })
    // De oudste partij telt niet mee: je rating ervoor is niet bekend.
    expect(i.byStrength.equal.games).toBe(3)
  })
  it('telt openingen per kleur, zonder onbekende, met de bijbehorende training', () => {
    expect(i.openings.w[0]).toMatchObject({ id: 'italian', variants: [{ name: 'Italian Game: Two Knights', games: 12 }, { name: 'Italian Game', games: 1 }], tally: { games: 13, score: 96 }, training: 'italiaans' })
    expect(i.openings.b.map((o) => o.name[0])).toEqual(['Caro-Kann', 'Italian Game'])
    expect(i.openings.b[0].training).toBe('carokann')
    expect(trainingFor('caro-kann', 'w')).toBeUndefined()
  })
  it('telt hoe je verliest, met verlaten partijen apart', () => {
    expect(i.losses).toEqual({ total: 14, reasons: { checkmated: 3, resigned: 0, timeout: 10, abandoned: 1, other: 0 } })
  })
  it('geeft hooguit drie patronen, belangrijkste eerst', () => {
    expect(i.patterns.length).toBeLessThanOrEqual(3)
    // Zwart kost 14 × 96 / 200 ≈ 6,7 punten, tijd 10 / 2 = 5, de Caro-Kann 10 × 46 / 100 = 4,6.
    expect(i.patterns.map((p) => p.kind)).toEqual(['color', 'time', 'opening'])
    expect(i.patterns[2]).toMatchObject({ name: ['Caro-Kann', 'Caro-Kann'], color: 'b', training: 'carokann' })
  })
  it('geeft geen patronen bij te weinig partijen', () => {
    expect(insights(many(9, { result: 'timeout' }), {}, 'ik').patterns).toEqual([])
  })
  it('haalt accuraatheid en fouten alleen uit gereviewde partijen', () => {
    const counts = (b: number): Record<Label, number> => ({ brilliant: 0, great: 0, best: 5, good: 5, inaccuracy: 1, mistake: 1, miss: 0, blunder: b })
    const s = (acc: number, b: number): Summary => ({ createdAt: 1, accuracy: { w: acc, b: 50 }, counts: { w: counts(b), b: counts(9) }, mistakes: [] })
    const list = many(12, { me: 'w' })
    const sums = Object.fromEntries(list.slice(0, 10).map((g, k) => [g.id, s(k % 2 ? 80 : 60, 2)]))
    const r = insights(list, sums, 'ik')
    expect(r.reviewed).toEqual({ games: 10, accuracy: 70, perGame: { inaccuracy: 1, mistake: 1, blunder: 2, miss: 0 } })
    expect(r.patterns.map((p) => p.kind)).toContain('blunders')
  })
  it('kiest bij gelijke patronen het zwaarste', () => {
    const base = insights(games, {}, 'ik')
    expect(patterns({ ...base, losses: { total: 20, reasons: { checkmated: 0, resigned: 0, timeout: 19, abandoned: 1, other: 0 } } })[0].kind).toBe('time')
  })
})

describe('ratinggrafiek', () => {
  it('kent periodes en alleen speeltempo’s met rated partijen', () => {
    const now = Date.UTC(2026, 11, 17)
    expect(periodStart('30d', now)).toBe(now - 30 * 86_400_000)
    expect(periodStart('all', now)).toBe(0)
    expect(ratedTimeClasses([...many(3, { timeClass: 'blitz' }), ...many(2, { timeClass: 'rapid' }), game({ timeClass: 'bullet' }), ...many(4, { timeClass: 'daily', rated: false })]))
      .toEqual(['blitz', 'rapid'])
  })
})
