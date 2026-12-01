/* ============================================================
 * game.js — game state, player physics, items, inventory, crafting, combat
 * ============================================================ */
'use strict';

const NAME2ITEM = {}, NAME2NPC = {};
for (const i in ITEM) NAME2ITEM[ITEM[i].name] = +i;
for (const i in DATA.npcs) if (DATA.npcs[i].name) NAME2NPC[DATA.npcs[i].name] = +i;
const IT = n => NAME2ITEM[n] || 0;
/* Item.cs: items drawn with a colour tint (Gel is blue) */
const ITEM_TINT = {}; if (NAME2ITEM['Gel']) ITEM_TINT[NAME2ITEM['Gel']] = [0, 80, 255, 100];
const NP = n => NAME2NPC[n] || 0;

const G = {
  player: null, npcs: [], projs: [], drops: [], gores: [], dusts: [], texts: [],
  tick: 0, time: 13500, dayTime: true, day: 1, bloodMoon: false,
  mouse: { x: 0, y: 0, tx: 0, ty: 0, l: false, r: false, lp: false, rp: false, wheel: 0 },
  keys: {}, keyPressed: {}, cam: { x: 0, y: 0 }, view: { w: 960, h: 540 }, zoom: 1,
  mode: 'title',     // title | create | play
  ui: { inv: false, chest: null, craft: 0, audit: false, spawn: false, items: false, help: false, map: false, chat: null },
  swingId: 0, shake: 0, paused: false, creative: false,
};
const WING_TIME = 100;
const DAY_LEN = 54000, NIGHT_LEN = 32400;

/* ---------- items ---------- */
const mkItem = (id, n) => id ? { id, n: n || 1 } : null;
const maxStack = id => (ITEM[id] && ITEM[id].maxStack) || 1;
const COIN = { 71: 1, 72: 100, 73: 10000, 74: 1000000 };

function addItemToArr(arr, id, n, from, to) {
  from = from || 0; to = to === undefined ? 40 : to;
  const ms = maxStack(id);
  for (let i = from; i < to && n > 0; i++) { const s = arr[i]; if (s && s.id === id && s.n < ms) { const m = Math.min(ms - s.n, n); s.n += m; n -= m; } }
  for (let i = from; i < to && n > 0; i++) { if (!arr[i]) { const m = Math.min(ms, n); arr[i] = { id, n: m }; n -= m; } }
  return n;
}
const isAmmoItem = id => { const d = ITEM[id]; return !!(d && d.ammo > 0 && !d.notAmmo && !COIN[id]); };
function giveItem(p, id, n) {
  if (COIN[id]) { p.coinValue = (p.coinValue || 0); }
  let left = n;
  if (COIN[id]) left = addItemToArr(p.inv, id, left, 40, 44);
  else {
    if (isAmmoItem(id)) { left = addItemToArr(p.inv, id, left, 44, 48); }
    // hotbar first, then main
    left = addItemToArr(p.inv, id, left, 0, 40);
  }
  if (COIN[id]) normalizeCoins(p);
  return left;
}
function normalizeCoins(p) {
  let total = 0; for (let i = 40; i < 44; i++) { const s = p.inv[i]; if (s) total += COIN[s.id] * s.n; }
  for (let i = 40; i < 44; i++) p.inv[i] = null;
  const ids = [74, 73, 72, 71];
  for (let k = 0; k < 4; k++) { const v = COIN[ids[k]]; const n = Math.floor(total / v); total -= n * v; if (n > 0) p.inv[40 + (3 - k)] = { id: ids[k], n }; }
  // slots 40..43 hold copper,silver,gold,platinum in that order
}
function coinTotal(p) { let t = 0; for (let i = 40; i < 44; i++) { const s = p.inv[i]; if (s) t += COIN[s.id] * s.n; } return t; }
function countItem(p, id) { let n = 0; for (let i = 0; i < 48; i++) { const s = p.inv[i]; if (s && s.id === id) n += s.n; } return n; }
function takeItem(p, id, n) { for (let i = 0; i < 48 && n > 0; i++) { const s = p.inv[i]; if (s && s.id === id) { const m = Math.min(n, s.n); s.n -= m; n -= m; if (!s.n) p.inv[i] = null; } } }

/* ---------- player ---------- */
function newPlayer(app) {
  const p = {
    x: 0, y: 0, vx: 0, vy: 0, w: 20, h: 42, dir: 1, onGround: false, jump: 0,
    life: 100, lifeMax: 100, mana: 20, manaMax: 20, defense: 0,
    inv: new Array(48).fill(null), armor: new Array(8).fill(null), vanity: new Array(3).fill(null), sel: 0,
    itemAnim: 0, itemAnimMax: 0, itemTime: 0, immune: 0, dead: 0, fallStart: 0,
    legFrame: 0, legCounter: 0, bodyFrame: 0, wet: false, lavaWet: false,
    buffs: [], app: app || defaultAppearance(), regenT: 0, manaT: 0, breath: 200, mouseItem: null, name: 'Terrarian', dropDown: 0, swing: 0,
    chat: null, talkNpc: null, bannerTimer: 0,
  };
  p.inv[0] = mkItem(IT('Iron Shortsword'), 1); p.inv[1] = mkItem(IT('Iron Pickaxe'), 1); p.inv[2] = mkItem(IT('Iron Axe'), 1);
  return p;
}
function defaultAppearance() {
  return { hair: 0, hairColor: [215, 90, 55], skin: [255, 125, 90], eye: [105, 90, 75], shirt: [175, 165, 140], undershirt: [160, 180, 215], pants: [255, 230, 175], shoes: [160, 105, 60], female: false };
}

const HOTBAR = 10;
function heldItem(p) { return p.mouseItem && false || p.inv[p.sel]; }

