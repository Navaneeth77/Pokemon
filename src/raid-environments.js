// Raid-only scenery. Regular arenas retain their original layouts and selection pool.
export const RAID_ARENAS = [
  { id:'skyPillar', name:'Sky Pillar · Storm Crown', raid:'sky', desc:'Ancient Hoenn stonework above the clouds.',
    ground:[[65,83,85],[78,99,97],[91,113,108],[108,130,119],[126,146,130],[144,161,141]],
    outer:[[14,33,48],[22,48,61],[34,65,75]], rock:['#435d59','#a0b89b','#718c77','#293d3c','#142b31'],ambient:{kind:'wind',n:42,colors:['#c7e8db','#8bb9ad']} },
  { id:'rocketLab', name:'Rocket · Containment Chamber', raid:'lab', desc:'Armored containment, cold machinery and unstable psychic energy.',
    ground:[[27,32,48],[33,40,57],[39,47,66],[46,54,73],[54,63,82],[64,72,91]],
    outer:[[8,12,23],[13,19,31],[21,28,43]],rock:['#384355','#8593a9','#56657c','#1b2538','#0d1423'],ambient:{kind:'mote',n:22,colors:['#c29ded','#8699bb']} },
  { id:'shadowCitadel', name:'Shadow Citadel · Tempest Sea', raid:'sea', desc:'A storm-lashed island fortress inspired by Shadow Lugia and Pokémon XD.',
    ground:[[47,47,62],[57,58,72],[68,68,82],[80,80,92],[92,93,103],[108,107,117]],
    outer:[[10,15,32],[16,23,43],[24,32,55]],rock:['#363747','#9693a6','#666477','#242536','#111626'],ambient:{kind:'rain',n:90,colors:['#a7a1cb','#8b9ebc']} },
  { id:'distortionWorld', name:'Spear Pillar · Distortion World', raid:'distortion', desc:'The ruins atop Mt. Coronet, torn open onto the Distortion World, where Giratina was banished.',
    ground:[[58,60,76],[68,70,86],[79,80,96],[91,92,107],[104,104,119],[118,117,131]],
    outer:[[9,9,20],[14,13,28],[21,19,37]],rock:['#3b3b4f','#a7a5b8','#6d6b80','#24243a','#121224'],ambient:{kind:'mote',n:30,colors:['#b9a7d8','#7f6aa6','#e8c25a']} },
];

