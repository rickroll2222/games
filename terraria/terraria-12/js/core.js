/* ============================================================
 * core.js — asset loader (with usage tracking), RNG, helpers
 * Every PNG in /assets is loaded through A.load() and drawn through
 * A.img(name) so the Asset Audit screen can prove that all of them are
 * both bound to game content and actually drawn.
 * ============================================================ */
'use strict';

/* Shown in the bottom-left corner of the title screen. Change it here. */
const GAME_NAME = 'Terraria';
const GAME_VERSION = 'v1.0.0';

const A = {
  img: {},            // name -> HTMLImageElement
  drawn: {},          // name -> true once drawn at runtime
  bound: {},          // name -> label of the game system that references it
  tintCache: new Map(),
  total: 0,
};

A.load = function (onProgress) {
  const list = window.ASSET_LIST;
  A.total = list.length;
  let done = 0;
  return Promise.all(list.map(f => new Promise(res => {
    const im = new Image();
    im.onload = im.onerror = () => { done++; if (onProgress) onProgress(done, list.length); res(); };
    im.src = 'assets/' + f;
    A.img[f.replace(/\.png$/, '')] = im;
  })));
};

/** get image, mark as drawn */
A.get = function (name) {
  A.drawn[name] = true;
  return A.img[name];
};
A.bind = function (name, system) { A.bound[name] = system; };
A.has = function (name) {
  if (A.sheetsLoaded && A.sheetFrames[name]) {
    const frame = A.sheetFrames[name];
    const sheetImg = A.sheets[frame.sheet];
    return !!sheetImg && sheetImg.naturalWidth > 0;
  }
  return !!A.img[name] && A.img[name].naturalWidth > 0;
};

/** Get source dimensions (works for both Image and Canvas) */
A._getSize = function (im) {
  if (!im) return { w: 0, h: 0 };
  return { w: im.naturalWidth || im.width, h: im.naturalHeight || im.height };
};

/** tinted copy (multiply) of an image or sub-rect, cached. color = [r,g,b] */
A.tint = function (name, rgb) {
  const key = name + '|' + rgb[0] + ',' + rgb[1] + ',' + rgb[2];
  let c = A.tintCache.get(key);
  if (c) { A.drawn[name] = true; return c; }
  const im = A.get(name);  // Use A.get to support spritesheets
  const sz = A._getSize(im);
  if (!sz.w) return null;
  c = document.createElement('canvas');
  c.width = sz.w; c.height = sz.h;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(im, 0, 0);
  A.tintCache.set(key, c);
  A.drawn[name] = true;
  return c;
};

/** Terraria draws coloured sprites (slimes, gel...) in two passes: GetAlpha(light) for the base, then GetColor(light) for the tint.
 *  tint = [r,g,b,a], alpha = sprite alpha (0-255). Used for NPCs, dropped items and inventory icons. */
A.drawTinted = function (ctx, name, tint, alpha, dx, dy, dw, dh, sx, sy, sw, sh, light) {
  const im = A.get(name); if (!im) return;
  const sz = A._getSize(im);
  if (!sz.w) return;
  if (sx === undefined) { sx = 0; sy = 0; sw = sz.w; sh = sz.h; }
  const l = light || [1, 1, 1], prev = ctx.globalAlpha, base = (255 - (alpha || 0)) / 255;
  ctx.globalAlpha = prev * base; ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
  const tc = A.tint(name, [Math.round(tint[0] * l[0]), Math.round(tint[1] * l[1]), Math.round(tint[2] * l[2])]);
  if (tc) { ctx.globalAlpha = prev * Math.min(1, 0.45 + tint[3] / 255 * 0.8); ctx.drawImage(tc, sx, sy, sw, sh, dx, dy, dw, dh); }
  ctx.globalAlpha = prev;
};

/** horizontally mirrored canvas copy, cached */
A.flipCache = new Map();
A.flip = function (name, src) {
  let c = A.flipCache.get(name);
  if (c) return c;
  const im = src || A.get(name);  // Use A.get to support spritesheets
  const sz = A._getSize(im);
  if (!sz.w) return null;
  c = document.createElement('canvas');
  c.width = sz.w; c.height = sz.h;
  const g = c.getContext('2d');
  g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(im, 0, 0);
  A.flipCache.set(name, c);
  return c;
};

