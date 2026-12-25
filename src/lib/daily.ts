import { dayFormat, endText, RESULT, resultOf, sides, speedName, type Game } from './chesscom'
import { evalText, goodReason, type IdeaKind } from './coach'
import { ENDGAMES } from './endgames'
import type { Attempt, FinishPart } from './finish'
import { t, tr, type Text } from './i18n'
import { tally } from './insights'
import { LESSONS, lessonsOf, type Category, type LessonStates } from './lessons'
import { setToday, type MistakeSet } from './mistakeSet'
import { itemsOf, OPENINGS, playedIn } from './openings'
import { PUZZLES_PER_DAY, SET } from './plan'
import { validFen } from './play'
import { mistakePuzzles, themeName, TRAINABLE, type Puzzle } from './puzzles'
import { mainTimeClass } from './stats'
import type { DueLine } from './repeat'
import type { MistakeProgress, Progress, PuzzleStats, Settings, Summary } from './store'

/**
 * De dagelijkse training: vier onderdelen, gekozen met vaste regels uit je eigen gegevens. Puzzels en les wisselen elkaar af.
 * Zonder set doe je je nieuwste fouten, en zonder gewonnen stelling is de les het vierde onderdeel.
 * Elk onderdeel onthoudt in `why` de cijfers waarop de keuze berust. `why: null` betekent: te weinig gegevens, dus een algemene oefening.
 */

export const OWN_MISTAKES = 3
export const THEME_PUZZLES = PUZZLES_PER_DAY
/** Een cijfer telt pas mee vanaf zoveel partijen (openingen) of verloren partijen (tijd). */
export const MIN_GAMES = 10
/** Vanaf dit deel van je verliespartijen op tijd krijg je een tijdles. */
export const TIME_SHARE = 0.3
/** Een thema is te vergelijken vanaf 5 puzzels, en pas als dat voor 3 thema's geldt. */
export const MIN_THEME_PUZZLES = 5
export const MIN_THEMES = 3
/** Hoe vaak je een idee gemist moet hebben, en in hoeveel van je nieuwste gereviewde partijen we zoeken. */
export const MIN_MISSED = 3
export const MOTIF_GAMES = 40

/** Per thema je laatste 20 uitslagen, oudste eerst: 1 is opgelost, 0 niet. */
export type ThemeStats = Record<string, string>
export const addResult = (old: ThemeStats, themes: string[], solved: boolean): ThemeStats =>
  ({ ...old, ...Object.fromEntries(themes.filter((x) => TRAINABLE.includes(x)).map((x) => [x, ((old[x] ?? '') + (solved ? '1' : '0')).slice(-20)])) })

export interface MistakesPart { kind: 'mistakes'; puzzles: Puzzle[]; results: boolean[]; why: { own: number; open: number; games: number } | null }
/** Stellingen uit je vaste set. `round` telt vanaf 0. */
export interface SetPart { kind: 'set'; round: number; puzzles: Puzzle[]; results: boolean[]; why: { size: number } }
export interface ThemePart { kind: 'theme'; theme: string; puzzles: Puzzle[]; results: boolean[]; why: { from: 'puzzles'; solved: number; played: number } | { from: 'mistakes'; missed: number; games: number } | null }
export interface OpeningPart { kind: 'opening'; opening: string; item: string; doneAt?: number; /** `again`: een geleerde lijn die na zoveel dagen terugkomt. */ why: { score: number; games: number } | { again: number } | null }
export interface LessonPart { kind: 'lesson'; type: 'lesson' | 'play'; id: string; doneAt?: number; why: { tempo: string; onTime: number; losses: number; because: 'often' | 'rare' | 'recent' | 'last' | 'again' } | null }
export type Part = MistakesPart | SetPart | ThemePart | OpeningPart | FinishPart | LessonPart
export type PartKind = Part['kind']

export interface Session {
  /** 1: van voor Mijn set en Maak het af. 2: altijd puzzels, met de les als extra. 3: puzzels en les om en om. Een oude training kun je nog afmaken. */
  v: 1 | 2 | 3
  /** De dag waarvoor de training is gemaakt, als 2026-12-19. */
  day: string
  createdAt: number
  /** Het thema van de vorige training: dat slaan we deze keer over. */
  avoid?: string
  parts: [MistakesPart | SetPart, ThemePart | LessonPart, OpeningPart, FinishPart | LessonPart | ThemePart]
}
/** Wanneer je een variant of eindspel voor het laatst uitspeelde, ook als dat niet foutloos ging. */
export type Practiced = Record<string, number>
export const endgameKey = (id: string) => `endgame:${id}`
/** Dagen waarop je een training afmaakte, met het tijdstip. */
export type Days = Record<string, number>

