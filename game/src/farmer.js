// PARDON RUN — farmer.js
// One job: the farmer (and the cook, and the cat) — how the hunters
// chase, search, patrol, pounce and corner. The turkey's fear, in code.

import { FARMER } from './config.js';

// Chase mode (scroll stages): a gap that shrinks when Tom is slow or hit,
// grows when he grabs corn. Gap 0 = caught.
export function makeChaser(stage) {
  return {
    mode: 'chase',
    gap: stage.gapStart,
    lunge: 0,
    update(dt, speed, turkey) {
      // the farmer runs just behind; faster stages press harder
      const pressure = stage.gapDrain + (speed - stage.speed) * 0.012;
      this.gap -= pressure * dt;
      if (turkey.sliding) this.gap -= 2 * dt;
      this.gap = Math.max(0, Math.min(100, this.gap));
      this.lunge = Math.max(0, this.lunge - dt * 2);
    },
    onCorn() { this.gap = Math.min(100, this.gap + 9); },
    onHit() { this.gap = Math.max(0, this.gap - 16); this.lunge = 1; },
    onNearMiss() { this.gap = Math.min(100, this.gap + 3); },
    get caught() { return this.gap <= 0; },
    // where to draw him: just off Tom's left shoulder, closer as gap falls
    drawX(turkeyX) { return turkeyX - 170 - (100 - this.gap) * 0.4; },
  };
}

// Patrol mode (henhouse): waypoints + a vision cone. Spotted = chase burst.
export function makePatroller(waypoints) {
  return {
    mode: 'patrol',
    x: waypoints[0], y: 600, dir: 1, wp: 0, waypoints,
    alert: 0, searchT: 0, speed: FARMER.patrolSpeed,
    update(dt, turkey, hidden) {
      if (this.alert > 0) {
        this.alert -= dt;
        // chase burst toward the turkey
        const dx = turkey.x - this.x;
        this.x += Math.sign(dx) * FARMER.chaseSpeed * dt;
        this.dir = Math.sign(dx) || 1;
        if (Math.abs(dx) < 46) return 'caught';
        return 'chasing';
      }
      const target = this.waypoints[this.wp];
      const dx = target - this.x;
      this.x += Math.sign(dx) * this.speed * dt;
      this.dir = Math.sign(dx) || this.dir;
      if (Math.abs(dx) < 8) this.wp = (this.wp + 1) % this.waypoints.length;
      // vision cone: in range, in front, and Tom not hidden
      if (!hidden) {
        const tdx = turkey.x - this.x;
        const tdy = turkey.y - this.y;
        const dist = Math.hypot(tdx, tdy);
        const inFront = Math.sign(tdx) === this.dir || Math.abs(tdx) < 30;
        if (dist < FARMER.visionRange && inFront && Math.abs(tdy) < 190) {
          this.alert = 2.4;
          return 'spotted';
        }
      }
      return 'patrolling';
    },
    cone() {
      return { x: this.x, y: this.y - 110, dir: this.dir, range: FARMER.visionRange, half: FARMER.visionHalfAngle };
    },
  };
}

// The cat (pantry): prowls, and pounces when Tom gets close.
export function makeCat(x) {
  return {
    mode: 'cat', x, y: 600, dir: 1, pounce: 0, pounceCd: 0, speed: 150,
    update(dt, turkey, rng) {
      this.pounceCd -= dt;
      if (this.pounce > 0) {
        this.pounce -= dt;
        this.x += this.dir * 520 * dt;
        if (Math.abs(turkey.x - this.x) < 44 && Math.abs(turkey.y - this.y) < 70) return 'caught';
        return 'pouncing';
      }
      // prowl back and forth
      this.x += this.dir * this.speed * dt;
      if (this.x < 240) { this.x = 240; this.dir = 1; }
      if (this.x > 1120) { this.x = 1120; this.dir = -1; }
      const dx = turkey.x - this.x;
      if (Math.abs(dx) < 150 && this.pounceCd <= 0) {
        this.pounce = 0.55;
        this.pounceCd = 2.2;
        this.dir = Math.sign(dx) || 1;
        return 'pouncing';
      }
      return 'prowling';
    },
  };
}

// The cook (kitchen): mostly static at his counter, lunges with the cleaver.
export function makeCook(x) {
  return { mode: 'cook', x, y: 600, lunge: 0, cd: 1.5, update(dt, turkey) {
    this.cd -= dt;
    if (this.cd <= 0 && Math.abs(turkey.x - this.x) < 260) { this.lunge = 0.5; this.cd = 2.6; }
    if (this.lunge > 0) this.lunge -= dt;
    return this.lunge > 0 ? 'lunging' : 'waiting';
  } };
}
