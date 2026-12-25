/**
 * Adressen van de site. Ze zijn Engels; de oude Nederlandse blijven werken en worden doorgestuurd.
 * De voortgang staat opgeslagen onder de oude namen van openingen en eindspelen. Die veranderen dus niet: alleen het adres krijgt een Engelse naam.
 */
const OPENING: Record<string, string> = {
  italiaans: 'italian', weens: 'vienna', londen: 'london', damegambiet: 'queens-gambit', schots: 'scotch', spaans: 'ruy-lopez',
  'tegen-petroff': 'against-petroff', 'tegen-scandinavisch': 'against-scandinavian', 'tegen-frans': 'against-french', 'tegen-philidor': 'against-philidor', 'tegen-englund': 'against-englund',
  carokann: 'caro-kann', 'carokann-zij': 'caro-kann-sidelines', 'vroege-dame': 'early-queen', frans: 'french', siciliaans: 'sicilian',
  geweigerd: 'queens-gambit-declined', slavisch: 'slav', koningsindisch: 'kings-indian',
}
const ENDGAME: Record<string, string> = {
  'twee-torens': 'two-rooks', dame: 'queen', toren: 'rook', 'koning-voorop': 'king-in-front', wedloop: 'race', oppositie: 'opposition', 'dame-pion': 'queen-against-pawn', 'remise-pion': 'draw-against-pawn',
}
const PAGE: Record<string, string> = { partijen: 'games', partij: 'game', puzzels: 'puzzles', lessen: 'lessons', instellingen: 'settings' }
/** Het tweede deel van het adres, per pagina. */
const PART: Record<string, Record<string, string>> = {
  puzzles: { fouten: 'mistakes', lichess: 'level' }, lessons: { puzzels: 'puzzles' }, training: { vandaag: 'today', middenspel: 'middlegame', eindspel: 'endgame', openingen: 'openings' },
}

const english = (map: Record<string, string> | undefined, key: string) => (map && Object.hasOwn(map, key) ? map[key] : key)
const original = (map: Record<string, string>, slug: string) => Object.keys(map).find((k) => map[k] === slug) ?? slug

/** Het Engelse adres bij een oud adres. Een adres dat al Engels of onbekend is, blijft zoals het is. */
export function modernHash(hash: string): string {
  if (!hash.startsWith('#/')) return hash
  const [first, second, third, ...rest] = hash.slice(2).split('/')
  // De lessen stonden ooit onder Training.
  if (first === 'training' && (second === 'lessen' || second === 'lessons')) return modernHash(`#/${['lessons', third, ...rest].filter((x) => x !== undefined).join('/')}`)
  const page = english(PAGE, first), part = second === undefined ? second : english(PART[page], second)
  let item = third
  if (item !== undefined && page === 'training' && part === 'openings') item = item.replace(/^(?:(quiz|puzzels|puzzles)-)?(.*)$/, (_, kind, id) => `${kind ? (kind === 'quiz' ? 'quiz-' : 'puzzles-') : ''}${english(OPENING, id)}`)
  else if (item !== undefined && page === 'training' && part === 'endgame') item = english(ENDGAME, item)
  return `#/${[page, part, item, ...rest].filter((x) => x !== undefined).join('/')}`
}

const decode = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

/** De delen van een adres, oud of nieuw, met de vaste namen van openingen en eindspelen zoals de code ze kent. */
export function readHash(hash: string): string[] {
  const [page, part, item, ...rest] = modernHash(hash).replace(/^#\/?/, '').split('/').map(decode)
  const id = item === undefined || page !== 'training' ? item
    : part === 'openings' ? item.replace(/^(quiz-|puzzles-)?(.*)$/, (_, kind = '', slug) => kind + original(OPENING, slug))
    : part === 'endgame' ? original(ENDGAME, item) : item
  return [page, part, id, ...rest].filter((x) => x !== undefined)
}

export const openingHref = (id: string, kind?: 'quiz' | 'puzzles') => `#/training/openings/${kind ? `${kind}-` : ''}${english(OPENING, id)}`
/** Een hele partij tegen de bot: kiezen, en spelen. */
export const BOT_HREF = '#/games/bot'
export const BOT_PLAY_HREF = `${BOT_HREF}/play`
/** Verder spelen tegen Stockfish, vanaf een zet uit je partij of vanaf een stelling in een eindspel. */
export const playGameHref = (id: string, ply: number) => `#/game/${id}/${ply}/play`
export const playEndgameHref = (id: string, fen: string) => `${endgameHref(id)}/play/${encodeURIComponent(fen)}`
/** Eén lijn uit een opening, uit je hoofd. De sleutel is bijvoorbeeld "italiaans:v0". */
export const lineHref = (key: string) => { const [id, item] = key.split(':'); return `${openingHref(id)}/${item}` }
export const endgameHref = (id: string) => `#/training/endgame/${english(ENDGAME, id)}`
