/* ============================================================
 * ui.js — HUD, inventory, crafting, chests, title, character creator,
 *         item/NPC browsers and asset audit
 * ============================================================ */
'use strict';

const UI = { scroll: 0, craftSel: 0, craftScroll: 0, craftList: [], craftT: 0, tip: null, tab: 0, tabScroll: 0, auditScroll: 0, auditFilter: '', nameBuf: 'Terrarian', drag: null, titleSel: 0, worldSize: 1, craftHold: 0, itemScroll: 0, npcScroll: 0, itemFilter: '', shop: null, status: '', statusP: 0, createRow: 0, seed: 0 };

function txt(ctx, s, x, y, col, size, align) { ctx.font = (size || 14) + 'px "Andy Bold", Arial'; ctx.textAlign = align || 'left'; ctx.fillStyle = '#000'; for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]) ctx.fillText(s, x + dx, y + dy); ctx.fillStyle = col ? (typeof col === 'string' ? col : `rgb(${col[0]},${col[1]},${col[2]})`) : '#fff'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
const inRect = (mx, my, x, y, w, h) => mx >= x && my >= y && mx < x + w && my < y + h;
function panel(ctx, x, y, w, h, a) { ctx.fillStyle = `rgba(30,40,100,${a || 0.82})`; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(0,0,20,.9)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); }
function button(ctx, label, x, y, w, h, size) {
  const M = G.mouse, hov = inRect(M.x, M.y, x, y, w, h);
  panel(ctx, x, y, w, h, hov ? 0.95 : 0.7); txt(ctx, label, x + w / 2, y + h / 2 + 5, hov ? [255, 240, 20] : '#fff', size || 16, 'center');
  if (hov) G.uiHover = true; return hov && M.lp ? (M.lp = false, SFX.play.ui(), true) : false;
}
const SLOT = 44, PITCH = 48;
/* user settings (Settings menu); persisted through saveSetting() and restored by loadSettings() in main.js */
Object.assign(UI, { autoPause: false, autoSave: true, showFPS: false, itemText: true, background: true, parallax: true, zoomSetting: 0, fps: 0 });
/* dimension helpers for spritesheet compatibility */
function iw(im) { return im.naturalWidth || im.width; }
function ih(im) { return im.naturalHeight || im.height; }

/* ---------- item slot ---------- */
function drawItemIcon(ctx, id, x, y, size, n) {
  const im = A.get('Item_' + id); if (!im || !iw(im)) return;
  const w = iw(im), h = ih(im), sc = Math.min(1, (size - 8) / Math.max(w, h));
  const ix0 = Math.floor(x + (size - w * sc) / 2), iy0 = Math.floor(y + (size - h * sc) / 2);
  if (ITEM_TINT[id]) A.drawTinted(ctx, 'Item_' + id, ITEM_TINT[id], ITEM[id].alpha, ix0, iy0, w * sc, h * sc);
  else ctx.drawImage(im, ix0, iy0, w * sc, h * sc);
  if (n > 1) txt(ctx, '' + n, x + 6, y + size - 6, '#fff', 11);
}
function slot(ctx, arr, i, x, y, o) {
  o = o || {}; const M = G.mouse, p = G.player, s = arr[i], S = o.size || SLOT;
  const back = o.back || 'Inventory_Back';
  // the selected slot is simply drawn 10% larger around its centre (no highlight box, as in Terraria 1.2)
  const D = o.sel ? S * 1.1 : S, dx = x - (D - S) / 2, dy = y - (D - S) / 2;
  const bi = A.get(back); ctx.globalAlpha = o.sel ? 1 : (o.alpha || 0.8);
  if (bi && iw(bi)) ctx.drawImage(bi, dx, dy, D, D); else { ctx.fillStyle = '#2a3a8a'; ctx.fillRect(dx, dy, D, D); }
  ctx.globalAlpha = 1; A.bound[back] = 'inventory slot';
  if (s) drawItemIcon(ctx, s.id, dx, dy, D, s.n);
  if (o.num !== undefined) txt(ctx, '' + o.num, dx + 6, dy + 12, [200, 200, 200], 10);
  if (inRect(M.x, M.y, x, y, S, S)) {
    G.uiHover = true;
    if (s) UI.tip = { id: s.id, n: s.n };
    const filt = o.filter ? (it => !it || o.filter(ITEM[it.id])) : (() => true);
    if (M.lp || M.rp) {
      const mi = p.mouseItem;
      if (M.lp) {
        if (G.keys['ShiftLeft'] && s && !mi && o.quick) { const left = o.quick(s); if (left <= 0) arr[i] = null; else s.n = left; SFX.play.ui(); }
        else if (!mi) { if (s) { p.mouseItem = s; arr[i] = null; SFX.play.ui(); } }
        else if (s && s.id === mi.id && maxStack(s.id) > 1) { const m = Math.min(maxStack(s.id) - s.n, mi.n); s.n += m; mi.n -= m; if (!mi.n) p.mouseItem = null; SFX.play.ui(); }
        else if (filt(mi)) { arr[i] = mi; p.mouseItem = s; SFX.play.ui(); }
        if (o.onChange) o.onChange();
      } else if (M.rp) {
        if (s && !mi && (s.id === 599 || s.id === 600 || s.id === 601)) {         // Main.cs: right-click a Present opens it
          const r = rand.next(14);
          if (r === 0 && G.hardMode) arr[i] = { id: 602, n: 1 };
          else arr[i] = { id: r <= 7 ? 586 : 591, n: 20 + rand.next(30) };
          SFX.play.ui(); if (o.onChange) o.onChange();
        }
        else if (!mi && s) { p.mouseItem = { id: s.id, n: 1 }; s.n--; if (s.n <= 0) arr[i] = null; }
        else if (mi && s && s.id === mi.id && mi.n < maxStack(mi.id) && s.n > 0) { mi.n++; s.n--; if (s.n <= 0) arr[i] = null; }
        else if (mi && !s && filt(mi)) { arr[i] = { id: mi.id, n: 1 }; mi.n--; if (!mi.n) p.mouseItem = null; }
        if (o.onChange) o.onChange();
      }
      M.lp = M.rp = false;
    }
  }
}

/* ---------- tooltips ---------- */
function drawTip(ctx, t, w, h) {
  const it = ITEM[t.id]; if (!it) return; const M = G.mouse;
  const lines = [[it.name + (t.n > 1 ? ' (' + t.n + ')' : ''), rarityColor(t.id)]];
  if (it.vanity) lines.push(['Vanity item', [200, 200, 200]]);
  if (it.damage > 0 && !it.pick && !it.axe && !it.hammer || it.damage > 0) lines.push([it.damage + (it.melee ? ' melee' : it.ranged ? ' ranged' : it.magic ? ' magic' : '') + ' damage', '#fff']);
  if (it.knockBack && it.damage) lines.push([(it.knockBack < 1.5 ? 'Extremely weak' : it.knockBack < 3 ? 'Weak' : it.knockBack < 4 ? 'Average' : it.knockBack < 6 ? 'Strong' : 'Very strong') + ' knockback', '#fff']);
  if (it.pick) lines.push([it.pick + '% pickaxe power', '#fff']); if (it.axe) lines.push([it.axe * 5 + '% axe power', '#fff']); if (it.hammer) lines.push([it.hammer + '% hammer power', '#fff']);
  if (it.defense) lines.push([it.defense + ' defense', '#fff']);
  if (it.healLife) lines.push(['Restores ' + it.healLife + ' life', '#fff']); if (it.healMana) lines.push(['Restores ' + it.healMana + ' mana', '#fff']); if (it.mana) lines.push(['Uses ' + it.mana + ' mana', '#fff']);
  if (it.accessory) lines.push(['Equippable', '#fff']);
  if (it.consumable && it.createTile >= 0 || it.createWall > 0) lines.push(['Can be placed', '#fff']);
  if (it.toolTip) lines.push([it.toolTip, '#fff']); if (it.toolTip2) lines.push([it.toolTip2, '#fff']);
  if (it.value && G.ui.chat) { const v = Math.floor(it.value / 5), c = v % 100, s = Math.floor(v / 100) % 100, g = Math.floor(v / 10000) % 100, pl = Math.floor(v / 1000000); lines.push(['Sell price: ' + (pl ? pl + 'p ' : '') + (g ? g + 'g ' : '') + (s ? s + 's ' : '') + (c ? c + 'c' : ''), [255, 230, 150]]); }
  ctx.font = '14px "Andy Bold", Arial'; let tw = 0; for (const l of lines) tw = Math.max(tw, ctx.measureText(l[0]).width);
  const bx = Math.min(M.x + 18, w - tw - 20), by = Math.min(M.y + 18, h - lines.length * 18 - 14);
  lines.forEach((l, i) => txt(ctx, l[0], bx, by + 12 + i * 18, l[1], 14));
}

