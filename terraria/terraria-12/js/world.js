/* ============================================================
 * world.js — tile arrays, tile framing, placement/mining, world generation
 * ============================================================ */
'use strict';
function ITEM_FIX(){ if (DATA.items[2]) DATA.items[2].createTile = 0; }

ITEM_FIX();
const TILE = DATA.tiles, WALL = DATA.walls, ITEM = DATA.items;
const AIR = 255;

const World = {
  W: 4200, H: 1200,
  tile: null, wall: null, liq: null, lava: null, fx: null, fy: null, fv: null,
  surface: 0, worldSurface: 360, rockLayer: 470, hellLayer: 1000,
  heights: null, biome: null, spawnX: 0, spawnY: 0,
  chests: [], dirty: new Set(),
  hit: new Map(),              // "x,y" -> {d, t} mining damage
};

World.init = function (W, H) {
  World.W = W; World.H = H;
  const n = W * H;
  World.tile = new Uint8Array(n).fill(AIR);
  World.wall = new Uint8Array(n);
  World.liq = new Uint8Array(n);
  World.lava = new Uint8Array(n);
  World.fx = new Int16Array(n);
  World.fy = new Int16Array(n);
  World.fv = new Uint8Array(n);
  World.hb = new Uint8Array(n);    // Tile.halfBrick
  World.sl = new Uint8Array(n);    // Tile.slope
  World.fn = new Uint8Array(n);    // Tile.frameNumber
  World.wfx = new Uint8Array(n);   // Tile.wallFrameX
  World.wfy = new Uint8Array(n);   // Tile.wallFrameY
  World.wfn = new Uint8Array(n);   // Tile.wallFrameNumber
  World.lqCheck = new Uint8Array(n);   // Tile.checkingLiquid
  World.lqSkip = new Uint8Array(n);    // Tile.skipLiquid
  World.chests = [];
  if (typeof Liquid !== 'undefined') Liquid.reset();
  World.hit.clear();
};

const inb = (x, y) => x >= 0 && y >= 0 && x < World.W && y < World.H;
const ix = (x, y) => y * World.W + x;
const getT = (x, y) => inb(x, y) ? World.tile[y * World.W + x] : 1;       // out of bounds = stone
const getW = (x, y) => inb(x, y) ? World.wall[y * World.W + x] : 0;
const isAct = (x, y) => getT(x, y) !== AIR;
function isSolid(x, y) {
  const t = getT(x, y); if (t === AIR) return false;
  const d = TILE[t]; return !!(d && d.solid && !d.top);
}
function isSolidTop(x, y) { const t = getT(x, y); return t !== AIR && TILE[t] && TILE[t].top; }
function isBlock(x, y) { const t = getT(x, y); if (t === AIR) return false; const d = TILE[t]; return !!(d && d.solid && !d.fi); }
const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; };

/* Block/wall framing is a generated port of WorldGen.TileFrame / WallFrame (js/tileframe.js).
 * frameAll == the settle pass after generation / on load of an old save. */
World.frameAll = function () {
  const W = World.W, H = World.H;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (World.wall[j * W + i]) WallFrame(i, j, true); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (World.tile[j * W + i] !== AIR) TileFrame(i, j, true, false); }
};

/* ---------- item <-> tile mapping ---------- */
const TileDrop = {};            // tile -> {style: itemId}
const WallDrop = {};
(function () {
  for (const id in ITEM) {
    const it = ITEM[id];
    if (it.createTile >= 0 && it.createTile !== undefined) {
      (TileDrop[it.createTile] = TileDrop[it.createTile] || {})[it.placeStyle || 0] = +id;
    }
    if (it.createWall > 0) WallDrop[it.createWall] = +id;
  }
  // natural tiles with no placeable item
  Object.assign(TileDrop, {
    2: { 0: 2 }, 23: { 0: 2 }, 60: { 0: 176 }, 70: { 0: 176 }, 109: { 0: 2 },
    5: { 0: 9 }, 25: { 0: 61 }, 22: { 0: 57 },
  });
})();
function dropFor(t, style) {
  const m = TileDrop[t]; if (!m) return 0;
  return m[style] || m[0] || Object.values(m)[0] || 0;
}
/* a tile's "style" given its stored frame */
function styleOf(t, fx, fy) {
  const d = TILE[t]; if (!d || !d.frames) return 0;
  const gx = (d.gx || 16) + 2, gy = (d.gy || 16) + 2;
  const cw = d.w * gx, ch = d.h * gy;
  const ox = Math.floor(fx / cw) * cw, oy = Math.floor(fy / ch) * ch;
  for (let s = 0; s < d.frames.length; s++) if (d.frames[s][0] === ox && d.frames[s][1] === oy) return s;
  // fall back: match x only
  for (let s = 0; s < d.frames.length; s++) if (d.frames[s][0] === ox) return s;
  return 0;
}

