/* ============================================================
 * main.js — canvas, input, asset loading, game start, main loop
 * ============================================================ */
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let loaded = 0, assetsReady = false;
G.typed = [];

/* UI.zoomSetting: 0 = Auto (fit the window height), otherwise a fixed 1x..4x */
function resize() {
  const auto = Math.max(1, Math.floor(window.innerHeight / 600));
  const maxZoom = Math.max(1, Math.floor(window.innerHeight / 480));          // never zoom so far that the view is shorter than ~480 game px
  const zoom = UI.zoomSetting > 0 ? Math.min(UI.zoomSetting, maxZoom) : auto;
  G.zoom = zoom; G.view.w = Math.ceil(window.innerWidth / zoom); G.view.h = Math.ceil(window.innerHeight / zoom);
  canvas.width = G.view.w; canvas.height = G.view.h;
  canvas.style.width = G.view.w * zoom + 'px'; canvas.style.height = G.view.h * zoom + 'px';
  Render.init(canvas);
}
window.addEventListener('resize', resize); document.addEventListener('fullscreenchange', resize); resize();

/* ---------- input ---------- */
const M = G.mouse;
function setMouse(e) { const r = canvas.getBoundingClientRect(); M.x = (e.clientX - r.left) / G.zoom; M.y = (e.clientY - r.top) / G.zoom; }
canvas.addEventListener('mousemove', setMouse);
canvas.addEventListener('mousedown', e => { setMouse(e); SFX.init(); if (e.button === 0) { M.l = true; M.lp = true; } if (e.button === 2) { M.r = true; M.rp = true; } e.preventDefault(); });
window.addEventListener('mouseup', e => { if (e.button === 0) M.l = false; if (e.button === 2) M.r = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { M.wheel = e.deltaY > 0 ? 1 : -1; e.preventDefault(); }, { passive: false });
window.addEventListener('blur', () => { G.keys = {}; M.l = M.r = false; if (UI.autoPause && G.mode === 'play' && !G.ui.inv && !G.ui.pause) { G.ui.pause = true; G.paused = true; } });
const PREVENT = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'F1', 'F2', 'F3', 'F4', 'F5']);
window.addEventListener('keydown', e => {
  SFX.init();
  if (PREVENT.has(e.code)) e.preventDefault();
  if (!G.keys[e.code]) G.keyPressed[e.code] = true;
  G.keys[e.code] = true;
  if (e.key === 'Backspace') G.typed.push('Backspace'); else if (e.key === 'Enter') G.typed.push('Enter'); else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) G.typed.push(e.key);
});
window.addEventListener('keyup', e => { G.keys[e.code] = false; });

function closeInv() { const p = G.player; if (p && p.mouseItem) { const left = giveItem(p, p.mouseItem.id, p.mouseItem.n); if (left > 0) spawnItem(p.x + p.w / 2, p.y, p.mouseItem.id, left); p.mouseItem = null; } G.ui.inv = false; G.ui.chest = null; }
let escCooldown = 0;
/* Hotkeys are one-shot: each is consumed the moment it is handled. Previously a key press stayed in G.keyPressed for as long as the
 * game was paused (the buffer is only cleared on frames where the game ticks), so with the inventory open (= paused) Esc was seen
 * again ~10 frames later and closed the inventory right after opening it. */
