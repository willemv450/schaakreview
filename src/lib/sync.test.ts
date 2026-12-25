import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeCloud } from './cloud.fake'
import type { Session } from './daily'
import { createSet, type MistakeSet } from './mistakeSet'
import type { Puzzle } from './puzzles'
import type { GameReview } from './review'

/** Twee apparaten, elk met een eigen opslag. */
const box = vi.hoisted(() => ({ laptop: new Map<string, unknown>(), phone: new Map<string, unknown>(), now: 'laptop' as 'laptop' | 'phone' }))
vi.mock('idb-keyval', () => {
  const db = () => box[box.now]
  return {
    get: async (k: string) => structuredClone(db().get(k)), set: async (k: string, v: unknown) => { db().set(k, structuredClone(v)) }, del: async (k: string) => { db().delete(k) },
    entries: async () => [...db().entries()], update: async (k: string, f: (old: unknown) => unknown) => { db().set(k, structuredClone(f(structuredClone(db().get(k))))) },
  }
})
import { connect, getAccount, signIn, signOut, SignedOut, WrongLogin } from './cloud'
import { DEFAULT_SETTINGS, DEFAULT_STATS, exportBackup, getProgress, getReview, getSet, getSettings, getStats, getSummaries, getTrainingProgress, importBackup, recordMistake, recordProgress, recordPracticed, saveReview, saveSettings, saveStats } from './store'
import { mergeEntry, quiet, syncNow, syncOnce, syncProblem } from './sync'

const EMAIL = 'speler@example.com', USERS = { [EMAIL]: { password: 'geheim', uid: 'u1' }, 'ander@example.com': { password: 'x', uid: 'u2' } }
let cloud: ReturnType<typeof fakeCloud>
beforeEach(() => {
  box.laptop.clear(); box.phone.clear(); box.now = 'laptop'
  cloud = fakeCloud(USERS)
  vi.stubGlobal('fetch', cloud.handle)
})
const on = (device: 'laptop' | 'phone') => { box.now = device }
async function login(device: 'laptop' | 'phone') { on(device); await signIn(EMAIL, 'geheim') }
async function sync(device: 'laptop' | 'phone', mayPull?: () => boolean) { on(device); return syncOnce((await connect())!, { mayPull }) }
const both = async () => { await login('laptop'); await sync('laptop'); await login('phone'); await sync('phone') }

const zero = { w: {}, b: {} } as GameReview['counts']
const review = (gameId: string, createdAt = 1): GameReview => ({ version: 2, gameId, createdAt, start: { kind: 'cp', value: 0 }, moves: [], accuracy: { w: 80, b: 70 }, counts: zero })

describe('inloggen', () => {
  it('onthoudt je account, maar nooit je wachtwoord', async () => {
    await login('laptop')
    expect(await getAccount()).toMatchObject({ uid: 'u1', email: EMAIL })
    expect(JSON.stringify([...box.laptop])).not.toContain('geheim')
    expect(await exportBackup()).not.toContain('refresh-u1')
    expect(await exportBackup()).not.toContain(EMAIL)
  })
  it('weigert een verkeerd wachtwoord', async () => {
    await expect(signIn(EMAIL, 'fout')).rejects.toBeInstanceOf(WrongLogin)
    expect(await getAccount()).toBeUndefined()
  })
  it('laat je gegevens staan als je uitlogt', async () => {
    await saveReview(review('a'))
    await login('laptop')
    await sync('laptop')
    await signOut()
    expect(await connect()).toBeUndefined()
    expect(Object.keys(await getSummaries())).toEqual(['a'])
  })
  it('meldt het als je opnieuw moet inloggen', async () => {
    await login('laptop')
    box.laptop.set('account', { uid: 'u1', email: EMAIL, refreshToken: 'verlopen' })
    await expect(sync('laptop')).rejects.toBeInstanceOf(SignedOut)
  })
})