/* ---------- object placement ---------- */
function canPlaceObject(x, y, t, style) {
  const d = TILE[t]; if (!d) return false;
  const w = d.w, h = d.h;
  // (x,y) = bottom-left for floor objects; top-left for ceiling/wall ones
  const pl = d.pl || '';
  let ox = x, oy = y - (h - 1);
  if (pl === 'ceiling') oy = y;
  if (pl.indexOf('floor') === 0 || pl === 'floorSurface') ox = x - Math.floor((w - 1) / 2);
  else ox = x - Math.floor((w - 1) / 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!inb(ox + i, oy + j)) return false;
    if (isAct(ox + i, oy + j)) { if (TILE[getT(ox + i, oy + j)].cut) continue; return false; }
  }
  if (pl.indexOf('floor') === 0 || pl === 'floorSurface' || pl === 'floorSurface') {
    for (let i = 0; i < w; i++) {
      const bt = getT(ox + i, oy + h); if (bt === AIR) return false;
      const bd = TILE[bt]; if (!(bd.solid || bd.table) || (bd.fi && !bd.top)) { if (!(bd.solid && bd.top)) return false; }
    }
  } else if (pl === 'ceiling') {
    let ok = false;
    for (let i = 0; i < w; i++) if (isSolid(ox + i, oy - 1)) ok = true;
    if (!ok) return false;
  } else if (pl === 'wall' || pl === 'wallFloor' || pl === 'wallFloorCeiling' || pl === 'CFBoth') {
    let ok = false;
    for (let j = 0; j < h; j++) { if (getW(ox, oy + j)) ok = true; }
    for (let i = 0; i < w; i++) { if (isSolid(ox + i, oy + h) || isSolid(ox + i, oy - 1)) ok = true; }
    for (let j = 0; j < h; j++) if (isSolid(ox - 1, oy + j) || isSolid(ox + w, oy + j)) ok = true;
    if (!ok) return false;
  } else if (pl === 'surface') {
    let ok = false;
    for (let i = 0; i < w; i++) { const bt = getT(ox + i, oy + h); if (bt !== AIR && (TILE[bt].solid || TILE[bt].table)) ok = true; }
    if (!ok) return false;
  }
  return { ox, oy };
}
function placeObject(x, y, t, style, force) {
  const d = TILE[t];
  const r = canPlaceObject(x, y, t, style);
  if (!r) return false;
  const base = d.frames ? (d.frames[style] || d.frames[0]) : [0, 0];
  const gx = (d.gx || 16) + 2, gy = (d.gy || 16) + 2;
  for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) {
    const k = ix(r.ox + i, r.oy + j);
    World.tile[k] = t; World.fx[k] = base[0] + i * gx; World.fy[k] = base[1] + j * gy;
  }
  World.dirty.add(0);
  return r;
}
/* the top-left cell of the multi-tile object that contains (x,y) */
function objectOrigin(x, y) {
  const t = getT(x, y), d = TILE[t];
  if (!d || !d.fi || (d.w === 1 && d.h === 1)) return { ox: x, oy: y, d };
  const gx = (d.gx || 16) + 2, gy = (d.gy || 16) + 2;
  const k = ix(x, y);
  const cx = Math.floor((World.fx[k] % (d.w * gx)) / gx), cy = Math.floor((World.fy[k] % (d.h * gy)) / gy);
  return { ox: x - cx, oy: y - cy, d };
}

/* ---------- kill / place tiles ---------- */
const Drops = [];   // filled by game: pending item drops {x,y,id,n}
function spawnDrop(px, py, id, n) { if (id) Drops.push({ x: px, y: py, id, n: n || 1 }); }

function killObject(x, y, noDrop) {
  const o = objectOrigin(x, y), d = o.d;
  const k0 = ix(o.ox, o.oy);
  const style = styleOf(getT(x, y), World.fx[ix(x, y)] - (x - o.ox) * ((d.gx || 16) + 2), World.fy[ix(x, y)] - (y - o.oy) * ((d.gy || 16) + 2));
  const t = getT(x, y);
  if (t === 21 && !chestEmpty(o.ox, o.oy)) return false;       // can't break a full chest
  for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) {
    if (getT(o.ox + i, o.oy + j) === t) { const k = ix(o.ox + i, o.oy + j); World.tile[k] = AIR; World.fx[k] = 0; World.fy[k] = 0; }
  }
  if (t === 21) removeChest(o.ox, o.oy);
  if (!noDrop) spawnDrop(o.ox * 16 + d.w * 8, o.oy * 16 + d.h * 8, dropFor(t, style), 1);
  return true;
}
function chestAt(x, y) { for (const c of World.chests) if (x >= c.x && x < c.x + 2 && y >= c.y && y < c.y + 2) return c; return null; }
function chestEmpty(x, y) { const c = chestAt(x, y); return !c || c.items.every(i => !i || !i.id); }
function removeChest(x, y) { const i = World.chests.indexOf(chestAt(x, y)); if (i >= 0) World.chests.splice(i, 1); }
function addChest(x, y, items) { const c = { x, y, items: new Array(40).fill(null) }; (items || []).forEach((it, i) => c.items[i] = it); World.chests.push(c); return c; }

/* does tile (x,y) need support? tiles that die when the ground goes */
function checkSupport(x, y) {
  const t = getT(x, y); if (t === AIR) return;
  const d = TILE[t]; if (!d || !d.fi) return;
  if (t === 5) { checkTree(x, y); return; }
  const pl = d.pl || '';
  const o = objectOrigin(x, y);
  if (o.ox !== x || o.oy !== y) return;
  if (t === 4) {
    if (isSolid(x, y + 1) || isSolid(x - 1, y) || isSolid(x + 1, y) || getW(x, y)) return;
    killObject(x, y); return;
  }
  if (d.cut || t === 20 || t === 3 || t === 24 || t === 61 || t === 73 || t === 74 || t === 110 || t === 113 || t === 82 || t === 83 || t === 84) {
    const b = getT(x, y + 1); if (b === AIR || !TILE[b].solid) killObject(x, y);
    return;
  }
  if (pl.indexOf('floor') === 0) {
    for (let i = 0; i < d.w; i++) { const b = getT(x + i, y + d.h); if (b === AIR || !(TILE[b].solid || TILE[b].table)) { killObject(x, y); return; } }
  } else if (pl === 'ceiling') {
    let ok = false; for (let i = 0; i < d.w; i++) if (isSolid(x + i, y - 1)) ok = true;
    if (!ok) killObject(x, y);
  }
}
function checkTree(x, y) {
  // trunk needs ground; branches need trunk
  let yy = y; let guard = 0;
  const fxv = World.fx[ix(x, y)], fyv = World.fy[ix(x, y)];
  if (fyv >= 198 && fxv === 44) { if (getT(x + 1, y) !== 5) killTileRaw(x, y); return; }
  if (fyv >= 198 && fxv === 66) { if (getT(x - 1, y) !== 5) killTileRaw(x, y); return; }
  while (getT(x, yy) === 5 && guard++ < 40) yy++;
  const g = getT(x, yy);
  if (g === AIR || !TILE[g].solid) killTreeColumn(x, y);
}
function killTileRaw(x, y) { const k = ix(x, y); World.tile[k] = AIR; World.fx[k] = 0; World.fy[k] = 0; }
function killTreeColumn(x, y) { let yy = y; while (getT(x, yy) === 5) { killTileRaw(x, yy); killTileRaw(x - 1, yy); killTileRaw(x + 1, yy); yy--; } }