function boxHits(x, y, w, h, platforms, prevBottom) {
  const x0 = Math.floor(x / 16), x1 = Math.floor((x + w - 0.001) / 16), y0 = Math.floor(y / 16), y1 = Math.floor((y + h - 0.001) / 16);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const t = getT(i, j);
    if (t === AIR) continue;
    const d = TILE[t];
    if (d.solid && !d.top) return true;
    if (platforms && d.top && prevBottom <= j * 16 + 0.5) return true;
  }
  return false;
}
/* move a box with simple axis separated collision; returns collision flags */
function moveBox(e, opt) {
  opt = opt || {};
  let vx = e.vx, vy = e.vy; e.hitX = e.hitY = false; e.onGround = false;
  if (opt.noclip) { e.x += vx; e.y += vy; return; }
  // X
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(vx), Math.abs(vy)) / 8));
  const sx = vx / steps, sy = vy / steps;
  for (let s = 0; s < steps; s++) {
    if (sx) {
      e.x += sx;
      if (boxHits(e.x, e.y, e.w, e.h, false)) {
        // step up one tile?
        let stepped = false;
        if (opt.stepUp && e.vy >= 0 && (e.wasGround || e.onGround)) {
          for (let up = 2; up <= 16 + 2; up += 2) {
            if (!boxHits(e.x, e.y - up, e.w, e.h, false)) { e.y -= up; stepped = true; break; }
          }
          if (stepped && up_clear(e)) { /* ok */ }
        }
        if (!stepped) {
          if (sx > 0) e.x = Math.floor((e.x + e.w) / 16) * 16 - e.w - 0.01; else e.x = Math.floor(e.x / 16) * 16 + 16 + 0.01;
          e.hitX = true; e.vx = 0; vx = 0;
        }
      }
    }
    if (sy) {
      const prevBottom = e.y + e.h;
      e.y += sy;
      const plat = sy > 0 && !opt.dropDown;
      if (boxHits(e.x, e.y, e.w, e.h, plat, prevBottom)) {
        if (sy > 0) { e.y = Math.floor((e.y + e.h - 0.001) / 16) * 16 - e.h - 0.001; e.onGround = true; }
        else e.y = Math.floor(e.y / 16) * 16 + 16 + 0.001;
        e.hitY = true; e.vy = 0; vy = 0; break;
      }
    }
  }
  if (!e.onGround && e.vy >= 0 && boxHits(e.x, e.y + 0.5, e.w, e.h, !opt.dropDown, e.y + e.h)) e.onGround = true;
  if (e.x < 16) { e.x = 16; e.vx = 0; } if (e.x + e.w > (World.W - 1) * 16) { e.x = (World.W - 1) * 16 - e.w; e.vx = 0; }
  if (e.y < 16) { e.y = 16; if (e.vy < 0) e.vy = 0; }
}
function up_clear() { return true; }

