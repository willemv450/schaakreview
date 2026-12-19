import type { Label } from './analysis'
import { tr, type Text } from './i18n'

/** Coach Tyrone: zijn gezicht en zijn vaste uitspraken. De schaakuitleg zelf komt nooit uit dit bestand. */

export const MOODS = ['happy', 'cheering', 'amazed', 'shocked', 'thinking', 'disappointed', 'laughing', 'proud', 'wink'] as const
export type Mood = (typeof MOODS)[number]
export type Moment = 'good' | 'brilliant' | 'solved' | 'mate' | 'wrong' | 'mistake' | 'blunder' | 'queenLost' | 'hint' | 'greeting' | 'bye'

export const MOOD: Record<Moment, Mood> = {
  good: 'happy', brilliant: 'amazed', solved: 'cheering', mate: 'laughing', wrong: 'disappointed', mistake: 'disappointed', blunder: 'shocked', queenLost: 'shocked', hint: 'wink', greeting: 'happy', bye: 'proud',
}

/** Zijn gezicht bij een zet in de review. `matedYou`: je tegenstander zette je net mat. */
export function reviewMood(label: Label, mine: boolean, moment: Moment | null, matedYou: boolean): Mood {
  if (matedYou) return 'disappointed'
  if (mine && label === 'great' && moment === 'good') return 'proud'
  if (moment) return MOOD[moment]
  if (mine) return label === 'good' ? 'happy' : 'thinking'
  return ['brilliant', 'blunder', 'mistake', 'miss'].includes(label) ? 'amazed' : 'thinking'
}

/**
 * Tyrone is van Jamaicaanse afkomst en gebruikt af en toe een echte uitdrukking van daar, gespeld zoals het hoort.
 * De grap gaat altijd over schaken: geen scheldwoorden, geen clichés en geen nagebootst accent.
 */
export const JAMAICAN = {
  // Wah gwaan: hoe gaat het? Mi deh yah: ik ben er. One one coco full basket: spreekwoord, beetje bij beetje kom je er.
  greeting: [['Wah gwaan! Your pieces were already asking for you.', 'Wah gwaan! Je stukken vroegen al naar je.'], ['Mi deh yah. The board is ready, so no excuses.', 'Mi deh yah. Het bord staat klaar, dus geen smoesjes.'], ['One one coco full basket. Step by step, just like a pawn.', 'One one coco full basket. Stap voor stap, net als een pion.']],
  // Likkle more: tot later. Walk good: het ga je goed.
  bye: [['Likkle more! Same board, new day.', 'Likkle more! Zelfde bord, nieuwe dag.'], ['Walk good! Your pieces can have a rest now.', 'Walk good! Je stukken mogen nu uitrusten.']],
  // Irie: goed, fijn. Big up yuhself: je mag trots zijn. Nuff respect: veel respect. Everyting criss: alles prima.
  good: [['Irie. More of that, please.', 'Irie. Doe er nog maar zo een.'], ['Big up yuhself! That was sharp.', 'Big up yuhself! Die was scherp.']],
  brilliant: [['Nuff respect! Even the engine sat up straight.', 'Nuff respect! Zelfs de engine ging rechtop zitten.']],
  solved: [['Everyting criss! The next puzzle is getting nervous.', 'Everyting criss! De volgende puzzel wordt al zenuwachtig.']],
  mate: [['Walk good, king. Not that there is anywhere left to walk.', 'Walk good, koning. Al kun je nergens meer heen.']],
  // Nuh worry: maak je geen zorgen. Cho: ach, verdorie (netjes). Bwoy: jongen toch.
  wrong: [['Nuh worry. Wrong moves are free in here.', 'Nuh worry. Foute zetten zijn hier gratis.']],
  mistake: [['Cho! And that square looked so friendly.', 'Cho! En dat veld zag er zo vriendelijk uit.']],
  blunder: [['Bwoy… even the pawns looked away.', 'Bwoy… zelfs de pionnen keken even weg.'], ['Bwoy… that one is not going in the family album.', 'Bwoy… die komt niet in het familiealbum.']],
  queenLost: [['Likkle more, queen. We will miss you.', 'Likkle more, dame. We gaan je missen.']],
  // Mi soon come: ik kom er zo aan. Tek time: rustig aan.
  hint: [['Mi soon come with the answer, but you go first.', 'Mi soon come met het antwoord, maar jij mag eerst.'], ['Tek time. The clock is not looking.', 'Tek time. De klok kijkt even niet.']],
} satisfies Record<Moment, Text[]>

