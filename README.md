# Double Take — The Twin Atlas

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/leijiaoyang/spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/leijiaoyang/spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference voyage through a hand-drawn atlas. Six plates —
Lantern Harbour, Marigold Market, the Glasshouse Garden, Observatory Hill,
the Crumb & Crust bakery, and the Night Train to Pinewick — are each printed
twice, side by side, but the copy is never quite the same. A flag changes
colour, a cat loses its bell, a sign is quietly rewritten. Find every
difference before the clock runs out.

Every scene is painted in code on a canvas (no images, no libraries, no
network), and both pictures run the exact same painter — the right-hand one
simply switches a set of differences on — so the pair is pixel-identical
except where a difference deliberately changes something. Each plate hides
a pool of 13–15 possible differences; a seeded shuffle deals 5, 8 or 11 of
them depending on difficulty, so replays are never quite the same hunt.

## How to play

- **Mouse:** click the changed detail in either picture. Found differences
  are ringed in gold on both sides, and the counter under the plates tells
  you how many still hide.
- **Keyboard:** arrow keys steer a crosshair, `Tab` swaps sides, `Enter` or
  `Space` marks a spot. `H` hint, `P` pause, `R` restart, `M` mute.
- A wrong guess costs 5 seconds and breaks your streak; quick finds in a
  row build a streak bonus. Three hints per plate pulse around a hiding
  difference but cost 150 points.
- Finish a plate to unlock the next and earn up to three stars for a fast,
  clean eye. Progress and stars are saved in your browser.
- Difficulties: **Gentle** (5 differences, 5:00), **Classic** (8, 4:00),
  **Keen Eye** (11, 3:00). Add `?seed=N` to the address for a repeatable deal.

All sound is synthesised with WebAudio — chimes that climb with your streak,
a soft buzz for a miss, a small fanfare for a finished plate.

## Run it

No build step and no dependencies. Serve the `game/` folder with any static
server, or use the bundled one (Node 22+):

```sh
node serve.ts        # then open http://localhost:8080
```

It plays fully offline in desktop Chrome.

## Layout

- `game/index.html` — the page; everything else is ES modules under `game/src/`
- `game/src/scenes.js` — the six plates: painters plus their difference pools
- `game/src/art.js` — shared vector-painting helpers
- `game/src/ui.js` — the atlas frame: header, counter, title, plate index, overlays
- `game/src/main.js` — game state, input, scoring, hints, saved progress
- `game/src/audio.js` — WebAudio-synthesised sound
- `main.ts` — hands the game in to [make.fun](https://make.fun) (copies
  `game/` and `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — staged with the game's own `?shot=1..4` presets (see `shots.json`)

## Licence

MIT — see [LICENSE](LICENSE).
