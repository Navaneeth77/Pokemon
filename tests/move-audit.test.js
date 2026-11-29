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
  for (const id of ['hurricane', 'bleakwindStorm', 'whirlpool', 'magmaStorm']) {
    const steps = MOVES[id].seq.steps;
    assert.ok(steps.some(s => s.vortex), `${id} has a funnel`);
    assert.ok(!steps.some(s => s.pillar), `${id} has no light column`);
  }
  for (const id of ['fireSpin', 'sandTomb', 'leafTornado']) assert.ok(MOVES[id].seq.steps.some(s => s.vortex), `${id} spirals round the foe`);
  for (const id of ['twister', 'wildboltStorm', 'sandsearStorm', 'springtideStorm']) assert.ok(MOVES[id].windup.some(s => s.vortex), `${id} spins round the user`);
});

test('thrown objects look like what is thrown, and fly exactly as the orb they replace', () => {
  const style = id => MOVES[id].seq.steps.find(s => s.missile).missile.style;
  assert.equal(style('boneRush'), 'bone');
  assert.equal(style('payDay'), 'coin');
  assert.equal(style('octazooka'), 'ink');
  assert.equal(style('round'), 'note');
  // Round was a star orb: 330 px/s, hitbox 7, homing 2.2.
  const p = MOVES.round.targeting, star = ORBS.star;
  assert.deepEqual([p.kind, p.speed, p.hitbox, p.track], ['homing', star.speed, star.radius, star.homing]);
  for (const id of KEEP_FLIGHT) {
    assert.equal(MOVES[id].Action.name, 'Sequence', id);
    assert.ok(['homing', 'straight'].includes(MOVES[id].targeting.kind), `${id} is still a projectile`);
  }
});

test('Brave Bird is a Flying move, not a fire burst', () => {
  assert.notEqual(MOVES.braveBird.dash.burst, 'fire');
  assert.equal(MOVES.blueFlareAtk.shot.style, 'blueFire');
});
