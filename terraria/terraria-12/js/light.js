/* ============================================================
 * light.js — per-tile RGB light flood over the viewport (+margin)
 * Ported from TerrariaSRC/Lighting.cs (RGB mode, lightMode 0):
 *   - tile light table  : the tileLighted switch (~line 925), with frameX/frameY checks
 *   - sky light         : only cells above worldSurface that are not solid and whose wall is
 *                         wallLight (none / glass) receive the sky colour (NOT per-column scan,
 *                         so trees, platforms, furniture etc. do not cast sun-shadows)
 *   - lava              : 0.55 (+ flicker) white-ish glow on every lava cell
 *   - propagation       : x0.91 per cell through air, x0.56 out of a light-blocking cell,
 *                         water factors (0.88/0.96/1.015 * 0.91 * blueWave) out of water
 * Values above 1.0 are legal (blue/white torches) and are clamped only when painted.
 * ============================================================ */
'use strict';
const Light = {
  x0: 0, y0: 0, w: 0, h: 0, r: null, g: null, b: null, canvas: document.createElement('canvas'),
  skyTop: null, skyDirty: false,                // kept for compatibility with older callers
  dayColor: [1, 1, 1], dayTime: true, extra: [], // extra: [{x,y,r,g,b}] in tile coords (held torches, projectiles)
  // animated globals mirrored from Main.cs
  mtc: 255, mtcDir: -4,                          // Main.mouseTextColor (190..255) – pulses herbs, crystal ball...
  demon: 1, demonDir: -1,                        // Main.demonTorch (0..1)
  discoT: 0, disco: [255, 0, 0],                 // Main.DiscoR/G/B
  blueWave: 1, blueDir: -1,
};
/* torch colour per placeStyle / frameY/22  (Lighting.cs tile 4, Player.cs held torch) */
Light.torchColor = function (style, out) {
  out = out || [1, 0.95, 0.8];
  let r = 1, g = 0.95, b = 0.8; const dm = Light.demon;
  switch (style) {
    case 1: r = 0; g = 0.1; b = 1.3; break;
    case 2: r = 1; g = 0.1; b = 0.1; break;
    case 3: r = 0; g = 1; b = 0.1; break;
    case 4: r = 0.9; g = 0; b = 0.9; break;
    case 5: r = 1.3; g = 1.3; b = 1.3; break;
    case 6: r = 0.9; g = 0.9; b = 0; break;
    case 7: r = 0.5 * dm + 1 * (1 - dm); g = 0.3; b = 1 * dm + 0.5 * (1 - dm); break;
    case 8: r = 0.85; g = 1; b = 0.7; break;
    case 9: r = 0.7; g = 0.85; b = 1; break;
    case 10: r = 1; g = 0.5; b = 0; break;
    case 11: r = 1.25; g = 1.25; b = 0.8; break;
  }
  out[0] = r; out[1] = g; out[2] = b; return out;
};
const _ls = [0, 0, 0];
// (rnd already defined in tileframe.js) const rnd = (a, b) => a + Math.floor(Math.random() * (b - a));      // Main.rand.Next(a, b)
/* returns true and fills out=[r,g,b] when tile t (with frame fx,fy) emits light */
Light.tileSrc = function (t, fx, fy, out) {
  let r = 0, g = 0, b = 0; const mt = Light.mtc, pulse = 270 - mt;
  switch (t) {
    case 4: if (fx >= 66) return false; Light.torchColor((fy / 22) | 0, out); return true;
    case 17: case 133: r = 0.83; g = 0.6; b = 0.5; break;                       // furnace / forges
    case 22: case 140: r = 0.12; g = 0.07; b = 0.32; break;                     // demonite ore / brick
    case 26: case 31: {                                                         // altar / orb
      const n = rnd(-5, 6) * 0.0025;
      if ((t === 31 && fx >= 36) || (t === 26 && fx >= 54)) { r = 0.5 + n * 2; g = 0.2 + n; b = 0.1; }
      else { r = 0.31 + n; g = 0.1 + n; b = 0.44 + n * 2; }
      break;
    }
    case 33:                                                                    // candle
      if (fx !== 0) return false;
      if (fy === 0) { r = 1; g = 0.95; b = 0.65; } else if (fy === 22) { r = 0.55; g = 0.85; b = 0.35; }
      else if (fy === 44) { r = 0.65; g = 0.95; b = 0.5; } else if (fy === 66) { r = 0.2; g = 0.75; b = 1; } else return false;
      break;
    case 34: case 35: case 170: case 171: if (fx >= 54) return false; r = 1; g = 0.95; b = 0.8; break;   // chandelier, jack-o-lantern
    case 37: r = 0.56; g = 0.43; b = 0.15; break;                               // meteorite
    case 42: {                                                                  // hanging lantern
      if (fx !== 0) return false;
      const s = (fy / 36) | 0, dm = Light.demon;
      r = 1; g = 1; b = 1;
      if (s === 0) { r = 0.7; g = 0.65; b = 0.55; } else if (s === 1) { r = 0.9; g = 0.75; b = 0.6; }
      else if (s === 2) { r = 0.8; g = 0.6; b = 0.6; } else if (s === 3) { r = 0.65; g = 0.5; b = 0.2; }
      else if (s === 4) { r = 0.5; g = 0.7; b = 0.4; } else if (s === 5) { r = 0.9; g = 0.4; b = 0.2; }
      else if (s === 6) { r = 0.7; g = 0.75; b = 0.3; }
      else if (s === 7) { r = 0.9; g = 0.9; b = 0.7; b += dm * 0.2; r -= dm * 0.2; g -= dm * 0.2; }
      break;
    }
    case 49: r = 0; g = 0.35; b = 0.8; break;                                   // water candle
    case 61: { if (fx !== 144) return false; const n = 1 + pulse / 400, m = 0.8 - pulse / 400; r = 0.42 * n; g = 0.81 * n; b = 0.52 * m; break; }
    case 70: case 71: case 72: case 190: { const n = rnd(28, 42) * 0.005 + pulse / 1000; r = 0.1; g = 0.2 + n / 2; b = 0.7 + n; break; }   // glowing mushroom
    case 77: r = 0.75; g = 0.45; b = 0.25; break;                               // hellforge
    case 83: if (fx !== 18 || Light.dayTime) return false; r = 0.1; g = 0.4; b = 0.6; break;   // blooming daybloom/moonglow at night
    case 84: {
      const f = (fx / 18) | 0;
      if (f === 2) { let n = pulse / 800; n = n > 1 ? 1 : n < 0 ? 0 : n; r = n * 0.7; g = n; b = n * 0.1; }
      else if (f === 5) { r = 0.9; g = 0.72; b = 0.18; } else return false;
      break;
    }
    case 92: if (fy > 18 || fx !== 0) return false; r = g = b = 1; break;       // lamp post
    case 93: if (fy !== 0 || fx !== 0) return false; r = 1; g = 0.97; b = 0.85; break;   // lamp
    case 95: if (fx >= 36) return false; r = 1; g = 0.95; b = 0.8; break;       // chinese lantern
    case 98: if (fy !== 0) return false; r = 1; g = 0.97; b = 0.85; break;      // skull lantern
    case 100: if (fx >= 36) return false; r = 1; g = 0.95; b = 0.65; break;     // candelabra
    case 125: { const n = rnd(28, 42) * 0.01 + pulse / 800; g = 0.3 * n; b = 0.6 * n; break; }   // crystal ball
    case 126: if (fx >= 36) return false; r = Light.disco[0] / 255; g = Light.disco[1] / 255; b = Light.disco[2] / 255; break;
    case 129:                                                                   // crystal shard
      if (fx === 0 || fx === 54 || fx === 108) { r = 0; g = 0.05; b = 0.25; }
      else if (fx === 18 || fx === 72 || fx === 126) { r = 0.2; g = 0; b = 0.15; }
      else { r = 0.1; g = 0; b = 0.2; }
      b *= rnd(970, 1031) * 0.001; break;
    case 149:                                                                   // holiday lights
      if (fx > 36) return false;
      if (fx === 0) { r = 0.1; g = 0.2; b = 0.5; } else if (fx === 18) { r = 0.5; g = 0.1; b = 0.1; } else { r = 0.2; g = 0.5; b = 0.1; }
      b *= rnd(970, 1031) * 0.001; break;
    case 160: r = Light.disco[0] / 255 * 0.25; g = Light.disco[1] / 255 * 0.25; b = Light.disco[2] / 255 * 0.25; break;
    case 172: if (fx >= 54) return false; r = 1; g = 0.95; b = 0.65; break;
    case 173: if (fx >= 36) return false; r = 1; g = 0.95; b = 0.65; break;
    case 174: if (fx !== 0) return false; r = 1; g = 0.95; b = 0.65; break;
    case 204: r = 0.35; break;
    case 215: { const n = rnd(28, 42) * 0.005 + pulse / 700; r = 0.9 + n; g = 0.3 + n; b = 0.1 + n; break; }   // campfire
    case 235: r = 0.6; g = 0.6; break;
    case 237: r = 0.1; g = 0.1; break;
    case 238: r = 0.5; b = 0.5; break;
    default: return false;
  }
  out[0] = r; out[1] = g; out[2] = b; return true;
};
/* public: light colour of a placed tile (used e.g. by the renderer / tooltips) */
Light.tileColorAt = function (x, y) { const k = y * World.W + x, t = World.tile[k]; return t !== AIR && Light.tileSrc(t, World.fx[k], World.fy[k], [0, 0, 0]); };