function killTile(x, y, noDrop) {
  const t = getT(x, y); if (t === AIR) return false;
  const d = TILE[t];
  if (d.fi && (d.w > 1 || d.h > 1)) { const r = killObject(x, y, noDrop); if (r) neighbourCheck(x, y); return r; }
  if (t === 5) return false;
  const k = ix(x, y);
  World.tile[k] = AIR; World.fx[k] = 0; World.fy[k] = 0;
  if (!noDrop) spawnDrop(x * 16 + 8, y * 16 + 8, dropFor(t, 0), 1);
  SquareTileFrame(x, y, true);
  neighbourCheck(x, y);
  return true;
}
function neighbourCheck(x, y) {
  for (let j = -2; j <= 1; j++) for (let i = -3; i <= 3; i++) if (i || j) checkSupport(x + i, y + j);
  // grass falls back to dirt when buried, plants above die
  const a = getT(x, y - 1);
  if (a !== AIR && TILE[a] && TILE[a].fi) checkSupport(x, y - 1);
}
function killWall(x, y) {
  const w = getW(x, y); if (!w) return false;
  World.wall[ix(x, y)] = 0; SquareWallFrame(x, y, true);
  spawnDrop(x * 16 + 8, y * 16 + 8, WallDrop[w] || 0, 1);
  return true;
}

/* place a 1x1 or object tile. returns true on success */
function placeTile(x, y, t, style) {
  if (!inb(x, y)) return false;
  const d = TILE[t]; if (!d) return false;
  const cur = getT(x, y);
  if (cur !== AIR && !(TILE[cur].cut)) return false;
  if (d.fi) {
    if (t === 4) { // torch
      const left = isSolid(x - 1, y), right = isSolid(x + 1, y), below = isSolid(x, y + 1) || isSolidTop(x, y + 1), back = getW(x, y);
      if (!(left || right || below || back)) return false;
      const k = ix(x, y); World.tile[k] = 4;
      const sy = (style || 0) * 22;
      World.fx[k] = below ? 0 : left ? 22 : right ? 44 : 0; World.fy[k] = sy;
      return true;
    }
    if (t === 19) {  // platform
      const k = ix(x, y); World.tile[k] = 19; const f = d.frames[style] || d.frames[0]; World.fx[k] = f[0]; World.fy[k] = f[1]; return true;
    }
    if (d.w === 1 && d.h === 1 && !d.pl) { const k = ix(x, y); World.tile[k] = t; const f = d.frames ? (d.frames[style] || d.frames[0]) : [0, 0]; World.fx[k] = f[0]; World.fy[k] = f[1]; return true; }
    const r = placeObject(x, y, t, style); if (!r) return false;
    if (t === 21) addChest(r.ox, r.oy, []);
    return true;
  }
  // solid block: needs adjacent tile, wall, or ... (Terraria: any neighbour or wall)
  if (!(isAct(x - 1, y) || isAct(x + 1, y) || isAct(x, y - 1) || isAct(x, y + 1) || getW(x, y))) return false;
  const k = ix(x, y); World.tile[k] = t; World.fx[k] = World.fy[k] = 0;
  SquareTileFrame(x, y, true);
  const a = getT(x, y - 1);
  if (a !== AIR && TILE[a] && TILE[a].fi && a !== 5 && TILE[a].cut) killTileRaw(x, y - 1);
  return true;
}
function placeWall(x, y, w) {
  if (!inb(x, y) || getW(x, y)) return false;
  if (!(getW(x - 1, y) || getW(x + 1, y) || getW(x, y - 1) || getW(x, y + 1) || isAct(x, y) || isAct(x - 1, y) || isAct(x + 1, y) || isAct(x, y - 1) || isAct(x, y + 1))) return false;
  World.wall[ix(x, y)] = w; SquareWallFrame(x, y, true); return true;
}

/* ---------- mining progress ---------- */
const MineTime = 100;
function tilePickReq(t) {
  const d = TILE[t]; if (!d) return 0;
  if (t === 25 || t === 22) return 55;        // ebonstone / demonite
  if (t === 58) return 65;                    // hellstone
  if (t === 56) return 65;                    // obsidian
  if (t === 107 || t === 108 || t === 111) return 100;
  if (t === 21 || t === 26 || t === 31) return 0;
  return 0;
}
function tileHardness(t) {   // multiplier of damage -> divisor
  const d = TILE[t]; if (!d) return 1;
  if (t === 0 || t === 2 || t === 23 || t === 53 || t === 59 || t === 60 || t === 40 || t === 147) return 1;
  if (t === 1 || t === 25 || t === 6 || t === 7 || t === 8 || t === 9) return 1;
  if (d.fi) return 2;
  return 1;
}
function hitTile(x, y, power, kind) {
  const k = x + ',' + y;
  let h = World.hit.get(k);
  if (!h) { h = { d: 0, t: 0 }; World.hit.set(k, h); }
  h.d += power / tileHardness(getT(x, y)); h.t = 0;
  return h.d >= MineTime;
}
function hitDecay() { for (const [k, h] of World.hit) { h.t++; if (h.t > 90) { h.d -= 2; if (h.d <= 0) World.hit.delete(k); } } }

/* liquids live in liquid.js (port of Liquid.cs) */

/* ============================================================
 *                       WORLD GENERATION
 * ============================================================ */
const Gen = {};

Gen.TileRunner = function (R, x, y, strength, steps, type, addTile, sx, sy, noYChange, overRide) {
  const W = World.W, H = World.H, tile = World.tile, wall = World.wall;
  let str = strength, stp = steps, totalStr = steps;
  let x2 = x, y2 = y, vx = 0, vy = 0;
  if (sx !== 0 || sy !== 0) { vx = sx; vy = sy; }
  else { vx = R() * 2 - 1; vy = R() * 2 - 1; }
  const stepsF = steps;
  stp = steps;
  while (str > 0 && stp > 0) {
    str = strength * (stp / stepsF);
    stp--;
    const x0 = Math.max(1, Math.floor(x2 - str * 0.5)), x1 = Math.min(W - 2, Math.floor(x2 + str * 0.5));
    const y0 = Math.max(1, Math.floor(y2 - str * 0.5)), y1 = Math.min(H - 2, Math.floor(y2 + str * 0.5));
    for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) {
      const dx = Math.abs(i - x2), dy = Math.abs(j - y2);
      if (Math.sqrt(dx * dx + dy * dy) < strength * 0.5 * (0.5 + R() * 0.5)) {
        const k = j * W + i;
        if (type < 0) { tile[k] = AIR; if (type === -2) { /* water */ } }
        else {
          if (overRide || tile[k] !== AIR) { if (!(tile[k] === AIR && !addTile)) {
            if (overRide === 2 && tile[k] !== 1 && tile[k] !== 0) continue;   // only replace stone/dirt
            if (tile[k] === 21 || tile[k] === 26 || tile[k] === 12) continue;
            tile[k] = type;
          } }
          else if (addTile) tile[k] = type;
        }
      }
    }
    x2 += vx; y2 += vy;
    vx += R() * 1 - 0.5; vy += R() * 1 - 0.5;
    if (vx > 1) vx = 1; if (vx < -1) vx = -1; if (vy > 1) vy = 1; if (vy < -1) vy = -1;
    if (noYChange) { vy = vy * 0.5 + (R() * 0.2 - 0.1); if (vy > 0.5) vy = 0.5; if (vy < -0.5) vy = -0.5; }
    if (x2 < 2 || x2 > W - 2 || y2 < 2 || y2 > H - 2) break;
  }
};

