# BattleLines

A battle game on a wooden board, played in your browser. Move your blocks of soldiers, hold the line, and break the enemy's morale before yours breaks. Play against the computer, or with a friend on the same screen.

![The BattleLines board, ready for the battle of Yarmouk](docs/battlelines.png)

## Play

**[Play BattleLines in your browser](https://ayedtahar.github.io/BattleLines/)**, on a computer or a phone. There is nothing to install, and your game is saved in the browser. The speaker button turns the sound on or off.

To play without the internet, download this repository and double-click `index.html`.

## The battles

| Era | Battle | You lead | Against |
|---|---|---|---|
| Rome | Bibracte, 58 BC | Caesar | Divico |
| Rome | Zama, 202 BC | Scipio | Hannibal |
| Rome | Pharsalus, 48 BC | Caesar | Pompey |
| Early Islam | Yarmouk, 636 | Khalid ibn al-Walid | Vahan |
| Early Islam | Al-Qadisiyyah, about 636 | Sa'd ibn Abi Waqqas | Rostam |
| Early Islam | Guadalete, 711 | Tariq ibn Ziyad | Roderic |
| Middle Ages | Hastings, 1066 | William | Harold |
| Middle Ages | Hattin, 1187 | Saladin | Guy of Lusignan |
| Middle Ages | Agincourt, 1415 | Henry V | Charles d'Albret |

The commanders and dates are real. The maps, troop numbers and strengths are invented to make a good game.

The Muslim commanders are shown by their standard, never as a person.

## How to play

1. Choose a battle in the list, then tap the big "Play" button on the board.
2. Your army is at the bottom. Tap one of your units.
3. Tap a light cell to move, or an enemy ringed in red to attack. The game shows the likely losses first.
4. You have four orders per turn. Then tap "End turn".

Three tips: keep your infantry side by side, hold the hills, and attack one enemy from several sides. The "Rules" button explains the rest.

## For developers

Plain HTML, CSS and JavaScript, with no build step. The game is in `js/`; to add a battle, edit `js/battles.js`.

With [Node.js](https://nodejs.org) installed:

- `node tests/rules.js` checks the rules.
- `node tests/balance.js` makes the computer play against itself, to measure how hard each battle is.

`python3 tools/mix-sounds.py` rebuilds the sounds; the steps are at the top of that file.

## Credits

The sounds are mixed from real recordings in [game-sound-effects](https://www.npmjs.com/package/game-sound-effects), all CC0 (free to use, no credit required). They come from Kenney, OpenGameArt and Freesound. The swords are [sword against sword](https://freesound.org/people/Fenodyrie/sounds/568790/) by Fenodyrie, also CC0.
