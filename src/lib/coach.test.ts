import { afterEach, describe, expect, it } from 'vitest'
import type { PositionEval } from './analysis'
import { balance, compareMistake, evalText, goodReason, keyReason, pieces, replyReason, solutionSteps, wrongReason } from './coach'
import { setLang } from './i18n'
import { applyUci } from './review'

afterEach(() => setLang('en'))

const cp = (value: number, pv: string[] = []): PositionEval => ({ score: { kind: 'cp', value }, lines: pv.length ? [{ uci: pv[0], pv, score: { kind: 'cp', value } }] : [] })

describe('stukken tellen', () => {
  it('noemt stukken in beide talen', () => {
    expect(pieces(['p', 'q', 'p', 'r'])).toBe('a queen, a rook and two pawns')
    setLang('nl')
    expect(pieces(['n'])).toBe('een paard')
    expect(pieces(['b', 'b', 'n'])).toBe('twee lopers en een paard')
  })
  it('telt terugslaan op het laatste veld mee', () => {
    // Dxd6 lijkt een toren te winnen, maar exd6 slaat de dame terug.
    expect(balance('4k3/4p3/3r4/8/8/8/8/3QK3 w - - 0 1', ['d1d6'])).toEqual({ won: ['r'], lost: ['q'], value: -4 })
  })
  it('laat gelijke ruilen tegen elkaar wegvallen', () => {
    // Txd6 cxd6 Txd6: de torens vallen weg, er blijft een pion over.
    expect(balance('4k3/2p5/3r4/8/8/8/3R4/3RK3 w - - 0 1', ['d2d6'])).toEqual({ won: ['p'], lost: [], value: 1 })
  })
})

describe('uitleg bij een goede zet', () => {
  it('herkent mat', () => {
    expect(goodReason('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8']).outcome).toBe('Checkmate!')
  })
  it('herkent een vork met schaak en wat hij oplevert', () => {
    const r = goodReason('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'])
    expect(r.what).toBe('Check, and the knight also attacks the rook on a8.')
    expect(r.outcome).toBe('In the end you win a rook.')
  })
  it('telt een afgedwongen mat', () => {
    expect(goodReason('k7/8/2K5/8/8/8/8/7R w - - 0 1', ['c6b6', 'a8b8', 'h1h8']).outcome).toBe('This forces mate in 2.')
  })
  it('herhaalt een simpele slagzet niet', () => {
    const r = goodReason('4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1', ['d1d5'])
    expect([r.what, r.outcome]).toEqual(['You win the queen on d5.', null])
  })
  it('ziet een lijn die opengaat', () => {
    // Pd5 haalt het paard weg: de dame op d2 valt nu de dame op a5 aan.
    expect(goodReason('4k3/8/8/q7/8/2N5/3Q4/4K3 w - - 0 1', ['c3d5']).what).toBe('This opens a line: the queen on d2 now attacks the queen on a5.')
  })
  it('noemt geen lijn als de koning alleen uit het schaak stapt', () => {
    // Na Ke2 kan de loper op a3 de toren op f8 slaan, maar de koning stond niet op die lijn.
    expect(goodReason('5rk1/8/8/8/8/B7/8/q3K3 w - - 0 1', ['e1e2']).what).not.toContain('opens a line')
  })
  it('zegt niets als er geen duidelijke reden is', () => {
    const r = goodReason('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', ['e2e4'])
    expect([r.what, r.outcome]).toEqual([null, null])
    // Ook zonder reden staat de zet zelf als pijl op het bord.
    expect(r.marks).toEqual([{ from: 'e2', to: 'e4', color: 'green' }])
  })
  it('geeft de hele oplossing met uitleg per zet, ook in het Nederlands', () => {
    setLang('nl')
    const steps = solutionSteps('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'])
    expect(steps.map((s) => s.label)).toEqual(['1. ♞︎c7+', '1… ♚︎d7', '2. ♞︎xa8'])
    expect(steps[0].text).toBe('Schaak, en het paard valt ook de toren op a8 aan. Uiteindelijk win je een toren.')
    expect(steps[1].text).toBe('Gaat uit het schaak.')
    expect(steps[2].text).toBe('Je wint de toren op a8.')
  })
})

describe('antwoorden van de tegenstander', () => {
  it('ziet gedwongen zetten en terugslaan', () => {
    expect(replyReason('k7/8/1K6/8/8/8/8/R7 b - - 0 1', 'a8b8')).toBe('Forced: the only legal move.')
    expect(replyReason('R6k/8/8/8/8/8/8/6K1 b - - 0 1', 'h8h7')).toBe('Gets out of check.')
    const capture = applyUci('7k/R5n1/8/8/8/8/8/6K1 w - - 0 1', 'a7g7')
    expect(replyReason(capture.after, 'h8g7', capture)).toBe('Takes back on g7.')
    expect(replyReason('7k/6R1/8/8/8/8/8/6K1 b - - 0 1', 'h8g7', applyUci('7k/R7/8/8/8/8/8/6K1 w - - 0 1', 'a7g7'))).toBe('Takes the rook on g7.')
    expect(replyReason('7k/8/8/8/8/8/8/R5K1 b - - 0 1', 'h8g7')).toBe('The strongest defence.')
  })
})

