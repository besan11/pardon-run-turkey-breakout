// PARDON RUN — hud.js
// One job: every pixel that is not the world — the HUD, the title,
// the mission map, pause, and both end screens. Buttons are data:
// each screen returns its clickable rects for main.js.

import { VIEW, STAGES, SCORE } from './config.js';

function text(c, s, x, y, size, color, align, weight) {
  c.fillStyle = color || '#fff';
  c.font = (weight || '700') + ' ' + size + 'px Trebuchet MS, Verdana, sans-serif';
  c.textAlign = align || 'left';
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

function panel(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill || 'rgba(20,14,8,0.82)';
  c.beginPath();
  c.roundRect(x, y, w, h, 14);
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
}

export function button(c, x, y, w, h, label, hot) {
  c.fillStyle = hot ? '#f4c542' : '#e8862e';
  c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill();
  c.strokeStyle = '#6b3a1a'; c.lineWidth = 3; c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, 22, '#3a2208', 'center', '800');
  return { x, y, w, h, label };
}

function hearts(c, lives, max, x, y) {
  for (let i = 0; i < max; i++) {
    const hx = x + i * 34;
    c.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.moveTo(hx, y + 8);
    c.bezierCurveTo(hx - 12, y - 4, hx - 22, y + 6, hx, y + 20);
    c.bezierCurveTo(hx + 22, y + 6, hx + 12, y - 4, hx, y + 8);
    c.fill();
  }
}

function progressBar(c, x, y, w, h, frac, fill, label) {
  c.fillStyle = 'rgba(0,0,0,0.45)';
  c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  c.fillStyle = fill;
  c.beginPath(); c.roundRect(x + 2, y + 2, Math.max(8, (w - 4) * Math.max(0, Math.min(1, frac))), h - 4, (h - 4) / 2); c.fill();
  if (label) text(c, label, x + w / 2, y + h / 2, 13, '#fff', 'center', '800');
}

export function drawHUD(c, g) {
  const s = g.stage;
  // top strip
  panel(c, 16, 12, 1248, 64, 'rgba(20,14,8,0.72)');
  text(c, 'SCORE ' + g.score, 36, 44, 26, '#f4c542');
  text(c, 'STAGE ' + s.id + ' / 5 — ' + s.name, 640, 34, 22, '#fff', 'center', '800');
  text(c, s.goalLabel, 640, 58, 14, '#ffd9a0', 'center');
  hearts(c, g.turkey.lives, 3, 1010, 24);
  text(c, '🌽 ' + g.turkey.corn, 1130, 44, 22, '#f4c542');
  // goal progress
  const frac = s.arena ? g.arenaProgress : g.world.distance / s.goal;
  progressBar(c, 400, 76, 480, 10, frac, '#e8862e');
  // farmer gap bar (chase stages)
  if (g.chaser) {
    panel(c, 16, 88, 300, 34, 'rgba(20,14,8,0.72)');
    text(c, 'FARMER', 28, 105, 14, '#ff9a9a', 'left', '800');
    progressBar(c, 108, 94, 190, 16, g.chaser.gap / 100, g.chaser.gap < 30 ? '#c0392b' : '#3d6b2f');
  }
  // stamina (bottom left)
  panel(c, 16, 664, 220, 34, 'rgba(20,14,8,0.6)');
  text(c, 'STAMINA', 28, 681, 13, '#fff', 'left', '800');
  progressBar(c, 96, 672, 126, 14, g.turkey.stamina / 100, '#4aa3df');
  // stage timer (pantry)
  if (g.timerLeft !== null && g.timerLeft !== undefined) {
    text(c, '⏱ ' + Math.max(0, Math.ceil(g.timerLeft)) + 's', 1140, 681, 24, g.timerLeft < 10 ? '#ff6b6b' : '#fff', 'center', '800');
  }
  // keys (pantry)
  if (s.key === 'pantry') {
    text(c, 'KEYS ' + g.turkey.keys + ' / 5', 640, 690, 20, '#ffd23e', 'center', '800');
  }
  // stage banner (first 2.5s of a stage)
  if (g.bannerT > 0) {
    c.save();
    c.globalAlpha = Math.min(1, g.bannerT);
    panel(c, 340, 250, 600, 120, 'rgba(20,14,8,0.85)', '#f4c542');
    text(c, 'STAGE ' + s.id + ' — ' + s.name, 640, 292, 34, '#f4c542', 'center', '800');
    text(c, s.tag, 640, 330, 17, '#fff', 'center');
    c.restore();
  }
  // spotted flash
  if (g.spottedT > 0) {
    c.save(); c.globalAlpha = Math.min(0.5, g.spottedT);
    c.fillStyle = '#c0392b'; c.fillRect(0, 0, 1280, 720);
    c.restore();
    text(c, 'SPOTTED!', 640, 200, 52, '#fff', 'center', '900');
  }
}

