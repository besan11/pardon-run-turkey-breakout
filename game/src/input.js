// PARDON RUN — input.js
// One job: keyboard + mouse, nothing else. The game asks this module
// "was jump pressed this frame?" and never touches events directly.

export function makeInput() {
  const keys = new Set();
  const pressed = new Set();
  const clicks = [];

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  }
  function onKeyUp(e) { keys.delete(e.code); }
  function onMouseDown(e) {
    const r = e.target.getBoundingClientRect();
    clicks.push({ x: e.clientX - r.left, y: e.clientY - r.top });
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousedown', onMouseDown);

  return {
    held(code) { return keys.has(code); },
    wasPressed(code) { return pressed.has(code); },
    anyPressed(codes) { return codes.some((c) => pressed.has(c)); },
    consumeClicks() { const c = clicks.splice(0, clicks.length); return c; },
    endFrame() { pressed.clear(); },
    jump() { return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW'); },
    slide() { return this.held('ArrowDown') || this.held('KeyS'); },
    left() { return this.held('ArrowLeft') || this.held('KeyA'); },
    right() { return this.held('ArrowRight') || this.held('KeyD'); },
    hide() { return this.wasPressed('KeyH'); },
    sprint() { return this.held('ShiftLeft') || this.held('ShiftRight'); },
    pause() { return this.wasPressed('KeyP') || this.wasPressed('Escape'); },
    mute() { return this.wasPressed('KeyM'); },
    confirm() { return this.wasPressed('Enter') || this.wasPressed('Space'); },
  };
}
