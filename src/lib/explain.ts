import type { Move, PieceSymbol, Square } from 'chess.js'
import type { Shape } from './coach'
import { winFor } from './analysis'
import { applyUci, type ReviewMove } from './review'
import { t, type Text } from './i18n'
import { biggestWin, captureGain, VALUE } from './tactics'

export const PIECE: Record<PieceSymbol, Text> = {
  p: ['the pawn', 'de pion'], n: ['the knight', 'het paard'], b: ['the bishop', 'de loper'], r: ['the rook', 'de toren'], q: ['the queen', 'de dame'], k: ['the king', 'de koning'],
}
const FIGURE: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' }

/** Notatie met stuksymbolen: in beide talen hetzelfde. */
export const prettySan = (san: string) => san.replace(/[KQRBN]/g, (c) => FIGURE[c] + '︎')

/** Korte uitleg. `mine` bepaalt of de tekst over jou of je tegenstander gaat. */
export function explain(m: ReviewMove, mine: boolean): string {
  const best = prettySan(m.bestSan)
  const won = m.scoreAfter.winner === m.color
  const mate = mine ? t('You give checkmate!', 'Je zet schaakmat!') : t('Checkmate: your opponent wins.', 'Schaakmat: je tegenstander wint.')
  switch (m.label) {
    case 'brilliant': return won ? mine ? t('You give mate, and with a sacrifice too!', 'Je zet mat, en nog met een offer ook!') : t('Your opponent gives mate, and with a sacrifice too.', 'Je tegenstander zet mat, en nog met een offer ook.')
      : mine ? t('You give away material, and it works: the position stays good.', 'Je geeft materiaal weg, en het klopt: de stelling blijft goed.')
      : t('Your opponent gives away material, and it works: the position stays good.', 'Je tegenstander geeft materiaal weg, en het klopt: de stelling blijft goed.')
    case 'great': return won ? mate : mine ? t('The only move that holds the position. Every alternative was clearly worse.', 'De enige zet die de stelling overeind houdt. Elk alternatief was duidelijk slechter.')
      : t('Your opponent finds the only move that holds their position.', 'Je tegenstander vindt de enige zet die de stelling overeind houdt.')
    case 'best': return won ? mate : mine ? t('The best move in this position.', 'De beste zet in deze stelling.')
      : t('Your opponent finds the best move in this position.', 'Je tegenstander vindt de beste zet in deze stelling.')
    case 'good': return mine ? t(`Fine move. ${best} was slightly more accurate.`, `Prima zet. ${best} was net iets nauwkeuriger.`)
      : t(`A fine move by your opponent, although ${best} would have been slightly more accurate.`, `Een prima zet van je tegenstander, al was ${best} net iets nauwkeuriger geweest.`)
  }
  const why = reason(m, mine)?.text
  const before = Math.round(winFor(m.scoreBefore, m.color))
  const after = Math.round(winFor(m.scoreAfter, m.color))
  const chance = mine ? t(`Your winning chance went from ${before}% to ${after}%.`, `Je winstkans ging van ${before}% naar ${after}%.`)
    : t(`Your opponent's winning chance went from ${before}% to ${after}%.`, `De winstkans van je tegenstander ging van ${before}% naar ${after}%.`)
  const start = m.label !== 'miss' ? ''
    : mine ? t('Your opponent had just made a mistake, but it went unpunished. ', 'Je tegenstander maakte net een fout, maar die bleef onbestraft. ')
    : t('You had just made a mistake, but it went unpunished. ', 'Jij maakte net een fout, maar die bleef onbestraft. ')
  return `${start}${why ?? chance} ${better(best, mine)}`
}

/** Wie de betere zet had moeten spelen: jij of je tegenstander. */
const better = (best: string, mine: boolean) => (mine ? t(`You should have played ${best}.`, `Jij had ${best} moeten spelen.`) : t(`Your opponent should have played ${best}.`, `Je tegenstander had ${best} moeten spelen.`))

