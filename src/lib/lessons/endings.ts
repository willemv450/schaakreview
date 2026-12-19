import type { Lesson } from './types'

const ROOKS = '8/8/8/4k3/8/8/8/RR4K1 w - - 0 1'
const KEEP_BACK = '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1'
const HOLD = '8/4k3/4P3/3K4/8/8/8/8 b - - 0 1'
const RETI = '7K/8/k1P5/7p/8/8/8/8 w - - 0 1'
const LUCENA = '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1'
const PHILIDOR = '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1'

// De uitkomst van elke stelling met weinig stukken is ook nagekeken in de eindspeldatabase van Lichess.
export const ENDINGS: Lesson[] = [
  {
    id: 'basic-mates', category: 'endings', side: 'w', name: ['Mate with queen and rook', 'Mat met dame en toren'], practice: ['twee-torens', 'dame', 'toren'],
    idea: ['Drive the king to the edge, and watch out for stalemate.', 'Drijf de koning naar de rand, en pas op voor pat.'],
    steps: [
      { fen: ROOKS, marks: 'Y:a4 Y:b4 Y:c4 Y:d4 Y:e4 Y:f4 Y:g4 Y:h4', text: ['Two rooks can do it without your king. Put a rook on the fourth rank, so the black king cannot come back down.', 'Twee torens kunnen het zonder je koning. Zet een toren op de vierde rij, zodat de zwarte koning niet meer terug naar beneden kan.'],
        ask: { move: 'Ra4|Rb4', good: ['That is the fence. The other rook now gives check on the next rank.', 'Dat is het hek. De andere toren geeft nu schaak op de volgende rij.'] } },
      { moves: 'Kd5 Rb5+ Kc6', marks: 'R:c6b5', text: ['The king attacks your rook. Keep the fence, but move that rook far away along its rank.', 'De koning valt je toren aan. Houd het hek, maar schuif die toren ver weg over zijn rij.'],
        ask: { move: 'Rh5|Rg5|Rf5', good: ['Far away it is safe. If the king comes close to the other rook, move that one far away as well. After that it gives check on the sixth rank, and so on up to the edge.', 'Ver weg staat hij veilig. Komt de koning bij de andere toren, schuif die dan ook ver weg. Daarna geeft die schaak op de zesde rij, en zo door tot de rand.'] } },
      { fen: '8/8/8/3k4/8/8/8/KQ6 w - - 0 1', marks: 'Y:b4 Y:b6 Y:c3 Y:c7 Y:e3 Y:e7 Y:f4 Y:f6', text: ['With a queen you don’t need checks. Put it a knight’s jump away from the king, on one of the yellow squares.', 'Met een dame heb je geen schaak nodig. Zet haar een paardsprong van de koning, op een van de gele velden.'],
        ask: { move: 'Qb4|Qb6', good: ['The king loses squares and your queen is safe. If he moves, you follow with the same jump.', 'De koning raakt velden kwijt en je dame staat veilig. Gaat hij opzij, dan volg je met dezelfde sprong.'] } },
      { fen: '7k/4K3/8/6Q1/8/8/8/8 w - - 0 1', moves: 'Qg6', marks: 'R:g7 R:g8 R:h7', claim: '=', text: ['Once the king is in the corner, the same trick goes wrong: Black is not in check but has no move. That is stalemate, so a draw.', 'Staat de koning in de hoek, dan gaat dezelfde truc mis: zwart staat niet schaak maar heeft geen zet. Dat is pat, dus remise.'] },
      { fen: '7k/4K3/8/6Q1/8/8/8/8 w - - 0 1', marks: 'G:e7f7', text: ['Same position, done right. Leave the king one square and bring your own king closer.', 'Dezelfde stelling, maar nu goed. Laat de koning één veld en breng je eigen koning dichterbij.'],
        ask: { move: 'Kf7|Kf6', good: ['Black has only [Kh7], and then the queen mates with your king’s help.', 'Zwart heeft alleen [Kh7], en dan geeft de dame mat met hulp van je koning.'] } },
      { fen: '8/8/8/3k4/8/3K4/8/7R w - - 0 1', marks: 'B:d3d5 G:h1h5', text: ['A single rook needs its king. When the kings stand straight opposite each other, a check on the side forces him back a rank.', 'Eén toren heeft de koning nodig. Staan de koningen recht tegenover elkaar, dan dwingt een schaak van opzij hem een rij terug.'],
        ask: { move: 'Rh5+', good: ['Your king covers the squares in front of him, so he can only go back. Then wait until the kings stand opposite each other again, and give the next check.', 'Jouw koning bewaakt de velden voor hem, dus hij kan alleen achteruit. Wacht daarna tot de koningen weer tegenover elkaar staan, en geef dan het volgende schaak.'] } },
      { fen: '3k4/8/3K4/8/8/8/8/7R w - - 0 1', marks: 'B:d6d8', text: ['The same picture on the edge. What is it now?', 'Hetzelfde beeld aan de rand. Wat is het nu?'],
        ask: { move: 'Rh8#', good: ['Mate. Kings opposite each other and a check from the side: remember that picture.', 'Mat. Koningen tegenover elkaar en een schaak van opzij: onthoud dat beeld.'] } },
    ],
    quiz: [
      { fen: '4k3/R7/8/8/8/8/1R6/6K1 w - - 0 1', text: ['One rook already holds the seventh rank. Finish it.', 'Eén toren houdt de zevende rij al vast. Maak het af.'], move: 'Rb8#', why: ['The other rook takes the last rank, and the king has nowhere to go.', 'De andere toren pakt de laatste rij, en de koning kan nergens heen.'] },
      { fen: '7k/8/6Q1/8/8/8/8/K7 b - - 0 1', text: ['Black is to move. What is the result?', 'Zwart is aan zet. Wat is de uitslag?'], options: [['Stalemate, so a draw', 'Pat, dus remise'], ['Mate', 'Mat'], ['White still has to win it', 'Wit moet het nog winnen']], right: 0, why: ['The king is not in check and has no legal move. A whole queen up, and still half a point gone.', 'De koning staat niet schaak en heeft geen geldige zet. Een hele dame voor, en toch een half punt weg.'] },
      { fen: '6k1/8/6K1/8/8/8/8/1Q6 w - - 0 1', text: ['Mate in one. Which move?', 'Mat in één. Welke zet?'], move: 'Qb8#', why: ['Your king covers the seventh rank, your queen the eighth.', 'Jouw koning bewaakt de zevende rij, je dame de achtste.'] },
    ],
  },
  {
    id: 'opposition', category: 'endings', side: 'w', theme: 'pawnEndgame', name: ['The opposition', 'De oppositie'], practice: ['oppositie', 'koning-voorop', 'remise-pion'],
    idea: ['When two kings face each other, you want the other one to move.', 'Staan twee koningen tegenover elkaar, dan wil je dat de ander moet zetten.'],
    steps: [
      { fen: '8/3k4/8/3K4/3P4/8/8/8 b - - 0 1', marks: 'B:d5d7', claim: 'w+', text: ['The kings stand opposite each other with one square in between. Black has to move, so he must step aside and White gets through: White wins.', 'De koningen staan tegenover elkaar met één veld ertussen. Zwart moet zetten, dus hij moet opzij en wit komt erdoor: wit wint.'] },
      { fen: '8/3k4/8/3K4/3P4/8/8/8 w - - 0 1', marks: 'B:d5d7', claim: '=', text: ['Exactly the same position, but now White has to move. White has to give way and it is a draw. So it only matters whose turn it is.', 'Precies dezelfde stelling, maar nu moet wit zetten. Wit moet wijken en het is remise. Het gaat er dus alleen om wie er aan de beurt is.'] },
      { fen: KEEP_BACK, marks: 'B:e4e6 Y:e2', claim: 'w+', text: ['Here White is to move, but the pawn is still at home. How do you give the move to Black?', 'Hier is wit aan zet, maar de pion staat nog thuis. Hoe geef je de zet aan zwart?'],
        ask: { move: 'e3', good: ['One quiet pawn step and Black has to give way. That is why you keep your pawn back for as long as you can.', 'Eén rustige pionzet en zwart moet wijken. Daarom houd je je pion zo lang mogelijk achter.'] } },
      { moves: 'Kd6', marks: 'R:e6d6 Y:f5', text: ['Black steps to one side. Where does your king go?', 'Zwart stapt naar de ene kant. Waar gaat jouw koning heen?'],
        ask: { move: 'Kf5', good: ['Black went to one side, so you go past him on the other side. The king goes first, the pawn follows.', 'Zwart ging naar de ene kant, dus jij gaat aan de andere kant langs hem. De koning gaat voorop, de pion volgt.'] } },
      { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', marks: 'Y:d6 Y:f6', claim: 'w+', text: ['With your king on the sixth rank in front of the pawn you win, whoever is to move. Only with an a-pawn or h-pawn it can still be a draw. Show how the king clears the way.', 'Staat je koning op de zesde rij voor de pion, dan win je, wie er ook aan zet is. Alleen met een a-pion of h-pion kan het nog remise worden. Laat zien hoe de koning de weg vrijmaakt.'],
        ask: { move: 'Kd6|Kf6', good: ['Step aside and stay on the sixth rank. The pawn now walks through under your king’s cover.', 'Stap opzij en blijf op de zesde rij. De pion loopt nu door onder dekking van je koning.'] } },
      { fen: HOLD, side: 'b', marks: 'R:e6e7', claim: '=', text: ['Now you defend with Black. The king has to go back, but only one square is right: which one?', 'Nu verdedig jij met zwart. De koning moet terug, maar er is maar één goed veld: welk?'],
        ask: { move: 'Ke8', good: ['Straight back. Wherever White goes, you can now step opposite him.', 'Recht achteruit. Waar wit ook heen gaat, je kunt er nu recht tegenover gaan staan.'] } },
      { moves: 'Kd6 Kd8 e7+ Ke8 Ke6', side: 'b', marks: 'Y:e8', claim: '=', text: ['Black went to d8, opposite the white king, and now it is stalemate. Straight back, then opposite: that saves half a point.', 'Zwart ging naar d8, tegenover de witte koning, en nu is het pat. Recht achteruit en dan ertegenover: dat redt een half punt.'] },
    ],
    quiz: [
      { fen: '8/8/8/3k4/8/3K4/3P4/8 w - - 0 1', text: ['White is to move. Who is better off with the kings like this?', 'Wit is aan zet. Wie heeft er voordeel van dat de koningen zo staan?'], options: [['White, with an extra pawn', 'Wit, met een pion meer'], ['Nobody', 'Niemand'], ['Black, because White must give way', 'Zwart, want wit moet wijken']], right: 2, why: ['The side that does not have to move has the opposition. Here that saves Black: it is a draw.', 'Wie niet hoeft te zetten, heeft de oppositie. Dat redt zwart hier: het is remise.'] },
      { fen: '8/8/3k4/8/8/3K4/3P4/8 w - - 0 1', text: ['White wants to win. Which king move is best?', 'Wit wil winnen. Welke koningszet is het best?'], move: 'Kd4|Kc4|Ke4', why: ['The king has to get in front of the pawn. [Kd4] takes the opposition straight away.', 'De koning moet voor de pion komen. [Kd4] pakt meteen de oppositie.'] },
      { fen: HOLD, text: ['Black to move. Why does [Kd8] lose here?', 'Zwart aan zet. Waarom verliest [Kd8] hier?'], options: [['Because the pawn gives check', 'Omdat de pion schaak geeft'], ['Because White then gets the opposition', 'Omdat wit dan de oppositie krijgt'], ['It does not lose', 'Het verliest niet']], right: 1, why: ['After [Kd8] comes [Kd6]. Black has to move and must give way, and the pawn gets through.', 'Na [Kd8] komt [Kd6]. Zwart moet zetten en dus wijken, en dan loopt de pion door.'] },
    ],
  },
  {
    id: 'square-rule', category: 'endings', side: 'w', theme: 'pawnEndgame', name: ['The rule of the square', 'De vierkantsregel'], practice: ['wedloop'],
    idea: ['See at a glance whether the king can catch the pawn.', 'Zie in één blik of de koning de pion nog inhaalt.'],
    steps: [
      { fen: '8/8/8/8/P4k2/8/8/7K w - - 0 1', marks: 'Y:a4 Y:a8 Y:e4 Y:e8 B:a4a8 B:a8e8 B:e8e4 B:e4a4', text: ['Don’t count moves, draw a square. From the pawn to the far side, and just as wide: here a4, a8, e8 and e4.', 'Tel geen zetten, maar teken een vierkant. Van de pion naar de overkant, en net zo breed: hier a4, a8, e8 en e4.'] },
      { marks: 'R:f4 B:a4a8 B:a8e8 B:e8e4 B:e4a4', claim: 'w+', text: ['The black king is outside the square and it is White’s move. Then the pawn makes it on its own: start running.', 'De zwarte koning staat buiten het vierkant en wit is aan zet. Dan haalt de pion het alleen: begin met lopen.'],
        ask: { move: 'a5', good: ['Every step makes the square smaller, and the king just misses it.', 'Met elke stap wordt het vierkant kleiner, en de koning komt net te laat.'] } },
      { fen: '8/8/8/8/P4k2/8/8/7K b - - 0 1', side: 'b', marks: 'R:f4 B:a4a8 B:a8e8 B:e8e4 B:e4a4', claim: '=', text: ['The same position with Black to move. Can you still save this?', 'Dezelfde stelling met zwart aan zet. Kun je dit nog redden?'],
        ask: { move: 'Ke5|Ke4', good: ['One step and the king is inside the square. Now he catches the pawn.', 'Eén stap en de koning staat in het vierkant. Nu haalt hij de pion in.'] } },
      { fen: '8/8/8/8/6k1/8/P7/7K w - - 0 1', marks: 'R:g4 Y:a3 B:a2a4', claim: 'w+', text: ['Watch out with a pawn on its starting square: it can jump two squares, so draw the square from the third rank. Use that here.', 'Let op bij een pion op zijn beginveld: die mag twee velden springen, dus teken het vierkant vanaf de derde rij. Gebruik dat hier.'],
        ask: { move: 'a4', good: ['The double step wins, a single step would only be a draw.', 'De dubbele stap wint, één stap zou maar remise zijn.'] } },
      { fen: RETI, marks: 'G:c6 R:h5 R:h8', text: ['A famous puzzle by Richard Réti from 1921. White is far outside the square of the h-pawn, and his own pawn looks lost. Which king move helps both at once?', 'Een beroemde puzzel van Richard Réti uit 1921. Wit staat ver buiten het vierkant van de h-pion, en zijn eigen pion lijkt verloren. Welke koningszet helpt allebei tegelijk?'],
        ask: { move: 'Kg7', good: ['The king walks diagonally: towards the black pawn and towards his own at the same time.', 'De koning loopt schuin: tegelijk naar de zwarte pion en naar zijn eigen pion.'] } },
      { moves: 'h4 Kf6 Kb6', marks: 'G:e5d6 G:e5f4', text: ['Black had to spend a move on the c-pawn. One more diagonal step.', 'Zwart was een zet kwijt aan de c-pion. Nog één stap schuin.'],
        ask: { move: 'Ke5', good: ['If Black takes on c6, the king is inside the square of the h-pawn. If the h-pawn runs, [Kd6] helps the c-pawn: a draw.', 'Slaat zwart op c6, dan staat de koning in het vierkant van de h-pion. Loopt de h-pion door, dan helpt [Kd6] de c-pion: remise.'] } },
    ],
    quiz: [
      { fen: '8/8/8/5k2/1P6/8/8/6K1 w - - 0 1', text: ['White to move. The square of the b-pawn runs from b4 to f8. Can Black catch the pawn after [b5]?', 'Wit aan zet. Het vierkant van de b-pion loopt van b4 tot f8. Haalt zwart de pion nog in na [b5]?'], options: [['Yes, he steps into the new square', 'Ja, hij stapt in het nieuwe vierkant'], ['No, he is always too late', 'Nee, hij is altijd te laat'], ['Only with check', 'Alleen met schaak']], right: 0, why: ['After [b5] the square runs up to e8. The king steps to the e-file and is just in time.', 'Na [b5] loopt het vierkant tot e8. De koning stapt naar de e-lijn en is net op tijd.'] },
      { fen: '8/8/8/8/6P1/1k6/8/K7 w - - 0 1', text: ['White to move. What do you do?', 'Wit aan zet. Wat doe je?'], move: 'g5', why: ['The black king is outside the square, so just run.', 'De zwarte koning staat buiten het vierkant, dus gewoon lopen.'] },
      { fen: '8/8/8/8/8/6k1/P7/K7 b - - 0 1', text: ['The pawn stands on its starting square. From which rank do you draw the square?', 'De pion staat op zijn beginveld. Vanaf welke rij teken je het vierkant?'], options: [['From the second rank', 'Vanaf de tweede rij'], ['From the fourth rank', 'Vanaf de vierde rij'], ['From the third rank', 'Vanaf de derde rij']], right: 2, why: ['The pawn may jump two squares first. So act as if it already stood one square further.', 'De pion mag eerst twee velden springen. Doe dus alsof hij al één veld verder staat.'] },
    ],
  },
  {
    id: 'active-king', category: 'endings', side: 'w', theme: 'pawnEndgame', name: ['An active king', 'Een actieve koning'], practice: ['koning-voorop'],
    idea: ['In the endgame your king is a strong piece. Use it.', 'In het eindspel is je koning een sterk stuk. Gebruik hem.'],
    steps: [
      { fen: 'q5k1/5ppp/8/8/8/8/3Q1PPP/6K1 w - - 0 1', marks: 'Y:g1 Y:g8', claim: '=', text: ['As long as the queens are on the board, your king stays at home. One stray check out there can cost you the game.', 'Zolang de dames op het bord staan, blijft je koning thuis. Eén schaak te veel daarbuiten kan je de partij kosten.'] },
      { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/6K1 w - - 0 1', marks: 'G:g1f1 G:f1e2 G:e2d3', text: ['Now all the pieces are gone and there is little left to be afraid of. What is the first thing you do?', 'Nu zijn alle stukken weg en valt er weinig meer te vrezen. Wat doe je als eerste?'],
        ask: { move: 'Kf1', good: ['Straight to the middle. From there your king reaches both sides.', 'Meteen naar het midden. Vandaar kan je koning naar beide kanten.'] } },
      { fen: '8/pp3ppp/8/3k4/8/8/PP3PPP/6K1 w - - 0 1', side: 'b', marks: 'G:d5 R:g1', claim: 'b', text: ['The same pawns, but Black’s king is already in the middle and White’s is still at home. Nothing has been won yet, and still Black is better.', 'Dezelfde pionnen, maar de zwarte koning staat al in het midden en de witte nog thuis. Er is nog niets gewonnen, en toch staat zwart beter.'] },
      { fen: '8/5pp1/3k3p/P7/3K4/8/5PP1/8 w - - 0 1', marks: 'G:a5a8 R:d6a6', claim: 'w+', text: ['Your a-pawn is far away from the rest. It does not have to promote: it only has to lure the black king away.', 'Je a-pion staat ver van de rest. Hij hoeft niet te promoveren: hij hoeft alleen de zwarte koning weg te lokken.'],
        ask: { move: 'a6', good: ['The king has to go after it, otherwise you get a queen.', 'De koning moet erachteraan, anders haal jij een dame.'] } },
      { moves: 'Kc6', marks: 'G:d4e5 R:f7 R:g7', text: ['He takes the bait. What does your king do now?', 'Hij hapt. Wat doet jouw koning nu?'],
        ask: { move: 'Ke5', good: ['Not back to the a-pawn, but to the other side. Your king eats the pawns there while Black is still on his way back.', 'Niet terug naar de a-pion, maar naar de andere kant. Daar eet je koning de pionnen op terwijl zwart nog terug moet lopen.'] } },
    ],
    quiz: [
      { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/6K1 w - - 0 1', text: ['When does your king come out?', 'Wanneer komt je koning naar buiten?'], options: [['As soon as you have castled', 'Zodra je gerokeerd hebt'], ['When most pieces, and certainly the queens, are gone', 'Als de meeste stukken weg zijn, en zeker de dames'], ['Never', 'Nooit']], right: 1, why: ['Then hardly anything can threaten him, and he becomes an attacker himself.', 'Dan kan bijna niets hem nog bedreigen, en wordt hij zelf een aanvaller.'] },
      { fen: '8/8/k5p1/P6p/7P/5KP1/8/8 w - - 0 1', text: ['White to move. Where does the king go?', 'Wit aan zet. Waar gaat de koning heen?'], move: 'Kf4', why: ['Black has to go and get the a-pawn. Meanwhile you take g6 and h5.', 'Zwart moet de a-pion gaan halen. Intussen pak jij g6 en h5.'] },
      { fen: '8/5pp1/3k3p/P7/3K4/8/5PP1/8 w - - 0 1', text: ['What is the a-pawn for in this position?', 'Waar is de a-pion in deze stelling voor?'], options: [['To lure the black king away', 'Om de zwarte koning weg te lokken'], ['To protect your king', 'Om je koning te beschermen'], ['Nothing, it is lost', 'Nergens voor, hij is verloren']], right: 0, why: ['A passed pawn far away from the other pawns keeps a king busy. Yours is then free.', 'Een vrijpion ver van de andere pionnen houdt een koning bezig. Die van jou heeft dan zijn handen vrij.'] },
    ],
  },
  {
    id: 'lucena-bridge', category: 'endings', side: 'w', theme: 'rookEndgame', name: ['The Lucena position', 'De stelling van Lucena'], practice: ['lucena'],
    idea: ['How to win with rook and pawn: build a bridge.', 'Zo win je met toren en pion: bouw een brug.'],
    steps: [
      { fen: LUCENA, marks: 'Y:b7 Y:b8 R:a2 R:d8', claim: 'w+', text: ['Your pawn is one step from becoming a queen, but your own king is in the way. The rook on a2 and the king on d8 keep him locked in. This is the most important winning position with rooks.', 'Je pion is één stap van een dame, maar je eigen koning staat in de weg. De toren op a2 en de koning op d8 houden hem opgesloten. Dit is de belangrijkste gewonnen stelling met torens.'] },
      { marks: 'R:d8c7 G:c1d1', text: ['Step one: drive the black king one file further away, so yours gets room.', 'Stap één: jaag de zwarte koning een lijn verder weg, zodat die van jou ruimte krijgt.'],
        ask: { move: 'Rd1+', good: ['The king has to go to the e-file.', 'De koning moet naar de e-lijn.'] } },
      { moves: 'Ke7', marks: 'Y:d4 B:d1d4', text: ['You could walk out now with [Kc7], but then the checks start and there is nowhere to hide. First put your rook on the right rank: which one?', 'Je kunt nu met [Kc7] naar buiten, maar dan begint het schaak geven en kun je nergens schuilen. Zet eerst je toren op de goede rij: welke?'],
        ask: { move: 'Rd4', good: ['The fourth rank. It looks odd, but this is the pillar of the bridge.', 'De vierde rij. Het ziet er vreemd uit, maar dit is de pijler van de brug.'] } },
      { moves: 'Ra1', marks: 'G:b8c7', text: ['Black can only wait. Now your king comes out.', 'Zwart kan alleen afwachten. Nu komt je koning naar buiten.'],
        ask: { move: 'Kc7', good: ['The pawn threatens to promote, so Black has to give checks.', 'De pion dreigt te promoveren, dus zwart moet schaak geven.'] } },
      { moves: 'Rc1+ Kb6 Rb1+ Kc6 Rc1+ Kb5', marks: 'G:b5b7 B:d4b4', text: ['Your king walks down towards his own rook. Along the way he always stays next to the pawn.', 'Je koning loopt naar beneden, naar zijn eigen toren toe. Onderweg blijft hij steeds bij de pion.'] },
      { moves: 'Rb1+', marks: 'R:b1b5 Y:b4', text: ['One more check. Now you see what the rook on the fourth rank was for.', 'Nog één schaak. Nu zie je waar de toren op de vierde rij voor was.'],
        ask: { move: 'Rb4', good: ['The bridge. If Black trades rooks, your pawn promotes, and there is no more check.', 'De brug. Ruilt zwart de torens, dan promoveert je pion, en een schaak is er niet meer.'] } },
    ],
    quiz: [
      { fen: '1K2k3/1P6/8/8/8/8/r7/3R4 w - - 0 1', text: ['The black king has already been driven away. On which rank do you put your rook?', 'De zwarte koning is al verjaagd. Op welke rij zet je je toren?'], options: [['The second', 'De tweede'], ['The fourth', 'De vierde'], ['The eighth', 'De achtste']], right: 1, why: ['On the fourth rank the rook can later step between your king and the check.', 'Op de vierde rij kan de toren straks tussen je koning en het schaak gaan staan.'] },
      { fen: '4k3/1P6/8/1K6/3R4/8/8/1r6 w - - 0 1', text: ['You are in check. Which move wins at once?', 'Je staat schaak. Welke zet wint meteen?'], move: 'Rb4', why: ['Put the rook in between. If Black takes it, your king takes back and the pawn cannot be stopped.', 'Zet de toren ertussen. Slaat zwart, dan slaat je koning terug en is de pion niet meer te stoppen.'] },
      { fen: LUCENA, text: ['Why don’t you start with the king at once?', 'Waarom begin je niet meteen met je koning?'], options: [['Because the black king keeps him in', 'Omdat de zwarte koning hem binnenhoudt'], ['Because it would be stalemate', 'Omdat het dan pat is'], ['Because kings may not move next to a pawn', 'Omdat een koning niet naast een pion mag staan']], right: 0, why: ['The king on d8 covers c7 and c8. That is why you first drive him away with a check.', 'De koning op d8 bewaakt c7 en c8. Daarom jaag je hem eerst weg met een schaak.'] },
    ],
  },
  {
    id: 'philidor-defence', category: 'endings', side: 'b', theme: 'rookEndgame', name: ['The Philidor defence with rooks', 'De verdediging van Philidor'], practice: ['philidor'],
    idea: ['A pawn down and still a draw: guard the sixth rank.', 'Een pion achter en toch remise: bewaak de zesde rij.'],
    steps: [
      { fen: PHILIDOR, marks: 'Y:e8 B:a6h6', claim: '=', text: ['You are Black, a pawn down, and it is a draw. Two things matter: your king stands in front of the pawn, and your rook guards the sixth rank.', 'Jij hebt zwart, staat een pion achter, en het is remise. Twee dingen tellen: je koning staat voor de pion, en je toren bewaakt de zesde rij.'] },
      { marks: 'R:d5d6 R:d5e6 B:a6h6', text: ['White’s king wants to get to the sixth rank. You only have to wait: make a move that changes nothing.', 'De witte koning wil naar de zesde rij. Je hoeft alleen te wachten: doe een zet die niets verandert.'],
        ask: { move: 'Rb6|Rg6', good: ['Stay on the sixth rank. The king cannot get past.', 'Blijf op de zesde rij. De koning komt er niet langs.'] } },
      { moves: 'e6', marks: 'R:e5e6 R:d5d6', text: ['The pawn takes away your rank, and the king threatens to come forward behind it. But it can no longer hide your opponent’s king either: what now?', 'De pion pakt je rij af, en de koning dreigt erachter naar voren te komen. Maar nu kan hij zich ook niet meer achter de pion verstoppen: wat nu?'],
        ask: { move: 'Rb1|Rb2|Rb3', good: ['All the way back. Now you give checks from behind, far away from the king.', 'Helemaal terug. Nu geef je schaak van achteren, ver van de koning.'] } },
      { moves: 'Kd6', marks: 'R:d6 Y:d1', text: ['White threatens mate on the eighth rank. One good answer: use your distance.', 'Wit dreigt mat op de achtste rij. Er is een goed antwoord: gebruik je afstand.'],
        ask: { move: 'Rd1+', good: ['Check, and the next one comes as soon as he steps aside.', 'Schaak, en het volgende komt zodra hij opzij stapt.'] } },
      { moves: 'Ke5 Re1+ Kf6 Rf1+', marks: 'R:f1f6', claim: '=', text: ['The king has no shelter, because his own pawn already stands on the sixth rank. White makes no progress: draw.', 'De koning heeft geen beschutting, want zijn eigen pion staat al op de zesde rij. Wit komt niet verder: remise.'] },
      { fen: '1r2k3/7R/3PK3/8/8/8/8/8 b - - 0 1', marks: 'R:b8 R:e6 R:d6', claim: 'w+', text: ['This is how it goes wrong: the rook sits passively on the back rank and the white king did reach the sixth. White is winning.', 'Zo gaat het mis: de toren staat passief op de onderste rij en de witte koning kwam wel op de zesde. Wit staat gewonnen.'] },
    ],
    quiz: [
      { fen: PHILIDOR, text: ['Where does your rook belong as long as the pawn is on e5?', 'Waar hoort je toren zolang de pion op e5 staat?'], options: [['Behind your king', 'Achter je koning'], ['Next to the pawn', 'Naast de pion'], ['On the sixth rank', 'Op de zesde rij']], right: 2, why: ['There it keeps the white king out. That is the whole defence.', 'Daar houdt hij de witte koning tegen. Dat is de hele verdediging.'] },
      { fen: '4k3/7R/4P1r1/3K4/8/8/8/8 b - - 0 1', text: ['The pawn has just moved to e6. What does Black do?', 'De pion is net naar e6 gegaan. Wat doet zwart?'], move: 'Rg1|Rg2|Rg3', why: ['Now the rook goes far back, to give checks from behind.', 'Nu gaat de toren ver terug, om schaak te geven van achteren.'] },
      { fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', moves: 'Rb6 e6 Rb1 Kd6 Rd1+', text: ['Why does White not get away from the checks?', 'Waarom komt wit niet van het schaak af?'], options: [['His pawn is too far forward to hide behind', 'Zijn pion staat te ver naar voren om achter te schuilen'], ['His rook is gone', 'Zijn toren is weg'], ['Black has more pieces', 'Zwart heeft meer stukken']], right: 0, why: ['With the pawn on e5 the king could have hidden on e6. That is why you wait until the pawn has moved.', 'Met de pion op e5 had de koning op e6 kunnen schuilen. Daarom wacht je tot de pion is opgeschoven.'] },
    ],
  },
]
