import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import type { PositionEval } from '../lib/analysis'
import { judge, type Puzzle, type Verdict } from '../lib/puzzles'
import { compareMistake, engineNote, evalText, goodReason, solutionSteps, wrongReason, type Step } from '../lib/coach'
import { browseTo, canMove, keyTarget } from '../lib/browse'
import { evaluateMany } from '../lib/engine'
import { prettySan } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { applyUci, sanOf } from '../lib/review'
import { play as playSound, playMove } from '../lib/sound'
import { Board } from './Board'
import { Badge, labelName } from './labels'

type Phase = 'solve' | 'checking' | 'wrong' | 'reply' | 'done'
interface Props { puzzle: Puzzle; onResult: (solved: boolean) => void; onNext: () => void; children?: ReactNode }
interface Spot { fen: string; last?: string }
interface Wrong { spot: Spot; text: string }
interface Compared { label: string; text: string }
type Final = { kind: 'steps'; steps: Step[] } | { kind: 'compare'; better?: Compared; played?: Compared; error?: string }

const loading = () => t('Loading the explanation…', 'Uitleg laden…')
const failed = () => t('The explanation could not be loaded.', 'De uitleg kon niet worden geladen.')
const ARROW = { first: '⏮', previous: '◀', next: '▶', last: '⏭' }

/**
 * Een puzzel telt als opgelost als alle zetten zonder fout of getoonde oplossing zijn gevonden.
 * Uitleg komt na het oordeel en blokkeert de bediening niet. Terugbladeren verandert niets aan de puzzel.
 */
