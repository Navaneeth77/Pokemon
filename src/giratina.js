// Giratina, the Renegade Pokémon (raid boss and its Shadow Force ultimate).
//
// Lore (Pokédex): banished for its violence, it lives in the Distortion World, a world on the reverse side of
// ours where common knowledge is distorted. It takes its Altered Forme in our world and its Origin Forme in the
// Distortion World (SpriteCollab's Origin sheet, from stage 3). Shadow Force: "the user disappears on the first
// turn, then attacks on the next turn". Its real moves are used for every attack.
//
// Look: black, bone white and blood red, with eyes that open in its rifts, space erased into void, and the game's
// painted effect sprites recoloured for its claws, auras and bursts. Visual only: no screen flashes, no hit-pause.
import { Effect, Ring, Glow, Afterimage, ScreenDim, debris, dustCloud, rand, emitCount } from './effects.js';
import { blit } from './sprite.js';
import { quality } from './quality.js';
import { BOUNDS } from './arena.js';
import { sfx } from './audio.js';
import { GIRATINA, drawWisp, drawEye } from './giratina-art.js';
import { paintArt, preloadGiratinaArt, preloadShadowForm, shadowFormArt } from './giratina-sprites.js';

export { GIRATINA, drawWisp, drawEye, drawDistortionSigil, drawGiratinaCharge } from './giratina-art.js';
export { preloadGiratinaArt } from './giratina-sprites.js';

const TAU = Math.PI * 2;
const G = GIRATINA;
const lots = () => quality().particles > 500;
const clampX = x => Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, x));
const clampY = y => Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, y));
const env = (age, life, inT = 0.15, outT = 0.25) => Math.max(0, Math.min(1, age / inT, (life - age) / outT));

// A rift into the Distortion World, flat on the floor: a void ringed with blood red and Giratina's gold teeth,
// and inside it an eye that opens and watches (`watch`, a Pokémon). Opens, holds, then closes.
export class DistortionPortal extends Effect {
  constructor(x, y, r, life, { follow = null, open = 0.22, layer = 'ground', watch = null, eye = true } = {}) {
    super(layer, life);
    Object.assign(this, { x, y, r, follow, open, watch, eye, spin: rand(0, TAU) });
  }

  update(dt) {
    if (this.follow && !this.follow.hidden) { this.x = this.follow.x; this.y = this.follow.y; }
    return super.update(dt);
  }

  draw(ctx) {
    const k = env(this.age, this.life, this.open, 0.25), r = this.r * (0.25 + 0.75 * k);
    if (k <= 0) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(1, 0.45);
    const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
    glow.addColorStop(0, 'rgba(0,0,0,0)'); glow.addColorStop(0.7, `rgba(122,12,30,${0.35 * k})`); glow.addColorStop(1, 'rgba(122,12,30,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = `rgba(2,0,4,${0.97 * k})`; ctx.fill();
    // Threads of red light spiralling into the hole.
    const turn = this.spin + this.age * 2.2;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const t = i / 18, a = turn + arm * TAU / 3 + t * 3.2, rr = r * (0.92 - t * 0.75);
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.strokeStyle = `rgba(232,40,63,${0.75 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const a = -turn * 0.4 + (i / 10) * TAU, c = Math.cos(a), sn = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(c * r * 0.98 - sn * 5, sn * r * 0.98 + c * 5); ctx.lineTo(c * (r + 9 * k), sn * (r + 9 * k)); ctx.lineTo(c * r * 0.98 + sn * 5, sn * r * 0.98 - c * 5);
      ctx.closePath(); ctx.fillStyle = G.gold; ctx.fill(); ctx.strokeStyle = G.void; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.strokeStyle = G.void; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = G.bone; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, TAU); ctx.stroke();
    ctx.restore();
    if (this.eye && this.r >= 18) {
      const open = Math.min(1, Math.max(0, (this.age - this.open) / 0.25)) * k;
      drawEye(ctx, this.x, this.y - 2, this.r * 0.85, open, this.watch && !this.watch.hidden ? { x: this.watch.x, y: this.watch.y - this.watch.bodyZ } : null);
    }
  }
}

// Shadow bursting out of a point: a blood-red blast (the game's painted burst, recoloured).
export class ShadowEruption extends Effect {
  constructor(x, y, { reach = 70, life = 0.6, z = 0 } = {}) {
    super('air', life);
    Object.assign(this, { x, y, z, reach, angle: rand(-0.5, 0.5) });
  }

  draw(ctx) {
    const p = this.age / this.life, blast = Math.min(1, this.age / 0.18);
    paintArt(ctx, 'aura-break', 'crimson', this.x, this.y - this.z, this.reach * (0.7 + 0.6 * blast), { alpha: Math.max(0, 1 - p * 1.4), lift: 0.6, angle: this.angle });
  }
}

// The world on the reverse side: the arena's floor shows its own mirrored, rippling reflection under a violet
// tint, and the edges of the screen darken. Drawn under the Pokémon and the warnings, so the fight stays readable.
export class ReverseWorld extends Effect {
  constructor(game, life, strength = 1) {
    super('ground', life);
    Object.assign(this, { game, strength });
  }

  draw(ctx) {
    const img = this.game.arena?.ground;
    if (!img || quality().particles <= 220) return;
    const k = env(this.age, this.life, 0.45, 0.6) * this.strength, step = lots() ? 8 : 16;
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha = 0.34 * k;
    for (let y = 0; y < 640; y += step) {
      const off = Math.sin(y * 0.035 + this.age * 2.4) * 7 * k;
      ctx.drawImage(img, 0, 640 - y - step, 360, step, off, y, 360, step);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(34,8,48,${0.22 * k})`;
    ctx.fillRect(-1600, -1600, 3560, 3840);
    const edge = ctx.createRadialGradient(180, 340, 150, 180, 340, 420);
    edge.addColorStop(0, 'rgba(10,2,16,0)');
    edge.addColorStop(1, `rgba(10,2,16,${0.55 * k})`);
    ctx.fillStyle = edge;
    ctx.fillRect(-1600, -1600, 3560, 3840);
    ctx.restore();
  }
}

// A tear in the sky: a jagged black rip edged in blood red and bone white, with an eye opening inside it.
export class RealityTear extends Effect {
  constructor(x, y, len, ang, life, watch = null) {
    super('air', life);
    Object.assign(this, { x, y, len, ang, watch, jag: Array.from({ length: 9 }, () => rand(0.45, 1.3)) });
  }

