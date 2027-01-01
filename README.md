<p align="center">
  <img src="docs/images/title.jpg" alt="A pale-haired girl in a feather cloak, holding a giant quill, floats beside a bare tree hung with candles under a huge moon" width="800">
</p>

<h1 align="center">Wrenlight</h1>

<p align="center">A watercolour roguelike RPG for the day after midwinter.<br>They caught the king of all birds, and the sun forgot to rise.</p>

<p align="center"><a href="https://baby-grand-amusements.github.io/wrenlight/"><b>Play it in your browser</b></a></p>

Fly a girl with a giant quill through three painted folk tales. Fight in turns, the old JRPG way: see who goes next, take your time, and hit a foe's weakness until it staggers. A small glowing wren fights beside you. If you fall, the night starts over, but the embers you brought home light candles that stay lit. Everyone in it speaks in rhyme.

| | |
| --- | --- |
| ![Linnet and Tom hover before two berry wreaths, one holding a hooded figure and one a red feather](docs/images/gates.jpg) | ![Three torn paper cards, each with a painted feather](docs/images/feathers.jpg) |
| **Choose your way on.** A feather, a hearth, a stranger or a hunt. | **Sew feathers to the cloak.** 23 birds, and the magpie counts to seven. |
| ![A cracked bronze bell with eels for arms faces three heroes in a drowned violet town](docs/images/toll.jpg) | ![The party flies past straw giants under an eclipse](docs/images/court.jpg) |
| **Take turns.** Knock out a foe's nerve and it staggers. | **Reach the Straw Court** and decide what to do about the cage. |

## Play

**[Play online](https://baby-grand-amusements.github.io/wrenlight/)**, nothing to install. It saves in your browser. You need a keyboard, and a mouse helps.

To run it yourself, you need [Node.js](https://nodejs.org) 20.11 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5194. Every reload picks up your changes. The art has its own viewer at http://localhost:5194/studio.html.

`npm run build` makes `dist/wrenlight.html`, the whole game in one file. Double-click it and it works offline.

## Controls

| Key | What it does |
| --- | --- |
| `WASD` or arrows | Fly, and move through menus |
| `Shift` | Dash |
| Mouse | Move the wren while flying |
| Hold the mouse button, or `Space` | Shine |
| `Enter` or click | Choose |
| Hold `Shift` in a fight | Hurry things along |
| `Esc` | Rest |
| `M` | Sound on or off |

Shine on a foe to dazzle it, then touch it to strike first. Shine on all three old stones in a place for a gift.

## Fighting

- The row at the top shows whose turn is next. Nothing happens until you choose.
- Every foe has a weakness, written under it. Hitting it knocks out one of its diamonds, which are its nerve. When they are gone it staggers: it loses its next turn, and takes half again as much damage until it recovers.
- Foes warn you a turn before a big attack. Stagger them first and it never comes. Guard or dazzle them and it does half damage.
- Basic hits give breath. Skills spend it.
- The wren has a turn of its own. It can mend a friend, dazzle a foe or give someone breath.

## How it is made

Plain JavaScript modules on [Excalibur](https://excaliburjs.com), with no framework. There are no image files and no sound files in the game. Every picture is painted by code when the game starts, then bled at the edges like wet watercolour. The characters are jointed paper puppets with springs, and their hair and cloaks are cloth. The music is played live by a small synth.

| Where | What |
| --- | --- |
| `src/data.js` | Heroes, skills, foes, feathers, candles, strangers, every rhyme and the difficulty numbers. Start here. |
| `src/battle.js` | Turns, skills, nerve and staggering, the rhyme duel |
| `src/flight.js` | Flying between fights: foes, old stones, drops, wreaths |
| `src/main.js` | The title, the tree of candles, how a night unfolds, the endings |
| `src/run.js` | One night's party and feathers, and the save |
| `src/paint.js` | The brushes: ink lines, washes, feathers, trees, wet edges |
| `src/heroes.js`, `src/foes.js` | Everyone's painted parts and poses |
| `src/realms.js` | The Furze, the Drowned Bells and the Straw Court |
| `src/puppet.js` | Joints, springs and cloth |
| `src/mesh.js`, `src/post.js` | The Excalibur renderer that draws the puppets, and the paper, light and ink pass over everything |
| `src/audio.js` | The synth, songs and sound effects |
| `src/ui.js`, `src/style.css` | Menus and torn paper |
| `src/bot.js` | A test player that runs whole nights. Not in the built game. |
| `tools/build.mjs` | The dev server and the bundler |

## Where it comes from

- On St Stephen's Day in Ireland and the Isle of Man, wren boys in straw went door to door with "the king of all birds". The wren rhyme on the title screen is traditional.
- The Mari Lwyd, a Welsh midwinter horse, comes to the door and will not leave until she is beaten at rhyming. So does the Grey Mare.
- "One for sorrow" is the old rhyme for counting magpies.
- The look owes a great deal to *Child of Light*, and the turn-based fights to *Final Fantasy X* and *Octopath Traveler*. Nothing from any of them is used here.

## Credits

- [Excalibur](https://excaliburjs.com), under the [BSD 2-Clause License](vendor/licenses/excalibur.md).
- The IM Fell fonts by Igino Marini, under the SIL Open Font License: [IM Fell DW Pica](vendor/licenses/im-fell-dw-pica.txt) and [IM Fell Double Pica](vendor/licenses/im-fell-double-pica.txt).
- Made with [Claude](https://claude.com/claude-code).
- From the same place: [Sketchy](https://github.com/dills122/sketchy), [Boxing Day Game Jam](https://github.com/dills122/boxing-day-game-jam), [Emotional Baggage](https://github.com/dills122/emotional-baggage), [Uninstall Wizard](https://github.com/dills122/uninstall-wizard), [Nothing There](https://github.com/dills122/nothing-there) and [Shwimp Valley](https://github.com/dills122/shwimp-valley).

## License

The code is [MIT](LICENSE). The art, characters and writing are not: see the [art license](ART_LICENSE.md). Excalibur and the fonts keep their own licenses, listed above.
