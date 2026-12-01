/* ============================================================
 * render.js — world, entity and player drawing
 * ============================================================ */
'use strict';

const Render = { ctx: null, canvas: null };
const BG = {      // biome -> [far, mid, near] Background_N ids
  0: [7, 8, 10], 1: [22, 20, 21], 2: [23, 24, 30], 3: [15, 16, 17], 4: [12, 13, 14], 5: [28, 28, 28],
};
const CAVE_BG = [2, 3, 6];
const TREE_STYLE = { 2: 0, 23: 1, 60: 2, 147: 3 };
const CHAIN_OF = { 13: 'Chain', 32: 'Chain2', 25: 'Chain3', 26: 'Chain4', 35: 'Chain5', 63: 'Chain6', 23: 'Chain7' };
const UPRIGHT = { 1: 1, 4: 1, 9: 1, 5: 1, 6: 0 };

/* What the character looks like wearing: social (vanity) slots override the equipped head / body / legs pieces. */
function visualArmor(p) { const v = p.vanity || []; return [v[0] || p.armor[0], v[1] || p.armor[1], v[2] || p.armor[2], p.armor[3], p.armor[4], p.armor[5], p.armor[6], p.armor[7]]; }
function bgImg(n) { A.bound['Background_' + n] = 'biome backdrop'; return A.get('Background_' + n); }
function ok(im) { return im && (im.naturalWidth || im.width) > 0; }
function iw(im) { return im.naturalWidth || im.width; }
function ih(im) { return im.naturalHeight || im.height; }

Render.init = function (canvas) { Render.canvas = canvas; Render.ctx = canvas.getContext('2d'); };

