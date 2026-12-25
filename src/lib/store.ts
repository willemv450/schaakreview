import { del, entries, get, set, update } from 'idb-keyval'
import type { Color, Label } from './analysis'
import { winFor } from './analysis'
import { cleanBots, endGame, mergeBots, type BotGame, type BotGames } from './bot'
import { addResult, alsoDone, complete, dayOf, finishPart, type Days, type Known, type Practiced, type Session, type ThemeStats } from './daily'
import { factsOf, type GameFacts } from './facts'
import { afterTry, type FinishPart, type Won, type WonPositions } from './finish'
import { t, type Lang, type Text } from './i18n'
import type { LessonState, LessonStates } from './lessons/types'
import { answerSet, carried, chooseSet, createSet, finished, mergeSet, unsure, type MistakeSet } from './mistakeSet'
import { SET } from './plan'
import type { GameReview } from './review'
import { strengthOf, type Strength } from './play'
import { afterLine, dueLines, mergeRepeats, repeatOf, type DueLine, type Repeat, type Repeats } from './repeat'
import { mergeRush, type RushMode, type RushRecords } from './rush'

/** Alles staat in IndexedDB van deze browser. */
export interface Mistake { ply: number; color: Color; fen: string; played: string; best: string; label: Label; loss: number }
export interface Summary { createdAt: number; accuracy: GameReview['accuracy']; counts: GameReview['counts']; mistakes: Mistake[] }
/** De kleuren van het bord. De veldkleuren zelf staan in styles.css, bij data-board. */
export const BOARD_THEMES = [['green', ['Green', 'Groen']], ['brown', ['Brown', 'Bruin']], ['blue', ['Blue', 'Blauw']]] as const satisfies [string, Text][]
export type BoardTheme = typeof BOARD_THEMES[number][0]
/** Onbekend, bijvoorbeeld uit een back-up van een andere versie, wordt groen. */
export const boardTheme = (x: unknown): BoardTheme => BOARD_THEMES.find(([id]) => id === x)?.[0] ?? 'green'

/** `jokes`: of coach Tyrone soms een grap maakt. Uit: alleen de zakelijke uitleg. */
export interface Settings { username: string; depth: 'snel' | 'normaal' | 'diep'; sound: boolean; side: 'both' | Color; language: Lang; jokes: boolean; board: BoardTheme; /** Hoe sterk Stockfish speelt als je verder speelt vanaf een stelling. */ strength: Strength }
export interface PuzzleStats { rating: number; streak: number; bestStreak: number; solved: number; played: number; seen: string[] }
export type MistakeProgress = Record<string, { tries: number; solvedAt?: number; lastAt: number }>

/** Reviews in één keer: de partijen die nog moeten, en met hoeveel je begon. */
export interface Batch { ids: string[]; total: number }

/** Hoe vaak een variant of eindspel foutloos lukte. */
export type Progress = Record<string, number>

// Een eigen standaardnaam kan in .env.local staan. Dat bestand blijft op deze computer.
export const DEFAULT_SETTINGS: Settings = { username: import.meta.env.VITE_USERNAME ?? '', depth: 'normaal', sound: true, side: 'both', language: 'en', jokes: true, board: 'green', strength: strengthOf(undefined) }
export const DEFAULT_STATS: PuzzleStats = { rating: 1000, streak: 0, bestStreak: 0, solved: 0, played: 0, seen: [] }

export const getSettings = async () => ({ ...DEFAULT_SETTINGS, ...(await get<Settings>('settings')) })
export const saveSettings = (s: Settings) => set('settings', s)
export const getStats = async () => ({ ...DEFAULT_STATS, ...(await get<PuzzleStats>('puzzleStats')) })
export const saveStats = (s: PuzzleStats) => set('puzzleStats', s)
export const getProgress = async () => (await get<MistakeProgress>('mistakeProgress')) ?? {}
export const getSummaries = async () => (await get<Record<string, Summary>>('summaries')) ?? {}
export const getReview = (id: string) => get<GameReview>(`review:${id}`)

