import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { dayOf, complete, needsNew, nextPart, partDone, partName, PART_NAME, started, streak, type Days, type PartKind, type Session } from '../lib/daily'
import { cachedGames, colorOf, dayFormat, RESULT, resultOf, sides, speedName, type Game } from '../lib/chesscom'
import { t, tr } from '../lib/i18n'
import { LESSONS, nextLesson, type LessonStates } from '../lib/lessons'
import { mistakePuzzles, takePuzzle, type Puzzle } from '../lib/puzzles'
import { lessonProgress, mainTimeClass, nextOpening, ratingSeries, type RatingPoint } from '../lib/stats'
import { backupAge, backupMessage, needsBackup, saveBackup } from '../lib/backup'
import { getBackupAt, getDaily, getDue, getLessons, getProgress, getStats, getSummaries, getTrainingProgress, type MistakeProgress, type Progress, type PuzzleStats, type Settings, type Summary } from '../lib/store'
import { Icon, type IconName } from '../components/Icon'
import { MiniBoard } from '../components/MiniBoard'
import { useGames } from '../components/useGames'
import { dayCount, PART_ICON } from './DailyPage'
import { BOT_HREF, openingHref } from '../lib/routes'

const DAY = 86_400_000

interface Saved { summaries: Record<string, Summary>; stats: PuzzleStats; mistakes: MistakeProgress; openings: Progress; endgames: Progress; lessons: LessonStates; session?: Session; days: Days; due: number; backupAt?: number }

export function HomePage({ settings }: { settings: Settings }) {
  const { username } = settings
  const { games, syncing, error, retry } = useGames(username)
  const [saved, setSaved] = useState<Saved | null>(null)

  useEffect(() => {
    Promise.all([getSummaries(), getStats(), getProgress(), getTrainingProgress(), getLessons(), getDaily(), getDue(settings.side), getBackupAt()])
      .then(([summaries, stats, mistakes, training, lessons, daily, due, backupAt]) => setSaved({ summaries, stats, mistakes, ...training, lessons, ...daily, due: due.length, backupAt }))
  }, [settings.side])

  return (
    <div className="page wide home">
      <div className="heading">
        <h1>{username ? t('Welcome back', 'Welkom terug') : t('Welcome to Chess Review', 'Welkom bij Chess Review')}</h1>
        {username && <p className="muted">{username}</p>}
      </div>
      {saved && <BackupReminder at={saved.backupAt} reviews={Object.keys(saved.summaries).length} />}
      <div className="home-grid">
        <TodayCard saved={saved} />
        <GamesCard username={username} games={games} syncing={syncing} error={error} retry={retry} summaries={saved?.summaries} />
        <PuzzleCard settings={settings} saved={saved} />
        <LessonCard settings={settings} saved={saved} />
        <InsightsCard username={username} games={games} syncing={syncing} />
      </div>
    </div>
  )
}

/** Is je laatste back-up te oud, dan kun je er hier meteen een maken. */
function BackupReminder({ at, reviews }: { at?: number; reviews: number }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  if (!needsBackup(at, reviews)) return null
  async function download() {
    setBusy(true)
    try {
      const how = await saveBackup()
      setDone(how !== 'cancelled')
      setMessage(backupMessage(how))
    } catch (e) { setMessage((e as Error).message) }
    setBusy(false)
  }
  return (
    <div className="notice reminder">
      <p role="status">{message || (at == null
        ? t('Your reviews and progress are stored only in this browser. Download a backup, so you don’t lose them.', 'Je reviews en voortgang staan alleen in deze browser. Download een back-up, dan raak je ze niet kwijt.')
        : t(`Your last backup is ${backupAge(at)} days old.`, `Je laatste back-up is ${backupAge(at)} dagen oud.`))}</p>
      {!done && <button disabled={busy} onClick={download}>{t('Download backup', 'Back-up downloaden')}</button>}
    </div>
  )
}

function Card({ icon, title, children, actions }: { icon: IconName; title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="home-card">
      <h2><Icon name={icon} />{title}</h2>
      <div className="home-body">{children}</div>
      {actions && <div className="home-actions">{actions}</div>}
    </section>
  )
}

const NeedName = ({ text }: { text: string }) => (
  <div className="home-empty"><p>{text}</p><a className="button" href="#/settings">{t('Add your username', 'Vul je gebruikersnaam in')}</a></div>
)