export function drawTitle(c, best) {
  panel(c, 0, 0, 1280, 720, 'rgba(30,18,8,0.55)');
  text(c, 'PARDON RUN', 640, 130, 92, '#f4c542', 'center', '900');
  text(c, 'five escapes  •  one turkey  •  zero dinners', 640, 196, 26, '#fff', 'center');
  // the five escapes, at a glance
  let y = 250;
  for (const s of STAGES) {
    panel(c, 290, y, 700, 52, 'rgba(20,14,8,0.78)', '#e8862e');
    text(c, s.id + '  ' + s.name, 310, y + 18, 20, '#f4c542', 'left', '800');
    text(c, s.verb + ' — ' + s.tag, 310, y + 40, 14, '#ffd9a0', 'left');
    y += 62;
  }
  text(c, 'BEST SCORE  ' + (best || 0), 640, 590, 20, '#fff', 'center', '800');
  text(c, 'ENTER or CLICK to start  •  Arrows/WASD move  •  SPACE jump  •  ↓ slide  •  H hide  •  P pause  •  M mute', 640, 628, 16, '#ffd9a0', 'center');
  return [button(c, 490, 648, 300, 44, '▶  START THE ESCAPE', true)];
}

export function drawMap(c, progress) {
  panel(c, 0, 0, 1280, 720, 'rgba(30,18,8,0.6)');
  text(c, 'THE FIVE ESCAPES', 640, 90, 52, '#f4c542', 'center', '900');
  text(c, 'Clear a stage to unlock the next — click a card to play it', 640, 132, 18, '#fff', 'center');
  const btns = [];
  STAGES.forEach((s, i) => {
    const x = 110 + i * 216;
    const unlocked = i <= progress.unlocked;
    const cleared = progress.cleared[i];
    panel(c, x, 180, 196, 300, unlocked ? 'rgba(20,14,8,0.85)' : 'rgba(20,14,8,0.45)', unlocked ? '#f4c542' : '#666');
    text(c, 'STAGE ' + s.id, x + 98, 214, 18, '#f4c542', 'center', '800');
    text(c, s.verb, x + 98, 252, 30, unlocked ? '#fff' : '#888', 'center', '900');
    text(c, s.name, x + 98, 290, 16, '#ffd9a0', 'center', '800');
    const words = s.tag.split(' ');
    let line = '';
    let ly = 330;
    for (const w of words) {
      if ((line + ' ' + w).length > 22) { text(c, line, x + 98, ly, 13, '#fff', 'center'); ly += 20; line = w; }
      else line = line ? line + ' ' + w : w;
    }
    if (line) text(c, line, x + 98, ly, 13, '#fff', 'center');
    text(c, cleared ? '★ CLEARED — BEST ' + (progress.best[i] || 0) : (unlocked ? '○ NOT YET RUN' : '🔒 LOCKED'), x + 98, 440, 14, cleared ? '#7be07b' : '#ccc', 'center', '800');
    if (unlocked) {
      const b = button(c, x + 28, 500, 140, 40, 'PLAY', i === progress.unlocked);
      b.stage = i;
      btns.push(b);
    }
  });
  btns.push(button(c, 490, 620, 300, 44, '↩  BACK TO TITLE', false));
  return btns;
}

