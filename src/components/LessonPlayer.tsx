import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import { keyTarget } from '../lib/browse'
import { evalText, type Shape } from '../lib/coach'
import { ENDGAMES } from '../lib/endgames'
import { evaluateMany } from '../lib/engine'
import { prettySan } from '../lib/explain'
import { hintButton, hintMarks, hintWords, nextHint, type HintStep } from '../lib/hints'
import { t, tr } from '../lib/i18n'
import { CATEGORIES, evalNote, evalOf, frames, goodEnough, lessonText, marksOf, type Lesson } from '../lib/lessons'
import { applyUci } from '../lib/review'
import { play as playSound, playMove } from '../lib/sound'
import { saveLesson } from '../lib/store'
import { saying, type Mood } from '../lib/tyrone'
import { Board } from './Board'
import { Icon } from './Icon'
import { Coach, type Tone } from './Tyrone'
import { endgameHref } from '../lib/routes'

/** Wat er met een vraag gebeurd is. `right` telt voor de quizscore. */
interface Answer { right: boolean; shown?: boolean; picked?: number; also?: string }
interface Miss { fen: string; last: string; title: string; text: string; tone: Tone; marks: Shape[] }
interface Speech { mood: Mood; title?: string; text?: string; note?: string; says?: string | null; tone?: Tone; marks: Shape[] }

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * `back`: waar de knop na afloop heen gaat, voor een quiz die niet bij een lescategorie hoort.
 * `after` en `onDone`: voor de dagelijkse training, die zelf bepaalt wat er na de les komt.
 */
