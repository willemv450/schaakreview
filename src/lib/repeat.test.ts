import { beforeEach, describe, expect, it, vi } from 'vitest'
import { chooseOpening, reason, type Known, type OpeningPart } from './daily'
import { itemsOf, OPENINGS } from './openings'
import { addDays, afterLine, dueLines, mergeRepeats, STEPS, whenBack } from './repeat'

const db = new Map<string, unknown>()
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => void db.set(k, structuredClone(v)), del: async (k: string) => void db.delete(k),
  entries: async () => [...db], update: async (k: string, f: (x: unknown) => unknown) => void db.set(k, structuredClone(f(structuredClone(db.get(k))))),
}))
import { exportBackup, finishLine, getDue, getPracticed, getTrainingProgress, importBackup } from './store'

const [o] = OPENINGS, A = `${o.id}:0`, B = `${o.id}:1`
const at = (day: number, hour = 12) => new Date(2026, 11, day, hour)

describe('herhaling van openingslijnen', () => {
  it('rekent met kalenderdagen, ook over maanden en de zomertijd heen', () => {
    expect([addDays('2026-12-31', 1), addDays('2027-03-27', 1), addDays('2027-03-28', 1), addDays('2026-12-20', 14)]).toEqual(['2027-01-01', '2027-03-28', '2027-03-29', '2027-01-03'])
  })
  it('laat een foutloze lijn terugkomen na 1, 3, 7 en 14 dagen, en is dan klaar', () => {
    expect(STEPS).toEqual([1, 3, 7, 14])
    let day = '2026-12-01', r = afterLine(undefined, true, day, 1)!
    const gaps: number[] = []
    while (r.due) { gaps.push((Date.parse(r.due) - Date.parse(day)) / 86_400_000); day = r.due; r = afterLine(r, true, day, 1)! }
    expect(gaps).toEqual([1, 3, 7, 14])
    expect(afterLine(r, true, '2027-06-01', 2)).toEqual(r)
  })
  it('schuift niet op als je te vroeg oefent, en begint bij een fout opnieuw bij 1 dag', () => {
    const r = afterLine(afterLine(undefined, true, '2026-12-01', 1), true, '2026-12-02', 2)!
    expect(r).toMatchObject({ step: 1, due: '2026-12-05' })
    expect(afterLine(r, true, '2026-12-03', 3)).toEqual(r)
    expect(afterLine(r, false, '2026-12-05', 4)).toMatchObject({ step: 0, due: '2026-12-06' })
    expect(afterLine(undefined, false, '2026-12-05', 4)).toBeUndefined()
  })
  it('toont wat vandaag aan de beurt is, het langst wachtende eerst, alleen voor jouw kleur', () => {
    const repeats = { [A]: { step: 1, due: '2026-12-20', at: 1 }, [B]: { step: 0, due: '2026-12-18', at: 1 }, 'carokann:0': { step: 0, due: '2026-12-21', at: 1 }, 'frans:0': { step: 2, due: '2026-12-19', at: 1 }, 'weg:0': { step: 0, due: '2026-12-01', at: 1 } }
    const input = { openings: {}, practiced: {}, repeats }
    expect(dueLines(input, 'both', '2026-12-20').map((d) => [d.key, d.days])).toEqual([[B, 1], ['frans:0', 7], [A, 3]])
    expect(dueLines(input, 'w', '2026-12-20').map((d) => d.key)).toEqual([B, A])
  })
  it('neemt lijnen mee die je al leerde voordat dit bestond', () => {
    const input = { openings: { [A]: 2, [B]: 1 }, practiced: { [A]: at(20).getTime() }, repeats: {} }
    expect(dueLines(input, 'both', '2026-12-20').map((d) => d.key)).toEqual([B])
    expect(dueLines(input, 'both', '2026-12-21').map((d) => d.key)).toEqual([A, B])
  })
})

describe('opslag van de herhaling', () => {
  beforeEach(() => db.clear())
  it('legt een uitgespeelde lijn vast met voortgang, datum en herhaling', async () => {
    await finishLine(A, false, at(1))
    expect([(await getTrainingProgress()).openings, db.get('openingReviews')]).toEqual([{}, undefined])
    expect(await getPracticed()).toEqual({ [A]: at(1).getTime() })
    expect(await finishLine(A, true, at(1))).toMatchObject({ step: 0, due: '2026-12-02' })
    expect((await getTrainingProgress()).openings).toEqual({ [A]: 1 })
    expect(await getDue('both', at(1))).toEqual([])
    expect((await getDue('both', at(2, 1))).map((d) => d.key)).toEqual([A])
    expect(await finishLine(A, true, at(2))).toMatchObject({ step: 1, due: '2026-12-05' })
  })
  it('zet een oudere geleerde lijn na een foutloze herhaling een stap verder', async () => {
    db.set('openingProgress', { [A]: 1 })
    expect(await finishLine(A, true, at(10))).toMatchObject({ step: 1, due: '2026-12-13' })
    db.set('openingProgress', { [B]: 1 })
    expect(await finishLine(B, false, at(10))).toMatchObject({ step: 0, due: '2026-12-11' })
  })
  it('gaat mee in de back-up; per lijn wint de nieuwste, en oude back-ups werken nog', async () => {
    await finishLine(A, true, at(1))
    const old = await exportBackup()
    await finishLine(A, true, at(2)); await finishLine(B, true, at(2))
    const now = structuredClone(db.get('openingReviews'))
    await importBackup(old)
    expect(db.get('openingReviews')).toEqual(now)
    await importBackup(JSON.stringify({ app: 'schaaksite', version: 1, data: { openingProgress: { [A]: 1 } } }))
    expect(db.get('openingReviews')).toEqual(now)
    db.clear()
    await importBackup(old)
    expect((await getDue('both', at(2))).map((d) => d.key)).toEqual([A])
    expect(mergeRepeats(undefined, {})).toEqual({})
  })
})

describe('herhaling in de training van vandaag', () => {
  const known: Known = { games: [], username: 'ik', side: 'both', summaries: {}, mistakes: {}, openings: {}, endgames: {}, lessons: {}, practiced: {}, themes: {} }
  it('gaat voor op een nieuwe variant, en zegt waarom', () => {
    const key = itemsOf(OPENINGS[3])[1].key
    const part = chooseOpening({ ...known, due: [{ key, opening: OPENINGS[3].id, days: 7 }] })
    expect(part).toEqual({ opening: OPENINGS[3].id, item: key, why: { again: 7 } })
    expect(reason({ kind: 'opening', ...part } as OpeningPart)).toContain('7 days')
    expect(chooseOpening({ ...known, due: [] }).why).toBeNull()
  })
})

describe('whenBack', () => {
  const at = (due: string) => whenBack({ step: 1, due, at: 1 }, '2026-12-30')
  it('zegt wanneer een lijn terugkomt, ook over de jaarwisseling', () => {
    expect(at('2026-12-31')).toBe('This line comes back tomorrow.')
    expect(at('2027-01-02')).toBe('This line comes back in 3 days.')
    expect(at('2027-01-13')).toBe('This line comes back in 14 days.')
  })
  it('zegt dat een lijn klaar is, en niets bij een lijn die nog niet geleerd is', () => {
    expect(at('')).toContain('finished')
    expect(whenBack(undefined, '2026-12-30')).toBe('')
  })
})
