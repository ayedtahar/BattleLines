/* What really happened: each battle told again on the board, scene by scene.
   A scene is [text, order, order…]. An order is [who, what, where or how much].
   who: side, then types, then the columns and rows where the units started. '0' all of side 0, '1:cavalry+archer@6-8' some of side 1, '0:legion@7-7,10-11'.
   what: go [columns, rows] in formation · to [column, row] gather there · join the reinforcements · swap changes sides · away, back [column, row] leave the field and return
         · then, after the moves: hit a share of the men is lost · run flees · fall is destroyed.
   The moves are a summary. Where historians disagree, the text says so. */
const HISTORY={
  marathon:[
    ['The Persians have landed near the beach. The Greeks are fewer, so Miltiades keeps a thin centre and strong wings.'],
    ['The Greeks attack. They cross the plain fast, at a run says Herodotus, to get through the arrows.',['0:hoplite','go',[0,-4]],['0:general','go',[0,-2]],['0:hoplite','hit',.06]],
    ['In the middle, the best Persian troops break the thin Greek line and push it back.',['0:hoplite@3-5','go',[0,2]],['1:persian','go',[0,3]],['1:archer@4','go',[0,1]],['0:hoplite@3-5','hit',.4]],
    ['On both sides, the strong Greek wings win. The men in front of them run towards the ships.',['1:militia','hit',.3],['1:militia','run'],['1:archer@2','run'],['1:archer@6','run']],
    ['The wings do not chase them. They turn inwards and close on the Persian centre.',['0:hoplite@0-2','to',[2,5]],['0:hoplite@6-8','to',[6,5]],['1:persian','hit',.45]],
    ['The Persians break, and the Greeks follow them into the sea. They take seven ships. The rest of the fleet escapes.',['0:hoplite','go',[0,-2]],['1','run']],
    ['Herodotus counts 192 Athenian dead, and 6,400 Persians.'],
  ],
  gaugamela:[
    ['Darius has chosen a wide plain and made it flat for his chariots. His line is much longer than Alexander’s.'],
    ['Alexander leads his army forward, and to the right. Persian horsemen ride out on that side to stop him.',['0','go',[0,-3]],['1:cavalry+cataphract@6-8','go',[0,5]],['0:companion@7-8','hit',.1]],
    ['The chariots charge. Javelins bring down the horses, and the ranks open to let the others through.',['1:chariot','go',[0,3]],['0:velite','hit',.15],['1:chariot','fall']],
    ['So many horsemen have left the Persian line that a gap opens in it. Alexander gathers his Companions.',['1:persian@5','go',[-1,1]],['0:companion','to',[5,4]],['0:general','to',[5,5]]],
    ['He charges through the gap, straight at Darius. Darius turns his chariot round and flees.',['0:companion','to',[5,1]],['0:general','to',[5,2]],['1:persian+hoplite','hit',.3],['1:general','run']],
    ['On the other wing, Parmenion is in danger, and some Persians ride as far as the Macedonian camp.',['1:cavalry+cataphract@0-1','to',[1,8]],['0:cavalry+lighthorse','hit',.35],['0:phalanx','hit',.1]],
    ['Then the news spreads that the king has gone. The Persian army falls apart. Alexander is master of Asia.',['1','run']],
  ],
  trasimene:[
    ['Dawn by the lake, in thick fog. Hannibal has hidden his army on the wooded hills. Flaminius marches below without scouts.'],
    ['The Romans in front meet the Africans, who block the road. The long column behind them stops.',['1:legion+velite@7-8','hit',.08]],
    ['At a signal, everyone comes down from the hills at once. The Romans have no time to form their lines.',['0:warrior+slinger','go',[0,-2]],['0:lighthorse','go',[0,-2]],['1:legion+velite','hit',.3]],
    ['The cavalry closes the road behind the column. The only way out is the lake.',['0:cavalry','to',[1,4]],['1:cavalry','hit',.5],['1:cavalry','fall']],
    ['Flaminius is killed by a Gallic horseman, says Livy.',['1:legion+velite','hit',.3],['1:general','fall']],
    ['Many soldiers walk into the water in their armour, and drown or are killed there.',['1:legion+velite@1-5','go',[0,-1]],['1:legion+velite@1-5','fall']],
    ['About 6,000 men in front cut their way out, but have to give up the next day. In three hours, 15,000 Romans died.',['1','run']],
  ],
  cannae:[
    ['About 50,000 men against 86,000. Hannibal pushes his Gauls and Spaniards forward in the centre, with Africans on both sides.'],
    ['The horsemen fight first. Along the river, Hannibal’s heavy cavalry crushes the Roman horse.',['0:cavalry','to',[2,3]],['0:lighthorse','go',[0,-5]],['1:cavalry@1','run'],['1:cavalry@8','hit',.1]],
    ['In the centre, the legions push with all their weight. The Gauls give ground step by step, but do not break.',['1:velite','to',[4,1]],['0:warrior+slinger','go',[0,1]],['1:legion','to',[4,7]],['0:warrior','hit',.3]],
    ['The Romans crowd into the hollow. Then the Africans turn inwards, and strike them from both sides.',['0:punic@2','to',[2,8]],['0:punic@6','to',[6,8]],['1:legion','hit',.2]],
    ['The heavy cavalry rides round behind the Romans and chases away their last horsemen.',['0:cavalry','to',[6,2]],['1:cavalry','run']],
    ['Now it strikes the legions from behind. The ring is closed.',['0:cavalry','to',[4,3]],['0:lighthorse','to',[7,5]],['1:velite','fall'],['1:legion','hit',.3]],
    ['Packed together, the Romans can hardly lift their swords. Around 50,000 die in one afternoon. Varro escapes.',['1:legion','hit',.4],['1:legion','fall'],['1:general','run']],
  ],
  zama:[
    ['Hannibal has 80 elephants and three lines of foot soldiers. Scipio has more horsemen, thanks to the Numidian king Masinissa.'],
    ['The elephants charge. Scipio has left open lanes between his blocks of men, and most of the animals run through them.',['0:velite','to',[4,11]],['1:elephant','go',[0,6]],['0:legion','hit',.05],['1:elephant','fall']],
    ['On both wings, the Roman and Numidian horsemen chase the cavalry of Carthage off the field.',['0:cavalry+lighthorse','go',[0,-7]],['1:cavalry+lighthorse','hit',.3],['1:cavalry+lighthorse','run']],
    ['While they are gone, the first two lines of Carthage attack. The legions beat them one after the other.',['0:cavalry+lighthorse','away'],['0:legion','go',[0,-3]],['1:warrior+spearman','go',[0,4]],['0:legion','hit',.15],['1:warrior+spearman','hit',.5],['1:warrior+spearman','run']],
    ['Hannibal has kept his veterans of Italy for last. For a long time, neither side gives way.',['1:punic','go',[0,5]],['0:legion','go',[0,-1]],['0:legion','hit',.2],['1:punic','hit',.25]],
    ['Then the horsemen come back, and strike the veterans from behind.',['0:cavalry+lighthorse','back',[4,3]],['1:punic','hit',.5]],
    ['The army is destroyed. Hannibal escapes, and Carthage asks for peace.',['1:punic','fall'],['1:general','run']],
  ],
  bibracte:[
    ['The Helvetii, a whole people on the move, turn round and attack the Romans behind them. Caesar waits on a hill.'],
    ['They climb in close order. Roman javelins fly down and pin their shields together.',['0:velite','to',[4,11]],['1:warrior','go',[0,6]],['1:warrior','hit',.25]],
    ['The legions come down sword in hand. The Helvetii fall back to a hill a mile away.',['1:warrior','go',[0,-6]],['0:legion','go',[0,-5]],['1:warrior','hit',.1]],
    ['As the Romans follow, the Boii and the Tulingi strike their open flank. The Helvetii attack again.',['1:warrior','go',[0,1]],['1','join'],['0:legion@5-7','hit',.25]],
    ['Caesar’s third line turns to face the newcomers, while the two others fight the Helvetii.',['0:legion@6-7','to',[7,5]],['0:militia','go',[0,-3]],['1:warrior','hit',.2],['0:legion','hit',.1]],
    ['They fight from midday to evening. Nobody saw an enemy turn his back, writes Caesar.',['1:warrior','hit',.35],['0:legion','hit',.15]],
    ['The last fight is around the wagons, far into the night. The Helvetii march away, and surrender a few days later.',['1:velite+cavalry','run'],['1','run']],
  ],
  pharsalus:[
    ['Pompey has twice as many men. He puts nearly all his cavalry on one wing, to ride round Caesar’s right.'],
    ['Caesar sees it. He takes men from his third line, and hides them behind his own horsemen.',['0:legion@7','to',[7,10]]],
    ['Caesar’s legions charge. Pompey’s men have been told to wait, so Caesar’s stop halfway to get their breath back.',['0:legion@1-6','go',[1,-5]],['0:velite','go',[0,-3]],['0:general','go',[0,-2]]],
    ['Then they charge again and throw their javelins. At the same time, Pompey’s cavalry pushes Caesar’s back.',['0:legion@1-6','go',[0,-2]],['0:cavalry','to',[8,11]],['1:cavalry','go',[0,6]],['1:legion','hit',.1],['0:legion@1-6','hit',.1],['0:cavalry','hit',.3]],
    ['The hidden men stand up and run at the horses. The cavalry turns round and flees to the hills.',['0:legion@7','go',[0,-1]],['1:cavalry','hit',.35],['1:cavalry','run']],
    ['They go on, and strike Pompey’s open flank. Caesar sends in the men he has kept fresh.',['0:legion@7','to',[8,2]],['1:archer','fall'],['1:legion','hit',.35]],
    ['Pompey rides away before the end, and his army surrenders. He is murdered as he lands in Egypt.',['1:general','run'],['1:legion','run']],
  ],
  teutoburg:[
    ['Varus leads three legions home for the winter. Arminius, a German prince who served in the Roman army, sends him into a trap.'],
    ['The long column enters the forest, in rain and mud, with its carts among the soldiers.',['0','go',[0,-1]]],
    ['The tribes come out of the trees, throw their spears, and disappear again.',['1:warrior+velite','go',[0,1]],['0','hit',.15]],
    ['The Romans burn their carts and march on. For days they are attacked again and again.',['1:warrior+velite','go',[0,-1]],['0','go',[0,1]],['0:legion+velite+archer','hit',.25]],
    ['The cavalry leaves the others and tries to reach the Rhine. It is caught and killed.',['0:cavalry','go',[0,2]],['1:velite','to',[4,5]],['0:cavalry','fall']],
    ['Between a hill and a great marsh, the tribes attack from every side.',['1:warrior@1-3','to',[1,8]],['1:warrior@4-7','to',[7,8]],['0:legion+velite+archer','hit',.45]],
    ['Varus kills himself. Three legions are lost. Rome never settles east of the Rhine again.',['0','fall']],
  ],
  yarmouk:[
    ['The Byzantine army is larger, but there are deep ravines on its side and behind it, and only one bridge.'],
    ['For several days the Byzantines attack both wings. More than once, they reach the tents.',['1:spearman@1-2','go',[0,5]],['1:spearman@6-7','go',[0,5]],['0:foot@1-2','hit',.2],['0:foot@6-7','hit',.2]],
    ['Khalid’s horsemen ride from one wing to the other, and each time the line is restored.',['1:spearman@1-2','go',[0,-5]],['1:spearman@6-7','go',[0,-5]],['0:rider','to',[4,7]],['1:spearman','hit',.12]],
    ['One day the arrows blind so many men that it is called the Day of Lost Eyes.',['1:archer','go',[0,2]],['0:foot','hit',.15],['0:archer','hit',.2]],
    ['On the last day, Khalid gathers his cavalry on one wing and drives the Byzantine horsemen off the field.',['0:rider','to',[7,4]],['1:archer','go',[0,-2]],['1:cataphract+lighthorse','hit',.4],['1:cataphract+lighthorse','run']],
    ['The foot soldiers are left alone. The cavalry attacks them from the side, and holds the bridge behind them.',['0:foot','go',[0,-5]],['0:archer','go',[0,-3]],['0:rider@2-3','to',[8,2]],['0:rider@5-6','to',[4,0]],['1:spearman+archer','hit',.45]],
    ['Pushed against the ravines, many fall to their deaths. Byzantium loses Syria.',['0:foot','go',[0,-1]],['1','fall']],
  ],
  qadisiyyah:[
    ['Rostam has crossed the canal with his war elephants. Sa’d is ill, and gives his orders from a fort behind his men.'],
    ['First day: the elephants frighten the Arab horses. Men on foot cut the straps, and the towers fall off.',['0:archer','to',[4,11]],['1:elephant','go',[0,5]],['0:rider+foot','hit',.12],['1:elephant','hit',.3]],
    ['Second day: horsemen arrive from Syria with al-Qa’qa. They come in small groups, to look like a great army.',['1:elephant','go',[0,-5]],['0','join'],['1:spearman','hit',.08]],
    ['Third day: the elephants return. The two that lead them are blinded, and they all turn back through their own army.',['1:elephant','go',[0,4]],['1:spearman+persian','hit',.1],['1:elephant','run']],
    ['The fight goes on all night, in the dark. It is remembered as the Night of Clamour.',['1:spearman+persian','go',[0,4]],['0:foot','go',[0,-2]],['1:spearman+persian','hit',.25],['0:foot','hit',.25]],
    ['In the morning, a sandstorm blows into the faces of the Sasanians. Arab horsemen break through, and Rostam is killed.',['0:rider','to',[4,3]],['1:spearman+persian','hit',.2],['1:general','fall']],
    ['His army runs, and many drown in the canal. The road to the Sasanian capital is open.',['1','run']],
  ],
  guadalete:[
    ['Little is certain about this battle. Tariq has landed from Africa, and King Roderic has hurried south to stop him.'],
    ['The armies fight for several days: a week, say some chronicles.',['0:foot','go',[0,-4]],['0:archer','go',[0,-2]],['1:spearman','go',[0,4]],['1:archer','go',[0,1]],['0:foot','hit',.15],['1:spearman','hit',.15]],
    ['Many nobles hate their king. Later chronicles say that those who led the wings left him during the battle.',['1:cavalry','run'],['1:warrior','run']],
    ['Tariq’s horsemen ride into the empty space and attack the centre from both sides.',['0:rider+lighthorse@0-2','to',[1,4]],['0:rider+lighthorse@6-8','to',[6,3]],['1:spearman','hit',.45],['1:archer','fall']],
    ['Roderic disappears. His horse was found by the river, the story goes, but never his body.',['1:general','run']],
    ['The Visigoth army is gone. Within a few years, most of Spain has changed hands.',['1','run']],
  ],
  tours:[
    ['Charles Martel’s men wait on foot, in close order, among the trees. For days, the two armies only watch each other.'],
    ['Abd al-Rahman attacks at last. His horsemen charge up the slope again and again.',['0:velite','to',[4,11]],['1:rider','go',[0,7]],['1:lighthorse','go',[0,4]],['1:rider','hit',.15],['0:wall','hit',.1]],
    ['The Franks do not move. They stand “like a wall of ice”, says a chronicle.',['1:rider','go',[0,-2]],['1:rider','hit',.15]],
    ['A rumour spreads: the Franks are in the camp, where the booty is! Many horsemen turn back to save it.',['0','join'],['1:rider@0-2','go',[0,-4]],['1:rider@6-8','go',[0,-4]],['1:lighthorse','go',[0,-4]]],
    ['Abd al-Rahman tries to hold his men together. He is surrounded and killed.',['1:general','to',[4,5]],['0:wall','go',[0,-4]],['0:spearman','go',[0,-3]],['1:rider','hit',.2],['1:general','fall']],
    ['During the night, his army leaves without a sound. In the morning, the Franks find the tents empty.',['1','run']],
  ],
  talas:[
    ['Two empires meet in Central Asia. Gao Xianzhi leads the army of Tang China, with Karluk horse archers as allies.'],
    ['For several days they fight, and nobody wins. Chinese crossbows keep the Arab horsemen away.',['0:foot','go',[0,-4]],['0:archer','go',[0,-2]],['1:spearman','go',[0,4]],['1:crossbow','go',[0,1]],['0:foot','hit',.18],['1:spearman','hit',.15]],
    ['Then the Karluks change sides. Had they planned it, or were they paid? Historians still do not know.',['1:horsebow','swap']],
    ['The Tang army is caught between two enemies.',['0:horsebow','to',[3,2]],['0:rider@1-2','to',[1,6]],['0:rider@6-7','to',[7,6]],['1','hit',.35]],
    ['Its line falls apart. Gao escapes in the night through a narrow pass, with a few thousand men.',['1:spearman+crossbow','hit',.3],['1:spearman+crossbow','fall'],['1','run']],
    ['No conquest follows. A later story says that Chinese prisoners taught the people of Samarkand to make paper.'],
  ],
  hastings:[
    ['Harold’s men stand on a hill, shield against shield. They have just marched from the north, where they beat the Norwegians.'],
    ['Norman archers shoot uphill, with little effect. Foot soldiers climb, then the knights. The wall throws them back.',['0:archer','go',[0,-3]],['0:spearman','go',[0,-6]],['0:knight','go',[0,-4]],['0:spearman','hit',.2],['1:wall','hit',.05]],
    ['Some Normans run away. A rumour says that William is dead! He lifts his helmet to show his face.',['0:spearman@1-3','go',[0,4]],['0:general','to',[4,6]],['1:warrior@1-2','to',[2,5]],['0:spearman@1-3','hit',.1]],
    ['The English who ran down the hill after them are cut off and killed.',['0:knight@1-3','to',[2,4]],['1:warrior@1-2','fall']],
    ['The Normans do it again, as a trick: they pretend to flee, then turn on those who follow.',['0:spearman@5-7','go',[0,4]],['1:warrior@6-7','to',[6,5]],['0:knight@5-7','to',[6,4]],['1:warrior@6-7','fall']],
    ['Near evening, Harold is killed, perhaps by an arrow in the eye.',['0:archer','go',[0,-1]],['0:spearman+knight','to',[4,4]],['1:wall','hit',.45],['1:general','fall']],
    ['His guards fight on around his body. Then the English leave in the dark. At Christmas, William is crowned king.',['1','run']],
  ],
  hattin:[
    ['July heat. The crusaders cross a dry land to save Tiberias. Horse archers attack them all the way, and they have no water.'],
    ['They have to stop for the night on a dry hill. Saladin’s men, who have plenty of water, surround them.',['0:horsebow@1-3','to',[0,3]],['0:horsebow@5-7','to',[8,3]],['0:rider+foot','go',[0,-3]],['1','hit',.1]],
    ['In the morning, they set fire to the dry grass. The smoke blows into the faces of the thirsty crusaders.',['0:archer','go',[0,-4]],['1:spearman+crossbow','hit',.2]],
    ['The foot soldiers lose heart. They climb the two Horns of Hattin and refuse to come down.',['1:spearman@1-3','to',[2,0]],['1:spearman@4-7','to',[6,0]]],
    ['Raymond of Tripoli charges with his knights. Saladin’s line opens, lets him through, and closes. He rides away.',['0:foot@5-6','go',[-1,0]],['1:knight@7-8','to',[6,9]],['1:knight@7-8','run']],
    ['The last knights charge towards Saladin, and nearly reach him. Then the king’s tent falls.',['1:knight@0-1','to',[3,5]],['0:mamluk','go',[0,-2]],['1:knight@0-1','hit',.5],['0:foot','hit',.1],['1:knight@0-1','fall']],
    ['King Guy is taken prisoner, with nearly all his army. Three months later, Jerusalem opens its gates to Saladin.',['0:foot+rider','go',[0,-2]],['1','fall']],
  ],
  navas:[
    ['The Almohads hold the high ground. A shepherd, says the story, showed the Christian kings a path through the mountains.'],
    ['The first line climbs the slope. The light troops in front of it give way, as they were told to.',['0:spearman','go',[0,-5]],['1:militia','hit',.35],['0:spearman','hit',.1]],
    ['Higher up, the main army stops it. Horse archers ride round its sides, and some men begin to run.',['1:foot','go',[0,2]],['1:horsebow','to',[1,5]],['1:lighthorse','go',[0,3]],['0:spearman','hit',.35]],
    ['King Alfonso thinks that all is lost. Then the three kings charge together with the whole reserve.',['0:knight','go',[0,-5]],['0:general','go',[0,-4]],['0:militia','go',[0,-3]],['1:foot+militia','hit',.45]],
    ['Under this charge, the Almohad army gives way at last.',['1:foot+militia+archer+horsebow+lighthorse','run']],
    ['Around the caliph’s tent, his guards stand behind chains. Tradition says that Sancho of Navarre broke through them.',['0:knight','to',[4,2]],['1:wall','hit',.4],['1:wall','fall']],
    ['The caliph escapes on horseback. Almohad power in Spain never recovers.',['1:general','run']],
  ],
  bouvines:[
    ['A Sunday in July. King Philip is crossing the bridge when Otto’s army catches up with him. He turns round to fight.'],
    ['On the right, French knights charge the Flemish before they are ready. After a long fight, the count of Flanders is taken.',['0:knight@6-7','to',[7,3]],['0:cavalry@8','go',[0,-7]],['1:knight@7-8','hit',.5],['1:knight@7-8','run']],
    ['In the centre, Otto’s foot soldiers push through the town militias, and reach the king.',['1:spearman@3-5','go',[0,6]],['0:militia','hit',.35]],
    ['They pull Philip off his horse with their hooks. His knights save him just in time.',['0:knight@1-2','to',[4,8]],['0:general','hit',.3],['1:spearman@3-5','hit',.5],['1:spearman@3-5','run']],
    ['The French knights charge Otto in their turn. His horse is wounded and bolts. He leaves the field.',['0:knight@1-2','to',[4,2]],['1:knight@2-6','hit',.3],['1:general','run']],
    ['On the other wing, the English are beaten too, and their leader, the earl of Salisbury, is taken.',['0:cavalry@0','go',[0,-6]],['0:crossbow@1','go',[0,-3]],['1:knight+cavalry@0-2','hit',.3],['1:knight+cavalry','run']],
    ['The pikemen of Boulogne fight in a circle to the end. France is now a great power.',['1:phalanx','to',[4,4]],['1:phalanx','fall'],['1','run']],
  ],
  ainjalut:[
    ['The Mongols have taken Baghdad, Aleppo and Damascus. Qutuz hides most of his horsemen in the hills.'],
    ['A small force under Baybars rides out and attacks the Mongols, to draw them into the valley.',['0:lighthorse','to',[4,4]],['1:horsebow','hit',.05],['0:lighthorse','hit',.1]],
    ['It pretends to flee. Kitbuqa follows with his whole army.',['0:lighthorse','to',[4,8]],['1','go',[0,4]]],
    ['The hidden horsemen come down from both sides. The trap closes.',['0:mamluk@0-2','to',[1,5]],['0:mamluk@6-8','to',[7,5]],['1','hit',.3]],
    ['The Mongols fight hard, and one wing of the Mamluks begins to break.',['0:mamluk@0-2','go',[0,2]],['0:mamluk@0-2','hit',.4]],
    ['Qutuz throws off his helmet, so that all his men can see him, and leads the charge himself.',['0:general','to',[3,7]],['0:foot','go',[0,-2]],['0:mamluk@0-2','go',[0,-1]],['1','hit',.35]],
    ['Kitbuqa is killed, and his army is destroyed. The Mongols never conquer Egypt.',['1:general','fall'],['1','run']],
  ],
  kulikovo:[
    ['Dmitry has crossed the Don, with the river at his back. Chronicles say that he hid a regiment in an oak wood.'],
    ['They also tell of a duel before the battle: a monk, Peresvet, and a Tatar champion killed each other.'],
    ['The horde attacks. The first Russian line is cut down. Dmitry fights in the armour of a simple horseman.',['1:cataphract+rider','go',[0,6]],['1:horsebow','go',[0,4]],['1:spearman+crossbow','go',[0,4]],['0:archer','fall'],['0:spearman+militia','hit',.25]],
    ['The Russian left is pushed back towards the river. The battle seems lost.',['0:militia+cataphract@1,9-10','to',[1,10]],['1:horsebow+cataphract@0-2','go',[0,2]],['0:militia+cataphract@1,9-10','hit',.45],['0:spearman@2-4','hit',.25]],
    ['Then the hidden regiment rides out of the wood, and strikes the horde from behind.',['0:cataphract@0-1,7-8','to',[3,5]],['1:cataphract+rider+horsebow','hit',.45]],
    ['Mamai’s army runs, and is chased for many miles.',['1','run']],
    ['Dmitry is found stunned but alive. Ever since, he has been called Donskoy, “of the Don”. Historians doubt some of these details.'],
  ],
  agincourt:[
    ['Rain has turned the field into deep mud, between two woods. For hours, nobody wants to attack first.'],
    ['Henry moves his tired men forward. His archers plant sharp stakes in front of them, and begin to shoot.',['0:manatarms','go',[0,-1]],['1:crossbow','hit',.1]],
    ['French knights charge the archers on both sides. Mud and stakes stop them.',['1:knight','go',[0,5]],['1:knight','hit',.4]],
    ['The wounded horses turn round, and run through the French who are coming behind them.',['1:manatarms','go',[0,2]],['1:crossbow','go',[0,-1]],['1:manatarms','hit',.1],['1:knight','run']],
    ['Thousands of men in heavy armour walk on through the mud, under the arrows. They arrive exhausted.',['1:manatarms','go',[0,5]],['1:general','go',[0,6]],['1:manatarms','hit',.25],['0:manatarms','hit',.1]],
    ['They are so packed that they cannot lift their arms. The archers join in with axes and swords. D’Albret is killed.',['0:longbow@1-3','to',[2,8]],['0:longbow@5-7','to',[6,8]],['1:manatarms','hit',.4],['1:manatarms','fall'],['1:general','fall']],
    ['Afraid of a new attack, Henry has many prisoners killed. It never comes: the last French line leaves the field.',['1','run']],
  ],
};
/* the units an order is about */
function cast(E,who){
  const [,c,types,x0,x1,y0,y1]=who.match(/^([01])(?::([a-z+]+))?(?:@(\d)(?:-(\d))?)?(?:,(\d+)(?:-(\d+))?)?$/);
  return E.u.filter(u=>u.c===+c&&(!types||types.split('+').includes(u.t))&&(!x0||col(u.from)>=+x0&&col(u.from)<=+(x1||x0))&&(!y0||row(u.from)>=+y0&&row(u.from)<=+(y1||y0)));
}
/* each unit takes the free cell nearest to the one it aims at */
function settle(E,group,aim){
  const free=i=>!CLOSED.includes(ground(E,i))&&!unitAt(E,i); for(const u of group) u.p=-1;
  for(const u of group){const a=aim(u);u.p=[...Array(CELLS).keys()].filter(free).sort((i,j)=>dist(i,a)-dist(j,a)||dist(i,u.was)-dist(j,u.was)||i-j)[0];}
}
const LATER=['hit','run','fall'];
/* plays one half of a scene: the moves, or what comes of them. Returns what happened, for the screen and the sounds */
function playScene(E,[,...orders],later){
  const ev={moved:[],hits:[],lost:[]};
  for(const [who,what,how] of orders.filter(o=>LATER.includes(o[1])===later)){
    if(what==='join'){for(const R of BATTLES[E.b].reinforcements) for(const [t,x,y] of R.u){const u=place(E,t,R.c,-1);u.was=u.from=cellAt(x,y);settle(E,[u],()=>u.was);ev.moved.push(u);} continue;}
    if(what==='back'){const g=E.gone.filter(u=>cast({u:[u]},who).length);E.gone=E.gone.filter(u=>!g.includes(u));E.u.push(...g);settle(E,g,()=>cellAt(...how));ev.moved.push(...g);continue;}
    const g=cast(E,who); for(const u of g) u.was=u.p;
    if(what==='go') settle(E,g,u=>cellAt(Math.max(0,Math.min(COLS-1,col(u.was)+how[0])),Math.max(0,Math.min(ROWS-1,row(u.was)+how[1]))));
    if(what==='to') settle(E,g.sort((a,b)=>dist(a.was,cellAt(...how))-dist(b.was,cellAt(...how))),()=>cellAt(...how));
    if(what==='swap') for(const u of g) u.c=1-u.c;
    if(what==='hit') for(const u of g){const n=Math.round(u.men*how);u.men-=n;ev.hits.push(u.id);}
    if(what==='away'){E.gone=g;E.u=E.u.filter(u=>!g.includes(u));}
    if(what==='run'||what==='fall'){E.u=E.u.filter(u=>!g.includes(u));ev.lost.push(...g.map(u=>({id:u.id,c:u.c,fled:what==='run'})));}
    if(what==='go'||what==='to') ev.moved.push(...g);
  }
  for(const u of E.u){const near=E.u.filter(v=>v.c!==u.c).sort((a,b)=>dist(u.p,a.p)-dist(u.p,b.p))[0];if(near&&dist(u.p,near.p)<6) look(u,angle(u.p,near.p));}
  return ev;
}
/* the battlefield before scene n */
function stage(k,n){
  const E=newGame(k); for(const u of E.u) u.from=u.p;
  for(const s of HISTORY[k].slice(0,n)){playScene(E,s,false);playScene(E,s,true);}
  return E;
}