describe('gelijk houden', () => {
  it('zet alles van de laptop op de telefoon', async () => {
    await saveReview(review('a')); await saveReview(review('b'))
    await saveStats({ ...DEFAULT_STATS, rating: 1200, played: 30 })
    await saveSettings({ ...DEFAULT_SETTINGS, username: 'speler', language: 'nl', board: 'blue', sound: false })
    await both()
    expect(await getReview('b')).toEqual(review('b'))
    expect(Object.keys(await getSummaries()).sort()).toEqual(['a', 'b'])
    expect((await getStats()).rating).toBe(1200)
    // Geluid en bordkleur kies je per apparaat.
    expect(await getSettings()).toMatchObject({ username: 'speler', language: 'nl', board: 'green', sound: true })
  })
  it('voegt bij de eerste keer beide apparaten samen en wist niets', async () => {
    await saveReview(review('laptop')); await recordProgress('openingProgress', 'x'); await recordProgress('openingProgress', 'x')
    on('phone')
    await saveReview(review('phone')); await recordProgress('openingProgress', 'y')
    await both()
    await sync('laptop')
    for (const device of ['laptop', 'phone'] as const) {
      on(device)
      expect(Object.keys(await getSummaries()).sort()).toEqual(['laptop', 'phone'])
      expect((await getTrainingProgress()).openings).toEqual({ x: 2, y: 1 })
    }
  })
  it('telt oefeningen op die je op twee apparaten deed', async () => {
    await recordProgress('openingProgress', 'x')
    await both()
    await recordProgress('openingProgress', 'x')
    on('laptop'); await recordProgress('openingProgress', 'x')
    await sync('laptop'); await sync('phone'); await sync('laptop')
    expect((await getTrainingProgress()).openings).toEqual({ x: 3 })
    on('phone')
    expect((await getTrainingProgress()).openings).toEqual({ x: 3 })
  })
  it('stuurt niets als er niets veranderde', async () => {
    await saveReview(review('a')); await recordMistake('a:1', true); await recordPracticed('x', 5)
    await both()
    await sync('laptop')
    cloud.requests.length = 0
    expect(await sync('laptop')).toMatchObject({ pulled: 0, pushed: 0 })
    expect(await sync('phone')).toMatchObject({ pulled: 0, pushed: 0 })
    expect(cloud.requests.every((r) => r.startsWith('query'))).toBe(true)
  })
  it('haalt alleen op wat nieuw is', async () => {
    for (let i = 0; i < 45; i++) await saveReview(review(`g${i}`))
    await both()
    expect(Object.keys(await getSummaries())).toHaveLength(45)
    on('laptop'); await saveReview(review('nieuw'))
    await sync('laptop')
    cloud.requests.length = 0
    expect(await sync('phone')).toMatchObject({ pulled: 1 })
    expect(cloud.requests).toContain('read 1')
  })
  it('neemt een opnieuw gemaakte review over, maar zet nooit een oudere terug', async () => {
    await saveReview(review('a', 1))
    await both()
    await saveReview(review('a', 9))
    await sync('phone'); await sync('laptop')
    expect((await getReview('a'))?.createdAt).toBe(9)
    expect((await getSummaries()).a.createdAt).toBe(9)
  })
  it('bewaart wel, maar verandert niets op het scherm terwijl je bezig bent', async () => {
    await both()
    on('laptop'); await recordMistake('a:1', true)
    await sync('laptop')
    on('phone'); await saveReview(review('tel'))
    expect(await sync('phone', () => false)).toMatchObject({ pulled: 0, pushed: 1 })
    expect(await getProgress()).toEqual({})
    expect(await sync('phone')).toMatchObject({ pulled: 1 })
    expect(Object.keys(await getProgress())).toEqual(['a:1'])
  })
  it('overschrijft niets van een ander apparaat terwijl je bezig bent', async () => {
    await both()
    on('laptop'); await recordMistake('a:1', true); await sync('laptop')
    on('phone'); await recordMistake('b:2', false)
    await sync('phone', () => false)
    expect(Object.keys(cloud.data().mistakeProgress)).toEqual(['a:1'])
    await sync('phone')
    expect(Object.keys(cloud.data().mistakeProgress).sort()).toEqual(['a:1', 'b:2'])
  })
  it('werkt zonder internet door en haalt het later in', async () => {
    await both()
    cloud.offline(true)
    on('phone'); await recordMistake('a:1', true)
    await expect(sync('phone')).rejects.toThrow()
    cloud.offline(false)
    await sync('phone')
    expect(Object.keys(cloud.data().mistakeProgress)).toEqual(['a:1'])
  })
  it('neemt een teruggezette back-up mee', async () => {
    await saveReview(review('oud'))
    const file = await exportBackup()
    box.laptop.clear()
    await both()
    on('laptop'); await importBackup(file)
    await sync('laptop'); await sync('phone')
    expect(Object.keys(await getSummaries())).toEqual(['oud'])
  })
  it('laat gegevens van een ander account met rust', async () => {
    await saveReview(review('a'))
    await login('laptop'); await sync('laptop')
    on('phone'); await signIn('ander@example.com', 'x'); await sync('phone')
    expect(await getSummaries()).toEqual({})
  })
  it('slaat online gegevens over die niet kloppen', async () => {
    await both()
    const [name] = [...cloud.docs.keys(), 'projects/p/databases/(default)/documents/users/u1/data/x']
    const at = '2026-12-25T13:00:00.000Z', root = name.split('/data/')[0]
    cloud.docs.set(`${root}/data/review:kapot`, { json: '{"moves":3}', at, time: at })
    cloud.docs.set(`${root}/data/backupAt`, { json: '5', at, time: at })
    cloud.docs.set(`${root}/data/puzzleRush`, { json: 'geen json', at, time: at })
    expect(await sync('phone')).toMatchObject({ pulled: 0 })
    expect([...box.phone.keys()].filter((k) => k !== 'account' && k !== 'cloudState')).toEqual([])
  })
})

