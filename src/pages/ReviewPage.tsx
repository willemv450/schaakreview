import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Chess } from 'chess.js'
import { LABELS, scoreText, whiteWin, type Color } from '../lib/analysis'
import { cachedGames, clocks, colorOf, openingOf, sides, syncGames, type Game } from '../lib/chesscom'
import { analyseGame, loadMoves } from '../lib/engine'
import { idea } from '../lib/coach'
import { prettySan, reviewSay } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { applyUci, REVIEW_VERSION, uciOf, type GameReview, type ReviewMove } from '../lib/review'
import { playMove } from '../lib/sound'
import { asGame, isBot } from '../lib/bot'
import { getBots, getReview, saveReview, type Settings } from '../lib/store'
import { lessonFor } from '../lib/openings'
import { BOT_HREF, openingHref, playGameHref } from '../lib/routes'
import { Board } from '../components/Board'
import { PlayLink, PlayOut } from '../components/PlayOut'
import { EvalGraph } from '../components/EvalGraph'
import { Badge, labelName } from '../components/labels'
import { Coach, type Tone } from '../components/Tyrone'
import { reviewMood, saying, type Mood, type Moment } from '../lib/tyrone'
import { Side } from '../components/Side'

async function findGame(id: string, username: string, signal: AbortSignal): Promise<Game> {
  if (isBot(id)) {
    const mine = (await getBots()).done.find((g) => g.id === id)
    if (!mine) throw new Error(t('This game is no longer kept. Only your last 20 games against the bot are.', 'Deze partij is niet meer bewaard. Alleen je laatste 20 partijen tegen de bot blijven staan.'))
    return asGame(mine, username)
  }
  const find = (g: Game[]) => g.find((x) => x.id === id)
  const known = find(await cachedGames(username))
  if (known) return known
  await syncGames(username, () => {}, signal)
  const game = find(await cachedGames(username))
  if (!game) throw new Error(t('This game is not among your games.', 'Deze partij staat niet tussen je partijen.'))
  return game
}

/** `playing`: verder spelen tegen Stockfish vanaf zet `startPly`, in plaats van de review. */
export function ReviewPage({ id, startPly, playing, settings, onChange }: { id: string; startPly: number; playing: boolean; settings: Settings; onChange: (s: Settings) => void }) {
  const { depth } = settings
  // Tegen de bot kun je ook spelen zonder naam van chess.com.
  const username = settings.username || (isBot(id) ? t('You', 'Jij') : '')
  const [game, setGame] = useState<Game | null>(null)
  const [review, setReview] = useState<GameReview | null>(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    const live = () => !ctrl.signal.aborted
    setError('')
    setProgress(0)
    ;(async () => {
      const g = await findGame(id, username, ctrl.signal)
      if (!live()) return
      setGame(g)
      const saved = attempt ? undefined : await getReview(id)
      if (!live()) return
      if (saved?.version === REVIEW_VERSION) return setReview(saved)
      const fresh = await analyseGame(g, depth, ctrl.signal, setProgress)
      await saveReview(fresh)
      if (live()) setReview(fresh)
    })().catch((e: Error) => { if (live()) setError(e instanceof TypeError ? t('chess.com cannot be reached. Check your internet connection.', 'chess.com is niet bereikbaar. Controleer je internetverbinding.') : e.message) })
    return () => ctrl.abort()
  }, [id, username, depth, attempt])

  if (!game) return <div className="page">{error ? <div className="notice"><p>{error}</p><a href={isBot(id) ? BOT_HREF : '#/games'}>{t('Back to your games', 'Terug naar je partijen')}</a></div> : <p className="muted">{t('Loading game…', 'Partij laden…')}</p>}</div>
  if (playing) return <PlayFrom game={game} username={username} ply={startPly} settings={settings} onChange={onChange} />
  return <Viewer {...{ game, review, progress, error, username, startPly }} redo={() => { setReview(null); setAttempt((n) => n + 1) }} />
}

function PlayFrom({ game, username, ply, settings, onChange }: { game: Game; username: string; ply: number; settings: Settings; onChange: (s: Settings) => void }) {
  const { moves } = useMemo(() => loadMoves(game.pgn), [game])
  const at = Math.min(ply, moves.length), fen = moves[at - 1]?.after ?? moves[0]?.before ?? new Chess().fen()
  const move = Math.floor(at / 2) + 1
  return (
    <div className="page wide">
      <div className="heading"><div><a className="back" href={`#/game/${game.id}/${at}`}>← {t('Back to the review', 'Terug naar de review')}</a><h1>{t('Play on against Stockfish', 'Verder tegen Stockfish')}</h1></div></div>
      <PlayOut key={fen} fen={fen} me={colorOf(game, username)} settings={settings} onChange={onChange}
        intro={t(`You continue your game against ${sides(game, username).them.name} from move ${move}.`, `Je speelt je partij tegen ${sides(game, username).them.name} verder vanaf zet ${move}.`)} />
    </div>
  )
}