  draw(ctx) {
    const open = env(this.age, this.life, 0.3, 0.4);
    if (open <= 0) return;
    const n = this.jag.length, L = this.len, w = 10 * open, top = [], bottom = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), x = -L / 2 + L * k, h = Math.sin(k * Math.PI) * w * this.jag[i];
      top.push([x, -h]); bottom.push([x, h * 0.75]);
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.ang);
    ctx.beginPath();
    top.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(...bottom[i]);
    ctx.closePath();
    ctx.fillStyle = 'rgba(2,0,4,0.97)'; ctx.fill();
    ctx.strokeStyle = G.void; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = G.crimson; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = G.bone; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
    const eyeOpen = Math.max(0, Math.min(1, (this.age - 0.35) / 0.3)) * open;
    if (eyeOpen > 0) drawEye(ctx, this.x, this.y, Math.min(22, L * 0.28), eyeOpen, this.watch && !this.watch.hidden ? { x: this.watch.x, y: this.watch.y } : { x: this.x, y: this.y + 100 }, { glow: false });
  }
}

// Scary Face: eyes open all over the dark above and around the arena, one after another, and stare at the player.
export class ScaryFace extends Effect {
  constructor(x, y, life = 1.8, watch = null) {
    super('air', life);
    const n = lots() ? 11 : 7;
    Object.assign(this, { x, y, watch, eyes: Array.from({ length: n }, (_, i) => ({
      x: i === 0 ? x : 30 + ((i * 97) % 300), y: i === 0 ? y : BOUNDS.minY - 30 + ((i * 53) % 140) + (i % 2) * 260,
      w: i === 0 ? 34 : rand(12, 20), at: i === 0 ? 0 : 0.08 + i * 0.07,
    })) });
  }

  draw(ctx) {
    const k = env(this.age, this.life, 0.3, 0.5);
    if (k <= 0) return;
    const look = this.watch && !this.watch.hidden ? { x: this.watch.x, y: this.watch.y - this.watch.bodyZ } : null;
    for (const e of this.eyes) {
      const open = Math.min(1, Math.max(0, (this.age - e.at) / 0.22)) * k;
      if (open > 0) drawEye(ctx, e.x, e.y, e.w, open, look, { glow: e.w > 24 });
    }
  }
}

// A claw slash: a thin tapered crescent with a dark outline, a coloured body and a light core, drawn on as it cuts
// (`reveal` 0→1). Same look as the game's own outlined strokes.
const SLASH = {
  dragon: ['#160c33', '#7a5cff', '#e6deff'],
  shadow: [G.void, G.crimson, G.bone],
  ghost: ['#120818', '#45346a', '#d0b8ff'],
};
function drawSlash(ctx, x, y, len, ang, reveal, alpha, kind) {
  if (reveal <= 0 || alpha <= 0) return;
  const [edge, body, core] = SLASH[kind], W = Math.min(22, Math.max(3, len * 0.085)), bow = len * 0.16, n = 14;
  const pts = t => { const s = Math.sin(Math.PI * t); return [-len / 2 + len * t, -bow * s, W * s]; };
  const outline = scale => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const [px, py, w] = pts((i / n) * reveal); ctx[i ? 'lineTo' : 'moveTo'](px, py - w * scale / 2); }
    for (let i = n; i >= 0; i--) { const [px, py, w] = pts((i / n) * reveal); ctx.lineTo(px, py + w * scale / 2); }
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round'; ctx.strokeStyle = edge; ctx.lineWidth = 2.5;
  outline(1); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
  outline(0.35); ctx.fillStyle = core; ctx.fill();
  ctx.restore();
}

// Claw marks: three slashes torn across the spot, one after another. Dragon Claw is violet, Shadow Claw is
// crimson and bone. `w` is the claw's length.
export class ClawMarks extends Effect {
  constructor(x, y, w, { ang = rand(-0.5, 0.5), life = 0.45, kind = 'dragon', z = 18 } = {}) {
    super('air', life);
    Object.assign(this, { x, y, w, ang, kind, z });
  }

  draw(ctx) {
    const fade = 1 - Math.max(0, this.age - 0.2) / (this.life - 0.2);
    const y = this.y - this.z;
    for (let i = 0; i < 3; i++) {
      const reveal = Math.min(1, Math.max(0, (this.age - i * 0.03) / 0.07));
      const off = (i - 1) * this.w * 0.17, nx = -Math.sin(this.ang) * off, ny = Math.cos(this.ang) * off;
      drawSlash(ctx, this.x + nx, y + ny, this.w * (1 - Math.abs(i - 1) * 0.15), this.ang, reveal, fade, this.kind);
    }
  }
}

// Shadow Claw, legendary scale: three huge ghost claws (the game's Shadow Claw purple and lilac) rip across the
// whole row in one sweep, dragging a shadow wake, with a soft lilac glow at their tips.
export class ShadowClawSweep extends Effect {
  constructor(y, { fromLeft = true, life = 0.7 } = {}) {
    super('air', life);
    Object.assign(this, { y, fromLeft });
  }

  draw(ctx) {
    const fade = 1 - Math.max(0, this.age - 0.32) / (this.life - 0.32);
    if (fade <= 0) return;
    const dir = this.fromLeft ? 1 : -1, len = BOUNDS.maxX - BOUNDS.minX + 60, cx = (BOUNDS.minX + BOUNDS.maxX) / 2;
    const x0 = cx - dir * len / 2, sweep = Math.min(1, this.age / 0.18), head = x0 + dir * len * sweep, y = this.y - 18;
    // The wake: a purple shadow band behind the claws, thickest at their tips.
    ctx.save();
    const wake = ctx.createLinearGradient(x0, 0, head, 0);
    wake.addColorStop(0, 'rgba(69,52,106,0)'); wake.addColorStop(1, `rgba(69,52,106,${0.45 * fade})`);
    ctx.fillStyle = wake;
    ctx.beginPath(); ctx.ellipse((x0 + head) / 2, y, Math.abs(head - x0) / 2 + 1, 34, 0, 0, TAU); ctx.fill();
    if (sweep < 1) {
      const tip = ctx.createRadialGradient(head, y, 0, head, y, 48);
      tip.addColorStop(0, 'rgba(208,184,255,0.55)'); tip.addColorStop(1, 'rgba(208,184,255,0)');
      ctx.fillStyle = tip; ctx.fillRect(head - 48, y - 48, 96, 96);
    }
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const reveal = Math.min(1, Math.max(0, (this.age - i * 0.025) / 0.18));
      ctx.save();
      if (dir < 0) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
      drawSlash(ctx, cx, y + (i - 1) * 30, len * (1 - Math.abs(i - 1) * 0.08), (i - 1) * 0.03, reveal, fade, 'ghost');
      ctx.restore();
    }
  }
}