function noise1(R, W, scale, amp) {
  // smooth random series via cosine interpolation
  const n = Math.ceil(W / scale) + 2, pts = [];
  for (let i = 0; i < n; i++) pts.push(R() * 2 - 1);
  return x => { const p = x / scale, i = Math.floor(p), f = p - i, t = (1 - Math.cos(f * Math.PI)) / 2; return (pts[i] * (1 - t) + pts[i + 1] * t) * amp; };
}

Gen.BIOMES = { forest: 0, desert: 1, snow: 2, jungle: 3, corrupt: 4, ocean: 5 };

Gen.run = async function (seed, W, H, status) {
  const R = makeRng(seed);
  const rn = (a, b) => R.next(a, b);
  World.init(W, H);
  const T = World.tile, Wl = World.wall, LQ = World.liq;
  const S = async (txt, p) => { if (status) await status(txt, p); };
  const surfaceBase = Math.round(H * 0.25);
  World.worldSurface = Math.round(H * 0.3);
  World.rockLayer = Math.round(H * 0.4);
  World.hellLayer = H - 200;
  const sizeK = W * H / (4200 * 1200);

  /* ----- biome layout ----- */
  const bio = new Uint8Array(W);
  const fr = (a, b, t) => { for (let x = Math.floor(a * W); x < Math.floor(b * W); x++) bio[x] = t; };
  const B = Gen.BIOMES;
  const flip = R() < 0.5;
  const L = (a, b, t) => flip ? fr(1 - b, 1 - a, t) : fr(a, b, t);
  L(0.075, 0.225, B.snow); L(0.30, 0.355, B.corrupt); L(0.63, 0.78, B.jungle); L(0.82, 0.93, B.desert);
  for (let x = 0; x < 200; x++) { bio[x] = B.ocean; bio[W - 1 - x] = B.ocean; }
  World.biome = bio;

  /* ----- surface heights ----- */
  await S('Generating terrain', 0.02);
  const n1 = noise1(R, W, 90, 22), n2 = noise1(R, W, 28, 7), n3 = noise1(R, W, 300, 30), n4 = noise1(R, W, 9, 2);
  const hts = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    let h = surfaceBase + n1(x) + n2(x) + n3(x) + n4(x);
    const cx = Math.abs(x - W / 2); if (cx < 140) h = lerp(surfaceBase, h, clamp((cx - 40) / 100, 0, 1));
    if (bio[x] === B.desert) h = surfaceBase + 4 + (h - surfaceBase) * 0.45;
    if (bio[x] === B.ocean) { const e = Math.min(x, W - 1 - x); h = lerp(surfaceBase + 70, h, clamp(e / 200 - 0.3, 0, 1)); h = Math.max(h, surfaceBase - 4 + (1 - clamp(e / 200, 0, 1)) * 110); }
    hts[x] = Math.round(h);
  }
  // smooth biome edges slightly
  for (let p = 0; p < 2; p++) for (let x = 1; x < W - 1; x++) hts[x] = Math.round((hts[x - 1] + hts[x] * 2 + hts[x + 1]) / 4);
  World.heights = hts;

  const dirtDepth = new Int16Array(W);
  for (let x = 0; x < W; x++) dirtDepth[x] = Math.round(World.rockLayer - hts[x] - 20 + (n2(x) + n4(x)) * 1.5 + 25 * Math.sin(x / 80));
  const rockLine = x => hts[x] + Math.max(8, dirtDepth[x]);

  for (let x = 0; x < W; x++) {
    const b = bio[x], s = hts[x], rl = rockLine(x);
    for (let y = s; y < H; y++) {
      const k = y * W + x;
      let t;
      if (y >= H - 200) t = 1;
      else if (y < rl) {
        if (b === B.desert) t = 53;
        else if (b === B.snow) t = (y < s + 3 ? 147 : (y < s + 6 + (hash2(x, 1) % 4) ? 147 : 0));
        else if (b === B.jungle) t = 59;
        else if (b === B.ocean) t = 53;
        else t = 0;
        if (b === B.snow && y >= s + 6) t = (hash2(x, y) % 9 < 2 ? 1 : 0);
      } else {
        t = 1;
        if (b === B.desert && y < rl + 60) t = 53;
        if (b === B.snow && y < rl + 40 && hash2(x >> 2, y >> 2) % 5 < 2) t = 147;
        if (b === B.jungle && y < World.rockLayer + 150 && hash2(x >> 3, y >> 3) % 3 < 2) t = 59;
      }
      T[k] = t;
      if (y > s + 1 && y < H - 200) Wl[k] = y < World.rockLayer ? 2 : 1;
      if (y > s + 1 && y < H - 200) { if (y >= rl && y < World.rockLayer + 60 && b !== B.desert) Wl[k] = 1; }
    }
    if (b === B.ocean) {   // water to sea level
      for (let y = surfaceBase; y < s; y++) { LQ[y * W + x] = 255; }
    }
  }
  await S('Dirt and stone pockets', 0.1);

  // dirt pockets in rock, rock pockets in dirt, clay/sand/ gravel-like blobs
  const area = W * H;
  for (let i = 0; i < area * 0.0002; i++) Gen.TileRunner(R.chance ? R : R, rn(0, W), rn(Math.floor(surfaceBase - 20), World.rockLayer), rn(4, 15), rn(5, 40), 1, false, 0, 0, false, 2);
  for (let i = 0; i < area * 0.0045; i++) Gen.TileRunner(R, rn(0, W), rn(World.rockLayer, H - 220), rn(2, 7), rn(2, 23), 1, false, 0, 0, false, 2);
  // dirt in stone
  for (let i = 0; i < area * 0.005; i++) { Gen.TileRunner(R, rn(0, W), rn(World.rockLayer - 20, H - 220), rn(2, 6), rn(2, 40), 0, false, 0, 0, false, 2); }
  for (let i = 0; i < area * 0.00003; i++) Gen.TileRunner(R, rn(0, W), rn(surfaceBase, World.rockLayer), rn(4, 14), rn(10, 50), 40, false, 0, 0, false, 2);

  await S('Caves', 0.2);
  /* small caves */
  for (let i = 0; i < area * 0.0008; i++) {
    const x = rn(0, W); const y = rn(World.worldSurface - 20, H - 260);
    if (bio[x] === B.ocean) continue;
    Gen.TileRunner(R, x, y, rn(4, 9), rn(20, 80), -1, false, 0, 0, false, 1);
  }
  for (let i = 0; i < area * 0.00018; i++) {
    const x = rn(0, W), y = rn(World.rockLayer, H - 260);
    Gen.TileRunner(R, x, y, rn(7, 14), rn(60, 180), -1, false, R() * 2 - 1, R() * 0.4 - 0.2, true, 1);
  }
  /* tunnels from the surface (mouths) */
  for (let i = 0; i < 24 * sizeK + 4; i++) {
    const x = rn(240, W - 240); if (Math.abs(x - W / 2) < 60) continue;
    Gen.TileRunner(R, x, hts[x] + 2, rn(3, 6), rn(100, 220), -1, false, R() * 1.2 - 0.6, 1, false, 1);
  }
  await S('Wall of dirt', 0.3);

  /* ----- lakes/ponds on the surface ----- */
  for (let i = 0; i < 18 * sizeK + 2; i++) {
    const x = rn(260, W - 260); if (bio[x] === B.desert || Math.abs(x - W / 2) < 80) continue;
    const s = hts[x]; let w = rn(8, 18);
    for (let dx = -w; dx <= w; dx++) {
      const xx = x + dx; if (xx < 1 || xx >= W - 1) continue;
      const depth = Math.round((1 - (dx * dx) / (w * w)) * rn(4, 7));
      for (let d = 0; d < depth; d++) { const y = hts[xx] + d; if (y < H) T[y * W + xx] = AIR; }
    }
    // fill with water up to the LOWER rim (the larger y of the two banks), so nothing floats above the ground
    let lvl = 0; for (const dx of [-w - 1, w + 1]) { const xx = x + dx; if (xx > 0 && xx < W) lvl = Math.max(lvl, hts[xx]); }
    for (let dx = -w; dx <= w; dx++) { const xx = x + dx; if (xx < 1 || xx >= W - 1) continue; for (let y = lvl; y < H && T[y * W + xx] === AIR; y++) LQ[y * W + xx] = 255; }
  }

  await S('Ores', 0.4);
  const ore = (t, dens, minY, maxY, sMin, sMax, stMin, stMax) => { for (let i = 0; i < area * dens; i++) Gen.TileRunner(R, rn(0, W), rn(minY, maxY), rn(sMin, sMax), rn(stMin, stMax), t, false, 0, 0, false, 2); };
  const wS = World.worldSurface, rL = World.rockLayer;
  ore(7, 0.00006, wS, rL + 50, 3, 7, 4, 12);      // copper
  ore(6, 0.00004, wS + 20, H - 300, 3, 6, 4, 10);   // iron
  ore(9, 0.00003, rL, H - 300, 3, 6, 4, 9);         // silver
  ore(8, 0.000025, rL + 100, H - 260, 3, 6, 3, 8);    // gold
  ore(7, 0.0002, wS, H - 300, 3, 6, 4, 8);
  ore(6, 0.0001, wS, H - 300, 3, 6, 4, 8);
  ore(9, 0.00006, rL + 40, H - 300, 3, 6, 4, 8);
  ore(8, 0.00004, rL + 120, H - 260, 3, 6, 4, 8);
  // gems
  const gem = (t, minY, maxY, k) => { for (let i = 0; i < area * k; i++) Gen.TileRunner(R, rn(0, W), rn(minY, maxY), rn(2, 4), rn(2, 6), t, false, 0, 0, false, 2); };
  gem(63, rL, H - 300, 0.00003); gem(64, rL + 40, H - 300, 0.00003); gem(65, rL + 80, H - 300, 0.000025); gem(66, rL, H - 300, 0.00003); gem(67, wS + 40, rL + 200, 0.00005); gem(68, rL + 200, H - 280, 0.000015);

  /* ----- corruption: chasms with ebonstone + demonite ----- */
  await S('Corruption', 0.5);
  for (let x = 0; x < W; x++) {
    if (bio[x] !== B.corrupt) continue;
    for (let y = hts[x]; y < H - 200; y++) {
      const k = y * W + x, t = T[k];
      if (t === 1 && y < rL + 200 && R() < 0.7) T[k] = 25;
      else if (t === 0) { if (y > hts[x] + 2 && R() < 0.3) T[k] = 25; }
      if (y > rL + 300) break;
    }
  }
  for (let i = 0; i < Math.round(8 * sizeK + 2); i++) {         // chasms
    let cx = 0, tries = 0;
    do { cx = rn(0, W); tries++; } while (bio[cx] !== B.corrupt && tries < 200);
    if (bio[cx] !== B.corrupt) continue;
    let x = cx, y = hts[x], vx = 0;
    for (let d = 0; d < 180 && y < World.rockLayer + 180; d++) {
      for (let a = -3; a <= 3; a++) for (let b = 0; b < 2; b++) { const xx = x + a, yy = y + b; if (inb(xx, yy)) { T[yy * W + xx] = AIR; } }
      y++; vx += (R() - 0.5) * 0.6; vx = clamp(vx, -1, 1); x += Math.round(vx);
    }
  }
  for (let i = 0; i < area * 0.00006; i++) { const x = rn(0, W); if (bio[x] === B.corrupt) Gen.TileRunner(R, x, rn(wS, rL + 250), rn(3, 6), rn(4, 12), 22, false, 0, 0, false, 2); }
  for (let i = 0; i < 12; i++) { const x = rn(0, W); if (bio[x] === B.corrupt) Gen.TileRunner(R, x, rn(wS + 20, rL + 150), rn(3, 5), rn(4, 8), 22, false, 0, 0, false, 2); }

  /* ----- hell ----- */
  await S('Hell', 0.6);
  const hy = H - 200;
  for (let x = 0; x < W; x++) {
    for (let y = hy; y < H; y++) T[y * W + x] = (y < hy + 5 || y > H - 8) ? 1 : 57;
  }
  for (let i = 0; i < W * 0.12; i++) Gen.TileRunner(R, rn(0, W), rn(hy + 12, H - 12), rn(5, 14), rn(20, 80), -1, false, R() * 2 - 1, R() * 0.4 - 0.2, true, 1);
  // open cavern band
  for (let x = 2; x < W - 2; x++) {
    const top = hy + 25 + Math.round(8 * Math.sin(x / 40) + 6 * Math.sin(x / 13)), bot = H - 25 + Math.round(5 * Math.sin(x / 31));
    for (let y = top; y < bot; y++) if (R() < 0.97 || y < top + 3) T[y * W + x] = AIR;
  }
  for (let i = 0; i < W * 0.15; i++) Gen.TileRunner(R, rn(0, W), rn(hy + 5, H - 6), rn(3, 8), rn(5, 20), 57, false, 0, 0, false, 1);
  for (let i = 0; i < W * 0.06; i++) Gen.TileRunner(R, rn(0, W), rn(H - 50, H - 12), rn(3, 6), rn(4, 12), 58, false, 0, 0, false, 1);
  for (let x = 2; x < W - 2; x++) { for (let y = H - 60; y < H - 10; y++) if (T[y * W + x] === AIR) { LQ[y * W + x] = 255; World.lava[y * W + x] = 1; } }
  for (let x = 2; x < W - 2; x++) for (let y = hy + 20; y < H - 20; y++) if (T[y * W + x] === AIR) { if (R() < 0.5) Wl[y * W + x] = 0; }
  // obsidian / hellstone forts, furniture and torches are built by Structures.hellFurniture() after the chest pass

  /* ----- surface soil layers (grass etc.) ----- */
  await S('Grass', 0.7);
  for (let x = 0; x < W; x++) {
    const b = bio[x], s = hts[x];
    for (let y = s; y < s + 3; y++) {
      const k = y * W + x; if (T[k] === AIR) continue;
      if (y === s || T[(y - 1) * W + x] === AIR) {
        if (T[k] === 0 || T[k] === 2) {
          if (b === B.corrupt) T[k] = 23; else if (b === B.jungle) T[k] = 60; else if (b === B.snow) T[k] = 147; else T[k] = 2;
        } else if (T[k] === 59 && b === B.jungle) T[k] = 60;
      }
      break;
    }
  }
  // grass on any dirt exposed to the air near the surface (caves entrances)
  for (let x = 1; x < W - 1; x++) for (let y = hts[x] - 2; y < World.worldSurface + 10 && y < H; y++) {
    const k = y * W + x; if (T[k] !== 0) continue;
    if (T[k - W] === AIR && Wl[k - W] === 0 && LQ[k - W] === 0) T[k] = bio[x] === B.corrupt ? 23 : bio[x] === B.jungle ? 60 : bio[x] === B.snow ? 147 : bio[x] === B.desert ? 53 : 2;
  }
  // remove stray walls above surface & clear walls on exposed surface
  for (let x = 0; x < W; x++) for (let y = 0; y < hts[x] + 1; y++) Wl[y * W + x] = 0;

  /* ----- heart crystals, pots, chests, altars ----- */
  await S('Chests & crystals', 0.78);
  const placed = { chests: 0, hearts: 0, pots: 0 };
  const floorSpot = (x, y, w, h) => {
    for (let i = 0; i < w; i++) { for (let j = 0; j < h; j++) if (T[(y - j) * W + x + i] !== AIR || LQ[(y - j) * W + x + i]) return false; const bt = T[(y + 1) * W + x + i]; if (bt === AIR || !TILE[bt].solid || TILE[bt].fi) return false; }
    return true;
  };
  const tryPlace = (t, style, minY, maxY, tries) => {
    for (let n = 0; n < tries; n++) {
      const x = rn(10, W - 10), y = rn(minY, maxY);
      if (T[y * W + x] !== AIR) continue;
      let yy = y; while (yy < H - 5 && T[yy * W + x] === AIR) yy++;
      yy--; const d = TILE[t];
      if (!floorSpot(x, yy, d.w, d.h)) continue;
      const base = d.frames[style] || d.frames[0];
      const ox = x, oy = yy - d.h + 1;
      for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const k = (oy + j) * W + ox + i; T[k] = t; World.fx[k] = base[0] + i * 18; World.fy[k] = base[1] + j * 18; }
      return { x: ox, y: oy };
    }
    return null;
  };
  const chestLoot = (depth) => {
    const it = []; const add = (id, a, b) => it.push({ id, n: rn(a, b + 1) });
    const pick = (arr) => arr[rn(0, arr.length)];
    if (depth < 0.33) { add(pick([280, 281, 284, 285, 53, 49, 50]) , 1, 1); add(pick([166, 169]), 3, 8); add(8, 5, 15); add(40, 20, 40); add(pick([22, 21]), 3, 8); add(pick([28]), 1, 3); add(73, 1, 4); }
    else if (depth < 0.7) { add(pick([49, 50, 52, 53, 54, 55, 56, 57, 285, 286, 163, 158, 159]), 1, 1); add(pick([166, 167]), 3, 6); add(8, 5, 12); add(pick([40, 41, 42]), 25, 50); add(pick([21, 22, 19, 20]), 2, 6); add(28, 1, 4); add(73, 2, 6); }
    else { add(pick([49, 50, 52, 53, 54, 55, 156, 157, 163, 164, 285]), 1, 1); add(pick([21, 19, 22, 20]), 3, 8); add(pick([42, 41]), 25, 60); add(8, 8, 18); add(29, 1, 2); add(pick([28, 188]), 2, 5); add(73, 5, 18); }
    return it.filter(i => ITEM[i.id]);
  };
  for (let i = 0; i < Math.round(30 * sizeK) + 8; i++) {
    const r = tryPlace(21, i % 8 === 0 ? 2 : 0, rL - 40, H - 240, 400);
    if (r) { const depth = (r.y - rL) / (H - 240 - rL); const c = addChest(r.x, r.y, chestLoot(depth)); }
  }
  for (let i = 0; i < Math.round(12 * sizeK) + 4; i++) tryPlace(12, 0, rL, H - 240, 400);  // crystal hearts
  for (let i = 0; i < Math.round(250 * sizeK) + 40; i++) tryPlace(28, rn(0, 3), wS - 20, H - 215, 40);
  for (let i = 0; i < Math.round(8 * sizeK) + 3; i++) tryPlace(26, R() < 0.5 ? 1 : 0, rL, H - 260, 300);   // altars
  for (let i = 0; i < Math.round(3 * sizeK) + 2; i++) {          // shadow orbs
    const x = rn(0, W); if (bio[x] === B.corrupt) tryPlace(31, 0, wS + 20, rL + 200, 100);
  }
  for (let i = 0; i < Math.round(12 * sizeK) + 4; i++) tryPlace(4, 0, wS - 20, H - 250, 5);
  await S('Structures', 0.84);
  Gen.stats = { mineHouses: Structures.mineHouses(R), hellForts: Structures.hellFurniture(R) };

  /* ----- living plants / trees / decorations ----- */
  await S('Trees & plants', 0.88);
  Gen.plants(R);
  Gen.stats.skyIslands = Structures.sky(R);

  /* ----- spawn ----- */
  const sx = Math.floor(W / 2); World.spawnX = sx; World.spawnY = hts[sx] - 3;
  // clear tiles above spawn
  for (let y = hts[sx] - 10; y < hts[sx]; y++) for (let x = sx - 2; x <= sx + 2; x++) if (isAct(x, y) && TILE[T[y * W + x]].fi && T[y * W + x] !== 5) T[y * W + x] = AIR;

  /* dungeon (simple) at snow-side edge */
  await S('Dungeon', 0.95);
  Gen.dungeon(R);

  await S('Settling liquids', 0.98);
  Liquid.gen = true; Liquid.waterLine = World.rockLayer;
  Liquid.quickWater(3, H - 3, p => S('Settling liquids', 0.98 + p * 0.02));
  Liquid.gen = false; Liquid.reset(); Liquid.rescan(0, 0, W, H);
  await S('Framing tiles', 0.995);
  World.frameAll();
  World.generated = true;
};