/* ---------- inventory ---------- */
/* Main.cs: an ammo slot only takes ammo (ammo>0, not notAmmo) or Wire (type 530). Coins are notAmmo, so they never fit. */
const ammoSlotOK = it => !!it && ((it.ammo > 0 && !it.notAmmo) || it.name === 'Wire');
function quickToChest(s) { const c = G.ui.chest; if (!c) return s.n; return addItemToArr(c.items, s.id, s.n, 0, 40); }
function quickToAmmo(s) { return isAmmoItem(s.id) ? addItemToArr(G.player.inv, s.id, s.n, 44, 48) : s.n; }
function quickToInv(s) { return giveItem(G.player, s.id, s.n); }
/* Big outlined text button in a screen corner (the Save & Exit button): grows a little and turns yellow on hover. */
function cornerText(ctx, label, cx, cy, key) {
  const M = G.mouse; ctx.font = '32px "Andy Bold", Arial'; const hw = ctx.measureText(label).width / 2 + 12;
  const hov = inRect(M.x, M.y, cx - hw, cy - 20, hw * 2, 40);
  let sc = UI.mscale[key] || 0.8; sc = hov ? Math.min(0.92, sc + 0.04) : Math.max(0.8, sc - 0.04); UI.mscale[key] = sc;
  menuText(ctx, label, cx, cy, sc, 1, hov ? '#ffe14a' : '#fff');
  if (hov) { G.uiHover = true; if (M.lp) { M.lp = false; SFX.play.ui(); return true; } }
  return false;
}
/* Layout follows Terraria 1.2: 4x10 inventory top-left, small coin + ammo columns and the trash slot to its right, Social / Equip
 * columns anchored to the right edge, crafting list down the left side, "Save & Exit" as plain text in the bottom-right corner. */
UI.inventory = function (ctx, w, h) {
  const p = G.player, M = G.mouse, ui = G.ui, X = 20, Y = 20;
  if (!p.vanity) p.vanity = [null, null, null];
  txt(ctx, 'Inventory', 40, 16, '#fff', 14);
  // main inventory: row 0 is the hotbar. Slot indices: 0-9 hotbar, 10-39 main, 40-43 coins, 44-47 ammo
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
    const i = r * 10 + c;
    slot(ctx, p.inv, i, X + c * PITCH, Y + r * PITCH, { sel: r === 0 && i === p.sel, num: r === 0 ? (c + 1) % 10 : undefined, back: 'Inventory_Back', quick: ui.chest ? quickToChest : quickToAmmo });
  }
  // coins + ammo: two columns of 4 small slots to the right of the grid
  const CS = 32, CP = 34, coinX = X + 10 * PITCH + 18, ammoX = coinX + 38, cy0 = 105;
  txt(ctx, 'Coins', coinX - 2, 97, '#fff', 12); txt(ctx, 'Ammo', ammoX - 2, 97, '#fff', 12);
  for (let k = 0; k < 4; k++) {
    slot(ctx, p.inv, 40 + k, coinX, cy0 + k * CP, { size: CS, back: 'Inventory_Back', filter: it => it && /Coin$/.test(it.name) });
    slot(ctx, p.inv, 44 + k, ammoX, cy0 + k * CP, { size: CS, back: 'Inventory_Back', filter: ammoSlotOK });
  }
  // trash slot: under the last column
  const tx = X + 9 * PITCH, ty = Y + 4 * PITCH, tb = A.get('Inventory_Back'), tr = A.get('Trash');
  ctx.globalAlpha = 0.8; if (ok(tb)) ctx.drawImage(tb, tx, ty, SLOT, SLOT); ctx.globalAlpha = 1;
  if (ok(tr)) ctx.drawImage(tr, tx + (SLOT - iw(tr)) / 2, ty + (SLOT - ih(tr)) / 2);
  if (inRect(M.x, M.y, tx, ty, SLOT, SLOT)) { G.uiHover = true; UI.tipText = ['Trash Can', '']; if (M.lp && p.mouseItem) { p.mouseItem = null; M.lp = false; SFX.play.ui(); } }
  // Social (vanity) + Equip columns, anchored to the right edge
  const EP = clamp(Math.floor((h - 176 - 24) / 8), 36, 48), ES = Math.min(SLOT, EP - 4), ex = w - 90, sx = ex - PITCH, ey = 176;
  txt(ctx, 'Social', sx + ES / 2, 165, '#fff', 12, 'center'); txt(ctx, 'Equip', ex + ES / 2, 165, '#fff', 12, 'center');
  const gear = [it => !!it.headSlot, it => !!it.bodySlot, it => !!it.legSlot], names = ['Helmet', 'Shirt', 'Pants', 'Accessories'];
  for (let k = 0; k < 8; k++) {
    const y = ey + k * EP;
    slot(ctx, p.armor, k, ex, y, { size: ES, back: 'Inventory_Back3', filter: k < 3 ? gear[k] : (it => !!it.accessory), onChange: () => recalcPlayer(p) });
    if (k < 3) slot(ctx, p.vanity, k, sx, y, { size: ES, back: 'Inventory_Back8', filter: gear[k] });
    if (k < 4) txt(ctx, names[k], sx - 10, y + ES / 2 + 5, '#fff', 14, 'right');
  }
  txt(ctx, effDefense(p) + ' Defense', ex - 10, ey + 7 * EP + ES / 2 + 5, '#fff', 14, 'right');
  // Save & Exit: plain outlined text, bottom-right corner
  if (cornerText(ctx, 'Save & Exit', w - 108, h - 26, 'saveexit')) {
    closeInv();       // gives back an item that is being carried on the cursor
    Save.saveGame('world_' + (World.seed || 'default')).then(() => { G.mode = 'title'; UI.mm = 'main'; G.ui.inv = false; G.paused = false; }).catch(() => pushMsg('Could not save the game!', [255, 80, 80]));
  }
  // the inventory block (grid, coins, trash) swallows clicks so they don't swing a tool
  if (inRect(M.x, M.y, X - 6, 6, 10 * PITCH + 100, 4 * PITCH + 64)) G.uiHover = true;
  // chest panel replaces the crafting list while a chest is open
  if (ui.chest) UI.chest(ctx, w, h, X, 300); else UI.crafting(ctx, w, h);
};
UI.chest = function (ctx, w, h, X, Y) {
  const c = G.ui.chest, p = G.player; if (!World.chests.includes(c)) { G.ui.chest = null; return; }
  panel(ctx, X - 6, Y - 22, 10 * PITCH + 12, 4 * PITCH + 70, 0.4); txt(ctx, 'Chest', X, Y - 6, '#fff', 14);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) slot(ctx, c.items, r * 10 + k, X + k * PITCH, Y + r * PITCH, { back: 'Inventory_Back5', quick: quickToInv });
  if (button(ctx, 'Loot All', X, Y + 4 * PITCH + 6, 90, 26, 14)) { for (let i = 0; i < 40; i++) if (c.items[i]) { const left = giveItem(p, c.items[i].id, c.items[i].n); if (left <= 0) c.items[i] = null; else c.items[i].n = left; } }
  if (button(ctx, 'Close', X + 100, Y + 4 * PITCH + 6, 70, 26, 14)) G.ui.chest = null;
  const o = objectOrigin ? null : null; if (Math.hypot((c.x * 16 + 16) - (p.x + p.w / 2), (c.y * 16 + 16) - (p.y + p.h / 2)) > 140) G.ui.chest = null;
};
/* Crafting as in Terraria 1.2: a vertical list down the left side. The selected recipe is large, its ingredients sit to its right,
 * the other recipes shrink away above and below it. Click a recipe to select it, click the selected one to craft (hold to repeat),
 * mouse wheel moves the selection. */
