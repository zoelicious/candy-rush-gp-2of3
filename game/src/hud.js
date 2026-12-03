// hud.js — every pixel of interface: top bar (LAP / SPEED / POSITION /
// BEST LAP), countdown lights, track minimap, messages, title and results.
// One design system: rounded dark panels, white text, yellow accents, big
// numbers first — readable at a glance even when the contact sheet shrinks.
import { CANDY_HUD } from './config.js';
import { sugarDisplayLap, sugarFormatTime, sugarResults } from './race.js';
import { sugarSpeedKmh } from './physics.js';

function sugarPanel(ctx, x, y, w, h) {
  ctx.fillStyle = CANDY_HUD.panelFill;
  ctx.strokeStyle = CANDY_HUD.panelStroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function sugarLabel(ctx, x, y, text) {
  ctx.fillStyle = CANDY_HUD.textAccent;
  ctx.font = `bold ${CANDY_HUD.smallSize}px ${CANDY_HUD.fontFamily}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function sugarBig(ctx, x, y, text, color) {
  ctx.fillStyle = color || CANDY_HUD.textMain;
  ctx.font = `bold ${CANDY_HUD.bigSize}px ${CANDY_HUD.fontFamily}`;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
}

export function drawSugarHud(ctx, race, w, h, time) {
  const pad = CANDY_HUD.pad;
  // --- Top-left: LAP, big. ---
  sugarPanel(ctx, pad, pad, 168, 92);
  sugarLabel(ctx, pad + 14, pad + 22, 'LAP');
  sugarBig(ctx, pad + 14, pad + 62, `${sugarDisplayLap(race)} / 3`);
  ctx.fillStyle = CANDY_HUD.textPink;
  ctx.font = `bold 15px ${CANDY_HUD.fontFamily}`;
  ctx.fillText(sugarFormatTime(race.raceTimeMs), pad + 14, pad + 84);
  // --- Top-centre: SPEED, biggest number on screen. ---
  const speedText = `${sugarSpeedKmh(race.player)}`;
  ctx.font = `bold 44px ${CANDY_HUD.fontFamily}`;
  const speedW = ctx.measureText(speedText).width;
  const cx = w / 2 - 92;
  sugarPanel(ctx, cx, pad, 184, 92);
  sugarLabel(ctx, cx + 14, pad + 22, 'SPEED');
  sugarBig(ctx, cx + 14, pad + 64, speedText);
  ctx.fillStyle = CANDY_HUD.textAccent;
  ctx.font = `bold 20px ${CANDY_HUD.fontFamily}`;
  ctx.fillText('km/h', cx + 20 + speedW, pad + 64);
  if (race.player.drifting) {
    ctx.fillStyle = '#ff9ec7';
    ctx.font = `bold 15px ${CANDY_HUD.fontFamily}`;
    ctx.fillText('DRIFT!', cx + 14, pad + 86);
  }
  // --- Top-right: POSITION + BEST LAP. ---
  sugarPanel(ctx, w - pad - 168, pad, 168, 92);
  sugarLabel(ctx, w - pad - 154, pad + 22, 'POSITION');
  sugarBig(ctx, w - pad - 154, pad + 62, `${race.playerPosition} / 8`, '#7dffb0');
  ctx.fillStyle = CANDY_HUD.textPink;
  ctx.font = `bold 13px ${CANDY_HUD.fontFamily}`;
  ctx.fillText(`BEST ${sugarFormatTime(race.bestLapMs)}`, w - pad - 154, pad + 84);
  drawSugarMinimap(ctx, race, w, h);
  // --- Bottom-left: controls, small and out of the way. ---
  ctx.fillStyle = 'rgba(60, 16, 54, 0.72)';
  ctx.font = `13px ${CANDY_HUD.fontFamily}`;
  ctx.textAlign = 'left';
  ctx.fillText('W gas   S brake   A / D steer   SPACE drift   M mute   R restart', pad + 4, h - pad - 4);
  // --- Transient centre message (lap changes). ---
  if (race.messageMs > 0 && race.phase === 'racing') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, race.messageMs / 500);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 40px ${CANDY_HUD.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(60,16,54,0.9)';
    ctx.lineWidth = 6;
    ctx.strokeText(race.message, w / 2, 190);
    ctx.fillText(race.message, w / 2, 190);
    ctx.restore();
  }
  if (race.phase === 'countdown') drawSugarCountdown(ctx, race, w, h);
  if (race.phase === 'title') drawSugarTitle(ctx, race, w, h, time);
  if (race.phase === 'finished') drawSugarResults(ctx, race, w, h);
}
// Minimap: the whole Sugar Loop as an outline in the bottom-right corner,
// with a dot per car (the player is the big pink one). The track shape is
// readable here even when the main view is busy.
export function drawSugarMinimap(ctx, race, w, h) {
  const track = race.track;
  const mapW = 218;
  const mapH = 142;
  const x0 = w - CANDY_HUD.pad - mapW;
  const y0 = h - CANDY_HUD.pad - mapH;
  sugarPanel(ctx, x0, y0, mapW, mapH);
  const s = Math.min((mapW - 24) / 2600, (mapH - 24) / 1700);
  const ox = x0 + 12;
  const oy = y0 + 12;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, mapW, mapH);
  ctx.clip();
  ctx.strokeStyle = '#ff9ec7';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  track.samples.forEach((p, i) => {
    const mx = ox + p[0] * s;
    const my = oy + p[1] * s;
    if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Start line tick.
  const start = track.samples[0];
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + start[0] * s - 4, oy + start[1] * s - 2, 8, 4);
  for (const car of race.cars) {
    const isPlayer = car === race.player;
    ctx.fillStyle = isPlayer ? '#ff5fa2' : car.def.body;
    ctx.beginPath();
    ctx.arc(ox + car.x * s, oy + car.y * s, isPlayer ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = CANDY_HUD.textAccent;
  ctx.font = `bold 12px ${CANDY_HUD.fontFamily}`;
  ctx.textAlign = 'left';
  ctx.fillText('SUGAR LOOP', x0 + 10, y0 + 16);
}

// Countdown: three lamps plus a giant number, then GO in green.
export function drawSugarCountdown(ctx, race, w, h) {
  const shown = race.countdownShown;
  const lampY = h / 2 - 150;
  for (let i = 0; i < 3; i++) {
    const lit = shown === 3 - i;
    ctx.fillStyle = lit ? '#ff3b30' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(w / 2 - 70 + i * 70, lampY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  if (shown > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 120px ${CANDY_HUD.fontFamily}`;
    ctx.strokeStyle = 'rgba(60,16,54,0.9)';
    ctx.lineWidth = 10;
    ctx.strokeText(String(shown), w / 2, h / 2 + 60);
    ctx.fillText(String(shown), w / 2, h / 2 + 60);
  } else {
    ctx.fillStyle = '#7dffb0';
    ctx.font = `bold 120px ${CANDY_HUD.fontFamily}`;
    ctx.strokeStyle = 'rgba(60,16,54,0.9)';
    ctx.lineWidth = 10;
    ctx.strokeText('GO!', w / 2, h / 2 + 60);
    ctx.fillText('GO!', w / 2, h / 2 + 60);
  }
}

