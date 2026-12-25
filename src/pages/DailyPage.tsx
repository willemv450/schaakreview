import { useCallback, useEffect, useRef, useState } from 'react'
import { EndgameTrainer } from '../components/EndgameTrainer'
import { Icon, type IconName } from '../components/Icon'
import { LessonPlayer } from '../components/LessonPlayer'
import { OpeningTrainer } from '../components/OpeningTrainer'
import { PlayOut } from '../components/PlayOut'
import { PuzzleSolver } from '../components/PuzzleSolver'
import { TrainingTabs } from '../components/TrainingTabs'
import { Coach } from '../components/Tyrone'
import { cachedGames, syncGames } from '../lib/chesscom'
import {
  addPuzzle, complete, createSession, dayOf, explain, finishPart, needsNew, nextPart, partDone, partName, partText, playWon, started, streak,
  type Days, type Known, type LessonPart, type MistakesPart, type OpeningPart, type Part, type PartKind, type Session, type SetPart, type ThemePart,
} from '../lib/daily'
import { ENDGAMES } from '../lib/endgames'
import { evaluateMany } from '../lib/engine'
import { positions } from '../lib/facts'
import { backText, chooseWon, type FinishPart } from '../lib/finish'
import { t, tr } from '../lib/i18n'
import { LESSONS, type LessonStates } from '../lib/lessons'
import { roundOf, type MistakeSet } from '../lib/mistakeSet'
import { itemsOf, OPENINGS } from '../lib/openings'
import { FINISH } from '../lib/plan'
import type { DueLine } from '../lib/repeat'
import { lineHref } from '../lib/routes'
import { applyResult, takePuzzle } from '../lib/puzzles'
import { currentSet, endWon, getDaily, getDue, getLessons, getPracticed, getProgress, getReview, getSet, getStats, getSummaries, getThemes, getTrainingProgress, getWon, loadFacts, recordMistake, recordSet, recordThemes, saveSession, saveStats, updateSession, type Progress, type Settings } from '../lib/store'
import { MOOD, saying } from '../lib/tyrone'

const HOME = '#/training/today'
export const PART_ICON: Record<PartKind, IconName> = { mistakes: 'mistakes', set: 'mistakes', finish: 'masters', theme: 'puzzle', opening: 'openings', lesson: 'lessons' }
export const dayCount = (n: number) => t(`${n} ${n === 1 ? 'day' : 'days'}`, `${n} ${n === 1 ? 'dag' : 'dagen'}`)

interface Loaded { session: Session; days: Days; openings: Progress; lessons: LessonStates; due: DueLine[]; set?: MistakeSet }
type Change = (change: (s: Session) => Session) => void

/** Leest alles wat je al deed en maakt daar de training van vandaag van. */
async function compose(settings: Settings, signal: AbortSignal, old?: Session): Promise<Session> {
  const { username, side } = settings
  let games = await cachedGames(username)
  if (!games.length && username) {
    // De allereerste keer: eerst je partijen ophalen. Lukt dat niet, dan worden het algemene oefeningen.
    await syncGames(username, () => {}, signal).catch(() => {})
    games = await cachedGames(username)
  }
  const [summaries, mistakes, training, lessons, practiced, themes, stats] = await Promise.all([getSummaries(), getProgress(), getTrainingProgress(), getLessons(), getPracticed(), getThemes(), getStats()])
  const due = await getDue(side), now = new Date()
  const known: Known = { due, games, username, side, summaries, mistakes, ...training, lessons, practiced, themes }
  const { notWon } = positions(games, await loadFacts(summaries), username).won
  const won = await chooseWon({ games, notWon, username, won: await getWon(), today: dayOf(now) }, getReview, async (fen) => (await evaluateMany([fen], signal))[0])
  signal.throwIfAborted()
  return createSession({ ...known, won, set: await currentSet(known) }, stats, (theme, s) => takePuzzle(theme, side, s), now, old)
}

