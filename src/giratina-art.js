// Giratina's drawing helpers with no dependencies, so any module can use them without an import cycle
// (raid-art.js is loaded by effects.js, before the effect classes exist).
const TAU = Math.PI * 2;
// Black, bone white and blood red, with Giratina's own gold kept for its crown teeth.
export const GIRATINA = {
  void: '#07040c', shadow: '#1a1016', body: '#261a22', crimson: '#e8283f', blood: '#7a0c1e', gold: '#e8c25a', bone: '#f2ead8',
  ghost: '#e9dfe8', aura: '#7cc4ff', wisp: '#9fe4ff', earth: '#d98a3a', rgb: [232, 40, 63],
};
const G = GIRATINA;

export function drawWisp(ctx, x, y, r, age) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(159,228,255,0.45)'); g.addColorStop(1, 'rgba(159,228,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  const tip = Math.sin(age * 11) * r * 0.25;
  const flame = (s, color) => {
    ctx.beginPath();
    ctx.moveTo(x + tip * s, y - r * 1.9 * s);
    ctx.quadraticCurveTo(x + r * s, y - r * 0.2 * s, x + r * 0.7 * s, y + r * 0.45 * s);
    ctx.arc(x, y + r * 0.35 * s, r * 0.72 * s, 0.15, Math.PI - 0.15);
    ctx.quadraticCurveTo(x - r * s, y - r * 0.2 * s, x + tip * s, y - r * 1.9 * s);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  };
  flame(1, '#4aa9e6');
  ctx.strokeStyle = '#0b1a33'; ctx.lineWidth = 2; ctx.stroke();
  flame(0.62, '#c9f1ff');
  flame(0.3, '#ffffff');
  ctx.restore();
}

// The floor disc under the boss: rings that echo Giratina's golden crown and half-rings, turning slowly.
export function drawDistortionSigil(ctx, x, y, size, time, alpha = 1, tilt = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, tilt);
  ctx.globalAlpha = alpha;
  const r = size / 2;
  for (const [rr, lw, color] of [[r, 5, G.void], [r, 2, G.crimson], [r * 0.7, 4, G.void], [r * 0.7, 1.6, G.gold]]) {
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
  }
  ctx.rotate(time * 0.4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.85, -0.32, 0.32);
    ctx.strokeStyle = G.void; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = G.gold; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.72, 0); ctx.lineTo(r * 0.98, -5); ctx.lineTo(r * 0.98, 5); ctx.closePath();
    ctx.fillStyle = G.crimson; ctx.fill(); ctx.strokeStyle = G.void; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// An eye in the dark: almond-shaped, bone white with a blood-red iris and a cross-shaped pupil that looks toward
// `look` ({x, y}) when given. `open` (0…1) opens the lids; closed, it is a single lash line.
export function drawEye(ctx, x, y, w, open = 1, look = null, { glow = true } = {}) {
  ctx.save();
  if (open <= 0.04) {
    ctx.strokeStyle = G.void; ctx.lineWidth = Math.max(1.5, w * 0.1);
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + w * 0.14, x + w / 2, y); ctx.stroke();
    ctx.restore();
    return;
  }
  const h = w * 0.42 * open;
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, w * 1.2);
    g.addColorStop(0, `rgba(232,40,63,${0.45 * open})`); g.addColorStop(1, 'rgba(232,40,63,0)');
    ctx.fillStyle = g; ctx.fillRect(x - w * 1.2, y - w * 1.2, w * 2.4, w * 2.4);
  }
  const path = () => {
    ctx.beginPath(); ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x, y - h * 1.25, x + w / 2, y); ctx.quadraticCurveTo(x, y + h * 1.25, x - w / 2, y); ctx.closePath();
  };
  path(); ctx.fillStyle = G.bone; ctx.fill();
  ctx.save(); path(); ctx.clip();
  let px = x, py = y;
  if (look) { const dx = look.x - x, dy = look.y - y, d = Math.hypot(dx, dy) || 1; px += dx / d * w * 0.16; py += dy / d * h * 0.3; }
  const ir = w * 0.24;
  ctx.beginPath(); ctx.arc(px, py, ir, 0, TAU); ctx.fillStyle = G.crimson; ctx.fill();
  ctx.beginPath(); ctx.arc(px, py, ir * 0.62, 0, TAU); ctx.fillStyle = G.blood; ctx.fill();
  ctx.fillStyle = G.void;
  ctx.fillRect(px - ir * 0.18, py - ir * 0.9, ir * 0.36, ir * 1.8);
  ctx.fillRect(px - ir * 0.7, py - ir * 0.15, ir * 1.4, ir * 0.3);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(px + ir * 0.3, py - ir * 0.62, Math.max(1, ir * 0.3), Math.max(1, ir * 0.3));
  ctx.restore();
  path(); ctx.strokeStyle = G.void; ctx.lineWidth = Math.max(1.5, w * 0.09); ctx.stroke();
  ctx.restore();
}

// Charging an attack: a small rift opens at its mouth and pulls in shadow, ringed by turning gold teeth.
export function drawGiratinaCharge(ctx, point, age, k, big = false) {
  const { x, y } = point, r = (big ? 9 : 5) + (big ? 7 : 4) * k;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
  g.addColorStop(0, `rgba(232,40,63,${0.35 * k})`); g.addColorStop(1, 'rgba(232,40,63,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = `rgba(6,0,10,${0.7 * k})`; ctx.fill();
  ctx.strokeStyle = G.void; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = `rgba(232,40,63,${k})`; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -age * 4 + (i / 6) * TAU, c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = G.void; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + c * (r + 2), y + s * (r + 2)); ctx.lineTo(x + c * (r + 5 + 3 * k), y + s * (r + 5 + 3 * k)); ctx.stroke();
    ctx.strokeStyle = G.gold; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
