// Effects for the regular-move audit (29–30 Nov 2026): each regular move should look like its official description.
// Everything is visual only and drawn in the game's pixel style, with a 1-px dark outline so it reads on the snowy and
// sandy arenas, and nothing covers the Pokémon it is on. Used by the sequence steps in move-sequence.js.
import { Effect, rand, MISSILE_SHAPES, UPRIGHT } from './effects.js';

const TAU = Math.PI * 2;
const px = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
export const OUT = '#1b1b2a';
const rgbStr = ([R, G, B]) => `rgb(${R},${G},${B})`;

// ── Pixel icons ─────────────────────────────────────────────────────────────────────────────────────────────────
// Each icon is a small pixel map. `#` is the icon's colour, `w` white, `k` the outline colour and the other letters
// fixed colours. It is baked once per colour with a 1-px outline round its silhouette and drawn at whole-pixel scale.
const PAL = { w: '#ffffff', k: OUT, l: '#e8ecf4', s: '#c8d0e0', g: '#3f9a3a', G: '#7ad050', y: '#ffd04a', Y: '#fff6c0', b: '#6a4a2a', r: '#e8403a', p: '#ffb0d0', B: '#9fd0f0', d: '#8a7a9a' };
const MAPS = {
  heart: ['.###.###.', '##w######', '#w#######', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  note: ['...##..', '...#.#.', '...#..#', '...#..#', '...#...', '...#...', '.###...', '####...', '####...', '.##....'],
  // The same lavender z as a sleeping Pokémon's (pokemon.js drawSleep uses this map too).
  zzz: ['......#####', '.........#.', '........#..', '.......#...', '......#####', '####.......', '..#........', '.#.........', '####.......'],
  z: ['####', '..#.', '.#..', '####'],
  anger: ['.##...##.', '##.....##', '#.......#', '.........', '#.......#', '##.....##', '.##...##.'],
  eye: ['...kkkkk...', '.kkwwwwwkk.', 'kwww###wwwk', 'kww##k##wwk', 'kwww###wwwk', '.kkwwwwwkk.', '...kkkkk...'],
  tear: ['..#..', '.###.', '.###.', '##w##', '#w###', '#####', '.###.'],
  question: ['.###.', '#...#', '....#', '...#.', '..#..', '..#..', '.....', '..#..'],
  exclaim: ['###', '###', '###', '###', '.#.', '.#.', '...', '.#.'],
  lock: ['..sss..', '.s...s.', '.s...s.', '#######', '###k###', '###k###', '#######'],
  sparkle: ['...#...', '...#...', '..#w#..', '##www##', '..#w#..', '...#...', '...#...'],
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'],
  bell: ['...#...', '..###..', '.##Y##.', '.##Y##.', '.#####.', '#######', '#######', '...k...'],
  moon: ['...###..', '.####...', '.###....', '###.....', '###.....', '###.....', '.###....', '.####...', '...###..'],
  sun: ['.....#.....', '.#...#...#.', '..#.....#..', '....###....', '...##Y##...', '##.#####.##', '...#####...', '....###....', '..#.....#..', '.#...#...#.', '.....#.....'],
  swirl: ['..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#.#.#.#', '#.#..#..#', '#..#....#', '.#..####.', '..#......'],
  ghost: ['..####..', '.######.', '##k##k##', '##k##k##', '########', '########', '########', '#.##.##.'],
  skull: ['.######.', '########', '#kk##kk#', '#kk##kk#', '########', '.##k###.', '..#.#.#.'],
  whisper: ['.#########.', '###########', '##k##k##k##', '###########', '.#########.', '..##.......', '.#.........'],
  reticle: ['.....#.....', '...##.##...', '..#.....#..', '.#.......#.', '.#.......#.', '##...#...##', '.#.......#.', '.#.......#.', '..#.....#..', '...##.##...', '.....#.....'],
  sweat: ['..#..', '.###.', '##w##', '#w###', '#####', '.###.'],
  hand: ['.#.#.#..', '.#.#.#..', '.#.#.#.#', '.#####.#', '.######.', '.######.', '..####..'],
  finger: ['.#..', '.#..', '.#..', '.###', '####', '####', '.##.'],
  clap: ['#.#....#.#', '#.#.##.#.#', '###.##.###', '###....###', '.##....##.'],
  baton: ['.......##', '......###', '.....###.', '....###..', '...###...', '..###....', '.www.....', 'www......', 'ww.......'],
  chili: ['g........', '.g###....', '.#######.', '..######w', '....####.'],
  berry: ['...g...', '..gg...', '.#####.', '##w####', '#w#####', '#######', '.#####.'],
  gear: ['...#...', '.#####.', '.##k##.', '##kkk##', '.##k##.', '.#####.', '...#...'],
  bubble: ['.BBBB.', 'Bw...B', 'B....B', 'B....B', 'B....B', '.BBBB.'],
  feather: ['.....##', '....###', '...###.', '..###..', '.###...', '.##....', 'k......'],
  cotton: ['.##.##.', '#######', '#######', '.#####.', '#######', '.##.##.'],
  seed: ['..G..', '.###.', '##w##', '#####', '.###.'],
  leaf: ['...##', '..###', '.#g##', '##g#.', '#g#..', 'g....'],
  laugh: ['#.......#.....', '#...##..#...##', '###...#.###...#', '#.#.###.#.#.###', '#.#.###.#.#.###'],
  kiss: ['.##.##.', '#######', 'kkkkkkk', '#######', '.#####.'],
  down: ['.###.', '.###.', '.###.', '#####', '.###.', '..#..'],
  up: ['..#..', '.###.', '#####', '.###.', '.###.', '.###.'],
  flip: ['..#.....', '.###....', '#####...', '.###.###', '.###.###', '...#####', '....###.', '.....#..'],
  milk: ['.ss.', '.ss.', '####', '#ww#', '#ww#', '#ww#', '####'],
  egg: ['.##.', '####', '##w#', '####', '####', '.##.'],
  doll: ['.##.', '####', '#kk#', '####', '.##.', '####', '#..#'],
  clover: ['.##.##.', '#######', '.#####.', '#######', '.##g##.', '...g...', '...g...'],
  bag: ['..kk..', '.#..#.', '######', '##ww##', '######', '######'],
  arrowDown: ['.###.', '.###.', '#####', '.###.', '..#..'],
};
const baked = new Map();
// Bakes a pixel map (`pal` maps its letters to colours) with a 1-px `outline` round its silhouette.
function bakeMap(key, rows, pal, outline = OUT) {
  if (baked.has(key)) return baked.get(key);
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const mk = (W, H) => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const base = mk(w, h), b = base.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = pal[ch]; if (c) { b.fillStyle = c; b.fillRect(x, y, 1, 1); } }));
  const out = mk(w + 2, h + 2), o = out.getContext('2d');
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) o.drawImage(base, dx, dy);
  o.globalCompositeOperation = 'source-in'; o.fillStyle = outline; o.fillRect(0, 0, w + 2, h + 2);
  o.globalCompositeOperation = 'source-over'; o.drawImage(base, 1, 1);
  const icon = { img: out, w: w + 2, h: h + 2 };
  baked.set(key, icon);
  return icon;
}
const bake = (kind, color) => bakeMap(kind + '|' + color, MAPS[kind], { ...PAL, '#': color });

// ── Pixel flames: two flicker frames, `o` the flame's colour, `y` its light, `Y` its core, outlined in its dark.
const FLAME = [
  ['....y....', '....y....', '...yoy...', '...ooo...', '..ooyoo..', '..oyyyo..', '.ooyYyoo.', '.oyyYYyo.', 'ooyYYYyoo', 'oyyYYYyyo', 'oyYYYYYyo', '.oyYYYyo.', '..ooooo..'],
  ['.....y...', '....yy...', '....oy...', '...ooo...', '..oooyo..', '..oyyyo..', '.ooyyYoo.', '.oyyYYyo.', 'ooyYYYyoo', 'oyyYYYyyo', 'oyYYYYYyo', '.oyYYYyo.', '..ooooo..'],
];
export const FIRE_COLORS = ['#5a1a08', '#ff7a2a', '#ffd04a', '#fff6c0'];
// A flame standing on (x, y) (its base), whole-pixel scale `s`, flickering by `t`.
export function drawFlame(ctx, x, y, s, t, colors = FIRE_COLORS) {
  const [dark, main, light, core] = colors, frame = Math.floor(t * 12) % 2;
  const { img, w, h } = bakeMap('flame' + frame + colors.join(), FLAME[frame], { o: main, y: light, Y: core }, dark);
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x - (w * s) / 2), Math.round(y - h * s), w * s, h * s);
  ctx.imageSmoothingEnabled = smooth;
}
const DEFAULT = { heart: '#ff5a8a', note: '#ffe066', zzz: '#d8ccff', z: '#d8ccff', anger: '#ff4a3a', eye: '#d8303a', tear: '#6ac8ff', question: '#ffffff', exclaim: '#ffe066',
  lock: '#ffd04a', sparkle: '#ffffff', star: '#ffe066', bell: '#ffd04a', moon: '#fff2b0', sun: '#ffc83a', swirl: '#ffe066', ghost: '#c8a8ff', skull: '#e8e8f0',
  whisper: '#ffffff', reticle: '#ff4a3a', sweat: '#bfeaff', hand: '#f4e6d8', finger: '#f4e6d8', clap: '#f4e6d8', baton: '#ff8ad0', chili: '#e8302a', berry: '#e8403a',
  gear: '#b9c2cc', bubble: '#bfeaff', feather: '#ffffff', cotton: '#ffffff', seed: '#c8a050', leaf: '#6cc644', laugh: '#ffe066', kiss: '#ff5a8a', down: '#6ab0ff',
  up: '#ff7a5a', flip: '#c8a0ff', milk: '#7ab0ff', egg: '#fff0d0', doll: '#e8c878', clover: '#62b947', bag: '#c89a58', arrowDown: '#c8a0ff' };