/* ---------- sky, sun, moon, stars, clouds, parallax ---------- */
Render.sky = function (ctx, w, h) {
  const cam = G.cam, f = G.dayTime ? G.time / DAY_LEN : 0;
  const surfPx = World.worldSurface * 16;
  const surfScreen = surfPx - cam.y;
  const depth = clamp((cam.y + h / 2 - surfPx) / 400, 0, 1);       // 0 on surface, 1 underground
  // sky gradient
  const g = A.get('Background_0');
  ctx.fillStyle = '#5a8fe0'; ctx.fillRect(0, 0, w, h);
  if (ok(g)) ctx.drawImage(g, 0, clamp(Math.floor(cam.y / 16 * 0.55), 0, Math.max(0, ih(g) - 600)), iw(g), Math.min(ih(g), 600), 0, 0, w, h);
  const day = G.dayTime ? Math.min(1, Math.min(f / 0.07, (1 - f) / 0.07)) : 0;
  ctx.fillStyle = G.bloodMoon && !G.dayTime ? 'rgba(60,0,10,0.85)' : `rgba(5,8,28,${(1 - day) * 0.9})`; ctx.fillRect(0, 0, w, h);
  if (G.dayTime && (f < 0.08 || f > 0.92)) { const e = f < 0.08 ? 1 - f / 0.08 : (f - 0.92) / 0.08; ctx.fillStyle = `rgba(255,120,40,${e * 0.25})`; ctx.fillRect(0, 0, w, h); }
  const skyVis = clamp(1 - (cam.y - surfPx + 300) / 500, 0, 1);
  if (skyVis > 0) {
    // stars
    if (!G.dayTime || f < 0.05 || f > 0.95) {
      const a = G.dayTime ? (f < 0.05 ? 1 - f / 0.05 : (f - 0.95) / 0.05) : 1;
      for (let i = 0; i < 80; i++) {
        const sx = hash2(i, 5) % w, sy = hash2(i, 9) % Math.floor(h * 0.7), im = A.get('Star_' + (i % 5)); if (!ok(im)) continue;
        ctx.globalAlpha = a * skyVis * (0.6 + 0.4 * Math.sin(G.tick / 30 + i)); ctx.drawImage(im, sx, sy); ctx.globalAlpha = 1;
      }
    }
    ctx.globalAlpha = skyVis;
    const yoff = -(cam.y - surfPx) * 0.1;
    if (G.dayTime) { const x = f * (w + 120) - 60, y = h * 0.45 - Math.sin(f * Math.PI) * h * 0.35 + 40 + yoff; const s = A.get('Sun'); if (ok(s)) ctx.drawImage(s, x - iw(s) / 2, y - ih(s) / 2); }
    else {
      const m = G.time / NIGHT_LEN, x = m * (w + 120) - 60, y = h * 0.45 - Math.sin(m * Math.PI) * h * 0.35 + 40 + yoff; const mi = A.get('Moon');
      if (ok(mi)) { const fh = Math.floor(ih(mi) / 8); ctx.drawImage(mi, 0, (G.day % 8) * fh, iw(mi), fh, x - iw(mi) / 2, y - fh / 2, iw(mi), fh); }
      if (G.bloodMoon) { ctx.fillStyle = 'rgba(200,0,0,.25)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); }
    }
    for (let i = 0; i < 7; i++) {
      const im = A.get('Cloud_' + (i % 4)); if (!ok(im)) continue;
      const cw = iw(im), span = w + cw * 2, x = ((hash2(i, 3) % span) + G.tick * (0.1 + (i % 3) * 0.05) - cam.x * 0.1) % span - cw;
      ctx.globalAlpha = skyVis * (G.dayTime ? 0.95 : 0.35); ctx.drawImage(im, ((x % span) + span) % span - cw, 30 + (hash2(i, 8) % Math.floor(h * 0.3)) + yoff);
    }
    ctx.globalAlpha = 1;
  }
  // parallax hills for the biome under the camera
  const col = clamp(Math.floor((cam.x + w / 2) / 16), 0, World.W - 1), bio = World.biome ? World.biome[col] : 0, set = BG[bio] || BG[0];
  if (UI.background !== false && surfScreen > -200 && depth < 1) {          // Settings > Video > Background
    const fs = UI.parallax === false ? [1, 1, 1] : [0.12, 0.22, 0.38];     // Settings > Video > Parallax (off = hills scroll with the world)
    for (let L = 0; L < 3; L++) {
      const im = bgImg(set[L]); if (!ok(im)) continue;
      const f2 = fs[L], imW = iw(im), imH = ih(im);
      const yb = lerp(h * 0.62, surfScreen + 20, f2) + L * 30;
      const x0 = -((cam.x * f2) % imW) - imW;
      ctx.globalAlpha = 1 - depth * 1;
      for (let x = x0; x < w; x += imW) ctx.drawImage(im, Math.floor(x), Math.floor(yb - imH));
    }
    ctx.globalAlpha = 1;
  }
  if (depth > 0) {   // underground backdrop
    ctx.fillStyle = `rgba(34,22,18,${depth})`; ctx.fillRect(0, Math.max(0, surfScreen), w, h);
    const im = bgImg(CAVE_BG[cam.y > World.rockLayer * 16 ? 1 : 0]);
    if (ok(im)) { ctx.globalAlpha = depth; const imW = iw(im), imH = ih(im); for (let y = -((cam.y * 0.5) % imH); y < h; y += imH) for (let x = -((cam.x * 0.5) % imW); x < w; x += imW) ctx.drawImage(im, Math.floor(x), Math.floor(y)); ctx.globalAlpha = 1; }
    if (cam.y + h / 2 > World.hellLayer * 16) { ctx.fillStyle = 'rgba(70,10,0,.6)'; ctx.fillRect(0, 0, w, h); }
  }
};

/* ---------- tiles / walls / liquids ---------- */
/* Tree style = what the trunk grows on (Main.cs DrawTiles: scan down for first ground tile). */
const TREE_GROUND = { 2: 0, 23: 1, 60: 2, 109: 3, 147: 4, 199: 5, 70: 0 };
function treeStyleAt(x, y) {
  for (let yy = y; yy < y + 100; yy++) { const t = getT(x, yy); if (t in TREE_GROUND) return TREE_GROUND[t]; }
  return 0;
}
const TREE_DECO = [];     // tops + branches, drawn after all tiles (as in Main.cs they sit in their own pass)

Render.tiles = function (ctx, x0, y0, x1, y1, ox, oy) {
  const W = World.W, T = World.tile, Wl = World.wall, FX = World.fx, FY = World.fy;
  // walls
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    if (!inb(i, j)) continue; const k = j * W + i, w = Wl[k]; if (!w) continue;
    const im = A.get('Wall_' + w); if (!ok(im)) continue; A.bind('Wall_' + w, 'wall');
    ctx.drawImage(im, World.wfx[k] * 2, World.wfy[k] * 2, 32, 32, i * 16 - 8 - ox, j * 16 - 8 - oy, 32, 32);
  }
  // tiles
  TREE_DECO.length = 0;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    if (!inb(i, j)) continue; const k = j * W + i, t = T[k]; if (t === AIR) continue;
    const d = TILE[t]; if (!d) continue; const im = A.get('Tiles_' + t); if (!ok(im)) continue; A.bind('Tiles_' + t, 'tile ' + d.n);
    const px = i * 16 - ox, py = j * 16 - oy;
    if (t === 5) { drawTree(ctx, im, i, j, k, px, py); continue; }
    if (!d.fi && t !== 80) { ctx.drawImage(im, FX[k], FY[k], 16, 16, px, t === 52 ? py - 2 : py, 16, 16); continue; }   // Main.cs: vines draw 2px up; frame stored by TileFrame (tileframe.js)
    const sx = FX[k], sy = FY[k], gw = d.gx || 16, gh = d.gy || 16;
    if (t === 4) { let o = 0; if (isSolid(i, j - 1)) { o = 2; if (isSolid(i - 1, j + 1) || isSolid(i + 1, j + 1)) o = 4; } ctx.drawImage(im, sx, sy, 20, 20, px - 2, py + o, 20, 20); continue; }
    if (gh > 16 || gw > 16) { ctx.drawImage(im, sx, sy, gw, gh, px - (gw - 16) / 2, py + 16 - gh, gw, gh); continue; }
    ctx.drawImage(im, sx, sy, gw, gh, px, py, gw, gh);
  }
  flushTreeDeco(ctx, ox, oy);
};
function drawTree(ctx, im, i, j, k, px, py) {
  const fx = World.fx[k], fy = World.fy[k];
  if (fy >= 198 && fx >= 22) { TREE_DECO.push(i, j, k, fx, fy); return; }
  ctx.drawImage(im, fx, fy, 20, 20, px - 2, py, 20, 20);          // Main.cs: 20x20 at (x*16-2, y*16)
}
function flushTreeDeco(ctx, ox, oy) {
  for (let n = 0; n < TREE_DECO.length; n += 5) {
    const i = TREE_DECO[n], j = TREE_DECO[n + 1], fx = TREE_DECO[n + 3], fy = TREE_DECO[n + 4];
    let v = fy === 220 ? 1 : fy === 242 ? 2 : 0; const px = i * 16 - ox, py = j * 16 - oy;
    if (fx === 22) {
      let st = treeStyleAt(i, j), w = 80, h = 80, offx = 32, add = 0;
      if (st === 2) { w = 114; h = 96; offx = 48; }
      else if (st === 3) { h = 140; if (i % 3 === 1) v += 3; else if (i % 3 === 2) v += 6; }
      const tex = A.get('Tree_Tops_' + st); if (!ok(tex)) continue; A.bind('Tree_Tops_' + st, 'tree top');
      ctx.drawImage(tex, v * (w + 2), 0, w, h, px - offx, py - h + 16, w, h);
    } else if (fx === 44) {
      const st = treeStyleAt(i + 1, j), tex = A.get('Tree_Branches_' + st); if (!ok(tex)) continue; A.bind('Tree_Branches_' + st, 'tree branch');
      let vv = v; if (st === 3) { if (i % 3 === 1) vv += 3; else if (i % 3 === 2) vv += 6; }
      ctx.drawImage(tex, 0, vv * 42, 40, 40, px - 24, py - 12, 40, 40);
    } else if (fx === 66) {
      const st = treeStyleAt(i - 1, j), tex = A.get('Tree_Branches_' + st); if (!ok(tex)) continue; A.bind('Tree_Branches_' + st, 'tree branch');
      let vv = v; if (st === 3) { if (i % 3 === 1) vv += 3; else if (i % 3 === 2) vv += 6; }
      ctx.drawImage(tex, 42, vv * 42, 40, 40, px, py - 12, 40, 40);
    }
  }
}
/* Water / lava: faithful to Main.DrawWater (1.2). The 16x16 liquid sheet has a light 2px surface band (rows 0-1),
 * a mid band (rows 2-3) and a flat deep body (rows 4+). Only the top cell of a body of water shows the surface band. */
