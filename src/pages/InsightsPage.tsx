import { useCallback, useEffect, useMemo, useState, type PointerEvent } from 'react'
import type { Color } from '../lib/analysis'
import { dayFormat, speedName } from '../lib/chesscom'
import type { ThemeStats } from '../lib/daily'
import type { GameFacts } from '../lib/facts'
import { t, tr, type Text } from '../lib/i18n'
import { insights, MIN_GAMES, periodStart, ratedTimeClasses, verdict, type LossReason, type OpeningRow, type Pattern, type Period, type Strength, type Tally } from '../lib/insights'
import { OPENINGS } from '../lib/openings'
import { mainTimeClass, ratingSeries, themeRows, type RatingPoint } from '../lib/stats'
import { getSummaries, getThemes, loadFacts, type Settings, type Summary } from '../lib/store'
import { BatchCard, Card, ClockCard, decimal, games, pawns, PositionsCard, ResultBar, ResultNumbers, SkillsCard, Tag, TallyRow, ThemesCard } from '../components/InsightCards'
import { useGames } from '../components/useGames'
import { openingHref } from '../lib/routes'

const TEMPOS = ['', 'bullet', 'blitz', 'rapid']
const PERIODS: [Period, Text][] = [['30d', ['30 days', '30 dagen']], ['90d', ['90 days', '90 dagen']], ['1y', ['1 year', '1 jaar']], ['all', ['All', 'Alles']]]
const COLOR: Record<Color, Text> = { w: ['As White', 'Als wit'], b: ['As Black', 'Als zwart'] }
const STRENGTH: Record<Strength, Text> = { lower: ['Lower rated', 'Lager gerate'], equal: ['About equal', 'Ongeveer gelijk'], higher: ['Higher rated', 'Hoger gerate'] }
const LOSS: Record<LossReason, Text> = { checkmated: ['Checkmated', 'Schaakmat'], resigned: ['Resigned', 'Opgegeven'], timeout: ['On time', 'Op tijd'], abandoned: ['Abandoned', 'Verlaten'], other: ['Other', 'Anders'] }