describe('vanzelf bijwerken', () => {
  it('verandert alleen iets op pagina\u2019s waar je niet midden in iets zit', () => {
    for (const route of [[''], ['games'], ['training', 'today'], ['lessons']]) expect(quiet(route), String(route)).toBe(true)
    for (const route of [['game', '1'], ['puzzles', 'level'], ['training', 'today', '4'], ['lessons', 'basis', 'x'], ['settings'], ['insights']]) expect(quiet(route), String(route)).toBe(false)
  })
  it('doet niets zonder account', async () => {
    expect(await syncNow()).toBeUndefined()
    expect(cloud.requests).toEqual([])
  })
  it('werkt om de beurt, en onthoudt wat er misging tot het weer lukt', async () => {
    await login('laptop')
    await saveReview(review('a'))
    const [one, two] = await Promise.all([syncNow(), syncNow()])
    expect([one?.pushed, two?.pushed]).toEqual([1, 0])
    cloud.offline(true)
    await expect(syncNow()).rejects.toThrow()
    expect(syncProblem()).toBeInstanceOf(TypeError)
    cloud.offline(false)
    await syncNow()
    expect(syncProblem()).toBeUndefined()
  })
})

describe('samenvoegen als beide apparaten iets veranderden', () => {
  it('houdt bij puzzels de stand met de meeste puzzels, en je beste reeks', () => {
    const a = { ...DEFAULT_STATS, rating: 1300, played: 50, bestStreak: 6 }, b = { ...DEFAULT_STATS, rating: 1100, played: 20, bestStreak: 9 }
    expect(mergeEntry('puzzleStats', a, b)).toEqual({ ...a, bestStreak: 9 })
    expect(mergeEntry('puzzleStats', b, a)).toEqual({ ...a, bestStreak: 9 })
  })
  it('neemt per fout de laatste poging, per les het laatste en de beste score, en alle dagen', () => {
    expect(mergeEntry('mistakeProgress', { x: { tries: 1, lastAt: 1 } }, { x: { tries: 2, lastAt: 5, solvedAt: 5 }, y: { tries: 1, lastAt: 2 } })).toEqual({ x: { tries: 2, lastAt: 5, solvedAt: 5 }, y: { tries: 1, lastAt: 2 } })
    expect(mergeEntry('lessonProgress', { l: { score: 5, doneAt: 1 } }, { l: { score: 3, doneAt: 8 } })).toEqual({ l: { score: 5, doneAt: 8 } })
    expect(mergeEntry('trainingDays', { a: 1, b: 7 }, { b: 3, c: 4 })).toEqual({ a: 1, b: 3, c: 4 })
    expect(mergeEntry('practicedAt', { a: 1, b: 7 }, { b: 3, c: 4 })).toEqual({ a: 1, b: 7, c: 4 })
  })
  it('houdt per thema de langste rij uitslagen', () => {
    expect(mergeEntry('themeStats', { fork: '101', pin: '1' }, { fork: '10', pin: '011' })).toEqual({ fork: '101', pin: '011' })
  })
  it('neemt per instelling wat je hier veranderde, en verder wat online staat', () => {
    const base = { username: 'a', language: 'en', depth: 'snel' }
    expect(mergeEntry('settings', { ...base, language: 'nl' }, { ...base, depth: 'diep' }, base)).toEqual({ username: 'a', language: 'nl', depth: 'diep' })
    expect(mergeEntry('settings', { ...base, username: 'a' }, { ...base, username: '' })).toEqual(base)
  })

  const session = (day: string, createdAt: number, results: boolean[]) => ({ v: 2, day, createdAt, parts: [
    { kind: 'set', round: 0, puzzles: [1, 2, 3], results, why: { size: 20 } }, { kind: 'theme', theme: 'fork', puzzles: [1], results: [], why: null },
    { kind: 'opening', opening: 'o', item: 'i', why: null }, { kind: 'lesson', type: 'lesson', id: 'l', why: null },
  ] }) as unknown as Session
  it('gooit een begonnen training niet weg voor een verse', () => {
    const busy = session('2026-12-25', 1, [true]), fresh = session('2026-12-25', 9, [])
    expect(mergeEntry('trainingSession', fresh, busy)).toEqual(busy)
    expect(mergeEntry('trainingSession', busy, fresh)).toEqual(busy)
  })
  it('neemt van twee begonnen trainingen de verste, en anders die van de laatste dag', () => {
    const far = session('2026-12-25', 1, [true, false]), near = session('2026-12-25', 1, [true]), next = session('2026-12-26', 2, [true])
    expect(mergeEntry('trainingSession', near, far)).toEqual(far)
    expect(mergeEntry('trainingSession', far, next)).toEqual(next)
  })

  const items = [...Array(20)].map((_, i) => ({ id: `p${i}` }) as Puzzle), set = createSet(items, 1)
  const answered = (ids: string[], at: number): MistakeSet => ({ ...set, at, rounds: [{ ...set.rounds[0], answers: Object.fromEntries(ids.map((id) => [id, { ok: true, ms: 1 }])) }] })
  it('telt antwoorden op dezelfde set bij elkaar op', () => {
    const merged = mergeEntry('mistakeSet', answered(['p1', 'p2'], 5), answered(['p2', 'p3'], 9)) as MistakeSet
    expect(Object.keys(merged.rounds[0].answers).sort()).toEqual(['p1', 'p2', 'p3'])
    expect(merged.at).toBe(9)
  })
  it('zet de volgende ronde klaar als de ronde door samenvoegen vol is', () => {
    const ids = items.map((p) => p.id), merged = mergeEntry('mistakeSet', answered(ids.slice(0, 12), 5), answered(ids.slice(8), 9)) as MistakeSet
    expect(merged.rounds).toHaveLength(2)
    expect(merged.rounds[1].answers).toEqual({})
    expect([...merged.rounds[1].order].sort()).toEqual([...ids].sort())
  })
  it('houdt van twee verschillende sets de laatst gebruikte', async () => {
    const other = { ...createSet(items, 3), at: 4 }
    expect(mergeEntry('mistakeSet', answered(['p1'], 9), other)).toEqual(answered(['p1'], 9))
    expect(await getSet()).toBeUndefined()
  })
})