function reason(m: ReviewMove, mine: boolean): { text: string; threat?: Move } | null {
  const sign = m.color === 'w' ? 1 : -1
  const mateFor = (s: typeof m.scoreBefore) => (s.kind === 'mate' && !s.winner ? s.value * sign : 0)
  const had = mateFor(m.scoreBefore)
  const now = mateFor(m.scoreAfter)
  const say = (text: string, threat?: Move) => ({ text, threat })
  if (had > 0 && now <= 0) return say(mine ? (had === 1 ? t('You had mate in one here.', 'Jij had hier mat in één.') : t(`You had mate in ${had} here.`, `Jij had hier mat in ${had}.`))
    : had === 1 ? t('Your opponent had mate in one here.', 'Je tegenstander had hier mat in één.') : t(`Your opponent had mate in ${had} here.`, `Je tegenstander had hier mat in ${had}.`))
  if (m.scoreAfter.winner && m.scoreAfter.winner !== m.color) return say(t('This is checkmate.', 'Dit is schaakmat.'))
  if (now < 0 && had >= 0) return say(mine ? t(`Now your opponent can mate in ${-now}.`, `Nu kan je tegenstander mat geven in ${-now}.`) : t(`Now you can mate in ${-now}.`, `Nu kun je mat geven in ${-now}.`))
  const threat = biggestWin(m.fenAfter)
  const played = applyUci(m.fenBefore, m.uci)
  // Wat je met deze zet zelf sloeg telt mee: een gelijke ruil is geen verlies.
  if (threat && threat.gain - (played.captured ? VALUE[played.captured] : 0) >= 2) {
    const piece = PIECE[threat.move.captured!], square = threat.move.to, san = prettySan(threat.move.san)
    return say(mine ? t(`Now your opponent can win ${piece[0]} on ${square} with ${san}.`, `Nu kan je tegenstander ${piece[1]} op ${square} winnen met ${san}.`)
      : t(`Now you can win ${piece[0]} on ${square} with ${san}.`, `Nu kun je ${piece[1]} op ${square} winnen met ${san}.`), threat.move)
  }
  if (m.bestUci !== m.uci) {
    const b = applyUci(m.fenBefore, m.bestUci)
    if (b.captured && b.captured !== 'p' && captureGain(b) >= 2)
      return say(mine ? t(`You could have won ${PIECE[b.captured][0]} on ${b.to}.`, `Je had ${PIECE[b.captured][1]} op ${b.to} kunnen winnen.`)
        : t(`Your opponent could have won ${PIECE[b.captured][0]} on ${b.to}.`, `Je tegenstander had ${PIECE[b.captured][1]} op ${b.to} kunnen winnen.`))
  }
  return null
}

/** Wat Tyrone in de review zegt: hooguit twee zinnen, met pijlen voor het bord. */
export interface ReviewSay { text: string; note?: string; marks: Shape[]; queen: boolean }

/**
 * Bij een fout: eerst wat er misging en wat de tegenstander nu kan (rode pijl), dan wat beter was (groene pijl).
 * De winstkans staat los, als klein label. Bij een goede zet: het oordeel, en wat de zet doet als dat duidelijk is.
 */
export function reviewSay(m: ReviewMove, mine: boolean, doing?: { text: string; marks: Shape[] } | null): ReviewSay {
  const best = prettySan(m.bestSan)
  const bestArrow: Shape[] = m.bestUci !== m.uci ? [{ from: m.bestUci.slice(0, 2) as Square, to: m.bestUci.slice(2, 4) as Square, color: 'green' }] : []
  if (!['inaccuracy', 'mistake', 'miss', 'blunder'].includes(m.label)) {
    const base = explain(m, mine)
    const won = m.scoreAfter.winner === m.color
    return { text: doing && !won && m.label !== 'good' ? `${base} ${doing.text}` : base, marks: [...(m.label === 'good' ? bestArrow : doing?.marks ?? [])], queen: false }
  }
  const why = reason(m, mine)
  const before = Math.round(winFor(m.scoreBefore, m.color))
  const after = Math.round(winFor(m.scoreAfter, m.color))
  const note = mine ? t(`Your winning chance ${before}% → ${after}%`, `Je winstkans ${before}% → ${after}%`)
    : t(`Your opponent’s winning chance ${before}% → ${after}%`, `Winstkans van je tegenstander ${before}% → ${after}%`)
  const first = why?.text ?? (m.label === 'miss'
    ? mine ? t('Your opponent had just made a mistake, but it went unpunished.', 'Je tegenstander maakte net een fout, maar die bleef onbestraft.')
      : t('You had just made a mistake, but it went unpunished.', 'Jij maakte net een fout, maar die bleef onbestraft.')
    : mine ? t('This makes your position clearly worse.', 'Hierdoor wordt je stelling duidelijk slechter.')
      : t('This makes your opponent’s position clearly worse.', 'Hierdoor wordt de stelling van je tegenstander duidelijk slechter.'))
  const threat: Shape[] = why?.threat ? [{ from: why.threat.from, to: why.threat.to, color: 'red' }, { from: why.threat.to, color: 'red' }] : []
  return { text: `${first} ${better(best, mine)}`, note, marks: [...threat, ...bestArrow], queen: mine && why?.threat?.captured === 'q' }
}
