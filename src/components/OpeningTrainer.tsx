import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Chess } from 'chess.js'
import { prettySan } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { itemsOf, parseLine, type Opening, type Trap } from '../lib/openings'
import { play, playMove } from '../lib/sound'
import { dayOf } from '../lib/daily'
import { whenBack, type Repeat } from '../lib/repeat'
import { finishLine, type Progress } from '../lib/store'
import { saying } from '../lib/tyrone'
import { Board } from './Board'
import { Icon } from './Icon'
import { Coach } from './Tyrone'
import { openingHref } from '../lib/routes'

/** De zet waar de valkuil voor waarschuwt, als die in deze stelling kan. */
function wrongUci(line: Trap, before?: string) {
  if (!line.wrong || !before) return undefined
  try { const m = new Chess(before).move(line.wrong); return m.from + m.to } catch { return undefined }
}

/**
 * Eerst elke zet voorgedaan krijgen, daarna dezelfde variant uit het hoofd.
 * `only`, `after` en `onDone`: voor de dagelijkse training, met één variant. Klaar is: één keer uit je hoofd uitgespeeld.
 * `memory`: een lijn die terugkomt, dus meteen uit je hoofd.
 */
export function OpeningTrainer({ opening, initial, quizScore, only, memory, after, onDone }: { opening: Opening; initial: Progress; quizScore?: number; only?: string; memory?: boolean; after?: ReactNode; onDone?: () => void }) {
  const items = useMemo(() => itemsOf(opening), [opening])
  const firstOpen = items.findIndex((x) => (only ? x.key === only : !initial[x.key]))
  const [known, setKnown] = useState(initial)
  const [index, setIndex] = useState(Math.max(0, firstOpen))
  const [learn, setLearn] = useState(!memory)
  /** Wanneer de lijn die je net uitspeelde terugkomt. */
  const [next, setNext] = useState<Repeat>()
  const [ply, setPly] = useState(0)
  const [errors, setErrors] = useState(0)
  /** De foute zet die je net speelde. */
  const [missed, setMissed] = useState('')
  const [revision, setRevision] = useState(0)

  const moves = useMemo(() => parseLine(items[index].line.moves), [items, index])
  const target = moves[ply]
  const mine = target && target.before.split(' ')[1] === opening.side
  const done = !target
  const last = moves[ply - 1]
  const myLast = moves.slice(0, ply).findLast((m) => m.note)

  const restart = (i: number, withHelp: boolean) => { setIndex(i); setLearn(withHelp); setPly(0); setErrors(0); setMissed(''); setRevision((r) => r + 1) }

  useEffect(() => {
    if (!target || mine) return
    const t = setTimeout(() => { playMove(target.san); setPly((p) => p + 1) }, ply ? 550 : 350)
    return () => clearTimeout(t)
  }, [target, mine, ply, revision])

  function onMove(uci: string) {
    if (uci !== target.uci) {
      play('wrong')
      setErrors((n) => n + 1)
      setMissed(uci)
      setTimeout(() => setRevision((r) => r + 1), 350)
      return
    }
    playMove(target.san)
    setMissed('')
    setPly(ply + 1)
    if (ply + 1 < moves.length) return
    play('right', 0.2)
    if (learn) return
    const { key } = items[index]
    setNext(undefined)
    finishLine(key, !errors).then(setNext)
    onDone?.()
    if (!errors) setKnown((k) => ({ ...k, [key]: (k[key] ?? 0) + 1 }))
  }

  const { line, trap } = items[index]
  const nextItem = items[index + 1]
  // Trap je in de valkuil zelf, dan is de uitleg nuttiger dan alleen de goede zet.
  const trapped = missed && missed === wrongUci(line, target?.before)
  const comesBack = done && !learn ? whenBack(next, dayOf(new Date())) : ''
  const quizHref = openingHref(opening.id, 'quiz')
  const text = done ? (learn ? t('That was the line. Can you do it without help?', 'Dat was de variant. Lukt het ook zonder hulp?')
      : errors ? t(`Finished with ${errors} ${errors === 1 ? 'slip' : 'slips'}. Try it once more without errors.`, `Afgerond met ${errors} ${errors === 1 ? 'vergissing' : 'vergissingen'}. Probeer het nog eens foutloos.`)
      : t('No errors! You know this line.', 'Foutloos! Deze variant ken je.'))
    : !mine ? (myLast?.note ? tr(myLast.note) : t('Your opponent starts.', 'Je tegenstander begint.'))
    : learn ? (target.note ? tr(target.note) : '')
    : trapped && target.note ? tr(target.note)
    : missed ? t(`In this line you play ${prettySan(target.san)} here.`, `In deze variant speel je hier ${prettySan(target.san)}.`)
    : ply ? t('What do you play now?', 'Wat speel je nu?') : t('Go ahead. What is your first move?', 'Begin maar. Wat is je eerste zet?')

  return (
    <div className="review">
      <section className="board-side">
        <Board fen={target?.before ?? last.after} orientation={opening.side} lastMove={last?.uci} revision={revision}
          arrow={mine && (learn || missed) ? target.uci : undefined} onMove={mine ? onMove : undefined} />
      </section>
      <section className="panel">
        <div className="puzzle-talk">
          <Coach mood={missed ? trapped ? 'shocked' : 'disappointed' : done && !errors ? learn ? 'happy' : 'proud' : 'thinking'} tone={done && !learn && !errors ? 'ok' : missed ? 'bad' : ''}
            title={trapped ? t('That is the trap!', 'Dat is de valkuil!') : `${trap ? `${t('Trap', 'Valkuil')}: ` : ''}${tr(line.name)}`}
            says={done && !learn && !errors ? saying('solved', items[index].key) : null}>
            <p>{mine && learn && <b>{prettySan(target.san)}: </b>}{text}</p>
            {comesBack && <p className="note">{comesBack}</p>}
          </Coach>
          <div className="actions">
            {done && (learn || errors > 0) && <button className={after && !learn ? '' : 'primary'} autoFocus={learn || !after} onClick={() => restart(index, false)}>{learn ? t('Now from memory', 'Nu uit je hoofd') : t('Once more', 'Nog een keer')}</button>}
            {done && !learn && after}
            {done && !learn && !after && nextItem && <button className={errors ? '' : 'primary'} onClick={() => restart(index + 1, true)}>{nextItem.trap ? t('Next: a trap', 'Nu een valkuil') : t('Next line', 'Volgende variant')}</button>}
            {done && !learn && !after && !nextItem && <a className={`button ${errors ? '' : 'primary'}`} href={quizHref}>{t('To the quiz', 'Naar de quiz')}</a>}
            {!done && <button onClick={() => restart(index, !learn)}>{learn ? t('Test me', 'Overhoor me') : t('Show me', 'Doe het voor')}</button>}
            {ply > 1 && <button onClick={() => restart(index, learn)}>{t('Restart', 'Opnieuw')}</button>}
          </div>
        </div>
        <div className="line-progress"><progress value={ply} max={moves.length} aria-label={t('Progress in this line', 'Voortgang in deze variant')} /></div>
        {!after && [false, true].map((kind) => (
          <div key={String(kind)}>
            <h2>{kind ? t('Traps', 'Valkuilen') : t('Lines', 'Varianten')}</h2>
            <ul className="variants">
              {items.map((x, i) => x.trap === kind && (
                <li key={x.key}><button aria-pressed={i === index} onClick={() => restart(i, true)}>{tr(x.line.name)}{known[x.key] ? <span className="known"><Icon name="check" /> {t('Learned', 'Geleerd')}</span> : null}</button></li>
              ))}
            </ul>
          </div>
        ))}
        <div className="plans">
          <h2>{t('Your plan after the opening', 'Je plan na de opening')}</h2>
          <p className="muted">{tr(opening.idea)}</p>
          <ul>{opening.plans.map((p) => <li key={p[1]}>{tr(p)}</li>)}</ul>
        </div>
        {!after && <div className="actions">
          <a className="button" href={quizHref}>{t('Quiz: 3 questions', 'Quiz: 3 vragen')}{quizScore !== undefined && <span className="known">{quizScore === 3 && <Icon name="check" />} {t(`${quizScore} of 3`, `${quizScore} van 3`)}</span>}</a>
          <a className="button" href={openingHref(opening.id, 'puzzles')}>{opening.puzzles === 'opening' ? t('Opening puzzles', 'Openingspuzzels') : t('Puzzles from this opening', 'Puzzels uit deze opening')}</a>
        </div>}
      </section>
    </div>
  )
}
