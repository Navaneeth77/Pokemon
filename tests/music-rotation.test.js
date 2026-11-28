// Battle music rotates through the battle themes instead of looping one short track; raids keep their legendary's theme.
import '../server/shim.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { BATTLE_PLAYLIST, BATTLE_SONG_SECONDS, ARENA_TRACK, RAID_TRACKS, nextBattleSong, trackInfo } from '../src/music.js';

test('every battle and raid theme exists; the four new themes run 16 bars before repeating', () => {
  for (const name of [...BATTLE_PLAYLIST, ...Object.values(ARENA_TRACK), ...Object.values(RAID_TRACKS).flat()]) assert.ok(trackInfo(name), name);
  for (const name of ['clash', 'rush', 'storm', 'rival']) {
    assert.equal(trackInfo(name).steps, 128, name);
    assert.ok(trackInfo(name).seconds > 20, `${name} lasts ${trackInfo(name).seconds.toFixed(1)} s before looping`);
  }
});

test('the next theme avoids the ones just heard', () => {
  for (let i = 0; i < 200; i++) {
    const recent = ['clash', 'storm', 'legend'], next = nextBattleSong(recent);
    assert.ok(BATTLE_PLAYLIST.includes(next) && !recent.includes(next), next);
  }
  assert.notEqual(nextBattleSong(BATTLE_PLAYLIST), BATTLE_PLAYLIST.at(-1), 'never the same one twice in a row');
});

test('a battle opens with its arena theme, then moves on every 45 s through many themes', () => {
  const g = Object.assign(Object.create(Game.prototype), { arena: { theme: { id: 'viridian' } } });
  assert.equal(g.battleTrack(0, true), 'forest');
  const heard = ['forest'];
  let last = 'forest';
  for (let t = 0.5; t <= 600; t += 0.5) {
    const now = g.battleTrack(0.5);
    if (now !== last) {
      assert.ok(Math.abs(t - heard.length * BATTLE_SONG_SECONDS) < 1, `changed at ${t} s`);
      assert.ok(!heard.slice(-3).includes(now), `${now} repeated too soon`);
      heard.push(now);
      last = now;
    }
  }
  assert.ok(heard.length >= 13, `${heard.length} themes in 10 minutes`);
  assert.ok(new Set(heard).size >= 6, `${new Set(heard).size} different themes`);
  // A legendary coming out no longer takes over the music.
  g.playerTeam = { active: { alive: true, hidden: false, species: { class: 'legendary' } } };
  assert.equal(g.battleTrack(0.5), last);
});

test('raids keep their legendary\'s own theme, faster in the final stage', () => {
  const g = Object.assign(Object.create(Game.prototype), { arena: { theme: { id: 'skyPillar' } } });
  g.raid = { id: 'rayquaza', stage: 1 };
  assert.equal(g.battleTrack(0, true), 'rayquazaRaid');
  for (let t = 0; t < 120; t += 0.5) assert.equal(g.battleTrack(0.5), 'rayquazaRaid');
  g.raid.stage = 4;
  assert.equal(g.battleTrack(0.5), 'rayquazaRage');
  g.raid = { id: 'lugia', stage: 2 };
  assert.equal(g.battleTrack(0.5), 'lugiaRaid');
});
