// track.js — the Sugar Loop: centreline, candy dressing, progress math.
// The centreline is a closed Catmull-Rom spline through the control points
// in config.js. Everything else (AI racing line, lap counting, minimap,
// gumdrop placement) is built from the sampled points below.
import { CANDY_CONFIG, makeSugarRandom } from './config.js';

function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildSugarTrack() {
  const pts = CANDY_CONFIG.controlPoints;
  const samples = [];
  const perSegment = 34;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    for (let s = 0; s < perSegment; s++) {
      samples.push(catmullRomPoint(p0, p1, p2, p3, s / perSegment));
    }
  }
  // Cumulative arc length so distance along the loop is exact.
  const cum = [0];
  for (let i = 1; i <= samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i % samples.length];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const totalLength = cum[samples.length];
  return { samples, cum, totalLength, count: samples.length };
}

export function trackPointAt(track, distance) {
  const d = ((distance % track.totalLength) + track.totalLength) % track.totalLength;
  let lo = 0;
  let hi = track.count;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (track.cum[mid] <= d) lo = mid; else hi = mid;
  }
  const i0 = lo % track.count;
  const i1 = (lo + 1) % track.count;
  const segLen = track.cum[lo + 1] - track.cum[lo] || 1;
  const f = (d - track.cum[lo]) / segLen;
  const a = track.samples[i0];
  const b = track.samples[i1];
  const x = a[0] + (b[0] - a[0]) * f;
  const y = a[1] + (b[1] - a[1]) * f;
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return { x, y, angle };
}

// Nearest sampled point to a car, refined by checking neighbours: used for
// lap progress and for "how far off the track is this car".
export function nearestTrackDistance(track, x, y, hintIndex) {
  let best = hintIndex || 0;
  let bestD = Infinity;
  const coarse = 8;
  for (let i = 0; i < track.count; i += coarse) {
    const p = track.samples[i];
    const d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
    if (d < bestD) { bestD = d; best = i; }
  }
  for (let k = -coarse; k <= coarse; k++) {
    const i = (best + k + track.count) % track.count;
    const p = track.samples[i];
    const d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return { index: best, dist: Math.sqrt(bestD), arc: track.cum[best] };
}

export function isOnSugarTrack(track, x, y, hintIndex) {
  const near = nearestTrackDistance(track, x, y, hintIndex);
  return { onTrack: near.dist < CANDY_CONFIG.trackWidth / 2 + 6, near };
}
// Candy dressing, placed once with a fixed seed so every run looks the same.
export function buildCandyDressing(track) {
  const rnd = makeSugarRandom(20261203);
  const gumdrops = [];
  const canes = [];
  const lollipops = [];
  const sprinkles = [];
  const gumColors = ['#ff5fa2', '#ffd93b', '#37c978', '#2f9dff', '#b04df0', '#ff7a1a'];
  // Gumdrop bushes: keep them clear of the ribbon.
  for (let i = 0; i < 46; i++) {
    const x = 80 + rnd() * (CANDY_CONFIG.worldWidth - 160);
    const y = 80 + rnd() * (CANDY_CONFIG.worldHeight - 160);
    const near = nearestTrackDistance(track, x, y, 0);
    if (near.dist < CANDY_CONFIG.trackWidth / 2 + 70) continue;
    gumdrops.push({ x, y, r: 16 + rnd() * 22, color: gumColors[i % gumColors.length], sugar: rnd() > 0.5 });
  }
  // Candy-cane posts ringing the outside of the loop, every ~150 px of arc.
  for (let d = 0; d < track.totalLength; d += 150) {
    const p = trackPointAt(track, d);
    const nx = Math.cos(p.angle + Math.PI / 2);
    const ny = Math.sin(p.angle + Math.PI / 2);
    canes.push({ x: p.x + nx * (CANDY_CONFIG.trackWidth / 2 + 34), y: p.y + ny * (CANDY_CONFIG.trackWidth / 2 + 34) });
  }
  // Lollipop trees in the big infield and the outer corners.
  const treeSpots = [[1250, 800], [1500, 950], [1050, 700], [1800, 800], [700, 850], [1250, 1050], [400, 500], [2150, 500]];
  for (const [x, y] of treeSpots) {
    lollipops.push({ x, y, r: 26 + rnd() * 10, color: gumColors[Math.floor(rnd() * gumColors.length)] });
  }
  // Sprinkles baked onto the asphalt, in two rows inside the edges.
  for (let d = 40; d < track.totalLength; d += 90) {
    const p = trackPointAt(track, d);
    const nx = Math.cos(p.angle + Math.PI / 2);
    const ny = Math.sin(p.angle + Math.PI / 2);
    for (const side of [-1, 1]) {
      sprinkles.push({
        x: p.x + nx * side * (CANDY_CONFIG.trackWidth / 2 - 26) + (rnd() - 0.5) * 14,
        y: p.y + ny * side * (CANDY_CONFIG.trackWidth / 2 - 26) + (rnd() - 0.5) * 14,
        color: gumColors[Math.floor(rnd() * gumColors.length)],
        angle: rnd() * Math.PI,
      });
    }
  }
  // The chocolate river: a slow S-curve that ducks under the track's
  // south-west hairpin and out the bottom edge.
  const river = [];
  for (let t = 0; t <= 1.0001; t += 0.05) {
    river.push([40 + t * 980, 1180 + Math.sin(t * 5.2) * 90 + t * 320]);
  }
  return { gumdrops, canes, lollipops, sprinkles, river };
}
