// The Giratina raid: lore-accurate moves and forms, Shadow Sneak vanishing, Will-O-Wisp burns that Hex punishes,
// Scary Face, the Origin Forme, original music, and a Shadow Force ultimate with no flash or hit-pause.
import '../server/shim.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSpriteSets } from '../server/sprites.js';
import { Game } from '../src/game.js';
import { SPECIES } from '../src/data/species.js';
import { MOVES } from '../src/moves.js';
import { BOSSES, BossEncounter, attackLabel } from '../src/bosses.js';
import { RAID_TRACKS, trackInfo } from '../src/music.js';
import { arenaById } from '../src/arena.js';
import { raidDistortion } from '../src/raid-environments.js';

const sprites = loadSpriteSets(), noop = () => {};
function battle(selection) {
  const ui = new Proxy({ format: 3 }, { get: (t, k) => t[k] ?? noop });
  const g = new Game(document.createElement('canvas'), sprites, ui);
  if (selection) g.selection = selection;
  g.opponentSelection = ['giratina'];
  g.arenaId = BOSSES.giratina.arena;
  g.start(); g.showcase = null; g.state = 'fighting';
  for (const m of [g.player, g.opponent]) { m.hidden = false; m.appear = 0; }
  g.player.hp = 100000;
  return g;
}
const raidOf = g => { const r = new BossEncounter([g], 'giratina'); r.intro = 0; r.boss.y = r.home.y; return r; };
const launch = (r, g, k) => {
  const stage = BOSSES.giratina.attacks.findIndex(list => list.includes(k));
  r.stage = stage + 1; r.sequence = BOSSES.giratina.attacks[stage].indexOf(k); r.launch([g]); r.next = 999;
  return r.hazards.filter(h => h.k === k);
};

test('Giratina is a raid boss built from its lore: forms, stages, real moves, Shadow Force', () => {
  const def = BOSSES.giratina;
  assert.equal(def.title, 'THE RENEGADE POKÉMON');
  assert.deepEqual(def.forms, ['ALTERED FORME', 'ALTERED FORME', 'ORIGIN FORME', 'ORIGIN FORME']);
  assert.equal(def.stages.length, 4);
  const labels = new Set(def.attacks.flat().map(k => attackLabel('giratina', k)));
  for (const move of ['DRAGON CLAW', 'SHADOW CLAW', 'AURA SPHERE', 'EARTH POWER', 'ANCIENT POWER', 'DRAGON BREATH', 'WILL-O-WISP', 'HEX', 'SHADOW SNEAK', 'SHADOW FORCE'])
    assert.ok(labels.has(move), move);
  assert.equal(MOVES[SPECIES.giratina.ultimate].name, 'Shadow Force', 'its signature move is its ultimate');
  assert.equal(def.ultimate, 'SHADOW FORCE');
  assert.ok(arenaById(def.arena).raid === 'distortion');
  assert.deepEqual(RAID_TRACKS.giratina, ['giratinaRaid', 'giratinaRage']);
  assert.equal(trackInfo('giratinaRaid').steps, 128);
  assert.equal(trackInfo('giratinaRage').steps, 64, 'the final stage has its own theme, not a sped-up copy');
});

test('Shadow Sneak: it vanishes out of reach, strikes from below, then reappears where it last struck', () => {
  const g = battle(), r = raidOf(g);
  g.player.x = 120; g.player.y = 460;
  const strikes = launch(r, g, 'shadowSneak');
  assert.ok(strikes.length >= 2);
  r.tick(1 / 60);
  assert.equal(r.view().vn, 1);
  assert.equal(r.boss.invuln, true, 'vanished: it cannot be hit');
  const last = strikes.at(-1);
  while (r.time < last.at + 0.05) r.tick(1 / 60);
  assert.equal(r.view().vn, 0);
  assert.equal(r.boss.invuln, false);
  assert.equal(Math.round(r.boss.x), Math.round(Math.max(22, Math.min(338, last.x))));
  assert.ok(r.vulnerable > 0, 'a punish window after it reappears');
});

