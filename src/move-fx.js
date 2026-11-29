// Effects for the regular-move audit (29 Nov 2026): each regular move should look like its official description.
// Everything is visual only and drawn in the game's pixel style, with a dark outline so it reads on the snowy and
// sandy arenas. Used by the sequence steps in move-sequence.js (icons, wall, coil, web, gale, petals, portal,
// emerge, ringWave, breath, lines).
import { Effect, rand } from './effects.js';

const TAU = Math.PI * 2;
const px = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const OUT = '#1b1b2a';

// ── Pixel icons (hearts, notes, Zzz, anger marks, eyes, tears…) ─────────────────────────────────────────────
// Each is drawn centred on (0, 0) about 10 px across; `c` is the main colour.
export const ICONS = {
  heart(ctx, c) {
    for (const [x, y, w] of [[-4, -3, 3], [1, -3, 3], [-5, -2, 10], [-5, -1, 10], [-4, 0, 8], [-3, 1, 6], [-2, 2, 4], [-1, 3, 2]]) px(ctx, OUT, x - 1, y - 1, w + 2, 3);
    for (const [x, y, w] of [[-4, -3, 3], [1, -3, 3], [-5, -2, 10], [-5, -1, 10], [-4, 0, 8], [-3, 1, 6], [-2, 2, 4], [-1, 3, 2]]) px(ctx, c ?? '#ff5a8a', x, y, w, 1);
    px(ctx, '#ffffff', -3, -2, 2, 1);
  },
  note(ctx, c) {
    px(ctx, OUT, -4, 1, 6, 5); px(ctx, c ?? '#ffe066', -3, 2, 4, 3);
    px(ctx, OUT, 0, -8, 3, 11); px(ctx, c ?? '#ffe066', 1, -7, 1, 9);
    px(ctx, OUT, 1, -8, 6, 4); px(ctx, c ?? '#ffe066', 2, -7, 4, 1); px(ctx, c ?? '#ffe066', 5, -6, 1, 1);
  },
  zzz(ctx, c) {
    const z = (x, y, s) => { px(ctx, OUT, x - 1, y - 1, s + 2, s + 2); px(ctx, c ?? '#ffffff', x, y, s, 1); for (let i = 1; i < s - 1; i++) px(ctx, c ?? '#ffffff', x + s - 1 - i, y + i, 1, 1); px(ctx, c ?? '#ffffff', x, y + s - 1, s, 1); };
    z(-6, 1, 5); z(0, -5, 6);
  },
  anger(ctx, c) {
    const col = c ?? '#ff4a3a';
    for (const [x, y, w, h] of [[-5, -5, 3, 1], [-5, -4, 1, 2], [2, -5, 3, 1], [4, -4, 1, 2], [-5, 3, 1, 2], [-5, 4, 3, 1], [4, 3, 1, 2], [2, 4, 3, 1]]) { px(ctx, OUT, x - 1, y - 1, w + 2, h + 2); }
    for (const [x, y, w, h] of [[-5, -5, 3, 1], [-5, -4, 1, 2], [2, -5, 3, 1], [4, -4, 1, 2], [-5, 3, 1, 2], [-5, 4, 3, 1], [4, 3, 1, 2], [2, 4, 3, 1]]) px(ctx, col, x, y, w, h);
  },
  eye(ctx, c) {
    px(ctx, OUT, -6, -3, 12, 7); px(ctx, '#ffffff', -5, -2, 10, 5); px(ctx, c ?? '#d8303a', -2, -2, 4, 5); px(ctx, OUT, -1, -1, 2, 3);
    px(ctx, OUT, -6, -5, 12, 1);
  },
  tear(ctx, c) { px(ctx, OUT, -2, -5, 4, 1); px(ctx, OUT, -3, -4, 6, 9); px(ctx, c ?? '#6ac8ff', -2, -3, 4, 7); px(ctx, c ?? '#6ac8ff', -1, -4, 2, 1); px(ctx, '#ffffff', -1, -1, 1, 2); },
  question(ctx, c) {
    const col = c ?? '#ffffff';
    for (const [x, y, w, h] of [[-2, -6, 5, 1], [2, -5, 1, 3], [0, -2, 2, 1], [0, -1, 1, 2], [0, 3, 1, 1]]) px(ctx, OUT, x - 1, y - 1, w + 2, h + 2);
    for (const [x, y, w, h] of [[-2, -6, 5, 1], [2, -5, 1, 3], [0, -2, 2, 1], [0, -1, 1, 2], [0, 3, 1, 1]]) px(ctx, col, x, y, w, h);
  },
  exclaim(ctx, c) { px(ctx, OUT, -2, -7, 4, 9); px(ctx, OUT, -2, 3, 4, 4); px(ctx, c ?? '#ffe066', -1, -6, 2, 7); px(ctx, c ?? '#ffe066', -1, 4, 2, 2); },
  lock(ctx, c) { px(ctx, OUT, -3, -7, 7, 6); px(ctx, '#c8d0e0', -2, -6, 5, 1); px(ctx, '#c8d0e0', -2, -5, 1, 4); px(ctx, '#c8d0e0', 2, -5, 1, 4); px(ctx, OUT, -5, -2, 11, 9); px(ctx, c ?? '#ffd04a', -4, -1, 9, 7); px(ctx, OUT, 0, 1, 1, 3); },
  sparkle(ctx, c) { const col = c ?? '#ffffff'; px(ctx, OUT, -1, -6, 3, 13); px(ctx, OUT, -6, -1, 13, 3); px(ctx, col, 0, -5, 1, 11); px(ctx, col, -5, 0, 11, 1); px(ctx, col, -1, -1, 3, 3); },
  star(ctx, c) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, a = -Math.PI / 2 + (i / 10) * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = c ?? '#ffe066'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
  },
  bell(ctx, c) { px(ctx, OUT, -4, -6, 8, 10); px(ctx, OUT, -6, 2, 12, 3); px(ctx, c ?? '#ffd04a', -3, -5, 6, 8); px(ctx, c ?? '#ffd04a', -5, 3, 10, 1); px(ctx, OUT, -1, 5, 2, 2); px(ctx, '#fff6c0', -2, -4, 1, 4); },
  moon(ctx, c) { ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = c ?? '#fff2b0'; ctx.fill(); ctx.beginPath(); ctx.arc(3, -2, 5.5, 0, TAU); ctx.fillStyle = '#1b2244'; ctx.fill(); },
  sun(ctx, c) {
    const col = c ?? '#ffc83a';
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; px(ctx, OUT, Math.cos(a) * 9 - 1.5, Math.sin(a) * 9 - 1.5, 3, 3); px(ctx, col, Math.cos(a) * 9 - 0.5, Math.sin(a) * 9 - 0.5, 1, 1); }
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fillStyle = col; ctx.fill(); px(ctx, '#fff6c0', -2, -3, 2, 2);
  },
  swirl(ctx, c) { ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.45, r = 0.3 * i; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = c ?? '#ffe066'; ctx.lineWidth = 1.6; ctx.stroke(); },
  ghost(ctx, c) { const col = c ?? '#c8a8ff'; px(ctx, OUT, -5, -6, 10, 10); px(ctx, col, -4, -5, 8, 8); px(ctx, col, -4, 3, 2, 2); px(ctx, col, 2, 3, 2, 2); px(ctx, OUT, -2, -3, 1, 2); px(ctx, OUT, 1, -3, 1, 2); },
  berry(ctx, c) { ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 1, 4.5, 0, TAU); ctx.fillStyle = c ?? '#e8403a'; ctx.fill(); px(ctx, '#3f9a3a', -1, -6, 3, 3); px(ctx, '#ffd0c0', -2, -1, 2, 2); },
  gear(ctx, c) {
    const col = c ?? '#b9c2cc';
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; px(ctx, OUT, Math.cos(a) * 6 - 2, Math.sin(a) * 6 - 2, 4, 4); }
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fillStyle = col; ctx.fill();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; px(ctx, col, Math.cos(a) * 6 - 1, Math.sin(a) * 6 - 1, 2, 2); }
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  },
  bubble(ctx, c) { ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fillStyle = 'rgba(160,220,255,0.45)'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = c ?? '#bfeaff'; ctx.lineWidth = 1; ctx.stroke(); px(ctx, '#ffffff', -3, -3, 2, 2); },
  feather(ctx, c) { ctx.save(); ctx.rotate(-0.6); ctx.beginPath(); ctx.ellipse(0, 0, 3, 7, 0, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 2, 6, 0, 0, TAU); ctx.fillStyle = c ?? '#ffffff'; ctx.fill(); px(ctx, '#9aa8bc', 0, -6, 1, 12); ctx.restore(); },
  cotton(ctx, c) { for (const [x, y, r] of [[-3, 0, 4], [3, 0, 4], [0, -3, 4], [0, 2, 3.5]]) { ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.fillStyle = '#6a6a7a'; ctx.fill(); } for (const [x, y, r] of [[-3, 0, 4], [3, 0, 4], [0, -3, 4], [0, 2, 3.5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c ?? '#ffffff'; ctx.fill(); } },
  seed(ctx, c) { ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 3.2, 0.5, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 2.2, 0.5, 0, TAU); ctx.fillStyle = c ?? '#c8a050'; ctx.fill(); px(ctx, '#7ad050', 1, -4, 2, 2); },
  skull(ctx, c) { px(ctx, OUT, -5, -6, 10, 10); px(ctx, c ?? '#e8e8f0', -4, -5, 8, 7); px(ctx, c ?? '#e8e8f0', -3, 2, 6, 1); px(ctx, OUT, -3, -3, 2, 2); px(ctx, OUT, 1, -3, 2, 2); px(ctx, OUT, -1, 3, 1, 1); px(ctx, OUT, 1, 3, 1, 1); },
  whisper(ctx, c) { px(ctx, OUT, -8, -6, 16, 10); px(ctx, c ?? '#ffffff', -7, -5, 14, 8); px(ctx, OUT, -5, 4, 3, 3); for (const x of [-5, -1, 3]) px(ctx, OUT, x, -2, 2, 2); },
  reticle(ctx, c) { ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = c ?? '#ff4a3a'; ctx.lineWidth = 1.4; ctx.stroke(); for (const [x, y, w, h] of [[-1, -10, 2, 5], [-1, 5, 2, 5], [-10, -1, 5, 2], [5, -1, 5, 2]]) { px(ctx, OUT, x - 1, y - 1, w + 2, h + 2); px(ctx, c ?? '#ff4a3a', x, y, w, h); } },
  sweat(ctx, c) { px(ctx, OUT, -1, -5, 3, 1); px(ctx, OUT, -2, -4, 5, 8); px(ctx, c ?? '#bfeaff', -1, -3, 3, 6); px(ctx, '#ffffff', 0, -1, 1, 2); },
  hand(ctx, c) { px(ctx, OUT, -6, -4, 12, 9); px(ctx, c ?? '#f4e6d8', -5, -3, 10, 7); for (const x of [-5, -2, 1]) px(ctx, OUT, x + 2, -3, 1, 4); px(ctx, OUT, 5, -6, 3, 5); px(ctx, c ?? '#f4e6d8', 6, -5, 1, 3); },
  baton(ctx, c) { ctx.save(); ctx.rotate(0.7); px(ctx, OUT, -8, -2, 16, 4); px(ctx, c ?? '#ff8ad0', -7, -1, 14, 2); px(ctx, '#ffffff', -7, -1, 3, 1); ctx.restore(); },
  chili(ctx, c) { ctx.save(); ctx.rotate(0.5); ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.4, 0, 0, TAU); ctx.fillStyle = c ?? '#e8302a'; ctx.fill(); px(ctx, '#3f9a3a', -8, -1, 3, 2); ctx.restore(); },
  laugh(ctx, c) { ctx.font = 'bold 9px monospace'; ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.strokeText('ha', -6, 3); ctx.fillStyle = c ?? '#ffe066'; ctx.fillText('ha', -6, 3); },
};

