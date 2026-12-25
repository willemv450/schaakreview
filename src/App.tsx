import { useEffect, useRef, useState } from 'react'
import { Icon, type IconName } from './components/Icon'
import { setLang, t, tr, type Text } from './lib/i18n'
import { setJokes } from './lib/tyrone'
import { play, setSoundEnabled, wakeSound } from './lib/sound'
import { dayOf } from './lib/daily'
import { BOT_HREF, modernHash, readHash } from './lib/routes'
import { getAccount, SignedOut } from './lib/cloud'
import { quiet, syncNow, syncProblem } from './lib/sync'
import { boardTheme, DEFAULT_SETTINGS, getSettings, saveSettings, type Settings } from './lib/store'
import { BotPage } from './pages/BotPage'
import { DailyPage } from './pages/DailyPage'
import { GamesPage } from './pages/GamesPage'
import { HomePage } from './pages/HomePage'
import { LessonsPage } from './pages/LessonsPage'
import { InsightsPage } from './pages/InsightsPage'
import { PuzzlesPage } from './pages/PuzzlesPage'
import { ReviewPage } from './pages/ReviewPage'
import { SettingsPage } from './pages/SettingsPage'
import { TrainingPage } from './pages/TrainingPage'

/** Een oud Nederlands adres verandert meteen in het nieuwe, zonder extra stap bij "terug". */
const readRoute = () => {
  const now = modernHash(location.hash)
  if (now !== location.hash) history.replaceState(history.state, '', now)
  return readHash(now)
}

/** Zo lang wacht de site hooguit op je andere apparaat voordat hij verdergaat. */
const PATIENCE = 4000
/** Zo vaak kijkt hij of er iets nieuws te bewaren is. Zonder nieuws gaat er niets over internet. */
const EVERY = 15_000

