// Animation recipes for individual moves (see src/move-sequence.js for the steps). A recipe replaces a move's
// generic delivery with its own staged sequence, keeping the move's mechanics. `seq` runs a step sequence;
// `stream` turns it into a continuous stream (Flamethrower's action) with its own look.
const W = '#ffffff';

export const MOVE_ANIMS = {
  // Thunder: a storm cloud gathers over the target, the ground is marked, then the bolt comes down.
  thunderAtk: { seq: { aim: 'target', end: 1.15, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#fff27a', '#e0b000'], until: 0.55, radius: 30 } },
    { at: 0.1, cloud: { life: 1.1 } },
    { at: 0.25, telegraph: { r: 28, color: '#ffe066', life: 0.75 } },
    { at: 0.9, anim: 'Shoot', lightning: { n: 3, width: 4, branches: 5 }, flash: 0.08, shake: [9, 0.3], mark: 'burn', markSize: 18 },
    { at: 0.9, hit: { r: 30, knockback: 200, stagger: 0.5, hitstop: 0.08 } },
  ] } },
  // Blizzard: a freezing gale whips around the target, then the storm slams down.
  blizzardAtk: { seq: { aim: 'target', end: 1.1, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#c8f2ff', '#7ab8e8'], until: 0.5, radius: 36, rate: 70 } },
    { at: 0.2, telegraph: { r: 40, color: '#c8f2ff', life: 0.65 } },
    { at: 0.85, anim: 'Shoot', burst: { colors: [W, '#c8f2ff', '#9be6ff'], n: 30, up: 80 }, rings: { colors: [W, '#c8f2ff', '#7ab8e8'], r: 54 }, mark: 'frost', markSize: 34, shake: [6, 0.3], sound: 'ice' },
    { at: 0.85, hit: { r: 42, knockback: 190 } },
  ] } },
  // Stone Edge: the ground under the target splits and stone blades erupt.
  stoneEdgeAtk: { seq: { aim: 'target', end: 0.95, steps: [
    { at: 0, anim: 'Attack' },
    { at: 0.15, telegraph: { r: 26, color: '#c8b080', life: 0.5 } },
    { at: 0.65, spikes: { n: 9, style: 'rock', spread: 30, structure: true }, fx: 'debris', n: 18, shake: [8, 0.3], sound: 'quake' },
    { at: 0.68, fx: 'dust', n: 12 },
    { at: 0.65, hit: { r: 28, knockback: 230, stagger: 0.5 } },
  ] } },
  // Rock Slide: boulders tumble down onto the target's area.
  rockSlide: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Attack' },
    { at: 0.1, telegraph: { r: 34, color: '#c8b080', life: 0.6 } },
    { at: 0.25, meteors: { n: 4, style: 'rock', spread: 26, dur: 0.45, mark: 'fracture' } },
    { at: 0.72, shake: [6, 0.25], hit: { r: 36, knockback: 170 } },
  ] } },
  // Draco Meteor: the user fires energy skyward; meteors rain down on the target.
  dracoMeteorAtk: { seq: { aim: 'target', end: 1.3, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#b090ff', '#5a3ad8'], until: 0.45, radius: 36 } },
    { at: 0.45, anim: 'Shoot', pillar: { rgb: [140, 100, 255], height: 260, life: 0.4 }, glow: { rgb: [140, 100, 255], r: 40 } },
    { at: 0.5, telegraph: { r: 44, color: '#b090ff', life: 0.55 } },
    { at: 0.55, meteors: { n: 5, style: 'draco', spread: 34, dur: 0.5, rgb: [160, 120, 255] } },
    { at: 1.05, shake: [12, 0.45], flash: 0.06, mark: 'fracture', markSize: 40 },
    { at: 1.05, hit: { r: 46, knockback: 260, stagger: 0.6, hitstop: 0.1 } },
  ] } },
  // Earth Power: the ground beneath the target glows, then erupts.
  earthPower: { seq: { aim: 'target', end: 0.9, steps: [
    { at: 0, anim: 'Charge' },
    { at: 0.1, telegraph: { r: 30, color: '#e8b060', life: 0.5 }, glow: { at: 'spot', rgb: [230, 160, 80], r: 30 } },
    { at: 0.6, pillar: { rgb: [230, 150, 70], height: 190, life: 0.5 }, burst: { colors: ['#f0d8a0', '#c89850', '#6a4a20'], n: 22 }, spikes: { n: 4, style: 'rock', spread: 18, structure: true }, mark: 'fracture', markSize: 30, shake: [8, 0.3], sound: 'quake' },
    { at: 0.63, fx: 'debris', n: 14 },
    { at: 0.66, fx: 'dust', n: 10 },
    { at: 0.6, hit: { r: 32, knockback: 220 } },
  ] } },
  // Hurricane: a cyclone forms on the target and tears upward.
  hurricane: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#cfeaff', '#8ab8d8'], until: 0.4, radius: 40, rate: 60 } },
    { at: 0.2, telegraph: { r: 32, color: '#cfeaff', life: 0.55 } },
    { at: 0.75, anim: 'Shoot', pillar: { rgb: [210, 240, 255], height: 240, life: 0.6 }, burst: { colors: [W, '#cfeaff'], n: 26, up: 200 }, sound: 'wind' },
    { at: 0.75, hit: { r: 34, knockback: 160, stagger: 0.6 } },
  ] } },
  // Gunk Shot: a heap of toxic sludge is hurled and splashes over the target.
  gunkShotAtk: { seq: { aim: 'target', end: 0.85, steps: [
    { at: 0, anim: 'Attack' },
    { at: 0.15, missile: { style: 'bomb', dur: 0.4, rgb: [170, 70, 190], scale: 1.6 } },
    { at: 0.55, burst: { colors: ['#e0a0f0', '#a040a0', '#5a1f5a'], n: 24 }, mark: 'energy', markRgb: [160, 60, 170], markSize: 26, sound: 'splash' },
    { at: 0.55, hit: { r: 30, knockback: 200 } },
  ] } },
  // Moonblast: the moon's light gathers into an orb that bursts on the target.
  moonblastAtk: { seq: { aim: 'target', end: 0.9, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#ffc8e4', '#f080b0'], until: 0.4 } },
    { at: 0.4, anim: 'Shoot', missile: { style: 'orb', dur: 0.3, rgb: [255, 180, 220], scale: 1.4 } },
    { at: 0.7, rings: { colors: [W, '#ffc8e4', '#f080b0'], r: 44 }, glow: { at: 'spot', rgb: [255, 170, 220], r: 40 } },
    { at: 0.7, hit: { r: 30, knockback: 190 } },
  ] } },
  // Bug Buzz: a droning sound wave pulses out from the user.
  bugBuzzAtk: { seq: { aim: 'self', end: 0.75, steps: [
    { at: 0, anim: 'Charge' },
    { at: 0.25, anim: 'Shoot', rings: { colors: ['#f0ffd0', '#a8d848', '#5a7a20'], r: 96 }, sound: 'roar' },
    { at: 0.25, hit: { r: 90, knockback: 160 } },
  ] } },
  // Focus Blast: a sphere of focused power is charged in the hands and hurled.
  focusBlast: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#6aa8ff', '#2a5ad8'], until: 0.55, radius: 30 }, orb: { style: 'aura', life: 0.55, scale: 1.7 } },
    { at: 0.55, anim: 'Shoot', missile: { style: 'aura', dur: 0.3, rgb: [90, 150, 255], scale: 1.8 } },
    { at: 0.85, rings: { colors: [W, '#6aa8ff', '#2a5ad8'], r: 46 }, shake: [10, 0.35], flash: 0.05, mark: 'fracture', sound: 'explosion' },
    { at: 0.85, hit: { r: 30, knockback: 240, stagger: 0.5 } },
  ] } },
  // Sludge Bomb: a gob of sludge arcs over and bursts.
  sludgeBomb: { seq: { aim: 'target', end: 0.75, steps: [
    { at: 0, anim: 'Shoot', missile: { style: 'bomb', dur: 0.38, rgb: [170, 70, 190], scale: 1.2 } },
    { at: 0.38, burst: { colors: ['#e0a0f0', '#a040a0'], n: 16 }, mark: 'energy', markRgb: [160, 60, 170], markSize: 18, sound: 'splash' },
    { at: 0.38, hit: { r: 26, knockback: 150 } },
  ] } },
  // Shadow Ball: a mass of shadow drifts in and implodes.
  shadowBall: { seq: { aim: 'target', end: 0.8, steps: [
    { at: 0, anim: 'Charge', gather: { colors: ['#c8a0ff', '#7a48b8', '#2a1838'], until: 0.25 }, orb: { style: 'shadow', life: 0.25, scale: 1.4 } },
    { at: 0.25, anim: 'Shoot', missile: { style: 'shadow', dur: 0.32, rgb: [110, 60, 170], scale: 1.4 } },
    { at: 0.57, rings: { colors: ['#c8a0ff', '#7a48b8', '#2a1838'], r: 36 }, glow: { at: 'spot', rgb: [90, 40, 150], r: 34 }, fx: 'wisps' },
    { at: 0.57, hit: { r: 28, knockback: 170 } },
  ] } },
  // Dazzling Gleam: a flash of prismatic light all around the user.
  dazzlingGleam: { seq: { aim: 'self', end: 0.6, steps: [
    { at: 0, anim: 'Charge' },
    { at: 0.2, anim: 'Shoot', flash: 0.06, rings: { colors: [W, '#ffe0f0', '#f080b0'], r: 92 }, burst: { colors: [W, '#ffe0f0', '#ffc8e4'], n: 24, up: 60 }, sound: 'pulse' },
    { at: 0.2, hit: { r: 88, knockback: 150 } },
  ] } },
  // Surf: a great wave rises and sweeps over the arena.
  surf: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Charge' },
    { at: 0.15, wave: { rgb: [70, 140, 230], foam: true, life: 0.7 }, sound: 'splash' },
    { at: 0.5, mark: 'wet', markSize: 40, hit: { r: 60, knockback: 200 } },
  ] } },
  // Weather Ball: a ball of the current weather: flame in sun, water in rain, ice in snow, rock in sand.
  weatherBall: { seq: { aim: 'target', end: 0.8, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#ffffff', '#bfc8d8'], until: 0.25 } },
    { at: 0.25, anim: 'Shoot', missile: { style: 'orb', dur: 0.32, rgb: [255, 255, 255], scale: 1.3 }, weatherTint: true },
    { at: 0.57, rings: { colors: [W, '#bfc8d8'], r: 36 } },
    { at: 0.57, hit: { r: 28, knockback: 170 } },
  ] } },
  // Hydro Pump: a pressurised jet of water.
  hydroPumpAtk: { stream: {
    colors: ['#ffffff', '#86ccff', '#3a8ae8'], rate: 140, speed: [320, 380], life: [0.45, 0.55], sizeEnd: [9, 13], spread: 0.06, track: 1.2,
    duration: 0.9, tick: 0.12, width: 13, reach: 170, knockback: 80, stagger: 0.12, mark: 'wet', sound: () => {},
  } },
  // Scald: a spray of boiling water.
  scald: { stream: {
    colors: ['#ffffff', '#ffd8c0', '#5aa6f0'], rate: 110, speed: [250, 300], life: [0.45, 0.55], sizeEnd: [8, 12], spread: 0.12, track: 1.4,
    duration: 0.8, tick: 0.12, width: 12, reach: 140, knockback: 40, stagger: 0.1, mark: 'wet', sound: () => {},
  } },
};

// ── Shapes shared by many moves, each move giving its own colours, size, count, impact and timing ──
// A projectile charged at the mouth, flown to the target, bursting on impact.
const orb = (colors, rgb, o = {}) => {
  const c = o.charge ?? 0.25, d = o.dur ?? 0.3, hit = c + d;
  return { seq: { aim: 'target', end: hit + (o.after ?? 0.25), steps: [
    { at: 0, anim: 'Charge', gather: { colors, until: c, radius: o.radius ?? 30 } },
    { at: c, anim: 'Shoot', missile: { style: o.style ?? 'orb', dur: d, rgb, scale: o.scale ?? 1.2 } },
    { at: hit, rings: { colors, r: o.r ?? 36 }, ...(o.burst && { burst: { colors, n: o.burst } }), ...(o.mark && { mark: o.mark, markRgb: rgb, markSize: o.markSize ?? 20 }), ...(o.shake && { shake: o.shake }), ...(o.sound && { sound: o.sound }) },
    { at: hit, hit: { r: o.hitR ?? 28, knockback: o.kb ?? 170, stagger: o.stagger ?? 0.35 } },
  ] } };
};
// Something rising out of the ground under the target after a warning.
const erupt = (colors, rgb, o = {}) => ({ seq: { aim: 'target', end: (o.delay ?? 0.55) + 0.3, steps: [
  { at: 0, anim: o.anim ?? 'Charge' },
  { at: 0.1, telegraph: { r: o.r ?? 28, color: colors[1], life: (o.delay ?? 0.55) - 0.1 } },
  { at: o.delay ?? 0.55, ...(o.pillar !== false && { pillar: { rgb, height: o.height ?? 170, life: 0.45 } }), burst: { colors, n: o.n ?? 20, up: o.up ?? 140 }, ...(o.spikes && { spikes: { n: 5, style: o.spikes, spread: o.r ?? 24, structure: o.structure } }), ...(o.mark && { mark: o.mark, markRgb: rgb }), shake: o.shake ?? [7, 0.3], ...(o.sound && { sound: o.sound }) },
  { at: o.delay ?? 0.55, hit: { r: (o.r ?? 28) + 2, knockback: o.kb ?? 200, stagger: o.stagger ?? 0.45 } },
] } });
// Rings of sound or power around the user.
const pulse = (colors, r, o = {}) => ({ seq: { aim: 'self', end: (o.at ?? 0.25) + 0.4, steps: [
  { at: 0, anim: 'Charge', ...(o.gather && { gather: { colors, until: o.at ?? 0.25 } }) },
  { at: o.at ?? 0.25, anim: 'Shoot', rings: { colors, r }, burst: { colors, n: o.n ?? 18, up: 60 }, ...(o.flash && { flash: o.flash }), ...(o.shake && { shake: o.shake }), sound: o.sound ?? 'roar' },
  { at: o.at ?? 0.25, hit: { r: r - 6, knockback: o.kb ?? 160 } },
] } });
// Tackles and strikes keep their action; these set their look.
const rush = (color, ghost, o = {}) => ({ dash: { color, ghost, burst: o.burst ?? 'type', width: o.width ?? 5, ...o } });
const strike = (colors, o = {}) => ({ melee: { colors, ...o } });

Object.assign(MOVE_ANIMS, {
  bodyPress: rush('#e8e8f0', '#8f9db2', { windup: 0.2, dist: 130, width: 7, knockback: 230 }),
  flipTurn: rush('#d4f1ff', '#3a8ae8', { through: true, dist: 170 }),
  outrageAtk: strike(['#b090ff', '#ff7a5a'], { fx: 'claw', lunge: 50, hits: [{ knockback: 60 }, { delay: 0.12, knockback: 60 }, { delay: 0.24, knockback: 230, hitstop: 0.07 }] }),
  superpower: strike(['#ff7a2a', '#ffd0b0'], { fx: 'punchT', lunge: 34, hits: [{ knockback: 260, stagger: 0.5, hitstop: 0.08 }] }),
  psychicNoise: pulse(['#ffffff', '#ff8ad0', '#c040a0'], 96, { sound: 'roar' }),
  facade: strike(['#ffffff', '#ffe066'], { fx: 'punchT', lunge: 44 }),
  freezeDry: orb(['#ffffff', '#c8f2ff', '#7ab8e8'], [190, 235, 255], { style: 'crystal', burst: 14, mark: 'frost', sound: 'ice' }),
  alluringVoice: pulse(['#ffffff', '#ffc8e4', '#f080b0'], 92, { sound: 'pulse' }),
  explosion: pulse(['#ffffff', '#ffe066', '#ff7a2a', '#b8461c'], 120, { at: 0.35, gather: true, flash: 0.12, shake: [16, 0.6], n: 40, kb: 300, sound: 'explosion' }),
  return: strike(['#ffffff', '#ffe8a0'], { fx: 'arc', lunge: 46 }),
  heavySlam: rush('#c8d0e0', '#5a6478', { windup: 0.22, dist: 120, width: 8, knockback: 260 }),
  stompingTantrum: erupt(['#ffffff', '#e8d0a0', '#8a6630'], [200, 160, 100], { r: 40, pillar: false, delay: 0.4, mark: 'fracture', sound: 'quake' }),
  grassKnot: erupt(['#ffffff', '#8ad84f', '#3f8f2c'], [120, 210, 80], { r: 20, height: 60, delay: 0.4, mark: 'leaves', kb: 120 }),
  dualWingbeat: strike(['#cfeaff', '#ffffff'], { anim: 'Swing', fx: 'arc', lunge: 48, hits: [{ knockback: 80 }, { delay: 0.14, knockback: 170 }] }),
  tripleAxel: strike(['#c8f2ff', '#ffffff'], { anim: 'Rotate', fx: 'arc', lunge: 40, hits: [{ knockback: 40 }, { delay: 0.12, knockback: 60 }, { delay: 0.24, knockback: 200, hitstop: 0.06 }] }),
  waveCrash: rush('#d4f1ff', '#2b57bd', { windup: 0.16, dist: 190, width: 7, knockback: 250 }),
  nuzzle: strike(['#fff27a', '#ffffff'], { fx: 'arc', lunge: 36 }),
  fakeOut: rush('#ffffff', '#ffd8a0', { windup: 0.02, dist: 110, dur: 0.07 }),
  overheat: orb(['#ffffff', '#ffb070', '#b8461c'], [255, 120, 40], { style: 'flame', scale: 2, dur: 0.35, burst: 24, mark: 'scorch', shake: [10, 0.35], sound: 'explosion', charge: 0.4 }),
  scorchingSands: erupt(['#fff0c0', '#e8b060', '#b8461c'], [230, 150, 70], { r: 30, height: 90, mark: 'scorch' }),
  trailblaze: rush('#e0ffc0', '#62b947', { dist: 160 }),
  storedPower: orb(['#ffffff', '#ff8ad0', '#c040a0'], [255, 120, 200], { scale: 1.5, burst: 16 }),
  hornLeech: strike(['#8ad84f', '#e0ffc0'], { fx: 'arc', lunge: 46 }),
  mysticalFire: orb(['#ffffff', '#ff9ad5', '#ff7a2a'], [255, 140, 170], { style: 'flame', burst: 16, mark: 'scorch' }),
  icicleSpear: orb(['#ffffff', '#c8f2ff'], [200, 240, 255], { style: 'crystal', scale: 0.9, dur: 0.22 }),
  superFang: strike(['#ffffff', '#c8b8a8'], { fx: 'bite', lunge: 44 }),
  bulletSeed: orb(['#e0ffc0', '#8ad84f'], [140, 210, 90], { style: 'seed', scale: 1, dur: 0.25, charge: 0.1 }),
  headlongRush: rush('#e8d0a0', '#8a6630', { windup: 0.15, dist: 190, width: 7, knockback: 250 }),
  supercellSlam: rush('#fff27a', '#e0b000', { windup: 0.15, dist: 180, width: 7, burst: 'electric', knockback: 240 }),
  highJumpKick: rush('#ffd8a0', '#c8402c', { windup: 0.2, dist: 170, width: 6, knockback: 260 }),
  lowKick: strike(['#c8402c', '#ffd0b0'], { fx: 'arc', lunge: 30 }),
  heatCrash: rush('#ffb070', '#b8461c', { windup: 0.22, dist: 120, width: 8, burst: 'fire', knockback: 260 }),
  populationBomb: strike(['#ffffff', '#e8e8d0'], { fx: 'arc', lunge: 40, hits: Array.from({ length: 6 }, (_, i) => ({ delay: i * 0.07, knockback: i === 5 ? 160 : 20 })) }),
  lunge: rush('#d8f080', '#88c040', { dist: 150 }),
  clearSmog: orb(['#ffffff', '#e0e8f0', '#a8b0c0'], [200, 210, 220], { scale: 1.4, burst: 20 }),
  lavaPlume: pulse(['#fff0a0', '#ff9a3a', '#b8461c'], 92, { sound: 'explosion', n: 26 }),
  gyroBall: strike(['#c8d0e0', '#ffffff'], { anim: 'Rotate', fx: 'arc', lunge: 30 }),
  fireLash: strike(['#ff7a2a', '#fff0a0'], { anim: 'Swing', fx: 'arc', lunge: 48, spread: 3 }),
  fieryDance: pulse(['#fff0a0', '#ff9a3a', '#b8461c'], 80, { n: 22, sound: 'flamethrower' }),
  boltBeak: rush('#fff27a', '#e0b000', { windup: 0.08, dist: 170, burst: 'electric' }),
  fishiousRend: strike(['#3a8ae8', '#d4f1ff'], { fx: 'bite', lunge: 44 }),
  waterSpout: erupt(['#ffffff', '#86ccff', '#3a8ae8'], [90, 160, 255], { r: 36, height: 200, mark: 'wet', sound: 'splash' }),
  seismicToss: rush('#ffd8a0', '#c8402c', { windup: 0.2, dist: 110, width: 7, knockback: 280 }),
  thief: strike(['#6a3a8a', '#c8a0ff'], { fx: 'dark', lunge: 46 }),
  crabhammer: strike(['#3a8ae8', '#d4f1ff'], { fx: 'punchT', lunge: 38, critChance: 0.25 }),
  whirlpool: erupt(['#ffffff', '#86ccff', '#3a8ae8'], [90, 160, 255], { r: 30, height: 80, delay: 0.45, mark: 'wet', kb: 80 }),
  endeavor: strike(['#ffffff', '#c8c8b0'], { fx: 'arc', lunge: 40 }),
  megaKick: strike(['#ffffff', '#ffe8a0'], { fx: 'punchT', lunge: 32, hits: [{ knockback: 240, stagger: 0.45, hitstop: 0.07 }] }),
  thousandArrows: erupt(['#ffffff', '#c8f080', '#6a8a30'], [170, 210, 90], { r: 44, spikes: 'rock', structure: true, delay: 0.5, sound: 'quake' }),
  gigatonHammer: erupt(['#ffffff', '#c8d0e0', '#5a6478'], [200, 210, 225], { r: 34, pillar: false, spikes: 'rock', anim: 'Attack', delay: 0.6, shake: [14, 0.45], kb: 280 }),
  makeItRain: erupt(['#fff8c0', '#ffd84a', '#c89a1a'], [255, 216, 74], { r: 44, height: 40, delay: 0.5, n: 34, up: 60 }),
});

// A status move's look, around the user: rings, a glow and particles in its colours.
const aura = (colors, rgb, o = {}) => ({ fx: [
  { at: 0.05, glow: { rgb, r: o.r ?? 30 }, rings: { colors, r: o.r ?? 34 } },
  { at: 0.15, burst: { colors, n: o.n ?? 14, up: o.up ?? 90 }, ...(o.sound && { sound: o.sound }) },
] });
const beamLook = (colors, o = {}) => ({ beam: { colors: [colors[2] ?? colors[1], colors[1], '#ffffff'], chargeColors: ['#ffffff', ...colors.slice(1)], ...o } });

