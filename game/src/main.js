// main.js — bootstrap and game loop for Candy Rush GP. Builds the track,
// the race and the candy dressing once, then runs a fixed-clamp loop:
// read input, step the race, spray sugar, paint the world, paint the HUD.
import { buildSugarTrack, buildCandyDressing } from './track.js';
import { makeSugarRace, startSugarCountdown, resetSugarRace, stepSugarRace } from './race.js';
import { makeSugarInput } from './input.js';
import { makeSugarAudio } from './audio.js';
import { drawSugarWorld, makeSugarParticles, spawnSugarSpray, stepSugarParticles, sugarCameraView } from './render.js';
import { drawSugarHud } from './hud.js';
import { applySugarShot } from './shots.js';
import { sugarSpeedKmh } from './physics.js';
import { sugarAutodriveInput } from './opponents.js';

const canvas = document.getElementById('sugar-canvas');
const ctx = canvas.getContext('2d');

function resizeSugarCanvas() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}
window.addEventListener('resize', resizeSugarCanvas);
resizeSugarCanvas();

const track = buildSugarTrack();
const dressing = buildCandyDressing(track);
const race = makeSugarRace(track);
const input = makeSugarInput();
const audio = makeSugarAudio();
const particles = makeSugarParticles();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const shotApplied = shot ? applySugarShot(race, shot) : false;
if (shot === 'action') {
  // Pre-spray sugar behind the drifting player so the drift reads in the
  // very first frames of the screenshot, before the loop has run long.
  spawnSugarSpray(particles, race.player, 42);
}if (params.get('selftest') === '1') {
  // Headless play-test: start the countdown and hold the throttle, so the
  // title in the DOM proves the car actually accelerates and laps.
  window.__sugarSelfTest = true;
  if (!shotApplied) startSugarCountdown(race);
  input.keys.up = true;
}

canvas.addEventListener('click', () => {
  audio.ensureSugarAudio();
  if (race.phase === 'title') input.pressStart();
});

let lastTime = performance.now();
let elapsed = 0;
let sugarFrames = 0;

function sugarFrame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  elapsed += dt;
  sugarFrames += 1;
  // Title -> countdown on Enter or click; R restarts from anywhere.
  if (input.wasPressed('Enter') && race.phase === 'title') {
    audio.ensureSugarAudio();
    startSugarCountdown(race);
  }
  if (input.wasPressed('KeyM')) {
    audio.ensureSugarAudio();
    audio.sugarToggleMute();
  }
  if (input.wasPressed('KeyR') && race.phase !== 'title') {
    resetSugarRace(race);
    if (shot) applySugarShot(race, shot);
    particles.length = 0;
  }
  input.clearPressed();
  // A ?shot= scene is frozen exactly as shots.js placed it, so the
  // screenshot shows the designed moment instead of cars driving away from it.
  // In self-test (no shot) the player car drives itself, proving steering,
  // lap counting and positions end to end without a human at the keyboard.
  const driveKeys = (window.__sugarSelfTest && !shotApplied && race.phase === 'racing')
    ? sugarAutodriveInput(race.player, race.track, race.player.lap * race.track.totalLength + race.player.progress, elapsed)
    : input.keys;
  if (!shotApplied && (race.phase === 'racing' || race.phase === 'countdown')) {
    stepSugarRace(race, driveKeys, dt, audio);
  }
  if (race.phase === 'racing') {
    audio.sugarEngine(sugarSpeedKmh(race.player), race.player.drifting, true);
    if (race.player.drifting) spawnSugarSpray(particles, race.player, 3);
    for (const car of race.cars) {
      if (car !== race.player && car.drifting) spawnSugarSpray(particles, car, 1);
    }
  } else {
    audio.sugarEngine(0, false, false);
  }
  stepSugarParticles(particles, dt);
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  drawSugarWorld(ctx, race, dressing, particles, sugarCameraView(w, h), elapsed);
  drawSugarHud(ctx, race, w, h, elapsed);
  if (window.__sugarSelfTest) {
    document.title = `SELFTEST phase=${race.phase} cars=${race.cars.length} lap=${race.player.lap} pos=${race.playerPosition} speed=${sugarSpeedKmh(race.player)} frames=${sugarFrames} elapsed=${elapsed.toFixed(1)} cd=${Math.round(race.countdownMs)}`;
  }
  requestAnimationFrame(sugarFrame);
}
requestAnimationFrame(sugarFrame);
