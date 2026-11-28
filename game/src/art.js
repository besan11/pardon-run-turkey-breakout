// PARDON RUN — art.js
// One job: everything the eye sees, drawn with canvas primitives.
// One coherent autumn palette, comic squash-and-stretch, no image files.

import { PALETTE } from './config.js';

function ellipse(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); c.fill();
}

// Tom the turkey. squash: 1 = normal, <1 = squashed on land, >1 = stretched on jump.
export function drawTurkey(c, x, y, t, opts) {
  const o = opts || {};
  const run = o.runPhase || 0;
  const squish = o.squash === undefined ? 1 : o.squash;
  const hidden = !!o.hidden;
  const slide = !!o.sliding;
  const legSwing = Math.sin(run * 14) * (o.moving ? 9 : 0);
  c.save();
  c.translate(x, y);
  if (hidden) c.globalAlpha = 0.25;
  if (slide) { c.translate(0, 14); c.scale(1.25, 0.62); }
  else c.scale(1, squish);
  // fanned tail feathers
  c.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(-26, -16);
    c.rotate(i * 0.42 - 0.15);
    c.fillStyle = i === 0 ? '#a06a35' : '#8a5a2b';
    ellipse(c, 0, -20, 7, 24);
    c.fillStyle = '#3d6b2f';
    ellipse(c, 0, -34, 4, 8);
    c.restore();
  }
  // body
  c.fillStyle = '#7a4a21';
  ellipse(c, 0, 0, 34, 26);
  c.fillStyle = '#9c6a35';
  ellipse(c, 6, -4, 26, 19);
  // wing
  c.fillStyle = '#5d3a1a';
  c.save(); c.translate(-4, -2); c.rotate(Math.sin(run * 10) * 0.25 - 0.2); ellipse(c, 0, 0, 20, 11); c.restore();
  // head + neck
  c.fillStyle = '#8a5a2b';
  rr(c, 24, -34, 10, 26, 5);
  c.fillStyle = '#c98a4e';
  circle(c, 29, -38, 13);
  // beak + snood + wattle
  c.fillStyle = '#f4c542'; c.beginPath(); c.moveTo(40, -40); c.lineTo(54, -36); c.lineTo(40, -32); c.closePath(); c.fill();
  c.fillStyle = '#c0392b'; ellipse(c, 42, -30, 4, 7);
  // eye
  c.fillStyle = '#fff'; circle(c, 32, -42, 4.5);
  c.fillStyle = '#1a1a1a'; circle(c, 33, -42, 2.2);
  // legs
  c.strokeStyle = '#e8862e'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-8, 20); c.lineTo(-8 + legSwing, 34); c.moveTo(8, 20); c.lineTo(8 - legSwing, 34); c.stroke();
  c.restore();
}

export function drawFarmer(c, x, y, t, opts) {
  const o = opts || {};
  const run = o.runPhase || 0;
  const legSwing = Math.sin(run * 11) * 10;
  const lunge = o.lunge || 0;
  c.save();
  c.translate(x, y);
  c.rotate(lunge * 0.25);
  // legs + overalls
  c.strokeStyle = '#2c3e50'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-12, -58); c.lineTo(-12 + legSwing, 0); c.moveTo(12, -58); c.lineTo(12 - legSwing, 0); c.stroke();
  c.fillStyle = '#3a6ea5'; rr(c, -22, -96, 44, 46, 8);
  // shirt + arms
  c.fillStyle = '#c0392b'; rr(c, -26, -118, 52, 30, 8);
  c.strokeStyle = '#c0392b'; c.lineWidth = 9;
  const reach = o.reaching ? 26 : 8;
  c.beginPath(); c.moveTo(-24, -108); c.lineTo(-40, -78 + legSwing * 0.4); c.moveTo(24, -108); c.lineTo(40 + reach, -84); c.stroke();
  // head + hat
  c.fillStyle = '#f0c08a'; circle(c, 0, -132, 17);
  c.fillStyle = '#8a5a2b';
  ellipse(c, 0, -146, 30, 7);
  rr(c, -14, -168, 28, 16, 4);
  c.fillStyle = '#f4c542'; rr(c, -14, -154, 28, 5, 2);
  // angry eyes + moustache
  c.fillStyle = '#1a1a1a'; circle(c, -7, -134, 2.4); circle(c, 7, -134, 2.4);
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-8, -124); c.lineTo(8, -124); c.stroke();
  c.restore();
}

export function drawCook(c, x, y, t, opts) {
  const o = opts || {};
  c.save(); c.translate(x, y);
  c.fillStyle = '#f5f5f5'; rr(c, -24, -96, 48, 52, 8);
  c.fillStyle = '#e8e8e8'; rr(c, -20, -120, 40, 26, 8);
  circle(c, -14, -124, 11); circle(c, 14, -124, 11); circle(c, 0, -130, 12);
  c.fillStyle = '#f0c08a'; circle(c, 0, -104, 14);
  c.fillStyle = '#1a1a1a'; circle(c, -6, -106, 2); circle(c, 6, -106, 2);
  // cleaver arm, raised when lunging
  const arm = o.lunge ? -0.9 : -0.2;
  c.save(); c.translate(22, -92); c.rotate(arm);
  c.strokeStyle = '#f0c08a'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, -6); c.stroke();
  c.fillStyle = '#c0c8d0'; rr(c, 24, -16, 26, 14, 2);
  c.fillStyle = '#5d3a1a'; rr(c, 48, -13, 12, 8, 2);
  c.restore();
  c.restore();
}