function liquidAt(px, py) { const x = Math.floor(px / 16), y = Math.floor(py / 16); if (!inb(x, y)) return 0; const k = ix(x, y); return World.liq[k] ? (World.lava[k] ? 2 : 1) : 0; }
function aabb(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

/* ---------- armor / stats ---------- */
function recalcPlayer(p) {
  let def = 0, accSpeed = 0, regen = 0, maxRun = 3, jumpBoost = 0, wings = null;
  p.flags = {};
  for (let i = 0; i < 8; i++) {
    const s = p.armor[i]; if (!s) continue; const it = ITEM[s.id]; if (!it) continue;
    def += it.defense || 0;
    if (it.accessory) { p.flags[it.name] = true; if (it.name === 'Hermes Boots') maxRun = 5.6; if (/Wings/.test(it.name)) wings = it; }
    if (it.lifeRegen) regen += it.lifeRegen;
  }
  p.defense = def; p.maxRun = maxRun; p.regenBonus = regen;
  p.jumpBonus = p.flags['Cloud in a Bottle'] ? 1 : 0; p.wings = wings;
  p.lifeMax = Math.max(100, p.lifeMaxBase || 100); p.manaMax = Math.max(20, p.manaMaxBase || 20);
  if (p.life > p.lifeMax) p.life = p.lifeMax;
}

function hurtPlayer(p, dmg, dir, src) {
  if (p.immune > 0 || p.dead) return false;
  let d = Math.max(1, Math.round(dmg - p.defense * 0.5));
  if (p.hasBuff(14)) d = Math.max(1, d - 0);
  p.life -= d; p.immune = 40;
  if (dir) { p.vx = dir * 4.5; p.vy = -3.5; p.hurtDir = dir; p.knockT = 14; }
  SFX.play.hurt(); G.shake = 6;
  addText(p.x + p.w / 2, p.y, '' + d, [255, 80, 80]);
  for (let i = 0; i < 8; i++) addDust(p.x + p.w / 2, p.y + p.h / 2, 5, rand.f() * 4 - 2, rand.f() * 4 - 2);
  if (p.life <= 0) { p.life = 0; killPlayer(p, src); }
  return true;
}
function killPlayer(p, src) {
  p.dead = 600; SFX.play.kill();
  for (let i = 0; i < 40; i++) addDust(p.x + p.w / 2, p.y + p.h / 2, 5, rand.f() * 8 - 4, rand.f() * 8 - 4);
  // gore: head, arm, leg pieces
  for (const g of [1, 2, 3, 4]) spawnGore(p.x + p.w / 2, p.y + p.h / 2, g, rand.f() * 6 - 3, -rand.f() * 5);
  // lose money
  const lost = Math.floor(coinTotal(p) / 2);
  if (lost > 0) { for (let i = 40; i < 44; i++) p.inv[i] = null; const keep = coinTotal(p); addCoinsValue(p, 0); addCoinsValue(p, coinTotal(p) === 0 ? 0 : 0); }
  G.messages = G.messages || []; pushMsg(p.name + ' was slain...', [255, 25, 25]);
}
function addCoinsValue(p, v) { let t = coinTotal(p) + v; for (let i = 40; i < 44; i++) p.inv[i] = null; const ids = [74, 73, 72, 71]; for (let k = 0; k < 4; k++) { const n = Math.floor(t / COIN[ids[k]]); t -= n * COIN[ids[k]]; if (n) p.inv[40 + 3 - k] = { id: ids[k], n }; } }

/* ---------- buffs ---------- */
const BuffInfo = {
  1: { n: 'Obsidian Skin', d: 'Immune to lava' }, 2: { n: 'Regeneration', d: 'Provides life regeneration' }, 3: { n: 'Swiftness', d: '25% increased movement speed' },
  4: { n: 'Gills', d: 'Breathe water instead of air' }, 5: { n: 'Ironskin', d: 'Increase defense by 8' }, 6: { n: 'Mana Regeneration', d: 'Increased mana regeneration rate' },
  7: { n: 'Magic Power', d: '20% increased magic damage' }, 8: { n: 'Featherfall', d: 'Press UP or DOWN to control speed of descent' }, 9: { n: 'Spelunker', d: 'Treasure and ore is shown' },
  10: { n: 'Invisibility', d: 'Grants invisibility' }, 11: { n: 'Shine', d: 'Emitting light' }, 12: { n: 'Night Owl', d: 'Increased night vision' }, 13: { n: 'Battle', d: 'Increased enemy spawn rate' },
  14: { n: 'Thorns', d: 'Attackers also take damage' }, 15: { n: 'Water Walking', d: 'Press DOWN to enter water' }, 16: { n: 'Archery', d: '20% increased arrow damage' }, 17: { n: 'Hunter', d: 'Shows the location of enemies' },
  18: { n: 'Gravitation', d: 'Press UP to reverse gravity' }, 19: { n: 'Shadow Orb', d: 'A magical orb that provides light' }, 20: { n: 'Poisoned', d: 'Slowly losing life' }, 21: { n: 'Potion Sickness', d: 'Cannot consume anymore healing potions' },
  22: { n: 'Darkness', d: 'Decreased vision' }, 23: { n: 'Cursed', d: 'Cannot use any items' }, 24: { n: 'On Fire!', d: 'Slowly losing life' }, 25: { n: 'Tipsy', d: 'Melee abilities are increased, defense is decreased' },
  26: { n: 'Well Fed', d: 'Minor improvements to all stats' }, 27: { n: 'Fairy', d: 'A fairy is following you' }, 28: { n: 'Werewolf', d: 'Physical abilities are increased' }, 29: { n: 'Clairvoyance', d: 'Magic powers are increased' },
  30: { n: 'Bleeding', d: 'Cannot regenerate life' }, 31: { n: 'Confused', d: 'Movement is reversed' }, 32: { n: 'Slow', d: 'Movement speed is reduced' }, 33: { n: 'Weak', d: 'Physical abilities are decreased' },
  34: { n: 'Merfolk', d: 'Can breathe underwater and move swiftly in water' }, 35: { n: 'Silenced', d: 'Cannot use items that require mana' }, 36: { n: 'Broken Armor', d: 'Defense is cut in half' }, 37: { n: 'Horrified', d: 'You have seen something nasty' },
  38: { n: 'The Tongue', d: 'You are being sucked into the mouth' }, 39: { n: 'Cursed Inferno', d: 'Losing life' }, 40: { n: 'Pet Bunny', d: 'A cute bunny is following you' },
};
function addBuff(p, type, time) {
  const b = p.buffs.find(b => b.t === type);
  if (b) b.time = Math.max(b.time, time); else p.buffs.push({ t: type, time });
}

/* ---------- messages / floating text ---------- */
G.msgs = [];
function pushMsg(text, color) { G.msgs.push({ text, color: color || [255, 240, 20], t: 360 }); if (G.msgs.length > 6) G.msgs.shift(); }
function addText(x, y, text, color) { G.texts.push({ x, y, vy: -1.2, text, color: color || [255, 255, 255], t: 60 }); }

/* ---------- dust, gore ---------- */
function addDust(x, y, type, vx, vy, scale) {
  G.dusts.push({ x, y, vx: vx === undefined ? rand.f() * 2 - 1 : vx, vy: vy === undefined ? rand.f() * 2 - 1 : vy, type, v: rand.next(3), s: scale || 1, t: 0, life: 25 + rand.next(25) });
  if (G.dusts.length > 1500) G.dusts.shift();
}
function spawnGore(x, y, id, vx, vy) { if (!A.has('Gore_' + id)) return; G.gores.push({ x, y, vx, vy, id, rot: 0, vr: rand.f() * 0.2 - 0.1, t: 0 }); if (G.gores.length > 400) G.gores.shift(); }
const dustForTile = t => { const d = TILE[t]; if (!d) return 1; if (t === 0 || t === 59 || t === 40) return 0; if (t === 2 || t === 23 || t === 60 || t === 5 || t === 3 || t === 24 || t === 61) return t === 5 ? 7 : 2; if (t === 53) return 32; if (t === 147) return 51; if (t === 30 || t === 19 || (d.n && /Wood/.test(d.n))) return 7; if (t === 4) return 6; return 1; };

/* ---------- time ---------- */
G.timeStep = function () {
  const rate = 1;
  G.time += rate;
  if (G.dayTime) { if (G.time >= DAY_LEN) { G.time = 0; G.dayTime = false; G.bloodMoon = (G.day > 1 && Math.random() < 0.1); if (G.bloodMoon) pushMsg('The Blood Moon is rising...', [50, 255, 130]); else pushMsg('', [0, 0, 0]); } }
  else if (G.time >= NIGHT_LEN) { G.time = 0; G.dayTime = true; G.bloodMoon = false; G.day++; if (G.player) G.player.fallenStarsGone = true; for (const d of G.drops) if (d.id === IT('Fallen Star')) d.dead = true; }
};
G.clockText = function () {
  let t = G.time, h;
  if (G.dayTime) { t += 16200; } else { t += 70200; }
  const mins = (t / 86400 * 24 * 60) % (24 * 60);
  h = Math.floor(mins / 60); const m = Math.floor(mins % 60);
  const ap = h >= 12 ? 'PM' : 'AM'; let hh = h % 12; if (hh === 0) hh = 12;
  return hh + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
};
/* sky light multiplier colour */
G.skyColor = function () {
  // Main.cs (DrawBackground / Update): Main.bgColor is the ambient light for anything open to the sky, per time of day
  const t = G.time; let r, g, b;
  if (G.dayTime) {
    if (t < 13500) { const n = t / 13500; r = n * 230 + 25; g = n * 220 + 35; b = n * 220 + 35; }
    else if (t > 45900) { const n = 1 - (t / 54000 - 0.85) * 6.666666666666667; r = n * 200 + 35; g = n * 85 + 35; b = n * 135 + 35; }
    else if (t > 37800) { const n = 1 - (t / 54000 - 0.7) * 6.666666666666667; r = n * 20 + 235; g = n * 135 + 120; b = n * 85 + 170; }
    else { r = g = b = 255; }
  } else if (G.bloodMoon) {
    if (t < 16200) { const n = 1 - t / 16200; r = 40 - n * 40 + 35; g = n * 20 + 15; b = n * 20 + 15; }
    else { const n = (t / 32400 - 0.5) * 2; r = 40 - n * 40 + 35; g = n * 20 + 15; b = n * 20 + 15; }
  } else {
    if (t < 16200) { const n = 1 - t / 16200; r = g = b = n * 30 + 5; }
    else { const n = (t / 32400 - 0.5) * 2; r = n * 20 + 5; g = n * 30 + 5; b = n * 30 + 5; }
  }
  return [clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255];
};

/* ============================================================
 *                      PLAYER UPDATE
 * ============================================================ */
function updatePlayer(p) {
  const K = G.keys, M = G.mouse;
  p.hasBuff = t => p.buffs.some(b => b.t === t);
  if (p.dead > 0) {
    p.dead--; if (p.dead === 0) respawn(p);
    return;
  }
  if (p.immune > 0) p.immune--;
  const left = K['KeyA'] || K['ArrowLeft'], right = K['KeyD'] || K['ArrowRight'];
  const jumpK = K['Space'] || K['KeyW'] || K['ArrowUp'], downK = K['KeyS'] || K['ArrowDown'];
  const ui = G.ui, blocked = ui.audit || ui.items || ui.spawn || ui.help;
  const acc = 0.08, slow = 0.2;
  let maxRun = p.maxRun || 3; if (p.wings && !p.onGround) maxRun = Math.max(maxRun, 6.25);   // Player.cs: num6 = 6.25 for Demon/Angel Wings in the air
  if (p.hasBuff(3)) maxRun *= 1.25;
  const inWater = liquidAt(p.x + p.w / 2, p.y + p.h * 0.7), lava = inWater === 2;
  p.wet = inWater === 1; p.lavaWet = lava;
  if (p.knockT > 0) p.knockT--;
  const stunned = p.knockT > 0;                     // briefly can't steer against the knockback (Player.Hurt)
  if (!blocked && !stunned) {
    if (left && !right) { if (p.vx > -maxRun) { if (p.vx > slow) p.vx -= slow * 1.0; p.vx -= acc * (inWater ? 1 : 1) * (p.onGround ? 1 : 1); } p.dir = -1; if (p.itemAnim === 0 && !p.aimFace) p.faceDir = -1; }
    else if (right && !left) { if (p.vx < maxRun) { if (p.vx < -slow) p.vx += slow; p.vx += acc; } p.dir = 1; }
    else { if (p.vx > slow) p.vx -= slow; else if (p.vx < -slow) p.vx += slow; else p.vx = 0; }
  }
  if (inWater) { p.vx *= inWater === 2 ? 0.9 : 0.94; }
  if (p.onGround) p.wingTime = p.wings ? WING_TIME : 0;      // Player.GetWingTime(): Demon / Angel Wings = 100
  // jumping
  if (jumpK && !blocked) {
    if (p.jump > 0 && p.vy < 0) { p.vy = -5.01; p.jump--; }
    else if (p.onGround && !p.jumpHeld) { p.jump = 15; p.vy = -5.01; SFX.play.jump(); }
    else if (inWater && !lava) { p.vy = Math.max(p.vy - 0.5, -3); p.jump = 0; }
    else if (!p.onGround && !p.jumpHeld && p.doubleJump && p.doubleJump > 0) { p.vy = -5.51; p.jump = 15; p.doubleJump--; for (let i = 0; i < 12; i++) addDust(p.x + p.w / 2, p.y + p.h, 16, rand.f() * 3 - 1.5, rand.f() * 2); }
    else p.jump = 0;
  } else { p.jump = 0; p.flapping = false; }
  p.jumpHeld = jumpK;
  if (p.onGround) { p.doubleJump = p.jumpBonus ? 1 : 0; }
  // gravity
  let grav = 0.4, maxFall = 10;
  if (inWater) { grav = lava ? 0.1 : 0.2; maxFall = lava ? 3 : 5; }
  if (p.hasBuff(8)) { maxFall = 3; if (K['KeyW']) maxFall = 1.5; }
  // Wings (Player.cs ~7020): while the jump key is held in the air, wingTime > 0, no cloud jump pending and not mid-jump, the
  // gravity step is replaced by an upward flap: vy -= 0.1; if falling vy -= 0.5 else if vy > -jumpSpeed*0.5 vy -= 0.1; capped at -jumpSpeed*1.5
  p.flapping = !!(p.wings && jumpK && !blocked && !p.onGround && p.vy !== 0 && p.jump === 0 && !(p.doubleJump > 0) && p.wingTime > 0 && !inWater);
  if (p.flapping) {
    p.vy -= 0.1;
    if (p.vy > 0) p.vy -= 0.5; else if (p.vy > -5.01 * 0.5) p.vy -= 0.1;
    if (p.vy < -5.01 * 1.5) p.vy = -5.01 * 1.5;
    p.wingTime--; p.fallStart = p.y / 16;
  } else if (p.wings && jumpK && !blocked && p.vy > 0 && !inWater) {          // holding jump while falling: gravity / 3, fall speed capped at maxFall / 3
    p.vy += grav / 3; if (p.vy > maxFall / 3 && !downK) p.vy = maxFall / 3; p.fallStart = p.y / 16;
  } else if (!p.onGround || p.vy < 0) p.vy = Math.min(p.vy + grav, maxFall);
  else if (p.onGround && p.vy >= 0) p.vy = Math.min(p.vy + grav, maxFall);
  p.dropDown = downK && p.onGround ? 1 : 0;
  p.wasGround = p.onGround;
  moveBox(p, { stepUp: true, dropDown: downK });
  // fall damage
  if (p.onGround || inWater) { const fall = (p.y / 16 - p.fallStart); if (fall > 25 && p.onGround && !p.hasBuff(8) && !p.wings) { hurtPlayer(p, Math.floor((fall - 25) * 10), 0); } p.fallStart = p.y / 16; }
  else if (p.vy < 0) p.fallStart = Math.min(p.fallStart, p.y / 16) === p.fallStart ? p.y / 16 : p.fallStart;
  if (p.vy <= 0 && !p.onGround) p.fallStart = Math.max(p.fallStart, p.y / 16) === p.fallStart ? p.y / 16 : p.y / 16;
  // lava / drowning
  if (lava && !p.hasBuff(1)) { if (G.tick % 6 === 0) hurtPlayer(p, 80, 0); p.immune = Math.min(p.immune, 30); }
  if (inWater === 1 && liquidAt(p.x + p.w / 2, p.y + 6) === 1 && !p.hasBuff(4) && !p.hasBuff(34)) { p.breath--; if (p.breath <= 0) { p.breath = 40; p.life -= 2; if (p.life <= 0) { p.life = 0; killPlayer(p); } } } else p.breath = Math.min(200, p.breath + 4);
  // wing animation (Player.cs): beating while the jump key is held in the air, 1 when falling, 0 on the ground
  if (p.wings) {
    if (p.flapping || p.jump > 0) { p.wingCounter = (p.wingCounter || 0) + 1; if (p.wingCounter > 4) { p.wingFrame = ((p.wingFrame || 0) + 1) % 4; p.wingCounter = 0; } }
    else p.wingFrame = (!p.onGround && p.vy !== 0) ? 1 : 0;
  } else p.wingFrame = 0;
  // animation
  const moving = Math.abs(p.vx) > 0.1;
  // Player.PlayerFrame: walk cycle is frames 7..19 (frame 6 is never used); jump/fall = frame 5
  if (!p.onGround || p.vy !== 0 && !p.onGround) { p.legFrame = 5; p.legCounter = 0; }
  else if (p.vx !== 0) { p.legCounter += Math.abs(p.vx) * 1.3; while (p.legCounter > 8) { p.legCounter -= 8; p.legFrame++; } if (p.legFrame < 7) p.legFrame = 19; else if (p.legFrame > 19) p.legFrame = 7; }
  else { p.legFrame = 0; p.legCounter = 0; }
  p.bodyFrame = p.legFrame;
  // regen
  p.regenT++;
  if (p.regenT >= 60) {
    p.regenT = 0;
    if (p.life < p.lifeMax && !p.hasBuff(30)) { let r = 1 + (p.hasBuff(2) ? 2 : 0) + (p.regenBonus || 0); if (!moving) r += 1; if (p.life < p.lifeMax) p.life = Math.min(p.lifeMax, p.life + (G.tick % 3 === 0 ? 1 : 0) + r - 1 + (G.tick % 2)); }
    if (p.hasBuff(20) || p.hasBuff(24) || p.hasBuff(39)) { p.life -= 2; if (p.life <= 0) { p.life = 0; killPlayer(p); } }
  }
  if (p.mana < p.manaMax) { p.manaT++; if (p.manaT >= (p.hasBuff(6) ? 3 : 6)) { p.manaT = 0; p.mana++; } }
  // buffs timers
  for (let i = p.buffs.length - 1; i >= 0; i--) { if (p.buffs[i].time > 0) p.buffs[i].time--; if (p.buffs[i].time <= 0) p.buffs.splice(i, 1); }
  if (p.hasBuff(5)) p.defense = (p.baseDefense = p.defense) + 0; // defense handled below
  p.defenseNow = p.defense + (p.hasBuff(5) ? 8 : 0);
  // equipment defense used by hurt()
  // item use
  if (!blocked) handleUse(p);
  if (p.itemAnim > 0) { p.itemAnim--; if (p.itemTime > 0) p.itemTime--; }
  if (p.reuse > 0) p.reuse--;
  // pickup
  pickupDrops(p);
  // contact damage
  if (p.immune <= 0) for (const n of G.npcs) {
    if (n.friendly || n.dead || n.dontTakeDamage) continue;
    if (n.damage > 0 && aabb(p, n)) { hurtPlayer(p, n.damage, (p.x + p.w / 2 < n.x + n.w / 2) ? -1 : 1, n); break; }
  }
  for (const pr of G.projs) { if (pr.hostile && !pr.dead && p.immune <= 0 && aabb(p, pr)) { hurtPlayer(p, pr.damage, pr.vx > 0 ? 1 : -1); if (!pr.def.penetrate) pr.dead = true; } }
  // lighting from held torch
  const h = p.inv[p.sel];
  p.heldLight = null;
  if (h && ITEM[h.id].createTile === 4) p.heldLight = Light.torchColor(ITEM[h.id].placeStyle || 0, []);
  else if (h && Light.HELD[h.id]) p.heldLight = Light.HELD[h.id];   // Player.cs: held torch uses the placed torch's colour
}
const origHurt = hurtPlayer;
function effDefense(p) { return p.defenseNow !== undefined ? p.defenseNow : p.defense; }

function respawn(p) {
  p.life = p.lifeMax; p.mana = p.manaMax; p.x = World.spawnX * 16; p.y = (World.spawnY - 2) * 16; p.vx = p.vy = 0; p.immune = 120; p.buffs = []; p.fallStart = p.y / 16;
}

function pickupDrops(p) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  for (const d of G.drops) {
    if (d.dead || d.delay > 0) continue;
    const dx = cx - d.x, dy = cy - d.y, dist = Math.hypot(dx, dy);
    const can = canTake(p, d.id);
    if (!can) continue;
    if (dist < 38 + (p.flags && p.flags['Band of Regeneration'] ? 0 : 0)) {
      const sp = Math.min(6, 2 + (38 - dist) / 4);
      d.vx = dx / dist * sp; d.vy = dy / dist * sp; d.magnet = true;
    }
    if (dist < 12) {
      const id = d.id;
      if (id === 58) { p.life = Math.min(p.lifeMax, p.life + 20); addText(cx, p.y, '20', [255, 100, 100]); SFX.play.heal(); d.dead = true; continue; }
      if (id === 184) { p.mana = Math.min(p.manaMax, p.mana + 20); addText(cx, p.y, '20', [100, 100, 255]); d.dead = true; SFX.play.pickup(); continue; }
      const left = giveItem(p, id, d.n);
      if (COIN[id]) SFX.play.coin(); else SFX.play.pickup();
      if (left < d.n && UI.itemText !== false) { addText(cx, p.y - 8, (ITEM[id].name) + (d.n > 1 ? ' (' + d.n + ')' : ''), rarityColor(id)); }
      d.n = left; if (left <= 0) d.dead = true;
    }
  }
  G.drops = G.drops.filter(d => !d.dead);
}
function canTake(p, id) {
  if (id === 58 || id === 184) return true;
  if (COIN[id]) return true;
  const ms = maxStack(id);
  const am = isAmmoItem(id);
  for (let i = 0; i < 40; i++) { const s = p.inv[i]; if (!s || (s.id === id && s.n < ms)) return true; }
  if (am) for (let i = 44; i < 48; i++) { const s = p.inv[i]; if (!s || (s.id === id && s.n < ms)) return true; }
  return false;
}
const RARITY = { '-1': [150, 150, 150], 0: [255, 255, 255], 1: [150, 150, 255], 2: [150, 255, 150], 3: [255, 200, 150], 4: [255, 150, 150], 5: [255, 150, 255], 6: [210, 160, 255], 7: [150, 255, 10], 8: [255, 255, 10], 9: [5, 200, 255], 10: [255, 40, 100] };
function rarityColor(id) { const it = ITEM[id]; return RARITY[it && it.rare || 0] || [255, 255, 255]; }