// One icon drifting up from a point (or a mon's head, following it) and fading.
export class IconFloat extends Effect {
  constructor(at, kind, o = {}) {
    super('top', o.life ?? 0.9);
    Object.assign(this, { at, kind, c: o.color, ox: o.ox ?? 0, oz: o.z ?? 18, rise: o.rise ?? 22, drift: o.drift ?? 0, s: o.scale ?? 1, delay: o.delay ?? 0, bob: o.bob ?? 0 });
    this.age = -this.delay;
  }
  update(dt) { this.age += dt; return !this.dead && this.age < this.life; }
  draw(ctx) {
    if (this.age < 0) return;
    const t = this.age / this.life, a = t < 0.15 ? t / 0.15 : t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    const x = (this.at.x ?? 0) + this.ox + this.drift * t + Math.sin(this.age * 7) * this.bob, y = (this.at.y ?? 0) - this.oz - this.rise * t;
    const pop = t < 0.15 ? 0.6 + (t / 0.15) * 0.5 : 1.1 - Math.min(0.1, (t - 0.15));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(this.s * pop, this.s * pop);
    ICONS[this.kind]?.(ctx, this.c);
    ctx.restore();
  }
}

// ── A wall of light (Reflect, Light Screen, Aurora Veil, Quick Guard, King's Shield…) standing in front of `mon`,
// square to where it faces the foe: a translucent panel with a hex lattice and a dark rim.
export class Wall extends Effect {
  constructor(mon, foe, o = {}) {
    super('air', o.life ?? 0.9);
    const ang = Math.atan2((foe?.y ?? mon.y - 100) - mon.y, (foe?.x ?? mon.x) - mon.x), d = o.dist ?? mon.radius + 16;
    Object.assign(this, { cx: mon.x + Math.cos(ang) * d, cy: mon.y + Math.sin(ang) * d, ang, w: o.w ?? 34, h: o.h ?? 34, colors: o.colors ?? ['#2a4a8a', '#9fd8ff', '#ffffff'], cross: !!o.cross, hex: o.hex !== false });
  }
  draw(ctx) {
    const t = this.age / this.life, grow = Math.min(1, this.age / 0.15), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    const px0 = -Math.sin(this.ang), py0 = Math.cos(this.ang), hw = this.w * grow, h = this.h * grow;
    const [dark, main, light] = this.colors;
    const p = [[this.cx - px0 * hw, this.cy - py0 * hw], [this.cx + px0 * hw, this.cy + py0 * hw]];
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[1][0], p[1][1] - h); ctx.lineTo(p[0][0], p[0][1] - h); ctx.closePath();
    ctx.fillStyle = main; ctx.globalAlpha = a * 0.32; ctx.fill();
    ctx.globalAlpha = a;
    if (this.hex) {
      ctx.save(); ctx.clip();
      ctx.strokeStyle = light; ctx.globalAlpha = a * 0.55; ctx.lineWidth = 1;
      for (let j = 0; j < 5; j++) for (let i = -3; i <= 3; i++) {
        const u = i / 3.5 + (j % 2) * 0.14, cx = this.cx + px0 * hw * u, cy = this.cy + py0 * hw * u - h * (0.1 + j * 0.2);
        ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = (k / 6) * TAU; ctx.lineTo(cx + Math.cos(aa) * 4, cy + Math.sin(aa) * 4); } ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
    }
    if (this.cross) {
      ctx.lineWidth = 5; ctx.strokeStyle = dark; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1] - h); ctx.moveTo(p[1][0], p[1][1]); ctx.lineTo(p[0][0], p[0][1] - h); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = main; ctx.stroke();
    }
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[1][0], p[1][1] - h); ctx.lineTo(p[0][0], p[0][1] - h); ctx.closePath();
    ctx.strokeStyle = dark; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = light; ctx.lineWidth = 1.4; ctx.stroke();
    // A shine sweeping across.
    const s = (this.age * 1.6) % 1.4 - 0.2;
    if (s > 0 && s < 1) {
      const sx = p[0][0] + (p[1][0] - p[0][0]) * s, sy = p[0][1] + (p[1][1] - p[0][1]) * s;
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = a * 0.7; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy - 2); ctx.lineTo(sx + 6, sy - h + 2); ctx.stroke();
    }
    ctx.restore();
  }
}