function liqBlit(ctx, im, sy, sw, sh, dx, dy) {
  if (sw <= 0 || sh <= 0) return;
  const avail = ih(im) - sy;
  if (sh <= avail) ctx.drawImage(im, 0, sy, sw, sh, dx, dy, sw, sh);
  else { if (avail > 0) ctx.drawImage(im, 0, sy, sw, avail, dx, dy, sw, avail); ctx.drawImage(im, 0, ih(im) - 1, sw, 1, dx, dy + Math.max(0, avail), sw, sh - Math.max(0, avail)); }
}
Render.liquids = function (ctx, x0, y0, x1, y1, ox, oy) {
  const W = World.W, LQ = World.liq, LV = World.lava, imgs = [A.get('Liquid_0'), A.get('Liquid_1')];
  const open = (x, y) => !isSolid(x, y);                   // !nactive || !solid || solidTop
  x0 = Math.max(1, x0); y0 = Math.max(1, y0); x1 = Math.min(World.W - 2, x1); y1 = Math.min(World.H - 2, y1);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const k = j * W + i, liq = LQ[k]; if (!liq || !open(i, j)) continue;
    const lava = LV[k] ? 1 : 0, im = imgs[lava]; if (!ok(im)) continue;
    const up = LQ[k - W], dn = LQ[k + W];
    const n6 = (256 - liq) / 32, n6i = Math.floor(n6);
    let alpha = 0.5, px = i * 16, py = j * 16 + n6i * 2, sy = 0, sw = 16, sh = 16 - n6i * 2;
    if (dn < 245 && open(i, j + 1)) {
      const n9 = (256 - dn) / 32, n9i = Math.floor(n9);
      alpha = 0.5 * (8 - n6) / 4; if (alpha > 0.55) alpha = 0.55; if (alpha < 0.35) alpha = 0.35;
      const n10 = n6 / 2, n10i = Math.floor(n10);
      if (dn < 200) {
        if (up > 0) { sy = 4; sh = 16; alpha = 0.5; }
        else if (dn > 0) { py = j * 16 + n6i * 2 + n9i * 2; sy = 4; sh = 16 - n6i * 2; }
        else { px = i * 16 + n10i; py = j * 16 + n10i * 2 + n9i * 2; sy = 4; sw = 16 - n10i * 2; sh = 16 - n10i * 2; }   // a lone droplet
      } else { alpha = 0.5; sy = 4; sh = 16 - n6i * 2 + n9i * 2; }
    } else if (up > 32) { sy = 4; }
    else if (n6 < 1 && isSolid(i, j - 1)) { px = i * 16; py = j * 16; sy = 4; sh = 16; }
    else {
      let deep = true;
      for (let m = j + 1; m < j + 6 && open(i, m); m++) if (LQ[m * W + i] < 200) { deep = false; break; }
      if (!deep) { alpha = 0.5; sy = 4; sh = 16; }
      else if (up > 0) sy = 2;
    }
    if (lava) alpha = Math.min(1, alpha * 1.8);
    ctx.globalAlpha = alpha;
    liqBlit(ctx, im, sy, sw, Math.min(sh, 16 + 16), px - ox, py - oy);
  }
  ctx.globalAlpha = 1;
};

