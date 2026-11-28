// PARDON RUN — shots-r2.mjs
// Drives chrome-headless-shell over CDP (Node 22 built-in WebSocket):
// screenshots the 4 staged scenes + a live playtest (Enter, Space, run).
// Run: node shots-r2.mjs   (serve.ts must be running on :8091)

import { writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const BASE = 'http://localhost:8091';
const OUT = new URL('./screenshots/', import.meta.url).pathname;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(path) {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch('http://localhost:9222' + path);
      if (r.ok) return await r.json();
    } catch (_) { /* not up yet */ }
    await sleep(300);
  }
  throw new Error('devtools not reachable: ' + path);
}

async function main() {
  const chrome = spawn(CHROME, [
    '--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9222',
    '--window-size=1280,800', '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore' });
  const errors = [];
  try {
    const targets = await getJson('/json/list');
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
      if (m.method === 'Runtime.exceptionThrown') errors.push('EXC ' + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('CONSOLE ' + JSON.stringify(m.params.args).slice(0, 400));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('LOG ' + m.params.entry.text.slice(0, 300));
    };
    const send = (method, params) => new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params: params || {} }));
    });
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Page.enable');

    async function shot(name, query) {
      await send('Page.navigate', { url: BASE + '/' + query });
      await sleep(2600);
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
      writeFileSync(OUT + name, Buffer.from(r.result.data, 'base64'));
      console.log('shot', name);
    }

    await shot('1-cover.jpg', '?shot=cover&seed=7');
    await shot('2-title.jpg', '?shot=title&seed=7');
    await shot('3-stealth.jpg', '?shot=stealth&seed=7');
    await shot('4-end.jpg', '?shot=end&seed=7');

    // ---- live playtest: title -> Enter -> run 6s -> jump -> read state ----
    await send('Page.navigate', { url: BASE + '/?seed=7' });
    await sleep(1500);
    const key = async (type, code, keyName) => {
      await send('Input.dispatchKeyEvent', { type, code, key: keyName, windowsVirtualKeyCode: keyName === 'Enter' ? 13 : 32 });
    };
    await key('keyDown', 'Enter', 'Enter'); await key('keyUp', 'Enter', 'Enter');
    await sleep(1200);
    const s0 = await send('Runtime.evaluate', { expression: 'JSON.stringify({state: __pardon.state, score: Math.round(__pardon.score), dist: Math.round(__pardon.world ? __pardon.world.distance : -1), lives: __pardon.turkey.lives})', returnByValue: true });
    console.log('after Enter:', s0.result.result.value);
    await key('keyDown', 'Space', ' '); await key('keyUp', 'Space', ' ');
    await sleep(5000);
    const s1 = await send('Runtime.evaluate', { expression: 'JSON.stringify({state: __pardon.state, score: Math.round(__pardon.score), dist: Math.round(__pardon.world ? __pardon.world.distance : -1), lives: __pardon.turkey.lives, items: __pardon.world ? __pardon.world.items.length : 0, gap: __pardon.chaser ? Math.round(__pardon.chaser.gap) : null})', returnByValue: true });
    console.log('after 6s run + jump:', s1.result.result.value);
    // pause + resume
    await key('keyDown', 'KeyP', 'p'); await key('keyUp', 'KeyP', 'p');
    await sleep(400);
    const s2 = await send('Runtime.evaluate', { expression: '__pardon.state', returnByValue: true });
    console.log('after P:', s2.result.result.value);
    await key('keyDown', 'KeyP', 'p'); await key('keyUp', 'KeyP', 'p');
    await sleep(300);
    const s3 = await send('Runtime.evaluate', { expression: '__pardon.state', returnByValue: true });
    console.log('after P again:', s3.result.result.value);
    // jump to stage 2 via map path: reload with a scripted stage start
    await send('Runtime.evaluate', { expression: '__pardon.state', returnByValue: true });
    console.log('ERRORS:', errors.length ? errors : 'none');
    ws.close();
  } finally {
    chrome.kill();
  }
}

main().catch((e) => { console.error('FATAL', e.message); process.exit(1); });
