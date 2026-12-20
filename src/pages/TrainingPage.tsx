import { useEffect, useMemo, useState } from 'react'
import { EndgameTrainer } from '../components/EndgameTrainer'
import { Icon } from '../components/Icon'
import { LessonPlayer } from '../components/LessonPlayer'
import { PlayOut } from '../components/PlayOut'
import { OpeningTrainer } from '../components/OpeningTrainer'
import { PuzzleTrainer } from '../components/PuzzleTrainer'
import { SideSwitch } from '../components/SideSwitch'
import { TrainingTabs } from '../components/TrainingTabs'
import type { Color } from '../lib/analysis'
import { cachedGames, resultOf, sides, type Game } from '../lib/chesscom'
import { ENDGAMES, LEVEL, startFen } from '../lib/endgames'
import { t, tr, type Text } from '../lib/i18n'
import type { LessonStates } from '../lib/lessons'
import { validFen } from '../lib/play'
import { itemsOf, OPENINGS, playedIn, quizOf, type Opening } from '../lib/openings'
import { variantsOf } from '../lib/openings/names'
import { SETS } from '../lib/puzzles'
import { getLessons, getTrainingProgress, type Progress, type Settings } from '../lib/store'
import { endgameHref, openingHref } from '../lib/routes'
import { Side } from '../components/Side'

type Phase = 'openings' | 'middlegame' | 'endgame'
const PHASES: [Phase, Text][] = [['openings', ['Openings', 'Openingen']], ['middlegame', ['Middlegame', 'Middenspel']], ['endgame', ['Endgame', 'Eindspel']]]
const phaseName = (p: Phase) => tr(PHASES.find(([id]) => id === p)![1])

interface Props { phase: string; item?: string; /** Bij een opening: één lijn om te herhalen. Bij een eindspel: 'play', met de stelling in `from`. */ sub?: string; from?: string; settings: Settings; onChange: (s: Settings) => void }

export function TrainingPage({ phase: raw, item, sub, from, settings, onChange }: Props) {
  const phase: Phase = PHASES.find(([id]) => id === raw)?.[0] ?? 'openings'
  const [progress, setProgress] = useState<{ openings: Progress; endgames: Progress; lessons: LessonStates } | null>(null)
  const [games, setGames] = useState<Game[]>([])
  useEffect(() => { Promise.all([getTrainingProgress(), getLessons()]).then(([p, lessons]) => setProgress({ ...p, lessons })) }, [phase, item])
  useEffect(() => { cachedGames(settings.username).then(setGames) }, [settings.username])
  if (!progress) return null

  const back = (title: string) => (
    <div className="heading"><div><a className="back" href={`#/training/${phase}`}>← {phaseName(phase)}</a><h1>{title}</h1></div></div>
  )
  const page = (title: string, body: React.ReactNode) => <div className="page wide">{back(title)}{body}</div>

  if (phase === 'openings' && item) {
    const puzzles = item.startsWith('puzzles-'), quiz = item.startsWith('quiz-')
    const o = OPENINGS.find((x) => x.id === item.replace(/^(puzzles|quiz)-/, ''))
    if (o && quiz) return page(`${t('Quiz', 'Quiz')}: ${tr(o.name)}`, <LessonPlayer key={item} lesson={quizOf(o)} back={{ href: openingHref(o.id), name: t('Back to the lines', 'Terug naar de varianten') }} />)
    if (o && puzzles) return page(`${t('Puzzles', 'Puzzels')}: ${tr(o.name)}`, <PuzzleTrainer key={o.id} theme={o.puzzles} side={o.side}><a className="button" href={openingHref(o.id)}>{t('To the lines', 'Naar de varianten')}</a></PuzzleTrainer>)
    const line = o && itemsOf(o).find((x) => x.key === `${o.id}:${sub}`)
    if (o && line) return (
      <div className="page wide">
        <div className="heading"><div><a className="back" href="#/training/today">← {t('Today’s training', 'Training van vandaag')}</a><h1>{t('Repeat', 'Herhalen')}: {tr(o.name)}</h1></div></div>
        <OpeningTrainer key={line.key} opening={o} initial={progress.openings} only={line.key} memory after={<a className="button primary" href="#/training/today">{t('Back to today’s training', 'Terug naar de training van vandaag')}</a>} />
      </div>
    )
    if (o) return page(tr(o.name), <OpeningTrainer key={o.id} opening={o} initial={progress.openings} quizScore={progress.lessons[`opening-${o.id}`]?.score} />)
  }
  if (phase !== 'openings' && item) {
    const set = SETS[phase].find(([theme]) => theme === item)
    if (set) return page(tr(set[1]), <PuzzleTrainer key={item + settings.side} theme={item} side={settings.side}><p className="muted">{tr(set[2])}</p><SideSwitch settings={settings} onChange={onChange} /></PuzzleTrainer>)
    const e = phase === 'endgame' && ENDGAMES.find((x) => x.id === item)
    const side: Color = settings.side === 'b' ? 'b' : 'w'
    if (e && sub === 'play') {
      const fen = validFen(from) ? from : startFen(e, side)
      return (
        <div className="page wide">
          <div className="heading"><div><a className="back" href={endgameHref(e.id)}>← {tr(e.name)}</a><h1>{t('Play on against Stockfish', 'Verder tegen Stockfish')}</h1></div></div>
          <PlayOut key={fen} fen={fen} me={side} settings={settings} onChange={onChange}
            intro={t('From here nobody warns you: a mistake counts, just like in a real game.', 'Vanaf hier waarschuwt niemand je: een fout telt, net als in een echte partij.')} />
        </div>
      )
    }
    if (e) return page(tr(e.name), <EndgameTrainer key={item + side} endgame={e} side={side} />)
  }

  return (
    <div className="page">
      <div className="heading">
        <div>{phase === 'openings' && <a className="back" href="#/lessons">← {t('Lessons', 'Lessen')}</a>}<h1>{phaseName(phase)}</h1></div>
        <SideSwitch settings={settings} onChange={onChange} />
      </div>
      {phase !== 'openings' && <TrainingTabs current={phase} />}

      {phase === 'openings'
        ? <OpeningList side={settings.side} games={games} username={settings.username} progress={progress.openings} lessons={progress.lessons} />
        : <>
          {phase === 'endgame' && <section className="block">
            <h2>{t('Play it out against the computer', 'Speel het uit tegen de computer')}</h2>
            <p className="muted">{settings.side === 'b' ? t('You play Black.', 'Je speelt met zwart.') : t('You play White. Choose "As Black" above to switch.', 'Je speelt met wit. Kies hierboven "Als zwart" om te wisselen.')} {t('If you throw away the win or the draw, you may take the move back.', 'Geef je de winst of remise weg, dan mag je de zet overdoen.')}</p>
            <ul className="cards">
              {ENDGAMES.map((e) => (
                <li key={e.id}><a href={endgameHref(e.id)}>
                  <b>{tr(e.name)}</b><span className="muted">{tr(LEVEL[e.level])}{e.goal === 'draw' ? t(', hold the draw', ', remise houden') : ''}</span>
                  {progress.endgames[e.id] ? <span className="known"><Icon name="check" /> {t(`done ${progress.endgames[e.id]}×`, `${progress.endgames[e.id]}× gelukt`)}</span> : null}
                </a></li>
              ))}
            </ul>
          </section>}
          <section className="block">
            <h2>{phase === 'endgame' ? t('Endgame puzzles', 'Eindspelpuzzels') : t('Middlegame puzzles', 'Middenspelpuzzels')}</h2>
            <ul className="cards">
              {SETS[phase].map(([theme, name, text]) => <li key={theme}><a href={`#/training/${phase}/${theme}`}><b>{tr(name)}</b><span className="muted">{tr(text)}</span></a></li>)}
            </ul>
          </section>
        </>}
    </div>
  )
}

