
/* ============================================================
 * HomeStudio UI Shell v2  —  2026-12-30
 * 只做“外壳重排”：把已有控件重新归位、统一视觉；不重写任何业务逻辑。
 * 结构：
 *   顶栏 = 品牌 + 视角切换(自由/俯视/漫游 + 人物跟随/人眼视角) + 复位视角 + 收起面板 + 保存方案
 *   右栏 = 软装总览 / 软装·硬装两栏 / 场景(空间·时间·光影·显示·高级) / 物件快捷条 / 保存条
 *   最右 = 已摆放竖条 + 抽屉
 * ============================================================ */
(function () {
  'use strict';
  if (window.__HSUiShell) return;
  window.__HSUiShell = true;

  var byId = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var mk = function (tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  /* ---------------- 分类定义 ---------------- */
  var SOFT_CATS = [
    { id: 'furniture', name: '家具', short: '家具' },
    { id: 'curtain', name: '窗帘', short: '窗帘' },
    { id: 'lamp', name: '灯具', short: '灯具' },
    { id: 'plant', name: '花艺绿植', short: '花艺' },
    { id: 'decor', name: '饰品·地毯', short: '饰品' },
    { id: 'bath', name: '卫浴·其他', short: '卫浴' }
  ];
  var FIN_ITEMS = [
    { id: 'wall', name: '墙面', sw: '#efece3' },
    { id: 'floor', name: '地面', sw: '#b08e6c' },
    { id: 'ceil', name: '吊顶', sw: '#f6f4ee' },
    { id: 'door', name: '门窗', sw: '#59615b' }
  ];
  var SEASONS = HS_LIGHTING.config.referenceDays.map(d=>d.name);
  var TIMES = HS_LIGHTING.config.times;
  var SOFT_NAME = {};
  SOFT_CATS.forEach(function (c) { SOFT_NAME[c.id] = c.name; });

  function classify(name, category) {
    var t = (String(name || '') + ' ' + String(category || '')).toLowerCase();
    if (/帘|curtain/.test(t)) return 'curtain';
    if (/灯|lamp|lantern|light/.test(t)) return 'lamp';
    if (/植物|盆栽|绿植|花卉|鲜花|花艺|花器|花瓶|花盆|花箱|花篮|香草|发财树|芦荟树|橄榄树|绣球|竹芋|蕨类|红掌|薄荷|蒲苇|绿篱|灌木|常春藤|紫藤|三角梅|月季|蔷薇|铁线莲|藤本|兰|柏|地被|垂吊|花境|灌木|climbing|rose|clematis|vase|plant|flower|fern|tree/.test(t)) return 'plant';
    if (/挂画|画框|墙饰|地毯|抱枕|挂钟|装饰|摆台|摆件|落地镜|镜子|收纳|编织|篮|毯|枕|picture|frame|clock|mirror|basket|rug|cushion/.test(t)) return 'decor';
    if (/卫浴|马桶|淋浴|花洒|浴缸|台盆|浴室柜|毛巾架|龙头|洗手|toilet|sink|shower|bath/.test(t)) return 'bath';
    return 'furniture';
  }

  /* ---------------- 全局桥接 ---------------- */
  function getModelSafe() { try { return (typeof model !== 'undefined') ? model : null; } catch (e) { return null; } }
  function getMetaMap() { try { return (typeof cc0Meta !== 'undefined' && cc0Meta) ? cc0Meta : null; } catch (e) { return null; } }
  function getGroups() { try { return (typeof groups !== 'undefined' && groups) ? groups : {}; } catch (e) { return {}; } }
  function getSelectedKey() { try { return (typeof selected !== 'undefined') ? selected : ''; } catch (e) { return ''; } }
  function getRev() { try { return (typeof revision !== 'undefined') ? revision : 0; } catch (e) { return 0; } }
  function say(text) { try { if (typeof msg === 'function') msg(String(text)); } catch (e) {} }

  var _spaces = null, _smap = null;
  function getSpaces() {
    if (_spaces) return _spaces;
    var st = window.HOMESTUDIO_STUDIO;
    _spaces = (st && st.spaces) || [];
    _smap = {};
    _spaces.forEach(function (s) { _smap[s.spaceId] = s; });
    return _spaces;
  }
  function byIdSpace(sid) { getSpaces(); return _smap[sid] || null; }
  function wingOf(s) {
    var w = s.wing || '';
    if (w.indexOf('左栋') >= 0) return 'L';
    if (w.indexOf('右栋') >= 0) return 'R';
    if (/^L/.test(s.spaceId)) return 'L';
    if (/^R/.test(s.spaceId)) return 'R';
    return 'C';
  }
  function spaceAt(x, z, level) {
    var hit = null, best = Infinity, list = getSpaces();
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (level && s.level !== level) continue;
      var b = s.bounds; if (!b) continue;
      if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      var a = (b[1] - b[0]) * (b[3] - b[2]);
      if (a < best) { best = a; hit = s; }
    }
    return hit;
  }
  function spaceOfObject(o){const r=window.HS_WORLD_CONTEXT?.owner(o);return r?{...r,spaceId:r.id}:null;}
  function curSpaceId(){return window.HS_WORLD_CONTEXT?.get()?.id||null;}
  function findRoomForSpace(sid) { var m = getModelSafe(); var sp = byIdSpace(sid); if (!sp) return null; if (m && m.rooms) { for (var i = 0; i < m.rooms.length; i++) { var r = m.rooms[i]; if (r.id === sid) return r; } } if (Array.isArray(sp.center)) return { id: sid, name: sp.name, level: sp.level || 1, x: sp.center[0], z: sp.center[1] }; return null; }
    function syncRoom7(sid) {
    var r7 = byId('room7'); if (!r7) return;
    var room = findRoomForSpace(sid); if (!room) return;
    var val = JSON.stringify([room.x, room.z, room.level || 1]);
    for (var i = 0; i < r7.options.length; i++) {
      if (r7.options[i].value === val) { if (r7.selectedIndex !== i) r7.selectedIndex = i; return; }
    }
  }

  /* ---------------- 已摆放物件 ---------------- */
  function placedItems() {
    var sid = curSpaceId();
    var out = [];
    var G = getGroups();
    var metas = getMetaMap();
    for (var key in G) {
      if (!Object.prototype.hasOwnProperty.call(G, key)) continue;
      var g = G[key];
      if (!g || !g.length) continue;
      var okAll = true;
      for (var i = 0; i < g.length; i++) {
        var o = g[i];
        if (!o || o.category !== 'furniture' || !o.center || !o.size) { okAll = false; break; }
      }
      if (!okAll) continue;
      var sp = null;
      for (var j = 0; j < g.length; j++) { sp = spaceOfObject(g[j]); if (sp) break; }
      if (!sp || sp.spaceId !== sid) continue;
      var o0 = g[0];
      var meta = (o0.assetKey && metas) ? (metas.get(o0.assetKey) || null) : null;
      var cat = classify(o0.name || key, meta ? meta.category : (o0.assetCategory || ''));
      out.push({ key: key, name: o0.name || key, g: g, meta: meta, cat: cat, o: o0 });
    }
    return out;
  }
  function dimsOf(p) {
    try {
      var o = p.o; if (!o || !o.size) return '';
      return [Math.round(o.size[0] * 1000), Math.round(o.size[2] * 1000), Math.round(o.size[1] * 1000)].join(' × ') + ' mm';
    } catch (e) { return ''; }
  }

  /* ---------------- 素材库 ---------------- */
  var _catalog = null;
  function catalog() {
    if (_catalog) return _catalog;
    var metas = getMetaMap();
    if (!metas || !metas.size) return null;
    var list = [];
    metas.forEach(function (m, key) {
      if(window.HS_ASSET_REGISTRY&&!window.HS_ASSET_REGISTRY.isPlaceableKey(key))return;
      list.push({ key: key, name: m.name_zh || key, meta: m, cat: classify(m.name_zh, m.category) });
    });
    var lib = byId('library7');
    if (lib && typeof window.items7 === 'function') {
      for (var i = 0; i < lib.options.length; i++) {
        var opt = lib.options[i];
        try {
          var g = window.items7(opt.value);
          if (g && g.length && hsNativeTemplate(g)) list.push({ key: opt.value, name: opt.textContent, meta: null, g: g, cat: 'furniture' });
        } catch (e) {}
      }
    }
    _catalog = list;
    return list;
  }

  /* ---------------- 状态 ---------------- */
  var S = { ready: false, sub: null, subRef: null, subQuery: '', drawer: false, drawerQuery: '', lastDay: 2, lastSig: '', walk: false };
  var selL = null, selR = null, selM = null, scrollEl = null, subEl = null;
  var FIN_PANES = {};

  /* ============================================================
   *  构建
   * ============================================================ */
  function build() {
    var panel = document.querySelector('.panel');
    var archive = mk('div'); archive.id = 'hsArchive'; archive.hidden = true; document.body.appendChild(archive);

    /* ---------- 1. 顶栏 ---------- */
    var header = document.querySelector('header');
    if (header) {
      var brand = header.querySelector('div');
      if (brand && brand.className.indexOf('hs-brand') < 0) brand.className = 'hs-brand ' + brand.className;
      var vs = mk('div', 'hs-viewswitch'); vs.id = 'hsViewSwitch';
      var bOrbit = byId('orbit'), bTop = byId('top'), bWalk = byId('walk');
      var bReset = byId('home'), bThird = byId('walkThird'), bFirst = byId('walkFirst');
      if (bOrbit) vs.appendChild(bOrbit);
      if (bTop) vs.appendChild(bTop);
      if (bWalk) vs.appendChild(bWalk);
      // 一层 / 二层 / 整栋：俯视图的楼层筛选（也影响 3D 单层查看），必须保留在顶栏
      var fl1 = byId('floor1'), fl2 = byId('floor2'), flB = byId('both');
      if (fl1 || fl2 || flB) {
        vs.appendChild(mk('span', 'hs-divider'));
        [[fl1, '俯视图只看一层'], [fl2, '俯视图只看二层'], [flB, '俯视图显示整栋（不按楼层筛选）']].forEach(function (it) {
          var b = it[0]; if (!b) return;
          b.removeAttribute('hidden'); b.hidden = false;
          b.classList.add('hs-floor'); b.title = it[1];
          vs.appendChild(b);
        });
      }
      if (bReset) {
        bReset.className = 'hs-reset';
        bReset.textContent = '复位视角';
        bReset.title = '整栋复位：回到整栋全景，退出漫游';
        vs.appendChild(mk('span', 'hs-divider'));
        vs.appendChild(bReset);
      }
      if (bThird || bFirst) {
        vs.appendChild(mk('span', 'hs-divider'));
        if (bThird) { bThird.title = '第三人称跟随人物'; vs.appendChild(bThird); }
        if (bFirst) { bFirst.title = '第一人称人眼视角'; vs.appendChild(bFirst); }
      }
      /* 白天 / 夜晚 切换（恢复原顶栏 lightSelect 的昼夜功能，独立成顶栏一组） */
      var dn = mk('div', 'hs-viewswitch hs-lightswitch'); dn.id = 'hsDayNight';
      dn.title = '昼夜切换：看白天自然光 / 夜晚室内灯光';
      var bDay = mk('button'); bDay.type = 'button'; bDay.id = 'hsBarDay'; bDay.textContent = '日照开'; bDay.title = '开启自然日照，不改变人工灯光或时刻';
      var bNight = mk('button'); bNight.type = 'button'; bNight.id = 'hsBarNight'; bNight.textContent = '日照关'; bNight.title = '关闭自然直射，保留基础环境光和人工灯状态';
      bDay.addEventListener('click', function () { switchDayNight(false); });
      bNight.addEventListener('click', function () { switchDayNight(true); });
      dn.appendChild(bDay); dn.appendChild(bNight);
      var fast = byId('fast42');
      header.insertBefore(vs, fast || byId('lightSelect') || null);
      header.insertBefore(dn, fast || null);
    }

    /* ---------- 2. 视口内：地图、状态、提示 ---------- */
    var scene = document.querySelector('.scene');
    var mapEl = byId('map'), floorEditEl = byId('floorEdit'), entranceEl = byId('entrance'), stairsEl = byId('stairs');
    var msgEl = byId('msg');
    if (msgEl && scene) scene.appendChild(msgEl);

    /* ---------- 3. 抓取原工具区与材质区节点（搬之前先拿引用） ---------- */
    var tools = byId('tools');
    var tmEl = byId('tm');
    var sunInfoEl = byId('sunInfo');
    var lampIntL = byId('lampIntensity') ? byId('lampIntensity').closest('label') : null;
    var taskIntL = byId('taskLightIntensity') ? byId('taskLightIntensity').closest('label') : null;
    function findDetails(kw) {
      if (!tools) return null;
      var ds = all('details', tools);
      for (var i = 0; i < ds.length; i++) {
        var sm = ds[i].querySelector('summary');
        if (sm && sm.textContent.indexOf(kw) >= 0) return ds[i];
      }
      return null;
    }
    var displayDetails = findDetails('场景显示');
    var reviewDetails = findDetails('建筑节点复核');
    var ioDetails = findDetails('导入');
    var shareDetails = findDetails('微信分享');
    var matDetails = findDetails('材质与颜色试样');
    var roofActions = byId('exterior') ? byId('exterior').closest('.actions') : null;
    var oldSpaceBar = byId('spaceBar');
    var paletteD = oldSpaceBar ? oldSpaceBar.querySelector('details') : null;

    /* 材质与颜色试样：拆分到 墙面 / 地面 / 吊顶 / 门窗 */
    var finBank = mk('div'); finBank.id = 'hsFinBank'; archive.appendChild(finBank);
    var paneWall = mk('div', 'hs-fin-pane'), paneFloor = mk('div', 'hs-fin-pane'),
      paneCeil = mk('div', 'hs-fin-pane'), paneDoor = mk('div', 'hs-fin-pane');
    FIN_PANES = { wall: paneWall, floor: paneFloor, ceil: paneCeil, door: paneDoor };
    [paneWall, paneFloor, paneCeil, paneDoor].forEach(function (p) { p.hidden = true; finBank.appendChild(p); });

    if (matDetails) {
      var scopeSel = byId('scope');
      var scopeLabelEl = scopeSel ? scopeSel.closest('label') : null;
      var paintEl = byId('paint'), tileL = byId('tileLeft'), tileR = byId('tileRight');
      var wallL = byId('cc0WallLeft'), wallR = byId('cc0WallRight');
      var floorL = byId('cc0FloorLeft'), floorR = byId('cc0FloorRight');
      var noteEl = byId('note');
      var screenNote = matDetails.querySelector('.cc0-screen-note');
      var fieldsEl = matDetails.querySelector('.fields');
      var extP = null;
      var ps = all(':scope > p', matDetails);
      for (var pi = 0; pi < ps.length; pi++) { if (ps[pi].textContent.indexOf('外墙') >= 0) extP = ps[pi]; }
      function prevP(node) { if (!node) return null; var p = node.previousElementSibling; return (p && p.tagName === 'P') ? p : null; }
      var pairs = [
        [paneWall, prevP(paintEl), paintEl],
        [paneWall, prevP(wallL), wallL],
        [paneWall, prevP(wallR), wallR],
        [paneFloor, prevP(tileL), tileL],
        [paneFloor, prevP(tileR), tileR],
        [paneFloor, prevP(floorL), floorL],
        [paneFloor, prevP(floorR), floorR],
        [paneFloor, prevP(noteEl), noteEl]
      ];
      /* 先记录所有前导 p，再统一搬动，避免兄弟关系变化 */
      var grab = [];
      pairs.forEach(function (t) { if (t[2]) grab.push(t); });
      /* 墙面 */
      paneWall.appendChild(mk('h5', null, '乳胶漆 · 按栋试色'));
      if (scopeLabelEl) paneWall.appendChild(scopeLabelEl);
      grab.forEach(function (t) { if (t[0] === paneWall) { if (t[1]) paneWall.appendChild(t[1]); paneWall.appendChild(t[2]); } });
      if (screenNote) paneWall.appendChild(screenNote);
      /* 地面 */
      paneFloor.appendChild(mk('h5', null, '木纹砖 · 客厅 / 过道'));
      grab.forEach(function (t) { if (t[0] === paneFloor) { if (t[1]) paneFloor.appendChild(t[1]); paneFloor.appendChild(t[2]); } });
      /* 吊顶 */
      paneCeil.innerHTML = '<h5>吊顶</h5><div class="hs-fin-note">全屋吊顶与二层楼底面统一为 <b>哑光白</b>，当前不单独换色。<br>屋顶 / 墙体 / 门窗的显示开关在「场景 → 显示选项」里。</div>';
      /* 门窗 */
      paneDoor.appendChild(mk('h5', null, '门窗框 · 屋面 · 外墙'));
      if (fieldsEl) {
        all('label', fieldsEl).forEach(function (l) { if (l.querySelector && l.querySelector('input')) paneDoor.appendChild(l); });
      }
      if (extP) paneDoor.appendChild(extP);
      if (scopeLabelEl) {
        scopeLabelEl.style.display = 'flex'; scopeLabelEl.style.flexDirection = 'column';
        scopeLabelEl.style.gap = '4px'; scopeLabelEl.style.fontSize = '12px'; scopeLabelEl.style.color = '#42584c'; scopeLabelEl.style.margin = '2px 0 8px';
      }
      matDetails.remove();
    }

    /* ---------- 4. 面板骨架 ---------- */
    var inspector = byId('inspector'), saveDock = byId('saveDock26');
    scrollEl = mk('div', 'hs-scroll'); scrollEl.id = 'hsScroll';
    scrollEl.innerHTML = ''
      + '<section class="hs-sec" id="hsSecOverview">'
      + '  <div class="hs-sec-head"><b>软装总览</b><span id="hsOvTotal"></span></div>'
      + '  <div class="hs-ov" id="hsOvGrid"></div>'
      + '</section>'
      + '<div class="hs-cols" id="hsCols">'
      + '  <div class="hs-col">'
      + '    <div class="hs-col-title"><b>软装</b><span id="hsSoftSum"></span></div>'
      + '    <div id="hsSoftRows"></div>'
      + '  </div>'
      + '  <div class="hs-col">'
      + '    <div class="hs-col-title"><b>硬装</b><span></span></div>'
      + '    <div id="hsFinRows"></div>'
      + '  </div>'
      + '</div>'
      + '<section id="hsSecScene">'
      + '  <div class="hs-sec-head"><b>场景</b><span id="hsSceneNow"></span></div>'
      + '  <div class="hs-scene-box">'
      + '    <div class="hs-sp-row">'
      + '      <select id="hsSelLeft" aria-label="左栋空间" title="左栋空间"></select>'
      + '      <select id="hsSelRight" aria-label="右栋空间" title="右栋空间"></select>'
      + '      <select id="hsSelMid" aria-label="公共空间" title="公共空间"></select>'
      + '    </div>'
      + '    <div class="hs-map-wrap"><div class="hs-map-tools"></div></div>'
      + '    <div class="hs-time">'
      + '      <div class="hs-chips" id="hsSeasonRow"></div>'
      + '      <div class="hs-chips" id="hsTimeRow"></div>'
      + '      <div class="hs-time-foot">'
      + '        <label class="hs-night-row"><input type="checkbox" id="hsNight"><span>关闭自然日照</span></label>'
      + '        <span class="hs-time-now" id="hsTimeNow"></span>'
      + '      </div>'
      + '    </div>'
      + '    <div class="hs-actions3" id="hsActionRow"></div>'
      + '    <div id="hsLightFoldHost"></div>'
      + '    <div id="hsDisplayFoldHost"></div>'
      + '    <details class="hs-fold" id="hsAdvFold"><summary>高级 · 建筑复核 / 导入导出</summary><div id="hsAdv"></div></details>'
      + '  </div>'
      + '</section>';

    /* 先挂到文档上，后续 getElementById 才能找到内部节点 */
    panel.appendChild(scrollEl);

    /* 软装总览 + 两栏分类按钮 */
    buildSoftRows();
    buildFinRows();

    /* 场景：空间下拉 */
    selL = byId('hsSelLeft'); selR = byId('hsSelRight'); selM = byId('hsSelMid');
    fillSpaceSelects();
    [selL, selR, selM].forEach(function (sel) { sel.addEventListener('change', function () { switchSpace(sel.value); }); });

    /* 场景：小地图 */
    var mapWrap = scrollEl.querySelector('.hs-map-wrap');
    var mapTools = mapWrap.querySelector('.hs-map-tools');
    if (mapEl) mapWrap.insertBefore(mapEl, mapTools);
    if (floorEditEl) { floorEditEl.title = '俯视平面布置当前空间'; mapTools.appendChild(floorEditEl); }
    if (entranceEl) { entranceEl.title = '从门厅进入漫游'; mapTools.appendChild(entranceEl); }

    /* 场景：时间轴 */
    var seasonRow = byId('hsSeasonRow'), timeRow = byId('hsTimeRow');
    SEASONS.forEach(function (nm, i) {
      var b = mk('button'); b.type = 'button'; b.dataset.season = String(i); b.textContent = nm;
      b.addEventListener('click', function () { pickSeason(i); });
      seasonRow.appendChild(b);
    });
    TIMES.forEach(function (nm, i) {
      var b = mk('button'); b.type = 'button'; b.dataset.tidx = String(i); b.textContent = nm;
      b.addEventListener('click', function () { pickTime(i); });
      timeRow.appendChild(b);
    });
    var nb = mk('button', 'hs-nightbtn'); nb.type = 'button'; nb.id = 'hsNightBtn'; nb.textContent = '无直射';
    nb.addEventListener('click', function () { pickNight(); });
    timeRow.appendChild(nb);
    var nightChk = byId('hsNight');
    nightChk.addEventListener('change', function () {
      switchDayNight(nightChk.checked);
    });

    /* 场景：光影 / 画面按钮（搬原按钮） */
    var actionRow = byId('hsActionRow');
    var toolbar = document.querySelector('.toolbar');
    var tbAll = toolbar ? all('button', toolbar) : [];
    function tbFind(text) { for (var i = 0; i < tbAll.length; i++) { if (tbAll[i].textContent.trim() === text) return tbAll[i]; } return null; }
    var btnStudio = tbFind('光影实景');
    var btnDayNight = tbFind('昼夜对比');
    var btnShot = tbFind('记下画面');
    var btnCmp = tbFind('与留图对比');
    if (btnStudio) { btnStudio.hidden=true; }
    if (btnDayNight) { btnDayNight.title = '同一视角的白天与夜晚对比'; actionRow.appendChild(btnDayNight); }
    if (btnShot) { btnShot.title = '记下当前画面，便于调整前后对比'; actionRow.appendChild(btnShot); }
    if (btnCmp) { actionRow.appendChild(btnCmp); }
    // floor1 / floor2 / both 已搬到顶栏视角切换区，不再隐藏

    /* 场景：灯光强度 + 日照信息 */
    var lightFold = mk('details', 'hs-fold');
    lightFold.innerHTML = '<summary>灯光强度与日照信息</summary>';
    for(const id of ['sunEnabled','lamp','ambientIntensity']){const el=byId(id);if(el)lightFold.appendChild(el.closest('label'));}
    if (lampIntL) lightFold.appendChild(lampIntL);
    if (taskIntL) lightFold.appendChild(taskIntL);
    if (sunInfoEl) lightFold.appendChild(sunInfoEl);
    byId('hsLightFoldHost').appendChild(lightFold);

    /* 场景：显示选项（原场景显示） */
    var dispHost = byId('hsDisplayFoldHost');
    if (displayDetails) {
      displayDetails.classList.add('hs-fold');
      var dsum = displayDetails.querySelector('summary'); if (dsum) dsum.textContent = '显示选项';
      dispHost.appendChild(displayDetails);
      if (roofActions) displayDetails.appendChild(roofActions);
    }

    /* 场景：高级区 */
    var adv = byId('hsAdv');
    if (reviewDetails) adv.appendChild(reviewDetails);
    if (ioDetails) adv.appendChild(ioDetails);
    if (shareDetails) adv.appendChild(shareDetails);
    if (paletteD) adv.appendChild(paletteD);
    if (stairsEl) { stairsEl.title = '就近楼梯换层（漫游）'; adv.appendChild(stairsEl); }

    /* ---------- 5. 子视图容器 ---------- */
    subEl = mk('div', 'hs-sub'); subEl.id = 'hsSub'; subEl.hidden = true;
    subEl.innerHTML = '<div class="hs-sub-head"><button type="button" class="hs-back">‹ 返回</button><b id="hsSubTitle"></b><span id="hsSubCount"></span></div><div class="hs-sub-body" id="hsSubBody"></div>';
    subEl.querySelector('.hs-back').addEventListener('click', closeSub);

    /* ---------- 6. 重排面板 ---------- */
    panel.appendChild(scrollEl);
    if (inspector) panel.appendChild(inspector);
    if (saveDock) panel.appendChild(saveDock);
    panel.appendChild(subEl);
    var keep = [scrollEl, inspector, saveDock, subEl];
    Array.prototype.slice.call(panel.children).forEach(function (ch) {
      if (keep.indexOf(ch) < 0) archive.appendChild(ch);
    });
    if (tools && tools.parentNode !== archive) archive.appendChild(tools);

    /* ---------- 7. 已摆放：竖条 + 抽屉 ---------- */
    var tab = mk('button'); tab.id = 'hsPlacedTab'; tab.type = 'button'; tab.title = '已摆放（点击展开）';
    tab.innerHTML = '已摆放 <b>0</b>';
    tab.addEventListener('click', function () { toggleDrawer(); });
    document.body.appendChild(tab);

    var drawer = mk('div'); drawer.id = 'hsPlacedDrawer';
    drawer.innerHTML = ''
      + '<div class="hs-drawer-head"><b>已摆放</b><span id="hsDrawerCount"></span><button type="button" id="hsDrawerClose">收起</button></div>'
      + '<div class="hs-drawer-search"><input id="hsDrawerSearch" type="search" placeholder="搜索本空间已摆放的物件"></div>'
      + '<div class="hs-drawer-list" id="hsDrawerList"></div>'
      + '<div class="hs-drawer-foot">点一行即可选中，再回面板底部旋转 / 复制 / 删除；小按钮可直接旋转或删除。</div>';
    document.body.appendChild(drawer);
    byId('hsDrawerClose').addEventListener('click', function () { toggleDrawer(false); });
    byId('hsDrawerSearch').addEventListener('input', function (e) {
      S.drawerQuery = e.target.value || '';
      renderDrawer(placedItems());
    });

    /* ---------- 7.5 移动方向盘：按键字母 + 箭头 ---------- */
    var KEY_LBL = { w: ['W', '↑'], a: ['A', '←'], s: ['S', '↓'], d: ['D', '→'] };
    all('#pad button[data-key]').forEach(function (b) {
      var k = KEY_LBL[b.dataset.key]; if (!k) return;
      b.innerHTML = '<b>' + k[0] + '</b><i>' + k[1] + '</i>';
    });

    /* ---------- 7.6 让漫游态 class 立即同步（不等刷新定时器） ---------- */
    try {
      var baseUI = window.updateUI;
      if (typeof baseUI === 'function' && !baseUI.__hsWrapped) {
        var wrappedUI = function () { var r = baseUI.apply(this, arguments); syncBodyMode(); return r; };
        wrappedUI.__hsWrapped = true;
        window.updateUI = wrappedUI;
      }
    } catch (e) {}

    /* ---------- 8. 初始选中态 / 状态胶囊 ---------- */
    var statusBox = document.querySelector('.status');
    if (statusBox && !byId('hsStatusTime')) {
      var st = mk('span'); st.id = 'hsStatusTime'; statusBox.appendChild(st);
    }
    syncBodyMode();
  }

  /* ---------------- 静态列表按钮 ---------------- */
  function buildSoftRows() {
    var grid = byId('hsOvGrid');
    SOFT_CATS.forEach(function (c) {
      var b = mk('button'); b.type = 'button'; b.dataset.cat = c.id;
      b.innerHTML = '<b>0</b><span>' + esc(c.short) + '</span>';
      b.title = '查看本空间已摆放的' + c.name + '，并从素材库添加';
      b.addEventListener('click', function () { openCat(c.id); });
      grid.appendChild(b);
    });
    var rows = byId('hsSoftRows');
    SOFT_CATS.forEach(function (c) {
      var b = mk('button', 'hs-row'); b.type = 'button'; b.dataset.cat = c.id;
      b.innerHTML = '<span class="hs-name">' + esc(c.name) + '</span><span class="hs-n">0</span><span class="hs-arrow">›</span>';
      b.addEventListener('click', function () { openCat(c.id); });
      rows.appendChild(b);
    });
  }
  function buildFinRows() {
    var rows = byId('hsFinRows');
    FIN_ITEMS.forEach(function (f) {
      var b = mk('button', 'hs-row'); b.type = 'button'; b.dataset.fin = f.id;
      b.innerHTML = '<i class="hs-ic sw" style="background:' + f.sw + '"></i><span class="hs-name">' + esc(f.name) + '</span><span class="hs-arrow">›</span>';
      b.addEventListener('click', function () { openFin(f.id); });
      rows.appendChild(b);
    });
  }
  function fillSpaceSelects() {
    var list = getSpaces();
    function grp(w) { return list.filter(function (s) { return wingOf(s) === w; }).sort(function (a, b) { return a.spaceId < b.spaceId ? -1 : 1; }); }
    function fill(sel, arr, ph) {
      if (!sel) return;
      sel.innerHTML = '';
      if (!arr.length) { sel.appendChild(new Option(ph || '（无）', '')); sel.disabled = true; return; }
      arr.forEach(function (s) {
        var o = document.createElement('option'); o.value = s.spaceId; o.textContent = s.spaceId + ' ' + s.name;
        sel.appendChild(o);
      });
    }
    fill(selL, grp('L'), '左栋');
    fill(selR, grp('R'), '右栋');
    fill(selM, grp('C'), '公共');
  }

  /* ============================================================
   *  空间切换
   * ============================================================ */
  var switching = false;
  async function switchSpace(sid) {
    if (!sid || switching) return;
    var hs = byId('hs-space-select'); if (!hs) return;
    switching = true;
    try {
      try { if (typeof selected !== 'undefined') selected = ''; } catch (e) {}
      var ob = byId('object'); if (ob) ob.selectedIndex = -1;
      try { if (typeof walkHideMenu === 'function') walkHideMenu(); } catch (e) {}
      if (hs.value !== sid) {
        hs.value = sid;
        await hs.onchange();
      }
      syncRoom7(sid);
      var isWalk = false;
      try { isWalk = (typeof mode !== 'undefined' && mode === 'walk'); } catch (e) {}
      if (!isWalk) focusPlanForSpace(sid);
      refresh(true);
    } catch (e) {
      say('切换空间失败：' + ((e && e.message) || e));
    } finally { switching = false; }
  }
  function focusPlanForSpace(sid) {
    var sp = byIdSpace(sid); if (!sp) return;
    var room = findRoomForSpace(sid);
    var lvl = sp.level || 1;
    var x = room ? room.x : ((sp.bounds[0] + sp.bounds[1]) / 2);
    var z = room ? room.z : ((sp.bounds[2] + sp.bounds[3]) / 2);
    try { if (typeof travel !== 'undefined') travel = null; } catch (e) {}
    try { if (typeof setmode === 'function') setmode('top'); } catch (e) {}
    try { if (typeof level !== 'undefined') level = lvl; } catch (e) {}
    try { if (typeof target !== 'undefined') { target[0] = x; target[1] = lvl === 2 ? 3.6 : 0; target[2] = z; } } catch (e) {}
    var cv = byId('view');
    if (cv) { try { if (typeof dist !== 'undefined') dist = Math.max(7, 6.6 * cv.clientHeight / Math.max(1, cv.clientWidth)); } catch (e) {} }
    var chk = function (id, v) { var n = byId(id); if (n) n.checked = v; };
    chk('roof', false); chk('cut', true); chk('furniture', true);
    try { if (typeof dirty !== 'undefined') dirty = true; } catch (e) {}
    try { if (typeof updateUI === 'function') updateUI(); } catch (e) {}
  }

  /* ============================================================
   *  时间（节气 / 时刻 / 夜晚）
   * ============================================================ */
  function currentSolar() { var tm = byId('tm'); return tm ? +tm.value : 1; }
  function lightLabel() {
    var v = currentSolar();
    if (v >= 20) return '夜晚 · 暖光';
    try { if (typeof sun9 === 'function') { var q = sun9(v); if (q && q.title) return q.title; } } catch (e) {}
    return '春分 09:00';
  }
  function applyDay(v) {
    var tm = byId('tm'); if (!tm) return;
    if (v<0||v>19)return;
    S.lastDay = v;
    try {
      if (typeof lightMode === 'function') chooseSun(v);
      else { tm.value = String(v); if (tm.onchange) tm.onchange(); }
    } catch (e) {}
    refresh(true);
  }
  function pickSeason(idx) {
    var cur = currentSolar();
    var t = (cur >= 20) ? 1 : (cur % 5);
    applyDay(idx * 5 + t);
  }
  function pickTime(ti) {
    var cur = currentSolar();
    var s = (cur >= 20) ? 0 : Math.floor(cur / 5);
    applyDay(s * 5 + ti);
  }
  function pickNight(){setNatural(false);refresh(true)}
  function switchDayNight(toNight){setNatural(!toNight);refresh(true)}

  /* ============================================================
   *  物件操作
   * ============================================================ */
  function selectKey(key) {
    var ob = byId('object'); if (!ob) return false;
    var found = false;
    for (var i = 0; i < ob.options.length; i++) { if (ob.options[i].value === key) { found = true; break; } }
    if (!found) return false;
    ob.value = key;
    try {
      if (typeof window.choose === 'function') window.choose();
      else if (ob.onchange) ob.onchange();
    } catch (e) {}
    return true;
  }
  function actOn(key, action) {
    if (!selectKey(key)) { say('没有找到这件物件'); return; }
    try {
      if (action === 'rotL' && typeof window.rotate9 === 'function') window.rotate9(45);
      else if (action === 'rotR' && typeof window.rotate9 === 'function') window.rotate9(-45);
      else if (action === 'del' && typeof window.remove8 === 'function') window.remove8();
    } catch (e) { say('操作失败：' + ((e && e.message) || e)); }
    refresh(true);
  }
  async function addCatalog(it) {
    try {
      syncRoom7(curSpaceId());
      if (it.meta) {
        if (typeof window.addCC0Asset !== 'function') throw new Error('资产接口未就绪');
        await window.addCC0Asset(it.key);
      } else if (it.g) {
        var lib = byId('library7');
        if (lib) { lib.value = it.key; if (typeof window.new7 === 'function') window.new7(); }
      }
      refresh(true);
    } catch (e) { say('添加失败：' + ((e && e.message) || e)); }
  }

  /* ============================================================
   *  缩略图 / 行渲染
   * ============================================================ */
  function initialOf(name) { var t = String(name == null ? '' : name).trim(); return t ? t.slice(0, 1) : '·'; }
  function fillThumb(box, name, meta) {
    var ok = meta && meta.thumb && typeof window.ensurePacked === 'function' && typeof window.resource === 'function';
    if (!ok) { box.textContent = initialOf(name); return; }
    var img = document.createElement('img'); img.alt = ''; img.loading = 'lazy';
    box.appendChild(img);
    Promise.resolve().then(function () { return window.ensurePacked(meta.thumb); }).then(function () {
      img.src = window.resource(meta.thumb);
    }).catch(function () { try { img.remove(); } catch (e) {} box.textContent = initialOf(name); });
  }
  function makePlacedRow(p) {
    var row = mk('div', 'hs-item' + (getSelectedKey() === p.key ? ' on' : '')); row.dataset.key = p.key;
    var th = mk('div', 'hs-thumb'); fillThumb(th, p.name, p.meta); row.appendChild(th);
    var dims = dimsOf(p);
    var meta = mk('div', 'hs-meta');
    meta.innerHTML = '<b>' + esc(p.name) + '</b><small>' + esc((SOFT_NAME[p.cat] || '') + (dims ? ' · ' + dims : '')) + '</small>';
    row.appendChild(meta);
    var toolsEl = mk('div', 'hs-tools');
    var b1 = mk('button'); b1.type = 'button'; b1.title = '左转 45°'; b1.textContent = '↶';
    b1.addEventListener('click', function (e) { e.stopPropagation(); actOn(p.key, 'rotL'); });
    var b2 = mk('button'); b2.type = 'button'; b2.title = '右转 45°'; b2.textContent = '↷';
    b2.addEventListener('click', function (e) { e.stopPropagation(); actOn(p.key, 'rotR'); });
    var b3 = mk('button', 'danger'); b3.type = 'button'; b3.title = '删除'; b3.textContent = '✕';
    b3.addEventListener('click', function (e) { e.stopPropagation(); actOn(p.key, 'del'); });
    toolsEl.appendChild(b1); toolsEl.appendChild(b2); toolsEl.appendChild(b3);
    row.appendChild(toolsEl);
    row.addEventListener('click', function () {
      selectKey(p.key);
      if (S.drawer) toggleDrawer(false);
      refresh(true);
    });
    return row;
  }
  function makeCatalogRow(it) {
    var row = mk('div', 'hs-item'); row.dataset.key = it.key;
    var th = mk('div', 'hs-thumb'); fillThumb(th, it.name, it.meta); row.appendChild(th);
    var dims = '';
    if (it.meta && it.meta.size_mm) dims = [Math.round(it.meta.size_mm.w), Math.round(it.meta.size_mm.d), Math.round(it.meta.size_mm.h)].join(' × ') + ' mm';
    var meta = mk('div', 'hs-meta');
    var sub = it.meta ? ((it.meta.category || '') + (dims ? ' · ' + dims : '')) : '经典组合模型';
    meta.innerHTML = '<b>' + esc(it.name) + '</b><small>' + esc(sub) + '</small>';
    row.appendChild(meta);
    row.appendChild(mk('span', 'hs-plus', '＋'));
    row.title = '添加到当前空间';
    row.addEventListener('click', function () { addCatalog(it); });
    return row;
  }

  /* ============================================================
   *  子视图（分类素材 / 硬装）
   * ============================================================ */
  function openCat(catId) { S.sub = 'cat'; S.subRef = catId; S.subQuery = ''; showSub(); }
  function openFin(finId) { S.sub = 'fin'; S.subRef = finId; showSub(); }
  function closeSub() {
    if (S.sub === 'fin') {
      var pane = getFinPane(S.subRef);
      if (pane && pane.parentNode) { pane.hidden = true; byId('hsFinBank').appendChild(pane); }
    }
    S.sub = null; S.subRef = null;
    if (subEl) { subEl.hidden = true; subEl.style.display = ''; }
    refresh(true);
  }
  function getFinPane(finId) {
    return FIN_PANES[finId] || null;
  }
  function showSub() {
    if (!subEl) return;
    subEl.hidden = false;
    var title = byId('hsSubTitle'), body = byId('hsSubBody'), cnt = byId('hsSubCount');
    if (S.sub === 'cat') {
      var cat = S.subRef;
      var name = SOFT_NAME[cat] || '分类';
      title.textContent = name;
      cnt.textContent = '';
      body.innerHTML = '<input class="hs-search" id="hsSubSearch" type="search" placeholder="搜索' + esc(name) + '素材或已摆放物件"><div id="hsSubList"></div>';
      body.scrollTop = 0;
      var si = byId('hsSubSearch');
      si.value = S.subQuery;
      si.addEventListener('input', function (e) { S.subQuery = e.target.value || ''; renderCatList(placedItems()); });
      renderSub(placedItems());
    } else if (S.sub === 'fin') {
      var f = null;
      for (var i = 0; i < FIN_ITEMS.length; i++) if (FIN_ITEMS[i].id === S.subRef) f = FIN_ITEMS[i];
      title.textContent = (f ? f.name : '硬装');
      cnt.textContent = '';
      body.innerHTML = '';
      var pane = getFinPane(S.subRef);
      if (pane) { pane.hidden = false; body.appendChild(pane); }
      body.scrollTop = 0;
    }
  }
  function renderSub(placed) {
    if (!S.sub) return;
    if (S.sub === 'cat') renderCatList(placed);
  }
  function renderCatList(placed) {
    if (S.sub !== 'cat') return;
    var cat = S.subRef;
    var listEl = byId('hsSubList'), body = byId('hsSubBody');
    if (!listEl) return;
    var keepTop = body ? body.scrollTop : 0;
    var cnt = byId('hsSubCount');
    var q = String(S.subQuery || '').toLowerCase().trim();
    var mine = placed.filter(function (p) { return p.cat === cat; });
    if (cnt) cnt.textContent = '本空间 ' + mine.length + ' 件';
    var mineF = q ? mine.filter(function (p) { return (p.name + ' ' + (SOFT_NAME[p.cat] || '')).toLowerCase().indexOf(q) >= 0; }) : mine;
    var frag = document.createDocumentFragment();
    frag.appendChild(mk('h4', 'hs-group', '<span>本空间已摆放</span><span>' + mineF.length + ' 件</span>'));
    if (!mineF.length) frag.appendChild(mk('div', 'hs-empty', '还没有摆放这一类物件，从下面素材库点「＋」添加。'));
    mineF.forEach(function (p) { frag.appendChild(makePlacedRow(p)); });
    var catAll = catalog();
    frag.appendChild(mk('h4', 'hs-group', '<span>素材库 · 点＋添加</span><span>—</span>'));
    if (catAll === null) {
      frag.appendChild(mk('div', 'hs-empty', '素材库还在加载，稍等片刻会出现在这里。'));
    } else {
      var catF = catAll.filter(function (it) {
        if (it.cat !== cat) return false;
        if (!q) return true;
        return (it.name + ' ' + ((it.meta && it.meta.category) || '')).toLowerCase().indexOf(q) >= 0;
      });
      var hs4 = frag.querySelectorAll('h4.hs-group');
      if (hs4.length > 1) hs4[1].lastElementChild.textContent = catF.length + ' 个';
      if (!catF.length) frag.appendChild(mk('div', 'hs-empty', '没有匹配的素材，换个关键词试试。'));
      catF.forEach(function (it) { frag.appendChild(makeCatalogRow(it)); });
    }
    listEl.innerHTML = '';
    listEl.appendChild(frag);
    if (body) body.scrollTop = keepTop;
  }

  /* ============================================================
   *  已摆放抽屉
   * ============================================================ */
  function toggleDrawer(open) {
    S.drawer = (open === undefined) ? !S.drawer : !!open;
    var d = byId('hsPlacedDrawer'); if (d) d.classList.toggle('open', S.drawer);
    if (S.drawer) {
      S.drawerQuery = '';
      var s = byId('hsDrawerSearch'); if (s) { s.value = ''; }
      renderDrawer(placedItems());
    }
    var t = byId('hsPlacedTab'); if (t) t.title = S.drawer ? '收起已摆放' : '已摆放（点击展开）';
  }
  function renderDrawer(placed) {
    var list = byId('hsDrawerList'); if (!list) return;
    var dc = byId('hsDrawerCount'); if (dc) dc.textContent = '本空间 ' + placed.length + ' 件';
    var q = String(S.drawerQuery || '').toLowerCase().trim();
    var rows = placed.filter(function (p) { return !q || (p.name + ' ' + (SOFT_NAME[p.cat] || '')).toLowerCase().indexOf(q) >= 0; });
    var order = {}; SOFT_CATS.forEach(function (c, i) { order[c.id] = i; });
    rows.sort(function (a, b) {
      var d = (order[a.cat] || 0) - (order[b.cat] || 0);
      if (d) return d;
      return String(a.name).localeCompare(String(b.name), 'zh');
    });
    list.innerHTML = '';
    if (!rows.length) {
      list.appendChild(mk('div', 'hs-empty', placed.length ? '没有匹配的物件。' : '本空间还没有已摆放的物件。'));
      return;
    }
    rows.forEach(function (p) { list.appendChild(makePlacedRow(p)); });
  }

  /* ============================================================
   *  刷新
   * ============================================================ */
  function syncBodyMode() {
    var sc = document.querySelector('.scene');
    var inWalk = !!(sc && sc.classList.contains('walk-mode'));
    if (inWalk !== S.walk) { S.walk = inWalk; document.body.classList.toggle('hs-walk', inWalk); }
  }
  function syncLightTime(placed) {
    var sid = curSpaceId(); var sp = byIdSpace(sid);
    var pl = placed || placedItems();
    var el = byId('hsStatusTime');
    if (el) el.textContent = (sp ? sp.name + ' · ' + sid + ' · ' + pl.length + ' 件' : '') + ' ｜ ' + lightLabel();
    var sn = byId('hsSceneNow'); if (sn) sn.textContent = lightLabel();
    var tn = byId('hsTimeNow');
    if (tn) {
      var v = currentSolar();
      if (!byId('sunEnabled').checked) tn.textContent = '日照已关闭 · 人工灯独立控制';
      else { var h = ''; try { if (typeof sun9 === 'function') h = '太阳高度 ' + sun9(v).h.toFixed(1) + '°'; } catch (e) {} tn.textContent = h; }
    }
    var hn = byId('hsNight'); if (hn) { var isNight = !byId('sunEnabled').checked; if (hn.checked !== isNight) hn.checked = isNight; }
    var chipsS = all('#hsSeasonRow button');
    var chipsT = all('#hsTimeRow button[data-tidx]');
    var v2 = currentSolar();
    var night = !byId('sunEnabled').checked;
    chipsS.forEach(function (b) { b.classList.toggle('on',  +b.dataset.season === Math.floor(v2 / 5)); });
    chipsT.forEach(function (b) { b.classList.toggle('on',  +b.dataset.tidx === (v2 % 5)); });
    var nbtn = byId('hsNightBtn'); if (nbtn) nbtn.classList.toggle('on', night);
    var barDay = byId('hsBarDay'), barNight = byId('hsBarNight');
    if (barDay) { barDay.classList.toggle('active', !night); barDay.setAttribute('aria-pressed', String(!night)); }
    if (barNight) { barNight.classList.toggle('active', night); barNight.setAttribute('aria-pressed', String(night)); }
  }
  function renderOverview(placed) {
    var counts = {}; SOFT_CATS.forEach(function (c) { counts[c.id] = 0; });
    placed.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var grid = byId('hsOvGrid');
    if (grid) all('button[data-cat]', grid).forEach(function (b) { var n = b.querySelector('b'); if (n) n.textContent = counts[b.dataset.cat] || 0; });
    all('#hsSoftRows .hs-row').forEach(function (b) { var n = b.querySelector('.hs-n'); if (n) n.textContent = counts[b.dataset.cat] || 0; });
    var tot = byId('hsOvTotal'); if (tot) tot.textContent = '已布置 ' + placed.length + ' 件';
    var s = byId('hsSoftSum'); if (s) s.textContent = '共 ' + placed.length + ' 件';
    var tab = byId('hsPlacedTab'); if (tab) { var tb = tab.querySelector('b'); if (tb) tb.textContent = placed.length; }
  }
  function renderSceneState() {
    var sid = curSpaceId();
    [selL, selR, selM].forEach(function (sel) {
      if (!sel || !sid) return;
      if (sel.value !== sid) {
        for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === sid) { sel.value = sid; break; } }
      }
    });
  }
  function refresh(force) {
    if (!S.ready) return;
    try {
      var sid = curSpaceId();
      var placed = placedItems();
      var keys = placed.map(function (p) { return p.key; }).join(',');
      var sig = [sid, keys, getRev(), S.sub || '', S.subRef || '', S.drawer ? '1' : '0', currentSolar()].join('|');
      syncBodyMode();
      if (!force && sig === S.lastSig) { syncLightTime(placed); return; }
      S.lastSig = sig;
      syncRoom7(sid);
      renderOverview(placed);
      renderSceneState();
      syncLightTime(placed);
      if (S.sub) renderSub(placed);
      if (S.drawer) renderDrawer(placed);
    } catch (e) {
      if (!refresh._err) { refresh._err = 1; console.error('[ui-shell] refresh error', e); }
    }
  }

  /* ============================================================
   *  键盘焦点保护：别让输入框/下拉框吃掉 WASD
   * ============================================================ */
  function isTextEntry(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName !== 'INPUT') return false;
    return /^(text|search|email|password|url|tel|number)$/i.test(el.type || 'text');
  }
  function releaseKeyFocus(e) {
    var k = String((e && e.key) || '').toLowerCase();
    if (!/^(w|a|s|d|arrow(up|down|left|right))$/.test(k)) return;
    var ae = document.activeElement;
    if (!ae) return;
    if (ae.tagName === 'SELECT' || (ae.tagName === 'INPUT' && !isTextEntry(ae))) {
      try { ae.blur(); } catch (err) {}
    }
  }
  if (!window.__hsFocusGuard) {
    window.__hsFocusGuard = true;
    window.addEventListener('keydown', releaseKeyFocus, true);
    document.addEventListener('pointerdown', function (e) {
      var t = e.target;
      var cv = byId('view');
      if (cv && (t === cv || (t.closest && t.closest('.scene') && !(t.closest('.panel') || t.closest('aside') || t.closest('header'))))) {
        var ae = document.activeElement;
        if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT' || ae.tagName === 'TEXTAREA')) { try { ae.blur(); } catch (err) {} }
      }
    }, true);
  }

  /* ============================================================
   *  启动
   * ============================================================ */
  var bootTries = 0, bootFailed = false;
  function boot() {
    window.__HSIntroWarm = false; window.__HSIntroMinReady = false; setTimeout(function(){ window.__HSIntroMinReady=true; },3000);
    try { Promise.resolve(typeof initCC0Pack==='function'?initCC0Pack():null).then(function(){ window.__HSIntroWarm=true; }); } catch(e) { window.__HSIntroWarm=true; }
    if (S.ready || bootFailed) return;
    var ok = !!(document.querySelector('.panel') && byId('spaceBar') && byId('hs-space-select') &&
      byId('inspector') && byId('saveDock26') && byId('room7') && window.HOMESTUDIO_STUDIO);
    if (!ok) { if (++bootTries < 600) setTimeout(boot, 150); return; }
    try {
      build();
      S.ready = true;
      try { S.lastDay = (currentSolar() < 20) ? currentSolar() : 2; } catch (e) {}
      syncBodyMode();
      refresh(true);
      setInterval(function () { refresh(false); }, 600);
      console.log('[ui-shell] ready');
    } catch (e) {
      bootFailed = true;
      console.error('[ui-shell] 构建失败', e);
    }
  }
  setTimeout(boot, 0);
})();