/* ---------- Spritesheet system (optional, for packed textures) ---------- */
/**
 * Spritesheet manifest format:
 * {
 *   "sheets": [
 *     { "file": "sheets/tiles.png", "frames": { "Tiles_0": [0,0,16,16], "Tiles_1": [16,0,16,16] } },
 *     { "file": "sheets/npcs.png", "frames": { "NPC_0": [0,0,40,56], "NPC_1": [40,0,40,56] } }
 *   ]
 * }
 * Each frame: [x, y, width, height] in the spritesheet image.
 * If a manifest is loaded, A.get() will return a canvas for spritesheet frames,
 * falling back to individual PNGs for any names not in the manifest.
 */
A.sheets = {};           // sheetName -> HTMLImageElement
A.sheetFrames = {};      // textureName -> { sheet: sheetName, x, y, w, h }
A.sheetCache = new Map(); // textureName -> extracted canvas
A.sheetsLoaded = false;

A.loadSheets = function (manifestUrl, onProgress) {
  return fetch(manifestUrl)
    .then(r => r.json())
    .then(manifest => {
      const sheets = manifest.sheets || [];
      const frameEntries = [];
      for (const sheet of sheets) {
        for (const [name, rect] of Object.entries(sheet.frames)) {
          frameEntries.push({ name, sheet: sheet.file, x: rect[0], y: rect[1], w: rect[2], h: rect[3] });
        }
      }
      A.sheetsLoaded = true;
      const total = sheets.length;
      let done = 0;
      return Promise.all(sheets.map(s => new Promise(res => {
        const im = new Image();
        im.onload = im.onerror = () => { done++; if (onProgress) onProgress(done, total); res(); };
        im.src = s.file;
        A.sheets[s.file] = im;
      }))).then(() => {
        for (const fe of frameEntries) {
          A.sheetFrames[fe.name] = { sheet: fe.sheet, x: fe.x, y: fe.y, w: fe.w, h: fe.h };
        }
      });
    })
    .catch(e => { console.warn('Failed to load spritesheet manifest:', e); A.sheetsLoaded = true; });
};

/** Extract a frame from a spritesheet, cached */
A._getSheetFrame = function (name) {
  if (A.sheetCache.has(name)) return A.sheetCache.get(name);
  const frame = A.sheetFrames[name];
  if (!frame) return null;
  const sheetImg = A.sheets[frame.sheet];
  if (!sheetImg || !sheetImg.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = frame.w; c.height = frame.h;
  const g = c.getContext('2d');
  g.drawImage(sheetImg, frame.x, frame.y, frame.w, frame.h, 0, 0, frame.w, frame.h);
  A.sheetCache.set(name, c);
  return c;
};

/** get image, mark as drawn — now checks spritesheet first */
A.get = function (name) {
  A.drawn[name] = true;
  // Try spritesheet frame first
  if (A.sheetsLoaded) {
    const sheetFrame = A._getSheetFrame(name);
    if (sheetFrame) return sheetFrame;
  }
  // Fall back to individual PNG
  return A.img[name];
};

/** Check if texture exists (spritesheet or individual) */
A.has = function (name) {
  if (A.sheetsLoaded && A.sheetFrames[name]) {
    const frame = A.sheetFrames[name];
    const sheetImg = A.sheets[frame.sheet];
    return !!sheetImg && sheetImg.naturalWidth > 0;
  }
  return !!A.img[name] && A.img[name].naturalWidth > 0;
};

/* ---------- deterministic RNG (mulberry32) ---------- */
function makeRng(seed) {
  let a = seed >>> 0;
  const r = function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  r.next = (a, b) => b === undefined ? Math.floor(r() * a) : a + Math.floor(r() * (b - a));  // [a,b)
  r.chance = n => r.next(n) === 0;
  return r;
}
let RNG = makeRng(Date.now());           // gameplay RNG
const rand = {
  next: (a, b) => b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a)),
  f: () => Math.random(),
  chance: n => Math.floor(Math.random() * n) === 0,
};

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rgbOf = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