// Draws icon `kind` centred on (x, y) at whole-pixel scale `s` (1 or 2).
export function drawIcon(ctx, kind, x, y, color, s = 1) {
  if (!MAPS[kind]) return;
  const { img, w, h } = bake(kind, color ?? DEFAULT[kind] ?? '#ffffff');
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x - (w * s) / 2), Math.round(y - (h * s) / 2), w * s, h * s);
  ctx.imageSmoothingEnabled = smooth;
}
// `ICONS[kind](ctx, color)` draws the icon at the origin (for thrown shapes, which are already translated and rotated).
export const ICONS = Object.fromEntries(Object.keys(MAPS).map(k => [k, (ctx, c) => drawIcon(ctx, k, 0, 0, c)]));

// One icon beside a mon's head (or over a point), rising a little and fading. It follows the mon. Whole-pixel scale,
// so the pixel art stays sharp; it pops in by fading and stepping up 1 px.
export class IconFloat extends Effect {
  constructor(at, kind, o = {}) {
    super('top', o.life ?? 0.9);
    Object.assign(this, { at, kind, c: o.color, ox: o.ox ?? 0, oz: o.z ?? 18, rise: o.rise ?? 10, drift: o.drift ?? 0, s: (o.scale ?? 1) >= 1.25 ? 2 : 1, delay: o.delay ?? 0, bob: o.bob ?? 0 });
    this.age = -this.delay;
  }
  update(dt) { this.age += dt; return !this.dead && this.age < this.life; }
  draw(ctx) {
    if (this.age < 0) return;
    const t = this.age / this.life, a = t < 0.15 ? t / 0.15 : t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    const x = (this.at.x ?? 0) + this.ox + this.drift * t + Math.round(Math.sin(this.age * 7) * this.bob);
    const y = (this.at.y ?? 0) - (this.at.z ?? 0) - this.oz - Math.round(this.rise * t) + (t < 0.15 ? 1 : 0);
    ctx.save();
    ctx.globalAlpha *= a;
    drawIcon(ctx, this.kind, x, y, this.c, this.s);
    ctx.restore();
  }
}

// ── A barrier in front of `mon` on the side facing `foe` (Reflect, Light Screen, Quick Guard, Barrier…): a flat,
// screen-facing panel the mon's width, standing on the ground beside it. Behind the mon it draws under the sprite,
// in front of it over the sprite (translucent, so the mon still shows). It follows the mon, and a guard's panel lasts
// exactly as long as the guard. `shape: 'shield'` draws a shield silhouette (King's Shield), `shape: 'x'` only a big
// outlined X (Block).
export class Wall extends Effect {
  constructor(mon, foe, o = {}) {
    const ang = Math.atan2((foe?.y ?? mon.y - 100) - mon.y, (foe?.x ?? mon.x) - mon.x), behind = Math.sin(ang) < -0.2;
    super(behind ? 'ground' : 'air', o.life ?? 0.9);
    Object.assign(this, { mon, ang, shape: o.shape ?? 'panel', guard: !!o.guard, colors: o.colors ?? ['#2a4a8a', '#9fd8ff', '#ffffff'], hex: o.hex !== false, minLife: o.life ?? 0.9 });
  }
  update(dt) {
    this.age += dt;
    if (this.dead) return false;
    // A guard's panel stays up for the guard (Protect, King's Shield, Quick Guard…) and fades as it ends.
    if (this.guard) {
      if (this.age < 0.4 || this.mon.guard?.t > 0) this.life = this.age + 0.2;
      return this.age < this.life;
    }
    return this.age < this.life;
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, grow = Math.min(1, this.age / 0.12), a = t > 0.8 && !this.guard ? 1 - (t - 0.8) / 0.2 : this.guard ? Math.min(1, (this.life - this.age) / 0.2) : 1;
    const d = m.radius + 6, cx = Math.round(m.x + Math.cos(this.ang) * d), base = Math.round(m.y + Math.sin(this.ang) * d * 0.6);
    const [dark, main, light] = this.colors;
    ctx.save();
    ctx.globalAlpha *= Math.max(0, a);
    if (this.shape === 'x') {
      const r = Math.round((m.radius + 4) * grow), cy = Math.round(m.y - m.z - m.bodyZ);
      ctx.lineCap = 'square';
      ctx.globalAlpha *= 0.85;
      for (const [w, c] of [[4, dark], [2, main]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(m.x - r, cy - r); ctx.lineTo(m.x + r, cy + r); ctx.moveTo(m.x + r, cy - r); ctx.lineTo(m.x - r, cy + r); ctx.stroke(); }
      ctx.restore();
      return;
    }
    const hw = Math.round((m.radius + 4) * grow), h = Math.round((m.species?.headZ ?? m.headZ ?? 30) * 0.9 * grow + 4);
    if (this.shape === 'shield') {
      // A kite shield standing in front: gold rim, a dark field and a white boss.
      const top = base - h;
      ctx.beginPath(); ctx.moveTo(cx - hw, top); ctx.lineTo(cx + hw, top); ctx.lineTo(cx + hw, top + h * 0.55); ctx.lineTo(cx, base); ctx.lineTo(cx - hw, top + h * 0.55); ctx.closePath();
      ctx.globalAlpha *= 0.55; ctx.fillStyle = main; ctx.fill(); ctx.globalAlpha /= 0.55;
      ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = light; ctx.lineWidth = 1; ctx.stroke();
      px(ctx, dark, cx - 3, top + h * 0.3 - 3, 6, 6); px(ctx, light, cx - 2, top + h * 0.3 - 2, 4, 4);
      ctx.restore();
      return;
    }
    const x0 = cx - hw, y0 = base - h;
    ctx.globalAlpha *= 0.22; ctx.fillStyle = main; ctx.fillRect(x0, y0, hw * 2, h); ctx.globalAlpha /= 0.22;
    if (this.hex) {
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, hw * 2, h); ctx.clip();
      ctx.strokeStyle = light; ctx.globalAlpha *= 0.45; ctx.lineWidth = 1;
      for (let j = 0; j * 6 < h + 6; j++) for (let i = -1; i * 8 < hw * 2 + 8; i++) {
        const hx = x0 + i * 8 + (j % 2) * 4, hy = y0 + j * 6;
        ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = (k / 6) * TAU; ctx.lineTo(Math.round(hx + Math.cos(aa) * 3.5) + 0.5, Math.round(hy + Math.sin(aa) * 3.5) + 0.5); } ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.strokeRect(x0 + 0.5, y0 + 0.5, hw * 2, h);
    ctx.strokeStyle = light; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y0 + 0.5, hw * 2, h);
    // A shine sweeping across.
    const s = (this.age * 1.6) % 1.4 - 0.2;
    if (s > 0 && s < 1) { ctx.globalAlpha *= 0.7; px(ctx, '#ffffff', x0 + s * hw * 2, y0 + 2, 2, h - 3); }
    ctx.restore();
  }
}

// ── Bands squeezing a mon (Wrap, Bind, Coil, Octolock, Wring Out): two thin bands round its body. The back half of
// each band draws behind the sprite (ground layer) and the front half over it, so the band visibly wraps round and the
// Pokémon stays in view. `twist` turns them in opposite directions (Wring Out); `dots` adds suction cups (Octolock).
export class Coil extends Effect {
  constructor(mon, o = {}, front = true) {
    super(front ? 'air' : 'ground', o.life ?? 0.5);
    Object.assign(this, { mon, front, n: Math.min(2, o.n ?? 2), colors: o.colors ?? ['#3a2a1a', '#c89a58', '#f0d8a0'], twist: !!o.twist, dots: o.dots });
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : Math.min(1, this.age / 0.08);
    const squeeze = 1 - 0.25 * Math.min(1, this.age / 0.25);
    const [dark, main, light] = this.colors;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      const z = m.bodyZ * (this.n > 1 ? 0.45 + 0.45 * i : 0.7), r = (m.radius + 6) * squeeze, cy = m.y - m.z - z;
      const tilt = this.twist ? (i ? 0.25 : -0.25) * Math.sin(this.age * 10) : -0.1;
      const from = this.front ? 0 : Math.PI;
      for (const [w, c] of [[4, dark], [2, main]]) { ctx.beginPath(); ctx.ellipse(m.x, cy, r, r * 0.32, tilt, from, from + Math.PI); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
      if (this.front) {
        ctx.beginPath(); ctx.ellipse(m.x, cy - 0.5, r, r * 0.32, tilt, 0.6, 1.2); ctx.strokeStyle = light; ctx.lineWidth = 1; ctx.stroke();
        if (this.dots) for (let k = 1; k < 5; k++) { const aa = (k / 5) * Math.PI; px(ctx, this.dots, m.x + Math.cos(aa) * r - 1, cy + Math.sin(aa) * r * 0.32 - 1, 2, 2); }
      }
    }
    ctx.restore();
  }
}
export function spawnCoil(g, mon, o) { g.spawn(new Coil(mon, o, false)); g.spawn(new Coil(mon, o, true)); }