export function drawSugarTitle(ctx, race, w, h, time) {
  ctx.fillStyle = 'rgba(40, 8, 36, 0.45)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  const bob = Math.sin(time * 2) * 6;
  ctx.fillStyle = '#ffd93b';
  ctx.font = `bold 64px ${CANDY_HUD.fontFamily}`;
  ctx.strokeStyle = 'rgba(60,16,54,0.95)';
  ctx.lineWidth = 10;
  ctx.strokeText('CANDY RUSH GP', w / 2, 210 + bob);
  ctx.fillText('CANDY RUSH GP', w / 2, 210 + bob);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 24px ${CANDY_HUD.fontFamily}`;
  ctx.fillText('A 3-lap race through the Sugar Loop — 8 candy cars, 1 sweet trophy', w / 2, 262 + bob);
  ctx.font = `bold 30px ${CANDY_HUD.fontFamily}`;
  ctx.fillStyle = '#7dffb0';
  ctx.fillText('Press ENTER or click to start', w / 2, h - 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = `18px ${CANDY_HUD.fontFamily}`;
  ctx.fillText('W accelerate · S brake · A / D steer · SPACE drift · R restart', w / 2, h - 96);
}

export function drawSugarResults(ctx, race, w, h) {
  const rows = sugarResults(race);
  const panelW = 460;
  const panelH = 120 + rows.length * 34;
  const x0 = w / 2 - panelW / 2;
  const y0 = h / 2 - panelH / 2 - 40;
  ctx.fillStyle = 'rgba(40, 8, 36, 0.55)';
  ctx.fillRect(0, 0, w, h);
  sugarPanel(ctx, x0, y0, panelW, panelH);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd93b';
  ctx.font = `bold 34px ${CANDY_HUD.fontFamily}`;
  ctx.fillText('RACE RESULTS', x0 + 22, y0 + 48);
  ctx.font = `bold 17px ${CANDY_HUD.fontFamily}`;
  rows.forEach((row, i) => {
    const y = y0 + 84 + i * 34;
    ctx.fillStyle = row.isPlayer ? '#ff9ec7' : '#ffffff';
    ctx.fillText(`${row.position}. ${row.name}`, x0 + 22, y);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(row.time, x0 + panelW - 22, y);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#7dffb0';
  ctx.font = `bold 18px ${CANDY_HUD.fontFamily}`;
  ctx.fillText(`Your best lap: ${sugarFormatTime(race.bestLapMs)}`, x0 + 22, y0 + panelH - 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = `16px ${CANDY_HUD.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.fillText('Press R to race again', w / 2, y0 + panelH + 34);
}
