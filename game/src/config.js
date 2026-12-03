// config.js — Candy Rush GP: every tuning number in one place.
// World units are pixels on a 2600x1700 candy-land map. The camera fits the
// whole track on screen so the circuit reads in a single screenshot.
export const CANDY_CONFIG = {
  worldWidth: 2600,
  worldHeight: 1700,
  trackWidth: 176,
  lapsToWin: 3,
  carCount: 8,
  countdownStepMs: 800,
  // Player car physics (arcade, top-down).
  playerTopSpeed: 620,
  playerAccel: 460,
  playerBrake: 700,
  playerReverseSpeed: 180,
  gripNormal: 5.2,
  gripDrift: 2.1,
  gripOffTrack: 3.1,
  steerSpeed: 3.1,
  offTrackTopSpeed: 260,
  // Centreline control points of the Sugar Loop, clockwise from the
  // start/finish straight at the top. The loop has a long top straight, a
  // fast right-hand kink, a hairpin at the bottom and an S through the
  // gumdrop field, so braking early pays on three different corners.
  controlPoints: [
    [350, 350], [800, 258], [1300, 282], [1750, 238], [2150, 322],
    [2350, 600], [2280, 950], [2050, 1250], [1700, 1420], [1250, 1330],
    [950, 1480], [620, 1380], [350, 1150], [280, 750],
  ],
  // The eight-car field. The player is the pink-and-white candy car; every
  // rival has its own colour, silhouette and pace so the field reads apart.
  rivals: [
    { name: 'Minty', body: '#37c978', accent: '#eafff1', shape: 'coupe', pace: 0.985, lane: -52 },
    { name: 'Choc', body: '#7a4a21', accent: '#ffd9a0', shape: 'truck', pace: 0.955, lane: 46 },
    { name: 'Lemon', body: '#ffd93b', accent: '#fff7c0', shape: 'buggy', pace: 0.97, lane: -28 },
    { name: 'Berry', body: '#b04df0', accent: '#f3d9ff', shape: 'van', pace: 0.94, lane: 58 },
    { name: 'Grape', body: '#5b4fd8', accent: '#d9d4ff', shape: 'sedan', pace: 0.975, lane: 20 },
    { name: 'Tangy', body: '#ff7a1a', accent: '#ffe3c2', shape: 'pickup', pace: 0.96, lane: -58 },
    { name: 'Blueb', body: '#2f9dff', accent: '#d6ecff', shape: 'hatch', pace: 0.99, lane: 34 },
  ],
  playerDef: { name: 'You', body: '#ff5fa2', accent: '#ffffff', shape: 'candy', pace: 1.0, lane: 0 },
  // Sugar-spray and skid colours.
  sugarColors: ['#ff5fa2', '#ffd93b', '#37c978', '#2f9dff', '#b04df0', '#ffffff'],
};
// Canvas + HUD design tokens (one scale, reused by hud.js and render.js).
export const CANDY_HUD = {
  fontFamily: "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif",
  panelFill: 'rgba(60, 16, 54, 0.78)',
  panelStroke: 'rgba(255, 255, 255, 0.55)',
  textMain: '#ffffff',
  textAccent: '#ffd93b',
  textPink: '#ff9ec7',
  bigSize: 34,
  midSize: 22,
  smallSize: 15,
  pad: 12,
};

// Deterministic tiny PRNG so decorations never jump between runs.
export function makeSugarRandom(seed) {
  let a = seed >>> 0;
  return function nextSugarRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
