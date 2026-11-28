// PARDON RUN — main.js
// One job: run the game — the state machine (title/map/play/pause/end),
// the loop, the collisions that are not the world's, and the staged
// screenshot scenes. Everything else lives in its own file.

import { VIEW, STAGES, TURKEY, SCORE, TUNING } from './config.js';
import { makeRng } from './random.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import * as art from './art.js';
import { stageByIndex, stageCount, arenaLayout, finaleState } from './stages.js';
import { makeChaser, makePatroller, makeCat, makeCook } from './farmer.js';
import { makeTurkey } from './turkey.js';
import { makeWorld, isHazard, itemBox, overlap } from './world.js';
import * as hud from './hud.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 7);

function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem('pardon-run-progress') || 'null');
    if (p && typeof p.unlocked === 'number') return p;
  } catch (_) { /* storage unavailable: fresh progress */ }
  return { unlocked: 0, cleared: {}, best: {} };
}
function saveProgress(p) {
  try { localStorage.setItem('pardon-run-progress', JSON.stringify(p)); } catch (_) { /* ignore */ }
}

export function startGame(canvas) {
  const c = canvas.getContext('2d');
  const input = makeInput();
  const audio = makeAudio();
  const rng = makeRng(SEED);

  const G = {
    state: 'title',
    stageIndex: 0,
    stage: STAGES[0],
    world: null,
    turkey: makeTurkey(),
    chaser: null, patroller: null, cat: null, cook: null,
    arenaItems: [],
    score: 0, stageTime: 0, totalTime: 0,
    bannerT: 0, spottedT: 0, shakeT: 0, featherT: 0,
    timerLeft: null, arenaProgress: 0,
    finale: null, finalePhase: null,
    progress: loadProgress(),
    buttons: [],
    scrollX: 0,
    particles: [],
    t: 0,
  };

  function burst(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      G.particles.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220 - 40, life: 0.7, color, size: 3 + Math.random() * 4 });
    }
  }

  function startStage(i) {
    G.stageIndex = i;
    G.stage = stageByIndex(i);
    G.turkey = makeTurkey();
    G.score = i === 0 ? 0 : G.score;
    G.stageTime = 0;
    G.bannerT = 2.5;
    G.spottedT = 0;
    G.shakeT = 0;
    G.featherT = 0;
    G.finale = null;
    G.finalePhase = null;
    G.timerLeft = G.stage.timer || null;
    G.arenaProgress = 0;
    G.scrollX = 0;
    G.chaser = null; G.patroller = null; G.cat = null; G.cook = null;
    const s = G.stage;
    if (s.arena) {
      G.arenaItems = arenaLayout(rng, s.key);
      G.world = null;
      G.turkey.reset(120, VIEW.groundY);
      if (s.key === 'henhouse') G.patroller = makePatroller([420, 760, 1080]);
      if (s.key === 'pantry') G.cat = makeCat(680);
    } else {
      G.world = makeWorld(s, makeRng(SEED * 31 + i * 7 + 3));
      G.world.reset();
      G.arenaItems = [];
      G.turkey.reset(TURKEY.x, VIEW.groundY);
      if (s.farmerMode === 'chase' || s.farmerMode === 'corner') G.chaser = makeChaser(s);
      if (s.key === 'kitchen') G.cook = makeCook(1150);
    }
    G.state = 'play';
    audio.gobble();
  }

  function endStageClear() {
    G.score += SCORE.stageBonus;
    const i = G.stageIndex;
    G.progress.cleared[i] = true;
    G.progress.best[i] = Math.max(G.progress.best[i] || 0, G.score);
    G.progress.unlocked = Math.max(G.progress.unlocked, Math.min(stageCount() - 1, i + 1));
    saveProgress(G.progress);
    audio.win();
    G.state = 'stageclear';
  }

  function hurtTurkey(srcX) {
    if (G.turkey.invuln > 0) return;
    if (G.turkey.hurt()) {
      audio.hit();
      G.shakeT = 0.35;
      burst(G.turkey.x, G.turkey.y - 30, 14, '#fff3d6');
      if (G.chaser) G.chaser.onHit();
      if (!G.turkey.alive) {
        audio.caught();
        G.state = 'gameover';
      }
    }
  }

  function updatePlay(dt) {
    const s = G.stage;
    G.stageTime += dt;
    G.totalTime += dt;
    G.bannerT = Math.max(0, G.bannerT - dt);
    G.spottedT = Math.max(0, G.spottedT - dt);
    G.shakeT = Math.max(0, G.shakeT - dt);
    G.featherT = Math.max(0, G.featherT - dt);
    const tk = G.turkey;

    if (input.pause()) { G.state = 'pause'; return; }
    if (input.mute()) { const m = audio.toggleMute(); if (!m) audio.startMusic(); }

    // ---- scrolling stages ----
    if (G.world && !G.finale) {
      const jumpEv = tk.update(dt, input, false);
      if (jumpEv === 'jump') audio.jump();
      if (tk.sliding && Math.random() < 0.3) burst(tk.x - 20, VIEW.groundY, 1, '#c9b18a');
      const events = {
        corn(it) { tk.corn++; G.score += SCORE.corn; audio.pickup(); if (G.chaser) G.chaser.onCorn(); },
        feather(it) { G.featherT = 4; tk.stamina = 100; audio.pickup(); },
        heart(it) { tk.lives = Math.min(3, tk.lives + 1); audio.key(); },
        key(it) { tk.keys++; G.score += SCORE.key; audio.key(); },
        hit(it) { hurtTurkey(it.x); },
        nearMiss(it) { G.score += 5; if (G.chaser) G.chaser.onNearMiss(); },
      };
      const res = G.world.update(dt, tk, events);
      G.scrollX += G.world.speed * dt;
      G.score += G.world.speed * dt * 0.1 * SCORE.meter;
      if (G.featherT > 0) G.world.speed = Math.min(G.stage.speedMax * 1.2, G.world.speed + 120 * dt);
      if (G.chaser) {
        G.chaser.update(dt, G.world.speed, tk);
        if (G.chaser.caught) { hurtTurkey(G.chaser.drawX(tk.x)); if (G.state === 'play') { G.chaser.gap = 55; } }
      }
      if (G.cook) G.cook.update(dt, tk);
      // finale: forest goal reached — the farmer corners Tom at the gate
      if (s.key === 'forest' && res === 'goal' && !G.finale) {
        G.finale = finaleState();
        G.finalePhase = 'intro';
        G.finale.introT = 1.2;
      }
      if (res === 'goal' && s.key !== 'forest') endStageClear();
    }

    // ---- arena stages ----
    if (s.arena) {
      const jumpEv = tk.update(dt, input, true);
      if (jumpEv === 'jump') audio.jump();
      if (s.key === 'henhouse') {
        // hide in a haystack
        const nearHay = G.arenaItems.some((it) => it.kind === 'haystack' && Math.abs(it.x - tk.x) < 60);
        if (input.hide() && nearHay) { tk.hide(); audio.slide(); }
        const st = G.patroller.update(dt, tk, tk.hidden);
        if (st === 'spotted') { G.spottedT = 1.1; audio.spotted(); }
        if (st === 'caught') { hurtTurkey(G.patroller.x); if (G.state === 'play') { G.patroller.alert = 0; G.patroller.x = 420; tk.reset(120, VIEW.groundY); } }
        // corn pickups + door
        for (const it of G.arenaItems) {
          if (it.taken) continue;
          const ib = itemBox(it);
          if (!ib) continue;
          if (overlap({ x: tk.x - 26, y: tk.y - tk.height, w: 52, h: tk.height }, ib)) {
            if (it.kind === 'corn') { it.taken = true; tk.corn++; G.score += SCORE.corn; audio.pickup(); }
            if (it.kind === 'door') { endStageClear(); return; }
          }
        }
        G.arenaProgress = Math.min(1, tk.x / 1210);
      }
      if (s.key === 'pantry') {
        G.timerLeft -= dt;
        const st = G.cat.update(dt, tk, rng);
        if (st === 'caught') { hurtTurkey(G.cat.x); if (G.state === 'play') { G.cat.x = 680; G.cat.pounce = 0; tk.reset(120, VIEW.groundY); } }
        if (G.timerLeft <= 0) { hurtTurkey(tk.x); G.timerLeft = G.stage.timer; if (G.state === 'play') tk.reset(120, VIEW.groundY); }
        for (const it of G.arenaItems) {
          if (it.taken) continue;
          const ib = itemBox(it);
          if (!ib) continue;
          if (overlap({ x: tk.x - 26, y: tk.y - tk.height, w: 52, h: tk.height }, ib)) {
            if (it.kind === 'corn') { it.taken = true; tk.corn++; G.score += SCORE.corn; audio.pickup(); }
            if (it.kind === 'key') { it.taken = true; tk.keys++; G.score += SCORE.key; audio.key(); }
            if (it.kind === 'door' && tk.keys >= 5) { endStageClear(); return; }
          }
        }
        G.arenaProgress = tk.keys / 5;
      }
    }

    // ---- finale lunges (forest) ----
    if (G.finale) updateFinale(dt);
  }

  function updateFinale(dt) {
    const f = G.finale;
    const tk = G.turkey;
    if (G.finalePhase === 'intro') {
      f.introT -= dt;
      if (f.introT <= 0) { G.finalePhase = 'windup'; f.lungeTimer = 0.7; }
      return;
    }
    if (G.finalePhase === 'windup') {
      f.lungeTimer -= dt;
      if (f.lungeTimer <= 0) { G.finalePhase = 'lunge'; f.lungeActive = true; f.lungeX = 980; }
      return;
    }
    if (G.finalePhase === 'lunge') {
      f.lungeX -= 1500 * dt;
      // Tom dodges by jumping or sliding under the lunge
      const hit = Math.abs(f.lungeX - tk.x) < 60 && !(tk.y < VIEW.groundY - 40 || tk.sliding);
      if (hit) {
        hurtTurkey(f.lungeX);
        f.lungeActive = false;
        if (G.state !== 'play') return;
        G.finalePhase = 'windup';
        f.lungeTimer = 0.7;
        return;
      }
      if (f.lungeX < 120) {
        f.lungeActive = false;
        f.dodged++;
        audio.pickup();
        if (f.dodged >= TUNING.finaleLunges) {
          G.score += 1000;
          G.state = 'escaped';
          audio.win();
        } else {
          G.finalePhase = 'windup';
          f.lungeTimer = 0.7;
        }
      }
    }
  }

  function clickButtons(btns) {
    for (const cl of input.consumeClicks()) {
      for (const b of btns) {
        if (cl.x >= b.x && cl.x <= b.x + b.w && cl.y >= b.y && cl.y <= b.y + b.h) return b;
      }
    }
    return null;
  }

  function update(dt) {
    G.t += dt;
    // particles always age
    for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }
    G.particles = G.particles.filter((p) => p.life > 0);

    if (G.state === 'title') {
      if (input.confirm()) { audio.unlock(); audio.startMusic(); startStage(0); return; }
      const b = clickButtons(G.buttons);
      if (b) { audio.unlock(); audio.click(); audio.startMusic(); startStage(0); }
      return;
    }
    if (G.state === 'map') {
      const b = clickButtons(G.buttons);
      if (b) {
        audio.click();
        if (b.stage !== undefined) startStage(b.stage);
        else G.state = 'title';
      }
      if (input.confirm()) G.state = 'title';
      return;
    }
    if (G.state === 'pause') {
      const b = clickButtons(G.buttons);
      if (b) {
        audio.click();
        if (b.label.includes('RESUME')) G.state = 'play';
        else if (b.label.includes('RESTART')) startStage(G.stageIndex);
        else G.state = 'map';
      }
      if (input.pause()) G.state = 'play';
      return;
    }
    if (G.state === 'stageclear') {
      if (input.confirm()) {
        if (G.stageIndex + 1 < stageCount()) startStage(G.stageIndex + 1);
        else G.state = 'map';
        return;
      }
      const b = clickButtons(G.buttons);
      if (b) { audio.click(); if (G.stageIndex + 1 < stageCount()) startStage(G.stageIndex + 1); else G.state = 'map'; }
      return;
    }
    if (G.state === 'caught' || G.state === 'gameover' || G.state === 'escaped') {
      const b = clickButtons(G.buttons);
      if (b) {
        audio.click();
        if (b.label.includes('RETRY') || b.label.includes('TRY AGAIN') || b.label.includes('PLAY AGAIN')) {
          G.score = 0; G.totalTime = 0;
          startStage(b.label.includes('PLAY AGAIN') ? 0 : G.stageIndex);
        } else G.state = 'map';
        return;
      }
      if (input.confirm()) {
        G.score = 0; G.totalTime = 0;
        startStage(G.state === 'escaped' ? 0 : G.stageIndex);
      }
      return;
    }
    if (G.state === 'play') updatePlay(dt);
  }

  function drawWorldItems() {
    const items = G.world ? G.world.items : G.arenaItems;
    for (const it of items) {
      if (it.taken) continue;
      switch (it.kind) {
        case 'corn': art.drawCorn(c, it.x, it.y, G.t, false); break;
        case 'feather': art.drawCorn(c, it.x, it.y, G.t, true); break;
        case 'heart': c.fillStyle = '#e63946'; c.beginPath(); c.arc(it.x, it.y, 12, 0, Math.PI * 2); c.fill(); break;
        case 'key': art.drawKey(c, it.x, it.y, G.t); break;
        case 'fence': art.drawFence(c, it.x, VIEW.groundY); break;
        case 'haybale': art.drawHaystack(c, it.x, VIEW.groundY, 0.8); break;
        case 'gate': art.drawGate(c, it.x, VIEW.groundY); break;
        case 'puddle': c.fillStyle = '#4aa3df'; c.beginPath(); c.ellipse(it.x, VIEW.groundY - 2, 34, 7, 0, 0, Math.PI * 2); c.fill(); break;
        case 'knife': art.drawKnife(c, it.x, it.y, it.rot || 0, 1.4); break;
        case 'oven': art.drawOven(c, it.x, VIEW.groundY, G.t, !!it.blasting); break;
        case 'pot': art.drawPot(c, it.x, VIEW.groundY); break;
        case 'cleaver': art.drawKnife(c, it.x, it.y, it.rot || 0, 1.1); break;
        case 'snare': art.drawSnare(c, it.x, VIEW.groundY, true); break;
        case 'log': art.drawLog(c, it.x, VIEW.groundY); break;
        case 'net': c.strokeStyle = '#d9d9d9'; c.lineWidth = 2; c.beginPath(); c.arc(it.x, it.y, 20, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(it.x - 20, it.y); c.lineTo(it.x + 20, it.y); c.moveTo(it.x, it.y - 20); c.lineTo(it.x, it.y + 20); c.stroke(); break;
        case 'branch': c.strokeStyle = '#4a2f1a'; c.lineWidth = 10; c.beginPath(); c.moveTo(it.x - 30, it.y + 30); c.lineTo(it.x + 30, it.y - 10); c.stroke(); c.fillStyle = '#3d6b2f'; c.beginPath(); c.ellipse(it.x + 20, it.y - 8, 16, 8, 0, 0, Math.PI * 2); c.fill(); break;
        case 'bucket': {
          c.fillStyle = '#9a9a9a';
          c.beginPath(); c.moveTo(it.x - 16, VIEW.groundY - 30); c.lineTo(it.x + 16, VIEW.groundY - 30); c.lineTo(it.x + 12, VIEW.groundY); c.lineTo(it.x - 12, VIEW.groundY); c.closePath(); c.fill();
          c.strokeStyle = '#6a6a6a'; c.lineWidth = 3;
          c.beginPath(); c.arc(it.x, VIEW.groundY - 30, 12, Math.PI, 0); c.stroke();
          break;
        }
        case 'crate': c.fillStyle = '#a67c52'; c.fillRect(it.x - 22, VIEW.groundY - 42, 44, 42); c.strokeStyle = '#6b4a2f'; c.lineWidth = 2; c.strokeRect(it.x - 22, VIEW.groundY - 42, 44, 42); break;
        case 'jar': c.fillStyle = '#7fb069'; c.beginPath(); c.ellipse(it.x, VIEW.groundY - 12, 14, 14, 0, 0, Math.PI * 2); c.fill(); break;
        case 'lantern': c.fillStyle = '#f4c542'; c.beginPath(); c.arc(it.x, VIEW.groundY - 40, 10, 0, Math.PI * 2); c.fill(); break;
        case 'haystack': art.drawHaystack(c, it.x, VIEW.groundY, 1); break;
        case 'door': {
          const open = G.stage.key === 'pantry' ? G.turkey.keys >= 5 : true;
          c.fillStyle = open ? '#7be07b' : '#8a5a2b';
          c.fillRect(it.x - 30, VIEW.groundY - 120, 60, 120);
          c.fillStyle = '#f4c542'; c.beginPath(); c.arc(it.x + 18, VIEW.groundY - 60, 6, 0, Math.PI * 2); c.fill();
          if (open) { c.fillStyle = '#fff3d6'; c.font = '800 18px Trebuchet MS'; c.textAlign = 'center'; c.fillText('EXIT →', it.x, VIEW.groundY - 132); }
          break;
        }
        default: break;
      }
    }
  }

  function drawHunters() {
    const tk = G.turkey;
    if (G.chaser && G.world && !G.finale) {
      const fx = G.chaser.drawX(tk.x);
      art.drawFarmer(c, fx, VIEW.groundY, G.t, { runPhase: G.t, lunge: G.chaser.lunge, reaching: G.chaser.gap < 25 });
    }
    if (G.patroller) {
      const cone = G.patroller.cone();
      c.save();
      c.fillStyle = G.patroller.alert > 0 ? 'rgba(192,57,43,0.30)' : 'rgba(244,197,66,0.22)';
      c.beginPath();
      c.moveTo(cone.x, cone.y);
      c.arc(cone.x, cone.y, cone.range, cone.dir === 1 ? -cone.half : Math.PI - cone.half, cone.dir === 1 ? cone.half : Math.PI + cone.half);
      c.closePath(); c.fill();
      c.restore();
      art.drawFarmer(c, G.patroller.x, VIEW.groundY, G.t, { runPhase: G.t, reaching: G.patroller.alert > 0 });
    }
    if (G.cat) {
      art.drawCat(c, G.cat.x, VIEW.groundY, G.t, { stalk: true, pounce: G.cat.pounce > 0 });
    }
    if (G.cook) {
      art.drawCook(c, G.cook.x, VIEW.groundY, G.t, { lunge: G.cook.lunge > 0 });
    }
    if (G.finale) {
      // the farmer at the pardon gate + the hunter beside him
      art.drawFarmer(c, 1060, VIEW.groundY, G.t, { runPhase: G.t, lunge: G.finalePhase === 'lunge' ? 1 : 0, reaching: true });
      art.drawHunter(c, 1160, VIEW.groundY, G.t);
      c.fillStyle = '#7be07b';
      c.fillRect(1210, VIEW.groundY - 150, 46, 150);
      c.fillStyle = '#1d3a24'; c.font = '900 15px Trebuchet MS'; c.textAlign = 'center';
      c.fillText('PARDON', 1233, VIEW.groundY - 160);
      c.fillText('GATE', 1233, VIEW.groundY - 142);
      if (G.finalePhase === 'lunge' && G.finale.lungeActive) {
        c.fillStyle = '#c0392b';
        c.beginPath(); c.ellipse(G.finale.lungeX, VIEW.groundY - 60, 46, 26, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff'; c.font = '900 20px Trebuchet MS'; c.textAlign = 'center';
        c.fillText('DODGE!', G.finale.lungeX, VIEW.groundY - 54);
      }
      if (G.finalePhase === 'windup') {
        c.fillStyle = '#fff'; c.font = '900 26px Trebuchet MS'; c.textAlign = 'center';
        c.fillText('HE LUNGES IN ' + Math.max(0, G.finale.lungeTimer).toFixed(1) + '… JUMP OR SLIDE!', 640, 180);
      }
    }
  }

  function render() {
    c.save();
    if (G.shakeT > 0) c.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
    art.drawBackground(c, G.stage, G.t, G.scrollX);
    if (G.state === 'title') { G.buttons = hud.drawTitle(c, Math.max(...Object.values(G.progress.best), 0)); c.restore(); return; }
    if (G.state === 'map') { G.buttons = hud.drawMap(c, G.progress); c.restore(); return; }
    drawWorldItems();
    drawHunters();
    // Tom
    if (G.state === 'play' || G.state === 'pause' || G.state === 'stageclear' || G.state === 'caught' || G.state === 'gameover' || G.state === 'escaped') {
      const tk = G.turkey;
      const blink = tk.invuln > 0 && Math.floor(G.t * 12) % 2 === 0;
      if (!blink) art.drawTurkey(c, tk.x, tk.y, G.t, { runPhase: tk.runPhase, squash: tk.squash, sliding: tk.sliding, hidden: tk.hidden, moving: tk.moving });
    }
    // particles
    for (const p of G.particles) {
      c.save(); c.globalAlpha = Math.max(0, p.life / 0.7); c.fillStyle = p.color;
      c.fillRect(p.x, p.y, p.size, p.size); c.restore();
    }
    if (G.state === 'play' || G.state === 'pause') hud.drawHUD(c, G);
    if (G.state === 'pause') G.buttons = hud.drawPause(c);
    if (G.state === 'stageclear') G.buttons = hud.drawStageClear(c, G);
    if (G.state === 'caught') G.buttons = hud.drawCaught(c, G);
    if (G.state === 'gameover') G.buttons = hud.drawGameOver(c, G);
    if (G.state === 'escaped') G.buttons = hud.drawEscaped(c, G);
    c.restore();
  }

  // ---- staged screenshot scenes (?shot=) ----
  function stageShot() {
    if (!SHOT) return false;
    if (SHOT === 'title') { G.state = 'title'; return true; }
    if (SHOT === 'map') { G.progress.unlocked = 4; G.progress.cleared = { 0: true, 1: true }; G.progress.best = { 0: 2450, 1: 3120 }; G.state = 'map'; return true; }
    if (SHOT === 'stealth') {
      startStage(1);
      G.bannerT = 0;
      G.turkey.x = 560; G.turkey.hidden = true; G.turkey.hideT = 99;
      G.patroller.x = 820; G.patroller.dir = -1;
      G.turkey.corn = 3; G.score = 1240;
      return true;
    }
    if (SHOT === 'end') {
      G.score = 9840; G.totalTime = 214.5; G.turkey.lives = 2; G.turkey.corn = 41;
      G.state = 'escaped';
      return true;
    }
    if (SHOT === 'cover') {
      // the densest kitchen moment: Tom mid-jump over a pot, knives falling,
      // oven blasting, cook lunging, farmer closing in, HUD full
      startStage(2);
      G.bannerT = 0; // the HUD already names the stage; keep the play field clear
      G.turkey.y = VIEW.groundY - 90; G.turkey.vy = -200; G.turkey.grounded = false; G.turkey.squash = 1.15;
      G.turkey.corn = 12; G.score = 3120;
      G.world.distance = 320;
      G.world.items = [
        { kind: 'oven', x: 520, y: VIEW.groundY, t: 0, blastT: -0.2, blasting: true },
        { kind: 'knife', x: 700, y: 210, t: 0, vy: 520, rot: 0.3 },
        { kind: 'knife', x: 850, y: 300, t: 0, vy: 520, rot: -0.2 },
        { kind: 'knife', x: 1000, y: 250, t: 0, vy: 520, rot: 0.1 },
        { kind: 'pot', x: 900, y: VIEW.groundY, t: 0 },
        { kind: 'corn', x: 620, y: VIEW.groundY - 120, t: 0 },
        { kind: 'corn', x: 660, y: VIEW.groundY - 120, t: 0 },
        { kind: 'corn', x: 1120, y: VIEW.groundY - 90, t: 0 },
        { kind: 'cleaver', x: 1080, y: VIEW.groundY - 190, t: 0, vx: -420, rot: 1.2 },
      ];
      G.chaser.gap = 55; G.chaser.lunge = 0.6;
      G.cook.x = 1150; G.cook.lunge = 0.4;
      return true;
    }
    return false;
  }

  // ---- boot ----
  const staged = stageShot();
  if (staged) {
    // frozen staged scene: a few fixed steps, then paint once and hold
    for (let i = 0; i < 30; i++) { G.t += 1 / 60; }
    render();
    return { G };
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { G };
}

const canvas = document.getElementById('game');
if (canvas) {
  const g = startGame(canvas);
  window.__pardon = g.G; // debug hook for playtests (read-only state peek)
}
