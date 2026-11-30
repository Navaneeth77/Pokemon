// Move audit (29 Nov 2026): moves look like the move, and Mega forms fight with moves that suit them.
import '../server/shim.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { loadSpriteSets } from '../server/sprites.js';
import { SPECIES, ROSTER, MEGA_KITS } from '../src/data/species.js';
import { MOVES } from '../src/moves.js';
import { ORBS } from '../src/projectiles.js';
import { KEEP_FLIGHT } from '../src/data/move-anims.js';
import { fallsAsShape } from '../src/effects.js';
import { movePool } from '../src/data/movepool.js';

const sprites = loadSpriteSets(), noop = () => {};
const attacks = ids => ids.map(id => MOVES[id]).filter(m => m.cat !== 'status');

test('every Mega and species attacks with the stat it is built on', () => {
  const ids = new Set(ROSTER);
  for (const id of ROSTER) for (const m of SPECIES[id].mega ?? []) ids.add(m);
  for (const id of ids) {
    const s = SPECIES[id], b = s.baseStats;
    if (!b || id === 'charizard') continue; // Charizard runs Smogon's Dragon Dance set, which suits Mega Charizard X
    const a = attacks(s.moves), phys = a.filter(m => m.cat === 'physical').length, spec = a.length - phys;
    if (b.atk / b.spa >= 1.2) assert.ok(phys >= spec && spec < 2, `${id} is physical: ${s.moves}`);
    if (b.spa / b.atk >= 1.2) assert.ok(spec >= phys && phys < 2, `${id} is special: ${s.moves}`);
  }
});

test('Mega kits are legal sets from the base Pokémon\'s own pool', () => {
  for (const [id, moves] of Object.entries(MEGA_KITS)) {
    const pool = new Set(movePool(SPECIES[SPECIES[id].megaOf]));
    assert.equal(new Set(moves).size, 4, id);
    for (const m of moves) assert.ok(MOVES[m] && pool.has(m), `${id}: ${m} is in ${SPECIES[id].megaOf}'s pool`);
  }
  assert.ok(attacks(MEGA_KITS.mewtwoMegaX).every(m => m.cat === 'physical'), 'Mega Mewtwo X attacks physically');
});

function battle(base, mega, kits = {}) {
  const ui = new Proxy({ format: 3, log: noop }, { get: (t, k) => t[k] ?? noop });
  const g = new Game(document.createElement('canvas'), sprites, ui);
  g.headless = true;
  g.kits = kits;
  Object.assign(g, { selection: [base, 'snorlax', 'lapras'], opponentSelection: ['garchomp', 'dragonite', 'blissey'], megaPicks: { [base]: mega }, lead: 0, difficulty: 'easy' });
  g.start();
  Object.assign(g, { showcase: null, state: 'fighting', timers: [] });
  for (const m of [g.player, g.opponent]) Object.assign(m, { hidden: false, appear: 0 });
  return g;
}

test('a Mewtwo on its default moves switches to physical ones as Mega Mewtwo X; a picked set stays', () => {
  const g = battle('mewtwo', 'mewtwoMegaX');
  assert.deepEqual(g.player.moves, SPECIES.mewtwo.moves);
  g.megaEvolve(g.player, true);
  for (let f = 0; f < 120; f++) g.update(1 / 60);
  assert.equal(g.player.species.id, 'mewtwoMegaX');
  assert.deepEqual(g.player.moves, MEGA_KITS.mewtwoMegaX);

  const picked = ['psychic', 'shadowBall', 'iceBeam', 'recover'];
  const h = battle('mewtwo', 'mewtwoMegaX', { mewtwo: { moves: picked } });
  h.megaEvolve(h.player, true);
  for (let f = 0; f < 120; f++) h.update(1 / 60);
  assert.equal(h.player.species.id, 'mewtwoMegaX');
  assert.deepEqual(h.player.moves, picked);
});