/* surface & cavern plants, trees, vines */
Gen.plants = function (R) {
  const W = World.W, H = World.H, T = World.tile, B = Gen.BIOMES, bio = World.biome, rn = R.next;
  const setPlant = (x, y, t, style) => {
    const d = TILE[t]; const f = d.frames ? d.frames[style % d.frames.length] : [0, 0]; const k = y * W + x;
    T[k] = t; World.fx[k] = f[0]; World.fy[k] = f[1];
  };
  for (let x = 3; x < W - 3; x++) {
    const s = World.heights[x];
    const top = T[s * W + x];
    const b = bio[x];
    if (T[(s - 1) * W + x] !== AIR) continue;
    if (World.liq[(s - 1) * W + x]) continue;
    if (top === 2 && R() < 0.35) setPlant(x, s - 1, 3, rn(0, 6));                   // forest short plants (frames from DATA)
    else if (top === 2 && R() < 0.07) setPlant(x, s - 1, 3, rn(6, 12));
    else if (top === 23 && R() < 0.35) setPlant(x, s - 1, 24, rn(0, 6));
    else if (top === 60 && R() < 0.35) setPlant(x, s - 1, 61, rn(0, 6));
    // trees
    if (top === 2 && R() < 0.12 && Math.abs(x - World.W / 2) > 6) Gen.growTree(R, x, s - 1);
    else if (top === 147 && R() < 0.1) Gen.growTree(R, x, s - 1);
    else if (top === 60 && R() < 0.12) Gen.growTree(R, x, s - 1);
    else if (top === 53 && b === B.desert && R() < 0.03) Gen.cactus(R, x, s - 1);
  }
  // vines under grass overhangs and in jungle
  for (let x = 2; x < W - 2; x++) for (let y = 200; y < H - 250; y++) {
    const k = y * W + x;
    if ((T[k] === 2 || T[k] === 60 || T[k] === 23) && T[k + W] === AIR && R() < 0.2) {
      const t = T[k] === 60 ? 62 : 52; const len = rn(2, 10);
      for (let j = 1; j <= len && T[k + j * W] === AIR && !World.liq[k + j * W]; j++) { T[k + j * W] = t; World.fx[k + j * W] = 0; World.fy[k + j * W] = 0; }
    }
  }
  // underground mushroom-grass/jungle plants
  for (let x = 2; x < W - 2; x++) for (let y = World.worldSurface; y < World.rockLayer + 300; y++) {
    const k = y * W + x;
    if (T[k] === 60 && T[k - W] === AIR && R() < 0.25) setPlant(x, y - 1, 61, rn(0, 6));
  }
};

