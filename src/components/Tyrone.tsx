import { useEffect, useState, type ReactNode } from 'react'
import { t } from '../lib/i18n'
import { speak } from '../lib/sound'
import { moodOf, voiceOf, type Mood } from '../lib/tyrone'

const SKIN = '#fbdcc2', SHADE = '#ecbd9d', BLUSH = '#f29a8c', HAIR = '#ebc766', HAIR_LIGHT = '#f8e3a0', HAIR_DARK = '#c99f45', BROW = '#a87f33'
const INK = '#2f2622', IRIS = '#4a7f9c', MOUTH = '#7a2f2c', TONGUE = '#e0766f', SWEATER = '#3f7d62', SPARK = '#ffd75e', DROP = '#9fd3ef'
/** De kleuren van de Jamaicaanse vlag, voor zijn sjaal, polsbandjes en speldje. */
const GREEN = '#0b9b48', GOLD = '#fed100', BLACK = '#1b1b1b'

const line = { stroke: INK, strokeWidth: 2.6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const brow = { ...line, stroke: BROW, strokeWidth: 3 }
const lips = { ...line, stroke: MOUTH }

/** Open ogen. `dx` en `dy`: waar hij kijkt; `r`: hoe ver de ogen openstaan; `iris`: klein bij schrik. */
const Eyes = ({ dx = 0, dy = 0, r = 4.6, iris = 3, only }: { dx?: number; dy?: number; r?: number; iris?: number; only?: 'left' | 'right' }) => <>
  {[41, 59].filter((x) => !only || (x === 41) === (only === 'left')).map((x) => <g key={x}>
    <ellipse cx={x} cy="55" rx={r * .92} ry={r} fill="#fff" />
    <circle cx={x + dx} cy={55 + dy} r={iris} fill={IRIS} /><circle cx={x + dx} cy={55 + dy} r={iris * .55} fill={INK} />
    <circle cx={x + dx + 1} cy={54 + dy} r={iris * .32} fill="#fff" />
  </g>)}
</>
const Cheeks = () => <g fill={BLUSH} opacity=".55"><circle cx="35.5" cy="63.5" r="3.6" /><circle cx="64.5" cy="63.5" r="3.6" /></g>
/** Lachende mond met tanden en tong; `h` is hoe ver hij openstaat. */
const Grin = ({ h }: { h: number }) => <>
  <path d={`M41 64.5h18q-.5 ${h}-9 ${h}t-9-${h}Z`} fill={MOUTH} />
  <path d="M42.5 64.5h15l-.8 2.8h-13.4Z" fill="#fff" />
  {h > 9 && <ellipse cx="50" cy={62.8 + h} rx="4.6" ry="2.2" fill={TONGUE} />}
</>
const Star = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) =>
  <path d="M0-6 1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z" transform={`translate(${x} ${y}) scale(${s})`} fill={SPARK} />

/** Polsbandje dwars over een arm; `turn` is de richting van de arm (0 is rechtop). */
const Band = ({ x, y, turn = 0, w = 11 }: { x: number; y: number; turn?: number; w?: number }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}>
  {[BLACK, GOLD, GREEN].map((c, i) => <rect key={c} x={-w / 2} y={i * 2.2 - 3.3} width={w} height="2.4" rx=".6" fill={c} />)}
</g>
/** Sjaal in drie banen, met een los eind. */
const Scarf = () => <>
  <g transform="rotate(-9 58 88)">
    {[GREEN, GOLD, BLACK].map((c, i) => <rect key={c} x={52.6 + i * 3.6} y="86" width="3.8" height="14" fill={c} />)}
  </g>
  {[[BLACK, 90.2], [GOLD, 87], [GREEN, 83.8]].map(([c, y]) => <path key={c} d={`M35.5 ${+y - 6.5}Q50 ${+y + 6} 64.5 ${+y - 6.5}`} stroke={c as string} strokeWidth="3.8" fill="none" strokeLinecap="round" />)}
</>
/** Speldje met de vlag: een gouden kruis, groen boven en onder, zwart opzij. */
const Pin = () => <g transform="translate(30.5 92.5) rotate(5)">
  <rect x="-6.6" y="-4.4" width="13.2" height="8.8" rx="1.4" fill={GOLD} />
  <path d="M-4.4-3.4h8.8L0-.7ZM-4.4 3.4h8.8L0 .7Z" fill={GREEN} /><path d="M-5.6-2.5v5L-1.4 0ZM5.6-2.5v5L1.4 0Z" fill={BLACK} />