test('storm moves spin up a funnel instead of a light column', () => {
  const funnel = s => s.vortex || ['tornado', 'fireTornado', 'blizzardVortex', 'whirlpool'].includes(s.pfx?.id);
  for (const id of ['hurricane', 'bleakwindStorm', 'whirlpool', 'magmaStorm']) {
    const steps = MOVES[id].seq.steps;
    assert.ok(steps.some(funnel), `${id} has a funnel`);
    assert.ok(!steps.some(s => s.pillar), `${id} has no light column`);
  }
  for (const id of ['sandTomb', 'leafTornado']) assert.ok(MOVES[id].land.some(s => s.vortex || s.pfx?.id === 'leafStorm'), `${id} spirals round the foe`);
  for (const id of ['twister', 'sandsearStorm', 'springtideStorm']) assert.ok(MOVES[id].windup.some(s => s.pfx?.id === 'tornado' && s.pfx.toward), `${id} sends a twister at the foe`);
  assert.ok(MOVES.wildboltStorm.windup.some(s => s.pfx?.id === 'stormCloud') && MOVES.wildboltStorm.windup.some(s => s.pfx?.id === 'thunderclap'), 'Wildbolt Storm: a thundercloud and a thunderclap');
  assert.ok(MOVES.fireSpin.land.some(s => s.pfx?.id === 'fireTornado'), 'Fire Spin: a fire tornado round the foe');
  assert.ok(MOVES.waterSpout.seq.steps.some(s => s.geyser && s.where === 'user') && MOVES.waterSpout.seq.steps.some(s => s.meteors?.splash), 'Water Spout: a jet up, rain down');
});

test('thrown objects look like what is thrown, and are still their own Shot', () => {
  const style = id => MOVES[id].look.style;
  assert.equal(style('boneRush'), 'bone');
  assert.equal(style('payDay'), 'coin');
  assert.equal(style('octazooka'), 'ink');
  assert.equal(style('round'), 'note');
  // Round is still the star orb's Shot: same orb, same flight; only the drawing is a note.
  assert.equal(MOVES.round.shot.style, 'star');
  for (const id of KEEP_FLIGHT) {
    assert.equal(MOVES[id].Action.name, 'Shot', id);
    assert.ok(MOVES[id].look?.style, `${id} is drawn as what it throws`);
  }
});

test('Brave Bird is a Flying move, not a fire burst; Blue Flare burns blue', () => {
  assert.notEqual(MOVES.braveBird.dash.burst, 'fire');
  const flare = MOVES.blueFlareAtk.look;
  assert.ok(flare.rgb[2] > flare.rgb[0], 'blue fireball');
});

// The look of a move never changes how long the user is busy, when its shot leaves, or how many shots fly. The fixture is
// every regular move as it was before the audits (Raichu vs Blissey, 160 px apart, the foe holding still).
test('every regular move keeps its timing: lock, release and shot count', async () => {
  const { readFile } = await import('node:fs/promises');
  const before = JSON.parse(await readFile(new URL('./fixtures/move-timing.json', import.meta.url)));
  const random = Math.random;
  try {
    for (const [id, want] of Object.entries(before)) {
      let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const g = new Game(document.createElement('canvas'), sprites, new Proxy({ format: 3, log: noop }, { get: (o, k) => o[k] ?? noop }));
      g.headless = true;
      Object.assign(g, { selection: ['raichu', 'snorlax', 'lapras'], opponentSelection: ['blissey', 'dragonite', 'garchomp'], lead: 0, difficulty: 'easy' });
      g.start();
      Object.assign(g, { showcase: null, state: 'fighting', timers: [] });
      for (const m of [g.player, g.opponent]) Object.assign(m, { hidden: false, appear: 0 });
      g.ai.update = noop; g.ai.onThreat = noop;
      const p = g.player;
      p.moveset = [id, id, id, id];
      g.opponent.x = p.x; g.opponent.y = p.y - 160;
      for (let f = 0; f < 10; f++) g.update(1 / 60);
      let t = 0, rel = null, n = 0;
      const spawn = g.spawn.bind(g);
      g.spawn = e => { if (e?.isProjectile && !e.live && e.constructor.name !== 'Missile') { n++; if (rel === null) rel = +t.toFixed(3); } return spawn(e); };
      g.useMove(p, id);
      while (t < 4 && p.action && !p.action.done) { g.update(1 / 60); t += 1 / 60; }
      assert.deepEqual([+(t + (p.busy ?? 0)).toFixed(3), rel, n], want, `${id}: [lock, release, shots]`);
    }
  } finally { Math.random = random; }
});

