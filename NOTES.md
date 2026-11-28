# PARDON RUN — notes

## What this is

A rebuild from zero of the turkey escape entry (round 1 scored 60.99%,
rank #3,348/8,085 in round 3 — far outside the top-20 paid zone). Round 1
(GOBBLE DASH) was one flat 4-stage run: same verb the whole way, and its
mock (NVIDIA margins 4–5 vs the house starter) overestimated badly against
a field of 8,000 near-identical turkey runners. This entry answers that
directly: five stages, five different verbs, and the variety is visible in
one frame.

## Design decisions

- **Five verbs, not one run.** RUN / HIDE / DODGE / COLLECT / ESCAPE. The
  judge's criterion 2 names dodging, jumping, hiding and outrunning
  explicitly — each gets its own stage instead of sharing one.
- **The cover is the kitchen.** Criterion 1 names the oven and the carving
  knife; the cover stages Tom mid-jump over a pot with knives falling, an
  oven blasting, the cook lunging, the farmer closing in, and the full HUD.
  Title, stealth and end screens fill the other three shots.
- **The farmer is a system, not a sprite.** Chase gap bar (scroll stages),
  patrol + vision cone (henhouse), the cat's pounce (pantry), the cornered
  finale (forest: three telegraphed lunges at the pardon gate).
- **Density in one frame** (the game-winner pattern): HUD shows score,
  stage, goal, lives, corn, stamina, farmer gap, progress bar and timer —
  the dossier's contact sheet has to prove the game is complete at a glance.
- **Deterministic.** Seeded RNG everywhere; `?shot=` scenes are frozen
  staged renders. `main.ts` copies files and writes the dossier; two runs
  are byte-identical.

## Self-checks run

- `node main.ts` with MAKEFUN_OUTPUT_DIR=out, twice — dossier byte-identical.
- Kit check via the kit CLI (see run log for the result).
- Playtest via headless Chrome CDP: Enter starts, Space jumps, distance and
  score advance, stage transitions fire, 0 console errors.
- Screenshots: real renders via headless Chrome, viewed before submit.

## Honest weaknesses

- 2D canvas primitives; no 3D.
- Stealth vision cone is generous; patient play trivialises stage 2.
- Music is a two-voice loop.
- The finale lunges are telegraphed 0.7s ahead — fair, but a first-time
  player may still eat the first one.