export function drawPause(c) {
  panel(c, 0, 0, 1280, 720, 'rgba(20,14,8,0.6)');
  text(c, 'PAUSED', 640, 250, 64, '#fff', 'center', '900');
  text(c, 'Tom is catching his breath. The farmer is not.', 640, 310, 20, '#ffd9a0', 'center');
  return [
    button(c, 490, 360, 300, 48, '▶  RESUME', true),
    button(c, 490, 424, 300, 48, '↻  RESTART STAGE', false),
    button(c, 490, 488, 300, 48, '🗺  MISSION MAP', false),
  ];
}

export function drawStageClear(c, g) {
  panel(c, 0, 0, 1280, 720, 'rgba(20,14,8,0.55)');
  panel(c, 340, 180, 600, 330, 'rgba(20,14,8,0.9)', '#7be07b');
  text(c, 'STAGE CLEAR!', 640, 240, 48, '#7be07b', 'center', '900');
  text(c, g.stage.name + ' — ' + g.stage.verb, 640, 292, 22, '#f4c542', 'center', '800');
  text(c, 'Score  ' + g.score, 640, 340, 24, '#fff', 'center');
  text(c, 'Corn  ' + g.turkey.corn + '    •    Lives left  ' + g.turkey.lives + '    •    Time  ' + g.stageTime.toFixed(1) + 's', 640, 378, 18, '#ffd9a0', 'center');
  text(c, 'Stage bonus +500', 640, 410, 18, '#7be07b', 'center');
  return [button(c, 490, 440, 300, 48, 'NEXT STAGE  ▶', true)];
}

export function drawCaught(c, g) {
  panel(c, 0, 0, 1280, 720, 'rgba(40,8,8,0.62)');
  text(c, 'CAUGHT!', 640, 220, 84, '#ff6b6b', 'center', '900');
  text(c, 'The farmer got Tom. Thanksgiving is back on the menu.', 640, 292, 22, '#fff', 'center');
  text(c, 'Score  ' + g.score + '    •    Reached stage ' + g.stage.id + ' / 5', 640, 340, 20, '#ffd9a0', 'center');
  return [
    button(c, 420, 400, 200, 48, '↻  RETRY STAGE', true),
    button(c, 660, 400, 200, 48, '🗺  MISSION MAP', false),
  ];
}

export function drawEscaped(c, g) {
  panel(c, 0, 0, 1280, 720, 'rgba(10,30,10,0.55)');
  panel(c, 290, 120, 700, 460, 'rgba(20,14,8,0.92)', '#f4c542');
  text(c, '🏆  PARDON GRANTED!', 640, 190, 52, '#f4c542', 'center', '900');
  text(c, 'Tom outran the farmer, dodged the knives,', 640, 250, 20, '#fff', 'center');
  text(c, 'hid in the hay, cracked the pantry — and lived.', 640, 280, 20, '#fff', 'center');
  text(c, 'FINAL SCORE  ' + g.score, 640, 340, 30, '#7be07b', 'center', '800');
  text(c, 'Corn  ' + g.turkey.corn + '    •    Lives left  ' + g.turkey.lives + '    •    Total time  ' + g.totalTime.toFixed(1) + 's', 640, 388, 18, '#ffd9a0', 'center');
  text(c, 'Five escapes. One turkey. Zero dinners.', 640, 430, 18, '#fff', 'center');
  return [
    button(c, 420, 480, 200, 48, '↻  PLAY AGAIN', true),
    button(c, 660, 480, 200, 48, '🗺  MISSION MAP', false),
  ];
}

export function drawGameOver(c, g) {
  panel(c, 0, 0, 1280, 720, 'rgba(40,8,8,0.66)');
  text(c, 'GAME OVER', 640, 240, 72, '#ff6b6b', 'center', '900');
  text(c, 'Three lives, one Thanksgiving. Tom gave it everything.', 640, 310, 20, '#fff', 'center');
  text(c, 'Score  ' + g.score, 640, 360, 26, '#f4c542', 'center', '800');
  return [
    button(c, 420, 420, 200, 48, '↻  TRY AGAIN', true),
    button(c, 660, 420, 200, 48, '🗺  MISSION MAP', false),
  ];
}