Object.assign(MOVE_ANIMS, {
  // Status moves.
  rest: aura([W, '#c8b8f0', '#a08ae8'], [160, 140, 232], { up: 30, n: 8 }),
  wish: aura([W, '#fff6b0', '#ffd84a'], [255, 230, 120], { up: 220, n: 10 }),
  haze: aura([W, '#d8dce8', '#9aa0b0'], [200, 205, 220], { r: 70, n: 30, up: 30 }),
  substitute: aura([W, '#ffd0e8', '#ff9fd0'], [255, 170, 210], { n: 10 }),
  shiftGear: aura([W, '#c8d0e0', '#6a7488'], [200, 210, 225], { sound: 'clang' }),
  rockPolish: aura([W, '#e8dcc0', '#a08a60'], [230, 220, 190], { n: 18 }),
  defog: aura([W, '#e8f6ff', '#9fc8e8'], [220, 240, 255], { r: 80, n: 26, up: 40, sound: 'wind' }),
  coil: aura([W, '#e0a0f0', '#a040a0'], [180, 90, 200]),
  strengthSap: aura([W, '#c8ff8a', '#3f9a3a'], [150, 230, 110]),
  honeClaws: aura([W, '#c8a0ff', '#3a2050'], [140, 100, 200], { sound: 'slash' }),
  tidyUp: aura([W, '#ffffff', '#c8c8b0'], [240, 240, 230], { r: 70, n: 20, up: 40 }),
  milkDrink: aura([W, '#fff8f0', '#f0d8c0'], [255, 240, 225]),
  healBell: aura([W, '#fff6b0', '#ffd84a'], [255, 230, 120], { r: 60, sound: 'pulse' }),
  softBoiled: aura([W, '#fff8f0', '#ffe8a0'], [255, 240, 200]),
  cosmicPower: aura([W, '#b8a0ff', '#3a2a90'], [140, 120, 255], { n: 20, up: 120 }),
  taunt: aura([W, '#ff9a7a', '#c84a3a'], [230, 110, 90], { sound: 'roar' }),
  aromatherapy: aura([W, '#ffe0f0', '#9fffc8'], [220, 255, 220], { r: 60 }),
  takeHeart: aura([W, '#ff8ad0', '#c040a0'], [255, 130, 200]),
  tailGlow: aura([W, '#fff27a', '#e0b000'], [255, 240, 120], { n: 18 }),
  glare: aura([W, '#ffe066', '#c8a018'], [255, 220, 100], { n: 6 }),
  stunSpore: aura([W, '#fff27a', '#c8a018'], [255, 240, 140], { n: 20, up: 40 }),
  bellyDrum: aura([W, '#ffd0b0', '#c8402c'], [230, 120, 100], { sound: 'roar' }),
  shoreUp: aura([W, '#f0d8a0', '#c89850'], [230, 200, 140], { n: 20, up: 50 }),
  hypnosis: aura([W, '#ffb0e0', '#a040c0'], [220, 140, 230], { n: 10 }),
  autotomize: aura([W, '#c8d0e0', '#6a7488'], [200, 210, 225], { n: 16, up: 40 }),
  cottonGuard: aura([W, '#ffffff', '#e8f0d8'], [250, 250, 240], { n: 24, up: 40 }),

  // Attacks.
  temperFlare: rush('#ffb070', '#ff7a2a', { burst: 'fire', dist: 160 }),
  meteorMashAtk: strike(['#c8d0e0', '#fff6b0'], { fx: 'punchT', lunge: 40, hits: [{ knockback: 220, hitstop: 0.07 }] }),
  bugBite: strike(['#a8d848', '#f0ffd0'], { fx: 'bite', lunge: 40 }),
  sacredFireAtk: orb([W, '#ffd070', '#ff5a2a'], [255, 140, 50], { style: 'flame', scale: 2, charge: 0.35, burst: 26, mark: 'scorch', shake: [8, 0.3], sound: 'explosion' }),
  boltStrikeAtk: rush('#fff27a', '#3a8ae8', { windup: 0.2, dist: 200, width: 8, burst: 'electric', knockback: 270 }),
  hiddenPowerElectric: orb([W, '#fff27a', '#e0b000'], [255, 235, 100], { style: 'crystal', burst: 10 }),
  hiddenPowerGround: orb([W, '#e8d0a0', '#8a6630'], [210, 170, 110], { style: 'crystal', burst: 10 }),
  hiddenPowerGrass: orb([W, '#c8ff8a', '#3f9a3a'], [150, 230, 110], { style: 'crystal', burst: 10 }),
  hiddenPowerRock: orb([W, '#e8dcc0', '#a08a60'], [210, 190, 150], { style: 'crystal', burst: 10 }),
  hiddenPowerIce: orb([W, '#c8f2ff', '#7ab8e8'], [190, 235, 255], { style: 'crystal', burst: 10 }),
  petalBlizzardAtk: pulse([W, '#ffd0e8', '#ff8ac0'], 90, { n: 34, sound: 'wind' }),
  powerTrip: strike(['#6a3a8a', '#ffe066'], { fx: 'dark', lunge: 44 }),
  airCutter: orb([W, '#e8f6ff', '#9fc8e8'], [230, 245, 255], { style: 'crystal', scale: 1.4, dur: 0.22, charge: 0.12, sound: 'airSlash' }),
  chatter: pulse([W, '#ffe066', '#3a8ae8'], 80, { sound: 'roar' }),
  magmaStorm: erupt([W, '#ff9a3a', '#b8461c'], [255, 110, 40], { r: 34, height: 220, delay: 0.6, mark: 'scorch', sound: 'explosion' }),
  pounce: rush('#d8f080', '#88c040', { dist: 140, windup: 0.08 }),
  tailSlap: strike([W, '#f0e8d0'], { anim: 'Rotate', fx: 'arc', lunge: 34, hits: Array.from({ length: 4 }, (_, i) => ({ delay: i * 0.09, knockback: i === 3 ? 150 : 25 })) }),
  gearGrind: strike(['#c8d0e0', '#ffffff'], { anim: 'Rotate', fx: 'arc', lunge: 38, hits: [{ knockback: 60 }, { delay: 0.14, knockback: 170 }] }),
  dynamicPunchAtk: strike(['#c8402c', '#ffe066'], { fx: 'punchT', lunge: 36, hits: [{ knockback: 260, stagger: 0.6, hitstop: 0.09 }] }),
  vacuumWave: orb([W, '#bfe0ff', '#6aa8ff'], [170, 210, 255], { charge: 0.04, dur: 0.18, scale: 0.9 }),
  bleakwindStorm: erupt([W, '#cfeaff', '#8ab8d8'], [210, 240, 255], { r: 40, height: 240, delay: 0.55, sound: 'wind' }),
  relicSong: pulse([W, '#fff6b0', '#c8a018'], 90, { sound: 'pulse' }),
  crossChop: strike(['#c8402c', '#ffd0b0'], { anim: 'Swing', fx: 'arc', lunge: 44, critChance: 0.25, hits: [{ knockback: 60 }, { delay: 0.1, knockback: 200 }] }),
  spiritShackle: orb([W, '#c8a0ff', '#45346a'], [150, 110, 200], { style: 'crystal', dur: 0.25, burst: 12 }),
  sparklingAria: pulse([W, '#d4f1ff', '#86ccff'], 92, { n: 30, sound: 'splash' }),
  iceHammer: strike(['#9be6ff', '#ffffff'], { fx: 'punchT', lunge: 34, hits: [{ knockback: 250, stagger: 0.5, hitstop: 0.08 }] }),
  revelationDance: pulse([W, '#ffd070', '#ff9a3a'], 84, { n: 24, sound: 'pulse' }),
  accelerock: rush('#e8dcc0', '#a08a60', { windup: 0.03, dist: 150, dur: 0.08 }),
  darkestLariat: strike(['#3a2050', '#ff7a5a'], { anim: 'Rotate', fx: 'dark', lunge: 34, hits: [{ knockback: 60 }, { delay: 0.12, knockback: 200 }] }),
  multiAttack: strike([W, '#e8e8f0'], { fx: 'claw', lunge: 50, hits: [{ knockback: 240, hitstop: 0.07 }] }),
  anchorShot: strike(['#8f9db2', '#ffffff'], { anim: 'Swing', fx: 'arc', lunge: 54, reach: 34 }),
  clangingScales: pulse([W, '#b090ff', '#5a3ad8'], 96, { shake: [6, 0.3], sound: 'clang' }),
  photonGeyser: erupt([W, '#fff6b0', '#ffd84a'], [255, 240, 160], { r: 30, height: 300, delay: 0.6, n: 26, sound: 'beamFire' }),
  fleurCannon: beamLook([W, '#ffc8e4', '#f080b0'], { width: 14, visualWidth: 22, charge: 0.6, big: true, shake: 7 }),
  doubleIronBash: strike(['#c8d0e0', '#ffffff'], { fx: 'punchT', lunge: 40, hits: [{ knockback: 80 }, { delay: 0.15, knockback: 220, hitstop: 0.06 }] }),
  grassyGlide: rush('#e0ffc0', '#62b947', { dist: 150, windup: 0.06 }),
  pyroBall: orb([W, '#ffb070', '#b8461c'], [255, 130, 50], { style: 'flame', scale: 1.8, charge: 0.3, burst: 22, mark: 'scorch', shake: [7, 0.3], sound: 'explosion' }),
  burningJealousy: pulse([W, '#ff9a3a', '#c040a0'], 88, { n: 26, sound: 'flamethrower' }),
  pollenPuff: orb([W, '#fff6b0', '#ffd0e8'], [255, 230, 210], { scale: 1.5, burst: 18 }),
  thunderFang: strike(['#fff27a', '#ffffff'], { fx: 'bite', lunge: 40 }),
  gravApple: erupt([W, '#c8ff8a', '#c8402c'], [200, 80, 60], { r: 26, pillar: false, delay: 0.5, n: 16, kb: 220 }),
  appleAcid: orb([W, '#c8ff8a', '#62b947'], [170, 230, 90], { burst: 16, mark: 'energy' }),
  overdrive: pulse([W, '#fff27a', '#c040a0'], 96, { n: 26, shake: [5, 0.3], sound: 'thunderbolt' }),
  expandingForce: erupt([W, '#ff8ad0', '#c040a0'], [255, 120, 200], { r: 40, height: 120, delay: 0.5 }),
  auraWheel: rush('#fff27a', '#3a2050', { burst: 'electric', dist: 170 }),
  wickedBlow: strike(['#3a2050', '#ff7a5a'], { fx: 'punchT', lunge: 44, hits: [{ knockback: 230, hitstop: 0.07 }] }),
  stoneAxe: erupt([W, '#e8dcc0', '#a08a60'], [210, 190, 150], { r: 24, pillar: false, spikes: 'rock', structure: true, anim: 'Swing', delay: 0.45 }),
  direClaw: strike(['#a848a8', '#f0c0ff'], { fx: 'claw', lunge: 46 }),
  flowerTrick: erupt([W, '#ffd0e8', '#62b947'], [255, 180, 210], { r: 22, height: 60, delay: 0.4, n: 18 }),
  torchSong: pulse([W, '#ffb070', '#ff5a2a'], 86, { n: 24, sound: 'flamethrower' }),
  aquaStep: rush('#d4f1ff', '#5aa6f0', { dist: 150 }),
  lashOut: strike(['#3a2050', '#c8a0ff'], { fx: 'dark', lunge: 46, hits: [{ knockback: 60 }, { delay: 0.1, knockback: 180 }] }),
  doubleShock: strike(['#fff27a', '#ffffff'], { fx: 'punchT', lunge: 38, hits: [{ knockback: 260, stagger: 0.5, hitstop: 0.09 }] }),
  bite: strike([W, '#ffffff'], { fx: 'bite', lunge: 38 }),
  saltCure: erupt([W, '#f0ecdc', '#c8c0a8'], [240, 236, 220], { r: 24, pillar: false, delay: 0.4, n: 22, up: 60 }),
  armorCannon: beamLook([W, '#ffb070', '#b8461c'], { width: 15, visualWidth: 22, charge: 0.55, big: true, shake: 8 }),
  bitterBlade: strike(['#b090ff', '#ff7a2a'], { anim: 'Swing', fx: 'arc', lunge: 48, spread: 3 }),
  jetPunch: rush('#d4f1ff', '#3a8ae8', { windup: 0.02, dist: 150, dur: 0.07 }),
  mortalSpin: pulse([W, '#e0a0f0', '#a040a0'], 70, { n: 22, sound: 'whoosh' }),
  aquaCutter: orb([W, '#d4f1ff', '#3a8ae8'], [120, 190, 255], { style: 'crystal', scale: 1.6, dur: 0.2, charge: 0.1, sound: 'airSlash' }),
  rageFist: strike(['#7a5aa8', '#ff5a5a'], { fx: 'punchT', lunge: 44, hits: [{ knockback: 220, hitstop: 0.07 }] }),
  kowtowCleave: strike(['#3a2050', '#e0e0f0'], { anim: 'Swing', fx: 'arc', lunge: 52, spread: 3 }),
  hydroSteam: beamLook([W, '#ffe0d0', '#5aa6f0'], { width: 13, visualWidth: 20 }),
  psyblade: strike(['#ff8ad0', '#ffffff'], { anim: 'Swing', fx: 'arc', lunge: 52, spread: 3 }),
  matchaGotcha: orb([W, '#c8ff8a', '#62b947'], [150, 220, 110], { scale: 1.3, burst: 22, mark: 'energy' }),
  ivyCudgel: strike(['#62b947', '#ffffff'], { fx: 'punchT', lunge: 40, hits: [{ knockback: 230, hitstop: 0.07 }] }),
  fickleBeam: beamLook([W, '#b090ff', '#5a3ad8'], { width: 11, visualWidth: 16 }),
  teraStarstorm: beamLook([W, '#ffe8ff', '#b0a0ff'], { width: 16, visualWidth: 26, charge: 0.6, big: true, shake: 8 }),
});

// In Weather Ball's sequence the ball takes the weather's colours.
export const WEATHER_TINT = { sun: [255, 140, 60], rain: [90, 160, 255], snow: [190, 235, 255], sand: [200, 170, 110] };

// ── Impacts and wind-ups for every strike and tackle in use ──
// `impact` steps play on the foe the moment the move lands; `windup` steps around the user as it starts.
// Each type has its own element (flames, splashes, sparks, leaves, frost…); each move picks its size,
// extra flourishes (slashes, camera punch-in, tethers, afterimages) and marks.
const EL = {
  normal: { fx: 'dust', colors: [W, '#f0f0d8', '#a8a878'], rgb: [230, 230, 210] },
  fire: { fx: 'flames', colors: [W, '#ffb070', '#ff5a2a'], rgb: [255, 140, 60], mark: 'scorch' },
  water: { fx: 'splash', colors: [W, '#86ccff', '#3a8ae8'], rgb: [90, 160, 255], mark: 'wet' },
  electric: { fx: 'sparks', colors: [W, '#fff27a', '#e0b000'], rgb: [255, 235, 100], mark: 'burn' },
  grass: { fx: 'leaves', colors: [W, '#c8ff8a', '#3f9a3a'], rgb: [130, 220, 90], mark: 'leaves' },
  ice: { fx: 'ice', colors: [W, '#c8f2ff', '#7ab8e8'], rgb: [190, 235, 255], mark: 'frost' },
  fighting: { fx: 'dust', colors: [W, '#ffd0b0', '#c8402c'], rgb: [230, 120, 90] },
  poison: { fx: 'dust', colors: [W, '#e0a0f0', '#a040a0'], rgb: [170, 70, 190], mark: 'energy' },
  ground: { fx: 'debris', colors: [W, '#e8d0a0', '#8a6630'], rgb: [200, 160, 100], mark: 'fracture' },
  flying: { fx: 'wind', colors: [W, '#e8f6ff', '#9fc8e8'], rgb: [220, 240, 255] },
  psychic: { fx: 'dust', colors: [W, '#ffb0e0', '#c040a0'], rgb: [255, 130, 200], mark: 'energy' },
  bug: { fx: 'leaves', colors: [W, '#d8f080', '#88c040'], rgb: [170, 220, 80] },
  rock: { fx: 'debris', colors: [W, '#e8dcc0', '#a08a60'], rgb: [210, 190, 150], mark: 'fracture' },
  ghost: { fx: 'dust', colors: ['#e0c8ff', '#7a48b8', '#2a1838'], rgb: [120, 70, 190], mark: 'energy' },
  dragon: { fx: 'flames', colors: [W, '#b090ff', '#5a3ad8'], rgb: [140, 100, 255], mark: 'energy' },
  dark: { fx: 'dust', colors: ['#c8a0ff', '#6a3a8a', '#1a0f24'], rgb: [90, 50, 130], mark: 'energy' },
  steel: { fx: 'metal', colors: [W, '#dfe7f2', '#8f9db2'], rgb: [210, 220, 235] },
  fairy: { fx: 'dust', colors: [W, '#ffe0f0', '#f080b0'], rgb: [255, 170, 215], mark: 'energy' },
};
// An impact in a type's element, scaled by the move: `big` adds a heavier ring, shake and camera punch-in.
function impact(type, o = {}) {
  const e = EL[type];
  return [
    { at: 0, fx: o.fx ?? e.fx, rings: { colors: e.colors, r: o.r ?? (o.big ? 44 : 30) }, ...(e.mark && o.mark !== false && { mark: e.mark, markRgb: e.rgb, markSize: o.big ? 26 : 16 }),
      ...(o.slash && { slash: { colors: e.colors.slice(1), n: o.slash, radius: 20 } }), ...(o.big && { shake: [8, 0.3], punch: 0.06 }), ...(o.glow && { glow: { at: 'spot', rgb: e.rgb, r: 34 } }) },
    ...(o.burst ? [{ at: 0.05, burst: { colors: e.colors, n: o.burst, up: o.up ?? 110 } }] : []),
    ...(o.tether ? [{ at: 0, tether: { rgb: e.rgb, life: 0.5 } }] : []),
    ...(o.dome ? [{ at: 0, dome: { r: o.dome, rgb: e.rgb, life: 0.45 } }] : []),
  ];
}
const windup = (type, o = {}) => [{ at: 0, orbit: { colors: EL[type].colors, until: o.until ?? 0.18, r: o.r ?? 20 }, ...(o.after && { afterimage: { n: 3, color: EL[type].colors[1] } }) }];
const look = (id, extra) => (MOVE_ANIMS[id] = { ...MOVE_ANIMS[id], ...extra });

for (const [id, type, o, w] of [
  // Bug
  ['uTurn', 'bug', { slash: 2 }, { after: true }], ['bugBite', 'bug', { burst: 10 }], ['leechLife', 'bug', { tether: true, burst: 8 }], ['xScissor', 'bug', { slash: 2 }],
  ['megahorn', 'bug', { big: true, burst: 16 }, { until: 0.25 }], ['lunge', 'bug', { burst: 10 }], ['pounce', 'bug', { burst: 8 }], ['firstImpression', 'bug', { big: true, slash: 1 }, { after: true }],
  // Dark
  ['knockOff', 'dark', { burst: 14, up: 160, slash: 2 }], ['crunch', 'dark', { slash: 2 }], ['suckerPunch', 'dark', { burst: 10 }, { after: true }], ['foulPlay', 'dark', { big: true, glow: true }],
  ['nightSlash', 'dark', { slash: 3 }], ['throatChop', 'dark', { slash: 1, burst: 10 }], ['powerTrip', 'dark', { glow: true, burst: 12 }], ['thief', 'dark', { burst: 12, up: 160 }],
  ['darkestLariat', 'dark', { slash: 2, big: true }], ['wickedBlow', 'dark', { big: true, glow: true }], ['lashOut', 'dark', { slash: 2 }], ['bite', 'dark', { burst: 8 }], ['kowtowCleave', 'dark', { slash: 3, big: true }],
  // Dragon
  ['outrageAtk', 'dragon', { big: true, burst: 18 }, { until: 0.3 }],
  // Electric
  ['wildCharge', 'electric', { big: true, burst: 16 }, { after: true }], ['voltSwitch', 'electric', { burst: 12 }, { after: true }], ['boltStrikeAtk', 'electric', { big: true, burst: 22 }, { until: 0.3 }],
  ['nuzzle', 'electric', { burst: 8 }], ['supercellSlam', 'electric', { big: true, burst: 18 }], ['thunderFang', 'electric', { slash: 2, burst: 10 }], ['boltBeak', 'electric', { burst: 14 }],
  ['doubleShock', 'electric', { big: true, burst: 24 }, { until: 0.3 }], ['thunderPunch', 'electric', { burst: 14, glow: true }],
  // Fairy
  ['playRough', 'fairy', { burst: 16 }], ['spiritBreak', 'fairy', { big: true, glow: true }], ['drainingKiss', 'fairy', { tether: true, burst: 8 }],
  // Fighting
  ['closeCombat', 'fighting', { big: true, burst: 14 }], ['machPunch', 'fighting', { burst: 10 }, { after: true }], ['sacredSword', 'fighting', { slash: 3, fx: 'metal' }], ['lowKick', 'fighting', { burst: 10, fx: 'debris' }],
  ['bodyPress', 'fighting', { big: true, fx: 'debris' }], ['superpower', 'fighting', { big: true, burst: 16 }, { until: 0.25 }], ['drainPunch', 'fighting', { tether: true, burst: 10 }], ['brickBreak', 'fighting', { slash: 1, fx: 'debris' }],
  ['seismicToss', 'fighting', { big: true, fx: 'debris' }], ['highJumpKick', 'fighting', { big: true, burst: 14 }], ['dynamicPunchAtk', 'fighting', { big: true, burst: 20, glow: true }, { until: 0.3 }], ['crossChop', 'fighting', { slash: 2 }],
  // Fire
  ['flareBlitz', 'fire', { big: true, burst: 22 }, { until: 0.25 }], ['temperFlare', 'fire', { burst: 14 }], ['heatCrash', 'fire', { big: true, burst: 20 }], ['blazeKick', 'fire', { burst: 16 }],
  ['flameCharge', 'fire', { burst: 12 }, { after: true }], ['firePunch', 'fire', { burst: 14, glow: true }], ['fireLash', 'fire', { slash: 2, burst: 12 }], ['bitterBlade', 'fire', { slash: 2, tether: true }],
  // Flying
  ['braveBird', 'flying', { big: true, burst: 18 }, { until: 0.25 }], ['dualWingbeat', 'flying', { slash: 2 }], ['drillPeck', 'flying', { burst: 12 }], ['acrobatics', 'flying', { burst: 10 }, { after: true }],
  // Ghost
  ['shadowClaw', 'ghost', { slash: 3, glow: true }], ['shadowSneak', 'ghost', { glow: true }, { after: true }], ['rageFist', 'ghost', { big: true, glow: true }],
  // Grass
  ['leafBlade', 'grass', { slash: 2, burst: 12 }], ['powerWhip', 'grass', { slash: 1, big: true, burst: 14 }], ['trailblaze', 'grass', { burst: 10 }], ['woodHammer', 'grass', { big: true, fx: 'debris', burst: 12 }],
  ['hornLeech', 'grass', { tether: true, burst: 10 }], ['grassyGlide', 'grass', { burst: 12 }, { after: true }],
  // Ground
  ['drillRun', 'ground', { burst: 14 }], ['highHorsepower', 'ground', { big: true, burst: 16 }], ['headlongRush', 'ground', { big: true, burst: 20 }, { until: 0.25 }],
  // Ice
  ['icePunch', 'ice', { burst: 14, glow: true }], ['tripleAxel', 'ice', { slash: 3, burst: 12 }], ['iceSpinner', 'ice', { slash: 2, burst: 12 }], ['iceHammer', 'ice', { big: true, burst: 18 }, { until: 0.25 }],
  // Normal
  ['extremeSpeed', 'normal', { burst: 10 }, { after: true }], ['return', 'normal', { glow: true }], ['facade', 'normal', { big: true }], ['doubleEdge', 'normal', { big: true, burst: 14 }],
  ['fakeOut', 'normal', { burst: 8 }], ['quickAttack', 'normal', { burst: 8 }, { after: true }], ['superFang', 'normal', { slash: 2 }], ['populationBomb', 'normal', { burst: 18 }],
  ['endeavor', 'normal', { glow: true }], ['megaKick', 'normal', { big: true, burst: 12 }], ['tailSlap', 'normal', { burst: 12 }], ['multiAttack', 'normal', { big: true, glow: true }],
  // Poison
  ['poisonJab', 'poison', { burst: 12 }], ['direClaw', 'poison', { slash: 3 }],
  // Psychic
  ['psychicFangs', 'psychic', { slash: 2, glow: true }], ['zenHeadbutt', 'psychic', { big: true, dome: 32 }], ['psyblade', 'psychic', { slash: 3, glow: true }],
  // Rock
  ['headSmash', 'rock', { big: true, burst: 22 }, { until: 0.3 }], ['accelerock', 'rock', { burst: 12 }, { after: true }],
  // Steel
  ['meteorMashAtk', 'steel', { big: true, glow: true, burst: 14 }], ['heavySlam', 'steel', { big: true, fx: 'debris' }], ['bulletPunch', 'steel', { burst: 10 }, { after: true }], ['ironHead', 'steel', { big: true }],
  ['gyroBall', 'steel', { slash: 3 }], ['gearGrind', 'steel', { slash: 2 }], ['anchorShot', 'steel', { tether: true }], ['smartStrike', 'steel', { slash: 1 }], ['doubleIronBash', 'steel', { big: true }], ['ironTail', 'steel', { big: true, slash: 1 }],
  // Water
  ['flipTurn', 'water', { burst: 12 }, { after: true }], ['liquidation', 'water', { burst: 16 }], ['aquaJet', 'water', { burst: 10 }, { after: true }], ['aquaTail', 'water', { big: true, slash: 1 }],
  ['waveCrash', 'water', { big: true, burst: 22 }, { until: 0.25 }], ['crabhammer', 'water', { big: true, burst: 14 }], ['fishiousRend', 'water', { slash: 2, burst: 12 }], ['aquaStep', 'water', { burst: 12 }], ['jetPunch', 'water', { burst: 10 }, { after: true }],
]) look(id, { impact: impact(type, o), ...(w && { windup: windup(type, w) }) });

