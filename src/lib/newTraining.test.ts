import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Game } from './chesscom'
import { addPuzzle, alsoDone, complete, createSession, explain, finishPart, needsNew, partDone, partName, partText, playWon, reason, started, usable, type Known, type LessonPart, type Part, type Session, type SetPart, type ThemePart } from './daily'
import { ENDGAMES } from './endgames'
import type { FinishPart } from './finish'
import { setLang, type Lang } from './i18n'
import { LESSONS } from './lessons'
import { chooseSet, createSet, type MistakeSet } from './mistakeSet'
import type { Puzzle } from './puzzles'
import type { GameReview } from './review'

const db = vi.hoisted(() => new Map<string, unknown>())
vi.mock('idb-keyval', () => ({
  get: async (k: string) => structuredClone(db.get(k)), set: async (k: string, v: unknown) => { db.set(k, structuredClone(v)) }, del: async (k: string) => { db.delete(k) },
  entries: async () => [...db.entries()], update: async (k: string, f: (old: unknown) => unknown) => { db.set(k, structuredClone(f(structuredClone(db.get(k))))) },
}))
import { currentSet, DEFAULT_STATS, endWon, exportBackup, getDaily, getSet, getWon, importBackup, recordSet, saveLesson, saveSession, updateSession, type Mistake, type Summary } from './store'

beforeEach(() => db.clear())
afterEach(() => setLang('en'))

const NOW = new Date(2026, 11, 25, 12), TODAY = '2026-12-25', DAY = 86_400_000
const SQUARES = [...'abcdef'].flatMap((f) => [2, 3, 4, 5].map((r) => `${f}${r}`))
const fenOf = (sq: string) => { const rows = Array.from({ length: 8 }, () => Array(8).fill('1')); rows[8 - +sq[1]]['abcdefgh'.indexOf(sq[0])] = 'K'; rows[0][7] = 'k'; return `${rows.map((x) => x.join('').replace(/1+/g, (m) => String(m.length))).join('/')} w - - 0 1` }
const game = (id: string): Game => ({ id, url: '', pgn: '', endTime: NOW.getTime() - 1000, timeClass: 'rapid', timeControl: '600', rated: true, opening: 'Undefined', white: { name: 'ik', rating: 1, result: 'timeout' }, black: { name: 'Ander', rating: 1, result: 'win' } })
const wrong = (i: number, loss = 60 - i): Mistake => ({ ply: (i % 2) * 2, color: 'w', played: 'a1a2', label: 'blunder', loss, fen: fenOf(SQUARES[i]), best: `${SQUARES[i]}${SQUARES[i][0]}${+SQUARES[i][1] + 1}` })
const summary = (mistakes: Mistake[]): Summary => ({ createdAt: 1, accuracy: { w: 70, b: 70 }, counts: { w: {}, b: {} }, mistakes } as unknown as Summary)
/** Twee fouten per partij. */
const reviewed = (mistakes: number) => {
  const games = Array.from({ length: Math.ceil(mistakes / 2) }, (_, g) => game(`g${g}`))
  return { games, summaries: Object.fromEntries(games.map((g, i) => [g.id, summary([wrong(i * 2), ...(i * 2 + 1 < mistakes ? [wrong(i * 2 + 1)] : [])])])) }
}
const known = (o: Partial<Known> = {}): Known => ({ games: [], username: 'ik', side: 'both', summaries: {}, mistakes: {}, openings: {}, endgames: {}, lessons: {}, practiced: {}, themes: {}, ...o })
const take = async (theme: string, stats: { seen: string[] }): Promise<Puzzle> => ({ id: `${theme}-${stats.seen.length}`, fen: fenOf('a2'), solution: ['a2a3'], themes: [theme], source: { text: ['a', 'b'], href: '', external: true } })
const make = (k = known(), now = NOW, old?: Session) => createSession(k, DEFAULT_STATS, take, now, old)

