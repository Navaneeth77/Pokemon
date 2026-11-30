// pixelfx effects in battle (vendor/pixelfx: patch-gg/pixelfx, MIT, see its LICENSE and NOTICE).
//
// A pixelfx effect draws into its own pixel frame at 1 px per world unit, which is the scale the Pokémon sprites are
// drawn at, so it sits in the arena pixel for pixel. Its back layer goes behind the Pokémon (the ground layer) and its
// front layer in front (the air layer). Only the effects are used, never pixelfx's "acts": no hit-stops, no shakes.
//
// Effects written for a character get a stand-in for the Pokémon: an ellipse the size of its body with no pixels of
// its own, its head and chest where the Pokémon's are. So nothing paints a human figure or recolours the sprite; what
// goes round a body, over a head or at the chest lands in the right place.
import { createFrame, clearFrame, createFx, composite } from './vendor/pixelfx/core/index.js';
import { Effect } from './effects.js';
import * as fireTornado from './vendor/pixelfx/fx/fire/fire-tornado.js';
import * as flamePillar from './vendor/pixelfx/fx/fire/flame-pillar.js';
import * as tornado from './vendor/pixelfx/fx/nature/tornado.js';
import * as blizzardVortex from './vendor/pixelfx/fx/ice/blizzard-vortex.js';
import * as frostNova from './vendor/pixelfx/fx/ice/frost-nova.js';
import * as frostBreath from './vendor/pixelfx/fx/ice/frost-breath.js';
import * as snowflakeBurst from './vendor/pixelfx/fx/ice/snowflake-burst.js';
import * as geyser from './vendor/pixelfx/fx/water/geyser.js';
import * as stormCloud from './vendor/pixelfx/fx/lightning/storm-cloud.js';
import * as thunderclap from './vendor/pixelfx/fx/lightning/thunderclap.js';
import * as zapHit from './vendor/pixelfx/fx/lightning/zap-hit.js';
import * as leafStorm from './vendor/pixelfx/fx/nature/leaf-storm.js';
import * as rootSnare from './vendor/pixelfx/fx/nature/root-snare.js';
import * as healingBloom from './vendor/pixelfx/fx/nature/healing-bloom.js';
import * as acidSplash from './vendor/pixelfx/fx/nature/acid-splash.js';
import * as poisonCloud from './vendor/pixelfx/fx/nature/poison-cloud.js';
import * as toxicPuddle from './vendor/pixelfx/fx/nature/toxic-puddle.js';
import * as heal from './vendor/pixelfx/fx/holy/heal.js';
import * as healAoe from './vendor/pixelfx/fx/holy/heal-aoe.js';
import * as featherBurst from './vendor/pixelfx/fx/holy/feather-burst.js';
import * as blessing from './vendor/pixelfx/fx/holy/blessing.js';
import * as divineShield from './vendor/pixelfx/fx/holy/divine-shield.js';
import * as smallExplosion from './vendor/pixelfx/fx/explosions/small-explosion.js';
import * as plasmaExplosion from './vendor/pixelfx/fx/explosions/plasma-explosion.js';
import * as hammerSmash from './vendor/pixelfx/fx/melee/hammer-smash.js';
import * as clawSwipe from './vendor/pixelfx/fx/melee/claw-swipe.js';
import * as doubleSlash from './vendor/pixelfx/fx/melee/double-slash.js';
import * as heavyLanding from './vendor/pixelfx/fx/impacts/heavy-landing.js';
import * as charmed from './vendor/pixelfx/fx/status/charmed.js';
import * as confused from './vendor/pixelfx/fx/status/confused.js';
import * as sleep from './vendor/pixelfx/fx/status/sleep.js';
import * as stunned from './vendor/pixelfx/fx/status/stunned.js';
import * as rage from './vendor/pixelfx/fx/status/rage.js';

import * as whirlpool from './vendor/pixelfx/fx/water/whirlpool.js';
import * as fireRing from './vendor/pixelfx/fx/fire/fire-ring.js';
import * as spiritFlame from './vendor/pixelfx/fx/fire/spirit-flame.js';
import * as lightningStrike from './vendor/pixelfx/fx/lightning/lightning-strike.js';
import * as ballLightning from './vendor/pixelfx/fx/lightning/ball-lightning.js';
import * as electrified from './vendor/pixelfx/fx/lightning/electrified.js';
import * as chargeUp from './vendor/pixelfx/fx/lightning/charge-up.js';
import * as iceLance from './vendor/pixelfx/fx/ice/ice-lance.js';
import * as icicleFall from './vendor/pixelfx/fx/ice/icicle-fall.js';
import * as quake from './vendor/pixelfx/fx/nature/quake.js';
import * as curse from './vendor/pixelfx/fx/shadow/curse.js';
import * as graspingHands from './vendor/pixelfx/fx/shadow/grasping-hands.js';
import * as blinkOut from './vendor/pixelfx/fx/arcane/blink-out.js';
import * as swordSlash from './vendor/pixelfx/fx/melee/sword-slash.js';
import * as spearSweep from './vendor/pixelfx/fx/melee/spear-sweep.js';
import * as spinSlash from './vendor/pixelfx/fx/melee/spin-slash.js';
import * as daggerFlurry from './vendor/pixelfx/fx/melee/dagger-flurry.js';
import * as parry from './vendor/pixelfx/fx/impacts/parry.js';
import * as haste from './vendor/pixelfx/fx/status/haste.js';
import * as butterfly from './vendor/pixelfx/fx/critters/butterfly.js';
import * as sunburst from './vendor/pixelfx/fx/holy/sunburst.js';