export interface Known {
  games: Game[]; username: string; side: Settings['side']; summaries: Record<string, Summary>
  mistakes: MistakeProgress; openings: Progress; endgames: Progress; lessons: LessonStates; practiced: Practiced; themes: ThemeStats
  /** Geleerde openingslijnen die vandaag terugkomen. */
  due?: DueLine[]
  /** Je lopende set, en de gewonnen stelling die je vandaag uitspeelt. */
  set?: MistakeSet
  won?: FinishPart
}

// ---------- Keuzeregels ----------

const reviewedGames = (k: Known) => k.games.filter((g) => k.summaries[g.id])

/** Je eigen fouten: eerst wat je nog niet oploste, nieuwste partij voorop. */
export function chooseMistakes(k: Known): Pick<MistakesPart, 'puzzles' | 'why'> {
  const all = mistakePuzzles(k.games, k.summaries, k.mistakes, k.username)
  const puzzles = all.slice(0, OWN_MISTAKES)
  return { puzzles, why: puzzles.length ? { own: puzzles.length, open: all.filter((p) => !k.mistakes[p.id]?.solvedAt).length, games: reviewedGames(k).length } : null }
}

const THEME_OF: Partial<Record<IdeaKind | 'mate', string>> = {
  mate: 'mateIn1', fork: 'fork', checkFork: 'fork', win: 'hangingPiece', discovered: 'discoveredAttack', discoveredCheck: 'discoveredAttack',
  doubleCheck: 'doubleCheck', sacrifice: 'sacrifice', promotion: 'promotion',
}
/** Welk puzzelthema past bij de zet die je in je partij miste? */
export function missedTheme(p: Puzzle): string | undefined {
  const { kind } = goodReason(p.fen, p.solution)
  return kind && THEME_OF[kind]
}

/** Je zwakste thema uit puzzels; zolang dat niet te vergelijken is het idee dat je in je partijen het vaakst miste. */
export function chooseTheme(k: Known, avoid?: string): Pick<ThemePart, 'theme' | 'why'> {
  const known = Object.entries(k.themes).filter(([x, r]) => TRAINABLE.includes(x) && r.length >= MIN_THEME_PUZZLES)
    .map(([theme, r]) => ({ theme, played: r.length, solved: [...r].filter((c) => c === '1').length }))
  if (known.length >= MIN_THEMES) {
    const { theme, solved, played } = known.filter((x) => x.theme !== avoid)
      .sort((a, b) => a.solved / a.played - b.solved / b.played || b.played - a.played || a.theme.localeCompare(b.theme))[0]
    return { theme, why: { from: 'puzzles', solved, played } }
  }
  const games = reviewedGames(k).slice(0, MOTIF_GAMES)
  const missed = new Map<string, number>()
  for (const p of mistakePuzzles(games, k.summaries, {}, k.username)) {
    const theme = missedTheme(p)
    if (theme) missed.set(theme, (missed.get(theme) ?? 0) + 1)
  }
  const often = [...missed].filter(([, n]) => n >= MIN_MISSED).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  // Is er maar één idee dat je vaak mist, dan komt dat gewoon terug.
  const top = often.find(([theme]) => theme !== avoid) ?? often[0]
  return top ? { theme: top[0], why: { from: 'mistakes', missed: top[1], games: games.length } } : { theme: 'mix', why: null }
}

/** Wanneer je iets voor het laatst oefende: 0 is nooit, 1 is ooit, van vóór we de datum bewaarden. */
const lastAt = (k: Known, key: string, progress: Progress) => k.practiced[key] ?? (progress[key] ? 1 : 0)

/**
 * Een variant of valkuil uit de openingen die je zelf speelt, de laagste score eerst.
 * Wat je oefende komt pas terug als al het andere geweest is, ook als het niet foutloos ging.
 * Een geleerde lijn die vandaag aan de beurt is gaat voor.
 */