interface ViewerProps { game: Game; review: GameReview | null; progress: number; error: string; username: string; startPly: number; redo: () => void }

const ICON = { first: '⏮', previous: '◀', next: '▶', last: '⏭' }

/** Alleen bij je eigen zetten maakt Tyrone soms een grap, nooit over je tegenstander. */
function momentOf(m: ReviewMove, mine: boolean, queen: boolean): Moment | null {
  if (!mine) return null
  if (m.scoreAfter.winner === m.color) return 'mate'
  if (m.label === 'brilliant') return 'brilliant'
  if (m.label === 'great' || m.label === 'best') return 'good'
  if (queen && (m.label === 'blunder' || m.label === 'mistake')) return 'queenLost'
  if (m.label === 'blunder') return 'blunder'
  if (m.label === 'mistake' || m.label === 'miss') return 'mistake'
  return null
}
const BAD = ['mistake', 'miss', 'blunder']

function Viewer({ game, review, progress, error, username, startPly, redo }: ViewerProps) {
  const { moves, start } = useMemo(() => {
    const { moves, chess } = loadMoves(game.pgn)
    return { moves, start: moves[0]?.before ?? chess.fen() }
  }, [game])
  const times = useMemo(() => clocks(game.pgn), [game])
  const me = colorOf(game, username), bot = isBot(game.id)
  const lesson = useMemo(() => lessonFor(game, username), [game, username])
  const [ply, setPly] = useState(Math.min(startPly, moves.length))
  const [view, setView] = useState<Color>(me)
  const list = useRef<HTMLOListElement>(null)
  const go = useCallback((p: number) => setPly(Math.min(moves.length, Math.max(0, p))), [moves.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target instanceof Element && e.target.closest('input, select, textarea')) || e.ctrlKey || e.altKey || e.metaKey) return
      const target = { ArrowLeft: ply - 1, ArrowRight: ply + 1, Home: 0, End: moves.length }[e.key]
      if (target !== undefined) { e.preventDefault(); go(target) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [go, ply, moves.length])

  const heard = useRef(ply)
  useEffect(() => {
    if (heard.current !== ply && ply) playMove(moves[ply - 1].san)
    heard.current = ply
  }, [ply, moves])

  useEffect(() => {
    // Alleen de lijst zelf scrollen, niet de hele pagina.
    const ol = list.current
    if (!ol) return
    const el = ol.querySelector<HTMLElement>('[aria-current]')
    if (!el) ol.scrollTop = 0
    else if (el.offsetTop < ol.scrollTop || el.offsetTop + el.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTop = el.offsetTop - ol.clientHeight / 2
  }, [ply])

  const current = review?.moves[ply - 1]
  const mine = current?.color === me
  const said = useMemo(() => {
    if (!current) return null
    const doing = mine ? idea(applyUci(current.fenBefore, current.uci)) : null
    return reviewSay(current, mine, doing)
  }, [current, mine])
  const moment = current && said ? momentOf(current, mine, said.queen) : null
  const mood: Mood = current ? reviewMood(current.label, mine, moment, !mine && current.scoreAfter.winner === current.color) : 'thinking'
  const tone: Tone = !current || !mine ? '' : BAD.includes(current.label) ? 'bad' : ['brilliant', 'great', 'best'].includes(current.label) ? 'ok' : ''
  const last = moves[ply - 1]
  const score = review && (current ? current.scoreAfter : review.start)
  const isMyMistake = (m: ReviewMove) => m.color === me && ['mistake', 'miss', 'blunder'].includes(m.label)
  const mistakes = review?.moves.flatMap((m, i) => (isMyMistake(m) ? [i + 1] : [])) ?? []
  const nextMistake = mistakes.find((p) => p > ply)

  const bar = (c: Color) => {
    const p = c === 'w' ? game.white : game.black
    // De klok van een speler verandert alleen bij diens eigen zetten.
    let k = ply - 1
    if (k >= 0 && moves[k].color !== c) k--
    return <div className="player"><Side color={c} title={c === 'w' ? t('White', 'Wit') : t('Black', 'Zwart')} /><b>{p.name}</b>{p.rating > 0 && <span className="muted">{p.rating}</span>}{times[k] && <time>{times[k]}</time>}</div>
  }
  const step = (icon: keyof typeof ICON, label: string, target: number, disabled: boolean) =>
    <button onClick={() => go(target)} disabled={disabled} aria-label={label}>{ICON[icon]}{'︎'}</button>

  return (
    <div className="review">
      <section className="board-side">
        {bar(view === 'w' ? 'b' : 'w')}
        <div className="board-row">
          <div className={`evalbar ${view}`} role="img" aria-label={score ? `${t('Evaluation', 'Evaluatie')} ${scoreText(score)}` : t('No evaluation yet', 'Nog geen evaluatie')}>
            <i style={{ '--white': `${score ? whiteWin(score) : 50}%` } as CSSProperties} />{score && <span>{scoreText(score)}</span>}
          </div>
          <Board fen={last?.after ?? start} orientation={view} lastMove={last && uciOf(last)} shapes={said?.marks}
            badge={current && { square: last.to, label: current.label }} />
        </div>
        {bar(view)}
        <div className="controls">
          {step('first', t('To the start', 'Naar het begin'), 0, !ply)}
          {step('previous', t('Previous move', 'Vorige zet'), ply - 1, !ply)}
          {step('next', t('Next move', 'Volgende zet'), ply + 1, ply === moves.length)}
          {step('last', t('To the end', 'Naar het einde'), moves.length, ply === moves.length)}
          <button onClick={() => setView(view === 'w' ? 'b' : 'w')}>{t('Flip board', 'Bord draaien')}</button>
        </div>
      </section>

      <section className="panel">
        <header>
          <h1>{t('Against', 'Tegen')} {sides(game, username).them.name}</h1>
          {bot ? <p className="muted"><a href={BOT_HREF}>{t('To your games against the bot', 'Naar je partijen tegen de bot')}</a></p> : <p className="muted">{openingOf(game)}. <a href={game.url} target="_blank" rel="noreferrer">{t('View on chess.com', 'Bekijk op chess.com')}</a></p>}
        </header>

        {!review && (error
          ? <div className="notice"><p>{error}</p>{moves.length > 0 && <button onClick={redo}>{t('Try again', 'Opnieuw proberen')}</button>}</div>
          : <div className="working" role="status"><p>{t('Stockfish is checking your moves…', 'Stockfish bekijkt je zetten…')} {Math.round(progress * 100)}%</p><progress value={progress} /><p className="muted">{t('Meanwhile you can already step through the game.', 'Je kunt ondertussen al door de partij bladeren.')}</p></div>)}

        {review && <>
          <div className="review-talk">
            {current && said
              ? <Coach mood={mood} tone={tone} title={<><Badge label={current.label} /> {prettySan(current.san)} {labelName(current.label)}</>} note={said.note}
                says={moment ? saying(moment, `${game.id}:${ply}`) : null}><p>{said.text}</p></Coach>
              : <Coach mood={mistakes.length ? 'happy' : 'proud'} says={saying('greeting', game.id)} title={mistakes.length ? t(`${mistakes.length} learning ${mistakes.length === 1 ? 'moment' : 'moments'} in this game`, `${mistakes.length} ${mistakes.length === 1 ? 'leermoment' : 'leermomenten'} in deze partij`) : t('No mistakes or blunders by you', 'Geen fouten of blunders van jou')}>
                <p>{t('Step through with the arrow keys or click a move.', 'Blader met de pijltjestoetsen of klik op een zet.')}</p></Coach>}
            <div className="actions">
              {nextMistake && <button className="primary" onClick={() => go(nextMistake)}>{nextMistake === mistakes[0] ? t('To your first mistake', 'Naar je eerste fout') : t('Your next mistake', 'Volgende fout van jou')}</button>}
              {mistakes.length > 0 && !bot && <a className="button" href={`#/puzzles/mistakes/${game.id}`}>{t('Practise these mistakes', 'Oefen deze fouten')}</a>}
              {lesson && <a className="button" href={openingHref(lesson.id)} title={tr(lesson.name)}>{t('Practise this opening', 'Oefen deze opening')}</a>}
              <PlayLink fen={last?.after ?? start} href={playGameHref(game.id, ply)} onClick={() => history.replaceState(history.state, '', `#/game/${game.id}/${ply}`)} />
            </div>
          </div>
          <EvalGraph review={review} ply={ply} onSelect={go} />
        </>}

        <ol className="moves" ref={list}>
          {Array.from({ length: Math.ceil(moves.length / 2) }, (_, row) => (
            <li key={row}><span className="muted">{row + 1}.</span>
              {[row * 2, row * 2 + 1].map((i) => moves[i] && (
                <button key={i} aria-current={ply === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)}>
                  {review && <Badge label={review.moves[i].label} />}{prettySan(moves[i].san)}
                </button>
              ))}
            </li>
          ))}
        </ol>

        {review && <>
          <table className="score">
            <thead><tr><th><span className="sr">{t('Item', 'Onderdeel')}</span></th><th>{game.white.name}</th><th>{game.black.name}</th></tr></thead>
            <tbody>
              <tr className="accuracy"><th>{t('Accuracy', 'Accuraatheid')}</th>{(['w', 'b'] as const).map((c) => <td key={c}>{review.accuracy[c]?.toFixed(1) ?? '–'}</td>)}</tr>
              {game.chesscom && <tr className="muted"><th>{t('According to chess.com', 'Volgens chess.com')}</th><td>{game.chesscom.white.toFixed(1)}</td><td>{game.chesscom.black.toFixed(1)}</td></tr>}
              {LABELS.map((l) => <tr key={l}><th><Badge label={l} /> {labelName(l)}</th><td>{review.counts.w[l]}</td><td>{review.counts.b[l]}</td></tr>)}
            </tbody>
          </table>
          <button className="quiet" onClick={redo}>{t('Recalculate review', 'Review opnieuw berekenen')}</button>
        </>}
      </section>
    </div>
  )
}
