/* ============================================================
 * liquid.js — port of Terraria 1.2 Liquid.cs / LiquidBuffer.cs
 *   World.liq[k]  = amount 0..255      World.lava[k] = 1 for lava (0 = water)
 *   World.lqCheck / World.lqSkip = per-tile bookkeeping flags (checkingLiquid / skipLiquid)
 * Falling, 3-tile spreading, water+lava -> obsidian/stone, evaporation in hell,
 * grass/jungle burn under lava, and QuickWater (used to settle a freshly generated world).
 * ============================================================ */
'use strict';

const Liquid = {
  list: [], num: 0, max: 5000, cycles: 10, wetCounter: 0,
  quickFall: false, quickSettle: false, buffer: [],
  stuckCount: 0, stuckAmount: 0, stuck: false,
  panic: false, panicCounter: 0, panicY: 0, gen: false, waterLine: 99999,
};
const WATER_DEATH = { 4: 1, 51: 1, 93: 1, 98: 1 };            // torches, webs, lamps die in water (Main.tileWaterDeath)
const LAVA_DEATH = { 3: 1, 5: 1, 24: 1, 61: 1, 62: 1, 52: 1, 86: 1, 87: 1, 88: 1, 89: 1, 91: 1, 92: 1, 93: 1, 94: 1, 95: 1, 96: 1, 97: 1, 98: 1, 99: 1, 100: 1, 101: 1, 102: 1, 103: 1, 104: 1, 110: 1, 113: 1, 115: 1, 125: 1, 126: 1, 201: 1 };

/* solid for liquid purposes == Main.tile.nactive() && tileSolid && !tileSolidTop */
const lSolid = (x, y) => isSolid(x, y);
const lq = (x, y) => World.liq[y * World.W + x];
const lv = (x, y) => World.lava[y * World.W + x];

Liquid.reset = function () { Liquid.num = 0; Liquid.list.length = 0; Liquid.buffer.length = 0; Liquid.wetCounter = 0; Liquid.panic = false; Liquid.panicCounter = 0; Liquid.stuckCount = 0; };

Liquid.addBuffer = function (x, y) { const k = ix(x, y); if (World.lqCheck[k]) return; if (Liquid.buffer.length >= 10000) return; World.lqCheck[k] = 1; Liquid.buffer.push(k); };

Liquid.addWater = function (x, y) {
  const W = World.W, H = World.H;
  if (x < 5 || y < 5 || x >= W - 5 || y >= H - 5) return;
  const k = y * W + x;
  if (World.lqCheck[k] || !World.liq[k]) return;
  if (Liquid.num >= Liquid.max - 1) { Liquid.addBuffer(x, y); return; }
  World.lqCheck[k] = 1;
  let L = Liquid.list[Liquid.num]; if (!L) L = Liquid.list[Liquid.num] = { x: 0, y: 0, kill: 0, delay: 0 };
  L.x = x; L.y = y; L.kill = 0; L.delay = 0; World.lqSkip[k] = 0; Liquid.num++;
  // liquid washes away water-sensitive tiles (torches) / burns plants under lava
  const t = World.tile[k];
  if (t !== AIR && (WATER_DEATH[t] || (World.lava[k] && LAVA_DEATH[t]))) {
    if (t === 4 && World.fy[k] === 176) return;           // underwater-proof torch frames
    if (Liquid.gen) { World.tile[k] = AIR; return; }
    if (typeof destroyTile === 'function') destroyTile(x, y); else killTileRaw(x, y);
  }
};

