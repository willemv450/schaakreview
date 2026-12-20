import type { Game } from '../chesscom'
import type { Text } from '../i18n'

/** Namen van chess.com. Die komen uit een webadres, dus zonder leestekens: "Kings Pawn Opening". Opgeslagen blijft de ruwe naam; deze tabel maakt hem netjes bij het tonen. */
const WORDS: [RegExp, string][] = [
  [/ with \d.*$/, ''],
  [/\bPetrovs Defense\b/g, 'Petroff Defence'], [/\bDefense\b/g, 'Defence'], [/\bCenter\b/g, 'Centre'],
  [/\b(King|Queen|Bishop|Alekhine|Bird)s\b/g, '$1’s'], [/\bVan t\b/g, 'Van ’t'],
  [/\bReti\b/g, 'Réti'], [/\bGrunfeld\b/g, 'Grünfeld'], [/\bKotrc\b/g, 'Kotrč'],
  [/\b(Caro) (Kann)\b/g, '$1-$2'], [/\b(Nimzo|Anglo) (Indian|Scandinavian)\b/g, '$1-$2'], [/\b(Nimzowitsch) (Larsen)\b/g, '$1-$2'], [/\b(Mieses) (Kotrč)/g, '$1-$2'],
  [/\b(Blackmar) (Diemer)\b/g, '$1-$2'], [/\b(Botvinnik) (Carls)\b/g, '$1-$2'], [/\b(Staunton) (Cochrane)\b/g, '$1-$2'], [/\b(Paulsen) (Berger)\b/g, '$1-$2'],
  [/^Ruy Lopez Opening\b/, 'Ruy Lopez'],
]
/** Het eerste deel is de opening zelf, de rest de variant. */
const BASE = /^(Ruy Lopez|.+? (?:Gambit (?:Accepted|Declined)|Opening|Defence|Game|Gambit(?! Accepted| Declined)|System|Attack)) (.+)$/

export function prettyOpening(raw: string): string {
  return WORDS.reduce((s, [from, to]) => s.replace(from, to), raw).trim().replace(BASE, '$1: $2').replace(/^Giuoco Piano Game/, 'Giuoco Piano')
}

/**
 * Openingen met alle varianten die eronder vallen. De eerste die past telt, dus elke partij hoort bij precies één opening.
 * Heeft een opening een eigen les, dan is de naam die van de les.
 */
const FAMILIES: [id: string, name: Text, match: RegExp][] = [
  ['petroff', ['Petroff Defence', 'Petroff'], /^Petrov/],
  ['caro-kann', ['Caro-Kann', 'Caro-Kann'], /^Caro Kann/],
  ['french', ['French Defence', 'Franse verdediging'], /^French/],
  ['sicilian', ['Sicilian Defence', 'Siciliaans'], /^((Closed|Old) )?Sicilian/],
  ['scandinavian', ['Scandinavian Defence', 'Scandinavisch'], /^Scandinavian/],
  ['philidor', ['Philidor Defence', 'Philidor-verdediging'], /^Philidor/],
  ['englund', ['Englund Gambit', 'Englund-gambiet'], /^Englund/],
  ['early-queen', ['Early queen attack', 'Vroege dame-aanval'], /Wayward|Scholar/],
  ['vienna', ['Vienna Game', 'Weense partij'], /^Vienna/],
  ['bishops', ['Bishop’s Opening', 'Loperopening'], /^Bishops Opening/],
  ['italian', ['Italian Game', 'Italiaanse opening'], /Italian|Giuoco|Two Knights Defense/],
  ['scotch', ['Scotch Game', 'Schotse partij'], /Scotch/],
  ['ruy-lopez', ['Ruy Lopez', 'Spaans'], /^Ruy Lopez/],
  ['four-knights', ['Four Knights Game', 'Vierpaardenspel'], /^Four Knights/],
  ['london', ['London System', 'Londensysteem'], /London/],
  ['slav', ['Slav Defence', 'Slavisch'], /^(Semi )?Slav/],
  ['queens-gambit-accepted', ['Queen’s Gambit Accepted', 'Damegambiet aangenomen'], /^Queens Gambit Accepted/],
  ['queens-gambit-declined', ['Queen’s Gambit Declined', 'Damegambiet geweigerd'], /^Queens Gambit/],
  ['kings-indian', ['King’s Indian', 'Konings-Indisch'], /^Kings Indian Defense/],
  ['indian', ['Indian Game', 'Indisch'], /^Indian Game/],
  ['nimzo-indian', ['Nimzo-Indian Defence', 'Nimzo-Indisch'], /^Nimzo Indian/],
  ['queens-pawn', ['Queen’s Pawn Opening', 'Damepionopening'], /^Queens Pawn/],
  ['kings-gambit', ['King’s Gambit', 'Koningsgambiet'], /^Kings Gambit/],
  ['kings-pawn', ['King’s Pawn Opening', 'Koningspionopening'], /^Kings Pawn/],
  ['alekhine', ['Alekhine’s Defence', 'Aljechin-verdediging'], /^Alekhine/],
  ['nimzowitsch', ['Nimzowitsch Defence', 'Nimzowitsch-verdediging'], /^Nimzowitsch Defense/],
  ['nimzowitsch-larsen', ['Nimzowitsch-Larsen Attack', 'Nimzowitsch-Larsen-aanval'], /^Nimzowitsch Larsen/],
  ['pirc', ['Pirc Defence', 'Pirc-verdediging'], /^Pirc/],
  ['modern', ['Modern Defence', 'Moderne verdediging'], /^Modern Defense/],
  ['dutch', ['Dutch Defence', 'Hollands'], /^Dutch/],
  ['english', ['English Opening', 'Engels'], /^English Opening/],
  ['reti', ['Réti Opening', 'Réti-opening'], /^Reti/],
]

