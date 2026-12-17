import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import { judge, type Puzzle, type Verdict } from '../lib/puzzles'
import { prettySan } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { applyUci, sanOf } from '../lib/review'
import { play as playSound, playMove } from '../lib/sound'
import { Board } from './Board'
import { Badge, labelName } from './labels'

type Phase = 'solve' | 'checking' | 'wrong' | 'reply' | 'done'
interface Props { puzzle: Puzzle; onResult: (solved: boolean) => void; onNext: () => void; children?: ReactNode }

/** Een puzzel telt als opgelost als alle zetten zonder fout of getoonde oplossing zijn gevonden. */
export function PuzzleSolver({ puzzle, onResult, onNext, children }: Props) {
  const side = useMemo(() => new Chess(puzzle.fen).turn(), [puzzle])
  const [state, setState] = useState({ fen: puzzle.fen, last: puzzle.lastMove, step: 0 })
  const [phase, setPhase] = useState<Phase>('solve')
  const [hint, setHint] = useState(false)
  const [message, setMessage] = useState('')
  const [clean, setClean] = useState(true)
  const [revision, setRevision] = useState(0)
  const reported = useRef(false)
  const alive = useRef(true)
  const timer = useRef(0)
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(timer.current) } }, [])

  const report = (solved: boolean) => { if (!reported.current) { reported.current = true; onResult(solved) } }
  const expected = puzzle.solution[state.step]
  const retry = () => { setRevision((r) => r + 1); setPhase('solve') }

  async function play(uci: string) {
    const { fen, step } = state
    setPhase('checking')
    playMove(sanOf(fen, uci))
    setHint(false)
    let verdict: Verdict
    try {
      verdict = await judge(puzzle, fen, expected, uci)
    } catch (e) {
      if (alive.current) { setMessage((e as Error).message); retry() }
      return
    }
    if (!alive.current) return
    if (verdict === 'wrong') {
      playSound('wrong', 0.1)
      setClean(false)
      report(false)
      setMessage(uci === puzzle.mistake?.played ? t('That is what you played in the game too. Look for something better.', 'Dat speelde je in de partij ook. Zoek iets beters.') : t('That is not the best move. Try again.', 'Dat is niet de beste zet. Probeer het nog eens.'))
      setPhase('wrong')
      timer.current = window.setTimeout(retry, 700)
      return
    }
    const after = applyUci(fen, uci).after
    const reply = verdict === 'correct' ? puzzle.solution[step + 1] : undefined
    if (!reply || new Chess(after).isGameOver()) {
      setState({ fen: after, last: uci, step: step + 1 })
      setMessage(verdict === 'also-good' ? t(`Well found! The engine chose ${prettySan(sanOf(fen, expected))}, but your move is almost as strong.`, `Goed gevonden! De engine koos ${prettySan(sanOf(fen, expected))}, maar jouw zet is bijna even sterk.`) : clean ? t('Solved!', 'Opgelost!') : t('Found it!', 'Gevonden!'))
      playSound('right', 0.2)
      report(clean)
      setPhase('done')
      return
    }
    setState({ fen: after, last: uci, step })
    setMessage(t('Good! Keep going.', 'Goed! Ga verder.'))
    setPhase('reply')
    timer.current = window.setTimeout(() => {
      const answer = applyUci(after, reply)
      playMove(answer.san)
      setState({ fen: answer.after, last: reply, step: step + 2 })
      setPhase('solve')
    }, 450)
  }

  function reveal() {
    report(false)
    setClean(false)
    setHint(false)
    const sans: string[] = []
    let { fen } = state
    let last = expected
    for (const uci of puzzle.solution.slice(state.step)) {
      const m = applyUci(fen, uci)
      sans.push(prettySan(m.san))
      fen = m.after
      last = uci
    }
    setState({ fen, last, step: puzzle.solution.length })
    setMessage(t(`The solution was ${sans.join(' ')}.`, `De oplossing was ${sans.join(' ')}.`))
    setPhase('done')
  }

  const tone = phase === 'done' && clean ? 'ok' : phase === 'wrong' ? 'bad' : ''
  return (
    <div className="review">
      <section className="board-side">
        <Board fen={state.fen} orientation={side} lastMove={state.last} revision={revision} hint={hint ? expected?.slice(0, 2) : undefined} onMove={phase === 'solve' ? play : undefined} />
      </section>
      <section className="panel">
        <div className={`comment ${tone}`} aria-live="polite">
          <p className="verdict-line"><i className={`side ${side}`} /> <b>{side === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}</b></p>
          {puzzle.mistake && <p className="verdict-line"><Badge label={puzzle.mistake.label} /> {t('Here you played', 'Hier speelde je')} {prettySan(sanOf(puzzle.fen, puzzle.mistake.played))} ({labelName(puzzle.mistake.label).toLowerCase()}).</p>}
          <p>{phase === 'checking' && puzzle.mistake ? t('Checking…', 'Even nakijken…') : message || (puzzle.mistake ? t('What was better?', 'Wat was beter?') : t('Find the best move.', 'Zoek de beste zet.'))}</p>
          <div className="actions">
            {phase === 'done' ? <button className="primary" autoFocus onClick={onNext}>{t('Next puzzle', 'Volgende puzzel')}</button> : <>
              <button onClick={() => setHint(true)} disabled={phase !== 'solve' || hint}>{t('Hint', 'Hint')}</button>
              <button onClick={reveal} disabled={phase !== 'solve'}>{t('Show solution', 'Toon oplossing')}</button>
            </>}
          </div>
          {phase === 'done' && <p className="muted">{puzzle.rating && `${t('Puzzle rating', 'Puzzelrating')} ${puzzle.rating}. `}<a href={puzzle.source.href} {...(puzzle.source.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{tr(puzzle.source.text)}</a></p>}
        </div>
        {children}
      </section>
    </div>
  )
}
