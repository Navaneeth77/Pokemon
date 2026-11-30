import { drawBeamRings } from './beam-rings.js';
import { loadImage } from './assets.js';
import { quality } from './quality.js';
import { outlinedText, rainbowRing, megaSymbol } from './draw.js';
import { blit } from './sprite.js';
import { drawNaturalCharge } from './raid-art.js';

export const rand = (a, b) => a + Math.random() * (b - a);
// A chance tuned for one 60 Hz frame, scaled to this update's time step: the same particle count per second
// on a 60, 120 or 144 Hz screen (and in stepped updates), instead of more on faster screens.
export const perFrame = (p, dt) => Math.random() < 1 - (1 - p) ** (Math.max(0, dt) * 60);
// How many particles an emitter makes this update: `perFrame` per 60 Hz frame, as a steady rate per second,
// with the fraction carried on `owner` to its next update (so 60, 120 and 144 Hz make the same amount).
export function emitCount(owner, key, perFrame, dt) {
  const k = `emit_${key}`, acc = (owner[k] ?? 0) + perFrame * 60 * Math.max(0, dt), n = Math.floor(acc);
  owner[k] = acc - n;
  return n;
}
export const FIRE = ['#fffbd0', '#ffe066', '#ffab33', '#ff6a1f', '#d23a17', '#7a3a2a'];
export const FIRE_BLUE = ['#f2fbff', '#bfe9ff', '#6cc8ff', '#2f86ee', '#1f4cc0', '#2a2f4a'];
export const flameColors = mon => (mon.species.flame === 'blue' ? FIRE_BLUE : FIRE);
const WATER = ['#ffffff', '#cdeeff', '#7cc4ff', '#3a86e8'];
const ICE = ['#ffffff', '#d8f6ff', '#9be6ff', '#5cc3e6'];
const SMOKE = ['#9a9aa2', '#7d7e86', '#64656d'];

// Particles live on the ground plane (x, y) with a height z; they are drawn at y - z.
const PARTICLE_DEFAULTS = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gz: 0, drag: 0, life: 0.5, size: 2, sizeEnd: null,
  colors: ['#fff'], round: false, fade: true, alpha: 1, layer: 'air', age: 0,
};

export class ParticleSystem {
  constructor() {
    this.list = [];
    this.pool = [];
  }

  clear() {
    this.pool.push(...this.list);
    this.list.length = 0;
  }

  // Dead particles are recycled to avoid garbage-collection hitches during heavy effects.
  spawn(p) {
    if (this.list.length >= Math.min(this.max ?? quality().particles, quality().particles)) return;
    const q = Object.assign(this.pool.pop() ?? {}, PARTICLE_DEFAULTS, p);
    q.age = 0;
    this.list.push(q);
  }

  update(dt) {
    const l = this.list;
    let w = 0;
    for (let i = 0; i < l.length; i++) {
      const p = l[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.pool.push(p);
        continue;
      }
      if (p.drag) {
        const f = Math.exp(-p.drag * dt);
        p.vx *= f;
        p.vy *= f;
        p.vz *= f;
      }
      p.vz -= p.gz * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz = 0;
      }
      l[w++] = p;
    }
    l.length = w;
  }

  draw(ctx, layer) {
    for (const p of this.list) {
      if (p.layer !== layer) continue;
      const t = p.age / p.life;
      const s = p.sizeEnd == null ? p.size : p.size + (p.sizeEnd - p.size) * t;
      ctx.globalAlpha = p.alpha * (p.fade ? 1 - t * t : 1);
      ctx.fillStyle = p.colors[Math.min(p.colors.length - 1, Math.floor(t * p.colors.length))];
      if (p.round) {
        ctx.beginPath();
        ctx.arc(p.x, p.y - p.z, Math.max(0.5, s / 2), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const r = Math.max(1, Math.round(s));
        ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - p.z - r / 2), r, r);
      }
    }
    ctx.globalAlpha = 1;
  }
}

export class Effect {
  constructor(layer, life) {
    this.layer = layer;
    this.life = life;
    this.age = 0;
    this.dead = false;
  }

  update(dt) {
    this.age += dt;
    return !this.dead && this.age < this.life;
  }
}

// One pixel-art four-point star, as drawn by shiny sparkles: a dark-gold outline (so it reads on snowy and sandy
// arenas too), gold arms and a white centre.
export function drawSparkleStar(ctx, x, y, arm) {
  if (arm < 1) return;
  x = Math.round(x); y = Math.round(y);
  const cross = (n, w) => { ctx.fillRect(x - n, y - (w >> 1), n * 2 + 1, w); ctx.fillRect(x - (w >> 1), y - n, w, n * 2 + 1); };
  ctx.fillStyle = '#9a6400';
  cross(arm + 1, 3);
  ctx.fillStyle = '#ffd23f';
  cross(arm, 1);
  if (arm >= 2) ctx.fillRect(x - 1, y - 1, 3, 3);
  ctx.fillStyle = '#ffffff';
  cross(Math.ceil(arm / 2), 1);
}

// Shiny sparkle: small stars that twinkle (grow, then shrink) around a shiny Pokémon and move with it. Visual
// only: no flash or pause, and the stars stay small and around the body so the Pokémon itself stays visible.
export class ShinySparkle extends Effect {
  constructor(mon, { count = 1, spread = 0, life = 0.45, size = 2 } = {}) {
    super('air', spread + life);
    const r = (mon.radius ?? 14) + 4, h = (mon.species.headZ ?? 28) + 6;
    Object.assign(this, { mon, starLife: life, size });
    this.stars = Array.from({ length: count }, (_, i) => ({
      at: count > 1 ? (i / count) * spread : 0, big: count > 1 && i % 3 === 0,
      dx: (Math.random() * 2 - 1) * r, dz: 2 + Math.random() * h,
    }));
  }

  draw(ctx) {
    const m = this.mon;
    if (m.hidden) return;
    for (const s of this.stars) {
      const t = (this.age - s.at) / this.starLife;
      if (t <= 0 || t >= 1) continue;
      const k = Math.sqrt(Math.sin(t * Math.PI)), arm = Math.round(k * (s.big ? this.size + 1 : this.size)); // grows fast, holds, shrinks
      ctx.globalAlpha = Math.min(1, k * 1.4);
      drawSparkleStar(ctx, m.x + s.dx, m.y - m.lift - s.dz, arm);
    }
    ctx.globalAlpha = 1;
  }
}

let ultimateImpactImage = null;
export async function preloadImpactSprite() {
  ultimateImpactImage = await loadImage('/art/ultimate-impact.png');
}
export class UltimateImpact extends Effect {
  constructor(x,y,z,size=64) { super('air',.32);Object.assign(this,{x,y,z,size}); }
  draw(ctx) {
    if (!ultimateImpactImage) return;
    const p=this.age/this.life,size=this.size*(.45+.65*Math.min(1,p*4));
    ctx.save();ctx.globalAlpha=1-p;
    ctx.drawImage(ultimateImpactImage,Math.round(this.x-size/2),Math.round(this.y-this.z-size/2),size,size);
    ctx.restore();
  }
}

export class DamageNumber extends Effect {
  constructor(x, y, value, { color = '#fff', size = 16, crit = false } = {}) {
    super('top', 0.9);
    Object.assign(this, { x, y, value, color, size: crit ? size * 1.25 : size, drift: rand(-14, 14) });
  }

  add(v) {
    this.value += v;
    this.age = Math.min(this.age, 0.08);
  }

  draw(ctx) {
    const t = this.age / this.life;
    const pop = this.age < 0.1 ? 1.5 - this.age * 5 : 1;
    ctx.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    outlinedText(ctx, String(this.value), this.x + this.drift * t, this.y - 18 * Math.min(1, t * 2.2), {
      size: this.size * pop, family: 'Luckiest Guy', weight: 400, color: this.color, lw: 3.5, stroke: '#1a1820', align: 'center',
    });
    ctx.globalAlpha = 1;
  }
}

export class FloatText extends Effect {
  constructor(x, y, text, color = '#fff', size = 8, life = 1.1) {
    super('top', life);
    Object.assign(this, { x, y, text, color, size });
  }

  draw(ctx) {
    const t = this.age / this.life;
    ctx.globalAlpha = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    outlinedText(ctx, this.text, this.x, this.y - 10 * t, { size: this.size, italic: true, color: this.color, lw: 2.5, align: 'center' });
    ctx.globalAlpha = 1;
  }
}