/** Water meets lava: obsidian (56) forms, or stone when honey (unused). */
Liquid.lavaCheck = function (x, y) {
  const W = World.W, k = y * W + x, LQ = World.liq, LV = World.lava, T = World.tile;
  const wetL = LQ[k - 1] > 0 && !LV[k - 1], wetR = LQ[k + 1] > 0 && !LV[k + 1], wetU = LQ[k - W] > 0 && !LV[k - W];
  if (wetL || wetR || wetU) {
    let sum = 0;
    if (!LV[k - 1]) { sum += LQ[k - 1]; LQ[k - 1] = 0; }
    if (!LV[k + 1]) { sum += LQ[k + 1]; LQ[k + 1] = 0; }
    if (!LV[k - W]) { sum += LQ[k - W]; LQ[k - W] = 0; }
    if (sum >= 32 && T[k] === AIR) { LQ[k] = 0; LV[k] = 0; T[k] = 56; World.fx[k] = 0; World.fy[k] = 0; if (!Liquid.gen) SquareTileFrame(x, y, true); Light.skyDirty = true; }
  } else if (LQ[k + W] > 0 && !LV[k + W]) {
    const tb = T[k + W]; if (tb !== AIR && TILE[tb] && TILE[tb].cut) { T[k + W] = AIR; }
    if (T[k + W] === AIR) {
      if (LQ[k] < 32) { LQ[k] = 0; LV[k] = 0; return; }
      LQ[k] = 0; LV[k] = 0; LQ[k + W] = 0; T[k + W] = 56; World.fx[k + W] = 0; World.fy[k + W] = 0; if (!Liquid.gen) SquareTileFrame(x, y + 1, true); Light.skyDirty = true;
    }
  }
};

/** Settle every drop in the world in one pass (used at the end of world generation and when "panicking"). */
Liquid.quickWater = function (minY, maxY, progress) {
  const W = World.W, H = World.H, LQ = World.liq, LV = World.lava;
  if (minY === undefined || minY < 0) minY = 3; if (maxY === undefined || maxY < 0) maxY = H - 3;
  let moved = 0;
  for (let i = maxY; i >= minY; i--) {
    if (progress && (i & 31) === 0) progress((maxY - i) / (maxY - minY + 1));
    // skip rows without liquid (fast path)
    let any = false; for (let x = 2, o = i * W; x < W - 2; x++) if (LQ[o + x]) { any = true; break; } if (!any) continue;
    for (let pass = 0; pass < 2; pass++) {
      let x0 = 2, x1 = W - 2, dx = 1; if (pass === 1) { x0 = W - 2; x1 = 2; dx = -1; }
      for (let x = x0; x !== x1; x += dx) {
        if (!LQ[i * W + x]) continue;
        let dir = -dx, falling = false, cx = x, cy = i;
        const type = LV[i * W + x]; let amt = LQ[i * W + x]; LQ[i * W + x] = 0;
        let go = true, side = 0;
        while (go && cx > 3 && cx < W - 3 && cy < H - 3) {
          go = false;
          while (LQ[(cy + 1) * W + cx] === 0 && cy < H - 5 && !lSolid(cx, cy + 1)) { falling = true; dir = dx; side = 0; go = true; cy++; }
          const below = (cy + 1) * W + cx;
          if (LQ[below] > 0 && LQ[below] < 255 && LV[below] === type) {
            let room = 255 - LQ[below]; if (room > amt) room = amt;
            LQ[below] += room; amt -= room; if (amt <= 0) { moved++; break; }
          }
          if (side === 0) {
            if (LQ[cy * W + cx + dir] === 0 && !lSolid(cx + dir, cy)) side = dir;
            else if (LQ[cy * W + cx - dir] === 0 && !lSolid(cx - dir, cy)) side = -dir;
          }
          if (side !== 0 && LQ[cy * W + cx + side] === 0 && !lSolid(cx + side, cy)) { go = true; cx += side; }
          if (falling && !go) { falling = false; go = true; dir = -dx; side = 0; }
        }
        if (x !== cx && i !== cy) moved++;
        const kk = cy * W + cx; LQ[kk] = amt; LV[kk] = type;
        // adjacent water/lava of the other kind turns to obsidian
        if (amt > 0) {
          const other = (a, b) => LQ[b * W + a] > 0 && LV[b * W + a] !== type;
          if (other(cx - 1, cy)) Liquid.lavaCheck(type ? cx : cx - 1, cy);
          else if (other(cx + 1, cy)) Liquid.lavaCheck(type ? cx : cx + 1, cy);
          else if (other(cx, cy - 1)) Liquid.lavaCheck(cx, cy - 1 + (type ? 1 : 0));
          else if (other(cx, cy + 1)) Liquid.lavaCheck(type ? cx : cx, cy + (type ? 0 : 1));
        }
      }
    }
  }
  return moved;
};