export const PFX = {
  fireTornado, flamePillar, tornado, blizzardVortex, frostNova, frostBreath, snowflakeBurst, geyser, stormCloud, thunderclap, zapHit,
  leafStorm, rootSnare, healingBloom, acidSplash, poisonCloud, toxicPuddle, heal, healAoe, featherBurst, blessing, divineShield,
  whirlpool, fireRing, spiritFlame, lightningStrike, ballLightning, electrified, chargeUp, iceLance, icicleFall, quake, curse, graspingHands, blinkOut, swordSlash, spearSweep, spinSlash, daggerFlurry, parry, haste, butterfly, sunburst,
  smallExplosion, plasmaExplosion, hammerSmash, clawSwipe, doubleSlash, heavyLanding, charmed, confused, sleep, stunned, rage,
};

// The Pokémon's stand-in for effects written for a character: its body as an ellipse, no pixels of its own.
const actors = new Map();
function actorFor(mon, bodyless) {
  const w = Math.max(8, Math.round((mon.radius ?? 14) * 1.6)), h = Math.max(12, Math.round(mon.headZ ?? 30));
  const key = w + 'x' + h + (bodyless ? '-' : '');
  if (!actors.has(key)) {
    const data = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h * 0.55) / (h * 0.55);
      if (!bodyless && dx * dx + dy * dy <= 1) data[y * w + x] = 1;
    }
    actors.set(key, { mask: { w, h, data }, pixels: new Uint32Array(w * h), x: -Math.floor(w / 2), y: -h, w, h, k: 2, head: [0, -h], chest: [0, -Math.round(h * 0.6)] });
  }
  return actors.get(key);
}

// One playing effect: shared by its back and front layers.
class Run {
  constructor(mod, o) {
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
    Object.assign(this, { mod, w, h, ox, oy, at: o.at, follow: !!o.follow, dx: o.dx ?? 0, dy: o.dy ?? 0, z: o.z ?? 0, drift: o.drift ?? [0, 0], speed: o.speed ?? 1, life: o.life ?? Infinity, age: 0, stamp: -1 });
    // Glow (pixelfx's additive light) is tuned for dark night scenes; over the arena's bright floors it turns into
    // opaque blobs that would hide the Pokémon, so it is kept low (`light`).
    this.fx = createFx(mod, { ...o.opts, x: ox, y: oy, seed: o.seed ?? 1, flip: !!o.flip, angle: o.angle ?? 0, light: o.light ?? 0.45, ...(o.palette && { palette: o.palette }), ...(mod.meta.actor && { actor: o.actor }) });
    if (o.skip) this.fx.update(o.skip);
    this.frame = createFrame(w, h);
    this.img = new ImageData(w, h);
  }
  update(dt) {
    this.age += dt;
    // Riding a projectile: it points where the projectile flies and fades out when it lands.
    if (this.follow) { if (this.at.angle !== undefined) this.fx.options.angle = this.at.angle; if (this.at.dead) this.fx.stop(); }
    this.fx.update(dt * this.speed);
    if (this.age >= this.life) this.fx.stop();
    return !this.fx.done();
  }
  // Where its anchor (the effect's own origin) is on screen: the spot or the mon's feet, lifted by `z`.
  pos() {
    const a = this.at, z = typeof this.z === 'function' ? this.z(a) : this.z;
    return [Math.round(a.x + this.dx + this.drift[0] * this.age - this.ox), Math.round(a.y - (a.z ?? 0) + this.dy + this.drift[1] * this.age - z - this.oy)];
  }
}

class Layer extends Effect {
  constructor(run, back) {
    super(back ? 'ground' : 'air', Infinity);
    Object.assign(this, { run, back, canvas: null });
  }
  update(dt) {
    if (this.dead) return false;
    // The back layer steps the effect; the front one follows it.
    if (this.back) this.alive = this.run.update(dt);
    else this.alive = !this.run.done;
    if (this.back && !this.alive) this.run.done = true;
    return this.alive !== false;
  }
  draw(ctx) {
    const r = this.run;
    clearFrame(r.frame);
    r.fx.draw(r.frame, this.back ? 'back' : 'front');
    composite(r.frame, r.img.data, null);
    if (!this.canvas) this.canvas = Object.assign(document.createElement('canvas'), { width: r.w, height: r.h });
    this.canvas.getContext('2d').putImageData(r.img, 0, 0);
    const [x, y] = r.pos(), smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.canvas, x, y);
    ctx.imageSmoothingEnabled = smooth;
  }
}

/**
 * Plays pixelfx effect `id` (a key of PFX) at `at` (a spot or a live mon, followed as it moves).
 * o: { mon (for character effects), dx, dy (offset), z (lift: a number, or a function of `at`), drift ([vx, vy] px/s),
 *      skip (start this far into it), speed, life (then it fades out), flip, angle, palette, seed, opts (its own options),
 *      back (only its back layer, behind the Pokémon: for effects whose front would cover it), bodyless (the stand-in has no
 *      body at all: for effects that would light up its silhouette), follow (riding a projectile: turns with it, ends with it) }.
 * Nothing plays on the headless match server.
 */
export function playPixelFx(game, id, at, o = {}) {
  const mod = PFX[id];
  if (!mod || game.headless || typeof ImageData === 'undefined') return null;
  const run = new Run(mod, { ...o, at, actor: actorFor(o.mon ?? at, o.bodyless) });
  game.spawn(new Layer(run, true));
  if (!o.back) game.spawn(new Layer(run, false));
  return run;
}