// ── Projectiles: every older projectile move becomes a full sequence ──
// A volley of `n` projectiles. Multi-hit moves land a hit per projectile; with `single`, the volley is one
// move's worth of damage landing with the last projectile (the others are its look).
function volley(type, n, o = {}) {
  const e = EL[type], c = o.charge ?? 0.2, d = o.dur ?? 0.28, gap = o.gap ?? 0.07;
  const steps = [{ at: 0, anim: 'Charge', gather: { colors: e.colors, until: c, radius: o.radius ?? 28 }, ...(o.orbit && { orbit: { colors: e.colors, until: c, r: 22 } }) }];
  for (let i = 0; i < n; i++) {
    steps.push({ at: c + i * gap, ...(i === 0 && { anim: 'Shoot' }), missile: { style: o.style ?? 'orb', dur: d, rgb: o.rgb ?? e.rgb, scale: o.scale ?? 1.1 } });
    steps.push({ at: c + i * gap + d, ...(i === n - 1 && { fx: o.fx ?? e.fx, rings: { colors: e.colors, r: o.r ?? 32 }, ...(e.mark && { mark: e.mark, markRgb: e.rgb, markSize: o.markSize ?? 18 }), ...(o.shake && { shake: o.shake }), ...(o.glow && { glow: { at: 'spot', rgb: e.rgb, r: 30 } }), ...(o.dome && { dome: { r: o.dome, rgb: e.rgb, life: 0.4 } }), ...(o.sound && { sound: o.sound }) }), ...((!o.single || i === n - 1) && { hit: { r: o.hitR ?? 26, knockback: i === n - 1 ? o.kb ?? 160 : 40, stagger: o.stagger ?? 0.3, ...(o.part && { part: 1 / n }) } }) });
  }
  return { seq: { aim: 'target', end: c + (n - 1) * gap + d + 0.25, steps } };
}

Object.assign(MOVE_ANIMS, {
  pinMissile: volley('bug', 5, { style: 'needle', rgb: [220, 240, 140], gap: 0.05, dur: 0.2, scale: 0.8 }),
  scaleShot: volley('dragon', 4, { style: 'scale', rgb: [170, 140, 255], gap: 0.06, dur: 0.22, scale: 0.9 }),
  fireBlast: volley('fire', 1, { style: 'flame', rgb: [255, 120, 40], scale: 2.2, charge: 0.4, orbit: true, shake: [9, 0.35], sound: 'explosion', markSize: 30, kb: 220, r: 50 }),
  moonblastShot: volley('fairy', 1, { style: 'orb', rgb: [255, 180, 220], scale: 1.6, charge: 0.35, glow: true, dome: 36 }),
  airSlash: volley('flying', 2, { single: true, style: 'crystal', rgb: [235, 248, 255], gap: 0.09, dur: 0.2, scale: 1.5, sound: 'airSlash' }),
  poltergeist: volley('ghost', 1, { style: 'boulder', rgb: [150, 110, 200], scale: 1.6, charge: 0.4, glow: true, shake: [7, 0.3], kb: 210 }),
  // Leaf Storm keeps its own look (moves.js): six storm leaves fan out and home in on the foe.
  gigaDrain: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Charge', orbit: { colors: EL.grass.colors, until: 0.25, r: 22 } },
    { at: 0.25, anim: 'Shoot', missile: { style: 'seed', dur: 0.25, rgb: [140, 220, 90], scale: 1.2 } },
    { at: 0.5, fx: 'leaves', rings: { colors: EL.grass.colors, r: 30 }, tether: { rgb: [140, 230, 110], life: 0.5 }, hit: { r: 26, knockback: 120 } },
  ] } },
  energyBall: volley('grass', 1, { style: 'energy', rgb: [140, 230, 90], scale: 1.5, charge: 0.3, glow: true }),
  seedBomb: volley('grass', 1, { style: 'seed', rgb: [140, 200, 80], scale: 1.6, shake: [5, 0.2], sound: 'explosion' }),
  ivyCudgel: volley('grass', 1, { style: 'boulder', rgb: [90, 180, 70], scale: 1.5, shake: [6, 0.25], kb: 200 }),
  mudShot: volley('ground', 1, { style: 'bomb', rgb: [150, 110, 60], scale: 1.2 }),
  iceShard: volley('ice', 1, { style: 'crystal', rgb: [200, 240, 255], charge: 0.04, dur: 0.16, scale: 1.1 }),
  icicleCrash: { seq: { aim: 'target', end: 1, steps: [
    { at: 0, anim: 'Attack' },
    { at: 0.1, telegraph: { r: 28, color: '#c8f2ff', life: 0.5 } },
    { at: 0.25, meteors: { n: 3, style: 'crystal', spread: 20, dur: 0.4, rgb: [200, 240, 255] } },
    { at: 0.65, fx: 'ice', mark: 'frost', markSize: 24, shake: [6, 0.25], hit: { r: 30, knockback: 190 } },
  ] } },
  triAttack: { seq: { aim: 'target', end: 0.8, steps: [
    { at: 0, anim: 'Charge', gather: { colors: [W, '#ffb070', '#9be6ff', '#fff27a'], until: 0.25 } },
    { at: 0.25, anim: 'Shoot', missile: { style: 'orb', dur: 0.3, rgb: [255, 140, 60] } },
    { at: 0.3, missile: { style: 'orb', dur: 0.3, rgb: [150, 230, 255] } },
    { at: 0.35, missile: { style: 'orb', dur: 0.3, rgb: [255, 235, 100] } },
    { at: 0.65, rings: { colors: ['#ffb070', '#9be6ff', '#fff27a'], r: 36 }, hit: { r: 26, knockback: 150 } },
  ] } },
  swift: volley('normal', 3, { style: 'orb', rgb: [255, 240, 140], gap: 0.06, dur: 0.24 }),
  psyshock: volley('psychic', 2, { single: true, style: 'crystal', rgb: [255, 140, 210], gap: 0.08, glow: true, scale: 1.4 }),
  psychoCut: volley('psychic', 1, { style: 'crystal', rgb: [255, 140, 210], scale: 1.8, charge: 0.1, dur: 0.18, sound: 'airSlash' }),
  extrasensory: volley('psychic', 1, { style: 'orb', rgb: [255, 120, 200], scale: 1.4, charge: 0.3, dome: 34 }),
  rockTomb: { seq: { aim: 'target', end: 0.9, steps: [
    { at: 0, anim: 'Attack' },
    { at: 0.1, telegraph: { r: 24, color: '#e8dcc0', life: 0.45 } },
    { at: 0.2, meteors: { n: 3, style: 'rock', spread: 14, dur: 0.38 } },
    { at: 0.58, spikes: { n: 4, style: 'rock', spread: 16, structure: true }, shake: [5, 0.2], hit: { r: 26, knockback: 120, stagger: 0.5 } },
  ] } },
  rockBlast: volley('rock', 3, { style: 'boulder', rgb: [200, 180, 140], gap: 0.1, dur: 0.26 }),
  ancientPower: volley('rock', 1, { style: 'boulder', rgb: [220, 190, 140], scale: 1.8, charge: 0.35, orbit: true, glow: true, shake: [6, 0.25] }),
  powerGem: volley('rock', 3, { single: true, style: 'crystal', rgb: [255, 170, 210], gap: 0.05, dur: 0.22 }),
  auraWheel: volley('electric', 1, { style: 'orb', rgb: [255, 235, 100], scale: 1.6, orbit: true, glow: true }),
});

// ── Beams and area shockwaves: an impact where they land and a wind-up as they gather ──
for (const [id, type, o, w] of [
  ['darkPulse', 'dark', { burst: 14, glow: true }, {}], ['dragonPulse', 'dragon', { big: true, burst: 16 }, {}], ['iceBeam', 'ice', { burst: 16, glow: true }, {}],
  ['psybeam', 'psychic', { dome: 30, burst: 10 }, {}], ['flashCannon', 'steel', { big: true, burst: 14 }, {}], ['solarBeam', 'grass', { big: true, burst: 20 }, { until: 0.3 }],
  ['lugiaWaterPulse', 'water', { big: true, dome: 40 }, {}], ['fickleBeam', 'dragon', { burst: 14 }, {}], ['fleurCannon', 'fairy', { big: true, burst: 22, glow: true }, { until: 0.3 }],
  ['armorCannon', 'fire', { big: true, burst: 22 }, { until: 0.3 }], ['hydroSteam', 'water', { burst: 18, glow: true }, {}], ['teraStarstorm', 'normal', { big: true, burst: 26, glow: true }, { until: 0.35 }],
  ['discharge', 'electric', { burst: 18 }, { until: 0.3, r: 26 }], ['heatWave', 'fire', { burst: 18 }, { until: 0.3, r: 26 }], ['sludgeWave', 'poison', { burst: 18 }, { until: 0.3, r: 26 }],
  ['avalanche', 'ice', { big: true, burst: 18 }, { until: 0.3, r: 26 }], ['hyperVoice', 'normal', { burst: 12 }, { until: 0.25, r: 24 }], ['boomburst', 'normal', { big: true, burst: 18 }, { until: 0.3, r: 28 }],
  ['muddyWater', 'water', { burst: 18, fx: 'debris' }, { until: 0.3, r: 26 }],
]) look(id, { impact: impact(type, o), windup: windup(type, w) });

// ── Status moves: each with its own look ──
const shield = (colors, rgb) => ({ fx: [{ at: 0, dome: { r: 34, rgb, life: 0.9 }, rings: { colors, r: 36 } }, { at: 0.1, glow: { rgb, r: 34 } }] });
Object.assign(MOVE_ANIMS, {
  protect: shield([W, '#bff3ff', '#6ad0f0'], [140, 220, 255]),
  recover: aura([W, '#9fffc8', '#46d36b'], [120, 255, 170], { up: 140, n: 16 }),
  roost: { fx: [{ at: 0.05, glow: { rgb: [230, 240, 255], r: 30 }, burst: { colors: [W, '#e8f6ff', '#c8d8e8'], n: 14, up: 50 } }, { at: 0.2, rings: { colors: [W, '#9fffc8'], r: 30 } }] },
  slackOff: aura([W, '#f0e8d0', '#c8b8a8'], [235, 225, 200], { up: 30, n: 8 }),
  synthesis: aura([W, '#fff6b0', '#62b947'], [200, 240, 120], { up: 160, n: 18 }),
  moonlight: aura([W, '#ffe8ff', '#b0a0ff'], [220, 200, 255], { up: 160, n: 18 }),
  morningSun: aura([W, '#fff0a0', '#ffb070'], [255, 220, 140], { up: 160, n: 18 }),
  sunnyDay: { fx: [{ at: 0, pillar: { rgb: [255, 220, 120], height: 300, life: 0.6 }, where: 'user' }, { at: 0.1, glow: { rgb: [255, 220, 120], r: 50 }, rings: { colors: [W, '#fff0a0', '#ff9a3a'], r: 70 } }] },
  rainDance: { fx: [{ at: 0, pillar: { rgb: [120, 180, 255], height: 300, life: 0.6 }, where: 'user' }, { at: 0.1, fx: 'splash', rings: { colors: [W, '#86ccff', '#3a8ae8'], r: 70 } }] },
  sandstorm: { fx: [{ at: 0, fx: 'wind', colors: ['#e8d8b0', '#c8b080'], n: 30 }, { at: 0.1, rings: { colors: [W, '#e8d8b0', '#a88a4a'], r: 70 } }] },
  snowscape: { fx: [{ at: 0, fx: 'ice' }, { at: 0.1, rings: { colors: [W, '#e0f4ff', '#9fd8ff'], r: 70 }, burst: { colors: [W, '#e0f4ff'], n: 24, up: 160 } }] },
  willOWisp: { fx: [{ at: 0, orbit: { colors: ['#e8e0ff', '#7a6aff', '#3a2a90'], until: 0.25, r: 22 } }] },
  thunderWave: { fx: [{ at: 0.2, fx: 'sparks', n: 12 }] },
  toxic: { fx: [{ at: 0.2, burst: { colors: ['#e0a0f0', '#a040a0', '#5a1f5a'], n: 14, up: 80 } }] },
  sleepPowder: { fx: [{ at: 0.2, burst: { colors: [W, '#d8c8f0', '#a08ae8'], n: 22, up: 50 } }] },
  spore: { fx: [{ at: 0.2, burst: { colors: [W, '#f0e8c0', '#c8b070'], n: 24, up: 50 } }] },
  leechSeed: { fx: [{ at: 0.2, fx: 'leaves', n: 10 }] },
  stickyWeb: { fx: [{ at: 0, orbit: { colors: [W, '#e8f0f0'], until: 0.25, r: 20 } }] },
  spikes: { fx: [{ at: 0, burst: { colors: ['#a08050', '#5a4a3a'], n: 10, up: 160 }, where: 'user' }] },
  toxicSpikes: { fx: [{ at: 0, burst: { colors: ['#e0a0f0', '#a848a8'], n: 10, up: 160 }, where: 'user' }] },
  stealthRock: { fx: [{ at: 0, burst: { colors: ['#e8dcc0', '#a08a60'], n: 12, up: 180 }, where: 'user', fx: 'debris' }] },
  swordsDance: { fx: [{ at: 0.1, slash: { colors: ['#dfe7f2', W], n: 4, radius: 26 }, where: 'user' }] },
  nastyPlot: { fx: [{ at: 0.1, glow: { rgb: [110, 60, 170], r: 30 } }, { at: 0.2, burst: { colors: ['#c8a0ff', '#6a3a8a'], n: 12, up: 100 } }] },
  calmMind: { fx: [{ at: 0.05, dome: { r: 30, rgb: [255, 140, 210], life: 0.6 } }] },
  bulkUp: { fx: [{ at: 0.1, rings: { colors: ['#ff9a5a', '#c8402c'], r: 36 }, shake: [3, 0.2] }] },
  quiverDance: { fx: [{ at: 0.05, orbit: { colors: [W, '#f0ffd0', '#a8d848'], until: 0.6, r: 26 } }] },
  dragonDance: { fx: [{ at: 0.05, orbit: { colors: [W, '#b090ff', '#5a3ad8'], until: 0.65, r: 28 } }] },
  shellSmash: { fx: [{ at: 0.1, fx: 'debris', n: 14 }, { at: 0.15, rings: { colors: [W, '#e8dcc0'], r: 40 }, flash: 0.04 }] },
  ironDefense: { fx: [{ at: 0.05, fx: 'metal' }, { at: 0.1, dome: { r: 30, rgb: [220, 230, 245], life: 0.5 } }] },
  agility: { fx: [{ at: 0.05, afterimage: { n: 4, color: '#ffd0f0' } }] },
});

// ── Refinements (visual only: same hit timing, no added pauses, flashes or shake) ──
// Close Combat: a punch flares on each of its three hits, the last one blowing dust out.
look('closeCombat', { impact: [
  { at: 0, slash: { colors: ['#ffd0b0', W], n: 1, radius: 18 }, burst: { colors: [W, '#ffd0b0', '#e07040'], n: 8, up: 60 }, shake: [8, 0.3], punch: 0.06 },
  { at: 0.1, slash: { colors: ['#ffb070', W], n: 2, radius: 20 }, burst: { colors: [W, '#ffd0b0'], n: 8, up: 70 } },
  { at: 0.2, rings: { colors: [W, '#ffd0b0', '#c8402c'], r: 44 }, burst: { colors: [W, '#ffd0b0', '#e07040'], n: 16, up: 110 }, fx: 'dust', n: 10 },
] });
// Sucker Punch: a shadowy fist crescent and wisps of shadow.
look('suckerPunch', { impact: [{ at: 0, slash: { colors: ['#c8a0ff', '#3a2050'], n: 2, radius: 20 }, burst: { colors: ['#c8a0ff', '#6a3a8a', '#1a0f24'], n: 10, up: 90 }, fx: 'wisps', n: 10 }] });
// Body Press: the full weight lands — dust, flying grit, steel sparks and a cracked floor.
look('bodyPress', { impact: [
  { at: 0, fx: 'debris', n: 16, rings: { colors: [W, '#dfe7f2', '#8f9db2'], r: 46 }, mark: 'fracture', markSize: 24, shake: [8, 0.3], punch: 0.06 },
  { at: 0.03, fx: 'metal' },
  { at: 0.05, fx: 'dust', n: 12 },
] });
// Fire Blast: flames burst out along the five strokes of 大.
look('fireBlast', { impact: [{ at: 0, fx: 'dai' }] });
// Psyshock: the psychic shards shatter into pink fragments.
look('psyshock', { impact: [{ at: 0, burst: { colors: [W, '#ffb0e0', '#c040a0'], n: 14, up: 80 }, rings: { colors: [W, '#ffb0e0'], r: 30 } }] });

// Batch 2 refinements: each adds to the move's existing landing flourish.
const addImpact = (id, steps) => look(id, { impact: [...(MOVE_ANIMS[id]?.impact ?? []), ...steps] });
addImpact('gigaDrain', [{ at: 0.02, siphon: { n: 18 } }, { at: 0.12, siphon: { n: 14 } }, { at: 0.22, siphon: { n: 10 } }]);
addImpact('drainPunch', [{ at: 0.02, siphon: { n: 16 } }, { at: 0.12, siphon: { n: 10 } }]);
addImpact('sludgeBomb', [{ at: 0, fx: 'sludge', n: 18, mark: 'energy', markRgb: [160, 60, 170], markSize: 22 }]);
addImpact('gunkShotAtk', [{ at: 0, fx: 'sludge', n: 22, mark: 'energy', markRgb: [140, 50, 160], markSize: 26 }]);
addImpact('scald', [{ at: 0, fx: 'steam', n: 10 }, { at: 0.05, fx: 'splash' }]);
addImpact('liquidation', [{ at: 0, fx: 'splash' }, { at: 0.04, rings: { colors: [W, '#86ccff'], r: 30 } }]);
addImpact('flipTurn', [{ at: 0, fx: 'splash' }]);
addImpact('playRough', [{ at: 0, fx: 'scuffle' }]);
addImpact('braveBird', [{ at: 0, fx: 'feathers', n: 12 }]);
addImpact('doubleEdge', [{ at: 0, rings: { colors: [W, '#f0f0d8'], r: 40 }, fx: 'dust', n: 8 }]);
addImpact('ironHead', [{ at: 0, rings: { colors: [W, '#dfe7f2'], r: 30 } }]);
addImpact('energyBall', [{ at: 0, fx: 'leaves', n: 10, rings: { colors: [W, '#c8ff8a', '#3f9a3a'], r: 34 } }]);

// Batch 3 refinements for status moves (added to their existing looks).
const addFx = (id, steps) => look(id, { fx: [...(MOVE_ANIMS[id]?.fx ?? []), ...steps] });
addFx('swordsDance', [{ at: 0, blades: { life: 0.65 } }]);
addFx('stealthRock', [{ at: 0.05, toss: { n: 4, style: 'boulder', rgb: [170, 160, 140], scale: 0.8 } }]);
addFx('spikes', [{ at: 0.05, toss: { n: 3, style: 'crystal', rgb: [150, 150, 165], scale: 0.9 } }]);
addFx('toxicSpikes', [{ at: 0.05, toss: { n: 3, style: 'crystal', rgb: [170, 80, 190], scale: 0.9 } }]);
addFx('shellSmash', [{ at: 0.05, burst: { colors: [W, '#f0e6d0', '#b8a888'], n: 18, up: 120 }, rings: { colors: [W, '#f0e6d0'], r: 36 }, where: 'user' }]);
addFx('roost', [{ at: 0.1, fx: 'feathers', n: 10, where: 'user' }]);
addFx('wish', [{ at: 0, meteors: { n: 1, style: 'star', rgb: [255, 240, 150], spread: 0, dur: 0.5 } }]);
addFx('calmMind', [{ at: 0.1, rings: { colors: [W, '#ffd0ec'], r: 40 }, where: 'user' }, { at: 0.28, rings: { colors: ['#ffd0ec'], r: 56 }, where: 'user' }, { at: 0.46, rings: { colors: ['#ffe8f4'], r: 70 }, where: 'user' }]);
addFx('nastyPlot', [{ at: 0.05, fx: 'wisps', n: 12, burst: { colors: ['#c8a0ff', '#6a3a8a'], n: 10, up: 60 }, where: 'user' }]);
addFx('toxic', [{ at: 0.3, fx: 'sludge', n: 10 }]);

// Batch 4 refinements (added to the existing landing flourishes).
addImpact('psychicNoise', [{ at: 0, rings: { colors: [W, '#ffb0e0', '#c040a0'], r: 36 } }, { at: 0.08, rings: { colors: ['#ffd0ec', '#e080c0'], r: 50 } }, { at: 0.16, rings: { colors: ['#ffe8f4'], r: 64 } }]);
addImpact('hurricane', [{ at: 0, fx: 'wind', n: 24, colors: [W, '#e8f6ff', '#9fc8e8'] }, { at: 0.06, slash: { colors: ['#e8f6ff', W], n: 2, radius: 24 } }, { at: 0.14, slash: { colors: ['#cfeaff', W], n: 2, radius: 30 } }]);
addImpact('hydroPumpAtk', [{ at: 0, fx: 'splash' }, { at: 0.05, rings: { colors: [W, '#86ccff', '#3a8ae8'], r: 40 } }]);
addImpact('flamethrower', [{ at: 0, fx: 'flames', n: 16, mark: 'scorch', markSize: 18 }]);
addImpact('darkPulse', [{ at: 0, rings: { colors: ['#c8a0ff', '#6a3a8a'], r: 36 } }, { at: 0.1, rings: { colors: ['#9a70c8', '#3a2050'], r: 52 } }]);
addImpact('bodySlam', [{ at: 0, fx: 'dust', n: 12, rings: { colors: [W, '#f0f0d8'], r: 42 } }]);
addImpact('sludgeWave', [{ at: 0, fx: 'sludge', n: 14 }]);
addImpact('airSlash', [{ at: 0, slash: { colors: [W, '#cfeaff'], n: 2, radius: 22 } }]);
addImpact('freezeDry', [{ at: 0, fx: 'ice', mark: 'frost', markSize: 20 }]);
addImpact('shadowSneak', [{ at: 0, fx: 'wisps', n: 10 }]);

// Batch 5 refinements (added to the existing landing flourishes).
addImpact('dazzlingGleam', [{ at: 0, fx: 'glitter', n: 20, rings: { colors: [W, '#ffe0f0', '#f080b0'], r: 40 } }]);
addImpact('alluringVoice', [{ at: 0, fx: 'glitter', n: 14, rings: { colors: [W, '#ffd0ec'], r: 34 } }, { at: 0.1, rings: { colors: ['#ffe0f0'], r: 50 } }]);
addImpact('drainingKiss', [{ at: 0.02, siphon: { n: 14, colors: [W, '#ffd0ec', '#f080b0'] } }, { at: 0.12, siphon: { n: 10, colors: [W, '#ffd0ec', '#f080b0'] } }]);
addImpact('leechLife', [{ at: 0.02, siphon: { n: 14, colors: [W, '#f0ffc0', '#a8d040'] } }, { at: 0.12, siphon: { n: 8, colors: [W, '#f0ffc0', '#a8d040'] } }]);
addImpact('hornLeech', [{ at: 0.02, siphon: { n: 14 } }]);
addImpact('flashCannon', [{ at: 0, fx: 'metal', rings: { colors: [W, '#dfe7f2'], r: 36 } }]);
addImpact('hyperVoice', [{ at: 0.08, rings: { colors: [W, '#f0f0d8'], r: 54 } }, { at: 0.16, rings: { colors: ['#f0f0d8'], r: 70 } }]);
addImpact('rockSlide', [{ at: 0, fx: 'debris', n: 14 }, { at: 0.04, fx: 'dust', n: 8 }]);
addImpact('stompingTantrum', [{ at: 0, fx: 'debris', n: 12, mark: 'fracture', markSize: 22 }, { at: 0.04, fx: 'dust', n: 10 }]);

