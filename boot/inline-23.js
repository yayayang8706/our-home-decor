
/* ============================================================
   HomeStudio 3D 家具「放置类游戏」规则（2026-12-30）
   3D 视角 = 自由视角（orbit）+ 室内漫游（walk，第一/第三人称，带小人的那个视角）：
     鼠标左键按在家具上（单击或按住拖）→ 立即被吸附成半透明待放置状态（不合法时泛红）
     移动鼠标在地面上预览 → 鼠标左键点击放置；右键 / Esc 取消并回到原位
     在「已摆放」里点一行、或点面板「移动」，在 3D 视角下也会直接吸附到鼠标
     漫游时鼠标悬停在家具上光标变抓取手型；左键点空处/墙面仍是原来的点选与拖动环顾。
   俯视图（top）保持原有规则（直接拖动、"移动"按钮 carry7 落位）不变。
   ============================================================ */
(function () {
  if (window.__HSPlace3D) return;
  window.__HSPlace3D = true;
  var cv = document.getElementById('view');
  if (!cv) return;

  var ghostObjs = new Set(), badObjs = new Set();
  var G = null;        /* 当前正在吸附的家具组 */

  /* rebuild()/drawModels() 通过它知道物件是否处于“待放置幽灵”状态：0=正常 1=合法 2=不合法 */
  window.__hsGhost = function (o) { return ghostObjs.has(o) ? (badObjs.has(o) ? 2 : 1) : 0; };

  function isOrbit() { try { return mode === 'orbit'; } catch (e) { return false; } }
  function isWalk() { try { return mode === 'walk'; } catch (e) { return false; } }
  function is3D() { return isOrbit() || isWalk(); }
  /* #msg 在折叠的说明区里、漫游时工具栏也隐藏，3D 视角里看不到；所以吸附/落位/取消另弹一条浮动提示 */
  var toastEl = null, toastTimer = 0;
  function toast(t) {
    try {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'hsPlaceToast';
        toastEl.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:#1f2f2a;color:#fff;font-size:13px;line-height:1.35;padding:8px 16px;border-radius:10px;z-index:9999;pointer-events:none;opacity:0;transition:opacity .18s;max-width:72vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.22)';
        document.body.appendChild(toastEl);
      }
      toastEl.textContent = t;
      toastEl.style.opacity = '1';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { try { toastEl.style.opacity = '0'; } catch (err) {} }, 2800);
    } catch (err) {}
  }
  function say(t) {
    if (typeof msg === 'function') { try { msg(t); } catch (e) {} }
    toast(t);
  }
  function lowAt(L, x, z) {
    return L === 1 && ((x > 9.76 && x < 14.74 && z > 1.8 && z < 7.42) || (x > 20.26 && x < 24.5 && z > 5.04 && z < 8.72)) ? -0.1 : 0;
  }

  /* 由鼠标位置求自由视角相机的世界射线（与 render() 的 persp/look 完全一致，含 X 轴翻转） */
  function orbitRay(e) {
    var r = window.HS_FIXED_VIEW?.rect(cv)||cv.getBoundingClientRect(), W = Math.max(1, r.width), H = Math.max(1, r.height); e=window.HS_FIXED_VIEW?.point(e)||e;
    var nx = ((e.clientX - r.left) / W) * 2 - 1, ny = 1 - ((e.clientY - r.top) / H) * 2;
    var cp = Math.cos(phi), sp = Math.sin(phi), ct = Math.cos(theta), st = Math.sin(theta);
    var ex = target[0] + dist * st * cp, ey = target[1] + dist * sp, ez = target[2] - dist * ct * cp;
    /* z 轴 = 相机后方（e -> target 反向） */
    var zx = ex - target[0], zy = ey - target[1], zz = ez - target[2], zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    /* x = norm(cross(up, z))，up=(0,1,0) */
    var xl = Math.hypot(zz, zx) || 1, xx = zz / xl, xy = 0, xz = -zx / xl;
    /* y = cross(z, x) */
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    var q = 1 / Math.tan(0.85 / 2), asp = W / H;
    /* 投影矩阵把 clip X 取反过，因此相机空间横向分量带负号 */
    var cx = -(nx * asp / q), cy = ny / q, cz = -1;
    var dx = cx * xx + cy * yx + cz * zx, dy = cx * xy + cy * yy + cz * zy, dz = cx * xz + cy * yz + cz * zz;
    var dl = Math.hypot(dx, dy, dz) || 1;
    return { o: [ex, ey, ez], d: [dx / dl, dy / dl, dz / dl] };
  }
  function planeHit(ray, y) {
    if (!ray || Math.abs(ray.d[1]) < 1e-4) return null;
    var t = (y - ray.o[1]) / ray.d[1];
    if (t < 0.05 || t > 260) return null;
    return { x: ray.o[0] + ray.d[0] * t, z: ray.o[2] + ray.d[2] * t };
  }
  /* 当前视角下鼠标对应的世界射线：自由视角用轨道相机；漫游（第一/第三人称）用漫游相机（与渲染同一套） */
  function curRay(e) {
    if (isWalk() && typeof walkRayFromPointer === 'function') {
      try {
        var r = walkRayFromPointer(e);
        if (r && r.origin && r.dir) return { o: r.origin, d: r.dir };
      } catch (err) {}
    }
    return orbitRay(e);
  }
  /* 漫游模式下拾取家具：沿用漫游自带的 walkPick（已含墙体/家具遮挡、只看当前漫游楼层） */
  function pickWalk(e) {
    if (typeof walkPick !== 'function') return null;
    var hit = null;
    try { hit = walkPick(e); } catch (err) { hit = null; }
    if (!hit || hit.category !== 'furniture' || !hit.center || !hit.size) return null;
    return hit;
  }
  function pickAny(e) { return isWalk() ? pickWalk(e) : pickOrbit(e); }

  /* 自由视角拾取家具：先取最近的家具，再排除被墙/屋顶/梁/楼梯挡住的“隔墙点选” */
  function pickOrbit(e) {
    var ray = orbitRay(e), best = Infinity, hit = null;
    for (var i = 0; i < model.objects.length; i++) {
      var o = model.objects[i];
      if (!o.center || !o.size || o.category !== 'furniture') continue;
      if (typeof visible === 'function' && !visible(o)) continue;
      var t = walkRayBox(ray.o, ray.d, o, 160);
      if (t === null || t >= best) continue;
      best = t; hit = o;
    }
    if (!hit) return null;
    var cutEl = document.getElementById('cut'), cutOn = !!(cutEl && cutEl.checked);
    for (var j = 0; j < model.objects.length; j++) {
      var w = model.objects[j];
      if (!w.center || !w.size || w === hit) continue;
      if (w.category !== 'wall' && w.category !== 'roof' && w.category !== 'beam' && w.category !== 'stair') continue;
      if (typeof visible === 'function' && !visible(w)) continue;
      var t2 = walkRayBox(ray.o, ray.d, w, 160);
      if (t2 === null || t2 >= best - 0.03) continue;
      if (w.category === 'wall' && cutOn) {
        var hy = ray.o[1] + ray.d[1] * t2, base = w.level === 1 ? 0 : 3.6;
        if (hy > base + 1.12) continue; /* 剖切掉的上半段墙不遮挡 */
      }
      return null;
    }
    return hit;
  }

  function begin(hit, e) {
    if (!hit) return false;
    var gid = hit.group;
    if (!gid) {
      if (typeof keep7 === 'function') keep7();
      hit.group = hit.id || ('p3d_' + Date.now());
      if (typeof groupList === 'function') groupList();
      gid = hit.group;
    }
    var g = groups[gid];
    if (!g || !g.length || g.some(function (o) { return o.category !== 'furniture' || !o.center || !o.size; })) {
      say('这件物件不支持移动');
      return false;
    }
    const W=window.HS_WORLD_CONTEXT, owner=W?.owner(g[0]);
    if(!owner||owner.editable===false||owner.editableFurniture===false||g.some(o=>W.owner(o)?.id!==owner.id)){say('物品没有可编辑的正式空间');return false;}
    if(isWalk()&&W.get()?.id!==owner.id){say('请先进入物品所在空间');return false;}
    if(!isWalk())W.select(owner.id,false);
    if (G) cancel(true);
    try { if (typeof walkHideMenu === 'function') walkHideMenu(); } catch (err) {}
    var L = g[0].level || 1;
    var snap = null;
    try { snap = structuredClone(model.objects); } catch (err) { try { snap = JSON.parse(JSON.stringify(model.objects)); } catch (e2) {} }
    G = {
      gid: gid, g: g, L: L, ownerId:owner.id,domain:owner.domain,base:owner.domain==='ground'?hsGroundY(owner.id):cc0FloorYAt(g[0].center[0],g[0].center[2],L),
      start: g.map(function (o) { return o.center.slice(); }),
      p0: null, dx: 0, dz: 0, bad: false, snap: snap
    };
    g.forEach(function (o) { ghostObjs.add(o); badObjs.delete(o); });
    var p0 = null;
    if (e) { try { p0 = planeHit(curRay(e), G.base); } catch (err) {} }
    G.p0 = p0;
    G.jump = !p0; /* 没有点击射线参考点（例如点“移动”按钮）时，第一次移动直接吸附到鼠标处 */
    try {
      selected = gid;
      var ob = document.getElementById('object');
      if (ob) { ob.value = gid; if (typeof choose === 'function') choose(); }
    } catch (err) {}
    cv.style.cursor = 'grabbing';
    say('已吸附「' + (hit.name || gid) + '」：移动鼠标预览，左键点击放置，右键或 Esc 取消');
    try { dirty = true; } catch (err) {}
    if (typeof rebuild === 'function') { try { rebuild(); } catch (err) {} }
    return true;
  }

  function setDelta(dx, dz) {
    if (!G) return;
    G.dx = dx; G.dz = dz;
    G.g.forEach(function (o, i) {
      o.center[0] = G.start[i][0] + dx;
      o.center[2] = G.start[i][2] + dz;
    });
    var ok = true;
    if (typeof legalPlacement === 'function') { try { const W=window.HS_WORLD_CONTEXT,r=W.byId(G.ownerId);ok=W.get()?.id===r.id&&G.g.every(o=>W.contains(r,o.center[0],o.center[2]))&&legalPlacement(G.g); } catch (err) { ok = false; } } else if (typeof legal9 === 'function') { try { ok = legal9(G.g); } catch (err) { ok = true; } }
    G.bad = !ok;
    G.g.forEach(function (o) { if (ok) badObjs.delete(o); else badObjs.add(o); });
    try { dirty = true; } catch (err) {}
    if (typeof rebuild === 'function') { try { rebuild(); } catch (err) {} }
  }
  function move(e) {
    if (!G) return;
    var p = planeHit(curRay(e), G.base);
    if (!p) return;
    if (G.jump || !G.p0) { G.jump = false; G.p0 = { x: G.start[0][0], z: G.start[0][2] }; }
    setDelta(p.x - G.p0.x, p.z - G.p0.z);
  }
  function finish() {
    if (!G) return null;
    var g = G.g;
    g.forEach(function (o) { ghostObjs.delete(o); badObjs.delete(o); });
    cv.style.cursor = '';
    return g;
  }
  function commit() {
    if (!G) return false;
    if (G.bad) { say('这里无法放置（会超出房间或与墙、楼梯冲突），换个位置再点'); return false; }
    var g = G.g, L = G.L, s0 = G.start[0], snap = G.snap, gid = G.gid;
    try {
      if (Array.isArray(undo7)) { undo7.push(snap); while (undo7.length > 8) undo7.shift(); }
    } catch (err) {}
    var groundId = hsGroundIdOf(g);
    if (groundId) { hsSnapGroundGroup(g, groundId); }
    else { var dy = cc0FloorYAt(g[0].center[0],g[0].center[2],L)-cc0FloorYAt(s0[0],s0[2],L);
      if (Math.abs(dy) > 1e-6) g.forEach(function (o) { o.center[1] += dy; }); }
    var nm = g[0].name || gid;
    G = null;
    g.forEach(function (o) { ghostObjs.delete(o); badObjs.delete(o); });
    cv.style.cursor = '';
    try { revision++; } catch (err) {}
    try { dirty = true; } catch (err) {}
    try { if (typeof choose === 'function') choose(); } catch (err) {}
    try { if (groundId) hsCaptureGround(groundId); } catch (err) {}
    try { if (typeof queueSave25 === 'function') queueSave25(); } catch (err) {}
    if (typeof rebuild === 'function') { try { rebuild(); } catch (err) {} }
    say('「' + nm + '」已放置');
    return true;
  }
  function cancel(silent) {
    if (!G) return false;
    var g = G.g, st = G.start;
    g.forEach(function (o, i) { o.center = st[i].slice(); ghostObjs.delete(o); badObjs.delete(o); });
    G = null;
    cv.style.cursor = '';
    try { dirty = true; } catch (err) {}
    try { if (typeof choose === 'function') choose(); } catch (err) {}
    if (typeof rebuild === 'function') { try { rebuild(); } catch (err) {} }
    if (!silent) say('已取消放置，家具回到原位');
    return true;
  }

  /* ---------- 画布指针接管（3D 视角：自由视角 + 室内漫游）---------
     按下的瞬间就判定：点在落地家具上 → 直接吸附（可单击后移动鼠标，也可按住拖动）；
     没点中家具 → 交回原来的处理（自由视角拖动旋转相机 / 漫游里点选或拖动环顾）。 */
  var ctxBlockUntil = 0;
  function blockCtx() { try { ctxBlockUntil = performance.now() + 800; } catch (err) {} }
  window.addEventListener('contextmenu', function (e) {
    if (performance.now() < ctxBlockUntil) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  var lastHover = 0;
  function hoverCursor(e) {
    if (!is3D() || e.pointerType === 'touch' || e.buttons) return;
    var now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    var hit = null;
    try { hit = pickAny(e); } catch (err) { hit = null; }
    cv.style.cursor = hit ? 'grab' : '';
  }

  var prevDown = cv.onpointerdown, prevMove = cv.onpointermove, prevUp = cv.onpointerup, prevCancel = cv.onpointercancel;
  cv.onpointerdown = function (e) {
    if (G) {
      if (e.button === 2) { blockCtx(); cancel(); return; }
      if (e.button === 0 || e.pointerType === 'touch') { move(e); commit(); return; }
      return;
    }
    if (is3D() && (e.button === 0 || e.pointerType === 'touch')) {
      var hit = null;
      try { hit = pickAny(e); } catch (err) { hit = null; }
      if (hit) {
        var ok = false;
        try { ok = begin(hit, e); } catch (err) { ok = false; }
        if (ok) {
          try { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); } catch (err) {}
          if (e.pointerType === 'mouse') e.preventDefault();
          return;
        }
      }
    }
    return prevDown ? prevDown.call(cv, e) : undefined;
  };
  cv.onpointermove = function (e) {
    if (G) { move(e); return; }
    hoverCursor(e);
    return prevMove ? prevMove.call(cv, e) : undefined;
  };
  cv.onpointerup = function (e) {
    if (G) return; /* 吸附中：抬起不落位，避免“按下即拾取”的这一次抬手误提交 */
    return prevUp ? prevUp.call(cv, e) : undefined;
  };
  cv.onpointercancel = function (e) {
    if (G) { cancel(true); return; }
    return prevCancel ? prevCancel.call(cv, e) : undefined;
  };

  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && G) cancel(); }, true);

  /* 漫游/自由视角底部提示补一句“家具可吸附搬运”，让人知道能点家具 */
  try {
    var _updateUI = updateUI;
    updateUI = function () {
      var r = _updateUI.apply(this, arguments);
      try {
        if (is3D()) {
          var h = document.getElementById('hint');
          if (h) {
            var t = h.textContent || '';
            if (t.indexOf('家具') < 0) h.textContent = t + ' · 左键点家具可吸附搬运';
          }
        }
      } catch (err) {}
      return r;
    };
  } catch (e) {}

  /* 切换视角 / 楼层 / 换空间时自动放弃吸附（恢复原位） */
  try {
    var _setmode = setmode;
    setmode = function (m) { if (G) cancel(true); try { cv.style.cursor = ''; } catch (e2) {} return _setmode.apply(this, arguments); };
  } catch (e) {}
  try {
    var _setlevel = setlevel;
    setlevel = function (l) { if (G) cancel(true); try { cv.style.cursor = ''; } catch (e2) {} return _setlevel.apply(this, arguments); };
  } catch (e) {}

  /* 吸附过程中点了面板上会改动家具的按钮（旋转/复制/删除/撤销、抽屉小按钮）→ 先放弃吸附回原位 */
  document.addEventListener('click', function (ev) {
    if (!G) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('#moveHere')) return;
    if (t.closest('#eraseHere,#copyHere,#plusRot,#minusRot,#undoHere,.hs-tools button,#hsDrawerList .hs-item')) cancel(true);
  }, true);

  /* 已摆放抽屉：3D 视角（自由视角/漫游）下点一行 = 选中该家具并直接吸附到鼠标（俯视图仍只做选中）；
     行内旋转/删除小按钮不触发吸附。 */
  document.addEventListener('click', function (ev) {
    if (!is3D()) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('.hs-tools')) return;
    var row = t.closest('#hsDrawerList .hs-item');
    if (!row || !row.dataset || !row.dataset.key) return;
    var key = row.dataset.key;
    setTimeout(function () {
      if (!is3D() || G) return;
      var g = groups[key];
      if (!g || !g.length || g.some(function (o) { return o.category !== 'furniture' || !o.center || !o.size; })) return;
      begin(g[0], null);
    }, 40);
  });

  /* 「移动」按钮：3D 视角（自由视角/漫游）下直接进入吸附态；俯视图沿用原来的 edit7/carry7 规则。
     #moveHere 由 startWorkspace() 动态生成，所以用捕获阶段的事件委托。 */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('#moveHere') : null;
    if (!t) return;
    if (!is3D()) return; /* 俯视图：交给原来的 onclick（edit7 → carry7） */
    ev.preventDefault();
    ev.stopImmediatePropagation();
    var g = groups[selected];
    if (!g || !g.length || g.some(function (o) { return o.category !== 'furniture' || !o.center || !o.size; })) { say('请先选择一件落地家具'); return; }
    begin(g[0], null);
  }, true);

  window.HS_MOVE_STATE=()=>carry7?{gid:carry7.g[0]?.group,ownerId:carry7.ownerId,domain:carry7.domain,mode:'top'}:window.__HSPlace3D.state()?{...window.__HSPlace3D.state(),mode:mode}:null;
  window.__HSPlace3D = {
    begin: function (gid, e) { var g = groups[gid]; return g && g.length ? begin(g[0], e || null) : false; },
    commit: commit, cancel: cancel, move: move, pick: pickAny, pickOrbit: pickOrbit, pickWalk: pickWalk, ray: curRay, orbitRay: orbitRay,
    state: function () { return G ? { gid: G.gid, ownerId:G.ownerId,domain:G.domain,bad: G.bad, dx: G.dx, dz: G.dz } : null; }
  };
})();

