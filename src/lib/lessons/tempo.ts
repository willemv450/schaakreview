import type { Lesson } from './types'

const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6'
const CARO = 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2'
const LONDON = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6'
const ROOK_TRADE = '2rk4/5pp1/p6p/1p6/8/1P2B3/P4PPP/2R3K1 w - - 0 1'
const WALK = '8/5pk1/p5p1/1p6/8/1P2B1P1/P4PK1/8 w - - 0 1'
const LUFT = '3r2k1/5ppp/8/8/8/8/Q4PPP/6K1 w - - 0 1'
const LADDER = '8/8/8/4k3/R7/1R6/8/6K1 w - - 0 1'

// De tijden zijn vuistregels van onszelf, geen wetten. De schaakzetten zijn net als overal door Stockfish gekeurd.
export const TEMPO: Lesson[] = [
  {
    id: 'bullet-clock', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: spending your minute', 'Bullet: je minuut verdelen'],
    idea: ['Sixty seconds, forty moves. Where do they go?', 'Zestig seconden, veertig zetten. Waar gaan ze heen?'],
    steps: [
      { fen: 'start', marks: 'G:e2e4', text: ['One minute for forty moves is a second and a half per move. So thinking long on one move always costs you another one. That is why you should know your first move before the game starts, such as [e4].', 'Eén minuut voor veertig zetten is anderhalve seconde per zet. Lang nadenken over de ene zet kost je dus altijd een andere. Weet daarom al vóór de partij wat je eerste zet is, zoals [e4].'] },
      { moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6', marks: 'G:g1 G:f3 G:c4', text: ['Rule of thumb: be finished with the first ten moves after ten seconds. That only works if you know the moves already, so always play the same openings.', 'Vuistregel: na tien seconden heb je de eerste tien zetten gedaan. Dat lukt alleen als je de zetten al kent, dus speel altijd dezelfde openingen.'] },
      { marks: 'G:c2c3 G:h2h3 G:f1e1', text: ['Nothing is happening in this position. Don’t look for the best move, play a safe one right away.', 'In deze stelling gebeurt niets. Zoek niet naar de beste zet, maar speel meteen een veilige.'],
        ask: { move: 'c3|h3|a4|Nc3|Re1|Nbd2|Bb3|a3|Bg5', good: ['Good enough is good enough. Save your seconds for the moment when a piece is in danger.', 'Goed genoeg is goed genoeg. Bewaar je seconden voor het moment dat er een stuk gevaar loopt.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6', marks: 'R:c6e5 Y:e5', claim: 'w', text: ['Pieces are touching each other now: this is worth three seconds. What is the simplest answer?', 'Nu raken de stukken elkaar: dit is wel drie seconden waard. Wat is het simpelste antwoord?'],
        ask: { move: 'Nxc6', good: ['Trade and stay a pawn ahead. Fewer pieces also means less to think about.', 'Ruilen en een pion voor blijven. Met minder stukken hoef je ook minder na te denken.'] } },
      { moves: 'dxc6', marks: 'G:d2d3 G:b1c3', claim: 'w', text: ['You are a pawn up. Now play quick, normal moves such as [d3] and [Nc3]. Look at the clock while your opponent is thinking, not during your own turn.', 'Je staat een pion voor. Speel nu snelle, gewone zetten zoals [d3] en [Nc3]. Kijk op de klok als je tegenstander nadenkt, niet in je eigen beurt.'] },
    ],
    quiz: [
      { fen: 'start', moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Be7', text: ['You have 50 seconds left and this is on the board. How long do you think?', 'Je hebt nog 50 seconden en dit staat op het bord. Hoe lang denk je na?'], options: [['Hardly, I play a safe move', 'Nauwelijks, ik speel een veilige zet'], ['Ten seconds, the centre matters', 'Tien seconden, het centrum is belangrijk'], ['Until I find the best move', 'Tot ik de beste zet vind']], right: 0, why: ['No piece is in danger and there is no threat. You need those seconds later.', 'Geen stuk loopt gevaar en er is geen dreiging. Die seconden heb je later nodig.'] },
      { fen: 'start', moves: 'e4 d5 exd5 Qxd5 Nc3 Qe5+', text: ['You are in check. Solve it quickly with a move that also brings out a piece.', 'Je staat schaak. Los het snel op met een zet die ook een stuk in het spel brengt.'], move: 'Be2|Nge2', why: ['The piece stops the check and is out at the same time. No need to think any longer than that.', 'Het stuk stopt het schaak en doet meteen mee. Langer nadenken is niet nodig.'] },
      { fen: 'start', text: ['When do you look at your clock?', 'Wanneer kijk je op je klok?'], options: [['Never, it only makes you nervous', 'Nooit, dat maakt je maar zenuwachtig'], ['When less than five seconds are left', 'Als er minder dan vijf seconden over zijn'], ['While your opponent is thinking', 'Terwijl je tegenstander nadenkt']], right: 2, why: ['Then it costs you nothing.', 'Dan kost het je niets.'] },
    ],
  },
  {
    id: 'bullet-premoves', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: openings on autopilot', 'Bullet: openingen die vanzelf gaan'],
    idea: ['A fixed setup saves time, but a premove can cost you a piece.', 'Een vaste opstelling scheelt tijd, maar een premove kan je een stuk kosten.'],
    steps: [
      { fen: 'start', moves: LONDON, marks: 'G:d4 G:f4 G:e3 G:f3', text: ['In bullet you want an opening that hardly changes. With the London System you can make nearly the same moves against almost everything.', 'In bullet wil je een opening die nauwelijks verandert. Met het Londensysteem kun je tegen bijna alles dezelfde zetten doen.'] },
      { marks: 'R:d6f4', text: ['A premove is a move you enter before your opponent has moved. It is played even if the position has changed, as long as it is legal. Here you could miss that Black attacks your bishop on f4.', 'Een premove is een zet die je al invoert voordat je tegenstander heeft gezet. Hij wordt ook gespeeld als de stelling veranderd is, zolang hij maar mag. Hier zou je kunnen missen dat zwart je loper op f4 aanvalt.'] },
      { fen: 'start', moves: 'd4 e5', marks: 'R:e5f4', claim: 'w', text: ['That goes wrong here. If you had premoved [Bf4], you would lose a bishop to a pawn: so what do you play instead?', 'Hier gaat dat mis. Had je [Bf4] al als premove ingevoerd, dan was je een loper kwijt aan een pion: wat speel je dus wel?'],
        ask: { move: 'dxe5', good: ['Just take. So on move two, always look first.', 'Gewoon slaan. Op zet twee kijk je dus altijd eerst.'] } },
      { fen: 'start', moves: 'e4 e5 Qh5', side: 'b', marks: 'R:h5e5 R:h5f7', text: ['The same with Black. Many players premove [g6] against a queen, but then [Qxe5+] costs you a rook: what is good?', 'Met zwart net zo. Veel spelers voeren [g6] al in tegen een dame, maar dan kost [Qxe5+] je een toren: wat is wel goed?'],
        ask: { move: 'Nc6|Qe7|d6', good: ['First protect e5, then chase the queen.', 'Eerst e5 dekken, daarna de dame opjagen.'] } },
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5', side: 'b', marks: 'G:e6d5', text: ['Recapturing is the safest premove. If your opponent does something else, the move is not possible and nothing happens.', 'Terugslaan is de veiligste premove. Doet je tegenstander iets anders, dan kan de zet niet en gebeurt er niets.'],
        ask: { move: 'exd5|Nxd5', good: ['You knew this move before White had even taken. That is what premoves are for.', 'Deze zet wist je al voordat wit geslagen had. Daar zijn premoves voor.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6', text: ['Which premove is the safest?', 'Welke premove is het veiligst?'], options: [['A developing move', 'Een ontwikkelingszet'], ['Taking back', 'Terugslaan'], ['A check', 'Een schaak']], right: 1, why: ['It only happens when your opponent really takes. Otherwise it is simply cancelled.', 'Die gebeurt alleen als je tegenstander echt slaat. Anders vervalt hij gewoon.'] },
      { fen: 'start', moves: 'e4 e5 Bc4 Nc6 Qh5', text: ['You are Black and wanted to premove [Nf6]. Look first: what do you play instead?', 'Jij hebt zwart en wilde [Nf6] als premove invoeren. Kijk eerst: wat speel je wel?'], move: 'g6|Qe7', why: ['After [Nf6] White mates with [Qxf7#]. Queen and bishop both look at f7, so stop that first.', 'Na [Nf6] geeft wit mat met [Qxf7#]. Dame en loper kijken allebei naar f7, dus houd dat eerst tegen.'] },
      { fen: 'start', moves: LONDON, text: ['Why is a fixed setup useful in bullet?', 'Waarom is een vaste opstelling handig in bullet?'], options: [['It wins by force', 'Je wint er altijd mee'], ['Your opponent does not know it', 'Je tegenstander kent hem niet'], ['You save time for later', 'Je houdt tijd over voor later']], right: 2, why: ['Ten moves you don’t have to think about give you ten more seconds in the fight.', 'Tien zetten waar je niet over na hoeft te denken, geven je tien seconden extra in het gevecht.'] },
    ],
  },
  {
    id: 'bullet-flag', category: 'tempo', tempo: 'bullet', side: 'w', name: ['Bullet: winning on time', 'Bullet: winnen op tijd'], practice: ['twee-torens', 'dame'],
    idea: ['How to win on the clock without losing on it yourself.', 'Zo win je op de klok zonder er zelf op te verliezen.'],
    steps: [
      { fen: LADDER, marks: 'B:a4h4 Y:b3', claim: 'w+', text: ['Ten seconds each and you have two rooks. The rook on a4 already keeps the king from going down. Use the other rook: how do you start?', 'Allebei nog tien seconden en jij hebt twee torens. De toren op a4 houdt de koning al tegen: hij kan niet naar beneden. Gebruik de andere toren: hoe begin je?'],
        ask: { move: 'Rb5+', good: ['This is called the ladder. One rook holds a rank, the other gives check on the next one. You can play this mate without thinking.', 'Dit heet de trap. De ene toren houdt een rij vast, de andere geeft schaak op de volgende. Dit mat kun je spelen zonder na te denken.'] } },
      { fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', marks: 'R:g5g6 Y:h7', text: ['In a hurry people play [Qg6] here, and that is stalemate: half a point gone. Mate is one move away: where is it?', 'In de haast speelt men hier [Qg6], en dat is pat: een half punt weg. Mat is één zet weg: waar?'],
        ask: { move: 'Qg7#', good: ['Right next to the king, protected by your own king.', 'Vlak naast de koning, gedekt door je eigen koning.'] } },
      { fen: LUFT, marks: 'R:d8d1 Y:g1', claim: 'w+', text: ['You are winning, but mate on d1 is threatened. One small move takes care of it for good: which?', 'Je staat gewonnen, maar er dreigt mat op d1. Eén klein zetje lost het voorgoed op: welk?'],
        ask: { move: 'h3|g3|g4|f4|f3', good: ['Air for your king. Now you can keep playing fast without looking at the back rank each time.', 'Lucht voor je koning. Nu kun je snel doorspelen zonder telkens naar de onderste rij te kijken.'] } },
      { fen: '8/8/8/1k6/8/5K2/6P1/8 w - - 0 1', marks: 'G:g2g8', claim: 'w+', text: ['Running out of time is a loss, unless your opponent cannot possibly mate you any more: then it is a draw. So with one pawn left you can still win on time.', 'Door je tijd gaan is verlies, behalve als je tegenstander je onmogelijk nog mat kan zetten: dan is het remise. Met één pion kun je dus nog op tijd winnen.'] },
      { fen: '4k3/8/8/8/8/8/5N2/4K3 w - - 0 1', marks: 'Y:f2', claim: '=', text: ['With only a knight or only a bishop you cannot mate. So don’t give away your last pawn when you are ahead on the clock.', 'Met alleen een paard of alleen een loper kun je niet mat geven. Geef dus je laatste pion niet weg als je op de klok voorstaat.'] },
    ],
    quiz: [
      { fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', text: ['Two seconds left. Give mate, but don’t play [Qc7]: that is stalemate.', 'Nog twee seconden. Geef mat, maar speel niet [Qc7]: dat is pat.'], move: 'Qc8#', why: ['The queen gives check along the back rank, and your king guards a7 and b7.', 'De dame geeft schaak over de onderste rij, en je koning bewaakt a7 en b7.'] },
      { fen: '4k3/8/8/8/8/8/5N2/4K3 w - - 0 1', text: ['Black’s time runs out in this position. What is the result?', 'De tijd van zwart is op in deze stelling. Wat is de uitslag?'], options: [['Draw', 'Remise'], ['White wins', 'Wit wint'], ['Black wins', 'Zwart wint']], right: 0, why: ['White can never mate with one knight, so it is a draw.', 'Wit kan met één paard nooit mat geven, dus is het remise.'] },
      { fen: LADDER, text: ['You are winning, with six seconds each. What do you do?', 'Je staat gewonnen, met allebei zes seconden. Wat doe je?'], options: [['Look for the fastest mate', 'Het snelste mat zoeken'], ['Play a mate you know by heart', 'Een mat spelen dat je uit je hoofd kent'], ['Offer a draw', 'Remise aanbieden']], right: 1, why: ['One second of thinking costs more here than five extra moves.', 'Eén seconde nadenken kost hier meer dan vijf extra zetten.'] },
    ],
  },
  {
    id: 'blitz-think', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: when to think', 'Blitz: wanneer je nadenkt'],
    idea: ['Three signals that tell you to stop and look.', 'Drie signalen waarbij je moet stoppen en kijken.'],
    steps: [
      { fen: 'start', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+', side: 'b', marks: 'R:f6', text: ['In blitz you cannot think about everything. This is easy: you are in check and you take back right away. With which pawn does your king stay safest?', 'In blitz kun je niet overal over nadenken. Dit is makkelijk: je staat schaak en slaat meteen terug. Met welke pion blijft je koning het veiligst?'],
        ask: { move: 'exf6', good: ['With the e-pawn, all three pawns stay in front of the king after castling. Decide that once at home, and it costs you no time.', 'Met de e-pion blijven er na de rokade drie pionnen voor je koning staan. Bedenk dat één keer thuis, dan kost het je geen tijd.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', side: 'b', marks: 'R:g5f7 R:c4f7', text: ['Signal one: two enemy pieces look at the same square. Stop here and take your time: what helps against the attack on f7?', 'Signaal één: twee vijandelijke stukken kijken naar hetzelfde veld. Stop hier en neem je tijd: wat helpt tegen de aanval op f7?'],
        ask: { move: 'd5', good: ['You close the line of the bishop. Ten seconds well spent.', 'Je sluit de lijn van de loper. Tien seconden goed besteed.'] } },
      { fen: 'start', moves: 'd4 d5 Bf4 c5 e3 Qb6', marks: 'R:b6b2 R:c5d4', claim: 'w', text: ['Signal two: the queen comes out and attacks something. Is the pawn on b2 really in danger, or is it a chance for you?', 'Signaal twee: de dame komt naar buiten en valt iets aan. Is pion b2 echt in gevaar, of is het een kans voor jou?'],
        ask: { move: 'Nc3', good: ['If she takes on b2, you take on d5 and threaten a fork on c7. You could only see that by stopping.', 'Slaat ze op b2, dan sla jij op d5 en dreigt er een vork op c7. Dat zie je alleen als je even stopt.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+', marks: 'R:b4e1 Y:c1 Y:b1', text: ['Signal three: you are in check. Nothing can take the bishop on b4, so you move your king or put something in between. Which piece do you put in between?', 'Signaal drie: je staat schaak. Je kunt de loper op b4 niet slaan, dus je verzet je koning of je zet er iets tussen. Welk stuk zet je ertussen?'],
        ask: { move: 'Bd2|Nbd2', good: ['The piece stops the check and joins the game. Black may now take on e4, but even then it is about equal.', 'Het stuk stopt het schaak en doet meteen mee. Zwart mag nu op e4 slaan, maar ook dan staat het ongeveer gelijk.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'e4 c6 d4 d5 exd5', text: ['Do you have to think for long here?', 'Moet je hier lang nadenken?'], options: [['Yes, about every possible move', 'Ja, over elke mogelijke zet'], ['Only if I have white', 'Alleen als ik wit heb'], ['No, I take back at once', 'Nee, ik sla meteen terug']], right: 2, why: ['Taking back with the pawn is the natural move. Save your time.', 'Terugslaan met de pion is de logische zet. Bewaar je tijd.'] },
      { fen: 'start', moves: 'e4 e5 Bc4 Bc5 Qh5', text: ['You are Black. Queen and bishop both look at f7, and e5 is attacked too. What do you play?', 'Jij hebt zwart. Dame en loper kijken allebei naar f7, en e5 wordt ook aangevallen. Wat speel je?'], move: 'Qe7|Qf6', why: ['The queen protects f7 and e5 at once. Two threats solved with one move.', 'De dame dekt f7 en e5 tegelijk. Twee dreigingen opgelost met één zet.'] },
      { fen: 'start', moves: ITALIAN, text: ['When do you take extra time in blitz?', 'Wanneer neem je in blitz extra tijd?'], options: [['When pieces are attacked or you are in check', 'Als stukken aangevallen worden of je schaak staat'], ['In the first five moves', 'Bij de eerste vijf zetten'], ['Never', 'Nooit']], right: 0, why: ['One wrong move there costs you a piece or the game. In quiet positions you can play quickly.', 'Eén verkeerde zet kost je daar een stuk of de partij. In rustige stellingen kun je snel spelen.'] },
    ],
  },
  {
    id: 'blitz-plans', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: openings with a fixed plan', 'Blitz: openingen met een vast plan'],
    idea: ['Knowing your plan saves more time than knowing more moves.', 'Je plan kennen scheelt meer tijd dan meer zetten kennen.'],
    steps: [
      { fen: 'start', moves: ITALIAN, marks: 'G:c2c3 G:d3d4', text: ['Take the Italian. You don’t need to know twenty moves, only the plan: c3, the rook to e1, and d4 when it is ready.', 'Neem het Italiaans. Je hoeft geen twintig zetten te kennen, alleen het plan: c3, de toren naar e1, en d4 als het kan.'],
        ask: { move: 'c3', good: ['Step one. It also gives your bishop a way back to c2.', 'Stap één. Het geeft je loper ook een weg terug naar c2.'] } },
      { moves: 'O-O h3 a6', marks: 'G:f1e1 Y:g4', text: ['The small move h3 keeps knight and bishop away from g4. Now step two.', 'Het kleine zetje h3 houdt paard en loper weg van g4. Nu stap twee.'],
        ask: { move: 'Re1', good: ['From e1 the rook supports the pawn on e4, so that you can push d4 later.', 'Vanaf e1 steunt de toren pion e4, zodat je later d4 kunt spelen.'] } },
      { fen: 'start', moves: CARO, side: 'b', marks: 'G:f5 G:c6c5', text: ['Now with Black, the Caro-Kann. Your bishop is outside, and the pawns on d5 and e6 stand firm. Which pawn move attacks White’s centre?', 'Nu met zwart, de Caro-Kann. Je loper staat buiten, en de pionnen op d5 en e6 staan stevig. Welke pionzet valt het witte centrum aan?'],
        ask: { move: 'c5', good: ['Remember this plan for when White pushes his pawn to e5: bishop out, then e6, then c5.', 'Onthoud dit plan voor als wit zijn pion naar e5 speelt: loper naar buiten, dan e6, dan c5.'] } },
      { fen: 'start', moves: `${CARO} c5 O-O Nc6`, side: 'b', marks: 'G:c6d4 G:c5d4 B:f5g4 R:f3', text: ['Your knight and pawn both attack d4. The next step of the plan: your bishop can go to g4 and attack the knight on f3, which protects d4. If you know your plan, you don’t have to think for long.', 'Je paard en pion vallen allebei d4 aan. De volgende stap van het plan: je loper kan naar g4 en valt het paard op f3 aan, dat d4 dekt. Ken je je plan, dan hoef je niet lang na te denken.'] },
    ],
    quiz: [
      { fen: 'start', moves: ITALIAN, text: ['What is White’s plan in this position?', 'Wat is het plan van wit in deze stelling?'], options: [['Bring the queen out early', 'Vroeg de dame naar buiten brengen'], ['Prepare d4 with c3 and the rook on e1', 'Met c3 en de toren op e1 d4 voorbereiden'], ['Push the pawns in front of the king', 'De pionnen voor de koning opduwen']], right: 1, why: ['When d4 comes, your pieces are ready for an open centre.', 'Als d4 komt, staan je stukken klaar voor een open centrum.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O h3 a6 Re1 Ba7', text: ['Your pawn is on c3 and your rook on e1. Play the last step of the Italian plan.', 'Je pion staat op c3 en je toren op e1. Speel de laatste stap van het Italiaanse plan.'], move: 'd4', why: ['The pawn on c3 supports d4 and the rook protects e4. Now you have two pawns in the centre.', 'Pion c3 steunt d4 en de toren dekt e4. Nu heb je twee pionnen in het centrum.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5', text: ['What is better for blitz?', 'Wat is beter voor blitz?'], options: [['A new opening each game', 'Elke partij een nieuwe opening'], ['Twenty moves by heart without knowing why', 'Twintig zetten uit je hoofd zonder te weten waarom'], ['A few openings whose plan you know', 'Een paar openingen waarvan je het plan kent']], right: 2, why: ['Your opponent will soon play something you did not learn. A plan still helps you then.', 'Je tegenstander speelt al snel iets wat je niet geleerd hebt. Een plan helpt je dan nog steeds.'] },
    ],
  },
  {
    id: 'blitz-30-seconds', category: 'tempo', tempo: 'blitz', side: 'w', name: ['Blitz: thirty seconds left', 'Blitz: nog dertig seconden'],
    idea: ['Keep it simple, keep your king safe, keep playing.', 'Houd het simpel, houd je koning veilig, blijf spelen.'],
    steps: [
      { fen: ROOK_TRADE, marks: 'G:c1c8', claim: 'w+', text: ['Half a minute left and you are a bishop up. Every piece that disappears makes it easier: trade.', 'Nog een halve minuut en je staat een loper voor. Elk stuk dat verdwijnt maakt het makkelijker: ruil.'],
        ask: { move: 'Rxc8+', good: ['The king takes back and the rooks are gone. Black now has only pawns left, and you still have your bishop.', 'De koning slaat terug en de torens zijn weg. Zwart heeft nu alleen nog pionnen, en jij hebt je loper nog.'] } },
      { fen: LUFT, marks: 'R:d8d1', claim: 'w+', text: ['The second habit: make air for your king before you get into time trouble. Do it now.', 'De tweede gewoonte: geef je koning lucht voordat je in tijdnood komt. Doe het nu.'],
        ask: { move: 'h3|g3|g4|f4|f3', good: ['With this escape square the rook on d8 no longer threatens mate on d1. Now you can play on quickly.', 'Met dit vluchtveld dreigt de toren op d8 geen mat meer op d1. Nu kun je snel doorspelen.'] } },
      { fen: '3q2k1/5ppp/p7/8/8/4N3/P4PPP/3Q2K1 w - - 0 1', marks: 'G:d1d8', claim: 'w+', text: ['The third habit, on every move: first check, then captures, then threats. It takes one second and it is worth a whole game here.', 'De derde gewoonte, bij elke zet: eerst schaak, dan slaan, dan dreigen. Het kost één seconde en is hier een hele partij waard.'],
        ask: { move: 'Qxd8#', good: ['Mate. Black put his queen opposite yours and forgot that the back rank is weak.', 'Mat. Zwart zette zijn dame tegenover die van jou en vergat dat de onderste rij zwak is.'] } },
      { fen: WALK, marks: 'G:g2f3 G:f3e4', claim: 'w+', text: ['And if nothing is going on? Make a useful move straight away, such as bringing your king closer.', 'En als er niets aan de hand is? Doe meteen een nuttige zet, zoals je koning dichterbij brengen.'],
        ask: { move: 'Kf3', good: ['No calculating needed. Thirty seconds is a lot if you spend one second per move.', 'Rekenen is niet nodig. Dertig seconden is veel als je één seconde per zet gebruikt.'] } },
    ],
    quiz: [
      { fen: '3rk3/5ppp/p7/1p6/8/1P2N3/P4PPP/3R2K1 w - - 0 1', text: ['You are a knight up and have little time. Which trade makes it simpler?', 'Je staat een paard voor en hebt weinig tijd. Welke ruil maakt het simpeler?'], move: 'Rxd8+', why: ['Without rooks Black can hardly threaten anything. Your pawns stay on, because you need one to make a queen.', 'Zonder torens kan zwart bijna niets meer dreigen. Je pionnen houd je, want je hebt er een nodig om een dame te halen.'] },
      { fen: 'r5k1/1b3ppp/p7/8/8/4Q3/1P3PPP/4R1K1 w - - 0 1', text: ['Five seconds left. Look at the checks first: it is mate in two.', 'Nog vijf seconden. Kijk eerst naar de schaaks: het is mat in twee.'], move: 'Qe8+', why: ['Black has to take with the rook, and then [Rxe8#] is mate. If you always look at checks first, you won’t miss this.', 'Zwart moet met de toren slaan, en dan is [Rxe8#] mat. Kijk je altijd eerst naar schaaks, dan mis je dit niet.'] },
      { fen: LUFT, text: ['When do you make air for your king?', 'Wanneer geef je je koning lucht?'], options: [['When you are in check', 'Als je schaak staat'], ['Before you get into time trouble', 'Voordat je in tijdnood komt'], ['Only in the endgame', 'Alleen in het eindspel']], right: 1, why: ['In time trouble you forget the back rank. Solve it while you can still think.', 'In tijdnood vergeet je de onderste rij. Los het op zolang je nog kunt nadenken.'] },
    ],
  },
  {
    id: 'rapid-clock', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: dividing your time', 'Rapid: je tijd over de partij verdelen'],
    idea: ['Ten minutes is enough, if you spend them where it matters.', 'Tien minuten is genoeg, als je ze op de goede plek uitgeeft.'],
    steps: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7 Nf3 Re8 Qc2 c6 O-O Nf8', marks: 'Y:g1 Y:g8', text: ['Ten minutes, roughly: one for the opening, six for the middlegame and three for the endgame. Here both kings have castled, so the opening is over. You should have about nine minutes left.', 'Tien minuten, grofweg: één voor de opening, zes voor het middenspel en drie voor het eindspel. Hier hebben allebei de koningen gerokeerd, dus de opening is voorbij. Je hebt dan nog zo’n negen minuten.'] },
      { marks: 'G:b1 Y:b4 Y:b5', text: ['This is a moment to think for a whole minute, because you are choosing a plan for the next ten moves. White often plays his b-pawn forward here to make a weak pawn.', 'Dit is een moment om een hele minuut na te denken, want je kiest een plan voor de volgende tien zetten. Wit speelt hier vaak zijn b-pion naar voren om een zwakke pion te maken.'],
        ask: { move: 'Rab1|Rae1|h3|Rfe1|Ne5|Rac1', good: ['Once you have a plan, the moves that go with it need only a few seconds.', 'Heb je eenmaal een plan, dan kosten de zetten die erbij horen maar een paar seconden.'] } },
      { fen: 'start', moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6', marks: 'G:c4f7 Y:b7', claim: 'w', text: ['The second moment to think: when it looks as if there is something to win. Take your time here, what do you see?', 'Het tweede moment om na te denken: als er iets te halen lijkt. Neem hier je tijd, wat zie je?'],
        ask: { move: 'Qb3', good: ['The queen attacks f7 and b7 at once, and Black cannot protect both. A minute is a fair price for a move like this.', 'De dame valt f7 en b7 tegelijk aan, en zwart kan ze niet allebei dekken. Een minuut is een eerlijke prijs voor zo’n zet.'] } },
      { fen: WALK, marks: 'G:g2f3', claim: 'w+', text: ['And this is why you keep three minutes. A winning endgame still has to be won, and without time that goes wrong.', 'En hierom bewaar je drie minuten. Een gewonnen eindspel moet je nog wel winnen, en zonder tijd gaat dat mis.'],
        ask: { move: 'Kf3', good: ['King to the middle first. Simple, but you need a calm head for it.', 'Eerst de koning naar het midden. Simpel, maar je moet er wel rustig voor kunnen zijn.'] } },
    ],
    quiz: [
      { fen: 'start', moves: 'd4 d5 c4 e6 Nc3 Nf6', text: ['You play ten minutes and have used three of them on these three moves. What is the problem?', 'Je speelt tien minuten en hebt er drie gebruikt voor deze drie zetten. Wat is het probleem?'], options: [['None, the opening matters most', 'Geen, de opening is het belangrijkst'], ['You played too fast', 'Je speelde te snel'], ['You will miss that time later, when it gets difficult', 'Je mist die tijd straks, als het moeilijk wordt']], right: 2, why: ['Opening moves you can learn at home. Middlegame decisions you cannot.', 'Openingszetten kun je thuis leren. Beslissingen in het middenspel niet.'] },
      { fen: 'start', moves: 'e4 c5 Nf3 d6 c3 Nf6 Be2 Nxe4', text: ['Black just took a pawn with the knight on e4. Take your time: how do you win that knight?', 'Zwart sloeg net een pion met het paard op e4. Neem je tijd: hoe win je dat paard?'], move: 'Qa4+', why: ['The queen gives check and attacks the knight along the fourth rank. Black has to stop the check first, and then you take on e4.', 'De dame geeft schaak en valt over de vierde rij het paard aan. Zwart moet eerst het schaak oplossen, en daarna sla jij op e4.'] },
      { fen: WALK, text: ['How much time do you want to have left when the endgame starts?', 'Hoeveel tijd wil je over hebben als het eindspel begint?'], options: [['About three of your ten minutes', 'Ongeveer drie van je tien minuten'], ['Ten seconds is plenty', 'Tien seconden is genoeg'], ['It makes no difference', 'Dat maakt niet uit']], right: 0, why: ['In the endgame one tempo decides. You want to be able to count then.', 'In het eindspel beslist één tempo. Dan wil je kunnen tellen.'] },
    ],
  },
  {
    id: 'rapid-openings', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: openings you learn from', 'Rapid: openingen waarin je leert'],
    idea: ['With more time you can try positions that make you better.', 'Met meer tijd kun je stellingen proberen waar je beter van wordt.'],
    steps: [
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6', marks: 'G:f1b5', text: ['In bullet you play what you know. Rapid is the place to try something new, like the Ruy Lopez: how does it start?', 'In bullet speel je wat je kent. Rapid is de plek om iets nieuws te proberen, zoals het Spaans: hoe begint dat?'],
        ask: { move: 'Bb5', good: ['The bishop puts slow pressure on e5. You learn patience from this.', 'De loper zet langzame druk op e5. Hier leer je geduld van.'] } },
      { moves: 'a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O', marks: 'Y:e4 Y:e5 Y:d4', text: ['Nothing has been traded and all the pieces are still there. White wants to play d4, and Black protects his pawn on e5. Positions like this teach you to make plans.', 'Er is niets geruild en alle stukken staan er nog. Wit wil d4 spelen, en zwart dekt zijn pion op e5. Van zulke stellingen leer je plannen maken.'] },
      { fen: 'start', moves: 'd4 d5', marks: 'G:c2c4', text: ['Another good school: the Queen’s Gambit. Which move belongs to it?', 'Nog een goede leerschool: het damegambiet. Welke zet hoort daarbij?'],
        ask: { move: 'c4', good: ['Pawn structures, open files, weak pawns: everything from the strategy lessons comes back here.', 'Pionstructuren, open lijnen, zwakke pionnen: alles uit de strategielessen komt hier terug.'] } },
      { fen: 'start', moves: 'd4 d5 c4 c6 Nf3', side: 'b', marks: 'R:c8f5', text: ['After the game you look up one thing: the first move you did not know. For instance here, where [Bf5] comes too early in the Slav: what is better?', 'Na de partij zoek je één ding op: de eerste zet die je niet kende. Bijvoorbeeld hier, waar [Bf5] in het Slavisch te vroeg komt: wat is beter?'],
        ask: { move: 'Nf6|e6', good: ['Protect d5 first. After [Bf5] White trades on d5 and plays [Qb3]: the pawn on b7 is then weak, because your bishop left c8.', 'Dek eerst d5. Na [Bf5] ruilt wit op d5 en speelt hij [Qb3]: pion b7 is dan zwak, want je loper is weg van c8.'] } },
    ],
    quiz: [
      { fen: 'start', text: ['In which games do you try a new opening?', 'In welke partijen probeer je een nieuwe opening?'], options: [['In bullet', 'In bullet'], ['In rapid', 'In rapid'], ['Never', 'Nooit']], right: 1, why: ['There you have time to think when you don’t know the next move.', 'Daar heb je tijd om na te denken als je de volgende zet niet kent.'] },
      { fen: 'start', moves: 'e4 e5 Nf3 Nc6 Bb5 a6', text: ['Black attacks your bishop. Move it away, but keep looking at the knight on c6.', 'Zwart valt je loper aan. Zet hem weg, maar blijf naar het paard op c6 kijken.'], move: 'Ba4', why: ['From a4 the bishop still presses on c6, the knight that protects e5.', 'Vanaf a4 drukt de loper nog steeds op c6, het paard dat e5 dekt.'] },
      { fen: 'start', moves: 'd4 d5 c4 c6 Nf3', text: ['What do you look up after the game?', 'Wat zoek je op na de partij?'], options: [['The first move you did not know', 'De eerste zet die je niet kende'], ['All moves of both players', 'Alle zetten van beide spelers'], ['Nothing, the next game is waiting', 'Niets, de volgende partij wacht']], right: 0, why: ['One small thing per game sticks. Everything at once does not.', 'Eén klein ding per partij blijft hangen. Alles tegelijk niet.'] },
    ],
  },
  {
    id: 'rapid-winning', category: 'tempo', tempo: 'rapid', side: 'w', name: ['Rapid: finishing a won position', 'Rapid: een gewonnen stelling rustig uitspelen'], practice: ['dame', 'toren', 'dame-pion'],
    idea: ['No hurry and no tricks: take away his chances, then win.', 'Geen haast en geen trucjes: neem zijn kansen weg en win dan.'],
    steps: [
      { fen: ROOK_TRADE, marks: 'R:c8c1 Y:e3', claim: 'w+', text: ['You are a whole bishop up. First question: what can your opponent still do? Only his rook is dangerous, so what do you do?', 'Je staat een hele loper voor. Eerste vraag: wat kan je tegenstander nog? Alleen zijn toren is gevaarlijk, dus wat doe je?'],
        ask: { move: 'Rxc8+', good: ['The king takes back, and Black has only pawns left. Trade pieces, keep pawns: now your bishop counts for more.', 'De koning slaat terug, en zwart heeft alleen nog pionnen. Ruil stukken, houd pionnen: nu telt je loper zwaarder.'] } },
      { fen: WALK, marks: 'G:g2f3 G:f3e4 G:e4d5', claim: 'w+', text: ['Second question: which of your pieces can still get better? You have time, so improve it first.', 'Tweede vraag: welk stuk van jou kan nog beter staan? Je hebt de tijd, dus verbeter dat eerst.'],
        ask: { move: 'Kf3', good: ['The king walks to the middle and goes to fetch the pawns on the queenside.', 'De koning loopt naar het midden en haalt de pionnen op de damevleugel op.'] } },
      { fen: '8/5pk1/8/pB6/2p5/P5P1/5PK1/8 w - - 0 1', marks: 'R:c4c1 G:b5c4', claim: 'w+', text: ['Third question: does he have a passed pawn? That is always his best chance, so deal with it before anything else.', 'Derde vraag: heeft hij een vrijpion? Dat is altijd zijn beste kans, dus reken daar eerst mee af.'],
        ask: { move: 'Bxc4', good: ['Gone. Black has nothing left to hope for.', 'Weg. Zwart heeft niets meer om op te hopen.'] } },
      { fen: '8/5P1k/8/5K2/8/8/8/8 w - - 0 1', marks: 'G:f7f8 Y:h7', claim: 'w+', text: ['And at the very end: stop for one second. A new queen on f8 would be stalemate, so which piece do you take instead?', 'En helemaal op het eind: stop nog één seconde. Een nieuwe dame op f8 zou pat zijn, dus welk stuk neem je dan?'],
        ask: { move: 'f8=R', good: ['A rook leaves the king a move, and a rook is enough to win. Always ask: does he still have a move?', 'Een toren laat de koning een zet, en een toren is genoeg om te winnen. Vraag altijd: kan hij nog zetten?'] } },
    ],
    quiz: [
      { fen: ROOK_TRADE, text: ['You are a piece up. What do you like to trade?', 'Je staat een stuk voor. Wat ruil je graag?'], options: [['Pieces', 'Stukken'], ['Pawns', 'Pionnen'], ['Nothing', 'Niets']], right: 0, why: ['Fewer pieces means fewer tricks. And you need pawns to make a queen.', 'Minder stukken betekent minder trucjes. En pionnen heb je nodig om een dame te halen.'] },
      { fen: '8/5pk1/8/p7/8/4B1P1/1p3PK1/8 w - - 0 1', text: ['The pawn on b2 is about to become a queen. How do you stop it?', 'De pion op b2 wordt bijna een dame. Hoe houd je hem tegen?'], move: 'Bd4+', why: ['Check, and the bishop attacks b2 at the same time. Black has to move his king, and then you take the pawn.', 'Schaak, en de loper valt tegelijk b2 aan. Zwart moet met zijn koning weg, en dan sla je de pion.'] },
      { fen: WALK, text: ['You are winning and have four minutes left. What helps most?', 'Je staat gewonnen en hebt nog vier minuten. Wat helpt het meest?'], options: [['Play fast, then it is over sooner', 'Snel spelen, dan is het eerder klaar'], ['Ask on each move what he is threatening', 'Bij elke zet vragen wat hij dreigt'], ['Look for a beautiful mate', 'Een mooi mat zoeken']], right: 1, why: ['Won positions are mostly lost by one careless move. You have the time, so use it.', 'Gewonnen stellingen gaan meestal mis door één slordige zet. Je hebt de tijd, dus gebruik die.'] },
    ],
  },
]