// The long tail: every remaining attacking move gets a modest accent for its type, on top of its existing landing
// flourish. Types whose impact was a generic dust puff get the element built for them in this rollout; types that
// already had an element-true impact (fire, water, electric, grass, ice, ground, rock, steel, bug) are left as they are.
const TYPE_ACCENT = {
  poison: [{ at: 0, fx: 'sludge', n: 10 }],
  ghost: [{ at: 0, fx: 'wisps', n: 10 }],
  dark: [{ at: 0, fx: 'wisps', n: 8 }],
  fairy: [{ at: 0, fx: 'glitter', n: 14 }],
  psychic: [{ at: 0, rings: { colors: [W, '#ffb0e0'], r: 34 } }, { at: 0.08, rings: { colors: ['#ffd0ec'], r: 48 } }],
  fighting: [{ at: 0, rings: { colors: [W, '#ffd0b0'], r: 34 } }],
  flying: [{ at: 0, fx: 'feathers', n: 6 }],
  dragon: [{ at: 0, rings: { colors: [W, '#b090ff', '#5a3ad8'], r: 38 } }],
  normal: [{ at: 0, rings: { colors: [W, '#f0f0d8'], r: 32 } }],
};
export const TAIL_MOVES = ['highHorsepower', 'zenHeadbutt', 'woodHammer', 'powerGem', 'boomburst', 'firstImpression', 'icicleCrash', 'solarBeam', 'machPunch', 'iceShard', 'overheat', 'dragonPulse', 'scorchingSands', 'flameCharge', 'trailblaze', 'headSmash', 'acrobatics', 'iceSpinner', 'storedPower', 'scaleShot', 'mysticalFire', 'icicleSpear', 'psychoCut', 'thunderAtk', 'rockBlast', 'weatherBall', 'spiritBreak', 'hiddenPowerGround', 'bulletSeed', 'headlongRush', 'supercellSlam', 'highJumpKick', 'muddyWater', 'bulletPunch', 'shadowClaw', 'sacredSword', 'nightSlash', 'moonblastShot', 'rockTomb', 'psybeam', 'seedBomb', 'ancientPower', 'extrasensory', 'populationBomb', 'lunge', 'clearSmog', 'lavaPlume', 'firePunch', 'waterPulse', 'blizzardAtk', 'avalanche', 'fireLash', 'fieryDance', 'boltBeak', 'fishiousRend', 'temperFlare', 'meteorMashAtk', 'bugBite', 'triAttack', 'lugiaWaterPulse', 'waterSpout', 'sacredFireAtk', 'boltStrikeAtk', 'hiddenPowerElectric', 'blazeKick', 'drillPeck', 'swift', 'aquaTail', 'petalBlizzardAtk', 'brickBreak', 'powerTrip', 'airCutter', 'signalBeam', 'pinMissile', 'thief', 'crabhammer', 'hiddenPowerGrass', 'whirlpool', 'pounce', 'hiddenPowerRock', 'megaKick', 'chatter', 'mudShot', 'magmaStorm', 'hiddenPowerIce', 'tailSlap', 'gearGrind', 'dynamicPunchAtk', 'vacuumWave', 'bleakwindStorm', 'relicSong', 'crossChop', 'thousandArrows', 'spiritShackle', 'sparklingAria', 'iceHammer', 'revelationDance', 'accelerock', 'darkestLariat', 'multiAttack', 'anchorShot', 'clangingScales', 'smartStrike', 'photonGeyser', 'fleurCannon', 'doubleIronBash', 'grassyGlide', 'pyroBall', 'burningJealousy', 'pollenPuff', 'thunderFang', 'gravApple', 'appleAcid', 'overdrive', 'bugBuzzAtk', 'expandingForce', 'auraWheel', 'wickedBlow', 'stoneAxe', 'direClaw', 'flowerTrick', 'torchSong', 'aquaStep', 'lashOut', 'doubleShock', 'bite', 'saltCure', 'armorCannon', 'bitterBlade', 'gigatonHammer', 'jetPunch', 'ironTail', 'mortalSpin', 'aquaCutter', 'rageFist', 'kowtowCleave', 'thunderPunch', 'makeItRain', 'hydroSteam', 'psyblade', 'matchaGotcha', 'ivyCudgel', 'fickleBeam', 'teraStarstorm'];
// Hand-picked touches for tail moves that read weakly whatever their type.
export const TAIL_EXTRA = {
  powerGem: [{ at: 0, fx: 'glitter', n: 14 }],
  overheat: [{ at: 0, fx: 'flames', n: 20, mark: 'scorch', markSize: 20 }],
  scorchingSands: [{ at: 0, fx: 'flames', n: 12 }, { at: 0.04, fx: 'dust', n: 8 }],
  mysticalFire: [{ at: 0, fx: 'flames', n: 14 }, { at: 0.04, fx: 'glitter', n: 8 }],
  rockBlast: [{ at: 0, fx: 'debris', n: 10 }],
  makeItRain: [{ at: 0, fx: 'glitter', n: 18 }],
  hydroSteam: [{ at: 0, fx: 'steam', n: 10 }],
  saltCure: [{ at: 0, fx: 'glitter', n: 10 }],
  matchaGotcha: [{ at: 0.02, siphon: { n: 12 } }],
  bitterBlade: [{ at: 0.02, siphon: { n: 12, colors: [W, '#ffd0a0', '#ff7a2a'] } }],
  lavaPlume: [{ at: 0, fx: 'flames', n: 16 }],
  muddyWater: [{ at: 0, fx: 'splash' }, { at: 0.04, fx: 'dust', n: 8 }],
};
// Applied in moves.js, where each move's type is known.
export const TAIL_TYPES = TYPE_ACCENT;

// No screen shake or camera push-in on Brave Bird and Spirit Break (the player found it jarring); the rest of their
// landing flourish stays.
for (const id of ['braveBird', 'spiritBreak']) look(id, { impact: (MOVE_ANIMS[id]?.impact ?? []).map(({ shake, punch, ...step }) => step) });

// ── The competitive pools' moves (11 Nov 2026): a look for each new status move, in the refined style (no shake,
// flash or pause; nothing over the Pokémon). Aimed moves (`aim` in moves.js) centre on the foe; `where: 'user'`
// puts a step on the user.
const ring2 = (c, r = 46) => ({ colors: ['#ffffff', c], r });
const POOL_LOOKS = {
  // Screens and field: rings of the screen's colour rise round the user; Trick Room's warp spreads wide.
  reflect: [{ at: 0.05, glow: { rgb: [255, 180, 106], r: 28 } }, { at: 0.12, rings: ring2('#ffb46a'), where: 'user' }, { at: 0.26, rings: ring2('#ffd8a8', 60), where: 'user' }],
  lightScreen: [{ at: 0.05, glow: { rgb: [255, 230, 128], r: 28 } }, { at: 0.12, rings: ring2('#ffe680'), where: 'user', fx: 'glitter' }, { at: 0.26, rings: ring2('#fff4c0', 60), where: 'user' }],
  auroraVeil: [{ at: 0.05, glow: { rgb: [159, 240, 224], r: 30 } }, { at: 0.12, rings: ring2('#9ff0e0'), where: 'user', fx: 'ice' }, { at: 0.26, rings: ring2('#d8b0ff', 62), where: 'user' }],
  tailwind: [{ at: 0.05, fx: 'wind', where: 'user' }, { at: 0.18, rings: ring2('#c8f4ff', 54), where: 'user' }, { at: 0.3, fx: 'wind', where: 'user' }],
  trickRoom: [{ at: 0.05, glow: { rgb: [255, 138, 208], r: 34 } }, { at: 0.12, rings: { colors: ['#ffffff', '#ff8ad0', '#a060ff'], r: 90 }, where: 'user' }, { at: 0.3, rings: { colors: ['#ff8ad0'], r: 130 }, where: 'user' }],
  chillyReception: [{ at: 0.1, fx: 'ice', where: 'user' }, { at: 0.2, rings: ring2('#bfe8ff', 70), where: 'user' }],
  courtChange: [{ at: 0.08, rings: ring2('#ffd84a', 60), where: 'user' }, { at: 0.2, fx: 'wind', where: 'user' }, { at: 0.2, rings: ring2('#ffd84a', 40) }],
  // Aimed at the foe.
  roar: [{ at: 0.04, rings: ring2('#f0f0f0', 50), where: 'user', sound: 'roar' }, { at: 0.14, rings: ring2('#d8d8d8', 80), where: 'user' }, { at: 0.24, rings: ring2('#c0c0c0', 110), where: 'user' }],
  whirlwind: [{ at: 0.05, fx: 'wind', where: 'user' }, { at: 0.2, fx: 'wind' }, { at: 0.24, rings: ring2('#e8f8ff', 44) }],
  encore: [{ at: 0.1, fx: 'glitter' }, { at: 0.14, rings: ring2('#ffd84a', 34) }, { at: 0.3, burst: { colors: ['#ffffff', '#ffe680', '#ff9ad5'], n: 12, up: 110 } }],
  trick: [{ at: 0.06, rings: ring2('#ff8ad0', 30), where: 'user' }, { at: 0.18, rings: ring2('#ff8ad0', 30) }],
  switcheroo: [{ at: 0.06, rings: ring2('#a080c0', 30), where: 'user' }, { at: 0.18, rings: ring2('#a080c0', 30) }],
  painSplit: [{ at: 0.05, tether: { rgb: [200, 176, 255], life: 0.45 } }, { at: 0.2, burst: { colors: ['#ffffff', '#c8b0ff'], n: 10, up: 70 } }, { at: 0.2, rings: ring2('#c8b0ff', 30), where: 'user' }],
  yawn: [{ at: 0.12, burst: { colors: ['#ffffff', '#d8c8ff', '#a090e0'], n: 10, up: 60 } }, { at: 0.2, rings: ring2('#c8b0ff', 28) }],
  partingShot: [{ at: 0.1, burst: { colors: ['#ffffff', '#6a5a7a', '#2a1f30'], n: 12, up: 80 } }, { at: 0.16, rings: ring2('#7a5a9a', 34) }],
  soak: [{ at: 0.1, fx: 'splash' }, { at: 0.16, rings: ring2('#7ac8ff', 32) }],
  block: [{ at: 0.1, rings: { colors: ['#ffffff', '#ffb070', '#c86a30'], r: 40 } }, { at: 0.22, fx: 'dust' }],
  curse: [{ at: 0.08, fx: 'wisps', where: 'user' }, { at: 0.22, glow: { rgb: [138, 106, 184], r: 26 } }],
  // On the user.
  destinyBond: [{ at: 0.06, fx: 'wisps', where: 'user' }, { at: 0.2, rings: ring2('#b08aff', 40), where: 'user' }],
  healingWish: [{ at: 0.06, fx: 'glitter', where: 'user' }, { at: 0.12, burst: { colors: ['#ffffff', '#ffd8f4', '#ffb0e0'], n: 16, up: 150 }, where: 'user' }],
  teleport: [{ at: 0.05, afterimage: { n: 3, color: '#ff8ad0' } }, { at: 0.12, rings: ring2('#ff8ad0', 36), where: 'user' }],
  shedTail: [{ at: 0.05, afterimage: { n: 2, color: '#c8f0a0' } }, { at: 0.14, burst: { colors: ['#ffffff', '#c8f0a0', '#6ac04a'], n: 12, up: 90 }, where: 'user' }],
  counter: [{ at: 0.02, rings: ring2('#ff9a5a', 34), where: 'user' }],
  mirrorCoat: [{ at: 0.02, rings: ring2('#ff8ad0', 34), where: 'user' }, { at: 0.06, fx: 'glitter', where: 'user' }],
  metalBurst: [{ at: 0.02, rings: ring2('#dfe7f2', 34), where: 'user' }, { at: 0.06, fx: 'metal', where: 'user' }],
  focusEnergy: [{ at: 0.05, burst: { colors: ['#ffffff', '#ffb070'], n: 10, up: 120 }, where: 'user' }, { at: 0.15, rings: ring2('#ffb070', 36), where: 'user' }],
  conversion: [{ at: 0.06, rings: { colors: ['#ffffff', '#9fe8ff', '#ff8ad0'], r: 40 }, where: 'user' }],
  clangorousSoul: [{ at: 0.05, rings: ring2('#c8a0ff', 50), where: 'user' }, { at: 0.15, fx: 'metal', where: 'user' }, { at: 0.28, rings: ring2('#ffd84a', 64), where: 'user' }],
  filletAway: [{ at: 0.05, fx: 'splash', where: 'user' }, { at: 0.16, rings: ring2('#7ac8ff', 46), where: 'user' }],
  revivalBlessing: [{ at: 0.05, glow: { rgb: [255, 240, 200], r: 34 } }, { at: 0.12, burst: { colors: ['#ffffff', '#fff0c0', '#ffd84a'], n: 16, up: 150 }, where: 'user' }],
  recycle: [{ at: 0.06, rings: ring2('#9fe89f', 30), where: 'user' }, { at: 0.18, burst: { colors: ['#ffffff', '#9fe89f'], n: 8, up: 80 }, where: 'user' }],
  magnetRise: [{ at: 0.05, fx: 'sparks', where: 'user' }, { at: 0.15, rings: ring2('#ffe066', 40), where: 'user' }],
  splash: [{ at: 0.05, fx: 'splash', where: 'user' }],
  celebrate: [{ at: 0.05, burst: { colors: ['#ff8ad0', '#ffd84a', '#7ac8ff', '#9fe89f'], n: 18, up: 160 }, where: 'user' }],
  happyHour: [{ at: 0.05, burst: { colors: ['#ffd84a', '#fff0a0'], n: 14, up: 140 }, where: 'user', fx: 'glitter' }],
  holdHands: [{ at: 0.05, burst: { colors: ['#ff8ad0', '#ffc0e0'], n: 10, up: 90 }, where: 'user' }],
  futureSightAtk: [{ at: 0.05, glow: { rgb: [255, 120, 210], r: 30 } }, { at: 0.15, rings: ring2('#ff78d2', 40), where: 'user' }],
  doomDesire: [{ at: 0.05, glow: { rgb: [200, 220, 255], r: 30 } }, { at: 0.15, rings: ring2('#c8dcff', 40), where: 'user', fx: 'metal' }],
  sleepTalk: [{ at: 0.05, rings: ring2('#c8b0ff', 30), where: 'user' }],
};
// The learnset moves with rules of their own (effects-extra.js): a glow and rings in the move's type colour, round the
// foe for moves aimed at it and round the user for its own.
const EXTRA_LOOKS = {
  user: { normal: ['endure', 'imprison', 'bide', 'camouflage', 'acupressure', 'defenseCurl', 'minimize', 'laserFocus', 'stockpile', 'swallow', 'safeguard', 'luckyChant', 'batonPass',
    'perishSong', 'refresh', 'metronome', 'assist', 'naturePower', 'stuffCheeks'], electric: ['charge'], ice: ['mist'], psychic: ['gravity', 'magicRoom', 'wonderRoom', 'lunarBlessing', 'powerTrick', 'magicCoat'],
    grass: ['ingrain'], ghost: ['grudge'], water: ['waterSport'], fairy: ['fairyLock'] },
  foe: { ghost: ['confuseRay', 'spite', 'trickOrTreat'], normal: ['supersonic', 'teeterDance', 'swagger', 'attract', 'disable', 'meanLook', 'psychUp', 'lockOn', 'mindReader',
    'entrainment', 'simpleBeam', 'reflectType', 'odorSleuth', 'foresight', 'mimic', 'sketch', 'transform'], fairy: ['sweetKiss'], dark: ['flatter', 'torment', 'topsyTurvy', 'memento'],
    psychic: ['powerSwap', 'guardSwap', 'heartSwap', 'psychoShift', 'skillSwap', 'rolePlay', 'magicPowder', 'guardSplit', 'powerSplit', 'speedSwap', 'telekinesis', 'conversion2'], poison: ['venomDrench', 'purify', 'gastroAcid', 'corrosiveGas'],
    grass: ['spicyExtract', 'worrySeed', 'forestsCurse'], fighting: ['octolock'], flying: ['mirrorMove'], electric: ['electrify'] },
};
for (const [where, byType] of Object.entries(EXTRA_LOOKS)) for (const [type, ids] of Object.entries(byType)) for (const id of ids) {
  if (POOL_LOOKS[id]) continue;
  const e = EL[type], c = e.colors[2];
  POOL_LOOKS[id] = [{ at: 0.05, glow: { rgb: e.rgb, r: 26 } }, { at: 0.12, rings: ring2(c, 40), where: where === 'foe' ? 'target' : 'user' }, { at: 0.24, rings: ring2(e.colors[1], 56), where: where === 'foe' ? 'target' : 'user', fx: e.fx }];
}
for (const [id, fx] of Object.entries(POOL_LOOKS)) look(id, { fx });
// The plain attacking moves the pools brought in take the type accent on landing, like the rest of the long tail.
TAIL_MOVES.push('teraBlast', 'hiddenPowerFighting', 'circleThrow', 'jumpKick', 'hiddenPowerFire', 'meteorBeam', 'pursuit', 'ceaselessEdge', 'retaliate',
  'vCreateAtk', 'brutalSwing', 'fireFang', 'glaciate', 'blueFlareAtk', 'pluck', 'petalDance', 'headbutt', 'hiddenPowerFlying', 'icyWind', 'zingZap',
  'naturesMadness', 'spectralThief', 'payback', 'risingVoltage', 'glaiveRush', 'beatUp', 'dragonTail', 'aerialAce', 'poisonFang', 'iceFang', 'hex',
  'dragonClaw', 'shadowPunch', 'dragonDarts', 'hammerArm', 'fly', 'bounce', 'dig', 'phantomForce', 'skyAttackAtk', 'focusPunch');
look('lovelyKiss', { fx: [{ at: 0.25, burst: { colors: ['#ffffff', '#ff8ad0', '#ff5aa0'], n: 12, up: 90 } }] });
look('acidArmor', { fx: [{ at: 0.05, fx: 'sludge', where: 'user' }, { at: 0.18, rings: { colors: ['#ffffff', '#c060d0'], r: 40 }, where: 'user' }] });
look('spikyShield', { fx: [{ at: 0.02, fx: 'leaves', where: 'user' }] });
look('banefulBunker', { fx: [{ at: 0.02, fx: 'sludge', where: 'user' }] });

// More multi-shot moves, deployed in a fan that follows the foe (targeting.js FAN): Bullet Seed and Icicle Spear fire
// five full-power shots like Pin Missile; single-hit moves become three shots that share the hit (`part`).
Object.assign(MOVE_ANIMS, {
  bulletSeed: volley('grass', 5, { style: 'seed', rgb: [140, 210, 90], gap: 0.05, dur: 0.24, scale: 1, charge: 0.1 }),
  icicleSpear: volley('ice', 5, { style: 'crystal', rgb: [200, 240, 255], gap: 0.05, dur: 0.22, scale: 0.9, charge: 0.12 }),
  seedBomb: volley('grass', 3, { style: 'seed', rgb: [140, 200, 80], gap: 0.07, scale: 1.3, part: true, sound: 'explosion' }),
  iceShard: volley('ice', 3, { style: 'crystal', rgb: [200, 240, 255], gap: 0.04, charge: 0.04, dur: 0.16, scale: 1, part: true }),
  mudShot: volley('ground', 3, { style: 'bomb', rgb: [150, 110, 60], gap: 0.07, scale: 1.05, part: true }),
  ancientPower: volley('rock', 3, { style: 'boulder', rgb: [220, 190, 140], gap: 0.08, scale: 1.3, charge: 0.35, orbit: true, glow: true, part: true }),
  sludgeBomb: volley('poison', 3, { style: 'bomb', rgb: [170, 90, 210], gap: 0.07, scale: 1.25, part: true }),
});
// More split volleys (three shots sharing the hit).
Object.assign(MOVE_ANIMS, {
  airCutter: volley('flying', 2, { style: 'crystal', rgb: [235, 248, 255], gap: 0.06, dur: 0.2, scale: 1.3, part: true, sound: 'airSlash' }),
  mysticalFire: volley('fire', 3, { style: 'flame', rgb: [255, 140, 200], gap: 0.06, scale: 1.1, part: true }),
  storedPower: volley('psychic', 3, { style: 'orb', rgb: [255, 140, 220], gap: 0.06, scale: 1.1, charge: 0.3, orbit: true, part: true }),
  extrasensory: volley('psychic', 3, { style: 'orb', rgb: [255, 170, 230], gap: 0.06, scale: 1.1, part: true }),
  psychoCut: volley('psychic', 2, { style: 'crystal', rgb: [255, 150, 220], gap: 0.06, dur: 0.2, scale: 1.3, part: true }),
  clearSmog: volley('poison', 3, { style: 'bomb', rgb: [210, 210, 220], gap: 0.06, scale: 1.1, part: true }),
  vacuumWave: volley('fighting', 2, { style: 'orb', rgb: [200, 220, 255], gap: 0.05, charge: 0.06, dur: 0.18, scale: 1.1, part: true }),
});

// ── Move audit (29 Nov 2026): moves whose look didn't match the move ──
// Visual only. A projectile stays a projectile with the speed, hitbox and homing of the orb it replaces
// (moves.js KEEP_FLIGHT), a strike keeps its timing and a contact move keeps its action; only what is drawn changes.
// No shake, flash or pause is added.
const funnel = (dark, main, light, o = {}) => ({ colors: [dark, main, light], ...o });
const FUNNEL = {
  wind: funnel('#3a5a7a', '#bcd8ec', W, { bits: '#8a7a60', r0: 10, r: 40, height: 104, spin: 10 }),
  coldWind: funnel('#1f4a4a', '#9fe8c8', W, { bits: '#e8fff6', r0: 10, r: 40, height: 100, spin: 10 }),
  fire: funnel('#5a1a08', '#ff7a2a', '#ffe08a', { bits: '#fff0a0', r0: 18, r: 26, height: 50 }),
  magma: funnel('#4a1206', '#ff5a1a', '#ffd060', { bits: '#ffe08a', r0: 14, r: 34, height: 86, bands: 7 }),
  sand: funnel('#4a3418', '#d8b070', '#fff0c8', { bits: '#8a6630', r0: 12, r: 28, height: 64 }),
  leaf: funnel('#1f5a22', '#6cc644', '#d8ffb0', { bits: '#b8f070', r0: 12, r: 30, height: 80 }),
  water: funnel('#1a3a7a', '#3a8ae8', '#d4f1ff', { bits: W, r: 36, height: 0, bands: 5, spin: 7 }),
};
// A recipe's light column becomes a funnel that forms `lead` seconds before the blow (same timing and hit).
function toFunnel(id, vortex, lead = 0.35) {
  const r = MOVE_ANIMS[id], steps = [];
  for (const s of r.seq.steps) {
    if (!s.pillar) { steps.push(s); continue; }
    const { pillar, ...rest } = s;
    steps.push(rest, { at: Math.max(0.1, (s.at ?? 0) - lead), vortex: { life: lead + 0.5, ...vortex } });
  }
  look(id, { seq: { ...r.seq, steps } });
}
toFunnel('hurricane', FUNNEL.wind);
toFunnel('bleakwindStorm', FUNNEL.coldWind);
toFunnel('whirlpool', FUNNEL.water);
toFunnel('magmaStorm', FUNNEL.magma);
// A projectile drawn as what is thrown. The move stays its own Shot (moves.js), so when it fires, how long the user is
// busy, how many shots fly, their speed, hitbox, homing and hits are all exactly as before: only the drawing changes.
// `land` plays where each shot lands (steps aimed at the foe only when it hit); `gather` glows on the user as it winds up.
const thrown = (style, rgb, land, o = {}) => ({
  shotLook: { style, rgb, scale: o.scale ?? 1.2, ...o.look },
  land: Object.keys(land).length ? [{ at: 0, ...land }] : [],
  ...(o.gather && { windup: [{ at: 0, gather: { colors: o.gather, until: 0.16, radius: 28 } }] }),
});
const NOTE = [240, 236, 200];
// (The shot count, spread and split of power are the move's own: `n` only documents it.)
const shots = (style, rgb, n, land, o = {}) => thrown(style, rgb, land, { scale: o.scale ?? 1.1, gather: o.gather, look: o.look });
// A breath blown at the foe as the shots leave the mouth.
const withBreath = (r, breath, at = 0.05) => ({ ...r, windup: [...(r.windup ?? []), { at, breath }] });
// The moves below are Shots drawn as what they throw (moves.js `look`).
export const KEEP_FLIGHT = new Set(['fireSpin', 'sandTomb', 'leafTornado', 'inferno', 'boneRush', 'bonemerang', 'payDay', 'octazooka', 'barbBarrage', 'orderUp',
  'attackOrder', 'present', 'round', 'snore', 'echoedVoice', 'uproar', 'absorb', 'megaDrain', 'dreamEater', 'petalDance', 'hyperspaceHole', 'smog',
  'naturesMadness', 'blastBurnAtk', 'frenzyPlantAtk', 'drumBeating', 'ruination', 'risingVoltage', 'nightShade', 'wringOut', 'feint', 'fusionBolt',
  'fusionFlare', 'firePledge', 'grassPledge', 'waterPledge', 'blueFlareAtk', 'ragingFury', 'lastRespects', 'infestation', 'syrupBomb', 'venoshock', 'belch',
  'spitUp', 'rockWrecker', 'chillingWater', 'silverWind', 'twineedle', 'beatUp', 'dragonBreath', 'dragonDarts', 'fairyWind', 'gust', 'ominousWind',
  'frostBreath', 'acidSpray', 'poisonSting', 'rockThrow', 'smackDown', 'magnetBomb', 'waterShuriken']);