/* ---------- character (also used by character creator) ---------- */
const SWING_FRAMES = [1, 2, 3, 4];
/* Sheet frames: body/leg/armor sheets are 40x56 * 20 frames; hair sheets are 40x56 * 14 frames and
 * start at body frame 6 (Main.cs: bodyFrame.Y -= 336; if (Y < 0) Y = 0). Reading hair with the body
 * frame index ran off the end of the 784px sheet for running frames, which made the hair vanish. */
Render.layer = function (ctx, name, fr, x, y, col, flip) {
  const im = col ? A.tint(name, col) : A.get(name); if (!ok(im)) return;
  const iw_ = iw(im), ih_ = ih(im), fw = Math.min(40, iw_);
  if ((fr + 1) * 56 > ih_ + 2) fr = Math.max(0, Math.floor(ih_ / 56) - 1);      // never read past the sheet
  if (flip) { ctx.save(); ctx.translate(x + 40, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, fr * 56, fw, 56, 0, 0, fw, 56); ctx.restore(); }
  else ctx.drawImage(im, 0, fr * 56, fw, 56, x, y, fw, 56);
};
const HEAD_HAIR_OVER = new Set([10, 12, 28, 62, 97, 106]);                       // armour first, hair on top
const HEAD_HAIR_ALT = new Set([14, 15, 16, 18, 21, 24, 25, 26, 40, 44, 51, 56, 59, 60, 67, 68, 69]);   // HairAlt under armour
const HEAD_HAIR_UNDER = new Set([23]);                                           // normal hair under armour
const BODY_HANDS = new Set([10, 11, 12, 13, 14, 15, 16, 20, 38, 39, 40, 43, 44, 50, 52, 57]);        // sleeveless: hands drawn over armour
/** x,y = top-left of the 40x56 frame. opt.held(): draws the held item (between head and front arm, as in Main.DrawPlayer) */
Render.drawChar = function (ctx, x, y, app, armor, fr, dir, opt) {
  opt = opt || {}; const flip = dir < 0, L = (n, col, f) => Render.layer(ctx, n, f === undefined ? fr : f, x, y, col, flip);
  const hr = Math.max(0, fr - 6);                                                // hair frame
  const f = app.female, head = armor[0] && ITEM[armor[0].id], body = armor[1] && ITEM[armor[1].id], legs = armor[2] && ITEM[armor[2].id];
  const hs = head && head.headSlot, bs = body && body.bodySlot, ls = legs && legs.legSlot;
  if (opt.wings) {
    // Main.cs DrawPlayer: sheet = 4 frames; drawn behind the body, centred 9px behind the player centre and 2px below it.
    // Wings_1 = Demon Wings (item 492), Wings_2 = Angel Wings (item 493).
    const wn = /Demon/.test(opt.wings.name) ? 'Wings_1' : 'Wings_2', wi = A.get(wn);
    if (ok(wi)) { const fh = Math.floor(ih(wi) / 4), fw = iw(wi), wf = (opt.wingFrame | 0) % 4, dir = flip ? -1 : 1; ctx.drawImage(wi, 0, wf * fh, fw, fh, Math.round(x + 20 - 9 * dir - fw / 2), Math.round(y + 33 - fh / 2), fw, fh); }
  }
  // skin underlay is always drawn first
  const lf = opt.legFrame !== undefined ? opt.legFrame : fr;      // Player.cs: legFrame animates independently of bodyFrame (arm swing)
  L('Skin_Body', app.skin); L('Skin_Legs', app.skin, lf);
  // legs
  if (ls) L('Armor_Legs_' + ls, undefined, lf); else { L(f ? 'Female_Pants' : 'Player_Pants', app.pants, lf); L(f ? 'Female_Shoes' : 'Player_Shoes', app.shoes, lf); }
  // body
  if (bs) { L((f ? 'Female_Body_' : 'Armor_Body_') + bs); if (BODY_HANDS.has(bs)) L('Player_Hands', app.skin); }
  else { L(f ? 'Female_Undershirt' : 'Player_Undershirt', app.undershirt); L(f ? 'Female_Shirt' : 'Player_Shirt', app.shirt); L('Player_Hands', app.skin); }
  // head
  L('Player_Head', app.skin); L('Player_Eye_Whites'); L('Player_Eyes', app.eye);
  if (hs) {
    if (HEAD_HAIR_ALT.has(hs)) L('Player_HairAlt_' + (app.hair + 1), app.hairColor, hr);
    if (HEAD_HAIR_UNDER.has(hs)) L('Player_Hair_' + (app.hair + 1), app.hairColor, hr);
    L('Armor_Head_' + hs);
    if (HEAD_HAIR_OVER.has(hs)) L('Player_Hair_' + (app.hair + 1), app.hairColor, hr);
  } else L('Player_Hair_' + (app.hair + 1), app.hairColor, hr);
  // held item sits between the head and the front arm
  if (opt.held) opt.held();
  // front arm
  if (bs) { L('Armor_Arm_' + bs); if (BODY_HANDS.has(bs)) L('Player_Hands2', app.skin); }
  else { L(f ? 'Female_Undershirt2' : 'Player_Undershirt2', app.undershirt); if (f) L('Female_Shirt2', app.shirt); L('Player_Hands2', app.skin); }
};
function playerFrame(p) {
  if (p.itemAnim > 0) {
    const it = p.inv[p.sel], def = it && ITEM[it.id], prog = 1 - p.itemAnim / Math.max(1, p.itemAnimMax);
    if (def) {
      if (def.useStyle === 1 || def.useStyle === 3 && false) return SWING_FRAMES[Math.min(3, Math.floor(prog * 4))] || 1;
      if (def.useStyle === 3) return prog < 0.5 ? 3 : 4;
      if (def.useStyle === 2) return 2;
      if (def.useStyle === 4) return 1;
      if (def.useStyle === 5) { const a = Math.atan2(G.mouse.y + G.cam.y - (p.y + 20), (G.mouse.x + G.cam.x - (p.x + 10)) * (p.dir)); return a < -0.6 ? 2 : a > 0.6 ? 4 : 3; }
    }
  }
  return p.legFrame;
}
function drawHeld(ctx, p, ox, oy) {
  const it = p.inv[p.sel]; if (!it) return; const def = ITEM[it.id]; if (!def) return;
  const im = A.get('Item_' + it.id); if (!ok(im)) return;
  const dir = p.dir, cx = p.x + p.w / 2 - ox, cy = p.y + 24 - oy, w = iw(im), h = ih(im);
  if (def.holdStyle && p.itemAnim <= 0) { if (it.id === 8) { ctx.drawImage(im, cx + dir * 8 - w / 2, cy - h / 2 - 2); } return; }
  if (p.itemAnim <= 0 || def.noUseGraphic) return;
  const prog = 1 - p.itemAnim / Math.max(1, p.itemAnimMax), sc = def.scale || 1;
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.scale(dir, 1);
  if (def.useStyle === 1) {
    const ang = -1.6 + 2.5 * prog; ctx.translate(2, -2); ctx.rotate(ang + 0.785); ctx.scale(sc, sc); ctx.drawImage(im, 0, -h);
  } else if (def.useStyle === 3) {
    const r = prog < 0.5 ? prog * 2 : (1 - prog) * 2; ctx.translate(4 + r * 8, 2); ctx.rotate(0.785); ctx.drawImage(im, 0, -h);
  } else if (def.useStyle === 2) { ctx.translate(10, -10); ctx.drawImage(im, -w / 2, -h / 2); }
  else if (def.useStyle === 4) { ctx.translate(0, -30); ctx.drawImage(im, -w / 2, -h / 2); }
  else if (def.useStyle === 5) {
    const ang = Math.atan2(G.mouse.y + G.cam.y - (p.y + 24), (G.mouse.x + G.cam.x - (p.x + 10)) * dir); ctx.rotate(ang); ctx.translate(Math.min(10, w / 3), 0); if (def.useAmmo === 1) { ctx.rotate(0); } ctx.drawImage(im, -w / 2, -h / 2);
  }
  ctx.restore();
}
Render.player = function (ctx, p, ox, oy) {
  if (p.dead > 0) return;
  if (p.immune > 0 && G.tick % 6 < 3 && p.immune > 5) ctx.globalAlpha = 0.55;
  const fr = playerFrame(p), x = Math.round(p.x + p.w / 2 - 20 - ox), y = Math.round(p.y + p.h - 56 + 4 - oy);
  const opt = { wings: p.wings || null, wingFrame: p.wingFrame || 0, legFrame: p.legFrame };
  opt.held = () => drawHeld(ctx, p, ox, oy);
  Render.drawChar(ctx, x, y, p.app, visualArmor(p), fr, p.dir, opt);
  ctx.globalAlpha = 1;
  // grapple chain
  const hk = G.projs.find(q => q.def.aiStyle === 7 && q.owner === p); if (hk) drawChain(ctx, hk, p, ox, oy);
};