export function chooseOpening(k: Known): Pick<OpeningPart, 'opening' | 'item' | 'why'> {
  const [due] = k.due ?? []
  if (due) return { opening: due.opening, item: due.key, why: { again: due.days } }
  const mine = OPENINGS.filter((o) => k.side === 'both' || o.side === k.side)
  const played = mine.map((o) => ({ o, n: tally(k.games.filter((g) => playedIn(o, g, k.username)), k.username) })).filter((x) => x.n.games >= MIN_GAMES)
    .sort((a, b) => a.n.score - b.n.score || b.n.games - a.n.games)
  const from: { o: (typeof mine)[number]; n?: (typeof played)[number]['n'] }[] = played.length ? played : mine.map((o) => ({ o }))
  const { o, n, key } = from.flatMap((x, rank) => itemsOf(x.o).map(({ key }) => ({ ...x, rank, key, at: lastAt(k, key, k.openings), times: k.openings[key] ?? 0 })))
    .sort((a, b) => a.at - b.at || a.rank - b.rank || a.times - b.times)[0]
  return { opening: o.id, item: key, why: n ? { score: n.score, games: n.games } : null }
}

/**
 * De les van vandaag: eerst wat je nog niet deed, in vaste volgorde, daarna de eindspelen tegen de computer.
 * Pas als alles gedaan is komt terug wat je het langst geleden deed. Lessen voor een ander tempo dan het jouwe doen niet mee.
 */
export function chooseLesson(k: Known, now: number): Pick<LessonPart, 'type' | 'id' | 'why'> {
  const tempo = mainTimeClass(k.games, now)
  const lost = k.games.filter((g) => g.timeClass === tempo && resultOf(sides(g, k.username).me) === 'loss')
  const onTime = lost.filter((g) => sides(g, k.username).me.result === 'timeout').length
  const about = lessonsOf('tempo').filter((l) => l.tempo === tempo)
  const enough = !!tempo && !!about.length && lost.length >= MIN_GAMES, often = enough && onTime / lost.length >= TIME_SHARE
  const others = (['endings', 'tactics', 'strategy', 'masters'] as Category[]).flatMap(lessonsOf)
  const all = [
    ...(often ? [...about, ...others] : [...others, ...about]).map((l) => ({ type: 'lesson' as const, id: l.id, time: l.category === 'tempo', at: k.lessons[l.id]?.doneAt ?? 0 })),
    ...ENDGAMES.map((e) => ({ type: 'play' as const, id: e.id, time: false, at: k.practiced[endgameKey(e.id)] ?? (k.endgames[e.id] ? 1 : 0) })),
  ]
  const { type, id, time, at } = all.reduce((a, b) => (b.at < a.at ? b : a))
  if (!enough) return { type, id, why: null }
  const because = at ? 'again' : often ? (time ? 'often' : 'recent') : time ? 'last' : 'rare'
  return { type, id, why: { tempo, onTime, losses: lost.length, because } }
}

const everDone = (k: Known, { type, id }: Pick<LessonPart, 'type' | 'id'>) => (type === 'play' ? !!(k.practiced[endgameKey(id)] || k.endgames[id]) : !!k.lessons[id]?.doneAt)
/** Puzzels en les wisselen elkaar af, per training die af is. Een training die je niet afmaakte, slaat dus nooit een les over. */
const turnAfter = (old?: Session): 'theme' | 'lesson' => {
  const last = old?.parts[1].kind === 'lesson' ? 'lesson' : 'theme'
  return old && complete(old) ? (last === 'theme' ? 'lesson' : 'theme') : last
}

/** Stelt de training samen. `take` haalt één puzzel op jouw niveau; gekozen puzzels komen niet dubbel voor. */
export async function createSession(k: Known, stats: PuzzleStats, take: (theme: string, stats: PuzzleStats) => Promise<Puzzle>, now: Date, old?: Session): Promise<Session> {
  const before = old && started(old) ? old.parts.find((p) => p.kind === 'theme') : undefined, avoid = before?.theme ?? old?.avoid
  const theme = chooseTheme(k, avoid)
  let seen = stats.seen
  const fill = async (name: string, list: Puzzle[], size: number) => {
    const out = [...list]
    while (out.length < size) { const p = await take(name, { ...stats, seen }); seen = [...seen, p.id]; out.push(p) }
    return out
  }
  const own = async (): Promise<MistakesPart | SetPart> => {
    if (k.set) return { kind: 'set', round: k.set.rounds.length - 1, puzzles: setToday(k.set), results: [], why: { size: k.set.items.length } }
    const { puzzles, why } = chooseMistakes(k)
    return { kind: 'mistakes', why, puzzles: await fill('mix', puzzles, OWN_MISTAKES), results: [] }
  }
  const puzzles = async (): Promise<ThemePart> => ({ kind: 'theme', ...theme, puzzles: await fill(theme.theme, [], THEME_PUZZLES), results: [] })
  const lesson: LessonPart = { kind: 'lesson', ...chooseLesson(k, now.getTime()) }
  // Is zelfs de gekozen les al eens gedaan, dan zijn ze allemaal gedaan en krijg je altijd puzzels.
  const turn = everDone(k, lesson) ? 'theme' : turnAfter(old)
  return {
    v: 3, day: dayOf(now), createdAt: now.getTime(), avoid,
    parts: [
      await own(),
      turn === 'theme' ? await puzzles() : lesson,
      { kind: 'opening', ...chooseOpening(k) },
      // Zonder gewonnen stelling krijg je ook wat vandaag niet aan de beurt is.
      k.won ?? (turn === 'theme' ? lesson : await puzzles()),
    ],
  }
}