// The scratches Shadow Claw tears in the arena: three jagged rifts (the entrance's black, crimson and bone rim) open
// into the Distortion World, and
// eyes inside them open, glance at `watch` (the player), then close as the rips seal.
export class ClawGouges extends Effect {
  constructor(y, { life = 2.2, fromLeft = true, watch = null } = {}) {
    super('ground', life);
    const eyes = [];
    for (let i = -1; i <= 1; i++) for (const t of [0.22 + rand(-0.05, 0.05), 0.5 + rand(-0.05, 0.05), 0.78 + rand(-0.05, 0.05)]) {
      if (Math.random() < 0.25) continue;
      eyes.push({ i, t, at: 0.2 + (fromLeft ? t : 1 - t) * 0.25 + rand(0, 0.15), w: rand(22, 28) });
    }
    // Jagged edges, like the rifts Giratina opens in its entrance.
    const jag = () => Array.from({ length: 25 }, () => rand(0.45, 1.3));
    // Uneven scratches: each has its own length, tilt, curve and thickness.
    const rips = [-1, 0, 1].map(i => ({
      x0: BOUNDS.minX + rand(4, 70), x1: BOUNDS.maxX - rand(4, 70), y0: i * 30 + rand(-9, 9), y1: i * 30 + rand(-16, 16),
      bow: rand(-16, 6), thick: rand(0.65, 1.3),
    }));
    Object.assign(this, { y, fromLeft, watch, eyes, rips, jags: [jag(), jag(), jag()] });
  }

  point(i, t) {
    const r = this.rips[i + 1], u = 1 - t, y0 = this.y + r.y0, y1 = this.y + r.y1, cy = (y0 + y1) / 2 + r.bow;
    return [u * u * r.x0 + 2 * u * t * (r.x0 + r.x1) / 2 + t * t * r.x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
  }

  draw(ctx) {
    const close = Math.max(0, this.age - (this.life - 0.45)) / 0.45, n = 24;
    for (let i = -1; i <= 1; i++) {
      const open = Math.min(1, Math.max(0, (this.age - 0.05 - (i + 1) * 0.02) / 0.15)) * (1 - close);
      if (open <= 0) continue;
      const jag = this.jags[i + 1];
      const half = s => { const pts = []; for (let k = 0; k <= n; k++) { const t = k / n, [x, y] = this.point(i, t); pts.push([x, y + s * (s < 0 ? 1 : 0.75) * 12 * this.rips[i + 1].thick * open * jag[k] * Math.pow(Math.sin(Math.PI * t), 0.7)]); } return pts; };
      const top = half(-1), bot = half(1).reverse();
      ctx.save();
      ctx.beginPath(); [...top, ...bot].forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath();
      ctx.fillStyle = 'rgba(2,0,4,0.97)'; ctx.fill();
      ctx.strokeStyle = G.void; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = G.bone; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.restore();
    }
    const look = this.watch && !this.watch.hidden ? { x: this.watch.x, y: this.watch.y - (this.watch.bodyZ ?? 0) } : null;
    for (const e of this.eyes) {
      const k = Math.min(1, Math.max(0, (this.age - e.at) / 0.2)) * (1 - Math.min(1, close * 1.6));
      if (k <= 0) continue;
      const [x, y] = this.point(e.i, e.t), room = Math.pow(Math.sin(Math.PI * e.t), 0.7) * Math.min(1, this.rips[e.i + 1].thick);
      drawEye(ctx, x, y, e.w * room, k, look, { glow: false });
    }
  }
}

// Giratina's shadow form: a towering black silhouette that rises out of a pool of violet light. It has a horned
// crown, two red eyes and a thin red mouth, a tiered body, and long ragged arms that open wide, each hand marked
// with three glowing red claw marks. It is drawn on the ground layer, so every Pokémon stays visible on top of it.
// It rises, spreads its arms, glares, then sinks back into its pool.
const SHADOW_HAND = [[0, -34], [14, -24], [30, -28], [26, -10], [36, 4], [20, 12], [22, 30], [4, 22], [-12, 32], [-16, 14], [-34, 8], [-24, -8], [-30, -26], [-12, -22]];
export class ShadowForm extends Effect {
  // `game` puts it in screen space (x, y in the 360×640 arena frame), so the ultimate's camera zoom can't crop it.
  constructor(x, y, { life = 1.8, scale = 0.85, game = null } = {}) {
    // Air layer: over the rift Giratina sinks into, so its face shows. It sits above the foe, clear of the fight.
    super('air', life);
    Object.assign(this, { x, y, scale, game });
  }

