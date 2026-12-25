import { get, set, update } from 'idb-keyval'
import { mergeBots, type BotGames } from './bot'
import { connect, Conflict, type Cloud } from './cloud'
import { complete, started, type Days, type Session, type ThemeStats } from './daily'
import type { LessonStates } from './lessons/types'
import { fillRound, type MistakeSet } from './mistakeSet'
import { mergeRepeats, type Repeats } from './repeat'
import type { GameReview } from './review'
import { mergeRush, type RushRecords } from './rush'
import { getReview, getSummaries, mergeLesson, saveReview, validEntry, type MistakeProgress, type Progress, type PuzzleStats, type Settings } from './store'

/**
 * Houdt je apparaten gelijk. Van elke soort gegevens onthouden we wat er bij de vorige keer online stond.
 * Veranderde er maar aan één kant iets, dan wint die kant. Veranderden beide, dan voegt mergeEntry ze samen.
 * Reviews gaan per partij; de lijst met fouten en de cijfers voor Insights volgen daaruit en gaan dus niet mee.
 */
type Same<T> = (local: T, online: T, base?: T) => T
const latest = (a: Record<string, number>, b: Record<string, number>, pick: (...n: number[]) => number) =>
  Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, pick(...[a[k], b[k]].filter((x) => x !== undefined))]))
/** Hoe vaak iets lukte: wat je op beide apparaten deed, telt bij elkaar op. */
const counts: Same<Progress> = (a, b, base) =>
  Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, base ? (a[k] ?? 0) + (b[k] ?? 0) - (base[k] ?? 0) : Math.max(a[k] ?? 0, b[k] ?? 0)]))

const stepsOf = (s: Session) => s.parts.reduce((n, p) => n + ('results' in p ? p.results.length : p.doneAt ? 1 : 0) + (p.kind === 'finish' ? p.ucis.length / 1000 : 0), 0)
const busy = (s: Session) => started(s) && !complete(s)
const session: Same<Session> = (a, b) => {
  if (busy(a) && !started(b)) return a
  if (busy(b) && !started(a)) return b
  if (a.day !== b.day) return a.day > b.day ? a : b
  return stepsOf(b) > stepsOf(a) ? b : a
}
const mistakeSet: Same<MistakeSet> = (a, b) => {
  if (a.createdAt !== b.createdAt) return b.at > a.at ? b : a
  if (a.rounds.length !== b.rounds.length) return b.rounds.length > a.rounds.length ? b : a
  const last = a.rounds.at(-1)!, answers = { ...b.rounds.at(-1)!.answers, ...last.answers }
  return fillRound({ ...a, at: Math.max(a.at, b.at), rounds: [...a.rounds.slice(0, -1), { ...last, answers }] })
}
/** Geluid en bordkleur kies je per apparaat. */
type Shared = Omit<Settings, 'sound' | 'board'>
const shared = ({ sound: _s, board: _b, ...rest }: Settings): Shared => rest
const settings: Same<Shared> = (a, b, base) => {
  const mine = Object.entries(a).filter(([k, v]) => base && v !== base[k as keyof Shared])
  return { ...a, ...b, username: b.username || a.username, ...Object.fromEntries(mine) }
}

