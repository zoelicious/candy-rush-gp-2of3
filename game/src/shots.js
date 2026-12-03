// shots.js — deterministic ?shot= presets for the four screenshots. Each one
// places the eight cars, the lap and the phase by hand so the cover, the
// start, the drift action and the finish all read at a glance. Nothing here
// is random: the same URL always renders the same scene.
import { trackPointAt, nearestTrackDistance } from './track.js';
import { sugarPositions } from './opponents.js';

function placeSugarCarAt(car, track, arc, lateral, speed, angleDelta) {
  const p = trackPointAt(track, arc);
  const nx = Math.cos(p.angle + Math.PI / 2);
  const ny = Math.sin(p.angle + Math.PI / 2);
  car.x = p.x + nx * lateral;
  car.y = p.y + ny * lateral;
  car.angle = p.angle + (angleDelta || 0);
  car.speed = speed;
  car.vx = Math.cos(car.angle) * speed;
  car.vy = Math.sin(car.angle) * speed;
  car.progress = ((arc % track.totalLength) + track.totalLength) % track.totalLength;
  car.trackIndex = nearestTrackDistance(track, car.x, car.y, car.trackIndex).index;
}

function refreshSugarPositions(race) {
  race.positions = sugarPositions(race.cars, race.track);
  race.playerPosition = race.positions.find((p) => p.car === race.player).position;
}

function applySugarCover(race) {
  // Lap 2, main straight, the pack bunched and the finish line ahead.
  const track = race.track;
  const line = track.totalLength - 420;
  race.phase = 'racing';
  race.raceTimeMs = 74200;
  race.lapStartMs = 31200;
  race.bestLapMs = 62450;
  race.player.lap = 2;
  race.playerPosition = 3;
  placeSugarCarAt(race.player, track, line, -30, 520, 0.05);
  race.cars.forEach((car, i) => {
    if (car === race.player) return;
    const ahead = [90, 170, -60, -150, -240, -330, -420][i - 1] || 0;
    const lane = [-52, 48, -20, 55, 22, -58, 36][i - 1] || 0;
    car.lap = 2;
    placeSugarCarAt(car, track, line + ahead, lane, 470 + (i % 3) * 22, 0);
  });
  race.player.drifting = false;
  refreshSugarPositions(race);
}

function applySugarStart(race) {
  // The grid, countdown lamp 2 lit, engines ready.
  race.phase = 'countdown';
  race.countdownMs = 1650;
  race.countdownShown = 2;
  race.raceTimeMs = 0;
}

function applySugarAction(race) {
  // The hairpin at the bottom of the loop: the player drifts wide while two
  // rivals dive up the inside, sugar spray everywhere.
  const track = race.track;
  const hairpin = nearestTrackDistance(track, 950, 1480, 0);
  const arc = track.cum[hairpin.index];
  race.phase = 'racing';
  race.raceTimeMs = 118400;
  race.lapStartMs = 58900;
  race.bestLapMs = 61900;
  race.player.lap = 2;
  placeSugarCarAt(race.player, track, arc - 30, 10, 380, -0.28);
  race.player.drifting = true;
  race.player.sugar = 1;
  const rivals = race.cars.filter((c) => c !== race.player);
  placeSugarCarAt(rivals[0], track, arc + 70, -46, 460, -0.1);
  placeSugarCarAt(rivals[1], track, arc - 130, -50, 440, -0.3);
  placeSugarCarAt(rivals[2], track, arc - 260, 40, 420, 0.1);
  placeSugarCarAt(rivals[3], track, arc + 190, 52, 450, 0);
  placeSugarCarAt(rivals[4], track, arc - 380, -30, 400, 0.15);
  placeSugarCarAt(rivals[5], track, arc - 520, 30, 390, -0.1);
  placeSugarCarAt(rivals[6], track, arc + 320, -20, 430, 0.05);
  rivals.forEach((c) => { c.lap = 2; });
  refreshSugarPositions(race);
}

function applySugarFinish(race) {
  // The player has just crossed the line in P2; the results panel is up.
  const track = race.track;
  race.phase = 'finished';
  race.raceTimeMs = 189300;
  race.bestLapMs = 60800;
  race.player.lap = 4;
  race.player.finished = true;
  race.player.finishTime = 189300;
  placeSugarCarAt(race.player, track, 120, -30, 300, 0);
  const rivals = race.cars.filter((c) => c !== race.player);
  placeSugarCarAt(rivals[0], track, 260, 40, 320, 0);
  rivals[0].lap = 4;
  rivals[0].finished = true;
  rivals[0].finishTime = 187900;
  placeSugarCarAt(rivals[1], track, track.totalLength - 120, -40, 260, 0);
  rivals[1].lap = 3;
  placeSugarCarAt(rivals[2], track, track.totalLength - 300, 45, 240, 0);
  rivals[2].lap = 3;
  placeSugarCarAt(rivals[3], track, track.totalLength - 520, -35, 220, 0);
  rivals[3].lap = 3;
  placeSugarCarAt(rivals[4], track, track.totalLength - 760, 30, 200, 0);
  rivals[4].lap = 3;
  placeSugarCarAt(rivals[5], track, track.totalLength - 980, -45, 190, 0);
  rivals[5].lap = 3;
  placeSugarCarAt(rivals[6], track, track.totalLength - 1210, 35, 180, 0);
  rivals[6].lap = 3;
  refreshSugarPositions(race);
}

export function applySugarShot(race, shot) {
  if (shot === 'cover') applySugarCover(race);
  else if (shot === 'start') applySugarStart(race);
  else if (shot === 'action') applySugarAction(race);
  else if (shot === 'finish') applySugarFinish(race);
  return shot === 'cover' || shot === 'start' || shot === 'action' || shot === 'finish';
}

// The four shot names, in dossier order: the cover first.
export const SUGAR_SHOT_NAMES = ['cover', 'start', 'action', 'finish'];