export class Ring extends Effect {
  // `hold`: stays fully visible until it ends (a warning zone) instead of fading out.
  constructor(x, y, { z = 0, r0 = 4, r1 = 30, life = 0.35, color = '#fff', width = 2, layer = 'ground', hold = false } = {}) {
    super(layer, life);
    Object.assign(this, { x, y, z, r0, r1, color, width, hold });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const e = 1 - (1 - t) * (1 - t);
    ctx.globalAlpha = this.hold ? 0.9 : 1 - t;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.hold ? this.width : this.width * (1 - t) + 0.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y - this.z, this.r0 + (this.r1 - this.r0) * e, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export class Glow extends Effect {
  constructor(x, y, z, r, rgb, life, grow = false) {
    super('air', life);
    Object.assign(this, { x, y, z, r, rgb, grow });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const r = this.grow ? this.r * (0.4 + 0.6 * t) : this.r * (1 + 0.3 * t);
    const a = this.grow ? 0.75 : 0.9 * (1 - t);
    const [R, G, B] = this.rgb;
    const cy = this.y - this.z;
    const g = ctx.createRadialGradient(this.x, cy, 0, this.x, cy, r);
    g.addColorStop(0, `rgba(${R},${G},${B},${a})`);
    g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g;
    ctx.fillRect(this.x - r, cy - r, r * 2, r * 2);
    ctx.globalCompositeOperation = 'source-over';
  }
}

export class ClawSlash extends Effect {
  constructor(x, y, z, angle, mirror) {
    super('air', 0.3);
    Object.assign(this, { x, y, z, angle, mirror });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const reveal = Math.min(1, this.age / 0.07);
    const alpha = t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55;
    ctx.save();
    ctx.translate(this.x, this.y - this.z);
    ctx.rotate(this.angle);
    if (this.mirror) ctx.scale(1, -1);
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const p0 = [-6 + i * 4, -15 + i * 5], c = [11 + i * 4, -4 + i * 5], p1 = [6 + i * 4, 13 + i * 5];
      ctx.beginPath();
      for (let s = 0; s <= reveal + 1e-6; s += 0.1) {
        const u = 1 - s;
        const px = u * u * p0[0] + 2 * u * s * c[0] + s * s * p1[0];
        const py = u * u * p0[1] + 2 * u * s * c[1] + s * s * p1[1];
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = '#8f5bff';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#dff6ff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export class FangBite extends Effect {
  constructor(x, y, z) {
    super('air', 0.38);
    Object.assign(this, { x, y, z });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const close = Math.min(1, this.age / 0.1);
    const gap = 13 * (1 - close) + 1.5;
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y - this.z));
    ctx.globalAlpha = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#4aa9cc';
    ctx.lineWidth = 1;
    for (let i = -2; i <= 1; i++) {
      const fx = i * 6 + 1;
      ctx.beginPath();
      ctx.moveTo(fx - 2.5, -gap - 7);
      ctx.lineTo(fx + 2.5, -gap - 7);
      ctx.lineTo(fx, -gap + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx + 0.5, gap + 7);
      ctx.lineTo(fx + 5.5, gap + 7);
      ctx.lineTo(fx + 3, gap - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export class Beam extends Effect {
  constructor(x0, y0, x1, y1, life, { width = 22, colors = ['#ff7b2e', '#ffd36b', '#fffbe8'], tapered = false, rings = true } = {}) {
    super('air', life);
    Object.assign(this, { x0, y0, x1, y1, width, colors, tapered, rings });
  }

  set(x0, y0, x1, y1) {
    Object.assign(this, { x0, y0, x1, y1 });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const env = t < 0.1 ? t / 0.1 : t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
    const w = this.width * env * (1 + 0.12 * Math.sin(this.age * 60));
    const [outer, mid, core] = this.colors;
    const len = Math.hypot(this.x1 - this.x0, this.y1 - this.y0);
    if (this.rings) drawBeamRings(ctx, this.x0, this.y0, this.x1, this.y1, w, this.age, mid, env, this.width);
    ctx.save();
    ctx.translate(this.x0, this.y0);
    ctx.rotate(Math.atan2(this.y1 - this.y0, this.x1 - this.x0));
    if (this.tapered) {
      for (const [color, width, alpha] of [[outer, w, 0.54], [mid, w * 0.64, 0.85], [core, w * 0.22, 1]]) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -width * 0.48);
        ctx.quadraticCurveTo(len * 0.64, -width * 0.68, len, 0);
        ctx.quadraticCurveTo(len * 0.64, width * 0.68, 0, width * 0.48);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = outer;
    ctx.fillRect(0, -w / 2, len, w);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = mid;
    ctx.fillRect(0, -w * 0.32, len, w * 0.64);
    ctx.globalAlpha = 1;
    ctx.fillStyle = core;
    ctx.fillRect(0, -w * 0.14, len, w * 0.28);
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class Telegraph extends Effect {
  constructor(x, y, angle, length, halfWidth, rgb = '255,96,48') {
    super('ground', Infinity);
    Object.assign(this, { x, y, angle, length, halfWidth, rgb });
  }

  set(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
  }

  draw(ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(this.age * 22);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = `rgba(${this.rgb},${0.1 + 0.1 * pulse + Math.min(0.15, this.age * 0.15)})`;
    ctx.fillRect(0, -this.halfWidth, this.length, this.halfWidth * 2);
    ctx.fillStyle = `rgba(${this.rgb},0.8)`;
    ctx.fillRect(0, -this.halfWidth, this.length, 1);
    ctx.fillRect(0, this.halfWidth - 1, this.length, 1);
    ctx.restore();
  }
}

export function sparkBurst(game, x, y, z, strong) {
  const n = strong ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(50, strong ? 170 : 120);
    game.particles.spawn({
      x, y, z: z + rand(-4, 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(-30, 60), drag: 5,
      life: rand(0.18, 0.32), size: rand(2, 3), colors: ['#ffffff', '#fff1a8', '#ffc65a'],
    });
  }
}

export function waterSplash(game, x, y, colors = WATER) {
  for (let i = 0; i < 46; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(30, 120);
    game.particles.spawn({
      x, y, z: rand(2, 12), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(60, 170), gz: 420, drag: 0.8,
      life: rand(0.45, 0.8), size: rand(2, 4), colors,
    });
  }
  for (let i = 0; i < 12; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(20, 50);
    game.particles.spawn({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, drag: 3, life: rand(0.5, 0.8),
      size: 4, sizeEnd: 9, colors: colors===WATER ? ['#e9f7ff','#bfe4ff'] : [colors[0],colors[1]], alpha: 0.7, round: true, layer: 'ground',
    });
  }
  game.spawn(new Ring(x, y, { r0: 6, r1: 40, life: 0.4, color: colors===WATER ? '#cfefff' : colors[1], width: 3 }));
}

export function iceShatter(game, x, y, z) {
  for (let i = 0; i < 22; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(40, 130);
    game.particles.spawn({
      x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(20, 110), gz: 320, drag: 1.5,
      life: rand(0.35, 0.6), size: rand(2, 4), colors: ICE,
    });
  }
  game.spawn(new Glow(x, y, z, 24, [150, 230, 255], 0.25));
}

export function dustCloud(game, x, y, n = 10, size = 4) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(15, 50);
    game.particles.spawn({
      x, y, z: 1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: rand(4, 14), drag: 2.5,
      life: rand(0.5, 0.9), size, sizeEnd: size * 2.2, colors: ['#f1f4f8', '#d6dce4', '#c3cad4'], alpha: 0.75, round: true, layer: 'ground',
    });
  }
}

export function sendOutBurst(game, x, y, z) {
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, sp = rand(60, 110);
    game.particles.spawn({
      x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, drag: 4, life: rand(0.3, 0.5),
      size: rand(2, 3), colors: ['#ffffff', '#fff3b8', '#ffd2f0'],
    });
  }
  game.spawn(new Ring(x, y, { r0: 4, r1: 34, life: 0.35, color: '#ffffff', width: 3 }));
  game.spawn(new Glow(x, y, z, 34, [255, 255, 255], 0.3));
}

export class ThrownBall extends Effect {
  constructor(x0, y0, z0, x1, y1, dur, onLand) {
    super('air', dur);
    Object.assign(this, { x0, y0, z0, x1, y1, onLand });
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.life) return true;
    this.onLand();
    return false;
  }

  draw(ctx) {
    const k = Math.min(1, this.age / this.life);
    const x = this.x0 + (this.x1 - this.x0) * k, y = this.y0 + (this.y1 - this.y0) * k;
    const z = this.z0 * (1 - k) + 46 * 4 * k * (1 - k) + 8 * k;
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#1d2433';
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - z));
    ctx.rotate(this.age * 18);
    ctx.fillStyle = '#1c1b24';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e3412f';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#1c1b24';
    ctx.fillRect(-2.6, -0.5, 5.2, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-0.8, -0.8, 1.6, 1.6);
    ctx.restore();
  }
}

// Rainbow rings rising around a Pokémon while it Mega Evolves; follows the Pokémon.
export class MegaAura extends Effect {
  constructor(mon, life) {
    super('air', life);
    this.mon = mon;
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life;
    const fade = t > 0.8 ? 1 - (t - 0.8) / 0.2 : Math.min(1, this.age / 0.15);
    for (let i = 0; i < 3; i++) {
      const p = (this.age * 1.6 + i / 3) % 1;
      rainbowRing(ctx, m.x, m.y - m.bodyZ, 10 + p * 30, 2.5 * (1 - p) + 0.5, this.age * 240, fade * (1 - p));
    }
  }
}

export class RainbowStreak extends Effect {
  constructor(x0, y0, x1, y1, life) {
    super('air', life);
    Object.assign(this, { x0, y0, x1, y1 });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const reach = Math.min(1, t / 0.4);
    const g = ctx.createLinearGradient(this.x0, this.y0, this.x1, this.y1);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 60 + this.age * 400}, 95%, 65%)`);
    ctx.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    ctx.strokeStyle = g;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3 + Math.sin(this.age * 40);
    ctx.beginPath();
    ctx.moveTo(this.x0, this.y0);
    ctx.lineTo(this.x0 + (this.x1 - this.x0) * reach, this.y0 + (this.y1 - this.y0) * reach);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export class MegaEmblem extends Effect {
  constructor(x, y, life) {
    super('top', life);
    Object.assign(this, { x, y });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const pop = this.age < 0.15 ? 0.4 + (this.age / 0.15) * 0.8 : this.age < 0.25 ? 1.2 - (this.age - 0.15) * 2 : 1;
    ctx.globalAlpha = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    megaSymbol(ctx, this.x, this.y - 6 * t, 9 * pop, this.age * 200);
    ctx.globalAlpha = 1;
  }
}

export function rainbowBurst(game, x, y, z) {
  for (let i = 0; i < 48; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(50, 170);
    const hue = Math.floor(rand(0, 360));
    game.particles.spawn({
      x, y, z: z + rand(-6, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(-20, 60), drag: 3,
      life: rand(0.4, 0.8), size: rand(2, 4), colors: [`hsl(${hue}, 100%, 85%)`, `hsl(${hue}, 95%, 62%)`],
    });
  }
  game.spawn(new Ring(x, y, { z, r0: 6, r1: 60, life: 0.45, color: '#ffffff', width: 4, layer: 'air' }));
  game.spawn(new Glow(x, y, z, 60, [255, 255, 255], 0.45));
}

function jag(x0, y0, x1, y1, amp) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const n = Math.max(3, Math.round(len / 9));
  const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  const pts = [[x0, y0]];
  for (let i = 1; i < n; i++) {
    const k = i / n, o = rand(-amp, amp);
    pts.push([x0 + (x1 - x0) * k + nx * o, y0 + (y1 - y0) * k + ny * o]);
  }
  pts.push([x1, y1]);
  return pts;
}

// A jagged bolt (plus forks) between two screen points, re-randomised every few frames.
export class Lightning extends Effect {
  constructor(x0, y0, x1, y1, life, { width = 2, branches = 3, glow = 'rgba(255,240,120,0.55)', core = '#ffffff' } = {}) {
    super('air', life);
    Object.assign(this, { x0, y0, x1, y1, width, branches, glow, core, reroll: 0, paths: [] });
  }

  update(dt) {
    this.reroll -= dt;
    if (this.reroll <= 0) {
      this.reroll = 0.045;
      const len = Math.hypot(this.x1 - this.x0, this.y1 - this.y0);
      const main = jag(this.x0, this.y0, this.x1, this.y1, Math.min(9, len * 0.08));
      this.paths = [main];
      for (let b = 0; b < this.branches && main.length > 2; b++) {
        const [sx, sy] = main[1 + Math.floor(Math.random() * (main.length - 2))];
        const a = Math.atan2(this.y1 - this.y0, this.x1 - this.x0) + rand(-1, 1), l = len * rand(0.12, 0.25);
        this.paths.push(jag(sx, sy, sx + Math.cos(a) * l, sy + Math.sin(a) * l, 4));
      }
    }
    return super.update(dt);
  }

  draw(ctx) {
    const t = this.age / this.life;
    ctx.globalAlpha = t > 0.6 ? 1 - (t - 0.6) / 0.4 : Math.random() < 0.15 ? 0.6 : 1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    this.paths.forEach((p, i) => {
      const w = i === 0 ? this.width : this.width * 0.5;
      ctx.beginPath();
      p.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = this.glow;
      ctx.lineWidth = w * 3;
      ctx.stroke();
      ctx.strokeStyle = this.core;
      ctx.lineWidth = w;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
}

export class BeamLine extends Effect {
  constructor(x0, y0, x1, y1, life, color, width = 3) {
    super('air', life);
    Object.assign(this, { x0, y0, x1, y1, color, width });
  }

  draw(ctx) {
    const t = this.age / this.life;
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = this.color;
    ctx.lineCap = 'round';
    ctx.lineWidth = this.width * (1 - t * 0.6);
    ctx.beginPath();
    ctx.moveTo(this.x0, this.y0);
    ctx.lineTo(this.x1, this.y1);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// A crescent swipe around (x, y) facing `angle` — blades, tails and aerial slashes.
export class SlashArc extends Effect {
  constructor(x, y, z, angle, { radius = 16, spread = 2, colors = ['#7be05a', '#f0ffe6'], width = 5, life = 0.3, mirror = false } = {}) {
    super('air', life);
    Object.assign(this, { x, y, z, angle, radius, spread, colors, width, mirror });
  }

  draw(ctx) {
    const t = this.age / this.life, reveal = Math.min(1, this.age / 0.08);
    const dir = this.mirror ? -1 : 1;
    const a0 = this.angle - (this.spread / 2) * dir, a1 = a0 + this.spread * reveal * dir;
    ctx.globalAlpha = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(this.x, this.y - this.z, this.radius, a0, a1, dir < 0);
    ctx.strokeStyle = this.colors[0];
    ctx.lineWidth = this.width;
    ctx.stroke();
    ctx.strokeStyle = this.colors[1];
    ctx.lineWidth = this.width * 0.4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// A fading tinted copy of a Pokémon's current frame, left behind by fast dashes.
export class Afterimage extends Effect {
  constructor(mon, life = 0.22, color = '#ffffff') {
    super('air', life);
    const s = mon.sprite;
    this.snap = { a: s.anim, frame: s.frame, row: s.anim.rows > 1 ? mon.dir : 0, x: mon.x, y: mon.y - mon.z };
    this.color = color;
  }

  draw(ctx) {
    const { a, frame, row, x, y } = this.snap;
    blit(ctx, a.image, (frame + (a.offset ?? 0)) * a.fw, row * a.fh, a.fw, a.fh,
      Math.round(x - a.fw / 2), Math.round(y - a.fh / 2 + (a.yOffset ?? 0)), a.fw, a.fh,
      { alpha: 0.5 * (1 - this.age / this.life), flash: 0.75, flashColor: this.color });
  }
}

// Pulsing ground circle marking where a delayed attack will land.
export class GroundMarker extends Effect {
  constructor(x, y, r, rgb) {
    super('ground', Infinity);
    Object.assign(this, { x, y, r, rgb });
  }

  set(x, y) {
    this.x = x;
    this.y = y;
  }

  draw(ctx) {
    const p = 0.5 + 0.5 * Math.sin(this.age * 18);
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, this.r, this.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.rgb},${0.1 + 0.08 * p})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${this.rgb},${0.55 + 0.35 * p})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, this.r * 0.45, this.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export class StormCloud extends Effect {
  constructor(x, y, life, theme = null) {
    super('air', life);
    Object.assign(this, { x, y, theme, puffs: Array.from({ length: 7 }, () => [rand(-22, 22), rand(-6, 6), rand(8, 14)]) });
  }

  draw(ctx) {
    const t = this.age / this.life;
    ctx.globalAlpha = 0.9 * Math.min(1, this.age / 0.25) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);
    for (const [ox, oy, r] of this.puffs) {
      ctx.fillStyle = '#3d4150';
      ctx.beginPath();
      ctx.arc(this.x + ox, this.y + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (Math.random() < 0.3) {
      ctx.fillStyle = this.theme ? `rgba(${this.theme.rgb.join(',')},0.55)` : 'rgba(255,240,140,0.55)';
      ctx.beginPath();
      ctx.arc(this.x + rand(-15, 15), this.y + rand(-3, 3), rand(4, 8), 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [ox, oy, r] of this.puffs) {
      ctx.fillStyle = '#5b6072';
      ctx.beginPath();
      ctx.arc(this.x + ox - 2, this.y + oy - 3, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// Whirling snow and fog over a Blizzard's area.
export class StormSwirl extends Effect {
  constructor(x, y, r, life) {
    super('air', life);
    Object.assign(this, { x, y, r });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const a = Math.min(1, this.age / 0.3) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);
    const cy = this.y - 10;
    const g = ctx.createRadialGradient(this.x, cy, 0, this.x, cy, this.r);
    g.addColorStop(0, `rgba(235,248,255,${0.4 * a})`);
    g.addColorStop(1, 'rgba(235,248,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(this.x - this.r, cy - this.r, this.r * 2, this.r * 2);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`;
    for (let i = 0; i < 4; i++) {
      const rot = this.age * 5 + (i * Math.PI) / 2, rr = this.r * (0.35 + 0.17 * i);
      ctx.beginPath();
      ctx.ellipse(this.x, cy, rr, rr * 0.6, 0, rot, rot + 1.6);
      ctx.stroke();
    }
  }
}