UI.crafting = function (ctx, w, h) {
  const p = G.player, M = G.mouse;
  if (UI.craftT-- <= 0) {
    UI.craftT = 12; const prev = UI.craftList[UI.craftSel]; UI.craftList = availableRecipes(p);
    const i = prev ? UI.craftList.indexOf(prev) : -1; if (i >= 0) UI.craftSel = i;      // keep the same recipe selected when the list changes
  }
  const list = UI.craftList; if (!list.length) return;
  const cx = 46, cy = Math.max(300, Math.round(h * 0.62));
  UI.craftSel = clamp(UI.craftSel, 0, list.length - 1);
  if (M.wheel && inRect(M.x, M.y, 0, cy - 150, 330, 420)) { UI.craftSel = clamp(UI.craftSel + (M.wheel > 0 ? 1 : -1), 0, list.length - 1); M.wheel = 0; }
  const sel = UI.craftSel, rc = list[sel], bi = A.get('Inventory_Back');
  const sizeFor = d => d === 0 ? 52 : Math.max(26, 44 - (Math.abs(d) - 1) * 4);
  const yFor = d => d === 0 ? cy : cy + Math.sign(d) * (50 + (Math.abs(d) - 1) * 46);
  const doCraft = r => { if (recipeAvailable(p, r, nearbyTiles(p))) { craft(p, r); UI.craftT = 0; } };
  for (let d = -6; d <= 8; d++) {
    const idx = sel + d; if (idx < 0 || idx >= list.length) continue;
    const S = sizeFor(d), yc = yFor(d); if (d !== 0 && yc - S / 2 < 310) continue; if (yc + S / 2 > h - 4) continue;
    const x = cx - S / 2, y = yc - S / 2, r = list[idx], hov = inRect(M.x, M.y, x, y, S, S);
    ctx.globalAlpha = d === 0 ? 1 : Math.max(0.35, 0.85 - Math.abs(d) * 0.1); if (ok(bi)) ctx.drawImage(bi, x, y, S, S); ctx.globalAlpha = 1;
    drawItemIcon(ctx, r.out, x, y, S, r.n);
    if (hov) {
      G.uiHover = true; UI.tip = { id: r.out, n: r.n };
      if (M.lp) { M.lp = false; if (d === 0) { UI.craftHold = 0; doCraft(r); } else { UI.craftSel = idx; UI.craftHold = 0; SFX.play.ui(); } }
    }
    if (d === 0) { if (hov && M.l && !M.lp) { if (UI.craftHold++ > 24 && UI.craftHold % 6 === 0) doCraft(r); } else if (!M.l) UI.craftHold = 0; }
  }
  // ingredients of the selected recipe, to its right
  rc.req.forEach(([id, n], k) => {
    const S = 30, x = cx + 34 + k * 40, y = cy - 26;
    ctx.globalAlpha = 0.85; if (ok(bi)) ctx.drawImage(bi, x, y, S, S); ctx.globalAlpha = 1;
    drawItemIcon(ctx, id, x, y, S, n);
    if (inRect(M.x, M.y, x, y, S, S)) { G.uiHover = true; UI.tip = { id, n: 1 }; }
  });
  txt(ctx, 'Crafting', cx + 30, cy + 25, '#fff', 14);
};

/* ---------- HUD ---------- */
UI.hud = function (ctx, w, h) {
  const p = G.player, ui = G.ui;
  // hotbar
  if (!ui.inv) {
    for (let c = 0; c < 10; c++) slot(ctx, p.inv, c, 20 + c * PITCH, 20, { sel: c === p.sel, num: (c + 1) % 10, back: 'Inventory_Back', alpha: 0.75 });
    // selected item's name sits above the bar, centred on it (the inventory screen shows "Inventory" in the same spot)
    const it = p.inv[p.sel]; if (it) txt(ctx, ITEM[it.id].name, 20 + 5 * PITCH - 2, 16, rarityColor(it.id), 14, 'center');
    else txt(ctx, 'Items', 20 + 5 * PITCH - 2, 16, '#fff', 14, 'center');
  }
  // life
  const hx = w - 20, heart = A.get('Heart'), hs = 22;
  txt(ctx, 'Life: ' + Math.ceil(p.life) + '/' + p.lifeMax, hx - 120, 20, '#fff', 14, 'center');
  const nh = Math.ceil(p.lifeMax / 20);
  for (let i = 0; i < nh; i++) { const x = hx - (10 - (i % 10)) * (hs + 2) + 2, y = 30 + Math.floor(i / 10) * (hs + 2), f = clamp((p.life - i * 20) / 20, 0, 1); if (!ok(heart)) { ctx.fillStyle = '#e33'; ctx.globalAlpha = f ? 1 : 0.3; ctx.fillRect(x, y, 18, 18); ctx.globalAlpha = 1; continue; } ctx.globalAlpha = f > 0 ? 1 : 0.3; const s = f > 0 && f < 1 ? 0.5 + f * 0.5 : 1; ctx.drawImage(heart, x + hs * (1 - s) / 2, y + hs * (1 - s) / 2, hs * s, hs * s); }
  ctx.globalAlpha = 1;
  // mana
  const mana = A.get('Mana'), nm = Math.ceil(p.manaMax / 20);
  txt(ctx, 'Mana', hx + 0 - 6, 20, '#fff', 12, 'right');
  for (let i = 0; i < nm; i++) { const f = clamp((p.mana - i * 20) / 20, 0, 1), x = hx - 22 + 10 - 20, y = 60 + 70 + i * 24; if (ok(mana)) { ctx.globalAlpha = f > 0 ? 1 : 0.3; ctx.drawImage(mana, hx - 24, 60 + Math.max(0, Math.floor((nh - 1) / 10)) * 24 + i * 24, 20, 20); } ctx.globalAlpha = 1; }
  // breath
  if (p.breath < 200) { const b = A.get('Bubble'); for (let i = 0; i < Math.ceil(p.breath / 20); i++) if (ok(b)) ctx.drawImage(b, hx - 200 + i * 18, 100); }
  // buffs
  p.buffs.forEach((b, i) => {
    const im = A.get('Buff_' + b.t), x = 20 + i * 36, y = (ui.inv ? 262 : 100); if (!ok(im)) return;
    ctx.drawImage(im, x, y); const sec = Math.ceil(b.time / 60); txt(ctx, sec > 60 ? Math.ceil(sec / 60) + 'm' : sec + 's', x + 16, y + 40, '#fff', 11, 'center');
    if (inRect(G.mouse.x, G.mouse.y, x, y, 32, 32)) { const bi = BuffInfo[b.t]; UI.tipText = [bi ? bi.n : 'Buff', bi ? bi.d : '']; }
  });
  // clock / info
  const iy = ui.inv ? 70 : 0;       // keep clear of the Save & Exit text while the inventory is open
  txt(ctx, G.clockText() + (G.bloodMoon ? ' (Blood Moon)' : ''), w - 20, h - 40 - iy, '#fff', 14, 'right');
  const depth = Math.floor((p.y / 16 - World.worldSurface) * 2); txt(ctx, depth > 0 ? depth + ' ft below' : (-depth) + ' ft above', w - 20, h - 22 - iy, '#fff', 14, 'right');
  // messages
  G.msgs.forEach((m, i) => { if (m.text) txt(ctx, m.text, w / 2, 130 + i * 22, m.color, 16, 'center'); });
  // boss bar
  const boss = G.npcs.find(n => n.boss && !n.dead && !WORM_PART[n.type]);
  if (boss) { const bw = 300, x = w / 2 - bw / 2, y = h - 70; panel(ctx, x - 4, y - 4, bw + 8, 22, 0.7); ctx.fillStyle = '#c22'; ctx.fillRect(x, y, bw * clamp(boss.life / boss.lifeMax, 0, 1), 14); txt(ctx, boss.name, w / 2, y - 8, '#fff', 13, 'center'); }
  // death
  if (p.dead > 0) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, w, h); txt(ctx, 'You were slain...', w / 2, h / 2 - 20, [255, 60, 60], 40, 'center'); txt(ctx, 'Respawning in ' + Math.ceil(p.dead / 60), w / 2, h / 2 + 20, '#fff', 20, 'center'); }
  // hover over NPC names
  for (const n of G.npcs) { const sx = n.x - G.cam.x, sy = n.y - G.cam.y; if (inRect(G.mouse.x, G.mouse.y, sx, sy, n.w, n.h)) { UI.tipText = [n.name + ' (' + Math.max(0, n.life) + '/' + n.lifeMax + ')', n.townNPC ? 'Right-click to talk' : '']; } }
  if (G.mouse.tx !== undefined && ui.help === false && false) { }
};