interface Item { key: string; href: string; icon: IconName; text: Text; sub?: [href: string, text: Text, icon: IconName][] }
const MENU: Item[] = [
  { key: 'home', href: '#/', icon: 'home', text: ['Home', 'Start'] },
  { key: 'games', href: '#/games', icon: 'games', text: ['Games', 'Partijen'], sub: [['#/games', ['My games', 'Mijn partijen'], 'games'], [BOT_HREF, ['Play the bot', 'Tegen de bot'], 'masters']] },
  { key: 'puzzles', href: '#/puzzles/mistakes', icon: 'puzzle', text: ['Puzzles', 'Puzzels'], sub: [['#/puzzles/mistakes', ['My mistakes', 'Mijn fouten'], 'mistakes'], ['#/puzzles/level', ['At your level', 'Op jouw niveau'], 'level'], ['#/puzzles/rush', ['Puzzle Rush', 'Puzzle Rush'], 'tempo']] },
  { key: 'training', href: '#/lessons', icon: 'training', text: ['Training', 'Training'], sub: [['#/training/today', ['Today', 'Vandaag'], 'today'], ['#/lessons', ['Lessons', 'Lessen'], 'lessons'], ['#/training/middlegame', ['Middlegame', 'Middenspel'], 'middlegame'], ['#/training/endgame', ['Endgame', 'Eindspel'], 'endgame']] },
  { key: 'insights', href: '#/insights', icon: 'insights', text: ['Insights', 'Inzichten'] },
]

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    const onHash = () => { setRoute(readRoute()); scrollTo(0, 0) }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  // Ben je ingelogd, dan halen we eerst op wat je op je andere apparaat deed. Midden in een puzzel of partij verandert er niets.
  const starting = useRef(true)
  const [version, setVersion] = useState(0)
  const [expired, setExpired] = useState(false)
  async function refresh(open = true) {
    const got = await syncNow(() => open && (starting.current || quiet(readRoute()))).catch(() => undefined)
    setExpired(syncProblem() instanceof SignedOut)
    if (!got?.pulled || starting.current) return
    setSettings(await getSettings())
    setVersion((n) => n + 1)
  }
  const soon = () => Promise.race([refresh(), new Promise((r) => setTimeout(r, PATIENCE))])
  useEffect(() => {
    let live = true
    ;(async () => {
      if (await getAccount().catch(() => undefined)) await soon()
      starting.current = false
      const now = await getSettings().catch(() => DEFAULT_SETTINGS)
      if (live) setSettings(now)
    })()
    const save = () => { refresh(false) }, all = () => { refresh() }
    const timer = setInterval(() => { if (!document.hidden) save() }, EVERY)
    addEventListener('hashchange', all)
    addEventListener('online', all)
    return () => { live = false; clearInterval(timer); removeEventListener('hashchange', all); removeEventListener('online', all) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Op de telefoon blijft de site soms dagen open staan: op een nieuwe dag horen een nieuwe training en reeks.
  const [day, setDay] = useState(() => dayOf(new Date()))
  useEffect(() => {
    const onShow = async () => {
      if (document.hidden) return void refresh(false)
      if (await getAccount().catch(() => undefined)) await soon()
      setDay(dayOf(new Date()))
    }
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { if (settings) setSoundEnabled(settings.sound) }, [settings])
  useEffect(() => {
    addEventListener('click', wakeSound)
    addEventListener('keydown', wakeSound)
    return () => { removeEventListener('click', wakeSound); removeEventListener('keydown', wakeSound) }
  }, [])

  const change = (s: Settings) => { setSettings(s); saveSettings(s) }
  // Wachten op de instellingen, zodat de site niet eerst in de verkeerde taal verschijnt.
  if (!settings) return null
  setLang(settings.language)
  setJokes(settings.jokes)
  const [page, a = '', b, c, d] = route
  const section = !page ? 'home' : page === 'game' ? 'games' : page === 'lessons' ? 'training' : page
  // De openingen horen bij de lessen, maar hebben hun eigen adres.
  const here = page === 'lessons' || (page === 'training' && a === 'openings') ? '#/lessons' : `#/${page}${a && `/${a}`}`

  return (
    <div className="shell" data-board={boardTheme(settings.board)}>
      <aside className="sidebar">
        <a className="brand" href="#/"><span aria-hidden>♞{'\uFE0E'}</span> Chess Review</a>
        <nav aria-label={t('Main menu', 'Hoofdmenu')}>
          {MENU.map((m) => (
            <div key={m.key} className="menu-group">
              <a className="menu-item" href={m.href} aria-current={section === m.key ? (m.sub ? 'true' : 'page') : undefined}><Icon name={m.icon} /><span>{tr(m.text)}</span></a>
              {m.sub && <div className="submenu">{m.sub.map(([href, text, icon]) => <a key={href} href={href} aria-current={here === href ? 'page' : undefined}><Icon name={icon} /><span>{tr(text)}</span></a>)}</div>}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <a className="foot-item" href="#/settings" aria-current={section === 'settings' ? 'page' : undefined}><Icon name="settings" /><span>{t('Settings', 'Instellingen')}</span></a>
          <button className="foot-item sound" aria-pressed={settings.sound} onClick={() => {
            const sound = !settings.sound
            setSoundEnabled(sound)
            play('move')
            change({ ...settings, sound })
          }}><Icon name={settings.sound ? 'sound' : 'mute'} /><span>{settings.sound ? t('Sound on', 'Geluid aan') : t('Sound off', 'Geluid uit')}</span></button>
        </div>
      </aside>
      <main>
        {expired && page !== 'settings' && <div className="notice reminder"><p>{t('Your login is no longer valid, so your devices are not being kept in step.', 'Je inlog geldt niet meer, dus je apparaten worden niet gelijk gehouden.')}</p><a className="button" href="#/settings">{t('Log in again', 'Opnieuw inloggen')}</a></div>}
        {page === 'game' && a ? <ReviewPage key={a} id={a} startPly={Math.max(0, Number(b) || 0)} playing={c === 'play'} settings={settings} onChange={change} />
          : page === 'puzzles' ? <PuzzlesPage key={`${a}/${b}`} tab={a === 'level' || a === 'rush' ? a : 'mistakes'} onlyGame={a === 'mistakes' ? b : undefined} first={a === 'level' ? b : undefined} settings={settings} onChange={change} />
          : page === 'lessons' ? <LessonsPage key={b ? 'item' : `list-${version}`} category={a} item={b} settings={settings} />
          : page === 'training' && a === 'today' ? <DailyPage key={b ?? `${day}-${version}`} part={b} settings={settings} onChange={change} />
          : page === 'training' ? <TrainingPage phase={a} item={b} sub={c} from={d} settings={settings} onChange={change} />
          : page === 'settings' ? <SettingsPage settings={settings} onChange={change} />
          : page === 'games' && a === 'bot' ? <BotPage key={b ?? 'choose'} playing={b === 'play'} settings={settings} onChange={change} />
          : page === 'games' ? <GamesPage settings={settings} />
          : page === 'insights' ? <InsightsPage settings={settings} />
          : <HomePage key={`${day}-${version}`} settings={settings} />}
      </main>
    </div>
  )
}