// ---------- Voortgang en reeks ----------

export const partDone = (p: Part) => ('results' in p ? p.results.length >= p.puzzles.length : !!p.doneAt)
export const started = (s: Session) => s.parts.some((p) => ('results' in p ? p.results.length > 0 : !!p.doneAt || (p.kind === 'finish' && (p.ucis.length > 0 || p.helped))))
export const complete = (s: Session) => s.parts.every(partDone)

/** Bestaat alles wat in deze training staat nog? Een oude back-up kan naar iets verwijzen dat er niet meer is. */
export function usable(s: Session): boolean {
  if (![1, 2, 3].includes(s.v) || s.parts?.length !== 4) return false
  return s.parts.every((p) => p.kind === 'opening' ? OPENINGS.some((o) => o.id === p.opening && itemsOf(o).some((i) => i.key === p.item))
    : p.kind === 'lesson' ? (p.type === 'play' ? ENDGAMES : LESSONS).some((x) => x.id === p.id)
    : p.kind === 'finish' ? validFen(p.fen) : true)
}

/** Een nieuwe dag geeft een nieuwe training, behalve als je de vorige nog niet af hebt of vandaag al klaar bent. */
export function needsNew(s: Session | undefined, days: Days, today: string): boolean {
  if (!s || !usable(s)) return true
  if (days[today]) return false
  if (s.v < 3 && !started(s)) return true
  if (s.day === today) return false
  return complete(s) || !started(s)
}

export const addPuzzle = (kind: 'mistakes' | 'set' | 'theme', solved: boolean) => (s: Session): Session =>
  ({ ...s, parts: s.parts.map((p) => (p.kind === kind && !partDone(p) ? { ...p, results: [...p.results, solved] } : p)) as Session['parts'] })
export const finishPart = (kind: 'opening' | 'lesson' | 'finish', at: number, ended?: FinishPart['ended']) => (s: Session): Session => {
  const done = <P extends Part>(p: P): P => (p.kind === kind && !partDone(p) ? { ...p, doneAt: at, ...(ended && { ended }) } : p)
  return { ...s, parts: s.parts.map(done) as Session['parts'] }
}
/** Bewaart waar je bent in je gewonnen stelling, zodat je later verder kunt. */
export const playWon = (a: Attempt) => (s: Session): Session =>
  ({ ...s, parts: s.parts.map((p) => (p.kind === 'finish' && !p.doneAt ? { ...p, ...a } : p)) as Session['parts'] })

/** Deed je de les, de variant of het eindspel van vandaag buiten de training om, dan telt dat ook. Een oude training die je nooit begon blijft zoals hij was. */
export const alsoDone = (key: string, at: number, today: string) => (s: Session): Session => {
  if (s.day !== today && !started(s)) return s
  const opening = s.parts[2], lesson = s.parts.find((p) => p.kind === 'lesson')
  if (opening.item === key) return finishPart('opening', at)(s)
  return lesson && (lesson.type === 'play' ? endgameKey(lesson.id) : lesson.id) === key ? finishPart('lesson', at)(s) : s
}

/** Het eerstvolgende open onderdeel na dit onderdeel (geteld vanaf 0), of -1 als alles klaar is. */
export function nextPart(s: Session, after = -1): number {
  const order = s.parts.map((_, i) => (after + 1 + i) % s.parts.length)
  return order.find((i) => i !== after && !partDone(s.parts[i])) ?? -1
}

export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
function dayBefore(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return dayOf(new Date(y, m - 1, d - 1))
}

