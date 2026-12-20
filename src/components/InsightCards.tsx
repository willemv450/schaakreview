import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Color } from '../lib/analysis'
import { BATCH_SIZES, remaining, runBatch, unreviewed, type BatchProgress } from '../lib/batch'
import { dayFormat, sides, type Game } from '../lib/chesscom'
import type { ClockStats } from '../lib/clock'
import { SKILL_GAMES, type Positions, type Skill, type SkillKey } from '../lib/facts'
import { locale, t, tr, type Text } from '../lib/i18n'
import { verdict, type Tally } from '../lib/insights'
import { getBatch, saveBatch, type Batch, type Summary } from '../lib/store'
import { themeName } from '../lib/puzzles'
import { FEW_PUZZLES, type ThemeRow } from '../lib/stats'
import { isTouch } from '../lib/touch'

export const games = (n: number) => (n === 1 ? t('1 game', '1 partij') : t(`${n} games`, `${n} partijen`))
export const decimal = (n: number, digits = 1) => new Intl.NumberFormat(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
/** Een oordeel in pionnen vanuit jou gezien, zoals "+0,4". */
export const pawns = (cp: number) => { const v = Math.round(cp / 10) / 10; return `${v > 0 ? '+' : ''}${decimal(v || 0)}` }
const percent = (part: number, whole: number) => Math.round((part / whole) * 100)

export function Card({ title, note, className = '', children }: { title: string; note?: string; className?: string; children: ReactNode }) {
  return <section className={`home-card insight-card ${className}`}><h2>{title}</h2>{note && <p className="muted small">{note}</p>}<div className="insight-body">{children}</div></section>
}

export function Tag({ v }: { v: ReturnType<typeof verdict> }) {
  if (!v) return null
  return <span className={`tag ${v}`}>{v === 'strong' ? t('Strength', 'Sterk punt') : t('Weakness', 'Zwak punt')}</span>
}

/** Winst, remise en verlies als balk, met de getallen erbij zodat kleur nooit de enige aanwijzing is. */
export function ResultBar({ tally }: { tally: Tally }) {
  const parts = (['win', 'draw', 'loss'] as const).filter((k) => tally[k])
  return (
    <div className="result-bar" role="img" aria-label={t(`${tally.win} won, ${tally.draw} drawn, ${tally.loss} lost`, `${tally.win} gewonnen, ${tally.draw} remise, ${tally.loss} verloren`)}>
      {parts.map((k) => <i key={k} className={k} style={{ flexGrow: tally[k] }} />)}
    </div>
  )
}
export function ResultNumbers({ tally }: { tally: Tally }) {
  return <p className="tally-nums"><span>{t(`${tally.win} won`, `${tally.win} winst`)}</span><span>{t(`${tally.draw} drawn`, `${tally.draw} remise`)}</span><span>{t(`${tally.loss} lost`, `${tally.loss} verlies`)}</span><b>{t(`score ${tally.score}%`, `score ${tally.score}%`)}</b></p>
}

export function TallyRow({ label, sub, tally, overall }: { label: string; sub?: string; tally: Tally; overall: Tally }) {
  return (
    <div className="tally-row">
      <p className="tally-head"><b>{label}</b> <Tag v={verdict(tally, overall)} /><span className="muted">{games(tally.games)}</span></p>
      {sub && <small>{sub}</small>}
      {tally.games ? <><ResultBar tally={tally} /><ResultNumbers tally={tally} /></> : <p className="muted">{t('No games yet.', 'Nog geen partijen.')}</p>}
    </div>
  )
}

/* ---------- Klok ---------- */

export function ClockCard({ c, overall, tempo }: { c: ClockStats | null; overall: Tally; tempo: string }) {
  const title = t('Your clock', 'Je klok')
  if (!c) return <Card title={title}><p className="muted">{t('None of these games have clock times.', 'Bij deze partijen zijn geen kloktijden bewaard.')}</p></Card>
  const { trouble } = c
  return (
    <Card title={title} note={t(`From ${games(c.games)} with a clock. Time trouble means: less than 10% of your starting time left.`, `Uit ${games(c.games)} met een klok. Tijdnood betekent: minder dan 10% van je begintijd over.`)}>
      <dl className="figures">
        <div><dt>{t('Lost on time', 'Verloren op tijd')}</dt><dd><b>{c.onTime}</b> <span>{c.losses ? t(`of ${c.losses} losses (${percent(c.onTime, c.losses)}%)`, `van ${c.losses} verliespartijen (${percent(c.onTime, c.losses)}%)`) : t('no losses', 'geen verliespartijen')}</span></dd></div>
        <div><dt>{t('Left at the end', 'Over aan het eind')}</dt><dd><b>{Math.round(c.leftPercent)}%</b> <span>{tempo ? t(`of your time, ${Math.round(c.leftSeconds)} seconds on average`, `van je tijd, gemiddeld ${Math.round(c.leftSeconds)} seconden`) : t('of your starting time, on average', 'van je begintijd, gemiddeld')}</span></dd></div>
        <div><dt>{t('Into time trouble', 'In tijdnood')}</dt><dd><b>{trouble.games}</b> <span>{trouble.move != null ? t(`of ${games(c.games)}, from move ${Math.round(trouble.move)} on average`, `van ${games(c.games)}, gemiddeld vanaf zet ${Math.round(trouble.move)}`) : t(`of ${games(c.games)}`, `van ${games(c.games)}`)}</span></dd></div>
      </dl>
      <TallyRow label={t('Games with time trouble', 'Partijen met tijdnood')} tally={trouble.tally} overall={overall} />
      <TallyRow label={t('Games without time trouble', 'Partijen zonder tijdnood')} tally={c.calm} overall={overall} />
      {!tempo && <p className="muted small">{t('Choose a time control above for a fairer picture: in bullet everyone runs short of time.', 'Kies hierboven een speeltempo voor een eerlijker beeld: in bullet komt iedereen tijd tekort.')}</p>}
      <a className="button" href="#/lessons/tempo">{t('Lessons about your clock', 'Lessen over je klok')}</a>
    </Card>
  )
}

/* ---------- Vaardigheden ---------- */

const SKILL: Record<SkillKey, { name: Text; how: (s: Skill) => string; href: string; link: Text }> = {
  opening: {
    name: ['Opening', 'Opening'], href: '#/training/openings', link: ['Practise openings', 'Oefen openingen'],
    how: (s) => t(`Your average winning chance after move 10, according to Stockfish; 50 is equal. From ${games(s.games)}.`, `Je gemiddelde winstkans na zet 10 volgens Stockfish; 50 is gelijk. Uit ${games(s.games)}.`),
  },
  tactics: {
    name: ['Tactics', 'Tactiek'], href: '#/lessons/tactics', link: ['Tactics lessons', 'Lessen over tactiek'],
    how: (s) => t(`How often you answer a mistake by your opponent well. From ${s.count} chances in ${games(s.games)}.`, `Hoe vaak je een fout van je tegenstander goed beantwoordt. Uit ${s.count} kansen in ${games(s.games)}.`),
  },
  endgame: {
    name: ['Endgame', 'Eindspel'], href: '#/lessons/endings', link: ['Endgame lessons', 'Lessen over eindspelen'],
    how: (s) => t(`Your accuracy once at most six pieces are left, not counting kings and pawns. From ${s.count} moves in ${games(s.games)}.`, `Je accuraatheid vanaf hooguit zes stukken op het bord, koningen en pionnen niet meegeteld. Uit ${s.count} zetten in ${games(s.games)}.`),
  },
  conversion: {
    name: ['Conversion', 'Verzilveren'], href: '#/lessons/tempo/rapid-winning', link: ['Lesson: finishing a won position', 'Les: een gewonnen stelling uitspelen'],
    how: (s) => t(`How often you win after being +3 or better. From ${games(s.games)} in which you were.`, `Hoe vaak je wint nadat je +3 of beter stond. Uit ${games(s.games)} waarin dat zo was.`),
  },
  clock: {
    name: ['Clock', 'Klok'], href: '#/lessons/tempo', link: ['Lessons about time', 'Lessen over tijd'],
    how: (s) => t(`In how many of your games you stay out of time trouble. From ${games(s.games)} with a clock.`, `In hoeveel van je partijen je uit tijdnood blijft. Uit ${games(s.games)} met een klok.`),
  },
}

export function SkillsCard({ list }: { list: Skill[] }) {
  return (
    <Card className="wide-card" title={t('Your skills', 'Je vaardigheden')} note={t(`A score from 0 to 100, from ${SKILL_GAMES} games. Each score is calculated differently, so compare a skill with itself over time, not with the others.`, `Een score van 0 tot 100, vanaf ${SKILL_GAMES} partijen. Elke score wordt anders berekend: vergelijk een vaardigheid dus met zichzelf over de tijd, niet met de andere.`)}>
      <ul className="skills">{list.map((s) => {
        const { name, how, href, link } = SKILL[s.key]
        return (
          <li key={s.key}>
            <p className="skill-head"><b>{tr(name)}</b><b className="big">{s.score ?? '–'}</b></p>
            <span className="meter">{s.score != null && <i style={{ width: `${s.score}%` }} />}</span>
            <p className="muted small">{s.score != null ? how(s) : s.key === 'clock'
              ? t(`Not enough games with a clock yet: ${s.games} of ${SKILL_GAMES}.`, `Nog te weinig partijen met een klok: ${s.games} van ${SKILL_GAMES}.`)
              : t(`Not enough reviewed games for this yet: ${s.games} of ${SKILL_GAMES}.`, `Nog te weinig gereviewde partijen hiervoor: ${s.games} van ${SKILL_GAMES}.`)}</p>
            <a href={href}>{tr(link)}</a>
          </li>
        )
      })}</ul>
    </Card>
  )
}

/* ---------- Puzzelthema's ---------- */

export function ThemesCard({ rows }: { rows: ThemeRow[] }) {
  const title = t('Puzzles by theme', 'Puzzels per thema')
  if (!rows.length) return <Card title={title}><div className="home-empty"><p>{t('Solve a few puzzles at your level to see here which ideas you find easily.', 'Los een paar puzzels op jouw niveau op, dan zie je hier welke ideeën je makkelijk vindt.')}</p><a className="button" href="#/puzzles/level">{t('Puzzles at your level', 'Puzzels op jouw niveau')}</a></div></Card>
  return (
    <Card title={title} note={t('The share you solved without a mistake, over your last 20 puzzles per theme. Weakest first. Your own mistakes and Puzzle Rush are not included.', 'Het deel dat je zonder fout oploste, over je laatste 20 puzzels per thema. Zwakste eerst. Je eigen fouten en Puzzle Rush tellen niet mee.')}>
      <ul className="theme-rows">{rows.map((r) => (
        <li key={r.theme}>
          <a href={`#/lessons/puzzles/${r.theme}`} title={t('Practise this theme', 'Oefen dit thema')}>{tr(themeName(r.theme))}</a>
          <span className="meter"><i style={{ width: `${r.percent}%` }} /></span>
          <b>{r.percent}%</b>
          <span className="muted">{r.solved} {t('of', 'van')} {r.played}{r.played < FEW_PUZZLES && t(', few puzzles', ', weinig puzzels')}</span>
        </li>
      ))}</ul>
    </Card>
  )
}

/* ---------- Stellingen uit je reviews ---------- */

const MOVES = [10, 15, 30] as const

export function PositionsCard({ p, username }: { p: Positions; username: string }) {
  const title = t('Where you stand', 'Hoe je ervoor staat')
  if (!p.games) return <Card title={title}><p className="muted">{t('This only uses games you have reviewed. Review a few to see it here.', 'Dit gebruikt alleen partijen die je hebt gereviewd. Review er een paar om dit te zien.')}</p></Card>
  const { won } = p
  const day = dayFormat()
  return (
    <Card title={title} note={t(`From ${games(p.games)} you reviewed. The evaluation is in pawns, from your side: plus is good for you. More than 10 counts as 10.`, `Uit ${games(p.games)} die je reviewde. Het oordeel is in pionnen, vanuit jou gezien: plus is goed voor jou. Meer dan 10 telt als 10.`)}>
      <table className="positions">
        <thead><tr><th scope="col">{t('After move', 'Na zet')}</th>{MOVES.map((m) => <th key={m} scope="col">{m}</th>)}</tr></thead>
        <tbody>{(['w', 'b'] as Color[]).map((c) => (
          <tr key={c}><th scope="row">{c === 'w' ? t('As White', 'Als wit') : t('As Black', 'Als zwart')}</th>
            {MOVES.map((m) => { const a = p.after[c][m]; return <td key={m}>{a ? <><b>{pawns(a.value)}</b><small>{games(a.games)}</small></> : <span className="muted">–</span>}</td> })}
          </tr>
        ))}</tbody>
      </table>
      <div className="not-won">
        <p>{!won.games ? t('In none of these games were you +3 or better.', 'In geen van deze partijen stond je +3 of beter.')
          : !won.notWon.length ? t(`You were +3 or better in ${games(won.games)}, and you won every one of them.`, `Je stond in ${games(won.games)} +3 of beter, en die won je allemaal.`)
          : t(`You were +3 or better in ${games(won.games)}. You did not win ${won.notWon.length} of those (${percent(won.notWon.length, won.games)}%).`, `Je stond in ${games(won.games)} +3 of beter. Daarvan won je er ${won.notWon.length} niet (${percent(won.notWon.length, won.games)}%).`)}</p>
        {won.notWon.length > 0 && <ul>{won.notWon.slice(0, 3).map((g) => <li key={g.id}><a href={`#/game/${g.id}`}>{t('Against', 'Tegen')} {sides(g, username).them.name}, {day.format(g.endTime)}</a></li>)}</ul>}
      </div>
    </Card>
  )
}

/* ---------- Reviews in één keer ---------- */

/** Houdt het scherm van de telefoon aan zolang er gerekend wordt; niet elke browser kan dit. */
function useScreenOn(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined, over = false
    const hold = () => { if (document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((l) => { if (over) l.release(); else lock = l }, () => {}) }
    hold()
    document.addEventListener('visibilitychange', hold)
    return () => { over = true; document.removeEventListener('visibilitychange', hold); lock?.release() }
  }, [active])
}

