// race.js — race state machine: title -> countdown -> racing -> finished.
// Owns lap timing, best lap, live positions and the results table. The game
// never auto-starts: Enter (or a click) starts the countdown, so the player
// is in control within the first five seconds.
import { CANDY_CONFIG } from './config.js';
import { makeSugarField, stepSugarRival, sugarPositions } from './opponents.js';
import { stepSugarCar, separateSugarCars, updateSugarProgress } from './physics.js';

export function makeSugarRace(track) {
  const cars = makeSugarField(track);
  return {
    track,
    cars,
    player: cars[0],
    phase: 'title', // title | countdown | racing | finished
    countdownMs: 0,
    countdownShown: 3,
    raceTimeMs: 0,
    lapStartMs: 0,
    lapTimesMs: [],
    bestLapMs: 0,
    positions: sugarPositions(cars, track),
    playerPosition: 8,
    message: '',
    messageMs: 0,
  };
}

export function sugarFormatTime(ms) {
  if (!ms || ms <= 0) return '--:--.---';
  const total = Math.floor(ms);
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const milli = total % 1000;
  return `${m}:${String(s).padStart(2, '0')}.${String(milli).padStart(3, '0')}`;
}

export function startSugarCountdown(race) {
  race.phase = 'countdown';
  race.countdownMs = CANDY_CONFIG.countdownStepMs * 4;
  race.countdownShown = 3;
  race.raceTimeMs = 0;
  race.lapStartMs = 0;
  race.lapTimesMs = [];
  race.bestLapMs = 0;
  race.message = '';
}

export function resetSugarRace(race) {
  const fresh = makeSugarRace(race.track);
  Object.keys(fresh).forEach((k) => { race[k] = fresh[k]; });
}

function recordSugarLap(race, nowMs) {
  const lapMs = nowMs - race.lapStartMs;
  race.lapTimesMs.push(lapMs);
  if (!race.bestLapMs || lapMs < race.bestLapMs) race.bestLapMs = lapMs;
  race.lapStartMs = nowMs;
}

export function stepSugarRace(race, input, dt, audio) {
  if (race.phase === 'countdown') {
    race.countdownMs -= dt * 1000;
    const shown = Math.ceil(race.countdownMs / CANDY_CONFIG.countdownStepMs);
    if (shown !== race.countdownShown) {
      race.countdownShown = shown;
      if (audio) audio.sugarBeep(shown <= 0 ? 880 : 440);
    }
    if (race.countdownMs <= 0) {
      race.phase = 'racing';
      race.raceTimeMs = 0;
      race.lapStartMs = 0;
      if (audio) audio.sugarBeep(880);
    }
    return;
  }
  if (race.phase !== 'racing') return;
  race.raceTimeMs += dt * 1000;
  const player = race.player;
  const playerScore = player.lap * race.track.totalLength + player.progress;
  stepSugarCar(player, input, dt, race.track);
  for (const car of race.cars) {
    if (car === player) continue;
    stepSugarRival(car, dt, race.track, playerScore, race.raceTimeMs / 1000);
  }
  separateSugarCars(race.cars);
  const prevLap = player.lap;
  for (const car of race.cars) {
    updateSugarProgress(car, race.track);
    if (!car.finished && car.lap > CANDY_CONFIG.lapsToWin) {
      car.finished = true;
      car.finishTime = race.raceTimeMs;
    }
  }
  if (player.lap !== prevLap && player.lap <= CANDY_CONFIG.lapsToWin + 1) {
    if (prevLap === 0) {
      // First line crossing starts lap 1; it is not a lap time.
      race.lapStartMs = race.raceTimeMs;
      race.message = 'LAP 1 — GO GO GO!';
    } else {
      recordSugarLap(race, race.raceTimeMs);
      race.message = player.lap > CANDY_CONFIG.lapsToWin ? 'FINISH!' : `LAP ${player.lap} / ${CANDY_CONFIG.lapsToWin}`;
    }
    race.messageMs = 1800;
    if (audio) audio.sugarJingleLap();
  }
  if (race.messageMs > 0) race.messageMs -= dt * 1000;
  race.positions = sugarPositions(race.cars, race.track);
  race.playerPosition = race.positions.find((p) => p.car === player).position;
  if (player.finished && race.phase === 'racing') {
    race.phase = 'finished';
    if (audio) audio.sugarJingleFinish();
  }
}
// Display lap: 1 before the first line crossing, clamped to the race total.
export function sugarDisplayLap(race) {
  if (race.player.finished) return CANDY_CONFIG.lapsToWin;
  return Math.max(1, Math.min(CANDY_CONFIG.lapsToWin, race.player.lap || 1));
}

// Results table for the finish screen, best first.
export function sugarResults(race) {
  return race.positions.map((p) => ({
    position: p.position,
    name: p.car.def.name,
    color: p.car.def.body,
    time: p.car.finished ? sugarFormatTime(p.car.finishTime) : '—',
    bestLap: p.car === race.player ? sugarFormatTime(race.bestLapMs) : '—',
    isPlayer: p.car === race.player,
  }));
}