</g>

/** De gezichten, met handen waar dat het gevoel sterker maakt. Alles zelf getekend. */
function Face({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'happy': return <>
      <path d="M36.5 47.5q4-2.6 8-.8M55.5 46.7q4-1.8 8 .8" {...brow} />
      <Eyes /><Cheeks /><Grin h={8} />
    </>
    case 'cheering': return <>
      <path d="M36 46q4.5-3.6 9-1.2M55 44.8q4.5-2.4 9 1.2" {...brow} />
      <path d="M36.5 56.5q4.5-6 9 0M54.5 56.5q4.5-6 9 0" {...line} />
      <Cheeks /><Grin h={12} />
      {[[12, 1], [88, -1]].map(([x, d]) => <g key={x}>
        <path d={`M${x + 10 * d} 94Q${x - d} 78 ${x + d} 60`} stroke={SWEATER} strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d={`M${x + d} 60v-5`} stroke={SHADE} strokeWidth="8" strokeLinecap="round" />
        <Band x={x + d} y={57} />
        <rect x={x - 6.5 + d} y="39" width="13" height="13.5" rx="5" fill={SKIN} />
        <path d={`M${x - 2.2 + d} 40.5v5M${x + 2.2 + d} 40.5v5`} stroke={SHADE} strokeWidth="1.5" strokeLinecap="round" />
      </g>)}
      <Star x={14} y={24} /><Star x={87} y={22} s={1.2} /><circle cx="22" cy="12" r="2" fill="#7fc8a0" /><circle cx="78" cy="9" r="2" fill={BLUSH} />
    </>
    case 'amazed': return <>
      <path d="M35.5 45q4.5-4.5 9-2.5M55.5 42.5q4.5-2 9 2.5" {...brow} />
      <Eyes r={6.2} iris={4} /><Cheeks />
      <path d="M44 65.5q6-2.5 12 0 1 10-6 10t-6-10Z" fill={MOUTH} /><ellipse cx="50" cy="73" rx="3.4" ry="1.8" fill={TONGUE} />
      <Star x={13} y={34} s={1.3} /><Star x={86} y={31} s={1.4} /><Star x={83} y={13} s={.8} />
    </>
    case 'shocked': return <>
      <path d="M35.5 45.5q3.5-4 8.5-4.5M56 41q5 .5 8.5 4.5" {...brow} />
      <Eyes r={6.4} iris={1.9} />
      <ellipse cx="50" cy="69.5" rx="4.8" ry="6.2" fill={MOUTH} />
      {[[28, 1], [72, -1]].map(([x, d]) => <g key={x}>
        <path d={`M${x - 7 * d} 95Q${x - 9 * d} 86 ${x - d} 78`} stroke={SWEATER} strokeWidth="11" fill="none" strokeLinecap="round" />
        <Band x={x - 2.6 * d} y={82} turn={24 * d} w={11.5} />
        <path d={`M${x - 3 * d} 80Q${x - 4 * d} 68 ${x + 2 * d} 62q${4 * d}-1 ${4 * d} 3l${-d} 13q${-4 * d} 5 ${-8 * d} 2Z`} fill={SKIN} stroke={SHADE} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={`M${x + 1.5 * d} 66l${-d} 7M${x + 4 * d} 67.5l${-d} 6`} stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
      </g>)}
      <path d="M82 34q4.5 6.5 0 9.5-4.5-3 0-9.5Z" fill={DROP} />
    </>
    case 'thinking': return <>
      <path d="M36.5 48.5l8-1M55 44q4.5-3.5 9-.5" {...brow} />
      <Eyes dx={1.6} dy={-1.8} />
      <path d="M45 69q5-2.6 10-.6" {...lips} />
      <path d="M78 96Q74 90 64 84" stroke={SWEATER} strokeWidth="12" fill="none" strokeLinecap="round" />
      <Band x={70.5} y={87} turn={-61} w={12.5} />
      <path d="M50 76.5q1-3 4.5-2.5l9 .5q5 1 5 6t-5 6.5q-6 1-9-3.5-1.5-3.5-4.5-7Z" fill={SKIN} stroke={SHADE} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M58 79.5h6M58.5 83h5" stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
      <g fill="#7fc8a0"><circle cx="80" cy="36" r="1.8" /><circle cx="86" cy="28" r="2.6" /><circle cx="90" cy="17" r="3.6" /></g>
    </>
    case 'disappointed': return <>
      <path d="M36 49.5q4-1 8.5-4M55.5 45.5q4.5 3 8.5 4" {...brow} />
      <Eyes dy={1.8} r={4.2} iris={2.7} />
      <path d="M36 53q5-3.6 10 0M54 53q5-3.6 10 0" stroke={SHADE} strokeWidth="3.2" fill="none" />
      <path d="M43.5 71.5q6.5-6 13 0" {...lips} />
    </>
    case 'laughing': return <>
      <path d="M36 46.5q4.5-3 8.5-.5M55.5 46q4-2.5 8.5.5" {...brow} />
      <path d="M37 52.5l7.5 3-7.5 3M63 52.5l-7.5 3 7.5 3" {...line} />
      <Cheeks /><Grin h={13} />
      <path d="M31 57q-4.5 5 0 7.5 4.5-2.5 0-7.5ZM69 57q4.5 5 0 7.5-4.5-2.5 0-7.5Z" fill={DROP} />
    </>
    case 'proud': return <>
      <path d="M36.5 47.5q4-1.6 8-.4M55.5 43.5q4.5-2.6 8.5.8" {...brow} />
      <Eyes dy={.4} r={4.2} />
      <path d="M36.5 52.8q4.5-2.4 9 0M54.5 52.8q4.5-2.4 9 0" {...line} />
      <Cheeks /><path d="M42.5 66.5q8 6.5 15.5-1.5" {...lips} /><path d="M58 63.5l1.6 2.6" {...lips} strokeWidth={1.8} />
      <path d="M72 101Q84 101 84 92" stroke={SWEATER} strokeWidth="12" fill="none" strokeLinecap="round" />
      <Band x={83.4} y={93.5} turn={6} w={12.5} />
      <path d="M77.5 88v-9q3-3 4.5-9.5 1-3 3.5-2 2.5 1.5 1 6l-1 3.5h5q3 .5 2 4l-1.5 7q-.8 2.5-3.5 2.5h-7q-3 0-3-2.5Z" fill={SKIN} stroke={SHADE} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M86 80.5h6M85.8 84h5.6M85.5 87.2h4.8" stroke={SHADE} strokeWidth="1.2" strokeLinecap="round" />
    </>
    case 'wink': return <>
      <path d="M36 45.5q4.5-3.5 9-1M55.5 48.5q4-1.5 8 .5" {...brow} />
      <Eyes only="left" /><path d="M54.5 56.5q4.5-4 9.5-.5" {...line} />
      <Cheeks /><path d="M42 65.5q8 8 16.5-1.5" {...lips} />
      <path d="M85.5 35.5q-6.5-3.5-6.5-10a7.5 7.5 0 0 1 15 0q0 6.5-6.5 10Z" transform="translate(-1.5 2)" fill={SPARK} />
      <path d="M81.5 39.5h7M82.5 43h5" stroke="#cfd4ca" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M81.8 26q.4-3.2 3.4-3.6" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M85 13V9.5M77.3 15.5l-1.8-2.6M92.6 15.5l1.8-2.6" stroke={SPARK} strokeWidth="2.2" strokeLinecap="round" />
    </>
    case 'waving': return <>
      <path d="M36.5 47q4-3 8-1M55.5 46q4-2 8 1" {...brow} />
      <Eyes /><Cheeks /><Grin h={9} />
      <path d="M80 95Q88 80 87 63" stroke={SWEATER} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M87 62v-5" stroke={SHADE} strokeWidth="8" strokeLinecap="round" /><Band x={87} y={58.5} />
      <g transform="rotate(10 87 50)">
        <path d="M82.6 45v-9M86 44v-11M89.4 44v-10.5M92.6 46v-8M81 51l-4.6-5" stroke={SHADE} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M82.6 45v-9M86 44v-11M89.4 44v-10.5M92.6 46v-8M81 51l-4.6-5" stroke={SKIN} strokeWidth="3.4" strokeLinecap="round" />
        <rect x="80.6" y="42.5" width="13.8" height="12.5" rx="5" fill={SKIN} />
      </g>
      <path d="M76.5 32q-3.5 4-3 9M71.5 34.5q-1.8 2.8-1.6 5.5" stroke="#7fc8a0" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
    case 'calm': return <>
      <path d="M36.5 48q4-1.6 8-.4M55.5 47.6q4-1.2 8 .4" {...brow} />
      <path d="M36.8 54.5q4.3 3.8 8.6 0M54.6 54.5q4.3 3.8 8.6 0" {...line} />
      <Cheeks /><path d="M43 66.5q7 5.5 14 0" {...lips} />
    </>
    case 'ouch': return <>
      <path d="M36 47.5q4.5-.5 8.5 2M55.5 48q4-3.5 8.5-3" {...brow} />
      <path d="M37 52.5l7.5 3-7.5 3" {...line} /><Eyes only="right" r={4} iris={2.5} />
      <rect x="42" y="65.5" width="16" height="7" rx="3.2" fill="#fff" stroke={MOUTH} strokeWidth="2.2" />
      <path d="M46 66v6M50 66v6M54 66v6M43 69h14" stroke={MOUTH} strokeWidth="1" />
      <path d="M76 45l5-3.5M77.5 51h6M75 39l3-5" stroke={BLUSH} strokeWidth="2.4" strokeLinecap="round" />
    </>
    case 'hiding': return <>
      <path d="M55.5 43.5q4.5-2.5 8.5.5" {...brow} />
      <Eyes only="right" dx={1.6} dy={1} r={4.2} iris={2.4} />
      <path d="M44.5 70.5q2.8-2.6 5.5 0t5.5 0" {...lips} />
      <path d="M17 96Q15 82 25 71" stroke={SWEATER} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d="M25 71l3.5-4.5" stroke={SHADE} strokeWidth="8" strokeLinecap="round" /><Band x={25} y={71} turn={38} />
      <path d="M33 58l13.5-9.5M34 60.5l17-7.5M34.5 63l16-4M34 65.5l12.5-1.5" stroke={SHADE} strokeWidth="5" strokeLinecap="round" />
      <path d="M33 58l13.5-9.5M34 60.5l17-7.5M34.5 63l16-4M34 65.5l12.5-1.5" stroke={SKIN} strokeWidth="3.8" strokeLinecap="round" />
      <path d="M27 64q0-6 6.5-8.5l5 2 .5 8q-3 4.5-8 4Z" fill={SKIN} />
    </>
    case 'secret': return <>
      <path d="M36 46q4.5-3 8.5-1M55.5 45q4-2 8.5 1" {...brow} />
      <Eyes dx={1.8} /><Cheeks />
      <path d="M45 68.5q5 2 10 0" {...lips} />
      <path d="M72 101Q68 96 58 91" stroke={SWEATER} strokeWidth="12" fill="none" strokeLinecap="round" />
      <Band x={64.5} y={93.8} turn={-64} w={12.5} />
      <path d="M50.5 80V65.5" stroke={SHADE} strokeWidth="6.2" strokeLinecap="round" /><path d="M50.5 80V65.5" stroke={SKIN} strokeWidth="4.8" strokeLinecap="round" />
      <path d="M47.6 79q0-2 2.4-2l8.5 1q3.5.8 3.5 5t-4 6.5q-6 1.5-9-1.5-2-2.5-1.4-9Z" fill={SKIN} stroke={SHADE} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M55 81.5h5.5M55 85h5" stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
    </>
    case 'sad': return <>
      <path d="M36 50q4-1.5 8-5.5M56 44.5q4 4 8 5.5" {...brow} />
      <Eyes dy={1.4} r={4.6} iris={3.2} />
      <path d="M44 71.5q6-5 12 0" {...lips} /><path d="M46.5 75.5q3.5-1.2 7 0" stroke={SHADE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M64.5 60q-4 5.5 0 8 4-2.5 0-8Z" fill={DROP} />
    </>
    case 'respect': return <>
      <path d="M36.5 47.5q4-2 8-.8M55.5 46.7q4-1.2 8 .8" {...brow} />
      <path d="M36.8 54.5q4.3 3.8 8.6 0M54.6 54.5q4.3 3.8 8.6 0" {...line} />
      <Cheeks /><path d="M42 65.5q8 7.5 16 0" {...lips} />
      <path d="M85 101Q78 99 68 95" stroke={SWEATER} strokeWidth="12" fill="none" strokeLinecap="round" />
      <Band x={73} y={97} turn={-70} w={12.5} />
      <path d="M53.5 89.5q.5-3.5 4-3.5l8 1q4.5 1 4.5 6t-5 6.5q-6 .8-9.5-1.5-2.8-3-2-8.5Z" fill={SKIN} stroke={SHADE} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M54.5 91.5h5M54.5 95h5" stroke={SHADE} strokeWidth="1.3" strokeLinecap="round" />
    </>
  }
}

/** Hoofd, trui met sjaal en speldje, en haar: opgeschoren opzij, bovenop lang en warrig omhoog, met een losse pony. */
export function Avatar({ mood }: { mood: Mood }) {
  // Alleen bij het wisselen van gezicht een korte beweging, niet als hij voor het eerst verschijnt.
  const [seen, setSeen] = useState({ mood, turn: 0 })
  if (seen.mood !== mood) setSeen({ mood, turn: seen.turn + 1 })
  return (
    <svg className="avatar" viewBox="0 -7 100 115" role="img" aria-label={t('Coach Tyrone', 'Coach Tyrone')}>
      <circle cx="50" cy="59" r="48" fill="#262e33" />
      <path d="M16.5 93.2C20 85 33 81 50 81s30 4 33.5 12.2a48 48 0 0 1-67 0Z" fill={SWEATER} />
      <Pin />
      <g key={seen.turn} className={seen.turn ? `turn ${mood}` : undefined}><g transform="translate(-5 -8.5) scale(1.1)">
        <path d="M42 70h16v13q-8 6.5-16 0Z" fill={SHADE} />
        <Scarf />
        <ellipse cx="29.5" cy="57" rx="4" ry="5.4" fill={SHADE} /><ellipse cx="70.5" cy="57" rx="4" ry="5.4" fill={SHADE} />
        <path d="M31 47C31 31 69 31 69 47l-.6 12C67.5 71 58 79 50 79s-17.5-8-18.4-20Z" fill={SKIN} />
        <path d="M30.6 54.5C28 45 29 36 35 32l3.5 9.5c-3.5 2.5-5 6.5-5 13ZM69.4 54.5C72 45 72 34 65 28l-5 10c4.5 4 6.5 9 6.5 16.5Z" fill={HAIR_DARK} />
        <path d="M31.5 43C26 37 26 29 31 25c-2.5-1-3.5-3.5-3.5-6 3 1.8 5 1.5 7 .5-.5-5.5 3-10 8.5-11.5-.6 2.5 0 4 1.5 5C48 7 55 4.5 61.5 7.5c-2.5 1-3.5 2.5-3.3 4.5C64 10.5 70 13 72.5 18.5c-2.5-.5-4 .2-4.5 2 5 4.5 6 14 1.5 22-1-4.5-3-7.5-6-9-.5 4-3 7.5-7 9.5 1-3 .8-5.5-.5-8-2.5 5-7 8.5-12.5 9.5 2-2.5 2.6-5 2-7.5-4 3.5-8.5 5-14 6Z" fill={HAIR} />
        <path d="M46 39.5q-.5 4.5-4 7 5.5-1 8-6.5ZM56 37.5q1 4.5-1.5 8 4.5-2.5 5-8Z" fill={HAIR} />
        <path d="M35 33q1-8 8-13M45 30q.5-9 8.5-15M57 29q3.5-5 2.5-11" stroke={HAIR_LIGHT} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M39.5 35q2-4.5 5.5-7.5M52.5 33q3.5-4.5 4.5-9M65 32q1-4-.5-8" stroke={HAIR_DARK} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".8" />
        <path d="M50 58.5q-2.2 3.5.8 3.8" stroke={SHADE} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <Face mood={mood} />
      </g></g>
    </svg>
  )
}

export type Tone = '' | 'ok' | 'bad'

/**
 * Tyrone met twee vakken. In het groene wolkje (`says`) alleen zijn eigen woorden, daaronder los de schaakuitleg:
 * eerst de kop (het oordeel of het idee), dan hooguit twee zinnen uitleg en het oordeel van Stockfish als klein label.
 * Zegt hij niets, dan staat de uitleg naast hem. Is de zin ingesproken, dan hoor je hem ook.
 */
export function Coach({ mood, says, title, tag, note, tone = '', children }: { mood: Mood; says?: string | null; title?: ReactNode; tag?: string | null; note?: string; tone?: Tone; children?: ReactNode }) {
  const voice = voiceOf(says)
  useEffect(() => { if (voice) return speak(voice) }, [voice])
  return (
    <div className={`coach ${tone}`} aria-live="polite">
      <Avatar mood={moodOf(says) ?? mood} />
      {says && <p className="says">{says}</p>}
      <div className="bubble">
        {(title || tag) && <p className="bubble-title">{title && <b>{title}</b>}{tag && <span className="idea">{tag}</span>}</p>}
        {children}
        {note && <p className="note">{note}</p>}
      </div>
    </div>
  )
}
