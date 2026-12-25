/**
 * De getallen van de dagelijkse training, bij elkaar zodat je ze makkelijk kunt aanpassen.
 * Voordeel staat in honderdsten van een pion: 300 is +3.
 */
export const PUZZLES_PER_DAY = 5

/** Een geleerde openingslijn en een gehaalde stelling komen terug na zoveel dagen. Daarna ken je ze. */
export const REPEAT_DAYS = [1, 3, 7, 14]

/** Maak het af: een eigen gewonnen stelling uitspelen. */
export const FINISH = {
  /** Zo groot moet je voordeel aan het begin zijn. */
  start: 300,
  /** Mat in zoveel zetten of minder is te makkelijk. */
  skipMate: 2,
  /** Gehaald na zoveel eigen zetten, als je dan nog minstens `hold` voorstaat. */
  moves: 15,
  hold: 500,
  /** Daaronder is het voordeel weggegeven. */
  lost: 100,
  /** Zoveel beurten per partij controleren we vooraf op volle sterkte. */
  tries: 3,
  /** Bij nieuwe stellingen gaat dit tempo voor; de rest komt daarna. */
  tempos: ['rapid', 'blitz', 'bullet'],
}

/** Mijn set: een vaste groep eigen fouten die je een paar keer herhaalt. */
export const SET = {
  size: 20,
  /** Met minder geschikte fouten is er geen set. */
  min: 5,
  perDay: 5,
  rounds: 4,
  /** Fouten met minder dan dit deel van de starttijd over zijn meestal haast. */
  clock: 0.1,
  /** Winstkans vooraf (0-100) waaronder de stelling al verloren was. */
  minWin: 20,
  perGame: 2,
  /** Een idee dat minstens zo vaak voorkomt, telt zoveel procentpunt zwaarder. */
  themeFrom: 3,
  themeBonus: 10,
}
