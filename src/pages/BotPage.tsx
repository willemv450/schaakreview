import { useEffect, useState } from 'react'
import type { Color } from '../lib/analysis'
import { botResult, newBotGame, pickColor, START, type BotGame, type BotGames } from '../lib/bot'
import { dayFormat, endText, RESULT } from '../lib/chesscom'
import type { Attempt } from '../lib/finish'
import { t, tr, type Text } from '../lib/i18n'
import { STRENGTHS, strengthOf } from '../lib/play'
import { BOT_HREF, BOT_PLAY_HREF } from '../lib/routes'
import { endBot, getBots, getSummaries, saveBot, type Settings, type Summary } from '../lib/store'
import { saying } from '../lib/tyrone'
import { Icon } from '../components/Icon'
import { PlayOut } from '../components/PlayOut'
import { Side } from '../components/Side'
import { Coach } from '../components/Tyrone'

type Choice = Color | 'random'
const COLORS: [Choice, Text][] = [['w', ['White', 'Wit']], ['b', ['Black', 'Zwart']], ['random', ['Random', 'Willekeurig']]]
const levelName = (g: BotGame) => tr(STRENGTHS[g.strength - 1].name)
const ownMoves = (g: BotGame) => Math.ceil((g.ucis.length - (g.me === 'b' ? 1 : 0)) / 2)

/** Een hele partij tegen Coach Tyrone: kiezen (`playing` uit) of spelen. */
export function BotPage({ playing, settings, onChange }: { playing: boolean; settings: Settings; onChange: (s: Settings) => void }) {
  const [data, setData] = useState<{ bots: BotGames; summaries: Record<string, Summary> } | null>(null)
  useEffect(() => { Promise.all([getBots(), getSummaries()]).then(([bots, summaries]) => setData({ bots, summaries })) }, [])
  // Er is geen partij (meer) om verder te spelen: dan eerst kiezen.
  const lost = playing && !!data && !data.bots.now
  useEffect(() => { if (lost) location.replace(BOT_HREF) }, [lost])
  if (!data || lost) return null
  return playing ? <Playing first={data.bots.now!} settings={settings} onChange={onChange} /> : <Choose {...data} settings={settings} onChange={onChange} />
}

function Choose({ bots: { now, done }, summaries, settings, onChange }: { bots: BotGames; summaries: Record<string, Summary>; settings: Settings; onChange: (s: Settings) => void }) {
  const [color, setColor] = useState<Choice>('random')
  const strength = strengthOf(settings.strength)
  async function start() {
    await saveBot(newBotGame(pickColor(color), strength, Date.now()))
    location.hash = BOT_PLAY_HREF
  }
  return (
    <div className="page">
      <div className="heading"><div><a className="back" href="#/games">← {t('Games', 'Partijen')}</a><h1>{t('Play the bot', 'Tegen de bot')}</h1></div></div>
      <Coach mood="happy" says={saying('greeting', `bot-${done[0]?.id ?? ''}`)} title={t('Play a whole game against me', 'Speel een hele partij tegen mij')}>
        <p>{t('There is no clock, so take your time. You can take moves back and review the game afterwards.', 'Er loopt geen klok, dus neem de tijd. Je kunt zetten terugnemen en de partij daarna reviewen.')}</p>
      </Coach>
      {now && <section className="block bot-new">
        <h2>{t('Your game is still going', 'Je partij loopt nog')}</h2>
        <p className="muted"><Side color={now.me} /> {now.me === 'w' ? t('You play White', 'Jij speelt wit') : t('You play Black', 'Jij speelt zwart')}. {levelName(now)}. {t(`${ownMoves(now)} ${ownMoves(now) === 1 ? 'move' : 'moves'} played.`, `${ownMoves(now)} ${ownMoves(now) === 1 ? 'zet' : 'zetten'} gedaan.`)}</p>
        <div className="actions"><a className="button primary" href={BOT_PLAY_HREF}>{t('Continue', 'Verder')}</a></div>
      </section>}
      <section className="block bot-new">
        <h2>{t('New game', 'Nieuwe partij')}</h2>
        <div className="strength"><span>{t('Your colour', 'Jouw kleur')}</span>
          <div className="switch" role="group" aria-label={t('Your colour', 'Jouw kleur')}>
            {COLORS.map(([id, text]) => <button key={id} aria-pressed={color === id} onClick={() => setColor(id)}>{id !== 'random' && <Side color={id} />}{tr(text)}</button>)}
          </div>
        </div>
        <label className="strength"><span>{t('Level', 'Niveau')}</span>
          <select value={strength} onChange={(e) => onChange({ ...settings, strength: strengthOf(+e.target.value) })}>
            {STRENGTHS.map((s, i) => <option key={i} value={i + 1}>{tr(s.name)}</option>)}
          </select>
        </label>
        {now && <p className="muted">{t('A new game replaces the one that is still going.', 'Een nieuwe partij komt in de plaats van de partij die nog loopt.')}</p>}
        <div className="actions"><button className={now ? '' : 'primary'} onClick={start}>{t('Start', 'Begin')}</button></div>
      </section>
      {done.length > 0 && <section className="block">
        <h2>{t('Your games against Tyrone', 'Je partijen tegen Tyrone')}</h2>
        <p className="muted">{t('The last 20 are kept. They don’t count in Insights or your training.', 'De laatste 20 blijven staan. Ze tellen niet mee in Inzichten of je training.')}</p>
        <ul className="games">{done.map((g) => <Row key={g.id} g={g} summary={summaries[g.id]} />)}</ul>
      </section>}
    </div>
  )
}

