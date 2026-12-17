import type { PieceSymbol } from 'chess.js'
import { winFor } from './analysis'
import { applyUci, type ReviewMove } from './review'
import { biggestWin, captureGain, VALUE } from './tactics'

const PIECE: Record<PieceSymbol, string> = { p: 'de pion', n: 'het paard', b: 'de loper', r: 'de toren', q: 'de dame', k: 'de koning' }
const FIGURE: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' }

/** Notatie met stuksymbolen, zodat Engelse letters niet verwarren. */
export const prettySan = (san: string) => san.replace(/[KQRBN]/g, (c) => FIGURE[c] + '︎')

/** Korte uitleg. `mine` bepaalt of de tekst over jou of je tegenstander gaat. */
export function explain(m: ReviewMove, mine: boolean): string {
  const who = mine ? 'Je' : 'Je tegenstander'
  const otherCan = mine ? 'kan je tegenstander' : 'kun je'
  const best = prettySan(m.bestSan)
  const won = m.scoreAfter.winner === m.color
  switch (m.label) {
    case 'brilliant': return won ? 'Mat, en nog met een offer ook!' : `${who} geeft materiaal weg, en het klopt: de stelling blijft goed.`
    case 'great': return won ? 'Schaakmat!' : 'De enige zet die de stelling overeind houdt. Elk alternatief was duidelijk slechter.'
    case 'best': return won ? 'Schaakmat!' : 'De beste zet in deze stelling.'
    case 'good': return `Prima zet. ${best} was net iets nauwkeuriger.`
  }
  const why = reason(m, mine, otherCan)
  const before = Math.round(winFor(m.scoreBefore, m.color))
  const after = Math.round(winFor(m.scoreAfter, m.color))
  const chance = `${mine ? 'Je winstkans' : 'De winstkans van je tegenstander'} ging van ${before}% naar ${after}%.`
  const start = m.label === 'miss' ? `${mine ? 'Je tegenstander maakte' : 'Jij maakte'} net een fout, maar die bleef onbestraft. ` : ''
  return `${start}${why ?? chance} Beter was ${best}.`
}

function reason(m: ReviewMove, mine: boolean, otherCan: string): string | null {
  const sign = m.color === 'w' ? 1 : -1
  const mateFor = (s: typeof m.scoreBefore) => (s.kind === 'mate' && !s.winner ? s.value * sign : 0)
  const had = mateFor(m.scoreBefore)
  const now = mateFor(m.scoreAfter)
  if (had > 0 && now <= 0) return had === 1 ? 'Hier lag mat in één.' : `Hier lag mat in ${had}.`
  if (m.scoreAfter.winner && m.scoreAfter.winner !== m.color) return 'Dit is schaakmat.'
  if (now < 0 && had >= 0) return `Nu ${otherCan} mat geven in ${-now}.`
  const threat = biggestWin(m.fenAfter)
  const played = applyUci(m.fenBefore, m.uci)
  // Wat je met deze zet zelf sloeg telt mee: een gelijke ruil is geen verlies.
  if (threat && threat.gain - (played.captured ? VALUE[played.captured] : 0) >= 2) {
    const square = threat.move.to
    return `Nu ${otherCan} ${PIECE[threat.move.captured!]} op ${square} winnen met ${prettySan(threat.move.san)}.`
  }
  if (m.bestUci !== m.uci) {
    const b = applyUci(m.fenBefore, m.bestUci)
    if (b.captured && b.captured !== 'p' && captureGain(b) >= 2)
      return `${mine ? 'Je had' : 'Je tegenstander had'} ${PIECE[b.captured]} op ${b.to} kunnen winnen.`
  }
  return null
}
