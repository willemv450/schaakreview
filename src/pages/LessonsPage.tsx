import { useEffect, useState } from 'react'
import { Icon, type IconName } from '../components/Icon'
import { LessonPlayer } from '../components/LessonPlayer'
import { PuzzleTrainer } from '../components/PuzzleTrainer'
import { TrainingTabs } from '../components/TrainingTabs'
import { ENDGAMES, LEVEL } from '../lib/endgames'
import { t, tr, type Text } from '../lib/i18n'
import { CATEGORIES, LESSONS, lessonsOf, nextLesson, type Category, type LessonStates } from '../lib/lessons'
import { SETS, THEMES } from '../lib/puzzles'
import { lessonProgress } from '../lib/stats'
import { getLessons, getTrainingProgress, type Progress, type Settings } from '../lib/store'

const ICON: Record<Category, IconName> = { strategy: 'strategy', tactics: 'tactics', endings: 'endgame', masters: 'masters', tempo: 'tempo' }
const themeName = (theme: string): Text => [...THEMES, ...SETS.middenspel, ...SETS.eindspel].find(([id]) => id === theme)?.[1] ?? ['Puzzles', 'Puzzels']

interface Saved { at: string; lessons: LessonStates; openings: Progress; endgames: Progress }
interface Row { href: string; icon: IconName; name: Text; idea: Text; done: number; total: number; unit: string }

export function LessonsPage({ category, item, settings }: { category: string; item?: string; settings: Settings }) {
  const here = `${category}/${item}`
  const [saved, setSaved] = useState<Saved | null>(null)
  useEffect(() => {
    let live = true
    Promise.all([getLessons(), getTrainingProgress()]).then(([lessons, training]) => { if (live) setSaved({ at: here, lessons, ...training }) })
    return () => { live = false }
  }, [here])
  // Wachten op verse voortgang, zodat een les op de goede stap begint.
  if (saved?.at !== here) return null
  const { lessons } = saved

  const head = (href: string, up: string, title: string) => <div className="heading"><div><a className="back" href={href}>← {up}</a><h1>{title}</h1></div></div>
  const all = t('Lessons', 'Lessen')

  if (category === 'puzzels' && item) return (
    <div className="page wide">
      {head('#/lessen', all, `${t('Puzzles', 'Puzzels')}: ${tr(themeName(item))}`)}
      <PuzzleTrainer key={item + settings.side} theme={item} side={settings.side} />
    </div>
  )
  const known = CATEGORIES.find(([id]) => id === category)
  const lesson = known && lessonsOf(known[0]).find((l) => l.id === item)
  if (lesson) return (
    <div className="page wide">
      {head(`#/lessen/${category}`, tr(known[1]), tr(lesson.name))}
      <LessonPlayer key={lesson.id} lesson={lesson} startAt={lessons[lesson.id]?.step} next={nextLesson(lessons, lesson.id)} />
    </div>
  )
  if (known) return (
    <div className="page">
      {head('#/lessen', all, tr(known[1]))}
      <p className="muted">{tr(known[2])}</p>
      <ol className="cards">
        {lessonsOf(known[0]).map((l, i) => {
          const s = lessons[l.id]
          const step = Math.min((s?.step ?? 0) + 1, l.steps.length)
          return (
            <li key={l.id}><a href={`#/lessen/${category}/${l.id}`}>
              <b>{i + 1}. {tr(l.name)}</b>
              <span className="muted">{tr(l.idea)}</span>
              {s?.doneAt ? <span className="known"><Icon name="check" /> {t(`done, quiz ${s.score} of ${l.quiz.length}`, `klaar, quiz ${s.score} van ${l.quiz.length}`)}</span>
                : s?.step ? <span className="known">{t(`started, step ${step} of ${l.steps.length}`, `begonnen, stap ${step} van ${l.steps.length}`)}</span>
                : <span className="muted">{t(`${l.steps.length} steps and a short quiz`, `${l.steps.length} stappen en een korte quiz`)}</span>}
            </a></li>
          )
        })}
      </ol>
      {category === 'endings' && <section className="block">
        <h2>{t('Practise against the computer', 'Oefen tegen de computer')}</h2>
        <p className="muted">{t('Play these positions out yourself. If you throw something away, you may take the move back.', 'Speel deze stellingen zelf uit. Geef je iets weg, dan mag je de zet overdoen.')}</p>
        <ul className="cards">
          {ENDGAMES.map((e) => (
            <li key={e.id}><a href={`#/training/eindspel/${e.id}`}>
              <b>{tr(e.name)}</b><span className="muted">{tr(LEVEL[e.level])}</span>
              {saved.endgames[e.id] ? <span className="known"><Icon name="check" /> {t(`done ${saved.endgames[e.id]}×`, `${saved.endgames[e.id]}× gelukt`)}</span> : null}
            </a></li>
          ))}
        </ul>
      </section>}
    </div>
  )

  const p = lessonProgress(saved.openings, saved.endgames)
  const next = nextLesson(lessons)
  const rows: Row[] = [
    { href: '#/training/openingen', icon: 'openings', name: ['Openings', 'Openingen'], idea: ['Learn the lines by playing them.', 'Leer de varianten door ze te spelen.'], ...p.lines, unit: t('lines learned', 'varianten geleerd') },
    ...CATEGORIES.map(([id, name, idea]): Row => ({
      href: `#/lessen/${id}`, icon: ICON[id], name, idea,
      done: lessonsOf(id).filter((l) => lessons[l.id]?.doneAt).length, total: lessonsOf(id).length, unit: t('lessons done', 'lessen klaar'),
    })),
  ]
  return (
    <div className="page">
      <div className="heading">
        <div><h1>{all}</h1><p className="muted">{t(`${LESSONS.length} lessons with Coach Tyrone, each with a short quiz.`, `${LESSONS.length} lessen met coach Tyrone, elk met een korte quiz.`)}</p></div>
        {next && <a className="button primary" href={`#/lessen/${next.category}/${next.id}`}>{lessons[next.id]?.step ? t('Continue', 'Verder') : t('Start', 'Begin')}: {tr(next.name)}</a>}
      </div>
      <TrainingTabs current="lessen" />
      <ul className="cards categories">
        {rows.map((r) => (
          <li key={r.href}><a href={r.href}>
            <b><Icon name={r.icon} /> {tr(r.name)}</b>
            <span className="muted">{tr(r.idea)}</span>
            <span className="category-progress"><span className={r.done ? 'known' : 'muted'}>{r.done} {t('of', 'van')} {r.total} {r.unit}</span><progress value={r.done} max={r.total} aria-hidden /></span>
          </a></li>
        ))}
      </ul>
    </div>
  )
}
