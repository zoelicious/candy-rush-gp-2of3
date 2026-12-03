# Candy Rush GP

[![Best Racing Game](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![Rank](https://make.fun/badge/best-racing-game-20261202-2000/plucky-badger-75-8212/candy-rush-gp-2of3/rank.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![Reward](https://make.fun/badge/best-racing-game-20261202-2000/plucky-badger-75-8212/candy-rush-gp-2of3/reward.svg)](https://make.fun/c/best-racing-game-20261202-2000)

A 3-lap top-down candy-land race for the make.fun **Best Racing Game** bounty
(`best-racing-game-20261202-2000`). Drive a pink-and-white candy car around
the Sugar Loop — past gumdrop bushes, candy-cane posts, lollipop trees and a
chocolate river — against 7 rivals with their own colours, silhouettes and
pace. Brake early for the hairpin, drift the S-curves and mind the sugar
spray: the inside line is the fast line.

## How to play

Serve the game and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

- **W** accelerate, **S** brake / reverse, **A D** steer
- **Space** handbrake drift (sugar spray!), **M** mute, **R** restart, **Enter** start
- 3 laps, 8 cars, live positions, lap times, best lap and a track minimap.
- All sound is synthesized live with WebAudio — no audio files, no network.
- The whole track fits on one screen, so the circuit reads in a single shot.

## Layout

- `game/index.html` — page + canvas
- `game/src/config.js` — tuning, field definitions, HUD tokens, seeded PRNG
- `game/src/track.js` — Sugar Loop centreline, candy dressing, progress math
- `game/src/physics.js` — arcade car physics, drift, off-track drag, collisions
- `game/src/car.js` — car drawing (candy kart, coupe, truck, buggy, van…)
- `game/src/opponents.js` — 7 AI rivals with corner braking + rubber-banding
- `game/src/race.js` — countdown, laps, positions, timing, results
- `game/src/hud.js` — LAP / SPEED / POSITION / BEST LAP / minimap / results
- `game/src/audio.js` — synthesized engine, skid, beeps and jingles
- `game/src/render.js` — candy world: river, ribbon, gumdrops, particles
- `game/src/input.js` — keyboard input
- `game/src/shots.js` — deterministic `?shot=` presets for screenshots
- `game/src/main.js` — bootstrap + game loop
- `main.ts` — hands `game/` + `screenshots/` to `/output` with a dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
