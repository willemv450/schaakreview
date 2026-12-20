import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { t, tr, type Text } from '../lib/i18n'
import { judge, loadLibrary, themeName, TRAINABLE, type LibraryPuzzle, type Puzzle } from '../lib/puzzles'
import { applyUci, sanOf } from '../lib/review'
import { answer, isOver, nextRush, rushClock, startRun, STRIKES, type Run, type RushMode, type RushRecords } from '../lib/rush'
import { play as playSound, playMove } from '../lib/sound'
import { getRush, recordRush } from '../lib/store'
import { Board } from './Board'
import { Icon } from './Icon'
import { Side } from './Side'
import { Coach } from './Tyrone'

const MODES: [RushMode, name: Text, text: Text][] = [
  ['rush', ['Puzzle Rush', 'Puzzle Rush'], ['Solve as many puzzles as you can in 3 minutes. A mistake only costs you that puzzle.', 'Los in 3 minuten zoveel mogelijk puzzels op. Een fout kost je alleen die puzzel.']],
  ['survival', ['Survival', 'Survival'], ['No clock, but after 3 mistakes it is over. Take your time.', 'Geen klok, maar na 3 fouten is het voorbij. Neem dus de tijd.']],
]
const nameOf = (mode: RushMode) => tr(MODES.find(([m]) => m === mode)![1])
const solvedCount = (n: number) => (n === 1 ? t('1 puzzle', '1 puzzel') : t(`${n} puzzles`, `${n} puzzels`))

interface Spot { puzzle: Puzzle; fen: string; last?: string; step: number; /** Even laten zien of het goed of fout was. */ flash?: 'ok' | 'bad'; busy: boolean }
const spotOf = (puzzle: Puzzle): Spot => ({ puzzle, fen: puzzle.fen, last: puzzle.lastMove, step: 0, busy: false })

export function PuzzleRush() {
  const [records, setRecords] = useState<RushRecords>({})
  const [library, setLibrary] = useState<LibraryPuzzle[] | null>(null)
  const [error, setError] = useState('')
  const [round, setRound] = useState<{ mode: RushMode; n: number } | null>(null)
  const [ended, setEnded] = useState<{ run: Run; before: number } | null>(null)

  const load = () => {
    setError('')
    loadLibrary().then(setLibrary, () => setError(t('The puzzles could not be loaded. Check your connection.', 'De puzzels konden niet worden geladen. Controleer je verbinding.')))
  }
  useEffect(() => { load(); getRush().then(setRecords) }, [])

  const start = (mode: RushMode) => { setEnded(null); setRound({ mode, n: (round?.n ?? 0) + 1 }) }
  const best = (mode: RushMode) => records[mode]?.best ?? 0

  if (round && library && !ended) return (
    <Playing key={round.n} mode={round.mode} library={library} best={best(round.mode)}
      onEnd={async (run) => { setEnded({ run, before: best(run.mode) }); await recordRush(run.mode, run.solved, Date.now()); setRecords(await getRush()) }} />
  )
  return <>
    {ended && <Result run={ended.run} before={ended.before} onAgain={() => start(ended.run.mode)} />}
    {error && <div className="notice"><p>{error}</p><button onClick={load}>{t('Try again', 'Opnieuw proberen')}</button></div>}
    <ul className="cards rush-modes">{MODES.map(([mode, name, text]) => (
      <li key={mode} className="home-card">
        <h2><Icon name={mode === 'rush' ? 'tempo' : 'masters'} />{tr(name)}</h2>
        <p>{tr(text)}</p>
        <p><small>{t('Your record', 'Je record')}</small><b className="big">{best(mode) || '–'}</b></p>
        <button className={ended ? '' : 'primary'} disabled={!library} onClick={() => start(mode)}>{library || error ? t(`Start ${nameOf(mode)}`, `Start ${nameOf(mode)}`) : t('Loading puzzles…', 'Puzzels laden…')}</button>
      </li>
    ))}</ul>
    <p className="muted">{t('The puzzles start easy and get harder with every one you solve. Your puzzle rating does not change here.', 'De puzzels beginnen makkelijk en worden moeilijker met elke puzzel die je oplost. Je puzzelrating verandert hier niet.')}</p>
  </>
}

