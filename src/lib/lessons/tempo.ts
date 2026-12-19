import type { Lesson } from './types'

const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6'
const CARO = 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2'
const LONDON = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6'
const ROOK_TRADE = '2r3k1/5pp1/p6p/1p6/8/1P2B3/P4PPP/2R3K1 w - - 0 1'
const WALK = '8/5pk1/p5p1/1p6/8/1P2B1P1/P4PK1/8 w - - 0 1'
const LUFT = '3r2k1/5ppp/8/8/8/8/Q4PPP/6K1 w - - 0 1'
const LADDER = '8/8/8/4k3/R7/1R6/8/6K1 w - - 0 1'

// De tijden zijn vuistregels van onszelf, geen wetten. De schaakzetten zijn net als overal door Stockfish gekeurd.
export const TEMPO: Lesson[] = [
  {
    id: 'bullet-clock', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: spending your minute', 'Bullet: je minuut verdelen'],
    idea: ['Sixty seconds, forty moves. Where do they go?', 'Zestig seconden, veertig zetten. Waar gaan ze heen?'],
    steps: [
      { fen: 'start', text: ['One minute for forty moves is a second and a half per move. So thinking on one move always costs you another one.', 'Eén minuut voor veertig zetten is anderhalve seconde per zet. Lang nadenken over de ene zet kost je dus altijd een andere.'] },
      { moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6', marks: 'G:g1 G:f3 G:c4', text: ['Rule of thumb: be finished with the first ten moves after ten seconds. That only works if you know the moves already, so always play the same openings.', 'Vuistregel: na tien seconden heb je de eerste tien zetten gedaan. Dat lukt alleen als je de zetten al kent, dus speel altijd dezelfde openingen.'] },
      { marks: 'G:c2c3 G:h2h3 G:f1e1', text: ['Nothing is happening in this position. Don’t look for the best move, play a safe one right away.', 'In deze stelling gebeurt niets. Zoek niet naar de beste zet, maar speel meteen een veilige.'],
        ask: { move: 'c3|h3|a4|Nc3|Re1|Nbd2|Bb3|a3|Bg5', good: ['Good enough is good enough. Save your seconds for the moment when something is hanging.', 'Goed genoeg is goed genoeg. Bewaar je seconden voor het moment dat er iets instaat.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', marks: 'R:c6e5 Y:e5', claim: 'w', text: ['Pieces are touching each other now: this is worth three seconds. What is the simplest answer?', 'Nu raken de stukken elkaar: dit is wel drie seconden waard. Wat is het simpelste antwoord?'],
        ask: { move: 'Nxc6', good: ['Trade and stay a pawn ahead. Fewer pieces also means less to think about.', 'Ruilen en een pion voor blijven. Met minder stukken hoef je ook minder na te denken.'] } },
      { moves: 'dxc6', marks: 'G:d2d3 G:b1c3', claim: 'w', text: ['Look at the clock while your opponent is thinking, not during your own turn. And if you are behind on time: simplify.', 'Kijk op de klok als je tegenstander nadenkt, niet in je eigen beurt. En sta je achter in tijd: maak het eenvoudiger.'] },
    ],
    quiz: [
      { fen: 'start', moves: ITALIAN, text: ['You have 50 seconds left and this is on the board. How long do you think?', 'Je hebt nog 50 seconden en dit staat op het bord. Hoe lang denk je na?'], options: [['Hardly, I play a safe move', 'Nauwelijks, ik speel een veilige zet'], ['Ten seconds, the centre matters', 'Tien seconden, het centrum is belangrijk'], ['Until I find the best move', 'Tot ik de beste zet vind']], right: 0, why: ['Nothing is hanging and there is no threat. You need those seconds later.', 'Er staat niets in en er is geen dreiging. Die seconden heb je later nodig.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', text: ['Play the simplest good move.', 'Speel de simpelste goede zet.'], move: 'Nxc6', why: ['You trade a piece and keep the extra pawn.', 'Je ruilt een stuk en houdt de extra pion.'] },
      { fen: 'start', text: ['When do you look at your clock?', 'Wanneer kijk je op je klok?'], options: [['Never, it only makes you nervous', 'Nooit, dat maakt je maar zenuwachtig'], ['When less than five seconds are left', 'Als er minder dan vijf seconden over zijn'], ['While your opponent is thinking', 'Terwijl je tegenstander nadenkt']], right: 2, why: ['Then it costs you nothing.', 'Dan kost het je niets.'] },
    ],
  },
  {
    id: 'bullet-premoves', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: openings on autopilot', 'Bullet: openingen die vanzelf gaan'],
    idea: ['A fixed setup saves time, but a premove can cost you a piece.', 'Een vaste opstelling scheelt tijd, maar een premove kan je een stuk kosten.'],
    steps: [
      { fen: 'start', moves: LONDON, marks: 'G:d4 G:f4 G:e3 G:f3', text: ['In bullet you want an opening that hardly changes. With the London System you can make nearly the same moves against almost everything.', 'In bullet wil je een opening die nauwelijks verandert. Met het Londensysteem kun je tegen bijna alles dezelfde zetten doen.'] },
      { marks: 'R:d6f4', text: ['A premove is a move you enter before your opponent has moved. It is played even if the position has changed, as long as it is legal.', 'Een premove is een zet die je al invoert voordat je tegenstander heeft gezet. Hij wordt ook gespeeld als de stelling veranderd is, zolang hij maar mag.'] },
      { fen: 'start', moves: 'd4 e5', marks: 'R:e5f4', claim: 'w', text: ['That goes wrong here. If you had premoved [Bf4], you would lose a bishop to a pawn: so what do you play instead?', 'Hier gaat dat mis. Had je [Bf4] al als premove ingevoerd, dan was je een loper kwijt aan een pion: wat speel je dus wel?'],
        ask: { move: 'dxe5', good: ['Just take. So on move two, always look first.', 'Gewoon slaan. Op zet twee kijk je dus altijd eerst.'] } },
      { fen: 'start', moves: 'e4 e5 Qh5', side: 'b', marks: 'R:h5e5 R:h5f7', text: ['The same with Black. Many players premove [g6] against a queen, but then [Qxe5+] costs you a rook: what is good?', 'Met zwart net zo. Veel spelers voeren [g6] al in tegen een dame, maar dan kost [Qxe5+] je een toren: wat is wel goed?'],
        ask: { move: 'Nc6|Qe7|d6', good: ['First protect e5, then chase the queen.', 'Eerst e5 dekken, daarna de dame opjagen.'] } },
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5', side: 'b', marks: 'G:e6d5', text: ['Recapturing is the safest premove. If your opponent does something else, the move is not possible and nothing happens.', 'Terugslaan is de veiligste premove. Doet je tegenstander iets anders, dan kan de zet niet en gebeurt er niets.'],
        ask: { move: 'exd5|Nxd5', good: ['You knew this move before White had even taken. That is what premoves are for.', 'Deze zet wist je al voordat wit geslagen had. Daar zijn premoves voor.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6', text: ['Which premove is the safest?', 'Welke premove is het veiligst?'], options: [['A developing move', 'Een ontwikkelingszet'], ['Taking back', 'Terugslaan'], ['A check', 'Een schaak']], right: 1, why: ['It only happens when your opponent really takes. Otherwise it is simply cancelled.', 'Die gebeurt alleen als je tegenstander echt slaat. Anders vervalt hij gewoon.'] },
      { fen: 'start', moves: 'd4 e5', text: ['You wanted to play [Bf4], but look first. What is better?', 'Je wilde [Bf4] spelen, maar kijk eerst. Wat is beter?'], move: 'dxe5', why: ['The pawn on e5 attacks f4. Take it instead.', 'Pion e5 valt f4 aan. Sla hem dus liever.'] },
      { fen: 'start', moves: LONDON, text: ['Why is a fixed setup useful in bullet?', 'Waarom is een vaste opstelling handig in bullet?'], options: [['It wins by force', 'Je wint er altijd mee'], ['Your opponent does not know it', 'Je tegenstander kent hem niet'], ['You save time for later', 'Je houdt tijd over voor later']], right: 2, why: ['Ten moves you don’t have to think about give you ten more seconds in the fight.', 'Tien zetten waar je niet over na hoeft te denken, geven je tien seconden extra in het gevecht.'] },
    ],
  },
  {
    id: 'bullet-flag', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: winning on time', 'Bullet: winnen op tijd'], practice: ['twee-torens', 'dame'],
    idea: ['How to win on the clock without losing on it yourself.', 'Zo win je op de klok zonder er zelf op te verliezen.'],
    steps: [
      { fen: LADDER, claim: 'w+', text: ['Ten seconds each and you have two rooks. You don’t have to find the fastest mate, only one you can play with your eyes closed: how do you start?', 'Allebei nog tien seconden en jij hebt twee torens. Je hoeft niet het snelste mat te vinden, alleen een mat dat je met je ogen dicht kunt spelen: hoe begin je?'],
        ask: { move: 'Rb5+', good: ['The ladder: rook after rook, rank after rank. You know this from the endgame lessons.', 'De trap: toren na toren, rij na rij. Dit ken je van de eindspellessen.'] } },
      { fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', marks: 'R:g5g6 Y:h7', text: ['In a hurry people play [Qg6] here, and that is stalemate: half a point gone. Mate is one move away: where is it?', 'In de haast speelt men hier [Qg6], en dat is pat: een half punt weg. Mat is één zet weg: waar?'],
        ask: { move: 'Qg7#', good: ['Right next to the king, protected by your own king.', 'Vlak naast de koning, gedekt door je eigen koning.'] } },
      { fen: LUFT, marks: 'R:d8d1 Y:g1', claim: 'w+', text: ['You are winning, but mate on d1 is threatened. One small move takes care of it for good: which?', 'Je staat gewonnen, maar er dreigt mat op d1. Eén klein zetje lost het voorgoed op: welk?'],
        ask: { move: 'h3|g3|g4|f4|f3', good: ['Air for your king. Now you can keep playing fast without looking at the back rank each time.', 'Lucht voor je koning. Nu kun je snel doorspelen zonder telkens naar de onderste rij te kijken.'] } },
      { fen: '8/8/8/1k6/8/5K2/6P1/8 w - - 0 1', marks: 'G:g2g8', claim: 'w+', text: ['Running out of time is a loss, unless your opponent cannot possibly mate you any more: then it is a draw. So with one pawn left you can still win on time.', 'Door je tijd gaan is verlies, behalve als je tegenstander je onmogelijk nog mat kan zetten: dan is het remise. Met één pion kun je dus nog op tijd winnen.'] },
      { fen: '4k3/8/8/8/8/8/5N2/4K3 w - - 0 1', marks: 'Y:f2', claim: '=', text: ['With only a knight or only a bishop you cannot mate. So don’t give away your last pawn when you are ahead on the clock.', 'Met alleen een paard of alleen een loper kun je niet mat geven. Geef dus je laatste pion niet weg als je op de klok voorstaat.'] },
    ],
    quiz: [
      { fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', text: ['Two seconds left. What do you play?', 'Nog twee seconden. Wat speel je?'], move: 'Qg7#', why: ['Queen next to the king, protected. Remember this picture, then it costs you no time.', 'Dame naast de koning, gedekt. Onthoud dit beeld, dan kost het je geen tijd.'] },
      { fen: '4k3/8/8/8/8/8/5N2/4K3 w - - 0 1', text: ['Black’s time runs out in this position. What is the result?', 'De tijd van zwart is op in deze stelling. Wat is de uitslag?'], options: [['Draw', 'Remise'], ['White wins', 'Wit wint'], ['Black wins', 'Zwart wint']], right: 0, why: ['White can never mate with one knight, so it is a draw.', 'Wit kan met één paard nooit mat geven, dus is het remise.'] },
      { fen: LADDER, text: ['You are winning, with six seconds each. What do you do?', 'Je staat gewonnen, met allebei zes seconden. Wat doe je?'], options: [['Look for the fastest mate', 'Het snelste mat zoeken'], ['Play a mate you know by heart', 'Een mat spelen dat je uit je hoofd kent'], ['Offer a draw', 'Remise aanbieden']], right: 1, why: ['One second of thinking costs more here than five extra moves.', 'Eén seconde nadenken kost hier meer dan vijf extra zetten.'] },
    ],
  },
  {
    id: 'blitz-think', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: when to think', 'Blitz: wanneer je nadenkt'],
    idea: ['Three signals that tell you to stop and look.', 'Drie signalen waarbij je moet stoppen en kijken.'],
    steps: [
      { fen: 'start', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+', side: 'b', marks: 'R:f6', text: ['In blitz you cannot think about everything. This is easy: you are in check and you have to take back, so do it right away.', 'In blitz kun je niet overal over nadenken. Dit is makkelijk: je staat schaak en moet terugslaan, dus doe het meteen.'],
        ask: { move: 'exf6', good: ['No time lost. Which pawn you take with is something you decide once, at home: with the e-pawn your king stays safe.', 'Geen tijd verloren. Met welke pion je slaat, bedenk je één keer, thuis: met de e-pion blijft je koning veilig.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', side: 'b', marks: 'R:g5f7 R:c4f7', text: ['Signal one: two enemy pieces look at the same square. Stop here and take your time: what helps against the attack on f7?', 'Signaal één: twee vijandelijke stukken kijken naar hetzelfde veld. Stop hier en neem je tijd: wat helpt tegen de aanval op f7?'],
        ask: { move: 'd5', good: ['You close the line of the bishop. Ten seconds well spent.', 'Je sluit de lijn van de loper. Tien seconden goed besteed.'] } },
      { fen: 'start', moves: 'd4 d5 Bf4 c5 e3 Qb6', marks: 'R:b6b2 R:c5d4', claim: 'w', text: ['Signal two: the queen comes out and attacks something. Is the pawn on b2 really in danger, or is it a chance for you?', 'Signaal twee: de dame komt naar buiten en valt iets aan. Is pion b2 echt in gevaar, of is het een kans voor jou?'],
        ask: { move: 'Nc3', good: ['If she takes on b2, you take on d5 and threaten a fork on c7. You could only see that by stopping.', 'Slaat ze op b2, dan sla jij op d5 en dreigt er een vork op c7. Dat zie je alleen als je even stopt.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+', marks: 'R:b4e1 G:c1d2', text: ['Signal three: the pawns in the centre have changed. Choose a plan now, then the next five moves go quickly: how do you solve the check calmly?', 'Signaal drie: de pionnen in het centrum zijn veranderd. Kies nu een plan, dan gaan de volgende vijf zetten snel: hoe los je het schaak rustig op?'],
        ask: { move: 'Bd2|Nbd2', good: ['Calm and solid. In blitz a simple plan is worth more than a sharp one you half remember.', 'Rustig en stevig. In blitz is een eenvoudig plan meer waard dan een scherp plan dat je half kent.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'e4 c6 d4 d5 exd5', text: ['Do you have to think for long here?', 'Moet je hier lang nadenken?'], options: [['Yes, about every possible move', 'Ja, over elke mogelijke zet'], ['Only if I have white', 'Alleen als ik wit heb'], ['No, I take back at once', 'Nee, ik sla meteen terug']], right: 2, why: ['Taking back with the pawn is the natural move. Save your time.', 'Terugslaan met de pion is de logische zet. Bewaar je tijd.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', text: ['Knight and bishop both look at f7. What do you play?', 'Paard en loper kijken allebei naar f7. Wat speel je?'], move: 'd5', why: ['The only good way to stop the attack: close the diagonal.', 'De enige goede manier om de aanval te stoppen: sluit de diagonaal.'] },
      { fen: 'start', moves: ITALIAN, text: ['When do you take extra time in blitz?', 'Wanneer neem je in blitz extra tijd?'], options: [['When pieces touch each other or the pawns change', 'Als stukken elkaar raken of de pionnen veranderen'], ['In the first five moves', 'Bij de eerste vijf zetten'], ['Never', 'Nooit']], right: 0, why: ['Those are the moments when games are decided.', 'Op die momenten worden partijen beslist.'] },
    ],
  },
  {
    id: 'blitz-plans', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: openings with a fixed plan', 'Blitz: openingen met een vast plan'],
    idea: ['Knowing your plan saves more time than knowing more moves.', 'Je plan kennen scheelt meer tijd dan meer zetten kennen.'],
    steps: [
      { fen: 'start', moves: ITALIAN, marks: 'G:c2c3 G:d3d4', text: ['Take the Italian. You don’t need to know twenty moves, only the plan: c3, the rook to e1, and d4 when it is ready.', 'Neem het Italiaans. Je hoeft geen twintig zetten te kennen, alleen het plan: c3, de toren naar e1, en d4 als het kan.'],
        ask: { move: 'c3', good: ['Step one. It also gives your bishop a way back to c2.', 'Stap één. Het geeft je loper ook een weg terug naar c2.'] } },
      { moves: 'O-O h3 a6', marks: 'G:f1e1 Y:g4', text: ['The small move h3 keeps knight and bishop away from g4. Now step two.', 'Het kleine zetje h3 houdt paard en loper weg van g4. Nu stap twee.'],
        ask: { move: 'Re1|a4|Bb3|Nbd2|b4', good: ['The rook supports e4, so that you can push d4 later.', 'De toren steunt e4, zodat je later d4 kunt doorduwen.'] } },
      { fen: 'start', moves: CARO, side: 'b', marks: 'G:f5 G:c6c5', text: ['Now with Black, the Caro-Kann. The bishop is outside, the pawns on d5 and e6 stand firm: how do you attack White’s centre?', 'Nu met zwart, de Caro-Kann. De loper staat buiten, pionnen d5 en e6 staan stevig: hoe val je het witte centrum aan?'],
        ask: { move: 'c5|Nd7|Ne7', good: ['That is the plan in every Advance Variation: bishop out, e6, then c5.', 'Dat is het plan in elke doorschuifvariant: loper naar buiten, e6, dan c5.'] } },
      { fen: 'start', moves: `${CARO} c5 O-O Nc6`, side: 'b', marks: 'G:c6d4 G:c5d4', text: ['Everything points at d4. With a plan like this you only have to ask: is something hanging, and what is the next step?', 'Alles wijst naar d4. Met zo’n plan hoef je alleen nog te vragen: staat er iets in, en wat is de volgende stap?'] },
    ],
    quiz: [
      { fen: 'start', moves: ITALIAN, text: ['What is White’s plan in this position?', 'Wat is het plan van wit in deze stelling?'], options: [['Bring the queen out early', 'Vroeg de dame naar buiten brengen'], ['Prepare d4 with c3 and the rook on e1', 'Met c3 en de toren op e1 d4 voorbereiden'], ['Push the pawns in front of the king', 'De pionnen voor de koning opduwen']], right: 1, why: ['When d4 comes, your pieces are ready for an open centre.', 'Als d4 komt, staan je stukken klaar voor een open centrum.'] },
      { fen: 'start', moves: CARO, text: ['Hit White’s centre.', 'Val het witte centrum aan.'], move: 'c5', why: ['The pawn attacks d4, the support of e5.', 'De pion valt d4 aan, de steun van e5.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5', text: ['What is better for blitz?', 'Wat is beter voor blitz?'], options: [['A new opening each game', 'Elke partij een nieuwe opening'], ['Twenty moves by heart without knowing why', 'Twintig zetten uit je hoofd zonder te weten waarom'], ['A few openings whose plan you know', 'Een paar openingen waarvan je het plan kent']], right: 2, why: ['Your opponent will soon play something you did not learn. A plan still helps you then.', 'Je tegenstander speelt al snel iets wat je niet geleerd hebt. Een plan helpt je dan nog steeds.'] },
    ],
  },
  {
    id: 'blitz-30-seconds', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: thirty seconds left', 'Blitz: nog dertig seconden'],
    idea: ['Keep it simple, keep your king safe, keep playing.', 'Houd het simpel, houd je koning veilig, blijf spelen.'],
    steps: [
      { fen: ROOK_TRADE, marks: 'G:c1c8', claim: 'w+', text: ['Half a minute left and you are a bishop up. Every piece that disappears makes it easier: trade.', 'Nog een halve minuut en je staat een loper voor. Elk stuk dat verdwijnt maakt het makkelijker: ruil.'],
        ask: { move: 'Rxc8+', good: ['Now Black has nothing left to attack you with.', 'Nu heeft zwart niets meer om je mee aan te vallen.'] } },
      { fen: LUFT, marks: 'R:d8d1', claim: 'w+', text: ['The second habit: make air for your king before you get into time trouble. Do it now.', 'De tweede gewoonte: geef je koning lucht voordat je in tijdnood komt. Doe het nu.'],
        ask: { move: 'h3|g3|g4|f4|f3', good: ['Mate on the back rank is the most common accident in the last seconds.', 'Mat op de onderste rij is een bekend ongeluk in de laatste seconden.'] } },
      { fen: '3q2k1/5ppp/p7/8/8/4N3/P4PPP/3Q2K1 w - - 0 1', marks: 'G:d1d8', claim: 'w+', text: ['The third habit, on every move: first check, then captures, then threats. It takes one second and it is worth a whole game here.', 'De derde gewoonte, bij elke zet: eerst schaak, dan slaan, dan dreigen. Het kost één seconde en is hier een hele partij waard.'],
        ask: { move: 'Qxd8#', good: ['Mate. Black put his queen opposite yours and forgot that the back rank is weak.', 'Mat. Zwart zette zijn dame tegenover die van jou en vergat dat de onderste rij zwak is.'] } },
      { fen: WALK, marks: 'G:g2f3 G:f3e4', claim: 'w+', text: ['And if nothing is going on? Make a useful move straight away, such as bringing your king closer.', 'En als er niets aan de hand is? Doe meteen een nuttige zet, zoals je koning dichterbij brengen.'],
        ask: { move: 'Kf3', good: ['No calculating needed. Thirty seconds is a lot if you spend one second per move.', 'Rekenen is niet nodig. Dertig seconden is veel als je één seconde per zet gebruikt.'] } },
    ],
    quiz: [
      { fen: ROOK_TRADE, text: ['You are a bishop up and have little time. What do you trade first?', 'Je staat een loper voor en hebt weinig tijd. Wat ruil je als eerste?'], options: [['The rooks', 'De torens'], ['As many pawns as possible', 'Zo veel mogelijk pionnen'], ['Nothing', 'Niets']], right: 0, why: ['Without rooks Black has no threats left. You need your pawns to win later.', 'Zonder torens heeft zwart geen dreigingen meer. Je pionnen heb je later nodig om te winnen.'] },
      { fen: '3q2k1/5ppp/p7/8/8/4N3/P4PPP/3Q2K1 w - - 0 1', text: ['Five seconds left. Check, capture, threat:', 'Nog vijf seconden. Schaak, slaan, dreigen:'], move: 'Qxd8#', why: ['One fixed routine, and you don’t miss this.', 'Eén vaste routine, en je mist dit niet.'] },
      { fen: LUFT, text: ['When do you make air for your king?', 'Wanneer geef je je koning lucht?'], options: [['When you are in check', 'Als je schaak staat'], ['Before you get into time trouble', 'Voordat je in tijdnood komt'], ['Only in the endgame', 'Alleen in het eindspel']], right: 1, why: ['In time trouble you forget the back rank. Solve it while you can still think.', 'In tijdnood vergeet je de onderste rij. Los het op zolang je nog kunt nadenken.'] },
    ],
  },
  {
    id: 'rapid-clock', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: dividing your time', 'Rapid: je tijd over de partij verdelen'],
    idea: ['Ten minutes is enough, if you spend them where it matters.', 'Tien minuten is genoeg, als je ze op de goede plek uitgeeft.'],
    steps: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Nf3 Re8 Qc2 c6 O-O Nf8', text: ['Ten minutes, roughly: one for the opening, six for the middlegame and three for the endgame. This is where the opening ends, so have about nine minutes left.', 'Tien minuten, grofweg: één voor de opening, zes voor het middenspel en drie voor het eindspel. Hier houdt de opening op, dus heb dan nog zo’n negen minuten.'] },
      { marks: 'G:b1 Y:b4 Y:b5', text: ['This is a moment to think for a whole minute, because you are choosing a plan for the next ten moves. White often plays his b-pawn forward here to make a weak pawn.', 'Dit is een moment om een hele minuut na te denken, want je kiest een plan voor de volgende tien zetten. Wit speelt hier vaak zijn b-pion naar voren om een zwakke pion te maken.'],
        ask: { move: 'Rab1|Rae1|h3|Rfe1|Ne5|Rac1', good: ['Once you have a plan, the moves that go with it need only a few seconds.', 'Heb je eenmaal een plan, dan kosten de zetten die erbij horen maar een paar seconden.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6', marks: 'G:c4f7 Y:b7', claim: 'w', text: ['The second moment to think: when it looks as if there is something to win. Take your time here, what do you see?', 'Het tweede moment om na te denken: als er iets te halen lijkt. Neem hier je tijd, wat zie je?'],
        ask: { move: 'Qb3', good: ['A double attack on f7 and b7. You know it from Morphy, and a minute is a fair price for it.', 'Een dubbele aanval op f7 en b7. Je kent hem van Morphy, en een minuut is er een eerlijke prijs voor.'] } },
      { fen: WALK, marks: 'G:g2f3', claim: 'w+', text: ['And this is why you keep three minutes. A winning endgame still has to be won, and without time that goes wrong.', 'En hierom bewaar je drie minuten. Een gewonnen eindspel moet je nog wel winnen, en zonder tijd gaat dat mis.'],
        ask: { move: 'Kf3', good: ['King to the middle first. Simple, but you need a calm head for it.', 'Eerst de koning naar het midden. Simpel, maar je moet er wel rustig voor kunnen zijn.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6', text: ['You play ten minutes and have used three of them on these three moves. What is the problem?', 'Je speelt tien minuten en hebt er drie gebruikt voor deze drie zetten. Wat is het probleem?'], options: [['None, the opening matters most', 'Geen, de opening is het belangrijkst'], ['You played too fast', 'Je speelde te snel'], ['You will miss that time later, when it gets difficult', 'Je mist die tijd straks, als het moeilijk wordt']], right: 2, why: ['Opening moves you can learn at home. Middlegame decisions you cannot.', 'Openingszetten kun je thuis leren. Beslissingen in het middenspel niet.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6', text: ['There is something to win here. Take your time.', 'Hier valt iets te winnen. Neem je tijd.'], move: 'Qb3', why: ['Two weak spots with one move.', 'Twee zwakke plekken met één zet.'] },
      { fen: WALK, text: ['How much time do you want to have left when the endgame starts?', 'Hoeveel tijd wil je over hebben als het eindspel begint?'], options: [['About three of your ten minutes', 'Ongeveer drie van je tien minuten'], ['Ten seconds is plenty', 'Tien seconden is genoeg'], ['It makes no difference', 'Dat maakt niet uit']], right: 0, why: ['In the endgame one tempo decides. You want to be able to count then.', 'In het eindspel beslist één tempo. Dan wil je kunnen tellen.'] },
    ],
  },
  {
    id: 'rapid-openings', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: openings you learn from', 'Rapid: openingen waarin je leert'],
    idea: ['With more time you can try positions that make you better.', 'Met meer tijd kun je stellingen proberen waar je beter van wordt.'],
    steps: [
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6', marks: 'G:f1b5', text: ['In bullet you play what you know. Rapid is the place to try something new, like the Ruy Lopez: how does it start?', 'In bullet speel je wat je kent. Rapid is de plek om iets nieuws te proberen, zoals het Spaans: hoe begint dat?'],
        ask: { move: 'Bb5', good: ['The bishop puts slow pressure on e5. You learn patience from this.', 'De loper zet langzame druk op e5. Hier leer je geduld van.'] } },
      { moves: 'a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O', marks: 'Y:e4 Y:e5 Y:d4', text: ['Nothing has been traded and all the pieces are still there. Positions like this teach you to make plans, because there is nothing to take.', 'Er is niets geruild en alle stukken staan er nog. Van zulke stellingen leer je plannen maken, want er valt niets te slaan.'] },
      { fen: 'start', moves: 'd4 d5', marks: 'G:c2c4', text: ['Another good school: the Queen’s Gambit. Which move belongs to it?', 'Nog een goede leerschool: het damegambiet. Welke zet hoort daarbij?'],
        ask: { move: 'c4', good: ['Pawn structures, open files, weak pawns: everything from the strategy lessons comes back here.', 'Pionstructuren, open lijnen, zwakke pionnen: alles uit de strategielessen komt hier terug.'] } },
      { fen: 'start', moves: 'd4 d5 c4 c6 Nf3', side: 'b', marks: 'R:c8f5', text: ['After the game you look up one thing: the first move you did not know. For instance here, where [Bf5] comes too early in the Slav: what is better?', 'Na de partij zoek je één ding op: de eerste zet die je niet kende. Bijvoorbeeld hier, waar [Bf5] in het Slavisch te vroeg komt: wat is beter?'],
        ask: { move: 'Nf6|e6', good: ['First the knight. One new move per game is enough: after twenty games you know twenty.', 'Eerst het paard. Eén nieuwe zet per partij is genoeg: na twintig partijen ken je er twintig.'] } },
    ],
    quiz: [
      { fen: 'start', text: ['In which games do you try a new opening?', 'In welke partijen probeer je een nieuwe opening?'], options: [['In bullet', 'In bullet'], ['In rapid', 'In rapid'], ['Never', 'Nooit']], right: 1, why: ['There you have time to think when you don’t know the next move.', 'Daar heb je tijd om na te denken als je de volgende zet niet kent.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6', text: ['Start the Ruy Lopez.', 'Begin het Spaans.'], move: 'Bb5', why: ['The bishop attacks the knight that protects e5.', 'De loper valt het paard aan dat e5 dekt.'] },
      { fen: 'start', moves: 'd4 d5 c4 c6 Nf3', text: ['What do you look up after the game?', 'Wat zoek je op na de partij?'], options: [['The first move you did not know', 'De eerste zet die je niet kende'], ['All moves of both players', 'Alle zetten van beide spelers'], ['Nothing, the next game is waiting', 'Niets, de volgende partij wacht']], right: 0, why: ['One small thing per game sticks. Everything at once does not.', 'Eén klein ding per partij blijft hangen. Alles tegelijk niet.'] },
    ],
  },
  {
    id: 'rapid-winning', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: finishing a won position', 'Rapid: een gewonnen stelling rustig uitspelen'], practice: ['dame', 'toren', 'dame-pion'],
    idea: ['No hurry and no tricks: take away his chances, then win.', 'Geen haast en geen trucjes: neem zijn kansen weg en win dan.'],
    steps: [
      { fen: ROOK_TRADE, marks: 'R:c8c1 Y:e3', claim: 'w+', text: ['You are a whole bishop up. First question: what can your opponent still do? Only his rook is dangerous, so what do you do?', 'Je staat een hele loper voor. Eerste vraag: wat kan je tegenstander nog? Alleen zijn toren is gevaarlijk, dus wat doe je?'],
        ask: { move: 'Rxc8+', good: ['Trade pieces, keep pawns. Your extra bishop now counts for everything.', 'Ruil stukken, houd pionnen. Je extra loper telt nu voor alles.'] } },
      { fen: WALK, marks: 'G:g2f3 G:f3e4 G:e4d5', claim: 'w+', text: ['Second question: which of your pieces can still get better? You have time, so improve it first.', 'Tweede vraag: welk stuk van jou kan nog beter staan? Je hebt de tijd, dus verbeter dat eerst.'],
        ask: { move: 'Kf3', good: ['The king walks to the middle and goes to fetch the pawns on the queenside.', 'De koning loopt naar het midden en haalt de pionnen op de damevleugel op.'] } },
      { fen: '8/5pk1/8/pB6/2p5/P5P1/5PK1/8 w - - 0 1', marks: 'R:c4c1 G:b5c4', claim: 'w+', text: ['Third question: does he have a passed pawn? That is always his best chance, so deal with it before anything else.', 'Derde vraag: heeft hij een vrijpion? Dat is altijd zijn beste kans, dus reken daar eerst mee af.'],
        ask: { move: 'Bxc4', good: ['Gone. Black has nothing left to hope for.', 'Weg. Zwart heeft niets meer om op te hopen.'] } },
      { fen: '8/5P1k/8/5K2/8/8/8/8 w - - 0 1', marks: 'G:f7f8 Y:h7', claim: 'w+', text: ['And at the very end: stop for one second. A new queen on f8 would be stalemate, so which piece do you take instead?', 'En helemaal op het eind: stop nog één seconde. Een nieuwe dame op f8 zou pat zijn, dus welk stuk neem je dan?'],
        ask: { move: 'f8=R', good: ['A rook leaves the king a move, and a rook is enough to win. Always ask: does he still have a move?', 'Een toren laat de koning een zet, en een toren is genoeg om te winnen. Vraag altijd: kan hij nog zetten?'] } },
    ],
    quiz: [
      { fen: ROOK_TRADE, text: ['You are a piece up. What do you like to trade?', 'Je staat een stuk voor. Wat ruil je graag?'], options: [['Pieces', 'Stukken'], ['Pawns', 'Pionnen'], ['Nothing', 'Niets']], right: 0, why: ['Fewer pieces means fewer tricks. And you need pawns to make a queen.', 'Minder stukken betekent minder trucjes. En pionnen heb je nodig om een dame te halen.'] },
      { fen: '8/5pk1/8/pB6/2p5/P5P1/5PK1/8 w - - 0 1', text: ['What is the first thing you do?', 'Wat doe je als eerste?'], move: 'Bxc4', why: ['The passed pawn was his only chance.', 'De vrijpion was zijn enige kans.'] },
      { fen: WALK, text: ['You are winning and have four minutes left. What helps most?', 'Je staat gewonnen en hebt nog vier minuten. Wat helpt het meest?'], options: [['Play fast, then it is over sooner', 'Snel spelen, dan is het eerder klaar'], ['Ask on each move what he is threatening', 'Bij elke zet vragen wat hij dreigt'], ['Look for a beautiful mate', 'Een mooi mat zoeken']], right: 1, why: ['Won positions are mostly lost by one careless move. You have the time, so use it.', 'Gewonnen stellingen gaan meestal mis door één slordige zet. Je hebt de tijd, dus gebruik die.'] },
    ],
  },
]