/** One liquid cell's turn (Liquid.Update). */
Liquid.update = function (L) {
  const W = World.W, LQ = World.liq, LV = World.lava, x = L.x, y = L.y, k = y * W + x;
  if (lSolid(x, y)) { L.kill = 9; return; }
  const before = LQ[k];
  if (y > World.H - 200 && !LV[k] && LQ[k] > 0) { const b = Math.min(2, LQ[k]); LQ[k] -= b; }        // water evaporates in hell
  if (LQ[k] === 0) { L.kill = 9; return; }
  if (LV[k]) {
    Liquid.lavaCheck(x, y);
    if (!Liquid.quickFall) { if (L.delay < 5) { L.delay++; return; } L.delay = 0; }
  } else {
    if (LV[k - 1] && LQ[k - 1]) Liquid.addWater(x - 1, y);
    if (LV[k + 1] && LQ[k + 1]) Liquid.addWater(x + 1, y);
    if (LV[k - W] && LQ[k - W]) Liquid.addWater(x, y - 1);
    if (LV[k + W] && LQ[k + W]) Liquid.addWater(x, y + 1);
  }
  // ---- fall ----
  if (!lSolid(x, y + 1) && (LQ[k + W] <= 0 || LV[k + W] === LV[k]) && LQ[k + W] < 255) {
    let n = 255 - LQ[k + W]; if (n > LQ[k]) n = LQ[k];
    LQ[k] -= n; LQ[k + W] += n; LV[k + W] = LV[k];
    Liquid.addWater(x, y + 1); World.lqSkip[k + W] = 1; World.lqSkip[k] = 1;
    if (LQ[k] > 250) LQ[k] = 255; else { Liquid.addWater(x - 1, y); Liquid.addWater(x + 1, y); }
  }
  // ---- spread sideways ----
  if (LQ[k] > 0) {
    const type = LV[k];
    // flags: [left open, right open, left+2 has liquid, right+2 has liquid]
    let f1 = true, f2 = true, f3 = true, f4 = true;
    if (lSolid(x - 1, y)) f1 = false;
    else if (LQ[k - 1] > 0 && LV[k - 1] !== type) f1 = false;
    else if (lSolid(x - 2, y)) f3 = false;
    else if (LQ[k - 2] === 0) f3 = false;
    else if (LQ[k - 2] > 0 && LV[k - 2] !== type) f3 = false;
    if (lSolid(x + 1, y)) f2 = false;
    else if (LQ[k + 1] > 0 && LV[k + 1] !== type) f2 = false;
    else if (lSolid(x + 2, y)) f4 = false;
    else if (LQ[k + 2] === 0) f4 = false;
    else if (LQ[k + 2] > 0 && LV[k + 2] !== type) f4 = false;
    const adj = LQ[k] < 3 ? -1 : 0;
    const setN = (j, v) => { LV[j] = type; if (LQ[j] !== v) { LQ[j] = v; return true; } return false; };
    if (f1 && f2) {
      if (f3 && f4) {
        let f5 = true, f6 = true;
        if (lSolid(x - 3, y)) f5 = false; else if (LQ[k - 3] === 0) f5 = false; else if (LV[k - 3] !== type) f5 = false;
        if (lSolid(x + 3, y)) f6 = false; else if (LQ[k + 3] === 0) f6 = false; else if (LV[k + 3] !== type) f6 = false;
        if (f5 && f6) {
          const v = Math.round((LQ[k - 1] + LQ[k + 1] + LQ[k - 2] + LQ[k + 2] + LQ[k - 3] + LQ[k + 3] + LQ[k] + adj) / 7);
          let same = 0;
          for (const o of [-1, 1, -2, 2, -3, 3]) { LV[k + o] = type; if (LQ[k + o] !== v) { LQ[k + o] = v; Liquid.addWater(x + o, y); } else same++; }
          for (const o of [-1, 1, -2, 2, -3, 3]) if (LQ[k + o] !== v || LQ[k] !== v) Liquid.addWater(x + o, y);
          if (same !== 6 || LQ[k - W] <= 0) LQ[k] = v;
        } else {
          const v = Math.round((LQ[k - 1] + LQ[k + 1] + LQ[k - 2] + LQ[k + 2] + LQ[k] + adj) / 5);
          let same = 0;
          for (const o of [-1, 1, -2, 2]) { LV[k + o] = type; if (LQ[k + o] !== v) { LQ[k + o] = v; Liquid.addWater(x + o, y); } else same++; }
          for (const o of [-1, 1, -2, 2]) if (LQ[k + o] !== v || LQ[k] !== v) Liquid.addWater(x + o, y);
          if (same !== 4 || LQ[k - W] <= 0) LQ[k] = v;
        }
      } else if (f3) {
        const v = Math.round((LQ[k - 1] + LQ[k + 1] + LQ[k - 2] + LQ[k] + adj) / 4 + 0.001);
        for (const o of [-1, 1, -2]) { LV[k + o] = type; if (LQ[k + o] !== v || LQ[k] !== v) { LQ[k + o] = v; Liquid.addWater(x + o, y); } }
        LQ[k] = v;
      } else if (f4) {
        const v = Math.round((LQ[k - 1] + LQ[k + 1] + LQ[k + 2] + LQ[k] + adj) / 4 + 0.001);
        for (const o of [-1, 1, 2]) { LV[k + o] = type; if (LQ[k + o] !== v || LQ[k] !== v) { LQ[k + o] = v; Liquid.addWater(x + o, y); } }
        LQ[k] = v;
      } else {
        const v = Math.round((LQ[k - 1] + LQ[k + 1] + LQ[k] + adj) / 3 + 0.001);
        LV[k - 1] = type; if (LQ[k - 1] !== v) LQ[k - 1] = v; if (LQ[k] !== v || LQ[k - 1] !== v) Liquid.addWater(x - 1, y);
        LV[k + 1] = type; if (LQ[k + 1] !== v) LQ[k + 1] = v; if (LQ[k] !== v || LQ[k + 1] !== v) Liquid.addWater(x + 1, y);
        LQ[k] = v;
      }
    } else if (f1) {
      const v = Math.round((LQ[k - 1] + LQ[k] + adj) / 2 + 0.001);
      if (LQ[k - 1] !== v) LQ[k - 1] = v; LV[k - 1] = type;
      if (LQ[k] !== v || LQ[k - 1] !== v) Liquid.addWater(x - 1, y);
      LQ[k] = v;
    } else if (f2) {
      const v = Math.round((LQ[k + 1] + LQ[k] + adj) / 2 + 0.001);
      if (LQ[k + 1] !== v) LQ[k + 1] = v; LV[k + 1] = type;
      if (LQ[k] !== v || LQ[k + 1] !== v) Liquid.addWater(x + 1, y);
      LQ[k] = v;
    }
  }
  if (LQ[k] === before) { L.kill++; return; }
  if (LQ[k] === 254 && before === 255) { LQ[k] = 255; L.kill++; return; }
  Liquid.addWater(x, y - 1); L.kill = 0;
};

