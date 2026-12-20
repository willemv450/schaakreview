import { describe, expect, it } from 'vitest'
import type { Line } from './analysis'
import type { Game } from './chesscom'
import { lessonFor, OPENINGS } from './openings'
import { outcome, pickReply, replay, STRENGTHS, strengthOf, takeBack, validFen } from './play'
import { playEndgameHref, playGameHref, readHash } from './routes'
import { DEFAULT_SETTINGS, parseBackup } from './store'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const line = (uci: string, value: number, kind: 'cp' | 'mate' = 'cp'): Line => ({ uci, pv: [uci], score: { kind, value } })

describe('sterkte van Stockfish', () => {
  // Scores zijn vanuit wit.
  const lines = [line('a2a3', 100), line('b2b3', 60), line('c2c3', -400)]
  const share = (strength: 1 | 2 | 3 | 4 | 5, uci: string, list = lines, turn: 'w' | 'b' = 'w') => {
    let n = 0
    for (let i = 0; i < 1000; i++) if (pickReply(list, turn, strength, (i + 0.5) / 1000) === uci) n++
    return n / 1000
  }
  it('speelt op volle sterkte altijd de beste zet', () => {
    expect(share(5, 'a2a3')).toBe(1)
  })
  it('kiest op lagere sterkte vaker een mindere zet, en hoe lager hoe vaker', () => {
    const best = ([1, 2, 3, 4, 5] as const).map((s) => share(s, 'a2a3')), bad = ([1, 2, 3, 4, 5] as const).map((s) => share(s, 'c2c3'))
    expect([...best].sort((a, b) => a - b)).toEqual(best)
    expect(new Set(best).size).toBe(5)
    expect([...bad].sort((a, b) => b - a)).toEqual(bad)
    expect(bad[0]).toBeGreaterThan(0.03)
    expect(bad[2]).toBeLessThan(0.01)
  })
  it('rekent voor zwart de andere kant op en geeft een mat niet weg op hogere sterkte', () => {
    expect(share(5, 'e7e5', [line('e7e5', -50), line('a7a6', 80)], 'b')).toBe(1)
    const mates = [line('h5h7', 2, 'mate'), line('h5h3', 900)]
    expect(share(4, 'h5h7', mates)).toBe(1)
    expect(pickReply([line('a2a3', 0)], 'w', 1, 0.999999)).toBe('a2a3')
  })
  it('onthoudt je keuze bij de instellingen; oude instellingen zonder keuze krijgen de standaard', () => {
    expect(STRENGTHS).toHaveLength(5)
    expect([strengthOf(undefined), strengthOf(4), strengthOf(9), strengthOf('3')]).toEqual([2, 4, 2, 2])
    const { strength, ...old } = DEFAULT_SETTINGS
    expect(strength).toBe(2)
    const backup = JSON.stringify({ app: 'schaaksite', version: 1, data: { settings: old } })
    expect({ ...DEFAULT_SETTINGS, ...parseBackup(backup).settings }.strength).toBe(2)
  })
})

describe('verder spelen vanaf een stelling', () => {
  it('kent de uitslag vanuit jou', () => {
    const mate = replay(START, ['f2f3', 'e7e5', 'g2g4', 'd8h4'])
    expect([outcome(mate, 'w')!.kind, outcome(mate, 'b')!.kind]).toEqual(['loss', 'win'])
    expect(outcome(replay(START, ['e2e4']), 'w')).toBeNull()
    expect(outcome(replay('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', ['f1f7']), 'w')).toMatchObject({ kind: 'draw', text: expect.stringContaining('Stalemate') })
    // Drie keer dezelfde stelling: dat is alleen aan alle zetten samen te zien.
    const back = ['g1f3', 'g8f6', 'f3g1', 'f6g8']
    expect(outcome(replay(START, [...back, ...back]), 'w')).toMatchObject({ kind: 'draw', text: expect.stringContaining('third') })
  })
  it('neemt terug tot jij weer aan zet bent', () => {
    expect(takeBack(START, ['e2e4', 'e7e5'], 'w')).toEqual([])
    expect(takeBack(START, ['e2e4', 'e7e5', 'g1f3'], 'w')).toEqual(['e2e4', 'e7e5'])
    // Stockfish begon: diens eerste zet blijft staan.
    expect(takeBack(START, ['e2e4', 'e7e5', 'g1f3'], 'b')).toEqual(['e2e4'])
    expect(takeBack(START, ['e2e4'], 'b')).toEqual(['e2e4'])
  })
  it('heeft een adres dat je kunt herladen, en herkent een kapotte stelling', () => {
    expect(readHash(playGameHref('123', 14))).toEqual(['game', '123', '14', 'play'])
    const fen = '8/8/8/4k3/8/8/8/RR4K1 w - - 0 1'
    expect(playEndgameHref('twee-torens', fen)).toContain('/two-rooks/play/')
    expect(readHash(playEndgameHref('twee-torens', fen))).toEqual(['training', 'endgame', 'twee-torens', 'play', fen])
    expect([validFen(fen), validFen('onzin'), validFen(undefined)]).toEqual([true, false, false])
  })
})

describe('de les bij een gereviewde partij', () => {
  const game = (opening: string, me: 'w' | 'b', moves = '1. d4 e5') => ({ opening, pgn: `[Event "x"]\n\n${moves}`, white: { name: me === 'w' ? 'ik' : 'zij' }, black: { name: me === 'w' ? 'zij' : 'ik' } }) as Game
  it('hoort bij de opening en de kleur die je speelde', () => {
    expect(lessonFor(game('Englund Gambit', 'w'), 'ik')?.id).toBe('tegen-englund')
    expect(lessonFor(game('Englund Gambit', 'b'), 'ik')).toBeUndefined()
    expect(lessonFor(game('Undefined', 'w'), 'ik')).toBeUndefined()
  })
  it('kiest bij meer mogelijkheden de les die er het best bij past', () => {
    expect(lessonFor(game('Kings Pawn Opening Wayward Queen Attack', 'b', '1. e4 e5 2. Qh5'), 'ik')?.id).toBe('vroege-dame')
    expect(lessonFor(game('Caro Kann Defense', 'b', '1. e4 c6 2. Bc4'), 'ik')?.id).toBe('carokann-zij')
    expect(lessonFor(game('Caro Kann Defense', 'b', '1. e4 c6 2. d4'), 'ik')?.id).toBe('carokann')
    expect(OPENINGS.every((o) => o.families.length)).toBe(true)
  })
})