/* ---------- NPCs ---------- */
Render.npcs = function (ctx, ox, oy, x0, y0, x1, y1) {
  for (const n of G.npcs) {
    if (n.dead) continue;
    const im = A.get('NPC_' + n.type); if (!ok(im)) continue; A.bind('NPC_' + n.type, 'npc ' + n.name);
    const fh = Math.floor(ih(im) / n.frames), fw = iw(im), sc = n.scale || 1;
    const cx = n.x + n.w / 2 - ox, cy = n.y + n.h / 2 - oy;
    if (cx < -200 || cy < -200 || cx > G.view.w + 200 || cy > G.view.h + 200) continue;
    ctx.save();
    const al = n.alpha ? 1 - (n.alpha / 255) * 0.55 : 1; ctx.globalAlpha = al * (n.hurt > 0 && n.hurt % 4 < 2 ? 0.7 : 1);
    ctx.translate(Math.round(cx), Math.round(cy)); if (n.rot) ctx.rotate(n.rot);
    const flip = n.def.aiStyle === 6 ? false : (n.dir > 0);
    if (flip && !n.rot) ctx.scale(-1, 1);
    const ny = n.rot ? -fh * sc / 2 : n.h / 2 - fh * sc + 2;
    if (n.color) { ctx.globalAlpha = n.hurt > 0 && n.hurt % 4 < 2 ? 0.7 : 1; A.drawTinted(ctx, 'NPC_' + n.type, n.color, n.alpha, -fw * sc / 2, ny, fw * sc, fh * sc, 0, (n.frame % n.frames) * fh, fw, fh); }
    else ctx.drawImage(im, 0, (n.frame % n.frames) * fh, fw, fh, -fw * sc / 2, ny, fw * sc, fh * sc);
    ctx.restore();
    if (n.boss && n.life < n.lifeMax) { /* boss bar drawn in HUD */ }
  }
  // eye of cthulhu eye laser etc. drawn through projectiles
};