  // Each part is its own closed shape, drawn on its own so overlaps never cancel out into holes.
  silhouette(spread) {
    const parts = [];
    const poly = pts => parts.push(p => { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); });
    // Tiered body: a wide bell, a spiked collar, a narrower torso, a second collar.
    parts.push(p => { p.moveTo(-78, 0); p.bezierCurveTo(-84, -58, -52, -96, 0, -96); p.bezierCurveTo(52, -96, 84, -58, 78, 0); p.closePath(); });
    poly([[-74, -96], [-44, -112], [0, -106], [44, -112], [74, -96], [40, -88], [0, -92], [-40, -88]]);
    parts.push(p => { p.moveTo(-40, -98); p.quadraticCurveTo(-36, -140, 0, -144); p.quadraticCurveTo(36, -140, 40, -98); p.closePath(); });
    poly([[-58, -134], [-30, -150], [0, -144], [30, -150], [58, -134], [26, -128], [0, -132], [-26, -128]]);
    // The crowned head: a wide brim with two horns.
    poly([[-64, -170], [-22, -188], [-16, -210], [-6, -190], [6, -190], [16, -210], [22, -188], [64, -170], [24, -162], [14, -142], [-14, -142], [-24, -162]]);
    // The arms: shoulder → elbow → ragged hand, with tufts hanging from the forearm.
    for (const side of [-1, 1]) {
      const sh = [side * 34, -128], el = [side * (46 + 52 * spread), -118 - 22 * spread], hd = [side * (60 + 108 * spread), -150 - 40 * spread];
      const seg = (a, b, w0, w1) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        poly([[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]]);
        for (let k = 0.25; k < 1; k += 0.3) {
          const mx = a[0] + dx * k, my = a[1] + dy * k, w = w0 + (w1 - w0) * k;
          poly([[mx - dx * 0.06 + nx * w * 0.2, my - dy * 0.06 + Math.abs(ny) * w], [mx + dx * 0.08, my + dy * 0.08 + Math.abs(ny) * w], [mx + side * 2, my + w + 12]]);
        }
      };
      seg(sh, el, 17, 14);
      seg(el, hd, 14, 12);
      poly(SHADOW_HAND.map(([hx, hy]) => [hd[0] + hx * side, hd[1] + hy]));
    }
    return parts;
  }

  hands(spread) {
    return [-1, 1].map(side => [side * (60 + 108 * spread), -150 - 40 * spread, side]);
  }

  // The shadow form art: it rises out of its own violet pool, revealed from the pool upward, then sinks back.
  drawArt(ctx, art, up, sink) {
    const w = 330, h = w * art.height / art.width, poolY = h * 0.855;
    ctx.globalAlpha = Math.min(1, this.age / 0.25) * (1 - sink);
    ctx.beginPath(); ctx.rect(-w, -poolY - 40 + (1 - up) * (poolY + 30), w * 2, h * 2); ctx.clip();
    const breathe = 1 + Math.sin(this.age * 2.2) * 0.006;
    ctx.translate(0, (1 - up) * 24);
    ctx.scale(1, breathe);
    ctx.drawImage(art, -w / 2, -poolY, w, h);
  }

  draw(ctx) {
    const a = this.age, rise = Math.min(1, a / 0.45), sink = Math.max(0, (a - (this.life - 0.4)) / 0.4);
    const art = shadowFormArt();
    if (art) {
      const up = (rise * rise * (3 - 2 * rise)) * (1 - sink * sink);
      ctx.save();
      const gm = this.game;
      if (gm?.view && gm.k) ctx.setTransform(gm.k, 0, 0, gm.k, Math.round(gm.view.ox * gm.k), Math.round(gm.view.oy * gm.k));
      ctx.translate(this.x, this.y);
      this.drawArt(ctx, art, up, sink);
      ctx.restore();
      return;
    }
    const up = (rise * rise * (3 - 2 * rise)) * (1 - sink * sink);
    const open = Math.min(1, Math.max(0, (a - 0.3) / 0.5)), spread = 0.25 + 0.75 * (open * open * (3 - 2 * open)) * (1 - sink * 0.6);
    const s = this.scale, H = 215;
    // The pool of violet light it rises from.
    const pool = Math.min(1, a / 0.2) * (1 - sink);
    ctx.save();
    const gm = this.game;
    if (gm?.view && gm.k) ctx.setTransform(gm.k, 0, 0, gm.k, Math.round(gm.view.ox * gm.k), Math.round(gm.view.oy * gm.k));
    ctx.translate(this.x, this.y);
    ctx.globalAlpha = pool;
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 120 * s);
    g.addColorStop(0, 'rgba(10,4,16,0.95)'); g.addColorStop(0.55, 'rgba(70,24,120,0.85)'); g.addColorStop(0.85, 'rgba(170,90,255,0.55)'); g.addColorStop(1, 'rgba(170,90,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 120 * s, 20 * s, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (up > 0) {
      // Only what has risen above the pool shows.
      ctx.beginPath(); ctx.rect(-260, -400, 520, 400); ctx.clip();
      ctx.translate(0, (1 - up) * H * s);
      ctx.scale(s, s * (1 + Math.sin(a * 2.2) * 0.006));
      const parts = this.silhouette(spread);
      const each = paint => { for (const part of parts) { ctx.beginPath(); part(ctx); paint(); } };
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(150,80,255,0.28)'; ctx.lineWidth = 12; each(() => ctx.stroke());
      ctx.strokeStyle = 'rgba(176,110,255,0.9)'; ctx.lineWidth = 4; each(() => ctx.stroke());
      ctx.fillStyle = G.void; each(() => ctx.fill());
      // A faint violet sheen down the middle of the body.
      const sheen = ctx.createLinearGradient(-60, 0, 60, 0);
      sheen.addColorStop(0, 'rgba(90,40,150,0)'); sheen.addColorStop(0.5, 'rgba(90,40,150,0.25)'); sheen.addColorStop(1, 'rgba(90,40,150,0)');
      ctx.fillStyle = sheen; ctx.fillRect(-60, -144, 120, 144);
      // Red claw marks on the hands, eyes and mouth: they glow in once it has risen.
      const glare = Math.min(1, Math.max(0, (a - 0.45) / 0.3)) * (1 - sink);
      if (glare > 0) {
        for (const [hx, hy, side] of this.hands(spread)) {
          for (const [ox, oy, rot] of [[-9, -10, -0.5], [10, -4, 0.6], [-4, 12, 2.6]]) {
            const x = hx + ox * side, y = hy + oy;
            const glow = ctx.createRadialGradient(x, y, 0, x, y, 16);
            glow.addColorStop(0, `rgba(255,60,50,${0.6 * glare})`); glow.addColorStop(1, 'rgba(255,60,50,0)');
            ctx.fillStyle = glow; ctx.fillRect(x - 16, y - 16, 32, 32);
            ctx.save(); ctx.translate(x, y); ctx.rotate(rot * side); ctx.globalAlpha = glare;
            ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(10, 3, 0, 8); ctx.quadraticCurveTo(-10, 3, 0, -11); ctx.closePath();
            ctx.fillStyle = '#ff2a35'; ctx.fill(); ctx.restore();
          }
        }
        for (const side of [-1, 1]) {
          const x = side * 10, y = -160;
          const glow = ctx.createRadialGradient(x, y, 0, x, y, 14);
          glow.addColorStop(0, `rgba(255,40,50,${0.75 * glare})`); glow.addColorStop(1, 'rgba(255,40,50,0)');
          ctx.fillStyle = glow; ctx.fillRect(x - 14, y - 14, 28, 28);
          ctx.save(); ctx.globalAlpha = glare; ctx.fillStyle = '#ff3a40';
          ctx.beginPath(); ctx.moveTo(x - side * 6, y - 3); ctx.lineTo(x + side * 5, y + 1); ctx.lineTo(x - side * 4, y + 3); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = glare; ctx.strokeStyle = '#ff3a40'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-9, -152); ctx.lineTo(0, -146); ctx.lineTo(9, -152); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
  }
}

