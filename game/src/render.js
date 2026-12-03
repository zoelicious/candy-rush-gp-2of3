// render.js — paints the candy world: mint grass, the chocolate river, the
// pink Sugar Loop ribbon with sprinkles and candy-cane posts, gumdrop bushes,
// lollipop trees, the chequered start line, the cars, sugar-spray particles
// and speed lines. The camera fits the whole loop on screen.
import { CANDY_CONFIG } from './config.js';
import { trackPointAt } from './track.js';
import { drawSugarCar } from './car.js';

function drawSugarRibbon(ctx, track) {
  // Outer cream edge, then pink asphalt, then a white dashed centre line.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const path = () => {
    ctx.beginPath();
    track.samples.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    ctx.closePath();
  };
  ctx.strokeStyle = '#fff3f7';
  ctx.lineWidth = CANDY_CONFIG.trackWidth + 14;
  path();
  ctx.stroke();
  ctx.strokeStyle = '#ff9ec7';
  ctx.lineWidth = CANDY_CONFIG.trackWidth;
  path();
  ctx.stroke();
  // Inner pink blush stripe so the asphalt is not one flat colour.
  ctx.strokeStyle = '#ff7fb5';
  ctx.lineWidth = CANDY_CONFIG.trackWidth - 44;
  path();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([26, 30]);
  path();
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawSugarRiver(ctx, dressing) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5a2e12';
  ctx.lineWidth = 96;
  ctx.beginPath();
  dressing.river.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
  });
  ctx.stroke();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 78;
  ctx.stroke();
  // Glossy swirls on the chocolate.
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.5)';
  ctx.lineWidth = 6;
  dressing.river.forEach((p, i) => {
    if (i % 3 !== 0) return;
    ctx.beginPath();
    ctx.arc(p[0], p[1], 14, 0.4, 2.4);
    ctx.stroke();
  });
}

function drawSugarGumdrop(ctx, g) {
  ctx.fillStyle = 'rgba(40, 10, 30, 0.2)';
  ctx.beginPath();
  ctx.ellipse(g.x + 3, g.y + g.r * 0.55, g.r * 0.9, g.r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = g.color;
  ctx.beginPath();
  ctx.arc(g.x, g.y, g.r, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(g.x - g.r * 0.3, g.y - g.r * 0.4, g.r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  if (g.sugar) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(g.x - g.r + (i * g.r * 0.4), g.y - g.r * 0.7, 2, 2);
    }
  }
}

function drawSugarCane(ctx, c, time) {
  const sway = Math.sin(time * 1.2 + c.x * 0.01) * 2;
  ctx.save();
  ctx.translate(c.x + sway, c.y);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 10;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(0, -38, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSugarLollipop(ctx, l, time) {
  const sway = Math.sin(time + l.x * 0.005) * 3;
  ctx.strokeStyle = '#fff3f7';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(l.x, l.y + 26);
  ctx.lineTo(l.x + sway, l.y - 6);
  ctx.stroke();
  ctx.fillStyle = l.color;
  ctx.beginPath();
  ctx.arc(l.x + sway, l.y - 14, l.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(l.x + sway, l.y - 14, l.r * 0.55, 0.6, 2.6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(l.x + sway - l.r * 0.3, l.y - 14 - l.r * 0.3, l.r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}
function drawSugarStartLine(ctx, track) {
  const p = trackPointAt(track, 0);
  const nx = Math.cos(p.angle + Math.PI / 2);
  const ny = Math.sin(p.angle + Math.PI / 2);
  const half = CANDY_CONFIG.trackWidth / 2;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const squares = 8;
  const sq = (half * 2) / squares;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < squares; i++) {
      ctx.fillStyle = (i + row) % 2 === 0 ? '#1d1d26' : '#ffffff';
      ctx.fillRect(-7 + row * 14, -half + i * sq, 14, sq);
    }
  }
  ctx.restore();
  // "START" painted on the asphalt just past the line.
  const ahead = trackPointAt(track, 60);
  ctx.save();
  ctx.translate(ahead.x, ahead.y);
  ctx.rotate(ahead.angle);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('START', 0, 9);
  ctx.restore();
}

export function makeSugarParticles() {
  return [];
}

export function spawnSugarSpray(particles, car, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: car.x - Math.cos(car.angle) * 24 + (Math.random() - 0.5) * 16,
      y: car.y - Math.sin(car.angle) * 24 + (Math.random() - 0.5) * 16,
      vx: -Math.cos(car.angle) * 90 + (Math.random() - 0.5) * 120,
      vy: -Math.sin(car.angle) * 90 + (Math.random() - 0.5) * 120,
      life: 0.5 + Math.random() * 0.4,
      max: 0.9,
      size: 3 + Math.random() * 4,
      color: CANDY_CONFIG.sugarColors[Math.floor(Math.random() * CANDY_CONFIG.sugarColors.length)],
    });
  }
  if (particles.length > 320) particles.splice(0, particles.length - 320);
}

export function stepSugarParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function drawSugarWorld(ctx, race, dressing, particles, view, time) {
  const { scale, ox, oy } = view;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  // Mint grass with a soft vignette of sprinkles baked in.
  ctx.fillStyle = '#a9e8b8';
  ctx.fillRect(-60, -60, CANDY_CONFIG.worldWidth + 120, CANDY_CONFIG.worldHeight + 120);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 60; i++) {
    const gx = ((i * 397) % CANDY_CONFIG.worldWidth);
    const gy = ((i * 211) % CANDY_CONFIG.worldHeight);
    ctx.fillRect(gx, gy, 5, 5);
  }
  drawSugarRiver(ctx, dressing);
  for (const g of dressing.gumdrops) drawSugarGumdrop(ctx, g);
  drawSugarRibbon(ctx, race.track);
  // Sprinkles on the asphalt.
  for (const s of dressing.sprinkles) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.fillStyle = s.color;
    ctx.fillRect(-5, -2, 10, 4);
    ctx.restore();
  }
  for (const c of dressing.canes) drawSugarCane(ctx, c, time);
  for (const l of dressing.lollipops) drawSugarLollipop(ctx, l, time);
  drawSugarStartLine(ctx, race.track);
  // Sugar spray behind drifting cars, then the cars themselves.
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const ordered = [...race.cars].sort((a, b) => a.y - b.y);
  for (const car of ordered) drawSugarCar(ctx, car, car === race.player, time);
  ctx.restore();
  // Speed lines at the screen edges when the player is flat out.
  const kmh = Math.abs(race.player.speed) * 0.42;
  if (kmh > 235 && race.phase === 'racing') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    for (let i = 0; i < 8; i++) {
      const y = ((i * 173 + Math.floor(time * 900)) % ch);
      const len = 40 + (kmh - 190) * 0.5;
      ctx.beginPath();
      ctx.moveTo(6, y);
      ctx.lineTo(6 + len, y);
      ctx.moveTo(cw - 6, y + 40);
      ctx.lineTo(cw - 6 - len, y + 40);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Whole-track camera: fit the 2600x1700 world into the canvas with a margin.
export function sugarCameraView(w, h) {
  const scale = Math.min(w / (CANDY_CONFIG.worldWidth + 90), h / (CANDY_CONFIG.worldHeight + 90));
  const ox = (w - CANDY_CONFIG.worldWidth * scale) / 2;
  const oy = (h - CANDY_CONFIG.worldHeight * scale) / 2;
  return { scale, ox, oy };
}