const won: FinishPart = { kind: 'finish', game: 'g0', ply: 6, fen: '4k3/8/8/8/8/8/8/R2QK3 w - - 0 1', me: 'w', score: { kind: 'cp', value: 420 }, opponent: 'Ander', date: NOW.getTime(), result: 'loss', how: 'timeout', why: {}, ucis: [], judged: [], helped: false }
const k20 = reviewed(24)
const set = (): MistakeSet => createSet(chooseSet(known(k20), {}, []), 1)
const full = (old?: Session, more: Partial<Known> = {}) => make(known({ ...k20, set: set(), won, ...more }), NOW, old)
const kinds = (s: Session) => s.parts.map((p) => p.kind)
const allButFinish = (s: Session) => { for (let i = 0; i < 5; i++) s = addPuzzle('theme', true)(addPuzzle('set', true)(addPuzzle('mistakes', true)(s))); return finishPart('opening', 1)(s) }
const finishAll = (s: Session) => finishPart('lesson', 2)(finishPart('finish', 2)(allButFinish(s)))
/** Alle lessen en eindspelen gedaan; de les met het laagste getal het langst geleden. */
const allLessons: Partial<Known> = { lessons: Object.fromEntries(LESSONS.map((l, i) => [l.id, { doneAt: i + 10 }])), endgames: Object.fromEntries(ENDGAMES.map((e) => [e.id, 1])), practiced: Object.fromEntries(ENDGAMES.map((e, i) => [`endgame:${e.id}`, i + 1000])) }

describe('de nieuwe training', () => {
  it('heeft mijn set, puzzels, opening en maak het af', async () => {
    const s = await full()
    expect(kinds(s)).toEqual(['set', 'theme', 'opening', 'finish'])
    expect([(s.parts[0] as SetPart).puzzles.length, (s.parts[1] as ThemePart).puzzles.length]).toEqual([5, 5])
    expect([usable(s), s.v]).toEqual([true, 3])
  })
  it('wisselt puzzels en les om en om af, per afgeronde training', async () => {
    const seen: string[] = []
    let s: Session | undefined
    for (let i = 0; i < 4; i++) { s = await full(s); seen.push(s.parts[1].kind); expect(usable(s)).toBe(true); s = finishAll(s); expect(complete(s)).toBe(true) }
    expect(seen).toEqual(['theme', 'lesson', 'theme', 'lesson'])
  })
  it('slaat een les niet over als je een training niet afmaakt', async () => {
    const lesson = await full(finishAll(await full()))
    expect((await full(lesson)).parts[1].kind).toBe('lesson')
    expect((await full(allButFinish(lesson))).parts[1].kind).toBe('lesson')
    expect((await full(allButFinish(await full()))).parts[1].kind).toBe('theme')
  })
  it('geeft altijd puzzels als alle lessen en eindspelen gedaan zijn', async () => {
    const after = finishAll(await full())
    expect((await full(after, allLessons)).parts[1].kind).toBe('theme')
    const [first] = ENDGAMES
    expect((await full(after, { ...allLessons, endgames: {}, practiced: Object.fromEntries(Object.entries(allLessons.practiced!).filter(([k]) => k !== `endgame:${first.id}`)) })).parts[1]).toMatchObject({ kind: 'lesson', type: 'play', id: first.id })
  })
  it('geeft zonder gewonnen stelling ook wat niet aan de beurt is, en zonder set je eigen fouten', async () => {
    const s = await make(known(reviewed(4)))
    expect(kinds(s)).toEqual(['mistakes', 'theme', 'opening', 'lesson'])
    const next = await make(known(reviewed(4)), NOW, finishAll(s))
    expect(kinds(next)).toEqual(['mistakes', 'lesson', 'opening', 'theme'])
    expect((next.parts[3] as ThemePart).puzzles).toHaveLength(5)
    expect([usable(next), complete(finishAll(next))]).toEqual([true, true])
  })
  it('geeft zonder gewonnen stelling de les van het langst geleden als alles gedaan is', async () => {
    const s = await full(finishAll(await full()), { ...allLessons, won: undefined })
    expect(kinds(s)).toEqual(['set', 'theme', 'opening', 'lesson'])
    const [offered] = [s.parts[3] as LessonPart]
    expect(allLessons.lessons![offered.id].doneAt).toBe(Math.min(...LESSONS.filter((l) => l.category !== 'tempo').map((l) => allLessons.lessons![l.id].doneAt!)))
  })
  it('onthoudt over een les heen welk puzzelthema je de vorige keer deed', async () => {
    const themes = { fork: '00000', pin: '10000', sacrifice: '11111' }
    const one = await full(undefined, { themes }), two = await full(finishAll(one), { themes }), three = await full(finishAll(two), { themes })
    expect([(one.parts[1] as ThemePart).theme, two.parts[1].kind, (three.parts[1] as ThemePart).theme]).toEqual(['fork', 'lesson', 'pin'])
  })
  it('is begonnen zodra je een zet deed in je gewonnen stelling', async () => {
    const s = playWon({ ucis: ['d1d7'], judged: [], helped: false })(await full())
    expect([started(s), partDone(s.parts[3]), needsNew(s, {}, '2026-12-26')]).toEqual([true, false, false])
  })
  it('zet een les van de lessenpagina meteen op klaar, waar hij ook staat', async () => {
    for (const s of [await full(finishAll(await full())), await make(known(reviewed(4)))]) {
      const at = s.parts.findIndex((p) => p.kind === 'lesson')
      expect((alsoDone((s.parts[at] as LessonPart).id, 7, TODAY)(s).parts[at] as LessonPart).doneAt).toBe(7)
    }
  })
  it.each(['en', 'nl'] as Lang[])('legt elk onderdeel uit (%s)', async (lang) => {
    setLang(lang)
    const s = await full(), again: Part = { ...won, why: { again: 7 } }, lesson = await full(finishAll(s))
    expect(explain(lesson)).toContain('Ander')
    for (const p of [...s.parts, ...lesson.parts, again]) expect([partName(p), partText(p), reason(p) ?? ''].join(' ')).not.toMatch(/undefined|null|NaN/)
    expect(partText(s.parts[0])).toMatch(lang === 'nl' ? /Ronde 1 van 4/ : /Round 1 of 4/)
    expect(partText(won)).toMatch(lang === 'nl' ? /^Tegen Ander \(25 dec 2026\) stond je \+4,2\. Het werd verlies/ : /^Against Ander \(25 Dec 2026\) you were \+4\.2\. It ended in a loss/)
    expect(partText(won)).toContain(lang === 'nl' ? '+4,2' : '+4.2')
    expect(partText(won)).toContain(lang === 'nl' ? 'tijd op' : 'timeout')
    expect(reason(again)).toContain('7')
    expect(explain(s)).toContain('Ander')
  })
})