test('pixelfx effects are vendored with their licence and every one a move names exists', async () => {
  const { readFile } = await import('node:fs/promises');
  const { PFX } = await import('../src/pixel-fx.js');
  assert.match(await readFile(new URL('../src/vendor/pixelfx/LICENSE', import.meta.url), 'utf8'), /MIT License/);
  for (const [id, m] of Object.entries(MOVES)) for (const s of [...(m.seq?.steps ?? []), ...(m.windup ?? []), ...(m.impact ?? []), ...(m.land ?? []), ...(m.fx ?? [])])
    if (s.pfx) assert.ok(PFX[s.pfx.id], `${id}: pixelfx ${s.pfx.id}`);
});

test('Rock Slide and Rock Tomb still drop grey boulders', () => {
  assert.equal(fallsAsShape('rock'), false);
  assert.equal(fallsAsShape('boulder'), false);
  assert.equal(fallsAsShape('apple'), true);
});

// A move's look may change; how it is delivered may not (a projectile stays a projectile, a volley a volley, a beam
// a beam, a dash a dash, a stream a stream, a ground strike a strike, an area an area), nor its reach, hitbox,
// speed, tracking, power or cooldown. The fixture is every attacking move as it was before the audits.
test('every attacking move keeps its delivery and flight', async () => {
  const { readFile } = await import('node:fs/promises');
  const before = JSON.parse(await readFile(new URL('./fixtures/move-delivery.json', import.meta.url)));
  const delivery = m => (m.shot || ['homing', 'straight'].includes(m.targeting?.kind) ? 'projectile' : m.targeting?.kind);
  for (const [id, b] of Object.entries(before)) {
    const m = MOVES[id], p = m.targeting;
    assert.equal(delivery(m), b.delivery, `${id}: delivery`);
    assert.deepEqual([p.range, Math.round(p.hitbox * 10) / 10, Number.isFinite(p.speed) ? p.speed : null, p.track, m.power, m.cooldown], [b.range, b.hitbox, b.speed, b.track, b.power, b.cooldown], `${id}: flight`);
  }
});

test('every regular move checked in the audit has a look of its own', () => {
  // Spot checks across the kinds of look: projectile shapes, ground strikes, walls, icons, coils, breaths.
  const has = (id, key) => JSON.stringify([MOVES[id].seq?.steps, MOVES[id].fx, MOVES[id].windup, MOVES[id].impact, MOVES[id].look, MOVES[id].land]).includes(`"${key}"`);
  for (const [id, key] of [['petalDance', 'petals'], ['hyperspaceHole', 'fist'], ['blizzardAtk', 'gale'], ['reflect', 'wall'], ['attract', 'heart'],
    ['wrap', 'coil'], ['dragonBreath', 'breath'], ['electroweb', 'web'], ['rockThrow', 'rock'], ['swift', 'star'], ['rest', 'sleep'], ['sludgeWave', 'ringWave'],
    ['trickRoom', 'room'], ['gust', 'gustCrescent'], ['infestation', 'swarm'], ['inferno', 'blaze'], ['waterPledge', 'geyser'], ['glaciate', 'frostNova'], ['attract', 'charmed']]) assert.ok(has(id, key), `${id} has ${key}`);
  assert.ok(!MOVES.blizzardAtk.seq.steps.some(s => s.spikes), 'no spikes bury the foe in Blizzard');
  assert.ok(!JSON.stringify(MOVES.gravity.fx).includes('"dim"'), 'no screen tint on Gravity');
  for (const id of ['charm', 'babyDollEyes', 'sweetKiss', 'playNice', 'tailWhip']) assert.ok(!JSON.stringify(MOVES[id].fx).includes('"heart"'), `${id}: hearts are for infatuation only`);
});

test('Dream Eater on a foe that is awake fails once, not over and over', () => {
  const g = battle('mewtwo', 'mewtwoMegaX');
  g.player.moveset = ['dreamEater', 'psychic', 'shadowBall', 'recover'];
  g.opponent.status = {};
  let n = 0;
  const spawn = g.spawn.bind(g);
  g.spawn = e => { if (e.text === 'IT FAILED!') n++; return spawn(e); };
  const fails = () => n;
  g.playerMove(0);
  assert.equal(g.buffered, null, 'a failed move is not queued to retry');
  for (let f = 0; f < 30; f++) g.update(1 / 60);
  assert.equal(fails(), 1);
});
