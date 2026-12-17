import { useEffect, useMemo, useState } from 'react'
import { cachedGames, colorOf, endReason, resultOf, sides, syncGames, type Game, type Result } from '../lib/chesscom'
import { getSummaries, type Settings, type Summary } from '../lib/store'
import { Badge } from '../components/labels'

const SPEED: Record<string, string> = { bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid', daily: 'Daily' }
const RESULT: Record<Result, string> = { win: 'Winst', loss: 'Verlies', draw: 'Remise' }
const day = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })

export function GamesPage({ settings: { username } }: { settings: Settings }) {
  const [games, setGames] = useState<Game[] | null>(null)
  const [summaries, setSummaries] = useState<Record<string, Summary>>({})
  const [syncing, setSyncing] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [speed, setSpeed] = useState('')
  const [result, setResult] = useState('')
  const [search, setSearch] = useState('')
  const [reviewedOnly, setReviewedOnly] = useState(false)
  const [shown, setShown] = useState(40)

  useEffect(() => {
    if (!username) return
    const ctrl = new AbortController()
    const live = () => !ctrl.signal.aborted
    setSyncing(true)
    setError('')
    ;(async () => {
      const [saved, cached] = await Promise.all([getSummaries(), cachedGames(username)])
      if (!live()) return
      setSummaries(saved)
      if (cached.length) setGames(cached)
      await syncGames(username, setGames, ctrl.signal)
      if (live()) setGames((g) => g ?? [])
    })()
      .catch((e: Error) => { if (live()) setError(e instanceof TypeError ? 'chess.com is niet bereikbaar. Controleer je internetverbinding.' : e.message) })
      .finally(() => { if (live()) setSyncing(false) })
    return () => ctrl.abort()
  }, [username, attempt])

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

  return (
    <div className="page">
      <div className="heading">
        <h1>Mijn partijen</h1>
        <p className="muted" role="status">{syncing && username ? 'Nieuwe partijen ophalen…' : games ? `${games.length} partijen van ${username}` : ''}</p>
      </div>
      {!username && <div className="notice"><p>Vul eerst je gebruikersnaam van chess.com in, of zet een back-up terug.</p><a className="button primary" href="#/instellingen">Naar Instellingen</a></div>}
      {error && <div className="notice"><p>{error}</p><button onClick={() => setAttempt((n) => n + 1)}>Opnieuw proberen</button></div>}

      {games && games.length > 0 && <>
        <section className="totals" aria-label="Samenvatting van deze selectie">
          <div className="wdl">
            <div className="wdl-bar" aria-hidden>{(['win', 'draw', 'loss'] as const).map((r) => <i key={r} className={r} style={{ flexGrow: totals[r] }} />)}</div>
            <p><b>{totals.win}</b> gewonnen <b>{totals.draw}</b> remise <b>{totals.loss}</b> verloren</p>
          </div>
          <p>{totals.accuracy === null ? 'Open een partij om een review te maken.' : <><b>{totals.accuracy.toFixed(1)}%</b> gemiddeld accuraat over {totals.reviewed} {totals.reviewed === 1 ? 'review' : 'reviews'}</>}</p>
        </section>

        <div className="filters">
          <select aria-label="Speeltempo" value={speed} onChange={(e) => setSpeed(e.target.value)}>
            <option value="">Elk tempo</option>{Object.entries(SPEED).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select aria-label="Uitslag" value={result} onChange={(e) => setResult(e.target.value)}>
            <option value="">Elke uitslag</option>{Object.entries(RESULT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input type="search" placeholder="Zoek tegenstander" aria-label="Zoek tegenstander" value={search} onChange={(e) => setSearch(e.target.value)} />
          <label className="check"><input type="checkbox" checked={reviewedOnly} onChange={(e) => setReviewedOnly(e.target.checked)} /> Alleen met review</label>
        </div>

        <ul className="games">
          {filtered.slice(0, shown).map((g) => {
            const { me, them } = sides(g, username)
            const r = resultOf(me)
            const color = colorOf(g, username)
            const s = summaries[g.id]
            return (
              <li key={g.id}>
                <a href={`#/partij/${g.id}`} className={r}>
                  <span className="outcome">{RESULT[r]}<small>{endReason(g)}</small></span>
                  <span className="opponent"><span><i className={`side ${color}`} title={color === 'w' ? 'Jij had wit' : 'Jij had zwart'} /> <b>{them.name}</b> <span className="muted">{them.rating}</span></span><small>{g.opening}</small></span>
                  <span className="when">{SPEED[g.timeClass] ?? g.timeClass}<small>{day.format(g.endTime)}</small></span>
                  <span className="verdict">
                    {s ? <><b>{s.accuracy[color]?.toFixed(1) ?? '–'}%</b><small>{(['brilliant', 'great', 'blunder'] as const).filter((l) => s.counts[color][l]).map((l) => <span key={l}><Badge label={l} /> {s.counts[color][l]}</span>)}</small></> : <span className="cta">Review</span>}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {!filtered.length && <p className="empty">Geen partijen met deze filters.</p>}
        {filtered.length > shown && <button className="more" onClick={() => setShown((n) => n + 40)}>Toon meer partijen</button>}
      </>}
      {games?.length === 0 && !error && !syncing && <p className="empty">Er staan nog geen partijen op dit account.</p>}
    </div>
  )
}
