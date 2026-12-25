import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import type { PositionEval } from '../lib/analysis'
import { stopwatch } from '../lib/mistakeSet'
import { judge, type Puzzle, type Verdict } from '../lib/puzzles'
import { compareMistake, engineNote, evalText, goodReason, keyReason, solutionSteps, wrongReason, type Shape, type Step } from '../lib/coach'
import { browseTo, canMove, keyTarget } from '../lib/browse'
import { evaluateMany } from '../lib/engine'
import { prettySan } from '../lib/explain'
import { hintButton, hintMarks, hintWords, ideaName, puzzleIdea, takeHint, type HintStep } from '../lib/hints'
import { t, tr } from '../lib/i18n'
import { applyUci, sanOf } from '../lib/review'
import { play as playSound, playMove } from '../lib/sound'
import { MOOD, saying, type Mood, type Moment } from '../lib/tyrone'
import { Board } from './Board'
import { Badge, labelName } from './labels'
import { Coach, type Tone } from './Tyrone'
import { Side } from './Side'

type Phase = 'solve' | 'checking' | 'wrong' | 'reply' | 'done'
interface Props { puzzle: Puzzle; /** `ms`: hoe lang je nadacht. */ onResult: (solved: boolean, ms: number) => void; /** Bij een eigen fout: laat de zet uit je partij pas na je antwoord zien. */ hidePlayed?: boolean; onNext: () => void; /** Tekst op de knop na afloop, als er geen volgende puzzel komt. */ nextLabel?: string; children?: ReactNode }
interface Spot { fen: string; last?: string }
/** Uitleg bij een goede zet. `at` is de stelling waar de pijlen bij horen. */
interface Good { idea: string | null; text: string; note?: string; marks: Shape[]; at: number; moment: Moment }
/** `spots`: je eigen zet, en daarna wat je tegenstander speelt. */
interface Wrong { spots: Spot[]; text: string; marks: Shape[]; moment: Moment }
interface Compared { label: string; text: string; note?: string; marks: Shape[] }
type Final = { kind: 'steps'; steps: Step[] } | { kind: 'compare'; better?: Compared; played?: Compared; error?: string }
interface Speech { mood: Mood; title?: string; tag?: string | null; text?: string; note?: string; says?: string | null; tone?: Tone; marks: Shape[] }

const loading = () => t('Loading the explanation…', 'Uitleg laden…')
const failed = () => t('The explanation could not be loaded.', 'De uitleg kon niet worden geladen.')
const stockfish = (score: string) => t(`Stockfish, from your side: ${score}`, `Stockfish, vanuit jou gezien: ${score}`)
const ARROW = { first: '⏮', previous: '◀', next: '▶', last: '⏭' }

/**
 * Een puzzel telt als opgelost als alle zetten zonder fout of getoonde oplossing zijn gevonden.
 * De eerste twee hints hebben geen gevolgen; de derde laat de zet zien en telt daarom als een getoonde oplossing. Uitleg komt na het oordeel en blokkeert de bediening niet.
 */