/* ---------- NPC chat + shop ---------- */
const NPC_HEAD = { 22: 1, 17: 2, 18: 3, 38: 4, 20: 5, 19: 6, 54: 7, 124: 8, 107: 9, 108: 10, 37: 0 };
const SHOPS = {
  Merchant: ['Torch', 'Wooden Arrow', 'Lesser Healing Potion', 'Mining Helmet', 'Rope', 'Recall Potion', 'Iron Pickaxe', 'Wooden Hammer', 'Copper Axe', 'Wood'],
  'Arms Dealer': ['Musket Ball', 'Flintlock Pistol', 'Minishark', 'Shotgun', 'Handgun'],
  Dryad: ['Grass Seeds', 'Corrupt Seeds', 'Pumpkin Seed', 'Mushroom Grass Seeds', 'Jungle Grass Seeds'],
  Demolitionist: ['Bomb', 'Dynamite', 'Grenade', 'Explosives'], Clothier: ['Top Hat', 'Tuxedo Shirt', 'Tuxedo Pants'],
};
UI.chat = function (ctx, w, h) {
  const c = G.ui.chat, p = G.player; if (!c) return; const n = c.npc;
  if (n.dead || Math.hypot(n.x - p.x, n.y - p.y) > 300) { G.ui.chat = null; UI.shop = null; return; }
  const bw = 440, bx = w / 2 - bw / 2, by = h - 200; panel(ctx, bx, by, bw, 110, 0.9);
  const hi = A.get('NPC_Head_' + (NPC_HEAD[n.type] !== undefined ? NPC_HEAD[n.type] : 0)); if (ok(hi)) ctx.drawImage(hi, bx + 10, by + 10);
  txt(ctx, n.name, bx + 60, by + 24, [255, 240, 100], 15);
  // wrap
  ctx.font = '14px "Andy Bold", Arial'; const words = c.text.split(' '); let line = '', yy = by + 46;
  for (const wd of words) { if (ctx.measureText(line + wd).width > bw - 80) { txt(ctx, line, bx + 60, yy, '#fff', 14); line = ''; yy += 18; } line += wd + ' '; } txt(ctx, line, bx + 60, yy, '#fff', 14);
  let bxx = bx + 14;
  if (SHOPS[n.name] && button(ctx, 'Shop', bxx, by + 80, 70, 24, 14)) UI.shop = UI.shop ? null : n.name, bxx += 80;
  else if (SHOPS[n.name]) bxx += 80;
  if (n.name === 'Nurse') { const cost = Math.max(0, Math.ceil((p.lifeMax - p.life) * 5)); if (button(ctx, 'Heal (' + Math.floor(cost / 100) + 's ' + cost % 100 + 'c)', bxx, by + 80, 130, 24, 13) && cost <= coinTotal(p) && cost > 0) { addCoinsValue(p, -cost); p.life = p.lifeMax; SFX.play.heal(); c.text = 'You look better already.'; } bxx += 140; }
  if (button(ctx, 'Close', bx + bw - 84, by + 80, 70, 24, 14)) { G.ui.chat = null; UI.shop = null; }
  if (UI.shop === n.name) {
    const items = SHOPS[n.name].map(IT).filter(Boolean), sx = bx, sy = by - 20 - Math.ceil(items.length / 5) * PITCH;
    panel(ctx, sx - 6, sy - 6, 5 * PITCH + 12, Math.ceil(items.length / 5) * PITCH + 12, 0.8);
    items.forEach((id, i) => { const x = sx + (i % 5) * PITCH, y = sy + Math.floor(i / 5) * PITCH, bi = A.get('Inventory_Back'); if (ok(bi)) ctx.drawImage(bi, x, y, SLOT, SLOT); drawItemIcon(ctx, id, x, y, SLOT, 1); if (inRect(G.mouse.x, G.mouse.y, x, y, SLOT, SLOT)) { G.uiHover = true; UI.tip = { id, n: 1 }; const price = Math.max(1, ITEM[id].value || 50); txt(ctx, 'Buy: ' + Math.floor(price / 100) + 's ' + price % 100 + 'c', x, y - 4, '#ffe', 11); if (G.mouse.lp && coinTotal(p) >= price) { G.mouse.lp = false; addCoinsValue(p, -price); const left = giveItem(p, id, ITEM[id].maxStack > 1 && ITEM[id].ammo ? 1 : 1); if (left) spawnItem(p.x, p.y, id, 1); SFX.play.coin(); } } });
  }
  if (inRect(G.mouse.x, G.mouse.y, bx, by, bw, 110)) G.uiHover = true;
};