// ── A web or net (Electroweb, String Shot, Toxic Thread on the foe; Sticky Web and Silk Trap on the ground): thin
// strands no wider than the mon, see-through, gone in half a second.
export class Web extends Effect {
  constructor(at, o = {}) {
    super(o.layer ?? 'air', o.life ?? 0.5);
    const flat = o.layer === 'ground';
    Object.assign(this, { at, r: flat ? o.r ?? 28 : Math.min(o.r ?? 22, at.radius ?? 99), z: o.z, colors: o.colors ?? ['#3a3a4a', '#ffffff'], spark: o.spark, flat });
  }
  draw(ctx) {
    const t = this.age / this.life, g = Math.min(1, this.age / 0.12), a = (t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1) * 0.7;
    const x = this.at.x, y = this.at.y - (this.flat ? 0 : this.z ?? this.at.bodyZ ?? 14), r = this.r * (0.4 + 0.6 * g), sq = this.flat ? 0.5 : 0.8;
    const [dark, main] = this.colors, N = 8;
    const pt = (k, rr) => [x + Math.cos((k / N) * TAU) * rr, y + Math.sin((k / N) * TAU) * rr * sq];
    ctx.save();
    ctx.globalAlpha *= a;
    for (const [w, c] of [[2.5, dark], [1, main]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
      for (let k = 0; k < N; k++) { ctx.moveTo(x, y); ctx.lineTo(...pt(k, r)); }
      for (const f of [0.5, 1]) { ctx.moveTo(...pt(0, r * f)); for (let k = 1; k <= N; k++) ctx.lineTo(...pt(k, r * f * (k % 2 ? 0.9 : 1))); }
      ctx.stroke();
    }
    // Sparks crackle along the strands ten times a second.
    if (this.spark && Math.floor(this.age * 10) % 2) {
      ctx.strokeStyle = this.spark; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const [sx, sy] = pt((k * 3 + Math.floor(this.age * 10)) % N, r * 0.7); ctx.moveTo(sx, sy); ctx.lineTo(sx + 3, sy - 3); ctx.lineTo(sx + 1, sy - 5); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ── Blizzard: a howling storm of driving snow blown from the user across the spot. Snow is emitted from a broad band
// in front of the user (not one point), wind streaks whip through it, and in the last moments before the blow the wind
// swirls round the spot. Flakes are white with a blue shadow on one side, so they read as snow on any arena.
export class SnowGale extends Effect {
  constructor(from, to, o = {}) {
    super('air', o.life ?? 0.9);
    Object.assign(this, { from: { x: from.x, y: from.y - (from.bodyZ ?? 10) * 0.6 }, to, spread: o.spread ?? 1, rate: o.rate ?? 220, band: o.band ?? 40, swirlAt: o.swirlAt ?? 0.2, flakes: [], streaks: [], emit: 0, streakT: 0 });
  }
  update(dt) {
    this.age += dt;
    const blowing = this.age < this.life - 0.3;
    const dx = this.to.x - this.from.x, dy = this.to.y - 14 - this.from.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), nx = -Math.sin(ang), ny = Math.cos(ang);
    if (blowing) {
      for (this.emit += this.rate * dt; this.emit >= 1; this.emit--) {
        const a = ang + rand(-this.spread, this.spread) * 0.25, sp = rand(260, 420), off = rand(-this.band, this.band) / 2;
        this.flakes.push({ x: this.from.x + nx * off, y: this.from.y + ny * off * 0.7, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (len + 40) / sp * rand(0.85, 1.15), age: 0, big: Math.random() < 0.25, wob: rand(0, 6) });
      }
      if ((this.streakT -= dt) <= 0) {
        this.streakT = 0.04;
        this.streaks.push({ a: ang + rand(-0.15, 0.15), d0: rand(0, len * 0.3), off: rand(-1, 1) * this.band * 0.5, age: 0, life: 0.3 });
      }
    }
    for (const f of this.flakes) { f.age += dt; f.x += f.vx * dt; f.y += f.vy * dt + Math.sin(f.age * 14 + f.wob) * 30 * dt; }
    this.flakes = this.flakes.filter(f => f.age < f.life);
    for (const s of this.streaks) s.age += dt;
    this.streaks = this.streaks.filter(s => s.age < s.life);
    return !this.dead && (this.age < this.life || this.flakes.length > 0);
  }
  draw(ctx) {
    const dx = this.to.x - this.from.x, dy = this.to.y - 14 - this.from.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.save();
    ctx.lineCap = 'round';
    // Wind streaks across the band.
    for (const s of this.streaks) {
      const k = s.age / s.life, d = s.d0 + k * len * 1.1, L = 40;
      const x0 = this.from.x + Math.cos(s.a) * d + nx * s.off, y0 = this.from.y + Math.sin(s.a) * d + ny * s.off * 0.7;
      const x1 = x0 + Math.cos(s.a) * L, y1 = y0 + Math.sin(s.a) * L;
      ctx.globalAlpha = (1 - k) * 0.85;
      for (const [w, c] of [[3, '#4a7ab0'], [1.4, '#ffffff']]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + nx * 4, (y0 + y1) / 2 + ny * 4, x1, y1); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    }
    // The storm swirling round the spot in the last moments before the blow.
    const sw = this.age - this.swirlAt;
    if (sw > 0 && sw < 0.55) {
      const k = sw / 0.55, fa = k < 0.2 ? k / 0.2 : k > 0.75 ? (1 - k) / 0.25 : 1;
      for (let i = 0; i < 4; i++) {
        const r = 30 + i * 5, a0 = sw * 17 + (i * TAU) / 4, cx = this.to.x, cy = this.to.y - 16 - i * 3;
        ctx.globalAlpha = fa * 0.9;
        for (const [w, c] of [[3.2, '#4a7ab0'], [1.5, '#ffffff']]) { ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.42, 0, a0, a0 + 1.6); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
      }
    }
    // Snowflakes: a white 2×2 body with a blue shadow below and right; big ones a white cross with pale-blue tips.
    for (const f of this.flakes) {
      ctx.globalAlpha = Math.min(1, (f.life - f.age) / 0.15);
      const x = Math.round(f.x), y = Math.round(f.y);
      if (f.big) {
        px(ctx, '#4a7ab0', x - 1, y + 1, 5, 1); px(ctx, '#4a7ab0', x + 1, y - 1, 1, 4);
        px(ctx, '#ffffff', x - 2, y, 5, 1); px(ctx, '#ffffff', x, y - 2, 1, 5);
        px(ctx, '#9fd0f0', x - 2, y, 1, 1); px(ctx, '#9fd0f0', x + 2, y, 1, 1); px(ctx, '#9fd0f0', x, y - 2, 1, 1); px(ctx, '#9fd0f0', x, y + 2, 1, 1);
      } else { px(ctx, '#4a7ab0', x + 1, y + 1, 2, 1); px(ctx, '#4a7ab0', x + 2, y, 1, 2); px(ctx, '#ffffff', x, y, 2, 2); }
    }
    ctx.restore();
  }
}

// ── Petals: a pixel petal (dark rim, pink body, light vein).
const PETAL = ['.kk.', 'k##k', 'k#wk', '.kk.'];
function petal(ctx, x, y, c, flip) {
  x = Math.round(x); y = Math.round(y);
  PETAL.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') px(ctx, ch === 'k' ? '#7a2a4a' : ch === 'w' ? '#ffe8f4' : c, x + (flip ? j : i) - 2, y + (flip ? i : j) - 2); }));
}
// Petal Dance: three waves of petals that follow the real projectile. Each wave trails the shot by a moment and spirals
// round its flight line, the spiral tightening as it goes; when the shot lands the petals scatter round the spot.
export class PetalStream extends Effect {
  constructor(shot, o = {}) {
    super('air', 9);
    Object.assign(this, { shot, path: [], waves: o.waves ?? 3, n: o.n ?? 10, lag: o.lag ?? 0.05, colors: o.colors ?? ['#ff9ac8', '#ffd0e8', '#ff7ab0'], ended: null });
    this.p = Array.from({ length: this.waves * this.n }, (_, i) => ({ w: Math.floor(i / this.n), ph: rand(0, TAU), r: rand(8, 16), c: this.colors[i % this.colors.length], spin: rand(8, 14) * (i % 2 ? 1 : -1) }));
  }
  update(dt) {
    this.age += dt;
    const s = this.shot;
    if (!this.ended) {
      this.path.push({ t: this.age, x: s.x, y: s.y - s.z, a: s.angle });
      if (s.dead) this.ended = { t: this.age, x: s.x, y: s.y - s.z };
    }
    return !this.dead && (!this.ended || this.age - this.ended.t < 0.5 + this.waves * this.lag);
  }
  at(t) {
    const P = this.path;
    if (!P.length || t <= P[0].t) return P[0];
    for (let i = P.length - 1; i >= 0; i--) if (P[i].t <= t) return P[i];
    return P[P.length - 1];
  }
  draw(ctx) {
    ctx.save();
    for (const q of this.p) {
      const tt = this.age - q.w * this.lag;
      if (tt < 0) continue;
      let x, y, a = 1;
      const end = this.ended;
      if (end && tt >= end.t) {
        // Scatter round where it landed.
        const e = tt - end.t; a = Math.max(0, 1 - e * 2.2);
        x = end.x + Math.cos(q.ph) * (8 + e * 70); y = end.y + Math.sin(q.ph) * (5 + e * 40) + e * 26;
      } else {
        const p = this.at(tt), k = Math.min(1, tt / 0.4), w = q.r * (1 - 0.7 * k), ang = q.ph + tt * q.spin;
        x = p.x + -Math.sin(p.a) * Math.cos(ang) * w; y = p.y + Math.cos(p.a) * Math.cos(ang) * w * 0.7 - Math.sin(ang) * w * 0.5;
      }
      ctx.globalAlpha = a;
      petal(ctx, x, y, q.c, Math.floor(tt * q.spin) % 2);
    }
    ctx.restore();
  }
}
// Petals flung out from a point (Petal Blizzard round the user, Aromatherapy's scent): they fly out and flutter down.
export class PetalFling extends Effect {
  constructor(at, o = {}) {
    super('air', o.life ?? 0.7);
    Object.assign(this, { at, R: o.r ?? 80, colors: o.colors ?? ['#ff9ac8', '#ffd0e8', '#ff7ab0'] });
    this.p = Array.from({ length: o.n ?? 24 }, (_, i) => ({ a: (i / (o.n ?? 24)) * TAU + rand(-0.15, 0.15), r: rand(0.7, 1.05), z: rand(6, 26), c: this.colors[i % this.colors.length], spin: rand(8, 14) }));
  }
  draw(ctx) {
    const t = this.age / this.life, k = 1 - (1 - t) * (1 - t), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha *= a;
    for (const q of this.p) petal(ctx, this.at.x + Math.cos(q.a) * this.R * q.r * k, this.at.y + Math.sin(q.a) * this.R * q.r * k * 0.55 - q.z * (1 - t * 0.8), q.c, Math.floor(this.age * q.spin) % 2);
    ctx.restore();
  }
}

// ── Hoopa's golden ring. `outline` draws only the ring (the cast ring beside Hoopa's hand, on the ground layer, so
// Hoopa is never covered); otherwise it opens onto dark hyperspace.
export class HoopaRing extends Effect {
  constructor(at, o = {}) {
    super(o.layer ?? 'air', o.life ?? 0.7);
    Object.assign(this, { at, r: o.r ?? 16, z: o.z ?? 16, open: o.open ?? 0.1, close: o.close ?? 0.12, outline: !!o.outline, flat: !!o.flat });
  }
  draw(ctx) {
    const t = this.age, k = t < this.open ? t / this.open : t > this.life - this.close ? Math.max(0, (this.life - t) / this.close) : 1;
    if (k <= 0) return;
    const x = this.at.x, y = this.at.y - this.z, r = this.r * (0.2 + 0.8 * k), ry = this.flat ? r * 0.45 : r * 1.15;
    ctx.save();
    if (!this.outline) {
      ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.fillStyle = '#1a0a2e'; ctx.fill();
      for (let i = 0; i < 2; i++) { const a0 = this.age * 6 + i * Math.PI; ctx.beginPath(); ctx.ellipse(x, y, r * 0.55, ry * 0.55, 0, a0, a0 + 1.5); ctx.strokeStyle = '#a060e0'; ctx.lineWidth = 1; ctx.stroke(); }
    }
    for (const [w, c] of [[5, '#3a2408'], [3, '#e8b030'], [1, '#fff0a0']]) { ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; px(ctx, '#3a2408', x + Math.cos(a) * r - 2, y + Math.sin(a) * ry - 2, 4, 4); px(ctx, '#ff5aa0', x + Math.cos(a) * r - 1, y + Math.sin(a) * ry - 1, 2, 2); }
    ctx.restore();
  }
}
// Hyperspace Hole's blow: a ring opens right where the shot reaches the foe, Hoopa's fist punches out of it at the foe
// (0.12 s, timed to land as the shot does), and the ring snaps shut.
export class PortalFist extends Effect {
  constructor(at, ang, o = {}) {
    super('air', o.life ?? 0.34);
    Object.assign(this, { at: { x: at.x, y: at.y }, z: at.z ?? 16, ang, punch: o.punch ?? 0.12 });
  }
  draw(ctx) {
    const t = this.age, open = Math.min(1, t / 0.06), shut = t > this.life - 0.1 ? Math.max(0, (this.life - t) / 0.1) : 1, k = Math.min(open, shut);
    const x = this.at.x, y = this.at.y - this.z, r = 10 * (0.3 + 0.7 * k);
    ctx.save();
    // Hyperspace through the ring, see-through so the foe behind it stays in view.
    ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.1, 0, 0, TAU); ctx.fillStyle = '#1a0a2e'; ctx.fill(); ctx.globalAlpha /= 0.55;
    // The fist: out of the ring toward the foe and back in, an arm with Hoopa's golden bangle.
    const reach = Math.sin(Math.min(1, t / (this.punch * 2)) * Math.PI) * 22 * (t < this.punch * 2 ? 1 : 0);
    if (reach > 0.5) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(this.ang);
      // Arm (Hoopa's grey-violet), a golden bangle, and a big outlined fist with its knuckles.
      px(ctx, OUT, -1, -5, reach + 2, 10); px(ctx, '#6a5a7a', 0, -4, reach, 8); px(ctx, '#9a8aaa', 0, -4, reach, 2);
      px(ctx, OUT, Math.max(0, reach - 8), -6, 4, 12); px(ctx, '#e8b030', Math.max(1, reach - 7), -5, 2, 10);
      px(ctx, OUT, reach, -8, 11, 16); px(ctx, '#8a7a9a', reach + 1, -7, 9, 14); px(ctx, '#c8b8d8', reach + 1, -7, 3, 14);
      for (const ky of [-5, -1, 3]) px(ctx, OUT, reach + 7, ky, 3, 1);
      ctx.restore();
    }
    for (const [w, c] of [[4, '#3a2408'], [2.4, '#e8b030'], [1, '#fff0a0']]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.1, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    ctx.restore();
  }
}

// ── A wave of liquid rolling out from a point (Muddy Water, Sludge Wave, Thousand Waves): a filled band with a dark
// outer edge, a foam crest of white droplets on its leading edge, and spray thrown outward.
export class RingWave extends Effect {
  constructor(x, y, o = {}) {
    super('ground', o.life ?? 0.55);
    Object.assign(this, { x, y, R: o.r ?? 90, game: o.game, colors: o.colors ?? ['#1a3a7a', '#3a8ae8', '#d4f1ff'], sprayT: 0 });
  }
  radius() { const t = this.age / this.life; return 8 + (this.R - 8) * (1 - (1 - t) * (1 - t)); }
  update(dt) {
    this.age += dt;
    if (this.game && (this.sprayT -= dt) <= 0 && this.age < this.life * 0.8) {
      this.sprayT = 0.05;
      const r = this.radius();
      for (let i = 0; i < 4; i++) { const a = rand(0, TAU); this.game.particles.spawn({ x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r * 0.55, z: 4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 33, vz: rand(40, 90), gz: 300, life: rand(0.25, 0.4), size: rand(2, 3), sizeEnd: 1, colors: [this.colors[2], this.colors[1]] }); }
    }
    return !this.dead && this.age < this.life;
  }
  draw(ctx) {
    const t = this.age / this.life, r = this.radius(), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1, w = 12 * (1 - t * 0.5), ri = Math.max(2, r - w);
    const [dark, main, light] = this.colors;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.ellipse(this.x, this.y, r, r * 0.55, 0, 0, TAU); ctx.ellipse(this.x, this.y, ri, ri * 0.55, 0, 0, TAU);
    ctx.globalAlpha *= 0.85; ctx.fillStyle = main; ctx.fill('evenodd'); ctx.globalAlpha /= 0.85;
    ctx.beginPath(); ctx.ellipse(this.x, this.y, r, r * 0.55, 0, 0, TAU); ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 18; i++) { const aa = (i / 18) * TAU + this.age * 1.5; px(ctx, light, this.x + Math.cos(aa) * (r - 2) - 1, this.y + Math.sin(aa) * (r - 2) * 0.55 - 2, 2, 2); }
    ctx.restore();
  }
}

// ── Breath and sprays: particles blown from the user's mouth at the foe over `dur` seconds (Dragon Breath, Frost
// Breath, Belch…), or with `radial` sprayed out all round the user (Heat Wave, Icy Wind, Glaciate, Acid: areas).
export class Breath extends Effect {
  constructor(game, user, to, o = {}) {
    super('air', o.dur ?? 0.45);
    Object.assign(this, { game, user, to, colors: o.colors, spread: o.spread ?? 0.35, rate: o.rate ?? 110, speed: o.speed ?? (o.radial ? [120, 200] : [240, 340]), size: o.size ?? [3, 6], reach: o.reach, radial: !!o.radial, emit: 0, icon: o.icon, iconColor: o.iconColor, iconT: 0 });
  }
  update(dt) {
    this.age += dt;
    const u = this.user, z = u.bodyZ * 0.8, dx = this.to.x - u.x, dy = this.to.y - u.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    for (this.emit += this.rate * dt; this.emit >= 1; this.emit--) {
      if (this.radial) {
        const a = rand(0, TAU), sp = rand(...this.speed);
        // From just outside the body, so the user stays in view.
        this.game.particles.spawn({ x: u.x + Math.cos(a) * (u.radius + 6), y: u.y + Math.sin(a) * (u.radius + 6) * 0.6, z: rand(2, z * 0.7), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vz: rand(10, 30), drag: 0.8, life: 0.35, size: rand(...this.size), sizeEnd: 1, colors: this.colors });
        continue;
      }
      const a = ang + rand(-this.spread, this.spread), sp = rand(...this.speed), reach = this.reach ?? d + 20;
      this.game.particles.spawn({ x: u.x + Math.cos(ang) * 8, y: u.y + Math.sin(ang) * 8, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(-20, 20), drag: 0.6, life: reach / sp, size: rand(...this.size), sizeEnd: this.size[1] * 1.6, colors: this.colors });
    }
    if (this.icon && (this.iconT -= dt) <= 0) {
      this.iconT = 0.09;
      const at = this.radial ? (a => ({ x: u.x + Math.cos(a) * rand(24, 50), y: u.y + Math.sin(a) * rand(14, 28) }))(rand(0, TAU)) : (k => ({ x: u.x + dx * k + rand(-10, 10), y: u.y + dy * k + rand(-6, 6) }))(rand(0.3, 0.95));
      this.game.spawn(new IconFloat(at, this.icon, { color: this.iconColor, life: 0.45, z: 10, rise: 8 }));
    }
    return !this.dead && this.age < this.life;
  }
  draw() {}
}

// ── Flames standing up round a spot (Inferno, Fusion Flare, Fire Pledge, Nature's Madness in its colours): a ring of
// pixel flames that flicker and swell. The back ones draw behind the foe and stand tall; the front ones stay small and
// low, so it stays in view.
export class Blaze extends Effect {
  constructor(at, o = {}, front = true) {
    super(front ? 'air' : 'ground', o.life ?? 0.6);
    const c = o.colors ?? ['#5a1a08', '#ff7a2a', '#ffe08a'];
    Object.assign(this, { at, front, r: o.r ?? 22, h: o.h ?? 40, n: o.n ?? 7, colors: [c[0], c[1], c[2], c[3] ?? '#fff6c0'] });
    this.seed = rand(0, TAU);
  }
  draw(ctx) {
    const t = this.age / this.life, grow = Math.min(1, this.age / 0.12), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < this.n; i++) {
      const ang = this.seed + (i / this.n) * TAU, sn = Math.sin(ang);
      if (this.front !== sn > 0) continue;
      const x = this.at.x + Math.cos(ang) * this.r, y = this.at.y + sn * this.r * 0.45;
      // A flame is 15 px tall at scale 1; the back ones grow to about `h`.
      const s = this.front ? 1 : Math.max(1, Math.round((this.h / 15) * grow * (0.8 + 0.3 * Math.abs(Math.sin(this.age * 9 + i)))));
      drawFlame(ctx, x, y, s, this.age + i * 0.13, this.colors);
    }
    ctx.restore();
  }
}
export function spawnBlaze(g, at, o) { g.spawn(new Blaze(at, o, false)); g.spawn(new Blaze(at, o, true)); }