export function BatchCard({ list, summaries, onSaved }: { list: { all: Game[]; shown: Game[]; tempo: string }; summaries: Record<string, Summary>; onSaved: () => void }) {
  const [batch, setBatch] = useState<Batch | undefined>()
  const [loaded, setLoaded] = useState(false)
  const [progress, setProgress] = useState<BatchProgress | null>(null)
  const [message, setMessage] = useState('')
  const ctrl = useRef<AbortController | null>(null)
  useEffect(() => { getBatch().then((b) => { setBatch(b); setLoaded(true) }) }, [])
  // Van deze pagina af gaan zet de reeks stil. Wat klaar is, is al bewaard.
  useEffect(() => () => ctrl.current?.abort(), [])
  const running = progress !== null
  useScreenOn(running)

  const open = unreviewed(list.shown, summaries)
  const left = remaining(batch, list.all, summaries)

  async function run(todo: Game[], total: number) {
    const mine = (ctrl.current = new AbortController())
    setMessage('')
    setProgress({ done: total - todo.length, total, part: 0, seconds: null })
    try {
      const skipped = await runBatch(todo, total, mine.signal, (p) => { if (!mine.signal.aborted) setProgress(p) }, onSaved)
      setMessage(skipped ? t(`Done: ${games(total - skipped)} reviewed, ${skipped} could not be read.`, `Klaar: ${games(total - skipped)} gereviewd, ${skipped} niet te lezen.`) : t(`Done: ${games(total)} reviewed.`, `Klaar: ${games(total)} gereviewd.`))
    } catch (e) {
      if (!mine.signal.aborted) setMessage((e as Error).message)
    }
    setBatch(await getBatch())
    setProgress(null)
  }
  const drop = async () => { await saveBatch(undefined); setBatch(undefined) }

  const now = progress && Math.min(progress.done + 1, progress.total)
  const minutes = progress?.seconds != null ? Math.max(1, Math.round(progress.seconds / 60)) : null
  return (
    <Card className="wide-card batch" title={t('Review several games at once', 'Meer partijen tegelijk reviewen')}
      note={t('At fast depth, newest games first. These reviews count in the averages here; open a game to redo its review more deeply.', 'Op snelle diepte, nieuwste partijen eerst. Deze reviews tellen mee in de gemiddelden hier; open een partij om de review dieper over te doen.')}>
      {isTouch() && <p className="notice">{t('On a phone this takes long and uses a lot of battery: sometimes a minute per game. A laptop is much faster.', 'Op een telefoon duurt dit lang en kost het veel batterij: soms wel een minuut per partij. Een laptop is veel sneller.')}</p>}
      {progress ? <>
        <p role="status">{t(`Reviewing game ${now} of ${progress.total}`, `Partij ${now} van ${progress.total} reviewen`)}{minutes != null && <span className="muted"> · {minutes === 1 ? t('about 1 minute left', 'nog ongeveer 1 minuut') : t(`about ${minutes} minutes left`, `nog ongeveer ${minutes} minuten`)}</span>}</p>
        <progress value={progress.done + progress.part} max={progress.total} aria-label={t('Progress of the reviews', 'Voortgang van de reviews')} />
        <p className="muted small">{t('Keep this page open. If you leave, it pauses and you can resume later.', 'Laat deze pagina open. Ga je weg, dan pauzeert het en kun je later verdergaan.')}</p>
        <div className="actions"><button onClick={() => ctrl.current?.abort()}>{t('Stop', 'Stoppen')}</button></div>
      </> : loaded && left.length > 0 ? <>
        <p>{t(`Paused: ${batch!.total - left.length} of ${batch!.total} games are done.`, `Gepauzeerd: ${batch!.total - left.length} van ${batch!.total} partijen zijn klaar.`)}</p>
        <div className="actions">
          <button className="primary" onClick={() => run(left, batch!.total)}>{t('Resume', 'Verdergaan')} ({left.length})</button>
          <button onClick={drop}>{t('Cancel the rest', 'De rest laten zitten')}</button>
        </div>
      </> : loaded && open.length > 0 ? <>
        <p>{list.tempo ? t(`${games(open.length)} in ${list.tempo} have no review yet.`, `${games(open.length)} in ${list.tempo} nog zonder review.`) : t(`${games(open.length)} have no review yet.`, `${games(open.length)} nog zonder review.`)}</p>
        <div className="actions">{[...new Set(BATCH_SIZES.map((n) => Math.min(n, open.length)))].map((n) => <button key={n} className={n === Math.min(BATCH_SIZES[0], open.length) ? 'primary' : ''} onClick={() => run(open.slice(0, n), n)}>{n === 1 ? t('Review the last one', 'Review de laatste') : t(`Review the last ${n}`, `Review de laatste ${n}`)}</button>)}</div>
      </> : loaded && <p className="muted">{t('All these games have been reviewed.', 'Al deze partijen zijn gereviewd.')}</p>}
      {message && <p role="status">{message}</p>}
    </Card>
  )
}