describe('een training van vóór deze versie', () => {
  const old = async (): Promise<Session> => ({ ...await make(known(reviewed(4))), v: 1 })
  it('maak je af zoals hij was', async () => {
    let s = addPuzzle('theme', true)(await old())
    expect([usable(s), needsNew(s, {}, TODAY), needsNew(s, {}, '2026-12-26')]).toEqual([true, false, false])
    s = finishPart('lesson', 2)(allButFinish(s))
    expect(complete(s)).toBe(true)
  })
  it('maakt plaats voor een nieuwe als je er nog niet aan begon', async () => {
    for (const s of [await old(), await second()]) {
      expect(needsNew(s, {}, TODAY)).toBe(true)
      expect(needsNew(s, { [TODAY]: 1 }, TODAY)).toBe(false)
    }
  })
  /** De versie van 25 december 2026: altijd puzzels, met de les als extra eronder. */
  const second = async (): Promise<Session> => ({ ...await full(), v: 2, extra: { kind: 'lesson', type: 'lesson', id: LESSONS[0].id, why: null } } as Session)
  it('maak je met de les als extra ook gewoon af, en daarna volgt een les', async () => {
    const s = addPuzzle('theme', true)(await second())
    expect([usable(s), needsNew(s, {}, TODAY), complete(finishAll(s))]).toEqual([true, false, true])
    expect((await full(finishAll(s))).parts[1].kind).toBe('lesson')
  })
})

describe('de set bewaren', () => {
  const none = async () => undefined
  it('blijft gelijk tot hij klaar is, ook na nieuwe reviews', async () => {
    const first = (await currentSet(known(k20), 5, none))!
    expect(first.items).toHaveLength(20)
    const more = { games: [game('nieuw'), ...k20.games], summaries: { ...k20.summaries, nieuw: summary([wrong(2, 99)]) } }
    expect(await currentSet(known(more), 6, none)).toEqual(first)
  })
  it('komt er niet met minder dan 5 geschikte fouten', async () => {
    expect(await currentSet(known(reviewed(4)), 5, none)).toBeUndefined()
    expect(await getSet()).toBeUndefined()
    expect((await currentSet(known(reviewed(5)), 5, none))!.items).toHaveLength(5)
  })
  it('zoekt de winstkans vooraf op in de review', async () => {
    const k = reviewed(6)
    k.summaries.g0 = summary([wrong(0, 12), wrong(1, 12)])
    const read = async (id: string) => (id === 'g0' ? { moves: [{ color: 'w', scoreBefore: { kind: 'cp', value: -600 } }, {}, { color: 'w', scoreBefore: { kind: 'cp', value: 0 } }] } as unknown as GameReview : undefined)
    expect((await currentSet(known(k), 5, read))!.items.map((p) => p.id)).not.toContain('g0:0')
    expect((await getSet())!.items.map((p) => p.id)).toContain('g0:2')
  })
  it('bewaart antwoorden, en maakt na vier rondes een nieuwe set met wat nog fout ging', async () => {
    const s = (await currentSet(known(reviewed(5)), 5, none))!
    const [{ id }] = s.items
    for (let r = 0; r < 4; r++) for (const p of s.items) await recordSet(r, p.id, r < 3 || p.id !== id, 100, 10 + r)
    const next = (await currentSet(known({ ...k20, mistakes: Object.fromEntries(s.items.slice(1).map((p) => [p.id, { tries: 1, solvedAt: 1, lastAt: 1 }])) }), 50, none))!
    expect(next.createdAt).toBe(50)
    expect(next.items[0].id).toBe(id)
    for (const p of s.items.slice(1)) expect(next.items.map((x) => x.id)).not.toContain(p.id)
  })
})

