# Saltwind Castaway

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/freezzard/saltwind-castaway/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/freezzard/saltwind-castaway/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Shipwrecked on a tidal island. Gather driftwood, palm fiber, stone, coconuts
and fish; craft a campfire, torch, spear and shelter; hold the firelight
against the tide hounds that crawl out of the sea each night; build a raft
and sail home. An original 2D canvas survival game for the make.fun bounty
[Make the best survival game](https://make.fun/bounty/best-survival-game-20261130-2200).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No network requests, no
build step. `game/index.html?shot=cover|gather|craft|night` stages one
deterministic scene for screenshots.

## How to play

- **WASD / arrows** — move the castaway. **Mouse click** — gather, strike
  with the spear.
- **E** — use the nearest structure (feed a campfire, sleep in a shelter,
  launch the raft). **Q** — eat a coconut. **C** — crafting panel.
- **1** — campfire (3 wood + 2 stone). **2** — torch (1 wood + 1 fiber).
  **3** — spear (2 wood + 1 stone). **4** — shelter (4 wood + 3 fiber).
  **5** — cook a fish at a lit campfire. **6** — raft (8 wood + 4 fiber,
  at the shore). **M** — mute. **P** — pause. **R** — restart.

## The loop

Days are safe for gathering: driftwood from beach logs, fiber and coconuts
from palms, stone from rocks, fish from the tide pools. Nights bring the
tide hounds, faster each night; campfire light and a lit torch hold them at
the ring's edge, a spear drives them off. Hunger falls twice as fast at
night. Build the raft at the shore and launch it to win; health or hunger
at zero ends the run.

## Layout

- `game/index.html` — the page, canvas only.
- `game/src/main.js` — boot, fixed-step loop, `?shot=` and `?selftest=`.
- `game/src/world.js` — the seeded island, nodes, particles.
- `game/src/castaway.js` — movement, hunger, health, eating.
- `game/src/hounds.js` — the tide hounds' hunt and the spear strike.
- `game/src/gather.js` — resource nodes and the gather channel.
- `game/src/crafting.js` — recipes, structures, interaction.
- `game/src/daynight.js` — the day-night wheel and light level.
- `game/src/render.js` — the island, the night dark, the HUD.
- `game/src/audio.js` — procedural WebAudio sounds.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — deterministic staged scenes for screenshots.
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2k68scpr&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
