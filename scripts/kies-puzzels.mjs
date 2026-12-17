// Kiest een evenwichtige set uit de open puzzeldatabase van Lichess (CC0).
// Gebruik: node scripts/kies-puzzels.mjs <uitgepakte lichess_db_puzzle.csv>
import fs from 'node:fs'
import readline from 'node:readline'

const THEMES = ['mateIn1', 'mateIn2', 'mateIn3', 'fork', 'pin', 'skewer', 'discoveredAttack', 'hangingPiece', 'backRankMate', 'trappedPiece', 'deflection',
  'sacrifice', 'promotion', 'opening', 'endgame', 'middlegame', 'kingsideAttack', 'attackingF2F7', 'exposedKing', 'attraction', 'capturingDefender',
  'intermezzo', 'doubleCheck', 'quietMove', 'defensiveMove', 'pawnEndgame', 'rookEndgame', 'queenEndgame', 'bishopEndgame', 'knightEndgame', 'advancedPawn']
const OPENINGS = ['Italian_Game', 'Vienna_Game', 'London_System', 'Queens_Gambit_Declined', 'Scotch_Game', 'Caro-Kann_Defense', 'French_Defense', 'Sicilian_Defense', 'Kings_Indian_Defense']
const PER_GROUP = 30 // per thema, kleur en stap van 200 ratingpunten
const MIN = 400, MAX = 2400

const count = new Map()
const rows = []
for await (const line of readline.createInterface({ input: fs.createReadStream(process.argv[2]) })) {
  const f = line.split(',')
  // Het bestand kan halverwege een regel eindigen.
  if (f.length < 11 || f[0] === 'PuzzleId') continue
  const [id, fen, moves, rating, deviation, popularity, plays, themes, , openings] = f
  const r = +rating
  if (r < MIN || r >= MAX || +deviation > 100 || +popularity < 85 || +plays < 100) continue
  const tags = openings.split(' ')
  const own = [...themes.split(' ').filter((t) => THEMES.includes(t)), ...OPENINGS.filter((o) => tags.some((t) => t.includes(o)))]
  // In de database is de tegenstander eerst aan zet.
  const side = fen.split(' ')[1] === 'w' ? 'b' : 'w'
  const groups = own.map((t) => `${t}|${side}|${Math.floor(r / 200)}`)
  if (!groups.some((g) => (count.get(g) ?? 0) < PER_GROUP)) continue
  for (const g of groups) count.set(g, (count.get(g) ?? 0) + 1)
  rows.push([id, fen, moves, rating, own.join(' ')].join(','))
}
fs.writeFileSync('public/puzzles.csv', rows.join('\n') + '\n')
console.log(rows.length, 'puzzels,', Math.round(fs.statSync('public/puzzles.csv').size / 1024), 'kB')
for (const t of [...THEMES, ...OPENINGS]) console.log(t.padEnd(24), ...['w', 'b'].map((s) => s + ' ' + [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((b) => count.get(`${t}|${s}|${b}`) ?? 0).join(' ')))