// Aura Sphere, drawn like the game's Shadow Ball: a void-black orb in a purple glow with a flickering shadow rim,
// swelling at Giratina's mouth, then flying to its spot trailing shadow puffs. `from()` gives the mouth each frame.
const ORB_GLOW = [150, 70, 210];
function shadowOrb(ctx, x, y, r, age, alpha = 1) {
  const [R, G, B] = ORB_GLOW;
  ctx.save();
  ctx.globalAlpha = alpha;
  const halo = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 1.9);
  halo.addColorStop(0, `rgba(${R},${G},${B},0.75)`); halo.addColorStop(1, `rgba(${R},${G},${B},0)`);
  ctx.fillStyle = halo; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  // Flickering shadow rim: soft lobes wobbling round the edge.
  ctx.fillStyle = '#2a1038';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + age * 2.4, w = r * (0.42 + 0.1 * Math.sin(age * 9 + i * 1.7));
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, w, 0, TAU); ctx.fill();
  }
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  body.addColorStop(0, '#5a2a7a'); body.addColorStop(0.55, '#1c0a26'); body.addColorStop(1, '#0b0410');
  ctx.beginPath(); ctx.arc(x, y, r * (0.96 + Math.sin(age * 20) * 0.04), 0, TAU);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = '#07040c'; ctx.lineWidth = 2; ctx.stroke();
  // A thin crimson glint, Giratina's colour, across the top.
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, -2.5, -1.4);
  ctx.strokeStyle = 'rgba(232,40,63,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

export class AuraSphere extends Effect {
  constructor(from, x, y, left) {
    super('air', left + 0.02);
    Object.assign(this, { from, x, y, fly: Math.min(0.42, left * 0.5) });
  }

  at(t) {
    const o = this.from(), launch = this.life - this.fly, k = Math.max(0, Math.min(1, (t - launch) / this.fly)), e = k * k * (3 - 2 * k);
    return { x: o.x + (this.x - o.x) * e, y: o.y + (this.y - 20 - o.y) * e + Math.sin(e * Math.PI) * -30, k };
  }

  draw(ctx) {
    const launch = this.life - this.fly, r = 6 + 9 * Math.min(1, this.age / Math.max(0.1, launch)), p = this.at(this.age);
    if (p.k > 0) for (const [lag, a] of [[0.1, 0.18], [0.07, 0.3], [0.035, 0.45]]) {
      const q = this.at(this.age - lag);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#3a1650';
      ctx.beginPath(); ctx.arc(q.x, q.y, r * (1 - lag * 3.5), 0, TAU); ctx.fill(); ctx.restore();
    }
    shadowOrb(ctx, p.x, p.y, r, this.age);
  }
}

// Ancient Power: a boulder rises glowing from the floor beside Giratina, hangs there, then is hurled at its spot.
export class AncientRock extends Effect {
  constructor(sx, sy, x, y, left, size = 11) {
    super('air', left + 0.02);
    const verts = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU, r = size * rand(0.75, 1.1); return [Math.cos(a) * r, Math.sin(a) * r * 0.85]; });
    Object.assign(this, { sx, sy, x, y, verts, size, throwT: Math.min(0.5, left * 0.45), spin: rand(-3, 3) });
  }

  draw(ctx) {
    const rise = Math.min(1, this.age / 0.45), launch = this.life - this.throwT, k = Math.max(0, (this.age - launch) / this.throwT);
    const hz = 30 + 34 * rise + Math.sin(this.age * 3) * 3;
    const x = this.sx + (this.x - this.sx) * k, y = this.sy + (this.y - this.sy) * k, z = hz * (1 - k) + Math.sin(k * Math.PI) * 60;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y, this.size, this.size * 0.4, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.translate(x, y - z);
    ctx.rotate(this.age * this.spin);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 2);
    glow.addColorStop(0, 'rgba(255,240,200,0.5)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = glow; ctx.fillRect(-this.size * 2, -this.size * 2, this.size * 4, this.size * 4);
    ctx.beginPath();
    this.verts.forEach(([vx, vy], i) => ctx[i ? 'lineTo' : 'moveTo'](vx, vy));
    ctx.closePath();
    ctx.fillStyle = '#8b8170'; ctx.fill();
    ctx.strokeStyle = '#1b1610'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#c9bfa6';
    ctx.fillRect(-this.size * 0.4, -this.size * 0.5, this.size * 0.5, 2);
    ctx.restore();
  }
}

// Will-O-Wisp: a sinister bluish-white flame drifts out from Giratina, hovers over its spot and drops onto it.
export class WispFlame extends Effect {
  constructor(sx, sy, x, y, left) {
    super('air', left + 0.02);
    Object.assign(this, { sx, sy, x, y, drop: Math.min(0.3, left * 0.3), seed: rand(0, TAU) });
  }

  draw(ctx) {
    const travel = Math.min(1, this.age / Math.max(0.2, (this.life - this.drop) * 0.7)), dropK = Math.max(0, (this.age - (this.life - this.drop)) / this.drop);
    const e = 1 - (1 - travel) ** 2, x = this.sx + (this.x - this.sx) * e + Math.sin(this.age * 4 + this.seed) * 6 * (1 - dropK);
    const y = this.sy + (this.y - this.sy) * e, z = 70 * (1 - dropK) + 10 + Math.sin(this.age * 5 + this.seed) * 4;
    drawWisp(ctx, x, y - z, 9 + 2 * Math.sin(this.age * 14 + this.seed), this.age);
  }
}

// Dragon Breath: a roaring stream of violet-blue dragonfire from Giratina's mouth to the end of its line.
export class DragonBreath extends Effect {
  constructor(from, x, y, width, life = 0.75) {
    super('air', life);
    Object.assign(this, { from, x, y, width });
  }

  draw(ctx) {
    const o = this.from(), dx = this.x - o.x, dy = this.y - o.y, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, this.age / 0.12);
    const fade = Math.min(1, (this.life - this.age) / 0.25), L = d * reach;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(Math.atan2(dy, dx));
    const cone = (w, color, a) => {
      ctx.beginPath(); ctx.moveTo(0, -4);
      for (let s = 0; s <= 1.0001; s += 0.1) ctx.lineTo(L * s, -(4 + w * s) - Math.sin(s * 9 - this.age * 30) * 3 * s);
      for (let s = 1; s >= -0.0001; s -= 0.1) ctx.lineTo(L * s, (4 + w * s) + Math.sin(s * 8 - this.age * 26) * 3 * s);
      ctx.closePath(); ctx.globalAlpha = fade * a; ctx.fillStyle = color; ctx.fill();
    };
    cone(this.width * 0.62 + 2, G.void, 0.55);
    cone(this.width * 0.55, '#6b3fd4', 0.85);
    cone(this.width * 0.34, '#55c7d9', 0.85);
    cone(this.width * 0.14, '#efffff', 0.95);
    const n = lots() ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const t = (this.age * 2.6 + i / n) % 1, px = L * t, py = Math.sin(i * 7.7) * this.width * 0.4 * t, r = 3 + 6 * t;
      ctx.globalAlpha = fade * Math.sin(t * Math.PI) * 0.9;
      ctx.beginPath(); ctx.arc(px, py, r, 0, TAU);
      ctx.fillStyle = i % 2 ? '#8be3ef' : '#9a73ff'; ctx.fill();
      ctx.strokeStyle = G.void; ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.restore();
  }
}

