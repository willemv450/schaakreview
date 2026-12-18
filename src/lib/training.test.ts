import { describe, expect, it } from 'vitest'
import { checkGoal, ENDGAMES, flipFen, outcomeOf, startFen } from './endgames'
import { itemsOf, OPENINGS, parseLine } from './openings'
import { soundFor } from './sound'

describe('openingen', () => {
  const lines = OPENINGS.flatMap((o) => itemsOf(o).map(({ line: l }) => [o.name[1], l.name[1], o.side, l.moves] as const))
  it.each(lines)('%s: %s is speelbaar en eindigt met jouw zet', (_o, _l, side, text) => {
    const moves = parseLine(text)
    const mine = moves.filter((m) => m.before.split(' ')[1] === side)
    expect(moves.at(-1)).toBe(mine.at(-1))
    expect(mine.every((m) => m.note)).toBe(true)
    expect(moves.filter((m) => !mine.includes(m)).every((m) => !m.note)).toBe(true)
  })
  it('heeft openingen voor beide kleuren en unieke namen', () => {
    expect(new Set(OPENINGS.map((o) => o.side)).size).toBe(2)
    expect(new Set(OPENINGS.map((o) => o.id)).size).toBe(OPENINGS.length)
  })
})

describe('eindspelen', () => {
  it('spiegelt een stelling heen en terug', () => {
    expect(flipFen(ENDGAMES[0].fen)).toBe('rr4k1/8/8/8/4K3/8/8/8 b - - 0 1')
    for (const e of ENDGAMES) expect(flipFen(startFen(e, 'b'))).toBe(e.fen)
  })
  it('beoordeelt winstopdrachten', () => {
    const pos = '8/8/8/4k3/8/8/8/RR4K1 b - - 0 1'
    expect(checkGoal('mate', pos, false, 'loss', 1)).toBe('playing')
    expect(checkGoal('mate', pos, false, 'draw', 1)).toBe('failed')
    expect(checkGoal('promotion', pos, true, 'loss', 4)).toBe('done')
    expect(checkGoal('mate', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', false, 'draw', 9)).toBe('failed')
    expect(checkGoal('mate', '7k/6Q1/6K1/8/8/8/8/8 b - - 0 1', false, 'loss', 9)).toBe('done')
  })
  it('beoordeelt remise-opdrachten', () => {
    const pos = '8/8/8/4k3/4p3/8/8/4K3 b - - 0 1'
    expect(checkGoal('draw', pos, false, 'draw', 3)).toBe('playing')
    expect(checkGoal('draw', pos, false, 'draw', 12)).toBe('done')
    expect(checkGoal('draw', pos, false, 'win', 3)).toBe('failed')
  })
  it('leest de tablebase', () => expect(['win', 'cursed-win', 'draw', 'blessed-loss', 'loss'].map(outcomeOf)).toEqual(['win', 'draw', 'draw', 'draw', 'loss']))
})

it('kiest een geluid per zet', () => {
  expect(['e4', 'Nxe5', 'O-O', 'Bb5+', 'Qxf7#', 'a8=Q'].map(soundFor)).toEqual(['move', 'capture', 'castle', 'check', 'end', 'promote'])
})