// ── Fire Spin: a vortex of fire whirling round the foe. Pixel flames race round it on a rising spiral, the ones behind it
// drawn behind the sprite and full size, the ones passing in front smaller; embers fly up.
export class FireSwirl extends Effect {
  constructor(game, mon, o = {}, front = true) {
    super(front ? 'air' : 'ground', o.life ?? 0.9);
    const c = o.colors ?? FIRE_COLORS;
    Object.assign(this, { game, mon, front, n: o.n ?? 10, spin: o.spin ?? 7, colors: c, emberT: 0 });
  }
  update(dt) {
    this.age += dt;
    const m = this.mon;
    if (this.front && (this.emberT -= dt) <= 0 && this.age < this.life * 0.8) {
      this.emberT = 0.04;
      const a = rand(0, TAU), r = m.radius + 8;
      this.game.particles.spawn({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r * 0.45, z: rand(4, m.bodyZ * 2), vx: -Math.sin(a) * 40, vz: rand(40, 90), life: rand(0.3, 0.5), size: 2, sizeEnd: 1, colors: [this.colors[3] ?? '#fff6c0', this.colors[2], this.colors[1]] });
    }
    return !this.dead && this.age < this.life;
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, grow = Math.min(1, this.age / 0.15), a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    const R = (m.radius + 8) * (0.6 + 0.4 * grow), H = (m.headZ ?? 30) + 6;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < this.n; i++) {
      const k = i / this.n, ang = this.age * this.spin + k * TAU * 2, sn = Math.sin(ang);
      if (this.front !== sn > 0) continue;
      const z = ((k + this.age * 0.8) % 1) * H * 0.75;
      drawFlame(ctx, m.x + Math.cos(ang) * R, m.y - m.z + sn * R * 0.45 - z, this.front ? 1 : 2, this.age + i * 0.17, this.colors);
    }
    ctx.restore();
  }
}
export function spawnFireSwirl(g, mon, o) { g.spawn(new FireSwirl(g, mon, o, false)); g.spawn(new FireSwirl(g, mon, o, true)); }