/** Alleen bij deze algemene namen beslissen de eerste zetten. Anders gaat de naam van chess.com voor. */
const VAGUE = /^(Kings|Queens) Pawn|^Kings Knight|^Indian Game/
const MOVES: [id: string, first: RegExp][] = [
  ['early-queen', /^e4 e5 Q/], ['petroff', /^e4 e5 Nf3 Nf6/], ['philidor', /^e4 e5 Nf3 d6/], ['ruy-lopez', /^e4 e5 Nf3 Nc6 Bb5/], ['italian', /^e4 e5 Nf3 Nc6 Bc4/],
  ['scandinavian', /^e4 d5/], ['french', /^e4 e6/], ['englund', /^d4 e5/], ['slav', /^d4 d5 c4 c6/], ['london', /^d4 \S+ (Nf3 \S+ )?Bf4/],
]

export const firstMoves = (pgn: string) => pgn.slice(pgn.lastIndexOf('\n\n') + 2).slice(0, 400).replace(/\{[^}]*\}?/g, '').replace(/\d+\.+/g, '').replace(/[+#]/g, '').trim().replace(/\s+/g, ' ')

/** Zonder naam van chess.com. "Onbekende opening" schrijft de site zelf, "Undefined" komt soms letterlijk van chess.com. */
export const isUnknown = (opening: string) => !opening || opening === 'Onbekende opening' || opening === 'Undefined'

/** De opening waar een partij bij telt, in de lessen én in Insights. Null als chess.com geen naam geeft. */
export function familyOf(g: Pick<Game, 'opening' | 'pgn'>): string | null {
  if (isUnknown(g.opening)) return null
  if (VAGUE.test(g.opening)) {
    const moves = firstMoves(g.pgn), found = MOVES.find(([, first]) => first.test(moves))
    if (found) return found[0]
  }
  // Een opening buiten de tabel telt onder zijn eigen naam, zonder variant.
  return FAMILIES.find(([, , match]) => match.test(g.opening))?.[0] ?? prettyOpening(g.opening).split(':')[0]
}
export const familyName = (id: string): Text => FAMILIES.find(([f]) => f === id)?.[1] ?? [id, id]

export interface Variant { name: string; games: number }
/** Welke varianten er in een rij partijen zitten, de meest gespeelde eerst. */
export function variantsOf(games: Pick<Game, 'opening'>[]): Variant[] {
  const n = new Map<string, number>()
  for (const g of games) { const name = prettyOpening(g.opening); n.set(name, (n.get(name) ?? 0) + 1) }
  return [...n].map(([name, games]) => ({ name, games })).sort((a, b) => b.games - a.games || a.name.localeCompare(b.name))
}