function GamesCard({ username, games, syncing, error, retry, summaries }: { username: string; games: Game[] | null; syncing: boolean; error: string; retry: () => void; summaries?: Record<string, Summary> }) {
  const title = t('Review Games', 'Partijen reviewen')
  const bot = <a className="button" href={BOT_HREF}>{t('Play against Tyrone', 'Speel tegen Tyrone')}</a>
  if (!username) return <Card icon="games" title={title} actions={bot}><NeedName text={t('Add your chess.com username to see your latest games here.', 'Vul je gebruikersnaam van chess.com in om hier je laatste partijen te zien.')} /></Card>
  if (!games?.length) return (
    <Card icon="games" title={title} actions={bot}>
      {error ? <div className="home-empty"><p>{error}</p><button onClick={retry}>{t('Try again', 'Opnieuw proberen')}</button></div>
        : <p className="muted">{syncing ? t('Fetching your games…', 'Je partijen ophalen…') : t('This account has no games yet.', 'Er staan nog geen partijen op dit account.')}</p>}
    </Card>
  )
  const day = dayFormat()
  const strip = games.slice(0, 20).reverse()
  const latest = games[0]
  return (
    <Card icon="games" title={title} actions={<>
      <a className="button primary" href={`#/game/${latest.id}`}>{summaries?.[latest.id] ? t('Open latest review', 'Open laatste review') : t('Review latest game', 'Review laatste partij')}</a>
      <a className="button" href="#/games">{t('All games', 'Alle partijen')}</a>
      {bot}
    </>}>
      <div className="result-strip" role="img" aria-label={t(`Results of your last ${strip.length} games, oldest first`, `Uitslagen van je laatste ${strip.length} partijen, oudste eerst`)}>
        {strip.map((g) => <i key={g.id} className={resultOf(sides(g, username).me)} />)}
      </div>
      <ul className="home-games">
        {games.slice(0, 4).map((g) => {
          const { me, them } = sides(g, username)
          const r = resultOf(me)
          const accuracy = summaries?.[g.id]?.accuracy[colorOf(g, username)]
          return (
            <li key={g.id}><a href={`#/game/${g.id}`} className={r}>
              <span className="hg-result">{tr(RESULT[r])}</span>
              <span className="hg-who"><b>{them.name}</b> <span className="muted">{them.rating}</span><small>{speedName(g.timeClass)}, {day.format(g.endTime)}</small></span>
              <span className="hg-score">{accuracy != null ? <b>{accuracy.toFixed(1)}%</b> : <span className="hg-cta">{t('Review', 'Review')}</span>}</span>
            </a></li>
          )
        })}
      </ul>
    </Card>
  )
}

const KINDS: PartKind[] = ['set', 'theme', 'opening', 'finish']

/** De training van vandaag: wat er klaar is en je reeks. De training zelf wordt pas gemaakt als je hem opent. */
function TodayCard({ saved }: { saved: Saved | null }) {
  const today = dayOf(new Date()), days = saved?.days ?? {}, run = streak(days, today)
  const session = saved && !needsNew(saved.session, days, today) ? saved.session : undefined
  const ready = !!session && complete(session), busy = !!session && started(session)
  const done = session?.parts.filter(partDone).length ?? 0
  const text = ready ? t('Finished for today. There is a new training tomorrow.', 'Klaar voor vandaag. Morgen staat er een nieuwe.')
    : busy ? t(`${done} of 4 parts done. Pick up where you left off.`, `${done} van 4 onderdelen klaar. Ga verder waar je was.`)
    : t('Four short parts, chosen from your own games. 15 to 20 minutes.', 'Vier korte onderdelen, gekozen uit je eigen partijen. 15 tot 20 minuten.')
  return (
    <section className="home-card today-card">
      <h2><Icon name="today" />{t('Today’s training', 'Training van vandaag')}</h2>
      <p>{text}</p>
      <ol className="today-parts">{KINDS.map((k, i) => {
        const part = session?.parts[i], ok = !!part && partDone(part)
        return <li key={k} className={ok ? 'known' : 'muted'}><Icon name={ok ? 'check' : PART_ICON[part?.kind ?? k]} /> {part ? partName(part) : k === 'theme' ? t('Puzzles or lesson', 'Puzzels of les') : tr(PART_NAME[k])}</li>
      })}</ol>
      {!!saved?.due && <p><a href="#/training/today">{t(`${saved.due} opening ${saved.due === 1 ? 'line' : 'lines'} to repeat today`, `${saved.due} ${saved.due === 1 ? 'openingslijn' : 'openingslijnen'} om vandaag te herhalen`)}</a></p>}
      <div className="home-actions">
        <a className={`button ${ready ? '' : 'primary'}`} href={busy && !ready ? `#/training/today/${nextPart(session!) + 1}` : '#/training/today'}>{ready ? t('See the result', 'Bekijk het resultaat') : busy ? t('Continue', 'Verder') : t('Start', 'Begin')}</a>
        <span className="muted">{run.now ? t(`${dayCount(run.now)} in a row, best ${run.best}`, `${dayCount(run.now)} op rij, beste ${run.best}`) : t('Finish all four parts to start a streak.', 'Maak alle vier af en je reeks begint.')}</span>
      </div>
    </section>
  )
}