// Hex: a wave of cursed purple-black energy rolls out from Giratina, ringed with glowing runes.
export class HexWave extends Effect {
  constructor(x, y, r0, r1, life = 0.9) {
    super('ground', life);
    Object.assign(this, { x, y, r0, r1 });
  }

  draw(ctx) {
    const p = Math.min(1, this.age / (this.life * 0.7)), r = this.r0 + (this.r1 - this.r0) * (1 - (1 - p) ** 2), fade = 1 - Math.max(0, this.age / this.life - 0.6) / 0.4;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(1, 0.6);
    for (const [lw, color, a] of [[16, G.void, 0.6], [10, '#5b2a86', 0.75], [3, '#e0b8ff', 0.95]]) {
      ctx.globalAlpha = fade * a; ctx.strokeStyle = color; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    }
    const n = lots() ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + this.age * 0.8;
      ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
      ctx.globalAlpha = fade;
      ctx.strokeStyle = G.void; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(5, 6); ctx.moveTo(5, -6); ctx.lineTo(-5, 6); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
      ctx.strokeStyle = '#ff8aa0'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}

// A column of earth glowing and cracking before Earth Power erupts along it.
export class LaneGlow extends Effect {
  constructor(x, r, life) {
    super('ground', life);
    Object.assign(this, { x, r });
  }

  draw(ctx) {
    const k = Math.min(1, this.age / this.life), pulse = 0.5 + 0.5 * Math.sin(this.age * 18);
    ctx.save();
    const g = ctx.createLinearGradient(this.x - this.r, 0, this.x + this.r, 0);
    g.addColorStop(0, 'rgba(217,138,58,0)'); g.addColorStop(0.5, `rgba(255,170,80,${(0.12 + 0.18 * k) * (0.7 + 0.3 * pulse)})`); g.addColorStop(1, 'rgba(217,138,58,0)');
    ctx.fillStyle = g;
    ctx.fillRect(this.x - this.r, BOUNDS.minY - 10, this.r * 2, BOUNDS.maxY - BOUNDS.minY + 20);
    ctx.strokeStyle = G.void; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let y = BOUNDS.minY; y <= BOUNDS.minY + (BOUNDS.maxY - BOUNDS.minY) * k; y += 12) ctx.lineTo(this.x + Math.sin(y * 0.4) * 5, y);
    ctx.stroke();
    ctx.strokeStyle = '#ffb35a'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }
}

// Earth Power: a spike of stone bursts up out of the floor, shaded and outlined, with a glowing seam, then
// crumbles back down.
export class EarthJet extends Effect {
  constructor(x, y, h = 90, life = 0.7) {
    super('air', life);
    Object.assign(this, { x, y, h, lean: rand(-0.25, 0.25), w: rand(16, 22) });
  }

  draw(ctx) {
    const p = this.age / this.life, up = 1 - (1 - Math.min(1, p / 0.18)) ** 3, sink = Math.max(0, (p - 0.55) / 0.45);
    const h = this.h * up * (1 - sink * 0.7), w = this.w, tip = { x: this.x + this.lean * h, y: this.y - h };
    if (h <= 1) return;
    ctx.save();
    ctx.globalAlpha = 1 - sink;
    ctx.beginPath(); ctx.moveTo(this.x - w / 2, this.y); ctx.lineTo(tip.x, tip.y); ctx.lineTo(this.x, this.y + 3); ctx.closePath();
    ctx.fillStyle = '#5a3a1e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(this.x, this.y + 3); ctx.lineTo(tip.x, tip.y); ctx.lineTo(this.x + w / 2, this.y); ctx.closePath();
    ctx.fillStyle = '#a8743c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(this.x - w / 2, this.y); ctx.lineTo(tip.x, tip.y); ctx.lineTo(this.x + w / 2, this.y); ctx.lineTo(this.x, this.y + 3); ctx.closePath();
    ctx.strokeStyle = '#1a0f06'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffb35a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(this.x + 1, this.y); ctx.lineTo(this.x + 1 + this.lean * h * 0.6, this.y - h * 0.6); ctx.stroke();
    ctx.restore();
  }
}

// A painted effect sprite (recoloured through one of Giratina's palettes) bursting at a spot.
export class ArtBurst extends Effect {
  constructor(name, ramp, x, y, size, life = 0.45, { lift = 0.5, angle = rand(-0.4, 0.4) } = {}) {
    super('air', life);
    Object.assign(this, { name, ramp, x, y, size, lift, angle });
  }

  draw(ctx) {
    const p = this.age / this.life, grow = 1 - (1 - Math.min(1, p / 0.35)) ** 2;
    paintArt(ctx, this.name, this.ramp, this.x, this.y, this.size * (0.45 + 0.65 * grow), { lift: this.lift, angle: this.angle, alpha: Math.min(1, (1 - p) * 2.2) });
  }
}

// Space erased: the floor inside the shape fades into black void, outlined in bone white with red scan lines
// running through it; then it fades back. Drawn on the floor, under the Pokémon.
export class Erasure extends Effect {
  constructor(shape, life = 1.1) {
    super('ground', life);
    Object.assign(this, { shape, seed: rand(0, 100) });
  }

  path(ctx) {
    const s = this.shape;
    ctx.beginPath();
    if (s.r) ctx.ellipse(s.x, s.y, s.r, s.r * 0.7, 0, 0, TAU);
    else ctx.rect(s.x, s.y, s.w, s.h);
  }

  draw(ctx) {
    const k = env(this.age, this.life, 0.18, 0.5);
    if (k <= 0) return;
    const s = this.shape, x0 = s.r ? s.x - s.r : s.x, y0 = s.r ? s.y - s.r * 0.7 : s.y, w = s.r ? s.r * 2 : s.w, h = s.r ? s.r * 1.4 : s.h;
    ctx.save();
    this.path(ctx);
    ctx.fillStyle = `rgba(2,0,4,${0.95 * k})`; ctx.fill();
    ctx.clip();
    for (let i = 0; i < 4; i++) {
      const y = y0 + ((this.age * 90 + i * h / 4 + this.seed) % h);
      ctx.fillStyle = `rgba(232,40,63,${0.6 * k})`; ctx.fillRect(x0, Math.floor(y), w, 1);
    }
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = `rgba(242,234,216,${0.8 * k})`;
      ctx.fillRect(Math.floor(x0 + ((i * 37 + this.seed * 7) % w)), Math.floor(y0 + ((i * 53 + this.seed * 3) % h)), 1, 1);
    }
    ctx.restore();
    ctx.save();
    this.path(ctx);
    ctx.strokeStyle = `rgba(242,234,216,${k})`; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
}

