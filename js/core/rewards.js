/* The Loft — economy (shop, inventory, placement) and the room renderer. */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};
  var E = LOFT.engine, U = LOFT.util;
  var R = LOFT.rewards = {};

  R.items = function () { return LOFT.items || []; };
  R.themes = function () { return LOFT.themes || []; };
  R.item = function (id) { return R.items().filter(function (i) { return i.id === id; })[0] || null; };
  R.theme = function (id) { return R.themes().filter(function (t) { return t.id === id; })[0] || R.themes()[0] || { wall: '#efe9e1', wallAccent: '#e3dbd0', floor: '#c89b6d', floorAccent: '#a97a4f', trim: '#f7f3ec' }; };

  // Room geometry (viewBox 900 x 560)
  R.W = 900; R.H = 560; R.FLOOR_Y = 380; R.BASE_Y = 535;
  R.SLOTS = [];
  [330, 470, 610, 750].forEach(function (cx, i) { R.SLOTS.push({ id: 'wall-' + i, kind: 'wall', x: cx - 65, y: 55, w: 130, h: 130 }); });
  [340, 420, 500, 580].forEach(function (cx, i) { R.SLOTS.push({ id: 'shelf-' + i, kind: 'shelf', x: cx - 34, y: 194, w: 68, h: 68 }); });
  [110, 290, 470, 650, 830].forEach(function (cx, i) { R.SLOTS.push({ id: 'floor-' + i, kind: 'floor', cx: cx, x: cx - 100, y: R.BASE_Y - 200, w: 200, h: 200 }); });
  R.slot = function (id) { return R.SLOTS.filter(function (s) { return s.id === id; })[0]; };
  function sizeBox(slot, item) {
    if (slot.kind !== 'floor') return { x: slot.x, y: slot.y, w: slot.w, h: slot.h };
    var s = item.size === 'lg' ? 200 : item.size === 'md' ? 140 : 95;
    return { x: slot.cx - s / 2, y: R.BASE_Y - s, w: s, h: s };
  }

  /* ---------- economy ---------- */
  R.coins = function () { return E.state.economy.coins; };
  R.owned = function (id) { return E.state.economy.inventory[id] || 0; };
  R.placedCount = function (id) { return E.state.economy.placed.filter(function (p) { return p.item === id; }).length; };
  R.available = function (id) { return R.owned(id) - R.placedCount(id); };
  R.canBuy = function (item) { return E.tierUnlocked(item.tier) && R.coins() >= item.price; };
  R.buy = function (id) {
    var item = R.item(id); if (!item) return { ok: false, why: 'Unknown item' };
    if (!E.tierUnlocked(item.tier)) return { ok: false, why: 'Unlocks at level ' + E.tierLevel(item.tier) };
    if (R.coins() < item.price) return { ok: false, why: 'Need ' + (item.price - R.coins()) + ' more coins' };
    E.state.economy.coins -= item.price;
    E.state.economy.inventory[id] = R.owned(id) + 1;
    // auto-place if a fitting slot is free
    var placedNow = false;
    if (item.cat !== 'fish') {
      var free = R.SLOTS.filter(function (s) { return s.kind === item.slot && !R.at(s.id); })[0];
      if (free) { R.place(id, free.id); placedNow = true; }
    }
    E.save();
    return { ok: true, placed: placedNow };
  };
  R.ownsTheme = function (id) { return E.state.economy.ownedThemes.indexOf(id) >= 0; };
  R.buyTheme = function (id) {
    var t = R.theme(id); if (!t || t.id !== id) return { ok: false, why: 'Unknown theme' };
    if (R.ownsTheme(id)) { E.state.economy.theme = id; E.save(); return { ok: true }; }
    if (!E.tierUnlocked(t.tier || 1)) return { ok: false, why: 'Unlocks at level ' + E.tierLevel(t.tier || 1) };
    if (R.coins() < t.price) return { ok: false, why: 'Need ' + (t.price - R.coins()) + ' more coins' };
    E.state.economy.coins -= t.price; E.state.economy.ownedThemes.push(id); E.state.economy.theme = id; E.save();
    return { ok: true };
  };
  R.setTheme = function (id) { if (R.ownsTheme(id)) { E.state.economy.theme = id; E.save(); } };
  R.at = function (slotId) { return E.state.economy.placed.filter(function (p) { return p.slot === slotId; })[0] || null; };
  R.place = function (itemId, slotId) {
    var item = R.item(itemId), slot = R.slot(slotId);
    if (!item || !slot || item.slot !== slot.kind) return false;
    if (R.available(itemId) <= 0) return false;
    E.state.economy.placed = E.state.economy.placed.filter(function (p) { return p.slot !== slotId; });
    E.state.economy.placed.push({ item: itemId, slot: slotId });
    E.save(); return true;
  };
  R.unplace = function (slotId) { E.state.economy.placed = E.state.economy.placed.filter(function (p) { return p.slot !== slotId; }); E.save(); };
  R.tankPlaced = function () {
    var p = E.state.economy.placed.filter(function (q) { var it = R.item(q.item); return it && it.cat === 'tank'; })[0];
    return p ? { placed: p, item: R.item(p.item), slot: R.slot(p.slot) } : null;
  };
  R.fishOwned = function () {
    var out = []; Object.keys(E.state.economy.inventory).forEach(function (id) { var it = R.item(id); if (it && it.cat === 'fish') for (var i = 0; i < R.owned(id); i++) out.push(it); });
    return out;
  };
  R.inventoryList = function () {
    return Object.keys(E.state.economy.inventory).map(function (id) { return { item: R.item(id), owned: R.owned(id), available: R.available(id) }; }).filter(function (x) { return x.item && x.item.cat !== 'fish'; });
  };

  /* ---------- rendering ---------- */
  function placeSvg(svg, box, extraClass) {
    // set x/y/width/height on the item's root <svg>
    var s = String(svg).replace(/^\s*<svg\b([^>]*)>/, function (m, attrs) {
      attrs = attrs.replace(/\s(x|y|width|height)="[^"]*"/g, '');
      return '<svg' + attrs + ' x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" preserveAspectRatio="xMidYMax meet"' + (extraClass ? ' class="' + extraClass + '"' : '') + '>';
    });
    return s;
  }
  function skyColors() {
    var h = new Date().getHours();
    if (h >= 6 && h < 9) return ['#ffd1a3', '#9ec5ff', 'sun'];
    if (h >= 9 && h < 17) return ['#8ec5ff', '#dff0ff', 'sun'];
    if (h >= 17 && h < 20) return ['#f7a072', '#6b5b95', 'sun'];
    return ['#0f1b3d', '#2a3a6e', 'moon'];
  }
  function windowSvg(theme) {
    var sky = skyColors();
    var s = '<defs><linearGradient id="loft-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs>';
    s += '<rect x="60" y="60" width="170" height="170" rx="10" fill="' + theme.trim + '"/>';
    s += '<rect x="72" y="72" width="146" height="146" rx="6" fill="url(#loft-sky)"/>';
    if (sky[2] === 'sun') s += '<circle cx="180" cy="110" r="16" fill="#fff4b0" opacity="0.95"/>';
    else { s += '<circle cx="180" cy="108" r="14" fill="#f5f1d6"/><circle cx="186" cy="104" r="12" fill="url(#loft-sky)"/>'; s += '<circle cx="110" cy="95" r="1.6" fill="#fff"/><circle cx="135" cy="125" r="1.2" fill="#fff"/><circle cx="95" cy="140" r="1.4" fill="#fff"/>'; }
    s += '<path d="M85 200 q25 -22 50 0 q25 -18 55 0 v18 h-105z" fill="#7aa36a" opacity="0.9"/>';
    s += '<rect x="143" y="72" width="4" height="146" fill="' + theme.trim + '"/><rect x="72" y="143" width="146" height="4" fill="' + theme.trim + '"/>';
    return s;
  }
  // opts: { editable, selectedKind, onlyPlaced }
  R.renderRoom = function (opts) {
    opts = opts || {};
    var theme = R.theme(E.state.economy.theme);
    var s = '<svg class="room" viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="your loft">';
    s += '<defs><linearGradient id="loft-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + theme.wallAccent + '"/><stop offset="1" stop-color="' + theme.wall + '"/></linearGradient>';
    s += '<linearGradient id="loft-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + theme.floor + '"/><stop offset="1" stop-color="' + theme.floorAccent + '"/></linearGradient></defs>';
    s += '<rect x="0" y="0" width="900" height="' + R.FLOOR_Y + '" fill="url(#loft-wall)"/>';
    s += '<rect x="0" y="' + R.FLOOR_Y + '" width="900" height="' + (560 - R.FLOOR_Y) + '" fill="url(#loft-floor)"/>';
    for (var px = -60; px < 900; px += 120) s += '<line x1="' + px + '" y1="' + R.FLOOR_Y + '" x2="' + (px + 40) + '" y2="560" stroke="' + theme.floorAccent + '" stroke-width="1.5" opacity="0.45"/>';
    s += '<rect x="0" y="' + (R.FLOOR_Y - 10) + '" width="900" height="12" fill="' + theme.trim + '"/>';
    s += windowSvg(theme);
    // shelf plank
    s += '<rect x="296" y="262" width="328" height="10" rx="3" fill="' + theme.floor + '"/><rect x="296" y="270" width="328" height="4" fill="' + theme.floorAccent + '" opacity="0.7"/>';
    // rugs first (behind), then floor items by slot order, then wall & shelf
    var placed = E.state.economy.placed.slice();
    var order = function (p) { var it = R.item(p.item); if (!it) return 9; if (/rug/.test(it.id)) return 0; var sl = R.slot(p.slot); return sl.kind === 'floor' ? 1 : 2; };
    placed.sort(function (a, b) { return order(a) - order(b); });
    placed.forEach(function (p) {
      var item = R.item(p.item), slot = R.slot(p.slot); if (!item || !slot) return;
      var box = sizeBox(slot, item);
      s += '<g class="placed" data-slot="' + slot.id + '">' + placeSvg(item.svg, box);
      if (item.cat === 'tank' && item.water) {
        var scale = box.w / 100, fish = R.fishOwned();
        var wx = box.x + item.water.x * scale, wy = box.y + item.water.y * scale, ww = item.water.w * scale, wh = item.water.h * scale;
        fish.forEach(function (f, i) {
          var fw = Math.min(ww * 0.42, wh * 0.9) * (0.75 + 0.25 * ((i * 7) % 3) / 2);
          var fx = wx + ((i * 37) % Math.max(1, Math.round(ww - fw))), fy = wy + ((i * 53) % Math.max(1, Math.round(wh - fw * 0.6)));
          var dur = 6 + (i * 1.7) % 5, delay = -(i * 1.3);
          s += '<g class="fish" style="--swim:' + Math.round(ww - fw - (fx - wx)) + 'px;animation-duration:' + dur + 's;animation-delay:' + delay + 's">' + placeSvg(f.svg, { x: fx, y: fy, w: fw, h: fw }) + '</g>';
        });
      }
      s += '</g>';
    });
    if (opts.editable) {
      R.SLOTS.forEach(function (sl) {
        var occ = R.at(sl.id);
        var box = sl.kind === 'floor' ? { x: sl.cx - 70, y: R.BASE_Y - 150, w: 140, h: 150 } : sl;
        var cls = 'slot' + (opts.selectedKind ? (opts.selectedKind === sl.kind ? ' ok' : ' no') : '') + (occ ? ' occ' : '');
        s += '<rect class="' + cls + '" data-slot="' + sl.id + '" x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" rx="14"/>';
      });
    }
    s += '</svg>';
    return s;
  };
  R.thumb = function (item, size) { return placeSvg(item.svg, { x: 0, y: 0, w: size || 72, h: size || 72 }); };
})(typeof window !== 'undefined' ? window : this);