export function summarize(r: GameReview): Summary {
  const mistakes = r.moves.flatMap((m, ply): Mistake[] =>
    ['mistake', 'miss', 'blunder'].includes(m.label)
      ? [{ ply, color: m.color, fen: m.fenBefore, played: m.uci, best: m.bestUci, label: m.label, loss: m.loss }]
      : [])
  return { createdAt: r.createdAt, accuracy: r.accuracy, counts: r.counts, mistakes }
}

export async function saveReview(r: GameReview) {
  await set(`review:${r.gameId}`, r)
  await update<Record<string, Summary>>('summaries', (old) => ({ ...old, [r.gameId]: summarize(r) }))
}

/** De cijfers per review voor Insights. Alleen wat nieuw of opnieuw gereviewd is, wordt uit de review zelf gelezen. */
export async function loadFacts(summaries: Record<string, Summary>): Promise<Record<string, GameFacts>> {
  const old = (await get<Record<string, GameFacts>>('reviewFacts')) ?? {}
  const fresh: Record<string, GameFacts> = {}
  for (const [id, s] of Object.entries(summaries)) {
    if (old[id]?.v === 1 && old[id].at === s.createdAt) continue
    const review = await getReview(id)
    if (review?.moves[0]?.scoreAfter) fresh[id] = factsOf(review)
  }
  if (!Object.keys(fresh).length) return old
  await update<Record<string, GameFacts>>('reviewFacts', (now) => ({ ...now, ...fresh }))
  return { ...old, ...fresh }
}
export const getBatch = () => get<Batch>('reviewBatch')
export const saveBatch = (b: Batch | undefined) => (b ? set('reviewBatch', b) : del('reviewBatch'))

export const recordMistake = (key: string, solved: boolean) =>
  update<MistakeProgress>('mistakeProgress', (old = {}) => {
    const prev = old[key] ?? { tries: 0 }
    return { ...old, [key]: { tries: prev.tries + 1, lastAt: Date.now(), solvedAt: solved ? Date.now() : undefined } }
  })

export const getTrainingProgress = async () => ({
  openings: (await get<Progress>('openingProgress')) ?? {}, endgames: (await get<Progress>('endgameProgress')) ?? {},
})
export const recordProgress = (key: 'openingProgress' | 'endgameProgress', id: string) =>
  update<Progress>(key, (old = {}) => ({ ...old, [id]: (old[id] ?? 0) + 1 }))

export const mergeLesson = (old: LessonState = {}, change: LessonState): LessonState =>
  ({ ...old, ...change, ...(change.score !== undefined && { score: Math.max(change.score, old.score ?? 0) }) })
export const getLessons = async () => (await get<LessonStates>('lessonProgress')) ?? {}
/** Werkt één les bij. De beste quizscore blijft staan, ook als je de les nog eens doet. */
export async function saveLesson(id: string, change: LessonState) {
  await update<LessonStates>('lessonProgress', (old = {}) => ({ ...old, [id]: mergeLesson(old[id], change) }))
  if (change.doneAt) await countToday(id, change.doneAt)
}

/** Wanneer je een variant of eindspel voor het laatst uitspeelde, met of zonder fouten. */
export const getPracticed = async () => (await get<Practiced>('practicedAt')) ?? {}
export async function recordPracticed(key: string, at = Date.now()) {
  await update<Practiced>('practicedAt', (old = {}) => ({ ...old, [key]: at }))
  await countToday(key, at)
}

export const getRepeats = async () => (await get<Repeats>('openingReviews')) ?? {}
const repeatInput = async () => ({ openings: (await getTrainingProgress()).openings, practiced: await getPracticed(), repeats: await getRepeats() })
/** De openingslijnen die vandaag terugkomen. */
export const getDue = async (side: Settings['side'], now = new Date()): Promise<DueLine[]> => dueLines(await repeatInput(), side, dayOf(now))
/** Je speelde een openingslijn uit je hoofd uit. Geeft terug wanneer hij weer aan de beurt is. */
export async function finishLine(key: string, flawless: boolean, now = new Date()): Promise<Repeat | undefined> {
  // Eerst kijken waar de lijn stond: de datum van vandaag hoort daar nog niet bij.
  const next = afterLine(repeatOf(key, await repeatInput(), dayOf(now)), flawless, dayOf(now), now.getTime())
  if (next) await update<Repeats>('openingReviews', (old) => ({ ...old, [key]: next }))
  await recordPracticed(key, now.getTime())
  if (flawless) await recordProgress('openingProgress', key)
  return next
}
async function countToday(key: string, at: number) {
  if (await get('trainingSession')) await updateSession(alsoDone(key, at, dayOf(new Date())))
}