/* ---------- Audio: load .wav files from /sounds, with synthesized fallback ---------- */
const SFX = (() => {
  let ctx = null, master = null, on = true;
  // masterVol / sfxVol are 0..1 "slider" values shown in the settings menu; the real gain is masterVol * MASTER_GAIN
  const MASTER_GAIN = 0.3;
  let masterVol = 0.5, sfxVol = 1.0, musicVol = 1.0;
  const buffers = {};           // name -> AudioBuffer
  const loading = {};           // name -> Promise
  const soundMap = {
    dig:        ['Dig_0', 'Dig_1', 'Dig_2'],
    swing:      ['Item_1', 'Tink_0', 'Tink_1', 'Tink_2'],
    hit:        ['Player_Hit_0', 'Player_Hit_1', 'Player_Hit_2'],
    hurt:       ['Player_Hit_0', 'Player_Hit_1', 'Player_Hit_2'],
    kill:       ['Player_Killed'],
    coin:       ['Coins'],
    pickup:     ['Item_1', 'Item_2', 'Item_3', 'Item_4', 'Item_5'],
    jump:       ['Jump_1', 'Jump_2'],
    ui:         ['Menu_Tick'],
    shoot:      ['Item_6', 'Item_7', 'Item_8'],
    boom:       ['Shatter'],
    splash:     ['Splash_0', 'Splash_1'],
    roar:       ['Roar_0', 'Roar_1'],
    heal:       ['MaxMana', 'Item_13', 'Item_14'],
    drink:      ['Item_15', 'Item_16', 'Grab'],
    // extra sounds not yet hooked up but available
    doorOpen:   ['Door_Opened'],
    doorClose:  ['Door_Closed'],
    grass:      ['Grass'],
    doubleJump: ['Double_Jump'],
    drown:      ['Drown'],
    femaleHit:  ['Female_Hit_0', 'Female_Hit_1', 'Female_Hit_2'],
    npcHit:     ['NPC_Hit_1', 'NPC_Hit_2', 'NPC_Hit_3', 'NPC_Hit_4', 'NPC_Hit_5', 'NPC_Hit_6', 'NPC_Hit_7', 'NPC_Hit_8', 'NPC_Hit_9', 'NPC_Hit_10', 'NPC_Hit_11'],
    npcKilled:  ['NPC_Killed_1', 'NPC_Killed_2', 'NPC_Killed_3', 'NPC_Killed_4', 'NPC_Killed_5', 'NPC_Killed_6', 'NPC_Killed_7', 'NPC_Killed_8', 'NPC_Killed_9', 'NPC_Killed_10', 'NPC_Killed_11', 'NPC_Killed_12', 'NPC_Killed_13', 'NPC_Killed_14', 'NPC_Killed_15'],
    zombie:     ['Zombie_0', 'Zombie_1', 'Zombie_2', 'Zombie_3', 'Zombie_4'],
    pixie:      ['Pixie'],
    chat:       ['Chat'],
    unlock:     ['Unlock'],
    run:        ['Run'],
    mech:       ['Mech_0'],
    menuOpen:   ['Menu_Open'],
    menuClose:  ['Menu_Close'],
    titleMusic: ['TitleScreenMusic'],
  };

  function init() {
    if (ctx) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = masterVol * MASTER_GAIN; master.connect(ctx.destination); } catch (e) { ctx = null; }
  }

  /** Load a sound file (without .wav extension) */
  function loadSound(name) {
    if (buffers[name] || loading[name]) return loading[name] || Promise.resolve(buffers[name]);
    loading[name] = fetch('sounds/' + name + '.wav')
      .then(r => r.arrayBuffer())
      .then(buf => ctx.decodeAudioData(buf))
      .then(decoded => { buffers[name] = decoded; delete loading[name]; return decoded; })
      .catch(e => { console.warn('Failed to load sound:', name, e); delete loading[name]; return null; });
    return loading[name];
  }

  /** Preload all mapped sounds */
  function preloadAll() {
    init(); // ensure AudioContext exists before loading
    const allNames = new Set();
    for (const arr of Object.values(soundMap)) arr.forEach(n => allNames.add(n));
    return Promise.all([...allNames].map(loadSound));
  }

  /** Play a sound by logical name (e.g. 'dig', 'hit') */
  function playSound(logicalName, opts = {}) {
    if (!on) return;
    init();
    if (!ctx) return;
    const names = soundMap[logicalName];
    if (!names || !names.length) { synthFallback(logicalName); return; }
    const name = names[Math.floor(Math.random() * names.length)];
    const buf = buffers[name];
    if (buf) {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      s.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = (opts.vol || 1) * sfxVol * (masterVol * MASTER_GAIN);
      if (opts.pan !== undefined) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = clamp(opts.pan, -1, 1);
        s.connect(panner); panner.connect(g); g.connect(master);
      } else {
        s.connect(g); g.connect(master);
      }
      if (opts.rate) s.playbackRate.value = opts.rate;
      s.start(t);
    } else {
      // Not loaded yet - trigger load and use synth fallback
      loadSound(name);
      synthFallback(logicalName);
    }
  }

  /* Synthesized fallbacks (original implementation) */
  function tone(freq, dur, type, vol, slide) {
    if (!ctx || !on) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime((vol || 0.5) * sfxVol * (masterVol * MASTER_GAIN), t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  function noise(dur, vol, hp) {
    if (!ctx || !on) return;
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = b;
    const g = ctx.createGain(); g.gain.value = (vol || 0.5) * sfxVol * (masterVol * MASTER_GAIN);
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  function synthFallback(name) {
    switch (name) {
      case 'dig': noise(0.06, 0.5, 600); break;
      case 'swing': tone(300, 0.1, 'sawtooth', 0.15, 0.5); break;
      case 'hit': noise(0.08, 0.7, 300); tone(160, 0.1, 'square', 0.3, 0.5); break;
      case 'hurt': tone(220, 0.25, 'sawtooth', 0.4, 0.4); break;
      case 'kill': tone(180, 0.2, 'square', 0.4, 0.3); noise(0.15, 0.6, 400); break;
      case 'coin': tone(1200, 0.08, 'square', 0.3); setTimeout(() => tone(1700, 0.12, 'square', 0.3), 70); break;
      case 'pickup': tone(900, 0.08, 'triangle', 0.4, 1.4); break;
      case 'jump': tone(250, 0.1, 'triangle', 0.2, 1.8); break;
      case 'ui': tone(600, 0.04, 'square', 0.15); break;
      case 'shoot': noise(0.1, 0.4, 1500); break;
      case 'boom': noise(0.4, 1, 100); tone(70, 0.4, 'sawtooth', 0.6, 0.4); break;
      case 'splash': noise(0.2, 0.4, 2500); break;
      case 'roar': tone(90, 0.8, 'sawtooth', 0.7, 0.5); tone(60, 0.8, 'square', 0.4, 0.5); break;
      case 'heal': tone(500, 0.1, 'sine', 0.4, 1.5); setTimeout(() => tone(800, 0.12, 'sine', 0.4, 1.3), 90); break;
      case 'drink': noise(0.2, 0.4, 3000); break;
      default: noise(0.1, 0.3, 1000);
    }
  }

  const play = {
    dig:        (o) => playSound('dig', o),
    swing:      (o) => playSound('swing', o),
    hit:        (o) => playSound('hit', o),
    hurt:       (o) => playSound('hurt', o),
    kill:       (o) => playSound('kill', o),
    coin:       (o) => playSound('coin', o),
    pickup:     (o) => playSound('pickup', o),
    jump:       (o) => playSound('jump', o),
    ui:         (o) => playSound('ui', o),
    shoot:      (o) => playSound('shoot', o),
    boom:       (o) => playSound('boom', o),
    splash:     (o) => playSound('splash', o),
    roar:       (o) => playSound('roar', o),
    heal:       (o) => playSound('heal', o),
    drink:      (o) => playSound('drink', o),
    doorOpen:   (o) => playSound('doorOpen', o),
    doorClose:  (o) => playSound('doorClose', o),
    grass:      (o) => playSound('grass', o),
    doubleJump: (o) => playSound('doubleJump', o),
    drown:      (o) => playSound('drown', o),
    femaleHit:  (o) => playSound('femaleHit', o),
    npcHit:     (o) => playSound('npcHit', o),
    npcKilled:  (o) => playSound('npcKilled', o),
    zombie:     (o) => playSound('zombie', o),
    pixie:      (o) => playSound('pixie', o),
    chat:       (o) => playSound('chat', o),
    unlock:     (o) => playSound('unlock', o),
    run:        (o) => playSound('run', o),
    mech:       (o) => playSound('mech', o),
    menuOpen:   (o) => playSound('menuOpen', o),
    menuClose:  (o) => playSound('menuClose', o),
  };

  return {
    init, play, preloadAll, loadSound,
    get on() { return on; }, set on(v) { on = v; },
    get volume() { return masterVol; }, set volume(v) { masterVol = v; if (master) master.gain.value = v * MASTER_GAIN; },
    get sfxVolume() { return sfxVol; }, set sfxVolume(v) { sfxVol = v; },
    get musicVolume() { return musicVol; }, set musicVolume(v) { musicVol = v; },
    setVol(v) { masterVol = v; if (master) master.gain.value = v * MASTER_GAIN; }
  };
})();