/** Hoeveel dagen op rij. Vandaag nog niet geoefend breekt de reeks niet: daar heb je de hele dag voor. */
export function streak(days: Days, today: string): { now: number; best: number } {
  const run = (day: string) => { let n = 0; for (let d = day; days[d]; d = dayBefore(d)) n++; return n }
  return { now: run(days[today] ? today : dayBefore(today)), best: Math.max(0, ...Object.keys(days).map(run)) }
}

// ---------- Uitleg ----------

export const PART_NAME: Record<PartKind, Text> = {
  mistakes: ['Your own mistakes', 'Je eigen fouten'], set: ['My set', 'Mijn set'], finish: ['Finish it', 'Maak het af'], theme: ['Puzzles', 'Puzzels'], opening: ['Opening', 'Opening'], lesson: ['Lesson', 'Les'],
}
export const partName = (p: Part): string => (p.kind === 'lesson' && p.type === 'play' ? t('Endgame', 'Eindspel') : p.kind === 'mistakes' && !p.why ? t('Warming up', 'Opwarmen') : tr(PART_NAME[p.kind]))

const openingOf = (p: OpeningPart) => OPENINGS.find((o) => o.id === p.opening)!
/** Het voordeel dat je had, midden in een zin. */
const advantage = ({ score, me }: FinishPart) => (score.kind === 'mate' ? t(`you could force mate in ${Math.abs(score.value)}`, `kon je mat in ${Math.abs(score.value)} afdwingen`) : t(`you were ${evalText(score, me)}`, `stond je ${evalText(score, me)}`))
/** Wat je in dit onderdeel gaat doen. */
export function partText(p: Part): string {
  switch (p.kind) {
    case 'mistakes': {
      if (!p.why) return t('You have no mistakes from reviews yet, so these are general puzzles.', 'Je hebt nog geen fouten uit reviews, dus dit zijn algemene puzzels.')
      const { own, open, games } = p.why, extra = p.puzzles.length - own
      const from = t(`from ${games} reviewed ${games === 1 ? 'game' : 'games'}.`, `uit ${games} gereviewde ${games === 1 ? 'partij' : 'partijen'}.`)
      return (open > own ? t(`${own} of your ${open} unsolved mistakes, ${from}`, `${own} van je ${open} onopgeloste fouten, ${from}`) : t(`${own} of your own mistakes, ${from}`, `${own} van je eigen fouten, ${from}`))
        + (extra ? t(` Plus ${extra} general.`, ` Plus ${extra} algemeen.`) : '')
    }
    case 'set': return t(`Round ${p.round + 1} of ${SET.rounds}: ${p.puzzles.length} of the ${p.why.size} mistakes in your set.`, `Ronde ${p.round + 1} van ${SET.rounds}: ${p.puzzles.length} van de ${p.why.size} fouten in je set.`)
    case 'finish': {
      const how = endText(p.how), end = `${tr(RESULT[p.result]).toLowerCase()}${how && ` (${how})`}`
      return t(`Against ${p.opponent} (${dayFormat().format(p.date)}) ${advantage(p)}. It ended in a ${end}.`, `Tegen ${p.opponent} (${dayFormat().format(p.date)}) ${advantage(p)}. Het werd ${end}.`)
    }
    case 'theme': return p.why ? t(`${p.puzzles.length} puzzles at your level: ${tr(themeName(p.theme))}.`, `${p.puzzles.length} puzzels op jouw niveau: ${tr(themeName(p.theme))}.`)
      : t(`${p.puzzles.length} mixed puzzles at your level.`, `${p.puzzles.length} puzzels door elkaar, op jouw niveau.`)
    case 'opening': { const o = openingOf(p), { line, trap } = itemsOf(o).find((i) => i.key === p.item)!; return `${tr(o.name)}. ${trap ? t('Trap', 'Valkuil') : t('Line', 'Variant')}: ${tr(line.name)}.` }
    case 'lesson': return p.type === 'lesson' ? `${tr(LESSONS.find((l) => l.id === p.id)!.name)}.` : t(`${tr(ENDGAMES.find((e) => e.id === p.id)!.name)}, against the computer.`, `${tr(ENDGAMES.find((e) => e.id === p.id)!.name)}, tegen de computer.`)
  }
}

