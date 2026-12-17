import { useEffect, useMemo, useState } from 'react'
import { prettySan } from '../lib/explain'
import { t, tr } from '../lib/i18n'
import { parseLine, type Opening } from '../lib/openings'
import { play, playMove } from '../lib/sound'
import { recordProgress, type Progress } from '../lib/store'
import { Board } from './Board'
import { Icon } from './Icon'

/** Eerst elke zet voorgedaan krijgen, daarna dezelfde variant uit het hoofd. */
export function OpeningTrainer({ opening, initial }: { opening: Opening; initial: Progress }) {
  const key = (i: number) => `${opening.id}:${i}`
  const firstOpen = opening.lines.findIndex((_, i) => !initial[key(i)])
  const [known, setKnown] = useState(initial)
  const [index, setIndex] = useState(Math.max(0, firstOpen))
  const [learn, setLearn] = useState(true)
  const [ply, setPly] = useState(0)
  const [errors, setErrors] = useState(0)
  const [missed, setMissed] = useState(false)
  const [revision, setRevision] = useState(0)

  const moves = useMemo(() => parseLine(opening.lines[index].moves), [opening, index])
  const target = moves[ply]
  const mine = target && target.before.split(' ')[1] === opening.side
  const done = !target
  const last = moves[ply - 1]
  const myLast = moves.slice(0, ply).findLast((m) => m.note)

  const restart = (i: number, withHelp: boolean) => { setIndex(i); setLearn(withHelp); setPly(0); setErrors(0); setMissed(false); setRevision((r) => r + 1) }

  useEffect(() => {
    if (!target || mine) return
    const t = setTimeout(() => { playMove(target.san); setPly((p) => p + 1) }, ply ? 550 : 350)
    return () => clearTimeout(t)
  }, [target, mine, ply, revision])

  function onMove(uci: string) {
    if (uci !== target.uci) {
      play('wrong')
      setErrors((n) => n + 1)
      setMissed(true)
      setTimeout(() => setRevision((r) => r + 1), 350)
      return
    }
    playMove(target.san)
    setMissed(false)
    setPly(ply + 1)
    if (ply + 1 < moves.length) return
    play('right', 0.2)
    if (!learn && !errors) {
      recordProgress('openingProgress', key(index))
      setKnown((k) => ({ ...k, [key(index)]: (k[key(index)] ?? 0) + 1 }))
    }
  }

  const nextLine = (index + 1) % opening.lines.length
  const text = done ? (learn ? t('That was the line. Can you do it without help?', 'Dat was de variant. Lukt het ook zonder hulp?')
      : errors ? t(`Finished with ${errors} ${errors === 1 ? 'slip' : 'slips'}. Try it once more without errors.`, `Afgerond met ${errors} ${errors === 1 ? 'vergissing' : 'vergissingen'}. Probeer het nog eens foutloos.`)
      : t('No errors! You know this line.', 'Foutloos! Deze variant ken je.'))
    : !mine ? (myLast?.note ? tr(myLast.note) : t('Your opponent starts.', 'Je tegenstander begint.'))
    : learn ? (target.note ? tr(target.note) : '')
    : missed ? t(`In this line you play ${prettySan(target.san)} here.`, `In deze variant speel je hier ${prettySan(target.san)}.`)
    : ply ? t('What do you play now?', 'Wat speel je nu?') : t('Go ahead. What is your first move?', 'Begin maar. Wat is je eerste zet?')

  return (
    <div className="review">
      <section className="board-side">
        <Board fen={target?.before ?? last.after} orientation={opening.side} lastMove={last?.uci} revision={revision}
          arrow={mine && (learn || missed) ? target.uci : undefined} onMove={mine ? onMove : undefined} />
      </section>
      <section className="panel">
        <div className={`comment ${done && !learn && !errors ? 'ok' : missed ? 'bad' : ''}`} aria-live="polite">
          <p className="verdict-line"><i className={`side ${opening.side}`} /> <b>{tr(opening.lines[index].name)}</b></p>
          <p>{mine && learn && <b>{prettySan(target.san)}: </b>}{text}</p>
          <div className="actions">
            {done && (learn || errors > 0) && <button className="primary" autoFocus onClick={() => restart(index, false)}>{learn ? t('Now from memory', 'Nu uit je hoofd') : t('Once more', 'Nog een keer')}</button>}
            {done && !learn && opening.lines.length > 1 && <button className={errors ? '' : 'primary'} onClick={() => restart(nextLine, true)}>{t('Next line', 'Volgende variant')}</button>}
            {!done && <button onClick={() => restart(index, !learn)}>{learn ? t('Test me', 'Overhoor me') : t('Show me', 'Doe het voor')}</button>}
            {ply > 1 && <button onClick={() => restart(index, learn)}>{t('Restart', 'Opnieuw')}</button>}
          </div>
        </div>
        <div className="line-progress"><progress value={ply} max={moves.length} aria-label={t('Progress in this line', 'Voortgang in deze variant')} /></div>
        <div>
          <h2>{t('Lines', 'Varianten')}</h2>
          <ul className="variants">
            {opening.lines.map((l, i) => (
              <li key={l.name[1]}><button aria-pressed={i === index} onClick={() => restart(i, true)}>{tr(l.name)}{known[key(i)] ? <span className="known"><Icon name="check" /> {t('Learned', 'Geleerd')}</span> : null}</button></li>
            ))}
          </ul>
        </div>
        <p className="muted">{tr(opening.idea)}</p>
        <a className="button" href={`#/training/openingen/puzzels-${opening.id}`}>{t('Puzzles from this opening', 'Puzzels uit deze opening')}</a>
      </section>
    </div>
  )
}
