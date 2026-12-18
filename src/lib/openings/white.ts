import type { Opening } from './types'

export const WHITE: Opening[] = [
  {
    id: 'italiaans', name: ['Italian Game', 'Italiaanse opening'], side: 'w', match: /Italian|Giuoco|Two Knights Defense/, puzzles: 'Italian_Game',
    idea: ['Develop quickly and aim your bishop at f7, Black’s weakest point.', 'Snel ontwikkelen en de loper op f7 richten, het zwakste punt van zwart.'],
    plans: [
      ['Castle, then play c3 and d4: that is how you take the centre.', 'Rokeer en speel daarna c3 en d4: zo pak je het centrum.'],
      ['The bishop on c4 and a knight on g5 hit f7 together. Do it when Black has not castled yet.', 'De loper op c4 en een paard op g5 vallen samen f7 aan. Doe het als zwart nog niet heeft gerokeerd.'],
      ['If Black plays Nd4 on move three, don’t take on e5: Qg5 then attacks your knight and g2. Just trade on d4.', 'Speelt zwart op zet drie Pd4, sla dan niet op e5: Dg5 valt dan je paard en g2 aan. Ruil gewoon op d4.'],
    ],
    lines: [
      { name: ['Quiet main line', 'Rustige hoofdvariant'], moves: 'e4 {Take the centre and give your bishop and queen room. | Pak het centrum en geef je loper en dame ruimte.} e5 Nf3 {Develops a piece and attacks the e5 pawn. | Ontwikkelt een stuk en valt pion e5 aan.} Nc6 Bc4 {The bishop eyes f7. | De loper kijkt naar f7.} Bc5 c3 {Prepares d4. | Bereidt d4 voor.} Nf6 d3 {Defends e4 and keeps the position solid. | Dekt e4 en houdt de stelling stevig.} d6 O-O {King safety first. | Eerst je koning veilig.} O-O h3 {Keeps knight and bishop away from g4. If you play Re1 first, Ng4 is annoying. | Houdt paard en loper weg van g4. Speel je eerst Te1, dan is Pg4 vervelend.} a6 Re1 {Now the rook can support e4 in peace. | Nu kan de toren rustig e4 steunen.}' },
      { name: ['Against the Two Knights', 'Tegen het tweepaardenspel'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 d3 {Defends e4 without risk. | Dekt e4 zonder risico.} Be7 O-O {King to safety. | Koning in veiligheid.} O-O Re1 {More support for e4. | Nog een steun voor e4.} d6 a4 {Gains space and stops b5. | Pakt ruimte en remt b5.}' },
      { name: ['Attack on f7', 'Aanval op f7'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 Ng5 {Now two pieces attack f7. | Nu vallen twee stukken f7 aan.} d5 exd5 {Opens the position. | Opent de stelling.} Nxd5 Nxf7 {A sacrifice that drags the king into the open. | Een offer dat de koning het bord op trekt.} Kxf7 Qf3+ {Check, and a second attacker on d5. | Schaak, en een tweede aanvaller op d5.} Ke6 Nc3 {A third attacker on d5. Black is under heavy pressure. | Een derde aanvaller op d5. Zwart staat onder grote druk.}' },
    ],
    traps: [
      { name: ['The fork on f7', 'De vork op f7'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 Ng5 {Two pieces attack f7. Black has to play d5 now. | Twee stukken vallen f7 aan. Zwart moet nu d5 spelen.} h6 Nxf7 {The knight attacks the queen and the rook at once. | Het paard valt de dame en de toren tegelijk aan.}' },
    ],
    quiz: ['1:d3', '2:Qf3+', 'v0:Nxf7'],
  },
  {
    id: 'weens', name: ['Vienna Game', 'Weense partij'], side: 'w', match: /Vienna/, puzzles: 'Vienna_Game',
    idea: ['First the knight to c3, then often f4 to open the kingside.', 'Eerst het paard naar c3, daarna vaak f4 om de koningsvleugel te openen.'],
    plans: [
      ['Against Nf6 you push f4. Once you have castled, your rook is on that file.', 'Tegen Pf6 speel je f4. Als je gerokeerd hebt, staat je toren op die lijn.'],
      ['If Black takes on f4, push e5: the knight on f6 has to leave.', 'Slaat zwart op f4, duw dan e5: het paard op f6 moet weg.'],
      ['Once the f-pawn has moved, watch out for a queen check on h4. Nf3 prevents it.', 'Als de f-pion weg is, let dan op een dameschaak op h4. Pf3 voorkomt dat.'],
    ],
    lines: [
      { name: ['Gambit accepted', 'Gambiet aangenomen'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4, so the f-pawn is free. | Dekt e4, zodat de f-pion vrij is.} Nf6 f4 {The Vienna Gambit: you challenge e5. | Het Weense gambiet: je daagt e5 uit.} exf4 e5 {Chases the knight away. | Jaagt het paard weg.} Ng8 Nf3 {Develops and prevents Qh4+. | Ontwikkelt en voorkomt Dh4+.} d6 d4 {A broad centre in return for the pawn. | Een breed centrum in ruil voor de pion.} dxe5 Qe2 {You win the pawn back with pressure along the e-file. | Je wint de pion terug met druk over de e-lijn.}' },
      { name: ['Black hits back with d5', 'Zwart slaat terug met d5'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4. | Dekt e4.} Nf6 f4 {Challenges e5. | Daagt e5 uit.} d5 fxe5 {Take the pawn. | Sla de pion.} Nxe4 Nf3 {Prevents Qh4+ and develops. | Voorkomt Dh4+ en ontwikkelt.} Be7 d4 {Supports e5 and opens the bishop. | Steunt e5 en opent de loper.} O-O Bd3 {Develops and attacks the knight on e4. | Ontwikkelt en valt het paard op e4 aan.}' },
      { name: ['Against Nc6', 'Tegen Pc6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4. | Dekt e4.} Nc6 Bc4 {Aims at f7. | Richt op f7.} Nf6 d3 {Defends e4 and opens the other bishop. | Dekt e4 en opent de andere loper.} Bc5 f4 {Only now the f-pawn. | Nu pas de f-pion.} d6 Nf3 {Your pieces are ready to attack the king. | Je stukken staan klaar voor een aanval op de koning.}' },
    ],
    traps: [
      { name: ['Mate after Bc4', 'Mat na Lc4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nc3 {Defends e4. | Dekt e4.} Nf6 Bc4 {A second way to play it, aimed at f7. | Een tweede manier, gericht op f7.} Nxe4 Qh5 {Threatens mate on f7 and attacks e5. | Dreigt mat op f7 en valt e5 aan.} Nxc3 Qxf7# {Black took the wrong knight. Mate. | Zwart sloeg het verkeerde paard. Mat.}' },
    ],
    quiz: ['0:e5', '1:fxe5', 'v0:Qxf7#'],
  },
  {
    id: 'londen', name: ['London System', 'Londensysteem'], side: 'w', match: /London/, first: /^d4 \S+ (Nf3 \S+ )?Bf4/, puzzles: 'London_System',
    idea: ['Almost always the same setup: bishop on f4, pawns on d4, e3 and c3. Great if you want to learn little theory.', 'Bijna altijd dezelfde opstelling: loper op f4, pionnen op d4, e3 en c3. Fijn als je weinig theorie wilt leren.'],
    plans: [
      ['Put a knight on e5 and aim your bishop at h7. That is your attack.', 'Zet een paard op e5 en richt je loper op h7. Dat is je aanval.'],
      ['If Black trades on g3, recapture with the h-pawn. Your rook then gets a file.', 'Ruilt zwart op g3, sla dan terug met de h-pion. Je toren krijgt dan een lijn.'],
      ['When Black’s queen goes to b6, look at b2 before you do anything else.', 'Gaat de zwarte dame naar b6, kijk dan eerst naar b2 voordat je iets anders doet.'],
    ],
    lines: [
      { name: ['Main setup', 'Hoofdopstelling'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 Bf4 {Get the bishop out before e3 locks it in. | De loper naar buiten voordat e3 hem opsluit.} Nf6 e3 {Supports d4. | Steunt d4.} c5 c3 {Makes a solid pawn triangle. | Maakt een stevige pionnendriehoek.} Nc6 Nd2 {Keeps f3 free for the other knight. | Houdt f3 vrij voor het andere paard.} e6 Ngf3 {Ready to jump to e5. | Klaar om naar e5 te springen.} Bd6 Bg3 {Let Black trade: then you get the h-file. | Laat zwart maar ruilen, dan krijg je de h-lijn.} O-O Bd3 {Eyes h7. | Kijkt naar h7.}' },
      { name: ['When Black attacks b2', 'Als zwart b2 aanvalt'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 Bf4 {Bishop out. | Loper naar buiten.} c5 e3 {Supports d4. | Steunt d4.} Nc6 c3 {Reinforces d4. | Versterkt d4.} Qb6 Qb3 {Defends b2 and offers a queen trade. | Dekt b2 en biedt dameruil aan.} c4 Qc2 {The queen goes back. The centre is locked and you can play e4 later. | De dame gaat terug. Het centrum ligt vast en jij kunt straks e4 spelen.}' },
      { name: ['Against the King’s Indian', 'Tegen Konings-Indisch'], moves: 'd4 {Take the centre. | Pak het centrum.} Nf6 Bf4 {Bishop out. | Loper naar buiten.} g6 e3 {The same setup as always. | Dezelfde opstelling als altijd.} Bg7 Nf3 {Develops. | Ontwikkelt.} O-O Be2 {Prepares castling. | Bereidt de rokade voor.} d6 h3 {Gives the bishop a retreat square on h2. | Geeft de loper een vluchtveld op h2.}' },
    ],
    traps: [
      { name: ['The pawn on b2 is bait', 'De pion op b2 is lokaas'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 Bf4 {Bishop out. | Loper naar buiten.} c5 e3 {Supports d4. | Steunt d4.} Qb6 Nc3 {Leaves b2 alone and attacks d5. | Laat b2 staan en valt d5 aan.} Qxb2 Nxd5 {Now you threaten a fork on c7, and the black queen is far away. | Nu dreig je met een vork op c7, en de zwarte dame staat ver weg.}' },
    ],
    quiz: ['0:e3', '1:Qb3', 'v0:Nxd5'],
  },
  {
    id: 'damegambiet', name: ['Queen’s Gambit', 'Damegambiet'], side: 'w', match: /Queens Gambit|Slav/, puzzles: 'Queens_Gambit_Declined',
    idea: ['With c4 you challenge the d5 pawn. If Black takes, you get the centre.', 'Met c4 daag je pion d5 uit. Slaat zwart, dan krijg jij het centrum.'],
    plans: [
      ['If Black takes on c4, stay calm: e3 and Bxc4 win the pawn back.', 'Slaat zwart op c4, blijf dan rustig: met e3 en Lxc4 win je de pion terug.'],
      ['After the trade on d5 you can push the b-pawn to b5 later. That gives Black a weak pawn.', 'Na de ruil op d5 kun je later de b-pion naar b5 duwen. Zwart krijgt dan een zwakke pion.'],
      ['Queen on c2 and bishop on d3 look at h7 together.', 'Dame op c2 en loper op d3 kijken samen naar h7.'],
    ],
    lines: [
      { name: ['Declined', 'Geweigerd'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} e6 Nc3 {Extra pressure on d5. | Extra druk op d5.} Nf6 cxd5 {Trades, so your bishop will stand well on g5. | Ruilt, zodat je loper op g5 goed komt te staan.} exd5 Bg5 {Pins against the queen. | Penning tegen de dame.} Be7 e3 {Opens the other bishop. | Opent de andere loper.} O-O Bd3 {Eyes h7. | Kijkt naar h7.} c6 Qc2 {Queen and bishop aim at h7 together. | Dame en loper mikken samen op h7.}' },
      { name: ['Accepted', 'Aangenomen'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} dxc4 e3 {The bishop will win the pawn back soon. | De loper wint de pion zo terug.} Nf6 Bxc4 {Pawn back, and an active bishop. | Pion terug, en een actieve loper.} e6 Nf3 {Develops. | Ontwikkelt.} c5 O-O {King safe. Your pieces move freely. | Koning veilig. Je stukken staan vrij.}' },
      { name: ['Slav', 'Slavisch'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} c6 Nf3 {Develops calmly. | Ontwikkelt rustig.} Nf6 Nc3 {Extra pressure on d5. | Extra druk op d5.} dxc4 a4 {Stops Black from holding the pawn with b5. | Voorkomt dat zwart de pion met b5 vasthoudt.} Bf5 e3 {Opens the way to c4. | Opent de weg naar c4.} e6 Bxc4 {Pawn back, with a good position. | Pion terug, met een goede stelling.}' },
    ],
    traps: [
      { name: ['Holding on to the pawn', 'De pion vasthouden'], moves: 'd4 {Take the centre. | Pak het centrum.} d5 c4 {Challenges d5. | Daagt d5 uit.} dxc4 e3 {Attacks c4 with the bishop. | Valt c4 aan met de loper.} b5 a4 {Attacks the pawn that holds c4. | Valt de pion aan die c4 vasthoudt.} c6 axb5 {Open the long diagonal. | Open de lange diagonaal.} cxb5 Qf3 {Attacks the rook in the corner. Black loses at least a piece. | Valt de toren in de hoek aan. Zwart verliest minstens een stuk.}' },
    ],
    quiz: ['0:Bg5', '2:a4', 'v0:Qf3'],
  },
  {
    id: 'schots', name: ['Scotch Game', 'Schotse partij'], side: 'w', match: /Scotch/, puzzles: 'Scotch_Game',
    idea: ['Open the centre right away with d4. Direct and active.', 'Meteen het centrum openen met d4. Direct en actief.'],
    plans: [
      ['The centre is open, so count moves: bring out a new piece every time.', 'Het centrum is open, dus tel de zetten: breng elke keer een nieuw stuk in het spel.'],
      ['After trades on c6 you push e5 and chase the knight away from f6.', 'Na ruil op c6 duw je e5 en jaag je het paard van f6 weg.'],
      ['If the black queen comes to h4, just develop with Nc3.', 'Komt de zwarte dame naar h4, ontwikkel dan gewoon met Pc3.'],
    ],
    lines: [
      { name: ['Against Nf6', 'Tegen Pf6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Your knight is strong in the centre. | Je paard staat sterk in het midden.} Nf6 Nxc6 {Trades before Black builds up pressure. | Ruilt voordat zwart druk zet.} bxc6 e5 {Chases the knight away. | Jaagt het paard weg.} Qe7 Qe2 {Defends e5. | Dekt e5.} Nd5 c4 {Chases the knight away again. | Jaagt het paard opnieuw weg.}' },
      { name: ['Against Bc5', 'Tegen Lc5'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Knight in the centre. | Paard in het midden.} Bc5 Be3 {Defends the knight. | Dekt het paard.} Qf6 c3 {Another defender of d4. | Nog een dekking van d4.} Nge7 Bc4 {Develops with an eye on f7. | Ontwikkelt met het oog op f7.}' },
      { name: ['Black trades knights', 'Zwart ruilt de paarden'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Knight in the centre. | Paard in het midden.} Nxd4 Qxd4 {Your queen stands well here: no black knight can chase it away any more. | Je dame staat hier goed: geen zwart paard kan haar nog zomaar wegjagen.} d6 Nc3 {Develops and protects e4. | Ontwikkelt en dekt e4.} Nf6 Bf4 {Clears the way for castling queenside. | Maakt de weg vrij voor de lange rokade.} Be7 O-O-O {Your rook is on the d-file at once. | Je toren staat meteen op de d-lijn.} O-O f3 {Supports e4 and prepares g4. | Steunt e4 en bereidt g4 voor.}' },
    ],
    traps: [
      { name: ['The hole on f6', 'Het gat op f6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 d4 {Opens the centre. | Opent het centrum.} exd4 Nxd4 {Knight in the centre. | Paard in het midden.} Nge7 Nc3 {Looks at d5. | Kijkt naar d5.} g6 Bg5 {Pins the knight on e7. | Pent het paard op e7.} Bg7 Nd5 {Aims at f6. The knight on e7 cannot help, it is pinned. | Richt op f6. Het paard op e7 kan niet helpen, het is gepend.}' },
    ],
    quiz: ['0:e5', '2:Qxd4', 'v0:Nd5'],
  },
  {
    id: 'spaans', name: ['Ruy Lopez', 'Spaans'], side: 'w', match: /Ruy Lopez/, first: /^e4 e5 Nf3 Nc6 Bb5/, puzzles: 'opening',
    idea: ['The bishop attacks the knight that protects e5. Slow pressure instead of a quick attack.', 'De loper valt het paard aan dat e5 dekt. Langzame druk in plaats van een snelle aanval.'],
    plans: [
      ['You are not winning a pawn yet, but Black has to keep an eye on e5 all the time.', 'Je wint nog geen pion, maar zwart moet de hele tijd op e5 letten.'],
      ['Castle, play Re1 and c3, and only then push d4.', 'Rokeer, speel Te1 en c3, en duw pas daarna d4 door.'],
      ['When Black chases your bishop it goes to a4 and b3. From there it looks at f7.', 'Jaagt zwart je loper op, dan gaat hij naar a4 en b3. Vandaar kijkt hij naar f7.'],
    ],
    lines: [
      { name: ['Main line with a6', 'Hoofdvariant met a6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bb5 {Attacks the defender of e5. | Valt de dekking van e5 aan.} a6 Ba4 {Steps back and keeps the pressure. | Gaat terug en houdt de druk.} Nf6 O-O {King first. Taking on e4 is not dangerous for you. | Eerst de koning. Slaan op e4 is voor jou niet gevaarlijk.} Be7 Re1 {Protects e4. | Dekt e4.} b5 Bb3 {Aims at f7. | Richt op f7.} d6 c3 {Prepares d4 and gives the bishop a way back. | Bereidt d4 voor en geeft de loper een weg terug.} O-O h3 {Keeps the bishop away from g4 before you play d4. | Houdt de loper weg van g4 voordat je d4 speelt.}' },
      { name: ['Calm against Nf6', 'Rustig tegen Pf6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bb5 {Attacks the defender of e5. | Valt de dekking van e5 aan.} Nf6 d3 {Protects e4 and keeps it simple. | Dekt e4 en houdt het eenvoudig.} Bc5 c3 {Prepares d4. | Bereidt d4 voor.} O-O O-O {King safe. | Koning veilig.} d6 Nbd2 {This knight travels via f1 to g3 later on. | Dit paard reist later via f1 naar g3.}' },
      { name: ['Black protects with d6', 'Zwart dekt met d6'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bb5 {Pins the knight once d6 is played. | Pent het paard zodra d6 gespeeld is.} d6 d4 {Uses the pin: the knight cannot really take part. | Maakt gebruik van de penning: het paard kan niet echt meedoen.} Bd7 Nc3 {Develops and protects e4. | Ontwikkelt en dekt e4.} Nf6 O-O {King safe. | Koning veilig.} Be7 Re1 {Now e5 is really under attack. | Nu staat e5 echt onder druk.}' },
      { name: ['Knight to d4', 'Paard naar d4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bb5 {Attacks the knight. | Valt het paard aan.} Nd4 Nxd4 {Just trade. | Gewoon ruilen.} exd4 O-O {King safe, and you are ahead in development. | Koning veilig, en je loopt voor in ontwikkeling.} Bc5 d3 {Protects e4 and opens your bishop. | Dekt e4 en opent je loper.} c6 Ba4 {Back, but still active. | Terug, maar nog steeds actief.}' },
    ],
    traps: [
      { name: ['Check from behind', 'Schaak van achteren'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nc6 Bb5 {Attacks the defender of e5. | Valt de dekking van e5 aan.} Nf6 O-O {You may leave e4 alone. | Je mag e4 laten staan.} Nxe4 Re1 {Attacks the knight, with the king on the same file. | Valt het paard aan, met de koning op dezelfde lijn.} Nd6 Nxe5 {Pawn back. Your bishop may be taken. | Pion terug. Je loper mag geslagen worden.} Nxb5 Nxc6+ {The rook gives check and the knight attacks the queen. | De toren geeft schaak en het paard valt de dame aan.}' },
    ],
    quiz: ['0:c3', '3:Nxd4', 'v0:Nxc6+'],
  },
  {
    id: 'tegen-petroff', name: ['Against the Petroff', 'Tegen Petroff'], side: 'w', match: /Petrov/, first: /^e4 e5 Nf3 Nf6/, puzzles: 'opening',
    idea: ['Black copies you and attacks e4. Take on e5, step back calmly, and you have a bit more space.', 'Zwart doet je na en valt e4 aan. Sla op e5, ga rustig terug, en je hebt iets meer ruimte.'],
    plans: [
      ['When Black plays d6, your knight goes back to f3. Only then does Black win the pawn back on e4.', 'Speelt zwart d6, dan gaat je paard terug naar f3. Pas daarna wint zwart de pion terug op e4.'],
      ['Castle, then attack the d5 pawn with c4.', 'Rokeer en val daarna pion d5 aan met c4.'],
      ['Bc4 on move three looks natural, but then Black takes on e4 and has no problems at all.', 'Lc4 op zet drie lijkt logisch, maar dan slaat zwart op e4 en heeft geen enkel probleem.'],
    ],
    lines: [
      { name: ['Main line', 'Hoofdvariant'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nf6 Nxe5 {Black left e5 undefended, so take it. | Zwart liet e5 ongedekt, dus sla hem.} d6 Nf3 {Back again. The knight has done its job. | Weer terug. Het paard heeft zijn werk gedaan.} Nxe4 d4 {Takes the centre and opens your bishop. | Pakt het centrum en opent je loper.} d5 Bd3 {Develops and attacks the knight on e4. | Ontwikkelt en valt het paard op e4 aan.} Be7 O-O {King safe. | Koning veilig.} Nc6 c4 {Attacks d5, the support of the knight. | Valt d5 aan, de steun van het paard.}' },
      { name: ['Quick with Nc3', 'Snel met Pc3'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nf6 Nxe5 {Take the pawn. | Sla de pion.} d6 Nf3 {Back to a safe square. | Terug naar een veilig veld.} Nxe4 Nc3 {Offers a trade to win time. | Biedt ruil aan om tijd te winnen.} Nxc3 dxc3 {Opens both bishops at once. | Opent beide lopers tegelijk.} Be7 Be3 {Develops and clears the way for castling queenside. | Ontwikkelt en maakt de weg vrij voor de lange rokade.} O-O Qd2 {Queen and bishop work together. | Dame en loper werken samen.} Nd7 O-O-O {Kings on opposite sides: now you can push your kingside pawns. | Koningen aan verschillende kanten: nu mag je met je pionnen op de koningsvleugel naar voren.}' },
      { name: ['Black takes on e4 at once', 'Zwart slaat meteen op e4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nf6 Nxe5 {Take the pawn. | Sla de pion.} Nxe4 Qe2 {Attacks the knight, with the king behind it on the same file. | Valt het paard aan, met de koning erachter op dezelfde lijn.} Qe7 Qxe4 {The knight falls. | Het paard valt.} d6 d4 {Protects your own knight. | Dekt je eigen paard.} dxe5 dxe5 {You are a pawn up. | Je staat een pion voor.}' },
    ],
    traps: [
      { name: ['The knight steps aside', 'Het paard stapt opzij'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} Nf6 Nxe5 {Take the pawn. | Sla de pion.} Nxe4 Qe2 {Attacks the knight along the e-file. | Valt het paard aan over de e-lijn.} Nf6 Nc6+ {The knight moves away and your queen gives check. You win the black queen. | Het paard gaat weg en je dame geeft schaak. Je wint de zwarte dame.}' },
    ],
    quiz: ['0:c4', '2:d4', 'v0:Nc6+'],
  },
  {
    id: 'tegen-scandinavisch', name: ['Against the Scandinavian', 'Tegen Scandinavisch'], side: 'w', match: /Scandinavian/, first: /^e4 d5/, puzzles: 'opening',
    idea: ['Black’s queen comes out on move two. Use that: develop your pieces while you attack it.', 'De zwarte dame komt al op zet twee naar buiten. Maak daar gebruik van: ontwikkel je stukken terwijl je haar aanvalt.'],
    plans: [
      ['Take on d5 right away. Protecting e4 gives Black an easy game.', 'Sla meteen op d5. Met e4 dekken maak je het zwart makkelijk.'],
      ['Every time the queen has to move, you bring out another piece.', 'Elke keer dat de dame weg moet, breng jij een nieuw stuk in het spel.'],
      ['The setup is always the same: Nc3, d4, Nf3, bishop out, castle.', 'De opstelling is steeds dezelfde: Pc3, d4, Pf3, loper naar buiten, rokeren.'],
    ],
    lines: [
      { name: ['Queen to a5', 'Dame naar a5'], moves: 'e4 {Take the centre. | Pak het centrum.} d5 exd5 {Take, so the queen has to come out. | Sla, zodat de dame naar buiten moet.} Qxd5 Nc3 {Develops and attacks the queen. | Ontwikkelt en valt de dame aan.} Qa5 d4 {Takes the centre and opens your bishop. | Pakt het centrum en opent je loper.} Nf6 Nf3 {Develops. | Ontwikkelt.} Bf5 Bc4 {An active square, aimed at f7. | Een actief veld, gericht op f7.} e6 Bd2 {A hidden threat: if your knight moves, the bishop attacks the queen. | Een verborgen dreiging: gaat je paard weg, dan valt de loper de dame aan.} c6 Qe2 {Now you can castle to either side. | Nu kun je naar beide kanten rokeren.}' },
      { name: ['Queen back to d8', 'Dame terug naar d8'], moves: 'e4 {Take the centre. | Pak het centrum.} d5 exd5 {Take. | Sla.} Qxd5 Nc3 {Attacks the queen. | Valt de dame aan.} Qd8 d4 {You have the centre and are further developed. | Jij hebt het centrum en bent verder ontwikkeld.} Nf6 Nf3 {Develops and supports d4. | Ontwikkelt en steunt d4.} Bg4 h3 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Bxf3 Qxf3 {Two bishops against a bishop and a knight, and your queen is active. | Twee lopers tegen een loper en een paard, en je dame staat actief.} c6 Be3 {Protects d4 and prepares to castle queenside. | Dekt d4 en bereidt de lange rokade voor.}' },
      { name: ['Queen check on e5 or e6', 'Dameschaak op e5 of e6'], moves: 'e4 {Take the centre. | Pak het centrum.} d5 exd5 {Take. | Sla.} Qxd5 Nc3 {Attacks the queen. | Valt de dame aan.} Qe5+ Be2 {Blocks the check and helps you castle. Against Qe6+ you do the same. | Blokkeert het schaak en helpt je rokeren. Tegen De6+ doe je hetzelfde.} Bg4 d4 {Attacks the queen again. | Valt de dame weer aan.} Bxe2 Ngxe2 {Recapture with the knight, so your pieces keep coming out. | Sla terug met het paard, zodat je blijft ontwikkelen.} Qa5 O-O {You have castled and Black has only a queen out. | Jij hebt gerokeerd en zwart heeft alleen een dame in het spel.}' },
      { name: ['Knight to f6', 'Paard naar f6'], moves: 'e4 {Take the centre. | Pak het centrum.} d5 exd5 {Take. | Sla.} Nf6 d4 {Don’t cling to the pawn, take the centre. | Niet aan de pion vasthouden, maar het centrum pakken.} Nxd5 Nf3 {Develops. | Ontwikkelt.} g6 c4 {Chases the knight away and gains space. | Jaagt het paard weg en pakt ruimte.} Nb6 Nc3 {Develops and supports d5. | Ontwikkelt en steunt d5.} Bg7 h3 {Keeps the bishop away from g4, where it would pin your knight. | Houdt de loper weg van g4, waar hij je paard zou pennen.}' },
    ],
    traps: [
      { name: ['The queen gets pinned', 'De dame wordt gepend'], moves: 'e4 {Take the centre. | Pak het centrum.} d5 exd5 {Take. | Sla.} Qxd5 Nc3 {Attacks the queen. | Valt de dame aan.} Qc6 Bb5 {The queen cannot leave, because the king stands behind it. The knight on c3 protects your bishop. | De dame kan niet weg, want de koning staat erachter. Het paard op c3 dekt je loper.}' },
    ],
    quiz: ['0:Nc3', '2:Be2', 'v0:Bb5'],
  },
  {
    id: 'tegen-frans', name: ['Against the French', 'Tegen het Frans'], side: 'w', match: /French/, first: /^e4 e6/, puzzles: 'French_Defense',
    idea: ['Take space with e5 and protect d4, or trade on d5 for a calm, open position.', 'Pak ruimte met e5 en bescherm d4, of ruil op d5 voor een rustige, open stelling.'],
    plans: [
      ['After e5 everything is about d4: Black attacks it, you protect it with c3 and Nf3.', 'Na e5 draait alles om d4: zwart valt het aan, jij dekt het met c3 en Pf3.'],
      ['The pawn on e5 keeps black knights away from f6. So your chances are on the kingside.', 'De pion op e5 houdt zwarte paarden weg van f6. Je kansen liggen dus op de koningsvleugel.'],
      ['The bishop on c8 is stuck behind its own pawns. Don’t help Black by trading it off.', 'De loper op c8 zit vast achter zijn eigen pionnen. Help zwart niet door hem af te ruilen.'],
    ],
    lines: [
      { name: ['Advance: queen on b6', 'Doorschuiven: dame op b6'], moves: 'e4 {Take the centre. | Pak het centrum.} e6 d4 {A full centre. | Een vol centrum.} d5 e5 {Takes space and keeps f6 under control. | Pakt ruimte en houdt f6 onder controle.} c5 c3 {Supports d4. | Steunt d4.} Nc6 Nf3 {A second defender of d4. | Een tweede dekking van d4.} Qb6 a3 {Prepares b4. | Bereidt b4 voor.} Nh6 b4 {Gains space and takes the pressure off d4. | Pakt ruimte en haalt de druk van d4.} cxd4 cxd4 {Recapture with the pawn. | Sla terug met de pion.} Nf5 Bb2 {One more defender of d4. | Nog een dekking van d4.}' },
      { name: ['Advance: bishop on d7', 'Doorschuiven: loper op d7'], moves: 'e4 {Take the centre. | Pak het centrum.} e6 d4 {A full centre. | Een vol centrum.} d5 e5 {Takes space. | Pakt ruimte.} c5 c3 {Supports d4. | Steunt d4.} Nc6 Nf3 {Another defender of d4. | Nog een dekking van d4.} Bd7 Be2 {Simple development. | Gewoon ontwikkelen.} Nge7 O-O {King safe. | Koning veilig.} cxd4 cxd4 {Recapture with the pawn. | Sla terug met de pion.} Nf5 Nc3 {Develops and attacks d5. | Ontwikkelt en valt d5 aan.}' },
      { name: ['Exchange Variation', 'Ruilvariant'], moves: 'e4 {Take the centre. | Pak het centrum.} e6 d4 {A full centre. | Een vol centrum.} d5 exd5 {Trades, so the position stays simple. | Ruilt, zodat de stelling eenvoudig blijft.} exd5 Nf3 {Develops. | Ontwikkelt.} Nf6 Bd3 {Eyes h7. | Kijkt naar h7.} Bd6 O-O {King safe. | Koning veilig.} O-O Bg5 {Pins the knight against the queen. | Penning van het paard tegen de dame.}' },
      { name: ['If you start with Nf3', 'Als je met Pf3 begint'], moves: 'e4 {Take the centre. | Pak het centrum.} e6 Nf3 {Develops first. d4 can wait one move. | Eerst ontwikkelen. d4 kan een zet wachten.} d5 exd5 {Trades in the centre. | Ruilt in het centrum.} exd5 d4 {Now it is the Exchange Variation after all. | Nu is het toch de ruilvariant.} Bg4 h3 {Asks the bishop what it wants. | Vraagt de loper wat hij wil.} Bh5 Be2 {Breaks the pin. | Haalt de penning weg.} Nf6 O-O {King safe and a healthy position. | Koning veilig en een gezonde stelling.}' },
    ],
    traps: [
      { name: ['The queen falls on d4', 'De dame valt op d4'], moves: 'e4 {Take the centre. | Pak het centrum.} e6 d4 {A full centre. | Een vol centrum.} d5 e5 {Takes space. | Pakt ruimte.} c5 c3 {Supports d4. | Steunt d4.} Nc6 Nf3 {Another defender of d4. | Nog een dekking van d4.} Qb6 Bd3 {It looks as if d4 is free now. | Het lijkt alsof d4 nu gratis is.} cxd4 cxd4 {Recapture with the pawn. | Sla terug met de pion.} Nxd4 Nxd4 {Just take. | Gewoon slaan.} Qxd4 Bb5+ {Check! The bishop leaves the d-file and your queen takes on d4. | Schaak! De loper verlaat de d-lijn en je dame slaat op d4.}' },
    ],
    quiz: ['0:c3', '1:O-O', 'v0:Bb5+'],
  },
  {
    id: 'tegen-philidor', name: ['Against the Philidor', 'Tegen Philidor'], side: 'w', match: /Philidor/, first: /^e4 e5 Nf3 d6/, puzzles: 'opening',
    idea: ['With d6 Black locks in one bishop. Open the centre with d4 and you are more active straight away.', 'Met d6 sluit zwart een loper op. Open het centrum met d4 en je staat meteen actiever.'],
    plans: [
      ['Push d4 as early as you can. It opens lines while Black is still setting up.', 'Speel d4 zo vroeg mogelijk. Dat opent lijnen terwijl zwart nog bezig is.'],
      ['Black is solid but has little room. Keep the pieces on the board and improve yours one by one.', 'Zwart staat stevig maar heeft weinig ruimte. Houd de stukken op het bord en verbeter ze één voor één.'],
      ['An early black bishop on g4 is good news for you: look at f7 and at Qb3.', 'Een vroege zwarte loper op g4 is goed nieuws voor jou: kijk naar f7 en naar Db3.'],
    ],
    lines: [
      { name: ['Black trades on d4', 'Zwart ruilt op d4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} d6 d4 {Opens the centre right away. | Opent meteen het centrum.} exd4 Nxd4 {A strong knight in the middle. | Een sterk paard in het midden.} Nf6 Nc3 {Protects e4. | Dekt e4.} Be7 Bf4 {Develops and clears the way for castling queenside. | Ontwikkelt en maakt de weg vrij voor de lange rokade.} O-O Qd2 {Connects queen and bishop. | Verbindt dame en loper.} a6 O-O-O {Your rook is on the d-file straight away. | Je toren staat meteen op de d-lijn.}' },
      { name: ['Black keeps e5', 'Zwart houdt e5 vast'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} d6 d4 {Opens the centre. | Opent het centrum.} Nf6 Nc3 {Protects e4. | Dekt e4.} Nbd7 Bc4 {Aims at f7. | Richt op f7.} Be7 O-O {King safe. | Koning veilig.} O-O a4 {Stops Black from chasing your bishop with b5. | Voorkomt dat zwart je loper wegjaagt met b5.} c6 Re1 {Extra support for e4. | Extra steun voor e4.}' },
      { name: ['Starting with Bc4', 'Beginnen met Lc4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} d6 Bc4 {Aims at f7. | Richt op f7.} Be7 d4 {Still the right idea: open the centre. | Nog steeds het goede idee: open het centrum.} exd4 Nxd4 {Knight in the middle. | Paard in het midden.} Nf6 Nc3 {Protects e4. | Dekt e4.} O-O O-O {King safe, and you have more space. | Koning veilig, en je hebt meer ruimte.}' },
      { name: ['Bishop to g4', 'Loper naar g4'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} d6 d4 {Opens the centre. | Opent het centrum.} Bg4 dxe5 {If Black takes back at once, you trade queens and e5 falls. | Slaat zwart meteen terug, dan ruil je dames en valt e5.} Bxf3 Qxf3 {Recapture with the queen. | Sla terug met de dame.} dxe5 Bc4 {Queen and bishop attack f7. | Dame en loper vallen f7 aan.} Nf6 Qb3 {Attacks f7 and b7 at the same time. You know this from the opera game. | Valt f7 en b7 tegelijk aan. Dit ken je van de operapartij.}' },
    ],
    traps: [
      { name: ['Mate with three light pieces', 'Mat met drie lichte stukken'], moves: 'e4 {Take the centre. | Pak het centrum.} e5 Nf3 {Attacks e5. | Valt e5 aan.} d6 Bc4 {Aims at f7. | Richt op f7.} Bg4 Nc3 {Develops another piece. It is needed for the mate. | Ontwikkelt nog een stuk. Dat heb je nodig voor het mat.} g6 Nxe5 {If Black takes the queen, it is mate. If Black takes the knight, you take the bishop on g4 and are a pawn up. | Slaat zwart de dame, dan is het mat. Slaat zwart het paard, dan pak jij de loper op g4 en sta je een pion voor.} Bxd1 Bxf7+ {The king has only one square. | De koning heeft maar één veld.} Ke7 Nd5# {Mate with two knights and a bishop. | Mat met twee paarden en een loper.}' },
    ],
    quiz: ['0:d4', '3:Qb3', 'v0:Nxe5'],
  },
  {
    id: 'tegen-englund', name: ['Against the Englund Gambit', 'Tegen het Englund-gambiet'], side: 'w', match: /Englund/, first: /^d4 e5/, puzzles: 'opening',
    idea: ['Black gives a pawn for tricks with the queen. Take it, develop, and know the one trap.', 'Zwart geeft een pion voor trucjes met de dame. Sla hem, ontwikkel, en ken de ene valkuil.'],
    plans: [
      ['Take on e5 and play Nf3. You don’t have to keep the pawn at all costs, developing matters more.', 'Sla op e5 en speel Pf3. Je hoeft de pion niet koste wat kost te houden, ontwikkelen is belangrijker.'],
      ['The queen on e7 wants to go to b4 and take on b2. Let it, and answer the check with Bd2.', 'De dame op e7 wil naar b4 en dan op b2 slaan. Laat maar komen, en beantwoord het schaak met Ld2.'],
      ['Once the black queen is on b2, it is far from home. That is when you attack c7.', 'Staat de zwarte dame eenmaal op b2, dan is ze ver van huis. Dan val je c7 aan.'],
    ],
    lines: [
      { name: ['Queen to b4 and b2', 'Dame naar b4 en b2'], moves: 'd4 {Take the centre. | Pak het centrum.} e5 dxe5 {Just take it. | Gewoon slaan.} Nc6 Nf3 {Develops and protects e5. | Ontwikkelt en dekt e5.} Qe7 Bf4 {Protects e5 once more. | Dekt e5 nog een keer.} Qb4+ Bd2 {Blocks the check and attacks the queen. | Blokkeert het schaak en valt de dame aan.} Qxb2 Nc3 {Let the pawn go. This knight is heading for d5 or b5. | Laat de pion maar gaan. Dit paard wil naar d5 of b5.} Bb4 Rb1 {Chases the queen away. | Jaagt de dame weg.} Qa3 Nd5 {Attacks b4 and c7. Black’s king is in trouble. | Valt b4 en c7 aan. De zwarte koning komt in de problemen.}' },
      { name: ['Black plays d6', 'Zwart speelt d6'], moves: 'd4 {Take the centre. | Pak het centrum.} e5 dxe5 {Take the pawn. | Sla de pion.} d6 exd6 {A whole pawn up. Black gets quick development for it. | Een hele pion voor. Zwart krijgt er vlotte ontwikkeling voor.} Bxd6 Nf3 {Develop fast now. | Nu vlot ontwikkelen.} Nf6 Nc3 {Another piece out. | Weer een stuk in het spel.} O-O Bg5 {Pins the knight. | Penning van het paard.} h6 Bh4 {Keeps the pin. | Houdt de penning vast.} Re8 e3 {Solid. You will castle soon and keep your extra pawn. | Stevig. Je rokeert zo en houdt je extra pion.}' },
      { name: ['Bishop to c5', 'Loper naar c5'], moves: 'd4 {Take the centre. | Pak het centrum.} e5 dxe5 {Take the pawn. | Sla de pion.} Bc5 Nf3 {Protects e5 and keeps the queen away from h4. | Dekt e5 en houdt de dame weg van h4.} Nc6 Nc3 {Develops. | Ontwikkelt.} d6 Bf4 {Protects e5 again. | Dekt e5 nog een keer.} Nge7 exd6 {Trade now that it helps you. | Ruil nu het jou helpt.} cxd6 e3 {Solid, with an extra pawn. | Stevig, met een extra pion.}' },
    ],
    traps: [
      { name: ['Never block with Bc3', 'Nooit blokkeren met Lc3'], wrong: 'Bc3', moves: 'd4 {Take the centre. | Pak het centrum.} e5 dxe5 {Take the pawn. | Sla de pion.} Nc6 Nf3 {Develops and protects e5. | Ontwikkelt en dekt e5.} Qe7 Bf4 {Protects e5. | Dekt e5.} Qb4+ Bd2 {Blocks the check. | Blokkeert het schaak.} Qxb2 Nc3 {The knight, not the bishop. After Bc3 Black pins it with Bb4 and you lose material. | Het paard, niet de loper. Na Lc3 pent zwart hem met Lb4 en verlies je materiaal.}' },
    ],
    quiz: ['0:Bd2', '2:Nf3', 'v0:Nc3'],
  },
]