function spawnItem(x, y, id, n, vx, vy) {
  if (!id || !ITEM[id]) return;
  G.drops.push({ x, y, vx: vx === undefined ? rand.f() * 2 - 1 : vx, vy: vy === undefined ? -rand.f() * 2 - 1 : vy, id, n: n || 1, delay: 30, w: 14, h: 14, t: 0 });
}
function updateDrops() {
  // world-generated drops (from killTile)
  while (Drops.length) { const d = Drops.pop(); spawnItem(d.x, d.y, d.id, d.n, 0, -1); }
  for (const d of G.drops) {
    d.t++; if (d.delay > 0) d.delay--;
    if (!d.magnet) { d.vy = Math.min(d.vy + 0.1, 6); d.vx *= 0.97; if (d.id === 184 && d.t < 3000) d.vy = Math.min(d.vy, 2); }
    const e = { x: d.x - 7, y: d.y - 7, w: 14, h: 14, vx: d.vx, vy: d.vy };
    if (d.magnet) { e.x += d.vx; e.y += d.vy; d.magnet = false; }
    else { moveBox(e); if (e.onGround) { e.vx *= 0.9; } }
    d.x = e.x + 7; d.y = e.y + 7; d.vx = e.vx; d.vy = e.vy;
    if (liquidAt(d.x, d.y) === 2) d.dead = true;
    if (d.t > 18000) d.dead = true;
  }
}