function Playing({ mode, library, best, onEnd }: { mode: RushMode; library: LibraryPuzzle[]; best: number; onEnd: (run: Run) => void }) {
  const run = useRef<Run>(null!)
  const used = useRef(new Set<string>())
  const take = () => { const p = nextRush(library, run.current.solved, used.current); used.current.add(p.id); return spotOf(p) }
  if (!run.current) run.current = startRun(mode, Date.now())
  const [spot, setSpot] = useState<Spot>(take)
  const [now, setNow] = useState(() => Date.now())
  const done = useRef(false)
  const timer = useRef(0)
  const alive = useRef(true)

  const end = () => { if (done.current) return; done.current = true; clearTimeout(timer.current); playSound('end'); onEnd(run.current) }
  const after = (ms: number, f: () => void) => { timer.current = window.setTimeout(() => { if (!done.current) f() }, ms) }

  useEffect(() => {
    alive.current = true
    done.current = false
    // De klok volgt de echte tijd, dus hij loopt door als je even iets anders opent.
    const tick = setInterval(() => { const at = Date.now(); setNow(at); if (mode === 'rush' && isOver(run.current, at)) end() }, 200)
    return () => { alive.current = false; done.current = true; clearInterval(tick); clearTimeout(timer.current) }
  }, [])

  async function play(uci: string) {
    const { puzzle, fen, step } = spot, expected = puzzle.solution[step]
    playMove(sanOf(fen, uci))
    const next = applyUci(fen, uci).after
    setSpot({ ...spot, fen: next, last: uci, busy: true })
    const ok = await judge(puzzle, fen, expected, uci) === 'correct'
    if (!alive.current || done.current) return
    const reply = ok ? puzzle.solution[step + 1] : undefined
    if (reply && !new Chess(next).isGameOver()) {
      after(250, () => {
        const m = applyUci(next, reply)
        playMove(m.san)
        setSpot({ puzzle, fen: m.after, last: reply, step: step + 2, busy: false })
      })
      return
    }
    run.current = answer(run.current, puzzle, ok)
    // Meteen bewaren: ook als je de pagina halverwege sluit blijft een nieuw record staan.
    if (ok && run.current.solved > best) recordRush(mode, run.current.solved, Date.now())
    playSound(ok ? 'right' : 'wrong', 0.1)
    setSpot({ puzzle, fen: next, last: uci, step, flash: ok ? 'ok' : 'bad', busy: true })
    after(ok ? 350 : 900, () => (isOver(run.current, Date.now()) ? end() : setSpot(take())))
  }

  const side = spot.puzzle.fen.split(' ')[1] === 'w' ? 'w' : 'b'
  const { solved, wrong } = run.current
  const low = mode === 'rush' && run.current.endsAt - now <= 20_000
  return (
    <div className="review rush">
      <section className="board-side">
        <div className="player rush-bar">
          <Side color={side} /> <b>{side === 'w' ? t('White to move', 'Wit aan zet') : t('Black to move', 'Zwart aan zet')}</b>
          {mode === 'rush' ? <time className={low ? 'low' : ''} role="timer">{rushClock(run.current, now)}</time> : <Strikes wrong={wrong} />}
        </div>
        <div className={`rush-board ${spot.flash ?? ''}`}>
          <Board key={spot.puzzle.id} fen={spot.fen} orientation={side} lastMove={spot.last} onMove={spot.busy ? undefined : play} />
        </div>
      </section>
      <section className="panel">
        <div className="rush-score" aria-live="polite">
          <p><small>{t('Solved', 'Opgelost')}</small><b className="big">{solved}</b></p>
          <p><small>{t('Mistakes', 'Fouten')}</small><b className="big">{wrong}</b></p>
          <p><small>{t('Your record', 'Je record')}</small><b className="big">{Math.max(best, solved) || '–'}</b></p>
        </div>
        <p className="rush-flash" role="status">{spot.flash === 'ok' ? t('Correct!', 'Goed!') : spot.flash === 'bad' ? t('That was not it. On to the next one.', 'Dat was hem niet. Op naar de volgende.') : ''}</p>
        <button onClick={end}>{t('Stop this round', 'Stop deze ronde')}</button>
      </section>
    </div>
  )
}

function Strikes({ wrong }: { wrong: number }) {
  return <span className="strikes" role="img" aria-label={t(`${wrong} of ${STRIKES} mistakes`, `${wrong} van ${STRIKES} fouten`)}>{Array.from({ length: STRIKES }, (_, i) => <i key={i} className={i < wrong ? 'on' : ''}>✕</i>)}</span>
}

function Result({ run, before, onAgain }: { run: Run; before: number; onAgain: () => void }) {
  const record = run.solved > before, missed = run.results.filter((r) => !r.ok)
  return (
    <section className="rush-result">
      <Coach mood={record ? 'cheering' : run.solved ? 'happy' : 'thinking'} tone={record ? 'ok' : ''} tag={record ? t('New record', 'Nieuw record') : null}
        title={t(`${nameOf(run.mode)}: ${solvedCount(run.solved)} solved`, `${nameOf(run.mode)}: ${solvedCount(run.solved)} opgelost`)}>
        <p>{record ? before ? t(`Your old record was ${before}.`, `Je oude record was ${before}.`) : t('This is your first score. Try to beat it next time.', 'Dit is je eerste score. Probeer hem de volgende keer te verbeteren.')
          : !before ? t('No puzzle solved yet. Take a moment to look at what each side threatens.', 'Nog geen puzzel opgelost. Kijk rustig wat elke kant dreigt.') : t(`Your record is ${before}.`, `Je record is ${before}.`)} {missed.length ? t('Have another look at the ones you missed below.', 'Bekijk hieronder nog eens welke je miste.') : ''}</p>
      </Coach>
      <div className="actions"><button className="primary" autoFocus onClick={onAgain}>{t('Play again', 'Nog een keer')}</button></div>
      {missed.length > 0 && <div className="solution">
        <h3>{t('Missed puzzles', 'Gemiste puzzels')}</h3>
        <ul className="rush-missed">{missed.map((r) => {
          const theme = r.themes.find((x) => TRAINABLE.includes(x))
          return <li key={r.id}><a href={`#/puzzles/level/${r.id}`}>{theme ? tr(themeName(theme)) : t('Puzzle', 'Puzzel')}</a> <span className="muted">{t('rating', 'rating')} {r.rating}</span></li>
        })}</ul>
      </div>}
    </section>
  )
}