// A spinning funnel on the ground (Hurricane, Fire Spin, Whirlpool, Sand Tomb…): stacked bands with a dark
// outline, narrow at the base and wide at the top, carrying bits of its element round. `height` 0 lays it flat
// on the ground as a whirlpool. The back of each band draws behind the Pokémon ('ground' layer) and the front
// over it ('air'), so the one caught inside stays in view. Spawn both halves with `spawnVortex`.
export class Vortex extends Effect {
  constructor(at, o, front) {
    super(front ? 'air' : 'ground', o.life ?? 0.8);
    // `at` is the spot it stands on (a live object: a strike's spot drifting after the foe, or a mon); `offset` and
    // `drift` move it from there (a storm spun up beside the user and drifting outward).
    Object.assign(this, { at, front, r0: o.r0 ?? 8, r1: o.r ?? 30, h: o.height ?? 90, colors: o.colors, bits: o.bits ?? o.colors[1], spin: o.spin ?? 9, bands: o.bands ?? 6, offset: o.offset ?? [0, 0], drift: o.drift ?? [0, 0] });
    this.seed = Math.random() * 6;
  }

  draw(ctx) {
    const t = this.age / this.life, flat = this.h <= 0;
    // Grows out of the ground, then thins away at the end.
    const grow = Math.min(1, this.age / 0.18), a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    const [dark, main, light] = this.colors, X = this.at.x + this.offset[0] + this.drift[0] * this.age, Y = this.at.y + this.offset[1] + this.drift[1] * this.age;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.9 * a;
    if (flat) this.drawFlat(ctx, X, Y, grow, dark, main, light);
    else this.drawFunnel(ctx, X, Y, grow, a, dark, main, light);
    ctx.restore();
  }

