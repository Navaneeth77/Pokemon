// What players see of the Giratina raid: the entrance from a rift, the world distorting stage by stage, the
// Origin Forme, and a visual for each of its moves. Driven by the encounter's view (bosses.js), like every raid
// boss, so co-op players see the same thing. Visual only: no flashes, no hit-pause.
import { Ring, Glow, ScreenDim, debris, dustCloud, rand } from './effects.js';
import { RaidAreaBurst } from './legendary-effects.js';
import { bossMouth } from './raid-art.js';
import { setRaidDistortion } from './raid-environments.js';
import { takeOriginForme } from './bosses.js';
import { quality } from './quality.js';
import { BOUNDS } from './arena.js';
import { preloadShadowForm } from './giratina-sprites.js';
import { sfx } from './audio.js';
import {
  GIRATINA as G, DistortionPortal, ShadowEruption, ReverseWorld, RealityTear, ScaryFace, ClawMarks, ShadowClawSweep, ClawGouges,
  AuraSphere, AncientRock, WispFlame, DragonBreath, HexWave, LaneGlow, EarthJet, Phantom, shadowSmoke, riseMotes,
  ArtBurst, Erasure, LeyThreads, EyeHalo, preloadGiratinaArt,
} from './giratina.js';

const TAU = Math.PI * 2;
const DRAGON = [122, 92, 255], AURA = [124, 196, 255], HEX = [150, 70, 210], EARTH = [217, 138, 58], ROCK = [170, 150, 120];
const clampX = x => Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, x));
// Cells of the arena that a cover attack hits (the same grid the other bosses use).
const coverSpots = h => Array.from({ length: 9 }, (_, i) => ({ x: 70 + (i % 3) * 110, y: 170 + Math.floor(i / 3) * 150 }))
  .filter(p => !h.safe.some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) < r + 20));

export class GiratinaPresenter {
  constructor(base, game, def, introTime) {
    Object.assign(this, { base, game, def, introTime, hidden: false, halo: null, channel: null, moteT: 0, sinkAt: null });
    setRaidDistortion(0, true);
    preloadGiratinaArt();
    preloadShadowForm();
  }

  get boss() { return this.game.opponent; }
  mouth() { const b = this.boss; return b.vanished ? { x: b.x, y: b.y - b.bodyZ } : bossMouth(b); }
  tears(n, life) {
    for (let i = 0; i < n; i++) this.game.spawn(new RealityTear(clampX(40 + (i + 0.5) * (280 / n) + rand(-18, 18)), BOUNDS.minY + 6 + rand(0, 50), rand(55, 100), rand(-0.35, 0.35), life + rand(-0.3, 0.3), this.game.player));
  }

  update(dt, data, boss) {
    const g = this.game, def = this.def;
    // Shadow Force holds every player in place, unable to move or dodge, until it is over.
    const p = g.player;
    if (data.ua && p?.alive && !p.hidden) p.root = Math.max(p.root ?? 0, 0.12);
    // Gone while it moves through the Distortion World (Shadow Sneak), and for the first half of its entrance.
    const hidden = boss.alive && (!!data.vn || data.in > this.introTime * 0.5);
    if (hidden !== this.hidden) {
      this.hidden = hidden;
      if (hidden && data.vn) this.sink(boss);
      else if (!hidden && boss.alive) this.reappear(boss, data.in > 0);
    }
    boss.vanished = hidden;
    // The Origin Forme sheet and its halo of eyes from its stage on (co-op screens and mid-raid joins too).
    if (boss.alive && data.st >= def.origin) {
      takeOriginForme(boss, g.sprites);
      if (!this.halo || this.halo.gone) this.halo = g.spawn(new EyeHalo(boss, g));
    }
    // The arena slides into the Distortion World as the stages go by.
    setRaidDistortion(data.st >= 3 ? 1 : data.st >= 2 ? 0.5 : 0);
    if (!data.ul && this.channel) {
      for (const e of this.channel) e.dead = true;
      this.channel = null;
    }
    // In the Distortion World, motes fall upward all over the arena.
    if (data.st >= 2 && (this.moteT -= dt) <= 0) {
      this.moteT = quality().particles > 500 ? 0.12 : 0.3;
      riseMotes(g, 180, 360, data.st >= 3 ? 2 : 1, 160);
    }
  }

  sink(boss) {
    const g = this.game;
    this.sinkAt = { x: boss.x, y: boss.y };
    g.spawn(new DistortionPortal(boss.x, boss.y, boss.radius * 1.5, 0.6));
    shadowSmoke(g, boss.x, boss.y, 16, boss.radius);
    sfx.whoosh();
  }