/** Waarom dit onderdeel, met het cijfer erbij. Null als er te weinig gegevens waren. */
export function reason(p: Part): string | null {
  if (!p.why) return null
  switch (p.kind) {
    case 'mistakes': case 'set': return null
    case 'finish': {
      const n = p.why.again
      return n ? t(`The won position against ${p.opponent} comes back after ${n} ${n === 1 ? 'day' : 'days'}, so you don’t forget how to win it.`, `De gewonnen stelling tegen ${p.opponent} komt na ${n} ${n === 1 ? 'dag' : 'dagen'} terug, zodat je niet vergeet hoe je hem wint.`)
        : t(`Against ${p.opponent} ${advantage(p)} but you didn’t win, so today you finish that game.`, `Tegen ${p.opponent} ${advantage(p)} maar je won niet, dus vandaag maak je die partij af.`)
    }
    case 'theme': {
      const name = tr(themeName(p.theme)), w = p.why
      return w.from === 'puzzles' ? t(`On the theme “${name}” you solved ${w.solved} of your last ${w.played} puzzles, so you get five more.`, `Bij het thema “${name}” loste je ${w.solved} van je laatste ${w.played} puzzels op, dus je krijgt er vijf bij.`)
        : t(`In your last ${w.games} reviewed games you missed the idea “${name}” ${w.missed} times, so you get five puzzles on it.`, `In je laatste ${w.games} gereviewde partijen miste je ${w.missed} keer het idee “${name}”, dus daarover krijg je vijf puzzels.`)
    }
    case 'opening': {
      const name = tr(openingOf(p).name)
      if ('again' in p.why) { const n = p.why.again; return t(`You learned a line from “${name}” before. After ${n} ${n === 1 ? 'day' : 'days'} it comes back, so you don’t forget it.`, `Je leerde eerder een variant uit “${name}”. Na ${n} ${n === 1 ? 'dag' : 'dagen'} komt die terug, zodat je hem niet vergeet.`) }
      const { score, games } = p.why
      return t(`“${name}” scores ${score}% over ${games} games, so we practise a line from it.`, `“${name}” levert je ${score}% op uit ${games} partijen, dus daar oefenen we iets uit.`)
    }
    case 'lesson': {
      const { tempo, onTime, losses, because } = p.why, percent = Math.round((onTime / losses) * 100), en = speedName(tempo).toLowerCase()
      if (because === 'often') return t(`${percent}% of your lost ${en} games were lost on time (${onTime} of ${losses}), so today there is a lesson about time.`, `${percent}% van je verloren ${tempo}partijen verloor je op tijd (${onTime} van ${losses}), dus vandaag een les over tijd.`)
      if (because === 'rare') return t(`Only ${onTime} of your ${losses} lost ${en} games were lost on time, so there are other lessons you need more than one about time.`, `Van je ${losses} verloren ${tempo}partijen verloor je er maar ${onTime} op tijd, dus een andere les is nu nuttiger dan een tijdles.`)
      if (because === 'last') return t(`You have done the other lessons, so today there is one about ${en}.`, `De andere lessen heb je gedaan, dus vandaag een les over ${tempo}.`)
      if (because === 'again') return t('You have done every lesson, so today you get the one you did longest ago.', 'Je hebt alle lessen gedaan, dus vandaag krijg je die van het langst geleden.')
      return t(`You have done the ${en} lessons about time, so today there is a different lesson.`, `De tijdlessen voor ${tempo} heb je gedaan, dus vandaag een andere les.`)
    }
  }
}

/** Wat Tyrone bovenaan zegt: twee of drie zinnen. */
export function explain(s: Session): string {
  const chosen = s.parts.slice(1)
  const known = chosen.flatMap((p) => reason(p) ?? [])
  if (!known.length) return t('I don’t have enough games and reviews yet to see what you need most. So today you get general exercises. Review a few games and I can choose more precisely.',
    'Ik heb nog te weinig partijen en reviews om te zien wat jij het hardst nodig hebt. Daarom krijg je vandaag algemene oefeningen. Review een paar partijen, dan kan ik gerichter kiezen.')
  const general = chosen.filter((p) => !p.why).map((p) => ({ theme: t('the puzzles', 'de puzzels'), opening: t('the opening', 'de opening'), lesson: t('the lesson', 'de les'), mistakes: '', set: '', finish: '' })[p.kind])
  return [...known, ...(general.length ? [t(`For ${general.join(' and ')} I don’t have enough data yet, so that is a general exercise.`, `Voor ${general.join(' en ')} heb ik nog te weinig gegevens, dus dat is een algemene oefening.`)] : [])].join(' ')
}