/** Remove entry l from the active list (Liquid.DelWater) */
Liquid.delWater = function (l) {
  const W = World.W, LQ = World.liq, LV = World.lava, L = Liquid.list[l], x = L.x, y = L.y, k = y * W + x;
  if (LQ[k] < 2) {
    LQ[k] = 0;
    if (LQ[k - 1] < 2) LQ[k - 1] = 0; else Liquid.addWater(x - 1, y);
    if (LQ[k + 1] < 2) LQ[k + 1] = 0; else Liquid.addWater(x + 1, y);
  } else if (LQ[k] < 20) {
    if ((LQ[k - 1] < LQ[k] && !lSolid(x - 1, y)) || (LQ[k + 1] < LQ[k] && !lSolid(x + 1, y)) || (LQ[k + W] < 255 && !lSolid(x, y + 1))) LQ[k] = 0;
  } else if (LQ[k + W] < 255 && !lSolid(x, y + 1) && !Liquid.stuck) { L.kill = 0; return; }
  if (LQ[k] < 250 && LQ[k - W] > 0) Liquid.addWater(x, y - 1);
  if (LQ[k] === 0) LV[k] = 0;
  else {
    if ((LQ[k + 1] > 0 && LQ[k + 1 + W] < 250 && World.tile[k + 1 + W] === AIR) || (LQ[k - 1] > 0 && LQ[k - 1 + W] < 250 && World.tile[k - 1 + W] === AIR)) { Liquid.addWater(x - 1, y); Liquid.addWater(x + 1, y); }
    if (LV[k]) {
      Liquid.lavaCheck(x, y);
      for (let i = x - 1; i <= x + 1; i++) for (let j = y - 1; j <= y + 1; j++) {      // lava scorches grass
        const t = World.tile[j * W + i];
        if (t === 2 || t === 23 || t === 109) { World.tile[j * W + i] = 0; SquareTileFrame(i, j, true); }
        else if (t === 60 || t === 70) { World.tile[j * W + i] = 59; SquareTileFrame(i, j, true); }
      }
    }
  }
  Liquid.num--;
  World.lqCheck[k] = 0;
  const last = Liquid.list[Liquid.num]; L.x = last.x; L.y = last.y; L.kill = last.kill; L.delay = last.delay;
};

