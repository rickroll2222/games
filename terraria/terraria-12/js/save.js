/* ============================================================
 * save.js — World and player save/load system using IndexedDB
 * ============================================================ */
'use strict';

const SaveDB = {
  dbName: 'TerrariaWebClone',
  version: 1,
  db: null,
  ready: false,
};

SaveDB.init = function () {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(SaveDB.dbName, SaveDB.version);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('worlds')) {
        db.createObjectStore('worlds', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('players')) {
        db.createObjectStore('players', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
    req.onsuccess = (e) => {
      SaveDB.db = e.target.result;
      SaveDB.ready = true;
      resolve();
    };
    req.onerror = (e) => reject(e.target.error);
  });
};

SaveDB.saveWorld = function (worldId, data) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('worlds', 'readwrite');
    const store = tx.objectStore('worlds');
    const payload = {
      id: worldId,
      data: data,
      timestamp: Date.now(),
      name: data.name || 'World',
      size: { W: data.W, H: data.H },
    };
    store.put(payload);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

SaveDB.loadWorld = function (worldId) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('worlds', 'readonly');
    const store = tx.objectStore('worlds');
    const req = store.get(worldId);
    req.onsuccess = () => resolve(req.result ? req.result.data : null);
    req.onerror = () => reject(req.error);
  });
};

SaveDB.listWorlds = function () {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('worlds', 'readonly');
    const store = tx.objectStore('worlds');
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result.map(w => ({
      id: w.id,
      name: w.name,
      size: w.size,
      timestamp: w.timestamp,
    })));
    req.onerror = () => reject(req.error);
  });
};

SaveDB.deleteWorld = function (worldId) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('worlds', 'readwrite');
    const store = tx.objectStore('worlds');
    store.delete(worldId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

SaveDB.savePlayer = function (playerId, data) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('players', 'readwrite');
    const store = tx.objectStore('players');
    store.put({ id: playerId, data, timestamp: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

SaveDB.loadPlayer = function (playerId) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('players', 'readonly');
    const store = tx.objectStore('players');
    const req = store.get(playerId);
    req.onsuccess = () => resolve(req.result ? req.result.data : null);
    req.onerror = () => reject(req.error);
  });
};

SaveDB.listPlayers = function () {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('players', 'readonly');
    const store = tx.objectStore('players');
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result.map(p => ({ id: p.id, name: p.data.name, timestamp: p.timestamp })));
    req.onerror = () => reject(req.error);
  });
};

SaveDB.saveSetting = function (key, value) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return reject(new Error('DB not ready'));
    const tx = SaveDB.db.transaction('settings', 'readwrite');
    const store = tx.objectStore('settings');
    store.put({ key, value });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

SaveDB.loadSetting = function (key, defaultValue) {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return resolve(defaultValue);
    const tx = SaveDB.db.transaction('settings', 'readonly');
    const store = tx.objectStore('settings');
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result ? req.result.value : defaultValue);
    req.onerror = () => resolve(defaultValue);
  });
};

SaveDB.loadAllSettings = function () {
  return new Promise((resolve, reject) => {
    if (!SaveDB.ready) return resolve({});
    const tx = SaveDB.db.transaction('settings', 'readonly');
    const store = tx.objectStore('settings');
    const req = store.getAll();
    req.onsuccess = () => resolve(Object.fromEntries(req.result.map(r => [r.key, r.value])));
    req.onerror = () => resolve({});
  });
};

/* ---------- Serialization ---------- */
const Save = {};