export function drawCat(c, x, y, t, opts) {
  const o = opts || {};
  const stalk = o.stalk ? Math.sin(t * 6) * 3 : 0;
  c.save(); c.translate(x, y + stalk);
  c.fillStyle = '#3a3a3a';
  ellipse(c, 0, 0, 26, 13);
  circle(c, 24, -12, 11);
  c.beginPath(); c.moveTo(16, -20); c.lineTo(18, -30); c.lineTo(23, -21); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(28, -21); c.lineTo(31, -30); c.lineTo(34, -20); c.closePath(); c.fill();
  // tail, up when pouncing
  c.strokeStyle = '#3a3a3a'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-24, -4); c.quadraticCurveTo(-40, -18, -34, o.pounce ? -34 : -26); c.stroke();
  c.fillStyle = '#f4c542'; circle(c, 27, -14, 2); circle(c, 31, -14, 2);
  c.restore();
}

export function drawHunter(c, x, y, t) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#2f5233'; rr(c, -20, -92, 40, 48, 6);
  c.fillStyle = '#1d3a24'; rr(c, -20, -52, 40, 52, 6);
  c.fillStyle = '#e8b06a'; circle(c, 0, -104, 14);
  c.fillStyle = '#2f5233'; ellipse(c, 0, -116, 18, 6);
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(14, -80); c.lineTo(44, -108); c.stroke();
  c.fillStyle = '#3a3a3a'; rr(c, 40, -116, 10, 18, 3);
  c.restore();
}

export function drawOven(c, x, y, t, blasting) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#4a4a52'; rr(c, -40, -90, 80, 90, 6);
  c.fillStyle = '#2c2c34'; rr(c, -30, -66, 60, 46, 4);
  const glow = blasting ? 1 : 0.55 + Math.sin(t * 4) * 0.15;
  c.save(); c.globalAlpha = glow;
  c.fillStyle = '#ff7a1a';
  c.beginPath(); c.moveTo(-26, -24); c.quadraticCurveTo(-14, -58, 0, -62); c.quadraticCurveTo(14, -58, 26, -24); c.closePath(); c.fill();
  c.fillStyle = '#ffd23e'; ellipse(c, 0, -34, 12, 16);
  c.restore();
  c.fillStyle = '#c0c8d0'; rr(c, -34, -84, 68, 10, 3);
  c.fillStyle = '#c0392b'; circle(c, -18, -79, 4); circle(c, 0, -79, 4); circle(c, 18, -79, 4);
  if (blasting) {
    c.fillStyle = 'rgba(255,122,26,0.5)';
    ellipse(c, 0, -110, 46, 16);
  }
  c.restore();
}

export function drawKnife(c, x, y, rot, scale) {
  const s = scale || 1;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = '#dfe6ee';
  c.beginPath(); c.moveTo(-6, -34); c.lineTo(6, -34); c.lineTo(9, 6); c.lineTo(-9, 6); c.closePath(); c.fill();
  c.fillStyle = '#5d3a1a'; rr(c, -6, 6, 12, 16, 3);
  c.restore();
}

export function drawHaystack(c, x, y, s) {
  const k = s || 1;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#d9a441';
  c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(-40, -52, 0, -56); c.quadraticCurveTo(40, -52, 46, 0); c.closePath(); c.fill();
  c.strokeStyle = '#b9822e'; c.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(i * 12, -8); c.quadraticCurveTo(i * 14, -30, i * 10, -48); c.stroke();
  }
  c.restore();
}

export function drawFence(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#8a5a2b';
  rr(c, -6, -58, 12, 58, 2); rr(c, 34, -58, 12, 58, 2);
  rr(c, -14, -52, 68, 9, 3); rr(c, -14, -30, 68, 9, 3);
  c.restore();
}

export function drawGate(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#6b4a2f';
  rr(c, -8, -72, 14, 72, 3); rr(c, 30, -72, 14, 72, 3);
  c.fillStyle = '#8a5a2b'; rr(c, -8, -66, 46, 10, 3);
  c.fillStyle = '#f4c542'; circle(c, 15, -40, 7);
  c.restore();
}

export function drawPot(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#3a3a44'; ellipse(c, 0, -16, 30, 20);
  c.fillStyle = '#565664'; ellipse(c, 0, -26, 30, 10);
  c.fillStyle = '#ff9a4d'; ellipse(c, 0, -28, 18, 5);
  c.restore();
}

export function drawSnare(c, x, y, armed) {
  c.save(); c.translate(x, y);
  c.strokeStyle = armed ? '#c0392b' : '#8a8a8a'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, -6, 26, 9, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(26, -6); c.lineTo(44, 0); c.stroke();
  c.restore();
}

