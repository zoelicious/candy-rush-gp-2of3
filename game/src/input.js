// input.js — keyboard state for Candy Rush GP. Arrows and WASD both work;
// Space is the handbrake for drift, M mutes, R restarts, Enter starts.
// A `pressed` edge set lets the game react once per keypress (start, mute).
export function makeSugarInput() {
  const keys = { up: false, down: false, left: false, right: false, drift: false };
  const pressed = new Set();
  const map = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'drift',
  };
  function onKeyDown(e) {
    if (e.code === 'Space') e.preventDefault();
    if (map[e.code]) keys[map[e.code]] = true;
    if (['Enter', 'KeyM', 'KeyR', 'Space'].includes(e.code)) pressed.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) {
    if (map[e.code]) keys[map[e.code]] = false;
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  return {
    keys,
    wasPressed(code) {
      return pressed.has(code);
    },
    clearPressed() {
      pressed.clear();
    },
    // Touch/mouse fallback: a click anywhere starts the race from the title.
    pressStart() {
      pressed.add('Enter');
    },
  };
}
