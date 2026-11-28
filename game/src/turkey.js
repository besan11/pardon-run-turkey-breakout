// PARDON RUN — turkey.js
// One job: Tom himself — run, jump, slide, hide, stamina, lives.
// Physics lives here and nowhere else.

import { TURKEY, VIEW } from './config.js';

export function makeTurkey() {
  return {
    x: TURKEY.x, y: VIEW.groundY, vy: 0, w: TURKEY.w, h: TURKEY.h,
    grounded: true, sliding: false, slideT: 0, hidden: false, hideT: 0,
    squash: 1, runPhase: 0, lives: TURKEY.maxLives, stamina: TURKEY.staminaMax,
    invuln: 0, corn: 0, keys: 0, moving: false, facing: 1,
    sprinting: false,

    reset(x, y) {
      this.x = x; this.y = y; this.vy = 0; this.grounded = true;
      this.sliding = false; this.hidden = false; this.invuln = 0;
      this.squash = 1; this.stamina = TURKEY.staminaMax;
    },

    update(dt, input, arena) {
      this.invuln = Math.max(0, this.invuln - dt);
      this.hideT = Math.max(0, this.hideT - dt);
      if (this.hideT <= 0) this.hidden = false;
      // sprint drains stamina, standing still refills it
      this.sprinting = input.sprint() && this.stamina > 1 && this.moving;
      if (this.sprinting) this.stamina = Math.max(0, this.stamina - TURKEY.sprintDrain * dt);
      else this.stamina = Math.min(TURKEY.staminaMax, this.stamina + TURKEY.staminaRegen * dt);
      // horizontal: free in arenas, fixed lane in scrollers
      if (arena) {
        const sp = 300 * (this.sprinting ? 1.45 : 1);
        let mv = 0;
        if (input.left()) { mv -= 1; this.facing = -1; }
        if (input.right()) { mv += 1; this.facing = 1; }
        this.x += mv * sp * dt;
        this.x = Math.max(60, Math.min(1220, this.x));
        this.moving = mv !== 0;
      } else {
        this.moving = true;
      }
      // jump
      if (input.jump() && this.grounded && !this.sliding) {
        this.vy = -TURKEY.jumpV;
        this.grounded = false;
        this.squash = 1.22;
        return 'jump';
      }
      // slide
      if (input.slide() && this.grounded && !this.sliding) {
        this.sliding = true; this.slideT = TURKEY.slideTime;
      }
      if (this.sliding) {
        this.slideT -= dt;
        if (this.slideT <= 0) this.sliding = false;
      }
      // gravity
      this.vy += TURKEY.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= VIEW.groundY) {
        if (!this.grounded && this.vy > 500) this.squash = 0.72; // squash on a hard landing
        this.y = VIEW.groundY; this.vy = 0; this.grounded = true;
      }
      // squash eases back to 1
      this.squash += (1 - this.squash) * Math.min(1, dt * 9);
      if (this.moving) this.runPhase += dt * (this.sprinting ? 1.5 : 1);
      return null;
    },

    hide() {
      this.hidden = true;
      this.hideT = 1.2;
    },

    hurt() {
      if (this.invuln > 0) return false;
      this.lives -= 1;
      this.invuln = 1.6;
      return true;
    },

    get alive() { return this.lives > 0; },
    get height() { return this.sliding ? this.h * 0.55 : this.h; },
  };
}