// ── Coils squeezing a mon (Wrap, Bind, Clamp, Octolock, Wring Out): bands that tighten round its body.
export class Coil extends Effect {
  constructor(mon, o = {}) {
    super('air', o.life ?? 0.9);
    Object.assign(this, { mon, n: o.n ?? 3, colors: o.colors ?? ['#3a2a1a', '#c89a58', '#f0d8a0'], front: o.front !== false });
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, a = t > 0.8 ? 1 - (t - 0.8) / 0.2 : Math.min(1, this.age / 0.1);
    const squeeze = 1 - 0.35 * Math.min(1, this.age / 0.35) + Math.sin(this.age * 18) * 0.03 * (t < 0.8 ? 1 : 0);
    const [dark, main, light] = this.colors;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      const z = m.bodyZ * (0.35 + 0.5 * (i / Math.max(1, this.n - 1))), r = (m.radius + 10) * squeeze, cy = m.y - m.z - z;
      const sweep = Math.min(1, this.age / (0.2 + i * 0.08));
      for (const [w, c] of [[6, dark], [3.6, main], [1.2, light]]) {
        ctx.beginPath(); ctx.ellipse(m.x, cy, r, r * 0.38, -0.12, 0.05, 0.05 + Math.PI * sweep); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// ── A web or net laid over a spot (Electroweb, String Shot, Sticky Web, Silk Trap, Toxic Thread).
export class Web extends Effect {
  constructor(at, o = {}) {
    super(o.layer ?? 'air', o.life ?? 0.9);
    Object.assign(this, { at, r: o.r ?? 26, z: o.z ?? 14, colors: o.colors ?? ['#3a3a4a', '#ffffff'], spark: o.spark });
  }
  draw(ctx) {
    const t = this.age / this.life, g = Math.min(1, this.age / 0.18), a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    const x = this.at.x, y = this.at.y - (this.at.bodyZ ?? this.z), r = this.r * (0.4 + 0.6 * g);
    const [dark, main] = this.colors, N = 8;
    const pt = (k, rr) => [x + Math.cos((k / N) * TAU) * rr, y + Math.sin((k / N) * TAU) * rr * 0.7];
    ctx.save();
    ctx.globalAlpha = a;
    for (const [w, c] of [[3, dark], [1.2, main]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      for (let k = 0; k < N; k++) { ctx.moveTo(x, y); ctx.lineTo(...pt(k, r)); }
      for (const f of [0.35, 0.65, 1]) { ctx.moveTo(...pt(0, r * f)); for (let k = 1; k <= N; k++) ctx.lineTo(...pt(k, r * f * (k % 2 ? 0.92 : 1))); }
      ctx.stroke();
    }
    if (this.spark && Math.floor(this.age * 20) % 2) {
      ctx.strokeStyle = this.spark; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const [sx, sy] = pt(Math.floor(rand(0, N)), r * rand(0.3, 1)); ctx.moveTo(sx, sy); ctx.lineTo(sx + rand(-5, 5), sy + rand(-5, 5)); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ── Blizzard: a howling gale of driving snow from the user across the spot. Flakes are blown in a widening cone,
// wind streaks whip through it and a white-out swirls over the spot. `to` is the (live) spot.
export class SnowGale extends Effect {
  constructor(from, to, o = {}) {
    super('air', o.life ?? 1);
    Object.assign(this, { from: { x: from.x, y: from.y - (from.bodyZ ?? 10) * 0.6 }, to, spread: o.spread ?? 0.42, rate: o.rate ?? 150, flakes: [], streaks: [], emit: 0, streakT: 0, colors: o.colors ?? ['#2a4a6a', '#e8f6ff', '#ffffff'] });
  }
  update(dt) {
    this.age += dt;
    const blowing = this.age < this.life - 0.35;
    const dx = this.to.x - this.from.x, dy = this.to.y - 14 - this.from.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    if (blowing) {
      for (this.emit += this.rate * dt; this.emit >= 1; this.emit--) {
        const a = ang + rand(-this.spread, this.spread) * 0.6, sp = rand(300, 460);
        this.flakes.push({ x: this.from.x + rand(-6, 6), y: this.from.y + rand(-6, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (len + 60) / sp * rand(0.9, 1.25), age: 0, s: Math.random() < 0.4 ? 2 : 1, wob: rand(0, 6) });
      }
      if ((this.streakT -= dt) <= 0) {
        this.streakT = 0.03;
        const a = ang + rand(-this.spread, this.spread) * 0.5;
        this.streaks.push({ a, d0: rand(0, len * 0.3), age: 0, life: 0.3, off: rand(-1, 1) });
      }
    }
    for (const f of this.flakes) { f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt + Math.sin(f.age * 14 + f.wob) * 30 * dt; }
    this.flakes = this.flakes.filter(f => f.age < f.life);
    for (const s of this.streaks) s.age += dt;
    this.streaks = this.streaks.filter(s => s.age < s.life);
    return !this.dead && (this.age < this.life || this.flakes.length > 0);
  }
  draw(ctx) {
    const dx = this.to.x - this.from.x, dy = this.to.y - 14 - this.from.y, len = Math.hypot(dx, dy) || 1;
    const fade = this.age > this.life - 0.35 ? Math.max(0, (this.life - this.age) / 0.35) : Math.min(1, this.age / 0.12);
    const [dark, main, light] = this.colors;
    ctx.save();
    // White-out haze over the spot.
    const g = ctx.createRadialGradient(this.to.x, this.to.y - 14, 0, this.to.x, this.to.y - 14, 46);
    g.addColorStop(0, `rgba(240,250,255,${0.42 * fade})`); g.addColorStop(1, 'rgba(240,250,255,0)');
    ctx.fillStyle = g; ctx.fillRect(this.to.x - 46, this.to.y - 60, 92, 92);
    // Wind streaks: long curved strokes in the gale's direction.
    ctx.lineCap = 'round';
    for (const s of this.streaks) {
      const k = s.age / s.life, d = s.d0 + k * len * 1.1, L = 46;
      const x0 = this.from.x + Math.cos(s.a) * d, y0 = this.from.y + Math.sin(s.a) * d, x1 = x0 + Math.cos(s.a) * L, y1 = y0 + Math.sin(s.a) * L;
      const nx = -Math.sin(s.a) * 6 * s.off, ny = Math.cos(s.a) * 6 * s.off;
      ctx.globalAlpha = (1 - k) * 0.9;
      for (const [w, c] of [[3.4, dark], [1.6, main]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + nx, (y0 + y1) / 2 + ny, x1, y1); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    }
    // Snowflakes: pixel crosses with a dark rim, the bigger ones as six-armed flakes.
    for (const f of this.flakes) {
      ctx.globalAlpha = Math.min(1, (f.life - f.age) / 0.15);
      const x = Math.round(f.x), y = Math.round(f.y);
      if (f.s === 2) { px(ctx, dark, x - 3, y - 1, 7, 3); px(ctx, dark, x - 1, y - 3, 3, 7); px(ctx, light, x - 2, y, 5, 1); px(ctx, light, x, y - 2, 1, 5); }
      else { px(ctx, dark, x - 1, y - 1, 3, 3); px(ctx, light, x, y, 1, 1); }
    }
    ctx.restore();
  }
}

// ── Petal Dance: one wave of petals swirling from the user to the spot along a spiral ribbon.
export class PetalWave extends Effect {
  constructor(from, to, o = {}) {
    super('air', (o.dur ?? 0.42) + 0.35);
    this.from = { x: from.x, y: from.y - (from.bodyZ ?? 10) };
    Object.assign(this, { to, dur: o.dur ?? 0.42, n: o.n ?? 14, side: o.side ?? 1, colors: o.colors ?? ['#7a2a4a', '#ff9ac8', '#ffe0f0'] });
    this.p = Array.from({ length: this.n }, (_, i) => ({ d: (i / this.n) * 0.3, ph: rand(0, TAU), r: rand(14, 30), rot: rand(0, TAU), s: rand(0.8, 1.2) }));
  }
  draw(ctx) {
    const [dark, main, light] = this.colors, tx = this.to.x, ty = this.to.y - 16;
    const dx = tx - this.from.x, dy = ty - this.from.y, nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
    ctx.save();
    for (const q of this.p) {
      const k = (this.age - q.d) / this.dur;
      if (k < 0) continue;
      let x, y, a = 1;
      if (k <= 1) {
        // Spiral round the line to the foe, tightening as it arrives.
        const w = Math.sin(k * Math.PI * 3 * this.side + q.ph) * q.r * (1 - k * 0.7);
        x = this.from.x + dx * k + nx * w; y = this.from.y + dy * k + ny * w * 0.7 - Math.sin(k * Math.PI) * 16;
      } else {
        // Scatter round the foe after the hit.
        const e = k - 1; a = Math.max(0, 1 - e * 1.8);
        x = tx + Math.cos(q.ph) * (14 + e * 60); y = ty + Math.sin(q.ph) * (8 + e * 34) + e * 30;
      }
      ctx.globalAlpha = a;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(q.rot + this.age * 9); ctx.scale(q.s, q.s);
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, TAU); ctx.fillStyle = dark; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.1, 0, 0, TAU); ctx.fillStyle = main; ctx.fill();
      px(ctx, light, -1, -1, 2, 1);
      ctx.restore();
    }
    ctx.restore();
  }
}

// ── Hyperspace Hole: a golden Hoopa ring that opens onto swirling hyperspace, then snaps shut.
export class HoopaRing extends Effect {
  constructor(at, o = {}) {
    super('air', o.life ?? 0.7);
    Object.assign(this, { at, r: o.r ?? 22, z: o.z ?? 16, open: o.open ?? 0.16, close: o.close ?? 0.18 });
  }
  draw(ctx) {
    const t = this.age, k = t < this.open ? t / this.open : t > this.life - this.close ? Math.max(0, (this.life - t) / this.close) : 1;
    if (k <= 0) return;
    const x = this.at.x, y = this.at.y - this.z, r = this.r * (0.2 + 0.8 * k), ry = r * 1.15;
    ctx.save();
    // Hyperspace inside: deep violet swirl.
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#0a0418'); g.addColorStop(0.6, '#2a0e4a'); g.addColorStop(1, '#6a2aa8');
    ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a0 = this.age * 6 + (i * TAU) / 3;
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.6, ry * 0.6, 0, a0, a0 + 1.5); ctx.strokeStyle = '#c890ff'; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The golden ring with a dark rim and studs.
    for (const [w, c] of [[7, '#3a2408'], [4.5, '#e8b030'], [1.5, '#fff0a0']]) { ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; px(ctx, '#3a2408', x + Math.cos(a) * r - 2, y + Math.sin(a) * ry - 2, 4, 4); px(ctx, '#ff5aa0', x + Math.cos(a) * r - 1, y + Math.sin(a) * ry - 1, 2, 2); }
    ctx.restore();
  }
}

// ── A ring-shaped wave of liquid rolling out from a point (Muddy Water, Sludge Wave, Thousand Waves): a thick
// band with a foam crest and a dark rim.
export class RingWave extends Effect {
  constructor(x, y, o = {}) {
    super('ground', o.life ?? 0.55);
    Object.assign(this, { x, y, R: o.r ?? 90, colors: o.colors ?? ['#1a3a7a', '#3a8ae8', '#d4f1ff'] });
  }
  draw(ctx) {
    const t = this.age / this.life, r = 8 + (this.R - 8) * (1 - (1 - t) * (1 - t)), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1, w = 9 * (1 - t * 0.5);
    const [dark, main, light] = this.colors;
    ctx.save();
    ctx.globalAlpha = a;
    for (const [lw, c] of [[w + 3, dark], [w, main]]) { ctx.beginPath(); ctx.ellipse(this.x, this.y, r, r * 0.55, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(this.x, this.y - w * 0.35, r, r * 0.55, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = light; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 10; i++) { const aa = (i / 10) * TAU + this.age * 2; px(ctx, light, this.x + Math.cos(aa) * r - 1, this.y + Math.sin(aa) * r * 0.55 - w * 0.6, 2, 2); }
    ctx.restore();
  }
}

// ── Breath and sprays: a cone of particles blown from the user's mouth toward the spot over `dur` seconds
// (Dragon Breath, Frost Breath, Heat Wave, Icy Wind, Glaciate, Belch, Acid, Fairy Wind, Silver Wind…).
export class Breath extends Effect {
  constructor(game, user, to, o = {}) {
    super('air', o.dur ?? 0.45);
    Object.assign(this, { game, user, to, colors: o.colors, spread: o.spread ?? 0.35, rate: o.rate ?? 110, speed: o.speed ?? [240, 340], size: o.size ?? [3, 6], reach: o.reach, emit: 0, icon: o.icon, iconColor: o.iconColor, iconT: 0 });
  }
  update(dt) {
    this.age += dt;
    const u = this.user, z = u.bodyZ * 0.8, dx = this.to.x - u.x, dy = this.to.y - u.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    const reach = this.reach ?? d + 20;
    for (this.emit += this.rate * dt; this.emit >= 1; this.emit--) {
      const a = ang + rand(-this.spread, this.spread), sp = rand(...this.speed);
      this.game.particles.spawn({ x: u.x + Math.cos(ang) * 8, y: u.y + Math.sin(ang) * 8, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(-20, 20), drag: 0.6, life: reach / sp, size: rand(...this.size), sizeEnd: this.size[1] * 1.6, colors: this.colors });
    }
    if (this.icon && (this.iconT -= dt) <= 0) {
      this.iconT = 0.09;
      const k = rand(0.2, 0.9), at = { x: u.x + dx * k + rand(-10, 10), y: u.y + dy * k + rand(-6, 6) };
      this.game.spawn(new IconFloat(at, this.icon, { color: this.iconColor, life: 0.5, z: z, rise: 14, scale: 0.9 }));
    }
    return !this.dead && this.age < this.life;
  }
  draw() {}
}

// ── More thrown and falling shapes (drawn pointing along their flight, +x) ─────────────────────────────────
import { MISSILE_SHAPES, UPRIGHT } from './effects.js';
const icon = (kind, c, s = 1) => (ctx, R, G, B) => { ctx.save(); ctx.scale(s, s); ICONS[kind](ctx, c ?? `rgb(${R},${G},${B})`); ctx.restore(); };
Object.assign(MISSILE_SHAPES, {
  star: (ctx, R, G, B, t) => { ctx.rotate(t * 14); ICONS.star(ctx, `rgb(${R},${G},${B})`); },
  heart: icon('heart'), bubble: icon('bubble'), apple(ctx) {
    ctx.beginPath(); ctx.arc(0, 1, 7, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 1, 6, 0, TAU); ctx.fillStyle = '#d8402c'; ctx.fill();
    px(ctx, '#ffd0c0', -4, -3, 2, 2); px(ctx, '#4a2a10', 0, -9, 2, 4); px(ctx, OUT, 1, -10, 6, 4); px(ctx, '#3f9a3a', 2, -9, 4, 2);
  },
  gear: (ctx, R, G, B, t) => { ctx.rotate(t * 16); ctx.scale(1.2, 1.2); ICONS.gear(ctx); },
  bouquet(ctx) {
    px(ctx, OUT, -9, -2, 10, 4); px(ctx, '#3f9a3a', -8, -1, 8, 2);
    for (const [x, y, c] of [[2, -4, '#ff7ab0'], [5, 0, '#ffd84a'], [2, 4, '#ffffff'], [6, -5, '#ff9a3a']]) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
  },
  bolt(ctx, R, G, B) {
    ctx.beginPath(); for (const [x, y] of [[12, 0], [2, -3], [4, -1], [-12, -5], [-3, 1], [-5, 3], [12, 0]]) ctx.lineTo(x, y);
    ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
  },
  spiritFlame(ctx, R, G, B, t) {
    const f = Math.sin(t * 30) * 1.5;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(0, 7, -12 - f, 0); ctx.quadraticCurveTo(0, -7, 8, 0);
    ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.moveTo(7, 0); ctx.quadraticCurveTo(0, 5, -10 - f, 0); ctx.quadraticCurveTo(0, -5, 7, 0); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill();
    px(ctx, '#ffffff', 2, -1, 3, 2); px(ctx, OUT, 3, -1, 1, 1);
  },
  drop: (ctx, R, G, B) => { ctx.rotate(Math.PI / 2); ICONS.tear(ctx, `rgb(${R},${G},${B})`); },
  armor(ctx, R, G, B, t) {
    ctx.rotate(t * 9);
    ctx.beginPath(); for (const [x, y] of [[-7, -5], [7, -5], [6, 3], [0, 7], [-6, 3]]) ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = '#5a1a08'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
    px(ctx, '#ff7a2a', -5, -4, 10, 2); px(ctx, '#ffd070', -3, -2, 6, 2);
  },
  rock(ctx, R, G, B, t) {
    ctx.rotate(t * 8);
    ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, r = 6 + ((k * 5) % 3); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); ctx.strokeStyle = '#3a3028'; ctx.lineWidth = 2; ctx.stroke(); px(ctx, '#f0e6d0', -3, -3, 3, 2);
  },
  arrow(ctx, R, G, B) {
    px(ctx, OUT, -11, -2, 18, 4); px(ctx, `rgb(${R},${G},${B})`, -10, -1, 16, 2);
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(5, -5); ctx.lineTo(5, 5); ctx.closePath(); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
    px(ctx, OUT, -12, -4, 3, 8);
  },
  mouse(ctx, R, G, B, t) {
    const hop = Math.abs(Math.sin(t * 22)) * 2;
    px(ctx, OUT, -6, -4 - hop, 11, 8); px(ctx, '#f4f0e8', -5, -3 - hop, 9, 6); px(ctx, OUT, -5, -7 - hop, 3, 3); px(ctx, OUT, 1, -7 - hop, 3, 3);
    px(ctx, '#ff8ab0', -4, -6 - hop, 1, 1); px(ctx, '#ff8ab0', 2, -6 - hop, 1, 1); px(ctx, OUT, 2, -1 - hop, 1, 1); px(ctx, '#6a6a7a', -9, 0 - hop, 3, 1);
  },
  shade(ctx, R, G, B, t) {
    // A dark silhouette of a party Pokémon lunging in (Beat Up).
    ctx.globalAlpha *= 0.85;
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, TAU); ctx.fillStyle = '#140c1c'; ctx.fill(); ctx.strokeStyle = `rgb(${R},${G},${B})`; ctx.lineWidth = 1.5; ctx.stroke();
    px(ctx, '#ff4a6a', 4, -2, 2, 2);
  },
  syrup(ctx, R, G, B, t) {
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = '#4a2408'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#d88a20'; ctx.fill();
    px(ctx, '#ffe0a0', -3, -3, 3, 2); px(ctx, '#d88a20', -2, 5, 2, 3 + Math.sin(t * 10) * 1.5);
  },
  salt(ctx) { for (const [x, y] of [[0, 0], [-5, 3], [4, -4]]) { px(ctx, '#5a5a6a', x - 2, y - 2, 5, 5); px(ctx, '#ffffff', x - 1, y - 1, 3, 3); } },
  ink: MISSILE_SHAPES.ink,
});
UPRIGHT.add('heart'); UPRIGHT.add('bubble'); UPRIGHT.add('apple'); UPRIGHT.add('mouse'); UPRIGHT.add('salt');

// Petal Dance's projectile: three waves of petals swirling one after another along its flight.
const petal = (ctx, x, y, rot, s, main) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 2.8, 0, 0, TAU); ctx.fillStyle = '#7a2a4a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 1.9, 0, 0, TAU); ctx.fillStyle = main; ctx.fill();
  px(ctx, '#ffe8f4', -1, -1, 2, 1);
  ctx.restore();
};
// Hyperspace Hole's projectile: a small Hoopa ring gliding through space.
Object.assign(MISSILE_SHAPES, {
  petalWaves(ctx, R, G, B, t) {
    for (let w = 2; w >= 0; w--) {
      const cx = -w * 17, n = 7 - w, r = 9 - w * 1.5;
      for (let i = 0; i < n; i++) {
        const a = t * (12 - w * 2) * (w % 2 ? -1 : 1) + (i / n) * TAU;
        petal(ctx, cx + Math.cos(a) * r * 0.6, Math.sin(a) * r, a * 1.7, 1 - w * 0.12, i % 3 ? `rgb(${R},${G},${B})` : '#ffd0e8');
      }
    }
  },
  hoopa(ctx, R, G, B, t) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 9);
    g.addColorStop(0, '#0a0418'); g.addColorStop(1, '#6a2aa8');
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 10, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 5.5, 0, t * 8, t * 8 + 2); ctx.strokeStyle = '#c890ff'; ctx.lineWidth = 1.2; ctx.stroke();
    for (const [w, c] of [[5, '#3a2408'], [3, '#e8b030'], [1, '#fff0a0']]) { ctx.beginPath(); ctx.ellipse(0, 0, 8, 10, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  },
  club(ctx, R, G, B, t) {
    ctx.rotate(t * 14);
    px(ctx, OUT, -10, -3, 16, 6); px(ctx, '#8a5a2a', -9, -2, 14, 4); px(ctx, OUT, 4, -5, 8, 10); px(ctx, '#a06a32', 5, -4, 6, 8);
    for (const x of [-6, -1, 6]) { px(ctx, '#2a6a2a', x, -4, 2, 8); px(ctx, '#62b947', x, -3, 1, 6); }
  },
  vine(ctx, R, G, B, t) {
    ctx.lineCap = 'round';
    for (const [w, c] of [[6, '#1f4a1a'], [3.5, '#4aa83a'], [1.2, '#b8f070']]) {
      ctx.beginPath(); for (let i = 0; i <= 8; i++) { const x = 6 - i * 3; ctx.lineTo(x, Math.sin(t * 20 + i * 0.9) * 3); } ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    }
    px(ctx, '#62b947', 4, -5, 4, 3);
  },
});
UPRIGHT.add('hoopa');
// A pack of barbs (Barb Barrage) and a pack of party shadows (Beat Up), each one projectile.
Object.assign(MISSILE_SHAPES, {
  barbPack(ctx, R, G, B, t) { for (const [x, y] of [[0, 0], [-9, -5], [-9, 5], [-17, 0]]) { ctx.save(); ctx.translate(x, y + Math.sin(t * 20 + x) * 1); MISSILE_SHAPES.barb(ctx, R, G, B, t); ctx.restore(); } },
  shadePack(ctx, R, G, B, t) { for (const [x, y, s] of [[0, 0, 1], [-12, -7, 0.8], [-12, 7, 0.8]]) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); MISSILE_SHAPES.shade(ctx, R, G, B, t); ctx.restore(); } },
});