export function drawLog(c, x, y) {
  c.save(); c.translate(x, y);
  c.fillStyle = '#6b4a2f'; rr(c, -34, -20, 68, 20, 9);
  c.fillStyle = '#a67c52'; circle(c, -34, -10, 10);
  c.fillStyle = '#8a5a2b'; circle(c, -34, -10, 6);
  c.restore();
}

export function drawTree(c, x, y, s, night) {
  const k = s || 1;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#4a2f1a'; rr(c, -7, -70, 14, 70, 4);
  c.fillStyle = night ? '#1d3a24' : '#3d6b2f';
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(-44 + i * 10, -40 - i * 34); c.lineTo(0, -96 - i * 34); c.lineTo(44 - i * 10, -40 - i * 34); c.closePath(); c.fill();
  }
  c.restore();
}

export function drawCorn(c, x, y, t, golden) {
  const bob = Math.sin(t * 3 + x) * 3;
  c.save(); c.translate(x, y + bob);
  c.fillStyle = golden ? '#ffd23e' : '#f4c542';
  ellipse(c, 0, 0, 9, 15);
  c.strokeStyle = golden ? '#b8860b' : '#d9a441'; c.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 4, -12); c.lineTo(i * 4, 12); c.stroke(); }
  c.fillStyle = '#3d6b2f';
  c.beginPath(); c.moveTo(-6, 12); c.lineTo(-12, 22); c.lineTo(-2, 18); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(6, 12); c.lineTo(12, 22); c.lineTo(2, 18); c.closePath(); c.fill();
  c.restore();
}

export function drawKey(c, x, y, t) {
  const bob = Math.sin(t * 3 + x) * 4;
  c.save(); c.translate(x, y + bob);
  c.fillStyle = '#ffd23e';
  c.beginPath(); c.arc(-6, 0, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3a2a12'; c.beginPath(); c.arc(-6, 0, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd23e'; rr(c, 0, -3, 22, 6, 3);
  rr(c, 14, 3, 4, 8, 2); rr(c, 20, 3, 4, 8, 2);
  c.restore();
}

export function drawBackground(c, stage, t, scrollX) {
  const sky = PALETTE[stage.sky];
  const g = c.createLinearGradient(0, 0, 0, VIEW_H(c));
  g.addColorStop(0, sky[0]); g.addColorStop(0.6, sky[1]); g.addColorStop(1, sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, 720);
  // sun / moon
  if (stage.key === 'forest') {
    c.fillStyle = '#f4ecd8'; circle(c, 1080, 110, 42);
    c.fillStyle = '#d9cba8'; circle(c, 1066, 100, 8); circle(c, 1092, 122, 6);
  } else {
    c.fillStyle = '#fff3d6'; circle(c, 1080, 110, 52);
    c.fillStyle = '#ffd23e'; circle(c, 1080, 110, 42);
  }
  // drifting clouds / leaves
  c.fillStyle = 'rgba(255,243,214,0.5)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - scrollX * 0.08) % 1400 + 1400) % 1400 - 60;
    ellipse(c, cx, 90 + i * 42, 52, 16);
    ellipse(c, cx + 30, 98 + i * 42, 40, 13);
  }
  // far hills / rooftops / trees by stage
  c.fillStyle = stage.key === 'forest' ? '#16213a' : 'rgba(90,60,30,0.35)';
  for (let i = 0; i < 6; i++) {
    const hx = ((i * 260 - scrollX * 0.25) % 1500 + 1500) % 1500 - 100;
    c.beginPath(); c.moveTo(hx, 600); c.quadraticCurveTo(hx + 130, 480, hx + 260, 600); c.closePath(); c.fill();
  }
  if (stage.key === 'forest') {
    for (let i = 0; i < 7; i++) {
      const tx = ((i * 210 - scrollX * 0.45) % 1450 + 1450) % 1450 - 80;
      drawTree(c, tx, 600, 1.15, true);
    }
  } else if (stage.key === 'farmyard' || stage.key === 'henhouse') {
    // barn silhouette
    const bx = ((900 - scrollX * 0.3) % 1500 + 1500) % 1500 - 100;
    c.fillStyle = 'rgba(122,40,20,0.55)';
    rr(c, bx, 470, 150, 130, 4);
    c.beginPath(); c.moveTo(bx - 10, 472); c.lineTo(bx + 75, 410); c.lineTo(bx + 160, 472); c.closePath(); c.fill();
  }
  // ground
  c.fillStyle = stage.key === 'forest' ? '#1d2b1a' : PALETTE.ground;
  c.fillRect(0, 600, 1280, 120);
  c.fillStyle = stage.key === 'forest' ? '#2c4a26' : PALETTE.grass;
  c.fillRect(0, 600, 1280, 14);
  // falling leaves
  c.fillStyle = 'rgba(232,134,46,0.7)';
  for (let i = 0; i < 10; i++) {
    const lx = ((i * 137 + t * 30) % 1300);
    const ly = ((i * 89 + t * 55) % 560) + 20;
    ellipse(c, lx, ly, 5, 3);
  }
}

function VIEW_H(c) { return 720; }
