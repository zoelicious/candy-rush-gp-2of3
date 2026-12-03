// opponents.js — the seven AI rivals. Each one chases a point ahead on the
// centreline, brakes for corners by reading the bend ahead, holds its own
// lane offset, and gets a gentle rubber-band so the field stays close for
// all three laps instead of spreading into a parade.
import { CANDY_CONFIG } from './config.js';
import { trackPointAt, nearestTrackDistance } from './track.js';
import { stepSugarCar, makeSugarCar } from './physics.js';

export function makeSugarField(track) {
  const cars = [];
  const defs = [CANDY_CONFIG.playerDef, ...CANDY_CONFIG.rivals];
  defs.forEach((def, i) => {
    // The player starts at the back of the grid (slot 7); rivals fill 0-6.
    const slot = i === 0 ? 7 : i - 1;
    const row = Math.floor(slot / 2);
    const side = slot % 2 === 0 ? -1 : 1;
    const back = 70 + row * 62;
    const arc = track.totalLength - back;
    const p = trackPointAt(track, arc);
    const nx = Math.cos(p.angle + Math.PI / 2) * side * 42;
    const ny = Math.sin(p.angle + Math.PI / 2) * side * 42;
    const car = makeSugarCar(def, p.x + nx, p.y + ny, p.angle);
    car.progress = arc;
    car.gridSlot = slot;
    cars.push(car);
  });
  return cars;
}

// How sharp is the corner `ahead` metres in front of the car? 0 is straight,
// 1 is the hairpin. Rivals brake in proportion, so braking early wins.
function sugarBendAhead(track, car, ahead) {
  const here = trackPointAt(track, car.progress + 40);
  const there = trackPointAt(track, car.progress + ahead);
  let bend = Math.abs(there.angle - here.angle);
  if (bend > Math.PI) bend = Math.PI * 2 - bend;
  return Math.min(1, bend / 1.1);
}

export function stepSugarRival(car, dt, track, playerScore, time) {
  const input = sugarAutodriveInput(car, track, playerScore, time);
  stepSugarCar(car, input, dt, track);
}

// The AI's steering + throttle as a pure input object, so the self-test can
// drive the player car with it too and prove laps, steering and positions.
export function sugarAutodriveInput(car, track, playerScore, time) {
  // Rubber-band: a rival far behind the player gets a nudge, one far ahead
  // eases off, so the pack never strings out beyond sight.
  const myScore = car.lap * track.totalLength + car.progress;
  const gap = playerScore - myScore;
  let pace = car.def.pace;
  if (gap > 500) pace += 0.03;
  if (gap < -500) pace -= 0.025;
  const bend = sugarBendAhead(track, car, 260);
  const targetSpeed = CANDY_CONFIG.playerTopSpeed * pace * (1 - bend * 0.45);
  // Aim at a point ahead on the racing line, offset into the rival's lane.
  const look = trackPointAt(track, car.progress + 150 + Math.abs(car.speed) * 0.22);
  const nx = Math.cos(look.angle + Math.PI / 2);
  const ny = Math.sin(look.angle + Math.PI / 2);
  const tx = look.x + nx * car.def.lane;
  const ty = look.y + ny * car.def.lane;
  const want = Math.atan2(ty - car.y, tx - car.x);
  let diff = want - car.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const input = { up: false, down: false, left: false, right: false, drift: false };
  if (Math.abs(car.speed) < targetSpeed) input.up = true;
  else input.down = true;
  if (diff > 0.06) input.right = true;
  else if (diff < -0.06) input.left = true;
  // A wobble in the lane keeps rivals from looking glued to a rail.
  const wobble = Math.sin(time * 0.7 + car.gridSlot * 2.1) * 0.12;
  if (Math.abs(diff) < 0.3 && wobble > 0.08) input.right = true;
  if (Math.abs(diff) < 0.3 && wobble < -0.08) input.left = true;
  return input;
}

// Grid slots in starting order: the player starts last (slot 7) so every
// overtake in the race is earned, and the screenshots show a full pack.
export function sugarGridOrder(cars) {
  return [...cars].sort((a, b) => a.gridSlot - b.gridSlot);
}

// Positions by race score, best first. Ties (same score) break by grid slot.
export function sugarPositions(cars, track) {
  const scored = cars.map((car) => ({
    car,
    score: car.finished ? 1e9 - car.finishTime : car.lap * track.totalLength + car.progress,
  }));
  scored.sort((a, b) => b.score - a.score || a.car.gridSlot - b.car.gridSlot);
  return scored.map((s, i) => ({ car: s.car, position: i + 1, score: s.score }));
}