/* ---------- item browser / npc spawner ---------- */
UI.itemBrowser = function (ctx, w, h) {
  const M = G.mouse, bw = 10 * PITCH + 20, bh = h - 120, bx = w - bw - 20, by = 100;
  panel(ctx, bx, by, bw, bh, 0.9); txt(ctx, 'Item Browser — click to take (wheel scrolls; type to filter)', bx + 10, by + 18, '#fff', 13);
  txt(ctx, 'Filter: ' + UI.itemFilter + '_', bx + 10, by + 36, [255, 240, 100], 13);
  const ids = Object.keys(ITEM).map(Number).filter(i => i > 0 && ITEM[i].name && (!UI.itemFilter || ITEM[i].name.toLowerCase().includes(UI.itemFilter.toLowerCase())));
  const rows = Math.floor((bh - 60) / PITCH), maxS = Math.max(0, Math.ceil(ids.length / 10) - rows);
  if (inRect(M.x, M.y, bx, by, bw, bh) && M.wheel) { UI.itemScroll = clamp(UI.itemScroll + (M.wheel > 0 ? 2 : -2), 0, maxS); M.wheel = 0; } UI.itemScroll = clamp(UI.itemScroll, 0, maxS);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 10; c++) {
    const i = (r + UI.itemScroll) * 10 + c; if (i >= ids.length) break; const x = bx + 10 + c * PITCH, y = by + 46 + r * PITCH, bi = A.get('Inventory_Back'); if (ok(bi)) { ctx.globalAlpha = .7; ctx.drawImage(bi, x, y, SLOT, SLOT); ctx.globalAlpha = 1; }
    drawItemIcon(ctx, ids[i], x, y, SLOT, 0);
    if (inRect(M.x, M.y, x, y, SLOT, SLOT)) { G.uiHover = true; UI.tip = { id: ids[i], n: 1 }; if (M.lp || M.rp) { const ms = maxStack(ids[i]); G.player.mouseItem = { id: ids[i], n: M.rp ? 1 : ms }; M.lp = M.rp = false; SFX.play.ui(); } }
  }
  if (inRect(M.x, M.y, bx, by, bw, bh)) G.uiHover = true;
};
UI.npcBrowser = function (ctx, w, h) {
  const M = G.mouse, bw = 340, bh = h - 120, bx = 20, by = 100;
  panel(ctx, bx, by, bw, bh, 0.9); txt(ctx, 'NPC Spawner — click to spawn near you', bx + 10, by + 18, '#fff', 13);
  const ids = Object.keys(DATA.npcs).map(Number).filter(i => DATA.npcs[i].name && !(WORM_PART[i]));
  const rows = Math.floor((bh - 40) / 22), maxS = Math.max(0, ids.length - rows);
  if (inRect(M.x, M.y, bx, by, bw, bh) && M.wheel) { UI.npcScroll = clamp(UI.npcScroll + (M.wheel > 0 ? 3 : -3), 0, maxS); M.wheel = 0; } UI.npcScroll = clamp(UI.npcScroll, 0, maxS);
  for (let r = 0; r < rows; r++) { const i = r + UI.npcScroll; if (i >= ids.length) break; const y = by + 34 + r * 22, hov = inRect(M.x, M.y, bx + 6, y - 12, bw - 12, 20); txt(ctx, ids[i] + ': ' + DATA.npcs[ids[i]].name, bx + 12, y + 2, hov ? [255, 240, 20] : '#fff', 13); if (hov) { G.uiHover = true; if (M.lp) { M.lp = false; const p = G.player; spawnNPC(ids[i], p.x + 160 * p.dir, p.y); SFX.play.ui(); } } }
  if (inRect(M.x, M.y, bx, by, bw, bh)) G.uiHover = true;
};

/* ---------- asset audit / test lab ---------- */
const AUDIT_CATS = [['All', null], ['Items', /^Item_/], ['NPCs', /^NPC_(?!Head)/], ['Projectiles', /^Projectile_/], ['Gore', /^Gore_/], ['Tiles', /^Tiles_/], ['Walls', /^Wall_/], ['Armor', /^(Armor_|Female_Body)/], ['Player', /^(Player_|Skin_|Female_|Arm_)/], ['Buffs', /^Buff_/], ['Backdrops', /^(Background_|Cloud|Star|Sun|Moon|Tree_|Shroom|Liquid)/], ['Other', /^(?!Item_|NPC_(?!Head)|Projectile_|Gore_|Tiles_|Wall_|Armor_|Female_Body|Player_|Skin_|Female_|Arm_|Buff_|Background_|Cloud|Star|Sun|Moon|Tree_|Shroom|Liquid)/]];
UI.audit = function (ctx, w, h) {
  const M = G.mouse; ctx.fillStyle = 'rgba(8,12,40,.96)'; ctx.fillRect(0, 0, w, h);
  const names = Object.keys(A.img); let bound = 0, drawn = 0, loaded = 0; for (const n of names) { if (A.bound[n]) bound++; if (A.drawn[n]) drawn++; if (A.has(n)) loaded++; }
  txt(ctx, `ASSET AUDIT — total ${names.length} | loaded ${loaded} | bound to game systems ${bound} | drawn at runtime ${drawn}`, 20, 28, '#fff', 15);
  txt(ctx, 'Every thumbnail below is drawn by this screen, so opening each tab marks those textures as drawn. F2 / Esc closes.', 20, 48, [180, 200, 255], 12);
  let x = 20; AUDIT_CATS.forEach((c, i) => { const bw = ctx.measureText(c[0]).width + 24; if (button(ctx, c[0], x, 58, Math.max(60, bw), 24, 13)) { UI.tab = i; UI.auditScroll = 0; } if (i === UI.tab) { ctx.strokeStyle = '#ffe14a'; ctx.strokeRect(x, 58, Math.max(60, bw), 24); } x += Math.max(60, bw) + 6; });
  const re = AUDIT_CATS[UI.tab][1], list = names.filter(n => !re || re.test(n)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const cell = 72, cols = Math.max(1, Math.floor((w - 40) / cell)), rows = Math.floor((h - 130) / cell), maxS = Math.max(0, Math.ceil(list.length / cols) - rows);
  if (M.wheel) { UI.auditScroll = clamp(UI.auditScroll + (M.wheel > 0 ? 2 : -2), 0, maxS); M.wheel = 0; } UI.auditScroll = clamp(UI.auditScroll, 0, maxS);
  txt(ctx, `${list.length} images — scroll ${UI.auditScroll + 1}/${maxS + 1}`, 20, 104, '#fff', 12);
  let hover = null;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = (r + UI.auditScroll) * cols + c; if (i >= list.length) break; const n = list[i], x0 = 20 + c * cell, y0 = 114 + r * cell, im = A.get(n);
    ctx.fillStyle = A.bound[n] ? 'rgba(40,90,40,.6)' : 'rgba(90,40,40,.5)'; ctx.fillRect(x0, y0, cell - 4, cell - 4);
    if (ok(im)) { const s = Math.min(1, (cell - 10) / iw(im), (cell - 10) / ih(im)); const dw = iw(im) * s, dh = ih(im) * s; ctx.drawImage(im, 0, 0, iw(im), ih(im), x0 + (cell - 4 - dw) / 2, y0 + (cell - 4 - dh) / 2, dw, dh); }
    if (inRect(M.x, M.y, x0, y0, cell - 4, cell - 4)) hover = n;
  }
  if (hover) { const im = A.img[hover]; txt(ctx, hover + (im ? ` ${iw(im)}x${ih(im)}` : '') + (A.bound[hover] ? ' — ' + A.bound[hover] : ' — (not bound by gameplay)'), 20, h - 14, [255, 240, 100], 13); }
  G.uiHover = true;
};

/* ---------- title screen ---------- */
const HAIR_COUNT = 36;
const PALETTES = {
  hairColor: [[215, 90, 55], [60, 40, 25], [20, 20, 20], [230, 200, 90], [200, 200, 200], [150, 60, 150], [60, 100, 200], [90, 170, 90], [200, 50, 50], [240, 140, 60]],
  skin: [[255, 125, 90], [240, 160, 120], [200, 130, 90], [150, 100, 70], [110, 70, 50], [255, 210, 180], [90, 160, 90]],
  eye: [[105, 90, 75], [60, 120, 200], [60, 160, 80], [120, 80, 40], [100, 100, 100], [200, 50, 50]],
  shirt: [[175, 165, 140], [200, 60, 60], [60, 100, 200], [60, 160, 80], [230, 200, 60], [90, 60, 130], [40, 40, 40], [240, 240, 240]],
  undershirt: [[160, 180, 215], [200, 120, 120], [120, 200, 140], [220, 200, 120], [90, 90, 90], [240, 240, 240]],
  pants: [[255, 230, 175], [60, 80, 140], [90, 60, 40], [40, 40, 40], [140, 50, 50], [60, 120, 70]],
  shoes: [[160, 105, 60], [60, 40, 30], [30, 30, 30], [200, 200, 200], [180, 50, 50]],
};
UI.cycle = (app, key, dir) => { const pal = PALETTES[key]; let i = pal.findIndex(c => c[0] === app[key][0] && c[1] === app[key][1] && c[2] === app[key][2]); i = (i + dir + pal.length) % pal.length; app[key] = pal[i].slice(); };
/* ---- Title screen / character creation, laid out as in Main.DrawMenu ----
 * Items are centred at w/2, start at y=`num`, spaced `dy`; text is Andy Bold drawn in 5 passes (black at +-2, then white);
 * idle items sit at scale 0.8 / 60% alpha and grow to 1.0 / full alpha on hover. */
