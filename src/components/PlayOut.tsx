import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chess, type Square } from 'chess.js'
import type { Color, PositionEval } from '../lib/analysis'
import { botMoment } from '../lib/bot'
import { compareMistake, evalText, moveLabel, type Shape } from '../lib/coach'
import { Engine, evaluateMany } from '../lib/engine'
import { prettySan } from '../lib/explain'
import { culprit, judgeMoves, ownMoves, statusOf, undoTo, type Attempt, type FinishPart } from '../lib/finish'
import { t, tr } from '../lib/i18n'
import { FINISH } from '../lib/plan'
import { outcome, pickReply, replay, STRENGTHS, strengthOf, takeBack, type Strength } from '../lib/play'
import { applyUci, uciOf } from '../lib/review'
import { playMove } from '../lib/sound'
import type { Settings } from '../lib/store'
import { MOOD as FACE, saying } from '../lib/tyrone'
import { Board } from './Board'
import { Side } from './Side'
import { Coach } from './Tyrone'

const MOOD = { win: 'cheering', loss: 'disappointed', draw: 'happy' } as const

/** Maak het af: Stockfish beoordeelt elke zet van je op volle sterkte, en het spel stopt als je het haalt of je voordeel weggeeft. */
export interface Goal {
  /** Waar je gebleven was. */
  start: Attempt
  save: (a: Attempt) => void
  end: (how: NonNullable<FinishPart['ended']>) => void
  ended?: FinishPart['ended']
  /** Wanneer de stelling terugkomt, en de knop naar het volgende onderdeel. */
  back: string
  after: ReactNode
}

/** Een hele partij tegen Coach Tyrone: vast niveau, en Tyrone zegt af en toe iets. */
export interface Bot {
  id: string
  /** Waar je gebleven was. */
  start: Attempt
  strength: Strength
  resigned: boolean
  save: (a: Attempt) => void
  resign: () => void
  /** De knoppen na afloop. */
  after: ReactNode
}

const arrow = (uci: string, color: Shape['color']): Shape => ({ from: uci.slice(0, 2) as Square, to: uci.slice(2, 4) as Square, color })

