# PARDON RUN — five escapes, one turkey, zero dinners

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/besan11/pardon-run-turkey-breakout/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/besan11/pardon-run-turkey-breakout/reward.svg)](https://make.fun/c/turkey-run-game-01)

Entry for the [make.fun turkey escape game bounty](https://make.fun/c/turkey-run-game-01): Tom the turkey has five Thanksgivings to survive, and one pardon to earn.

## The one-sentence win

A single dense cover frame proves a complete 5-stage turkey escape — mission map with five distinct verbs, farmer chase with a live gap bar, oven plus carving knives, stealth haystacks, a corn-key pantry, and a forest finale with a pardon gate — with a full HUD (score / distance / lives / stage), title and end screens, and a campaign that is really playable.

## The five escapes

| # | Stage | Verb | The skill it asks for |
|---|---|---|---|
| 1 | FARMYARD DASH | RUN | Jump fences, slide gates, outrun the farmer (live gap bar) |
| 2 | HENHOUSE HIDE | HIDE | Sneak past the patrol — hide in haystacks when his lamp turns |
| 3 | KITCHEN GAUNTLET | DODGE | Falling knives, blasting ovens, a cook who lunges with a cleaver |
| 4 | PANTRY SCRAMBLE | COLLECT | Find 5 corn keys in 60 seconds while the cat prowls |
| 5 | FOREST FREEDOM | ESCAPE | Night sprint past snares and logs, then dodge 3 farmer lunges at the pardon gate |

Clear a stage to unlock the next on the mission map. Three lives, stamina for sprinting, corn for score and breathing room, golden feathers for a burst of speed.

## Controls

Arrows / WASD move · SPACE jump · ↓ slide · H hide in hay · SHIFT sprint · P pause · M mute · mouse for menus.

## Tech

- Plain static files under `game/` — no build step, no network at runtime, no image or audio files: all art is canvas-drawn, all sound is synthesized WebAudio.
- Deterministic: seeded RNG; `?shot=cover|title|stealth|end&seed=7` stages exact screenshot scenes.
- Serve locally: `node serve.ts` → http://localhost:8080. Screenshots: real renders of the running game.
- Source split into files with one job each (`config`, `random`, `input`, `audio`, `art`, `stages`, `farmer`, `turkey`, `world`, `hud`, `main`).

## Honest weaknesses

- 2D canvas, not 3D — the art is drawn primitives, not modelled scenes.
- The stealth stage's vision cone is generous; a patient player can wait out every patrol.
- No online leaderboard or save beyond local best scores.
- Music is a two-voice loop, not a composed track.