export function LessonPlayer({ lesson, startAt = 0, next, back, after, onDone }: { lesson: Lesson; startAt?: number; next?: Lesson; back?: { href: string; name: string }; after?: ReactNode; onDone?: () => void }) {
  const { steps, quiz } = lesson
  const frs = useMemo(() => [...frames(steps, lesson.side), ...frames(quiz, lesson.side)], [lesson])
  const total = frs.length
  const [pos, setPos] = useState(Math.min(startAt, steps.length))
  const [played, setPlayed] = useState(0)
  const [answers, setAnswers] = useState<Record<number, Answer>>({})
  const [miss, setMiss] = useState<Miss | null>(null)
  const [checking, setChecking] = useState(false)
  const [hint, setHint] = useState<HintStep>(0)
  const [revision, setRevision] = useState(0)
  const visited = useRef(new Set<number>())
  const attempt = useRef(0)

  const finished = pos === total
  const fr = frs[Math.min(pos, total - 1)]
  const step = steps[pos]
  const question = pos >= steps.length ? quiz[pos - steps.length] : undefined
  const asked = step?.ask?.move ?? question?.move
  const answer = answers[pos]
  const ready = played >= fr.line.length
  const waiting = !!(asked || question?.options) && !answer
  const score = quiz.filter((_, i) => answers[steps.length + i]?.right).length

  const go = useCallback((to: number) => {
    attempt.current++
    setPos(to)
    setMiss(null)
    setChecking(false)
    setHint(0)
    // Op de telefoon staat een quizvraag soms lager: begin weer bij het bord.
    scrollTo(0, 0)
    if (steps.length && to > 0 && to < total) saveLesson(lesson.id, { step: Math.min(to, steps.length) })
  }, [total, lesson.id, steps.length])

  // De eerste keer spelen de zetten één voor één; bij terugbladeren staat de stelling er meteen.
  useEffect(() => {
    const n = frs[Math.min(pos, total - 1)].line.length
    if (pos === total || visited.current.has(pos) || calm()) { setPlayed(n); return }
    setPlayed(0)
    let i = 0
    const timer = setInterval(() => {
      if (i >= n) { clearInterval(timer); visited.current.add(pos); return }
      playMove(frs[pos].line[i].san)
      setPlayed(++i)
    }, n > 6 ? 260 : 650)
    return () => clearInterval(timer)
  }, [pos, frs, total])

  const saved = useRef(false)
  useEffect(() => {
    if (!finished || saved.current) return
    saved.current = true
    saveLesson(lesson.id, { step: undefined, score, doneAt: Date.now() })
    playSound('end')
    onDone?.()
  }, [finished, lesson.id, score, onDone])

  function settle(a: Answer) {
    setAnswers((all) => ({ ...all, [pos]: a }))
    setMiss(null)
    setHint(0)
    if (!a.shown) playSound(a.right ? 'right' : 'wrong', 0.15)
  }

  async function tryMove(uci: string) {
    const mine = ++attempt.current
    const m = applyUci(fr.fen, uci)
    const san = prettySan(m.san)
    playMove(m.san)
    const goal = fr.goals.indexOf(m.after)
    // De uitleg past bij de eerste goede zet; die staat daarna ook op het bord.
    if (goal >= 0) return settle({ right: true, also: goal ? m.san : undefined })
    if (new Chess(m.after).isCheckmate()) return settle({ right: true, also: m.san })
    const spot = { fen: m.after, last: m.from + m.to, text: '', marks: [] }
    const before = evalOf(fr.fen)!.score
    setHint(0)
    setChecking(true)
    setMiss({ ...spot, title: t('Let’s see…', 'Eens kijken…'), tone: '' })
    let found: Miss, also = false
    try {
      const [e] = await evaluateMany([m.after])
      also = goodEnough(before, e.score, fr.turn)
      const was = evalText(before, fr.turn), now = evalText(e.score, fr.turn)
      const reply = e.lines[0]?.uci
      found = also
        ? { ...spot, tone: 'ok', title: t(`${san} is good as well.`, `${san} is ook goed.`), text: t('But this lesson is about another idea. Can you find that move too?', 'Maar deze les gaat over een ander idee. Vind je die zet ook?') }
        : { ...spot, tone: 'bad', title: t(`${san} is not it yet.`, `${san} is het nog niet.`), text: t(`Stockfish, from your side: ${was} before this move, ${now} after it.`, `Stockfish, vanuit jou gezien: ${was} vóór deze zet, ${now} erna.`), marks: reply ? [{ from: reply.slice(0, 2), to: reply.slice(2, 4), color: 'red' } as Shape] : [] }
    } catch {
      found = { ...spot, tone: 'bad', title: t(`${san} is not it yet.`, `${san} is het nog niet.`), text: t('Look again at what the explanation points at.', 'Kijk nog eens waar de uitleg op wijst.') }
    }
    if (mine !== attempt.current) return
    setChecking(false)
    // In de quiz telt het eerste antwoord. Een andere goede zet is daar ook goed.
    if (question) return settle(also ? { right: true, also: m.san } : { right: false })
    setMiss(found)
    if (!also) playSound('wrong')
  }

  const retry = () => { setMiss(null); setRevision((r) => r + 1) }
  const reveal = () => { attempt.current++; setChecking(false); settle({ right: false, shown: true }) }
  const again = () => { saved.current = false; setAnswers({}); go(0) }

  const keys = useRef((_: KeyboardEvent) => {})
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('input, select, textarea, [role=dialog]'))) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const to = keyTarget(e.key, pos, total + 1)!
    if (to < 0 || to > total || (to > pos && waiting)) return
    e.preventDefault()
    go(to)
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e)
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  // Wat er op het bord staat: de aanloop, een poging, of de stelling na het goede antwoord.
  const goal = asked ? new Chess(fr.fen).move(asked.split('|')[0]) : null
  const solved = answer && goal
  const at = played ? fr.line[Math.min(played, fr.line.length) - 1] : undefined
  const board = miss ? { fen: miss.fen, last: miss.last }
    : solved ? { fen: goal.after, last: goal.from + goal.to }
    : { fen: at?.fen ?? fr.before, last: at && at.from + at.to }

  function speech(): Speech {
    const judged = ready ? evalOf(solved ? goal.after : fr.fen) : undefined
    const note = judged && evalNote(judged.score)
    if (finished) return score === quiz.length
      ? { mood: 'cheering', tone: 'ok', title: steps.length ? t(`Lesson finished: ${score} of ${quiz.length} right.`, `Les klaar: ${score} van ${quiz.length} goed.`) : t(`Quiz finished: ${score} of ${quiz.length} right.`, `Quiz klaar: ${score} van ${quiz.length} goed.`), text: t('You have got this one. On to the next.', 'Deze heb je door. Op naar de volgende.'), says: saying('solved', lesson.id), marks: [] }
      : { mood: 'thinking', title: steps.length ? t(`Lesson finished: ${score} of ${quiz.length} right.`, `Les klaar: ${score} van ${quiz.length} goed.`) : t(`Quiz finished: ${score} of ${quiz.length} right.`, `Quiz klaar: ${score} van ${quiz.length} goed.`), text: t('Go through it once more, then it sticks.', 'Loop hem nog een keer door, dan blijft het hangen.'), marks: [] }
    if (miss) return { mood: checking ? 'thinking' : miss.tone === 'ok' ? 'happy' : 'disappointed', title: miss.title, text: miss.text, tone: miss.tone, marks: miss.marks }
    if (answer) {
      const solution = goal ? prettySan(goal.san) : lessonText(question!.options![question!.right!])
      const title = answer.shown ? t(`The move was ${solution}.`, `De zet was ${solution}.`)
        : !answer.right ? t(`Not quite. Right answer: ${solution}`, `Net niet. Goede antwoord: ${solution}`)
        : answer.also ? t(`Right, ${prettySan(answer.also)} works too. We were after ${solution}.`, `Goed, ${prettySan(answer.also)} kan ook. Wij zochten ${solution}.`)
        : t('Right!', 'Goed!')
      return {
        mood: answer.right ? 'happy' : answer.shown ? 'thinking' : 'disappointed', title, text: lessonText(step?.ask?.good ?? question!.why), note, tone: answer.right ? 'ok' : answer.shown ? '' : 'bad',
        says: answer.right ? saying('good', `${lesson.id}:${pos}`) : null, marks: goal ? [{ from: goal.from, to: goal.to, color: 'green' }] : marksOf(question?.marks),
      }
    }
    if (hint && goal) return { mood: 'wink', title: t('Hint', 'Hint'), text: hintWords(fr.fen, [goal.lan]), marks: hintMarks(hint, goal.lan) }
    const now = (step ?? question)!
    return {
      mood: 'thinking', title: question && t(`Question ${pos - steps.length + 1} of ${quiz.length}`, `Vraag ${pos - steps.length + 1} van ${quiz.length}`),
      // Bij een vraag zou het oordeel het antwoord kunnen verraden.
      text: lessonText(now.text), note: waiting ? undefined : note, marks: ready ? marksOf(now.marks) : [],
    }
  }
  const say = speech()
  const toMove = asked && waiting && !finished ? `, ${fr.turn === 'w' ? t('White to move', 'wit aan zet') : t('Black to move', 'zwart aan zet')}` : ''

  return (
    <div className="review lesson-player">
      <section className="board-side">
        <Board fen={board.fen} orientation={fr.orientation} lastMove={board.last} shapes={say.marks} revision={revision}
          onMove={asked && waiting && ready && !miss && !finished ? tryMove : undefined} />
      </section>
      <section className="panel">
        <div className="puzzle-talk">
          <div className="lesson-steps">
            <progress value={pos} max={total} aria-label={t('Progress in this lesson', 'Voortgang in deze les')} />
            <small>{finished ? t('Finished', 'Klaar') : question ? t('Quiz', 'Quiz') : t(`Step ${pos + 1} of ${steps.length}`, `Stap ${pos + 1} van ${steps.length}`)}{toMove}</small>
          </div>
          <Coach mood={say.mood} title={say.title} note={say.note} says={say.says} tone={say.tone}>{say.text && <p>{say.text}</p>}</Coach>
          {question?.options && !finished && (
            <ol className="answers">{question.options.map((o, i) => {
              const state = !answer ? undefined : i === question.right ? 'right' : i === answer.picked ? 'wrong' : 'rest'
              return (
                <li key={i}><button className={state} disabled={!!answer} onClick={() => settle({ right: i === question.right, picked: i })}>
                  <span>{lessonText(o)}</span>
                  {state === 'right' && <span className="known"><Icon name="check" /> {t('right', 'goed')}</span>}
                  {state === 'wrong' && <small>{t('your answer', 'jouw antwoord')}</small>}
                </button></li>
              )
            })}</ol>
          )}
          <div className="actions">
            {finished ? <>
              {after}
              {!after && next && <a className="button primary" href={`#/lessons/${next.category}/${next.id}`}>{t('Next lesson', 'Volgende les')}: {tr(next.name)}</a>}
              {!after && lesson.theme && <a className="button" href={`#/lessons/puzzles/${lesson.theme}`}>{t('Practise with puzzles', 'Oefen met puzzels')}</a>}
              <button onClick={again}>{t('Do it again', 'Nog een keer')}</button>
              {!after && (back ? <a className="button primary" href={back.href}>{back.name}</a>
                : <a className="button" href={`#/lessons/${lesson.category}`}>{t('Back to', 'Terug naar')} {tr(CATEGORIES.find(([c]) => c === lesson.category)![1])}</a>)}
            </> : miss && !checking ? <>
              <button key="retry" className="primary" autoFocus onClick={retry}>{t('Try again', 'Probeer opnieuw')}</button>
              <button onClick={reveal}>{t('Show the move', 'Toon de zet')}</button>
            </> : <>
              {pos > 0 && <button onClick={() => go(pos - 1)}>{t('Back', 'Terug')}</button>}
              {!waiting && <button className="primary" onClick={() => go(pos + 1)}>{pos === steps.length - 1 ? t('To the quiz', 'Naar de quiz') : pos === total - 1 ? t('See the result', 'Bekijk het resultaat') : t('Next', 'Verder')}</button>}
              {step?.ask && waiting && <button className="hint-button" disabled={hint === 3 || checking || !ready} onClick={() => setHint(nextHint(hint))}>{hintButton(hint)}{hint > 0 && <small> {hint}/3</small>}</button>}
              {asked && waiting && <button disabled={checking} onClick={reveal}>{t('Show the move', 'Toon de zet')}</button>}
            </>}
          </div>
          {finished && !after && lesson.practice && <div className="practice">
            <b>{t('Practise this against the computer', 'Oefen dit tegen de computer')}</b>
            <ul>{ENDGAMES.filter((e) => lesson.practice!.includes(e.id)).map((e) => <li key={e.id}><a href={endgameHref(e.id)}>{tr(e.name)}</a></li>)}</ul>
          </div>}
        </div>
      </section>
    </div>
  )
}
