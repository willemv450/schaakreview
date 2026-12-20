import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'
import { winFor, type Color, type PositionEval, type Score } from './analysis'
import { PIECE, prettySan } from './explain'
import { locale, t, tr, type Text } from './i18n'
import { applyUci } from './review'
import { captureGain, isSacrifice, VALUE } from './tactics'

/** Uitleg bij puzzelzetten. Alleen wat uit de stelling, de oplossing of Stockfish volgt: geen verzonnen redenen. */

const NAME: Record<PieceSymbol, [one: Text, more: Text]> = {
  q: [['queen', 'dame'], ['queens', 'dames']], r: [['rook', 'toren'], ['rooks', 'torens']], b: [['bishop', 'loper'], ['bishops', 'lopers']],
  n: [['knight', 'paard'], ['knights', 'paarden']], p: [['pawn', 'pion'], ['pawns', 'pionnen']], k: [['king', 'koning'], ['kings', 'koningen']],
}
const NUMBER: Text[] = [['a', 'een'], ['two', 'twee'], ['three', 'drie'], ['four', 'vier'], ['five', 'vijf']]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const the = (p: PieceSymbol) => tr(PIECE[p])

/** "a queen, a rook and two pawns" / "een dame, een toren en twee pionnen" */
export function pieces(list: PieceSymbol[]): string {
  const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p']
  const parts = order.map((p) => [p, list.filter((x) => x === p).length] as const).filter(([, n]) => n).map(([p, n]) => {
    const count = NUMBER[n - 1] ? tr(NUMBER[n - 1]) : String(n)
    return `${count} ${tr(NAME[p][n === 1 ? 0 : 1])}`
  })
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${t('and', 'en')} ${parts.at(-1)}`
}

/** Zetten uit een variant uitvoeren; stopt bij een zet die niet kan. */
export function playLine(fen: string, line: string[]): Move[] {
  const out: Move[] = []
  for (const uci of line) {
    try { out.push(applyUci(out.at(-1)?.after ?? fen, uci)) } catch { break }
  }
  return out
}

/** Na de laatste slagzet: verstandig terug- en doorslaan op hetzelfde veld, zoals tactics.ts rekent. */
function settle(fen: string, square: Square): Move[] {
  const out: Move[] = []
  for (let f = fen, i = 0; i < 6; i++) {
    const captures = new Chess(f).moves({ verbose: true }).filter((m) => m.to === square && m.captured)
    if (!captures.length) break
    const cheapest = captures.reduce((a, b) => (VALUE[b.piece] < VALUE[a.piece] ? b : a))
    if (captureGain(cheapest) <= 0) break
    out.push(cheapest)
    f = cheapest.after
  }
  return out
}

export interface Balance { won: PieceSymbol[]; lost: PieceSymbol[]; value: number }

/** Wat de speler aan zet in deze variant wint en verliest; gelijke stukken vallen tegen elkaar weg. */
export function balance(fen: string, line: string[]): Balance {
  const moves = playLine(fen, line)
  const last = moves.at(-1)
  if (last?.captured) moves.push(...settle(last.after, last.to))
  const me = new Chess(fen).turn()
  const won: PieceSymbol[] = [], lost: PieceSymbol[] = []
  let value = 0
  for (const m of moves) {
    const sign = m.color === me ? 1 : -1
    if (m.captured) { (sign > 0 ? won : lost).push(m.captured); value += sign * VALUE[m.captured] }
    if (m.promotion) value += sign * (VALUE[m.promotion] - 1)
  }
  for (const p of new Set(won)) {
    while (won.includes(p) && lost.includes(p)) { won.splice(won.indexOf(p), 1); lost.splice(lost.indexOf(p), 1) }
  }
  return { won, lost, value }
}

/** Slagzetten met winst die de speler van `m` zou hebben als hij na `m` nog eens mocht. */
function winningCaptures(m: Move): Move[] {
  const f = m.after.split(' ')
  f[1] = f[1] === 'w' ? 'b' : 'w'
  f[3] = '-'
  let moves: Move[]
  try { moves = new Chess(f.join(' ')).moves({ verbose: true }) } catch { return [] }
  return moves.filter((x) => x.captured && x.captured !== 'p' && x.captured !== 'k' && captureGain(x) >= 2)
}

/** Stukken die het zojuist verplaatste stuk met winst kan slaan. */
const targets = (m: Move) => winningCaptures(m).filter((x) => x.from === m.to)

/** Een pijl of een gemarkeerd veld op het bord, bij de uitleg. Zonder `to` is het een cirkel. */
export interface Shape { from: Square; to?: Square; color: 'green' | 'red' | 'blue' | 'yellow' }

/** Het soort zet, zodat de kop van het wolkje en de hint het idee in gewone woorden kunnen noemen. */
export type IdeaKind = 'promotion' | 'doubleCheck' | 'discoveredCheck' | 'checkFork' | 'fork' | 'win' | 'discovered' | 'sacrifice' | 'check' | 'threat' | 'capture' | 'escape'
export interface Idea { kind: IdeaKind; text: string; marks: Shape[] }

const kingOf = (fen: string, color: Color): Square | undefined => new Chess(fen).findPiece({ type: 'k', color })[0]

/** Ligt veld `mid` precies op de rechte lijn tussen `a` en `b`? */
function between(a: Square, b: Square, mid: Square): boolean {
  const xy = (sq: Square) => ['abcdefgh'.indexOf(sq[0]), +sq[1]] as const
  const [ax, ay] = xy(a), [bx, by] = xy(b), [mx, my] = xy(mid)
  const dx = Math.sign(bx - ax), dy = Math.sign(by - ay)
  if (!(ax === bx || ay === by || Math.abs(bx - ax) === Math.abs(by - ay))) return false
  for (let x = ax + dx, y = ay + dy; x !== bx || y !== by; x += dx, y += dy) if (x === mx && y === my) return true
  return false
}

/** Een aftrekaanval: het verplaatste stuk stond op de lijn van een ander stuk, dat nu iets met winst kan slaan. */
function discovered(m: Move): Move | undefined {
  return winningCaptures(m).find((x) => 'qrb'.includes(x.piece) && x.from !== m.to && between(x.from, x.to, m.from) && !between(x.from, x.to, m.to))
}

/** Wat deze zet doet, in één zin, met wat er op het bord bij hoort; null als er niets duidelijks te zeggen valt. */
export function idea(m: Move): Idea | null {
  const them: Color = m.color === 'w' ? 'b' : 'w'
  const king = kingOf(m.after, them)
  const check = new Chess(m.after).inCheck()
  const hits = targets(m)
  const circle = (from: Square, color: Shape['color'] = 'red'): Shape => ({ from, color })
  const make = (kind: IdeaKind, text: string, marks: Shape[] = []): Idea => ({ kind, text, marks })
  const kingMark = check && king ? [circle(king)] : []
  const hitMarks = hits.map((h) => circle(h.to))
  const r = what(m, check, hits)
  if (!r) return null
  if (check && king && !m.promotion) {
    const checkers = new Chess(m.after).attackers(king, m.color)
    const others = checkers.filter((s) => s !== m.to)
    if (checkers.length >= 2) return make('doubleCheck', t(`Double check: two pieces give check at once, so only ${the('k')} can move.`, `Dubbelschaak: twee stukken geven tegelijk schaak, dus alleen ${the('k')} kan nog zetten.`), [circle(king), ...checkers.map((s) => ({ from: s, to: king, color: 'red' as const }))])
    if (others.length) {
      const p = new Chess(m.after).get(others[0])!.type
      const text = hits.length ? t(`Discovered check from ${the(p)} on ${others[0]}, and ${the(m.piece)} attacks ${the(hits[0].captured!)} on ${hits[0].to}.`, `Aftrekschaak van ${the(p)} op ${others[0]}, en ${the(m.piece)} valt ${the(hits[0].captured!)} op ${hits[0].to} aan.`)
        : t(`Discovered check: ${the(p)} on ${others[0]} now gives check.`, `Aftrekschaak: ${the(p)} op ${others[0]} geeft nu schaak.`)
      return make('discoveredCheck', text, [{ from: others[0], to: king, color: 'red' }, circle(king), ...hitMarks])
    }
  }
  switch (r.kind) {
    case 'promotion': return make(r.kind, r.text, [circle(m.to, 'green')])
    case 'checkFork': case 'check': return make(r.kind, r.text, [...kingMark, ...hitMarks.slice(0, 1)])
    case 'fork': return make(r.kind, r.text, hitMarks.slice(0, 2))
    case 'threat': return make(r.kind, r.text, hitMarks.slice(0, 1))
    case 'discovered': { const o = discovered(m)!; return make(r.kind, r.text, [{ from: o.from, to: o.to, color: 'blue' }, circle(o.to)]) }
    case 'sacrifice': return make(r.kind, r.text, [circle(m.to)])
    default: return make(r.kind, r.text)
  }
}

/** De zin zelf. Volgorde: wat het meest zegt eerst. */
function what(m: Move, check: boolean, hits: Move[]): { kind: IdeaKind; text: string } | null {
  const piece = cap(the(m.piece))
  const say = (kind: IdeaKind, text: string) => ({ kind, text })
  if (m.promotion) return say('promotion', t(`You promote to ${pieces([m.promotion])}.`, `Je promoveert tot ${pieces([m.promotion])}.`))
  if (check && hits.length) return say('checkFork', t(`Check, and ${the(m.piece)} also attacks ${the(hits[0].captured!)} on ${hits[0].to}.`, `Schaak, en ${the(m.piece)} valt ook ${the(hits[0].captured!)} op ${hits[0].to} aan.`))
  if (hits.length >= 2) return say('fork', t(`${piece} attacks ${the(hits[0].captured!)} on ${hits[0].to} and ${the(hits[1].captured!)} on ${hits[1].to} at the same time.`,
    `${piece} valt tegelijk ${the(hits[0].captured!)} op ${hits[0].to} en ${the(hits[1].captured!)} op ${hits[1].to} aan.`))
  if (m.captured && captureGain(m) >= 2) return say('win', t(`You win ${the(m.captured)} on ${m.to}.`, `Je wint ${the(m.captured)} op ${m.to}.`))
  const opened = discovered(m)
  if (opened) return say('discovered', t(`This opens a line: ${the(opened.piece)} on ${opened.from} now attacks ${the(opened.captured!)} on ${opened.to}.`,
    `Dit opent een lijn: ${the(opened.piece)} op ${opened.from} valt nu ${the(opened.captured!)} op ${opened.to} aan.`))
  // Uit schaak stappen is geen keuze om iets weg te geven.
  const escaping = new Chess(m.before).inCheck()
  if (!escaping && isSacrifice(m)) return say('sacrifice', t('You give up material on purpose.', 'Je geeft bewust materiaal weg.'))
  if (check) return say('check', t('A check: your opponent has to deal with that first.', 'Een schaak: je tegenstander moet daar eerst op reageren.'))
  if (hits.length) return say('threat', t(`${piece} attacks ${the(hits[0].captured!)} on ${hits[0].to}.`, `${piece} valt ${the(hits[0].captured!)} op ${hits[0].to} aan.`))
  if (m.captured) return say('capture', t(`You take ${the(m.captured)} on ${m.to}.`, `Je slaat ${the(m.captured)} op ${m.to}.`))
  if (escaping) return say('escape', t('This gets you out of check.', 'Hiermee kom je uit het schaak.'))
  return null
}

export interface Reason { what: string | null; outcome: string | null; kind?: IdeaKind | 'mate'; mateIn?: number; marks?: Shape[] }

/**
 * Waarom de eerste zet van `line` goed is. `line` is de rest van de oplossing (of een variant van Stockfish):
 * jouw zet, het antwoord, jouw zet...
 */
export function goodReason(fen: string, line: string[]): Reason {
  const moves = playLine(fen, line)
  const m = moves[0]
  if (!m) return { what: null, outcome: null }
  const arrow: Shape = { from: m.from, to: m.to, color: 'green' }
  const king = kingOf(m.after, m.color === 'w' ? 'b' : 'w')
  if (new Chess(m.after).isCheckmate()) return { what: null, outcome: t('Checkmate!', 'Schaakmat!'), kind: 'mate', mateIn: 1, marks: [arrow, ...(king ? [{ from: king, color: 'red' as const }] : [])] }
  const found = idea(m)
  const does = found?.text ?? null
  const marks = [arrow, ...(found?.marks ?? [])]
  const end = moves.at(-1)!
  if (end.color === m.color && new Chess(end.after).isCheckmate()) {
    const n = Math.ceil(moves.length / 2)
    return { what: does, outcome: t(`This forces mate in ${n}.`, `Dit dwingt mat af in ${n}.`), kind: 'mate', mateIn: n, marks }
  }
  const b = balance(fen, line)
  const repeats = moves.length === 1 && b.lost.length === 0 && b.won.length === 1 && b.won[0] === m.captured && does?.includes(m.to)
  if (b.value < 2 || !b.won.length || repeats) return { what: does, outcome: null, kind: found?.kind, marks }
  const outcome = b.lost.length ? t(`In the end you win ${pieces(b.won)} for ${pieces(b.lost)}.`, `Uiteindelijk win je ${pieces(b.won)} voor ${pieces(b.lost)}.`)
    : t(`In the end you win ${pieces(b.won)}.`, `Uiteindelijk win je ${pieces(b.won)}.`)
  return { what: does, outcome, kind: found?.kind, marks }
}

/** Waarom de tegenstander in de oplossing zo antwoordt. */
export function replyReason(fen: string, uci: string, previous?: Move): string {
  const chess = new Chess(fen)
  const m = applyUci(fen, uci)
  if (chess.inCheck() && chess.moves().length === 1) return t('Forced: the only legal move.', 'Gedwongen: de enige legale zet.')
  if (m.captured && previous?.captured && previous.to === m.to) return t(`Takes back on ${m.to}.`, `Slaat terug op ${m.to}.`)
  if (m.captured) return t(`Takes ${the(m.captured)} on ${m.to}.`, `Slaat ${the(m.captured)} op ${m.to}.`)
  if (chess.inCheck()) return t('Gets out of check.', 'Gaat uit het schaak.')
  return t('The strongest defence.', 'De sterkste verdediging.')
}

/** Stockfish-oordeel vanuit jouw kant: +1.2, of wie mat geeft. */
export function evalText(s: Score, me: Color): string {
  if (s.kind === 'mate') {
    const n = Math.abs(s.value)
    const mine = s.winner ? s.winner === me : (s.value > 0) === (me === 'w')
    if (!n) return mine ? t('checkmate', 'schaakmat') : t('checkmate against you', 'schaakmat tegen jou')
    return mine ? t(`you mate in ${n}`, `jij geeft mat in ${n}`) : t(`your opponent mates in ${n}`, `je tegenstander geeft mat in ${n}`)
  }
  const pawns = (s.value * (me === 'w' ? 1 : -1)) / 100
  return new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'exceptZero' }).format(pawns)
}

/** `queen`: de tegenstander wint je dame. Dan mag Tyrone daar iets van zeggen. */
export interface WrongExplanation { reply?: { uci: string; fen: string }; text: string; marks?: Shape[]; queen?: boolean; mate?: boolean }

/**
 * Uitleg bij een foute zet: het sterkste antwoord van de tegenstander en wat Stockfish ervan vindt.
 * Noemt de oplossing niet. `before` is het oordeel over de stelling vóór de zet, als dat bekend is.
 */
export function wrongReason(fen: string, uci: string, after: PositionEval, before?: PositionEval): WrongExplanation {
  const played = applyUci(fen, uci)
  const me = played.color
  const best = after.lines[0]
  if (!best) return { text: new Chess(played.after).isStalemate() ? t('That is stalemate: the game ends in a draw.', 'Dat is pat: de partij eindigt in remise.') : t('That ends the game in a draw.', 'Daarmee eindigt de partij in remise.') }
  const answer = applyUci(played.after, best.uci)
  const san = prettySan(answer.san)
  const sentences: string[] = []
  let queen = false
  const mate = after.score.kind === 'mate' && (after.score.value > 0) !== (me === 'w') ? Math.abs(after.score.value) : 0
  if (new Chess(answer.after).isCheckmate()) sentences.push(t(`Your opponent answers ${san}: checkmate.`, `Je tegenstander antwoordt ${san}: schaakmat.`))
  else if (mate) sentences.push(t(`Your opponent can now force mate in ${mate}, starting with ${san}.`, `Je tegenstander kan nu mat geven in ${mate}, te beginnen met ${san}.`))
  else {
    const b = balance(played.after, best.pv.slice(0, 4))
    queen = b.value >= 2 && b.won.includes('q')
    if (b.value >= 2 && b.won.length) sentences.push(b.lost.length
      ? t(`Your opponent answers ${san} and wins ${pieces(b.won)} for ${pieces(b.lost)}.`, `Je tegenstander antwoordt ${san} en wint ${pieces(b.won)} voor ${pieces(b.lost)}.`)
      : t(`Your opponent answers ${san} and wins ${pieces(b.won)}.`, `Je tegenstander antwoordt ${san} en wint ${pieces(b.won)}.`))
    else sentences.push(t(`Your opponent’s best answer is ${san}.`, `Het beste antwoord van je tegenstander is ${san}.`))
  }
  const now = evalText(after.score, me)
  if (mate && before) sentences.push(t(`Before this move Stockfish rated the position at ${evalText(before.score, me)} for you.`, `Vóór deze zet gaf Stockfish ${evalText(before.score, me)} voor jou.`))
  else if (mate) { /* het mat staat al in de eerste zin */ }
  else if (!before) sentences.push(t(`Stockfish, from your side: ${now}.`, `Stockfish, vanuit jou gezien: ${now}.`))
  else if (winFor(before.score, me) - winFor(after.score, me) < 4) {
    sentences.push(t(`Stockfish rates your move almost as strong (${now} instead of ${evalText(before.score, me)}), but this puzzle asks for a different move.`,
      `Stockfish vindt jouw zet bijna even sterk (${now} in plaats van ${evalText(before.score, me)}), maar deze puzzel vraagt een andere zet.`))
  } else sentences.push(t(`Stockfish, from your side: ${evalText(before.score, me)} before this move, ${now} after it.`, `Stockfish, vanuit jou gezien: ${evalText(before.score, me)} vóór deze zet, ${now} erna.`))
  const marks: Shape[] = [{ from: answer.from, to: answer.to, color: 'red' }]
  if (answer.captured) marks.push({ from: answer.to, color: 'red' })
  return { reply: { uci: best.uci, fen: answer.after }, text: sentences.join(' '), marks, queen, mate: !!mate || new Chess(answer.after).isCheckmate() }
}

/** "12. ♞︎f3" of "12… ♞︎c6" */
export function moveLabel(fen: string, uci: string): string {
  const [, turn, , , , full] = fen.split(' ')
  return `${full}${turn === 'w' ? '.' : '…'} ${prettySan(applyUci(fen, uci).san)}`
}

export interface Step { label: string; mine: boolean; text: string | null; fen: string; uci: string; marks: Shape[]; kind?: Reason['kind']; mateIn?: number
  /** Zegt de uitleg al wat de zet oplevert? Zo niet, dan hoort het oordeel van Stockfish erbij (`note`). */
  proven?: boolean; note?: string }

/** De hele oplossing met uitleg per zet. Zonder duidelijke reden blijft `text` leeg: dan vult Stockfish het aan. */
export function solutionSteps(fen: string, solution: string[]): Step[] {
  const moves = playLine(fen, solution)
  return moves.map((m, i) => {
    const before = i ? moves[i - 1].after : fen
    const uci = solution[i]
    if (i % 2) return { label: moveLabel(before, uci), mine: false, text: replyReason(before, uci, moves[i - 1]), fen: before, uci, marks: [{ from: m.from, to: m.to, color: 'red' }] }
    const r = goodReason(before, solution.slice(i))
    return { label: moveLabel(before, uci), mine: true, text: [r.what, r.outcome].filter(Boolean).join(' ') || null, fen: before, uci, marks: r.marks ?? [], kind: r.kind, mateIn: r.mateIn, proven: !!r.outcome || (i === solution.length - 1 && balance(before, [uci]).value >= 1) }
  })
}

/** Waarom de oplossing werkt: wat de eerste zet doet en wat het oplevert. Null zolang er geen uitleg is. */
export function keyReason(steps: Step[]): string | null {
  const first = steps[0]
  if (!first?.text) return null
  return steps.length > 1 ? `${prettySan(applyUci(first.fen, first.uci).san)}: ${first.text}` : first.text
}

/** Zonder tactische reden: het oordeel van Stockfish en de beste variant. */
export function engineNote(fenAfter: string, e: PositionEval, me: Color): string {
  const line = playLine(fenAfter, e.lines[0]?.pv.slice(0, 6) ?? []).map((m) => prettySan(m.san)).join(' ')
  const score = evalText(e.score, me)
  return line ? t(`Stockfish, from your side: ${score} after this move. Main line: ${line}.`, `Stockfish, vanuit jou gezien: ${score} na deze zet. Beste variant: ${line}.`)
    : t(`Stockfish, from your side: ${score} after this move.`, `Stockfish, vanuit jou gezien: ${score} na deze zet.`)
}

/** Bij een eigen fout: de zet uit de partij naast de betere zet. */
export function compareMistake(fen: string, best: string, played: string, evals: { before: PositionEval; afterBest: PositionEval; afterPlayed: PositionEval }) {
  const me = new Chess(fen).turn()
  const bestMove = applyUci(fen, best)
  const pv = evals.afterBest.lines[0]?.pv ?? []
  const r = goodReason(fen, [best, ...pv.slice(0, 6)])
  const forced = evals.afterBest.score.kind === 'mate' && (evals.afterBest.score.value > 0) === (me === 'w') && !r.outcome
  const reason = [r.what, r.outcome ?? (forced ? t('This leads to a forced mate.', 'Dit leidt tot een gedwongen mat.') : null)].filter(Boolean).join(' ')
  // Het Stockfish-oordeel komt als los label, zodat het wolkje bij twee zinnen blijft.
  const better = reason || engineNote(bestMove.after, evals.afterBest, me)
  const wrong = wrongReason(fen, played, evals.afterPlayed, evals.before)
  return {
    better: { label: moveLabel(fen, best), text: better, note: reason ? evalText(evals.afterBest.score, me) : undefined, marks: [{ from: bestMove.from, to: bestMove.to, color: 'green' as const }, ...(r.marks ?? []).slice(1)] },
    played: { label: moveLabel(fen, played), text: wrong.text, marks: wrong.marks ?? [], queen: wrong.queen },
  }
}

