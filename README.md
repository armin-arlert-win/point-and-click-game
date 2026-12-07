# Warung Jamu Mbah Sari — Make the best point and click game

[![Competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/armin-arlert-win/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/armin-arlert-win/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A story-driven point and click game set at a night-market herbal-drink stall
in Yogyakarta. You are Rani, the young helper at Mbah Sari's warung jamu.
Three night customers arrive with aches, sore throats and sleepless nights —
listen to what they say, pick the right ingredients from the shelf, grind,
brew, and serve the jamu each one actually asked for. Mbah Sari remembers
everyone you have already helped, and her advice changes as the night goes on.

## How to play

- **Click a hotspot** — the shelf (Rak Jamu), the pot (Panci Rebus), the
  mortar (Ulekan), Mbah Sari, or the customer. Hotspots glow gold and are
  named on screen; hovering one shows what it does.
- **Inventory** — click an object in the strip at the bottom to select it,
  then click the pot to drop it in. You start with Jahe and Gula Aren.
- **Brew** — two ingredients in the pot, then click the pot again to boil.
  The wrong pair gets tipped out and Mbah Sari tells you why.
- **Grind** — kencur must be pounded in the ulekan until it is halus before
  it can be brewed.
- **Serve** — click the customer with the finished cup selected.
- **Keyboard** — Tab / arrow keys move between hotspots, Enter uses the
  focused one, number keys 1–9 pick an inventory slot, Esc clears the
  selection, R reopens the stall after the ending.

The three puzzles, in order: Pak Darto the becak driver needs Wedang Jahe
(jahe + gula aren) for his aching body; Bu Ratna needs Kunyit Beras (kunyit +
beras) for her sore throat; Mas Yoga needs Beras Kencur (kencur halus +
beras) so he can finally sleep. Serve all three and the warung closes with
everyone smiling.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/index.html` — the page; `game/src/main.js` boots it.
- `game/src/config.js` — palette, ingredients, recipes, customers, dialogue.
- `game/src/state.js` — the game's memory (inventory, pot, who was served).
- `game/src/scene.js` — all art, painted in code with canvas 2D.
- `game/src/dialogue.js` — dialogue lines and Mbah Sari's memory.
- `game/src/inventory.js` — the inventory strip.
- `game/src/puzzles.js` — shelf, mortar, brewing and serving rules.
- `game/src/cursor.js` — hover tooltips and keyboard play.
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files).
- `game/src/shots.js` — deterministic screenshot states (`?shot=…`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `screenshots/` — four real renders of the game's own code.

All art and sound are original and made in code; the game loads nothing over
the network. License: MIT.

<sub>Entered on [make.fun](https://make.fun/?ref=r8j1sy7t)</sub>
