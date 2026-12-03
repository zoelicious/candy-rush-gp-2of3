// physics.js — arcade top-down car physics: throttle, braking, steering,
// drift (handbrake), off-track drag and car-to-car nudges. No library: the
// whole model is a speed scalar plus a heading, tuned for a candy kart feel.
import { CANDY_CONFIG } from './config.js';
import { isOnSugarTrack } from './track.js';

export function makeSugarCar(def, x, y, angle) {
  return {
    def, x, y, angle, speed: 0,
    drifting: false, offTrack: false, spin: 0,
    lap: 0, progress: 0, trackIndex: 0, finished: false, finishTime: 0,
    sugar: 0, // sugar-spray meter, feeds particles in render.js
  };
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function stepSugarCar(car, input, dt, track) {
  const cfg = CANDY_CONFIG;
  const on = isOnSugarTrack(track, car.x, car.y, car.trackIndex);
  car.offTrack = !on.onTrack;
  car.trackIndex = on.near.index;
  const top = car.offTrack ? cfg.offTrackTopSpeed : cfg.playerTopSpeed * (car.def.pace || 1);
  // Throttle / brake / reverse.
  if (input.up) car.speed += cfg.playerAccel * dt;
  else if (input.down) {
    if (car.speed > 30) car.speed -= cfg.playerBrake * dt;
    else car.speed -= cfg.playerAccel * 0.5 * dt;
  } else {
    car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), 240 * dt);
  }
  if (car.speed > top) car.speed = top;
  if (car.speed < -cfg.playerReverseSpeed) car.speed = -cfg.playerReverseSpeed;
  if (Math.abs(car.speed) < 4 && !input.up && !input.down) car.speed = 0;
  // Steering bites harder at speed, less when crawling or reversing.
  const steerAuthority = Math.min(1, Math.abs(car.speed) / 220);
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  car.drifting = Boolean(input.drift && Math.abs(car.speed) > 180 && steer !== 0);
  const grip = car.drifting ? cfg.gripDrift : (car.offTrack ? cfg.gripOffTrack : cfg.gripNormal);
  const turnRate = cfg.steerSpeed * steerAuthority * (car.drifting ? 1.45 : 1) * (car.speed < 0 ? -1 : 1);
  car.angle += steer * turnRate * dt;
  // Velocity follows the heading with a grip lag: that lag IS the drift.
  const targetVx = Math.cos(car.angle) * car.speed;
  const targetVy = Math.sin(car.angle) * car.speed;
  if (car.vx === undefined) { car.vx = targetVx; car.vy = targetVy; }
  const blend = Math.min(1, grip * dt);
  car.vx += (targetVx - car.vx) * blend;
  car.vy += (targetVy - car.vy) * blend;
  car.x += car.vx * dt;
  car.y += car.vy * dt;
  // Soft world walls: the candy land ends, the car does not.
  const m = 46;
  if (car.x < m) { car.x = m; car.vx = Math.abs(car.vx) * 0.4; }
  if (car.x > cfg.worldWidth - m) { car.x = cfg.worldWidth - m; car.vx = -Math.abs(car.vx) * 0.4; }
  if (car.y < m) { car.y = m; car.vy = Math.abs(car.vy) * 0.4; }
  if (car.y > cfg.worldHeight - m) { car.y = cfg.worldHeight - m; car.vy = -Math.abs(car.vy) * 0.4; }
  if (car.drifting) car.sugar = Math.min(1, car.sugar + dt * 3);
  else car.sugar = Math.max(0, car.sugar - dt * 2);
  return on;
}

// Push two overlapping cars apart so the pack cannot stack into one blob.
export function separateSugarCars(cars) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i];
      const b = cars[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = 44;
      if (d > 0.01 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
        const tmp = a.speed;
        a.speed = a.speed * 0.92 + b.speed * 0.08;
        b.speed = b.speed * 0.92 + tmp * 0.08;
      }
    }
  }
}

export function sugarSpeedKmh(car) {
  return Math.round(Math.abs(car.speed) * 0.42);
}

// Progress along the loop for lap counting and positions: a car's score is
// laps completed times loop length plus arc distance, with a wrap guard so
// crossing the start line backwards never counts as a lap.
export function updateSugarProgress(car, track) {
  const arc = track.cum[car.trackIndex];
  const prev = car.progress;
  let delta = arc - prev;
  if (delta > track.totalLength / 2) delta -= track.totalLength;
  if (delta < -track.totalLength / 2) delta += track.totalLength;
  car.progress = arc;
  if (car.lap === 0 && prev > track.totalLength * 0.9 && arc < track.totalLength * 0.1) {
    // First crossing of the line after the rolling start: lap 1 begins.
    car.lap = 1;
  } else if (prev > track.totalLength * 0.9 && arc < track.totalLength * 0.1 && car.lap > 0) {
    car.lap += 1;
  }
  return car.lap * track.totalLength + arc;
}

export function sugarRaceScore(car, track) {
  if (car.finished) return 1e9 - car.finishTime;
  return car.lap * track.totalLength + car.progress;
}