/* per-frame animation of the global wobble values (Main.cs Update) */
Light.tick = function () {
  Light.mtc += Light.mtcDir; if (Light.mtc >= 255) { Light.mtc = 255; Light.mtcDir = -4; } else if (Light.mtc <= 190) { Light.mtc = 190; Light.mtcDir = 4; }
  Light.demon += Light.demonDir * 0.01; if (Light.demon > 1) { Light.demon = 1; Light.demonDir = -1; } else if (Light.demon < 0) { Light.demon = 0; Light.demonDir = 1; }
  Light.blueWave += Light.blueDir * 0.0001; if (Light.blueWave > 1) { Light.blueWave = 1; Light.blueDir = -1; } else if (Light.blueWave < 0.97) { Light.blueWave = 0.97; Light.blueDir = 1; }
  Light.discoT = (Light.discoT + 1) % 360; const h = Light.discoT / 60, f = h % 1, s = Math.floor(h), q = 255 * (1 - f), u = 255 * f;
  Light.disco = [[255, u, 0], [q, 255, 0], [0, 255, u], [0, q, 255], [u, 0, 255], [255, 0, q]][s % 6];
};

Light.compute = function (x0, y0, w, h) {
  Light.tick();
  const n = w * h;
  if (!Light.r || Light.r.length < n) { Light.r = new Float32Array(n); Light.g = new Float32Array(n); Light.b = new Float32Array(n); }
  Light.x0 = x0; Light.y0 = y0; Light.w = w; Light.h = h;
  const R = Light.r, G = Light.g, B = Light.b;
  R.fill(0, 0, n); G.fill(0, 0, n); B.fill(0, 0, n);
  const dc = Light.dayColor, W = World.W, Hh = World.H, surf = World.worldSurface;
  if (!Light.dR || Light.dR.length < n) { Light.dR = new Float32Array(n); Light.dG = new Float32Array(n); Light.dB = new Float32Array(n); }
  const dR = Light.dR, dG = Light.dG, dB = Light.dB;
  const T = World.tile, Wl = World.wall, LQ = World.liq, LV = World.lava, FX = World.fx, FY = World.fy;
  const bw = Light.blueWave, wr = 0.88 * 0.91 * bw, wg = 0.96 * 0.91 * bw, wb = 1.015 * 0.91 * bw;
  const lavaGlow = 0.55 + (270 - Light.mtc) / 900;
  const out = _ls;
  for (let j = 0; j < h; j++) {
    const y = y0 + j;
    for (let i = 0; i < w; i++) {
      const x = x0 + i, o = j * w + i;
      if (x < 0 || y < 0 || x >= W || y >= Hh) { dR[o] = dG[o] = dB[o] = 0.56; continue; }
      const k = y * W + x, t = T[k];
      let tr = 0.91, noSun = false;
      if (t !== AIR) {
        const d = TILE[t];
        const blocks = d.solid && !d.top && !(d.fi && !d.block);              // Main.tileBlockLight (stopLight)
        if (blocks) tr = 0.56;
        noSun = (d.solid && !d.top) || t === 11;                                // Main.tileNoSunLight
        if (d.lit && Light.tileSrc(t, FX[k], FY[k], out)) {
          if (out[0] > R[o]) R[o] = out[0]; if (out[1] > G[o]) G[o] = out[1]; if (out[2] > B[o]) B[o] = out[2];
        }
      }
      const lq = LQ[k];
      // sky light: open, non-solid cells above the surface whose wall lets light through (none / glass)
      if (y < surf && !noSun && lq < 200) {
        const wl = Wl[k];
        if (wl === 0 || wl === 21) { if (dc[0] > R[o]) R[o] = dc[0]; if (dc[1] > G[o]) G[o] = dc[1]; if (dc[2] > B[o]) B[o] = dc[2]; }
      }
      let wet = false;
      if (lq) {
        if (LV[k]) { if (lavaGlow > R[o]) R[o] = lavaGlow; if (lavaGlow > G[o]) G[o] = lavaGlow; if (lavaGlow > B[o]) B[o] = lavaGlow; }
        else if (lq > 128) wet = true;
      }
      if (wet && tr > 0.9) { dR[o] = wr; dG[o] = wg; dB[o] = wb; } else { dR[o] = dG[o] = dB[o] = tr; }
    }
  }
  // dynamic lights (held torches, projectiles, NPCs)
  for (const L of Light.extra) {
    const i = Math.floor(L.x) - x0, j = Math.floor(L.y) - y0;
    if (i >= 0 && j >= 0 && i < w && j < h) { const o = j * w + i; if (L.r > R[o]) R[o] = L.r; if (L.g > G[o]) G[o] = L.g; if (L.b > B[o]) B[o] = L.b; }
  }
  // propagate (2 rounds of 4 sweeps); decay is taken from the cell the light is leaving, as in Lighting.cs
  const sweep = (arr, dec) => {
    for (let round = 0; round < 2; round++) {
      for (let j = 0; j < h; j++) { const o = j * w; for (let i = 1; i < w; i++) { const v = arr[o + i - 1] * dec[o + i - 1]; if (v > arr[o + i] && v > 0.0185) arr[o + i] = v; } for (let i = w - 2; i >= 0; i--) { const v = arr[o + i + 1] * dec[o + i + 1]; if (v > arr[o + i] && v > 0.0185) arr[o + i] = v; } }
      for (let i = 0; i < w; i++) { for (let j = 1; j < h; j++) { const o = j * w + i, v = arr[o - w] * dec[o - w]; if (v > arr[o] && v > 0.0185) arr[o] = v; } for (let j = h - 2; j >= 0; j--) { const o = j * w + i, v = arr[o + w] * dec[o + w]; if (v > arr[o] && v > 0.0185) arr[o] = v; } }
    }
  };
  sweep(R, dR); sweep(G, dG); sweep(B, dB);
  Light.skyDirty = false;
  // paint into small canvas
  const c = Light.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; Light.ctx = c.getContext('2d'); Light.img = Light.ctx.createImageData(w, h); }
  const d = Light.img.data;
  for (let o = 0; o < n; o++) {
    const p = o * 4;
    d[p] = Math.min(255, R[o] * 255); d[p + 1] = Math.min(255, G[o] * 255); d[p + 2] = Math.min(255, B[o] * 255); d[p + 3] = 255;
  }
  Light.ctx.putImageData(Light.img, 0, 0);
};