Gen.growTree = function (R, x, base) {
  const W = World.W, T = World.tile, rn = R.next;
  const ground = T[(base + 1) * W + x];
  const solidOK = t => t === 2 || t === 23 || t === 60 || t === 147;
  if (!solidOK(ground)) return false;
  // space
  const h = rn(5, 17);
  for (let j = base - h - 2; j <= base; j++) for (let i = x - 2; i <= x + 2; i++) { if (!inb(i, j) || (T[j * W + i] !== AIR && j >= base - 0 && false)) return false; if (T[j * W + i] !== AIR && !(TILE[T[j * W + i]].cut)) return false; }
  if (World.liq[(base) * W + x]) return false;
  const set = (xx, yy, fx, fy) => { const k = yy * W + xx; T[k] = 5; World.fx[k] = fx; World.fy[k] = fy; };
  const var3 = () => rn(0, 3) * 22;
  let l = false, r = false;
  const rootL = solidOK(T[(base + 1) * W + x - 1]) && R() < 0.5, rootR = solidOK(T[(base + 1) * W + x + 1]) && R() < 0.5;
  for (let j = base - h; j < base; j++) {
    let kind = rn(0, 10); if (j === base - 1 || j === base - h) kind = 0;
    while (((kind === 5 || kind === 7) && l) || ((kind === 6 || kind === 7) && r)) kind = rn(0, 10);
    l = r = false; if (kind === 5 || kind === 7) l = true; if (kind === 6 || kind === 7) r = true;
    const v = var3();
    const fxTab = { 0: 0, 1: 0, 2: 22, 3: 44, 4: 22, 5: 88, 6: 66, 7: 110 };
    let fx = fxTab[kind], fy = (kind === 1 || kind === 3 || kind === 4 || kind === 6 || kind === 7) ? 66 + v : v;
    if (kind === 5) fy = v;
    if (kind === 2) fy = v;
    set(x, j, fx, fy);
    if (l) { if (rn(0, 3) < 2) set(x - 1, j, 44, 198 + var3()); else set(x - 1, j, 66, var3()); }
    if (r) { if (rn(0, 3) < 2) set(x + 1, j, 66, 198 + var3()); else set(x + 1, j, 88, 66 + var3()); }
  }
  // base (with roots) — WorldGen.GrowTree: roots live on the base row; trunk base frame depends on which sides have roots
  if (rootL && rootR) set(x, base, 88, 132 + var3()); else if (rootR) set(x, base, 0, 132 + var3()); else if (rootL) set(x, base, 66, 132 + var3());
  else set(x, base, 0, var3());          // no roots: plain trunk tile. Without this the trunk hovered one tile above the ground.
  if (rootL) set(x - 1, base, 44, 132 + var3());
  if (rootR) set(x + 1, base, 22, 132 + var3());
  // top: 1/8 chance of a bare (leafless) top
  if (R() * 8 < 1) set(x, base - h, 0, 198 + var3()); else set(x, base - h, 22, 198 + var3());
  // tree style by ground
  return true;
};
/* Is this tile-5 frame part of the trunk (as opposed to a branch or a root flare)? */
function isTreeTrunkFrame(fx, fy) {
  if (fy >= 198) return fx === 0 || fx === 22;              // bare / leafy top
  if (fy >= 132) return fx === 0 || fx === 66 || fx === 88;  // trunk base (roots are the 22 / 44 columns)
  if (fx === 0 || fx === 22 || fx === 110) return true;
  if (fx === 44 || fx === 66) return fy >= 66;               // (44,<66)/(66,<66) are branches
  if (fx === 88) return fy < 66;                             // (88,>=66) is a branch
  return false;
}
/* Older saves contain trees whose trunk floats one tile above the ground (see growTree). Put the missing base tile back. */
Gen.repairTrees = function () {
  const W = World.W, T = World.tile, FX = World.fx, FY = World.fy;
  const solidGround = t => t === 2 || t === 23 || t === 60 || t === 109 || t === 147 || t === 199 || t === 70;
  const yMax = Math.min(World.H - 3, (World.worldSurface || 300) + 120);
  let fixed = 0;
  for (let x = 1; x < W - 1; x++) for (let y = 2; y < yMax; y++) {
    const k = y * W + x; if (T[k] !== 5) continue;
    if (T[k + W] === 5 || !isTreeTrunkFrame(FX[k], FY[k])) continue;
    const below = T[k + W];
    const emptyBelow = below === AIR || (TILE[below] && TILE[below].cut);
    if (emptyBelow && solidGround(T[k + 2 * W]) && !World.liq[k + W]) {
      const b = k + W; T[b] = 5; FX[b] = 0; FY[b] = ((x * 7 + y) % 3) * 22; fixed++;
    }
  }
  return fixed;
};
Gen.cactus = function (R, x, base) {
  // 1.1 cactus is tile 80; frames in DATA
  const d = TILE[80]; if (!d) return;
  const h = R.next(3, 8);
  for (let j = 0; j < h; j++) { const k = (base - j) * World.W + x; if (World.tile[k] !== AIR) return; }
  for (let j = 0; j < h; j++) { const k = (base - j) * World.W + x; World.tile[k] = 80; World.fx[k] = 0; World.fy[k] = 0; }
};