const MERGE = {
  puzzleStats: ((a, b) => ({ ...(b.played > a.played ? b : a), bestStreak: Math.max(a.bestStreak, b.bestStreak) })) as Same<PuzzleStats>,
  mistakeProgress: ((a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).filter(([k, x]) => !a[k] || x.lastAt > a[k].lastAt)) })) as Same<MistakeProgress>,
  openingProgress: counts, endgameProgress: counts,
  lessonProgress: ((a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).map(([k, x]) => [k, (x.doneAt ?? 0) > (a[k]?.doneAt ?? 0) ? mergeLesson(a[k], x) : mergeLesson(x, a[k] ?? {})])) })) as Same<LessonStates>,
  themeStats: ((a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).filter(([k, x]) => x.length > (a[k] ?? '').length)) })) as Same<ThemeStats>,
  trainingSession: session,
  trainingDays: ((a, b) => latest(a, b, Math.min)) as Same<Days>,
  practicedAt: ((a, b) => latest(a, b, Math.max)) as Same<Record<string, number>>,
  puzzleRush: ((a, b) => mergeRush(a, b)) as Same<RushRecords>,
  openingReviews: ((a, b) => mergeRepeats(a, b)) as Same<Repeats>,
  wonPositions: ((a, b) => mergeRepeats(a, b)) as Same<Repeats>,
  botGames: ((a, b) => mergeBots(a, b)) as Same<BotGames>,
  mistakeSet, settings,
} as unknown as Record<string, Same<object>>

export const mergeEntry = (key: string, local: object, online: object, base?: object): object => MERGE[key](local, online, base)

/** Dezelfde inhoud geeft dezelfde tekst, ook als de volgorde anders is. */
const text = (x: unknown): string => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))

const REVIEW = 'review:'
/** `base`: wat er online stond. `made`: bij een review alleen wanneer hij gemaakt is. `skip`: niet te lezen, dus laten we het staan. */
interface Known { time: string; base?: string; made?: number; skip?: true }
interface State { uid: string; since?: string; seen: Record<string, Known>; doneAt?: number }
const readState = async (uid: string): Promise<State> => { const s = await get<State>('cloudState'); return s?.uid === uid ? s : { uid, seen: {} } }
export const getSyncedAt = async () => (await get<State>('cloudState'))?.doneAt

const READ = 20, WRITE_COUNT = 20, WRITE_SIZE = 2_000_000
/** Firestore bewaart hooguit 1 MB per stuk. */
const TOO_BIG = 1_000_000
/** De klok van de server kan bij twee schrijvers een fractie verspringen. Dubbel gevonden wordt overgeslagen. */
const OVERLAP = 2000

export interface SyncResult { pulled: number; pushed: number }
/** `mayPull`: mag er nu iets veranderen op dit apparaat? Midden in een puzzel of partij niet; dan bewaren we alleen. */
export async function syncOnce(cloud: Cloud, { mayPull = () => true, now = Date.now }: { mayPull?: () => boolean; now?: () => number } = {}): Promise<SyncResult> {
  const state = await readState(cloud.uid), result = { pulled: 0, pushed: 0 }
  for (let attempt = 0; attempt < 3; attempt++) {
    const open = mayPull()
    if (open) result.pulled += await pull(cloud, state, mayPull)
    const { pushed, conflict } = await push(cloud, state)
    result.pushed += pushed
    if (!conflict || !open) break
  }
  state.doneAt = now()
  await set('cloudState', state)
  return result
}

/** Pagina's waar je niet midden in iets zit: daar mogen nieuwe gegevens meteen verschijnen. */
export const quiet = ([page = '', a, b]: string[]) => !page || (page === 'games' && !a) || (page === 'lessons' && !b) || (page === 'training' && a === 'today' && !b)

let line: Promise<unknown> = Promise.resolve(), problem: unknown
/** Wat er de laatste keer misging; leeg als het lukte. */
export const syncProblem = () => problem
/** Werkt bij als je bent ingelogd. Altijd één tegelijk, ook met twee tabbladen open. */
export function syncNow(mayPull?: () => boolean): Promise<SyncResult | undefined> {
  const work = async () => {
    const cloud = await connect()
    return cloud && syncOnce(cloud, { mayPull })
  }
  const run = line.then(() => (globalThis.navigator?.locks ? navigator.locks.request('chess-review-sync', work) : work()))
  line = run.then(() => { problem = undefined }, (e) => { problem = e })
  return run
}