export function PuzzleSolver({ puzzle, onResult, onNext, children }: Props) {
  const side = useMemo(() => new Chess(puzzle.fen).turn(), [puzzle])
  const [history, setHistory] = useState<Spot[]>(() => [...(puzzle.before ? [{ fen: puzzle.before }] : []), { fen: puzzle.fen, last: puzzle.lastMove }])
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<Phase>('solve')
  const [hint, setHint] = useState(false)
  const [message, setMessage] = useState('')
  const [why, setWhy] = useState('')
  const [wrong, setWrong] = useState<Wrong | null>(null)
  const [final, setFinal] = useState<Final | null>(null)
  const [view, setView] = useState<number | null>(null)
  const [clean, setClean] = useState(true)
  const [revision, setRevision] = useState(0)
  const reported = useRef(false)
  const alive = useRef(true)
  const timer = useRef(0)
  /** Elke nieuwe zet maakt oudere, nog lopende uitleg ongeldig. */
  const attempt = useRef(0)
  const work = useRef<AbortController | null>(null)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; clearTimeout(timer.current); work.current?.abort() }
  }, [])

  const current = history.at(-1)!
  const spots = wrong ? [...history, wrong.spot] : history
  const live = view === null
  const at = view ?? spots.length - 1
  const shown = spots[at]
  const go = useCallback((i: number) => setView(browseTo(i, spots.length)), [spots.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, select, textarea') || e.ctrlKey || e.altKey || e.metaKey) return
      const target = keyTarget(e.key, at, spots.length)
      if (target !== undefined) { e.preventDefault(); go(target) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [go, at, spots.length])

  const report = (solved: boolean) => { if (!reported.current) { reported.current = true; onResult(solved) } }
  const expected = puzzle.solution[step]

  /** Uitleg die Stockfish nodig heeft. Het resultaat telt alleen zolang er geen nieuwe zet is gedaan. */
  function later(fens: string[], use: (evals: PositionEval[]) => void, fail: () => void) {
    work.current?.abort()
    const ctrl = new AbortController()
    work.current = ctrl
    const mine = attempt.current
    evaluateMany(fens, ctrl.signal).then(
      (evals) => { if (alive.current && mine === attempt.current) use(evals) },
      () => { if (alive.current && mine === attempt.current && !ctrl.signal.aborted) fail() })
  }

  function retry() {
    attempt.current++
    work.current?.abort()
    setWrong(null)
    setMessage('')
    setView(null)
    setRevision((r) => r + 1)
    setPhase('solve')
  }

  async function play(uci: string) {
    const fen = current.fen
    attempt.current++
    setPhase('checking')
    playMove(sanOf(fen, uci))
    setHint(false)
    setWhy('')
    let verdict: Verdict
    try {
      verdict = await judge(puzzle, fen, expected, uci)
    } catch (e) {
      if (alive.current) { setMessage((e as Error).message); retry() }
      return
    }
    if (!alive.current) return
    const after = applyUci(fen, uci).after
    if (verdict === 'wrong') {
      playSound('wrong', 0.1)
      setClean(false)
      report(false)
      setMessage(uci === puzzle.mistake?.played ? t('That is what you played in the game too.', 'Dat speelde je in de partij ook.') : t('That is not the best move.', 'Dat is niet de beste zet.'))
      setWrong({ spot: { fen: after, last: uci }, text: loading() })
      setPhase('wrong')
      later([fen, after], ([before, afterEval]) => {
        const r = wrongReason(fen, uci, afterEval, before)
        if (r.reply) playMove(sanOf(after, r.reply.uci))
        setWrong({ spot: r.reply ? { fen: r.reply.fen, last: r.reply.uci } : { fen: after, last: uci }, text: r.text })
      }, () => setWrong((w) => w && { ...w, text: failed() }))
      return
    }
    const reply = verdict === 'correct' ? puzzle.solution[step + 1] : undefined
    setHistory((h) => [...h, { fen: after, last: uci }])
    if (!puzzle.mistake && verdict === 'correct') {
      const r = goodReason(fen, puzzle.solution.slice(step))
      setWhy([r.what, r.outcome].filter(Boolean).join(' '))
      // Zonder duidelijke winst: alleen het oordeel van Stockfish, zodat de rest van de oplossing geheim blijft.
      if (!r.outcome && reply) later([after], ([e]) => setWhy((w) => `${w} ${t(`Stockfish, from your side: ${evalText(e.score, side)}.`, `Stockfish, vanuit jou gezien: ${evalText(e.score, side)}.`)}`.trim()), () => {})
    }
    if (!reply || new Chess(after).isGameOver()) {
      setMessage(verdict === 'also-good' ? t(`Well found! The engine chose ${prettySan(sanOf(fen, expected))}, but your move is almost as strong.`, `Goed gevonden! De engine koos ${prettySan(sanOf(fen, expected))}, maar jouw zet is bijna even sterk.`) : clean ? t('Solved!', 'Opgelost!') : t('Found it!', 'Gevonden!'))
      playSound('right', 0.2)
      report(clean)
      setStep(step + 1)
      setPhase('done')
      finish()
      return
    }
    setMessage(t('Correct! Keep going.', 'Goed! Ga verder.'))
    setPhase('reply')
    timer.current = window.setTimeout(() => {
      const answer = applyUci(after, reply)
      playMove(answer.san)
      setHistory((h) => [...h, { fen: answer.after, last: reply }])
      setStep(step + 2)
      setPhase('solve')
    }, 450)
  }

  /** De volledige oplossing met uitleg; bij een eigen fout ook de zet uit de partij ernaast. */
  function finish() {
    if (puzzle.mistake) {
      const { played } = puzzle.mistake
      const best = puzzle.solution[0]
      setFinal({ kind: 'compare' })
      later([puzzle.fen, applyUci(puzzle.fen, best).after, applyUci(puzzle.fen, played).after], ([before, afterBest, afterPlayed]) => {
        const c = compareMistake(puzzle.fen, best, played, { before, afterBest, afterPlayed })
        setFinal({ kind: 'compare', better: c.better, played: c.played })
      }, () => setFinal({ kind: 'compare', error: failed() }))
      return
    }
    const steps = solutionSteps(puzzle.fen, puzzle.solution)
    setFinal({ kind: 'steps', steps })
    const missing = steps.filter((s) => s.mine && !s.text)
    if (!missing.length) return
    const afters = missing.map((s) => applyUci(s.fen, s.uci).after)
    later(afters, (evals) => setFinal({ kind: 'steps', steps: steps.map((s) => {
      const i = missing.indexOf(s)
      return i < 0 ? s : { ...s, text: engineNote(afters[i], evals[i], side) }
    }) }), () => setFinal({ kind: 'steps', steps: steps.map((s) => (s.mine && !s.text ? { ...s, text: failed() } : s)) }))
  }

  function reveal() {
    attempt.current++
    report(false)
    setClean(false)
    setHint(false)
    setWrong(null)
    setView(null)
    setWhy('')
    const rest: Spot[] = []
    let { fen } = current
    const sans: string[] = []
    for (const uci of puzzle.solution.slice(step)) {
      const m = applyUci(fen, uci)
      sans.push(prettySan(m.san))
      fen = m.after
      rest.push({ fen, last: uci })
    }
    setHistory((h) => [...h, ...rest])
    setStep(puzzle.solution.length)
    setMessage(t(`The solution was ${sans.join(' ')}.`, `De oplossing was ${sans.join(' ')}.`))
    setPhase('done')
    finish()
  }

  const tone = phase === 'done' && clean ? 'ok' : phase === 'wrong' ? 'bad' : ''
  const arrow = (icon: keyof typeof ARROW, label: string, target: number, disabled: boolean) =>
    <button onClick={() => go(target)} disabled={disabled} aria-label={label}>{ARROW[icon]}{'︎'}</button>
  return (
    <div className="review">
      <section className="board-side">
        <Board fen={shown.fen} orientation={side} lastMove={shown.last} revision={revision} hint={hint && live ? expected?.slice(0, 2) : undefined}
          onMove={canMove(view, phase) ? play : undefined} />
        <div className="controls puzzle-nav">
          {arrow('first', t('To the start', 'Naar het begin'), 0, at === 0)}
          {arrow('previous', t('Previous position', 'Vorige stelling'), at - 1, at === 0)}
          {arrow('next', t('Next position', 'Volgende stelling'), at + 1, live)}
          {arrow('last', t('Back to the puzzle', 'Terug naar de puzzel'), spots.length - 1, live)}
        </div>
      </section>
      <section className="panel">
        <div className={`comment ${tone}`} aria-live="polite">
          <p className="verdict-line"><i className={`side ${side}`} /> <b>{side === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}</b></p>
          {puzzle.mistake && <p className="verdict-line"><Badge label={puzzle.mistake.label} /> {t('Here you played', 'Hier speelde je')} {prettySan(sanOf(puzzle.fen, puzzle.mistake.played))} ({labelName(puzzle.mistake.label).toLowerCase()}).</p>}
          {!live && <p className="browsing">{t('You are looking at an earlier position. Go forward to continue.', 'Je bekijkt een eerdere stelling. Ga vooruit om verder te spelen.')}</p>}
          <p><b>{phase === 'checking' && puzzle.mistake ? t('Checking…', 'Even nakijken…') : message || (puzzle.mistake ? t('What was better?', 'Wat was beter?') : t('Find the best move.', 'Zoek de beste zet.'))}</b></p>
          {wrong && <p className="why">{wrong.text}</p>}
          {!wrong && why && phase !== 'done' && <p className="why">{why}</p>}
          <div className="actions">
            {phase === 'done' ? <button className="primary" autoFocus onClick={onNext}>{t('Next puzzle', 'Volgende puzzel')}</button>
              : phase === 'wrong' ? <>
                <button className="primary" autoFocus onClick={retry}>{t('Try again', 'Probeer opnieuw')}</button>
                <button onClick={reveal}>{t('Show solution', 'Toon oplossing')}</button>
              </> : <>
                <button onClick={() => setHint(true)} disabled={phase !== 'solve' || hint || !live}>{t('Hint', 'Hint')}</button>
                <button onClick={reveal} disabled={phase !== 'solve'}>{t('Show solution', 'Toon oplossing')}</button>
              </>}
          </div>
          {phase === 'done' && final && <Explanation final={final} />}
          {phase === 'done' && <p className="muted">{puzzle.rating && `${t('Puzzle rating', 'Puzzelrating')} ${puzzle.rating}. `}<a href={puzzle.source.href} {...(puzzle.source.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{tr(puzzle.source.text)}</a></p>}
        </div>
        {children}
      </section>
    </div>
  )
}

function Explanation({ final }: { final: Final }) {
  if (final.kind === 'steps') return (
    <div className="solution">
      <h3>{t('The solution, move by move', 'De oplossing, zet voor zet')}</h3>
      <ol>{final.steps.map((s, i) => <li key={i} className={s.mine ? 'mine' : 'theirs'}><b>{s.label}</b> <span>{s.text ?? loading()}</span></li>)}</ol>
    </div>
  )
  if (final.error) return <p className="why">{final.error}</p>
  return (
    <div className="solution">
      <h3>{t('Your move compared', 'Jouw zet vergeleken')}</h3>
      <ol>
        <li className="mine"><b>{t('Better', 'Beter')}: {final.better?.label}</b> <span>{final.better?.text ?? loading()}</span></li>
        <li className="theirs"><b>{t('In the game', 'In de partij')}: {final.played?.label}</b> <span>{final.played?.text ?? loading()}</span></li>
      </ol>
    </div>
  )
}