const BLAZE = ['#5a1a08', '#ff7a2a', '#ffe08a'];
Object.assign(MOVE_ANIMS, {
  // Trapping moves: the shot lands and its element spirals round the foe.
  // Fire Spin: a ring of fire whirls round the foe, trapping it.
  fireSpin: thrown('flame', [255, 130, 50], { fireSwirl: { life: 0.9, n: 12, spin: 8 }, mark: 'scorch', markSize: 18 }, { gather: [W, '#ffb070', '#ff5a2a'] }),
  sandTomb: thrown('sandClump', [216, 176, 112], { vortex: { life: 0.8, ...FUNNEL.sand }, fx: 'dust', n: 12, mark: 'fracture', markSize: 18 }, { scale: 1.2 }),
  leafTornado: thrown('leafSpiral', [108, 198, 68], { vortex: { life: 0.8, ...FUNNEL.leaf }, fx: 'leaves', n: 14 }, { scale: 1, gather: [W, '#c8ff8a', '#3f9a3a'] }),
  // Inferno: an intense fire that engulfs the foe — flames lick up all round it (no funnel).
  inferno: thrown('fireball', [255, 110, 40], { blaze: { on: 'target', life: 0.55, r: 20, h: 46, n: 8, colors: BLAZE }, fx: 'flames', n: 18, mark: 'scorch', markSize: 26 }, { scale: 1.3, gather: [W, '#ffb070', '#ff5a2a'] }),
  // Things that are thrown.
  boneRush: thrown('bone', [243, 236, 217], { fx: 'dust', n: 6 }, { scale: 1 }),
  bonemerang: thrown('bone', [243, 236, 217], { fx: 'dust', n: 8 }, { scale: 1.1, look: { arc: 18 } }),
  payDay: thrown('coin', [242, 194, 28], { fx: 'glitter', n: 8, burst: { colors: ['#fff6b0', '#f2c21c', '#6a4a08'], n: 10, up: 90 } }, { scale: 1.3 }),
  octazooka: thrown('ink', [18, 14, 28], { burst: { colors: ['#3a3156', '#120e1c', '#120e1c'], n: 14, up: 60 }, mark: 'energy', markRgb: [30, 24, 46], markSize: 18 }, { scale: 1.3 }),
  orderUp: thrown('tatsugiri', [255, 138, 58], { fx: 'splash', rings: { colors: [W, '#ffb070'], r: 30 } }, { scale: 1.3 }),
  attackOrder: thrown('combee', [246, 194, 28], { swarm: { n: 10, color: '#5a3a10', wing: '#ffffff', life: 0.6 }, rings: { colors: [W, '#f6c21c'], r: 30 } }, { scale: 1.3 }),
  present: thrown('gift', [232, 72, 58], { burst: { colors: [W, '#ffe066', '#e8483a'], n: 16, up: 120 } }, { scale: 1.2 }),
  // Sound moves: Round sings a note; Echoed Voice's note echoes; Uproar is a shout of noise; Snore a sleepy Zzz wave.
  round: thrown('note', [255, 200, 230], { rings: { colors: [W, '#ffc8e4'], r: 32 } }, { scale: 1.3 }),
  snore: thrown('snoreWave', [216, 204, 255], { rings: { colors: [W, '#d8ccff'], r: 30 } }, { scale: 1.3 }),
  echoedVoice: thrown('noteEcho', NOTE, { rings: { colors: [W, '#f0f0d8'], r: 32 } }, { scale: 1.2 }),
  uproar: thrown('shout', NOTE, { rings: { colors: [W, '#f0f0d8', '#a8a878'], r: 40 } }, { scale: 1.3 }),
  // Draining moves: a mote of energy goes out, and the drain back into the user is the point.
  absorb: thrown('mote', [150, 230, 100], { siphon: { n: 16 } }, { scale: 1 }),
  megaDrain: thrown('mote', [150, 230, 100], { siphon: { n: 24 } }, { scale: 1.3 }),
  dreamEater: thrown('dreamBubble', [220, 190, 255], { siphon: { n: 18, colors: [W, '#e8d0ff', '#a070e0'] } }, { scale: 1.2, gather: [W, '#d8b0ff', '#8a50c8'] }),
  // Smog: soft puffs of gas and a lingering cloud.
  smog: thrown('puffs', [150, 130, 170], { burst: { colors: ['#d8d0e0', '#a088b8', '#5a4a6a'], n: 22, up: 30 }, fx: 'gas', n: 8 }, { scale: 1.1 }),
  // Big moves that hit with a single projectile: what it does when it lands.
  blastBurnAtk: thrown('fireball', [255, 120, 40], { burst: { colors: [W, '#ffd070', '#ff5a2a', '#b8461c'], n: 34, up: 160 }, rings: { colors: [W, '#ffb070', '#ff5a2a'], r: 50 }, fx: 'flames', n: 24, mark: 'scorch', markSize: 30, sound: 'explosion' }, { scale: 2, gather: [W, '#ffb070', '#ff5a2a'] }),
  // Frenzy Plant, Drum Beating: roots plough along the ground to the foe, vines springing up behind them, and burst up under it.
  frenzyPlantAtk: thrown('root', [100, 190, 70], { spikes: { n: 8, style: 'vine', spread: 26 }, fx: 'leaves', n: 18, mark: 'leaves', markSize: 28 }, { scale: 1.6, gather: [W, '#c8ff8a', '#3f9a3a'], look: { ground: true, wake: 'vine' } }),
  drumBeating: { ...thrown('root', [100, 190, 70], { spikes: { n: 5, style: 'vine', spread: 18 }, fx: 'leaves', n: 10, mark: 'leaves', markSize: 20 }, { scale: 1.2, look: { ground: true, wake: 'vine' } }),
    windup: [{ at: 0, rings: { colors: [W, '#c89a58'], r: 30 }, where: 'user', sound: 'quake' }, { at: 0.12, rings: { colors: [W, '#c89a58'], r: 40 }, where: 'user' }] },
});
// Strikes whose light column didn't fit: the same timing and hit, the move's own look.
const unPillar = (id, add) => look(id, { seq: { ...MOVE_ANIMS[id].seq, steps: MOVE_ANIMS[id].seq.steps.map(s => {
  if (!s.pillar) return s;
  const { pillar, ...rest } = s;
  return { ...rest, ...add };
}) } });
unPillar('grassKnot', { spikes: { n: 5, style: 'vine', spread: 16 }, fx: 'leaves', n: 10 });
unPillar('flowerTrick', { burst: { colors: [W, '#ffd0e8', '#ff8ac0', '#62b947'], n: 26, up: 110 }, fx: 'glitter', n: 10 });
unPillar('scorchingSands', { burst: { colors: ['#fff0c0', '#e8b060', '#b8461c'], n: 26, up: 90 }, fx: 'dust', n: 12 });
unPillar('makeItRain', { fx: 'glitter', n: 16 });
look('makeItRain', { seq: { ...MOVE_ANIMS.makeItRain.seq, steps: [...MOVE_ANIMS.makeItRain.seq.steps, { at: 0.12, toss: { n: 7, style: 'coin', rgb: [242, 194, 28], scale: 1.1, spread: 28, dur: 0.34 } }] } });
look('scorchingSands', { seq: { ...MOVE_ANIMS.scorchingSands.seq, steps: [...MOVE_ANIMS.scorchingSands.seq.steps, { at: 0.2, toss: { n: 4, style: 'bomb', rgb: [232, 176, 96], scale: 0.8, spread: 16, dur: 0.3 } }] } });
// Storms that blow round the user (the same area hit): a funnel spins up as the wave builds.
// A twister whipped up beside the user tears across the area at the foe (the user stays in view beside it).
const ownStorm = (id, vortex) => look(id, { windup: [...(MOVE_ANIMS[id]?.windup ?? []), { at: 0.02, vortex: { life: 0.62, r0: 6, r: 24, height: 76, spin: 11, toward: 130, ...vortex }, where: 'user' }] });
ownStorm('twister', funnel('#2a1a6a', '#9a7aff', '#e8e0ff', { bits: '#8ad84f' }));
ownStorm('sandsearStorm', funnel('#5a2a10', '#e0a050', '#fff0c8', { bits: '#ffb070' }));
ownStorm('springtideStorm', funnel('#7a2a6a', '#ffb0d0', W, { bits: W }));
// Wildbolt Storm: a thundercloud gathers over the user, winds whirl round it and lightning lashes the area and the foe.
look('wildboltStorm', { windup: [...(MOVE_ANIMS.wildboltStorm?.windup ?? []), { at: 0, cloud: { life: 0.75 }, where: 'user' }, { at: 0.02, windSwirl: { r0: 28, r: 84, n: 6, colors: ['#5a4a10', '#fff6b0'], life: 0.6 }, where: 'user' }] });
// Contact moves that roll, charge or crush: the same action with the look of the move.
// Afterimages trail it once it is moving (not on the spot before it sets off).
const rollIn = (type, colors, o = {}) => ({ ...strike(colors, { ...(o.anim && { anim: o.anim }), ...o.melee }), windup: [...windup(type, { until: o.until ?? 0.2, r: o.r ?? 22 }), { at: (o.until ?? 0.2) * 0.6, afterimage: { n: 3, color: EL[type].colors[1] } }] });
const addWind = (r, steps) => ({ ...r, windup: [...(r.windup ?? []), ...steps] });
Object.assign(MOVE_ANIMS, {
  flameWheel: { ...rollIn('fire', ['#ff7a2a', '#fff0a0']), impact: impact('fire', { burst: 12 }) },
  rollout: { ...rollIn('rock', ['#e8dcc0', '#ffffff']), impact: impact('rock', { burst: 8 }) },
  steelRoller: { ...rollIn('steel', ['#c8d0e0', '#ffffff']), impact: impact('steel', { burst: 8 }) },
  // Take Down: dust kicked up as it charges, and a puff of recoil on the user after the blow.
  takeDown: { ...addWind(rollIn('normal', ['#ffffff', '#f0f0d8'], { anim: 'Attack', until: 0.14 }), [{ at: 0.02, fx: 'dust', n: 8, where: 'user' }]), impact: [...impact('normal', { burst: 8 }), { at: 0.06, fx: 'dust', n: 6, where: 'user' }] },
  // Giga Impact: a purple-white aura round the user through the charge.
  gigaImpactAtk: { ...addWind(rollIn('normal', ['#ffffff', '#c8b0ff'], { anim: 'Attack', until: 0.28, r: 26 }), [{ at: 0, orbit: { colors: [W, '#c8b0ff', '#6a3ab8'], until: 0.36, r: 26 } }]), impact: impact('normal', { big: true, burst: 18, glow: true }).map(({ shake, punch, ...s }) => s) },
  // Spark: electricity crackling round the user as it charges in.
  spark: { ...addWind(rollIn('electric', ['#fff27a', '#ffffff'], { anim: 'Attack', until: 0.16 }), [{ at: 0, orbit: { colors: [W, '#fff27a', '#e0b000'], until: 0.22, r: 20 } }, { at: 0.08, fx: 'sparks', n: 8, where: 'user' }]), impact: impact('electric', { burst: 12 }) },
  vCreateAtk: { ...rollIn('fire', ['#ff5a2a', '#fff0a0'], { anim: 'Attack', until: 0.26, r: 26 }), impact: [...impact('fire', { burst: 20, slash: 2 })] },
  flyingPress: { ...rollIn('flying', ['#ffffff', '#cfeaff'], { anim: 'Attack', until: 0.2 }), impact: [...impact('fighting', { burst: 12 }), { at: 0.03, fx: 'wind', n: 16 }] },
});
// Crush Claw and Crush Grip keep their rush and land with a claw rake / a crushing grip.
look('crushClaw', { impact: [{ at: 0, slash: { colors: [W, '#f0f0d8'], n: 3, radius: 18 }, fx: 'dust', n: 8 }] });
look('crushGrip', { impact: [{ at: 0, rings: { colors: ['#a8a878', W], r: 34 } }, { at: 0.08, rings: { colors: ['#a8a878'], r: 18 } }, { at: 0.12, fx: 'dust', n: 10 }] });

// ── Regular-move audit, part 2 (29 Nov 2026): every regular move checked against its official description ──
const PINK = [W, '#ffd0e8', '#ff8ac0'], SNOW = [W, '#e8f6ff', '#9be6ff'];
Object.assign(MOVE_ANIMS, {
  // Blizzard: "blasting targets with a howling blizzard". A storm of driving snow blows from a broad front before the
  // user across the foe, wind whipping through it; in the last moments the storm swirls round the foe, then slams in
  // and the ground frosts over. Same timing and hit as before (1.1 s, the blow at 0.85).
  blizzardAtk: { seq: { aim: 'target', end: 1.1, steps: [
    { at: 0, anim: 'Charge', gather: { colors: SNOW, until: 0.28, radius: 36, rate: 70 } },
    { at: 0.2, telegraph: { r: 40, color: '#c8f2ff', life: 0.65 } },
    { at: 0.24, anim: 'Shoot', gale: { life: 0.8, spread: 1, rate: 240, band: 40, swirlAt: 0.2 }, sound: 'wind' },
    { at: 0.5, mark: 'frost', markSize: 24 },
    { at: 0.85, burst: { colors: [W, '#e8f6ff', '#4a7ab0'], n: 26, up: 80 }, mark: 'frost', markSize: 38, sound: 'ice' },
    { at: 0.85, hit: { r: 42, knockback: 190 } },
  ] } },
});

// ── Regular-move audit, part 2: the rest. Every move keeps its delivery (a projectile stays a projectile, a volley a
// volley, a beam a beam, a dash a dash, a stream a stream, a strike on the ground a strike, an area an area); what
// changes is what is drawn, to match the move's official description. ──
const VIO = [W, '#d8b0ff', '#6a2aa8'], GOLD = [W, '#fff0a0', '#e8b030'];
const icon = (kind, o = {}) => ({ icons: { kind, ...o } });
// A single projectile drawn as what is thrown, with its own landing.
Object.assign(MOVE_ANIMS, {
  // Petal Dance: three waves of petals swirl along the real shot's path and scatter over the foe.
  petalDance: thrown('petalCore', [255, 150, 200], { burst: { colors: PINK, n: 20, up: 90 }, mark: 'leaves', markSize: 22 }, { scale: 1.2, look: { petals: true } }),
  // Hyperspace Hole: a ring opens beside Hoopa's hand and a small ring flies; just before it arrives a ring opens at the
  // foe, Hoopa's fist punches out of it and the ring snaps shut.
  hyperspaceHole: { ...thrown('hoopa', [190, 130, 255], { burst: { colors: VIO, n: 18, up: 80 }, mark: 'energy', markRgb: [150, 80, 220], markSize: 18 }, { scale: 1.2,
    look: { near: { lead: 0.18, steps: [{ at: 0, fist: { life: 0.36, punch: 0.15 }, sound: 'pulse' }] } } }), windup: [{ at: 0, portal: { r: 12, life: 0.5 } }] },
  // Ruination: a dark-red orb with a black core; the ground cracks under the foe and a ruin sigil burns there.
  ruination: thrown('ruinOrb', [160, 26, 42], { mark: 'fracture', markSize: 30, rings: { colors: ['#ff7a5a', '#a01a2a', '#1a0408'], r: 44 }, lines: { pts: [[-14, -8, 14, -8], [14, -8, 0, 14], [0, 14, -14, -8]], colors: ['#1a0408', '#a01a2a', '#ff7a5a'], width: 5 }, burst: { colors: ['#ffb070', '#a01a2a', '#1a0408'], n: 20, up: 100 } }, { scale: 1.4, gather: ['#ff7a5a', '#a01a2a', '#1a0408'] }),
  // Nature's Madness: a pink and green aura rising from the ground round the foe.
  naturesMadness: thrown('mote', [255, 170, 220], { blaze: { on: 'target', life: 0.6, r: 20, h: 40, n: 7, colors: ['#3a5a20', '#ff9ad0', '#d8ffb0'] }, fx: 'glitter', n: 14 }, { scale: 1.6, gather: [W, '#ffe0f0', '#62b947'] }),
  risingVoltage: thrown('bolt', [255, 235, 90], { riseBolt: { n: 3, h: 120, width: 3 }, fx: 'sparks', n: 18, mark: 'burn', markSize: 18 }, { scale: 1.2 }),
  // Night Shade: a shadowy face looms over the foe for a moment.
  nightShade: thrown('shadow', [90, 40, 130], { face: { life: 0.45, eye: '#ff3a5a' }, fx: 'wisps', n: 10 }, { gather: VIO }),
  // Wring Out: two bands twisting round the foe as it is wrung (only when it hits).
  wringOut: thrown('mote', [240, 236, 200], { coil: { colors: ['#5a4a2a', '#e8dca8', W], n: 2, life: 0.5, twist: true }, fx: 'dust', n: 8 }, { scale: 1.2 }),
  // Feint: a quick feinting jab that breaks through a guard — a white streak and shards of shield.
  feint: thrown('streak', [255, 255, 255], { slash: { colors: [W, '#f0f0d8'], n: 1, radius: 20 }, burst: { colors: [W, '#bfeaff', '#6a8ab8'], n: 12, up: 60 } }, { scale: 1 }),
  fusionBolt: thrown('bolt', [255, 235, 90], { lightning: { n: 2, width: 6, branches: 6 }, fx: 'sparks', n: 24, mark: 'burn', markSize: 24 }, { scale: 2, gather: [W, '#fff27a', '#3a3a8a'] }),
  // Fusion Flare, Fire Pledge: a column of flame tongues round the foe (not a light column).
  fusionFlare: thrown('fireball', [255, 120, 40], { blaze: { on: 'target', life: 0.6, r: 22, h: 60, n: 9, colors: BLAZE }, fx: 'flames', n: 22, mark: 'scorch', markSize: 32 }, { scale: 1.8, gather: [W, '#ffb070', '#ff5a2a'] }),
  firePledge: thrown('flame', [255, 130, 50], { blaze: { on: 'target', life: 0.5, r: 18, h: 48, n: 7, colors: BLAZE }, fx: 'flames', n: 14, mark: 'scorch', markSize: 22 }, { scale: 1.3 }),
  grassPledge: thrown('seed', [120, 200, 80], { spikes: { n: 7, style: 'vine', spread: 18, life: 0.6 }, fx: 'leaves', n: 16, mark: 'leaves', markSize: 22 }, { scale: 1.3 }),
  // Water Pledge: a geyser of water erupts under the foe.
  waterPledge: thrown('drop', [90, 160, 255], { geyser: { h: 78, w: 13, life: 0.6 }, fx: 'splash', mark: 'wet', markSize: 22 }, { scale: 1.6 }),
  blueFlareAtk: thrown('fireball', [90, 150, 255], { vortex: { life: 0.9, ...funnel('#0a1a4a', '#3a8aff', '#d8f0ff', { bits: '#ffffff', r0: 12, r: 32, height: 90 }) }, burst: { colors: [W, '#9fd8ff', '#3a6aff'], n: 26, up: 130 }, mark: 'scorch', markSize: 28 }, { scale: 1.8, gather: [W, '#9fd8ff', '#3a6aff'] }),
  // Raging Fury: flames burst round the user as it rampages, then the fire flies.
  ragingFury: { ...thrown('fireball', [255, 110, 40], { fx: 'flames', n: 24, mark: 'scorch', markSize: 26, burst: { colors: [W, '#ffb070', '#ff5a2a'], n: 20, up: 120 } }, { scale: 1.6 }),
    windup: [{ at: 0, fx: 'flames', n: 14, where: 'user' }, { at: 0.12, fx: 'flames', n: 12, where: 'user' }] },
  lastRespects: thrown('spiritFlame', [170, 220, 255], { fx: 'wisps', n: 14, icons: { kind: 'ghost', n: 2, color: '#d8f0ff', life: 0.7 } }, { scale: 1.5, gather: [W, '#d8f0ff', '#6a8ab8'] }),
  // Infestation: a cloud of bugs that swarms round the foe.
  infestation: thrown('swarm', [170, 220, 70], { swarm: { n: 16, life: 0.9 } }, { scale: 1.3 }),
  syrupBomb: thrown('syrup', [216, 138, 32], { burst: { colors: ['#ffe0a0', '#d88a20', '#7a4410'], n: 24, up: 90 }, mark: 'energy', markRgb: [216, 138, 32], markSize: 24, icons: { kind: 'tear', n: 2, color: '#d88a20', life: 0.8, rise: -8 } }, { scale: 1.4 }),
  chillingWater: thrown('drop', [200, 240, 255], { fx: 'splash', burst: { colors: [W, '#d8f6ff', '#4a7ab0'], n: 16, up: 60 }, icons: { kind: 'sparkle', n: 2, color: '#d8f6ff', life: 0.5 }, mark: 'frost', markSize: 18 }, { scale: 1.5 }),
  venoshock: thrown('drop', [180, 70, 200], { ringWave: { colors: ['#2a0a2a', '#a040a0', '#f0c0ff'], r: 34, life: 0.4 }, fx: 'sludge', n: 14, mark: 'energy', markRgb: [160, 60, 170], markSize: 24 }, { scale: 1.6 }),
  // Belch: a blast of gas out of the mouth, the shot a puff of it.
  belch: withBreath(thrown('puffs', [200, 210, 110], { burst: { colors: ['#e0d8a0', '#a09858', '#5a5430'], n: 24, up: 40 }, fx: 'gas', n: 8 }, { scale: 1.4 }), { colors: ['#f0f0b0', '#c8d060', '#7a7a30'], dur: 0.3, spread: 0.3 }, 0.02),
  // Spit Up: the stockpiled orbs, released together.
  spitUp: thrown('stockOrbs', [240, 200, 220], { burst: { colors: [W, '#ffe0f0', '#c8a0b8'], n: 20, up: 80 }, rings: { colors: [W, '#ffe0f0'], r: 34 } }, { scale: 1.3 }),
  rockWrecker: thrown('rock', [138, 122, 96], { fx: 'debris', n: 26, mark: 'fracture', markSize: 30, rings: { colors: [W, '#e8dcc0', '#a08a60'], r: 46 } }, { scale: 3 }),
});
// Volleys (split or multi-hit) keep their shots; each shot looks like what is thrown, and breaths blow a cone.
Object.assign(MOVE_ANIMS, {
  // Silver Wind, Fairy Wind, Gust, Ominous Wind: crescents of wind in the move's colour, riding a gust.
  silverWind: withBreath(shots('gustCrescent', [200, 206, 220], 3, { fx: 'glitter', n: 12 }), { colors: [W, '#e8ecf4', '#9aa4b8'], dur: 0.35, spread: 0.3, size: [2, 3] }),
  twineedle: shots('needle', [220, 240, 140], 2, { fx: 'sludge', n: 6 }),
  beatUp: thrown('shadePack', [200, 120, 255], { fx: 'wisps', n: 12, rings: { colors: VIO, r: 34 } }, { scale: 1.2 }),
  // Dragon Breath: the breath is the move; the shots are small puffs of its green flame inside it.
  dragonBreath: withBreath(shots('flame', [140, 220, 150], 3, { fx: 'flames', n: 8 }, { scale: 0.8 }), { colors: [W, '#9fffc8', '#5a3ad8'], dur: 0.4, spread: 0.3 }),
  dragonDarts: shots('dreepyDart', [119, 191, 168], 2, { rings: { colors: [W, '#b090ff'], r: 30 } }, { scale: 1 }),
  fairyWind: withBreath(shots('gustCrescent', [255, 170, 220], 2, { fx: 'glitter', n: 14 }), { colors: [W, '#ffe0f0', '#ff9ad0'], dur: 0.3, spread: 0.3, size: [2, 3] }),
  gust: shots('gustCrescent', [235, 248, 255], 2, { fx: 'wind', n: 18 }),
  ominousWind: withBreath(shots('gustCrescent', [140, 90, 200], 3, { fx: 'wisps', n: 14 }), { colors: ['#e0c8ff', '#7a48b8', '#2a1838'], dur: 0.35, spread: 0.3, size: [2, 4] }),
  frostBreath: withBreath(shots('crystal', [200, 240, 255], 3, { fx: 'ice', mark: 'frost', markSize: 18 }), { colors: [W, '#9fd0f0', '#4a7ab0'], dur: 0.4, spread: 0.3, icon: 'sparkle', iconColor: '#ffffff' }),
  acidSpray: shots('drop', [170, 230, 90], 2, { fx: 'sludge', n: 10, mark: 'energy', markRgb: [150, 200, 70], markSize: 16 }),
  poisonSting: shots('needle', [200, 110, 220], 3, { fx: 'sludge', n: 6 }),
  rockThrow: shots('rock', [138, 122, 96], 3, { fx: 'debris', n: 10, mark: 'fracture', markSize: 14 }, { scale: 1.2 }),
  smackDown: shots('rock', [120, 108, 92], 3, { fx: 'debris', n: 10, mark: 'fracture', markSize: 14 }, { scale: 1.3 }),
  magnetBomb: shots('magnet', [180, 190, 210], 3, { fx: 'metal', rings: { colors: [W, '#dfe7f2'], r: 30 } }, { scale: 1 }),
  waterShuriken: shots('shuriken', [120, 190, 255], 5, { fx: 'splash' }, { scale: 1 }),
  barbBarrage: thrown('barbPack', [176, 96, 208], { fx: 'sludge', n: 10 }, { scale: 1.3 }),
});
// Recipe volleys that drew the wrong thing.
const restyle = (id, from, to, rgbs) => look(id, { seq: { ...MOVE_ANIMS[id].seq, steps: MOVE_ANIMS[id].seq.steps.map((s, i) => (s.missile && s.missile.style === from ? { ...s, missile: { ...s.missile, style: to, ...(rgbs && { rgb: rgbs.shift() }) } } : s)) } });
restyle('swift', 'orb', 'star');
restyle('triAttack', 'orb', 'orb', [[255, 110, 60], [120, 200, 255], [255, 230, 80]]);
const addSteps = (id, steps) => look(id, { seq: { ...MOVE_ANIMS[id].seq, steps: [...MOVE_ANIMS[id].seq.steps, ...steps] } });
// Flower Trick stays a strike on the foe's spot (it never misses); the rigged bouquet is tossed onto it and goes off.
{
  const r = erupt([W, '#ffd0e8', '#62b947'], [255, 180, 210], { r: 22, pillar: false, delay: 0.4, n: 18 });
  look('flowerTrick', { seq: { ...r.seq, steps: [...r.seq.steps.map(st => (st.burst && !st.hit ? { ...st, burst: { colors: [W, '#ffd0e8', '#ff8ac0', '#62b947'], n: 30, up: 120 }, fx: 'glitter', n: 14 } : st)),
    { at: 0, icons: { kind: 'sparkle', on: 'user', n: 2, spread: 20, life: 0.5 } }, { at: 0.1, volleyFx: { style: 'bouquet', n: 1, dur: 0.3, rgb: [255, 122, 176], scale: 1.4, spread: 0 } }] } });
}
look('gravApple', { seq: { ...MOVE_ANIMS.gravApple.seq, steps: [...MOVE_ANIMS.gravApple.seq.steps.filter(s => !s.burst || s.hit), { at: 0.1, meteors: { n: 1, style: 'apple', spread: 0, dur: 0.4, scale: 2.2 } }, { at: 0.5, burst: { colors: [W, '#c8ff8a', '#c8402c'], n: 16, up: 60 }, fx: 'dust', n: 10, mark: 'fracture', markSize: 22 }] } });
addSteps('saltCure', [{ at: 0.1, meteors: { n: 6, style: 'salt', spread: 18, dur: 0.3, stagger: 0, scale: 1.2 } }]);
look('thousandArrows', { seq: { ...MOVE_ANIMS.thousandArrows.seq, steps: [...MOVE_ANIMS.thousandArrows.seq.steps.map(({ pillar, ...s }) => s), { at: 0.06, meteors: { n: 9, style: 'arrow', spread: 34, dur: 0.42, stagger: 0.0025, rgb: [170, 210, 90], scale: 1.2 } }] } });
// Stone Axe: an axe of stone chops down on the spot as the blades erupt.
addSteps('stoneAxe', [{ at: 0.27, meteors: { n: 1, style: 'axe', spread: 0, dur: 0.18, scale: 1.6 } }]);
// Gigaton Hammer: Tinkaton's huge hammer comes down on the spot as the blow lands.
look('gigatonHammer', { seq: { ...MOVE_ANIMS.gigatonHammer.seq, steps: [...MOVE_ANIMS.gigatonHammer.seq.steps.map(({ spikes, ...s }) => s), { at: 0.42, meteors: { n: 1, style: 'hammer', spread: 0, dur: 0.18, scale: 2 } }, { at: 0.6, fx: 'debris', n: 24, mark: 'fracture', markSize: 40, rings: { colors: [W, '#c8d0e0', '#5a6478'], r: 54 } }] } });
// Songs and dances (areas round the user keep their area).
addSteps('torchSong', [{ at: 0.05, breath: { colors: [W, '#ffb070', '#ff5a2a'], dur: 0.4, spread: 0.35 } }, { at: 0.1, icons: { kind: 'note', on: 'user', n: 3, spread: 30, color: '#ffb070', stagger: 0.1 } }]);
addSteps('chatter', [{ at: 0.1, icons: { kind: 'note', on: 'user', n: 4, spread: 34, color: '#ffe066', stagger: 0.06 } }]);
addSteps('relicSong', [{ at: 0.05, anim: 'Rotate', icons: { kind: 'note', on: 'user', n: 4, spread: 34, color: '#fff6b0', stagger: 0.1 } }]);
addSteps('sparklingAria', [{ at: 0.05, icons: { kind: 'note', on: 'user', n: 2, color: '#9fd8ff', stagger: 0.1 } }, { at: 0.2, icons: { kind: 'bubble', n: 2 } }]);
// Revelation Dance: Oricorio dances, feathers of its style's colour flying.
addSteps('revelationDance', [{ at: 0, anim: 'Rotate', orbit: { colors: [W, '#ffd070', '#ff9a3a'], until: 0.25, r: 24 } }, { at: 0.1, icons: { kind: 'feather', on: 'user', n: 2, color: '#ffd070' } }]);
addSteps('fieryDance', [{ at: 0, anim: 'Rotate', fireSwirl: { on: 'user', life: 0.7, n: 10, spin: 9 } }]);
// Petal Blizzard: a storm of petals flung out all round the user.
addSteps('petalBlizzardAtk', [{ at: 0.04, fling: { r: 90, n: 28, life: 0.6 }, where: 'user' }, { at: 0.12, fling: { r: 70, n: 18, life: 0.5 }, where: 'user' }]);