  // A whirlpool: flat spiral bands turning on the ground.
  drawFlat(ctx, X, Y, grow, dark, main, light) {
    const n = this.bands;
    for (let k = 0; k < n; k++) {
      const f = k / (n - 1), r = (this.r0 + (this.r1 - this.r0) * f) * grow, ry = r * 0.45, rot = this.age * this.spin * 0.7 + k * 1.3 + this.seed;
      const from = this.front ? 0 : Math.PI;
      for (let j = 0; j < 2; j++) {
        const st = (((rot + j * Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), len = 2.2;
        for (const [p, q] of [[Math.max(st, from), Math.min(st + len, from + Math.PI)], [Math.max(st - Math.PI * 2, from), Math.min(st + len - Math.PI * 2, from + Math.PI)], [Math.max(st + Math.PI * 2, from), Math.min(st + len + Math.PI * 2, from + Math.PI)]]) {
          if (q <= p) continue;
          ctx.beginPath(); ctx.ellipse(X, Y, r, ry, 0, p, q);
          ctx.strokeStyle = dark; ctx.lineWidth = 5.4; ctx.stroke(); ctx.strokeStyle = main; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = light; ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }
  }

  // A tornado (Hurricane, Twister, the storms, Sand Tomb, Leaf Tornado…): a solid funnel built from stacked slices that
  // sway like a snake, outlined on its silhouette, with bright wind stripes spiralling up it as it spins and bits of its
  // element whirling round. The back layer draws the body behind the Pokémon caught in it; the front layer only a
  // faint veil and the stripes passing in front, so the one inside reads as engulfed and stays in view.
  drawFunnel(ctx, X, Y, grow, a, dark, main, light) {
    const H = this.h * grow, N = Math.max(6, Math.round(H / 3)), wob = this.r1 * 0.22;
    const rad = f => (this.r0 + (this.r1 - this.r0) * Math.pow(f, 1.3)) * Math.min(1, grow * 1.3);
    const cxOf = f => X + Math.sin(this.age * 5 + this.seed + f * 3.2) * wob * f;
    const sq = 0.32;
    if (!this.front) {
      // Silhouette: every slice in the outline colour a little wider, then the body over it.
      ctx.globalAlpha = 0.95 * a;
      ctx.fillStyle = dark;
      for (let i = N; i >= 0; i--) { const f = i / N, r = rad(f) + 1.5; ctx.beginPath(); ctx.ellipse(cxOf(f), Y - H * f, r, r * sq + 1.5, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 0.82 * a;
      ctx.fillStyle = main;
      for (let i = N; i >= 0; i--) { const f = i / N, r = rad(f); ctx.beginPath(); ctx.ellipse(cxOf(f), Y - H * f, r, r * sq, 0, 0, Math.PI * 2); ctx.fill(); }
      // The open top, a darker mouth with a light rim.
      const rt = rad(1);
      ctx.globalAlpha = 0.9 * a;
      ctx.beginPath(); ctx.ellipse(cxOf(1), Y - H, rt * 0.8, rt * sq * 0.8, 0, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
    } else {
      // A faint veil in front, so the body wraps round whatever is inside.
      ctx.globalAlpha = 0.2 * a;
      ctx.fillStyle = main;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) { const f = i / N; ctx.lineTo(cxOf(f) - rad(f), Y - H * f); }
      for (let i = N; i >= 0; i--) { const f = i / N; ctx.lineTo(cxOf(f) + rad(f), Y - H * f); }
      ctx.fill();
    }
    // Wind stripes: three spiral stripes up the funnel, on this side only (back ones darker).
    ctx.lineCap = 'round';
    const from = this.front ? 0 : Math.PI, spin = this.age * this.spin * 1.4 + this.seed;
    for (let k = 0; k < 3; k++) {
      for (let i = 1; i <= N; i += 2) {
        const f = i / N, r = rad(f), ang = ((spin + f * 7 + (k * Math.PI * 2) / 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const p = Math.max(ang, from), q = Math.min(ang + 0.9, from + Math.PI);
        if (q <= p) continue;
        ctx.globalAlpha = (this.front ? 0.95 : 0.6) * a;
        ctx.beginPath(); ctx.ellipse(cxOf(f), Y - H * f, r, r * sq, 0, p, q);
        ctx.strokeStyle = this.front ? light : dark; ctx.lineWidth = this.front ? 2 : 1.5; ctx.stroke();
      }
    }
    // Bits of the element whirling round it.
    ctx.globalAlpha = a;
    for (let b = 0; b < 8; b++) {
      const f = ((b * 0.37 + this.age * 0.6) % 1), ang = ((spin * 1.3 + b * 2.3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if ((ang < Math.PI) !== this.front) continue;
      const r = rad(f) + 4, bx = Math.round(cxOf(f) + Math.cos(ang) * r), by = Math.round(Y - H * f + Math.sin(ang) * r * sq);
      ctx.fillStyle = dark; ctx.fillRect(bx - 2, by - 2, 4, 4); ctx.fillStyle = this.bits; ctx.fillRect(bx - 1, by - 1, 2, 2);
    }
    // Dust kicked up round its foot.
    if (!this.front) {
      ctx.globalAlpha = 0.35 * a;
      ctx.beginPath(); ctx.ellipse(cxOf(0), Y, this.r0 + 10, (this.r0 + 10) * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
    }
  }
}

export function spawnVortex(game, at, o) {
  game.spawn(new Vortex(at, o, false));
  game.spawn(new Vortex(at, o, true));
}

export function electricBurst(game, x, y, z, n = 14, theme = null) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(60, 200);
    game.particles.spawn({
      x, y, z: z + rand(-4, 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(-20, 80), drag: 6,
      life: rand(0.12, 0.3), size: rand(1, 2.5), colors: theme?.colors ?? ['#ffffff', '#fff27a', '#ffd21f'],
    });
  }
  game.spawn(new Glow(x, y, z, 22, theme?.rgb ?? [255, 240, 120], 0.2));
}

export function leafBurst(game, x, y, z, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(30, 110);
    game.particles.spawn({
      x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(30, 90), gz: 140, drag: 2.5,
      life: rand(0.5, 0.9), size: rand(2, 3), colors: ['#b8f070', '#6cc644', '#3a8a2a'],
    });
  }
}

// Rock and snow chunks thrown up by ground impacts.
export function debris(game, x, y, n = 20, speed = 120) {
  const rock = ['#eef2f6', '#9aa2ae', '#6b7380', '#4a515c'];
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(speed * 0.3, speed);
    game.particles.spawn({
      x, y, z: 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(80, 220), gz: 520, drag: 0.6,
      life: rand(0.6, 1.1), size: rand(2, 4), colors: [rock[Math.floor(Math.random() * rock.length)]],
    });
  }
}

export function windBurst(game, x, y, z, n = 24, colors = ['#ffffff', '#e6f6ff']) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(-0.1, 0.1), sp = rand(160, 280);
    game.particles.spawn({
      x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, drag: 4, life: rand(0.25, 0.45), size: 2, sizeEnd: 1, colors,
    });
  }
}

export function metalSparks(game, x, y, z) {
  for (let i = 0; i < 16; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(60, 170);
    game.particles.spawn({
      x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(30, 120), gz: 380, drag: 2,
      life: rand(0.25, 0.5), size: rand(1, 2), colors: ['#ffffff', '#dfe7f2', '#9aa8bc'],
    });
  }
  game.spawn(new Ring(x, y, { z, r0: 3, r1: 16, life: 0.2, color: '#e9eef5', width: 2, layer: 'air' }));
}

// Vertical column of light rising from the ground (lift-offs and impacts).
export class Pillar extends Effect {
  constructor(x, y, life, rgb, height = 260) {
    super('air', life);
    Object.assign(this, { x, y, rgb, height });
  }

  draw(ctx) {
    const t = this.age / this.life;
    const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
    const w = 26 * (1 - t * 0.6), [R, G, B] = this.rgb;
    const g = ctx.createLinearGradient(0, this.y, 0, this.y - this.height);
    g.addColorStop(0, `rgba(${R},${G},${B},${0.85 * a})`);
    g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(this.x - w / 2, this.y - this.height, w, this.height);
    ctx.fillStyle = `rgba(255,255,255,${0.8 * a})`;
    ctx.fillRect(this.x - w * 0.15, this.y - this.height * 0.8, w * 0.3, this.height * 0.8);
  }
}

// Swirling energy aura that follows a Pokémon (dragon fire by default); larger as a diving comet.
export class EnergyAura extends Effect {
  constructor(mon, life, comet = false, tint = null) {
    super('air', life);
    Object.assign(this, { mon, comet, tint });
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life;
    const a = Math.min(1, this.age / 0.12) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1);
    if (m.boss === 'rayquaza' || m.boss === 'lugia') {
      drawNaturalCharge(ctx, m, this.age, 1, false, a);
      return;
    }
    const cx = m.x, cy = m.y - m.bodyZ, r = this.comet ? 42 : 34;
    const [R, G, B] = this.tint?.glow ?? [90, 230, 140];
    const [r1, r2] = this.tint?.rings ?? ['rgba(160,255,200,1)', 'rgba(255,230,120,1)'];
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(230,255,240,${0.55 * a})`);
    g.addColorStop(0.5, `rgba(${R},${G},${B},${0.35 * a})`);
    g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.lineCap = 'round';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.85 * a;
    for (let i = 0; i < 3; i++) {
      const rot = this.age * (8 + i * 3) + i * 2.1, rr = r * (0.55 + 0.15 * i);
      ctx.strokeStyle = i === 1 ? r2 : r1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr, rr * 0.45, 0.4 * i - 0.4, rot, rot + 2.2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// Darkens the arena floor for a dramatic beat while everything above it stays bright.
export class ScreenDim extends Effect {
  constructor(life, alpha, rgb = '8,20,16') {
    super('ground', life);
    Object.assign(this, { alpha, rgb });
  }

  draw(ctx) {
    if (quality().particles <= 220) return;
    const t = this.age / this.life;
    ctx.fillStyle = `rgba(${this.rgb},${this.alpha * Math.min(1, this.age / 0.15) * (t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1)})`;
    ctx.fillRect(-1600, -1600, 3560, 3840);
  }
}

// Delta Stream: gusts streaking across the whole arena for as long as the strong winds last.
export class WindStreaks extends Effect {
  constructor() {
    super('air', Infinity);
    this.streaks = Array.from({ length: 26 }, () => this.make(true));
  }

  make(anywhere) {
    return { x: anywhere ? rand(-60, 360) : rand(-160, -40), y: rand(60, 620), len: rand(30, 90), sp: rand(260, 420), a: rand(0.15, 0.4) };
  }

  update(dt) {
    this.age += dt;
    this.streaks.forEach((s, i) => {
      s.x += s.sp * dt;
      s.y -= s.sp * 0.18 * dt;
      if (s.x - s.len > 360) this.streaks[i] = this.make(false);
    });
    return !this.dead;
  }

  draw(ctx) {
    const k = Math.min(1, this.age / 0.6);
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.2;
    for (const s of this.streaks) {
      ctx.strokeStyle = `rgba(235,250,255,${s.a * k})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.len, s.y + s.len * 0.18);
      ctx.stroke();
    }
  }
}

// Thorny vines or jagged stone blades bursting out of the ground.
const SPIKE_COLORS = {
  vine: ['#3f9a3a', '#1f5a22', '#8fe060'], stone: ['#8a8f98', '#4f545e', '#e2e6ec'], ice: ['#bfefff', '#4fa8c8', '#ffffff'],
  crystal: ['#ffc0e0', '#c0508a', '#ffffff'], dark: ['#3a2a4a', '#140c1c', '#a080d0'], magma: ['#b8461c', '#5a1a08', '#ffd060'],
};

const spikeBlades = () => Array.from({ length: 4 }, () => ({
  dx: rand(-9, 9), dy: rand(-3, 3), h: rand(16, 30), w: rand(4, 7), lean: rand(-0.35, 0.35),
})).sort((p, q) => p.dy - q.dy);

const settledSpikes = new Map();
const settledLayouts = [];
const SPIKE_ORIGIN_X = 24, SPIKE_ORIGIN_Y = 36;

export class Spike extends Effect {
  constructor(x, y, style, life, persistent = false) {
    super('air', life);
    Object.assign(this, { x, y, style });
    if (persistent) {
      this.variant = Math.floor(Math.random() * 8);
      this.blades = settledLayouts[this.variant] ??= spikeBlades();
    } else {
      this.blades = spikeBlades();
    }
  }

  draw(ctx) {
    const grow = Math.min(1, this.age / 0.1) * (this.hs ?? 1), sink = Math.min(1, (this.life - this.age) / (this.sinkFor ?? this.life * 0.3));
    const style = Object.hasOwn(SPIKE_COLORS, this.style) ? this.style : 'stone';
    if (this.variant !== undefined && grow === 1 && sink === 1) {
      // Cache the fully grown shapes. Rising and sinking still use the same animated paths.
      const scale = 2, key = `${style}/${this.variant}`;
      let sprite = settledSpikes.get(key);
      if (!sprite) {
        sprite = document.createElement('canvas');
        sprite.width = SPIKE_ORIGIN_X * 2 * scale;
        sprite.height = (SPIKE_ORIGIN_Y + 6) * scale;
        const paint = sprite.getContext('2d');
        paint.scale(scale, scale);
        this.drawBlades(paint, SPIKE_ORIGIN_X, SPIKE_ORIGIN_Y, 1, style);
        settledSpikes.set(key, sprite);
      }
      ctx.drawImage(sprite, this.x - SPIKE_ORIGIN_X, this.y - SPIKE_ORIGIN_Y, sprite.width / scale, sprite.height / scale);
      return;
    }
    this.drawBlades(ctx, this.x, this.y, grow * sink, style);
  }

  drawBlades(ctx, x, y, height, style) {
    const [fill, edge, ridge] = SPIKE_COLORS[style];
    ctx.lineWidth = 1;
    for (const b of this.blades) {
      const h = b.h * height, bx = x + b.dx, by = y + b.dy, tx = bx + b.lean * h, ty = by - h;
      ctx.beginPath();
      ctx.moveTo(bx - b.w, by);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + b.w, by);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = ridge;
      ctx.stroke();
    }
  }
}

// Which falling styles draw as a thrown shape: every shape except the rocks, which keep the grey boulder drawn below
// (Rock Slide, Rock Tomb).
export const fallsAsShape = style => style !== 'rock' && style !== 'boulder' && !!MISSILE_SHAPES[style];

// A meteor (draco) or boulder (rock) dropping from the sky onto (x, y), then calling onLand.
export class Falling extends Effect {
  constructor(x, y, dur, style, onLand, rgb = [255, 255, 255]) {
    super('air', dur);
    Object.assign(this, { x, y, style, onLand, rgb, h: 280, dx: ['draco', 'orb', 'raid-meteor'].includes(style) ? -70 : 0 });
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.life) return true;
    this.onLand();
    return false;
  }

  draw(ctx) {
    const k = Math.min(1, this.age / this.life), e = k * k;
    const x = this.x + this.dx * (1 - e), y = this.y - this.h * (1 - e);
    ctx.globalAlpha = 0.25 * k;
    ctx.fillStyle = '#1d2433';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, 4 + 8 * k, 2 + 3 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (this.style === 'orb' || this.style === 'star' || this.style === 'crystal') {
      const [R, G, B] = this.rgb;
      ctx.strokeStyle = `rgba(${R},${G},${B},0.5)`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - this.dx * 0.4, y - 50);
      ctx.stroke();
      const r = ctx.createRadialGradient(x, y, 0, x, y, 12);
      r.addColorStop(0, '#ffffff');
      r.addColorStop(0.45, `rgba(${R},${G},${B},0.9)`);
      r.addColorStop(1, `rgba(${R},${G},${B},0)`);
      ctx.fillStyle = r;
      ctx.fillRect(x - 12, y - 12, 24, 24);
      if (this.style !== 'orb') {
        ctx.fillStyle = this.style === 'star' ? '#fff6b0' : '#ffd8ec';
        ctx.beginPath();
        const n = this.style === 'star' ? 5 : 4;
        for (let i = 0; i < n * 2; i++) {
          const rr = i % 2 ? 2.5 : 6, a = (i / (n * 2)) * Math.PI * 2 + this.age * 6;
          if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else if (this.style === 'draco' || this.style === 'raid-meteor') {
      const large = this.style === 'raid-meteor', radius = large ? 20 : 12, tail = large ? 110 : 60;
      const g = ctx.createLinearGradient(x, y, x - this.dx * 0.5, y - tail);
      g.addColorStop(0, 'rgba(255,200,120,0.9)');
      g.addColorStop(1, 'rgba(160,80,255,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = large ? 17 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - this.dx * 0.5, y - tail);
      ctx.stroke();
      const r = ctx.createRadialGradient(x, y, 0, x, y, radius);
      r.addColorStop(0, '#fff4d0');
      r.addColorStop(0.5, 'rgba(255,140,60,0.9)');
      r.addColorStop(1, 'rgba(160,60,255,0)');
      ctx.fillStyle = r;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      if (large) {
        ctx.strokeStyle = '#fff2be'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - this.dx * .22, y - 48); ctx.stroke();
        ctx.fillStyle = '#58333b'; ctx.strokeStyle='#ffbd67';ctx.lineWidth=1.5;ctx.beginPath();
        for (let i = 0; i < 7; i++) {
          const a = i * Math.PI * 2 / 7 + this.age * 4, rr = i % 2 ? 6 : 9;
          if (i) ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          else ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fill();ctx.stroke();
        ctx.strokeStyle='#fff2bc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-6,y-2);ctx.lineTo(x,y+2);ctx.lineTo(x+4,y-4);ctx.stroke();
      }
    } else if (fallsAsShape(this.style)) {
      // Any thrown shape can also fall from the sky (an apple, arrows, a giant flame…), pointing down.
      const [R, G, B] = this.rgb;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(this.scale ?? 1.3, this.scale ?? 1.3);
      if (!UPRIGHT.has(this.style)) ctx.rotate(Math.PI / 2 + (this.dx ? -0.25 : 0));
      MISSILE_SHAPES[this.style](ctx, R, G, B, this.age);
      ctx.restore();
    } else {
      ctx.fillStyle = '#7a7266';
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b4ab9c';
      ctx.beginPath();
      ctx.ellipse(x - 2, y - 2, 3.5, 2.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3e3a34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 6, 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

// A projectile flying from (x0, y0) to (x1, y1), drawn at height z, calling onArrive when it lands.
export class Missile extends Effect {
  constructor(x0, y0, x1, y1, z, dur, style, onArrive, rgb = [255, 255, 255], scale = 1) {
    super('air', dur);
    Object.assign(this, { x0, y0, x1, y1, z, style, onArrive, rgb, scale });
    this.isProjectile = true; // frozen during cutscenes like real projectiles
  }

  update(dt) {
    this.age += dt;
    // A live missile is flown by a real projectile (move-sequence.js, or a Shot dressed in moves.js), which ends it on impact.
    if (this.live) return !this.dead && !this.live.dead;
    if (this.age < this.life) return true;
    this.onArrive();
    return false;
  }

  draw(ctx) {
    if (this.hidden) return;
    const L = this.live, k = L ? 1 : Math.min(1, this.age / this.life);
    // Where it is and which way it flies (a live missile: its projectile's position and heading).
    const fx = L ? Math.cos(L.angle) * 200 : this.x1 - this.x0, fy = L ? Math.sin(L.angle) * 200 : this.y1 - this.y0;
    let x = L ? L.x : this.x0 + (this.x1 - this.x0) * k, y = L ? (this.flat ? L.y - 3 : L.y - L.z) : this.y0 + (this.y1 - this.y0) * k - this.z;
    // `arc`: drawn swinging out to one side of its true path and back (a boomerang), the hit still on the path.
    if (L && this.arc) { const w = Math.sin(Math.min(1, L.traveled / (L.span || 1)) * Math.PI) * this.arc; x += -Math.sin(L.angle) * w; y += Math.cos(L.angle) * w * 0.7; }
    const [R, G, B] = this.rgb;
    if (this.style === 'shadow') {
      // Wisps of shadow trailing behind, shrinking and fading.
      for (let j = 4; j >= 1; j--) {
        const kk = k - j * 0.07;
        if (kk < 0 && !L) continue;
        const wx = x - fx * j * 0.07 + Math.sin(this.age * 20 + j) * 2, wy = y - fy * j * 0.07;
        ctx.globalAlpha = 0.45 - j * 0.08;
        ctx.fillStyle = j % 2 ? '#7a48b8' : '#3a2050';
        ctx.beginPath(); ctx.arc(wx, wy, (7 - j) * this.scale * 0.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = `rgba(${R},${G},${B},0.45)`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - fx * 0.12, y - fy * 0.12);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.scale, this.scale);
    if (this.style === 'shuriken') {
      ctx.rotate(this.age * 20);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 3 : 9, a = (i / 8) * Math.PI * 2;
        if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.moveTo(r, 0);
      }
      ctx.closePath();
      ctx.fillStyle = '#9fd8ff';
      ctx.fill();
      ctx.strokeStyle = '#2a6ac8';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (MISSILE_SHAPES[this.style]) {
      // Shaped projectiles point along their flight (notes, coins and gifts stay upright).
      if (!UPRIGHT.has(this.style)) ctx.rotate(Math.atan2(fy, fx));
      MISSILE_SHAPES[this.style](ctx, R, G, B, this.age);
    } else {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 13);
      g.addColorStop(0, `rgba(${R},${G},${B},0.95)`);
      g.addColorStop(1, `rgba(${R},${G},${B},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-13, -13, 26, 26);
      ctx.fillStyle = this.style === 'ghost' ? '#24122e' : '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Projectile shapes for move sequences (move-sequence.js): an ice crystal, a boulder, a seed, a sludge bomb, a
// fireball.
export const MISSILE_SHAPES = {
  // Dragon Darts launches a pair of Dreepy from Dragapult's head.
  dreepyDart(ctx) {
    ctx.beginPath();
    ctx.moveTo(-17, 4); ctx.quadraticCurveTo(-6, -2, -5, 1);
    ctx.lineTo(-1, -3); ctx.lineTo(-1, -9); ctx.lineTo(6, -5); ctx.lineTo(12, -6);
    ctx.lineTo(15, -2); ctx.lineTo(12, 2); ctx.lineTo(7, 3); ctx.lineTo(1, 8);
    ctx.lineTo(0, 4); ctx.quadraticCurveTo(-10, 7, -17, 4);
    ctx.fillStyle = '#77bfa8'; ctx.strokeStyle = '#354d60'; ctx.lineWidth = 1.25;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5df93'; ctx.fillRect(7, -3, 3, 2);
  },
  spiritArrow(ctx) {
    ctx.strokeStyle = '#d2aaf8'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0);
    ctx.moveTo(-13, -4); ctx.lineTo(-7, 0); ctx.lineTo(-13, 4);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(7, -4); ctx.lineTo(7, 4); ctx.closePath();
    ctx.fillStyle = '#fff2dc'; ctx.fill();
  },
  crystal(ctx, R, G, B) {
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(0, 4); ctx.lineTo(-8, 0); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -1, 6, 2);
  },
  needle(ctx, R, G, B) {
    ctx.fillStyle = '#586424';
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-7, -3); ctx.lineTo(-10, 0); ctx.lineTo(-7, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -1.5); ctx.lineTo(-8, 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fcffdc'; ctx.fillRect(-3, -0.9, 10, 1);
  },
  scale(ctx, R, G, B, t) {
    ctx.scale(1, 0.73 + 0.24 * Math.cos(t * 21));
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.strokeStyle = '#503477';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(1, -9, -7, -5); ctx.lineTo(-10, 0);
    ctx.lineTo(-7, 5); ctx.quadraticCurveTo(1, 9, 10, 0); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#eee1ff';
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(2, -4, 7, 0); ctx.stroke();
  },
  boulder(ctx, R, G, B, t) {
    ctx.rotate(t * 8);
    ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.5;
    ctx.beginPath(); [[7, 0], [3, 6], [-5, 5], [-7, -1], [-2, -6], [5, -5]].forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); ctx.fill(); ctx.stroke();
  },
  seed(ctx, R, G, B) {
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0ffc0'; ctx.fillRect(1, -1.5, 3, 1.5);
  },
  bomb(ctx, R, G, B) {
    ctx.fillStyle = `rgb(${R >> 1},${G >> 1},${B >> 1})`;
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.beginPath(); ctx.arc(-2, -2, 4, 0, Math.PI * 2); ctx.fill();
  },
  // A sphere of focused chi: blue glow, swirling streaks, a white-hot core.
  aura(ctx, R, G, B, t) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 12);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(140,190,255,0.85)');
    g.addColorStop(1, 'rgba(60,110,230,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#dff0ff';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const a = t * 10 + (i / 3) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(0, 0, 8.5, a, a + 1.4); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  },
  // Energy Ball: a bright green core wrapped in orbiting wisps.
  energy(ctx, R, G, B, t) {
    ctx.fillStyle = `rgba(${R},${G},${B},0.3)`;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6cbf36';
    ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d2ff93'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = '#a4ef66';
    ctx.beginPath(); ctx.arc(1, -1, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#efffd1';
    ctx.beginPath(); ctx.arc(1, -1, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c4ff82';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 2; i++) {
      const a = t * 13 + i * Math.PI;
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, a, 0, 2.2); ctx.stroke();
    }
  },
  // A ball of shadow: a flickering, ragged violet aura around a dark core with a pale rim.
  shadow(ctx, R, G, B, t) {
    ctx.fillStyle = 'rgba(122,72,184,0.6)';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 5, r = 9 + Math.sin(t * 28 + i * 1.7) * 2.2;
      if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#21122e';
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a0ff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ead2ff';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 8.5, t * -12, t * -12 + 1.45); ctx.stroke();
    ctx.strokeStyle = '#a96de8';
    ctx.beginPath(); ctx.arc(-1, 0, 3.2, t * 10, t * 10 + 2.1); ctx.stroke();
  },
  flame(ctx, R, G, B, t) {
    const f = 1 + Math.sin(t * 40) * 0.15;
    ctx.fillStyle = `rgba(${R},${G},${B},0.9)`;
    ctx.beginPath(); ctx.moveTo(10 * f, 0); ctx.quadraticCurveTo(0, 8, -10, 0); ctx.quadraticCurveTo(0, -8, 10 * f, 0); ctx.fill();
    ctx.fillStyle = '#fff0a0'; ctx.beginPath(); ctx.ellipse(2, 0, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  },

  // Thrown things for the moves that throw them (move audit, 29 Nov 2026), in the pixel style of the signature
  // ultimates: a dark outline round every shape so it reads on the snowy and sandy arenas too.
  bone(ctx, R, G, B, t) {
    ctx.rotate(t * 16);
    px(ctx, '#5a4a36', -8, -2, 16, 4); px(ctx, '#f3ecd9', -8, -1, 16, 2); px(ctx, '#cfc3a6', -8, 0, 16, 1);
    for (const sx of [-10, 7]) for (const sy of [-4, 1]) { px(ctx, '#5a4a36', sx, sy, 4, 4); px(ctx, '#f3ecd9', sx + 1, sy + 1, 2, 2); }
  },
  coin(ctx, R, G, B, t) {
    const w = Math.max(1, Math.round(Math.abs(Math.cos(t * 12)) * 4));
    px(ctx, '#6a4a08', -w - 1, -5, w * 2 + 2, 10); px(ctx, '#f2c21c', -w, -4, w * 2, 8); px(ctx, '#fff6b0', -w + 1, -3, Math.max(1, w - 1), 2);
  },
  ink(ctx) {
    ctx.fillStyle = '#120e1c'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.arc(-7, 0, 4, 0, Math.PI * 2); ctx.fill();
    px(ctx, '#3a3156', -3, -4, 3, 2);
  },
  note(ctx, R, G, B, t) {
    const c = `rgb(${R},${G},${B})`, y = Math.round(Math.sin(t * 14) * 2);
    px(ctx, '#1b1b2a', -3, y - 1, 6, 5); px(ctx, c, -2, y, 4, 3);
    px(ctx, '#1b1b2a', 1, y - 10, 3, 11); px(ctx, c, 2, y - 9, 1, 9);
    px(ctx, '#1b1b2a', 2, y - 10, 5, 4); px(ctx, c, 3, y - 9, 3, 1); px(ctx, c, 5, y - 8, 1, 1);
  },
  barb(ctx) {
    px(ctx, '#2a1030', -7, -2, 14, 4); px(ctx, '#b060d0', -6, -1, 11, 2); px(ctx, '#f0d0ff', 5, -1, 2, 2);
    px(ctx, '#2a1030', -3, -4, 2, 2); px(ctx, '#2a1030', -3, 2, 2, 2);
  },
  petal(ctx, R, G, B, t) {
    ctx.rotate(Math.sin(t * 18) * 0.7);
    ctx.fillStyle = '#7a2a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.beginPath(); ctx.ellipse(0, 0, 5.6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    px(ctx, '#ffffff', 0, -1, 3, 1);
  },
  gift(ctx, R, G, B, t) {
    const y = Math.round(Math.sin(t * 10) * 1.5);
    px(ctx, '#2a1a3a', -7, y - 6, 14, 13); px(ctx, '#e8483a', -6, y - 5, 12, 11);
    px(ctx, '#ffe066', -1, y - 5, 2, 11); px(ctx, '#ffe066', -6, y - 1, 12, 2);
    px(ctx, '#2a1a3a', -5, y - 10, 4, 4); px(ctx, '#2a1a3a', 1, y - 10, 4, 4); px(ctx, '#ffe066', -4, y - 9, 2, 2); px(ctx, '#ffe066', 2, y - 9, 2, 2);
  },
  tatsugiri(ctx, R, G, B, t) {
    ctx.rotate(Math.sin(t * 9) * 0.3);
    px(ctx, '#2a1a1a', -7, -5, 14, 10); px(ctx, '#ff8a3a', -6, -4, 12, 8); px(ctx, '#fff0d0', -6, 0, 12, 3);
    px(ctx, '#2a1a1a', -10, -3, 3, 6); px(ctx, '#ff8a3a', -9, -2, 2, 4); px(ctx, '#1a1010', 3, -2, 2, 2);
  },
  combee(ctx, R, G, B, t) {
    const wing = Math.sin(t * 60) > 0 ? '#ffffff' : '#cfe8ff';
    for (const [ox, oy] of [[0, 0], [-9, -6], [-8, 7]]) {
      px(ctx, wing, ox - 5, oy - 5, 3, 2); px(ctx, wing, ox + 3, oy - 5, 3, 2);
      for (const [dx, dy] of [[-3, -1], [1, -1], [-1, 2]]) { px(ctx, '#5a3a10', ox + dx - 1, oy + dy - 1, 4, 4); px(ctx, '#f6c21c', ox + dx, oy + dy, 2, 2); }
    }
  },
};
export const UPRIGHT = new Set(['note', 'coin', 'gift']);
// One pixel-art block (the thrown things above).
function px(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

// A wall of water sweeping across the whole arena from y0 to y1.
export class TidalWave extends Effect {
  constructor(y0, y1, dur, rgb = [70, 140, 230], foam = false, theme = null) {
    super('air', dur);
    Object.assign(this, { y0, y1, rgb: rgb.join(','), foam, theme });
  }

  get y() {
    return this.y0 + (this.y1 - this.y0) * Math.min(1, this.age / this.life);
  }

  draw(ctx) {
    const y = this.y, dir = Math.sign(this.y1 - this.y0) || 1, t = this.age / this.life;
    if (this.foam) {
      const fade=Math.min(1,t*10,(1-t)*7),crest=x=>y-dir*(12+Math.sin(x*.045+this.age*9)*9+Math.sin(x*.14-this.age*13)*3);
      ctx.save();ctx.globalAlpha=fade;
      const body=ctx.createLinearGradient(0,y,0,y-dir*95);
      body.addColorStop(0,this.theme?'rgba(227,185,255,.95)':'rgba(184,237,255,.95)');body.addColorStop(.2,`rgba(${this.rgb},.85)`);body.addColorStop(.65,this.theme?'rgba(89,27,143,.5)':'rgba(27,95,163,.5)');body.addColorStop(1,'rgba(25,70,145,0)');
      ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(0,y-dir*95);ctx.lineTo(360,y-dir*95);
      for(let x=360;x>=0;x-=6)ctx.lineTo(x,crest(x));ctx.closePath();ctx.fill();
      // A rolling lip with a shaded underside, a bright ridge and fragmented foam.
      for(const [width,color,offset] of [[10,this.theme?'#662d92':'#247eae',3],[6,this.theme?.color??'#84d6ed',0]]){
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();
        for(let x=0;x<=360;x+=6){const cy=crest(x)+dir*offset;if(x)ctx.lineTo(x,cy);else ctx.moveTo(x,cy);}ctx.stroke();
      }
      const step=quality().particles>500?18:36;
      for(let x=0;x<360;x+=step){
        const cy=crest(x),phase=(this.age*2.5+x*.013)%1,lift=Math.sin(phase*Math.PI)*28;
        ctx.globalAlpha=fade*(1-phase)*.8;ctx.fillStyle=this.theme?.core??'#e7faff';
        ctx.fillRect(x+phase*8,cy-dir*(9+lift),2,4);
        ctx.globalAlpha=fade*.95;ctx.strokeStyle=this.theme?.core??'#f1fcff';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.moveTo(x,cy-dir*2);ctx.quadraticCurveTo(x+5,crest(x+5)-dir*6,x+9+Math.sin(x)*3,crest(x+9)-dir*2);ctx.stroke();
        ctx.globalAlpha=fade*.45;ctx.strokeStyle=this.theme?.mist??'#b6e9f6';ctx.lineWidth=1;
        const eddy=10+Math.sin(x*.37)**2*25;
        ctx.beginPath();ctx.moveTo(x+2,cy-dir*eddy);ctx.quadraticCurveTo(x+8,cy-dir*(eddy+5),x+13,cy-dir*eddy);ctx.stroke();
      }
      ctx.restore();return;
    }
    ctx.globalAlpha = t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
    const g = ctx.createLinearGradient(0, y, 0, y - dir * 70);
    g.addColorStop(0, `rgba(${this.rgb},0.85)`);
    g.addColorStop(1, `rgba(${this.rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, Math.min(y, y - dir * 70), 360, 70);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= 360; x += 8) {
      const wy = y - dir * (6 + Math.sin(x * 0.08 + this.age * 18) * 4);
      if (x) ctx.lineTo(x, wy);
      else ctx.moveTo(x, wy);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

// Gardevoir's moon hanging in the sky above the arena.
export class Moon extends Effect {
  constructor(x, y, life) {
    super('air', life);
    Object.assign(this, { x, y });
  }

  draw(ctx) {
    const t = this.age / this.life, grow = Math.min(1, this.age / 0.35), a = t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
    const r = 26 * grow;
    const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 2.4);
    g.addColorStop(0, `rgba(255,190,225,${0.8 * a})`);
    g.addColorStop(1, 'rgba(255,150,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(this.x - r * 2.4, this.y - r * 2.4, r * 4.8, r * 4.8);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff4fa';
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,170,205,0.6)';
    for (const [dx, dy, cr] of [[-8, -6, 5], [7, 4, 6], [-3, 10, 3]]) {
      ctx.beginPath();
      ctx.arc(this.x + dx * grow, this.y + dy * grow, cr * grow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// Psychic tether: a wavy, sparkling line of light from one Pokémon to the one it's holding.
export class Tether extends Effect {
  constructor(a, b, life, rgb = [230, 150, 255]) {
    super('air', life);
    Object.assign(this, { a, b, rgb });
  }

  draw(ctx) {
    const { a, b } = this, t = this.age / this.life;
    const fade = Math.min(1, this.age / 0.1) * (t > 0.85 ? (1 - t) / 0.15 : 1);
    const x0 = a.x, y0 = a.y - a.bodyZ, x1 = b.x, y1 = b.y - b.bodyZ;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const [R, G, B] = this.rgb;
    const at = k => {
      const w = Math.sin(k * 10 - this.age * 16) * 4 * Math.sin(Math.PI * k);
      return [x0 + dx * k + nx * w, y0 + dy * k + ny * w];
    };
    for (let s = 0; s <= len; s += 3.5) {
      const [x, y] = at(s / len), tw = 0.5 + 0.5 * Math.sin(s * 0.8 + this.age * 22);
      ctx.fillStyle = tw > 0.85 ? `rgba(255,255,255,${fade})` : `rgba(${R},${G},${B},${fade * (0.45 + 0.5 * tw)})`;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    // Sparkles travelling along the line toward the held Pokémon.
    ctx.strokeStyle = `rgba(255,255,255,${fade})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const [x, y] = at((this.age * 1.6 + i / 3) % 1), r = 3;
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x, y + r);
      ctx.stroke();
    }
  }
}

// A boulder torn out of the ground by telekinesis: rises, hangs in the air, then flies at a target.
export class FloatingRock extends Effect {
  constructor(x, y, size) {
    super('air', 99);
    this.isProjectile = true; // frozen during cutscenes
    const verts = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, r = size * rand(0.75, 1.1);
      verts.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]);
    }
    Object.assign(this, { x, y, z: 0, size, verts, hover: rand(26, 44), seed: rand(0, 6), fly: null });
  }

  throwAt(target, dur, onHit) {
    this.fly = { target, t: 0, dur, x: this.x, y: this.y, z: this.z, onHit };
  }

  update(dt) {
    this.age += dt;
    if (this.dead) return false;
    const f = this.fly;
    if (!f) {
      this.z = Math.min(this.hover, this.z + dt * 110);
      return true;
    }
    f.t += dt;
    const k = Math.min(1, f.t / f.dur), tg = f.target;
    this.x = f.x + (tg.x - f.x) * k;
    this.y = f.y + (tg.y - f.y) * k;
    this.z = f.z + (tg.bodyZ - f.z) * k;
    if (k < 1) return true;
    f.onHit();
    return false;
  }

  draw(ctx) {
    const s = this.size, bob = this.fly ? 0 : Math.sin(this.age * 3 + this.seed) * 2;
    ctx.fillStyle = `rgba(0,0,0,${0.3 * Math.max(0.3, 1 - this.z / 120)})`;
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, s * 0.9, s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    const cx = this.x, cy = this.y - this.z - s * 0.4 + bob;
    ctx.beginPath();
    this.verts.forEach(([vx, vy], i) => (i ? ctx.lineTo(cx + vx, cy + vy) : ctx.moveTo(cx + vx, cy + vy)));
    ctx.closePath();
    ctx.fillStyle = '#8c7a66';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,220,0.35)';
    ctx.fillRect(cx - s * 0.4, cy - s * 0.45, s * 0.5, s * 0.25);
  }
}

// A translucent psychic sphere that swells out from (x, y) over the whole arena.
export class PsyDome extends Effect {
  constructor(x, y, r1, life, rgb = [170, 90, 255]) {
    super('air', life);
    Object.assign(this, { x, y, r1, rgb: rgb.join(',') });
  }

  draw(ctx) {
    const t = this.age / this.life, g0 = Math.min(1, t / 0.55), r = this.r1 * (1 - (1 - g0) * (1 - g0));
    const a = t > 0.55 ? 1 - (t - 0.55) / 0.45 : 1;
    if (r < 1) return;
    const g = ctx.createRadialGradient(this.x, this.y - r * 0.25, r * 0.05, this.x, this.y, r);
    g.addColorStop(0, `rgba(255,200,255,${0.06 * a})`);
    g.addColorStop(0.75, `rgba(${this.rgb},${0.22 * a})`);
    g.addColorStop(1, `rgba(245,210,255,${0.55 * a})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,235,255,${0.85 * a})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

// An ability taking effect: a hexagonal ring of the ability's colour opens around the Pokémon while
// motes rise through it, following the Pokémon as it moves.
export class AbilityFlare extends Effect {
  constructor(mon, color) {
    super('air', 0.75);
    this.mon = mon;
    this.color = color;
    this.motes = Array.from({ length: quality().particles > 500 ? 10 : 5 }, (_, i) => ({ a: (i / 10) * Math.PI * 2 + rand(0, 0.5), d: rand(0.5, 1), v: rand(30, 55), s: rand(1.5, 2.5) }));
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life, e = 1 - (1 - t) ** 3;
    const r = (m.radius + 6) + 10 * e, y = m.y - m.bodyZ;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2.5 * (1 - t) + 0.5;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.8;
      ctx[i ? 'lineTo' : 'moveTo'](m.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55);
    }
    ctx.stroke();
    ctx.fillStyle = this.color;
    for (const p of this.motes) {
      const px = m.x + Math.cos(p.a) * m.radius * p.d, py = m.y - p.v * this.age * 1.4 - m.bodyZ * 0.4 + Math.sin(p.a) * 4;
      ctx.fillRect(px - p.s / 2, py - p.s / 2, p.s, p.s);
    }
    ctx.restore();
  }
}

// Stat changes the way the main series shows them: chevrons streaming up through the Pokémon for a
// rise, down for a fall, tinted by the stat.
const STAT_TINT = { atk: '#ff7a4a', def: '#4aa8ff', spd: '#ff6ad0' };
export class StatArrows extends Effect {
  constructor(mon, stat, up) {
    super('top', 0.8);
    Object.assign(this, { mon, up, color: up ? STAT_TINT[stat] ?? '#ffd84a' : '#7a8cff' });
    this.rows = Array.from({ length: 6 }, (_, i) => ({ x: rand(-1, 1), off: i / 6 }));
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life, h = m.headZ + 10;
    ctx.save();
    ctx.globalAlpha = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    for (const r of this.rows) {
      const k = (r.off + t * 1.4) % 1, z = this.up ? k * h : (1 - k) * h, x = m.x + r.x * m.radius, y = m.y - z, w = 4, d = this.up ? -3 : 3;
      ctx.beginPath();
      ctx.moveTo(x - w, y - d);
      ctx.lineTo(x, y);
      ctx.lineTo(x + w, y - d);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// An attack passing harmlessly by (Levitate, Soundproof, Bulletproof…): a ripple across the Pokémon.
export class Ripple extends Effect {
  constructor(mon, color = '#bff3ff') {
    super('air', 0.45);
    Object.assign(this, { mon, color });
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const r = m.radius * (0.8 + t * 1.2 + i * 0.35);
      ctx.beginPath();
      ctx.ellipse(m.x, m.y - m.bodyZ, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Intimidate: two red eyes flash over the user and a shock line runs to the foe.
export class Glare extends Effect {
  constructor(from, to) {
    super('top', 0.7);
    Object.assign(this, { from, to });
  }

  draw(ctx) {
    const a = this.from, b = this.to, t = this.age / this.life, k = Math.min(1, t / 0.2);
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
    ctx.fillStyle = '#ff3a3a';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(a.x + s * 4, a.y - a.headZ - 2, 3.5 * k, 1.4 * k, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (t > 0.15) {
      const p = Math.min(1, (t - 0.15) / 0.25);
      ctx.strokeStyle = 'rgba(255,80,80,0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - a.headZ);
      ctx.lineTo(a.x + (b.x - a.x) * p, a.y - a.headZ + (b.y - b.headZ - a.y + a.headZ) * p);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Terastallization: crystal shards burst out of the Pokémon and a prism hexagon flashes over it.
export class TeraBurst extends Effect {
  constructor(mon, c1, c2) {
    super('air', 0.9);
    Object.assign(this, { mon, c1, c2 });
    this.shards = Array.from({ length: quality().particles > 500 ? 14 : 8 }, () => ({ a: rand(0, Math.PI * 2), v: rand(60, 120), s: rand(2.5, 5), spin: rand(-6, 6) }));
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life, y = m.y - m.bodyZ;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    for (const p of this.shards) {
      const d = p.v * this.age, x = m.x + Math.cos(p.a) * d, sy = y + Math.sin(p.a) * d * 0.6 - 30 * this.age;
      ctx.save();
      ctx.translate(x, sy);
      ctx.rotate(p.spin * this.age);
      ctx.fillStyle = Math.random() < 0.5 ? this.c1 : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.lineTo(p.s * 0.6, 0);
      ctx.lineTo(0, p.s);
      ctx.lineTo(-p.s * 0.6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const r = m.radius + 8 + 26 * t;
    ctx.strokeStyle = this.c2 ?? this.c1;
    ctx.lineWidth = 3 * (1 - t) + 0.5;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) ctx[i ? 'lineTo' : 'moveTo'](m.x + Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r * 0.6);
    ctx.stroke();
    ctx.restore();
  }
}

// Quick chat: a pixel speech bubble over a trainer.
export class SpeechBubble extends Effect {
  constructor(trainer, text) {
    super('top', 2.6);
    Object.assign(this, { trainer, text });
  }

  draw(ctx) {
    const t = this.age / this.life, tr = this.trainer, pop = Math.min(1, this.age / 0.12);
    ctx.save();
    ctx.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1;
    ctx.font = '700 8px "Pixelify Sans"';
    const w = Math.ceil(ctx.measureText(this.text).width) + 12, h = 14;
    const x = Math.max(4, Math.min(356 - w, tr.x - w / 2)), y = tr.y - 46 - 6 * (1 - pop);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1a1a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect?.(x, y, w, h, 4) ?? ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tr.x - 3, y + h);
    ctx.lineTo(tr.x, y + h + 5);
    ctx.lineTo(tr.x + 3, y + h);
    ctx.fill();
    outlinedText(ctx, this.text, x + w / 2, y + 10, { size: 8, color: '#1a1a2a', align: 'center', lw: 0 });
    ctx.restore();
  }
}

// A projectile forming before it is thrown: the same shape as the missile, growing from nothing at (x, y, z).
export class ChargeOrb extends Effect {
  constructor(x, y, z, life, style, rgb = [255, 255, 255], scale = 1) {
    super('air', life);
    Object.assign(this, { x, y, z, style, rgb, scale });
  }

  draw(ctx) {
    const k = Math.min(1, this.age / this.life), s = this.scale * Math.sqrt(k), [R, G, B] = this.rgb;
    if (s < 0.05) return;
    ctx.save();
    ctx.translate(this.x, this.y - this.z);
    ctx.scale(s, s);
    if (MISSILE_SHAPES[this.style]) MISSILE_SHAPES[this.style](ctx, R, G, B, this.age);
    else {
      ctx.fillStyle = `rgba(${R},${G},${B},0.9)`;
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// A held item knocked out of a Pokémon's grasp: it spins away in an arc, bounces once and fades.
export class ItemFly extends Effect {
  constructor(x, y, z, dir) {
    super('air', 0.9);
    Object.assign(this, { x0: x, y0: y, z0: z, dir });
  }

  draw(ctx) {
    const t = this.age, k = t / this.life, dist = 70 * k;
    // One big arc, then a small bounce.
    const h = t < 0.55 ? this.z0 + 50 * Math.sin((t / 0.55) * Math.PI) - this.z0 * (t / 0.55) : 12 * Math.sin(((t - 0.55) / 0.35) * Math.PI);
    const x = this.x0 + this.dir * dist, y = this.y0 + 6 * k, a = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = 0.3 * a;
    ctx.fillStyle = '#1d2433';
    ctx.beginPath(); ctx.ellipse(x, y, 4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a;
    ctx.translate(x, y - Math.max(0, h));
    ctx.rotate(t * 14 * this.dir);
    ctx.fillStyle = '#ffd84a';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.fillStyle = '#fff6c0';
    ctx.fillRect(-2, -2, 2, 2);
    ctx.strokeStyle = '#8a5a10';
    ctx.lineWidth = 1;
    ctx.strokeRect(-3, -3, 6, 6);
    ctx.restore();
  }
}

// Swords Dance: four swords circle the user, closing in and spinning faster, then fade.
export class OrbitBlades extends Effect {
  constructor(mon, life = 0.65) {
    super('air', life);
    this.mon = mon;
  }

  draw(ctx) {
    const m = this.mon, t = this.age / this.life, r = 30 - 14 * t, spin = this.age * (6 + 10 * t), a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : Math.min(1, this.age / 0.08);
    ctx.save();
    ctx.globalAlpha = a;
    for (let i = 0; i < 4; i++) {
      const ang = spin + (i / 4) * Math.PI * 2, x = m.x + Math.cos(ang) * r, y = m.y - m.bodyZ + Math.sin(ang) * r * 0.55;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang + Math.PI / 2);
      // Blade, edge highlight, guard and hilt.
      ctx.fillStyle = '#dfe7f2';
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(2, -2); ctx.lineTo(-2, -2); ctx.closePath(); ctx.fill();
      ctx.fillRect(-2, -2, 4, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-0.5, -9, 1, 13);
      ctx.fillStyle = '#c8a040';
      ctx.fillRect(-4, 5, 8, 2);
      ctx.fillStyle = '#6a4a20';
      ctx.fillRect(-1, 7, 2, 4);
      ctx.restore();
    }
    ctx.restore();
  }
}
