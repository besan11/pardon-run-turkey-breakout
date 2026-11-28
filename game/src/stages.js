// PARDON RUN — stages.js
// One job: what each of the five escapes IS — its hazards, its goal,
// its pace — and the spawn tables that fill the road ahead.

import { STAGES } from './config.js';

export function stageByIndex(i) { return STAGES[Math.max(0, Math.min(STAGES.length - 1, i))]; }
export function stageCount() { return STAGES.length; }

// What can appear on the road in a scrolling stage, and how often.
export const SCROLL_SPAWNS = {
  farmyard: [
    { kind: 'fence', w: 1.0 }, { kind: 'haybale', w: 0.8 }, { kind: 'gate', w: 0.55 },
    { kind: 'puddle', w: 0.4 }, { kind: 'corn', w: 1.6 }, { kind: 'feather', w: 0.35 },
  ],
  kitchen: [
    { kind: 'knife', w: 1.2 }, { kind: 'oven', w: 0.9 }, { kind: 'pot', w: 0.9 },
    { kind: 'cleaver', w: 0.4 }, { kind: 'corn', w: 1.4 }, { kind: 'heart', w: 0.22 },
    { kind: 'feather', w: 0.35 },
  ],
  forest: [
    { kind: 'snare', w: 1.0 }, { kind: 'log', w: 1.0 }, { kind: 'net', w: 0.6 },
    { kind: 'branch', w: 0.7 }, { kind: 'corn', w: 1.3 }, { kind: 'heart', w: 0.2 },
    { kind: 'feather', w: 0.35 },
  ],
};

export function pickSpawn(rng, stageKey) {
  const table = SCROLL_SPAWNS[stageKey];
  if (!table) return null;
  let total = 0;
  for (const s of table) total += s.w;
  let roll = rng.next() * total;
  for (const s of table) { roll -= s.w; if (roll <= 0) return s.kind; }
  return table[0].kind;
}

// Arena stages (henhouse, pantry) are laid out once, not scrolled.
export function arenaLayout(rng, stageKey) {
  const items = [];
  if (stageKey === 'henhouse') {
    // 4 haystacks to hide in, 2 buckets to trip on, corn to tempt you out
    const xs = [300, 560, 820, 1060];
    for (const x of xs) items.push({ kind: 'haystack', x, y: 600 });
    items.push({ kind: 'bucket', x: 430, y: 600 });
    items.push({ kind: 'bucket', x: 940, y: 600 });
    for (let i = 0; i < 6; i++) items.push({ kind: 'corn', x: 220 + i * 170, y: 560 });
    items.push({ kind: 'door', x: 1210, y: 600 });
  } else if (stageKey === 'pantry') {
    // 5 keys on shelves and crates, the cat prowling the middle
    const keySpots = [[260, 520], [520, 430], [760, 520], [980, 430], [1120, 540]];
    for (const [x, y] of keySpots) items.push({ kind: 'key', x, y });
    const crates = [[380, 600], [640, 600], [880, 600], [1080, 600]];
    for (const [x, y] of crates) items.push({ kind: 'crate', x, y });
    for (let i = 0; i < 4; i++) items.push({ kind: 'corn', x: 300 + i * 220, y: 570 });
    items.push({ kind: 'door', x: 1210, y: 600 });
  }
  return items;
}

// The finale: after the forest goal, the farmer corners Tom at the gate.
export function finaleState() {
  return { lungesLeft: 3, lungeTimer: 0, lungeActive: false, lungeX: 0, dodged: 0 };
}
