import { whiteWin } from '../lib/analysis'
import { prettySan } from '../lib/explain'
import type { GameReview } from '../lib/review'
import { t } from '../lib/i18n'
import { LABEL_INFO, labelName } from './labels'

const MARKED = ['brilliant', 'great', 'miss', 'mistake', 'blunder']

/** Winstkans van wit door de partij heen; klikken springt naar de zet. */
export function EvalGraph({ review, ply, onSelect }: { review: GameReview; ply: number; onSelect: (ply: number) => void }) {
  const n = review.moves.length
  const wins = [whiteWin(review.start), ...review.moves.map((m) => whiteWin(m.scoreAfter))]
  const points = wins.map((w, i) => `${(i / n) * 100},${100 - w}`).join(' ')
  return (
    <div className="graph" role="img" aria-label={t('Course of the game: the higher the light area, the better White stands', 'Verloop van de partij: hoe hoger het lichte vlak, hoe beter wit staat')}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        onSelect(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * n))
      }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polygon points={`0,100 ${points} 100,100`} />
        <line x1="0" x2="100" y1="50" y2="50" />
      </svg>
      <i className="cursor" style={{ left: `${(ply / n) * 100}%` }} />
      {review.moves.map((m, i) => MARKED.includes(m.label) && (
        <i key={i} className="dot" title={`${prettySan(m.san)}: ${labelName(m.label)}`}
          style={{ left: `${((i + 1) / n) * 100}%`, top: `${100 - wins[i + 1]}%`, background: LABEL_INFO[m.label].color }} />
      ))}
    </div>
  )
}