async function pull(cloud: Cloud, state: State, mayPull: () => boolean): Promise<number> {
  const changes = await cloud.changed(state.since && new Date(Date.parse(state.since) - OVERLAP).toISOString())
  const todo = changes.filter((c) => state.seen[c.id]?.time !== c.time)
  let n = 0
  for (let i = 0; i < todo.length; i += READ) {
    const entries = await cloud.read(todo.slice(i, i + READ).map((c) => c.id))
    if (!mayPull()) return n
    for (const { id, json, time } of entries) {
      let value: unknown
      try { value = JSON.parse(json) } catch { /* blijft leeg en wordt overgeslagen */ }
      if (!(MERGE[id] || id.startsWith(REVIEW)) || !validEntry(id, value)) { state.seen[id] = { time, skip: true }; continue }
      if (id.startsWith(REVIEW)) {
        const r = value as unknown as GameReview
        if (r.createdAt > ((await getSummaries())[r.gameId]?.createdAt ?? -1)) { await saveReview(r); n++ }
        state.seen[id] = { time, made: r.createdAt }
      } else {
        const base = state.seen[id]?.base
        if (await apply(id, value, base)) n++
        state.seen[id] = { time, base: text(value) }
      }
    }
    await set('cloudState', state)
  }
  state.since = changes.at(-1)?.at ?? state.since
  return n
}

/** Zet online gegevens op dit apparaat, zonder te wissen wat je hier intussen deed. Zegt of er iets veranderde. */
async function apply(key: string, online: object, base?: string): Promise<boolean> {
  let changed = false
  await update<object>(key, (old) => {
    if (!old) { changed = true; return online }
    const local = key === 'settings' ? shared(old as Settings) : old, mine = text(local), theirs = text(online)
    if (theirs === base) return old
    const next = mine === base ? online : mergeEntry(key, local, online, base ? JSON.parse(base) : undefined)
    if (text(next) === mine) return old
    changed = true
    return key === 'settings' ? { ...old, ...next } : next
  })
  return changed
}

async function push(cloud: Cloud, state: State): Promise<{ pushed: number; conflict: boolean }> {
  let pushed = 0, conflict = false, batch: { id: string; json: string; known: Omit<Known, 'time'> }[] = [], size = 0
  const send = async (list: typeof batch) => {
    const times = await cloud.write(list.map(({ id, json }) => ({ id, json, time: state.seen[id]?.time })))
    list.forEach(({ id, known }, i) => { state.seen[id] = { ...known, time: times[i] } })
    pushed += list.length
    await set('cloudState', state)
  }
  const flush = async () => {
    const list = batch
    batch = []; size = 0
    if (!list.length) return
    try { await send(list) } catch (e) {
      if (!(e instanceof Conflict)) throw e
      // Eén stuk was al veranderd. De rest kan wel gewoon bewaard worden.
      for (const one of list) try { await send([one]) } catch (e) { if (!(e instanceof Conflict)) throw e; conflict = true }
    }
  }
  const add = async (id: string, json: string, known: Omit<Known, 'time'>) => {
    const bytes = new TextEncoder().encode(json).length
    if (bytes > TOO_BIG) return
    if (batch.length >= WRITE_COUNT || size + bytes > WRITE_SIZE) await flush()
    batch.push({ id, json, known }); size += bytes
  }
  for (const key of Object.keys(MERGE)) {
    const value = await get<object>(key), known = state.seen[key]
    if (!value || known?.skip) continue
    const json = text(key === 'settings' ? shared(value as Settings) : value)
    if (json !== known?.base) await add(key, json, { base: json })
  }
  for (const [game, { createdAt }] of Object.entries(await getSummaries())) {
    const id = REVIEW + game, known = state.seen[id]
    if (known?.skip || createdAt <= (known?.made ?? -1)) continue
    const review = await getReview(game)
    if (review) await add(id, JSON.stringify(review), { made: createdAt })
  }
  await flush()
  return { pushed, conflict }
}