test('Will-O-Wisp burns; Hex hits a burned target ×1.6 harder', () => {
  const team = ['snorlax', 'raichu', 'lapras']; // not Fire types, which a burn can't touch
  const g = battle(team), r = raidOf(g);
  g.player.x = 180; g.player.y = 470;
  const wisp = launch(r, g, 'willOWisp')[0];
  wisp.x = g.player.x; wisp.y = g.player.y;
  while (r.time < wisp.at + 0.05) r.tick(1 / 60);
  assert.ok(g.player.status.burn > 0, 'the wisp burned the player');
  const hit = burned => {
    const g2 = battle(team), r2 = raidOf(g2);
    g2.player.x = 180; g2.player.y = 520; g2.player.dodgeT = 0;
    if (burned) g2.player.status.burn = 99;
    const h = launch(r2, g2, 'ring')[0];
    h.x = r2.boss.x; h.y = r2.boss.y;
    const before = g2.player.hp;
    while (r2.time < h.at + 0.05) r2.tick(1 / 60);
    return before - g2.player.hp;
  };
  const plain = hit(false), cursed = hit(true);
  assert.ok(plain > 0);
  assert.ok(cursed > plain * 1.4, `Hex ${plain} → ${cursed} on a burned target`);
});

test('Scary Face slows the players as the world starts to distort; stage 3 swaps to the Origin Forme sheet', () => {
  const g = battle(), r = raidOf(g);
  r.boss.hp = r.boss.maxHp * 0.74; r.tick(1 / 60);
  assert.equal(r.stage, 2);
  assert.ok(g.player.status.slow > 0, 'Scary Face');
  r.boss.hp = r.boss.maxHp * 0.49;
  for (let i = 0; i < 20; i++) g.update(1 / 60);
  assert.equal(r.stage, 3);
  assert.equal(r.boss.sprite.set, sprites['giratina-origin'], 'it takes its Origin Forme (SpriteCollab sheet)');
  for (let i = 0; i < 60; i++) g.render?.();
  assert.equal(g.bossFx.view.st, 3);
  assert.ok(raidDistortion() >= 0, 'the arena distortion level is tracked');
});

test('Shadow Force (playable Giratina) is a full set piece that lands all its damage with no flash or hit-pause', () => {
  const ui = new Proxy({ format: 3, log: noop }, { get: (t, k) => t[k] ?? noop });
  const g = new Game(document.createElement('canvas'), sprites, ui);
  g.headless = true;
  Object.assign(g, { selection: ['giratina', 'snorlax', 'lapras'], opponentSelection: ['blastoise', 'snorlax', 'lapras'], lead: 0, difficulty: 'easy' });
  g.start();
  Object.assign(g, { showcase: null, state: 'fighting', timers: [] });
  for (const m of [g.player, g.opponent]) Object.assign(m, { hidden: false, appear: 0 });
  g.ai.update = () => {};
  g.opponent.item = null;
  const before = g.opponent.hp, home = { x: g.player.x, y: g.player.y };
  g.player.ult = 100;
  assert.ok(g.useMove(g.player, 'shadowForce'));
  // The game's shared ultimate cut-in (every ultimate has it) runs first; the move's own choreography follows.
  let vanished = false, flash = 0, stop = 0;
  const { flash: f0, hitstop: h0 } = g;
  g.flash = t => { if (g.player.action?.move?.id === 'shadowForce') flash = Math.max(flash, t); f0.call(g, t); };
  g.hitstop = t => { if (g.player.action?.move?.id === 'shadowForce') stop = Math.max(stop, t); h0.call(g, t); };
  for (let f = 0; f < 60 * 8; f++) {
    g.update(1 / 60);
    vanished ||= g.player.vanished;
  }
  assert.ok(g.opponent.hp < before, 'it hits');
  assert.ok(vanished, 'it vanishes into the Distortion World');
  assert.equal(flash, 0, 'no screen flash');
  assert.equal(stop, 0, 'no hit-pause');
  assert.equal(g.player.vanished, false);
  assert.ok(Math.hypot(g.player.x - home.x, g.player.y - home.y) < 30, 'it returns to where it stood');
});

test('Shadow Force (raid) holds the player in place until it is over', () => {
  const g = battle(), r = raidOf(g);
  r.ult = { t: 0 }; r.fireUlt([g]);
  for (let i = 0; i < 10; i++) g.update(1 / 60);
  assert.ok(g.player.root > 0, 'rooted while Shadow Force plays');
  for (let i = 0; i < 30; i++) g.update(1 / 60);
  assert.ok(g.player.root > 0);
  for (let i = 0; i < 60 * 6; i++) g.update(1 / 60);
  assert.equal(r.ultRelease, null, 'it ends');
  for (let i = 0; i < 20; i++) g.update(1 / 60);
  assert.equal(g.player.root, 0, 'free again afterwards');
});
