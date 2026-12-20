import { describe, expect, it } from 'vitest'
import { FEW_PUZZLES, themeRows } from './stats'

describe('score per puzzelthema', () => {
  it('telt de laatste uitslagen per thema, zwakste eerst en thema’s met weinig puzzels achteraan', () => {
    expect(FEW_PUZZLES).toBe(5)
    expect(themeRows({ fork: '11110', pin: '00100', backRankMate: '1', mateIn1: '0111111111' })).toEqual([
      { theme: 'pin', played: 5, solved: 1, percent: 20 }, { theme: 'fork', played: 5, solved: 4, percent: 80 },
      { theme: 'mateIn1', played: 10, solved: 9, percent: 90 }, { theme: 'backRankMate', played: 1, solved: 1, percent: 100 },
    ])
  })
  it('slaat onbekende en lege thema’s over', () => expect(themeRows({ iets: '111', fork: '' })).toEqual([]))
})
