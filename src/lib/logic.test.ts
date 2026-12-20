import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { classify, gameAccuracy, LABELS, scoreText, whiteWin, type ClassifyInput, type PositionEval, type Score } from './analysis'
import { engineCount } from './engine'
import { explain, prettySan, reviewSay } from './explain'
import { setLang } from './i18n'
import { buildReview, terminalScore } from './review'
import { biggestWin, isObvious, isSacrifice } from './tactics'

const cp = (value: number): Score => ({ kind: 'cp', value })
const base: ClassifyInput = { isBest: false, bestWin: 60, playedWin: 60, secondWin: 58, opponentLoss: 0, isSacrifice: false, isObvious: false }
const move = (fen: string, san: string) => new Chess(fen).move(san)

describe('winstkans', () => {
  it('is symmetrisch en kent mat', () => {
    expect(whiteWin(cp(0))).toBe(50)
    expect(whiteWin(cp(300)) + whiteWin(cp(-300))).toBeCloseTo(100)
    expect(whiteWin({ kind: 'mate', value: -3 })).toBe(0)
    expect(whiteWin({ kind: 'mate', value: 0, winner: 'w' })).toBe(100)
  })
  it('toont scores', () => {
    expect([cp(130), cp(-50), cp(0)].map(scoreText)).toEqual(['+1.3', '-0.5', '0.0'])
    expect(scoreText({ kind: 'mate', value: -2 })).toBe('-M2')
  })
})

describe('engines', () => {
  it('houdt de laptop op zes en een telefoon op twee', () => {
    expect([12, 8, 4, 2, 0].map((c) => engineCount(c, false))).toEqual([6, 6, 2, 1, 1])
    expect([12, 6, 4, 2, 0].map((c) => engineCount(c, true))).toEqual([2, 2, 2, 1, 1])
  })
})

describe('labels', () => {
  it.each([[58, 'good'], [55, 'inaccuracy'], [50, 'mistake'], [40, 'blunder']])('winstkans 60 naar %i is %s', (playedWin, label) => {
    expect(classify({ ...base, playedWin: playedWin as number })).toBe(label)
  })
  it('great: enige goede zet, maar niet bij terugslaan of een gedwongen zet', () => {
    const only = { ...base, isBest: true, secondWin: 40 }
    expect(classify(only)).toBe('great')
    expect(classify({ ...only, isObvious: true })).toBe('best')
    expect(classify({ ...only, secondWin: undefined })).toBe('best')
  })
  it('brilliant: kloppend offer, niet als je al gewonnen stond', () => {
    const sac = { ...base, isBest: true, isSacrifice: true }
    expect(classify(sac)).toBe('brilliant')
    expect(classify({ ...sac, bestWin: 99, playedWin: 99, secondWin: 98 })).toBe('best')
    expect(classify({ ...sac, isBest: false, playedWin: 45 })).toBe('mistake')
  })
  it('gemiste kans: fout van de tegenstander teruggegeven', () => {
    expect(classify({ ...base, bestWin: 80, playedWin: 50, opponentLoss: 30 })).toBe('miss')
    expect(classify({ ...base, bestWin: 80, playedWin: 10, opponentLoss: 30 })).toBe('blunder')
  })
})

describe('accuraatheid', () => {
  it('is 100 zonder verlies en lager voor wie blundert', () => {
    expect(gameAccuracy([50, 50, 50, 50, 50]).w).toBeCloseTo(100)
    const a = gameAccuracy([50, 20, 20, 20, 20])
    expect(a.w!).toBeLessThan(75)
    expect(a.b!).toBeCloseTo(100)
  })
  it('geeft niets bij een partij zonder zetten', () => expect(gameAccuracy([50])).toEqual({ w: null, b: null }))
})

describe('tactiek', () => {
  it('ziet een ongedekt paard, maar geen gedekt paard tegen een toren', () => {
    expect(biggestWin('4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1')?.move.san).toBe('Rxd5')
    expect(biggestWin('4k3/8/4p3/3n4/8/8/8/3RK3 w - - 0 1')).toBeNull()
  })
  it('herkent het klassieke loperoffer op h7', () => {
    const fen = 'rnbq1rk1/ppp1bppp/4p3/3pP3/3P4/3B1N2/PPP2PPP/RNBQK2R w KQ - 0 1'
    expect(isSacrifice(move(fen, 'Bxh7+'))).toBe(true)
    expect(isSacrifice(move(fen, 'O-O'))).toBe(false)
  })
  it('noemt een gelijke ruil geen offer', () => {
    expect(isSacrifice(move('3qk3/8/8/8/8/8/8/3QK3 w - - 0 1', 'Qxd8+'))).toBe(false)
  })
  it('vindt gratis materiaal pakken vanzelfsprekend', () => {
    expect(isObvious(move('4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1', 'Rxd5'))).toBe(true)
  })
})