function PuzzleCard({ settings, saved }: { settings: Settings; saved: Saved | null }) {
  const { username, side } = settings
  const [puzzle, setPuzzle] = useState<{ p: Puzzle; href: string; open: number } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!saved) return
    let live = true
    ;(async () => {
      // Dezelfde volgorde als bij Mijn fouten, zodat de knop precies deze puzzel opent.
      const mine = username ? mistakePuzzles(await cachedGames(username), saved.summaries, saved.mistakes, username) : []
      const open = mine.filter((p) => !saved.mistakes[p.id]?.solvedAt).length
      const p = mine[0] ?? await takePuzzle('mix', side, saved.stats)
      if (live) setPuzzle({ p, open, href: mine[0] ? '#/puzzles/mistakes' : `#/puzzles/level/${p.id}` })
    })().catch((e: Error) => { if (live) setError(e.message) })
    return () => { live = false }
  }, [saved, username, side])

  const stats = saved?.stats
  const toMove = puzzle && puzzle.p.fen.split(' ')[1] === 'w' ? t('White to move', 'Wit aan zet') : t('Black to move', 'Zwart aan zet')
  return (
    <Card icon="puzzle" title={t('Puzzle Center', 'Puzzelcentrum')} actions={<>
      {puzzle && <a className="button primary" href={puzzle.href}>{t('Solve this puzzle', 'Los deze puzzel op')}</a>}
      <a className="button" href="#/puzzles/mistakes">{t('My mistakes', 'Mijn fouten')}{puzzle?.open ? ` (${puzzle.open})` : ''}</a>
      <a className="button" href="#/puzzles/level">{t('At your level', 'Op jouw niveau')}</a>
    </>}>
      <div className="home-puzzle">
        {puzzle ? <a href={puzzle.href} className="mini-link"><MiniBoard fen={puzzle.p.fen} orientation={puzzle.p.fen.split(' ')[1] === 'w' ? 'w' : 'b'} label={`${t('Puzzle', 'Puzzel')}: ${toMove}`} /></a>
          : <div className="mini-board placeholder">{error ? <p>{error}</p> : <p className="muted">{t('Loading puzzle…', 'Puzzel laden…')}</p>}</div>}
        <div className="home-stats">
          <p><small>{t('Puzzle rating', 'Puzzelrating')}</small><b className="big">{stats?.rating ?? '–'}</b></p>
          <p><small>{t('Streak', 'Reeks')}</small><b>{stats?.streak ?? 0}</b> <span className="muted">{t(`best ${stats?.bestStreak ?? 0}`, `beste ${stats?.bestStreak ?? 0}`)}</span></p>
          {puzzle && <p><b>{toMove}</b><small>{puzzle.p.mistake ? tr(puzzle.p.source.text) : `${t('Puzzle rating', 'Puzzelrating')} ${puzzle.p.rating}`}</small></p>}
        </div>
      </div>
    </Card>
  )
}