/* ============================================================
 *                         ITEM USE
 * ============================================================ */
function cursorTile() { return [G.mouse.tx, G.mouse.ty]; }
function inReach(p, tx, ty, bonus) {
  const cx = (p.x + p.w / 2) / 16, cy = (p.y + p.h / 2) / 16;
  return Math.abs(tx + 0.5 - cx) <= 5 + (bonus || 0) + 0.5 && Math.abs(ty + 0.5 - cy) <= 4 + (bonus || 0) + 0.5;
}

function handleUse(p) {
  const M = G.mouse, ui = G.ui;
  const it = p.inv[p.sel]; const def = it && ITEM[it.id];
  // hotbar selection
  for (let i = 0; i < 10; i++) if (G.keyPressed['Digit' + ((i + 1) % 10)]) p.sel = i;
  if (M.wheel) { p.sel = (p.sel + (M.wheel > 0 ? 1 : 9)) % 10; M.wheel = 0; }
  if (G.uiHover || p.mouseItem) return;                // mouse is over UI
  const use = M.l;
  // right click: interact with tiles (doors, chests, ...)
  if (M.rp && !ui.inv) { if (interact(p)) M.rp = false; }
  if (!use || !def || !def.useStyle || def.useStyle === 0) return;
  if (p.itemAnim > 0) return;
  if (!(M.lp || def.autoReuse || p.reuse > 0)) return;
  if (p.hasBuff(23)) return;
  if (def.mana && p.mana < def.mana && !(def.magic && false)) { if (M.lp) pushMsg('Not enough mana', [200, 200, 255]); return; }
  if (def.potion && p.hasBuff(21)) return;
  // start use
  p.itemAnim = p.itemAnimMax = def.useAnimation || 20; p.itemTime = 0; G.swingId++; p.swingId = G.swingId;
  p.swingDir = (G.mouse.x + G.cam.x > p.x + p.w / 2) ? 1 : -1;
  if (def.useTurn || true) p.dir = p.swingDir;
  p.usedThisAnim = false;
  if (def.useSound === 1 && (def.useStyle === 1)) SFX.play.swing();
}
function itemTick(p) {
  // runs each frame while animating; triggers item effect when itemTime reaches 0
  if (p.itemAnim <= 0) return;
  const it = p.inv[p.sel]; if (!it) { p.itemAnim = 0; return; }
  const def = ITEM[it.id];
  if (p.itemTime > 0) return;
  p.itemTime = def.useTime || def.useAnimation || 20;
  useItemEffect(p, it, def);
}
function useItemEffect(p, it, def) {
  const M = G.mouse, tx = M.tx, ty = M.ty;
  const ox = p.x + p.w / 2, oy = p.y + p.h / 2;
  const mx = M.x + G.cam.x, my = M.y + G.cam.y;
  let used = false;
  // ---------- tools ----------
  if (def.pick || def.axe || def.hammer) {
    if (inReach(p, tx, ty, p.tileBoost || 0)) {
      const t = getT(tx, ty);
      if (def.pick && t !== AIR && t !== 5) {
        const need = tilePickReq(t);
        if (def.pick >= need) {
          const ok = hitTile(tx, ty, def.pick, 'pick');
          SFX.play.dig();
          for (let i = 0; i < 3; i++) addDust(tx * 16 + 8, ty * 16 + 8, dustForTile(t));
          if (ok) { destroyTile(tx, ty); }
          used = true;
        } else if (G.mouse.lp) pushMsg('Your pickaxe is not strong enough.', [200, 200, 200]);
      } else if (def.axe && t === 5) {
        const ok = hitTile(tx, ty, def.axe * 5, 'axe'); SFX.play.dig();   // item.axe is power/5 (the tooltip shows axe*5 %), same unit as pickaxes addDust(tx * 16 + 8, ty * 16 + 8, 7);
        if (ok) chopTree(tx, ty);
        used = true;
      } else if (def.axe && t !== AIR && TILE[t].axe) { /* plants etc. */ if (hitTile(tx, ty, def.axe * 2)) destroyTile(tx, ty); used = true; }
      else if (def.hammer && getW(tx, ty) && (t === AIR || !TILE[t].solid)) {
        const ok = hitTile(tx, -ty - 1, def.hammer, 'hammer'); SFX.play.dig();
        for (let i = 0; i < 2; i++) addDust(tx * 16 + 8, ty * 16 + 8, 1);
        if (ok) { World.hit.delete(tx + ',' + (-ty - 1)); killWall(tx, ty); }
        used = true;
      } else if (def.hammer && t !== AIR && TILE[t].hammer) { used = true; }
      else if (def.axe && t !== AIR && TILE[t].fi && TILE[t].cut) { destroyTile(tx, ty); used = true; }
    }
  }
  // ---------- placing ----------
  if (def.createTile !== undefined && def.createTile >= 0 && it.n > 0 && inReach(p, tx, ty, p.tileBoost || 0)) {
    const t = def.createTile, d = TILE[t];
    // don't place a solid block inside the player/npc
    const blockHit = d.solid && !d.top && !d.fi ? (aabb({ x: tx * 16, y: ty * 16, w: 16, h: 16 }, p) || G.npcs.some(n => !n.dead && aabb({ x: tx * 16, y: ty * 16, w: 16, h: 16 }, n))) : false;
    if (!blockHit && placeTile(tx, ty, t, def.placeStyle || 0)) {
      it.n--; if (it.n <= 0) p.inv[p.sel] = null;
      SFX.play.dig(); used = true; neighbourCheck(tx, ty); Light.skyDirty = true;
    }
  } else if (def.createWall > 0 && inReach(p, tx, ty, p.tileBoost || 0)) {
    if (placeWall(tx, ty, def.createWall)) { it.n--; if (it.n <= 0) p.inv[p.sel] = null; SFX.play.dig(); used = true; Light.skyDirty = true; }
  }
  // ---------- consumables ----------
  if (def.healLife || def.healMana || def.buffType) {
    if (def.potion || def.healLife) { if (def.healLife && p.life < p.lifeMax) { p.life = Math.min(p.lifeMax, p.life + def.healLife); addText(ox, p.y, '' + def.healLife, [100, 255, 100]); addBuff(p, 21, 3600); used = true; } }
    if (def.healMana && p.mana < p.manaMax) { p.mana = Math.min(p.manaMax, p.mana + def.healMana); addText(ox, p.y, '' + def.healMana, [100, 100, 255]); used = true; }
    if (def.buffType) { addBuff(p, def.buffType, (def.buffTime || 3600)); used = true; }
    if (used) { SFX.play.drink(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; }
  }
  if (it && it.id === IT('Life Crystal') && p.lifeMax < 400) { p.lifeMaxBase = (p.lifeMaxBase || 100) + 20; recalcPlayer(p); p.life += 20; addText(ox, p.y, '20', [255, 100, 100]); SFX.play.heal(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; used = true; }
  if (it && ITEM[it.id].name === 'Mana Crystal' && p.manaMaxBase < 200) { p.manaMaxBase = (p.manaMaxBase || 20) + 20; recalcPlayer(p); p.mana += 20; SFX.play.heal(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; used = true; }
  if (it && def.name === 'Suspicious Looking Eye' && !G.dayTime) { spawnNPC(NP('Eye of Cthulhu'), p.x + (rand.f() < 0.5 ? -400 : 400), p.y - 300); pushMsg('Eye of Cthulhu has awoken!', [175, 75, 255]); SFX.play.roar(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; used = true; }
  if (it && def.name === 'Worm Food' ) { spawnNPC(NP('Eater of Worlds Head'), p.x + 300, p.y - 200); pushMsg('Eater of Worlds has awoken!', [175, 75, 255]); SFX.play.roar(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; used = true; }
  if (it && def.name === 'Slime Crown') { spawnNPC(NP('King Slime'), p.x + 200, p.y - 300); pushMsg('King Slime has awoken!', [175, 75, 255]); SFX.play.roar(); it.n--; if (it.n <= 0) p.inv[p.sel] = null; used = true; }
  // ---------- weapons ----------
  if (def.shoot > 0 || (def.useStyle === 5 && def.shoot !== undefined)) {
    let ammoId = 0, ammoDef = null, shootType = def.shoot, speed = def.shootSpeed || 8, dmg = def.damage || 0, kb = def.knockBack || 0;
    let ok = true;
    if (def.useAmmo) {
      ok = false;
      for (let i = 44; i < 48 && !ok; i++) { const s = p.inv[i]; if (s && ITEM[s.id].ammo === def.useAmmo) { ammoId = s.id; ok = true; } }
      for (let i = 0; i < 40 && !ok; i++) { const s = p.inv[i]; if (s && ITEM[s.id].ammo === def.useAmmo && !ITEM[s.id].notAmmo) { ammoId = s.id; ok = true; } }
      if (ok) { ammoDef = ITEM[ammoId]; shootType = ammoDef.shoot || shootType; dmg += ammoDef.damage || 0; speed += ammoDef.shootSpeed || 0; kb += ammoDef.knockBack || 0; if (ammoDef.consumable && Math.random() < 0.8) takeItem(p, ammoId, 1); }
    }
    if (def.mana) { if (p.mana < def.mana) ok = false; else p.mana -= def.mana; p.manaT = -60; }
    if (ok) {
      let dx = mx - ox, dy = my - oy; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const n = (def.name === 'Shotgun' ? 3 : def.name === 'Flamethrower' ? 1 : 1);
      for (let k = 0; k < n; k++) {
        const ang = Math.atan2(dy, dx) + (n > 1 ? (rand.f() - 0.5) * 0.2 : 0);
        const px = ox + Math.cos(ang) * 20, py = oy - 6 + Math.sin(ang) * 20;
        spawnProj(shootType, px, py, Math.cos(ang) * speed, Math.sin(ang) * speed, dmg, kb, p, def);
      }
      SFX.play.shoot(); used = true;
    }
  }
  if (it && def.name === 'Wooden Boomerang' || (def.name === 'Enchanted Boomerang')) { /* handled by shoot */ }
  // ---------- melee swing hit test ----------
  if (!def.noMelee && def.damage > 0 && (def.useStyle === 1 || def.useStyle === 3) && !def.pick && !def.axe && !def.hammer) { p.meleeActive = true; }
  if (def.name === 'Bomb' || def.name === 'Dynamite' || def.name === 'Grenade') { /* shoot above */ }
  if (used) { p.reuse = 6; }
}

function meleeStep(p) {
  const it = p.inv[p.sel]; if (!it || p.itemAnim <= 0) { p.meleeActive = false; return; }
  const def = ITEM[it.id];
  if (def.noMelee || !def.damage || !(def.useStyle === 1 || def.useStyle === 3) || (def.pick && !def.melee && false)) return;
  if (def.shoot && def.noMelee) return;
  const prog = 1 - p.itemAnim / p.itemAnimMax;       // 0..1
  const scale = def.scale || 1;
  const len = Math.max(def.width, def.height) * scale * 1.0;
  const dir = p.dir;
  // sword tip arc: from up-behind to down-front
  let ang;
  if (def.useStyle === 3) { // stab
    const r = prog < 0.5 ? prog * 2 : (1 - prog) * 2;
    const ext = len * (0.3 + 0.9 * r);
    const hb = { x: dir > 0 ? p.x + p.w / 2 : p.x + p.w / 2 - ext - 6, y: p.y + 10, w: ext + 6, h: 18 };
    hitNPCsWith(p, hb, def, it);
    return;
  }
  ang = -1.6 + 2.5 * prog;    // relative: -90deg .. +50deg from facing
  const cx = p.x + p.w / 2, cy = p.y + 14;
  const tipX = cx + dir * Math.cos(-ang) * len * 0.0 + dir * len * Math.cos(ang + 0.0) * 1.0;
  const tipY = cy + Math.sin(ang) * len;
  const hb = { x: Math.min(cx, tipX) - 6, y: Math.min(cy, tipY) - 6, w: Math.abs(tipX - cx) + 12, h: Math.abs(tipY - cy) + 12 };
  p.hitbox = hb;
  hitNPCsWith(p, hb, def, it);
}
function hitNPCsWith(p, hb, def, it) {
  for (const n of G.npcs) {
    if (n.dead || n.dontTakeDamage || n.friendly) continue;       // Player.cs: melee only hits !npc.friendly (town NPCs are immune)
    if (n.hitSwing === p.swingId) continue;
    if (aabb(hb, n)) {
      n.hitSwing = p.swingId;
      let dmg = def.damage * (0.85 + Math.random() * 0.3);
      if (p.hasBuff(28)) dmg *= 1.1;
      const crit = Math.random() < 0.04 + (def.crit || 0) / 100;
      damageNPC(n, Math.round(dmg), (def.knockBack || 0) * (def.scale || 1), p.dir, crit);
      if (p.flags && p.flags['Flaming']) { }
    }
  }
  // chop cut plants? swords destroy grass
  const x0 = Math.floor(hb.x / 16), x1 = Math.floor((hb.x + hb.w) / 16), y0 = Math.floor(hb.y / 16), y1 = Math.floor((hb.y + hb.h) / 16);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const t = getT(i, j); if (t !== AIR && TILE[t].cut && t !== 5) { killTile(i, j); } }
}

/* destroy a tile (after mining finished) */
function destroyTile(x, y) {
  const t = getT(x, y); if (t === AIR) return;
  const r = killTile(x, y);
  World.hit.delete(x + ',' + y);
  if (r !== false) {
    for (let i = 0; i < 6; i++) addDust(x * 16 + 8, y * 16 + 8, dustForTile(t));
    Light.skyDirty = true;
    // loose liquids: wake neighbours
    wakeLiquid(x, y); wakeLiquid(x - 1, y); wakeLiquid(x + 1, y); wakeLiquid(x, y - 1); wakeLiquid(x, y + 1);
    if (t === 12) { /* crystal heart drops life crystal */ spawnItem(x * 16 + 16, y * 16 + 16, IT('Life Crystal'), 1); }
  }
}
function chopTree(x, y) {
  // find the trunk column: tree tiles can be branch tiles beside trunk
  let tx = x;
  const fxv = World.fx[ix(x, y)], fyv = World.fy[ix(x, y)];
  if (fyv >= 198 && fxv === 44) tx = x + 1; else if (fyv >= 198 && fxv === 66) tx = x - 1;
  else if (fxv === 66 && fyv < 66) tx = x + 1; else if (fxv === 88 && fyv >= 66 && fyv < 132) tx = x - 1;
  else if (fyv >= 132 && fyv < 198 && fxv === 44) tx = x + 1; else if (fyv >= 132 && fyv < 198 && fxv === 22) tx = x - 1;   // root flares belong to the neighbouring trunk
  // fell from this tile up
  let yy = y, wood = 0;
  // find base
  let by = y; while (getT(tx, by + 1) === 5) by++;
  const isBase = (y >= by);
  if (isBase) {                      // chopping the base fells the whole tree
    for (let j = by; j > by - 60; j--) {
      if (getT(tx, j) !== 5) break;
      wood += 1; killTileRaw(tx, j);
      if (getT(tx - 1, j) === 5) killTileRaw(tx - 1, j);
      if (getT(tx + 1, j) === 5) killTileRaw(tx + 1, j);
    }
    spawnItem(tx * 16 + 8, by * 16, IT('Wood'), Math.max(1, wood));
    for (let i = 0; i < 16; i++) addDust(tx * 16 + 8, by * 16 - i * 8, 7);
    if (Math.random() < 0.15) spawnItem(tx * 16 + 8, by * 16 - 80, IT('Acorn') || 0, 1);
  } else {
    // chop one segment: remove this tile and everything above
    for (let j = y; j > y - 60; j--) { if (getT(tx, j) !== 5) break; wood++; killTileRaw(tx, j); if (getT(tx - 1, j) === 5) killTileRaw(tx - 1, j); if (getT(tx + 1, j) === 5) killTileRaw(tx + 1, j); }
    spawnItem(tx * 16 + 8, y * 16, IT('Wood'), wood);
  }
  World.hit.delete(x + ',' + y); SFX.play.dig();
}

/* right-click interactions */
function interact(p) {
  const tx = G.mouse.tx, ty = G.mouse.ty; if (!inReach(p, tx, ty)) return false;
  const t = getT(tx, ty); if (t === AIR) { return false; }
  // NPC click
  for (const n of G.npcs) if (n.townNPC && aabb({ x: G.mouse.x + G.cam.x - 2, y: G.mouse.y + G.cam.y - 2, w: 4, h: 4 }, n)) { openChat(n); return true; }
  const d = TILE[t];
  if (t === 10) { return toggleDoor(tx, ty, true); }
  if (t === 11) { return toggleDoor(tx, ty, false); }
  if (t === 21) { const o = objectOrigin(tx, ty); const c = chestAt(o.ox, o.oy); if (c) { G.ui.chest = c; G.ui.inv = true; SFX.play.ui(); return true; } }
  if (t === 79 || t === 15) return true;
  if (t === 12 || t === 28) { return false; }
  return false;
}
function toggleDoor(x, y, open) {
  // find top of door
  let ty = y; if (open) { while (getT(x, ty - 1) === 10) ty--; } else { while (getT(x, ty - 1) === 11) ty--; }
  if (open) {
    // closed door -> open: door opens away from player
    const p = G.player; const dir = (p.x + p.w / 2 < x * 16 + 8) ? 1 : -1;
    const style = styleOfDoor(x, ty, 10);
    const ox = dir > 0 ? x : x - 1;
    // need free cells
    for (let j = 0; j < 3; j++) { for (let i = 0; i < 2; i++) { const cx = ox + i, cy = ty + j; if (cx === x) continue; if (isAct(cx, cy) && getT(cx, cy) !== 11) return false; } }
    for (let j = 0; j < 3; j++) killTileRaw(x, ty + j);
    const d = TILE[11]; const f = d.frames[style * 1] || d.frames[0];
    // open door frames: per style 2 columns x 3 rows
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const k = ix(ox + i, ty + j); World.tile[k] = 11; World.fx[k] = (dir > 0 ? 0 : 0) + (f[0] + i * 18); World.fy[k] = f[1] + j * 18; World.fv[k] = dir > 0 ? 1 : 0; }
    SFX.play.ui();
  } else {
    // open -> closed
    let ox = x; while (getT(ox - 1, y) === 11 && ox > x - 1) ox--;
    let style = 0;
    // find hinge column: the column of the open door whose fv says
    const k0 = ix(x, y); const left = getT(x - 1, y) === 11;
    const cols = []; for (let i = -1; i <= 1; i++) if (getT(x + i, ty) === 11) cols.push(x + i);
    const minx = Math.min(...cols), maxx = Math.max(...cols);
    const hinge = (World.fv[ix(minx, ty)] === 1) ? minx : maxx;
    const other = hinge === minx ? maxx : minx;
    const k1 = ix(minx, ty); style = styleOfDoor(minx, ty, 11);
    for (let j = 0; j < 3; j++) { killTileRaw(minx, ty + j); killTileRaw(maxx, ty + j); }
    const d = TILE[10]; const f = d.frames[style] || d.frames[0];
    for (let j = 0; j < 3; j++) { const k = ix(hinge, ty + j); World.tile[k] = 10; World.fx[k] = f[0]; World.fy[k] = f[1] + j * 18; }
    SFX.play.ui();
  }
  return true;
}
function styleOfDoor(x, y, t) {
  const d = TILE[t], fx = World.fx[ix(x, y)], fy = World.fy[ix(x, y)];
  for (let s = 0; s < d.frames.length; s++) if (d.frames[s][0] <= fx && fx < d.frames[s][0] + d.w * 18 && d.frames[s][1] === Math.floor(fy / 54) * 54) return s;
  return 0;
}

/* ============================================================
 *                        CRAFTING
 * ============================================================ */
const RECIPES = DATA.recipes.filter(r => r.out > 0 && ITEM[r.out]);
function nearbyTiles(p) {
  const set = new Set(); const cx = Math.floor((p.x + p.w / 2) / 16), cy = Math.floor((p.y + p.h / 2) / 16);
  for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const t = getT(cx + i, cy + j); if (t !== AIR) set.add(t); }
  return set;
}
const WOOD_GROUP = ['Wood'], IRON_BAR = ['Iron Bar', 'Lead Bar'];
function recipeAvailable(p, r, near, extra) {
  for (const t of r.tiles) if (!near.has(t)) { if (t === 17 && near.has(17)) continue; return false; }
  if (r.water && !(near.has(172) || p.nearWater)) return false;
  for (const [id, n] of r.req) {
    let have = countItem(p, id) + (extra ? extra(id) : 0);
    if (have < n) return false;
  }
  return true;
}
function availableRecipes(p) {
  const near = nearbyTiles(p);
  if (near.has(16)) near.add(16);
  return RECIPES.filter(r => recipeAvailable(p, r, near));
}
function craft(p, r) {
  for (const [id, n] of r.req) takeItem(p, id, n);
  const left = giveItem(p, r.out, r.n);
  if (left > 0) spawnItem(p.x + p.w / 2, p.y, r.out, left);
  SFX.play.pickup();
}

/* ============================================================
 *                 CHAT with town NPCs (simple)
 * ============================================================ */
const Dialog = {
  'Guide': ['I am here to help you survive. Try crafting a Work Bench from wood.', 'You can use a pickaxe to dig, and an axe to chop trees.', 'Place walls and furniture to build a house; NPCs need one to move in.', 'Night time is dangerous. Zombies and Demon Eyes roam the surface.', 'Torches provide light. Craft them from wood and gel.'],
  'Merchant': ['Care to buy something?', 'Sometimes I wonder if there is a sale on the other side of the world.', 'Torches, arrows, and healing potions: whatever you need.'],
  'Nurse': ['Need healing? It will cost you.', 'I can heal you for a price.'],
  'Dryad': ['The corruption spreads. Protect the world.', 'I can sell you seeds for the right price.'],
  'Arms Dealer': ['Guns, ammo, and more. Got any musket balls?'],
  'Demolitionist': ['Looking for something that goes boom?'],
};
function openChat(n) { G.ui.chat = { npc: n, text: (Dialog[n.name] || ['...'])[rand.next((Dialog[n.name] || ['...']).length)] }; SFX.play.ui(); }