// ── A column of water (Water Pledge's pillar under the foe, Water Spout's jet up from the user): wavy edges, light
// streaks racing up it, a white foam crown spraying droplets at the top and a splash at its foot. The back layer is
// the solid column behind the Pokémon; the front layer a see-through veil of it and the crown, so the one inside
// stays in view. `z` lifts its foot (Water Spout starts above the user's head).
export class WaterColumn extends Effect {
  constructor(game, at, o = {}, front = true) {
    super(front ? 'air' : 'ground', o.life ?? 0.6);
    Object.assign(this, { game, at, front, w: o.w ?? 12, h: o.h ?? 80, z: o.z ?? 0, colors: o.colors ?? ['#1a3a7a', '#3a8ae8', '#9fd8ff'], sprayT: 0 });
  }
  height() { const t = this.age / this.life; return this.h * (t < 0.18 ? t / 0.18 : t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1); }
  update(dt) {
    this.age += dt;
    if (this.front && (this.sprayT -= dt) <= 0 && this.age < this.life * 0.65) {
      this.sprayT = 0.025;
      const top = this.z + this.height();
      for (let i = 0; i < 3; i++) this.game.particles.spawn({ x: this.at.x + rand(-this.w, this.w), y: this.at.y, z: top, vx: rand(-70, 70), vy: rand(-20, 20), vz: rand(20, 90), gz: 420, life: rand(0.4, 0.6), size: rand(2, 3.5), sizeEnd: 1, colors: ['#ffffff', this.colors[2], this.colors[1]] });
    }
    return !this.dead && this.age < this.life;
  }
  draw(ctx) {
    const h = this.height(), x = Math.round(this.at.x), y0 = Math.round(this.at.y - this.z);
    if (h < 3) return;
    const [dark, main, light] = this.colors;
    ctx.save();
    // Body: rows of water, each a little wider or narrower than the last (the wave), streaks racing up.
    ctx.globalAlpha *= this.front ? 0.35 : 0.95;
    for (let r = 0; r < h; r += 2) {
      const half = Math.round(this.w * (1 + 0.18 * Math.sin(r * 0.35 - this.age * 22))), y = y0 - r - 2;
      px(ctx, dark, x - half - 1, y, half * 2 + 2, 2);
      px(ctx, main, x - half, y, half * 2, 2);
      for (const sx of [-0.55, 0, 0.45]) if (((r + this.age * 160 + sx * 40) % 14) < 5) px(ctx, light, x + Math.round(sx * half) - 1, y, 2, 2);
      px(ctx, '#ffffff', x - half, y, 1, 2); px(ctx, '#ffffff', x + half - 1, y, 1, 2);
    }
    ctx.restore();
    ctx.save();
    // The foam crown, bubbling.
    if (this.front || this.z > 0) for (let i = -2; i <= 2; i++) {
      const b = Math.round(4 + Math.abs(Math.sin(this.age * 18 + i * 1.7)) * 4), bx = x + i * Math.round(this.w * 0.55), by = y0 - h - b + 2;
      px(ctx, dark, bx - 4, by - 1, 8, b + 2); px(ctx, '#ffffff', bx - 3, by, 6, b); px(ctx, light, bx - 3, by + b - 2, 6, 2);
    }
    // A splash ring round its foot.
    if (!this.front && this.z === 0) { ctx.globalAlpha *= 0.7; ctx.beginPath(); ctx.ellipse(x, y0, this.w + 10, (this.w + 10) * 0.4, 0, 0, TAU); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
}
export function spawnWaterColumn(g, at, o) { if (!o.z) g.spawn(new WaterColumn(g, at, o, false)); g.spawn(new WaterColumn(g, at, o, true)); }

// ── Winds whirling round a point (Wildbolt Storm's storm round the user): outlined arcs of wind at several radii and
// heights, circling fast.
export class WindSwirl extends Effect {
  constructor(at, o = {}) {
    super('air', o.life ?? 0.6);
    Object.assign(this, { at, r0: o.r0 ?? 30, r1: o.r ?? 70, colors: o.colors ?? ['#4a7ab0', '#ffffff'], n: o.n ?? 5, spin: o.spin ?? 12 });
  }
  draw(ctx) {
    const t = this.age / this.life, a = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1, [dark, light] = this.colors;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    for (let i = 0; i < this.n; i++) {
      const r = this.r0 + (this.r1 - this.r0) * (i / Math.max(1, this.n - 1)) * (0.7 + 0.3 * t), a0 = this.age * this.spin * (i % 2 ? 1 : 0.8) + i * 2.1, z = 8 + (i % 3) * 10;
      for (const [w, c] of [[3.2, dark], [1.5, light]]) { ctx.beginPath(); ctx.ellipse(this.at.x, this.at.y - z, r, r * 0.4, 0, a0, a0 + 1.3); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    }
    ctx.restore();
  }
}

// ── A swarm of tiny bugs circling the foe (Infestation, Attack Order's landing).
export class Swarm extends Effect {
  constructor(mon, o = {}) {
    super('air', o.life ?? 0.9);
    Object.assign(this, { mon, n: o.n ?? 14, color: o.color ?? '#2a2a10', wing: o.wing ?? '#f0ffd0' });
    this.b = Array.from({ length: this.n }, () => ({ a: rand(0, TAU), r: rand(0.8, 1.3), z: rand(0.3, 1.1), sp: rand(5, 9) * (Math.random() < 0.5 ? 1 : -1) }));
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : Math.min(1, this.age / 0.1);
    ctx.save(); ctx.globalAlpha *= a;
    for (const q of this.b) {
      const ang = q.a + this.age * q.sp, x = m.x + Math.cos(ang) * (m.radius + 6) * q.r, y = m.y - m.z - m.bodyZ * q.z + Math.sin(ang) * (m.radius + 6) * q.r * 0.4;
      px(ctx, Math.floor(this.age * 30 + q.a * 10) % 2 ? this.wing : this.color, x - 1, y - 2, 2, 1); px(ctx, this.color, x - 1, y - 1, 2, 2);
    }
    ctx.restore();
  }
}

// ── A shadowy face looming over the foe for a moment (Night Shade, Scary Face): a translucent dark head with two
// glowing eye slits. It sits above and behind the foe, so the foe stays in view.
export class ShadowFace extends Effect {
  constructor(mon, o = {}) {
    super('ground', o.life ?? 0.45);
    Object.assign(this, { mon, eye: o.eye ?? '#ff3a5a', body: o.body ?? '#2a1038', r: o.r ?? 22 });
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, a = (t < 0.2 ? t / 0.2 : t > 0.7 ? (1 - t) / 0.3 : 1) * 0.75, r = this.r;
    const x = Math.round(m.x), y = Math.round(m.y - m.z - m.bodyZ - r * 0.5);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.9, 0, 0, TAU); ctx.fillStyle = this.body; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha /= 0.75; ctx.globalAlpha *= Math.min(1, a * 1.6);
    for (const s of [-1, 1]) { px(ctx, OUT, x + s * 8 - 5, y - 4, 10, 4); px(ctx, this.eye, x + s * 8 - 4, y - 3, 8, 2); }
    ctx.restore();
  }
}

// ── A room drawn as a box outline round the arena centre on the user (Trick Room's pink grid, Magic Room, Wonder
// Room): the floor square and its four corner posts rise, hold and fade.
export class RoomBox extends Effect {
  constructor(at, o = {}) {
    super('ground', o.life ?? 0.9);
    Object.assign(this, { at: { x: at.x, y: at.y }, R: o.r ?? 110, H: o.h ?? 70, colors: o.colors ?? ['#4a1a4a', '#ff8ad0'], grid: !!o.grid });
  }
  draw(ctx) {
    const t = this.age / this.life, g = Math.min(1, this.age / 0.2), a = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    const R = this.R * g, ry = R * 0.5, H = this.H * g, { x, y } = this.at, [dark, main] = this.colors;
    const c = [[x - R, y], [x, y - ry], [x + R, y], [x, y + ry]];
    ctx.save(); ctx.globalAlpha *= a * 0.85;
    const poly = dz => { ctx.beginPath(); c.forEach(([cx, cy], i) => ctx[i ? 'lineTo' : 'moveTo'](cx, cy - dz)); ctx.closePath(); };
    for (const [w, col] of [[3, dark], [1.2, main]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      poly(0); ctx.stroke(); poly(H); ctx.stroke();
      ctx.beginPath(); for (const [cx, cy] of c) { ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - H); } ctx.stroke();
    }
    if (this.grid) {
      ctx.strokeStyle = main; ctx.lineWidth = 1; ctx.globalAlpha *= 0.6; ctx.beginPath();
      for (let i = 1; i < 4; i++) {
        const k = i / 4;
        ctx.moveTo(c[0][0] + (c[1][0] - c[0][0]) * k, c[0][1] + (c[1][1] - c[0][1]) * k); ctx.lineTo(c[3][0] + (c[2][0] - c[3][0]) * k, c[3][1] + (c[2][1] - c[3][1]) * k);
        ctx.moveTo(c[0][0] + (c[3][0] - c[0][0]) * k, c[0][1] + (c[3][1] - c[0][1]) * k); ctx.lineTo(c[1][0] + (c[2][0] - c[1][0]) * k, c[1][1] + (c[2][1] - c[1][1]) * k);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ── Aurora Veil: wavy ribbons of aurora light curtain over the user.
export class AuroraRibbons extends Effect {
  constructor(mon, o = {}) {
    super('air', o.life ?? 0.9);
    Object.assign(this, { mon, colors: o.colors ?? ['#9ff0e0', '#d8b0ff', '#bfe8ff'] });
  }
  draw(ctx) {
    const m = this.mon, t = this.age / this.life, a = (t < 0.2 ? t / 0.2 : t > 0.7 ? (1 - t) / 0.3 : 1) * 0.7;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    this.colors.forEach((c, i) => {
      const top = m.y - m.z - m.headZ - 14 - i * 5;
      for (const [w, col] of [[4, '#2a4a6a'], [2, c]]) {
        ctx.beginPath();
        for (let k = 0; k <= 12; k++) { const x = m.x - m.radius - 10 + ((m.radius + 10) * 2 * k) / 12, y = top + Math.sin(k * 0.8 + this.age * 6 + i) * 3; ctx[k ? 'lineTo' : 'moveTo'](x, y); }
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
      }
    });
    ctx.restore();
  }
}

// ── More thrown and falling shapes (drawn pointing along their flight, +x) ─────────────────────────────────────
const icon = kind => (ctx, R, G, B) => drawIcon(ctx, kind, 0, 0, `rgb(${R},${G},${B})`);
Object.assign(MISSILE_SHAPES, {
  star: (ctx, R, G, B, t) => { ctx.rotate(t * 14); drawIcon(ctx, 'star', 0, 0, `rgb(${R},${G},${B})`); },
  heart: icon('heart'), bubble: icon('bubble'),
  apple(ctx) {
    ctx.beginPath(); ctx.arc(0, 1, 7, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 1, 6, 0, TAU); ctx.fillStyle = '#d8402c'; ctx.fill();
    px(ctx, '#ffd0c0', -4, -3, 2, 2); px(ctx, '#4a2a10', 0, -9, 2, 4); px(ctx, OUT, 1, -10, 6, 4); px(ctx, '#3f9a3a', 2, -9, 4, 2);
  },
  gear: (ctx, R, G, B, t) => { ctx.rotate(t * 16); drawIcon(ctx, 'gear', 0, 0, '#b9c2cc', 2); },
  bouquet(ctx) {
    px(ctx, OUT, -9, -2, 10, 4); px(ctx, '#3f9a3a', -8, -1, 8, 2);
    for (const [x, y, c] of [[2, -4, '#ff7ab0'], [5, 0, '#ffd84a'], [2, 4, '#ffffff'], [6, -5, '#ff9a3a']]) { px(ctx, OUT, x - 3, y - 3, 6, 6); px(ctx, c, x - 2, y - 2, 4, 4); }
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
  // A drop flies round end first, its tip trailing.
  drop: (ctx, R, G, B) => { ctx.rotate(-Math.PI / 2); drawIcon(ctx, 'tear', 0, 0, `rgb(${R},${G},${B})`); },
  armor(ctx, R, G, B, t) {
    ctx.rotate(t * 9);
    ctx.beginPath(); for (const [x, y] of [[-7, -5], [7, -5], [6, 3], [0, 7], [-6, 3]]) ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = '#5a1a08'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
    px(ctx, '#ff7a2a', -5, -4, 10, 2); px(ctx, '#ffd070', -3, -2, 6, 2);
  },
  // A rock: its own grey-brown unless the move tints it (a white tint, the default, keeps the rock colour).
  rock(ctx, R, G, B, t) {
    ctx.rotate(t * 8);
    const fill = R + G + B >= 740 ? '#8a7a60' : `rgb(${R},${G},${B})`;
    ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, r = 6 + ((k * 5) % 3); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#3a3028'; ctx.lineWidth = 2; ctx.stroke(); px(ctx, '#c8b898', -3, -3, 3, 2);
  },
  arrow(ctx, R, G, B) {
    px(ctx, OUT, -11, -2, 18, 4); px(ctx, `rgb(${R},${G},${B})`, -10, -1, 16, 2);
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(5, -5); ctx.lineTo(5, 5); ctx.closePath(); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
    px(ctx, OUT, -12, -4, 3, 8);
  },
  mouse(ctx, R, G, B, t) {
    const hop = Math.round(Math.abs(Math.sin(t * 22)) * 2);
    px(ctx, OUT, -6, -4 - hop, 11, 8); px(ctx, '#f4f0e8', -5, -3 - hop, 9, 6); px(ctx, OUT, -5, -7 - hop, 3, 3); px(ctx, OUT, 1, -7 - hop, 3, 3);
    px(ctx, '#ff8ab0', -4, -6 - hop, 1, 1); px(ctx, '#ff8ab0', 2, -6 - hop, 1, 1); px(ctx, OUT, 2, -1 - hop, 1, 1); px(ctx, '#6a6a7a', -9, 0 - hop, 3, 1);
  },
  shade(ctx, R, G, B) {
    // A dark silhouette of a party Pokémon lunging in (Beat Up): head, ears and body, eye glinting.
    px(ctx, OUT, -8, -5, 13, 10); px(ctx, '#2a1838', -7, -4, 11, 8); px(ctx, OUT, -6, -8, 3, 4); px(ctx, OUT, 0, -8, 3, 4); px(ctx, `rgb(${R},${G},${B})`, -7, -4, 11, 1);
    px(ctx, '#ff4a6a', 1, -2, 2, 2);
  },
  syrup(ctx, R, G, B, t) {
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = '#4a2408'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#d88a20'; ctx.fill();
    px(ctx, '#ffe0a0', -3, -3, 3, 2); px(ctx, '#d88a20', -2, 5, 2, 3 + Math.round(Math.sin(t * 10) * 1.5));
  },
  salt(ctx) { for (const [x, y] of [[0, 0], [-5, 3], [4, -4]]) { px(ctx, '#5a5a6a', x - 2, y - 2, 5, 5); px(ctx, '#ffffff', x - 1, y - 1, 3, 3); } },
  ink: MISSILE_SHAPES.ink,
  hoopa(ctx, R, G, B, t) {
    px(ctx, OUT, -1, -1, 2, 2);
    for (const [w, c] of [[4, '#3a2408'], [2.4, '#e8b030'], [1, '#fff0a0']]) { ctx.beginPath(); ctx.ellipse(0, 0, 6, 7.5, 0, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + t * 6; px(ctx, '#ff5aa0', Math.cos(a) * 6 - 1, Math.sin(a) * 7.5 - 1, 2, 2); }
  },
  club(ctx, R, G, B, t) {
    ctx.rotate(t * 14);
    px(ctx, OUT, -10, -3, 16, 6); px(ctx, '#8a5a2a', -9, -2, 14, 4); px(ctx, OUT, 4, -5, 8, 10); px(ctx, '#a06a32', 5, -4, 6, 8);
    for (const x of [-6, -1, 6]) { px(ctx, '#2a6a2a', x, -4, 2, 8); px(ctx, '#62b947', x, -3, 1, 6); }
  },
  barbPack(ctx, R, G, B, t) { for (const [x, y] of [[0, 0], [-9, -5], [-9, 5], [-17, 0]]) { ctx.save(); ctx.translate(x, y + Math.round(Math.sin(t * 20 + x))); MISSILE_SHAPES.barb(ctx, R, G, B, t); ctx.restore(); } },
  shadePack(ctx, R, G, B, t) { for (const [x, y] of [[0, 0], [-12, -7], [-12, 7]]) { ctx.save(); ctx.translate(x, y); MISSILE_SHAPES.shade(ctx, R, G, B, t); ctx.restore(); } },
  // Sand Tomb: a clump of sand, three tan puffs tumbling.
  sandClump(ctx, R, G, B, t) { ctx.rotate(t * 6); for (const [x, y, r] of [[2, 0, 5], [-4, -3, 4], [-4, 3, 4]]) { ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.fillStyle = '#4a3418'; ctx.fill(); } for (const [x, y, r] of [[2, 0, 5], [-4, -3, 4], [-4, 3, 4]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#d8b070'; ctx.fill(); } px(ctx, '#fff0c8', 0, -2, 2, 2); },
  // Leaf Tornado: leaves whirling tight round the flight line.
  leafSpiral(ctx, R, G, B, t) { for (let i = 0; i < 4; i++) { const a = t * 20 + (i / 4) * TAU; ctx.save(); ctx.translate(-i * 3, Math.sin(a) * 6); drawIcon(ctx, 'leaf', 0, 0, '#6cc644'); ctx.restore(); } },
  // Snore: a wobbling sound ring with a Z in it.
  snoreWave(ctx, R, G, B, t) {
    const w = 1 + Math.sin(t * 18) * 0.12;
    for (const [lw, c] of [[3, OUT], [1.4, '#ffffff']]) { ctx.beginPath(); ctx.ellipse(0, 0, 5 * w, 9 / w, 0, -1.2, 1.2); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); ctx.beginPath(); ctx.ellipse(-5, 0, 4 * w, 7 / w, 0, -1.2, 1.2); ctx.stroke(); }
    drawIcon(ctx, 'z', -9, -7);
  },
  // Echoed Voice: a note with two fainter echoes trailing it.
  noteEcho(ctx, R, G, B, t) { for (const [x, a] of [[-16, 0.3], [-8, 0.55], [0, 1]]) { ctx.save(); ctx.translate(x, 0); ctx.globalAlpha *= a; MISSILE_SHAPES.note(ctx, R, G, B, t + x * 0.02); ctx.restore(); } },
  // Uproar: a jagged comic shout burst.
  shout(ctx, R, G, B, t) {
    ctx.rotate(Math.sin(t * 30) * 0.15);
    ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, r = k % 2 ? 5 : 10; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.fillStyle = '#fff6b0'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke(); drawIcon(ctx, 'exclaim', 0, 0, '#e8483a');
  },
  // Absorb, Mega Drain: a small mote of green energy (not a seed).
  mote(ctx, R, G, B, t) { const s = 1 + Math.sin(t * 30) * 0.2; ctx.beginPath(); ctx.arc(0, 0, 4.5 * s, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 3.5 * s, 0, TAU); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); px(ctx, '#ffffff', -1, -2, 2, 2); },
  // Dream Eater: a pastel dream bubble with a Zzz inside.
  dreamBubble(ctx) { ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fillStyle = 'rgba(232,208,255,0.55)'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = '#ffd0ec'; ctx.lineWidth = 1; ctx.stroke(); drawIcon(ctx, 'z', 1, 1); px(ctx, '#ffffff', -5, -5, 2, 2); },
  // Smog, Belch: soft puffs of gas.
  puffs(ctx, R, G, B, t) { for (const [x, y, r] of [[3, 0, 5], [-4, -3, 4.5], [-5, 3, 4], [-10, 0, 3]]) { ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 12 + x) * 1, r + 1, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); } for (const [x, y, r] of [[3, 0, 5], [-4, -3, 4.5], [-5, 3, 4], [-10, 0, 3]]) { ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 12 + x) * 1, r, 0, TAU); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); } },
  // Blast Burn: a big roiling fireball with a smoky edge.
  fireball(ctx, R, G, B, t) {
    for (let i = 0; i < 6; i++) { const a = t * 9 + (i / 6) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 5 - 3, Math.sin(a) * 5, 4, 0, TAU); ctx.fillStyle = '#3a2420'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = '#ff5a2a'; ctx.fill();
    ctx.beginPath(); ctx.arc(1, -1, 4.5, 0, TAU); ctx.fillStyle = '#ffb040'; ctx.fill(); ctx.beginPath(); ctx.arc(2, -2, 2, 0, TAU); ctx.fillStyle = '#fff0a0'; ctx.fill();
  },
  // Frenzy Plant, Drum Beating: a root tip ploughing along the ground.
  root(ctx, R, G, B, t) {
    const w = Math.round(Math.sin(t * 24));
    px(ctx, OUT, -10, -3 + w, 14, 6); px(ctx, '#6a4a2a', -9, -2 + w, 12, 4); px(ctx, OUT, 3, -2, 5, 4); px(ctx, '#8a6a3a', 4, -1, 3, 2); px(ctx, OUT, 8, -1, 2, 2);
    px(ctx, '#62b947', -6, -5 + w, 3, 2); px(ctx, '#62b947', -2, 3 + w, 3, 2);
  },
  // Ruination: a dark-red orb with a black core.
  ruinOrb(ctx, R, G, B, t) { const s = 1 + Math.sin(t * 24) * 0.08; ctx.beginPath(); ctx.arc(0, 0, 8 * s, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 7 * s, 0, TAU); ctx.fillStyle = '#a01a2a'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 4 * s, 0, TAU); ctx.fillStyle = '#140408'; ctx.fill(); px(ctx, '#ff7a5a', -4, -5, 2, 2); },
  // Feint: a quick white jab streak.
  streak(ctx) { px(ctx, OUT, -14, -2, 24, 4); px(ctx, '#ffffff', -13, -1, 22, 2); px(ctx, OUT, 10, -1, 2, 2); },
  // Gust, Fairy Wind, Silver Wind, Ominous Wind: a crescent of wind in the move's colour.
  gustCrescent(ctx, R, G, B) {
    ctx.lineCap = 'round';
    for (const [w, c] of [[5, OUT], [2.6, `rgb(${R},${G},${B})`], [1, '#ffffff']]) { ctx.beginPath(); ctx.arc(-6, 0, 10, -1.1, 1.1); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  },
  // Magnet Bomb: a horseshoe magnet.
  magnet(ctx, R, G, B, t) {
    ctx.rotate(t * 10);
    px(ctx, OUT, -7, -7, 14, 5); px(ctx, OUT, -7, -3, 5, 10); px(ctx, OUT, 2, -3, 5, 10);
    px(ctx, '#e8403a', -6, -6, 12, 3); px(ctx, '#e8403a', -6, -3, 3, 6); px(ctx, '#e8403a', 3, -3, 3, 6); px(ctx, '#dfe7f2', -6, 3, 3, 3); px(ctx, '#dfe7f2', 3, 3, 3, 3);
  },
  // Apple Acid: a green acid glob with a fleck of red apple skin.
  acidGlob(ctx, R, G, B, t) { const s = 1 + Math.sin(t * 20) * 0.1; ctx.beginPath(); ctx.ellipse(0, 0, 7 * s, 6 / s, 0, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 6 * s, 5 / s, 0, 0, TAU); ctx.fillStyle = '#a8e050'; ctx.fill(); px(ctx, '#d8402c', -2, -3, 3, 2); px(ctx, '#f0ffc0', 2, -2, 2, 2); },
  // Spit Up: the stockpiled orbs, released together.
  stockOrbs(ctx, R, G, B, t) { for (const [x, y] of [[2, 0], [-5, -4], [-5, 4]]) { ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fillStyle = `rgb(${R},${G},${B})`; ctx.fill(); px(ctx, '#ffffff', x - 1, y - 2, 1, 1); } },
  // Infestation: a cloud of tiny bugs.
  swarm(ctx, R, G, B, t) { for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * (i % 2 ? 14 : -11), r = 2 + (i % 4) * 2; const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8; px(ctx, Math.floor(t * 30 + i) % 2 ? '#f0ffd0' : '#2a2a10', x - 1, y - 2, 2, 1); px(ctx, '#2a2a10', x - 1, y - 1, 2, 2); } },
  // Petal Dance's core: a small knot of petals (the waves round it are a PetalStream).
  petalCore(ctx, R, G, B, t) { for (let i = 0; i < 3; i++) { const a = t * 16 + (i / 3) * TAU; petal(ctx, Math.cos(a) * 3, Math.sin(a) * 3, i ? '#ff9ac8' : '#ffd0e8', i % 2); } },
  // Poltergeist: the foe's own held item (a bag) coming down on it.
  bag(ctx) { drawIcon(ctx, 'bag', 0, 0, '#c89a58', 2); },
  // Order Up: a curled Tatsugiri (Curly Form), orange with a cream belly, its head bulge and tail fin.
  tatsugiri(ctx, R, G, B, t) {
    ctx.rotate(Math.sin(t * 9) * 0.25);
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fillStyle = OUT; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#ff8a3a'; ctx.fill();
    ctx.beginPath(); ctx.arc(-1, 1, 3, 0, TAU); ctx.fillStyle = '#fff0d0'; ctx.fill();
    px(ctx, OUT, 4, -9, 6, 6); px(ctx, '#ff8a3a', 5, -8, 4, 4); px(ctx, OUT, 7, -7, 1, 1);
    px(ctx, OUT, -10, 2, 5, 6); px(ctx, '#ffd070', -9, 3, 3, 4);
  },
});
// Sound thrown at the foe: arcs of sound (Growl, Noble Roar) or jagged, grating ones (Screech, Metal Sound).
Object.assign(MISSILE_SHAPES, {
  soundArc(ctx, R, G, B) {
    ctx.lineCap = 'round';
    for (const r of [5, 9]) for (const [w, c] of [[3.4, OUT], [1.6, `rgb(${R},${G},${B})`]]) { ctx.beginPath(); ctx.arc(-r, 0, r, -0.9, 0.9); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  },
  soundJag(ctx, R, G, B, t) {
    for (const r of [5, 9]) for (const [w, c] of [[3.4, OUT], [1.6, `rgb(${R},${G},${B})`]]) {
      ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = -0.9 + (k / 6) * 1.8, rr = r + (k % 2 ? 2 : -1) * (1 + Math.sin(t * 40)); ctx.lineTo(-r + Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    }
  },
});
// Covet's stolen berry; Hard Press's steel slab; Gigaton Hammer's hammer and Stone Axe's axe (head at +x, so falling
// they come down head first).
Object.assign(MISSILE_SHAPES, {
  berry: icon('berry'),
  slab(ctx) { px(ctx, OUT, -13, -5, 26, 10); px(ctx, '#9aa8bc', -12, -4, 24, 8); px(ctx, '#dfe7f2', -12, -4, 24, 2); px(ctx, '#5a6478', -12, 2, 24, 2); },
  hammer(ctx) {
    px(ctx, OUT, -16, -2, 20, 4); px(ctx, '#8a6a4a', -15, -1, 18, 2);
    px(ctx, OUT, 2, -9, 12, 18); px(ctx, '#ff8ab0', 3, -8, 10, 16); px(ctx, '#ffd0e0', 3, -8, 3, 16); px(ctx, '#9aa8bc', 3, -2, 10, 4);
  },
  axe(ctx) {
    px(ctx, OUT, -14, -2, 20, 4); px(ctx, '#8a6a4a', -13, -1, 18, 2);
    ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(12, -6); ctx.lineTo(12, 6); ctx.lineTo(2, 9); ctx.closePath(); ctx.fillStyle = '#8a7a60'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); px(ctx, '#c8b898', 9, -5, 2, 10);
  },
});
UPRIGHT.add('slab');
// Armor Cannon: one of Armarouge's own armour pieces flung as a flaming shot — a red plate with a gold rim, fire
// streaming off its back.
MISSILE_SHAPES.armorFlame = (ctx, R, G, B, t) => {
  ctx.save(); ctx.rotate(-Math.PI / 2); drawFlame(ctx, 0, -3, 1, t, FIRE_COLORS); ctx.restore();
  ctx.rotate(Math.sin(t * 20) * 0.3);
  px(ctx, OUT, -6, -7, 12, 14); px(ctx, '#f0c040', -5, -6, 10, 12); px(ctx, '#d8302a', -4, -5, 8, 10); px(ctx, '#ff8a6a', -4, -5, 3, 4); px(ctx, '#f0c040', -1, -2, 2, 4);
};
UPRIGHT.add('heart'); UPRIGHT.add('bubble'); UPRIGHT.add('apple'); UPRIGHT.add('mouse'); UPRIGHT.add('salt'); UPRIGHT.add('hoopa'); UPRIGHT.add('dreamBubble'); UPRIGHT.add('bag'); UPRIGHT.add('shout');
export { rgbStr };