function LessonCard({ settings, saved }: { settings: Settings; saved: Saved | null }) {
  const p = saved && lessonProgress(saved.openings, saved.endgames)
  const next = saved && nextOpening(saved.openings, settings.side)
  const lesson = saved && nextLesson(saved.lessons)
  const bar = (name: string, href: string, done: number, total: number, unit: string) => (
    <a className="lesson" href={href}>
      <span><b>{name}</b><span className="muted">{done} {t('of', 'van')} {total} {unit}</span></span>
      <progress value={done} max={total} aria-label={`${name}: ${done} ${t('of', 'van')} ${total}`} />
    </a>
  )
  return (
    <Card icon="training" title={t('Lesson Center', 'Lescentrum')} actions={<>
      {lesson && <a className="button primary" href={`#/lessons/${lesson.category}/${lesson.id}`}>{saved.lessons[lesson.id]?.step ? t('Continue', 'Verder') : t('Start', 'Begin')}: {tr(lesson.name)}</a>}
      <a className="button" href={next ? openingHref(next) : '#/training/openings'}>{t('Continue with openings', 'Verder met openingen')}</a>
    </>}>
      {!p ? <p className="muted">{t('Loading…', 'Laden…')}</p> : <div className="lessons">
        {bar(t('Lessons', 'Lessen'), '#/lessons', LESSONS.filter((l) => saved.lessons[l.id]?.doneAt).length, LESSONS.length, t('lessons done', 'lessen klaar'))}
        {bar(t('Openings', 'Openingen'), '#/training/openings', p.lines.done, p.lines.total, t('lines learned', 'varianten geleerd'))}
        {bar(t('Endgame', 'Eindspel'), '#/training/endgame', p.endgames.done, p.endgames.total, t('endgames completed', 'eindspelen gelukt'))}
        <a className="lesson" href="#/training/middlegame">
          <span><b>{t('Middlegame', 'Middenspel')}</b><span className="muted">{t('10 puzzle sets, from king attacks to defending', '10 puzzelreeksen, van koningsaanval tot verdedigen')}</span></span>
        </a>
      </div>}
    </Card>
  )
}

function InsightsCard({ username, games, syncing }: { username: string; games: Game[] | null; syncing: boolean }) {
  const data = useMemo(() => {
    const tc = games && mainTimeClass(games)
    if (!games || !tc) return null
    const recent = ratingSeries(games, username, tc, Date.now() - 90 * DAY)
    // Weinig gespeeld de laatste tijd: dan de laatste 30 partijen in dit tempo.
    const points = recent.length >= 2 ? recent : ratingSeries(games, username, tc).slice(-30)
    return { tc, points, recent: recent.length >= 2 }
  }, [games, username])
  const title = t('Insights', 'Inzichten')
  if (!username) return <Card icon="insights" title={title}><NeedName text={t('Your rating history appears here once your games are loaded.', 'Hier komt het verloop van je rating zodra je partijen geladen zijn.')} /></Card>
  if (!data || data.points.length < 2) return <Card icon="insights" title={title}><p className="muted">{syncing ? t('Fetching your games…', 'Je partijen ophalen…') : t('Play a few rated games to see your rating history here.', 'Speel een paar rated partijen om hier het verloop van je rating te zien.')}</p></Card>
  const { points } = data
  const now = points.at(-1)!.rating
  const change = now - points[0].rating
  const period = data.recent ? t('last 90 days', 'laatste 90 dagen') : t(`last ${points.length} games`, `laatste ${points.length} partijen`)
  return (
    <Card icon="insights" title={title} actions={<a className="button primary" href="#/insights">{t('Open insights', 'Open inzichten')}</a>}>
      <div className="home-rating">
        <p><small>{speedName(data.tc)}, {period}</small><b className="big">{now}</b> <span className={change >= 0 ? 'up' : 'down'}>{change >= 0 ? '+' : ''}{change}</span></p>
        <Sparkline points={points} label={t(`${speedName(data.tc)} rating from ${points[0].rating} to ${now}, over ${points.length} games`, `${speedName(data.tc)}-rating van ${points[0].rating} naar ${now}, over ${points.length} partijen`)} />
        <p className="muted">{t(`Based on ${points.length} rated games.`, `Gebaseerd op ${points.length} rated partijen.`)}</p>
      </div>
    </Card>
  )
}

export function Sparkline({ points, label }: { points: RatingPoint[]; label: string }) {
  const ratings = points.map((p) => p.rating)
  const lo = Math.min(...ratings), hi = Math.max(...ratings)
  const y = (r: number) => 36 - ((r - lo) / (hi - lo || 1)) * 32
  const day = dayFormat()
  const line = points.map((p, i) => `${(i / (points.length - 1)) * 100},${y(p.rating).toFixed(1)}`).join(' ')
  return (
    <div>
      <div className="spark" role="img" aria-label={label}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden><polyline points={line} /></svg>
        <span className="muted">{hi}</span><span className="muted">{lo}</span>
      </div>
      <div className="spark-dates muted"><span>{day.format(points[0].time)}</span><span>{day.format(points.at(-1)!.time)}</span></div>
    </div>
  )
}