// Contact moves keep their strike or rush; the swing, wind-up and landing match the move.
const jab = colors => strike(colors, { fx: 'jab' });
const merge = (id, extra) => look(id, { ...MOVE_ANIMS[id], ...extra, ...(extra.melee && MOVE_ANIMS[id]?.melee && { melee: { ...MOVE_ANIMS[id].melee, ...extra.melee } }) });
const land = (type, more = [], o = {}) => [...impact(type, o), ...more];
for (const [id, colors, type] of [['fellStinger', ['#d8f080', W], 'bug'], ['peck', [W, '#cfeaff'], 'flying'], ['furyAttack', [W, '#f0f0d8'], 'normal'], ['hornAttack', [W, '#f0f0d8'], 'normal'],
  ['poisonJab', ['#e0a0f0', W], 'poison'], ['smartStrike', ['#dfe7f2', W], 'steel'], ['branchPoke', ['#c89a58', '#c8ff8a'], 'grass']]) merge(id, { ...jab(colors), impact: land(type) });
Object.assign(MOVE_ANIMS, {
  // Skitter Smack: afterimages as it skitters in (during the rush, not on the spot before it).
  skitterSmack: { ...strike(['#a8d848', W], { fx: 'arc' }), windup: [{ at: 0.1, afterimage: { n: 3, color: '#a8d848' } }], impact: land('bug', [], { slash: 1 }) },
  // Zing Zap: a zig-zag bolt cracks down onto the foe at the contact.
  zingZap: { ...rollIn('electric', ['#fff27a', W], { anim: 'Attack', until: 0.16 }), impact: land('electric', [{ at: 0, dropBolt: { h: 56, life: 0.15 } }], { burst: 12 }) },
  // Draining Kiss: a kiss, and the energy drains back into the user.
  drainingKiss: { ...strike(['#ff8ac0', W], { fx: 'arc', width: 4, spread: 1.2 }), impact: [{ at: 0, icons: { kind: 'kiss', n: 1 } }, { at: 0.05, siphon: { n: 14, colors: [W, '#ffd0ec', '#f080b0'] } }, { at: 0.15, siphon: { n: 10, colors: [W, '#ffd0ec', '#f080b0'] } }] },
  armThrust: { ...strike(['#ffd0b0', W], { fx: 'punchT' }), impact: land('fighting', [], { burst: 6 }) },
  axeKick: { ...strike(['#ffd0b0', W], { fx: 'arc' }), impact: land('fighting', [{ at: 0, slash: { colors: ['#c8402c', W], n: 1, radius: 26, width: 8 }, fx: 'debris', n: 12, mark: 'fracture', markSize: 22 }]) },
  circleThrow: { ...strike(['#ffd0b0', W], { fx: 'arc' }), impact: land('fighting', [{ at: 0.05, fx: 'wind', n: 18 }, { at: 0.1, fx: 'dust', n: 10 }]) },
  forcePalm: { ...strike(['#ffd0b0', W], { fx: 'punchT' }), impact: [{ at: 0, rings: { colors: [W, '#ffd0b0', '#c8402c'], r: 40 } }, { at: 0.06, rings: { colors: [W, '#ffd0b0'], r: 56 }, fx: 'sparks', n: 8 }] },
  rockSmash: { ...strike(['#ffd0b0', W], { fx: 'punchT' }), impact: land('fighting', [{ at: 0, fx: 'debris', n: 14, mark: 'fracture', markSize: 16 }]) },
  // Submission: grappling arcs close on the foe, then the slam throws up dust.
  submission: { ...strike(['#ffd0b0', W], { fx: 'arc' }), impact: land('fighting', [{ at: 0, slash: { colors: ['#ffd0b0', W], n: 2, radius: 20 } }, { at: 0.08, fx: 'debris', n: 14, mark: 'fracture', markSize: 24, rings: { colors: [W, '#e8dcc0'], r: 40 } }, { at: 0.1, fx: 'dust', n: 12 }]) },
  astonish: { ...strike(['#c8a0ff', W], { fx: 'arc' }), impact: [{ at: 0, icons: { kind: 'exclaim', n: 1, scale: 1.4, life: 0.6 }, rings: { colors: [W, '#c8a0ff', '#6a3a8a'], r: 36 } }, { at: 0.06, rings: { colors: ['#c8a0ff'], r: 52 }, fx: 'wisps', n: 8 }] },
  // Lick: a long pink tongue thrust at the foe.
  lick: { ...strike(['#ff8ab0', '#ffd0e0'], { fx: 'jab', width: 5 }), impact: [{ at: 0, fx: 'sparks', n: 6, icons: { kind: 'sweat', n: 1, life: 0.6 } }] },
  tropKick: { ...strike(['#62b947', W], { fx: 'arc' }), impact: land('grass', [{ at: 0, burst: { colors: [W, '#ff9ac8', '#ffd84a'], n: 16, up: 90 } }]) },
  // Bind, Wrap: two thin bands wrap round the foe (round it, behind and in front, so it stays in view).
  bind: { ...strike(['#c89a58', '#f0d8a0'], { fx: 'arc' }), impact: [{ at: 0, coil: { colors: ['#4a3418', '#c89a58', '#f0d8a0'], n: 2, life: 0.5 } }] },
  wrap: { ...strike(['#c89a58', '#f0d8a0'], { fx: 'arc' }), impact: [{ at: 0, coil: { colors: ['#2a4a1a', '#7ab04a', '#d8f0a0'], n: 2, life: 0.5 } }] },
  // Clamp, Vise Grip: two halves (shell, pincers) snap shut on the foe.
  clamp: { ...strike(['#9fc8e8', W], { fx: 'bite' }), impact: [{ at: 0, slash: { colors: ['#1a3a5a', '#8fb8d8', W], n: 2, radius: 18, width: 6 } }, { at: 0.05, fx: 'splash' }] },
  viseGrip: { ...strike([W, '#f0f0d8'], { fx: 'bite' }), impact: land('normal', [{ at: 0, slash: { colors: ['#3a3a3a', '#c8c8b0', W], n: 2, radius: 18, width: 5 } }]) },
  // Covet: it snatches the foe's item, which flies back to the user.
  covet: { ...strike(['#ff8ac0', W], { fx: 'arc' }), impact: [{ at: 0.02, volleyFx: { style: 'berry', n: 1, dur: 0.3, scale: 1, spread: 0, back: true } }] },
  furySwipes: { ...strike([W, '#f0f0d8'], { fx: 'claw' }), impact: land('normal', [], { slash: 2 }) },
  hyperDrill: { ...strike([W, '#f0f0d8'], { fx: 'jab' }), windup: [...windup('normal', { until: 0.2 }), { at: 0.12, afterimage: { n: 3, color: '#f0f0d8' } }], impact: land('normal', [{ at: 0, slash: { colors: [W, '#f0f0d8'], n: 3, radius: 16 } }]) },
  // Population Bomb: the family of mice rush in with the user (thrown in the wind-up, so they arrive with the blows).
  populationBomb: { ...MOVE_ANIMS.populationBomb, windup: [...(MOVE_ANIMS.populationBomb?.windup ?? []), { at: 0, toss: { n: 6, style: 'mouse', rgb: [244, 240, 232], scale: 1.1, spread: 22, dur: 0.18 } }] },
  ragingBull: { ...rollIn('normal', [W, '#ff7a5a'], { anim: 'Attack', until: 0.2 }), impact: land('normal', [], { big: true, burst: 14 }).map(({ shake, punch, ...s }) => s) },
  rockClimb: { ...addWind(rollIn('normal', [W, '#e8dcc0'], { anim: 'Attack', until: 0.16 }), [{ at: 0.05, fx: 'debris', n: 8, where: 'user' }]), impact: land('rock', [], { burst: 10 }) },
  // Psyshield Bash: the user rushes in wrapped in its psychic shield.
  psyshieldBash: { ...addWind(rollIn('psychic', ['#ff8ad0', W], { anim: 'Attack', until: 0.2 }), [{ at: 0, orbit: { colors: [W, '#ff8ad0', '#a03a80'], until: 0.3, r: 24 } }]), impact: land('psychic') },
  stomp: { ...strike([W, '#f0f0d8'], { fx: 'arc' }), impact: land('normal', [{ at: 0, fx: 'debris', n: 14, mark: 'fracture', markSize: 24 }, { at: 0.05, fx: 'dust', n: 12 }]) },
  strength: { ...strike([W, '#ffe8a0'], { fx: 'punchT' }), impact: [...land('normal', [], { big: true, burst: 12 }).map(({ shake, punch, ...s }) => s), { at: 0.02, mark: 'fracture', markSize: 24 }] },
  thrash: { ...strike([W, '#ff9a7a'], { fx: 'arc' }), windup: [{ at: 0, icons: { kind: 'anger', on: 'user', life: 0.6 } }], impact: land('normal', [{ at: 0.05, fx: 'dust', n: 14 }], { slash: 2 }) },
  // Hard Press: a steel slab presses down on the foe.
  hardPress: { ...strike(['#dfe7f2', W], { fx: 'punchT' }), impact: land('steel', [{ at: 0, drop: { style: 'slab', dur: 0.12, h: 40 } }, { at: 0.12, fx: 'debris', n: 10, mark: 'fracture', markSize: 20 }]) },
  spinOut: { ...strike(['#dfe7f2', W], { fx: 'arc' }), windup: [{ at: 0, fx: 'dust', n: 10, where: 'user' }], impact: land('steel', [{ at: 0.05, fx: 'dust', n: 10 }]) },
});
// Rushes keep their rush.
merge('drillPeck', { windup: [...windup('flying', { until: 0.18 }), { at: 0.12, afterimage: { n: 3, color: '#cfeaff' } }], impact: land('flying', [{ at: 0, slash: { colors: [W, '#cfeaff'], n: 3, radius: 16 } }]) });
merge('drillRun', { windup: [...windup('ground', { until: 0.18 }), { at: 0.12, afterimage: { n: 3, color: '#e8d0a0' } }], impact: land('ground', [{ at: 0, slash: { colors: ['#e8d0a0', W], n: 3, radius: 16 }, fx: 'debris', n: 14 }]) });
merge('ceaselessEdge', { impact: [{ at: 0, slash: { colors: ['#c8a0ff', W], n: 2, radius: 22 } }, { at: 0.06, spikes: { n: 4, style: 'stone', spread: 18, life: 0.9 } }, { at: 0.06, fx: 'wisps', n: 8 }] });
// Fake Out: a clap of the hands right in the foe's face.
merge('fakeOut', { impact: [{ at: 0, icons: { kind: 'clap', n: 1, life: 0.35, rise: 2, scale: 2 }, rings: { colors: [W, '#f0f0d8'], r: 34 } }, { at: 0.04, rings: { colors: [W], r: 48 } }] });
merge('supercellSlam', { impact: [{ at: 0, lightning: { n: 1, width: 5, branches: 5 }, fx: 'sparks', n: 18, mark: 'burn', markSize: 20, rings: { colors: [W, '#fff27a', '#e0b000'], r: 40 } }] });
merge('braveBird', { windup: [{ at: 0, orbit: { colors: [W, '#bfe4ff', '#5aa6f0'], until: 0.16, r: 22 } }] });
// Areas round the user keep their area; breaths and sprays blow from the user as the wave goes out.
const areaFx = (id, steps, imp) => look(id, { windup: [...(MOVE_ANIMS[id]?.windup ?? []), ...steps], ...(imp && { impact: [...(MOVE_ANIMS[id]?.impact ?? []), ...imp] }) });
// These are areas round the user: the spray goes out all round it (radial), not in a cone.
areaFx('acid', [{ at: 0.04, breath: { radial: true, colors: ['#f0ffc0', '#c8e050', '#a040a0'], dur: 0.28, rate: 140, size: [2, 4] } }], [{ at: 0, fx: 'sludge', n: 10 }]);
areaFx('heatWave', [{ at: 0.02, breath: { radial: true, colors: ['#fff0a0', '#ffb070', '#ff5a2a'], dur: 0.3, rate: 140, size: [2, 4], speed: [150, 240] } }], [{ at: 0, fx: 'flames', n: 14 }]);
areaFx('glaciate', [{ at: 0.02, breath: { radial: true, colors: [W, '#9fd0f0', '#4a7ab0'], dur: 0.3, rate: 200, icon: 'sparkle', iconColor: '#ffffff' } }, { at: 0.18, spikes: { n: 6, style: 'ice', spread: 60, life: 0.5 }, where: 'user' }], [{ at: 0, fx: 'ice', mark: 'frost', markSize: 26 }]);
areaFx('icyWind', [{ at: 0.02, breath: { radial: true, colors: [W, '#9fd0f0', '#4a7ab0'], dur: 0.3, rate: 170, size: [2, 4], speed: [160, 240], icon: 'sparkle', iconColor: '#ffffff' } }], [{ at: 0, fx: 'ice', mark: 'frost', markSize: 18 }]);
areaFx('powderSnow', [{ at: 0.02, breath: { radial: true, colors: [W, '#4a7ab0'], dur: 0.28, rate: 200, size: [2, 3] } }], [{ at: 0, mark: 'frost', markSize: 20 }]);
// Eruption: lava rocks thrown up round the user come down as the blast goes out (they land by the blow, not after).
areaFx('eruptionAtk', [{ at: 0.0, burst: { colors: ['#fff0a0', '#ff7a2a', '#5a1a08'], n: 24, up: 220 }, where: 'user' }, { at: 0.0, meteors: { n: 5, style: 'draco', spread: 60, dur: 0.2, stagger: 0.004, rgb: [255, 110, 40] }, where: 'user' }], [{ at: 0, fx: 'flames', n: 16, mark: 'scorch', markSize: 22 }]);
areaFx('mindBlown', [{ at: 0.18, burst: { colors: ['#fff0a0', '#ff9a3a', '#b8461c'], n: 40, up: 200 }, rings: { colors: [W, '#ffd070', '#ff5a2a'], r: 70 }, where: 'user', glow: { rgb: [255, 150, 60], r: 40 } }]);
areaFx('electroweb', [], [{ at: 0, web: { colors: ['#3a3a1a', '#fff27a'], r: 18, spark: '#ffffff', life: 0.5 } }]);
areaFx('parabolicCharge', [], [{ at: 0.05, siphon: { n: 14, colors: [W, '#fff27a', '#e0b000'] } }]);
areaFx('landsWrath', [], [{ at: 0, spikes: { n: 5, style: 'rock', spread: 18 }, burst: { colors: [W, '#c8f080', '#6a8a30'], n: 20, up: 140 }, mark: 'fracture', markSize: 26 }]);
areaFx('thousandWaves', [{ at: 0.18, ringWave: { colors: ['#3a2a10', '#b89058', '#f0d8a0'], r: 100, life: 0.5 } }], [{ at: 0, fx: 'debris', n: 14 }]);
areaFx('muddyWater', [{ at: 0.18, ringWave: { colors: ['#2a1a08', '#8a6a3a', '#d8c090'], r: 100, life: 0.5 } }]);
areaFx('sludgeWave', [{ at: 0.18, ringWave: { colors: ['#2a0a2a', '#a040a0', '#f0c0ff'], r: 100, life: 0.5 } }]);
// Core Enforcer: a Z burned into the ground under the foe (thin lines, so the foe stays in view).
areaFx('coreEnforcer', [{ at: 0, orbit: { colors: [W, '#9fffc8', '#3fd07a'], until: 0.2, r: 22 } }], [{ at: 0, lines: { pts: [[-26, 8, 26, 8], [26, 8, -26, 30], [-26, 30, 26, 30]], colors: ['#1f8a4a', '#5fe08a', W], width: 5 } }, { at: 0.05, mark: 'scorch', markSize: 24 }]);
// Avalanche: ice comes crashing down round the user as the blow lands (in the wind-up, so it lands on the hit).
areaFx('avalanche', [{ at: 0, meteors: { n: 6, style: 'crystal', spread: 50, dur: 0.21, stagger: 0.002, rgb: [220, 245, 255] }, where: 'user' }], [{ at: 0.02, fx: 'ice', burst: { colors: [W, '#e8f6ff', '#4a7ab0'], n: 16, up: 60 } }]);
// Wildbolt Storm: bolts strike a ring round the user as its storm whips up.
areaFx('wildboltStorm', [{ at: 0.1, lightning: { n: 3, width: 3, branches: 4, ring: 64 } }, { at: 0.18, lightning: { n: 2, width: 3, branches: 4, ring: 40 } }, { at: 0.22, lightning: { n: 1, width: 5, branches: 6 } }]);
// Springtide Storm's love: hearts over the foe when it is hit.
areaFx('springtideStorm', [], [{ at: 0.02, icons: { kind: 'heart', n: 2 } }]);
// Beams keep their beam, in the colours of the description; things that fly beside them are drawn only.
look('auroraBeam', { beam: { colors: ['#ff7ad0', '#9fffe0', '#fffbe0'], chargeColors: [W, '#9fffe0', '#ff7ad0'] }, impact: [{ at: 0, burst: { colors: ['#ff7ad0', '#9fffe0', '#fff27a'], n: 18, up: 80 } }] });
look('prismaticLaser', { beam: { colors: ['#a060ff', '#60e0ff', '#ffffff'], chargeColors: [W, '#60e0ff', '#ff7ad0'] }, impact: [{ at: 0, burst: { colors: ['#ff7ad0', '#60e0ff', '#fff27a', '#a060ff'], n: 22, up: 90 }, fx: 'glitter', n: 12 }] });
look('twinBeam', { impact: [{ at: 0.06, beam: { colors: ['#c040a0', '#ff8ad0', W], width: 7, life: 0.25 } }, { at: 0.06, rings: { colors: [W, '#ff8ad0'], r: 30 } }] });
look('bubbleBeam', { beam: { colors: ['#3a8ae8', '#bfeaff', '#ffffff'] }, windup: [{ at: 0.35, trail: { kind: 'bubble', n: 8, travel: 0.25, life: 0.55 } }], impact: [{ at: 0, icons: { kind: 'bubble', n: 4, spread: 26, rise: 20 } }, { at: 0.05, fx: 'splash' }] });
// Armor Cannon: Armarouge fires its own armour pieces as flaming shots — they stream along the beam while it fires.
look('armorCannon', { windup: [{ at: 0.55, volleyFx: { style: 'armorFlame', n: 6, gap: 0.07, dur: 0.16, rgb: [255, 120, 40], scale: 1.2, spread: 3 } }] });
// Gear Grind keeps its strike; the two gears it throws fly in with the blows.
merge('gearGrind', { windup: [{ at: 0.05, volleyFx: { style: 'gear', n: 2, gap: 0.14, dur: 0.18, rgb: [185, 194, 204], scale: 1, spread: 4 } }] });