/** Vriendelijk en kort, nooit gemeen. */
export const SAYINGS: Record<Moment, Text[]> = {
  greeting: [...JAMAICAN.greeting, ['There you are. Let’s play.', 'Daar ben je. We gaan beginnen.'], ['Back for more? I like it.', 'Alweer terug? Dat zie ik graag.']],
  bye: [...JAMAICAN.bye, ['Good work. Now go and win something.', 'Goed gewerkt. Ga nu maar iets winnen.'], ['That’s it for today. High five.', 'Dat was het voor vandaag. High five.']],
  good: [...JAMAICAN.good, ['Easy money!', 'Makkelijk verdiend!'], ['Clean.', 'Netjes.'], ['Textbook stuff.', 'Zo hoort het in het boekje.'], ['Smooth.', 'Soepel.']],
  brilliant: [...JAMAICAN.brilliant, ['Okay, that was cold.', 'Oké, dat was ijskoud.'], ['Did you just do that?', 'Deed je dat nou echt?']],
  solved: [...JAMAICAN.solved, ['Nailed it.', 'Raak.'], ['Puzzle? What puzzle?', 'Puzzel? Welke puzzel?'], ['Too easy for you.', 'Te makkelijk voor jou.']],
  mate: [...JAMAICAN.mate, ['Lights out.', 'Licht uit.'], ['Game over, no extra lives.', 'Einde verhaal, geen extra levens.']],
  wrong: [...JAMAICAN.wrong, ['Close, but no cookie.', 'Bijna, maar geen koekje.'], ['Nope. Shake it off and look again.', 'Mis. Even schudden en opnieuw kijken.'], ['Plot twist: that doesn’t work.', 'Plotwending: dat werkt niet.']],
  mistake: [...JAMAICAN.mistake, ['That one hurts a little.', 'Die doet een beetje pijn.'], ['We’ve all been there.', 'Dat hebben we allemaal weleens.']],
  blunder: [...JAMAICAN.blunder, ['Bro… what was that?', 'Bro… wat was dat?'], ['Oof.', 'Au.'], ['Let’s pretend that didn’t happen.', 'We doen alsof dat niet gebeurd is.']],
  queenLost: [...JAMAICAN.queenLost, ['Your queen just went on holiday.', 'Je dame is net op vakantie gegaan.'], ['Queen gone. Sad times.', 'Dame weg. Droevige tijden.']],
  hint: [...JAMAICAN.hint, ['Psst… you’ve got this.', 'Psst… dit kun jij.'], ['Take your time.', 'Neem de tijd.']],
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
const ALWAYS: Moment[] = ['blunder', 'queenLost', 'mate', 'brilliant', 'solved', 'greeting', 'bye']

/**
 * Kiest een uitspraak. Hetzelfde `seed` geeft dezelfde uitspraak (het scherm tekent vaak opnieuw);
 * bij elk moment komen eerst alle andere uitspraken aan de beurt voordat er een terugkomt. Met grapjes uit: altijd null.
 */
export function createPicker() {
  const chosen = new Map<string, Text | null>()
  /** Per moment wat er in deze ronde al is gezegd. */
  const used = new Map<Moment, Text[]>()
  return (moment: Moment, seed: string): string | null => {
    if (!jokes) return null
    const key = `${moment}|${seed}`
    if (!chosen.has(key)) {
      const h = hash(key)
      let pick: Text | null = null
      if (ALWAYS.includes(moment) || h % 2 === 0) {
        const said = used.get(moment) ?? []
        const round = said.length < SAYINGS[moment].length ? said : []
        const left = SAYINGS[moment].filter((s) => !round.includes(s) && s !== said.at(-1))
        pick = left[(h >>> 2) % left.length]
        used.set(moment, [...round, pick])
      }
      chosen.set(key, pick)
    }
    const pick = chosen.get(key)
    return pick ? tr(pick) : null
  }
}

/** Eén gedeelde keuze voor de hele site, zodat Tyrone zich ook tussen puzzels niet herhaalt. */
export const saying = createPicker()