/** Called every game tick (Liquid.UpdateLiquid). */
Liquid.updateLiquid = function () {
  if (!World.liq) return;
  if (!Liquid.gen) {
    if (!Liquid.panic) {
      if (Liquid.num + Liquid.buffer.length > 4000) { Liquid.panicCounter++; if (Liquid.panicCounter > 1800 || Liquid.num + Liquid.buffer.length > 13500) { Liquid.panic = true; Liquid.panicY = World.H - 3; Liquid.num = 0; Liquid.buffer.length = 0; World.lqCheck.fill(0); } }
      else Liquid.panicCounter = 0;
    }
    if (Liquid.panic) {          // too much moving water: force it to settle a few rows per tick
      let n = 0;
      while (Liquid.panicY >= 3 && n < 5) { n++; Liquid.quickWater(Liquid.panicY, Liquid.panicY); Liquid.panicY--; if (Liquid.panicY < 3) { Liquid.panicCounter = 0; Liquid.panic = false; } }
      return;
    }
  }
  Liquid.quickFall = Liquid.quickSettle || Liquid.num > 2000;
  Liquid.wetCounter++;
  const per = Math.floor(Liquid.max / Liquid.cycles);
  let a = per * (Liquid.wetCounter - 1), b = per * Liquid.wetCounter;
  if (Liquid.wetCounter === Liquid.cycles) b = Liquid.num;
  if (b > Liquid.num) { b = Liquid.num; Liquid.wetCounter = Liquid.cycles; }
  if (Liquid.quickFall) {
    for (let i = a; i < b; i++) { const L = Liquid.list[i]; L.delay = 10; Liquid.update(L); World.lqSkip[L.y * World.W + L.x] = 0; }
  } else {
    for (let i = a; i < b; i++) { const L = Liquid.list[i], k = L.y * World.W + L.x; if (!World.lqSkip[k]) Liquid.update(L); else World.lqSkip[k] = 0; }
  }
  if (Liquid.wetCounter >= Liquid.cycles) {
    Liquid.wetCounter = 0;
    for (let i = Liquid.num - 1; i >= 0; i--) if (Liquid.list[i].kill > 4) Liquid.delWater(i);
    let take = Liquid.max - (Liquid.max - Liquid.num); if (take > Liquid.buffer.length) take = Liquid.buffer.length;
    for (let i = 0; i < take; i++) { const k = Liquid.buffer.shift(); World.lqCheck[k] = 0; Liquid.addWater(k % World.W, (k / World.W) | 0); }
    if (Liquid.num > 0 && Liquid.num > Liquid.stuckAmount - 50 && Liquid.num < Liquid.stuckAmount + 50) {
      Liquid.stuckCount++;
      if (Liquid.stuckCount >= 10000) { Liquid.stuck = true; for (let i = Liquid.num - 1; i >= 0; i--) Liquid.delWater(i); Liquid.stuck = false; Liquid.stuckCount = 0; }
    } else { Liquid.stuckCount = 0; Liquid.stuckAmount = Liquid.num; }
  }
};

/** Re-seed the active list after loading a save: wake every cell that holds liquid next to open space. */
Liquid.rescan = function (x0, y0, x1, y1) {
  const W = World.W, H = World.H, LQ = World.liq;
  x0 = Math.max(6, x0 | 0); y0 = Math.max(6, y0 | 0); x1 = Math.min(W - 6, x1 | 0); y1 = Math.min(H - 6, y1 | 0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const k = y * W + x; if (!LQ[k]) continue;
    if (LQ[k] < 255 || (!lSolid(x, y + 1) && LQ[k + W] < 255) || (!lSolid(x - 1, y) && !LQ[k - 1]) || (!lSolid(x + 1, y) && !LQ[k + 1])) Liquid.addWater(x, y);
  }
};

/* API used by the rest of the game */
function wakeLiquid(x, y) { if (World.liq && inb(x, y)) Liquid.addWater(x, y); }
function liquidStep() { Liquid.updateLiquid(); }