export function PuzzleSolver({ puzzle, onResult, hidePlayed, onNext, nextLabel, children }: Props) {
  const side = useMemo(() => new Chess(puzzle.fen).turn(), [puzzle])
  const offset = puzzle.before ? 1 : 0
  const [history, setHistory] = useState<Spot[]>(() => [...(puzzle.before ? [{ fen: puzzle.before }] : []), { fen: puzzle.fen, last: puzzle.lastMove }])
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<Phase>('solve')
  const [hint, setHint] = useState<HintStep>(0)
  const [message, setMessage] = useState('')
  const [good, setGood] = useState<Good | null>(null)
  const [wrong, setWrong] = useState<Wrong | null>(null)
  const [tries, setTries] = useState(0)
  const [final, setFinal] = useState<Final | null>(null)
  const [view, setView] = useState<number | null>(null)
  /** Na de oplossing: de uitleg volgt de stap waar het bord staat. */
  const [explaining, setExplaining] = useState(false)
  const [focus, setFocus] = useState<'better' | 'played' | null>(null)
  const [clean, setClean] = useState(true)
  /** De oplossing is getoond in plaats van zelf gevonden. */
  const [revealed, setRevealed] = useState(false)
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
  const [watch] = useState(() => stopwatch())
  useEffect(() => {
    const onShow = () => (document.hidden ? watch.pause() : watch.resume())
    onShow()
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [watch])

  const current = history.at(-1)!
  // Na de oplossing blader je door de oplossing zelf, zodat elke stap bij een stelling hoort.
  const solutionSpots = useMemo(() => (final?.kind === 'steps'
    ? [...history.slice(0, offset + 1), ...final.steps.map((s) => ({ fen: applyUci(s.fen, s.uci).after, last: s.uci }))] : null), [final, history, offset])
  const spots = phase === 'done' && solutionSpots ? solutionSpots : wrong ? [...history, ...wrong.spots] : history
  const live = view === null
  const at = view ?? spots.length - 1
  const shown = spots[at]
  const go = useCallback((i: number) => {
    setView(browseTo(i, spots.length))
    if (phase === 'done') setExplaining(true)
  }, [spots.length, phase])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target instanceof Element && e.target.closest('input, select, textarea')) || e.ctrlKey || e.altKey || e.metaKey) return
      const target = keyTarget(e.key, at, spots.length)
      if (target !== undefined) { e.preventDefault(); go(target) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [go, at, spots.length])

  const report = (solved: boolean, ms = watch.read()) => { if (!reported.current) { reported.current = true; onResult(solved, Math.round(ms)) } }
  const secret = !!hidePlayed && phase !== 'done' && !tries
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
    // Het nakijken door Stockfish telt niet als denktijd.
    const fen = current.fen, ms = watch.read()
    attempt.current++
    setPhase('checking')
    playMove(sanOf(fen, uci))
    setHint(0)
    setGood(null)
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
      report(false, ms)
      setTries((n) => n + 1)
      setMessage(uci === puzzle.mistake?.played ? t('That is what you played in the game too.', 'Dat speelde je in de partij ook.') : t('That is not the best move.', 'Dat is niet de beste zet.'))
      setWrong({ spots: [{ fen: after, last: uci }], text: loading(), marks: [], moment: 'wrong' })
      setPhase('wrong')
      later([fen, after], ([before, afterEval]) => {
        const r = wrongReason(fen, uci, afterEval, before)
        if (r.reply) playMove(sanOf(after, r.reply.uci))
        setWrong({ spots: [{ fen: after, last: uci }, ...(r.reply ? [{ fen: r.reply.fen, last: r.reply.uci }] : [])], text: r.text, marks: r.marks ?? [],
          moment: r.queen ? 'queenLost' : r.mate ? 'blunder' : 'wrong' })
      }, () => setWrong((w) => w && { ...w, text: failed() }))
      return
    }
    const reply = verdict === 'correct' ? puzzle.solution[step + 1] : undefined
    const index = history.length
    setHistory((h) => [...h, { fen: after, last: uci }])
    if (!puzzle.mistake && verdict === 'correct') {
      const r = goodReason(fen, puzzle.solution.slice(step))
      const text = [r.what, r.outcome].filter(Boolean).join(' ')
      setGood({ idea: ideaName(r.kind, r.mateIn), text, marks: r.marks ?? [], at: index, moment: r.kind === 'mate' ? 'mate' : 'good' })
      // Zonder duidelijke winst: alleen het oordeel van Stockfish, zodat de rest van de oplossing geheim blijft.
      if (!r.outcome && reply) later([after], ([e]) => setGood((g) => g && { ...g, note: stockfish(evalText(e.score, side)) }), () => {})
    }
    if (!reply || new Chess(after).isGameOver()) {
      setMessage(verdict === 'also-good' ? t(`Well found! The engine chose ${prettySan(sanOf(fen, expected))}, but your move is almost as strong.`, `Goed gevonden! De engine koos ${prettySan(sanOf(fen, expected))}, maar jouw zet is bijna even sterk.`) : clean ? t('Solved!', 'Opgelost!') : t('Found it!', 'Gevonden!'))
      playSound('right', 0.2)
      report(clean, ms)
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
        setFinal({ kind: 'compare', better: { ...c.better, note: c.better.note && stockfish(c.better.note) }, played: c.played })
      }, () => setFinal({ kind: 'compare', error: failed() }))
      return
    }
    const steps = solutionSteps(puzzle.fen, puzzle.solution)
    setFinal({ kind: 'steps', steps })
    // De eerste zet moet altijd zeggen waarom hij goed is, ook als het alleen een schaakje is.
    const missing = steps.filter((s, i) => s.mine && (!s.text || (i === 0 && !s.proven)))
    if (!missing.length) return
    const afters = missing.map((s) => applyUci(s.fen, s.uci).after)
    later(afters, (evals) => setFinal({ kind: 'steps', steps: steps.map((s) => {
      const i = missing.indexOf(s)
      return i < 0 ? s : { ...s, [s.text ? 'note' : 'text']: engineNote(afters[i], evals[i], side) }
    }) }), () => setFinal({ kind: 'steps', steps: steps.map((s) => (s.mine && !s.text ? { ...s, text: failed() } : s)) }))
  }

  function showHint() {
    const next = takeHint(hint, clean)
    setHint(next.hint)
    setClean(next.clean)
    if (!next.clean) report(false)
  }

  function reveal() {
    attempt.current++
    report(false)
    setClean(false)
    setHint(0)
    setWrong(null)
    setView(null)
    setGood(null)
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
    setRevealed(true)
    setStep(puzzle.solution.length)
    setMessage(t(`The solution was ${sans.join(' ')}.`, `De oplossing was ${sans.join(' ')}.`))
    setPhase('done')
    finish()
  }

  const steps = final?.kind === 'steps' ? final.steps : null
  const stepAt = steps && phase === 'done' ? at - offset - 1 : -1
  const onStep = stepAt >= 0 && stepAt < (steps?.length ?? 0) && (explaining || !live)
  const compared = final?.kind === 'compare' && focus && at === offset ? final[focus] : undefined

  /** Wat Tyrone nu zegt, en wat er op het bord bij hoort. */
  function speech(): Speech {
    if (phase === 'done') {
      if (onStep) {
        const s = steps![stepAt]
        return { mood: s.mine ? 'happy' : 'thinking', title: s.label, tag: s.mine ? ideaName(s.kind, s.mateIn) : null, text: s.text ?? loading(), note: s.note, marks: s.marks }
      }
      if (compared) return { mood: focus === 'better' ? 'happy' : 'disappointed', title: `${focus === 'better' ? t('Better', 'Beter') : t('In the game', 'In de partij')}: ${compared.label}`, text: compared.text, note: compared.note, marks: compared.marks }
      if (!live) return { mood: 'thinking', title: t('The starting position', 'De beginstelling'), text: t('Use the arrows or tap a step to see each move explained.', 'Gebruik de pijltjes of tik op een stap voor de uitleg per zet.'), marks: [] }
      const tag = puzzleIdea(puzzle.themes) ?? good?.idea ?? null
      // Altijd waarom de oplossing werkt, ook als je hem liet zien.
      const why = final?.kind === 'compare' ? final.better && `${prettySan(sanOf(puzzle.fen, puzzle.solution[0]))}: ${final.better.text}` : keyReason(steps ?? [])
      const text = why ?? (final?.kind === 'compare' && final.error ? undefined : loading())
      const mood = clean ? MOOD[good?.moment === 'mate' ? 'mate' : 'solved'] : revealed ? 'disappointed' : 'happy'
      return { mood, title: message, tag, text, note: good?.note ?? (final?.kind === 'compare' ? final.better?.note : steps?.[0]?.note), tone: clean ? 'ok' : '',
        says: clean ? saying(good?.moment === 'mate' ? 'mate' : 'solved', puzzle.id) : null, marks: good && at === good.at ? good.marks : [] }
    }
    if (!live) return { mood: 'thinking', title: t('You are looking at an earlier position.', 'Je bekijkt een eerdere stelling.'), text: t('Go forward to continue.', 'Ga vooruit om verder te spelen.'), marks: [] }
    if (phase === 'wrong' && wrong) return { mood: MOOD[wrong.moment], title: message, text: wrong.text, tone: 'bad', says: wrong.text === loading() ? null : saying(wrong.moment, `${puzzle.id}:${tries}`), marks: wrong.marks }
    if (phase === 'checking') return { mood: 'thinking', title: puzzle.mistake ? t('Checking…', 'Even nakijken…') : t('Let’s see…', 'Eens kijken…'), marks: [] }
    if (hint > 0) return { mood: MOOD.hint, title: t('Hint', 'Hint'), text: hintWords(current.fen, puzzle.solution.slice(step), puzzle.themes), note: hint === 3 ? t('This puzzle counts as not solved.', 'Deze puzzel telt als niet opgelost.') : undefined, says: hint === 1 ? saying('hint', `${puzzle.id}:${step}`) : null, marks: hintMarks(hint, expected) }
    if (good) return { mood: MOOD[good.moment], title: message, tag: good.idea, text: good.text, note: good.note, tone: 'ok', says: saying(good.moment, `${puzzle.id}:${good.at}`), marks: at === good.at ? good.marks : [] }
    return { mood: 'thinking', title: message || (puzzle.mistake && !secret ? t('What was better?', 'Wat was beter?') : t('Find the best move.', 'Zoek de beste zet.')), marks: [] }
  }
  const say = speech()

  const arrow = (icon: keyof typeof ARROW, label: string, target: number, disabled: boolean) =>
    <button onClick={() => go(target)} disabled={disabled} aria-label={label}>{ARROW[icon]}{'︎'}</button>
  return (
    <div className="review">
      <section className="board-side">
        <Board fen={shown.fen} orientation={side} lastMove={shown.last} revision={revision} shapes={say.marks}
          onMove={canMove(view, phase) ? play : undefined} />
        <div className="controls puzzle-nav">
          {arrow('first', t('To the start', 'Naar het begin'), 0, at === 0)}
          {arrow('previous', t('Previous position', 'Vorige stelling'), at - 1, at === 0)}
          {arrow('next', t('Next position', 'Volgende stelling'), at + 1, live)}
          {arrow('last', phase === 'done' ? t('To the end', 'Naar het einde') : t('Back to the puzzle', 'Terug naar de puzzel'), spots.length - 1, live)}
        </div>
      </section>
      <section className="panel">
        <div className="puzzle-talk">
          <p className="verdict-line"><Side color={side} /> <b>{side === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}</b></p>
          {puzzle.mistake && !secret && <p className="verdict-line"><Badge label={puzzle.mistake.label} /> {t('Here you played', 'Hier speelde je')} {prettySan(sanOf(puzzle.fen, puzzle.mistake.played))} ({labelName(puzzle.mistake.label).toLowerCase()}).</p>}
          <Coach mood={say.mood} title={say.title} tag={say.tag} note={say.note} says={say.says} tone={say.tone}>{say.text && <p>{say.text}</p>}</Coach>
          <div className="actions">
            {phase === 'done' ? <button className="primary" autoFocus onClick={onNext}>{nextLabel ?? t('Next puzzle', 'Volgende puzzel')}</button>
              : phase === 'wrong' ? <>
                <button className="primary" autoFocus onClick={retry}>{t('Try again', 'Probeer opnieuw')}</button>
                <button onClick={reveal}>{t('Show solution', 'Toon oplossing')}</button>
              </> : <>
                <button className="hint-button" onClick={showHint} disabled={phase !== 'solve' || hint === 3 || !live}>
                  {hintButton(hint, clean)}{hint > 0 && <small> {hint}/3</small>}
                </button>
                <button onClick={reveal} disabled={phase !== 'solve'}>{t('Show solution', 'Toon oplossing')}</button>
              </>}
          </div>
          {phase === 'done' && final && <Explanation final={final} active={onStep ? stepAt : null} focus={compared ? focus : null}
            onStep={(i) => { setFocus(null); setExplaining(true); go(offset + 1 + i) }}
            onCompare={(f) => { setFocus(f); go(offset) }} />}
          {phase === 'done' && <p className="muted">{puzzle.rating && `${t('Puzzle rating', 'Puzzelrating')} ${puzzle.rating}. `}<a href={puzzle.source.href} {...(puzzle.source.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{tr(puzzle.source.text)}</a></p>}
        </div>
        {children}
      </section>
    </div>
  )
}

/** De oplossing als knoppen: een klik zet het bord op die stap en Tyrone legt hem uit. */
function Explanation({ final, active, focus, onStep, onCompare }: { final: Final; active: number | null; focus: 'better' | 'played' | null; onStep: (i: number) => void; onCompare: (f: 'better' | 'played') => void }) {
  if (final.kind === 'steps') return (
    <div className="solution">
      <h3>{t('The solution, move by move', 'De oplossing, zet voor zet')}</h3>
      <ol>{final.steps.map((s, i) => (
        <li key={i} className={s.mine ? 'mine' : 'theirs'}>
          <button aria-current={active === i ? 'step' : undefined} onClick={() => onStep(i)}>
            <b>{s.label}</b> <span>{s.mine ? ideaName(s.kind, s.mateIn) ?? t('See why', 'Bekijk waarom') : s.text}</span>
          </button>
        </li>
      ))}</ol>
    </div>
  )
  if (final.error) return <p className="why">{final.error}</p>
  return (
    <div className="solution">
      <h3>{t('Your move compared', 'Jouw zet vergeleken')}</h3>
      <ol>
        <li className="mine"><button aria-current={focus === 'better' ? 'step' : undefined} disabled={!final.better} onClick={() => onCompare('better')}><b>{t('Better', 'Beter')}: {final.better?.label ?? '…'}</b> <span>{final.better ? t('See why', 'Bekijk waarom') : loading()}</span></button></li>
        <li className="theirs"><button aria-current={focus === 'played' ? 'step' : undefined} disabled={!final.played} onClick={() => onCompare('played')}><b>{t('In the game', 'In de partij')}: {final.played?.label ?? '…'}</b> <span>{final.played ? t('See what went wrong', 'Bekijk wat er misging') : loading()}</span></button></li>
      </ol>
    </div>
  )
}