export function InsightsPage({ settings: { username } }: { settings: Settings }) {
  const { games: list, syncing, error, retry } = useGames(username)
  const [saved, setSaved] = useState<{ summaries: Record<string, Summary>; facts: Record<string, GameFacts>; themes: ThemeStats } | null>(null)
  const [tempo, setTempo] = useState('')
  const load = useCallback(async () => { const summaries = await getSummaries(); setSaved({ summaries, facts: await loadFacts(summaries), themes: await getThemes() }) }, [])
  useEffect(() => { load() }, [load])
  const shown = useMemo(() => (list ?? []).filter((g) => !tempo || g.timeClass === tempo), [list, tempo])
  const data = useMemo(() => (saved ? insights(shown, saved.summaries, username, saved.facts) : null), [shown, saved, username])

  if (!username) return (
    <div className="page"><h1>{t('Insights', 'Inzichten')}</h1>
      <div className="empty"><p>{t('Add your chess.com username to see insights from your games.', 'Vul je gebruikersnaam van chess.com in om inzichten uit je partijen te zien.')}</p><a className="button primary" href="#/settings">{t('Go to Settings', 'Naar Instellingen')}</a></div>
    </div>
  )
  if (!list?.length || !data || !saved) return (
    <div className="page"><h1>{t('Insights', 'Inzichten')}</h1>
      {error ? <div className="notice"><p>{error}</p><button onClick={retry}>{t('Try again', 'Opnieuw proberen')}</button></div>
        : <p className="muted empty">{syncing || !list ? t('Fetching your games…', 'Je partijen ophalen…') : t('This account has no games yet.', 'Er staan nog geen partijen op dit account.')}</p>}
    </div>
  )

  return (
    <div className="page wide insights">
      <div className="heading">
        <h1>{t('Insights', 'Inzichten')}</h1>
        <div className="themes tempo-filter" role="group" aria-label={t('Time control for the whole page', 'Speeltempo voor de hele pagina')}>
          {TEMPOS.map((c) => <button key={c} aria-pressed={c === tempo} onClick={() => setTempo(c)}>{c ? speedName(c) : t('All', 'Alles')} <small>{list.filter((g) => !c || g.timeClass === c).length}</small></button>)}
        </div>
        <p className="muted" role="status">{t(`From ${games(shown.length)}${tempo ? ` in ${speedName(tempo).toLowerCase()}` : ''} stored on this device. A strength or weakness is only named from 10 games.`, `Uit ${games(shown.length)}${tempo ? ` in ${speedName(tempo).toLowerCase()}` : ''} die op dit apparaat bewaard zijn. Een sterk of zwak punt noemen we pas vanaf 10 partijen.`)}</p>
      </div>
      {!shown.length ? <p className="muted empty">{t('You have no games in this time control yet.', 'Je hebt nog geen partijen in dit speeltempo.')}</p> : <>
      {data.patterns.length > 0 && (
        <section className="patterns" aria-labelledby="patterns-title">
          <h2 id="patterns-title">{t('What stands out', 'Wat opvalt')}</h2>
          <ul>{data.patterns.map((p, i) => <PatternCard key={i} p={p} overall={data.overall} />)}</ul>
        </section>
      )}
      <div className="insight-grid">
        <SkillsCard list={data.skills} />
        <BatchCard list={{ all: list, shown, tempo: tempo && speedName(tempo).toLowerCase() }} summaries={saved.summaries} onSaved={load} />
        <RatingCard list={list} username={username} only={tempo} />
        <ClockCard c={data.clock} overall={data.overall} tempo={tempo} />
        <Card title={t('Results by colour', 'Resultaten per kleur')}>
          {(['w', 'b'] as Color[]).map((c) => <TallyRow key={c} label={tr(COLOR[c])} tally={data.byColor[c]} overall={data.overall} />)}
        </Card>
        <Card title={t('Results by opponent', 'Resultaten per tegenstander')} note={t('Based on both ratings before the game; within 25 points counts as equal. Chess.com only gives the rating after it, so your opponent’s is an estimate. Your first game in each time control is left out.', 'Op basis van jullie ratings vóór de partij; binnen 25 punten telt als gelijk. Chess.com geeft alleen de rating erna, dus die van je tegenstander is een schatting. Je eerste partij per tempo telt niet mee.')}>
          {(['lower', 'equal', 'higher'] as Strength[]).map((s) => {
            const row = data.byStrength[s]
            return <TallyRow key={s} label={tr(STRENGTH[s])} sub={row.opponent != null ? t(`average opponent ${row.opponent}`, `gemiddelde tegenstander ${row.opponent}`) : undefined} tally={row} overall={data.overall} />
          })}
        </Card>
        <LossCard total={data.losses.total} reasons={data.losses.reasons} />
        {(['w', 'b'] as Color[]).map((c) => <OpeningCard key={c} color={c} played={data.openings[c]} lines={data.lines[c]} overall={data.overall} />)}
        <ReviewCard r={data.reviewed} />
        <PositionsCard p={data.positions} username={username} />
        {saved && <ThemesCard rows={themeRows(saved.themes)} />}
      </div>
      </>}
    </div>
  )
}

type LineView = 'played' | 'strong' | 'weak'
const VIEWS: [LineView, Text][] = [['played', ['Most played', 'Meest gespeeld']], ['strong', ['Strongest', 'Sterkste']], ['weak', ['Weakest', 'Zwakste']]]