  reappear(boss, entrance) {
    const g = this.game;
    g.spawn(new ShadowEruption(boss.x, boss.y, { reach: entrance ? 110 : 70, life: entrance ? 0.8 : 0.6 }));
    g.spawn(new DistortionPortal(boss.x, boss.y, boss.radius * 1.4, 0.6));
    shadowSmoke(g, boss.x, boss.y, entrance ? 30 : 14, boss.radius * 1.2);
    for (const [r1, color, width] of [[entrance ? 220 : 130, G.void, 8], [entrance ? 180 : 100, G.crimson, 3]]) g.spawn(new Ring(boss.x, boss.y, { r0: 12, r1, life: 0.6, color, width }));
    g.shake(entrance ? 8 : 4, entrance ? 0.6 : 0.3);
    if (entrance) sfx.roar();
    else sfx.whoosh();
  }

  // Entrance: Spear Pillar's sky tears open and a rift spreads across the floor; Giratina rises out of it.
  intro(left) {
    const g = this.game, b = this.boss;
    g.spawn(new DistortionPortal(b.x, b.y, 74, left + 0.6, { open: 0.6, watch: g.player }));
    this.tears(4, left + 1);
    for (let i = 0; i < 3; i++) g.later(0.4 + i * 0.4, () => {
      if (g.opponent !== b) return;
      shadowSmoke(g, b.x + rand(-30, 30), b.y + rand(-10, 10), 10, 30);
      g.shake(2, 0.25);
    });
    sfx.zap(0.8);
  }