Save.serializeWorld = function () {
  const W = World.W, H = World.H;
  // Compress tile data: use Uint8Array for tiles/walls, Uint8Array for liquids
  // For large worlds, we need efficient serialization
  const tileData = new Uint8Array(World.tile);
  const wallData = new Uint8Array(World.wall);
  const liqData = new Uint8Array(World.liq);
  const lavaData = new Uint8Array(World.lava);
  const fxData = new Int16Array(World.fx);
  const fyData = new Int16Array(World.fy);
  const fvData = new Uint8Array(World.fv);

  // Convert to base64 for storage
  const toBase64 = (arr) => {
    let binary = '';
    const bytes = new Uint8Array(arr.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  // Serialize chests
  const chests = World.chests.map(c => ({
    x: c.x, y: c.y,
    items: c.items.map(s => s ? { id: s.id, n: s.n } : null)
  }));

  return {
    name: G.player ? G.player.name : 'World',
    seed: World.seed || 0,
    W, H,
    worldSurface: World.worldSurface,
    rockLayer: World.rockLayer,
    hellLayer: World.hellLayer,
    spawnX: World.spawnX,
    spawnY: World.spawnY,
    time: G.time,
    dayTime: G.dayTime,
    day: G.day,
    bloodMoon: G.bloodMoon,
    biome: Array.from(World.biome),
    heights: Array.from(World.heights),
    tile: toBase64(tileData),
    wall: toBase64(wallData),
    liq: toBase64(liqData),
    lava: toBase64(lavaData),
    fx: toBase64(fxData),
    fy: toBase64(fyData),
    fv: toBase64(fvData),
    hb: toBase64(World.hb), sl: toBase64(World.sl), fn: toBase64(World.fn),
    wfx: toBase64(World.wfx), wfy: toBase64(World.wfy), wfn: toBase64(World.wfn),
    chests,
  };
};

Save.deserializeWorld = function (data) {
  const fromBase64 = (b64, ctor) => {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new ctor(bytes.buffer);
  };

  World.init(data.W, data.H);
  World.seed = data.seed;
  World.worldSurface = data.worldSurface;
  World.rockLayer = data.rockLayer;
  World.hellLayer = data.hellLayer;
  World.spawnX = data.spawnX;
  World.spawnY = data.spawnY;
  World.biome = new Uint8Array(data.biome);
  World.heights = new Int16Array(data.heights);
  World.tile = fromBase64(data.tile, Uint8Array);
  World.wall = fromBase64(data.wall, Uint8Array);
  World.liq = fromBase64(data.liq, Uint8Array);
  World.lava = fromBase64(data.lava, Uint8Array);
  World.fx = fromBase64(data.fx, Int16Array);
  World.fy = fromBase64(data.fy, Int16Array);
  World.fv = fromBase64(data.fv, Uint8Array);
  if (data.wfx) {
    World.hb = fromBase64(data.hb, Uint8Array); World.sl = fromBase64(data.sl, Uint8Array); World.fn = fromBase64(data.fn, Uint8Array);
    World.wfx = fromBase64(data.wfx, Uint8Array); World.wfy = fromBase64(data.wfy, Uint8Array); World.wfn = fromBase64(data.wfn, Uint8Array);
  } else {   // save from a build before source-accurate framing: rebuild frames
    const n = World.tile.length;
    World.hb = new Uint8Array(n); World.sl = new Uint8Array(n); World.fn = new Uint8Array(n);
    World.wfx = new Uint8Array(n); World.wfy = new Uint8Array(n); World.wfn = new Uint8Array(n);
    World.frameAll();
  }
  World.chests = data.chests.map(c => ({
    x: c.x, y: c.y,
    items: c.items.map(s => s ? { id: s.id, n: s.n } : null)
  }));
  World.generated = true;
  if (typeof Gen !== 'undefined' && Gen.repairTrees) Gen.repairTrees();   // fixes floating trees in worlds saved by older builds

  G.time = data.time;
  G.dayTime = data.dayTime;
  G.day = data.day;
  G.bloodMoon = data.bloodMoon;

  Light.skyTop = null;
  Light.skyDirty = true;
  if (typeof Liquid !== 'undefined') { Liquid.reset(); Liquid.rescan(0, 0, World.W, World.H); }
};

Save.serializePlayer = function (p) {
  return {
    name: p.name,
    x: p.x, y: p.y,
    life: p.life, lifeMax: p.lifeMax, lifeMaxBase: p.lifeMaxBase,
    mana: p.mana, manaMax: p.manaMax, manaMaxBase: p.manaMaxBase,
    defense: p.defense,
    inv: p.inv.map(s => s ? { id: s.id, n: s.n } : null),
    armor: p.armor.map(s => s ? { id: s.id, n: s.n } : null),
    vanity: (p.vanity || []).map(s => s ? { id: s.id, n: s.n } : null),
    sel: p.sel,
    buffs: p.buffs.map(b => ({ t: b.t, time: b.time })),
    app: p.app,
    fallStart: p.fallStart,
  };
};

Save.deserializePlayer = function (p, data) {
  p.name = data.name;
  p.x = data.x; p.y = data.y;
  p.life = data.life; p.lifeMax = data.lifeMax; p.lifeMaxBase = data.lifeMaxBase;
  p.mana = data.mana; p.manaMax = data.manaMax; p.manaMaxBase = data.manaMaxBase;
  p.defense = data.defense;
  p.inv = data.inv.map(s => s ? { id: s.id, n: s.n } : null);
  p.armor = data.armor.map(s => s ? { id: s.id, n: s.n } : null);
  p.vanity = [0, 1, 2].map(i => data.vanity && data.vanity[i] ? { id: data.vanity[i].id, n: data.vanity[i].n } : null);
  p.sel = data.sel;
  p.buffs = data.buffs.map(b => ({ t: b.t, time: b.time }));
  p.app = data.app;
  p.fallStart = data.fallStart;
  p.vx = 0; p.vy = 0; p.dir = 1; p.onGround = false;
  p.itemAnim = 0; p.itemTime = 0; p.immune = 0; p.dead = 0;
  p.legFrame = 0; p.legCounter = 0; p.bodyFrame = 0;
  p.wet = false; p.lavaWet = false;
  p.mouseItem = null;
  p.regenT = 0; p.manaT = 0; p.breath = 200;
  recalcPlayer(p);
};

/* ---------- High-level save/load ---------- */
Save.saveGame = async function (worldId) {
  const worldData = Save.serializeWorld();
  const playerData = Save.serializePlayer(G.player);
  worldData.player = playerData;
  await SaveDB.saveWorld(worldId, worldData);
  pushMsg('Game saved!', [100, 255, 100]);
};

Save.loadGame = async function (worldId) {
  const worldData = await SaveDB.loadWorld(worldId);
  if (!worldData) return false;
  Save.deserializeWorld(worldData);
  const p = newPlayer(worldData.player.app);
  Save.deserializePlayer(p, worldData.player);
  G.player = p;
  G.npcs = []; G.projs = []; G.drops = []; G.gores = []; G.dusts = []; G.texts = []; G.msgs = [];
  G.tick = 0;
  const guide = NP('Guide'); if (guide) spawnNPC(guide, (World.spawnX + 4) * 16, World.spawnY * 16);
  G.cam.x = p.x - G.view.w / 2; G.cam.y = p.y - G.view.h / 2;
  G.mode = 'play';
  pushMsg('Welcome back, ' + p.name + '!', [255, 240, 100]);
  return true;
};

Save.quickSave = async function () {
  if (G.mode !== 'play' || !G.player) return;
  const worldId = 'world_' + (World.seed || 'default');
  await Save.saveGame(worldId);
};

Save.autoSave = function () {
  if (UI.autoSave === false) return;                           // Settings > Gameplay > Auto Save
  if (G.mode === 'play' && G.player && G.tick % 3600 === 0) { // every 60 seconds
    Save.quickSave();
  }
};

window.SaveDB = SaveDB;
window.Save = Save;