function OpeningCard({ color, played, lines, overall }: { color: Color; played: OpeningRow[]; lines: Record<'strong' | 'weak', OpeningRow[]>; overall: Tally }) {
  const [view, setView] = useState<LineView>('played')
  const title = color === 'w' ? t('Openings as White', 'Openingen als wit') : t('Openings as Black', 'Openingen als zwart')
  if (!played.length) return <Card title={title}><p className="muted">{t('No openings with a known name yet.', 'Nog geen openingen met een bekende naam.')}</p></Card>
  const rows = view === 'played' ? played : lines[view]
  return (
    <Card title={title} note={view === 'played' ? undefined : t(`Compared with your average score of ${overall.score}%. From 3 games.`, `Vergeleken met je gemiddelde score van ${overall.score}%. Vanaf 3 partijen.`)}>
      <div className="themes" role="group" aria-label={title}>{VIEWS.map(([v, label]) => <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{tr(label)}</button>)}</div>
      {!rows.length ? <p className="muted">{t('No opening with at least 3 games stands out yet.', 'Er springt nog geen opening met minstens 3 partijen uit.')}</p>
        : <ul className="opening-rows">{rows.map((o) => (
          <li key={o.id}>
            <p className="tally-head"><b>{tr(o.name)}</b> <Tag v={verdict(o.tally, overall)} /><span className="muted">{games(o.tally.games)}{o.tally.games < MIN_GAMES && t(', few games', ', weinig partijen')}</span></p>
            <ResultBar tally={o.tally} />
            <ResultNumbers tally={o.tally} />
            {o.accuracy && <p className="small muted">{t(`Accuracy ${decimal(o.accuracy.value)}%`, `Accuraatheid ${decimal(o.accuracy.value)}%`)} ({games(o.accuracy.games)}){o.exit && t(`, ${pawns(o.exit.value)} for you after move 10 (${games(o.exit.games)})`, `, ${pawns(o.exit.value)} voor jou na zet 10 (${games(o.exit.games)})`)}</p>}
            {o.training && <a href={openingHref(o.training)}>{t(`Practise: ${openingTitle(o.training)}`, `Oefen: ${openingTitle(o.training)}`)}</a>}
            {o.variants.length > 1 && <details className="variants">
              <summary>{t(`${o.variants.length} variants counted together`, `${o.variants.length} varianten samen geteld`)}</summary>
              <ul lang="en">{o.variants.map((v) => <li key={v.name}><span>{v.name}</span><b>{v.games}</b></li>)}</ul>
            </details>}
          </li>
        ))}</ul>}
    </Card>
  )
}

const openingTitle = (id: string) => tr(OPENINGS.find((o) => o.id === id)!.name)

function LossCard({ total, reasons }: { total: number; reasons: Record<LossReason, number> }) {
  const title = t('How you lose', 'Hoe je verliest')
  if (!total) return <Card title={title}><p className="muted">{t('No lost games yet.', 'Nog geen verloren partijen.')}</p></Card>
  return (
    <Card title={title} note={t(`From ${games(total)} you lost.`, `Uit ${games(total)} die je verloor.`)}>
      <ul className="loss-rows">{(Object.keys(LOSS) as LossReason[]).filter((r) => reasons[r] || r !== 'other').map((r) => (
        <li key={r}>
          <span>{tr(LOSS[r])}</span>
          <span className="meter"><i style={{ width: `${(reasons[r] / total) * 100}%` }} /></span>
          <b>{reasons[r]}</b><span className="muted">{Math.round((reasons[r] / total) * 100)}%</span>
        </li>
      ))}</ul>
    </Card>
  )
}

function ReviewCard({ r }: { r: ReturnType<typeof insights>['reviewed'] }) {
  const title = t('Accuracy and mistakes', 'Accuraatheid en fouten')
  if (!r.games) return <Card title={title}><div className="home-empty"><p>{t('This only uses games you have reviewed. Review a game to see it here.', 'Dit gebruikt alleen partijen die je hebt gereviewd. Review een partij om dit te zien.')}</p><a className="button" href="#/games">{t('Choose a game', 'Kies een partij')}</a></div></Card>
  const rows: [string, number][] = [[t('Inaccuracies', 'Onnauwkeurigheden'), r.perGame.inaccuracy], [t('Mistakes', 'Fouten'), r.perGame.mistake], [t('Missed chances', 'Gemiste kansen'), r.perGame.miss], [t('Blunders', 'Blunders'), r.perGame.blunder]]
  return (
    <Card title={title} note={t(`From ${games(r.games)} you reviewed.`, `Uit ${games(r.games)} die je reviewde.`)}>
      <p><small>{t('Average accuracy', 'Gemiddelde accuraatheid')}</small><b className="big">{r.accuracy != null ? `${decimal(r.accuracy)}%` : '–'}</b></p>
      <ul className="loss-rows per-game">{rows.map(([label, n]) => <li key={label}><span>{label}</span><b>{decimal(n)}</b><span className="muted">{t('per game', 'per partij')}</span></li>)}</ul>
      {r.games < 10 && <p className="muted small">{t('Review at least 10 games for a reliable picture.', 'Review minstens 10 partijen voor een betrouwbaar beeld.')}</p>}
    </Card>
  )
}

