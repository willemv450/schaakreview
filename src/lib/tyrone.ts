import type { Label } from './analysis'
import { tr, type Text } from './i18n'

/** Coach Tyrone: zijn gezicht en zijn vaste uitspraken. De schaakuitleg zelf komt nooit uit dit bestand. */

export const MOODS = ['happy', 'cheering', 'amazed', 'shocked', 'thinking', 'disappointed', 'laughing', 'proud', 'wink'] as const
export type Mood = (typeof MOODS)[number]
export type Moment = 'good' | 'brilliant' | 'solved' | 'mate' | 'wrong' | 'mistake' | 'blunder' | 'queenLost' | 'hint'

export const MOOD: Record<Moment, Mood> = {
  good: 'happy', brilliant: 'amazed', solved: 'cheering', mate: 'laughing', wrong: 'disappointed', mistake: 'disappointed', blunder: 'shocked', queenLost: 'shocked', hint: 'wink',
}

/** Zijn gezicht bij een zet in de review. `matedYou`: je tegenstander zette je net mat. */
export function reviewMood(label: Label, mine: boolean, moment: Moment | null, matedYou: boolean): Mood {
  if (matedYou) return 'disappointed'
  if (mine && label === 'great' && moment === 'good') return 'proud'
  if (moment) return MOOD[moment]
  if (mine) return label === 'good' ? 'happy' : 'thinking'
  return ['brilliant', 'blunder', 'mistake', 'miss'].includes(label) ? 'amazed' : 'thinking'
}

/** Vriendelijk en kort. Nooit gemeen, geen accenten en geen grappen over wie iemand is. */
export const SAYINGS: Record<Moment, Text[]> = {
  good: [['Easy money!', 'Makkelijk verdiend!'], ['Clean.', 'Netjes.'], ['Textbook stuff.', 'Zo hoort het in het boekje.'], ['Smooth.', 'Soepel.']],
  brilliant: [['Okay, that was cold.', 'Oké, dat was ijskoud.'], ['Did you just do that?', 'Deed je dat nou echt?']],
  solved: [['Nailed it.', 'Raak.'], ['Puzzle? What puzzle?', 'Puzzel? Welke puzzel?'], ['Too easy for you.', 'Te makkelijk voor jou.']],
  mate: [['Lights out.', 'Licht uit.'], ['Game over, no extra lives.', 'Einde verhaal, geen extra levens.']],
  wrong: [['Close, but no cookie.', 'Bijna, maar geen koekje.'], ['Nope. Shake it off and look again.', 'Mis. Even schudden en opnieuw kijken.'], ['Plot twist: that doesn’t work.', 'Plotwending: dat werkt niet.']],
  mistake: [['That one hurts a little.', 'Die doet een beetje pijn.'], ['We’ve all been there.', 'Dat hebben we allemaal weleens.']],
  blunder: [['Bro… what was that?', 'Bro… wat was dat?'], ['Oof.', 'Au.'], ['Let’s pretend that didn’t happen.', 'We doen alsof dat niet gebeurd is.']],
  queenLost: [['Your queen just went on holiday.', 'Je dame is net op vakantie gegaan.'], ['Queen gone. Sad times.', 'Dame weg. Droevige tijden.']],
  hint: [['Psst… you’ve got this.', 'Psst… dit kun jij.'], ['Take your time.', 'Neem de tijd.']],
}

let jokes = true
/** Staat uit als je in Settings de grapjes uitzet. Dan zegt Tyrone alleen nog de zakelijke uitleg. */
export const setJokes = (on: boolean) => { jokes = on }
export const jokesOn = () => jokes

/** Getal uit een tekst, zodat dezelfde puzzel of zet altijd dezelfde keuze geeft. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** Bij gewone momenten niet elke keer een grap: dan wordt het irritant. */
const ALWAYS: Moment[] = ['blunder', 'queenLost', 'mate', 'brilliant', 'solved']

/**
 * Kiest een uitspraak. Hetzelfde `seed` geeft dezelfde uitspraak (het scherm tekent vaak opnieuw);
 * twee keer achter elkaar dezelfde uitspraak komt niet voor. Met grapjes uit: altijd null.
 */
export function createPicker() {
  const chosen = new Map<string, Text | null>()
  let last: Text | null = null
  return (moment: Moment, seed: string): string | null => {
    if (!jokes) return null
    const key = `${moment}|${seed}`
    if (!chosen.has(key)) {
      const h = hash(key)
      const list = SAYINGS[moment]
      let pick: Text | null = ALWAYS.includes(moment) || h % 2 === 0 ? list[(h >>> 2) % list.length] : null
      if (pick && pick === last) pick = list[(list.indexOf(pick) + 1) % list.length]
      if (pick) last = pick
      chosen.set(key, pick)
    }
    const pick = chosen.get(key)
    return pick ? tr(pick) : null
  }
}

/** Eén gedeelde keuze voor de hele site, zodat Tyrone zich ook tussen puzzels niet herhaalt. */
export const saying = createPicker()