/* ---------- dropped items, projectiles, gore, dust ---------- */
Render.drops = function (ctx, ox, oy) {
  for (const d of G.drops) {
    const im = A.get('Item_' + d.id); if (!ok(im)) continue;
    const b = d.vy === 0 || d.t < 5 ? 0 : 0;
    const iw_ = iw(im), ih_ = ih(im);
    if (ITEM_TINT[d.id]) A.drawTinted(ctx, 'Item_' + d.id, ITEM_TINT[d.id], ITEM[d.id].alpha, Math.round(d.x - iw_ / 2 - ox), Math.round(d.y - ih_ / 2 - oy), iw_, ih_);
    else ctx.drawImage(im, Math.round(d.x - iw_ / 2 - ox), Math.round(d.y - ih_ / 2 - oy));
    { const lc = [0, 0, 0]; if (Light.dropColor(d.id, lc)) Light.extra.push({ x: d.x / 16, y: d.y / 16, r: lc[0], g: lc[1], b: lc[2] }); }
  }
};
function drawChain(ctx, pr, P, ox, oy) {
  const nm = CHAIN_OF[pr.type] || (pr.def.aiStyle === 15 ? 'Chain3' : 'Chain'), im = A.get(nm); const cx0 = P.x + P.w / 2, cy0 = P.y + P.h / 2 - 4, cx1 = pr.x + pr.w / 2, cy1 = pr.y + pr.h / 2;
  const dx = cx1 - cx0, dy = cy1 - cy0, l = Math.hypot(dx, dy); if (l < 4) return; const ang = Math.atan2(dy, dx) + Math.PI / 2;
  const sh = ok(im) ? ih(im) : 6, sw = ok(im) ? iw(im) : 4;
  for (let s = sh / 2; s < l; s += sh) { const t = s / l; ctx.save(); ctx.translate(cx0 + dx * t - ox, cy0 + dy * t - oy); ctx.rotate(ang); if (ok(im)) ctx.drawImage(im, -sw / 2, -sh / 2); else { ctx.fillStyle = '#999'; ctx.fillRect(-1, -3, 2, 6); } ctx.restore(); }
}
Render.projs = function (ctx, ox, oy) {
  const P = G.player;
  for (const pr of G.projs) {
    const im = A.get('Projectile_' + pr.type), a = pr.def.aiStyle || 0; if (!ok(im)) continue; A.bind('Projectile_' + pr.type, 'proj ' + pr.def.name);
    const fh = Math.floor(ih(im) / (pr.def.frames || 1)), fw = iw(im), cx = pr.x + pr.w / 2 - ox, cy = pr.y + pr.h / 2 - oy, sc = pr.def.scale || 1;
    if (cx < -100 || cy < -100 || cx > G.view.w + 100 || cy > G.view.h + 100) continue;
    if (a === 13 || a === 15) drawChain(ctx, pr, P, ox, oy);
    if (a === 20 && false) continue;
    ctx.save(); ctx.translate(Math.round(cx), Math.round(cy));
    let rot = pr.rot; if (a === 1 || a === 9 || a === 4 || a === 8 && pr.type !== 15 && pr.type !== 27) rot += Math.PI / 2; else if (a === 19) rot += 0.785; else if (a === 20) rot += Math.PI / 2;
    if (a === 14 || a === 16 || a === 12 || a === 10 || a === 17 || a === 18) rot = pr.rot;
    ctx.rotate(rot); ctx.scale(sc, sc);
    if (pr.def.alpha) ctx.globalAlpha = 1 - pr.def.alpha / 255;
    const fr = (pr.def.frames || 1) > 1 ? Math.floor(G.tick / 5) % pr.def.frames : 0;
    ctx.drawImage(im, 0, fr * fh, fw, fh, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
  }
};
Render.gores = function (ctx, ox, oy) {
  for (const g of G.gores) { const im = A.get('Gore_' + g.id); if (!ok(im)) continue; ctx.save(); ctx.translate(Math.round(g.x - ox), Math.round(g.y - oy)); ctx.rotate(g.rot); ctx.globalAlpha = Math.min(1, (900 - g.t) / 120); ctx.drawImage(im, -iw(im) / 2, -ih(im) / 2); ctx.restore(); }
};
Render.dusts = function (ctx, ox, oy) {
  const im = A.get('Dust'); if (!ok(im)) return;
  for (const d of G.dusts) { const a = 1 - d.t / d.life; ctx.globalAlpha = Math.min(1, a * 1.5); ctx.drawImage(im, 10 * d.type, 10 * d.v, 8, 8, Math.round(d.x - ox - 4 * d.s), Math.round(d.y - oy - 4 * d.s), 8 * d.s, 8 * d.s); }
  ctx.globalAlpha = 1;
};

/* ---------- mining crack overlay ---------- */
Render.cracks = function (ctx, ox, oy) {
  const im = A.get('Dest1'); if (!ok(im)) return;
  for (const [key, h] of World.hit) {
    const [x, y] = key.split(',').map(Number); if (y < 0) continue; const f = Math.min(3, Math.floor(h.d / 25));
    ctx.drawImage(im, 0 + (f % 4) * 18 * 0, 0, 16, 16, x * 16 - ox, y * 16 - oy, 16, 16);
  }
};

/* ---------- main frame ---------- */
Render.frame = function () {
  const ctx = Render.ctx, V = G.view, w = V.w, h = V.h; ctx.imageSmoothingEnabled = false;
  const sh = G.shake > 0 ? [(Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake] : [0, 0];
  const ox = Math.floor(G.cam.x + sh[0]), oy = Math.floor(G.cam.y + sh[1]);
  Render.sky(ctx, w, h);
  const x0 = Math.floor(ox / 16) - 3, y0 = Math.floor(oy / 16) - 1, x1 = x0 + Math.ceil(w / 16) + 7, y1 = y0 + Math.ceil(h / 16) + 3;
  Render.tiles(ctx, x0, y0, x1, y1, ox, oy);
  Render.cracks(ctx, ox, oy);
  Render.npcs(ctx, ox, oy);
  Render.player(ctx, G.player, ox, oy);
  Render.drops(ctx, ox, oy); Render.projs(ctx, ox, oy); Render.gores(ctx, ox, oy);
  Render.liquids(ctx, x0, y0, x1, y1, ox, oy);
  Render.dusts(ctx, ox, oy);
  // lighting
  const p = G.player;
  Light.playerLights(p);
  { const lc = [0, 0, 0]; for (const n of G.npcs) if (!n.dead && Light.npcColor(n, lc)) Light.extra.push({ x: (n.x + n.w / 2) / 16, y: (n.y + n.h / 2) / 16, r: lc[0], g: lc[1], b: lc[2] }); }
  const lx0 = x0 - 6, ly0 = y0 - 6, lw = x1 - x0 + 12, lh = y1 - y0 + 12;
  Light.compute(lx0, ly0, lw, lh);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(Light.canvas, lx0 * 16 - ox + 8, ly0 * 16 - oy + 8, lw * 16 - 16, lh * 16 - 16);   // sample at tile centres
  ctx.restore(); ctx.imageSmoothingEnabled = false;
  // world-space text
  for (const t of G.texts) { const a = Math.min(1, t.t / 20); ctx.globalAlpha = a; txt(ctx, t.text, Math.round(t.x - ox), Math.round(t.y - oy), t.color, 14, 'center'); }
  ctx.globalAlpha = 1;
};
