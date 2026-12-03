// car.js — draws all eight cars top-down. Each silhouette is distinct at a
// glance: the player's candy car is a pink-white swirl kart, Minty a low
// coupe, Choc a long truck, Lemon an open buggy, Berry a boxy van, Grape a
// sedan, Tangy a pickup, Blueb a compact hatch.
function roundedSugarRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sugarWheel(ctx, x, y) {
  ctx.fillStyle = '#241a20';
  roundedSugarRect(ctx, x - 5, y - 9, 10, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#8a8a9a';
  ctx.fillRect(x - 2, y - 5, 4, 10);
}

export function drawSugarCar(ctx, car, isPlayer, time) {
  const def = car.def;
  const L = def.shape === 'truck' ? 58 : def.shape === 'van' ? 54 : def.shape === 'pickup' ? 52 : def.shape === 'buggy' ? 46 : 50;
  const W = def.shape === 'van' ? 32 : def.shape === 'buggy' ? 30 : 28;
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  // Soft shadow so the car sits on the track.
  ctx.fillStyle = 'rgba(40, 10, 30, 0.28)';
  roundedSugarRect(ctx, -L / 2 + 2, -W / 2 + 3, L, W, 9);
  ctx.fill();
  // Wheels: buggy shows its open wheels wider, truck gets a third axle.
  sugarWheel(ctx, L * 0.32, -W / 2 - 2);
  sugarWheel(ctx, L * 0.32, W / 2 + 2);
  sugarWheel(ctx, -L * 0.32, -W / 2 - 2);
  sugarWheel(ctx, -L * 0.32, W / 2 + 2);
  if (def.shape === 'truck') {
    sugarWheel(ctx, 0, -W / 2 - 2);
    sugarWheel(ctx, 0, W / 2 + 2);
  }
  // Body.
  ctx.fillStyle = def.body;
  const nose = def.shape === 'coupe' || def.shape === 'candy' ? 12 : 8;
  roundedSugarRect(ctx, -L / 2, -W / 2, L, W, nose);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // White candy stripe down the middle for the player; accent stripe else.
  ctx.fillStyle = def.accent;
  if (def.shape === 'candy') {
    ctx.fillRect(-L / 2 + 4, -3.5, L - 8, 7);
    // Swirl dots on the bonnet.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(L * 0.28, -W / 4, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(L * 0.28, W / 4, 3.4, 0, Math.PI * 2); ctx.fill();
  } else if (def.shape === 'pickup') {
    ctx.fillRect(-L / 2 + 2, -W / 2 + 3, 14, W - 6); // open bed
    ctx.fillStyle = def.body;
    ctx.fillRect(-L / 2 + 5, -W / 2 + 6, 8, W - 12);
  } else if (def.shape === 'buggy') {
    ctx.fillStyle = '#241a20';
    ctx.beginPath(); ctx.arc(2, 0, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillRect(-L * 0.18, -W / 2 + 2, L * 0.36, 3);
    ctx.fillRect(-L * 0.18, W / 2 - 5, L * 0.36, 3);
  }
  // Windshield + roof, shaped per silhouette.
  ctx.fillStyle = 'rgba(30, 40, 60, 0.85)';
  if (def.shape === 'van') {
    roundedSugarRect(ctx, -L * 0.42, -W / 2 + 4, L * 0.5, W - 8, 5);
    ctx.fill();
  } else if (def.shape === 'truck') {
    roundedSugarRect(ctx, L * 0.22, -W / 2 + 4, L * 0.2, W - 8, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-L * 0.34, -W / 2 + 4, L * 0.5, W - 8);
  } else {
    roundedSugarRect(ctx, -L * 0.08, -W / 2 + 5, L * 0.3, W - 10, 5);
    ctx.fill();
  }
  ctx.fillStyle = def.accent;
  roundedSugarRect(ctx, -L * 0.34, -W / 2 + 5, L * 0.16, W - 10, 4);
  ctx.fill();
  // Headlights and a pink glow marker over the player's car.
  ctx.fillStyle = '#fff6b0';
  ctx.fillRect(L / 2 - 2, -W / 2 + 3, 3, 5);
  ctx.fillRect(L / 2 - 2, W / 2 - 8, 3, 5);
  ctx.restore();
  if (isPlayer) {
    ctx.save();
    ctx.translate(car.x, car.y);
    const bob = Math.sin(time * 5) * 2;
    ctx.fillStyle = '#ff5fa2';
    ctx.beginPath();
    ctx.moveTo(0, -34 + bob);
    ctx.lineTo(-8, -46 + bob);
    ctx.lineTo(8, -46 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU', 0, -48 + bob);
    ctx.restore();
  }
}

// Length of a silhouette, shared by the minimap dots and the grid spacing.
export function sugarCarLength(def) {
  if (def.shape === 'truck') return 58;
  if (def.shape === 'van') return 54;
  if (def.shape === 'pickup') return 52;
  if (def.shape === 'buggy') return 46;
  return 50;
}
