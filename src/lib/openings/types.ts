import type { Color } from '../analysis'
import type { Text } from '../i18n'

/** Zetten met uitleg tussen accolades, achter de zet waar die bij hoort: {English | Nederlands}. Eindigt altijd met jouw zet. */
export interface Line {
  name: Text
  moves: string
  /** Je geeft bewust iets weg. De uitleg zegt dat erbij en de keuring staat iets meer verlies toe. */
  gambit?: boolean
}

/** Een valkuil: de tegenstander gaat de fout in, of jij moet juist `wrong` vermijden op je laatste zet. */
export interface Trap extends Line { wrong?: string }

export interface Opening {
  id: string
  name: Text
  side: Color
  idea: Text
  /** Herkent deze opening in de namen die chess.com gebruikt. */
  match: RegExp
  /** Herkent deze opening aan de eerste zetten. Nodig waar de naam van chess.com te grof is. */
  first?: RegExp
  /** Naam van de puzzelreeks op Lichess. 'opening' is een gemengde reeks. */
  puzzles: string
  /** Waar je na de opening op let. */
  plans: Text[]
  /** Nieuwe varianten alleen achteraan toevoegen: de voortgang onthoudt het nummer. */
  lines: Line[]
  traps: Trap[]
  /** Drie vragen: "0:Bc4" is de zet Bc4 uit variant 0, "v0:Nxf7" komt uit valkuil 0. */
  quiz: [string, string, string]
}
