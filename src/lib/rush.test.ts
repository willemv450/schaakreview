import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { parseLibrary } from './puzzles'
import { answer, isOver, mergeRush, nextRush, RUSH_MS, rushClock, rushRating, STRIKES, startRun } from './rush'

const db = new Map<string, unknown>()
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => void db.set(k, structuredClone(v)), del: async (k: string) => void db.delete(k),
  entries: async () => [...db], update: async (k: string, f: (x: unknown) => unknown) => void db.set(k, structuredClone(f(structuredClone(db.get(k))))),
}))
import { exportBackup, getRush, importBackup, recordRush } from './store'

const P = { id: 'a', rating: 600, themes: ['fork'] }

describe('Puzzle Rush', () => {
  it('stopt na drie minuten, hoeveel fouten je ook maakt', () => {
    let run = startRun('rush', 1000)
    for (let i = 0; i < 5; i++) run = answer(run, P, false)
    expect(RUSH_MS).toBe(180_000)
    expect([isOver(run, 1000), isOver(run, 180_999), isOver(run, 181_000)]).toEqual([false, false, true])
    expect([rushClock(run, 1000), rushClock(run, 1001), rushClock(run, 175_500), rushClock(run, 999_999)]).toEqual(['3:00', '3:00', '0:06', '0:00'])
  })
  it('stopt bij Survival na drie fouten, en kent daar geen tijd', () => {
    let run = startRun('survival', 0)
    for (const ok of [true, false, true, false]) run = answer(run, P, ok)
    expect([isOver(run, 1e12), run.solved, run.wrong]).toEqual([false, 2, STRIKES - 1])
    run = answer(run, P, false)
    expect(isOver(run, 0)).toBe(true)
    expect(run.results.map((r) => r.ok)).toEqual([true, false, true, false, false])
  })
  it('begint makkelijk, wordt per goede puzzel moeilijker en geeft nooit twee keer dezelfde', () => {
    const library = parseLibrary(readFileSync('public/puzzles.csv', 'utf8')), used = new Set<string>()
    for (let solved = 0; solved < 60; solved++) {
      const p = nextRush(library, solved, used)
      expect(used.has(p.id)).toBe(false)
      expect(Math.abs(p.rating! - rushRating(solved))).toBeLessThan(80)
      used.add(p.id)
    }
    expect(rushRating(0)).toBeLessThanOrEqual(600)
    expect(rushRating(10)).toBeGreaterThan(rushRating(9))
    expect(rushRating(500)).toBeLessThanOrEqual(2300)
  })
})

describe('record', () => {
  beforeEach(() => db.clear())
  it('bewaart per soort alleen je beste score', async () => {
    expect(await getRush()).toEqual({})
    await recordRush('rush', 7, 100); await recordRush('rush', 5, 200); await recordRush('survival', 12, 300); await recordRush('rush', 7, 400)
    expect(await getRush()).toEqual({ rush: { best: 7, at: 100 }, survival: { best: 12, at: 300 } })
    await recordRush('survival', 0, 500)
    expect((await getRush()).survival!.best).toBe(12)
  })
  it('gaat mee in de back-up, en een oudere back-up verlaagt je record niet', async () => {
    await recordRush('rush', 7, 100)
    const old = await exportBackup()
    await recordRush('rush', 11, 200); await recordRush('survival', 3, 200)
    await importBackup(old)
    expect(await getRush()).toEqual({ rush: { best: 11, at: 200 }, survival: { best: 3, at: 200 } })
    db.clear()
    await importBackup(old)
    expect(await getRush()).toEqual({ rush: { best: 7, at: 100 } })
  })
  it('laat bij een back-up van vóór Puzzle Rush je record staan', async () => {
    await recordRush('rush', 4, 100)
    await importBackup(JSON.stringify({ app: 'schaaksite', version: 1, data: { puzzleStats: { rating: 1234 } } }))
    expect((await getRush()).rush!.best).toBe(4)
    expect(mergeRush({}, undefined)).toEqual({})
  })
})
