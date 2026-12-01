/* ============================================================
 * ai.js — NPCs, projectiles, spawning, per-frame world update
 * ============================================================ */
'use strict';

const WORM = {            // head type -> [body type, tail type, length, speed, turn]
  7: [8, 9, 8, 5.0, 0.07], 10: [11, 12, 8, 3.5, 0.05], 13: [14, 15, 30, 7.0, 0.10], 39: [40, 41, 14, 6.0, 0.09],
};
const WORM_PART = {};
for (const h in WORM) { WORM_PART[WORM[h][0]] = +h; WORM_PART[WORM[h][1]] = +h; }

/* NPC.cs SetDefaults(name): every coloured slime is NPC 1 with its own scale / stats / tint (netID -3..-10) */
const SLIME_COLOR = { 1: [0, 80, 255, 100], 16: [0, 0, 0, 50] };
const SLIME_VARIANTS = {
  'Green Slime': { scale: 0.9, damage: 6, defense: 0, life: 14, kbr: 1.2, color: [0, 220, 40, 100], value: 3 },
  'Pinky': { scale: 0.6, damage: 5, defense: 5, life: 150, kbr: 1.4, color: [250, 30, 90, 90], value: 10000 },
  'Baby Slime': { scale: 0.9, damage: 13, defense: 4, life: 30, kbr: 0.95, alpha: 120, color: [0, 0, 0, 50], value: 10 },
  'Black Slime': { scale: 1, damage: 15, defense: 4, life: 45, color: [0, 0, 0, 50], value: 20 },
  'Purple Slime': { scale: 1.2, damage: 12, defense: 6, life: 40, kbr: 0.9, color: [200, 0, 255, 150], value: 10 },
  'Red Slime': { scale: 1, damage: 12, defense: 4, life: 35, color: [255, 30, 0, 100], value: 8 },
  'Yellow Slime': { scale: 1.2, damage: 15, defense: 7, life: 45, color: [255, 255, 0, 100], value: 10 },
  'Jungle Slime': { scale: 1.1, damage: 18, defense: 6, life: 60, color: [143, 215, 93, 100], value: 500 },
};
function makeSlimeVariant(n, name) {
  const v = SLIME_VARIANTS[name]; if (!v) return n;
  const cx = n.x + n.w / 2, bottom = n.y + n.h;
  n.name = name; n.scale = v.scale; n.w = Math.round(n.def.width * v.scale); n.h = Math.round(n.def.height * v.scale);
  n.x = cx - n.w / 2; n.y = bottom - n.h;
  n.damage = v.damage; n.defense = v.defense; n.life = n.lifeMax = v.life; if (v.kbr !== undefined) n.kbr = v.kbr;
  if (v.alpha !== undefined) n.alpha = v.alpha; n.color = v.color; n.valueOverride = v.value;
  return n;
}
function pickSlime(n, bi, ty) {
  if (!n || n.type !== 1) return n;
  const r = Math.random();
  const under = ty > World.worldSurface;
  if (bi === Gen.BIOMES.jungle) return r < 0.5 ? makeSlimeVariant(n, 'Jungle Slime') : n;
  if (!under) { if (r < 0.004) return makeSlimeVariant(n, 'Pinky'); if (r < 0.06) return makeSlimeVariant(n, 'Purple Slime'); if (r < 0.5) return makeSlimeVariant(n, 'Green Slime'); return n; }
  if (r < 0.2) return makeSlimeVariant(n, 'Yellow Slime'); if (r < 0.4) return makeSlimeVariant(n, 'Red Slime'); if (r < 0.55) return makeSlimeVariant(n, 'Black Slime'); return n;
}
function spawnNPC(type, x, y, noSegs) {
  const d = DATA.npcs[type]; if (!d) return null;
  const n = {
    type, name: d.name, def: d, x: x - d.width / 2, y: y - d.height, w: d.width, h: d.height, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1,
    life: d.lifeMax, lifeMax: d.lifeMax, defense: d.defense || 0, damage: d.damage || 0, friendly: !!d.friendly || !!d.townNPC, townNPC: !!d.townNPC,
    noGravity: !!d.noGravity, noTileCollide: !!d.noTileCollide, kbr: d.knockBackResist === undefined ? 1 : d.knockBackResist, aiStyle: d.aiStyle,
    frames: d.frames || 1, frame: 0, fc: 0, a: [0, 0, 0, 0], dead: false, hurt: 0, boss: !!d.boss, dontTakeDamage: !!d.dontTakeDamage, hitSwing: 0, t: 0, alpha: d.alpha || 0,
    rot: 0, home: x, scale: d.scale || 1,
  };
  if (SLIME_COLOR[type]) n.color = SLIME_COLOR[type];
  if (n.townNPC) { n.damage = 0; n.life = n.lifeMax = Math.max(250, n.lifeMax); }
  const img = A.get('NPC_' + type); n.fh = img ? Math.floor((img.naturalHeight || img.height) / n.frames) : n.h;
  n.x = clamp(n.x, 32, (World.W - 3) * 16); n.y = clamp(n.y, 32, (World.H - 3) * 16);
  G.npcs.push(n);
  if (WORM[type] && !noSegs) {
    const [bt, tt, len] = WORM[type]; let prev = n;
    for (let i = 0; i < len; i++) { const s = spawnNPC(i === len - 1 ? tt : bt, x, y + 8, true); s.prev = prev; s.noTileCollide = true; s.noGravity = true; prev = s; }
    n.noTileCollide = true; n.noGravity = true;
  }
  return n;
}

function damageNPC(n, dmg, kb, dir, crit) {
  if (n.dead || n.dontTakeDamage) return 0;
  let d = Math.max(1, Math.round(dmg - n.defense * 0.5)); if (crit) d *= 2;
  n.life -= d; n.hurt = 10;
  n.vx = dir * kb * n.kbr * 0.9; if (n.kbr > 0 && !n.noGravity) n.vy = -Math.min(5, kb * n.kbr * 0.4 + 1) * 0.8;
  if (n.noGravity) n.vy = -kb * n.kbr * 0.2;
  n.aggro = true;
  addText(n.x + n.w / 2, n.y, '' + d, crit ? [255, 100, 30] : (n.friendly ? [255, 255, 255] : [255, 220, 90]));
  SFX.play.hit();
  const dust = n.type === 1 ? 4 : 5;
  for (let i = 0; i < 5; i++) addDust(n.x + n.w / 2, n.y + n.h / 2, dust, dir * (rand.f() * 3), rand.f() * 3 - 2);
  if (n.life <= 0) killNPC(n);
  return d;
}
function killNPC(n) {
  n.dead = true; SFX.play.kill();
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  const gl = DATA.goreNpc[n.type]; if (gl) for (const g of gl) spawnGore(cx, cy, g, rand.f() * 4 - 2, -rand.f() * 3);
  for (let i = 0; i < 10; i++) addDust(cx, cy, n.type === 1 ? 4 : 5, rand.f() * 6 - 3, rand.f() * 6 - 3);
  if (n.friendly) return;
  const loot = DATA.loot[n.type];
  if (loot) for (const [id, ch, mn, mx] of loot) { if (Math.random() < ch) spawnItem(cx, cy, id, mn + Math.floor(Math.random() * (mx - mn + 1))); }
  let v = Math.round((n.valueOverride !== undefined ? n.valueOverride : (n.def.value || 0)) * (0.8 + Math.random() * 0.4));
  for (const [id, val] of [[74, 1000000], [73, 10000], [72, 100], [71, 1]]) { const c = Math.floor(v / val); v -= c * val; if (c) spawnItem(cx, cy, id, c); }
  if (Math.random() < 0.08 && !n.boss && n.damage > 0) spawnItem(cx, cy, 58, 1);
  if (n.boss) pushMsg(n.name + ' has been defeated!', [175, 75, 255]);
}

/* ============================================================
 *                       NPC  AI
 * ============================================================ */
