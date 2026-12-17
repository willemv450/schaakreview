import type { ReactNode } from 'react'
import { t } from '../lib/i18n'
import type { Mood } from '../lib/tyrone'

const SKIN = '#f4cfae', SHADE = '#e8b996', HAIR = '#e6c15a', HAIR_LIGHT = '#f3d98a', BROW = '#b8902e', EYE = '#2f2622', MOUTH = '#7a3b33'

/** De gezichten. Alles zelf getekend: een jonge man met kort blond haar, in de groene kleuren van de site. */
function Face({ mood }: { mood: Mood }) {
  const line = { stroke: EYE, strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const }
  const brow = { stroke: BROW, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const }
  switch (mood) {
    case 'happy': return <>
      <path d="M30 35q3-3.500 6 0M44 35q3-3.500 6 0" {...line} />
      <path d="M31 45q9 9 18 0Z" fill={MOUTH} /><path d="M34 46.500q6 3 12 0" stroke="#fff" strokeWidth="1.600" fill="none" />
      <circle cx="28.500" cy="43" r="2.800" fill="#f0a99a" opacity=".55" /><circle cx="51.500" cy="43" r="2.800" fill="#f0a99a" opacity=".55" />
    </>
    case 'surprised': return <>
      <path d="M29 28q4-3.500 7.500-1.500M43.500 26.500q3.500-2 7.500 1.500" {...brow} />
      <circle cx="33" cy="36" r="2.800" fill={EYE} /><circle cx="47" cy="36" r="2.800" fill={EYE} />
      <circle cx="33.800" cy="35.200" r=".9" fill="#fff" /><circle cx="47.800" cy="35.200" r=".9" fill="#fff" />
      <ellipse cx="40" cy="47.500" rx="3.600" ry="4.400" fill={MOUTH} />
    </>
    case 'thinking': return <>
      <path d="M29 31.500l7-1.500M44 29q3.500-2.500 7 0" {...brow} />
      <circle cx="34.500" cy="35" r="2.400" fill={EYE} /><circle cx="48.500" cy="34.500" r="2.400" fill={EYE} />
      <path d="M35 47.500q5-2.500 10-.5" stroke={MOUTH} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <path d="M43 69q1.500-11 8-13.500 4.500-.5 3.500 5l-3 8.500Z" fill={SKIN} /><path d="M49 58.500q3-1 4.500.5" stroke={SHADE} strokeWidth="1.400" fill="none" />
    </>
    case 'upset': return <>
      <path d="M29 30.500l7 2.500M44 33l7-2.500" {...brow} />
      <path d="M30.500 37h5M44.500 37h5" {...line} />
      <path d="M34 49q6-4.500 12 0" stroke={MOUTH} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <path d="M56 24q2.500 4 0 6-2.500-2 0-6Z" fill="#9fd3ef" />
    </>
  }
}

export function Avatar({ mood, size = 56 }: { mood: Mood; size?: number }) {
  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 80 80" role="img" aria-label={t('Coach Tyrone', 'Coach Tyrone')}>
      <circle cx="40" cy="40" r="39" fill="#262e33" />
      <path d="M13 80c1-15 12-22 27-22s26 7 27 22Z" fill="#3f7d62" />
      <path d="M31 60q9 6 18 0" stroke="#7fc8a0" strokeWidth="2.400" fill="none" strokeLinecap="round" />
      <path d="M33 51h14v8.500c-2.500 3-11.500 3-14 0Z" fill={SHADE} />
      <ellipse cx="23.500" cy="40" rx="3.200" ry="4.200" fill={SHADE} /><ellipse cx="56.500" cy="40" rx="3.200" ry="4.200" fill={SHADE} />
      <ellipse cx="40" cy="38.500" rx="16.500" ry="18.500" fill={SKIN} />
      <path d="M23 35c-2.500-12.500 5.500-20 17-20 10.500 0 18.500 6.500 17.500 19-3-5.500-8-8.500-12.500-8.500-4.500 3.500-12.500 4.500-22 9.500Z" fill={HAIR} />
      <path d="M30 21.500c4-3 10-4 15-2" stroke={HAIR_LIGHT} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <Face mood={mood} />
    </svg>
  )
}

export type Tone = '' | 'ok' | 'bad'

/**
 * Tyrone met een tekstwolkje. Eerst de kop (het oordeel of het idee), dan hooguit twee zinnen uitleg,
 * dan het oordeel van Stockfish als klein label en als laatste, kleiner, een eventuele grap.
 */
export function Coach({ mood, title, tag, note, joke, tone = '', children }: { mood: Mood; title?: ReactNode; tag?: string | null; note?: string; joke?: string | null; tone?: Tone; children?: ReactNode }) {
  return (
    <div className={`coach ${tone}`} aria-live="polite">
      <Avatar mood={mood} />
      <div className="bubble">
        {(title || tag) && <p className="bubble-title">{title && <b>{title}</b>}{tag && <span className="idea">{tag}</span>}</p>}
        {children}
        {note && <p className="note">{note}</p>}
        {joke && <p className="joke">{joke}</p>}
      </div>
    </div>
  )
}