// ── Status moves: what the description says happens (visual only; the move's rules are unchanged). Steps centre on
// the foe for moves aimed at it and on the user otherwise; `on: 'user'` / `on: 'target'` pins icons and walls. What a
// move aimed at the foe does to it (icons over it, bands, webs) plays only if the move works (moves.js Utility), and a
// setup move's look plays as it releases. Hearts are for infatuation only, swirls for confusion only.
const U = { on: 'user' }, T = { on: 'target' };
const ic = (at, kind, o = {}) => ({ at, icons: { kind, ...o } });
const toFoe = (style, rgb, o = {}) => ({ volleyFx: { style, n: 1, dur: 0.3, rgb, scale: 1, spread: 0, ...o } });
const fromFoe = (style, rgb, o = {}) => ({ volleyFx: { style, n: 1, dur: 0.3, rgb, scale: 1, spread: 0, back: true, ...o } });
// Exchanges: one orb from each side, crossing over.
const swap = rgb => [{ at: 0.05, ...toFoe('orb', rgb) }, { at: 0.05, ...fromFoe('orb', rgb) }, { at: 0.36, rings: { colors: [W, `rgb(${rgb.join(',')})`], r: 26 } }];
const takes = rgb => [{ at: 0.05, ...fromFoe('orb', rgb) }, { at: 0.36, rings: { colors: [W, `rgb(${rgb.join(',')})`], r: 26 }, where: 'user' }];
const wall = (colors, o = {}) => [{ at: 0.08, wall: { colors, life: 0.9, ...o } }];
const guard = (colors, o = {}) => [{ at: 0.02, wall: { colors, guard: true, ...o } }];
const powder = (colors, kind, o = {}) => [{ at: 0.05, breath: { colors, dur: 0.3, spread: 0.25, size: [2, 3], rate: 90, ...o } }, { at: 0.35, burst: { colors, n: 18, up: o.up ?? 30 } }, ...(kind ? [ic(0.4, kind)] : [])];
// Sound: arcs of sound thrown at the foe (a growl, a screech, a metallic grind, a noble roar).
const sound = (style, rgb, n = 3) => [{ at: 0.03, volleyFx: { style, n, gap: 0.07, dur: 0.25, rgb, scale: 1.2, spread: 6 } }];
const STATUS_LOOKS = {
  acupressure: [ic(0.1, 'sparkle', { ...U, n: 4, stagger: 0.07, life: 0.5 })],
  amnesia: [ic(0.1, 'question', { ...U, n: 3, stagger: 0.12 })],
  aquaRing: [{ at: 0.05, vortex: { life: 0.9, ...FUNNEL.water, r0: 20, r: 30, bands: 3 }, where: 'user' }],
  aromatherapy: [{ at: 0.05, fling: { r: 60, n: 18, colors: ['#ffd0e8', '#ffffff', '#9fffc8'] }, where: 'user' }, ic(0.1, 'sparkle', { ...U, n: 2, color: '#ffd0ec' })],
  attract: [{ at: 0.05, trail: { kind: 'heart', n: 4, travel: 0.2 } }, ic(0.3, 'heart', { ...T, n: 2, stagger: 0.06 })],
  auroraVeil: [{ at: 0.05, aurora: { life: 0.9 } }],
  autotomize: [{ at: 0.05, fx: 'metal', where: 'user' }, { at: 0.08, burst: { colors: ['#dfe7f2', '#8f9db2', '#3a4250'], n: 14, up: 20 }, where: 'user' }],
  babyDollEyes: [ic(0.05, 'sparkle', { ...U, n: 2, life: 0.5 }), ic(0.25, 'down', { ...T })],
  banefulBunker: [{ at: 0.02, dome: { r: 30, rgb: [110, 40, 130], life: 0.5 }, where: 'user' }, { at: 0.04, spikes: { n: 8, style: 'dark', ring: true, life: 0.5 }, where: 'user' }, { at: 0.05, fx: 'sludge', where: 'user' }],
  barrier: wall(['#4a1a4a', '#ffb0e0', W], { hex: true }),
  batonPass: [ic(0.05, 'baton', { ...U, life: 0.7 }), { at: 0.15, afterimage: { n: 2, color: '#ff8ad0' } }],
  bellyDrum: [...[0, 0.1, 0.2].map(at => ({ at, rings: { colors: [W, '#ffd0b0', '#c8402c'], r: 34 }, where: 'user' })), { at: 0.05, burst: { colors: ['#ff6a5a', '#c8202a'], n: 8, up: 40 }, where: 'user' }],
  block: [{ at: 0.1, wall: { on: 'target', shape: 'x', colors: ['#5a0a0a', '#ff4a3a', W], life: 0.8 } }],
  captivate: [ic(0.2, 'heart', { ...T, n: 2, stagger: 0.06 })],
  charm: [ic(0.05, 'sparkle', { ...U, life: 0.4 }), ic(0.2, 'down', { ...T, color: '#ff8ac0' })],
  chillyReception: [ic(0.02, 'sweat', { ...U, life: 0.6 }), { at: 0.25, fx: 'ice', where: 'user' }, { at: 0.3, rings: { colors: [W, '#bfe8ff'], r: 70 }, where: 'user' }],
  coil: [{ at: 0.05, coil: { ...U, colors: ['#2a0a2a', '#c060d0', '#f0c0ff'], n: 2, life: 0.5 } }],
  confide: [ic(0.15, 'whisper', { ...T, life: 0.8 })],
  confuseRay: [{ at: 0.05, beam: { colors: ['#6a3a8a', '#e0c8ff', W], width: 5, life: 0.3 } }, ic(0.3, 'swirl', { ...T, color: '#e0c8ff' })],
  corrosiveGas: [{ at: 0.05, fx: 'gas', n: 14, spread: 70, colors: ['#e0ffa0', '#a0c040'], dark: '#4a2a5a', where: 'user' }],
  cosmicPower: [{ at: 0, gather: { colors: [W, '#fff0a0', '#c8b0ff'], radius: 40, rate: 60 } }, ic(0.15, 'star', { ...U, n: 2, color: '#c8b0ff' })],
  cottonGuard: [ic(0.05, 'cotton', { ...U, n: 4, stagger: 0.05, rise: 4 })],
  cottonSpore: powder([W, '#d8d8c8', '#8a8a7a'], 'cotton'),
  defendOrder: [{ at: 0.05, orbit: { colors: ['#f6c21c', '#5a3a10'], until: 0.5, r: 26 } }, { at: 0.05, swarm: { on: 'user', n: 10, color: '#5a3a10', wing: '#f6c21c', life: 0.6 } }],
  defenseCurl: [{ at: 0, anim: 'Rotate' }, { at: 0.05, rings: { colors: ['#a08a60', '#f0e6c8'], r: 34, shrink: true }, where: 'user' }],
  destinyBond: [{ at: 0.05, tether: { rgb: [120, 80, 180], life: 0.6 } }, ic(0.1, 'ghost', { ...U })],
  detect: [ic(0.02, 'sparkle', { ...U, life: 0.35 }), { at: 0.04, glow: { rgb: [255, 200, 150], r: 26 } }],
  disable: [ic(0.2, 'lock', { ...T, life: 0.8 })],
  eerieImpulse: [{ at: 0.05, ...toFoe('bolt', [255, 242, 122], { scale: 0.8 }) }, { at: 0.3, rings: { colors: ['#fff27a', '#6a5aa8'], r: 30 }, fx: 'sparks', n: 10 }],
  electrify: [{ at: 0.15, fx: 'sparks', n: 18 }, ic(0.2, 'exclaim', { ...T, color: '#fff27a' })],
  encore: [ic(0.05, 'clap', { ...U, life: 0.6, bob: 2 }), ic(0.25, 'note', { ...T })],
  endure: [ic(0.05, 'sweat', { ...U, life: 0.6 }), { at: 0.08, glow: { rgb: [255, 130, 60], r: 26, life: 0.25 } }, { at: 0.3, glow: { rgb: [255, 130, 60], r: 26, life: 0.25 } }],
  entrainment: [{ at: 0, anim: 'Rotate' }, { at: 0.05, trail: { kind: 'note', n: 4, color: '#ffe066', travel: 0.2 } }, ic(0.3, 'note', { ...T, n: 2, bob: 3 })],
  fairyLock: [ic(0.1, 'lock', { ...U, color: '#ff9ad0' }), { at: 0.15, rings: { colors: [W, '#ffb0d8'], r: 100 }, where: 'user' }],
  fakeTears: [ic(0.05, 'tear', { ...U, n: 2, rise: -10 })],
  featherDance: [{ at: 0, anim: 'Rotate' }, { at: 0.15, fx: 'feathers', n: 14 }, ic(0.2, 'feather', { ...T, n: 2, rise: -12 })],
  flatter: [ic(0.1, 'sparkle', { ...T }), ic(0.2, 'swirl', { ...T })],
  foresight: [ic(0.1, 'eye', { ...T, color: '#3a8ae8' })],
  odorSleuth: [{ at: 0.1, siphon: { from: 'target', n: 10, colors: [W, '#e8e0d0', '#a89a80'] } }],
  forestsCurse: [{ at: 0.15, spikes: { n: 6, style: 'vine', ring: true, life: 0.6 }, glow: { at: 'spot', rgb: [98, 185, 71], r: 30, life: 0.4 } }],
  gastroAcid: [{ at: 0.05, volleyFx: { style: 'drop', n: 2, dur: 0.3, rgb: [170, 230, 90], spread: 6 } }, { at: 0.35, fx: 'sludge', n: 10 }, ic(0.4, 'bubble', { ...T, n: 2, color: '#a0e050' })],
  geomancyAtk: [{ at: 0.05, burst: { colors: ['#ff7ad0', '#9fffe0', '#fff27a', '#a060ff'], n: 30, up: 160 }, where: 'user' }],
  glare: [ic(0.02, 'eye', { ...U, color: '#ffd04a', scale: 2, life: 0.5 }), { at: 0.1, beam: { colors: ['#8a6a00', '#ffe066', W], width: 3, life: 0.25 } }],
  grassWhistle: [{ at: 0.05, trail: { kind: 'note', n: 5, color: '#9fe86a', travel: 0.3 } }, ic(0.35, 'zzz', { ...T })],
  gravity: [ic(0.05, 'arrowDown', { ...U, n: 4, rise: -14, stagger: 0.05 }), { at: 0.1, rings: { colors: ['#c8a0ff', '#4a2a6a'], r: 70, shrink: true }, where: 'user' }],
  growl: sound('soundArc', [240, 240, 216]),
  growth: [ic(0.05, 'leaf', { ...U, n: 4, stagger: 0.06, rise: 18 })],
  grudge: [{ at: 0.05, fx: 'wisps', n: 12, where: 'user' }, ic(0.1, 'ghost', { ...U, color: '#b08aff' })],
  guardSplit: swap([255, 180, 106]), guardSwap: swap([255, 180, 106]), heartSwap: swap([255, 138, 208]), powerSplit: swap([255, 122, 90]), powerSwap: swap([255, 122, 90]),
  speedSwap: swap([159, 232, 255]), skillSwap: swap([255, 224, 102]), trick: swap([200, 154, 88]), switcheroo: swap([200, 154, 88]),
  psychUp: takes([255, 138, 208]), rolePlay: takes([255, 224, 102]),
  psychoShift: [{ at: 0.05, ...toFoe('orb', [200, 160, 255]) }],
  powerTrick: [{ at: 0.05, orbit: { colors: [W, '#ff7a5a', '#ffb46a'], until: 0.45, r: 22 } }],
  harden: [{ at: 0.05, fx: 'metal', where: 'user' }, { at: 0.08, glow: { rgb: [230, 230, 240], r: 28 } }],
  haze: [{ at: 0.05, fx: 'gas', n: 22, spread: 110, colors: ['#c8ccd8', '#9aa0b0'], dark: '#4a4a5a', where: 'user' }],
  healBell: [ic(0.05, 'bell', { ...U, life: 0.8, bob: 3 }), { at: 0.15, rings: { colors: [W, '#ffe680'], r: 50 }, where: 'user' }, { at: 0.3, rings: { colors: ['#fff6b0'], r: 70 }, where: 'user' }],
  honeClaws: [{ at: 0.05, slash: { colors: [W, '#c8a0ff'], n: 2, radius: 16 }, where: 'user' }, ic(0.1, 'sparkle', { ...U, n: 2, life: 0.4 })],
  howl: [{ at: 0.02, anim: 'Roar' }, { at: 0.05, rings: { colors: [W, '#f0f0d8'], r: 44 }, where: 'user' }, ic(0.1, 'up', { ...U })],
  hypnosis: [{ at: 0.05, trail: { kind: 'swirl', n: 4, color: '#ffb0e0', travel: 0.25 } }, ic(0.35, 'zzz', { ...T })],
  imprison: [ic(0.1, 'lock', { ...T }), ic(0.1, 'lock', { ...U })],
  ingrain: [{ at: 0.05, spikes: { n: 6, style: 'vine', ring: true, life: 0.9 }, where: 'user' }],
  kingsShield: guard(['#3a2408', '#ffd04a', W], { shape: 'shield' }),
  laserFocus: [ic(0.1, 'reticle', { ...T, life: 0.8 })],
  leechSeed: [{ at: 0.05, toss: { n: 3, style: 'seed', rgb: [200, 160, 80], spread: 10, scale: 1 } }, { at: 0.35, spikes: { n: 3, style: 'vine', spread: 10, life: 0.6 } }],
  leer: [ic(0.02, 'eye', { ...U, life: 0.5 }), { at: 0.08, beam: { colors: ['#6a1a1a', '#ff7a7a', W], width: 2, life: 0.2 } }],
  lightScreen: wall(['#5a4a08', '#ffe680', W]), reflect: wall(['#5a2a08', '#ffb46a', W]),
  lovelyKiss: [{ at: 0.05, trail: { kind: 'kiss', n: 3, travel: 0.2 } }, ic(0.35, 'zzz', { ...T })],
  luckyChant: [ic(0.05, 'clover', { ...U, n: 3, stagger: 0.1 })],
  lunarBlessing: [ic(0.05, 'moon', { ...U, life: 0.9 }), { at: 0.2, burst: { colors: [W, '#fff2b0', '#c8b0ff'], n: 16, up: 120 }, where: 'user' }],
  lunarDance: [{ at: 0, anim: 'Rotate' }, ic(0.05, 'moon', { ...U, life: 0.9 }), ic(0.15, 'sparkle', { ...U, n: 2 })],
  magicCoat: [{ at: 0.05, rings: { colors: [W, '#ff8ad0', '#4a1a4a'], r: 30 }, where: 'user' }, ic(0.08, 'sparkle', { ...U, n: 2, color: '#ffd0ec' })],
  magicPowder: powder([W, '#e0b0ff', '#a060d0']),
  magicRoom: [{ at: 0.1, room: { colors: ['#1a3a5a', '#9fd8ff'] } }],
  wonderRoom: [{ at: 0.1, room: { colors: ['#5a4a08', '#ffe066'] } }],
  trickRoom: [{ at: 0.1, room: { colors: ['#4a1a4a', '#ff8ad0'], grid: true } }],
  meanLook: [{ at: 0.02, glow: { rgb: [106, 58, 138], r: 24 } }, ic(0.25, 'eye', { ...T, n: 2, color: '#6a3a8a' })],
  memento: [{ at: 0.05, fx: 'wisps', n: 16, where: 'user' }, { at: 0.1, ...toFoe('shadow', [90, 70, 110], { scale: 1.2 }) }],
  metalSound: sound('soundJag', [200, 208, 224]),
  metronome: [ic(0.02, 'finger', { ...U, life: 0.6, bob: 3 }), { at: 0.3, burst: { colors: ['#ff7ad0', '#60e0ff', '#fff27a', '#9fe86a'], n: 20, up: 120 }, where: 'user' }],
  mimic: [{ at: 0.05, ...fromFoe('shade', [255, 255, 255], { scale: 1.2 }) }],
  sketch: [{ at: 0.05, siphon: { from: 'target', n: 12, colors: ['#ff7ad0', '#60e0ff', '#fff27a'] } }],
  milkDrink: [ic(0.05, 'milk', { ...U, life: 0.7 })], softBoiled: [ic(0.05, 'egg', { ...U, life: 0.7 })],
  mist: [{ at: 0.05, fx: 'gas', n: 16, spread: 40, colors: ['#e8f0f8', '#b8c8d8'], dark: '#5a6a7a', where: 'user' }],
  moonlight: [ic(0.02, 'moon', { ...U, life: 0.8 })], morningSun: [ic(0.02, 'sun', { ...U, life: 0.8 })], synthesis: [ic(0.02, 'sun', { ...U, life: 0.7, color: '#c8ff8a' })],
  nobleRoar: [{ at: 0.02, anim: 'Roar' }, ...sound('soundArc', [255, 224, 102])],
  obstruct: guard(['#140c1c', '#6a3a8a', '#c8a0ff'], { shape: 'x' }),
  octolock: [{ at: 0.2, coil: { ...T, colors: ['#3a0a0a', '#c8402c', '#ffb0a0'], n: 2, life: 0.6, dots: '#ffd0c0' } }],
  partingShot: [ic(0.02, 'anger', { ...U, life: 0.5 }), ic(0.15, 'anger', { ...T }), { at: 0.25, afterimage: { n: 3, color: '#7a5a9a' } }],
  perishSong: [ic(0.05, 'note', { ...U, n: 4, color: '#8a6aaa', stagger: 0.1 }), ic(0.3, 'skull', { ...T })],
  playNice: [ic(0.2, 'hand', { ...T, bob: 2 }), ic(0.25, 'sparkle', { ...T })],
  poisonGas: [{ at: 0.05, breath: { colors: ['#e0a0f0', '#a040a0', '#5a1f5a'], dur: 0.3, spread: 0.25, rate: 70 } }, { at: 0.35, fx: 'gas', n: 10, colors: ['#e0a0f0', '#a040a0'], dark: '#3a0a3a' }],
  poisonPowder: powder(['#f0c0ff', '#c060d0', '#7a2a8a'], null, { up: 10 }),
  stunSpore: [...powder(['#fff6b0', '#f0d040', '#b89a10']), { at: 0.38, fx: 'sparks', n: 8 }], sleepPowder: powder([W, '#d8ffb0', '#7ac050'], 'zzz'), spore: powder([W, '#f0e0c0', '#c8a070'], 'zzz'),
  purify: [ic(0.1, 'sparkle', { ...T, n: 3, rise: -12, color: '#ffd0ec' })], refresh: [ic(0.1, 'tear', { ...U, n: 3, rise: -12, color: '#9fd8ff' })],
  quickGuard: guard(['#5a2a08', '#ff9a5a', W], { hex: false }),
  rest: [ic(0.1, 'zzz', { ...U, life: 1 })], sleepTalk: [ic(0.05, 'zzz', { ...U })],
  safeguard: [{ at: 0.05, aurora: { life: 0.8, colors: ['#9fffc8', '#c8ffe0', '#62d08a'] } }],
  scaryFace: [{ at: 0.05, face: { ...T, life: 0.35, eye: '#ffe066' } }],
  screech: [{ at: 0.02, anim: 'Roar' }, ...sound('soundJag', [232, 216, 255], 4)],
  shiftGear: [ic(0.02, 'gear', { ...U, n: 2, life: 0.8 })],
  shoreUp: [{ at: 0.02, gather: { colors: ['#fff0c8', '#d8b070', '#8a6630'], radius: 40, rate: 70 } }, { at: 0.3, fx: 'dust', n: 10, where: 'user' }],
  silkTrap: [{ at: 0.05, web: { ...U, colors: ['#3a3a4a', '#ffffff'], r: 30, life: 0.6, layer: 'ground' } }],
  simpleBeam: [{ at: 0.05, beam: { colors: ['#a8a878', '#f0f0d8', W], width: 5, life: 0.3 } }, { at: 0.3, rings: { colors: [W, '#f0f0d8'], r: 30 } }],
  sing: [{ at: 0.05, trail: { kind: 'note', n: 6, color: '#ffd0ec', travel: 0.3 } }, ic(0.4, 'zzz', { ...T })],
  spicyExtract: [{ at: 0.15, burst: { colors: ['#ffd070', '#ff5a2a', '#a0180a'], n: 24, up: 90 } }, ic(0.15, 'chili', { ...T })],
  spikyShield: [{ at: 0.02, dome: { r: 30, rgb: [120, 200, 80], life: 0.5 }, where: 'user' }, { at: 0.04, spikes: { n: 8, style: 'vine', ring: true, life: 0.5 }, where: 'user' }],
  spite: [{ at: 0.15, fx: 'wisps', n: 12 }, ic(0.2, 'anger', { ...T, color: '#b08aff' })],
  stickyWeb: [{ at: 0.3, web: { on: 'ground', colors: ['#3a3a4a', '#ffffff'], r: 30, life: 1, layer: 'ground' } }],
  stockpile: [{ at: 0.05, orb: { style: 'orb', life: 0.35, rgb: [240, 200, 220], scale: 1 } }, { at: 0.1, rings: { colors: [W, '#f0e0d0'], r: 26 }, where: 'user' }],
  strengthSap: [{ at: 0.1, siphon: { from: 'target', n: 16, colors: [W, '#c8ff8a', '#3f9a3a'] } }],
  stringShot: [{ at: 0.05, tether: { rgb: [240, 240, 240], life: 0.4 } }, { at: 0.25, web: { ...T, colors: ['#3a3a4a', '#ffffff'], r: 18, life: 0.5 } }],
  toxicThread: [{ at: 0.05, tether: { rgb: [190, 90, 210], life: 0.4 } }, { at: 0.25, web: { ...T, colors: ['#2a0a2a', '#c060d0'], r: 18, life: 0.5 } }],
  stuffCheeks: [ic(0.02, 'berry', { ...U, life: 0.6 }), { at: 0.3, rings: { colors: [W, '#ffb0a0'], r: 30 }, where: 'user' }],
  substitute: [{ at: 0.05, burst: { colors: [W, '#e8c878', '#8a6a30'], n: 14, up: 70 }, where: 'user' }, ic(0.08, 'doll', { ...U, scale: 2, life: 0.7 })],
  supersonic: [{ at: 0.05, trail: { kind: 'swirl', n: 4, color: '#f0f0d8', travel: 0.2 } }, ic(0.3, 'swirl', { ...T })],
  swagger: [ic(0.1, 'anger', { ...T }), ic(0.2, 'swirl', { ...T })], torment: [ic(0.1, 'anger', { ...T, n: 2, stagger: 0.12 })],
  swallow: [{ at: 0.02, gather: { colors: [W, '#ffe0f0', '#f0c0d8'], radius: 30, rate: 50 } }, { at: 0.3, rings: { colors: [W, '#9fffc8'], r: 30 }, where: 'user' }],
  sweetKiss: [ic(0.1, 'kiss', { ...T }), ic(0.25, 'swirl', { ...T })],
  tailWhip: [{ at: 0, anim: 'Rotate' }, { at: 0.05, fx: 'wind', n: 8, colors: ['#ffffff', '#f0f0d8'], where: 'user' }, ic(0.2, 'down', { ...T, color: '#6ab0ff' })],
  taunt: [ic(0.05, 'anger', { ...T, scale: 2 })],
  tearfulLook: [ic(0.05, 'tear', { ...U, n: 2, rise: -10, life: 0.9 })],
  teeterDance: [{ at: 0, anim: 'Rotate' }, ic(0.1, 'swirl', { ...U }), ic(0.25, 'swirl', { ...T })],
  telekinesis: [{ at: 0.1, rings: { colors: [W, '#ff8ad0'], r: 24 } }, ic(0.15, 'up', { ...T, color: '#ff8ad0' })],
  tickle: [ic(0.1, 'laugh', { ...T, n: 2, stagger: 0.1 })],
  topsyTurvy: [ic(0.1, 'flip', { ...T })],
  transform: [{ at: 0.05, afterimage: { n: 1, color: '#ffffff' } }, { at: 0.08, rings: { colors: [W, '#e0c8ff'], r: 34 }, where: 'user' }, ic(0.1, 'sparkle', { ...U, n: 2 })],
  trickOrTreat: [ic(0.15, 'ghost', { ...T, n: 2 })],
  venomDrench: [{ at: 0.05, volleyFx: { style: 'drop', n: 3, dur: 0.3, rgb: [180, 70, 200], spread: 10 } }, { at: 0.35, fx: 'sludge', n: 14, mark: 'energy', markRgb: [140, 50, 160], markSize: 24 }],
  willOWisp: [{ at: 0.05, volleyFx: { style: 'spiritFlame', n: 3, dur: 0.35, rgb: [110, 150, 255], spread: 10 } }],
  withdraw: [{ at: 0.05, dome: { r: 22, rgb: [160, 200, 255], life: 0.5 }, where: 'user' }],
  workUp: [{ at: 0.05, rings: { colors: [W, '#ff9a5a'], r: 32 }, where: 'user' }, ic(0.08, 'up', { ...U })],
  worrySeed: [{ at: 0.05, toss: { n: 1, style: 'seed', rgb: [200, 160, 80], spread: 4, scale: 1.2 } }, ic(0.35, 'question', { ...T })],
  yawn: [ic(0.05, 'zzz', { ...U, life: 0.6 }), ic(0.3, 'zzz', { ...T })],
  tailGlow: [{ at: 0.05, glow: { rgb: [255, 240, 120], r: 30 } }, ic(0.1, 'sparkle', { ...U, n: 2, color: '#fff27a' })],
};
for (const [id, fx] of Object.entries(STATUS_LOOKS)) look(id, { fx });