/** Je laatste uitslagen per puzzelthema, voor de keuze van de dagelijkse training. */
export const getThemes = async () => (await get<ThemeStats>('themeStats')) ?? {}
export const recordThemes = (themes: string[], solved: boolean) => update<ThemeStats>('themeStats', (old = {}) => addResult(old, themes, solved))

/** Het record van Puzzle Rush en Survival. Alleen een hogere score vervangt het. */
export const getRush = async () => (await get<RushRecords>('puzzleRush')) ?? {}
export const recordRush = (mode: RushMode, best: number, at: number) => update<RushRecords>('puzzleRush', (old) => mergeRush(old, { [mode]: { best, at } }))

export const getDaily = async () => ({ session: await get<Session>('trainingSession'), days: (await get<Days>('trainingDays')) ?? {} })
export const saveSession = (s: Session) => set('trainingSession', s)
/** Werkt de training bij. Is hij hiermee af, dan telt vandaag mee voor je reeks. */
export async function updateSession(change: (s: Session) => Session, now = new Date()): Promise<Session | undefined> {
  let before: Session | undefined, after: Session | undefined
  await update<Session | undefined>('trainingSession', (s) => { before = s; return (after = s && change(s)) })
  if (before && after && !complete(before) && complete(after)) await update<Days>('trainingDays', (old = {}) => ({ ...old, [dayOf(now)]: old[dayOf(now)] ?? now.getTime() }))
  return after
}

/** Je set met eigen fouten. */
export const getSet = () => get<MistakeSet>('mistakeSet')
/** De lopende set, of een nieuwe als de vorige klaar is. Leeg bij te weinig geschikte fouten. */
export async function currentSet(k: Known, now = Date.now(), read: typeof getReview = getReview): Promise<MistakeSet | undefined> {
  const old = await getSet()
  if (old && !finished(old)) return old
  const winBefore: Record<string, number> = {}
  for (const [id, plies] of Object.entries(unsure(k))) {
    const review = await read(id)
    for (const ply of plies) { const m = review?.moves[ply]; if (m?.scoreBefore) winBefore[`${id}:${ply}`] = winFor(m.scoreBefore, m.color) }
  }
  const items = chooseSet(k, winBefore, carried(old))
  if (items.length < SET.min) return undefined
  const fresh = createSet(items, now)
  await set('mistakeSet', fresh)
  return fresh
}
export const recordSet = (round: number, id: string, ok: boolean, ms: number, now = Date.now()) => update<MistakeSet | undefined>('mistakeSet', (s) => s && answerSet(s, round, id, ok, ms, now))

/** Je gewonnen stellingen en wanneer ze terugkomen, per partij. */
export const getWon = async () => (await get<WonPositions>('wonPositions')) ?? {}
/** Rondt de gewonnen stelling van vandaag af. Alleen zonder hulp gaat hij een stap verder. */
export async function endWon(p: FinishPart, how: NonNullable<FinishPart['ended']>, now = new Date()): Promise<Won> {
  const { ply, fen, me, score } = p
  let next!: Won
  await update<WonPositions>('wonPositions', (old = {}) => {
    const { step, due, at } = afterTry(old[p.game], how === 'clean', dayOf(now), now.getTime())
    next = { step, due, at, ply, fen, me, score }
    return { ...old, [p.game]: next }
  })
  await updateSession(finishPart('finish', now.getTime(), how), now)
  return next
}