// Ley-line threads: thin red lines of light from Giratina to where it is about to strike, with motes of light
// running along them.
export class LeyThreads extends Effect {
  constructor(from, to, life) {
    super('ground', life);
    Object.assign(this, { from, to });
  }

  draw(ctx) {
    const k = env(this.age, this.life, 0.2, 0.2);
    if (k <= 0) return;
    ctx.save();
    for (const p of this.to) {
      const mx = (this.from.x + p.x) / 2, my = (this.from.y + p.y) / 2 + 24;
      for (const [lw, color] of [[3, `rgba(7,4,12,${0.8 * k})`], [1.2, `rgba(232,40,63,${k})`]]) {
        ctx.strokeStyle = color; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(this.from.x, this.from.y); ctx.quadraticCurveTo(mx, my, p.x, p.y); ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const t = (this.age * 1.4 + i / 3) % 1, u = 1 - t;
        const x = u * u * this.from.x + 2 * u * t * mx + t * t * p.x, y = u * u * this.from.y + 2 * u * t * my + t * t * p.y;
        ctx.fillStyle = G.bone; ctx.fillRect(Math.floor(x) - 1, Math.floor(y) - 1, 3, 3);
      }
    }
    ctx.restore();
  }
}

// Origin Forme's halo: an arc of small eyes behind Giratina's head that watch the player and blink now and then.
// Slow and calm; hidden while Giratina is out of sight.
export class EyeHalo extends Effect {
  constructor(boss, game) {
    super('ground', Infinity);
    Object.assign(this, { boss, game, grow: 0 });
  }

  update(dt) {
    this.age += dt;
    this.grow = Math.min(1, this.grow + dt / 0.8);
    const on = !this.dead && this.boss.alive && this.game.opponent === this.boss;
    if (!on) this.gone = true;
    return on;
  }

  draw(ctx) {
    const b = this.boss;
    if (b.hidden || b.vanished) return;
    const p = this.game.player, look = p && !p.hidden ? { x: p.x, y: p.y - p.bodyZ } : null;
    const cx = b.x, cy = b.y - b.z - b.headZ * 0.95, R = b.radius * 1.9;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI, cycle = (this.age + i * 0.9) % 4.6, blink = cycle < 0.16 ? Math.abs(cycle - 0.08) / 0.08 : 1;
      drawEye(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.75, i === 3 ? 14 : 10, this.grow * blink, look, { glow: false });
    }
  }
}

// A phantom of Giratina lunging out of a portal: its sprite frame in shadow, moving from `from` to `to`.
export class Phantom extends Effect {
  constructor(mon, from, to, life = 0.4, color = '#2a0a22') {
    super('air', life);
    const s = mon.sprite;
    Object.assign(this, { from, to, color, scale: Math.min(1.4, mon.drawScale ?? 1), snap: { a: s.anim, frame: s.frame, row: s.anim.rows > 1 ? mon.dir : 0 } });
  }

  draw(ctx) {
    const { a, frame, row } = this.snap;
    if (!a?.image) return;
    const p = this.age / this.life, e = 1 - (1 - p) ** 3, rise = Math.sin(p * Math.PI);
    const x = this.from.x + (this.to.x - this.from.x) * e, y = this.from.y + (this.to.y - this.from.y) * e - 26 * rise, w = a.fw * this.scale, h = a.fh * this.scale;
    blit(ctx, a.image, (frame + (a.offset ?? 0)) * a.fw, row * a.fh, a.fw, a.fh, Math.round(x - w / 2), Math.round(y - h / 2 - 10), w, h,
      { alpha: 0.8 * Math.min(1, (1 - p) * 3), flash: 0.85, flashColor: this.color });
  }
}

// Shadow plume: dark smoke rising out of a portal.
export function shadowSmoke(g, x, y, n = 12, reach = 40) {
  const count = Math.round(n * Math.max(0.4, quality().particles / 1200));
  for (let i = 0; i < count; i++) {
    const a = rand(0, TAU), d = rand(0, reach);
    g.particles.spawn({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.45, z: rand(0, 10), vx: rand(-14, 14), vy: rand(-6, 6), vz: rand(50, 130), gz: 0,
      life: rand(0.5, 0.95), size: rand(4, 8), sizeEnd: 1.5, colors: [G.crimson, '#4a1a3a', G.shadow, G.void] });
  }
}

// Embers that fall upward: the Distortion World's gravity.
export function riseMotes(g, x, y, n, spread = 120) {
  for (let i = 0; i < n; i++) {
    g.particles.spawn({ x: x + rand(-spread, spread), y: y + rand(-spread * 0.6, spread * 0.6), z: 0, vx: rand(-6, 6), vy: 0, vz: rand(40, 90), gz: 0,
      life: rand(0.9, 1.6), size: rand(2, 4), sizeEnd: 1, colors: [G.gold, G.ghost, '#7f6aa6'] });
  }
}