const playerCenter = p => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });
function nearestTarget(n) {
  const p = G.player; if (!p || p.dead) return null; return p;
}
function npcAnimate(n, mode) {
  n.fc++;
  const F = n.frames;
  if (F <= 1) { n.frame = 0; return; }
  if (mode === 'slime') { n.frame = n.onGround ? 0 : 1; return; }
  if (mode === 'fly') { if (n.fc % 6 === 0) n.frame = (n.frame + 1) % F; return; }
  if (mode === 'walk') {
    if (F >= 14) {
      if (!n.onGround) n.frame = 1;
      else if (Math.abs(n.vx) < 0.1) n.frame = 0;
      else { n.fcw = (n.fcw || 0) + Math.abs(n.vx); if (n.fcw > 5) { n.fcw = 0; n.frame = n.frame < 2 ? 2 : (n.frame + 1 >= F ? 2 : n.frame + 1); } }
    } else {
      if (Math.abs(n.vx) < 0.1) n.frame = 0;
      else { n.fcw = (n.fcw || 0) + Math.abs(n.vx); if (n.fcw > 6) { n.fcw = 0; n.frame = (n.frame + 1) % F; } }
    }
  }
}
function npcGravity(n, g, maxFall) { n.vy = Math.min(n.vy + (g || 0.3), maxFall || 10); }
function npcMove(n) {
  if (n.noTileCollide) { n.x += n.vx; n.y += n.vy; n.onGround = false; return; }
  n.wasGround = n.onGround; moveBox(n, { stepUp: !n.noGravity && n.aiStyle !== 1 && n.aiStyle !== 15 });
}
function aiSlime(n, p) {
  const big = n.type === 50;
  npcGravity(n);
  if (n.onGround) {
    n.vx *= 0.8; if (Math.abs(n.vx) < 0.1) n.vx = 0;
    n.a[0]++;
    const dist = p ? Math.hypot(p.x - n.x, p.y - n.y) : 9999;
    const need = dist < 500 || n.aggro ? 50 : 140;
    if (n.a[0] >= need + (n.a[1] | 0)) {
      n.a[0] = 0; n.a[1] = rand.next(40);
      if (p && (dist < 700 || n.aggro)) n.dir = (p.x > n.x) ? 1 : -1; else n.dir = rand.chance(2) ? 1 : -1;
      const hi = rand.chance(3);
      n.vy = hi ? (big ? -9 : -7.5) : -5.5; n.vx = n.dir * (hi ? 3 : 2.2) * (big ? 1.2 : 1);
    }
  } else n.vx *= 0.995;
  npcMove(n); npcAnimate(n, 'slime');
  if (big && n.life < n.lifeMax * 0.5 && !n.a[2]) { n.a[2] = 1; for (let i = 0; i < 4; i++) { const s = spawnNPC(1, n.x + n.w / 2 + (i - 1.5) * 20, n.y); if (s) { s.vx = (i - 1.5) * 2; s.vy = -4; } } }
}
function aiBunny(n, p) {
  npcGravity(n);
  if (n.onGround) {
    n.vx *= 0.7; n.a[0]++;
    if (n.a[0] > 40 + (n.a[1] | 0)) { n.a[0] = 0; n.a[1] = rand.next(80); if (p && Math.hypot(p.x - n.x, p.y - n.y) < 120) n.dir = p.x > n.x ? -1 : 1; else n.dir = rand.chance(2) ? 1 : -1; n.vy = -4.5; n.vx = n.dir * 2; }
  }
  npcMove(n); n.frame = n.onGround ? 0 : (n.frames > 1 ? 1 : 0);
}
function aiFighter(n, p) {
  npcGravity(n);
  const max = n.maxRun || (n.maxRun = clamp(0.9 + n.damage / 70, 0.9, 1.8));
  let dirTo = 0;
  if (p && Math.abs(p.x - n.x) < 900 && Math.abs(p.y - n.y) < 600) dirTo = p.x + p.w / 2 > n.x + n.w / 2 ? 1 : -1;
  else { n.a[0]++; if (n.a[0] > 120) { n.a[0] = 0; n.dir = rand.next(3) - 1; } dirTo = n.dir; }
  if (dirTo) { n.vx += dirTo * 0.1; if (Math.abs(n.vx) > max) n.vx = dirTo * max; if (dirTo !== 0) n.dirF = dirTo; } else n.vx *= 0.8;
  if (n.onGround) {
    if (n.hitX && n.vx === 0 && dirTo) { n.vy = -5.6; n.vx = dirTo * max; }
    else if (p && dirTo && p.y + p.h < n.y - 30 && Math.abs(p.x - n.x) < 80 && rand.chance(40)) n.vy = -6.2;
  }
  npcMove(n); npcAnimate(n, 'walk');
  if (n.hitX && n.onGround) n.vy = Math.min(n.vy, -5.6);
  n.dir = n.vx > 0.05 ? 1 : n.vx < -0.05 ? -1 : n.dir;
  if (n.type === 3 || n.type === 53) { if (G.dayTime && !G.bloodMoon && p && Math.hypot(p.x - n.x, p.y - n.y) > 700 && World.worldSurface * 16 > n.y) n.dead = true; }
}
function aiFlyChase(n, p, accel, max, wob) {
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const c = playerCenter(p), dx = c.x - (n.x + n.w / 2), dy = c.y - (n.y + n.h / 2), len = Math.hypot(dx, dy) || 1;
  n.vx += dx / len * accel; n.vy += dy / len * accel;
  if (wob) { n.vy += Math.sin(n.t / 20 + n.x) * wob; }
  const sp = Math.hypot(n.vx, n.vy); if (sp > max) { n.vx *= max / sp; n.vy *= max / sp; }
  n.dir = n.vx > 0 ? 1 : -1; npcMove(n);
  n.rot = n.type === 5 || n.type === 23 || n.type === 6 ? Math.atan2(n.vy, n.vx) + (n.vx < 0 ? Math.PI : 0) : 0;
  n.lastRot = n.rot;
}
function aiBat(n, p) {
  n.a[0]++;
  if (!p || Math.hypot(p.x - n.x, p.y - n.y) > 900) { n.vx *= 0.97; n.vy = Math.sin(n.t / 15) * 0.6; n.dir = n.vx > 0 ? 1 : -1; npcMove(n); npcAnimate(n, 'fly'); return; }
  if (n.a[0] % 90 < 60) aiFlyChase(n, p, 0.1, 3.2, 0.08); else { n.vx += (rand.f() - 0.5) * 0.4; n.vy += (rand.f() - 0.5) * 0.4; npcMove(n); }
  npcAnimate(n, 'fly');
}
function aiWorm(n, p) {
  const w = WORM[WORM_PART[n.type] || n.type] || [0, 0, 0, 4, 0.06]; const isHeadType = !!WORM[n.type];
  const spd = w[3], turn = w[4];
  const head = isHeadType || !n.prev || n.prev.dead;
  if (head) {
    if (!n.a[3]) { n.a[3] = 1; n.ang = rand.f() * 6.28; }
    if (p) {
      const c = playerCenter(p), want = Math.atan2(c.y - (n.y + n.h / 2), c.x - (n.x + n.w / 2));
      let da = want - n.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      n.ang += clamp(da, -turn, turn);
    }
    // keep out of the sky / away from world edge
    if (n.y < 64 * 16 && p == null) n.ang += 0.05;
    n.vx = Math.cos(n.ang) * spd; n.vy = Math.sin(n.ang) * spd; n.x += n.vx; n.y += n.vy;
    n.x = clamp(n.x, 40, (World.W - 4) * 16); n.y = clamp(n.y, 40, (World.H - 4) * 16);
    n.rot = n.ang + Math.PI / 2;
  } else {
    const q = n.prev, qx = q.x + q.w / 2, qy = q.y + q.h / 2, cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    const dx = qx - cx, dy = qy - cy, len = Math.hypot(dx, dy) || 1, gap = (q.h + n.h) * 0.38;
    n.rot = Math.atan2(dy, dx) + Math.PI / 2;
    if (len > gap) { n.x += dx / len * (len - gap); n.y += dy / len * (len - gap); }
    n.vx = dx / len; n.vy = dy / len;
  }
  n.dir = n.vx > 0 ? 1 : -1;
}
function aiTown(n, p) {
  npcGravity(n);
  n.a[0]++;
  const near = p && Math.abs(p.x - n.x) < 100 && Math.abs(p.y - n.y) < 60;
  if (near) { n.vx *= 0.8; n.dir = p.x > n.x ? 1 : -1; n.a[0] = 0; }
  else {
    if (n.a[0] > 200 + (n.a[1] | 0)) { n.a[0] = 0; n.a[1] = rand.next(200); n.a[2] = rand.next(3) - 1; }
    const want = n.a[2] || 0;
    if (Math.abs(n.x - n.home) > 300) n.a[2] = n.x > n.home ? -1 : 1;
    if (want) { n.vx += want * 0.05; n.vx = clamp(n.vx, -1, 1); n.dir = want; } else n.vx *= 0.8;
    if (n.onGround && n.hitX && want) n.vy = -5.6;
  }
  npcMove(n); npcAnimate(n, 'walk');
}
function aiCaster(n, p) {      // fire imp / sorcerers / tim
  npcGravity(n, n.type === 24 ? 0.1 : 0.3, 4);
  if (!p) { npcMove(n); return; }
  const dx = p.x - n.x, dist = Math.hypot(dx, p.y - n.y);
  n.dir = dx > 0 ? 1 : -1;
  if (n.type === 24) { n.vx += n.dir * (dist > 260 ? 0.1 : dist < 160 ? -0.1 : 0); n.vx = clamp(n.vx, -2, 2); n.vy += (p.y - 60 - n.y) > 0 ? 0.15 : -0.15; n.vy = clamp(n.vy, -2.5, 2.5); n.noGravity = true; }
  else if (n.onGround) { n.vx = (dist > 250 ? n.dir * 1.1 : dist < 140 ? -n.dir * 1.1 : 0); if (n.hitX) n.vy = -5.6; }
  n.a[0]++;
  if (n.a[0] > 110 && dist < 600) {
    n.a[0] = 0; const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const sp = n.type === 24 ? 6 : 5, cx = n.x + n.w / 2, cy = n.y + n.h / 2;
    if (n.type === 24) { const pt = NAME2PROJ['Ball of Fire']; if (pt) spawnProj(pt, cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, 17, 0, null).hostile = true; }
    else { const st = n.type === 29 ? 30 : n.type === 32 ? 33 : 25; const s = spawnNPC(st, cx, cy + 10); if (s) { s.vx = Math.cos(ang) * sp; s.vy = Math.sin(ang) * sp; } }
  }
  npcMove(n); npcAnimate(n, n.type === 24 ? 'fly' : 'walk');
}
function aiSphere(n, p) {
  n.a[0]++; n.x += n.vx; n.y += n.vy; n.frame = 0;
  if (n.a[0] > 600 || boxHits(n.x, n.y, n.w, n.h, false)) { n.dead = true; for (let i = 0; i < 8; i++) addDust(n.x + n.w / 2, n.y + n.h / 2, 6, rand.f() * 4 - 2, rand.f() * 4 - 2); }
}
function aiSkull(n, p) { aiFlyChase(n, p, 0.08, 3.5, 0.15); n.rot = n.vx * 0.05; npcAnimate(n, 'fly'); }
function aiEye(n, p) { aiFlyChase(n, p, 0.06, 3.0, 0.1); n.rot = Math.atan2(n.vy, Math.abs(n.vx)) * (n.vx > 0 ? 1 : -1) * 0.4; if (G.dayTime && n.type === 2 && p && Math.hypot(p.x - n.x, p.y - n.y) > 900) n.dead = true; npcAnimate(n, 'fly'); }
function aiPlant(n, p) {      // man eater / snatcher: tethered to spawn
  n.a[0]++;
  const hx = n.homeX === undefined ? (n.homeX = n.x, n.homeY = n.y) : n.homeX;
  if (p && Math.hypot(p.x - n.x, p.y - n.y) < 220 && Math.hypot(p.x - n.homeX, p.y - n.homeY) < 190) { const c = playerCenter(p); n.vx += clamp(c.x - n.x - n.w / 2, -1, 1) * 0.1; n.vy += clamp(c.y - n.y - n.h / 2, -1, 1) * 0.1; }
  else { n.vx += (n.homeX - n.x) * 0.002; n.vy += (n.homeY - n.y) * 0.002; }
  n.vx *= 0.96; n.vy *= 0.96; n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; npcAnimate(n, 'fly');
}
function aiFish(n, p) {
  const inW = liquidAt(n.x + n.w / 2, n.y + n.h / 2) === 1;
  if (!inW) { npcGravity(n); n.vx *= 0.9; npcMove(n); n.rot = 0; if (n.onGround && rand.chance(30)) { n.vy = -3; n.vx = rand.f() * 2 - 1; } n.frame = 0; return; }
  n.vy *= 0.95; n.a[0]++;
  let tx = null;
  if (p && n.damage > 0 && liquidAt(p.x + p.w / 2, p.y + p.h / 2) === 1 && Math.hypot(p.x - n.x, p.y - n.y) < 400) tx = playerCenter(p);
  if (tx) { const dx = tx.x - n.x, dy = tx.y - n.y, l = Math.hypot(dx, dy) || 1; n.vx += dx / l * 0.1; n.vy += dy / l * 0.1; }
  else { if (n.a[0] % 120 === 0) n.dir = rand.chance(2) ? 1 : -1; n.vx += n.dir * 0.05; n.vy += Math.sin(n.t / 25) * 0.02; }
  n.vx = clamp(n.vx, -2.5, 2.5); n.vy = clamp(n.vy, -2, 2);
  const nx = n.x + n.vx; if (liquidAt(nx + n.w / 2, n.y + n.h / 2) !== 1 || boxHits(nx, n.y, n.w, n.h, false)) { n.vx = -n.vx; n.dir = n.vx > 0 ? 1 : -1; }
  const ny = n.y + n.vy; if (liquidAt(n.x + n.w / 2, ny + n.h / 2) !== 1 || boxHits(n.x, ny, n.w, n.h, false)) n.vy = -n.vy;
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; n.rot = n.vy * 0.15 * n.dir; npcAnimate(n, 'fly');
}
function aiJelly(n, p) {
  const inW = liquidAt(n.x + n.w / 2, n.y + n.h / 2) === 1;
  if (!inW) { npcGravity(n); npcMove(n); n.frame = 0; return; }
  n.a[0]++; n.vy += Math.sin(n.a[0] / 20) * 0.03 - 0.005; n.vy = clamp(n.vy, -1.5, 1.5);
  if (p && Math.abs(p.x - n.x) < 300 && liquidAt(p.x, p.y + 10) === 1) n.vx += (p.x > n.x ? 1 : -1) * 0.04;
  n.vx = clamp(n.vx * 0.98, -1.5, 1.5);
  if (liquidAt(n.x + n.w / 2 + n.vx * 4, n.y + n.h / 2) !== 1) n.vx = -n.vx;
  n.x += n.vx; if (liquidAt(n.x + n.w / 2, n.y + n.vy + n.h) === 1 || n.vy < 0) n.y += n.vy;
  npcAnimate(n, 'fly');
}
function aiAntlion(n, p) {
  npcGravity(n);
  const dx = p ? p.x - n.x : 0, dist = Math.hypot(dx, p ? p.y - n.y : 0);
  if (n.onGround) {
    n.vx *= 0.7;
    n.a[0]++;
    if (n.a[0] > 80 + (n.a[1] | 0)) {
      n.a[0] = 0; n.a[1] = rand.next(60);
      if (p && dist < 500) {
        n.dir = dx > 0 ? 1 : -1;
        const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
        const pt = NAME2PROJ['Sand Ball']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
      } else n.dir = rand.chance(2) ? 1 : -1;
    }
  }
  if (n.onGround && n.hitX && n.dir) n.vy = -6;
  npcMove(n); npcAnimate(n, 'walk');
}
function aiSpikeBall(n, p) {
  n.a[0]++; n.vy += 0.3; n.vy = Math.min(n.vy, 12);
  if (!n.noTileCollide) {
    const nx = n.x + n.vx; if (boxHits(nx, n.y, n.w, n.h, false)) n.vx = -n.vx * 0.5;
    const ny = n.y + n.vy; if (boxHits(n.x, ny, n.w, n.h, n.vy > 0, n.y + n.h)) { n.vy = -n.vy * 0.5; if (Math.abs(n.vy) < 1) n.vy = 0; }
    n.x += n.vx; n.y += n.vy;
  } else { n.x += n.vx; n.y += n.vy; }
  n.rot += n.vx * 0.1; n.dir = n.vx > 0 ? 1 : -1;
  if (p && Math.hypot(p.x - n.x, p.y - n.y) < 100) { for (let i = 0; i < 4; i++) addDust(n.x + n.w / 2, n.y + n.h / 2, 6, rand.f() * 4 - 2, rand.f() * 4 - 2); }
}
function aiBlazingWheel(n, p) {
  n.a[0]++; npcGravity(n, 0.1, 8);
  if (n.onGround) { n.vx += n.dir * 0.2; n.vx = clamp(n.vx, -6, 6); }
  else { n.vx *= 0.99; }
  if (n.hitX) n.dir = -n.dir;
  npcMove(n); n.rot += n.vx * 0.15; n.dir = n.vx > 0 ? 1 : -1;
}
function aiPixie(n, p) {
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const c = playerCenter(p), dx = c.x - (n.x + n.w / 2), dy = c.y - (n.y + n.h / 2), len = Math.hypot(dx, dy) || 1;
  n.a[0]++;
  if (n.a[0] % 120 < 80) { n.vx += dx / len * 0.08; n.vy += dy / len * 0.08; }
  else { n.vx += (rand.f() - 0.5) * 0.5; n.vy += (rand.f() - 0.5) * 0.5; }
  const sp = Math.hypot(n.vx, n.vy); if (sp > 5) { n.vx *= 5 / sp; n.vy *= 5 / sp; }
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; npcAnimate(n, 'fly');
}
function aiWraith(n, p) {
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const c = playerCenter(p), dx = c.x - (n.x + n.w / 2), dy = c.y - (n.y + n.h / 2), len = Math.hypot(dx, dy) || 1;
  n.vx += dx / len * 0.06; n.vy += dy / len * 0.06;
  const sp = Math.hypot(n.vx, n.vy); if (sp > 3.5) { n.vx *= 3.5 / sp; n.vy *= 3.5 / sp; }
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; n.rot = Math.atan2(n.vy, n.vx); npcAnimate(n, 'fly');
}
function aiGastropod(n, p) {
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const c = playerCenter(p), dx = c.x - (n.x + n.w / 2), dy = c.y - (n.y + n.h / 2), len = Math.hypot(dx, dy) || 1;
  n.a[0]++;
  if (n.a[0] % 180 < 120) { n.vx += dx / len * 0.04; n.vy += dy / len * 0.04; }
  else if (n.a[0] % 180 === 120) {
    const ang = Math.atan2(dy, dx);
    const pt = NAME2PROJ['Pink Laser']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
    SFX.play.shoot();
  }
  const sp = Math.hypot(n.vx, n.vy); if (sp > 3) { n.vx *= 3 / sp; n.vy *= 3 / sp; }
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; npcAnimate(n, 'fly');
}
function aiCursedHammer(n, p) {
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const c = playerCenter(p), dx = c.x - (n.x + n.w / 2), dy = c.y - (n.y + n.h / 2), len = Math.hypot(dx, dy) || 1;
  n.a[0]++; n.rot += 0.4;
  if (n.a[0] % 60 < 40) { n.vx += dx / len * 0.15; n.vy += dy / len * 0.15; }
  else { n.vx *= 0.95; n.vy *= 0.95; }
  const sp = Math.hypot(n.vx, n.vy); if (sp > 7) { n.vx *= 7 / sp; n.vy *= 7 / sp; }
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; npcAnimate(n, 'fly');
}
function aiBird(n, p) {
  npcGravity(n, 0.1, 4);
  if (n.onGround) { n.vx *= 0.9; n.frame = 0; return; }
  n.a[0]++;
  if (p && Math.hypot(p.x - n.x, p.y - n.y) < 200) { n.vx += (p.x > n.x ? -1 : 1) * 0.1; n.vy -= 0.1; }
  else { n.vy += Math.sin(n.a[0] / 30) * 0.05; n.vx += (rand.f() - 0.5) * 0.02; }
  n.vx = clamp(n.vx, -4, 4); n.vy = clamp(n.vy, -3, 3);
  n.x += n.vx; n.y += n.vy; n.dir = n.vx > 0 ? 1 : -1; n.rot = n.vy * 0.1; npcAnimate(n, 'fly');
}
function aiMimic(n, p) {
  npcGravity(n);
  const dx = p ? p.x - n.x : 0, dist = p ? Math.hypot(dx, p.y - n.y) : 9999;
  if (n.onGround) {
    n.vx *= 0.7;
    n.a[0]++;
    if (dist < 400 && n.a[0] > 60 + (n.a[1] | 0)) {
      n.a[0] = 0; n.a[1] = rand.next(80);
      n.dir = dx > 0 ? 1 : -1;
      n.vy = -7; n.vx = n.dir * 5;
    } else if (n.a[0] > 120 + (n.a[1] | 0)) {
      n.a[0] = 0; n.a[1] = rand.next(100); n.dir = rand.chance(2) ? 1 : -1;
    }
  }
  if (n.onGround && n.hitX && n.dir) n.vy = -6;
  npcMove(n); npcAnimate(n, 'walk');
}
function aiUnicorn(n, p) {
  npcGravity(n);
  const dx = p ? p.x - n.x : 0, dist = p ? Math.hypot(dx, p.y - n.y) : 9999;
  if (n.onGround) {
    n.vx *= 0.8;
    n.a[0]++;
    if (dist < 600 && n.a[0] > 40 + (n.a[1] | 0)) {
      n.a[0] = 0; n.a[1] = rand.next(60);
      n.dir = dx > 0 ? 1 : -1;
      if (dist < 300) { n.vy = -7; n.vx = n.dir * 9; }
      else { n.vx = n.dir * 7; }
    }
  }
  if (n.onGround && n.hitX && n.dir) n.vy = -6;
  npcMove(n); npcAnimate(n, 'walk');
}
function aiWoF(n, p) {
  if (!p) return;
  const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  n.a[0]++;
  if (G.dayTime && G.time > 100 && !n.leaving) { n.leaving = true; pushMsg('Wall of Flesh is leaving...', [175, 75, 255]); }
  if (n.leaving) { n.vx = p.x > cx ? -15 : 15; n.vy = 0; n.x += n.vx; if (n.x < 0 || n.x > World.W * 16) n.dead = true; return; }
  const left = cx < c.x;
  n.dir = left ? 1 : -1;
  n.vx += (left ? 0.3 : -0.3);
  n.vx = clamp(n.vx, left ? -8 : 8, left ? 8 : -8);
  n.vy += (c.y - cy) * 0.002;
  n.vy = clamp(n.vy, -8, 8);
  n.x += n.vx; n.y += n.vy;
  n.a[1]++;
  if (n.a[1] > 120) { n.a[1] = 0;
    const pt = NAME2PROJ['Eye Fire']; if (pt) spawnProj(pt, cx, cy, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
    const ang = Math.atan2(c.y - cy, c.x - cx);
    SFX.play.shoot();
  }
  if (n.a[0] % 60 === 0) {
    const ang = Math.atan2(c.y - cy, c.x - cx);
    const pt = NAME2PROJ['Leecher']; if (pt) spawnProj(pt, cx, cy, Math.cos(ang) * 6, Math.sin(ang) * 6, n.damage, 1, n).hostile = true;
  }
}
function aiWoFEye(n, p) {
  const head = G.npcs.find(m => m.type === 113 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++;
  const cx = head.x + head.w / 2, cy = head.y + head.h / 2;
  const side = n.a[3] ? 1 : -1;
  const dist = 180;
  const tx = cx + side * dist + Math.sin(n.a[0] / 20) * 40;
  const ty = cy + Math.cos(n.a[0] / 20) * 40;
  n.vx += (tx - (n.x + n.w / 2)) * 0.05;
  n.vy += (ty - (n.y + n.h / 2)) * 0.05;
  n.vx *= 0.95; n.vy *= 0.95;
  n.x += n.vx; n.y += n.vy;
  n.dir = n.vx > 0 ? 1 : -1;
  n.rot = Math.atan2(n.vy, n.vx);
  npcAnimate(n, 'fly');
  if (!p) return;
  n.a[1]++;
  if (n.a[1] > 180) { n.a[1] = 0;
    const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const pt = NAME2PROJ['Eye Fire']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
    SFX.play.shoot();
  }
}
function aiTheHungry(n, p) {
  npcGravity(n, 0.1, 6);
  if (!p) { n.vx *= 0.98; n.vy *= 0.98; npcMove(n); return; }
  const dx = p.x - n.x, dist = Math.hypot(dx, p.y - n.y);
  n.dir = dx > 0 ? 1 : -1;
  if (dist < 300) {
    n.vx += n.dir * 0.2;
    n.vy += (p.y - n.y) * 0.01;
  } else {
    n.vx *= 0.95;
    n.vy += (p.y - n.y) * 0.005;
  }
  n.vx = clamp(n.vx, -7, 7); n.vy = clamp(n.vy, -6, 6);
  npcMove(n); npcAnimate(n, 'fly');
}
function aiRetinazer(n, p) {
  if (!p) return;
  const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  n.a[0]++;
  if (G.dayTime && G.time > 100 && !n.leaving) { n.leaving = true; pushMsg('Retinazer is leaving...', [175, 75, 255]); }
  if (n.leaving) { n.vy -= 0.3; n.x += n.vx; n.y += n.vy; if (n.y < 0 || n.a[0] > 20000) n.dead = true; return; }
  n.a[1]++;
  const ph2 = n.life < n.lifeMax / 2;
  if (!ph2) {
    if (n.a[1] < 120) {
      const tx = c.x + (n.a[2] ? 300 : -300), ty = c.y - 250;
      n.vx += clamp(tx - cx, -80, 80) / 80 * 0.15; n.vy += clamp(ty - cy, -80, 80) / 80 * 0.15;
      n.vx *= 0.97; n.vy *= 0.97;
    } else {
      const l = Math.hypot(c.x - cx, c.y - cy) || 1;
      n.vx = (c.x - cx) / l * 12; n.vy = (c.y - cy) / l * 12;
      n.a[1] = 0; n.a[2] ^= 1; SFX.play.roar();
    }
    n.fc++; n.frame = (n.fc >> 3) % 3;
  } else {
    n.fc++; n.frame = 3 + ((n.fc >> 3) % 3);
    if (n.a[1] < 60) {
      const tx = c.x, ty = c.y - 300;
      n.vx += clamp(tx - cx, -100, 100) / 100 * 0.3; n.vy += clamp(ty - cy, -100, 100) / 100 * 0.3;
      n.vx *= 0.95; n.vy *= 0.95;
    } else {
      const l = Math.hypot(c.x - cx, c.y - cy) || 1;
      n.vx = (c.x - cx) / l * 16; n.vy = (c.y - cy) / l * 16;
      n.a[1] = 0;
    }
    if (n.a[0] % 40 === 0) {
      const ang = Math.atan2(c.y - cy, c.x - cx);
      const pt = NAME2PROJ['Death Laser']; if (pt) spawnProj(pt, cx, cy, Math.cos(ang) * 14, Math.sin(ang) * 14, n.damage, 2, n).hostile = true;
      SFX.play.shoot();
    }
  }
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(c.y - cy, c.x - cx) - Math.PI / 2;
  n.dir = n.vx > 0 ? 1 : -1;
}
function aiSpazmatism(n, p) {
  if (!p) return;
  const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  n.a[0]++;
  if (G.dayTime && G.time > 100 && !n.leaving) { n.leaving = true; pushMsg('Spazmatism is leaving...', [175, 75, 255]); }
  if (n.leaving) { n.vy -= 0.3; n.x += n.vx; n.y += n.vy; if (n.y < 0 || n.a[0] > 20000) n.dead = true; return; }
  n.a[1]++;
  const ph2 = n.life < n.lifeMax / 2;
  if (!ph2) {
    if (n.a[1] < 120) {
      const tx = c.x + (n.a[2] ? 300 : -300), ty = c.y - 250;
      n.vx += clamp(tx - cx, -80, 80) / 80 * 0.15; n.vy += clamp(ty - cy, -80, 80) / 80 * 0.15;
      n.vx *= 0.97; n.vy *= 0.97;
    } else {
      const l = Math.hypot(c.x - cx, c.y - cy) || 1;
      n.vx = (c.x - cx) / l * 12; n.vy = (c.y - cy) / l * 12;
      n.a[1] = 0; n.a[2] ^= 1; SFX.play.roar();
    }
    n.fc++; n.frame = (n.fc >> 3) % 3;
  } else {
    n.fc++; n.frame = 3 + ((n.fc >> 3) % 3);
    if (n.a[1] < 90) {
      const tx = c.x, ty = c.y - 300;
      n.vx += clamp(tx - cx, -100, 100) / 100 * 0.3; n.vy += clamp(ty - cy, -100, 100) / 100 * 0.3;
      n.vx *= 0.95; n.vy *= 0.95;
    } else {
      n.vx *= 0.98; n.vy *= 0.98;
      if (n.a[1] > 120) n.a[1] = 0;
    }
    if (n.a[0] % 80 === 0) {
      const ang = Math.atan2(c.y - cy, c.x - cx);
      const pt = NAME2PROJ['Cursed Flame']; if (pt) spawnProj(pt, cx, cy, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
      SFX.play.shoot();
    }
  }
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(c.y - cy, c.x - cx) - Math.PI / 2;
  n.dir = n.vx > 0 ? 1 : -1;
}
function aiSkeletronPrime(n, p) {
  if (!p) return;
  const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  n.a[0]++;
  if (G.dayTime && G.time > 100 && !n.leaving) { n.leaving = true; pushMsg('Skeletron Prime is leaving...', [175, 75, 255]); }
  if (n.leaving) { n.vy -= 0.3; n.x += n.vx; n.y += n.vy; if (n.y < 0 || n.a[0] > 20000) n.dead = true; return; }
  n.a[1]++;
  if (n.a[1] < 180) {
    const tx = c.x + Math.cos(n.a[0] / 40) * 400, ty = c.y - 300 + Math.sin(n.a[0] / 30) * 100;
    n.vx += clamp(tx - cx, -100, 100) / 100 * 0.1; n.vy += clamp(ty - cy, -100, 100) / 100 * 0.1;
    n.vx *= 0.98; n.vy *= 0.98;
  } else {
    const l = Math.hypot(c.x - cx, c.y - cy) || 1;
    n.vx = (c.x - cx) / l * 14; n.vy = (c.y - cy) / l * 14;
    n.a[1] = 0;
  }
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(c.y - cy, c.x - cx) - Math.PI / 2;
  n.dir = n.vx > 0 ? 1 : -1;
  npcAnimate(n, 'fly');
}
function aiPrimeSaw(n, p) {
  const head = G.npcs.find(m => m.type === 127 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++;
  const side = n.a[3] ? 1 : -1;
  const ang = n.a[0] / 20 * side;
  const tx = head.x + head.w / 2 + side * 140 + Math.cos(ang) * 60;
  const ty = head.y + head.h / 2 + 80 + Math.sin(ang) * 60;
  n.vx += (tx - (n.x + n.w / 2)) * 0.02;
  n.vy += (ty - (n.y + n.h / 2)) * 0.02;
  n.vx *= 0.95; n.vy *= 0.95;
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(n.vy, n.vx) + Math.PI / 2;
  if (p && n.a[0] % 120 === 0) {
    const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const pt = NAME2PROJ['Death Laser']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 12, Math.sin(ang) * 12, n.damage, 2, n).hostile = true;
  }
}
function aiPrimeVice(n, p) {
  const head = G.npcs.find(m => m.type === 127 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++;
  const side = n.a[3] ? 1 : -1;
  const ang = n.a[0] / 25 * side;
  const tx = head.x + head.w / 2 + side * 120 + Math.cos(ang) * 50;
  const ty = head.y + head.h / 2 + 60 + Math.sin(ang) * 50;
  n.vx += (tx - (n.x + n.w / 2)) * 0.02;
  n.vy += (ty - (n.y + n.h / 2)) * 0.02;
  n.vx *= 0.95; n.vy *= 0.95;
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(n.vy, n.vx) + Math.PI / 2;
  if (p && n.a[0] % 100 === 0) {
    const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const pt = NAME2PROJ['Cursed Flame']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 10, Math.sin(ang) * 10, n.damage, 2, n).hostile = true;
  }
}
function aiPrimeCannon(n, p) {
  const head = G.npcs.find(m => m.type === 127 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++;
  const side = n.a[3] ? 1 : -1;
  const ang = n.a[0] / 30 * side;
  const tx = head.x + head.w / 2 + side * 150 + Math.cos(ang) * 70;
  const ty = head.y + head.h / 2 + 100 + Math.sin(ang) * 70;
  n.vx += (tx - (n.x + n.w / 2)) * 0.02;
  n.vy += (ty - (n.y + n.h / 2)) * 0.02;
  n.vx *= 0.95; n.vy *= 0.95;
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(n.vy, n.vx) + Math.PI / 2;
  if (p && n.a[0] % 150 === 0) {
    const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const pt = NAME2PROJ['Bomb']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 8, Math.sin(ang) * 8, n.damage, 2, n).hostile = true;
    SFX.play.shoot();
  }
}
function aiPrimeLaser(n, p) {
  const head = G.npcs.find(m => m.type === 127 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++;
  const side = n.a[3] ? 1 : -1;
  const ang = n.a[0] / 22 * side;
  const tx = head.x + head.w / 2 + side * 130 + Math.cos(ang) * 55;
  const ty = head.y + head.h / 2 + 90 + Math.sin(ang) * 55;
  n.vx += (tx - (n.x + n.w / 2)) * 0.02;
  n.vy += (ty - (n.y + n.h / 2)) * 0.02;
  n.vx *= 0.95; n.vy *= 0.95;
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(n.vy, n.vx) + Math.PI / 2;
  if (p && n.a[0] % 80 === 0) {
    const ang = Math.atan2(p.y + p.h / 2 - (n.y + n.h / 2), p.x + p.w / 2 - (n.x + n.w / 2));
    const pt = NAME2PROJ['Death Laser']; if (pt) spawnProj(pt, n.x + n.w / 2, n.y + n.h / 2, Math.cos(ang) * 14, Math.sin(ang) * 14, n.damage, 2, n).hostile = true;
    SFX.play.shoot();
  }
}
function aiEoC(n, p) {
  if (!p) return;
  const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2, ph2 = n.life < n.lifeMax / 2;
  n.a[0]++;
  if (G.dayTime && G.time > 100 && !n.leaving) { n.leaving = true; pushMsg('Eye of Cthulhu is leaving...', [175, 75, 255]); }
  if (n.leaving) { n.vy -= 0.2; n.x += n.vx; n.y += n.vy; if (n.y < 0 || n.a[0] > 20000) n.dead = true; return; }
  if (!ph2) {
    // phase 1: hover above the player and dash
    const st = n.a[1];
    if (st === 0) {            // hover
      const tx = c.x + (n.a[2] ? 220 : -220), ty = c.y - 200;
      n.vx += clamp(tx - cx, -60, 60) / 60 * 0.15; n.vy += clamp(ty - cy, -60, 60) / 60 * 0.15; n.vx *= 0.97; n.vy *= 0.97;
      if (n.a[0] > 120) { n.a[0] = 0; n.a[1] = 1; const l = Math.hypot(c.x - cx, c.y - cy) || 1; n.vx = (c.x - cx) / l * 9; n.vy = (c.y - cy) / l * 9; n.a[2] ^= 1; SFX.play.roar(); }
    } else { if (n.a[0] > 45) { n.a[0] = 0; n.a[1] = (n.a[3]++ >= 2) ? 2 : 0; if (n.a[1] === 2) { n.a[1] = 0; n.a[3] = 0; } } }
    n.alphaFx = 0; if (n.frame > 2) n.frame = n.frame % 3;
    n.fc++; n.frame = (n.fc >> 3) % 3;
  } else {
    // phase 2: spinning mouth, faster dashes
    n.fc++; n.frame = 3 + ((n.fc >> 3) % 3);
    const st = n.a[1];
    if (st === 0) { const tx = c.x, ty = c.y - 220; n.vx += clamp(tx - cx, -80, 80) / 80 * 0.25; n.vy += clamp(ty - cy, -80, 80) / 80 * 0.25; n.vx *= 0.96; n.vy *= 0.96; if (n.a[0] > 70) { n.a[0] = 0; n.a[1] = 1; const l = Math.hypot(c.x - cx, c.y - cy) || 1; n.vx = (c.x - cx) / l * 12; n.vy = (c.y - cy) / l * 12; SFX.play.roar(); } }
    else if (n.a[0] > 38) { n.a[0] = 0; n.a[1] = 0; }
  }
  n.x += n.vx; n.y += n.vy;
  n.rot = Math.atan2(c.y - cy, c.x - cx) - Math.PI / 2;
  if (!n.a[1]) n.rot = Math.atan2(n.vy, n.vx) - Math.PI / 2 + (ph2 ? 0 : 0);
  n.dir = n.vx > 0 ? 1 : -1;
  // spawn servants in phase 1
  if (!ph2 && n.a[0] % 200 === 199 && G.npcs.filter(m => m.type === 5).length < 6) { const s = spawnNPC(5, cx, cy + 20); }
}
function aiVulture(n, p) { aiFlyChase(n, p, 0.07, 2.5, 0.1); npcAnimate(n, 'fly'); }
function aiSkeletron(n, p) {
  if (!p) return; const c = playerCenter(p), cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  n.a[0]++; const tx = c.x + Math.cos(n.a[0] / 60) * 250, ty = c.y - 220 + Math.sin(n.a[0] / 40) * 40;
  n.vx += clamp(tx - cx, -80, 80) / 80 * 0.12; n.vy += clamp(ty - cy, -80, 80) / 80 * 0.12; n.vx *= 0.97; n.vy *= 0.97; n.x += n.vx; n.y += n.vy; n.rot = n.vx * 0.04;
}
function aiSkelHand(n, p) {
  const head = G.npcs.find(m => m.type === 35 && !m.dead);
  if (!head) { n.dead = true; return; }
  n.a[0]++; const side = n.a[3] ? 1 : -1; const ang = n.a[0] / 30 * side;
  const tx = head.x + head.w / 2 + side * 110 + Math.cos(ang) * 30, ty = head.y + head.h / 2 + 60 + Math.sin(ang) * 40;
  n.vx += (tx - (n.x + n.w / 2)) * 0.01; n.vy += (ty - (n.y + n.h / 2)) * 0.01; n.vx *= 0.9; n.vy *= 0.9; n.x += n.vx; n.y += n.vy;
}

function updateNPCs() {
  const p = G.player;
  for (const n of G.npcs) {
    if (n.dead) continue;
    n.t++; if (n.hurt > 0) n.hurt--;
    const t = n.type, a = n.aiStyle;
    const tp = nearestTarget(n);
    if (liquidAt(n.x + n.w / 2, n.y + n.h) === 2 && !n.def.lavaImmune && n.aiStyle !== 6 && !n.noGravity) { damageNPC(n, 20, 0, 0); }
    if (a === 6) aiWorm(n, tp);
    else if (t === 46) aiBunny(n, tp);
    else if (a === 1 || a === 15) aiSlime(n, tp);
    else if (a === 2) aiEye(n, tp);
    else if (a === 3) aiFighter(n, tp);
    else if (a === 4) aiEoC(n, tp);
    else if (a === 5) { aiFlyChase(n, tp, 0.1, t === 42 ? 3.0 : 3.5, 0.05); npcAnimate(n, 'fly'); }
    else if (a === 7) aiTown(n, tp);
    else if (a === 8) aiCaster(n, tp);
    else if (a === 9) aiSphere(n, tp);
    else if (a === 10) aiSkull(n, tp);
    else if (a === 11) aiSkeletron(n, tp);
    else if (a === 12) { if (!n.a[3] && !n.a[2]) { n.a[2] = 1; n.a[3] = G.npcs.filter(m => m.type === 36).length % 2; } aiSkelHand(n, tp); }
    else if (a === 13) aiPlant(n, tp);
    else if (a === 14) aiBat(n, tp);
    else if (a === 16) aiFish(n, tp);
    else if (a === 17) aiVulture(n, tp);
    else if (a === 18) aiJelly(n, tp);
    else if (a === 19) aiAntlion(n, tp);
    else if (a === 20) aiSpikeBall(n, tp);
    else if (a === 21) aiBlazingWheel(n, tp);
    else if (a === 22) {
      if (n.type === 75) aiPixie(n, tp);
      else if (n.type === 82) aiWraith(n, tp);
      else aiGastropod(n, tp);
    }
    else if (a === 23) aiCursedHammer(n, tp);
    else if (a === 24) aiBird(n, tp);
    else if (a === 25) aiMimic(n, tp);
    else if (a === 26) aiUnicorn(n, tp);
    else if (a === 27) aiWoF(n, tp);
    else if (a === 28) aiWoFEye(n, tp);
    else if (a === 29) aiTheHungry(n, tp);
    else if (a === 30) aiRetinazer(n, tp);
    else if (a === 31) aiSpazmatism(n, tp);
    else if (a === 32) aiSkeletronPrime(n, tp);
    else if (a === 33) aiPrimeSaw(n, tp);
    else if (a === 34) aiPrimeVice(n, tp);
    else if (a === 35) aiPrimeCannon(n, tp);
    else if (a === 36) aiPrimeLaser(n, tp);
    else if (a === 37) aiWorm(n, tp);
    else if (a === 0) { npcGravity(n); npcMove(n); n.vx *= 0.8; }
    else if (n.noGravity) { aiFlyChase(n, tp, 0.08, 3, 0.05); npcAnimate(n, 'fly'); }
    else aiFighter(n, tp);
    // despawn far hostile
    if (!n.friendly && !n.boss && !WORM_PART[n.type] && !WORM[n.type] && tp && (Math.abs(tp.x - n.x) > 2400 || Math.abs(tp.y - n.y) > 1800)) n.dead = true;
    if (n.y > (World.H - 3) * 16) { n.y = (World.H - 4) * 16; n.vy = 0; }
  }
  G.npcs = G.npcs.filter(n => !n.dead);
}

/* ============================================================
 *                       NATURAL SPAWNING
 * ============================================================ */
function spawnPick(p, tx, ty) {
  const B = World.biome ? World.biome[clamp(tx, 0, World.W - 1)] : 0, bi = Gen.BIOMES;
  const night = !G.dayTime, surf = ty < World.worldSurface, under = ty >= World.worldSurface && ty < World.hellLayer, hell = ty >= World.hellLayer;
  const pool = [];
  if (hell) { pool.push([24, 3], [59, 3], [60, 3], [62, 1]); return pool; }
  if (surf) {
    if (!night) { pool.push([1, 6]); if (B === bi.forest) pool.push([46, 1]); if (B === bi.corrupt) pool.push([47, 3]); if (B === bi.jungle) pool.push([42, 2], [51, 1]); if (B === bi.snow) pool.push([1, 3]); }
    else { pool.push([3, 6], [2, 4]); if (G.bloodMoon) pool.push([3, 8], [2, 8]); if (B === bi.corrupt) pool.push([6, 4], [47, 2]); if (B === bi.jungle) pool.push([42, 3]); }
    if (ty < World.worldSurface * 0.5) pool.push([48, 1]);
  } else if (under) {
    pool.push([1, 4], [49, 4]); if (ty > World.rockLayer) pool.push([21, 4], [44, 2], [10, 2], [16, 1]);
    if (B === bi.corrupt) pool.push([6, 5], [7, 3]); if (B === bi.jungle) pool.push([42, 3], [51, 3], [56, 1], [43, 1]);
  }
  return pool;
}
function trySpawn(p) {
  const hostiles = G.npcs.filter(n => !n.friendly).length;
  if (hostiles >= 10 + (p.hasBuff && p.hasBuff(13) ? 8 : 0) + (G.bloodMoon ? 6 : 0)) return;
  const halfW = G.view.w / 2 + 80, halfH = G.view.h / 2 + 80;
  const px = Math.floor((p.x + p.w / 2) / 16), py = Math.floor((p.y + p.h / 2) / 16);
  for (let tries = 0; tries < 20; tries++) {
    const side = rand.chance(2) ? 1 : -1, dx = Math.floor(halfW / 16) + 2 + rand.next(28), dy = rand.next(-40, 40);
    const tx = px + side * dx, ty0 = py + dy;
    if (tx < 10 || tx > World.W - 10 || ty0 < 10 || ty0 > World.H - 10) continue;
    // find ground below
    let ty = ty0; let found = false;
    if (!isSolid(tx, ty)) { for (let k = 0; k < 40 && ty < World.H - 5; k++, ty++) if (isSolid(tx, ty + 1)) { found = true; break; } }
    if (!found) continue;
    if (isSolid(tx, ty) || isSolid(tx, ty - 1) || isSolid(tx, ty - 2) || isSolid(tx + 1, ty - 1) || isSolid(tx + 1, ty - 2)) continue;
    if (Math.abs(ty * 16 - p.y) < 0 || Math.abs(tx * 16 - p.x) < halfW && Math.abs(ty * 16 - p.y) < halfH) continue;
    const pool = spawnPick(p, tx, ty); if (!pool.length) continue;
    let tot = 0; for (const e of pool) tot += e[1]; let r = Math.random() * tot, type = pool[0][0];
    for (const e of pool) { r -= e[1]; if (r <= 0) { type = e[0]; break; } }
    const d = DATA.npcs[type]; if (!d) continue;
    const flying = d.noGravity;
    const water = World.liq[ix(tx, ty)] > 0;
    if (water && !flying) continue;
    const n = spawnNPC(type, tx * 16 + 8, flying ? (ty - 3) * 16 : (ty + 1) * 16 - 1);
    if (n) { pickSlime(n, World.biome[tx], ty); } return;
  }
  // fish in water
  if (rand.chance(6)) {
    const tx = px + rand.next(-70, 70), ty = py + rand.next(-30, 30);
    if (inb(tx, ty) && World.liq[ix(tx, ty)] && !World.lava[ix(tx, ty)] && World.liq[ix(tx, ty + 1)] && World.liq[ix(tx, ty + 2)] && Math.abs(tx * 16 - p.x) > halfW) {
      const B = World.biome[tx]; spawnNPC(B === Gen.BIOMES.corrupt ? 57 : (ty > World.rockLayer && rand.chance(3) ? 58 : 55), tx * 16 + 8, ty * 16 + 8);
    }
  }
}

/* ============================================================
 *                       PROJECTILES
 * ============================================================ */
const NAME2PROJ = {}; for (const i in DATA.projs) if (DATA.projs[i].name && !NAME2PROJ[DATA.projs[i].name]) NAME2PROJ[DATA.projs[i].name] = +i;
const SAND_TILE = { 31: 53, 42: 53, 39: 59, 56: 112, 65: 112, 67: 116, 68: 116, 71: 123, 40: 0 };
const DRILL_POWER = { 57: [0, 100], 58: [0, 110], 61: [0, 150], 59: [100, 0], 60: [110, 0], 62: [150, 0] };

function spawnProj(type, x, y, vx, vy, dmg, kb, owner, src) {
  const d = DATA.projs[type] || DATA.projs[1]; if (!d) return null;
  const pr = { type, def: d, x: x - d.width / 2, y: y - d.height / 2, w: d.width, h: d.height, vx, vy, damage: dmg, kb: kb || 0, hostile: !!d.hostile && !d.friendly, owner, rot: Math.atan2(vy, vx), t: 0, hits: 0, frame: 0, life: (d.timeLeft || 3600), dead: false, hitSet: new Set(), src };
  const a = d.aiStyle || 0;
  if (a === 6) pr.life = 100; else if (a === 4) pr.life = 25; else if (a === 12) pr.life = 40; else if (a === 16) pr.life = 180; else if (a === 18) pr.life = 90; else if (a === 19) pr.life = (src && src.useAnimation) || 24; else if (a === 5) pr.life = 400; else if (a === 8 || a === 9) pr.life = 200; else if (a === 20) pr.life = 2;
  if (a === 7) { for (const o of G.projs) if (o.def.aiStyle === 7 && o.owner === owner && !o.dead) o.dead = true; }
  pr.speed = Math.hypot(vx, vy) || 1; pr.dirX = vx / pr.speed; pr.dirY = vy / pr.speed;
  if (a === 19) { pr.ox = x; pr.oy = y; }
  G.projs.push(pr); return pr;
}
function explode(pr, r, dmg) {
  const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2, tx = Math.floor(cx / 16), ty = Math.floor(cy / 16);
  SFX.play.boom(); G.shake = Math.max(G.shake, 10);
  for (let i = 0; i < 30; i++) addDust(cx, cy, rand.chance(2) ? 6 : 31, rand.f() * 10 - 5, rand.f() * 10 - 5, 1.4);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (i * i + j * j > r * r + 1 || !inb(tx + i, ty + j)) continue;
    const t = getT(tx + i, ty + j); if (t === AIR) continue;
    if (pr.hostile || t === 21 || t === 26 || t === 31 || t === 88 || TILE[t].dungeon) continue;     // no altar/orb/dungeon/chest damage
    destroyTile(tx + i, ty + j);
    if (i * i + j * j <= (r - 1) * (r - 1)) { if (getW(tx + i, ty + j)) killWall(tx + i, ty + j); }
  }
  const box = { x: cx - r * 16, y: cy - r * 16, w: r * 32, h: r * 32 };
  for (const n of G.npcs) if (!n.dead && !n.dontTakeDamage && !n.friendly && aabb(box, n)) damageNPC(n, dmg, 8, n.x > cx ? 1 : -1, false);
  const p = G.player; if (!p.dead && aabb(box, p)) hurtPlayer(p, Math.round(dmg * 0.6), p.x > cx ? 1 : -1);
  Light.skyDirty = true; pr.dead = true;
}
function updateProjs() {
  const P = G.player;
  for (const pr of G.projs) {
    if (pr.dead) continue;
    const d = pr.def, a = d.aiStyle || 0; pr.t++; pr.life--;
    const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
    let move = true, tileDie = d.tileCollide !== false;
    if (a === 1) { if (pr.t > 15 && !pr.hostile && pr.w >= 8) pr.vy = Math.min(pr.vy + 0.1, 16); pr.rot = Math.atan2(pr.vy, pr.vx); if (pr.type === 2 || pr.type === 41) addDust(cx, cy, 6, 0, 0); }
    else if (a === 2) { pr.rot += 0.4 * (pr.vx > 0 ? 1 : -1); if (pr.t > 15) pr.vy = Math.min(pr.vy + 0.2, 14); }
    else if (a === 3) {   // boomerang
      pr.rot += 0.4;
      if (pr.t > 28) { pr.ret = true; }
      if (pr.ret) { const dx = P.x + P.w / 2 - cx, dy = P.y + P.h / 2 - cy, l = Math.hypot(dx, dy) || 1; pr.vx += dx / l * 0.8; pr.vy += dy / l * 0.8; const s = Math.hypot(pr.vx, pr.vy); if (s > pr.speed * 1.1) { pr.vx *= pr.speed * 1.1 / s; pr.vy *= pr.speed * 1.1 / s; } if (l < 24) pr.dead = true; pr.hitSet.clear(); tileDie = false; }
      if (pr.type === 19) addDust(cx, cy, 6, 0, 0);
    }
    else if (a === 4) { pr.vx *= 0.97; pr.vy *= 0.97; }
    else if (a === 5) { pr.rot += 0.3; if (pr.type === 12) { pr.vy = Math.min(pr.vy + 0.1, 10); } addDust(cx, cy, 15, 0, 0); if (pr.t % 4 === 0) addDust(cx, cy, 58, rand.f() - 0.5, rand.f() - 0.5); }
    else if (a === 6) { pr.vx *= 0.95; pr.vy *= 0.95; tileDie = false; addDust(cx, cy, pr.type === 11 ? 14 : 45, rand.f() * 2 - 1, rand.f() * 2 - 1); if (pr.type === 10 || pr.type === 11) purify(cx, cy, pr.type === 10); }
    else if (a === 7 || a === 13) hookAi(pr, P, a);
    else if (a === 8) { addDust(cx, cy, pr.type === 27 ? 33 : 6, 0, 0); pr.rot = Math.atan2(pr.vy, pr.vx); }
    else if (a === 9) { // magic missile / flamelash: home toward cursor
      const mx = G.mouse.x + G.cam.x, my = G.mouse.y + G.cam.y, dx = mx - cx, dy = my - cy, l = Math.hypot(dx, dy) || 1;
      if (pr.t > 3 && pr.owner === P && G.mouse.l) { pr.vx += dx / l * 0.6; pr.vy += dy / l * 0.6; const s = Math.hypot(pr.vx, pr.vy); if (s > pr.speed) { pr.vx *= pr.speed / s; pr.vy *= pr.speed / s; } }
      pr.rot = Math.atan2(pr.vy, pr.vx); addDust(cx, cy, pr.type === 34 ? 6 : 15, 0, 0);
    }
    else if (a === 10) { pr.vy = Math.min(pr.vy + 0.41, 10); if (pr.t > 2 && boxHits(pr.x + pr.vx, pr.y + pr.vy, pr.w, pr.h, false)) { const tt = SAND_TILE[pr.type], tx = Math.floor(cx / 16), ty = Math.floor(cy / 16); if (tt) { for (let k = -1; k < 2; k++) if (getT(tx, ty + k) === AIR && placeTile(tx, ty + k, tt, 0)) { neighbourCheck(tx, ty + k); break; } } pr.dead = true; } tileDie = false; }
    else if (a === 11) { const ang = G.tick / 25; pr.x = P.x + P.w / 2 - pr.w / 2 + Math.cos(ang) * 40; pr.y = P.y - 30 + Math.sin(ang) * 10 - pr.h / 2; move = false; pr.life = 9999; if (!P.hasBuff(19)) pr.dead = true; }
    else if (a === 12) { pr.vy += 0.07; pr.vx *= 0.985; addDust(cx, cy, 33, 0, 0); }
    else if (a === 14) { pr.vy = Math.min(pr.vy + 0.2, 12); pr.vx *= 0.995; pr.rot += pr.vx * 0.05; if (pr.type === 50 || pr.type === 53) { pr.vx *= 0.9; if (pr.type === 53 && boxHits(pr.x + pr.vx, pr.y + pr.vy, pr.w, pr.h, false)) { pr.vx = pr.vy = 0; move = false; pr.life = 9999; } } tileDie = false; bounce(pr, 0.6); move = false; pr.x += pr.vx; pr.y += pr.vy; if (pr.type === 50 || pr.type === 53) { Light.extra.push({ x: cx / 16, y: cy / 16, r: 0.9, g: 0.9, b: 0.5 }); } }
    else if (a === 15) flail(pr, P);
    else if (a === 16) { pr.vy = Math.min(pr.vy + 0.2, 12); pr.vx *= 0.97; pr.rot += pr.vx * 0.06; tileDie = false; bounce(pr, 0.4); move = false; pr.x += pr.vx; pr.y += pr.vy; if (pr.life <= 0) { const n = d.name; explode(pr, n === 'Dynamite' ? 7 : n === 'Grenade' ? 3 : 4, n === 'Dynamite' ? 250 : n === 'Grenade' ? 60 : 120); continue; } if (pr.t % 3 === 0) addDust(cx + Math.cos(pr.rot - 1.57) * 8, cy + Math.sin(pr.rot - 1.57) * 8, 6, 0, -1, 0.7); }
    else if (a === 17) { pr.vy = Math.min(pr.vy + 0.2, 10); if (pr.vy === 0 || boxHits(pr.x, pr.y + 2, pr.w, pr.h, true, pr.y + pr.h)) pr.dead = true; tileDie = false; }
    else if (a === 18) { pr.rot += 0.5; pr.vx *= 0.99; pr.vy *= 0.99; }
    else if (a === 19) {    // spears / lances: held by owner
      const prog = 1 - pr.life / ((pr.src && pr.src.useAnimation) || 24), ext = (prog < 0.5 ? prog : 1 - prog) * 2;
      const o = pr.owner || P, ox = o.x + o.w / 2, oy = o.y + o.h / 2 - 4, len = (pr.src && pr.src.width || 30) * (0.3 + ext * 0.9);
      pr.x = ox + pr.dirX * len - pr.w / 2; pr.y = oy + pr.dirY * len - pr.h / 2; pr.rot = Math.atan2(pr.dirY, pr.dirX); pr.vx = pr.vy = 0; move = false; tileDie = false;
      pr.hitSet = pr.hitSet;
    }
    else if (a === 20) { drillAi(pr, P); move = false; tileDie = false; }
    else if (a === 21) { pr.vx *= 0.98; pr.vy *= 0.98; pr.vy -= 0.05; pr.rot = Math.atan2(pr.vy, pr.vx); tileDie = false; }
    else if (a === 22) { pr.vy = Math.min(pr.vy + 0.15, 10); pr.vx *= 0.99; if (pr.t > 10 && boxHits(pr.x + pr.vx, pr.y + pr.vy, pr.w, pr.h, false)) pr.dead = true; }
    else if (a === 23) { pr.vx *= 0.95; pr.vy *= 0.95; pr.life = Math.min(pr.life, 120); addDust(cx, cy, 6, 0, 0); tileDie = false; }
    else if (a === 24) { pr.rot += 0.2; pr.vx *= 0.99; pr.vy *= 0.99; if (pr.t % 3 === 0) addDust(cx, cy, 15, rand.f() - 0.5, rand.f() - 0.5); }
    else if (a === 25) { pr.vy += 0.4; pr.vx *= 0.99; pr.rot += pr.vx * 0.02; if (pr.t > 20 && boxHits(pr.x, pr.y, pr.w, pr.h, true)) { explode(pr, 5, 150); } }
    else if (a === 26) { pr.vy = Math.min(pr.vy + 0.2, 8); pr.vx *= 0.98; pr.rot = Math.atan2(pr.vy, pr.vx); }
    else if (a === 0) { pr.rot = Math.atan2(pr.vy, pr.vx); }
    if (pr.hostile && a === 18) pr.rot += 0.3;
    { const lc = [0, 0, 0]; if (Light.projColor(pr.type, d.light, lc)) Light.extra.push({ x: cx / 16, y: cy / 16, r: lc[0], g: lc[1], b: lc[2] }); }
    // movement + tile collision
    if (move) {
      const steps = Math.max(1, Math.ceil(Math.hypot(pr.vx, pr.vy) / 6));
      for (let s = 0; s < steps && !pr.dead; s++) {
        pr.x += pr.vx / steps; pr.y += pr.vy / steps;
        if (tileDie && boxHits(pr.x + 2, pr.y + 2, Math.max(1, pr.w - 4), Math.max(1, pr.h - 4), false)) {
          pr.dead = true; SFX.play.dig();
          if (a !== 5) for (let i = 0; i < 3; i++) addDust(pr.x + pr.w / 2, pr.y + pr.h / 2, 1, rand.f() - 0.5, rand.f() - 0.5);
          if (a === 5 || pr.type === 12) for (let i = 0; i < 10; i++) addDust(pr.x + pr.w / 2, pr.y + pr.h / 2, 15, rand.f() * 4 - 2, rand.f() * 4 - 2);
        }
      }
    }
    if (pr.life <= 0 && a !== 16) pr.dead = true;
    if (pr.x < 0 || pr.y < 0 || pr.x > World.W * 16 || pr.y > World.H * 16) pr.dead = true;
    // water slows
    // damage to NPCs (friendly projectiles)
    if (!pr.dead && !pr.hostile && pr.damage > 0 && a !== 7 && a !== 11 && a !== 20) {
      for (const n of G.npcs) {
        if (n.dead || n.dontTakeDamage || (n.friendly && n.townNPC && pr.owner === P && false) || pr.hitSet.has(n)) continue;
        if (n.friendly) continue;
        if (aabb(pr, n)) {
          pr.hitSet.add(n);
          const crit = Math.random() < 0.04;
          damageNPC(n, Math.round(pr.damage * (0.9 + Math.random() * 0.2)), pr.kb, pr.vx >= 0 ? 1 : -1, crit);
          if (a === 5 || a === 8 && pr.type === 15) { }
          pr.hits++;
          const pen = d.penetrate;
          if (!(pen === -1 || pen > pr.hits)) { if (a !== 19) pr.dead = true; break; }
        }
      }
    }
  }
  G.projs = G.projs.filter(p => !p.dead);
  if (G.projs.length > 800) G.projs.splice(0, G.projs.length - 800);
  // grapple: pull player
  const hk = G.projs.find(p => p.def.aiStyle === 7 && p.attached && p.owner === P);
  P.hooked = !!hk;
  if (hk) {
    const dx = hk.x + hk.w / 2 - (P.x + P.w / 2), dy = hk.y + hk.h / 2 - (P.y + P.h / 2), l = Math.hypot(dx, dy) || 1;
    if (G.keyPressed['Space'] || P.dead) { hk.dead = true; P.vy = -5.5; }
    else if (l < 24) { P.vx = 0; P.vy = 0; } else { P.vx = dx / l * 11; P.vy = dy / l * 11; }
    P.fallStart = P.y / 16; P.jump = 0;
  }
}
function bounce(pr, e) {
  const nx = pr.x + pr.vx;
  if (boxHits(nx, pr.y, pr.w, pr.h, false)) { pr.vx = -pr.vx * e; }
  const ny = pr.y + pr.vy;
  if (boxHits(pr.x, ny, pr.w, pr.h, pr.vy > 0, pr.y + pr.h)) { if (Math.abs(pr.vy) > 1) pr.vy = -pr.vy * e; else pr.vy = 0; pr.vx *= 0.9; }
}
function hookAi(pr, P, a) {
  const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
  if (a === 13) { // harpoon: out, then back
    pr.rot = Math.atan2(pr.vy, pr.vx);
    if (pr.t > 20 || pr.ret) { pr.ret = true; const dx = P.x + P.w / 2 - cx, dy = P.y + P.h / 2 - cy, l = Math.hypot(dx, dy) || 1; pr.vx = dx / l * 14; pr.vy = dy / l * 14; if (l < 20) pr.dead = true; }
    return;
  }
  pr.rot = Math.atan2(pr.vy, pr.vx) + Math.PI / 2;
  if (pr.attached) { pr.vx = pr.vy = 0; pr.life = 9999; pr.t2 = 1; return; }
  const dx = cx - (P.x + P.w / 2), dy = cy - (P.y + P.h / 2);
  if (Math.hypot(dx, dy) > 380) { pr.dead = true; return; }
  if (boxHits(pr.x + pr.vx, pr.y + pr.vy, pr.w, pr.h, false)) { pr.attached = true; pr.vx = pr.vy = 0; SFX.play.dig(); }
}
function flail(pr, P) {
  const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2, ox = P.x + P.w / 2, oy = P.y + P.h / 2;
  pr.rot += 0.3; pr.hitSet.clear(); pr.life = 9999;
  const maxLen = 150;
  if (!pr.ret) { const dist = Math.hypot(cx - ox, cy - oy); if (pr.t > 25 || dist > maxLen) pr.ret = true; pr.vy += 0.05; }
  else { const dx = ox - cx, dy = oy - cy, l = Math.hypot(dx, dy) || 1; pr.vx = dx / l * 12; pr.vy = dy / l * 12; if (l < 24) pr.dead = true; }
  if (G.keyPressed['Space'] && false) pr.dead = true;
}
function drillAi(pr, P) {
  const it = P.inv[P.sel], o = P; pr.life = 2;
  if (!G.mouse.l || !it || P.dead || G.ui.inv) { pr.dead = true; return; }
  const ox = o.x + o.w / 2, oy = o.y + o.h / 2, mx = G.mouse.x + G.cam.x - ox, my = G.mouse.y + G.cam.y - oy, l = Math.hypot(mx, my) || 1;
  const reach = Math.min(l, 40); pr.x = ox + mx / l * reach - pr.w / 2; pr.y = oy + my / l * reach - pr.h / 2; pr.rot = Math.atan2(my, mx); P.dir = mx > 0 ? 1 : -1;
  P.itemAnim = Math.max(P.itemAnim, 2); P.itemAnimMax = 10; pr.life = 2;
  const pw = DRILL_POWER[pr.type] || [0, 0];
  const tx = Math.floor((pr.x + pr.w / 2 + mx / l * 14) / 16), ty = Math.floor((pr.y + pr.h / 2 + my / l * 14) / 16);
  if (pr.t % 6 === 0) {
    const t = getT(tx, ty);
    if (t !== AIR) {
      if (t === 5 && pw[1]) { if (hitTile(tx, ty, pw[1], 'axe')) chopTree(tx, ty); SFX.play.dig(); }
      else if (pw[0] && t !== 5 && pw[0] >= tilePickReq(t)) { if (hitTile(tx, ty, pw[0] * 1.2, 'pick')) destroyTile(tx, ty); SFX.play.dig(); addDust(tx * 16 + 8, ty * 16 + 8, dustForTile(t)); }
    }
  }
}
function purify(cx, cy, good) {
  const tx = Math.floor(cx / 16), ty = Math.floor(cy / 16), M = { 25: 1, 23: 2, 24: 3, 32: 3 };
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const k = ix(tx + i, ty + j); if (!inb(tx + i, ty + j)) continue; const t = World.tile[k]; if (good) { if (t === 25) World.tile[k] = 1; else if (t === 23) World.tile[k] = 2; else if (t === 24) World.tile[k] = 3; } else { if (t === 1) World.tile[k] = 25; else if (t === 2) World.tile[k] = 23; } }
}

/* ============================================================
 *                 DUST / GORE / TEXT / TICK
 * ============================================================ */
function updateEffects() {
  for (const d of G.dusts) { d.t++; d.x += d.vx; d.y += d.vy; d.vx *= 0.96; d.vy = d.vy * 0.96 + (d.type === 6 || d.type === 15 ? -0.02 : 0.05); }
  G.dusts = G.dusts.filter(d => d.t < d.life);
  for (const g of G.gores) { g.t++; g.vy = Math.min(g.vy + 0.2, 10); g.rot += g.vr; const e = { x: g.x - 4, y: g.y - 4, w: 8, h: 8, vx: g.vx, vy: g.vy }; moveBox(e); if (e.onGround) { e.vx *= 0.85; g.vr *= 0.8; } g.x = e.x + 4; g.y = e.y + 4; g.vx = e.vx; g.vy = e.vy; }
  G.gores = G.gores.filter(g => g.t < 900);
  for (const t of G.texts) { t.y += t.vy; t.vy *= 0.96; t.t--; }
  G.texts = G.texts.filter(t => t.t > 0);
  for (const m of G.msgs) m.t--; G.msgs = G.msgs.filter(m => m.t > 0);
}

function updateWorld() {
  const p = G.player; G.tick++;
  Light.extra.length = 0;
  G.timeStep();
  Light.dayColor = G.skyColor(); Light.dayTime = G.dayTime;
  p.hasBuff = t => p.buffs.some(b => b.t === t);
  updatePlayer(p);
  if (!p.dead) { itemTick(p); meleeStep(p); }
  updateNPCs(); updateProjs(); updateDrops(); updateEffects();
  if (G.tick % 30 === 0 && !p.dead) trySpawn(p);
  hitDecay();
  liquidStep();
  // fallen stars at night
  if (!G.dayTime && G.tick % 600 === 0 && Math.random() < 0.4) { const x = p.x + (Math.random() - 0.5) * 1600; spawnProj(12, x, 0, (Math.random() - 0.5) * 3, 6, 0, 0, null).hostile = false; }
  if (G.tick % 300 === 0 && p.life < p.lifeMax) { /* idle regen handled in player update */ }
  // near-water flag for crafting
  p.nearWater = false;
  const cx = Math.floor((p.x + p.w / 2) / 16), cy = Math.floor((p.y + p.h / 2) / 16);
  for (let j = -3; j <= 3 && !p.nearWater; j++) for (let i = -4; i <= 4; i++) { if (inb(cx + i, cy + j) && World.liq[ix(cx + i, cy + j)] && !World.lava[ix(cx + i, cy + j)]) { p.nearWater = true; break; } }
  // camera
  const v = G.view, tx = p.x + p.w / 2 - v.w / 2, ty = p.y + p.h / 2 - v.h / 2;
  G.cam.x += (tx - G.cam.x) * 0.2; G.cam.y += (ty - G.cam.y) * 0.2;
  if (Math.abs(tx - G.cam.x) > 400) G.cam.x = tx; if (Math.abs(ty - G.cam.y) > 400) G.cam.y = ty;
  G.cam.x = clamp(G.cam.x, 0, Math.max(0, World.W * 16 - v.w)); G.cam.y = clamp(G.cam.y, 0, Math.max(0, World.H * 16 - v.h));
  if (G.shake > 0) G.shake--;
}
