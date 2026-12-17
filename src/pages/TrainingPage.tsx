import { useEffect, useMemo, useState } from 'react'
import { EndgameTrainer } from '../components/EndgameTrainer'
import { Icon } from '../components/Icon'
import { OpeningTrainer } from '../components/OpeningTrainer'
import { PuzzleTrainer } from '../components/PuzzleTrainer'
import { SideSwitch } from '../components/SideSwitch'
import type { Color } from '../lib/analysis'
import { cachedGames, colorOf, resultOf, sides, type Game } from '../lib/chesscom'
import { ENDGAMES } from '../lib/endgames'
import { OPENINGS, type Opening } from '../lib/openings'
import { SETS } from '../lib/puzzles'
import { getTrainingProgress, type Progress, type Settings } from '../lib/store'

const PHASES = [['openingen', 'Openingen'], ['middenspel', 'Middenspel'], ['eindspel', 'Eindspel']] as const
type Phase = (typeof PHASES)[number][0]

interface Props { phase: string; item?: string; settings: Settings; onChange: (s: Settings) => void }

export function TrainingPage({ phase: raw, item, settings, onChange }: Props) {
  const phase: Phase = PHASES.find(([id]) => id === raw)?.[0] ?? 'openingen'
  const [progress, setProgress] = useState<{ openings: Progress; endgames: Progress } | null>(null)
  const [games, setGames] = useState<Game[]>([])
  useEffect(() => { getTrainingProgress().then(setProgress) }, [phase, item])
  useEffect(() => { cachedGames(settings.username).then(setGames) }, [settings.username])
  if (!progress) return null

  const back = (title: string) => (
    <div className="heading"><div><a className="back" href={`#/training/${phase}`}>← {PHASES.find(([id]) => id === phase)![1]}</a><h1>{title}</h1></div></div>
  )
  const page = (title: string, body: React.ReactNode) => <div className="page wide">{back(title)}{body}</div>

  if (phase === 'openingen' && item) {
    const puzzles = item.startsWith('puzzels-')
    const o = OPENINGS.find((x) => x.id === item.replace('puzzels-', ''))
    if (o && puzzles) return page(`Puzzels: ${o.name}`, <PuzzleTrainer key={o.id} theme={o.puzzles} side={o.side}><a className="button" href={`#/training/openingen/${o.id}`}>Naar de varianten</a></PuzzleTrainer>)
    if (o) return page(o.name, <OpeningTrainer key={o.id} opening={o} initial={progress.openings} />)
  }
  if (phase !== 'openingen' && item) {
    const set = SETS[phase].find(([theme]) => theme === item)
    if (set) return page(set[1], <PuzzleTrainer key={item + settings.side} theme={item} side={settings.side}><p className="muted">{set[2]}</p><SideSwitch settings={settings} onChange={onChange} /></PuzzleTrainer>)
    const e = phase === 'eindspel' && ENDGAMES.find((x) => x.id === item)
    const side: Color = settings.side === 'b' ? 'b' : 'w'
    if (e) return page(e.name, <EndgameTrainer key={item + side} endgame={e} side={side} />)
  }

  return (
    <div className="page">
      <div className="heading">
        <h1>{PHASES.find(([id]) => id === phase)![1]}</h1>
        <SideSwitch settings={settings} onChange={onChange} />
      </div>
      <nav className="tabs phases" aria-label="Spelfase">
        {PHASES.map(([id, name]) => <a key={id} href={`#/training/${id}`} aria-current={phase === id ? 'page' : undefined}>{name}</a>)}
      </nav>

      {phase === 'openingen'
        ? <OpeningList side={settings.side} games={games} username={settings.username} progress={progress.openings} />
        : <>
          {phase === 'eindspel' && <section className="block">
            <h2>Speel het uit tegen de computer</h2>
            <p className="muted">{settings.side === 'b' ? 'Je speelt met zwart.' : 'Je speelt met wit. Kies hierboven "Als zwart" om te wisselen.'} Geef je de winst of remise weg, dan mag je de zet overdoen.</p>
            <ul className="cards">
              {ENDGAMES.map((e) => (
                <li key={e.id}><a href={`#/training/eindspel/${e.id}`}>
                  <b>{e.name}</b><span className="muted">{e.level}{e.goal === 'draw' ? ', remise houden' : ''}</span>
                  {progress.endgames[e.id] ? <span className="known"><Icon name="check" /> {progress.endgames[e.id]}× gelukt</span> : null}
                </a></li>
              ))}
            </ul>
          </section>}
          <section className="block">
            <h2>{phase === 'eindspel' ? 'Eindspelpuzzels' : 'Middenspelpuzzels'}</h2>
            <ul className="cards">
              {SETS[phase].map(([theme, name, text]) => <li key={theme}><a href={`#/training/${phase}/${theme}`}><b>{name}</b><span className="muted">{text}</span></a></li>)}
            </ul>
          </section>
        </>}
    </div>
  )
}

function OpeningList({ side, games, username, progress }: { side: Settings['side']; games: Game[]; username: string; progress: Progress }) {
  const played = useMemo(() => new Map(OPENINGS.map((o) => {
    const mine = games.filter((g) => colorOf(g, username) === o.side && o.match.test(g.opening))
    const points = mine.reduce((s, g) => s + { win: 1, draw: 0.5, loss: 0 }[resultOf(sides(g, username).me)], 0)
    return [o.id, { count: mine.length, score: mine.length ? Math.round((points / mine.length) * 100) : 0 }]
  })), [games, username])
  const order = (a: Opening, b: Opening) => played.get(b.id)!.count - played.get(a.id)!.count

  return <>
    {(['w', 'b'] as const).filter((c) => side === 'both' || side === c).map((c) => (
      <section className="block" key={c}>
        <h2><i className={`side ${c}`} /> {c === 'w' ? 'Als wit' : 'Als zwart'}</h2>
        <ul className="cards">
          {OPENINGS.filter((o) => o.side === c).sort(order).map((o) => {
            const { count, score } = played.get(o.id)!
            const known = o.lines.filter((_, i) => progress[`${o.id}:${i}`]).length
            return (
              <li key={o.id}><a href={`#/training/openingen/${o.id}`}>
                <b>{o.name}</b>
                <span className="muted">{o.idea}</span>
                {count > 0 && <span>{count}× gespeeld, {score}% score</span>}
                <span className={known ? 'known' : 'muted'}>{known > 0 && <Icon name="check" />}{known} van {o.lines.length} varianten geleerd</span>
              </a></li>
            )
          })}
        </ul>
      </section>
    ))}
  </>
}