function Row({ g, summary }: { g: BotGame; summary?: Summary }) {
  const end = botResult(g)
  if (!end) return null
  return (
    <li><a href={`#/game/${g.id}`} className={end.result}>
      <span className="outcome">{tr(RESULT[end.result])}<small>{endText(end.code)}</small></span>
      <span className="opponent"><span><Side color={g.me} title={g.me === 'w' ? t('You played White', 'Jij speelde wit') : t('You played Black', 'Jij speelde zwart')} /> <b>{levelName(g)}</b></span><small>{t(`${ownMoves(g)} moves`, `${ownMoves(g)} zetten`)}{g.helped && t(', with take-backs', ', met zetten terug')}</small></span>
      <span className="when">{dayFormat().format(g.endedAt)}</span>
      <span className="verdict">{summary ? <b>{summary.accuracy[g.me]?.toFixed(1) ?? '–'}%</b> : <span className="cta">{t('Review', 'Review')}</span>}</span>
    </a></li>
  )
}

function Playing({ first, settings, onChange }: { first: BotGame; settings: Settings; onChange: (s: Settings) => void }) {
  const [game, setGame] = useState(first)
  const save = (g: BotGame) => {
    setGame(g)
    return botResult(g) ? endBot(g) : saveBot(g)
  }
  const [start] = useState<Attempt>(() => ({ ucis: first.ucis, judged: [], helped: !!first.helped }))
  return (
    <div className="page wide">
      <div className="heading"><div><a className="back" href={BOT_HREF}>← {t('Play the bot', 'Tegen de bot')}</a><h1>{t('Against Coach Tyrone', 'Tegen Coach Tyrone')}</h1></div></div>
      <PlayOut fen={START} me={game.me} settings={settings} onChange={onChange} intro={t('Take your time, there is no clock.', 'Neem de tijd, er loopt geen klok.')} bot={{
        id: game.id, start, strength: game.strength, resigned: !!game.resigned,
        save: ({ ucis, helped }) => { save({ ...game, ucis, ...(helped && { helped }) }) },
        resign: () => { save({ ...game, resigned: true }) },
        after: <><a className="button primary" href={`#/game/${game.id}`}>{t('Review this game', 'Review deze partij')}</a><a className="button" href={BOT_HREF}><Icon name="games" />{t('New game', 'Nieuwe partij')}</a></>,
      }} />
    </div>
  )
}