// ── Shadow Force, Giratina's signature move, as its ultimate ──
// The arena turns into its own reflection and shadow bursts from Giratina. It sinks into a rift and is gone.
// Rifts open around the foe one after another and phantoms of Giratina lunge out of them; then the rift under the
// foe yawns open, the floor is erased, and Giratina erupts from below. The Distortion World folds back in on the
// foe, and Giratina sinks away and returns to where it stood.
// Visual only (no flashes, no hit-pause); damage lands through a.strike with shares adding up to 1.
export function shadowForceUlt(a, g, u, t) {
  preloadGiratinaArt();
  preloadShadowForm();
  const home = { x: u.x, y: u.y };
  a.anim('Charge', 0.7);
  // 1. The arena goes almost black (until the eyes are all open, then the light comes back).
  g.spawn(new ScreenDim(1.7, 0.93, '3,0,6'));
  a.owned.push(g.spawn(new ShadowEruption(u.x, u.y, { reach: 120, life: 0.9, z: u.bodyZ })));
  sfx.roar();
  g.shake(4, 0.4);
  // 2. Rifts tear open all over the dark, one after another, each with an eye staring at the foe. They seal as the
  // arena returns to normal.
  const baseY = BOUNDS.minY + 265, spots = [];
  for (let y = BOUNDS.minY + 14, row = 0; y < BOUNDS.maxY - 20; y += 62, row++) {
    for (const x of row % 2 ? [70, 180, 290] : [120, 240]) spots.push({ x: clampX(x + rand(-28, 28)), y: y + rand(-12, 12) });
  }
  spots.sort(() => Math.random() - 0.5).forEach((p, i) => {
    const at = 0.3 + i * 0.03;
    a.later(at, () => {
      g.spawn(new RealityTear(p.x, p.y, rand(55, 100), rand(-0.5, 0.5), 1.75 - at, t));
      if (i % 4 === 0) sfx.zap(0.25);
    });
  });
  // 3. With the arena back to normal, its shadow form rises (low enough to clear the HP bars at the top of the
  // screen) and stays there, looming, through the whole attack, sinking as Giratina returns.
  a.later(1.75, () => {
    a.owned.push(g.spawn(new ShadowForm(180, baseY, { life: 3.1, game: g })));
    for (let i = 0; i < 3; i++) a.later(0.2 + i * 0.35, () => shadowSmoke(g, 180 + rand(-90, 90), baseY, 6, 30));
  });
  // Giratina itself sinks into a rift as the dark falls.
  a.later(0.35, () => {
    a.owned.push(g.spawn(new DistortionPortal(u.x, u.y, u.radius * 1.5, 0.75)));
    for (let i = 0; i < 3; i++) g.spawn(new Afterimage(u, 0.25 + i * 0.1, G.blood));
    shadowSmoke(g, u.x, u.y, 18, u.radius);
    Object.assign(u, { invuln: true, phasing: true, vanished: true });
    sfx.whoosh();
  });
  // 4. Then Giratina attacks: rifts open around the foe and phantoms lunge out of them.
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI / 2 + i * (TAU / 4) + 0.6;
    a.later(2.4 + i * 0.2, () => {
      const p = { x: clampX(t.x + Math.cos(ang) * 78), y: clampY(t.y + Math.sin(ang) * 56) };
      a.owned.push(g.spawn(new DistortionPortal(p.x, p.y, 26, 0.6, { watch: t })));
      shadowSmoke(g, p.x, p.y, 6, 18);
      sfx.zap(0.35);
      a.later(0.12, () => {
        g.spawn(new Phantom(u, p, { x: t.x, y: t.y }, 0.32));
        g.spawn(new ClawMarks(t.x, t.y, 40, { kind: 'shadow', ang: ang + Math.PI / 2, z: t.bodyZ }));
        g.shake(3, 0.12);
        sfx.slash();
        a.strike(0.08, { customArt: true, knockback: 30, stagger: 0.25 });
      });
    });
  }
  // The rift under the foe yawns open and the floor is erased…
  a.later(3.2, () => {
    g.spawn(new ReverseWorld(g, 1.8, 1));
    a.owned.push(g.spawn(new DistortionPortal(t.x, t.y, 56, 1.1, { follow: t, eye: false })));
    g.spawn(new Erasure({ x: t.x, y: t.y, r: 96 }, 1.6));
    let pull = 0.35;
    a.ticks.push(dt => {
      if ((pull -= dt) <= 0) return;
      for (let i = 0, n = emitCount(a, 'giratina-pull', 4, dt); i < n; i++) {
        const ang = rand(0, TAU), d = rand(70, 130);
        g.particles.spawn({ x: t.x + Math.cos(ang) * d, y: t.y + Math.sin(ang) * d * 0.5, z: rand(0, 30), vx: -Math.cos(ang) * d / 0.35, vy: -Math.sin(ang) * d * 0.5 / 0.35, vz: 0, gz: 0,
          life: 0.35, size: rand(2, 4), sizeEnd: 1, colors: [G.crimson, G.ghost, G.void] });
      }
    });
    g.shake(3, 0.35);
    sfx.zap(0.6);
  });
  // …and Giratina erupts from below.
  a.later(3.55, () => {
    Object.assign(u, { x: t.x, y: t.y, vanished: false, zOverride: 0 });
    u.face(t.x, t.y + 1);
    a.anim('Attack', 1.5);
    let k = 0;
    a.ticks.push(dt => {
      if (k >= 1) return;
      k = Math.min(1, k + dt / 0.4);
      u.zOverride = 96 * Math.sin(k * Math.PI);
      if (k >= 1) u.zOverride = 0;
    });
    g.spawn(new ShadowEruption(t.x, t.y, { reach: 120, life: 0.8 }));
    shadowSmoke(g, t.x, t.y, 30, 50);
    for (const [r1, life, color, width] of [[200, 0.6, G.void, 9], [160, 0.5, G.crimson, 4], [90, 0.4, G.bone, 2]]) g.spawn(new Ring(t.x, t.y, { r0: 10, r1, life, color, width }));
    g.marks.fracture(t.x, t.y, 60, 7);
    g.marks.energy(t.x, t.y, 50, G.rgb, 6);
    debris(g, t.x, t.y, 26, 200);
    dustCloud(g, t.x, t.y, 14, 6);
    g.shake(9, 0.5);
    sfx.roar();
    sfx.explosion();
    a.strike(0.5, { customArt: true, knockback: 200, stagger: 0.7 });
  });
  // The Distortion World folds back in on the foe.
  a.later(4.05, () => {
    g.spawn(new Ring(t.x, t.y, { r0: 230, r1: 6, life: 0.35, color: G.crimson, width: 5 }));
    g.spawn(new Ring(t.x, t.y, { r0: 200, r1: 6, life: 0.3, color: G.void, width: 8 }));
    g.spawn(new Glow(t.x, t.y, t.bodyZ, 54, [120, 30, 80], 0.4));
    g.shake(6, 0.3);
    sfx.clang?.();
    a.strike(0.18, { customArt: true, knockback: 140, stagger: 0.4 });
  });
  // It sinks away and returns to where it stood.
  a.later(4.4, () => {
    g.spawn(new DistortionPortal(u.x, u.y, u.radius * 1.3, 0.5));
    shadowSmoke(g, u.x, u.y, 10, u.radius);
    Object.assign(u, { vanished: true, zOverride: null });
  });
  a.later(4.7, () => {
    g.spawn(new DistortionPortal(home.x, home.y, u.radius * 1.3, 0.55));
    shadowSmoke(g, home.x, home.y, 10, u.radius);
    Object.assign(u, { x: home.x, y: home.y, vanished: false, invuln: false, phasing: false });
  });
  a.end(5.05);
}