// Blades of air and water drawn as crescents (not ice crystals); Hidden Power as orbs of its type.
for (const id of ['airSlash', 'airCutter', 'aquaCutter', 'psychoCut']) if (MOVE_ANIMS[id]?.seq) restyle(id, 'crystal', 'gustCrescent');
for (const id of ['hiddenPowerElectric', 'hiddenPowerGround', 'hiddenPowerGrass', 'hiddenPowerRock', 'hiddenPowerIce']) if (MOVE_ANIMS[id]?.seq) restyle(id, 'crystal', 'orb');
// Fling: it throws its held item.
KEEP_FLIGHT.add('fling');
MOVE_ANIMS.fling = thrown('bag', [200, 154, 88], { fx: 'dust', n: 8 }, { scale: 1 });
// Mystical Fire: a magical flame breathed at the foe.
look('mysticalFire', { windup: [{ at: 0.05, breath: { colors: [W, '#ffb0e0', '#ff5a8a'], dur: 0.3, spread: 0.28 } }] });
// Explosion, Self-Destruct, Misty Explosion: a blast with a ring of smoke and flying debris (no flash or shake added).
addSteps('explosion', [{ at: 0.35, fx: 'gas', n: 16, spread: 50, colors: ['#8a8070', '#5a5048'], dark: '#2a2420', where: 'user' }, { at: 0.36, fx: 'debris', n: 20, where: 'user' }]);
for (const [id, c] of [['selfDestruct', ['#8a8070', '#5a5048']], ['mistyExplosion', ['#ffe0f0', '#ffb0d8']]]) look(id, { windup: [...(MOVE_ANIMS[id]?.windup ?? []), { at: 0.22, fx: 'gas', n: 14, spread: 46, colors: c, dark: '#2a2420', where: 'user' }, { at: 0.22, fx: 'debris', n: 16, where: 'user' }] });
// Water Spout: water erupts from the user and comes down on the foe.
{
  const r = MOVE_ANIMS.waterSpout, hitAt = r.seq.steps.find(st => st.hit).at;
  // A jet of water bursts up from above the user's head, then comes down on the foe as a heavy rain of water.
  look('waterSpout', { seq: { ...r.seq, steps: [...r.seq.steps.map(({ pillar, ...st }) => st), { at: 0.05, geyser: { h: 160, w: 7, life: 0.45 }, where: 'user' },
    { at: hitAt - 0.3, meteors: { n: 12, style: 'drop', spread: 30, dur: 0.26, stagger: 0.004, rgb: [90, 160, 255], scale: 1.6, splash: true } }] } });
}

// Projectiles that were already their own recipes: the same throw, timing and hit, drawn as what is thrown, with the
// landing of the move (added at the hit, so it plays where the shot lands). The scale stays: it sets the hitbox.
const reskin = (id, missile, land) => {
  const r = MOVE_ANIMS[id], hitAt = r.seq.steps.filter(st => st.hit).at(-1).at;
  look(id, { seq: { ...r.seq, steps: [...r.seq.steps.map(st => (st.missile ? { ...st, missile: { ...st.missile, ...missile } } : st)), ...(land ? [{ at: hitAt, ...land }] : [])] } });
};
// Apple Acid: a glob of acid from tart apples, fizzing on the foe.
reskin('appleAcid', { style: 'acidGlob', rgb: [168, 224, 80] }, { fx: 'sludge', n: 8 });
// Matcha Gotcha: a splash of hot matcha, and the drain back into the user.
reskin('matchaGotcha', { style: 'drop', rgb: [120, 200, 90] }, { fx: 'splash', siphon: { n: 12 } });
// Ivy Cudgel: Ogerpon's club thrown, vines springing up where it lands.
reskin('ivyCudgel', { style: 'club', rgb: [138, 90, 42] }, { spikes: { n: 4, style: 'vine', spread: 16 } });
// Spirit Shackle: an arrow that pins the foe's shadow with stakes.
reskin('spiritShackle', { style: 'spiritArrow', rgb: [200, 170, 240] }, { spikes: { n: 3, style: 'dark', spread: 10 }, fx: 'wisps', n: 10 });
// Poltergeist: the foe's own held item hurled at it by the ghost, wisps and ghosts as it strikes.
reskin('poltergeist', { style: 'bag', rgb: [200, 154, 88] }, { fx: 'wisps', n: 12, icons: { kind: 'ghost', n: 2 } });


// ── pixelfx (patch-gg/pixelfx, MIT; src/vendor/pixelfx, pixel-fx.js): hand-made pixel effects where one fits a move
// better than the look above. Visual only: they play on the move's own clock (`skip` lines an effect's own key moment
// up with the move's hit), never pause or shake, and each fades out after `life`. ──
const PFXP = {
  wind: ['#1a2a3a', '#2a3e54', '#3e5874', '#5a7a98', '#7e9cb8', '#a6c2da', '#cfe2f0', '#ffffff'],
  dragon: ['#120a2a', '#24145a', '#3a2490', '#5a3ac8', '#8a6aff', '#b8a0ff', '#e0d4ff', '#ffffff'],
  sand: ['#2a1a0a', '#4a3010', '#6e4a1c', '#9a6a2c', '#c89a50', '#e0c080', '#f4e0b0', '#fff8e0'],
  spring: ['#3a0a2a', '#6a1a4a', '#a03070', '#d05a98', '#f08ac0', '#ffb8d8', '#ffe0f0', '#ffffff'],
  lava: ['#2a0806', '#5a1206', '#8a1f0a', '#c43a10', '#f2561d', '#ff8a2a', '#ffc23d', '#ffe26b', '#fff3a6'],
  blue: ['#0a1040', '#14207a', '#1e3ab8', '#2a62e8', '#4a9aff', '#8ac8ff', '#c8e8ff', '#e8f6ff', '#ffffff'],
  volt: ['#1a1206', '#4a3208', '#8a6010', '#c89418', '#f0c830', '#fff27a', '#fffbd0', '#ffffff'],
  voltSparks: ['#ffffff', '#fff8c0', '#ffe866', '#e0b000'],
  steel: ['#14161e', '#262a36', '#3e4454', '#5e6678', '#8a93a6', '#b8c0d0', '#e2e7f0', '#ffffff'],
  white: ['#16161e', '#30303c', '#56566a', '#8a8a9e', '#bcbccc', '#e2e2ea', '#f6f6fa', '#ffffff'],
  bug: ['#14200a', '#253a10', '#3c5a18', '#5e8424', '#88b032', '#b6d860', '#e2f4a8', '#ffffff'],
  pink: ['#2a0a22', '#5e1238', '#a01f4e', '#e0386a', '#ff86a6', '#ffd2dd', '#ffffff'],
  mist: ['#2a0a2a', '#4a1a5a', '#7a3a9a', '#b06ad0', '#e0a0f0', '#ffd8ff', '#ffffff'],
};
const fx = (id, o = {}) => ({ pfx: { id, ...o } });
const without = (steps, ...keys) => steps.map(st => { const o = { ...st }; for (const k of keys) delete o[k]; return o; });
const R = MOVE_ANIMS;
// Funnels that engulf the foe: Fire Spin's fire tornado, Magma Storm's lava one, Hurricane's whirlwind, Bleakwind Storm's
// and Blizzard's snow vortex, Leaf Tornado's leaves spiralling round it.
R.fireSpin = { ...R.fireSpin, land: [...without(R.fireSpin.land, 'fireSwirl'), { at: 0, ...fx('fireTornado', { on: 'target', life: 0.9, opts: { height: 64 } }) }] };
R.leafTornado = { ...R.leafTornado, land: [...without(R.leafTornado.land, 'vortex'), { at: 0, ...fx('leafStorm', { on: 'target', life: 0.9 }) }] };
for (const [id, pid, o] of [['hurricane', 'tornado', { palette: PFXP.wind, opts: { height: 112, dust: ['#2a2a34', '#4a4a5a', '#76768a', '#a0a0b4', '#cbcbd8'] } }],
  ['magmaStorm', 'fireTornado', { palette: PFXP.lava, opts: { height: 90 } }], ['bleakwindStorm', 'blizzardVortex', { opts: { height: 90 } }]]) {
  R[id] = { ...R[id], seq: { ...R[id].seq, steps: R[id].seq.steps.map(st => (st.vortex ? { at: st.at, ...fx(pid, { on: 'spot', life: st.vortex.life, ...o }) } : st)) } };
}
R.blizzardAtk = { ...R.blizzardAtk, seq: { ...R.blizzardAtk.seq, steps: [...R.blizzardAtk.seq.steps.map(st => (st.gale ? { ...st, gale: { ...st.gale, swirlAt: 9 } } : st)), { at: 0.44, ...fx('blizzardVortex', { on: 'spot', life: 0.55, opts: { height: 70 } }) }] } };
// Twisters whipped up beside the user that tear across the area at the foe.
for (const [id, palette] of [['twister', PFXP.dragon], ['sandsearStorm', PFXP.sand], ['springtideStorm', PFXP.spring]]) {
  R[id] = { ...R[id], windup: [...without(R[id].windup ?? [], 'vortex').filter(st => Object.keys(st).some(k => k !== 'at' && k !== 'where')), { at: 0.02, ...fx('tornado', { on: 'user', lead: 22, toward: 130, life: 0.6, palette, opts: { height: 84 } }) }] };
}
// Wildbolt Storm: a thundercloud over the user and a thunderclap of forked bolts round it as the storm breaks (yellow).
R.wildboltStorm = { ...R.wildboltStorm, windup: [
  { at: 0, ...fx('stormCloud', { on: 'user', life: 0.8, palette: PFXP.volt }) },
  // (started just past its opening flash, so the user is never lost in it)
  { at: 0.2, ...fx('thunderclap', { on: 'user', skip: 0.22, life: 0.7, light: 0.3, palette: PFXP.volt, opts: { sparks: PFXP.voltSparks, reach: 95 } }) },
  { at: 0.22, lightning: { n: 1, width: 5, branches: 6 } },
] };
// Water Pledge: a geyser bursts up under the foe (its eruption on the hit). Fusion Flare and Fire Pledge: a pillar of fire.
R.waterPledge = { ...R.waterPledge, land: [...without(R.waterPledge.land, 'geyser'), { at: 0, ...fx('geyser', { on: 'target', skip: 1.08, life: 0.9, opts: { height: 90 } }) }] };
R.fusionFlare = { ...R.fusionFlare, land: [...without(R.fusionFlare.land, 'blaze'), { at: 0, ...fx('flamePillar', { on: 'target', skip: 0.5, life: 0.9, opts: { height: 120 } }) }] };
R.firePledge = { ...R.firePledge, land: [...without(R.firePledge.land, 'blaze'), { at: 0, ...fx('flamePillar', { on: 'target', skip: 0.5, life: 0.8, opts: { height: 84 } }) }] };
// Glaciate: frost spirals in and a wave of ice crystals blooms round the user as the blow goes out. Powder Snow: a cold
// pop of snowflakes. Frost Breath: a cone of icy wind from the mouth.
R.glaciate = { ...R.glaciate, windup: [{ at: 0.04, ...fx('frostNova', { on: 'user', skip: 0.36, life: 1, opts: { reach: 86 } }) }] };
R.powderSnow = { ...R.powderSnow, windup: [{ at: 0.06, ...fx('snowflakeBurst', { on: 'user', life: 1 }) }] };
R.frostBreath = { ...R.frostBreath, windup: [{ at: 0.02, ...fx('frostBreath', { on: 'user', z: 'mouth', angle: 'aim', life: 0.45 }) }] };
// Acid Spray: the acid bursts and eats a smoking pit into the ground where it lands.
R.acidSpray = { ...R.acidSpray, land: [{ at: 0, ...fx('acidSplash', { skip: 0.28, life: 0.9 }) }] };
// Grass Knot: roots burst up round the foe's legs and cinch.
R.grassKnot = { ...R.grassKnot, seq: { ...R.grassKnot.seq, steps: [...R.grassKnot.seq.steps, { at: 0.1, ...fx('rootSnare', { on: 'spot', back: true, life: 0.9 }) }] } };
// Explosion, Self-Destruct: a ground blast with fire and a smoke column. Misty Explosion: a pink burst of mist energy.
R.explosion = { ...R.explosion, seq: { ...R.explosion.seq, steps: [...without(R.explosion.seq.steps.filter(st => !(st.fx === 'gas' || (st.fx === 'debris' && st.at === 0.36))), 'x'), { at: 0.34, ...fx('smallExplosion', { on: 'user', pin: true, skip: 0.08, life: 1.1, light: 0.15 }) }] } };
// (a moment before the blast, which knocks the user out: past its white flash, with little glow)
R.selfDestruct = { ...R.selfDestruct, windup: [{ at: 0.2, ...fx('smallExplosion', { on: 'user', pin: true, skip: 0.08, life: 1, light: 0.15, opts: { size: 0.8 } }) }] };
R.mistyExplosion = { ...R.mistyExplosion, windup: [{ at: 0.2, ...fx('plasmaExplosion', { on: 'user', pin: true, life: 1, palette: PFXP.mist, opts: { accent: ['#2a0a2a', '#6a1a6a', '#c060c0', '#ffb0f0', '#fff0ff'] } }) }] };
// Gigaton Hammer: the slam of a hammer — a dome of force, a dent with cracks, rocks thrown up — as its hammer lands.
R.gigatonHammer = { ...R.gigatonHammer, seq: { ...R.gigatonHammer.seq, steps: [...R.gigatonHammer.seq.steps.filter(st => !(st.at === 0.6 && st.fx === 'debris')), { at: 0.6, ...fx('hammerSmash', { on: 'spot', center: 64, skip: 0.23, life: 1, palette: PFXP.steel }) }] } };
// Contact moves: claw marks raking the foe, an X of two slashes, a heavy landing, an electric zap at the contact.
const onHit = (id, step) => { R[id] = { ...R[id], impact: [...(R[id]?.impact ?? []), step] }; };
onHit('crushClaw', { at: 0, ...fx('clawSwipe', { on: 'target', center: 24, flip: 'aim', life: 0.7, palette: PFXP.white, opts: { sparks: ['#ffffff', '#f0f0f4', '#bcbccc', '#6a6a7a'] } }) });
onHit('furySwipes', { at: 0, ...fx('clawSwipe', { on: 'target', center: 24, flip: 'aim', life: 0.6, palette: PFXP.white, opts: { sparks: ['#ffffff', '#f0f0f4', '#bcbccc', '#6a6a7a'] } }) });
onHit('xScissor', { at: 0, ...fx('doubleSlash', { on: 'target', center: 18, flip: 'aim', life: 0.6, palette: PFXP.bug }) });
for (const id of ['heavySlam', 'heatCrash', 'bodyPress']) onHit(id, { at: 0, ...fx('heavyLanding', { on: 'target', life: 1 }) });
for (const id of ['spark', 'zingZap', 'thunderPunch', 'thunderFang']) onHit(id, { at: 0, ...fx('zapHit', { on: 'target', z: 'body', flip: 'aim', life: 0.6, palette: PFXP.volt }) });
onHit('fakeOut', { at: 0.05, ...fx('stunned', { on: 'target', life: 0.8 }) });
// Status moves: what happens to the foe, as pixelfx's status loops (only when the move works, like the icons they
// replace): smitten, confused, asleep, enraged, slowed; and the user's own heals and shields.
const result = (ids, pid, o = {}, dropIcons = []) => {
  for (const id of ids) {
    if (!R[id]?.fx) continue;
    const fxs = R[id].fx.filter(st => !(st.icons && dropIcons.includes(st.icons.kind) && (st.icons.on ?? 'target') === (o.on ?? 'target')));
    const at = Math.max(0, ...fxs.filter(st => st.icons || st.trail).map(st => st.at ?? 0));
    R[id] = { ...R[id], fx: [...fxs, { at, ...fx(pid, { on: 'target', life: 1.2, ...o }) }] };
  }
};
result(['attract', 'captivate'], 'charmed', {}, ['heart']);
result(['confuseRay', 'supersonic', 'swagger', 'teeterDance', 'sweetKiss', 'flatter'], 'confused', {}, ['swirl']);
result(['sing', 'hypnosis', 'lovelyKiss', 'grassWhistle', 'sleepPowder', 'yawn'], 'sleep', {}, ['zzz']);
result(['rest'], 'sleep', { on: 'user' }, ['zzz']);
result(['taunt', 'torment'], 'rage', { life: 1 }, ['anger']);
result(['poisonGas'], 'poisonCloud', { life: 1 });
R.toxic = { ...R.toxic, fx: [...(R.toxic?.fx ?? []), { at: 0.3, ...fx('toxicPuddle', { on: 'target', life: 1 }) }] };
result(['spore'], 'sleep', {}, ['zzz']);
R.featherDance = { ...R.featherDance, fx: [...R.featherDance.fx, { at: 0.15, ...fx('featherBurst', { on: 'target', life: 0.9 }) }] };
const self = (ids, pid, o = {}) => { for (const id of ids) R[id] = { ...R[id], fx: [...(R[id]?.fx ?? []), { at: 0.05, ...fx(pid, { on: 'user', life: 1, ...o }) }] }; };
self(['recover', 'slackOff', 'softBoiled', 'milkDrink'], 'heal', { light: 0.15 });
self(['roost'], 'featherBurst', { life: 0.9 });
self(['synthesis'], 'healingBloom', { skip: 0.6 });
self(['healBell'], 'healAoe', { skip: 0.2, palette: ['#3b1d2a', '#7a3a2c', '#c4652e', '#f0a040', '#ffd25e', '#fff0a0', '#fffbe0', '#ffffff'], opts: { reach: 70 } });
self(['aromatherapy'], 'healAoe', { skip: 0.2, opts: { reach: 70 } });
self(['wish'], 'blessing', { life: 1.1 });
self(['safeguard'], 'divineShield', { life: 0.9, palette: ['#0e2a24', '#14472f', '#1d6e3a', '#2f9a45', '#5cc654', '#a0e46c', '#dcffb4', '#ffffff'] });
self(['magicCoat'], 'divineShield', { life: 0.8, palette: PFXP.pink });

// ── pixelfx, second batch ──
const addTo = (id, key, steps) => { R[id] = { ...R[id], [key]: [...(R[id]?.[key] ?? []), ...steps] }; };
const seqAdd = (id, steps, drop) => { R[id] = { ...R[id], seq: { ...R[id].seq, steps: [...R[id].seq.steps.map(st => (drop ? drop(st) : st)).filter(Boolean), ...steps] } }; };
// Water: Whirlpool is a dark vortex of water under the foe.
seqAdd('whirlpool', [], st => (st.vortex ? { at: st.at, ...fx('whirlpool', { on: 'spot', back: true, life: st.vortex.life }) } : st));
// Fire: Heat Wave's ring of fire racing out over the ground; Will-O-Wisp's blue ghost fire on the foe it burns.
R.heatWave = { ...R.heatWave, windup: [{ at: 0, ...fx('fireRing', { on: 'user', skip: 0.1, life: 1, light: 0.25 }) }] };
addTo('willOWisp', 'fx', [{ at: 0.4, ...fx('spiritFlame', { on: 'target', dx: 24, dy: -4, life: 1 }) }]);
// Electric: Thunder's bolt slams the spot and arcs race along the cracks (started past pixelfx's darkening of the scene);
// Electro Ball is a crackling ball of plasma; Thunder Wave and Nuzzle leave current crawling over the foe; Charge
// gathers a crackling core.
seqAdd('thunderAtk', [{ at: 0.88, ...fx('lightningStrike', { on: 'spot', skip: 0.78, life: 1, light: 0.3 }) }]);
KEEP_FLIGHT.add('electroBall');
R.electroBall = thrown('none', [255, 240, 120], { fx: 'sparks', n: 12 }, { look: { pfx: { id: 'ballLightning', hide: true, palette: PFXP.volt, opts: { sparks: PFXP.voltSparks }, light: 0.3 } } });
addTo('thunderWave', 'fx', [{ at: 0.3, ...fx('electrified', { on: 'target', life: 1, palette: PFXP.volt }) }]);
addTo('nuzzle', 'impact', [{ at: 0, ...fx('electrified', { on: 'target', life: 0.8, palette: PFXP.volt }) }]);
addTo('charge', 'fx', [{ at: 0.05, ...fx('chargeUp', { on: 'user', bodyless: true, skip: 0.6, life: 1, palette: PFXP.volt, light: 0.3 }) }]);
// Ice: Ice Shard fires spears of ice (Icicle Spear keeps its own icicles); Icicle Crash drops an icicle that stabs the spot on the hit.
for (const id of ['iceShard']) R[id] = { ...R[id], seq: { ...R[id].seq, steps: R[id].seq.steps.map(st => (st.missile ? { ...st, missile: { ...st.missile, pfx: { id: 'iceLance', hide: true } } } : st)) } };
seqAdd('icicleCrash', [{ at: 0, ...fx('icicleFall', { on: 'spot', skip: 0.3, life: 1.2 }) }]);
// Ground: the ground jolts and splits round the user (Bulldoze as it goes out; Earthquake as it lands).
addTo('bulldoze', 'windup', [{ at: 0.16, ...fx('quake', { on: 'user', life: 0.8, light: 0.15 }) }]);
addTo('earthquake', 'impact', [{ at: 0, ...fx('quake', { on: 'user', life: 0.8, light: 0.15 }) }]);
// Ghost: a Ghost-type's Curse stamps a skull over the foe; Shadow Sneak's shadow hands grab it from below.
addTo('curse', 'fx', [{ at: 0.1, ...fx('curse', { on: 'target', userType: 'ghost', bodyless: true, skip: 0.3, life: 1.2 }) }]);
addTo('shadowSneak', 'impact', [{ at: 0, ...fx('graspingHands', { on: 'target', back: true, skip: 0.2, life: 0.9 }) }]);
// Teleport: the user squeezes into a line of light and pops away.
addTo('teleport', 'fx', [{ at: 0, ...fx('blinkOut', { on: 'user', bodyless: true, life: 1 }) }]);
// Blades: Sacred Sword's, Leaf Blade's and Night Slash's cut; Low Sweep's sweep at the shins; Rapid Spin and Spin Out
// whirl round the user; Fury Attack's flurry of jabs; Counter's parry.
const blade = (id, palette, o = {}) => addTo(id, 'impact', [{ at: 0, ...fx('swordSlash', { on: 'target', flip: 'aim', center: 22, skip: 0.03, life: 0.6, ...(palette && { palette }), ...o }) }]);
blade('sacredSword');
blade('leafBlade', ['#0e2a10', '#1d5018', '#2f7a2a', '#4aa83a', '#7ad050', '#b8f070', '#e8ffd0', '#ffffff']);
blade('nightSlash', ['#0a0612', '#1a1030', '#2e1a52', '#4a2a7a', '#7a4ab0', '#b08ae0', '#e8d8ff', '#ffffff']);
addTo('lowSweep', 'impact', [{ at: 0, ...fx('spearSweep', { on: 'target', flip: 'aim', center: 30, skip: 0.06, life: 0.7, palette: PFXP.white }) }]);
for (const id of ['rapidSpin', 'spinOut']) addTo(id, 'windup', [{ at: 0.05, ...fx('spinSlash', { on: 'user', life: 0.7, palette: PFXP.steel }) }]);
addTo('furyAttack', 'impact', [{ at: 0, ...fx('daggerFlurry', { on: 'target', flip: 'aim', center: 30, life: 0.8, palette: PFXP.white }) }]);
addTo('counter', 'fx', [{ at: 0, ...fx('parry', { on: 'user', life: 0.9 }) }]);
// Protect: a bubble of light round the user. Agility: after-images streaming behind. Quiver Dance: butterflies. Sunny Day
// and Morning Sun: the sun's corona over the user.
addTo('protect', 'fx', [{ at: 0, ...fx('divineShield', { on: 'user', life: 0.9, palette: ['#0a1a3a', '#122e6a', '#1e4ea0', '#2e78d0', '#5aa8f0', '#9ad0ff', '#d8f0ff', '#ffffff'] }) }]);
addTo('agility', 'fx', [{ at: 0, ...fx('haste', { on: 'user', bodyless: true, flip: 'aim', life: 1 }) }]);
addTo('quiverDance', 'fx', [{ at: 0, ...fx('butterfly', { on: 'user', z: m => (m.headZ ?? 30) + 4, dx: -30, life: 1.2 }) }, { at: 0.1, ...fx('butterfly', { on: 'user', z: m => (m.headZ ?? 30) + 10, dx: 30, seed: 4, life: 1.1 }) }]);
for (const id of ['sunnyDay', 'morningSun']) R[id] = { ...R[id], fx: [...(R[id]?.fx ?? []).filter(st => st.icons?.kind !== 'sun'), { at: 0.05, ...fx('sunburst', { on: 'user', z: m => (m.headZ ?? 30) + 22, life: 1, light: 0.3 }) }] };
