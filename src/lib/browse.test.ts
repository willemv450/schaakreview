import { describe, expect, it } from 'vitest'
import { browseTo, canMove, keyTarget } from './browse'

describe('bladeren door een puzzel', () => {
  it('blijft binnen de stellingen en komt aan het eind weer bij de actuele stelling', () => {
    expect(browseTo(-3, 4)).toBe(0)
    expect(browseTo(1, 4)).toBe(1)
    expect(browseTo(3, 4)).toBeNull()
    expect(browseTo(9, 4)).toBeNull()
  })
  it('volgt de pijltjestoetsen, Home en End', () => {
    expect(keyTarget('ArrowLeft', 3, 4)).toBe(2)
    expect(keyTarget('ArrowRight', 1, 4)).toBe(2)
    expect(keyTarget('Home', 2, 4)).toBe(0)
    expect(keyTarget('End', 0, 4)).toBe(3)
    expect(keyTarget('a', 0, 4)).toBeUndefined()
  })
  it('laat alleen zetten in de actuele stelling als de puzzel wacht', () => {
    expect(canMove(null, 'solve')).toBe(true)
    expect(canMove(1, 'solve')).toBe(false)
    expect(canMove(null, 'wrong')).toBe(false)
    expect(canMove(null, 'done')).toBe(false)
  })
  it('loopt van de eerste stelling stap voor stap terug naar de actuele', () => {
    let view: number | null = browseTo(0, 3)
    const seen: (number | null)[] = [view]
    while (view !== null) { view = browseTo(keyTarget('ArrowRight', view, 3)!, 3); seen.push(view) }
    expect(seen).toEqual([0, 1, null])
  })
})