/** De training van vandaag. `part` is het onderdeel (1 tot 4) of 'extra'; zonder `part` zie je het overzicht. */
export function DailyPage({ part, settings, onChange }: { part?: string; settings: Settings; onChange: (s: Settings) => void }) {
  const [data, setData] = useState<Loaded | null>(null)
  const [error, setError] = useState('')
  /** Gaat omhoog bij opnieuw proberen en bij een nieuwe training. */
  const [round, setRound] = useState({ n: 0, fresh: false })

  useEffect(() => {
    const ctrl = new AbortController(), live = () => !ctrl.signal.aborted
    setError('')
    setData(null)
    ;(async () => {
      const { session: old, days } = await getDaily()
      let session = old
      if (round.fresh || needsNew(old, days, dayOf(new Date()))) {
        session = await compose(settings, ctrl.signal, old)
        if (!live()) return
        await saveSession(session)
      }
      const [training, lessons, due, set] = await Promise.all([getTrainingProgress(), getLessons(), getDue(settings.side), getSet()])
      if (live()) setData({ session: session!, days, openings: training.openings, lessons, due, set })
    })().catch((e: Error) => { if (live()) setError(e instanceof TypeError ? t('The puzzles could not be loaded. Check your connection and try again.', 'De puzzels konden niet worden geladen. Controleer je verbinding en probeer het opnieuw.') : e.message) })
    return () => ctrl.abort()
    // Alleen je naam en kleur bepalen de keuze; geluid aan- of uitzetten begint niet opnieuw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, settings.username, settings.side])

  const change = useCallback<Change>(async (f) => {
    const session = await updateSession(f)
    const { days } = await getDaily(), set = await getSet()
    if (session) setData((d) => d && { ...d, session, days, set })
  }, [])

  const title = t('Today’s training', 'Training van vandaag')
  if (!data) return (
    <div className="page">
      <div className="heading"><h1>{title}</h1></div>
      {error ? <div className="notice"><p>{error}</p><div className="actions"><button onClick={() => setRound((r) => ({ ...r, n: r.n + 1 }))}>{t('Try again', 'Opnieuw proberen')}</button></div></div>
        : <p className="muted" role="status">{t('Putting your training together…', 'Je training samenstellen…')}</p>}
    </div>
  )
  const index = part === 'extra' ? EXTRA : Number(part) - 1
  if (partAt(data.session, index)) return <PartPage key={index} index={index} data={data} settings={settings} onChange={onChange} change={change} />
  return <Overview data={data} title={title} onNew={() => setRound((r) => ({ n: r.n + 1, fresh: true }))} />
}

/** De les onder de training heeft geen nummer. */
const EXTRA = -1
const partAt = (s: Session, index: number): Part | undefined => (index === EXTRA ? s.extra : s.parts[index])

function Overview({ data, title, onNew }: { data: Loaded; title: string; onNew: () => void }) {
  const { session, days } = data
  const today = dayOf(new Date()), run = streak(days, today)
  const ready = complete(session), next = nextPart(session), busy = started(session)
  const row = (p: Part, href: string) => {
    const done = partDone(p)
    const inside = <>
      <Icon name={done ? 'check' : PART_ICON[p.kind]} />
      <span><b>{partName(p)}</b><span className="muted">{partText(p)}</span></span>
      <small className={done ? 'known' : 'muted'}>{status(p)}</small>
    </>
    return <li key={p.kind} className={done ? 'done' : ''}>{done ? <div>{inside}</div> : <a href={href}>{inside}</a>}</li>
  }
  return (
    <div className="page">
      <div className="heading">
        <div><h1>{title}</h1><p className="muted">{t('Four short parts, 15 to 20 minutes in all.', 'Vier korte onderdelen, samen 15 tot 20 minuten.')}</p></div>
        {run.best > 0 && <p className="streak"><b>{run.now}</b> {t(`${run.now === 1 ? 'day' : 'days'} in a row, best ${run.best}`, `${run.now === 1 ? 'dag' : 'dagen'} op rij, beste ${run.best}`)}</p>}
      </div>
      <TrainingTabs current="today" />
      {ready ? <Coach mood={MOOD.bye} tone="ok" title={t('Training finished!', 'Training klaar!')} says={saying('bye', session.day)}>
          <p>{run.now > 1 ? t(`That makes ${dayCount(run.now)} in a row.`, `Dat is ${dayCount(run.now)} op rij.`) : t('Day one is done.', 'De eerste dag is binnen.')} {t('There is a new training tomorrow.', 'Morgen staat er een nieuwe training klaar.')}</p>
        </Coach>
        : <Coach mood={MOOD.greeting} says={saying('greeting', session.day)} title={!busy ? t('This is why you train this today', 'Daarom train je dit vandaag') : session.day !== today ? t('You can still finish your last training', 'Je vorige training kun je nog afmaken') : t('Pick up where you left off', 'Ga verder waar je was')}>
          <p>{explain(session)}</p>
        </Coach>}
      <ol className="parts">
        {session.parts.map((p, i) => row(p, `${HOME}/${i + 1}`))}
      </ol>
      {session.v === 2 && !session.extra && <p className="muted">{t('No won position is waiting for you today, so there is a lesson instead.', 'Er wacht vandaag geen gewonnen stelling op je, dus krijg je een les.')} <a href="#/games">{t('Review more games to find new ones.', 'Review meer partijen om nieuwe te vinden.')}</a></p>}
      <div className="actions">
        {!ready && <a className="button primary" href={`${HOME}/${next + 1}`}>{busy ? t('Continue', 'Verder') : t('Start', 'Begin')}: {partName(session.parts[next])}</a>}
        {ready && <a className="button primary" href="#/games">{t('To your games', 'Naar je partijen')}</a>}
        {!ready && (!busy || session.day !== today) && <button onClick={onNew}>{t('Make a new training', 'Maak een nieuwe training')}</button>}
      </div>
      {session.extra && <section className="block repeats">
        <h2>{t('Extra', 'Extra')}</h2>
        <p className="muted">{t('Only if you feel like it. It doesn’t count for your days in a row.', 'Alleen als je zin hebt. Het telt niet mee voor je dagen op rij.')}</p>
        <ol className="parts">{row(session.extra, `${HOME}/extra`)}</ol>
      </section>}
      {data.set && roundOf(data.set, 0) && <section className="block repeats"><h2>{t('Rounds of your set', 'Rondes van je set')}</h2><Rounds set={data.set} /></section>}
      <DueLines due={data.due} session={session} />
    </div>
  )
}

/** Per ronde: hoeveel in één keer goed, en hoe lang je erover deed. */
function Rounds({ set }: { set: MistakeSet }) {
  const time = (ms: number) => `${Math.floor(Math.round(ms / 1000) / 60)}:${String(Math.round(ms / 1000) % 60).padStart(2, '0')}`
  return (
    <table className="rounds">
      <thead><tr><th scope="col">{t('Round', 'Ronde')}</th><th scope="col">{t('Right first time', 'In één keer goed')}</th><th scope="col">{t('Time', 'Tijd')}</th></tr></thead>
      <tbody>{set.rounds.map((_, i) => { const r = roundOf(set, i); return r && <tr key={i}><th scope="row">{i + 1}</th><td>{t(`${r.right} of ${r.size}`, `${r.right} van ${r.size}`)}</td><td>{time(r.ms)}</td></tr> })}</tbody>
    </table>
  )
}

/** Zoveel lijnen tegelijk in beeld; daarna schuift de rest door. */
const SHOWN = 5
/** Geleerde openingslijnen die vandaag terugkomen, naast de lijn die al in de training zit. */
function DueLines({ due, session }: { due: DueLine[]; session: Session }) {
  const part = session.parts[2], list = due.filter((d) => partDone(part) || d.key !== part.item)
  if (!list.length) return null
  return (
    <section className="block repeats">
      <h2>{t('Opening lines to repeat', 'Openingslijnen om te herhalen')}</h2>
      <p className="muted">{t('You learned these. They come back after 1, 3, 7 and 14 days.', 'Deze heb je geleerd. Ze komen terug na 1, 3, 7 en 14 dagen.')}{list.length > SHOWN && t(` ${list.length} are waiting, these come first.`, ` Er wachten er ${list.length}, deze gaan voor.`)}</p>
      <ol className="parts">{list.slice(0, SHOWN).map((d) => {
        const o = OPENINGS.find((x) => x.id === d.opening)!, { line, trap } = itemsOf(o).find((x) => x.key === d.key)!
        return <li key={d.key}><a href={lineHref(d.key)}><Icon name="openings" /><span><b>{tr(o.name)}</b><span className="muted">{trap && `${t('Trap', 'Valkuil')}: `}{tr(line.name)}</span></span><small className="muted">{t(`after ${dayCount(d.days)}`, `na ${dayCount(d.days)}`)}</small></a></li>
      })}</ol>
    </section>
  )
}

function status(p: Part): string {
  if (p.kind === 'finish') return p.ended === 'clean' ? t('Finished', 'Gehaald') : p.ended === 'helped' ? t('With help', 'Met hulp') : p.ended ? t('Back tomorrow', 'Morgen weer') : p.ucis.length ? t('Started', 'Begonnen') : ''
  if (!('results' in p)) return p.doneAt ? t('Done', 'Klaar') : ''
  const { length } = p.puzzles, right = p.results.filter(Boolean).length
  return partDone(p) ? t(`${right} of ${length} solved`, `${right} van ${length} opgelost`) : p.results.length ? t(`${p.results.length} of ${length} done`, `${p.results.length} van ${length} gedaan`) : ''
}

function PartPage({ index, data, settings, onChange, change }: { index: number; data: Loaded; settings: Settings; onChange: (s: Settings) => void; change: Change }) {
  const { session } = data
  const part = partAt(session, index)!
  // Wat klaar was toen je binnenkwam. Word je hier klaar, dan blijft het bord gewoon staan.
  const [wasDone] = useState(() => partDone(part))
  const to = nextPart(session, index)
  const href = to < 0 ? HOME : `${HOME}/${to + 1}`
  const label = to < 0 ? index === EXTRA ? t('Back to the training', 'Terug naar de training') : t('Finish the training', 'Training afronden') : `${t('Next', 'Verder')}: ${partName(session.parts[to])}`
  const after = <a className="button primary" href={href}>{label}</a>
  return (
    <div className="page wide">
      <div className="heading"><div><a className="back" href={HOME}>← {index === EXTRA ? t('Today’s training, extra', 'Training van vandaag, extra') : t(`Today’s training, part ${index + 1} of ${session.parts.length}`, `Training van vandaag, onderdeel ${index + 1} van ${session.parts.length}`)}</a><h1>{partName(part)}</h1></div></div>
      {wasDone ? <div className="empty"><p>{t('You have already finished this part.', 'Dit onderdeel heb je al gedaan.')}</p><div className="actions">{after}</div></div>
        : part.kind === 'opening' ? <OpeningBody part={part} data={data} change={change} after={after} />
        : part.kind === 'lesson' ? <LessonBody part={part} data={data} settings={settings} change={change} after={after} />
        : part.kind === 'finish' ? <FinishBody part={part} settings={settings} onChange={onChange} change={change} after={after} />
        : <Puzzles part={part} set={data.set} change={change} next={{ href, label }} />}
    </div>
  )
}

function Puzzles({ part, set, change, next }: { part: MistakesPart | SetPart | ThemePart; set?: MistakeSet; change: Change; next: { href: string; label: string } }) {
  const [at, setAt] = useState(part.results.length)
  const total = part.puzzles.length, puzzle = part.puzzles[at], last = at === total - 1
  async function result(ok: boolean, ms: number) {
    if (part.kind === 'set') await recordSet(part.round, puzzle.id, ok, ms)
    if (puzzle.mistake) await recordMistake(puzzle.id, ok)
    else {
      await saveStats(applyResult(await getStats(), puzzle, ok))
      await recordThemes(puzzle.themes, ok)
    }
    change(addPuzzle(part.kind, ok))
  }
  return (
    <PuzzleSolver key={at} puzzle={puzzle} onResult={result} hidePlayed={part.kind === 'set' && part.round > 0} nextLabel={last ? next.label : undefined} onNext={() => { if (last) location.hash = next.href; else setAt(at + 1) }}>
      <div className="tally">
        <p>{t(`Puzzle ${at + 1} of ${total}`, `Puzzel ${at + 1} van ${total}`)}</p>
        <progress value={part.results.length} max={total} aria-label={t('Progress in this part', 'Voortgang in dit onderdeel')} />
        <p className="muted">{partText(part)}</p>
        {part.kind === 'set' && partDone(part) && set && roundOf(set, part.round) && <Rounds set={set} />}
      </div>
    </PuzzleSolver>
  )
}

function OpeningBody({ part, data, change, after }: { part: OpeningPart; data: Loaded; change: Change; after: React.ReactNode }) {
  return <OpeningTrainer opening={OPENINGS.find((o) => o.id === part.opening)!} initial={data.openings} only={part.item} memory={!!part.why && 'again' in part.why} after={after} onDone={() => change(finishPart('opening', Date.now()))} />
}

function FinishBody({ part, settings, onChange, change, after }: { part: FinishPart; settings: Settings; onChange: (s: Settings) => void; change: Change; after: React.ReactNode }) {
  const [back, setBack] = useState('')
  const ending = useRef(false)
  async function end(how: NonNullable<FinishPart['ended']>) {
    if (ending.current) return
    ending.current = true
    const now = new Date()
    setBack(backText((await endWon(part, how, now)).due, dayOf(now)))
    change((s) => s)
  }
  return <PlayOut fen={part.fen} me={part.me} settings={settings} onChange={onChange}
    intro={`${partText(part)} ${t(`Now win it: give mate, or be at +${FINISH.hold / 100} or better after ${FINISH.moves} moves. Below +${FINISH.lost / 100} your advantage is gone.`, `Win hem nu: zet mat, of sta na ${FINISH.moves} zetten op +${FINISH.hold / 100} of beter. Onder +${FINISH.lost / 100} is je voordeel weg.`)}`}
    goal={{ start: part, save: (a) => change(playWon(a)), end, ended: part.ended, back, after }} />
}

function LessonBody({ part, data, settings, change, after }: { part: LessonPart; data: Loaded; settings: Settings; change: Change; after: React.ReactNode }) {
  const done = () => change(finishPart('lesson', Date.now()))
  if (part.type === 'lesson') {
    const lesson = LESSONS.find((l) => l.id === part.id)!
    return <LessonPlayer lesson={lesson} startAt={data.lessons[lesson.id]?.step} after={after} onDone={done} />
  }
  const endgame = ENDGAMES.find((e) => e.id === part.id)!
  return <><p className="muted">{tr(endgame.name)}</p><EndgameTrainer endgame={endgame} side={settings.side === 'b' ? 'b' : 'w'} after={after} onDone={done} /></>
}