function OpeningList({ side, games, username, progress, lessons }: { side: Settings['side']; games: Game[]; username: string; progress: Progress; lessons: LessonStates }) {
  const played = useMemo(() => new Map(OPENINGS.map((o) => {
    const mine = games.filter((g) => playedIn(o, g, username)), variants = variantsOf(mine)
    const points = mine.reduce((s, g) => s + { win: 1, draw: 0.5, loss: 0 }[resultOf(sides(g, username).me)], 0)
    return [o.id, { count: mine.length, score: mine.length ? Math.round((points / mine.length) * 100) : 0, variants }]
  })), [games, username])
  const order = (a: Opening, b: Opening) => played.get(b.id)!.count - played.get(a.id)!.count

  return <>
    {(['w', 'b'] as const).filter((c) => side === 'both' || side === c).map((c) => (
      <section className="block" key={c}>
        <h2><Side color={c} /> {c === 'w' ? t('As White', 'Als wit') : t('As Black', 'Als zwart')}</h2>
        <ul className="cards">
          {OPENINGS.filter((o) => o.side === c).sort(order).map((o) => {
            const { count, score, variants } = played.get(o.id)!
            const quiz = lessons[`opening-${o.id}`]?.score
            const known = o.lines.filter((_, i) => progress[`${o.id}:${i}`]).length
            return (
              <li key={o.id}><a href={openingHref(o.id)}>
                <b>{tr(o.name)}</b>
                <span className="muted">{tr(o.idea)}</span>
                {count > 0 && <span>{t(`played ${count}×, ${score}% score`, `${count}× gespeeld, ${score}% score`)}</span>}
                {variants.length > 1 && <span className="muted small">{t('Counted', 'Meegeteld')}: {variants.slice(0, 3).map((v) => `${v.name} (${v.games})`).join(', ')}{variants.length > 3 && t(` and ${variants.length - 3} more`, ` en nog ${variants.length - 3}`)}</span>}
                <span className={known ? 'known' : 'muted'}>{known > 0 && <Icon name="check" />}{t(`${known} of ${o.lines.length} lines learned`, `${known} van ${o.lines.length} varianten geleerd`)}{quiz !== undefined && t(`, quiz ${quiz} of 3`, `, quiz ${quiz} van 3`)}</span>
              </a></li>
            )
          })}
        </ul>
      </section>
    ))}
  </>
}