function hotkeys() {
  const K = G.keyPressed, ui = G.ui;
  const take = code => { const v = K[code]; if (v) K[code] = false; return v; };
  if (escCooldown > 0) escCooldown--;
  if (take('F2')) ui.audit = !ui.audit;
  if (G.mode !== 'play') { if (take('Escape') && ui.audit) ui.audit = false; return; }
  if (take('Escape') && escCooldown === 0) {
    escCooldown = 10; // ~166ms cooldown at 60fps
    if (ui.audit) ui.audit = false;
    else if (ui.help) ui.help = false;
    else if (ui.items) ui.items = false;
    else if (ui.spawn) ui.spawn = false;
    else if (ui.chat) { ui.chat = null; UI.shop = null; }
    else if (ui.pause) { ui.pause = false; G.paused = false; }
    else if (ui.inv) { closeInv(); G.paused = false; }
    else { ui.inv = true; G.paused = true; }
  }
  if (take('F1')) ui.help = !ui.help; if (take('F3')) { ui.items = !ui.items; if (ui.items) ui.inv = true; } if (take('F4')) ui.spawn = !ui.spawn; if (take('F5')) { G.god = !G.god; pushMsg(G.god ? 'God mode on' : 'God mode off', [255, 240, 100]); }
  if (take('KeyQ') && !ui.items) { const p = G.player; for (let i = 0; i < 48; i++) { const s = p.inv[i]; if (s && ITEM[s.id].healLife && !p.hasBuff(21)) { p.life = Math.min(p.lifeMax, p.life + ITEM[s.id].healLife); addBuff(p, 21, 3600); SFX.play.drink(); s.n--; if (s.n <= 0) p.inv[i] = null; break; } } }
  if (ui.items && M.x > G.view.w - 10 * PITCH - 40) { for (const ch of G.typed) { if (ch === 'Backspace') UI.itemFilter = UI.itemFilter.slice(0, -1); else if (/[\w \-']/.test(ch)) UI.itemFilter += ch; } }
}

/* ---------- start a game ---------- */
window.startGame = async function () {
  const st = G.start, sizes = [[1200, 500], [4200, 1200], [6400, 1800], [8400, 2400]], [W, H] = sizes[st.size] || sizes[1];
  const seed = st.seed || ((Math.random() * 1e9) | 0);
  World.seed = seed;
  const status = (t, p) => { UI.status = t; UI.statusP = p || 0; return new Promise(r => setTimeout(r, 0)); };
  await status('Generating world', 0.01);
  try { await Gen.run(seed, W, H, status); } catch (e) { console.error(e); UI.status = 'World generation failed: ' + e.message; const d = document.getElementById('err'); d.style.display = 'block'; d.textContent += 'Gen: ' + e.stack + '\n'; return; }
  Light.skyTop = null; Light.skyDirty = true;
  const p = newPlayer(st.app); p.name = st.name; p.hasBuff = t => p.buffs.some(b => b.t === t);
  p.x = World.spawnX * 16; p.y = (World.spawnY - 3) * 16; p.fallStart = p.y / 16; recalcPlayer(p); p.life = p.lifeMax; p.mana = p.manaMax;
  G.player = p; G.npcs = []; G.projs = []; G.drops = []; G.gores = []; G.dusts = []; G.texts = []; G.msgs = [];
  G.time = 13500; G.dayTime = true; G.day = 1; G.bloodMoon = false; G.tick = 0;
  G.cam.x = p.x - G.view.w / 2; G.cam.y = p.y - G.view.h / 2;
  const guide = NP('Guide'); if (guide) spawnNPC(guide, (World.spawnX + 4) * 16, World.spawnY * 16);
  G.mode = 'play'; pushMsg('Welcome to Terraria, ' + p.name + '!', [255, 240, 100]);
};

/* ---------- settings persistence ---------- */
async function loadSettings() {
  let settings = {};
  try { settings = await SaveDB.loadAllSettings(); } catch (e) { }
  if (settings.volume !== undefined) SFX.volume = clamp(+settings.volume || 0, 0, 1);
  if (settings.sfxVolume !== undefined) SFX.sfxVolume = clamp(+settings.sfxVolume || 0, 0, 1);
  if (settings.soundOn !== undefined) SFX.on = !!settings.soundOn;
  for (const k of ['autoPause', 'autoSave', 'showFPS', 'itemText', 'background', 'parallax']) if (settings[k] !== undefined) UI[k] = !!settings[k];
  if (settings.zoom !== undefined) { UI.zoomSetting = clamp(Math.round(+settings.zoom) || 0, 0, 4); resize(); }
}

/* never throws: a failed save (private window, DB not ready) must not break the menu */
function saveSetting(key, value) {
  try { return SaveDB.saveSetting(key, value).catch(() => { }); } catch (e) { return Promise.resolve(); }
}

/* ---------- loop ---------- */
let last = performance.now(), acc = 0, fpsT = performance.now(), fpsFrames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, now - last); last = now; acc += dt;
  const W = G.view.w, H = G.view.h;
  M.tx = Math.floor((M.x + G.cam.x) / 16); M.ty = Math.floor((M.y + G.cam.y) / 16);
  hotkeys();
  let ran = false;
  if (!assetsReady) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); txt(ctx, `Loading assets ${loaded}/${A.total}`, W / 2, H / 2 - 10, '#fff', 18, 'center'); ctx.fillStyle = '#3a8'; ctx.fillRect(W / 2 - 150, H / 2 + 4, 300 * (loaded / Math.max(1, A.total)), 10);
    return;
  }
  if (G.mode === 'play') {
    if (G.ui.audit) { acc = 0; }
    else if (G.paused) { acc = 0; Render.frame(); }
    else {
      let n = 0;
      while (acc >= 1000 / 60 && n < 3) {
        acc -= 1000 / 60; n++; ran = true;
        const p = G.player;
        if (G.ui.inv && M.lp && !G.uiHover && p.mouseItem && !G.ui.items) { spawnItem(p.x + p.w / 2, p.y, p.mouseItem.id, p.mouseItem.n, p.dir * 3, -2); p.mouseItem = null; M.lp = false; }
        if (G.god) { p.life = p.lifeMax; p.mana = p.manaMax; }
        updateWorld();
        Save.autoSave();
      }
      if (acc > 100) acc = 0;
      Render.frame();
    }
  } else { acc = 0; G.tick++; ran = true; }
  UI.draw(ctx, W, H);
  // FPS counter (Settings > Video > Show FPS)
  fpsFrames++; if (now - fpsT >= 500) { UI.fps = Math.round(fpsFrames * 1000 / (now - fpsT)); fpsFrames = 0; fpsT = now; }
  if (UI.showFPS) txt(ctx, 'FPS: ' + (UI.fps || 0), 8, H - (G.mode === 'play' ? 10 : 30), [255, 255, 120], 13);
  // Input that was not consumed this frame is dropped when nothing will consume it later. While paused (inventory / pause menu open)
  // the game doesn't tick, so clicks, keys and the wheel must be cleared here or they pile up and fire as ghost inputs.
  if (ran || G.mode !== 'play' || G.paused || G.ui.audit) { M.lp = M.rp = false; G.keyPressed = {}; M.wheel = 0; G.typed.length = 0; }
}

Promise.all([A.load((d, t) => { loaded = d; }), document.fonts.load('14px "Andy Bold"').catch(() => { }), SaveDB.init().catch(() => { }), SFX.preloadAll().catch(() => { }), A.loadSheets('assets/spritesheets.json').catch(() => { })]).then(async () => {
  await loadSettings();
  assetsReady = true;
  // debug / test hook: ?auto=tiny starts immediately
  const q = new URLSearchParams(location.search);
  if (q.get('auto')) { G.start = { app: defaultAppearance(), name: 'Tester', size: { tiny: 0, small: 1, medium: 2, large: 3 }[q.get('auto')] || 0 }; G.mode = 'loading'; window.startGame(); }
  else G.mode = 'title';
});
window.__G = G; window.__A = A; window.__UI = UI; window.__Save = Save;
requestAnimationFrame(frame);