UI.mm = 'main'; UI.mscale = {}; UI.logo = { rot: 0, rs: 0, rd: 1, sc: 1, ss: 0, sd: 1 };
UI.chars = (() => { try { return JSON.parse(localStorage.getItem('tw_chars') || '[]'); } catch (e) { return []; } })();
UI.saveChars = () => { try { localStorage.setItem('tw_chars', JSON.stringify(UI.chars)); } catch (e) {} };
function menuText(ctx, s, cx, cy, scale, alpha, col, px) {
  ctx.font = Math.round((px || 40) * scale) + 'px "Andy Bold", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = alpha; ctx.fillStyle = '#000';
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillText(s, cx + dx, cy + dy);
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, cx, cy); ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
/** items: [{t, fixed, col, base}] ; returns clicked index or -1 */
function menuList(ctx, w, items, y0, dy, base) {
  let clicked = -1; const M = G.mouse;
  // keep the whole list on screen when the view is short (e.g. a high Zoom setting): slide it up, then squeeze the spacing
  const H = G.view.h, n = items.length;
  if (y0 + n * dy > H - 16) { y0 = Math.max(110, H - 16 - n * dy); if (y0 + n * dy > H - 16) dy = Math.max(28, (H - 16 - y0) / n); }
  items.forEach((it, i) => {
    if (!it || it.t === null) return; const cy = y0 + dy * i + dy / 2 - 10, bs = (it.base || base || 1);
    ctx.font = Math.round(40 * bs) + 'px "Andy Bold", Arial'; const tw = ctx.measureText(it.t).width / 2 + 12;
    const hov = !it.fixed && M.x > w / 2 - tw && M.x < w / 2 + tw && M.y > cy - dy / 2 && M.y < cy + dy / 2, key = UI.mm + i;
    let sc = UI.mscale[key] || 0.8; sc = hov ? Math.min(1, sc + 0.02) : Math.max(0.8, sc - 0.02); if (hov && sc === 0.82) SFX.play.ui(); UI.mscale[key] = sc;
    menuText(ctx, it.t, w / 2, cy, sc * bs, it.fixed ? 1 : Math.min(1, sc * 2 - 1), it.col);
    if (hov) { G.uiHover = true; if (M.lp) { M.lp = false; SFX.play.ui(); clicked = i; } }
  });
  return clicked;
}
function titleBackdrop(ctx, w, h) {
  G.dayTime = true; G.time = 18000;
  ctx.fillStyle = '#4a8fe0'; ctx.fillRect(0, 0, w, h); const g = A.get('Background_0'); if (ok(g)) ctx.drawImage(g, 0, 0, iw(g), Math.min(ih(g), 600), 0, 0, w, h);
  const sx = G.tick * 2;       // menu camera scrolls 2px per frame
  for (let i = 0; i < 6; i++) { const im = A.get('Cloud_' + (i % 4)); if (ok(im)) ctx.drawImage(im, Math.floor((((i * 311 - sx * 0.1) % (w + 400)) + w + 400) % (w + 400)) - 200, 40 + (i * 53) % 220); }
  for (let L = 0; L < 3; L++) { const im = UI.background === false ? null : A.get('Background_' + BG[0][L]); if (ok(im)) { const f = [0.12, 0.22, 0.38][L], off = -(sx * f) % iw(im); for (let x = off - iw(im); x < w; x += iw(im)) ctx.drawImage(im, Math.floor(x), h - ih(im) - 20 + L * 30); } }
  // logo wobble (Main.DrawMenu): rotation +-0.1, scale 0.9..1.1
  const L = UI.logo; L.rot += L.rs * 3e-5; if (L.rot > 0.1) L.rd = -1; else if (L.rot < -0.1) L.rd = 1;
  if (L.rs < 20 && L.rd === 1) L.rs++; else if (L.rs > -20 && L.rd === -1) L.rs--;
  L.sc += L.ss * 1e-5; if (L.sc > 1.1) L.sd = -1; else if (L.sc < 0.9) L.sd = 1;
  if (L.ss < 50 && L.sd === 1) L.ss++; else if (L.ss > -50 && L.sd === -1) L.ss--;
  const lg = A.get('Logo');
  if (ok(lg)) { ctx.save(); ctx.translate(w / 2, 100); ctx.rotate(L.rot); ctx.scale(L.sc, L.sc); ctx.drawImage(lg, -iw(lg) / 2, -ih(lg) / 2); ctx.restore(); }
}
UI.title = function (ctx, w, h) {
  titleBackdrop(ctx, w, h);
  txt(ctx, GAME_NAME + ' ' + GAME_VERSION, 8, h - 10, '#fff', 14);       // version, bottom-left
  const M = G.mouse, back = { t: 'Back' };
  if (G.mode === 'loading') {
    menuText(ctx, UI.status || 'Generating world', w / 2, 270, 0.7, 1); ctx.fillStyle = '#000'; ctx.fillRect(w / 2 - 182, 296, 364, 18); ctx.fillStyle = '#3a8'; ctx.fillRect(w / 2 - 180, 298, 360 * UI.statusP, 14);
  } else if (UI.mm === 'main') {
    const c = menuList(ctx, w, [{ t: 'Single Player' }, { t: 'Multiplayer', fixed: true, col: '#888' }, { t: 'Settings' }, { t: 'Exit' }], 250, 80);
    if (c === 0) UI.mm = UI.chars.length ? 'players' : 'create'; if (c === 0 && !UI.chars.length) { G.app = defaultAppearance(); UI.nameBuf = ''; }
    if (c === 2) UI.mm = 'settings'; if (c === 3) { try { window.close(); } catch (e) {} }
  } else if (UI.mm === 'settings') {
    const c = menuList(ctx, w, [
      { t: 'Video Settings' },
      { t: 'Audio Settings' },
      { t: 'Controls' },
      { t: 'Gameplay' },
      { t: 'Asset Audit' },
      back
    ], 250, 50);
    if (c === 0) UI.mm = 'settings_video';
    else if (c === 1) UI.mm = 'settings_audio';
    else if (c === 2) UI.mm = 'settings_controls';
    else if (c === 3) UI.mm = 'settings_gameplay';
    else if (c === 4) G.ui.audit = true;
    else if (c === 5) UI.mm = 'main';
  } else if (UI.mm === 'settings_video') {
    const onoff = v => v ? 'On' : 'Off';
    const c = menuList(ctx, w, [
      { t: 'Zoom: ' + (UI.zoomSetting ? UI.zoomSetting + 'x' : 'Auto (' + G.zoom + 'x)') },
      { t: 'Fullscreen: ' + onoff(document.fullscreenElement) },
      { t: 'Background: ' + onoff(UI.background) },
      { t: 'Parallax: ' + onoff(UI.parallax) },
      { t: 'Show FPS: ' + onoff(UI.showFPS) },
      back
    ], 250, 50);
    if (c === 0) {
      const maxZoom = Math.max(1, Math.floor(window.innerHeight / 480));     // only offer zoom levels the window can actually show
      do { UI.zoomSetting = (UI.zoomSetting + 1) % 5; } while (UI.zoomSetting > maxZoom);
      resize(); saveSetting('zoom', UI.zoomSetting);
    }
    else if (c === 1) { try { if (document.fullscreenElement) document.exitFullscreen(); else canvas.requestFullscreen().catch(() => { }); } catch (e) { } }
    else if (c === 2) { UI.background = !UI.background; saveSetting('background', UI.background); }
    else if (c === 3) { UI.parallax = !UI.parallax; saveSetting('parallax', UI.parallax); }
    else if (c === 4) { UI.showFPS = !UI.showFPS; saveSetting('showFPS', UI.showFPS); }
    else if (c === 5) UI.mm = 'settings';
  } else if (UI.mm === 'settings_audio') {
    const step = v => { const n = Math.round(v * 10) + 1; return (n > 10 ? 0 : n) / 10; };     // 0,10,...,100% then back to 0
    const c = menuList(ctx, w, [
      { t: 'Master Volume: ' + Math.round(SFX.volume * 100) + '%' },
      { t: 'SFX Volume: ' + Math.round(SFX.sfxVolume * 100) + '%' },
      { t: 'Sound: ' + (SFX.on ? 'On' : 'Off') },
      back
    ], 250, 50);
    if (c === 0) { SFX.volume = step(SFX.volume); saveSetting('volume', SFX.volume); SFX.play.pickup(); }
    else if (c === 1) { SFX.sfxVolume = step(SFX.sfxVolume); saveSetting('sfxVolume', SFX.sfxVolume); SFX.play.pickup(); }
    else if (c === 2) { SFX.on = !SFX.on; saveSetting('soundOn', SFX.on); }
    else if (c === 3) UI.mm = 'settings';
  } else if (UI.mm === 'settings_controls') {
    const c = menuList(ctx, w, [
      { t: 'Move: A/D or Arrow Keys' },
      { t: 'Jump: W/Space/Up' },
      { t: 'Down: S/Down' },
      { t: 'Use/Attack: Left Click' },
      { t: 'Interact: Right Click' },
      { t: 'Inventory: Esc' },
      { t: 'Quick Heal: Q' },
      { t: 'Hotbar: 1-0 / Wheel' },
      back
    ], 220, 40, 0.8);
    if (c === 8) UI.mm = 'settings';
  } else if (UI.mm === 'settings_gameplay') {
    const onoff = v => v ? 'On' : 'Off';
    const c = menuList(ctx, w, [
      { t: 'Auto Pause: ' + onoff(UI.autoPause) },
      { t: 'Auto Save: ' + onoff(UI.autoSave) },
      { t: 'Show Item Text: ' + onoff(UI.itemText) },
      back
    ], 250, 50);
    if (c === 0) { UI.autoPause = !UI.autoPause; saveSetting('autoPause', UI.autoPause); }
    else if (c === 1) { UI.autoSave = !UI.autoSave; saveSetting('autoSave', UI.autoSave); }
    else if (c === 2) { UI.itemText = !UI.itemText; saveSetting('itemText', UI.itemText); }
    else if (c === 3) UI.mm = 'settings';
  } else if (UI.mm === 'players') {
    const items = UI.chars.slice(0, 5).map(c => ({ t: c.name })); items.push({ t: 'Create Character' }, back);
    const c = menuList(ctx, w, items, 200, 50, 0.9);
    if (c >= 0 && c < UI.chars.length) { UI.sel = c; UI.mm = 'world'; } else if (c === items.length - 2) { G.app = defaultAppearance(); G.app.hair = rand.next(36); UI.nameBuf = ''; UI.mm = 'create'; } else if (c === items.length - 1) UI.mm = 'main';
    // delete with right click on a name
    if (M.rp) { const i = Math.floor((M.y - 200) / 50); if (i >= 0 && i < UI.chars.length && Math.abs(M.x - w / 2) < 120) { UI.chars.splice(i, 1); UI.saveChars(); } }
    txt(ctx, 'Right-click a character to delete', w / 2, h - 20, [200, 200, 200], 14, 'center');
  } else if (UI.mm === 'world') {
    if (!UI.loadList) { UI.loadList = []; SaveDB.listWorlds().then(list => { UI.loadList = list; }).catch(() => { UI.loadList = []; }); }
    const items = (UI.loadList || []).map(w => ({ t: w.name + ' (' + w.size.W + 'x' + w.size.H + ')' }));
    items.push({ t: 'Create New World...' }, back);
    const c = menuList(ctx, w, items, 200, 50, 0.9);
    if (c >= 0 && c < (UI.loadList || []).length) {
      const world = UI.loadList[c];
      UI.status = 'Loading world...'; UI.statusP = 0; G.mode = 'loading';
      const ch = UI.chars[UI.sel];
      G.start = { app: JSON.parse(JSON.stringify(ch.app)), name: ch.name, size: 0, seed: world.seed || 0 };
      Save.loadGame(world.id).then(ok => { if (!ok) { UI.mm = 'main'; UI.status = 'Failed to load'; } });
    } else if (c === items.length - 2) { UI.mm = 'worldSize'; }
    else if (c === items.length - 1) UI.mm = 'players';
  } else if (UI.mm === 'worldSize') {
    menuText(ctx, 'Select world size', w / 2, 215, 0.6, 1);
    const c = menuList(ctx, w, [{ t: 'Small' }, { t: 'Medium' }, { t: 'Large' }, { t: 'Tiny (test)', base: 0.8 }, back], 240, 50);
    if (c >= 0 && c <= 3) { UI.worldSize = [1, 2, 3, 0][c]; const ch = UI.chars[UI.sel]; G.start = { app: JSON.parse(JSON.stringify(ch.app)), name: ch.name, size: UI.worldSize, seed: (Math.random() * 1e9) | 0 }; G.mode = 'loading'; window.startGame(); } else if (c === 4) UI.mm = 'world';
  } else UI.creator(ctx, w, h);
  if (G.ui.audit) UI.audit(ctx, w, h);
};
/* creator screens: Main.menuMode 2 (hub), 17 hair, 18 eyes, 19 skin, 20 clothes, 21-24 clothing colours, 3 name */
function drawPreview(ctx, w, app, y) { Render.drawChar(ctx, Math.round(w / 2 - 20), y, app, [null, null, null], 0, 1, {}); }
function colorSliders(ctx, w, y, app, key) {
  const M = G.mouse, c = app[key], x0 = w / 2 - 100, names = ['R', 'G', 'B'];
  for (let i = 0; i < 3; i++) {
    const yy = y + i * 34; txt(ctx, names[i], x0 - 24, yy + 15, '#fff', 20); txt(ctx, '' + c[i], x0 + 214, yy + 15, '#fff', 20);
    const g = ctx.createLinearGradient(x0, 0, x0 + 200, 0), lo = [0, 0, 0], hi = [0, 0, 0]; lo[i] = 0; hi[i] = 255; for (let k = 0; k < 3; k++) if (k !== i) { lo[k] = hi[k] = c[k]; }
    g.addColorStop(0, `rgb(${lo})`); g.addColorStop(1, `rgb(${hi})`); ctx.fillStyle = '#000'; ctx.fillRect(x0 - 2, yy - 2, 204, 24); ctx.fillStyle = g; ctx.fillRect(x0, yy, 200, 20);
    ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(x0 + c[i] / 255 * 200) - 2, yy - 4, 4, 28); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(x0 + c[i] / 255 * 200) - 2.5, yy - 4.5, 5, 29);
    if (M.l && M.x >= x0 - 8 && M.x <= x0 + 208 && M.y >= yy - 6 && M.y <= yy + 26) { c[i] = clamp(Math.round((M.x - x0) / 200 * 255), 0, 255); G.uiHover = true; }
  }
}
UI.creator = function (ctx, w, h) {
  const app = G.app, m = UI.mm, back = { t: 'Back' };
  const sub = { hair: ['Hair', 'hairColor', 'Hair Color'], eyes: ['', 'eye', 'Eye Color'], skin: ['', 'skin', 'Skin Color'], shirt: ['', 'shirt', 'Shirt Color'], undershirt: ['', 'undershirt', 'Undershirt Color'], pants: ['', 'pants', 'Pants Color'], shoes: ['', 'shoes', 'Shoe Color'] };
  if (m === 'create') {
    drawPreview(ctx, w, app, 168);
    const c = menuList(ctx, w, [{ t: 'Hair' }, { t: 'Eyes' }, { t: 'Skin' }, { t: 'Clothes' }, { t: app.female ? 'Female' : 'Male' }, { t: 'Random', base: 1.1 }, { t: 'Create', base: 1.1 }, back], 236, 36, 0.9);
    if (c === 0) UI.mm = 'hair'; if (c === 1) UI.mm = 'eyes'; if (c === 2) UI.mm = 'skin'; if (c === 3) UI.mm = 'clothes'; if (c === 4) app.female = !app.female;
    if (c === 5) { const rc = () => [rand.next(60, 255), rand.next(60, 255), rand.next(60, 255)]; app.hair = rand.next(36); app.hairColor = rc(); app.eye = rc(); app.eye = app.eye.map(v => v >> 1); app.shirt = rc(); app.undershirt = rc(); app.pants = rc(); app.shoes = rc(); const f = rand.next(75, 125) / 100; app.skin = [Math.min(255, rand.next(240, 255) * f) | 0, rand.next(110, 140) * f | 0, rand.next(75, 110) * f | 0]; }
    if (c === 6) UI.mm = 'name'; if (c === 7) UI.mm = UI.chars.length ? 'players' : 'main';
  } else if (m === 'clothes') {
    drawPreview(ctx, w, app, 168);
    const c = menuList(ctx, w, [{ t: 'Shirt' }, { t: 'Undershirt' }, { t: 'Pants' }, { t: 'Shoes' }, back], 260, 50);
    if (c >= 0 && c < 4) UI.mm = ['shirt', 'undershirt', 'pants', 'shoes'][c]; if (c === 4) UI.mm = 'create';
  } else if (sub[m]) {
    const [lbl, key, title] = sub[m]; drawPreview(ctx, w, app, 168);
    const items = m === 'hair' ? [{ t: 'Hair ' + (app.hair + 1) }, { t: title, fixed: true }, back] : [{ t: '', fixed: true }, { t: title, fixed: true }, back];
    const c = menuList(ctx, w, items, 236, 60);
    if (m === 'hair' && c === 0) app.hair = (app.hair + 1) % 36; if (m === 'hair' && G.mouse.rp && Math.abs(G.mouse.x - w / 2) < 120 && G.mouse.y > 260 && G.mouse.y < 320) app.hair = (app.hair + 35) % 36;
    colorSliders(ctx, w, 416, app, key);
    if (c === 2) UI.mm = ['hair', 'eyes', 'skin'].includes(m) ? 'create' : 'clothes';
  } else if (m === 'name') {
    drawPreview(ctx, w, app, 168); menuText(ctx, 'Enter Character Name:', w / 2, 262, 0.6, 1);
    for (const ch of G.typed) { if (ch === 'Backspace') UI.nameBuf = UI.nameBuf.slice(0, -1); else if (ch === 'Enter') UI.nameDone = true; else if (ch.length === 1 && UI.nameBuf.length < 20) UI.nameBuf += ch; }
    menuText(ctx, UI.nameBuf + (G.tick % 40 < 20 ? '|' : ' '), w / 2, 310, 0.7, 1, '#ffe14a');
    const c = menuList(ctx, w, [{ t: 'Accept' }, back], 350, 50);
    if (c === 0 || UI.nameDone) { UI.nameDone = false; const nm = (UI.nameBuf || '').trim(); if (nm) { UI.chars.push({ name: nm, app: JSON.parse(JSON.stringify(app)) }); UI.saveChars(); UI.sel = UI.chars.length - 1; UI.mm = 'world'; } }
    if (c === 1) UI.mm = 'create';
  }
};

