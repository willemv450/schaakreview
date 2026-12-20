import { describe, expect, it } from 'vitest'
import type { Game } from './chesscom'
import { openingOf } from './chesscom'
import { tr } from './i18n'
import { insights, trainingFor } from './insights'
import { OPENINGS, playedIn } from './openings'
import { familyName, familyOf, prettyOpening } from './openings/names'

let n = 0
const game = (opening: string, me: 'w' | 'b' = 'w', moves = '', win = true): Game => {
  const ik = { name: 'ik', rating: 500, result: win ? 'win' : 'resigned' }, zij = { name: 'zij', rating: 500, result: win ? 'resigned' : 'win' }
  return { id: String(++n), url: '', pgn: `[White "x"]\n\n${moves}`, endTime: n, timeClass: 'rapid', timeControl: '600', rated: true, opening, white: me === 'w' ? ik : zij, black: me === 'w' ? zij : ik }
}

describe('openingsnamen van chess.com', () => {
  it('maakt ze netjes, zoals in de lessen', () => {
    const names = {
      'Kings Pawn Opening': 'King’s Pawn Opening', 'Petrovs Defense': 'Petroff Defence', 'Caro Kann Defense': 'Caro-Kann Defence',
      'Kings Pawn Opening Kings Knight Variation': 'King’s Pawn Opening: King’s Knight Variation', 'Alekhines Defense': 'Alekhine’s Defence',
      'Scandinavian Defense Mieses Kotrc Variation': 'Scandinavian Defence: Mieses-Kotrč Variation', 'Van t Kruijs Opening': 'Van ’t Kruijs Opening', 'Reti Opening': 'Réti Opening',
      'Queens Gambit Accepted Old Variation': 'Queen’s Gambit Accepted: Old Variation', 'Queens Gambit Declined': 'Queen’s Gambit Declined', 'Giuoco Piano Game': 'Giuoco Piano',
      'Giuoco Piano Game Giuoco Pianissimo Variation': 'Giuoco Piano: Giuoco Pianissimo Variation', 'Ruy Lopez Opening Old Steinitz Defense': 'Ruy Lopez: Old Steinitz Defence',
      'Italian Game Two Knights Modern Bishops Opening': 'Italian Game: Two Knights Modern Bishop’s Opening', 'Center Game Accepted Normal Variation': 'Centre Game: Accepted Normal Variation',
      'Modern Defense with 1 e4': 'Modern Defence', 'Caro Kann Defense Advance Short Variation with 4 Nf': 'Caro-Kann Defence: Advance Short Variation', 'Nimzowitsch Larsen Attack Indian Variation': 'Nimzowitsch-Larsen Attack: Indian Variation',
      'Four Knights Game Italian Variation': 'Four Knights Game: Italian Variation', 'Nimzo Indian Defense': 'Nimzo-Indian Defence', 'Grunfeld Defense': 'Grünfeld Defence', 'London System': 'London System',
    }
    for (const [raw, nice] of Object.entries(names)) expect(prettyOpening(raw)).toBe(nice)
    expect(openingOf(game('Petrovs Defense Classical Variation'))).toBe('Petroff Defence: Classical Variation')
  })
  it('telt varianten bij de opening waar ze bij horen', () => {
    const family = (o: string, moves = '') => familyOf(game(o, 'w', moves))
    for (const o of ['Italian Game', 'Italian Game Two Knights Modern Bishops Opening', 'Giuoco Piano Game', 'Four Knights Game Italian Variation', 'Giuoco Piano Game Four Knights Game']) expect(family(o)).toBe('italian')
    expect([family('Petrovs Defense Three Knights Game'), family('Bishops Opening Berlin Vienna Hybrid Variation'), family('Queens Pawn Opening Accelerated London System'), family('Reti Opening Sicilian Invitation')])
      .toEqual(['petroff', 'bishops', 'london', 'reti'])
    expect([family('Onbekende opening'), family('Undefined', '1. e4 e6')]).toEqual([null, null])
  })
  it('kijkt alleen naar de zetten als de naam te algemeen is', () => {
    expect(familyOf(game('Kings Pawn Opening', 'b', '1. e4 {[%clk 0:02:59]} 1... e5 {[%clk 0:02:58.1]} 2. Qh5 Nf6'))).toBe('early-queen')
    expect(familyOf(game('Kings Pawn Opening Kings Knight Variation', 'w', '1. e4 e5 2. Nf3 Nf6 3. d3'))).toBe('petroff')
    expect(familyOf(game('Queens Pawn Opening', 'w', '1. d4 e5 2. dxe5'))).toBe('englund')
    expect(familyOf(game('Kings Pawn Opening', 'b', '1. e4 e5 2. d3'))).toBe('kings-pawn')
    // Door zetverwisseling Italiaans geworden: de naam van chess.com gaat voor.
    expect(familyOf(game('Italian Game Two Knights Defense', 'w', '1. e4 e5 2. Nf3 Nf6 3. Bc4 Nc6'))).toBe('italian')
  })
  it('noemt een opening hetzelfde als de les', () => {
    for (const o of OPENINGS.filter((o) => o.families.length === 1 && !o.first && !/Against|early queen/.test(o.name[0]))) expect(familyName(o.families[0])).toEqual(o.name)
    expect(tr(familyName('petroff'))).toBe('Petroff Defence')
  })
})

describe('dezelfde cijfers in de lessen en in Insights', () => {
  const games = [
    ...Array.from({ length: 5 }, (_, i) => game('Italian Game', 'w', '', i < 2)), ...Array.from({ length: 3 }, () => game('Giuoco Piano Game')), game('Four Knights Game Italian Variation', 'w', '', false),
    ...Array.from({ length: 4 }, () => game('Caro Kann Defense', 'b', '1. e4 c6 2. d4')), game('Caro Kann Defense Breyer Variation', 'b', '1. e4 c6 2. d3'),
    game('Petrovs Defense', 'w'), game('Queens Pawn Opening', 'b', '1. d4 d5'), game('Queens Gambit Declined', 'b'), game('Italian Game', 'b'),
  ]
  const i = insights(games, {}, 'ik')
  it('telt elke les als de som van dezelfde rijen', () => {
    for (const o of OPENINGS.filter((o) => !o.first)) {
      const rows = i.openings[o.side].filter((r) => o.families.includes(r.id))
      expect([o.id, games.filter((g) => playedIn(o, g, 'ik')).length]).toEqual([o.id, rows.reduce((s, r) => s + r.tally.games, 0)])
    }
  })
  it('zegt welke varianten zijn meegeteld', () => {
    expect(i.openings.w[0]).toMatchObject({ id: 'italian', tally: { games: 9, win: 5 }, training: 'italiaans',
      variants: [{ name: 'Italian Game', games: 5 }, { name: 'Giuoco Piano', games: 3 }, { name: 'Four Knights Game: Italian Variation', games: 1 }] })
    expect(i.openings.b[0]).toMatchObject({ id: 'caro-kann', tally: { games: 5 }, training: 'carokann' })
  })
  it('verwijst naar de les die er het best bij past', () => {
    expect([trainingFor('petroff', 'w'), trainingFor('petroff', 'b'), trainingFor('scandinavian', 'w'), trainingFor('caro-kann', 'b'), trainingFor('italian', 'w'), trainingFor('early-queen', 'b'), trainingFor('kings-pawn', 'b'), trainingFor('caro-kann', 'w')])
      .toEqual(['tegen-petroff', 'petroff', 'tegen-scandinavisch', 'carokann', 'italiaans', 'vroege-dame', 'e5', undefined])
  })
})