function PatternCard({ p, overall }: { p: Pattern; overall: Tally }) {
  const side = (c: Color) => (c === 'w' ? t('White', 'wit') : t('Black', 'zwart'))
  let text: string, href: string, link: string
  switch (p.kind) {
    case 'time':
      text = t(`${p.count} of your ${p.losses} losses were on time.`, `${p.count} van je ${p.losses} verliespartijen verloor je op tijd.`)
      href = '#/lessons/tempo'; link = t('Lessons about your clock', 'Lessen over je klok'); break
    case 'mated':
      text = t(`${p.count} of your ${p.losses} losses ended in checkmate.`, `${p.count} van je ${p.losses} verliespartijen eindigden in mat.`)
      href = '#/training/middlegame/defensiveMove'; link = t('Practise defending', 'Oefen verdedigen'); break
    case 'opening':
      text = t(`With ${side(p.color)} in the ${tr(p.name)} you score ${p.tally.score}% over ${games(p.tally.games)}, against ${overall.score}% overall.`,
        `Met ${side(p.color)} in de ${tr(p.name)} haal je ${p.tally.score}% over ${games(p.tally.games)}, tegen ${overall.score}% gemiddeld.`)
      href = p.training ? openingHref(p.training) : '#/training/openings'
      link = p.training ? t(`Practise: ${openingTitle(p.training)}`, `Oefen: ${openingTitle(p.training)}`) : t('Practise openings', 'Oefen openingen'); break
    case 'color':
      text = t(`As ${side(p.color)} you score ${p.tally.score}% (${games(p.tally.games)}), with the other colour ${p.other.score}% (${games(p.other.games)}).`,
        `Als ${side(p.color)} haal je ${p.tally.score}% (${games(p.tally.games)}), met de andere kleur ${p.other.score}% (${games(p.other.games)}).`)
      href = '#/training/openings'; link = t(`Practise openings for ${side(p.color)}`, `Oefen openingen voor ${side(p.color)}`); break
    case 'lower':
      text = t(`Against lower-rated opponents you score ${p.tally.score}% over ${games(p.tally.games)}.`, `Tegen lager gerate tegenstanders haal je ${p.tally.score}% over ${games(p.tally.games)}.`)
      href = '#/puzzles/mistakes'; link = t('Practise your own mistakes', 'Oefen je eigen fouten'); break
    case 'blunders':
      text = t(`In your ${p.games} reviewed games you make ${decimal(p.perGame)} blunders per game on average.`, `In je ${p.games} gereviewde partijen maak je gemiddeld ${decimal(p.perGame)} blunders per partij.`)
      href = '#/puzzles/mistakes'; link = t('Practise your own mistakes', 'Oefen je eigen fouten'); break
  }
  return <li className="pattern"><p>{text}</p><a className="button" href={href}>{link}</a></li>
}