/* ---- dynamic light sources (ported from the source) ---------------------------------------------
 * projectiles : Projectile.ProjLight (Projectile.cs ~5622): base = proj.light, per-type multipliers (generated table)
 * dropped items: Item.cs Update (~28655-28900): souls / hearts / stars / torches / gems etc.
 * NPCs         : NPC.cs AI + Main.cs draw (lava slime, jellyfish, skulls, ice elemental ...)
 * player       : Player.cs: shine potion, mining helmet, held light items                         */
Light.ess = 1; Light.essDir = -1;                                                  // Main.essScale (0.7..1)
Light._tick0 = Light.tick;
Light.tick = function () {
  Light._tick0();
  Light.ess += Light.essDir * 0.01;
  if (Light.ess > 1) { Light.essDir = -1; Light.ess = 1; } else if (Light.ess < 0.7) { Light.essDir = 1; Light.ess = 0.7; }
};
Light.projTable = (function () {
  const T = {};
  const add = (types, f) => { for (const t of types) T[t] = f; };
  add([259], (L, D, o) => { let r = L, g = L, b = L; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([2, 82], (L, D, o) => { let r = L, g = L, b = L; g*=0.75; b*=0.55; o[0] = r; o[1] = g; o[2] = b; });
  add([172], (L, D, o) => { let r = L, g = L, b = L; g*=0.55; r*=0.35; o[0] = r; o[1] = g; o[2] = b; });
  add([308], (L, D, o) => { let r = L, g = L, b = L; g*=0.7; r*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([304], (L, D, o) => { let r = L, g = L, b = L; g*=0.2; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([263], (L, D, o) => { let r = L, g = L, b = L; g*=0.7; r*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([274], (L, D, o) => { let r = L, g = L, b = L; g*=0.1; r*=0.7; o[0] = r; o[1] = g; o[2] = b; });
  add([254], (L, D, o) => { let r = L, g = L, b = L; r*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([94], (L, D, o) => { let r = L, g = L, b = L; r*=0.5; g*=0.0; o[0] = r; o[1] = g; o[2] = b; });
  add([95, 96, 103, 104], (L, D, o) => { let r = L, g = L, b = L; r*=0.35; g*=1.0; b*=0.0; o[0] = r; o[1] = g; o[2] = b; });
  add([4], (L, D, o) => { let r = L, g = L, b = L; g*=0.1; r*=0.5; o[0] = r; o[1] = g; o[2] = b; });
  add([257], (L, D, o) => { let r = L, g = L, b = L; g*=0.9; r*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([9], (L, D, o) => { let r = L, g = L, b = L; g*=0.1; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([92], (L, D, o) => { let r = L, g = L, b = L; g*=0.6; r*=0.8; o[0] = r; o[1] = g; o[2] = b; });
  add([93], (L, D, o) => { let r = L, g = L, b = L; g*=1.0; r*=1.0; b*=0.01; o[0] = r; o[1] = g; o[2] = b; });
  add([12], (L, D, o) => { let r = L, g = L, b = L; r*=0.9; g*=0.8; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([14, 110, 180, 242, 302], (L, D, o) => { let r = L, g = L, b = L; g*=0.7; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([15], (L, D, o) => { let r = L, g = L, b = L; g*=0.4; b*=0.1; r=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([16], (L, D, o) => { let r = L, g = L, b = L; r*=0.1; g*=0.4; b=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([18], (L, D, o) => { let r = L, g = L, b = L; g*=0.1; r*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([19], (L, D, o) => { let r = L, g = L, b = L; g*=0.5; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([20], (L, D, o) => { let r = L, g = L, b = L; r*=0.1; b*=0.3; o[0] = r; o[1] = g; o[2] = b; });
  add([22], (L, D, o) => { let r = L, g = L, b = L; r=0.0; g=0.0; o[0] = r; o[1] = g; o[2] = b; });
  add([27], (L, D, o) => { let r = L, g = L, b = L; r*=0.0; g*=0.3; b=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([34], (L, D, o) => { let r = L, g = L, b = L; g*=0.1; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([36], (L, D, o) => { let r = L, g = L, b = L; r=0.8; g*=0.2; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([41], (L, D, o) => { let r = L, g = L, b = L; g*=0.8; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([44, 45], (L, D, o) => { let r = L, g = L, b = L; b=1.0; r*=0.6; g*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([50], (L, D, o) => { let r = L, g = L, b = L; r*=0.7; b*=0.8; o[0] = r; o[1] = g; o[2] = b; });
  add([53], (L, D, o) => { let r = L, g = L, b = L; r*=0.7; g*=0.8; o[0] = r; o[1] = g; o[2] = b; });
  add([72], (L, D, o) => { let r = L, g = L, b = L; r*=0.45; g*=0.75; b=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([86], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.45; b=0.75; o[0] = r; o[1] = g; o[2] = b; });
  add([87], (L, D, o) => { let r = L, g = L, b = L; r*=0.45; g=1.0; b*=0.75; o[0] = r; o[1] = g; o[2] = b; });
  add([73], (L, D, o) => { let r = L, g = L, b = L; r*=0.4; g*=0.6; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([74], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.4; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([284], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.1; b*=0.8; o[0] = r; o[1] = g; o[2] = b; });
  add([285], (L, D, o) => { let r = L, g = L, b = L; r*=0.1; g*=0.5; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([286], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.5; b*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([287], (L, D, o) => { let r = L, g = L, b = L; r*=0.9; g*=1.0; b*=0.4; o[0] = r; o[1] = g; o[2] = b; });
  add([283], (L, D, o) => { let r = L, g = L, b = L; r*=0.8; g*=0.1; o[0] = r; o[1] = g; o[2] = b; });
  add([76, 77, 78], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.3; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([79], (L, D, o) => { let r = L, g = L, b = L; r = D[0] / 255; g = D[1] / 255; b = D[2] / 255; o[0] = r; o[1] = g; o[2] = b; });
  add([80], (L, D, o) => { let r = L, g = L, b = L; r*=0.0; g*=0.8; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([83, 88], (L, D, o) => { let r = L, g = L, b = L; r*=0.7; g*=0.0; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([100], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=0.5; b*=0.0; o[0] = r; o[1] = g; o[2] = b; });
  add([84], (L, D, o) => { let r = L, g = L, b = L; r*=0.8; g*=0.0; b*=0.5; o[0] = r; o[1] = g; o[2] = b; });
  add([89, 90], (L, D, o) => { let r = L, g = L, b = L; g*=0.2; b*=1.0; r*=0.05; o[0] = r; o[1] = g; o[2] = b; });
  add([106], (L, D, o) => { let r = L, g = L, b = L; r*=0.0; g*=0.5; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([113], (L, D, o) => { let r = L, g = L, b = L; r*=0.25; g*=0.75; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([114, 115], (L, D, o) => { let r = L, g = L, b = L; r*=0.5; g*=0.05; b*=1.0; o[0] = r; o[1] = g; o[2] = b; });
  add([116], (L, D, o) => { let r = L, g = L, b = L; b*=0.25; o[0] = r; o[1] = g; o[2] = b; });
  add([131], (L, D, o) => { let r = L, g = L, b = L; r*=0.1; g*=0.4; o[0] = r; o[1] = g; o[2] = b; });
  add([132, 157], (L, D, o) => { let r = L, g = L, b = L; r*=0.2; b*=0.6; o[0] = r; o[1] = g; o[2] = b; });
  add([156], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; b*=0.6; g=0.0; o[0] = r; o[1] = g; o[2] = b; });
  add([173], (L, D, o) => { let r = L, g = L, b = L; r*=0.3; b*=1.0; g=0.4; o[0] = r; o[1] = g; o[2] = b; });
  add([207], (L, D, o) => { let r = L, g = L, b = L; r*=0.4; b*=0.4; o[0] = r; o[1] = g; o[2] = b; });
  add([253], (L, D, o) => { let r = L, g = L, b = L; r=0.0; g*=0.4; o[0] = r; o[1] = g; o[2] = b; });
  add([211], (L, D, o) => { let r = L, g = L, b = L; r *= 0.5; g *= 0.9; b *= 1; o[0] = r; o[1] = g; o[2] = b; });
  add([209], (L, D, o) => { let r = L, g = L, b = L; r *= 0.3; g *= 0.4; b *= 1.75; o[0] = r; o[1] = g; o[2] = b; });
  add([226, 227, 229], (L, D, o) => { let r = L, g = L, b = L; r*=0.25; g*=1.0; b*=0.5; o[0] = r; o[1] = g; o[2] = b; });
  add([251], (L, D, o) => { let r = L, g = L, b = L; r = (D[0] / 255 + 1) / 2 * L; g = (D[1] / 255 + 1) / 2 * L; b = (D[2] / 255 + 1) / 2 * L; o[0] = r; o[1] = g; o[2] = b; });
  add([278, 279], (L, D, o) => { let r = L, g = L, b = L; r*=1.0; g*=1.0; b*=0.0; o[0] = r; o[1] = g; o[2] = b; });
  return T;
})();

/* light of a projectile of `type` whose base light value is `base`; fills out, returns true if it glows */
Light.projColor = function (type, base, out) {
  if (!(base > 0)) return false;
  const f = Light.projTable[type];
  if (f) f(base, Light.disco, out); else { out[0] = out[1] = out[2] = base; }
  return true;
};
/* dropped item: [dx,dy] = anchor offset in px relative to the item's centre (some use the right edge) */
Light.dropColor = function (type, out) {
  const e = () => rnd(90, 111) * 0.01 * Light.ess;
  let n, r = 0, g = 0, b = 0;
  switch (type) {
    case 520: n = e(); r = 0.5 * n; g = 0.1 * n; b = 0.25 * n; break;
    case 521: n = e(); r = 0.25 * n; g = 0.1 * n; b = 0.5 * n; break;
    case 547: n = e(); r = 0.5 * n; g = 0.3 * n; b = 0.05 * n; break;
    case 548: n = e(); r = 0.1 * n; g = 0.1 * n; b = 0.6 * n; break;
    case 575: n = e(); r = 0.1 * n; g = 0.3 * n; b = 0.5 * n; break;
    case 549: n = e(); r = 0.1 * n; g = 0.5 * n; b = 0.2 * n; break;
    case 58: n = e() * 0.5; r = 0.5 * n; g = 0.1 * n; b = 0.1 * n; break;      // heart
    case 184: n = e() * 0.5; r = 0.1 * n; g = 0.1 * n; b = 0.5 * n; break;     // mana star
    case 522: n = e() * 0.2; r = 0.5 * n; g = 1 * n; b = 0.1 * n; break;
    case 1332: n = e() * 0.2; r = 1 * n; g = 1 * n; b = 0.1 * n; break;
    case 8: case 105: r = 1; g = 0.95; b = 0.8; break;                          // torch / jack-o-lantern (not when wet)
    case 523: r = 0.85; g = 1; b = 0.7; break;                                  // cursed torch
    case 1333: r = 1.25; g = 1.25; b = 0.8; break;
    case 427: r = 0.1; g = 0.2; b = 1.1; break; case 428: r = 1; g = 0.1; b = 0.1; break;
    case 429: r = 0; g = 1; b = 0.1; break; case 430: r = 0.9; g = 0; b = 0.9; break;
    case 431: r = 1.3; g = 1.3; b = 1.3; break; case 432: r = 0.9; g = 0.9; b = 0; break;
    case 41: r = 1; g = 0.75; b = 0.55; break;                                  // (anchor: right edge)
    case 988: r = 0.35; g = 0.65; b = 1; break;
    case 282: r = 0.7; g = 1; b = 0.8; break;                                   // glowstick
    case 286: r = 0.7; g = 0.8; b = 1; break;                                   // sticky glowstick
    case 331: r = 0.55; g = 0.75; b = 0.6; break;
    case 183: r = 0.15; g = 0.45; b = 0.9; break;                               // glowing mushroom
    case 75: r = 0.8; g = 0.7; b = 0.1; break;                                  // fallen star
    default: return false;
  }
  out[0] = r; out[1] = g; out[2] = b; return true;
};
/* NPC light; returns true and fills out when the NPC glows */
Light.npcColor = function (n, out) {
  const t = n.type, a = n.aiStyle;
  let r = 0, g = 0, b = 0;
  if (t === 59 || t === 112) { r = 1; g = 0.3; b = 0.1; }                       // lava slime, fire-ish
  else if (t === 116) { r = 0.3; g = 0.2; b = 0.1; }
  else if (t >= 277 && t <= 280) { r = 0.2; g = 0.1; b = 0; }
  else if (t === 102) { r = 0.07; g = 0.04; b = 0.025; }
  else if (a === 18) {                                                          // jellyfish
    if (t === 63) { r = 0.05; g = 0.15; b = 0.4; } else if (t === 103) { r = 0.05; g = 0.45; b = 0.1; }
    else if (t !== 221 && t !== 242) { r = 0.35; g = 0.05; b = 0.2; } else return false;
  }
  else if (a === 23) {                                                          // flying skulls / spirits
    if (t === 83) { r = 0.2; g = 0.05; b = 0.3; } else if (t === 179) { r = 0.3; g = 0.15; b = 0.05; } else { r = 0.05; g = 0.2; b = 0.3; }
  }
  else if (t === 169) { r = 0; g = 0.6; b = 0.75; }                             // ice elemental
  else if (t === 122) { r = 0.4; g = 0; b = 0.25; }
  else if (t === 120 || t === 137 || t === 138) { r = 0.3; g = 0; b = 0.2; }    // chaos elemental, wraiths
  else if (t === 44) { r = 0.9; g = 0.75; b = 0.5; }                            // undead miner
  else if (t === 244) { r = Light.disco[0] / 255; g = Light.disco[1] / 255; b = Light.disco[2] / 255; }   // rainbow slime
  else if (t >= 254 && t <= 261) {
    let k = rnd(28, 42) * 0.005 + (270 - Light.mtc) / 500;
    r = 0.1 * 0.35; g = (0.3 + k / 2) * 0.35; b = (0.6 + k) * 0.35;
  }
  else return false;
  out[0] = r; out[1] = g; out[2] = b; return true;
};
/* light carried by the player: held non-torch items, shine potion, mining helmet. Pushes into Light.extra */
Light.playerLights = function (p) {
  const cx = p.x + p.w / 2, d = p.dir || 1, push = (x, y, r, g, b) => Light.extra.push({ x: x / 16, y: y / 16, r, g, b });
  if (p.heldLight) push(cx + d * 8, p.y + 10, p.heldLight[0], p.heldLight[1], p.heldLight[2]);
  if (p.hasBuff && p.hasBuff(11)) push(cx, p.y + p.h / 2, 0.8, 0.95, 1);                // Shine
  const hd = p.armor && p.armor[0] && ITEM[p.armor[0].id];
  if (hd && hd.headSlot === 11) push(cx + 8 * d, p.y + 2, 0.92, 0.8, 0.65);             // Mining Helmet
};
/* held non-torch light items (Player.cs ~14540-14630) */
Light.HELD = { 105: [1, 0.95, 0.8], 148: [0, 0.5, 1], 282: [0.7, 1, 0.8], 286: [0.7, 0.8, 1] };
Light.at = function (x, y) {
  const i = Math.floor(x) - Light.x0, j = Math.floor(y) - Light.y0;
  if (i < 0 || j < 0 || i >= Light.w || j >= Light.h) return 0;
  const o = j * Light.w + i; return Math.max(Light.r[o], Light.g[o], Light.b[o]);
};
