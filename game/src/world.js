// PARDON RUN — world.js
// One job: the road ahead — spawning obstacles and pickups, moving them,
// and deciding what Tom hits, grabs, or narrowly misses.

import { TUNING, VIEW } from './config.js';
import { pickSpawn } from './stages.js';

export function makeWorld(stage, rng) {
  return {
    stage, rng,
    items: [], // {kind, x, y, w, h, vx, vy, rot, t, taken, kind2}
    spawnT: 1.2,
    distance: 0,
    speed: stage.speed,

    reset() {
      this.items = [];
      this.spawnT = 1.2;
      this.distance = 0;
      this.speed = this.stage.speed;
    },

    // scrolling stages: speed ramps with distance
    currentSpeed() {
      const p = Math.min(1, this.distance / this.stage.goal);
      return Math.min(this.stage.speedMax, this.stage.speed + p * 220 * this.stage.ramp * 4);
    },

    spawnAhead(x0) {
      const kind = pickSpawn(this.rng, this.stage.key);
      if (!kind) return;
      const x = x0 + this.rng.range(60, 320);
      const base = { kind, x, y: VIEW.groundY, t: 0, taken: false };
      if (kind === 'knife') { base.y = -20; base.vy = TUNING.knifeFallSpeed; base.rot = this.rng.range(-0.4, 0.4); }
      if (kind === 'net') { base.y = VIEW.groundY - 160; base.vx = -260; }
      if (kind === 'cleaver') { base.y = VIEW.groundY - 190; base.vx = -420; base.rot = 1.2; }
      if (kind === 'corn' || kind === 'feather' || kind === 'heart') base.y = VIEW.groundY - this.rng.range(40, 170);
      if (kind === 'oven') { base.blastT = this.rng.range(0.5, 2); base.blasting = false; }
      this.items.push(base);
    },

    update(dt, turkey, events) {
      this.speed = this.currentSpeed();
      this.distance += this.speed * dt * 0.1; // ~30 m/s at full run: a 600 m stage lasts ~20 s
      // spawn ahead
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnAhead(1400);
        this.spawnT = this.rng.range(TUNING.spawnMin, TUNING.spawnMax);
      }
      const scroll = this.speed * dt;
      for (const it of this.items) {
        it.t += dt;
        it.x -= scroll;
        if (it.kind === 'knife') { it.y += it.vy * dt; it.rot += dt * 2; }
        if (it.kind === 'net' || it.kind === 'cleaver') { it.x += it.vx * dt; it.rot += dt * 6; }
        if (it.kind === 'oven') {
          it.blastT -= dt;
          it.blasting = it.blastT <= 0 && it.blastT > -0.5;
          if (it.blastT <= -0.5) it.blastT = TUNING.ovenBlastPeriod;
        }
      }
      // cull what scrolled past
      this.items = this.items.filter((it) => it.x > -120 && it.y < 820);
      // collisions with Tom
      const tb = { x: turkey.x - 26, y: turkey.y - turkey.height, w: 52, h: turkey.height };
      for (const it of this.items) {
        if (it.taken) continue;
        const ib = itemBox(it);
        if (!ib) continue;
        if (overlap(tb, ib)) {
          if (it.kind === 'corn') { it.taken = true; events.corn(it); }
          else if (it.kind === 'feather') { it.taken = true; events.feather(it); }
          else if (it.kind === 'heart') { it.taken = true; events.heart(it); }
          else if (it.kind === 'key') { it.taken = true; events.key(it); }
          else if (isHazard(it.kind)) {
            if (turkey.invuln <= 0) { events.hit(it); }
          }
        } else if (isHazard(it.kind) && !it.counted && it.x + 40 < turkey.x - 26) {
          it.counted = true;
          events.nearMiss(it);
        }
      }
      this.items = this.items.filter((it) => !it.taken);
      return this.distance >= this.stage.goal ? 'goal' : null;
    },
  };
}

export function isHazard(kind) {
  return ['fence', 'haybale', 'gate', 'puddle', 'knife', 'oven', 'pot', 'cleaver', 'snare', 'log', 'net', 'branch', 'bucket', 'crate', 'jar', 'lantern'].includes(kind);
}

export function itemBox(it) {
  switch (it.kind) {
    case 'fence': return { x: it.x - 26, y: VIEW.groundY - 58, w: 56, h: 58 };
    case 'haybale': return { x: it.x - 30, y: VIEW.groundY - 44, w: 60, h: 44 };
    case 'gate': return { x: it.x - 20, y: VIEW.groundY - 72, w: 44, h: 72 };
    case 'puddle': return { x: it.x - 34, y: VIEW.groundY - 8, w: 68, h: 10 };
    case 'knife': return { x: it.x - 12, y: it.y - 30, w: 24, h: 44 };
    case 'oven': return it.blasting ? { x: it.x - 70, y: VIEW.groundY - 130, w: 140, h: 130 } : { x: it.x - 40, y: VIEW.groundY - 90, w: 80, h: 90 };
    case 'pot': return { x: it.x - 30, y: VIEW.groundY - 36, w: 60, h: 36 };
    case 'cleaver': return { x: it.x - 14, y: it.y - 12, w: 28, h: 26 };
    case 'snare': return { x: it.x - 26, y: VIEW.groundY - 14, w: 52, h: 14 };
    case 'log': return { x: it.x - 34, y: VIEW.groundY - 20, w: 68, h: 20 };
    case 'net': return { x: it.x - 20, y: it.y - 20, w: 40, h: 40 };
    case 'branch': return { x: it.x - 30, y: VIEW.groundY - 160, w: 60, h: 24 };
    case 'bucket': return { x: it.x - 16, y: VIEW.groundY - 30, w: 32, h: 30 };
    case 'crate': return { x: it.x - 24, y: VIEW.groundY - 44, w: 48, h: 44 };
    case 'jar': return { x: it.x - 14, y: VIEW.groundY - 26, w: 28, h: 26 };
    case 'lantern': return { x: it.x - 12, y: VIEW.groundY - 40, w: 24, h: 40 };
    case 'corn': case 'feather': case 'heart': case 'key':
      return { x: it.x - 16, y: it.y - 18, w: 32, h: 36 };
    case 'haystack': return { x: it.x - 46, y: VIEW.groundY - 56, w: 92, h: 56 };
    case 'door': return { x: it.x - 16, y: VIEW.groundY - 110, w: 32, h: 110 };
    default: return null;
  }
}

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