/** Je partijen tegen de bot. Ze staan los van je echte partijen en tellen nergens in mee. */
export const getBots = async () => cleanBots(await get<BotGames>('botGames'))
export const saveBot = (now: BotGame, at = Date.now()) => update<BotGames>('botGames', (old) => ({ ...cleanBots(old), at, now }))
/** Zet de partij bij de gespeelde. Van een partij die te oud wordt, gaat ook de review weg. */
export async function endBot(g: BotGame, at = Date.now()): Promise<void> {
  let gone: string[] = []
  await update<BotGames>('botGames', (old) => {
    const before = cleanBots(old), after = endGame(before, g, at)
    gone = before.done.filter((x) => !after.done.some((y) => y.id === x.id)).map((x) => x.id)
    return after
  })
  if (!gone.length) return
  const without = <T,>(all: Record<string, T> = {}): Record<string, T> => Object.fromEntries(Object.entries(all).filter(([id]) => !gone.includes(id)))
  await update<Record<string, Summary>>('summaries', without)
  await update<Record<string, GameFacts>>('reviewFacts', without)
  await Promise.all(gone.map((id) => del(`review:${id}`)))
}

const BACKUP_KEY = /^(review:.+|summaries|settings|puzzleStats|mistakeProgress|openingProgress|endgameProgress|lessonProgress|reviewFacts|reviewBatch|themeStats|trainingSession|trainingDays|practicedAt|puzzleRush|openingReviews|mistakeSet|wonPositions|botGames)$/
// Instellingen worden samengevoegd: een oude back-up zonder taalkeuze laat je huidige taal staan.
const MERGED = ['summaries', 'settings', 'mistakeProgress', 'openingProgress', 'endgameProgress', 'lessonProgress', 'reviewFacts', 'trainingDays', 'practicedAt']

/** Wanneer je op dit apparaat voor het laatst een back-up maakte. Staat bewust niet in de back-up zelf. */
export const getBackupAt = () => get<number>('backupAt')
export const saveBackupAt = (at: number) => set('backupAt', at)

export async function exportBackup(): Promise<string> {
  const data = Object.fromEntries((await entries()).filter(([k]) => BACKUP_KEY.test(String(k))))
  return JSON.stringify({ app: 'schaaksite', version: 1, exportedAt: new Date().toISOString(), data })
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Hoort dit bij de gegevens die we bewaren, en heeft het de goede vorm? */
export const validEntry = (k: string, v: unknown): v is object =>
  BACKUP_KEY.test(k) && isObject(v) && (!k.startsWith('review:') || (Array.isArray(v.moves) && isObject(v.accuracy) && isObject(v.counts)))

/** Controleert het bestand volledig voordat er iets wordt weggeschreven. */
export function parseBackup(text: string): Record<string, object> {
  let file: unknown
  try { file = JSON.parse(text) } catch { throw new Error(t('This file is not a readable backup.', 'Dit bestand is geen leesbare back-up.')) }
  if (!isObject(file) || file.app !== 'schaaksite' || file.version !== 1 || !isObject(file.data))
    throw new Error(t('This is not a Chess Review backup.', 'Dit is geen back-up van Chess Review.'))
  if (Object.entries(file.data).some(([k, v]) => !validEntry(k, v))) throw new Error(t('The backup is damaged. Nothing was changed.', 'De back-up is beschadigd. Er is niets gewijzigd.'))
  return file.data as Record<string, object>
}

export async function importBackup(text: string): Promise<number> {
  const data = parseBackup(text)
  for (const [key, value] of Object.entries(data))
    // Een oudere training uit de back-up mag die van vandaag niet wissen.
    if (key === 'trainingSession') await update<Session>(key, (old) => (old && old.createdAt > (value as Session).createdAt ? old : value as Session))
    else if (key === 'openingReviews') await update<Repeats>(key, (old) => mergeRepeats(old, value as Repeats))
    else if (key === 'wonPositions') await update<WonPositions>(key, (old) => mergeRepeats(old, value as WonPositions))
    else if (key === 'mistakeSet') await update<MistakeSet>(key, (old) => mergeSet(old, value as MistakeSet))
    else if (key === 'botGames') await update<BotGames>(key, (old) => mergeBots(old, value as BotGames))
    else if (key === 'puzzleRush') await update<RushRecords>(key, (old) => mergeRush(old, value as RushRecords))
    else await (MERGED.includes(key) ? update(key, (old) => ({ ...(old as object), ...value })) : set(key, value))
  return Object.keys(data).filter((k) => k.startsWith('review:')).length
}

