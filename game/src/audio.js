// PARDON RUN — audio.js
// One job: every sound the game makes, synthesized with WebAudio —
// no audio files, no network. Music is a tiny bass + lead loop.

export function makeAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.16, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  function noise(dur, vol, low) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = low || 900;
    const g = c.createGain();
    g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }

  const LEAD = [523, 659, 784, 659, 587, 659, 784, 880];
  const BASS = [131, 98, 110, 98, 131, 98, 147, 131];

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    gobble() { tone(320, 0.09, 'square', 0.14, 180); setTimeout(() => tone(260, 0.09, 'square', 0.12, 150), 90); setTimeout(() => tone(360, 0.12, 'square', 0.12, 200), 190); },
    jump() { tone(280, 0.16, 'sine', 0.15, 620); },
    land() { noise(0.08, 0.12, 500); },
    slide() { noise(0.18, 0.1, 700); },
    pickup() { tone(880, 0.08, 'sine', 0.14); setTimeout(() => tone(1318, 0.1, 'sine', 0.12), 70); },
    key() { [660, 880, 990].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.14), i * 80)); },
    hit() { noise(0.22, 0.28, 420); tone(140, 0.25, 'sawtooth', 0.16, 60); },
    spotted() { tone(1100, 0.12, 'square', 0.14, 1400); setTimeout(() => tone(1400, 0.14, 'square', 0.12, 900), 120); },
    caught() { [440, 349, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.16), i * 160)); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.16), i * 130)); },
    click() { tone(700, 0.05, 'square', 0.08); },
    startMusic() {
      if (musicTimer) return;
      musicTimer = setInterval(() => {
        if (muted) return;
        const step = musicStep++ % 8;
        tone(BASS[step], 0.22, 'triangle', 0.07);
        if (step % 2 === 0) tone(LEAD[step], 0.16, 'sine', 0.045);
      }, 240);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  };
}
