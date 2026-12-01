/* ============================================================
 * structures.js — world-generation structures ported from TerrariaSRC/WorldGen.cs
 *   Structures.mineHouse   <- WorldGen.MineHouse   (abandoned wooden cabins grown around underground chests)
 *   Structures.island      <- WorldGen.FloatingIsland + IslandHouse (sky islands with a gold-brick house + chest)
 *   Structures.hellFort    <- WorldGen.HellFort / AddHellHouses (ruined obsidian / hellstone towers in the Underworld)
 * All helpers write straight into World.tile / World.wall / World.fx / World.fy (frames use the data.js frame tables).
 * Version note: this build's tile table stops at id 149 (1.1/1.2-era), so Sunplate (202) / Disc wall (82), paintings, piles
 * and candle chandelier variants of later versions are substituted or skipped (see comments).
 * ============================================================ */
'use strict';
const Structures = (() => {
  const wallIsHouse = w => w > 3 && !(w === 13 || w === 14 || w === 15 || w === 28 || (w >= 7 && w <= 9));   // Main.wallHouse (player-made walls)
  const put = (x, y, t) => { if (!inb(x, y)) return; const k = ix(x, y); World.tile[k] = t; World.fx[k] = 0; World.fy[k] = 0; };
  const kill = (x, y) => { if (!inb(x, y)) return; const k = ix(x, y); World.tile[k] = AIR; World.fx[k] = 0; World.fy[k] = 0; };
  const wall = (x, y, w) => { if (inb(x, y)) World.wall[ix(x, y)] = w; };
  const dry = (x, y) => { if (inb(x, y)) { const k = ix(x, y); World.liq[k] = 0; World.lava[k] = 0; } };
  const frameOf = (t, idx) => { const d = TILE[t], f = d && d.frames; return f ? (f[idx] || f[0]) : [0, 0]; };
  const isType = (x, y, t) => inb(x, y) && World.tile[ix(x, y)] === t;

  /* place a multi-tile object at (x,y): x = centre column, y = bottom row (ceiling objects: top row) — same anchor as placeTile.
     Needs all its cells free; does not require support (callers choose the spot). Returns {ox,oy} or null. */
  function putObj(x, y, t, frameIdx, shiftX) {
    const d = TILE[t]; if (!d) return null;
    const w = d.w, h = d.h, pl = d.pl || '';
    const ox = x - Math.floor((w - 1) / 2), oy = pl === 'ceiling' ? y : y - (h - 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!inb(ox + i, oy + j) || World.tile[ix(ox + i, oy + j)] !== AIR) return null; }
    const f = frameOf(t, frameIdx), gx = (d.gx || 16) + 2, gy = (d.gy || 16) + 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = ix(ox + i, oy + j); World.tile[k] = t; World.fx[k] = f[0] + i * gx + (shiftX || 0); World.fy[k] = f[1] + j * gy;
    }
    return { ox, oy };
  }
  const solidRow = (x0, x1, y) => { for (let x = x0; x <= x1; x++) if (!isSolid(x, y)) return false; return true; };
  /* closed door, bottom row y, style = door style (frames are 3 per style: one per orientation) */
  function door(x, y, style) {
    const f = frameOf(10, (style || 0) * 3);
    for (let j = 0; j < 3; j++) { if (!inb(x, y - j)) return; const k = ix(x, y - j); World.tile[k] = 10; World.fx[k] = f[0]; World.fy[k] = f[1] + j * 18; }
  }
  const platform = (x, y, style) => { if (!inb(x, y)) return; const k = ix(x, y), f = frameOf(19, style); World.tile[k] = 19; World.fx[k] = f[0]; World.fy[k] = f[1]; };
  const chair = (x, y, style, flip) => putObj(x, y, 15, style * 2 + (flip ? 1 : 0));

  /* ======================================================================
   * MINE HOUSE — WorldGen.MineHouse(i, j): (i, j) is the top-left cell of an underground chest.
   * Phase 1 tunnels a wooden-plank-walled corridor left and right (up to 15–30 tiles), boxing it in with Wood (30).
   * Phase 2 tidies it into rooms, adds doors, support beams (124), furniture and dark (unlit) chandeliers.
   * ====================================================================== */
  function mineHouse(R, i, j) {
    const W = World.W, H = World.H, rn = (a, b) => R.next(a, b);
    if (i < 50 || i > W - 50 || j < 50 || j > H - 50) return false;
    const up = rn(6, 12), down = rn(3, 6), lenL = rn(15, 30), lenR = rn(15, 30);
    if (isSolid(i, j)) return false;
    if (wallIsHouse(getW(i, j)) || (getW(i, j) >= 7 && getW(i, j) <= 9)) return false;     // natural cave walls count as open air in this generator
    let top = j - up, bot = j + down;
    for (let k = 0; k < 2; k++) {
      let go = true, x = i, y = j, dir = -1, len = lenL;
      if (k === 1) { dir = 1; len = lenR; x++; }
      let guard = 0;
      while (go && guard++ < 200) {
        if (y - up < top) top = y - up;
        if (y + down > bot) bot = y + down;
        for (let l = 0; l < 2; l++) {
          let yy = y, going = true, n = up, step = -1;
          if (l === 1) { yy++; n = down; step = 1; }
          while (going) {
            if (x !== i && getW(x - dir, yy) !== 27 && (isSolid(x - dir, yy) || !isAct(x - dir, yy))) put(x - dir, yy, 30);
            if (isSolid(x - 1, yy)) put(x - 1, yy, 30);
            if (isSolid(x + 1, yy)) put(x + 1, yy, 30);
            if (isSolid(x, yy)) {
              let c = 0; if (isSolid(x - 1, yy)) c++; if (isSolid(x + 1, yy)) c++; if (isSolid(x, yy - 1)) c++; if (isSolid(x, yy + 1)) c++;
              if (c < 2) kill(x, yy); else { going = false; put(x, yy, 30); }
            } else { wall(x, yy, 27); dry(x, yy); }
            yy += step; n--;
            if (n <= 0) { if (!isAct(x, yy)) put(x, yy, 30); going = false; }
          }
        }
        len--; x += dir;
        if (isSolid(x, y)) {            // the corridor ran into rock: step up/down around it
          let u = 0, d = 0, yy = y, f = true;
          while (f) { yy--; u++; if (isSolid(x - dir, yy)) { u = 999; f = false; } else if (!isSolid(x, yy)) f = false; }
          yy = y; f = true;
          while (f) { yy++; d++; if (isSolid(x - dir, yy)) { d = 999; f = false; } else if (!isSolid(x, yy)) f = false; }
          if (d <= u) { if (d > down) len = 0; else y += d + 1; } else { if (u > up) len = 0; else y -= u + 1; }
        }
        if (len <= 0) go = false;
      }
    }
    const x0 = i - lenL - 1, x1 = i + lenR + 2, y0 = top - 1, y1 = bot + 2;
    // pass A: seal the room edges with wood, tidy neighbours
    for (let m = x0; m < x1; m++) for (let n = y0; n < y1; n++) {
      if (getW(m, n) === 27 && !isAct(m, n)) {
        if (getW(m - 1, n) !== 27 && m < i && !isSolid(m - 1, n)) { put(m, n, 30); wall(m, n, 0); }
        if (getW(m + 1, n) !== 27 && m > i && !isSolid(m + 1, n)) { put(m, n, 30); wall(m, n, 0); }
        for (let a = m - 1; a <= m + 1; a++) for (let b = n - 1; b <= n + 1; b++) if (isSolid(a, b)) put(a, b, 30);
      }
      if (isType(m, n, 30) && getW(m - 1, n) === 27 && getW(m + 1, n) === 27 && (getW(m, n - 1) === 27 || isAct(m, n - 1)) && (getW(m, n + 1) === 27 || isAct(m, n + 1))) { kill(m, n); wall(m, n, 27); }
    }
    // pass B: knock out 1–2 tile thick wooden stubs between rooms
    for (let m = x0; m < x1; m++) for (let n = y0; n < y1; n++) {
      if (!isType(m, n, 30)) continue;
      if (getW(m - 1, n) === 27 && getW(m + 1, n) === 27 && !isAct(m - 1, n) && !isAct(m + 1, n)) { kill(m, n); wall(m, n, 27); }
      if (getT(m, n - 1) !== 21 && getW(m - 1, n) === 27 && isType(m + 1, n, 30) && getW(m + 2, n) === 27 && !isAct(m - 1, n) && !isAct(m + 2, n)) { kill(m, n); wall(m, n, 27); kill(m + 1, n); wall(m + 1, n, 27); }
      if (getW(m, n - 1) === 27 && getW(m, n + 1) === 27 && !isAct(m, n - 1) && !isAct(m, n + 1)) { kill(m, n); wall(m, n, 27); }
    }
    // pass C: where a wooden wall column borders open cave, put in a door (or hang beams)
    for (let m = x0; m < x1; m++) for (let n = y1; n > y0; n--) {
      let doorDone = false;
      if (isAct(m, n) && getT(m, n) === 30) {
        let side = -1;
        for (let s = 0; s < 2; s++) {
          if (!isSolid(m + side, n) && getW(m + side, n) !== 27) {
            let cnt = 0, yt = n; const yb = n;
            while (isType(m, yt, 30) && !isSolid(m + side, yt) && getW(m + side, yt) !== 27) { yt--; cnt++; }
            yt++; const yBeam = yt + 1;
            if (cnt > 4) {
              if (rn(0, 2) === 0) {
                const dy = yb - 1; let ok = true;
                for (let a = m - 2; a <= m + 2; a++) for (let b = dy - 2; b <= dy; b++) if (a !== m && isAct(a, b)) ok = false;
                if (ok) { kill(m, dy); kill(m, dy - 1); kill(m, dy - 2); door(m, dy, 0); doorDone = true; }
              }
              if (!doorDone) for (let b = yBeam; b < yb; b++) put(m, b, 124);
            }
          }
          side = 1;
        }
      }
      if (doorDone) break;
    }
    // support beams every few columns where the room is a clean box
    for (let m = x0; m < x1; m++) {
      let clean = true;
      for (let n = y0; n < y1; n++) for (let a = m - 3; a <= m + 3; a++) if (isAct(a, n) && (!isSolid(a, n) || getT(a, n) === 10)) clean = false;
      if (clean) for (let n = y0; n < y1; n++) if (getW(m, n) === 27 && !isAct(m, n)) put(m, n, 124);
      m += rn(0, 4);
    }
    // furniture and lights: pick random planked-wall cells, drop to the floor / lift to the ceiling
    const pickWall = () => {
      for (let g = 0; g < 400; g++) { const px = rn(x0 + 2, x1 - 1), py = rn(y0 + 2, y1 - 1); if (getW(px, py) === 27) return [px, py]; }
      return null;
    };
    const FURN = [14, 16, 18, 86, 87, 94, 101, 104, 106];
    for (let n = 0; n < 4; n++) {
      const p = pickWall(); if (!p) break; let [px, py] = p;
      while (isAct(px, py) && py > 0) py--; let g2 = 0; while (!isAct(px, py) && g2++ < 80) py++; py--;
      if (getW(px, py) !== 27) continue;
      if (rn(0, 3) === 0) { const t = FURN[rn(0, 9)]; if (solidRow(px - 1, px + 1, py + 1)) putObj(px, py, t, 0); }
      else { const f = TILE[105].frames, s = rn(1, 20); if (f[s * 2] && solidRow(px, px + 1, py + 1)) putObj(px, py, 105, s * 2); }
    }
    for (let n = 0; n < 15; n++) {                                   // dark chandeliers (frameX+54 = the unlit state)
      const p = pickWall(); if (!p) break; let [px, py] = p;
      while (isAct(px, py) && py > 0) py--; let g2 = 0; while (py > 0 && !isAct(px, py - 1) && g2++ < 80) py--;
      if (getW(px, py) === 27 && rn(0, 10) === 9) putObj(px, py, 34, 0, 54);
    }
    return true;
  }

  /* ======================================================================
   * SKY ISLANDS — FloatingIsland(i,j): a flattened blob of dirt (grass is added by the caller) with a natural dirt wall,
   * then IslandHouse(i,j): a gold-brick house (Sunplate/Disc wall don't exist in this tile set) with glass windows,
   * a table + chairs, banners, a door and a skyware chest (Starfury / Shiny Red Balloon / Lucky Horseshoe).
   * ====================================================================== */
  let houseCount = 0;
  function floatingIsland(R, i, j) {
    const W = World.W, H = World.H, rn = (a, b) => R.next(a, b);
    let size = rn(80, 120), steps = rn(20, 25), vx = i, vy = j, sx = rn(-20, 21) * 0.2;
    while (sx > -2 && sx < 2) sx = rn(-20, 21) * 0.2;
    let sy = rn(-20, -10) * 0.02;
    while (size > 0 && steps > 0) {
      size -= rn(0, 4); steps -= 1;
      let xa = Math.floor(vx - size * 0.5), xb = Math.floor(vx + size * 0.5), ya = Math.floor(vy - size * 0.5), yb = Math.floor(vy + size * 0.5);
      xa = Math.max(0, xa); xb = Math.min(W, xb); ya = Math.max(0, ya); yb = Math.min(H, yb);
      let r1 = size * rn(80, 120) * 0.01, edge = vy + 1;
      for (let x = xa; x < xb; x++) {
        if (rn(0, 2) === 0) edge += rn(-1, 2);
        if (edge < vy) edge = vy; if (edge > vy + 2) edge = vy + 2;
        for (let y = ya; y < yb; y++) if (y > edge) {
          const dx = Math.abs(x - vx), dy = Math.abs(y - vy) * 2;
          if (Math.sqrt(dx * dx + dy * dy) < r1 * 0.4) { const t = getT(x, y); if (t === AIR || t === 59) put(x, y, 0); }
        }
      }
      xa = Math.max(0, Math.floor(vx - size * 0.4)); xb = Math.min(W, Math.floor(vx + size * 0.4));
      ya = Math.max(0, Math.floor(vy - size * 0.4)); yb = Math.min(H, Math.floor(vy + size * 0.4));
      r1 = size * rn(80, 120) * 0.01;
      for (let x = xa; x < xb; x++) for (let y = ya; y < yb; y++) if (y > vy + 2) {
        const dx = Math.abs(x - vx), dy = Math.abs(y - vy) * 2;
        if (Math.sqrt(dx * dx + dy * dy) < r1 * 0.4) wall(x, y, 2);
      }
      vx += sx; vy += sy;
      sy += rn(-10, 11) * 0.05;
      if (sx > 1) sx = 1; if (sx < -1) sx = -1; if (sy > 0.2) sy = -0.2; if (sy < -0.2) sy = -0.2;
    }
  }
  const SKY_LOOT = [159, 65, 158];
  function islandHouse(R, i, j) {
    const W = World.W, H = World.H, rn = (a, b) => R.next(a, b);
    const TYPE = 45, WALL = 10;                                      // gold brick / gold brick wall (stand-ins for Sunplate / Disc wall)
    let dir = rn(0, 2) === 0 ? -1 : 1;
    const hw = rn(7, 12), hh = rn(5, 7);
    let fy = 0;
    for (let k = j - 15; k < j + 30; k++) if (isAct(i + (hw + 2) * dir, k)) { fy = k - 1; break; }
    if (!fy) return false;
    let xa = Math.max(0, i - hw - 1), xb = Math.min(W - 1, i + hw + 1), ya = Math.max(0, fy - hh - 1), yb = Math.min(H - 1, fy + 2);
    for (let x = xa; x <= xb; x++) for (let y = ya - 1; y < yb + 1; y++) {
      if (y !== ya - 1 || (x !== xa && x !== xb)) { put(x, y, TYPE); dry(x, y); wall(x, y, 0); }
    }
    xa = Math.max(0, i - hw); xb = Math.min(W - 1, i + hw); ya = Math.max(0, fy - hh); yb = Math.min(H - 1, fy + 1);
    for (let x = xa; x <= xb; x++) for (let y = ya; y < yb; y++) if ((y !== ya || (x !== xa && x !== xb)) && getW(x, y) === 0) { kill(x, y); wall(x, y, WALL); }
    let dx = i + (hw + 1) * dir;
    for (let x = dx - 2; x <= dx + 2; x++) { kill(x, fy); kill(x, fy - 1); kill(x, fy - 2); }
    door(dx, fy, 9);
    dx = i + (hw + 1) * -dir - dir;                                   // thick far wall
    for (let y = ya; y <= yb + 1; y++) { put(dx, y, TYPE); dry(dx, y); wall(dx, y, 0); }
    // chest: Starfury / Shiny Red Balloon / Lucky Horseshoe (first three islands cycle, then random)
    let n = houseCount; if (n > 2) n = rn(0, 3);
    const contain = SKY_LOOT[n];
    const c = putObj(i, fy, 21, 13);
    if (c) {
      const items = [{ id: contain, n: 1 }, { id: 40, n: rn(20, 50) }, { id: 8, n: rn(5, 12) }, { id: rn(0, 2) ? 21 : 22, n: rn(3, 8) }, { id: 28, n: rn(1, 4) }, { id: 73, n: rn(1, 4) }].filter(it => ITEM[it.id]);
      addChest(c.ox, c.oy, items);
    }
    houseCount++;
    // glass windows
    const w1 = i - Math.floor(hw / 2) + 1, w2 = i + Math.floor(hw / 2) - 1, wr = hw > 10 ? 2 : 1, wy = Math.floor((ya + yb) / 2) - 1;
    for (let x = w1 - wr; x <= w1 + wr; x++) for (let y = wy - 1; y <= wy + 1; y++) wall(x, y, 21);
    for (let x = w2 - wr; x <= w2 + wr; x++) for (let y = wy - 1; y <= wy + 1; y++) wall(x, y, 21);
    // table and two chairs
    const tx = i + (Math.floor(hw / 2) + 1) * -dir;
    putObj(tx, yb - 1, 14, 7);
    chair(tx - 2, yb - 1, 10, true); chair(tx + 2, yb - 1, 10, false);
    // banners
    putObj(xa + 1, ya, 91, rn(7, 10)); putObj(xb - 1, ya, 91, rn(7, 10));
    putObj(dir > 0 ? xa : xb, ya + 1, 91, rn(7, 10));
    return true;
  }
  /* decorate an island's exposed dirt: grass on top + a few trees (WorldGen grass pass / AddTrees) */
  function growIsland(R, x0, x1, y0, y1) {
    const W = World.W;
    for (let x = Math.max(1, x0); x < Math.min(W - 1, x1); x++) for (let y = Math.max(1, y0); y < y1; y++) {
      const k = ix(x, y);
      if (World.tile[k] === 0 && (World.tile[k - W] === AIR || World.tile[k + W] === AIR || World.tile[k - 1] === AIR || World.tile[k + 1] === AIR) && World.wall[k - W] === 0 && World.tile[k - W] === AIR) put(x, y, 2);
    }
    for (let x = Math.max(4, x0); x < Math.min(W - 4, x1); x++) for (let y = Math.max(8, y0); y < y1; y++) {
      if (World.tile[ix(x, y)] === 2 && World.tile[ix(x, y - 1)] === AIR) {
        if (R() < 0.12 && x % 3 === 0) { Gen.growTree(R, x, y - 1); }
        break;
      }
    }
  }
  function sky(R) {
    const W = World.W, H = World.H, hts = World.heights, rn = (a, b) => R.next(a, b);
    houseCount = 0;
    let lowest = 1e9; for (let x = 0; x < W; x++) lowest = Math.min(lowest, hts[x]);
    const wanted = Math.max(1, Math.floor(W * 0.0008)), placed = [];
    const yMin = 28, yMax = Math.max(yMin + 4, lowest - 48);          // WorldGen: above worldSurfaceLow - 50
    for (let n = 0; n < wanted; n++) {
      for (let attempt = 0; attempt < 12; attempt++) {                  // retry when the house can't find island ground
        let x = 0, ok = false;
        for (let t = 0; t < 200 && !ok; t++) {
          x = rn(Math.floor(W * 0.1), Math.floor(W * 0.9));
          ok = !(x > W / 2 - 80 && x < W / 2 + 80) && placed.every(p => Math.abs(x - p) >= 180 || W < 2000);
        }
        if (!ok) break;
        const y = rn(yMin, yMax + 1);
        floatingIsland(R, x, y);
        if (islandHouse(R, x, y)) { placed.push(x); growIsland(R, x - 70, x + 70, y - 25, y + 45); break; }
        for (let xx = Math.max(0, x - 120); xx < Math.min(W, x + 120); xx++) for (let yy = Math.max(0, y - 40); yy < Math.min(H, y + 70); yy++) {   // no house -> erase the failed island
          if (yy < hts[xx] - 6) { kill(xx, yy); wall(xx, yy, 0); }
        }
      }
    }
    return placed.length;
  }

  /* ======================================================================
   * HELL FORT — WorldGen.HellFort(i, j, tileType, wallType): a ruined tower of up to 5 columns x 10 stacked rooms,
   * connected by doors and platforms; AddHellHouses then furnishes walls (demon torches, banners, tables, beds...).
   * ====================================================================== */
  function hellFort(R, i, j, tileType, wallType) {
    const H = World.H, rn = (a, b) => R.next(a, b);
    const ax = new Array(5).fill(0), bx = new Array(5).fill(0), ay = new Array(10).fill(0), by = new Array(10).fill(0);
    let lo = 8, hi = 20;
    ax[2] = i - rn(lo / 2, hi / 2); bx[2] = i + rn(lo / 2, hi / 2);
    ax[3] = bx[2]; bx[3] = ax[3] + rn(lo, hi);
    ax[4] = bx[3]; bx[4] = ax[4] + rn(lo, hi);
    bx[1] = ax[2]; ax[1] = bx[1] - rn(lo, hi);
    bx[0] = ax[1]; ax[0] = bx[0] - rn(lo, hi);
    lo = 6; hi = 12;
    ay[3] = j - rn(lo, hi); by[3] = j;
    for (let k = 4; k < 10; k++) { ay[k] = by[k - 1]; by[k] = ay[k] + rn(lo, hi); }
    for (let l = 2; l >= 0; l--) { by[l] = ay[l + 1]; ay[l] = by[l] - rn(lo, hi); }
    let f1 = false, f2 = false;
    const grid = Array.from({ length: 5 }, () => new Array(10).fill(false));
    let rmin = 3, rmax = 3;
    for (let m = 0; m < 2; m++) {
      if (rn(0, 3) === 0) {
        f1 = true; let r = rn(0, 10);
        if (r < rmin) rmin = r; if (r > rmax) rmax = r;
        let col = 1;
        if (rn(0, 2) === 0) { grid[0][r] = true; grid[1][r] = true; col = 0; } else grid[1][r] = true;
        let d = rn(0, 2); if (d === 0) d = -1;
        let c = rn(0, 10);
        while (c > 0 && r >= 0 && r < 10) { grid[col][r] = true; r += d; c--; }      // NOTE: decompiled loop never decrements; bounded by r range
      }
      if (rn(0, 3) === 0) {
        f2 = true; let r = rn(0, 10);
        if (r < rmin) rmin = r; if (r > rmax) rmax = r;
        let col = 3;
        if (rn(0, 2) === 0) { grid[3][r] = true; grid[4][r] = true; col = 4; } else grid[3][r] = true;
        let d = rn(0, 2); if (d === 0) d = -1;
        let c = rn(0, 10);
        while (c > 0 && r >= 0 && r < 10) { grid[col][r] = true; r += d; c--; }
      }
    }
    for (let n = 0; n < 5; n++) {                                     // don't build over existing walls (other structures)
      let hit = false; for (let y = H - 200; y < H; y++) if (getW(ax[n], y) > 0) hit = true;
      if (hit) for (let r = 0; r < 10; r++) grid[n][r] = false;
    }
    let r = rn(0, 10); if (r < rmin) rmin = r; r = rn(0, 10); if (r > rmax) rmax = r;
    if (!f1 && !f2) { let g = 0; while (rmax - rmin < 5 && g++ < 200) { r = rn(0, 10); if (r < rmin) rmin = r; r = rn(0, 10); if (r > rmax) rmax = r; } }
    for (let q = rmin; q <= rmax; q++) grid[2][q] = true;
    for (let c = 0; c < 5; c++) for (let q = 0; q < 10; q++) if (grid[c][q] && (ay[q] < H - 200 || by[q] > H - 20)) grid[c][q] = false;
    for (let c = 0; c < 5; c++) for (let q = 0; q < 10; q++) if (grid[c][q]) {
      for (let x = ax[c]; x <= bx[c]; x++) for (let y = ay[q]; y <= by[q]; y++) {
        dry(x, y);
        if (x === ax[c] || x === bx[c] || y === ay[q] || y === by[q]) { put(x, y, tileType); } else { wall(x, y, wallType); kill(x, y); }
      }
    }
    const STYLE_DOOR = 19, STYLE_PLAT = 13;
    const carve = (x, y) => { kill(x, y - 1); kill(x, y - 2); kill(x, y - 3); wall(x, y - 1, wallType); wall(x, y - 2, wallType); wall(x, y - 3, wallType); };
    for (let c = 0; c < 4; c++) {                                     // doors between horizontally adjacent rooms
      const ok = []; for (let q = 0; q < 10; q++) if (grid[c][q] && grid[c + 1][q]) ok.push(q);
      if (ok.length) { const q = ok[rn(0, ok.length)]; carve(bx[c], by[q]); door(bx[c], by[q] - 1, STYLE_DOOR); }
    }
    for (let c = 0; c < 5; c++) for (let q = 0; q < 10; q++) if (grid[c][q]) {
      if (q > 0 && grid[c][q - 1]) {                                  // hatch platform in the ceiling between stacked rooms
        let a = rn(ax[c] + 2, bx[c] - 1), b = rn(ax[c] + 2, bx[c] - 1), g = 0;
        while ((b - a < 2 || b - a > 5) && g++ < 100) { a = rn(ax[c] + 2, bx[c] - 1); b = rn(ax[c] + 2, bx[c] - 1); }
        if (b - a >= 2 && b - a <= 5) for (let x = a; x <= b; x++) { kill(x, ay[q]); platform(x, ay[q], STYLE_PLAT); wall(x, ay[q], wallType); }
      }
      if (c < 4 && grid[c + 1][q] && rn(0, 3) === 0) { carve(bx[c], by[q]); door(bx[c], by[q] - 1, STYLE_DOOR); }
    }
    // outer doors on the left of the first and the right of the last built column
    let first = -1, last = -1; for (let c = 0; c < 5; c++) if (grid[c].some(Boolean)) { if (first < 0) first = c; last = c; }
    const outer = (c, xEdge, xOut) => {
      const cand = []; for (let q = 0; q < 10; q++) if (grid[c][q] && !isAct(xOut, by[q] - 1) && !isAct(xOut, by[q] - 2) && !isAct(xOut, by[q] - 3) && !(inb(xOut, by[q] - 1) && World.liq[ix(xOut, by[q] - 1)])) cand.push(q);
      if (cand.length) { const q = cand[rn(0, cand.length)]; kill(xEdge, by[q] - 1); kill(xEdge, by[q] - 2); kill(xEdge, by[q] - 3); door(xEdge, by[q] - 1, STYLE_DOOR); }
    };
    if (first >= 0) { outer(first, ax[first], ax[first] - 1); outer(last, bx[last], bx[last] + 1); }
    return true;
  }
  function hellFurniture(R) {
    const W = World.W, H = World.H, rn = (a, b) => R.next(a, b), sc = W / 4200;
    const isHW = (x, y) => { const w = getW(x, y); return w === 13 || w === 14; };
    // 1) forts along the Underworld floor
    const lead = Math.floor(W * 0.25);
    let built = 0;
    for (let x = lead; x < W - lead; x++) {
      let y = H - 40, g = 0;
      while (g++ < 300 && (isAct(x, y) || (inb(x, y) && World.liq[ix(x, y)] > 0))) y--;
      if (isAct(x, y + 1) && !World.liq[ix(x, y + 1)]) {
        let tt = rn(75, 77), wt = 13; if (rn(0, 5) > 0) tt = 75; if (tt === 75) wt = 14;
        hellFort(R, x, y, tt, wt); built++;
        x += rn(30, 130); if (rn(0, 10) === 0) x += rn(0, 200);
      }
    }
    // 2) demon torches on the brick walls
    const nT = Math.max(30, Math.round(200 * sc));
    for (let n = 0; n < nT; n++) {
      for (let tries = 0; tries < 1000; tries++) {
        const x = rn(Math.floor(W * 0.2), Math.floor(W * 0.8)), y = rn(H - 300, H - 20);
        if (isType(x, y, 75) || isType(x, y, 76)) {
          let side = 0; if (getW(x - 1, y) > 0) side = -1; else if (getW(x + 1, y) > 0) side = 1;
          if (side && !isAct(x + side, y) && !isAct(x + side, y + 1)) {
            let near = false;
            for (let a = x - 8; a < x + 8 && !near; a++) for (let b = y - 8; b < y + 8; b++) if (isType(a, b, 4)) { near = true; break; }
            if (!near) { const k = ix(x + side, y); World.tile[k] = 4; World.fx[k] = side < 0 ? 44 : 22; World.fy[k] = 7 * 22; break; }   // style 7 = demon torch, stuck to the wall side
          }
        }
      }
    }
    // 3) furniture in rooms
    const nF = Math.max(60, Math.round(1000 * sc * 0.35));
    for (let n = 0; n < nF; n++) {
      let x = 0, y = 0, g = 0;
      do { x = rn(lead, W - lead); y = rn(H - 250, H - 20); g++; } while (g < 4000 && (!isHW(x, y) || isAct(x, y)));
      if (g >= 4000) break;
      while (!isSolid(x, y) && y < H - 20) y++; y--;
      let l = x, r = x;
      while (!isAct(l, y) && isSolid(l, y + 1)) l--; l++;
      while (!isAct(r, y) && isSolid(r, y + 1)) r++; r--;
      const span = r - l, cx = Math.floor((l + r) / 2);
      if (isAct(cx, y) || !isHW(cx, y) || !isSolid(cx, y + 1)) continue;
      let kind = rn(0, 6), hw = 0, hh = 0;
      if (kind === 0) { hw = 5; hh = 4; } else if (kind === 1) { hw = 4; hh = 3; } else if (kind === 2) { hw = 3; hh = 5; }
      else if (kind === 3) { hw = 4; hh = 6; } else if (kind === 4) { hw = 3; hh = 3; } else { hw = 5; hh = 3; }
      for (let a = cx - hw; a <= cx + hw && kind >= 0; a++) for (let b = y - hh; b <= y; b++) if (isAct(a, b)) { kind = -1; break; }
      if (span < hw * 1.75) kind = -1;
      if (kind === 0) { putObj(cx, y, 14, 13); if (!isAct(cx - 2, y)) chair(cx - 2, y, 16, true); if (!isAct(cx + 2, y)) chair(cx + 2, y, 16, false); }
      else if (kind === 1) { putObj(cx, y, 18, 19); if (rn(0, 2) === 0) { if (!isAct(cx - 1, y)) chair(cx - 1, y, 16, true); } else if (!isAct(cx + 2, y)) chair(cx + 2, y, 16, false); }
      else if (kind === 2) putObj(cx, y, 105, 0);
      else if (kind === 3) putObj(cx, y, 101, 4);
      else if (kind === 4) chair(cx, y, 16, rn(0, 2) === 0);
      else if (kind === 5) putObj(cx, y, 79, 8 * 2 > (TILE[79].frames.length - 1) ? 0 : 8 * 2);
    }
    // 4) banners hanging from the ceilings of rooms
    const styles = [rn(16, 22), rn(16, 22), rn(16, 22)];
    const nB = Math.max(15, Math.round(100 * sc));
    for (let n = 0; n < nB; n++) {
      let x = 0, y = 0, g = 0;
      do { x = rn(lead, W - lead); y = rn(H - 250, H - 20); g++; } while (g < 4000 && (!isHW(x, y) || isAct(x, y)));
      if (g >= 4000) break;
      let gg = 0; while (!isSolid(x, y) && y > 10 && gg++ < 200) y--; y++;
      if (isHW(x, y) && !isAct(x, y) && !isAct(x, y + 1) && !isAct(x, y + 2) && !isAct(x, y + 3)) {
        let ok = true; for (let a = x - 1; a <= x + 1; a++) for (let b = y; b <= y + 3; b++) { const t = getT(a, b); if (t === 10 || t === 11 || t === 91) ok = false; }
        if (ok) putObj(x, y, 91, styles[rn(0, 3)]);
      }
    }
    return built;
  }

  /* mine houses: half the underground chests get a cabin built around them */
  function mineHouses(R) {
    let n = 0; const chests = World.chests.slice();
    for (const c of chests) if (R.next(2) === 0 && mineHouse(R, c.x, c.y)) n++;
    return n;
  }
  return { mineHouse, mineHouses, sky, island: floatingIsland, islandHouse, hellFort, hellFurniture, putObj, door, platform };
})();