/** Vanaf een stelling verder spelen tegen Stockfish, op een sterkte die je zelf kiest. */
export function PlayOut({ fen, me, intro, settings, onChange, goal, bot }: { fen: string; me: Color; intro: string; settings: Settings; onChange: (s: Settings) => void; goal?: Goal; bot?: Bot }) {
  const from = goal?.start ?? bot?.start
  const [game, setGame] = useState<Attempt>(() => (from ? { ucis: from.ucis, judged: from.judged, helped: from.helped } : { ucis: [], judged: [], helped: false }))
  const { ucis } = game
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const engine = useRef<Engine | null>(null)
  const strength = bot?.strength ?? strengthOf(settings.strength)
  const chosen = useRef(strength)
  chosen.current = strength

  const chess = useMemo(() => replay(fen, ucis), [fen, ucis])
  const over = bot?.resigned ? { kind: 'loss' as const, text: t('You resigned.', 'Je gaf op.') } : outcome(chess, me, bot ? 'Tyrone' : undefined), mine = chess.turn() === me
  const moves = chess.history({ verbose: true }), last = moves.at(-1)
  const status = goal ? statusOf(fen, me, game) : 'playing', closed = !!goal?.ended || !!bot?.resigned || status !== 'playing'

  function commit(next: Attempt) {
    setGame(next)
    goal?.save(next)
    bot?.save(next)
  }
  /** Eén engine doet alles na elkaar: twee tegelijk is te zwaar voor een telefoon. */
  const queue = useRef<Promise<unknown>>(Promise.resolve()), alive = useRef(true)
  function ask(position: string, nodes: number, lines?: number): Promise<PositionEval> {
    const run = queue.current.then(() => {
      if (!alive.current) throw new DOMException('Stopped', 'AbortError')
      return (engine.current ??= new Engine()).evaluate(position, nodes, lines)
    })
    queue.current = run.catch(() => {})
    return run
  }
  /** Oordelen op volle sterkte, los van hoe sterk Stockfish speelt. */
  const known = useRef(new Map<string, Promise<PositionEval>>())
  function judge(position: string): Promise<PositionEval> {
    const old = known.current.get(position)
    if (old) return old
    const run = ask(position, STRENGTHS.at(-1)!.nodes)
    known.current.set(position, run)
    run.catch(() => known.current.delete(position))
    return run
  }

  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; engine.current?.stop(); engine.current = null }
  }, [])
  // Terwijl jij nadenkt, bekijkt hij de stelling alvast. Dan hoef je na je zet minder lang te wachten.
  useEffect(() => { if (goal && mine && !closed) judge(chess.fen()).catch(() => {}) }, [ucis, closed])
  useEffect(() => { if (goal && !goal.ended && status === 'achieved') goal.end(game.helped ? 'helped' : 'clean') }, [status, goal?.ended])
  useEffect(() => {
    if (mine || closed || (over && !goal)) return
    let live = true, busy = true
    setError('')
    ;(async () => {
      const pause = new Promise((r) => setTimeout(r, 450))
      const now = goal ? await judgeMoves(fen, game, judge) : game
      if (!live) return
      if (goal && statusOf(fen, me, now) !== 'playing') { busy = false; commit(now); return }
      const level = chosen.current, { lines, nodes } = STRENGTHS[level - 1]
      const [answer] = await Promise.all([ask(chess.fen(), nodes, lines), pause])
      busy = false
      if (!live) return
      const uci = pickReply(answer.lines, chess.turn(), level)
      playMove(replay(fen, [...ucis, uci]).history().at(-1)!)
      commit({ ...now, ucis: [...ucis, uci] })
    })().catch((e: Error) => { busy = false; engine.current?.stop(); engine.current = null; if (live) setError(e.message) })
    // Neem je terug terwijl hij nog denkt, dan stopt die berekening.
    return () => { live = false; if (busy) { engine.current?.stop(); engine.current = null } }
  }, [ucis, attempt, bot?.resigned])

  function onMove(uci: string) {
    const next = [...ucis, uci]
    playMove(replay(fen, next).history().at(-1)!)
    commit({ ...game, ucis: next })
  }
  const undo = (index: number) => commit(undoTo(game, index))
  const back = takeBack(fen, ucis, me)
  const title = over ? (over.kind === 'win' ? t('You won!', 'Je hebt gewonnen!') : over.kind === 'loss' ? t('You lost', 'Je hebt verloren') : t('Draw', 'Remise'))
    : mine ? t('Your move', 'Jij bent aan zet') : bot ? t('Tyrone is thinking…', 'Tyrone denkt na…') : t('Stockfish is thinking…', 'Stockfish denkt na…')

  // Weggegeven: het bord gaat terug naar de zet waarmee het misging.
  const slip = status === 'lost' ? culprit(fen, me, game) : null, before = slip && replay(fen, ucis.slice(0, slip.index * 2)).fen()
  const [why, setWhy] = useState('')
  useEffect(() => {
    setWhy('')
    if (!slip || !before || slip.best === slip.played) return
    const ctrl = new AbortController()
    evaluateMany([before, applyUci(before, slip.best).after, applyUci(before, slip.played).after], ctrl.signal).then(([start, afterBest, afterPlayed]) => {
      if (!ctrl.signal.aborted) setWhy(compareMistake(before, slip.best, slip.played, { before: start, afterBest, afterPlayed }).better.text)
    }, () => {})
    return () => ctrl.abort()
  }, [before, slip?.played])
  const marks = slip ? [arrow(slip.played, 'red'), ...(slip.best === slip.played ? [] : [arrow(slip.best, 'green')])] : undefined

  function goalTalk() {
    if (goal!.ended === 'stopped') return <Coach mood="calm" title={t('Enough for today', 'Genoeg voor vandaag')}><p>{goal!.back}</p></Coach>
    if (status === 'achieved') return (
      <Coach mood="cheering" tone="ok" title={game.helped ? t('Finished, with help', 'Gehaald, met hulp') : t('Finished!', 'Gehaald!')}>
        <p>{over ? over.text : t(`After ${ownMoves(game)} moves you are still winning easily.`, `Na ${ownMoves(game)} zetten sta je nog steeds ruim gewonnen.`)} {goal!.back}</p>
      </Coach>
    )
    if (slip && before) return (
      <Coach mood="disappointed" tone="bad" title={t('Your advantage is gone', 'Je voordeel is weg')} note={t(`Before: ${evalText(slip.before, me)}. After: ${evalText(slip.after, me)}.`, `Ervoor: ${evalText(slip.before, me)}. Erna: ${evalText(slip.after, me)}.`)}>
        <p>{over && `${over.text} `}{t(`${moveLabel(before, slip.played)} gave the most away.`, `Met ${moveLabel(before, slip.played)} gaf je het meeste weg.`)}{slip.best !== slip.played && t(` Better was ${moveLabel(before, slip.best)}.`, ` Beter was ${moveLabel(before, slip.best)}.`)} {why}</p>
      </Coach>
    )
  }
  const moment = useMemo(() => bot && (bot.resigned ? 'bye' : botMoment(moves, me)), [ucis, bot?.resigned])
  function botTalk() {
    return (
      <Coach mood={moment ? FACE[moment] : mine ? 'happy' : 'thinking'} tone={over?.kind === 'win' ? 'ok' : ''} title={title} says={moment ? saying(moment, `${bot!.id}:${moment === 'greeting' ? '' : ucis.length}`) : null}>
        <p>{over ? over.text : moment === 'greeting' ? intro : t(`Move ${Math.floor(ucis.length / 2) + 1}.`, `Zet ${Math.floor(ucis.length / 2) + 1}.`)}</p>
      </Coach>
    )
  }
  const [sure, setSure] = useState(false)
  useEffect(() => setSure(false), [ucis])

  /** Stoppen kan als je er echt niet uitkomt, niet meteen. */
  const mayStop = !!goal && !goal.ended && status !== 'achieved' && (status === 'lost' || game.helped || ownMoves(game) >= FINISH.moves)

  return (
    <div className="review play">
      <section className="board-side">
        <Board fen={before ?? chess.fen()} orientation={me} lastMove={before ? undefined : last && uciOf(last)} shapes={marks} onMove={mine && !over && !closed ? onMove : undefined} />
      </section>
      <section className="panel">
        <p className="verdict-line"><Side color={me} /> <b>{me === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}</b></p>
        <div className="puzzle-talk">
          {(goal && closed && goalTalk()) || (bot && botTalk()) || <Coach mood={over ? MOOD[over.kind] : 'thinking'} tone={over?.kind === 'win' ? 'ok' : ''} title={title}>
            <p>{over ? `${over.text}${over.kind === 'loss' ? t(' Take a few moves back, or choose an easier level.', ' Neem een paar zetten terug, of kies een makkelijker niveau.') : ''}` : back !== ucis ? t('Playing on against Stockfish.', 'Je speelt verder tegen Stockfish.') : intro}</p>
          </Coach>}
          {error && <div className="notice"><p>{error}</p><button onClick={() => setAttempt((n) => n + 1)}>{t('Try again', 'Opnieuw proberen')}</button></div>}
          <div className="actions">
            {goal && (goal.ended || status === 'achieved') ? goal.after : bot && over ? bot.after : <>
              <button className={slip ? 'primary' : ''} disabled={back === ucis} onClick={() => undo(slip ? slip.index : back.length / 2)}>{t('Take back', 'Zet terugnemen')}</button>
              <button disabled={back === ucis} onClick={() => undo(0)}>{t('Start again', 'Opnieuw beginnen')}</button>
              {mayStop && <button onClick={() => goal!.end('stopped')}>{t('Stop for today', 'Stoppen voor vandaag')}</button>}
              {bot && <button disabled={back === ucis} onClick={() => (sure ? bot.resign() : setSure(true))}>{sure ? t('Yes, resign', 'Ja, ik geef op') : t('Resign', 'Opgeven')}</button>}
            </>}
          </div>
          {goal && !closed && <p className="muted">{t(`Your moves: ${ownMoves(game)} of ${FINISH.moves}.`, `Je zetten: ${ownMoves(game)} van ${FINISH.moves}.`)} {game.helped ? t('This try counts as with help.', 'Deze poging telt als met hulp.') : t('Taking a move back or starting again counts as help.', 'Een zet terugnemen of opnieuw beginnen telt als hulp.')}</p>}
        </div>
        {bot ? <p className="muted">{t('Level', 'Niveau')}: {tr(STRENGTHS[strength - 1].name)}.</p> : <label className="strength"><span>{t('Strength of Stockfish', 'Sterkte van Stockfish')}</span>
          <select value={strength} onChange={(e) => onChange({ ...settings, strength: strengthOf(+e.target.value) as Strength })}>
            {STRENGTHS.map((s, i) => <option key={i} value={i + 1}>{tr(s.name)}</option>)}
          </select>
        </label>}
        {moves.length > 0 && <p className="played">{moves.map((m, i) => <span key={i}>{m.color === 'w' || !i ? moveLabel(m.before, uciOf(m)) : prettySan(m.san)}</span>)}</p>}
      </section>
    </div>
  )
}

/** De knop naar deze pagina. Is de partij in deze stelling al afgelopen, dan valt er niets meer te spelen. */
export function PlayLink({ fen, href, onClick, primary }: { fen: string; href: string; onClick?: () => void; primary?: boolean }) {
  if (new Chess(fen).isGameOver()) return null
  return <a className={`button ${primary ? 'primary' : ''}`} href={href} onClick={onClick}>{t('Play from here against Stockfish', 'Speel vanaf hier tegen Stockfish')}</a>
}
