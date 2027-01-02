# BattleLines

Twenty real battles on a wooden board, played in your browser. Move your blocks of soldiers, use the ground, hide troops in the woods, and break the enemy's morale before yours breaks. Lead either army, against the computer at three levels of difficulty, or with a friend on the same screen.

![The battle of Ain Jalut: horsemen marked with a crossed eye are hidden in the woods](docs/battlelines.png)

## Play

**[Play BattleLines in your browser](https://ayedtahar.github.io/BattleLines/)**, on a computer or a phone. There is nothing to install, and your game is saved in the browser. The speaker button turns the sound on or off.

To play without the internet, download this repository and double-click `index.html`.

## The battles

| Era | Battle | One side | The other |
|---|---|---|---|
| Antiquity | Marathon, 490 BC | Miltiades | Datis |
| Antiquity | Gaugamela, 331 BC | Alexander | Darius III |
| Antiquity | Lake Trasimene, 217 BC | Hannibal | Flaminius |
| Antiquity | Cannae, 216 BC | Hannibal | Varro |
| Antiquity | Zama, 202 BC | Scipio | Hannibal |
| Antiquity | Bibracte, 58 BC | Caesar | Divico |
| Antiquity | Pharsalus, 48 BC | Caesar | Pompey |
| Antiquity | Teutoburg Forest, AD 9 | Varus | Arminius |
| Early Islam | Yarmouk, 636 | Khalid ibn al-Walid | Vahan |
| Early Islam | Al-Qadisiyyah, about 636 | Sa'd ibn Abi Waqqas | Rostam |
| Early Islam | Guadalete, 711 | Tariq ibn Ziyad | Roderic |
| Early Islam | Tours and Poitiers, 732 | Charles Martel | Abd al-Rahman al-Ghafiqi |
| Early Islam | Talas, 751 | Ziyad ibn Salih | Gao Xianzhi |
| Middle Ages | Hastings, 1066 | William | Harold |
| Middle Ages | Hattin, 1187 | Saladin | Guy of Lusignan |
| Middle Ages | Las Navas de Tolosa, 1212 | Alfonso VIII | Muhammad al-Nasir |
| Middle Ages | Bouvines, 1214 | Philip Augustus | Otto IV |
| Middle Ages | Ain Jalut, 1260 | Qutuz | Kitbuqa |
| Middle Ages | Kulikovo, 1380 | Dmitry of Moscow | Mamai |
| Middle Ages | Agincourt, 1415 | Henry V | Charles d'Albret |

The commanders, the dates, the kinds of troops and the main features of the ground are real: the marsh at Marathon, the ravines at Yarmouk, the ridge at Hastings, the mud at Agincourt. The size of each army is an estimate: historians still disagree, and for Teutoburg Forest and Guadalete one side is little more than a guess.

Some things are invented to make a good game: the exact maps, the number of blocks, and all the numbers of the units. A few famous stories may be later legends, and the game says so.

The Muslim commanders are shown by their standard, never as a person.

## How to play

1. Choose a battle, then your side, then the difficulty. "Next" and "Back" take you from one screen to the other. Then tap "Start".
2. Your army is at the bottom. Tap one of your units.
3. Tap a light cell to move, or an enemy ringed in red to attack. The game shows the exact result under the "Attack" button.
4. Each unit can move once, then attack once, every turn. A gold ring means that it can still do something. Then tap "End turn". The buttons are right under the board.
5. Pinch the map with two fingers to zoom, then drag it. The button in the corner shows it in full screen, with + and − buttons.

There is no luck: no dice, no draws. The same attack always gives the same result. Each unit has:

- **Men**, **armour**, **weapons**, **morale** and **stamina**. Every attack wears them down, on both sides.
- **Its own pace**. Infantry in close ranks moves 2 cells, archers 3, skirmishers 4. Horses move 5 to 7, the lightest furthest. Horses in heavy armour are slower: 3 or 4. Mud, woods and hills slow everyone down, and heavy armour most of all.
- **A charge bonus**, for those who attack at a run.
- **Strengths and weaknesses**. They are written in one line under the numbers of the unit you tap. Spears stop horses from the front. To break them with cavalry, pin them first, then ride round. Axes break heavy armour. Javelins bring down elephants.
- **Experience**. A unit that wins a fight earns a chevron: more morale, more stamina, and it holds on longer when few men are left.
- **Range**. Longbows shoot the furthest, then bows, crossbows and slings, then javelins. A dashed red line shows how far a unit shoots. Horse archers and light horse shoot, then ride away.

**Protect your general: if he falls, the battle is over.** Keep your men around him: each one beside him weakens the blows aimed at him.

**The squares above the map compare the two armies.** Full squares are men. Pale squares are what weapons, armour, courage and experience add. Dark squares are lost. At Cannae, 50,000 men under Hannibal face 86,000 Romans. The larger army hits harder, so the smaller one has to be clever.

A unit runs away when its morale falls to zero, or when too few men are left. The small round compass on each block shows where it looks: go round it and strike from the side or behind. There is free ground around the armies, so fast troops can ride round a line, except where a river, a lake or a forest really closed that side.

The ground decides a lot:

- **Rivers, lakes, ravines and high mountains**: nobody crosses them, except by a bridge.
- **Hills**: you see further and fight better from above, but climbing tires your men.
- **Fatigue**: marching fast, climbing, mud and fighting tire a unit. Tired units (amber drop) and exhausted ones (red drops) strike with less force. Let them rest.
- **Sight**: woods and hills hide troops. Dark cells are places nobody on your side can see.
- **Ambush**: a unit that starts hidden hits harder, and the enemy cannot strike back.

**What really happened.** When a battle is over, tap "Watch it on the map": the real battle is shown like a film, between two black bars. Each scene starts with one short sentence, then the troops move. The next scene waits until you tap "Next". The moves are a summary, and the sentences say when the story is not certain.

The computer follows the same rules: it only knows what its own units can see. The difficulty only changes the morale of its army: a third less on Easy, a third more on Hard. The "Rules" button explains the rest.

## For developers

Plain HTML, CSS and JavaScript, with no build step. The game is in `js/`; to add a battle, edit `js/battles.js`.

With [Node.js](https://nodejs.org) installed:

- `node tests/rules.js` checks the rules.
- `node tests/balance.js` makes the computer play against itself, to measure how hard each battle is.

`python3 tools/mix-sounds.py` rebuilds the sounds; the steps are at the top of that file.

## Credits

The sounds are mixed from real recordings in [game-sound-effects](https://www.npmjs.com/package/game-sound-effects), all CC0 (free to use, no credit required). They come from Kenney, OpenGameArt and Freesound. The swords are [sword against sword](https://freesound.org/people/Fenodyrie/sounds/568790/) by Fenodyrie, also CC0. So are the other recordings taken from [sfxbrew](https://www.npmjs.com/package/sfxbrew): arrows hitting a target by cyoung510 and a staff turning in the air by Nightflame, used for the slings.