describe('een gewonnen stelling afronden', () => {
  it('zet hem na een goede poging op morgen en telt de dag mee', async () => {
    await saveSession(allButFinish(await full()))
    expect(await endWon(won, 'clean', NOW)).toMatchObject({ step: 0, due: '2026-12-26', fen: won.fen, ply: 6, me: 'w', score: won.score })
    const { session, days } = await getDaily()
    expect(session!.parts[3]).toMatchObject({ ended: 'clean', doneAt: NOW.getTime() })
    expect(Object.keys(days)).toEqual([TODAY])
  })
  it('schuift een herhaling op, en begint met hulp of na stoppen opnieuw', async () => {
    db.set('wonPositions', { g0: { ...won, step: 1, due: TODAY, at: 1 } })
    expect(await endWon(won, 'clean', NOW)).toMatchObject({ step: 2, due: '2027-01-01' })
    const later = new Date(2027, 0, 1, 12)
    expect(await endWon(won, 'helped', later)).toMatchObject({ step: 0, due: '2027-01-02' })
    expect(await endWon(won, 'stopped', later)).toMatchObject({ step: 0, due: '2027-01-02' })
    expect(Object.keys(await getWon())).toEqual(['g0'])
  })
})

describe('back-up', () => {
  it('neemt set, rondes, herhalingen en de lopende stelling mee', async () => {
    await saveSession(await full())
    await updateSession(playWon({ ucis: ['d1d7'], judged: [], helped: true }), NOW)
    const s = (await currentSet(known(k20), 5, async () => undefined))!
    await recordSet(0, s.items[0].id, true, 1234, 6)
    db.set('wonPositions', { g5: { ...won, step: 1, due: TODAY, at: 1 } })
    const backup = await exportBackup(), before = structuredClone([...db])
    db.clear()
    await importBackup(backup)
    expect([...db].sort()).toEqual(before.sort())
  })
  it('zet met een oudere back-up je set en herhalingen niet terug', async () => {
    const s = (await currentSet(known(k20), 5, async () => undefined))!
    db.set('wonPositions', { g5: { ...won, step: 0, due: TODAY, at: 1 } })
    const backup = await exportBackup()
    await recordSet(0, s.items[0].id, true, 1234, 6)
    db.set('wonPositions', { g5: { ...won, step: 2, due: '2027-01-05', at: 9 } })
    await importBackup(backup)
    expect((await getSet())!.at).toBe(6)
    expect((await getWon()).g5.step).toBe(2)
  })
  it('zet een back-up zonder deze gegevens gewoon terug', async () => {
    const s = await currentSet(known(k20), 5, async () => undefined)
    const training = { ...await make(known(reviewed(4)), new Date(NOW.getTime() - DAY)), v: 1 }
    await importBackup(JSON.stringify({ app: 'schaaksite', version: 1, data: { summaries: {}, mistakeProgress: { 'x:1': { tries: 1, solvedAt: 3, lastAt: 3 } }, trainingSession: training, trainingDays: { '2026-12-24': 1 } } }))
    expect(await getSet()).toEqual(s)
    expect((await getDaily()).session!.v).toBe(1)
    expect(db.get('mistakeProgress')).toEqual({ 'x:1': { tries: 1, solvedAt: 3, lastAt: 3 } })
  })
  it('werkt ook als je alleen een les deed', async () => {
    await saveLesson('fork', { doneAt: 77, score: 2 })
    expect(await getWon()).toEqual({})
  })
})