describe('review', () => {
  const evalOf = (score: Score, best = '', second?: Score): PositionEval =>
    ({ score, lines: best ? [{ uci: best, pv: [best], score }, ...(second ? [{ uci: 'a2a3', pv: [], score: second }] : [])] : [] })

  it('verwerkt gekkenmat: blunder, uitleg en mat', () => {
    const c = new Chess()
    for (const s of ['f3', 'e5', 'g4', 'Qh4#']) c.move(s)
    const mate: Score = { kind: 'mate', value: 0, winner: 'b' }
    expect(terminalScore(c)).toEqual(mate)
    const r = buildReview('x', c.history({ verbose: true }), [
      evalOf(cp(30), 'e2e4', cp(25)), evalOf(cp(-40), 'e7e5', cp(-30)), evalOf(cp(-50), 'd2d4', cp(-60)),
      evalOf({ kind: 'mate', value: -1 }, 'd8h4', cp(-100)), evalOf(mate),
    ])
    expect(r.moves[2].label).toBe('blunder')
    expect(explain(r.moves[2], true)).toBe('Now your opponent can mate in 1. You should have played d4.')
    expect(explain(r.moves[2], false)).toBe('Now you can mate in 1. Your opponent should have played d4.')
    expect(r.moves[3].label).toBe('great')
    expect([explain(r.moves[3], false), explain(r.moves[3], true)]).toEqual(['Checkmate: your opponent wins.', 'You give checkmate!'])
    setLang('nl')
    expect(explain(r.moves[2], true)).toBe('Nu kan je tegenstander mat geven in 1. Jij had d4 moeten spelen.')
    expect(explain(r.moves[2], false)).toBe('Nu kun je mat geven in 1. Je tegenstander had d4 moeten spelen.')
    expect(explain(r.moves[3], false)).toBe('Schaakmat: je tegenstander wint.')
    setLang('en')
    expect(r.accuracy.b!).toBeGreaterThan(r.accuracy.w!)
  })
  it('noemt een stuk alleen gewonnen als het geen ruil is', () => {
    const text = (fen: string, san: string) => {
      const c = new Chess(fen)
      c.move(san)
      const r = buildReview('x', c.history({ verbose: true }), [evalOf(cp(200), 'e1f1', cp(190)), evalOf(cp(-200), 'a7a6')])
      return explain(r.moves[0], true)
    }
    expect(text('4k3/p5p1/5n2/8/7B/8/8/4K3 w - - 0 1', 'Bxf6')).toContain('winning chance')
    expect(text('4k3/p5p1/8/8/7B/8/8/4K3 w - - 0 1', 'Bf6')).toContain('win the bishop on f6')
    setLang('nl')
    expect(text('4k3/p5p1/5n2/8/7B/8/8/4K3 w - - 0 1', 'Bxf6')).toContain('winstkans')
    expect(text('4k3/p5p1/8/8/7B/8/8/4K3 w - - 0 1', 'Bf6')).toContain('de loper op f6 winnen')
    setLang('en')
  })
  it('laat Tyrone bij een fout in twee zinnen zeggen wat misging en wat beter was, met pijlen', () => {
    const c = new Chess('4k3/p5p1/8/8/7B/8/8/4K3 w - - 0 1')
    c.move('Bf6')
    const r = buildReview('x', c.history({ verbose: true }), [evalOf(cp(200), 'e1f1', cp(190)), evalOf(cp(-200), 'a7a6')])
    const said = reviewSay(r.moves[0], true)
    expect(said.text).toBe('Now your opponent can win the bishop on f6 with gxf6. You should have played ♚︎f1.')
    expect(said.text.split(/[.!?] /).length).toBeLessThanOrEqual(2)
    expect(said.note).toMatch(/^Your winning chance \d+% → \d+%$/)
    expect(said.marks).toEqual([{ from: 'g7', to: 'f6', color: 'red' }, { from: 'f6', color: 'red' }, { from: 'e1', to: 'f1', color: 'green' }])
    expect(said.queen).toBe(false)
    setLang('nl')
    expect(reviewSay(r.moves[0], true).text).toBe('Nu kan je tegenstander de loper op f6 winnen met gxf6. Jij had ♚︎f1 moeten spelen.')
    setLang('en')
  })
  it('zegt bij een zet van je tegenstander altijd dat het over je tegenstander gaat', () => {
    const c = new Chess('4k3/p5p1/8/8/7B/8/8/4K3 w - - 0 1')
    c.move('Bf6')
    const m = buildReview('x', c.history({ verbose: true }), [evalOf(cp(200), 'e1f1', cp(190)), evalOf(cp(-200), 'a7a6')]).moves[0]
    const said = reviewSay(m, false)
    expect(said.text).toBe('Now you can win the bishop on f6 with gxf6. Your opponent should have played ♚︎f1.')
    expect(said.note).toMatch(/^Your opponent’s winning chance \d+% → \d+%$/)
    for (const label of LABELS) {
      expect([label, /[Yy]our opponent|opponent’s/.test(reviewSay({ ...m, label }, false).text)]).toEqual([label, true])
      expect([label, / was (better|slightly)/.test(reviewSay({ ...m, label }, false).text)]).toEqual([label, false])
    }
    setLang('nl')
    for (const label of LABELS) expect([label, /[Jj]e tegenstander/.test(reviewSay({ ...m, label }, false).text)]).toEqual([label, true])
    setLang('en')
  })
  it('ziet pat als gelijkspel', () => {
    expect(terminalScore(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toEqual(cp(0))
    expect(terminalScore(new Chess())).toBeNull()
  })
  it('schrijft stukken als symbolen', () => expect(prettySan('Nxd5+')).toBe('♞︎xd5+'))
})