/** `only`: het tempo dat bovenaan de pagina gekozen is. */
function RatingCard({ list, username, only }: { list: NonNullable<ReturnType<typeof useGames>['games']>; username: string; only: string }) {
  const classes = useMemo(() => ratedTimeClasses(list).filter((c) => !only || c === only), [list, only])
  const [tc, setTc] = useState('')
  const [period, setPeriod] = useState<Period>('90d')
  // Standaard hetzelfde tempo als op de startpagina: wat je de laatste 90 dagen het meest speelde.
  const main = useMemo(() => mainTimeClass(list), [list])
  const active = classes.includes(tc) ? tc : main && classes.includes(main) ? main : classes[0]
  const points = useMemo(() => (active ? ratingSeries(list, username, active, periodStart(period)) : []), [list, username, active, period])
  const title = t('Rating history', 'Ratingverloop')
  if (!classes.length) return <Card title={title}><p className="muted">{t('Play at least two rated games in one time control to see your rating history.', 'Speel minstens twee rated partijen in één speeltempo om je ratingverloop te zien.')}</p></Card>
  const change = points.length >= 2 ? points.at(-1)!.rating - points[0].rating : 0
  return (
    <section className="home-card insight-card rating-card">
      <h2>{title}</h2>
      <div className="chart-filters">
        {!only && <div className="themes" role="group" aria-label={t('Time control', 'Speeltempo')}>
          {classes.map((c) => <button key={c} aria-pressed={c === active} onClick={() => setTc(c)}>{speedName(c)}</button>)}
        </div>}
        <div className="themes" role="group" aria-label={t('Period', 'Periode')}>
          {PERIODS.map(([p, label]) => <button key={p} aria-pressed={p === period} onClick={() => setPeriod(p)}>{tr(label)}</button>)}
        </div>
      </div>
      {points.length < 2 ? <p className="muted">{t('Fewer than two rated games in this period. Choose a longer period.', 'Minder dan twee rated partijen in deze periode. Kies een langere periode.')}</p> : <>
        <p className="rating-now"><b className="big">{points.at(-1)!.rating}</b> <span className={change >= 0 ? 'up' : 'down'}>{change > 0 ? '+' : ''}{change}</span>
          <span className="muted">{t(`${speedName(active)}, only rated, ${games(points.length)}`, `${speedName(active)}, alleen rated, ${games(points.length)}`)}</span></p>
        <RatingChart points={points} label={t(`${speedName(active)} rating from ${points[0].rating} to ${points.at(-1)!.rating} over ${games(points.length)}`, `${speedName(active)}-rating van ${points[0].rating} naar ${points.at(-1)!.rating} over ${games(points.length)}`)} />
        <details className="chart-table">
          <summary>{t('Show as table', 'Toon als tabel')}</summary>
          <table><thead><tr><th>{t('Date', 'Datum')}</th><th>{t('Rating', 'Rating')}</th></tr></thead>
            <tbody>{[...points].reverse().map((p, i) => <tr key={i}><td>{dayFormat().format(p.time)}</td><td>{p.rating}</td></tr>)}</tbody></table>
        </details>
      </>}
    </section>
  )
}

/** Eén lijn, dus geen legenda. Bij hover: een verticale lijn en een tooltip met datum en rating. */
function RatingChart({ points, label }: { points: RatingPoint[]; label: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const ratings = points.map((p) => p.rating)
  const step = 25
  const lo = Math.floor((Math.min(...ratings) - 5) / step) * step, hi = Math.ceil((Math.max(...ratings) + 5) / step) * step
  const t0 = points[0].time, t1 = points.at(-1)!.time
  const x = (time: number) => (t1 === t0 ? 50 : ((time - t0) / (t1 - t0)) * 100)
  const y = (r: number) => 100 - ((r - lo) / (hi - lo)) * 100
  const ticks = [lo, Math.round((lo + hi) / 2), hi]
  const day = dayFormat()
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const at = t0 + ((e.clientX - box.left) / box.width) * (t1 - t0)
    let best = 0
    points.forEach((p, i) => { if (Math.abs(p.time - at) < Math.abs(points[best].time - at)) best = i })
    setHover(best)
  }
  const h = hover != null ? points[hover] : null
  return (
    <div className="rating-chart">
      <div className="y-axis" aria-hidden>{[...ticks].reverse().map((v) => <span key={v}>{v}</span>)}</div>
      <div className="plot" role="img" aria-label={label} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {ticks.map((v) => <i key={v} className="grid" style={{ top: `${y(v)}%` }} />)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polyline points={points.map((p) => `${x(p.time).toFixed(2)},${y(p.rating).toFixed(2)}`).join(' ')} />
        </svg>
        {h && <>
          <i className="crosshair" style={{ left: `${x(h.time)}%` }} />
          <i className="dot" style={{ left: `${x(h.time)}%`, top: `${y(h.rating)}%` }} />
          <span className={`tip ${x(h.time) > 60 ? 'left' : ''}`} style={{ left: `${x(h.time)}%`, top: `${y(h.rating)}%` }}><b>{h.rating}</b><small>{day.format(h.time)}</small></span>
        </>}
      </div>
      <div className="x-axis" aria-hidden><span>{day.format(t0)}</span><span>{day.format(t1)}</span></div>
    </div>
  )
}