  stageBreak(st) {
    const g = this.game, b = this.boss;
    g.spawn(new ScreenDim(2.2, 0.4, '14,4,22'));
    for (const [r1, color, width] of [[420, G.void, 9], [380, G.crimson, 4]]) g.spawn(new Ring(b.x, b.y, { r0: 20, r1, life: 0.9, color, width }));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      this.base.breakGround(b.x + Math.cos(a) * 110, b.y + 60 + Math.sin(a) * 90, G.rgb, 1);
    }
    g.shake(8, 0.8);
    sfx.roar();
    if (st === 2) {
      // Scary Face: its eyes glare out of the dark, and the world begins to distort.
      g.spawn(new ScaryFace(b.x, Math.max(BOUNDS.minY + 8, b.y - b.headZ - 34), 2.2, g.player));
      g.spawn(new ReverseWorld(g, 2.6, 0.6));
      this.tears(3, 3);
    } else if (st === 3) {
      // The Origin Forme: a plume of shadow swallows it as it changes, then bursts out.
      g.spawn(new DistortionPortal(b.x, b.y, b.radius * 2, 2, { open: 0.4 }));
      shadowSmoke(g, b.x, b.y, 40, b.radius * 1.4);
      g.spawn(new ShadowEruption(b.x, b.y, { reach: 90, life: 0.8, z: b.bodyZ * 0.5 }));
      g.spawn(new ReverseWorld(g, 2.8, 1));
      g.later(0.75, () => {
        if (g.opponent !== b || !b.alive) return;
        g.spawn(new ShadowEruption(b.x, b.y, { reach: 120, life: 0.9, z: b.bodyZ * 0.6 }));
        shadowSmoke(g, b.x, b.y, 26, b.radius * 1.3);
        g.shake(9, 0.5);
        sfx.megaBurst();
      });
      this.tears(4, 3.2);
    } else {
      g.spawn(new ReverseWorld(g, 2.6, 0.8));
      g.spawn(new ShadowEruption(b.x, b.y, { reach: 110, life: 0.8 }));
      this.tears(5, 3);
    }
  }

  // Per hazard, as soon as it is called: what gathers over the spot during the warning.
  telegraph(h, left) {
    const g = this.game, b = this.boss, t = Math.max(0.15, left);
    switch (h.k) {
      case 'auraSphere': g.spawn(new AuraSphere(() => this.mouth(), h.x, h.y, t)); break;
      case 'earthPower': g.spawn(new LaneGlow(h.x, h.r, t)); break;
      case 'ancientPower': {
        const a = rand(0, TAU);
        g.spawn(new AncientRock(clampX(b.x + Math.cos(a) * b.radius * 1.6), b.y + Math.sin(a) * b.radius * 0.6, h.x, h.y, t, rand(9, 13)));
        break;
      }
      case 'willOWisp': g.spawn(new WispFlame(b.x + rand(-20, 20), b.y - 10, h.x, h.y, t)); break;
      case 'shadowSneak':
        g.spawn(new DistortionPortal(h.x, h.y, h.r, t + 0.45, { open: 0.35, watch: g.player }));
        g.spawn(new LeyThreads(this.sinkAt ?? { x: b.x, y: b.y }, [{ x: h.x, y: h.y }], t));
        break;
      case 'cataclysm':
        g.spawn(new ReverseWorld(g, t + 1.8, 1));
        this.tears(5, t + 1.5);
        for (const p of coverSpots(h)) g.spawn(new DistortionPortal(p.x, p.y, 30, t + 0.4, { open: Math.min(0.8, t * 0.5), watch: g.player }));
        g.spawn(new LeyThreads({ x: b.x, y: b.y }, coverSpots(h), t));
        break;
    }
  }

  // Once per attack, as Giratina starts its wind-up.
  windUp(h, fx, left) {
    const g = this.game, b = this.boss;
    if (fx === 'claw' || fx === 'rake') {
      for (let i = 0; i < 14; i++) {
        const a = rand(0, TAU), d = rand(40, 70);
        g.particles.spawn({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d * 0.5, z: rand(10, b.bodyZ * 1.4), vx: -Math.cos(a) * d / 0.5, vy: -Math.sin(a) * d * 0.25, vz: 0, gz: 0,
          life: 0.5, size: rand(2, 4), sizeEnd: 1, colors: fx === 'claw' ? ['#efe8ff', '#7a5cff', G.void] : ['#f2ead8', '#7a0c1e', G.void] });
      }
    } else if (fx === 'nova') {
      g.spawn(new Ring(b.x, b.y, { r0: 150, r1: b.radius, life: Math.max(0.3, left), color: '#5b2a86', width: 4 }));
    } else if (fx === 'cataclysm') {
      g.spawn(new DistortionPortal(b.x, b.y, b.radius * 2.2, left + 0.5, { open: 0.5 }));
      g.shake(2, Math.min(1.5, left));
    } else if (fx === 'ultimate') {
      // Channelling Shadow Force: a rift opens under it and the world flickers toward its reflection.
      this.channel = [
        g.spawn(new DistortionPortal(b.x, b.y, b.radius * 1.9, left + 0.3, { open: 0.6 })),
        g.spawn(new ReverseWorld(g, left + 0.3, 0.45)),
      ];
    }
  }

  // The moment each hazard lands.
  impact(h, fx) {
    const g = this.game, b = this.boss, base = this.base;
    switch (fx) {
      case 'claw':
        g.spawn(new ClawMarks(h.x, h.y, h.r * 1.15, { kind: 'dragon', ang: -0.5 }));
        g.spawn(new ClawMarks(h.x, h.y, h.r * 0.95, { kind: 'dragon', ang: 0.6, life: 0.6 }));
        g.spawn(new Ring(h.x, h.y, { r0: 8, r1: h.r * 0.9, life: 0.3, color: '#7a5cff', width: 3 }));
        g.marks.energy(h.x, h.y, h.r * 0.6, DRAGON);
        base.breakGround(h.x, h.y, DRAGON, 2, h.r);
        sfx.slash(); sfx.quake();
        g.shake(6, 0.35);
        break;
      case 'rake':
        g.spawn(new ClawGouges(h.y, { fromLeft: b.x > 180, watch: g.player }));
        g.spawn(new ShadowClawSweep(h.y, { fromLeft: b.x > 180 }));
        for (let x = 50; x <= 310; x += 52) g.later((b.x > 180 ? x - 50 : 310 - x) / 1500, () => { shadowSmoke(g, x, h.y, 4, 22); debris(g, x, h.y, 2, 120); });
        sfx.slash(); sfx.airSlash?.();
        g.shake(6, 0.3);
        break;
      case 'sphere':
        g.spawn(new Glow(h.x, h.y, 10, h.r * 1.1, [150, 70, 210], 0.35));
        g.spawn(new Ring(h.x, h.y, { r0: 6, r1: h.r * 1.4, life: 0.35, color: '#2a1038', width: 4 }));
        shadowSmoke(g, h.x, h.y, 10);
        g.marks.energy(h.x, h.y, h.r * 0.8, [110, 60, 170]);
        debris(g, h.x, h.y, 8, 110);
        sfx.pulse();
        g.shake(3, 0.2);
        break;
      case 'earth':
        for (let y = BOUNDS.minY + 40, i = 0; y < BOUNDS.maxY; y += 72, i++) g.later(i * 0.03, () => {
          g.spawn(new EarthJet(h.x + rand(-6, 6), y, rand(60, 95)));
          g.spawn(new ArtBurst('debris', 'earth', h.x, y + 4, 54, 0.5, { lift: 0.75 }));
          g.marks.fracture(h.x, y, 24);
          dustCloud(g, h.x, y, 4, 5);
        });
        g.marks.energy(h.x, 350, h.r, EARTH);
        debris(g, h.x, 350, 16, 170);
        sfx.quake();
        g.shake(6, 0.35);
        break;
      case 'rocks':
        base.breakGround(h.x, h.y, ROCK, 1, h.r);
        g.spawn(new ArtBurst('debris', 'stone', h.x, h.y + 4, h.r * 2.2, 0.55, { lift: 0.75 }));
        sfx.explosion();
        g.shake(4, 0.25);
        break;
      case 'breath':
        g.spawn(new DragonBreath(() => this.mouth(), h.x2, h.y2, h.r * 1.3, 0.75));
        g.spawn(new ArtBurst('aura-break', 'dragon', h.x2, h.y2, h.r * 2.6, 0.55, { lift: 0.6 }));
        base.trench(h, DRAGON);
        for (let k = 0.2; k <= 1; k += 0.2) g.marks.energy(h.x + (h.x2 - h.x) * k, h.y + (h.y2 - h.y) * k, 20, DRAGON, 3);
        sfx.flamethrower(0.5); sfx.beamFire();
        g.shake(4, 0.3);
        break;
      case 'wisp':
        g.spawn(new ArtBurst('aura-break', 'wisp', h.x, h.y, h.r * 2.2, 0.45, { lift: 0.7 }));
        g.marks.burn(h.x, h.y, h.r * 0.75);
        for (let i = 0; i < 10; i++) g.particles.spawn({ x: h.x + rand(-h.r * 0.6, h.r * 0.6), y: h.y + rand(-8, 8), z: 2, vx: rand(-20, 20), vz: rand(60, 140), gz: 0, life: rand(0.4, 0.7), size: rand(3, 6), sizeEnd: 1, colors: ['#ffffff', G.wisp, '#4aa9e6'] });
        sfx.flamethrower(0.2);
        break;
      case 'sneak':
        g.spawn(new Erasure({ x: h.x, y: h.y, r: h.r * 1.1 }, 1.0));
        g.spawn(new ShadowEruption(h.x, h.y, { reach: 72, life: 0.6 }));
        if (b.sprite?.anim) g.spawn(new Phantom(b, { x: h.x, y: h.y + 6 }, { x: h.x, y: h.y - 14 }, 0.45));
        for (const [r1, color, width] of [[h.r * 1.6, G.void, 7], [h.r * 1.3, G.crimson, 3]]) g.spawn(new Ring(h.x, h.y, { r0: 8, r1, life: 0.45, color, width }));
        g.marks.fracture(h.x, h.y, h.r * 0.8);
        shadowSmoke(g, h.x, h.y, 10, h.r * 0.6);
        sfx.slash(); sfx.quake();
        g.shake(5, 0.3);
        break;
      case 'nova':
        g.spawn(new HexWave(h.x, h.y, h.r0, Math.min(h.r, 330)));
        g.spawn(new RaidAreaBurst('giratina', h, HEX));
        g.spawn(new ScreenDim(1.1, 0.24, '20,4,28'));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU, x = h.x + Math.cos(a) * (h.r0 + 70), y = h.y + Math.sin(a) * (h.r0 + 70) * 0.7;
          g.marks.fracture(x, y, 18);
          g.spawn(new ArtBurst('aura-break', 'hex', clampX(x), y, 56, 0.5, { lift: 0.65 }));
        }
        sfx.explosion();
        g.shake(7, 0.45);
        break;
      case 'cataclysm':
        g.spawn(new RaidAreaBurst('giratina', h, G.rgb));
        g.spawn(new ScreenDim(1.4, 0.45, '14,2,20'));
        coverSpots(h).forEach(p => g.spawn(new Erasure({ x: p.x - 54, y: p.y - 64, w: 108, h: 128 }, 1.5)));
        coverSpots(h).forEach((p, i) => g.later(i * 0.04, () => {
          g.spawn(new ShadowEruption(p.x, p.y, { reach: 80, life: 0.7 }));
          base.breakGround(p.x, p.y, G.rgb, 1, 60);
          shadowSmoke(g, p.x, p.y, 8, 30);
        }));
        sfx.explosion();
        sfx.roar();
        g.shake(11, 0.9);
        break;
    }
  }
}