Gen.dungeon = function (R) {
  const W = World.W, H = World.H, T = World.tile, Wl = World.wall;
  // dungeon at the far-ish edge: a rectangular maze of blue brick
  const dx0 = World.biome[Math.floor(W * 0.25)] === Gen.BIOMES.snow ? Math.floor(W * 0.46) : Math.floor(W * 0.54);
  const ox = Math.floor(W * 0.44), oy = World.heights[ox] + 4;
  const gx = 7, gy = 5, cw = 26, ch = 16;
  const top = oy + 6;
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const x0 = ox - Math.floor(gx * cw / 2) + i * cw, y0 = top + j * ch;
    for (let y = y0; y <= y0 + ch; y++) for (let x = x0; x <= x0 + cw; x++) {
      if (!inb(x, y)) continue; const k = y * W + x;
      const edge = (x === x0 || x === x0 + cw || y === y0 || y === y0 + ch);
      if (edge) { T[k] = 41; Wl[k] = 7; } else { T[k] = AIR; Wl[k] = 7; World.liq[k] = 0; }
    }
    // doors between rooms
    if (i < gx - 1) { const x = x0 + cw; for (let y = y0 + ch - 4; y < y0 + ch; y++) { T[y * W + x] = AIR; } }
    if (j < gy - 1) { const y = y0 + ch; for (let x = x0 + cw / 2 - 2; x < x0 + cw / 2 + 2; x++) T[y * W + x] = AIR; }
    if (R() < 0.35) { // chest in room
      const cx = x0 + 3 + R.next(0, cw - 8), cy = y0 + ch - 2;
      const k = cy * W + cx; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const kk = (cy + b - 1) * W + cx + a; T[kk] = 21; World.fx[kk] = 36 * 2 + a * 18 + 0; World.fy[kk] = b * 18; }
      addChest(cx, cy - 1, [{ id: 329, n: 1 }, { id: R() < 0.5 ? 164 : 165, n: 1 }, { id: 8, n: R.next(10, 30) }].filter(i => ITEM[i.id]));
    }
  }
  // entrance shaft
  for (let y = World.heights[ox]; y < top; y++) for (let x = ox - 2; x <= ox + 2; x++) { T[y * W + x] = (x === ox - 3 || x === ox + 3) ? 41 : AIR; }
};
