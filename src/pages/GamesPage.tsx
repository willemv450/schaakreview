import { useEffect, useMemo, useState } from 'react'
import { colorOf, dayFormat, endReason, openingOf, RESULT, resultOf, sides, SPEED, speedName } from '../lib/chesscom'
import { t, tr } from '../lib/i18n'
import { BOT_HREF } from '../lib/routes'
import { getSummaries, type Settings, type Summary } from '../lib/store'
import { Badge } from '../components/labels'
import { useGames } from '../components/useGames'
import { Side } from '../components/Side'

export function GamesPage({ settings: { username } }: { settings: Settings }) {
  const { games, syncing, error, retry } = useGames(username)
  const [summaries, setSummaries] = useState<Record<string, Summary>>({})
  const [speed, setSpeed] = useState('')
  const [result, setResult] = useState('')
  const [search, setSearch] = useState('')
  const [reviewedOnly, setReviewedOnly] = useState(false)
  const [shown, setShown] = useState(40)

  useEffect(() => { getSummaries().then(setSummaries) }, [])

  const filtered = useMemo(() => (games ?? []).filter((g) => {
    const { me, them } = sides(g, username)
    return (!speed || g.timeClass === speed) && (!result || resultOf(me) === result) && (!reviewedOnly || summaries[g.id]) &&
      them.name.toLowerCase().includes(search.trim().toLowerCase())
  }), [games, summaries, speed, result, search, reviewedOnly, username])

  const totals = useMemo(() => {
    const t = { win: 0, draw: 0, loss: 0 }
    const accuracy: number[] = []
    for (const g of filtered) {
      t[resultOf(sides(g, username).me)]++
      const a = summaries[g.id]?.accuracy[colorOf(g, username)]
      if (a != null) accuracy.push(a)
    }
    return { ...t, reviewed: accuracy.length, accuracy: accuracy.length ? accuracy.reduce((x, y) => x + y) / accuracy.length : null }
  }, [filtered, summaries, username])

  const day = dayFormat()
  return (
    <div className="page">
      <div className="heading">
        <h1>{t('My games', 'Mijn partijen')}</h1>
        <p className="muted" role="status">{syncing && username ? t('Fetching new games…', 'Nieuwe partijen ophalen…') : games ? t(`${games.length} games by ${username}`, `${games.length} partijen van ${username}`) : ''}</p>
      </div>
      <p><a className="button" href={BOT_HREF}>{t('Play against Coach Tyrone', 'Speel tegen Coach Tyrone')}</a></p>
      {!username && <div className="notice"><p>{t('First enter your chess.com username, or restore a backup.', 'Vul eerst je gebruikersnaam van chess.com in, of zet een back-up terug.')}</p><a className="button primary" href="#/settings">{t('Go to Settings', 'Naar Instellingen')}</a></div>}
      {error && <div className="notice"><p>{error}</p><button onClick={retry}>{t('Try again', 'Opnieuw proberen')}</button></div>}

      {games && games.length > 0 && <>
        <section className="totals" aria-label={t('Summary of this selection', 'Samenvatting van deze selectie')}>
          <div className="wdl">
            <div className="wdl-bar" aria-hidden>{(['win', 'draw', 'loss'] as const).map((r) => <i key={r} className={r} style={{ flexGrow: totals[r] }} />)}</div>
            <p><b>{totals.win}</b> {t('won', 'gewonnen')} <b>{totals.draw}</b> {t('drawn', 'remise')} <b>{totals.loss}</b> {t('lost', 'verloren')}</p>
          </div>
          <p>{totals.accuracy === null ? t('Open a game to create a review.', 'Open een partij om een review te maken.') : <><b>{totals.accuracy.toFixed(1)}%</b> {t('average accuracy over', 'gemiddeld accuraat over')} {totals.reviewed} {totals.reviewed === 1 ? 'review' : 'reviews'}</>}</p>
        </section>

        <div className="filters">
          <select aria-label={t('Time control', 'Speeltempo')} value={speed} onChange={(e) => setSpeed(e.target.value)}>
            <option value="">{t('Any time control', 'Elk tempo')}</option>{Object.entries(SPEED).map(([k, v]) => <option key={k} value={k}>{tr(v)}</option>)}
          </select>
          <select aria-label={t('Result', 'Uitslag')} value={result} onChange={(e) => setResult(e.target.value)}>
            <option value="">{t('Any result', 'Elke uitslag')}</option>{Object.entries(RESULT).map(([k, v]) => <option key={k} value={k}>{tr(v)}</option>)}
          </select>
          <input type="search" placeholder={t('Search opponent', 'Zoek tegenstander')} aria-label={t('Search opponent', 'Zoek tegenstander')} value={search} onChange={(e) => setSearch(e.target.value)} />
          <label className="check"><input type="checkbox" checked={reviewedOnly} onChange={(e) => setReviewedOnly(e.target.checked)} /> {t('Reviewed only', 'Alleen met review')}</label>
        </div>

        <ul className="games">
          {filtered.slice(0, shown).map((g) => {
            const { me, them } = sides(g, username)
            const r = resultOf(me)
            const color = colorOf(g, username)
            const s = summaries[g.id]
            return (
              <li key={g.id}>
                <a href={`#/game/${g.id}`} className={r}>
                  <span className="outcome">{tr(RESULT[r])}<small>{endReason(g)}</small></span>
                  <span className="opponent"><span><Side color={color === 'w' ? 'b' : 'w'} title={color === 'w' ? t('Your opponent had Black', 'Je tegenstander had zwart') : t('Your opponent had White', 'Je tegenstander had wit')} /> <b>{them.name}</b> <span className="muted">{them.rating}</span></span><small>{openingOf(g)}</small></span>
                  <span className="when">{speedName(g.timeClass)}<small>{day.format(g.endTime)}</small></span>
                  <span className="verdict">
                    {s ? <><b>{s.accuracy[color]?.toFixed(1) ?? '–'}%</b><small>{(['brilliant', 'great', 'blunder'] as const).filter((l) => s.counts[color][l]).map((l) => <span key={l}><Badge label={l} /> {s.counts[color][l]}</span>)}</small></> : <span className="cta">{t('Review', 'Review')}</span>}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {!filtered.length && <p className="empty">{t('No games match these filters.', 'Geen partijen met deze filters.')}</p>}
        {filtered.length > shown && <button className="more" onClick={() => setShown((n) => n + 40)}>{t('Show more games', 'Toon meer partijen')}</button>}
      </>}
      {games?.length === 0 && !error && !syncing && <p className="empty">{t('This account has no games yet.', 'Er staan nog geen partijen op dit account.')}</p>}
    </div>
  )
}