// How far the Giratina raid has pulled Spear Pillar into the Distortion World (0 = not at all, 1 = fully), eased
// toward the level the raid's stage asks for. Only the distortion arena reads it.
const world = { level: 0, target: 0, time: null };
export function setRaidDistortion(v, snap = false) {
  world.target = v;
  if (snap) { world.level = v; world.time = null; }
}
export const raidDistortion = () => world.level;
function easeDistortion(time) {
  const dt = world.time == null ? 0 : Math.max(0, Math.min(0.1, time - world.time));
  world.time = time;
  world.level += (world.target - world.level) * Math.min(1, dt * 0.9);
  return world.level;
}
const DW_ISLANDS = Array.from({ length: 14 }, (_, i) => ({ x: -620 + ((i * 197) % 1600), y: -260 + ((i * 331) % 1150), w: 40 + (i * 37) % 70, s: 0.4 + (i % 4) * 0.18, ph: i * 1.7 }));
const DW_STARS = Array.from({ length: 90 }, (_, i) => [-900 + ((i * 383) % 2160), -400 + ((i * 557) % 1400), i % 3]);
// The Distortion World's floor breaks like an earthquake fault: jagged cracks that meander, branch and taper,
// starting from several points, with red light glowing up through the seams (same method as the quake
// fractures in groundfx.js, seeded so every screen draws the same cracks). Painted once, then revealed as the
// world distorts.
let crackArt = null;
function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function distortionCracks() {
  if (crackArt) return crackArt;
  const R = seeded(487), rr = (lo, hi) => lo + R() * (hi - lo), cracks = [];
  const origins = [[180, 345], [92, 205], [276, 470], [262, 190], [104, 520]];
  const crack = (angle, x, y, len, width, depth) => {
    const pts = [[x, y]];
    let a = angle;
    for (let s = 0; s < len; s += 4) {
      a += rr(-0.45, 0.45);
      a += (angle - a) * 0.3;
      x += Math.cos(a) * 4;
      y += Math.sin(a) * 4 * 0.8;
      pts.push([x, y]);
      if (depth < 2 && s > len * 0.2 && R() < 0.12) crack(a + (R() < 0.5 ? -1 : 1) * rr(0.5, 1), x, y, (len - s) * rr(0.3, 0.6), width * 0.6, depth + 1);
    }
    cracks.push({ pts, width });
  };
  for (const [ox, oy] of origins) {
    const arms = 3 + Math.floor(R() * 2);
    for (let i = 0; i < arms; i++) crack((i / arms) * Math.PI * 2 + rr(-0.4, 0.4), ox, oy, rr(90, 170), rr(2.2, 3), 0);
  }
  const canvas = n => { const c = document.createElement('canvas'); c.width = 360; c.height = 640; return [c, c.getContext('2d')]; };
  const stroke = (ctx, pts, ox = 0, oy = 0) => { ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x + ox, y + oy)); ctx.stroke(); };
  const [base, b] = canvas(), [seam, m] = canvas();
  for (const c of [b, m]) { c.lineCap = 'round'; c.lineJoin = 'round'; }
  for (const k of cracks) {
    b.strokeStyle = '#120c14'; b.lineWidth = k.width + 1.2; stroke(b, k.pts);
    b.strokeStyle = 'rgba(242,234,216,0.35)'; b.lineWidth = 0.6; stroke(b, k.pts, 0.8, 0.9);
    m.strokeStyle = '#e8283f'; m.lineWidth = Math.max(0.6, k.width * 0.4); stroke(m, k.pts);
  }
  for (const [ox, oy] of origins) for (let i = 0; i < 14; i++) {
    const a = rr(0, Math.PI * 2), d = Math.sqrt(R()) * 26;
    b.fillStyle = R() < 0.5 ? '#3a3644' : '#8e8aa0';
    b.fillRect(Math.round(ox + Math.cos(a) * d), Math.round(oy + Math.sin(a) * d * 0.8), R() < 0.35 ? 2 : 1, 1);
  }
  return (crackArt = { base, seam, origins });
}
// An island of rock hanging in the void, drawn upside down (its grass beneath it), with a dark outline.
function island(ctx, x, y, w, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#3b3550'; ctx.strokeStyle = '#07040c'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.2, y - w * 0.55); ctx.lineTo(x - w * 0.1, y - w * 0.75); ctx.lineTo(x - w * 0.3, y - w * 0.4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5f7a6a'; ctx.fillRect(x - w / 2, y, w, 4); ctx.strokeRect(x - w / 2, y, w, 4);
  ctx.fillStyle = '#7d6f9a'; ctx.fillRect(x - w * 0.15, y - w * 0.3, w * 0.2, 2);
}
const slab=(ctx,x,y,w,h,base,edge)=>{ctx.fillStyle=base;ctx.fillRect(x,y,w,h);ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);};
export function paintRaidFloor(ctx,t){
  ctx.save();
  if(t.raid==='sky'){
    for(let y=70;y<640;y+=52)for(let x=-32;x<360;x+=76){
      const shift=(Math.floor(y/52)%2)*38;
      slab(ctx,x+shift,y,74,50,'rgba(130,153,133,.16)','rgba(21,44,43,.4)');
      ctx.strokeStyle='rgba(208,220,175,.13)';ctx.beginPath();ctx.moveTo(x+shift+3,y+2);ctx.lineTo(x+shift+68,y+2);ctx.stroke();
    }
    ctx.strokeStyle='rgba(185,213,155,.25)';ctx.lineWidth=2;
    for(let i=0;i<16;i++){const a=i*Math.PI/8;ctx.beginPath();ctx.arc(180,335,118,a,a+.12);ctx.stroke();}
    for(const x of [5,337])for(const y of [88,550]){
      ctx.fillStyle='#263e3d';ctx.fillRect(x,y,18,58);slab(ctx,x-3,y-5,24,10,'#8a9d83','#344c46');
      ctx.fillStyle='#b9c5a0';ctx.fillRect(x+3,y+7,2,28);
    }
  }else if(t.raid==='lab'){
    for(let y=80;y<640;y+=40)for(let x=0;x<360;x+=60){
      slab(ctx,x+1,y+1,58,38,'rgba(68,82,105,.15)','#222d40');
      ctx.fillStyle='#778197';for(const dx of [5,53])ctx.fillRect(x+dx,y+5,1,1);
    }
    for(const x of [18,340]){ctx.fillStyle='#101c30';ctx.fillRect(x-3,90,7,510);ctx.fillStyle='#7355a0';ctx.fillRect(x,102,1,482);}
    for(const r of [48,55,64]){ctx.strokeStyle=r===55?'#8e74b0':'#1b263b';ctx.lineWidth=r===55?1:5;ctx.beginPath();ctx.ellipse(180,220,r,r*.7,0,0,Math.PI*2);ctx.stroke();}
    for(const x of [32,298])for(const y of [100,570]){slab(ctx,x,y,28,10,'#141c2d','#758096');ctx.fillStyle='#9b4e69';ctx.fillRect(x+4,y+3,20,3);}
  }else if(t.raid==='distortion'){
    // Spear Pillar: pale ruined flagstones, a worn ring in the middle and broken pillars along the sides.
    for(let y=74;y<640;y+=46)for(let x=-30;x<380;x+=62){
      const shift=Math.floor(y/46)%2*31;
      slab(ctx,x+shift,y,60,44,'rgba(170,168,190,.10)','rgba(22,20,36,.55)');
      ctx.strokeStyle='rgba(220,214,235,.12)';ctx.beginPath();ctx.moveTo(x+shift+3,y+3);ctx.lineTo(x+shift+44,y+2);ctx.stroke();
    }
    for(const [r,c,w] of [[112,'rgba(20,18,34,.6)',6],[112,'rgba(214,198,150,.35)',1.5],[70,'rgba(20,18,34,.5)',4],[70,'rgba(214,198,150,.25)',1]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(180,345,r,r*.62,0,0,Math.PI*2);ctx.stroke();}
    for(const x of [10,332])for(const y of [120,300,480]){
      ctx.fillStyle='#262539';ctx.fillRect(x,y,18,y===300?46:30);slab(ctx,x-3,y-5,24,9,'#9d9bb0','#2c2b40');
      ctx.fillStyle='#c4c1d4';ctx.fillRect(x+3,y+5,2,y===300?34:20);
    }
  }else{
    for(let y=76;y<640;y+=44)for(let x=-35;x<380;x+=68){
      const shift=Math.floor(y/44)%2*34;
      slab(ctx,x+shift,y,66,42,'rgba(128,126,147,.09)','rgba(19,23,38,.65)');
      ctx.strokeStyle='rgba(182,177,205,.12)';ctx.beginPath();ctx.moveTo(x+shift+3,y+3);ctx.lineTo(x+shift+40,y+2);ctx.stroke();
    }
    for(const x of [8,340]){slab(ctx,x,82,12,520,'#2b2e40','#737183');ctx.fillStyle='#756185';for(let y=112;y<580;y+=70)ctx.fillRect(x+4,y,3,16);}
  }
  ctx.strokeStyle=t.raid==='lab'?'#74829b':'rgba(185,197,182,.45)';ctx.lineWidth=2;ctx.strokeRect(20,96,320,502);
  ctx.restore();
}

let cloudTexture;
function cloudImage(){
  if(cloudTexture)return cloudTexture;
  cloudTexture=document.createElement('canvas');cloudTexture.width=320;cloudTexture.height=100;
  const c=cloudTexture.getContext('2d');
  for(let i=0;i<24;i++){
    const x=35+(i*61.7)%250,y=35+Math.sin(i*4.1)*17,r=24+(i%5)*6;
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(178,203,206,.2)');g.addColorStop(.45,'rgba(150,179,188,.1)');g.addColorStop(1,'rgba(128,160,177,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  return cloudTexture;
}

// Spear Pillar's night sky over Mt. Coronet; as the level rises it becomes the Distortion World: torn, dark, with
// islands of rock hanging upside down and drifting upward against gravity.
function distortionBackdrop(ctx,time){
  const k=easeDistortion(time);
  const g=ctx.createLinearGradient(0,-300,0,1000);
  g.addColorStop(0,'#06061a');g.addColorStop(.55,'#1b1838');g.addColorStop(1,'#0b0a1c');
  ctx.fillStyle=g;ctx.fillRect(-1600,-1600,3560,3840);
  for(const [x,y,s] of DW_STARS){ctx.globalAlpha=(1-k)*(.45+.35*Math.sin(time*1.3+x));ctx.fillStyle='#e8e6ff';ctx.fillRect(x,y,s?1:2,s?1:2);}
  // Mt. Coronet's peaks, fading out as the world turns over.
  ctx.globalAlpha=.85*(1-k*.8);ctx.fillStyle='#14132a';ctx.strokeStyle='#07040c';ctx.lineWidth=3;
  for(const side of [-1,1]){
    ctx.beginPath();const x0=side<0?-20:380;ctx.moveTo(x0,900);
    for(let i=0;i<=6;i++)ctx.lineTo(x0+side*(i*120),i%2?260+i*30:120+i*40);
    ctx.lineTo(x0+side*760,900);ctx.closePath();ctx.fill();ctx.stroke();
  }
  if(k>.01){
    // The Distortion World seeps in: a violet haze, rifts in the sky and islands falling upward.
    ctx.globalAlpha=k*.55;ctx.fillStyle='#2a1440';ctx.fillRect(-1600,-1600,3560,3840);
    for(let i=0;i<6;i++){
      const x=-500+i*260+Math.sin(time*.2+i)*20,y=-120+(i%3)*260;
      ctx.globalAlpha=k*.9;ctx.fillStyle='#030008';ctx.strokeStyle='#e8283f';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x-60,y);for(let j=1;j<=6;j++)ctx.lineTo(x-60+j*20,y+(j%2?-10:8)*(1+i%2));for(let j=6;j>=0;j--)ctx.lineTo(x-60+j*20,y+(j%2?4:-3));ctx.closePath();ctx.fill();ctx.stroke();
    }
    for(const r of DW_ISLANDS){
      const y=((r.y-time*r.s*14)%1150+1150)%1150-260;
      island(ctx,r.x+Math.sin(time*.4+r.ph)*6,y,r.w,k*.9);
    }
  }
  ctx.globalAlpha=1;
}

export function drawRaidBackdrop(ctx,t,time){
  if(t.raid==='distortion'){ctx.save();distortionBackdrop(ctx,time);ctx.restore();return;}
  const sky=t.raid==='sky',lab=t.raid==='lab';
  ctx.save();
  const g=ctx.createLinearGradient(0,-200,0,1000);
  g.addColorStop(0,sky?'#0a1b2d':lab?'#070b16':'#0b1020');g.addColorStop(.5,sky?'#365967':lab?'#192136':'#1c2940');g.addColorStop(1,sky?'#8daba5':lab?'#080d19':'#080e20');
  ctx.fillStyle=g;ctx.fillRect(-1600,-1600,3560,3840);
  if(lab){
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=side<0?-70-i*103:385+i*103,y=80+(i%2)*95;
      slab(ctx,x-8,y-24,80,450,'#101929','#35445b');
      const glass=ctx.createLinearGradient(x,y,x+64,y);glass.addColorStop(0,'#111e31');glass.addColorStop(.5,'#314b65');glass.addColorStop(1,'#111b30');
      ctx.fillStyle=glass;ctx.fillRect(x,y,64,350);ctx.strokeStyle='#5a6c83';ctx.strokeRect(x,y,64,350);
      ctx.fillStyle=`rgba(160,116,219,${.15+.07*Math.sin(time*.8+i)})`;ctx.fillRect(x+3,y+3,58,344);
      ctx.fillStyle='#81a5b2';ctx.fillRect(x+7,y+8,2,320);ctx.fillStyle='#946482';ctx.fillRect(x+12,y+370,7,3);
      ctx.fillStyle='#18263a';ctx.fillRect(x-14,y+110,92,10);ctx.fillRect(x-14,y+270,92,10);
    }
  }else{
    // Soft cached cloud banks: diffuse edges and parallax, without flat oval puffs.
    const cloud=cloudImage();
    for(let layer=0;layer<3;layer++)for(let i=0;i<10;i++){
      const x=((i*223+time*(layer+1)*7)%2200)-900,y=-110+((i*157+layer*110)%1050);
      ctx.globalAlpha=sky?.42+layer*.12:.16+layer*.06;
      const w=280+layer*150;ctx.drawImage(cloud,x,y,w,w*.32);
    }
    ctx.globalAlpha=1;
    if(!sky){
      for(let i=0;i<30;i++){
        const y=100+i*25,shift=Math.sin(time*.8+i)*18;
        ctx.strokeStyle=`rgba(111,119,160,${.10+(i%3)*.025})`;ctx.lineWidth=i%3?1:2;
        ctx.beginPath();ctx.moveTo(-850+shift,y);ctx.bezierCurveTo(-100,y-14,450,y+10,1200+shift,y);ctx.stroke();
      }
      const flash=Math.max(0,1-(time%9)/.16);
      if(flash){ctx.globalAlpha=flash*.55;ctx.strokeStyle='#b799e6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-120,20);ctx.lineTo(-145,100);ctx.lineTo(-126,96);ctx.lineTo(-163,195);ctx.stroke();}
    }
  }
  ctx.restore();
}

// Over the floor, as the Distortion World takes hold: void cracks spread from the middle with a crimson glow,
// the arena's edges darken, and loose flagstones hover above the floor.
function distortionAtmosphere(ctx,time){
  const k=world.level;
  if(k<=.01)return;
  ctx.save();
  // The cracks spread out from where they start as the level rises; the red seams pulse slowly.
  const art=distortionCracks(),reach=40+200*Math.min(1,k*1.15);
  ctx.save();ctx.beginPath();
  for(const [x,y] of art.origins){ctx.moveTo(x+reach,y);ctx.ellipse(x,y,reach,reach*.8,0,0,Math.PI*2);}
  ctx.clip();
  ctx.drawImage(art.base,0,0);
  ctx.globalAlpha=.55+.35*Math.sin(time*1.6);ctx.drawImage(art.seam,0,0);
  ctx.restore();
  // The floor takes on the Distortion World's violet cast, darkest at the edges.
  ctx.fillStyle=`rgba(46,14,66,${.2*k})`;ctx.fillRect(0,0,360,640);
  const edge=ctx.createRadialGradient(180,345,140,180,345,380);
  edge.addColorStop(0,'rgba(20,6,30,0)');edge.addColorStop(1,`rgba(20,6,30,${.55*k})`);
  ctx.fillStyle=edge;ctx.fillRect(0,0,360,640);
  // Spear Pillar's columns hang upside down from the top of the arena, and islands of rock drift upward past
  // its sides, against gravity.
  const hang=Math.max(0,(k-.4)/.6);
  if(hang>0){
    ctx.globalAlpha=hang;
    for(const [x,h] of [[46,36],[118,22],[244,28],[314,40]]){
      ctx.fillStyle='#2b2940';ctx.strokeStyle='#07040c';ctx.lineWidth=2;
      ctx.fillRect(x,64,14,h);ctx.strokeRect(x,64,14,h);
      slab(ctx,x-3,64+h,20,7,'#8f8ca6','#07040c');
      ctx.fillStyle='#b8b5cc';ctx.fillRect(x+3,68,2,h-8);
    }
    for(let i=0;i<5;i++){
      const side=i%2?344:16,y=((600-((time*(10+i*3)+i*137)%560))),w=14+(i%3)*5;
      island(ctx,side+Math.sin(time*.7+i)*4,y,w,.8*hang);
    }
  }
  ctx.globalAlpha=1;
  for(let i=0;i<6;i++){
    const x=40+i*56,y=110+((i*97)%440),z=10+8*Math.sin(time*1.1+i)*k;
    ctx.globalAlpha=k*.85;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+9,y+12,10,3,0,0,Math.PI*2);ctx.fill();
    slab(ctx,x,y-z,18,10,'#5d5b72','#07040c');
  }
  ctx.restore();
}

export function drawRaidAtmosphere(ctx,t,time){
  if(t.raid==='distortion')return distortionAtmosphere(ctx,time);
  if(t.raid!=='lab')return;
  ctx.save();ctx.fillStyle=`rgba(197,86,123,${.25+.2*Math.sin(time*2.2)})`;
  for(const x of [26,326])for(let y=112;y<590;y+=78)ctx.fillRect(x,y,6,2);
  ctx.restore();
}