describe('uitleg bij een foute zet', () => {
  const fen = '3rk3/8/8/8/8/8/8/3QK3 w - - 0 1'
  it('toont het sterkste antwoord en wat het kost, zonder de oplossing', () => {
    const r = wrongReason(fen, 'd1d4', cp(-850, ['d8d4', 'e1e2']), cp(850, ['d1d8']))
    expect(r.reply?.uci).toBe('d8d4')
    expect(r.text).toBe('Your opponent answers ♜︎xd4 and wins a queen. Stockfish, from your side: +8.5 before this move, -8.5 after it.')
    expect(r.text).not.toContain('d8+')
    setLang('nl')
    expect(wrongReason(fen, 'd1d4', cp(-850, ['d8d4', 'e1e2']), cp(850, ['d1d8'])).text)
      .toBe('Je tegenstander antwoordt ♜︎xd4 en wint een dame. Stockfish, vanuit jou gezien: +8,5 vóór deze zet, -8,5 erna.')
  })
  it('zegt het eerlijk als jouw zet bijna even goed is', () => {
    const r = wrongReason(fen, 'd1d2', cp(820, ['d8d2', 'e1d2']), cp(850))
    expect(r.text).toContain('almost as strong (+8.2 instead of +8.5)')
  })
  it('noemt mat tegen jou', () => {
    const after: PositionEval = { score: { kind: 'mate', value: -2 }, lines: [{ uci: 'd8d4', pv: ['d8d4'], score: { kind: 'mate', value: -2 } }] }
    expect(wrongReason(fen, 'd1d4', after).text).toBe('Your opponent can now force mate in 2, starting with ♜︎xd4.')
    expect(wrongReason(fen, 'd1d4', after, cp(850)).text).toBe('Your opponent can now force mate in 2, starting with ♜︎xd4. Before this move Stockfish rated the position at +8.5 for you.')
  })
  it('noemt pat', () => {
    expect(wrongReason('k7/8/1Q6/8/8/8/8/K7 w - - 0 1', 'b6c7', { score: { kind: 'cp', value: 0 }, lines: [] }).text).toBe('That is stalemate: the game ends in a draw.')
  })
})

describe('eigen fout vergelijken', () => {
  it('zet de zet uit de partij naast de betere zet', () => {
    const fen = '3rk3/8/8/8/8/8/8/3QK3 w - - 0 1'
    const c = compareMistake(fen, 'd1d8', 'd1d4', { before: cp(850), afterBest: cp(900, ['e8d8']), afterPlayed: cp(-850, ['d8d4', 'e1e2']) })
    expect(c.better.label).toBe('1. ♛︎xd8+')
    expect(c.better.note).toBe('+9.0')
    expect(c.better.marks[0]).toEqual({ from: 'd1', to: 'd8', color: 'green' })
    expect(c.played.text).toContain('wins a queen')
    expect(c.played.queen).toBe(true)
    expect(c.played.marks[0]).toEqual({ from: 'd8', to: 'd4', color: 'red' })
  })
})

describe('oordeel als tekst', () => {
  it('rekent vanuit jouw kant', () => {
    expect(evalText({ kind: 'cp', value: -120 }, 'b')).toBe('+1.2')
    expect(evalText({ kind: 'mate', value: -3 }, 'b')).toBe('you mate in 3')
    expect(evalText({ kind: 'cp', value: 0 }, 'w')).toBe('0.0')
  })
})

describe('waarom de oplossing werkt', () => {
  it('weet of de uitleg al zegt wat het oplevert; zo niet, dan hoort het oordeel van Stockfish erbij', () => {
    // Alleen een schaakje: dat zegt nog niet waarom het goed is.
    expect(solutionSteps('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', ['a1a8'])[0].proven).toBe(false)
    // Deze ruil wint maar een pion; dat staat niet in de tekst.
    expect(solutionSteps('8/8/1p6/k7/P7/1KR4r/8/8 b - - 27 64', ['h3c3', 'b3c3', 'a5a4', 'c3b2', 'a4b4'])[0].proven).toBe(false)
    expect(solutionSteps('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'])[0].proven).toBe(true)
    expect(solutionSteps('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8'])[0].proven).toBe(true)
  })
  it('legt de eerste zet uit met wat het oplevert, ook als de oplossing langer is', () => {
    const steps = solutionSteps('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'])
    expect(keyReason(steps)).toBe('♞︎c7+: Check, and the knight also attacks the rook on a8. In the end you win a rook.')
    setLang('nl')
    expect(keyReason(solutionSteps('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8']))).toMatch(/^♞︎c7\+: Schaak, .* Uiteindelijk win je een toren\.$/)
  })
  it('noemt bij één zet de zet niet nog eens, en wacht op Stockfish als er geen duidelijke reden is', () => {
    expect(keyReason(solutionSteps('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8']))).toBe('Checkmate!')
    expect(keyReason(solutionSteps('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', ['e2e4']))).toBeNull()
    expect(keyReason([])).toBeNull()
  })
})
