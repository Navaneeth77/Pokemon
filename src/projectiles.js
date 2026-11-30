import { applyHit, dodgesHit, segmentDist, segmentClosest } from './combat.js';
import { rand, perFrame, Ring, Glow, Spike, iceShatter, leafBurst, debris, dustCloud } from './effects.js';
import { BOUNDS } from './arena.js';
import { skyLegend, PressureWave } from './legendary-effects.js';
import { showShotTrail } from './move-presentation.js';

const SPHERE_COLORS = {
  aura: ['#112751', '#3287ed', '#b3edff', '92,173,255'],
  moon: ['#48264f', '#c77ab7', '#fff0f5', '245,166,228'],
  mist: ['#3b254a', '#ce81bb', '#ffdef1', '229,156,207'],
  psychic: ['#37164b', '#a24bd2', '#ffae9b', '188,104,237'],
  nature: ['#253e22', '#6ca942', '#e3ffaa', '155,222,84'],
};

export function drawChargedSphere(ctx, x, y, r, age, style = 'aura', angle) {
  const [core, shell, light, rgb] = SPHERE_COLORS[style];
  ctx.save();
  ctx.translate(x, y);
  if (angle !== undefined) {
    ctx.save();
    ctx.rotate(angle);
    for (let i = 3; i > 0; i--) {
      ctx.globalAlpha = 0.23 - i * 0.046;
      ctx.fillStyle = i % 2 ? shell : light;
      ctx.beginPath();
      ctx.ellipse(-r * i * 0.74, Math.sin(age * 27 + i * 2.1) * r * 0.34, r * (1 - i * 0.15), r * (0.58 - i * 0.1), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const halo = ctx.createRadialGradient(0, 0, r * 0.54, 0, 0, r * 1.6);
  halo.addColorStop(0, `rgba(${rgb},0.71)`);
  halo.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
  const shading = ctx.createRadialGradient(-r * 0.29, -r * 0.28, r * 0.08, 0, 0, r);
  shading.addColorStop(0, core);
  shading.addColorStop(0.63, core);
  shading.addColorStop(0.87, shell);
  shading.addColorStop(1, light);
  ctx.fillStyle = shading;
  ctx.beginPath();
  ctx.arc(0, 0, r * (0.96 + Math.sin(age * 20) * 0.04), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function sphereContact(g, x, y, z, moon = false, size = 1) {
  const color = moon ? '#ffd1ee' : '#b8edff';
  const rgb = moon ? [255, 143, 219] : [93, 171, 255];
  g.spawn(new Glow(x, y, z, 39 * size, rgb, 0.35));
  for (const [radius, life] of [[25, 0.19], [48, 0.36]]) {
    g.spawn(new Ring(x, y, { z, r0: 4, r1: radius * size, life, color, width: 3, layer: 'air' }));
  }
  if (!moon) {
    g.marks.fracture(x, y, 26 * size, 5);
    debris(g, x, y, 8, 130);
  } else g.marks.energy(x, y, 26 * size, rgb, 5);
}

export function drawOrbCore(ctx, x, y, style, age, scale = style.scale ?? 1) {
  const pulse = (1 + Math.sin(age * 30) * 0.12) * scale;
  const [r, g, b] = style.glow;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, 15 * pulse);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.95)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(x - 16 * pulse, y - 16 * pulse, 32 * pulse, 32 * pulse);
  ctx.fillStyle = style.core;
  ctx.beginPath();
  ctx.arc(x, y, 4.5 * scale, 0, Math.PI * 2);
  ctx.fill();
}

class Projectile {
  constructor(game, user, move, x, y, z, angle, speed, maxDist, radius) {
    Object.assign(this, { game, user, target: user.foe, move, x, y, x0: x, y0: y, z0: z, angle, speed, maxDist, radius });
    this.layer = 'air';
    this.isProjectile = true;
    this.age = 0;
    this.traveled = 0;
    this.dead = false;
    this.stack = {};
    this.span = Math.max(30, Math.hypot(this.target.x - x, this.target.y - y));
    this.elem = move.type; // element used for projectile-vs-attack reactions
    this.reacted = new Set();
  }

  // Height descends from the launch point toward the target's body height.
  get z() {
    const k = Math.min(1, this.traveled / this.span);
    return this.z0 + (this.target.bodyZ - this.z0) * k;
  }

  outside() {
    return this.x < BOUNDS.minX - 40 || this.x > BOUNDS.maxX + 40 || this.y < BOUNDS.minY - 70 || this.y > BOUNDS.maxY + 40;
  }

  hitOpts(extra) {
    // One shot of a split volley carries its part of the move's power.
    return {
      dirX: Math.cos(this.angle), dirY: Math.sin(this.angle), stack: this.stack, afterStack: this.afterStack,
      ...(this.part && { power: Math.max(1, Math.round(this.move.power * this.part)) }), ...extra,
    };
  }

  update(dt) {
    // Already spent (a reaction or a clash can end it before its own update).
    if (this.dead) return false;
    this.age += dt;
    // The foe it was thrown at switched out: it flies on at whoever took that place.
    const foe = this.user.foe;
    if (foe && foe !== this.target && foe.side === this.target.side) this.target = foe;
    const step = this.speed * dt, px = this.x, py = this.y;
    this.x += Math.cos(this.angle) * step;
    this.y += Math.sin(this.angle) * step;
    this.traveled += step;
    this.trail(dt);
    const t = this.target;
    // Contact is checked along the whole path travelled this frame, so a fast shot can't skip past a target.
    if (t.alive && !t.hidden && segmentDist(t.x, t.y, px, py, this.x, this.y) <= this.radius + t.radius) {
      // Invulnerable (a move's own i-frames, flying up, digging): it passes through.
      if (t.invuln) { /* flies on */ }
      // A dodge: it flies through, and the dodge counts (DODGED!, ultimate charge) unless No Guard is in play.
      else if (dodgesHit(this.game, this.user, t, {}, this.volley ?? this.stack)) { /* flies on */ }
      else { Object.assign(this, segmentClosest(t.x, t.y, px, py, this.x, this.y)); this.impact(true); return !this.dead; }
    }
    // Its reach is how far from where it was thrown it gets (a shot that curves in a fan still reaches as far), with a
    // cap on the path so nothing circles for ever.
    if (Math.hypot(this.x - this.x0, this.y - this.y0) >= this.maxDist || this.traveled >= this.maxDist * 1.6 || this.outside()) this.impact(false);
    return !this.dead;
  }
}

export class AirBlade extends Projectile {
  constructor(game, user, move, x, y, z, angle) {
    super(game, user, move, x, y, z, angle, 330, move.range, 8);
    this.elem = 'flying';
    showShotTrail(game, this, move);
  }

  trail(dt) {
    if (perFrame(0.6, dt)) {
      this.game.particles.spawn({
        x: this.x, y: this.y, z: this.z, vx: rand(-12, 12), vy: rand(-12, 12), life: 0.25,
        size: 2, colors: ['#e9fbff', '#a6e9ff'],
      });
    }
  }

  impact(hit) {
    this.dead = true;
    const z = this.z;
    for (let i = 0; i < 12; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(50, 130);
      this.game.particles.spawn({
        x: this.x, y: this.y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, drag: 5,
        life: 0.25, size: 2, colors: ['#ffffff', '#bdf0ff'],
      });
    }
    this.game.spawn(new Ring(this.x, this.y, { z, r0: 3, r1: 18, life: 0.22, color: '#dff7ff', width: 2, layer: 'air' }));
    if(skyLegend(this.user))this.game.spawn(new PressureWave(this.x,this.y,32,'air',z));
    if (hit) applyHit(this.game, this.user, this.target, this.move, this.hitOpts({ knockback: 110, stagger: 0.25, flinchChance: 0.3 }));
  }

  draw(ctx) {
    const z = this.z;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 3; i >= 0; i--) {
      ctx.save();
      ctx.translate(this.x - Math.cos(this.angle) * i * 7, this.y - Math.sin(this.angle) * i * 7 - z);
      ctx.rotate(this.angle);
      if(skyLegend(this.user))ctx.scale(1.4,1.4);
      ctx.globalAlpha = i === 0 ? 1 : 0.35 / i;
      ctx.beginPath();
      ctx.arc(-7, 0, 11, -1.15, 1.15);
      ctx.strokeStyle = '#2f7fa8';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.strokeStyle = '#8fe3ff';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}

// Energy projectiles that differ by style: look, speed, trail, impact and the ground mark left behind.
export const ORBS = {
  grass: {
    speed: 210, radius: 10, glow: [130, 235, 90], core: '#f6ffe6', knockback: 120, leaves: true,
    trail: ['#e0ffc0', '#8ad84f', '#3f8f2c'],
    mark: (g, x, y) => { g.marks.energy(x, y, 13, [110, 220, 80]); g.marks.leaves(x, y, 12); },
  },
  ice: {
    speed: 380, radius: 6, shard: true, glow: [150, 230, 255], knockback: 50,
    trail: ['#ffffff', '#c8f2ff'], mark: (g, x, y) => g.marks.frost(x, y, 7),
  },
  aura: {
    speed: 290, radius: 9, sphere: true, glow: [90, 150, 255], core: '#eef6ff', knockback: 200,
    trail: ['#dff0ff', '#6aa8ff', '#2a5ad8'], mark: (g, x, y) => g.marks.energy(x, y, 13, [90, 150, 255]),
  },
  ghost: {
    speed: 240, radius: 10, glow: [130, 70, 200], core: '#24122e', knockback: 120,
    trail: ['#c8a0ff', '#7a48b8', '#2a1838'], mark: (g, x, y) => g.marks.energy(x, y, 13, [110, 60, 170]),
  },
  poison: {
    speed: 220, radius: 9, glow: [180, 70, 200], core: '#f0c0ff', knockback: 100,
    trail: ['#e0a0f0', '#a040a0', '#5a1f5a'], mark: (g, x, y) => g.marks.energy(x, y, 14, [160, 60, 170]),
  },
  shuriken: {
    speed: 360, radius: 8, shape: 'shuriken', glow: [90, 170, 255], knockback: 70,
    trail: ['#ffffff', '#9fd8ff', '#3a8ae8'], mark: (g, x, y) => g.marks.wet(x, y, 7),
  },
  star: {
    speed: 330, radius: 7, shape: 'star', glow: [255, 230, 120], knockback: 50, homing: 2.2,
    trail: ['#ffffff', '#fff2a8', '#ffd040'], mark: () => {},
  },
  moon: {
    speed: 200, radius: 15, scale: 1.8, glow: [255, 160, 210], core: '#fff4fa', knockback: 260,
    trail: ['#ffffff', '#ffc8e4', '#f080b0'], mark: (g, x, y) => { g.marks.energy(x, y, 26, [255, 150, 210], 5); g.marks.fracture(x, y, 22, 5); },
  },
  // Extreme Evoboost: one orb per Eeveelution colour.
  evo: {
    speed: 280, radius: 8, glow: [255, 255, 255], core: '#ffffff', knockback: 70, evo: true,
    trail: ['#ffffff', '#ffe8a0', '#ffb070'], mark: () => {},
  },
};
const orb = (glow, core, trail, mark, extra = {}) => ({ speed: 260, radius: 9, glow, core, knockback: 120, trail, mark, ...extra });
const energyMark = (rgb, r = 13) => (g, x, y) => g.marks.energy(x, y, r, rgb);
const FIRE_TRAIL = ['#fff0a0', '#ff9a3a', '#b8461c'];
Object.assign(ORBS, {
  fire: orb([255, 140, 60], '#fff2c0', FIRE_TRAIL, (g, x, y) => g.marks.scorch(x, y, 12)),
  bigFire: orb([255, 120, 40], '#fff6d0', FIRE_TRAIL, (g, x, y) => { g.marks.scorch(x, y, 20); g.marks.fracture(x, y, 14, 5); },
    { radius: 13, scale: 1.6, speed: 230, knockback: 210 }),
  water: orb([90, 160, 255], '#e6f6ff', ['#ffffff', '#86ccff', '#3a8ae8'], (g, x, y) => g.marks.wet(x, y, 12)),
  psy: orb([255, 120, 200], '#fff0fa', ['#ffe0f0', '#ff8ad0', '#c040a0'], energyMark([255, 120, 200]), { speed: 300 }),
  fairy: orb([255, 170, 220], '#fff6fb', ['#ffffff', '#ffc8e4', '#f080b0'], energyMark([255, 160, 210], 16), { radius: 11, scale: 1.2, speed: 230, knockback: 160 }),
  dark: orb([90, 50, 120], '#1a0f24', ['#c8a0ff', '#6a3a8a', '#2a1838'], energyMark([110, 60, 170])),
  gem: orb([255, 150, 200], '#ffffff', ['#ffffff', '#ffc0e0', '#c0508a'], (g, x, y) => g.marks.fracture(x, y, 7, 4), { radius: 6, scale: 0.7, speed: 340, knockback: 60 }),
  leaf: orb([130, 235, 90], '#f6ffe6', ['#e0ffc0', '#8ad84f', '#3f8f2c'], (g, x, y) => g.marks.leaves(x, y, 7),
    { radius: 6, scale: 0.65, speed: 300, knockback: 50, homing: 1.8, leaves: true }),
  stormLeaf: orb([150, 245, 100], '#ffffff', ['#ffffff', '#b8ff7a', '#3f8f2c'], (g, x, y) => g.marks.leaves(x, y, 10),
    { radius: 8, scale: 0.85, speed: 330, knockback: 70, homing: 2.6, leaves: true }),
  electric: orb([255, 230, 90], '#ffffff', ['#ffffff', '#fff27a', '#e0b000'], (g, x, y) => g.marks.burn(x, y, 9), { speed: 320, radius: 8 }),
  mud: orb([150, 110, 60], '#e8d0a0', ['#d8b878', '#8a6630', '#4a3418'], (g, x, y) => g.marks.fracture(x, y, 9, 4), { speed: 250, radius: 9 }),
  rock: orb([170, 150, 110], '#e8dcc0', ['#e8dcc0', '#a08a60', '#5a4a30'], (g, x, y) => g.marks.fracture(x, y, 8, 4), { speed: 280, radius: 8, knockback: 110 }),
  bigRock: orb([170, 150, 110], '#f0e6d0', ['#e8dcc0', '#a08a60', '#5a4a30'], (g, x, y) => { g.marks.fracture(x, y, 16, 6); },
    { radius: 12, scale: 1.4, speed: 220, knockback: 200 }),
  bug: orb([170, 220, 70], '#f6ffd8', ['#f0ffd0', '#a8d848', '#5a7a20'], energyMark([150, 210, 70])),
  needle: orb([200, 230, 120], '#ffffff', ['#ffffff', '#d8f080', '#88c040'], () => {}, { radius: 5, scale: 0.6, speed: 380, knockback: 40 }),
  steel: orb([190, 200, 220], '#ffffff', ['#ffffff', '#c8d0e0', '#6a7488'], energyMark([180, 190, 210]), { homing: 2, speed: 270 }),
  wind: orb([210, 240, 255], '#ffffff', ['#ffffff', '#cfeaff', '#8ab8d8'], () => {}, { radius: 12, scale: 1.4, speed: 240, knockback: 200 }),
  dragon: orb([140, 100, 255], '#f0e8ff', ['#e8e0ff', '#8a6aff', '#3a2a90'], energyMark([130, 90, 240]), { speed: 330, radius: 7 }),
  bigAura: orb([90, 150, 255], '#eef6ff', ['#dff0ff', '#6aa8ff', '#2a5ad8'], (g, x, y) => { g.marks.energy(x, y, 20, [90, 150, 255], 5); g.marks.fracture(x, y, 14, 5); },
    { radius: 13, scale: 1.6, speed: 230, knockback: 230 }),
});
// Element of each orb style (Tri Attack's orbs carry their own element).
const STYLE_ELEM = {
  fire: 'fire', bigFire: 'fire', water: 'water', shuriken: 'water', ice: 'ice', electric: 'electric', grass: 'grass', leaf: 'grass', stormLeaf: 'grass',
  mud: 'ground', rock: 'rock', bigRock: 'rock', bug: 'bug', needle: 'bug', steel: 'steel', wind: 'flying', dragon: 'dragon', bigAura: 'fighting', psy: 'psychic', fairy: 'fairy', moon: 'fairy', dark: 'dark', ghost: 'ghost', poison: 'poison', aura: 'fighting', gem: 'rock',
};

const EVO_COLORS = [[255, 120, 70], [80, 150, 255], [255, 220, 60], [190, 120, 255], [60, 50, 80], [120, 220, 110], [120, 210, 255]];

export class Orb extends Projectile {
  constructor(game, user, move, x, y, z, angle, style, variant = 0) {
    let s = ORBS[style];
    if (s.evo) {
      const [R, G, B] = EVO_COLORS[variant % EVO_COLORS.length];
      s = { ...s, glow: [R, G, B], trail: ['#ffffff', `rgb(${R},${G},${B})`, `rgb(${R >> 1},${G >> 1},${B >> 1})`] };
    }
    // Charged shots fly bigger and hit harder (power is already scaled on the move itself).
    const k = 1 + 0.6 * (move.chargeLevel ?? 0);
    const sphere = s.sphere ? move.targeting : null;
    super(game, user, move, x, y, z, angle, sphere?.speed ?? s.speed, sphere?.range ?? move.range, (sphere?.hitbox ?? s.radius) * k);
    this.s = k > 1 ? { ...s, scale: (s.scale ?? 1) * k, knockback: s.knockback * k } : s;
    this.power = move.power;
    this.elem = STYLE_ELEM[style] ?? move.type;
    showShotTrail(game, this, move, s.trail[1] ?? s.trail[0]);
  }

  update(dt) {
    // Homing projectiles (Swift) curve toward the target.
    const t = this.target;
    // Within the move's tracking limits (targeting.js): turn rate, tracking time and total turn.
    const P = this.move.targeting, rate = P?.track ?? this.s.homing ?? 0;
    if (rate && t.alive && !t.hidden && this.age >= (P?.spreadT ?? 0) && this.age <= (P?.trackTime ?? Infinity) && (this.turned ?? 0) < (P?.maxTurn ?? Infinity)) {
      const want = Math.atan2(t.y - this.y, t.x - this.x), left = (P?.maxTurn ?? Infinity) - (this.turned ?? 0);
      const k = Math.max(-left, Math.min(left, Math.max(-rate * dt, Math.min(rate * dt, Math.atan2(Math.sin(want - this.angle), Math.cos(want - this.angle))))));
      this.angle += k;
      this.turned = (this.turned ?? 0) + Math.abs(k);
    }
    // A look that plays just before the shot arrives (moves.js dress): when the foe is `lead` seconds of flight away.
    const nr = this.onNear;
    if (nr && !nr.done && t.alive && !t.hidden && Math.hypot(t.x - this.x, t.y - this.y) <= this.speed * nr.lead + this.radius + t.radius) { nr.done = true; nr.fn(); }
    return super.update(dt);
  }

  trail(dt) {
    const s = this.trailColors ? { ...this.s, trail: this.trailColors } : this.s, back = this.angle + Math.PI;
    // Roots ploughing along the ground leave vines springing up in their wake (Frenzy Plant; visual only).
    if (this.look?.wake && this.traveled - (this.lastWake ?? 0) >= 18) {
      this.lastWake = this.traveled;
      const sp = this.game.spawn(new Spike(this.x, this.y, this.look.wake, 0.45));
      if (sp) sp.hs = 0.7;
    }
    if (s.sphere && !this.game.headless && this.traveled - (this.lastFracture ?? 0) >= 27) {
      this.lastFracture = this.traveled;
      this.game.marks.fracture(this.x, this.y, 9, 4);
      dustCloud(this.game, this.x, this.y, 3, 3);
    }
    // 1 or 2 particles per 60 Hz frame, emitted by elapsed time so faster screens don't double them.
    const rate = (s.shard || (s.leaves && this.move.id !== 'leafStorm') ? 1 : 2) * 60;
    this.emit = (this.emit ?? 0) + rate * dt;
    for (; this.emit >= 1; this.emit--) {
      this.game.particles.spawn({
        x: this.x + rand(-3, 3), y: this.y + rand(-3, 3), z: this.z + rand(-3, 3),
        vx: Math.cos(back) * 30 + rand(-12, 12), vy: Math.sin(back) * 30 + rand(-12, 12),
        life: rand(0.2, 0.35), size: s.shard ? 2 : rand(3, 5), sizeEnd: 1, colors: s.trail,
      });
    }
  }

  impact(hit) {
    this.dead = true;
    const g = this.game, s = this.trailColors ? { ...this.s, trail: this.trailColors, glow: this.glowRgb } : this.s, z = this.z;
    for (let i = 0; i < 16; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(50, 150);
      g.particles.spawn({
        x: this.x, y: this.y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: rand(-10, 50), drag: 4,
        life: rand(0.25, 0.45), size: rand(2, 4), sizeEnd: 1, colors: s.trail,
      });
    }
    if (s.shard) iceShatter(g, this.x, this.y, z);
    else {
      g.spawn(new Glow(this.x, this.y, z, 30, s.glow, 0.3));
      g.spawn(new Ring(this.x, this.y, { z, r0: 4, r1: 26, life: 0.3, color: s.trail[1], width: 3, layer: 'air' }));
    }
    if (s.leaves) leafBurst(g, this.x, this.y, z, 10);
    if (!this.noMark) s.mark(g, this.x, this.y);
    if (hit && s.sphere) sphereContact(g, this.x, this.y, z);
    if (hit) applyHit(g, this.user, this.target, this.move, this.hitOpts({ knockback: s.knockback, stagger: 0.3, hitstop: 0.03 }));
    // The move's own landing look (moves.js dress), after the hit so it plays on the foe as it reels.
    this.onLand?.(hit);
  }

  draw(ctx) {
    // Drawn as what the move throws instead (moves.js dress).
    if (this.look) return;
    const s = this.s, cy = this.y - this.z;
    if (s.sphere) return drawChargedSphere(ctx, this.x, cy, 13, this.age, 'aura', this.angle);
    if (s.leaves && this.move.id !== 'leafStorm' && (s.homing || this.move.presentation === 'volley')) {
      this.drawLeaf(ctx, cy);
      return;
    }
    if (s.shape) {
      this.drawShape(ctx, cy);
      return;
    }
    if (s.shard) {
      ctx.save();
      ctx.translate(this.x, cy);
      ctx.rotate(this.angle);
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(0, -2.4);
      ctx.lineTo(-6, 0);
      ctx.lineTo(0, 2.4);
      ctx.closePath();
      ctx.fillStyle = '#e8fbff';
      ctx.fill();
      ctx.strokeStyle = '#4fb2d8';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      return;
    }
    drawOrbCore(ctx, this.x, cy, s, this.age);
  }

  drawLeaf(ctx, cy) {
    const { s } = this, scale = (s.scale ?? 1) * 1.4;
    ctx.save();
    ctx.translate(this.x, cy);
    ctx.rotate(this.angle + Math.sin(this.age * 20) * 0.5);
    ctx.scale(scale, scale);
    ctx.fillStyle = s.trail[1];
    ctx.strokeStyle = s.trail[2];
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.quadraticCurveTo(-1, -7, -8, 1);
    ctx.quadraticCurveTo(1, 6, 9, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = s.trail[0];
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.quadraticCurveTo(0, -1, 7, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Spinning water shuriken or Swift star.
  drawShape(ctx, cy) {
    const s = this.s, points = s.shape === 'star' ? 5 : 4, outer = s.shape === 'star' ? 6 : 8, inner = outer * 0.38;
    ctx.save();
    ctx.translate(this.x, cy);
    ctx.rotate(this.age * 18);
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? inner : outer, a = (i / (points * 2)) * Math.PI * 2;
      if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.moveTo(r, 0);
    }
    ctx.closePath();
    ctx.fillStyle = s.trail[1];
    ctx.fill();
    ctx.strokeStyle = s.trail[2];
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