/* ---------- help ---------- */
UI.help = function (ctx, w, h) {
  const L = ['A/D or arrows: move   W/Space: jump   S: drop through platforms', 'Left mouse: use item / mine   Right mouse: open chest, door, talk', '1-0 / wheel: select hotbar   Esc: inventory & crafting', 'F1: help   F2: asset audit   F3: item browser   F4: NPC spawner   F5: toggle god mode', 'Shift+click: quick-move items to/from chests', 'Q: quick-heal   Hold LMB with a drill/chainsaw to mine continuously'];
  panel(ctx, w / 2 - 300, 120, 600, 40 + L.length * 24, 0.92); txt(ctx, 'Controls', w / 2, 146, [255, 240, 100], 18, 'center'); L.forEach((l, i) => txt(ctx, l, w / 2 - 280, 178 + i * 24, '#fff', 14)); G.uiHover = true;
};

/* ---------- pause menu ---------- */
UI.pause = function (ctx, w, h) {
  const M = G.mouse;
  const bw = 240, bx = w / 2 - bw / 2, by = h / 2 - 100;
  panel(ctx, bx - 20, by - 20, bw + 40, 180, 0.95);
  txt(ctx, 'Game Paused', w / 2, by + 10, [255, 240, 100], 20, 'center');
  const back = { t: 'Back' };
  const c = menuList(ctx, w, [
    { t: 'Save & Exit' },
    back
  ], by + 50, 48);
  if (c === 0) { Save.saveGame('world_' + (World.seed || 'default')).then(() => { G.mode = 'title'; UI.mm = 'main'; G.ui.inv = false; G.ui.pause = false; G.paused = false; }); }
  else if (c === 1) { G.ui.pause = false; G.paused = false; }
};

/* ---------- master draw ---------- */
UI.draw = function (ctx, w, h) {
  G.uiHover = false; UI.tip = null; UI.tipText = null;
  if (G.mode !== 'play') { UI.title(ctx, w, h); UI.cursor(ctx); return; }
  const ui = G.ui, p = G.player;
  if (ui.audit) { UI.audit(ctx, w, h); UI.cursor(ctx); return; }
  if (ui.pause) { UI.pause(ctx, w, h); UI.cursor(ctx); return; }
  UI.hud(ctx, w, h);
  if (ui.inv) UI.inventory(ctx, w, h);
  if (ui.chat) UI.chat(ctx, w, h);
  if (ui.items) UI.itemBrowser(ctx, w, h);
  if (ui.spawn) UI.npcBrowser(ctx, w, h);
  if (ui.help) UI.help(ctx, w, h);
  if (UI.tip) drawTip(ctx, UI.tip, w, h);
  else if (UI.tipText) { const M = G.mouse; ctx.font = '14px "Andy Bold", Arial'; const tw = Math.max(ctx.measureText(UI.tipText[0]).width, ctx.measureText(UI.tipText[1]).width); const bx = Math.min(M.x + 18, w - tw - 20); txt(ctx, UI.tipText[0], bx, M.y + 32, '#fff', 14); if (UI.tipText[1]) txt(ctx, UI.tipText[1], bx, M.y + 50, [200, 220, 255], 13); }
  if (p.mouseItem && ui.inv || p.mouseItem && ui.items) drawItemIcon(ctx, p.mouseItem.id, G.mouse.x - 18, G.mouse.y - 18, SLOT, p.mouseItem.n);
  UI.cursor(ctx);
};
UI.cursor = function (ctx) {
  const c = A.get('Cursor'), M = G.mouse; if (ok(c)) ctx.drawImage(c, M.x, M.y); else { ctx.fillStyle = '#fff'; ctx.fillRect(M.x, M.y, 6, 6); }
  if (G.mode === 'play' && !G.uiHover && !G.ui.audit && !G.ui.inv) { const gi = A.get('Grid'); }
};
