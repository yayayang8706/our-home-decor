
window.HS_STATIC_READY.then(()=>{

(function () {
  const dataEl = document.getElementById('homestudio-studio-data');
  if (!dataEl) { console.error('[HomeStudio] 缺少空间资产数据块'); return; }
  const DATA = JSON.parse(dataEl.textContent);
  const SPACES = DATA.spaces || [];
  const ASSETS = DATA.assets || [];
  const LAYOUTS = DATA.layouts || {};
  const spaceById = Object.fromEntries(SPACES.map(s => [s.spaceId, s]));
  window.__HS_SPACE_MAP = spaceById; window.spaceById = spaceById;
  const assetById = Object.fromEntries(ASSETS.map(a => [a.assetId, a]));
  const assetByLegacy = Object.fromEntries(ASSETS.filter(a => a.legacyKey).map(a => [a.legacyKey, a]));
  const FLOOR_H = 3.6;
  const SAVE_VERSION = 'hs-layout-1';

  let currentSpaceId = null;
  let lastSnapshot = null;
  let syncTimer = null;
  let applying = false;
  const appliedSpaces = new Set();
  const adoptedLayouts = {};   // spaceId -> 本机存档里比内嵌表新的 updatedAt
  let layoutAdopted = false;   // 启动仲裁是否已执行

  function setStatus(text) {
    const st = document.getElementById('hs-space-status');
    if (st) st.textContent = text;
  }

  // House.html 顶层用 let model 声明，不会挂到 window 上；必须用词法全局直接取。
  function getModel() {
    return (typeof model !== 'undefined') ? model : window.model;
  }

  function syncRoomIds() {
    const M = getModel();
    if (!M || !Array.isArray(M.rooms)) return;
    for (const r of M.rooms) {
      if (r.id && spaceById[r.id]) continue;
      const hit = SPACES.find(s => s.level === (r.level || 1) &&
        (s.name === r.name || (s.aliases || []).includes(r.name)));
      if (hit) r.id = hit.spaceId;
    }
  }

  function objectGroupOf(item) {
    return 'hs_' + String(item.instanceId).replace(/[^A-Za-z0-9_-]/g, '_');
  }

  function clearSpaceObjects(space) {
    const b = space.bounds;
    const floor = space.level;
    const isManaged = o => o.hsSpaceId === space.spaceId ||
      o.group === 'hs_' + space.spaceId ||
      (o.instanceId && String(o.instanceId).startsWith(space.spaceId + '.'));
    const inBounds = o => {
      if (!o.center) return false;
      const x = o.center[0], z = o.center[2];
      return x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3];
    };
    const isFurnitureLike = o => o.category === 'furniture' || !!o.assetKey ||
      /植物|盆栽|沙发|床|桌|椅|柜|灯|地毯|花架|洁具/.test(o.name || '');
    const isArch = o => ['wall', 'floor', 'ceiling', 'roof', 'stair',
      'door', 'window', 'beam', 'column', 'ground'].includes(o.category);
    // 只清掉资产化的可编辑家具；ORIGINAL 里手工拼的默认陈设（无 assetKey）保留，
    // 避免对某个房间建表后整屋默认家具一次性消失。
    const isAssetBacked = o => !!(o.assetKey || o.assetFile || o.assetLoaded);
    model.objects = model.objects.filter(o =>
      !(isManaged(o) || (inBounds(o) && o.level === floor && isFurnitureLike(o) && !isArch(o) && isAssetBacked(o))));
  }

  function nextInstanceId(spaceId, assetId, items) {
    const short = assetId.includes('.') ? assetId.split('.').slice(1).join('.') : assetId;
    const prefix = spaceId + '.' + short + '.';
    let max = 0;
    for (const it of items) {
      const iid = String(it.instanceId || '');
      if (iid.startsWith(prefix)) {
        const tail = iid.slice(prefix.length);
        if (/^\d+$/.test(tail)) max = Math.max(max, parseInt(tail, 10));
      }
    }
    return prefix + String(max + 1).padStart(2, '0');
  }

  function inSpaceBounds(o, space) {
    if (!o.center) return false;
    const b = space.bounds;
    return o.center[0] >= b[0] && o.center[0] <= b[1] &&
      o.center[2] >= b[2] && o.center[2] <= b[3];
  }

  function isProtectedGroup(o) {
    return typeof FIXED_GROUPS25 !== 'undefined' && FIXED_GROUPS25.has(o.group);
  }

  // 视角/人物所在空间：取包含该点、楼层一致且面积最小的空间
  let freshFurnitureCache = null;
  function countSpaceFurniture(space) {
    const M = getModel();
    if (!M || !Array.isArray(M.objects)) return 0;
    return M.objects.filter(o => o.category === 'furniture' && o.center &&
      o.level === space.level && inSpaceBounds(o, space)).length;
  }
  function getFreshFurniture() {
    if (freshFurnitureCache) return freshFurnitureCache;
    if (typeof furnished !== 'function' || typeof arrange !== 'function' ||
        typeof restyle !== 'function' || typeof design29 !== 'function' ||
        typeof ORIGINAL === 'undefined') return [];
    const fresh = furnished(arrange(restyle(design29(false, design29(true, structuredClone(ORIGINAL.objects))))));
    freshFurnitureCache = fresh.filter(o => o.category === 'furniture' && o.center && o.size);
    return freshFurnitureCache;
  }
  function restoreDefaultFurniture(space) {
    const M = getModel();
    if (!M || !Array.isArray(M.objects)) return 0;
    const add = getFreshFurniture().filter(o => o.level === space.level && inSpaceBounds(o, space));
    for (const o of add) M.objects.push(structuredClone(o));
    return add.length;
  }
  // 首次应用空表空间时，保留房间现有陈设；若此前被清空过，则按默认陈设补回
  function repairWipedSpaces() {
    let restored = 0;
    for (const s of SPACES) {
      if (Object.prototype.hasOwnProperty.call(LAYOUTS, s.spaceId)) continue; // 明确存在的空间表以表为准，包括空表
      if (countSpaceFurniture(s) > 0) continue;
      restored += restoreDefaultFurniture(s);
    }
    if (restored) {
      try { groupList(); revision++; dirty = true; rebuild(); } catch (e) {}
      try { if (typeof saveLocal24 === 'function') saveLocal24(); } catch (e) {}
    }
    return restored;
  }

  function findSpaceAt(x, z, level) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    const current = typeof currentSpaceId === 'string' ? spaceById[currentSpaceId] : null;
    if (current && (!level || current.level === level)) {
      const b = current.bounds;
      if (b && x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]) return current;
    }
    let hit = null, bestArea = Infinity;
    for (const s of SPACES) {
      if (level && s.level !== level) continue;
      const b = s.bounds;
      if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      const area = (b[1] - b[0]) * (b[3] - b[2]);
      if (area < bestArea) { bestArea = area; hit = s; }
    }
    return hit;
  }
  function spaceIdOfSelected() {
    try {
      if (typeof selected === 'undefined' || !selected) return null;
      if (typeof groups === 'undefined' || !groups) return null;
      const gs = groups[selected];
      if (!gs || !gs.length) return null;
      for (const o of gs) {
        if (o.hsSpaceId && spaceById[o.hsSpaceId]) return o.hsSpaceId;
      }
      for (const o of gs) {
        if (!o.center) continue;
        const s = findSpaceAt(o.center[0], o.center[2], o.level);
        if (s) return s.spaceId;
      }
    } catch (e) {}
    return null;
  }

  function detectActiveSpaceId() {
    try {
      if (typeof mode !== 'undefined' && mode === 'walk') {
        if (typeof travel !== 'undefined' && travel) return null;
        const lvl = (typeof walkLevel !== 'undefined' && walkLevel) ? Number(walkLevel) : null;
        if (typeof eye !== 'undefined' && Array.isArray(eye)) {
          const x = eye[0], z = eye[2];
          const current = typeof currentSpaceId === 'string' && spaceById[currentSpaceId] ? spaceById[currentSpaceId] : null;
          if (current && (!lvl || current.level === lvl)) {
            const b = current.bounds;
            if (b && x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]) return current.spaceId;
          }
          const s = findSpaceAt(x, z, lvl);
          if (s) return s.spaceId;
        }
      }
    } catch (e) {}
    return spaceIdOfSelected();
  }
  function followViewpointSpace(){const r=window.HS_WORLD_CONTEXT?.get();currentSpaceId=r?.domain==="building"?r.id:null;}
  function captureSpaceItems(space, spaceId) {
    const floorY = (space.level - 1) * FLOOR_H;
    const list = [];
    const seen = new Set();
    for (const o of model.objects) {
      if (o.hsGroundId || o.hsGroundInstanceId || o.domain === 'ground') continue;
      if (o.category !== 'furniture' || !o.center || !o.size || isProtectedGroup(o)) continue;
      const asset = o.assetId && assetById[o.assetId] ? assetById[o.assetId] : assetByLegacy[o.assetKey];
      if (!asset) continue;
      const within = o.level === space.level && inSpaceBounds(o, space);
      if (o.hsSpaceId === spaceId) {
        if (!within) continue; // 已被移出本空间：不再写进本表
      } else if (o.hsSpaceId) {
        // 原本属于别的空间：只有被拖进本空间才改隶到本空间
        if (!within) continue;
        o.hsSpaceId = spaceId;
        o.assetId = asset.assetId;
        o.instanceId = nextInstanceId(spaceId, asset.assetId, list);
      } else {
        if (!within) continue;
        o.hsSpaceId = spaceId;
        o.assetId = asset.assetId;
        o.instanceId = nextInstanceId(spaceId, asset.assetId, list);
      }
      if (!o.instanceId) {
        o.instanceId = nextInstanceId(spaceId, asset.assetId, list);
      }
      if (seen.has(o.instanceId)) continue;
      seen.add(o.instanceId);
      let y = o.center[1] - floorY;
      if (o.assetPivot === 'bottom') y -= o.size[1] / 2;
      let rot = (o.rotation ?? o.rot ?? 0) % 360;
      if (rot < 0) rot += 360;
      list.push({
        instanceId: o.instanceId,
        assetId: asset.assetId,
        x: Math.round(o.center[0] * 1000) / 1000,
        y: Math.round(y * 1000) / 1000,
        z: Math.round(o.center[2] * 1000) / 1000,
        rotation: Math.round(rot * 10) / 10,
        scale: Math.round((o.assetScale || 1) * 1000) / 1000
      });
    }
    return list;
  }

  function makeLayoutEnvelope(spaceId, items) {
    const baseUpdatedAt = (DATA.updatedAt && DATA.updatedAt[spaceId]) || 0;
    let updatedAt = Date.now();
    if (updatedAt <= baseUpdatedAt) updatedAt = baseUpdatedAt + 1;
    // 注意：不再把 DATA.updatedAt 改成本地时间——它代表“当前表版本”，
    // 同步工具靠 baseUpdatedAt <= 表 updatedAt 判断这是不是一次基于当前表的真实编辑。
    return { schemaVersion: 1, spaceId, items, updatedAt, baseUpdatedAt };
  }

  function layoutSignature(items) {
    return JSON.stringify((items || []).map(it => [it.instanceId, it.assetId,
      Math.round(Number(it.x) * 1000) / 1000, Math.round(Number(it.y) * 1000) / 1000,
      Math.round(Number(it.z) * 1000) / 1000,
      Math.round(Number(it.rotation || 0) * 10) / 10,
      Math.round(Number(it.scale || 1) * 1000) / 1000]).sort((a, b) => (a[0] + '').localeCompare(b[0] + '')));
  }

  // 启动仲裁：本机存档（用户上次在客户端保存的布置）优先于 House.html 内嵌的初始表；
  // 统一保存来源：只要本机存档带有合法空间表，就以它为当前方案。
  // 空数组也是有效方案，表示该空间已被清空，不能再回退到默认家具。
  function captureAllSpaceLayouts() {
    const all = {};
    for (const s of SPACES) all[s.spaceId] = captureSpaceItems(s, s.spaceId);
    return all;
  }
  function publishAllSpaceLayouts() {
    const M = getModel();
    if (!M) return null;
    const layouts = captureAllSpaceLayouts();
    M.hsLayouts = { schemaVersion: 1, updatedAt: Date.now(), layouts };
    return layouts;
  }
  function ensureEntryHallAnchor() {
    const sid = 'C1-03';
    if (!spaceById[sid]) return;
    const current = Array.isArray(LAYOUTS[sid]) ? LAYOUTS[sid] : [];
    if (current.length) return;
    LAYOUTS[sid] = [{ instanceId: 'C1-03.potted_plant_04.01', assetId: 'soft.potted_plant_04', x: 10.35, y: 0, z: 0.55, rotation: 0, scale: 1 }];
  }
  async function ensureGardenTestTrees(){ if(window.__HSGardenTestTrees)return; await initCC0Pack(); const defs=[['plant.pear_blossom_tree.single',12.4,-1.8,.72,0],['plant.pear_blossom_tree.single',15.6,-1.8,.72,0],['plant.orange_tree.single',-1.2,9,.66,0],['plant.osmanthus_tree.single',-1.2,4.8,.62,0],['plant.magnolia_tree.single',25.6,8,.68,0]]; let i=0; for(const d of defs){const meta=cc0Meta.get(d[0]);if(!meta)continue;const q=meta.size_mm,size=[q.w,q.h,q.d].map(v=>v*.001*d[3]);model.objects.push({id:'garden_test_'+i,group:'garden_test_'+i,name:meta.name_zh,level:1,category:'garden',assetCategory:'植物',center:[d[1],size[1]/2,d[2]],size,rotation:d[4],rot:d[4],shape:'asset',color:'#789b5b',mat:0,assetKey:d[0],assetFile:meta.file,assetScale:d[3],assetPivot:'bottom',assetLicense:meta.license,assetCredit:meta.credit,assetLoaded:false});i++;}window.__HSGardenTestTrees=true;await Promise.all(defs.map(d=>ensureCC0Asset(d[0])));rebuild(); }
  function adoptLocalLayouts(){layoutAdopted=true;}
  function writeTableSnapshot(spaceId, items, hs) {
    // 主通道：把表挂在 model 上，sync9() 返回 model，宿主 commit33 保存时天然带上 hsLayout
    const M = getModel();
    if (M) { M.hsLayout = hs; M.hsGroundLayouts = window.HOMESTUDIO_PENDING_GROUNDS || {}; }
    // 辅通道：独立写一份 envelope，便于无宿主环境下的调试与即时同步
    const vault = window.chrome?.webview?.hostObjects?.sync?.vault;
    if (!vault || typeof vault.Write !== 'function') return true;
    let payload = '{}';
    try {
      payload = typeof sync9 === 'function' ? JSON.stringify(sync9()) : JSON.stringify(model || {});
    } catch (e) {
      console.error('[HomeStudio] 构造存档 payload 失败', e);
    }
    const env = {
      payload,
      savedAt: Date.now(),
      manual: true,
      version: '3.3',
      path: location.pathname,
      hsLayout: hs
    };
    try {
      vault.Write(JSON.stringify(env), true);
    } catch (e) {
      console.error('[HomeStudio] 写入宿主存档失败（主通道仍有效）', e);
    }
    return true;
  }

  function flushTableSync(){}
  function scheduleTableSync(){}
  async function applySpaceLayout(spaceId) {
    const space = spaceById[spaceId];
    if (!space) throw Error('未知空间 ID: ' + spaceId);
    applying = true;
    try {
      await initCC0Pack();
      syncRoomIds();
      // 先等本机存档恢复完成，再仲裁“本机布置 vs 内嵌初始表”，避免每次打开都被初始表覆盖
      for (let i = 0; i < 80 && (typeof restoring24 !== 'undefined' && restoring24); i++) {
        await new Promise(r => setTimeout(r, 100));
      }
      adoptLocalLayouts();
      const items = LAYOUTS[spaceId] || [];
      const hasTable = Object.prototype.hasOwnProperty.call(LAYOUTS, spaceId);
      if (!hasTable) {
        // 空表：不清空房间，保留现有陈设作为基线；被清空过则补回默认陈设
        if (countSpaceFurniture(space) === 0) restoreDefaultFurniture(space);
        currentSpaceId = spaceId;
        const captured = captureSpaceItems(space, spaceId);
        lastSnapshot = JSON.stringify(captured);
        appliedSpaces.add(spaceId);
        const M = getModel();
        if (M) delete M.hsLayout; // 空表初始化不主动写表，等真实调整后再落盘
        groupList();
        revision++;
        dirty = true;
        rebuild();
        if (typeof saveLocal24 === 'function') await saveLocal24();
        const out = { spaceId, before: 0, after: captured.length, saved: true };
        window.HOMESTUDIO_LAST_LAYOUT = out;
        return out;
      }
      clearSpaceObjects(space);
      const floorY = (space.level - 1) * FLOOR_H;
      const keys = [];
      for (const it of items) {
        const asset = assetById[it.assetId];
        if (!asset) throw Error('资产目录中不存在: ' + it.assetId);
        const m = cc0Meta.get(asset.legacyKey);
        if (!m) throw Error('内嵌模型中不存在: ' + asset.legacyKey);
        const s = m.size_mm, sc = it.scale || 1;
        const size = [s.w, s.h, s.d].map(v => v * 0.001 * sc);
        const yBase = floorY + (it.y || 0);
        const centerY = m.pivot === 'bottom' ? yBase + size[1] / 2 : yBase;
        const grp = objectGroupOf(it);
        model.objects.push({
          id: 'hs_' + it.instanceId,
          instanceId: it.instanceId,
          assetId: it.assetId,
          hsSpaceId: spaceId,
          group: grp,
          roomId: spaceId,
          level: space.level,
          category: 'furniture',
          assetKey: asset.legacyKey,
          assetPivot: m.pivot,
          assetScale: sc,
          assetFile: m.file,
          assetLicense: m.license,
          assetCredit: m.credit,
          name: m.name_zh || asset.name || asset.legacyKey,
          shape: 'box',
          center: [it.x, centerY, it.z],
          size,
          rotation: it.rotation || 0,
          rot: it.rotation || 0,
          mat: 0,
          color: '#c8b49b'
        });
        keys.push(asset.legacyKey);
      }
      currentSpaceId = spaceId;
      const captured = captureSpaceItems(space, spaceId);
      lastSnapshot = JSON.stringify(captured);
      const M = getModel();
      const tableUpdatedAt = (DATA.updatedAt && DATA.updatedAt[spaceId]) || 0;
      const sameAsTable = layoutSignature(captured) === layoutSignature(items);
      let needSave = false;
      if (M) {
        if (sameAsTable) {
          const adoptedUpd = adoptedLayouts[spaceId] || 0;
          const upd = adoptedUpd > tableUpdatedAt ? adoptedUpd : tableUpdatedAt;
          // 与表一致：保留真实时间戳，不制造“新版本”，避免每次打开都被当成刚改过
          M.hsLayout = { schemaVersion: 1, spaceId, items: captured, updatedAt: upd, baseUpdatedAt: tableUpdatedAt };
          if (adoptedUpd > tableUpdatedAt) needSave = true; // 采纳了本机布置 → 写一次存档，好让同步工具落表
        } else {
          M.hsLayout = makeLayoutEnvelope(spaceId, captured);
          needSave = true;
        }
      }
      groupList();
      revision++;
      dirty = true;
      await Promise.all([...new Set(keys)].map(k => ensureCC0Asset(k)));
      rebuild();
      if (needSave && typeof saveLocal24 === 'function') await saveLocal24();
      window.HOMESTUDIO_LAST_LAYOUT = { spaceId, before: 0, after: items.length, saved: true };
      appliedSpaces.add(spaceId);
      return window.HOMESTUDIO_LAST_LAYOUT;
    } finally {
      applying = false;
    }
  }

  function buildSpaceBar() {
    const bar = document.createElement('div');
    bar.id = 'hs-space-bar';
    bar.style.cssText = 'position:fixed;right:12px;top:12px;z-index:9999;background:#fffaf1ee;' +
      'border:1px solid #d8c9b5;border-radius:10px;padding:8px 10px;font:12px/1.4 sans-serif;' +
      'color:#4a3a2a;box-shadow:0 2px 10px #0002;max-height:80vh;overflow:auto';
    const label = document.createElement('label');
    label.textContent = '固定空间 ID → 资产表： ';
    const sel = document.createElement('select');
    sel.id = 'hs-space-select';
    for (const s of SPACES) {
      const n = (LAYOUTS[s.spaceId] || []).length;
      sel.add(new Option(s.spaceId + ' · ' + s.name + ' (' + n + ')', s.spaceId));
    }
    label.append(sel);
    const status = document.createElement('div');
    status.id = 'hs-space-status';
    status.style.cssText = 'margin-top:6px;font-size:11px;opacity:.8';
    const tip = document.createElement('div');
    tip.style.cssText = 'margin-top:4px;font-size:11px;opacity:.7';
    tip.className='hs-space-help'; tip.textContent = '点选/右键逐件编辑，保存即同步到该空间资产表';
    bar.append(label, status, tip);
    document.body.append(bar);
    sel.onchange=()=>window.HS_WORLD_CONTEXT?.select(sel.value.split(":").pop());
    return sel;
  }

  window.HOMESTUDIO_STUDIO = {
    spaces: SPACES,
    assets: ASSETS,
    layouts: LAYOUTS,
    applySpaceLayout(spaceId){return window.HS_WORLD_CONTEXT?.select(spaceId);},
    captureCurrentLayout() {
      followViewpointSpace();
      const s = spaceById[currentSpaceId];
      return s ? captureSpaceItems(s, currentSpaceId) : [];
    },
    syncNow() { followViewpointSpace(); if (!applying) flushTableSync(true); },
    selectSpace(spaceId) {
      const sel = document.getElementById('hs-space-select');
      if (sel) { sel.value = spaceId; return sel.onchange(); }
      return window.HS_WORLD_CONTEXT?.select(spaceId);
    },
    reloadData() { location.reload(); }
  };

  // 每次宿主保存（自动/手动）前，先把当前空间表刷新到 model 上，保证 payload 内一定带最新表
  try {
    if (typeof commit33 === 'function' && !commit33.__hsWrapped) {
      const baseCommit = commit33;
      const wrapped = function (manual) {
        try {
          followViewpointSpace();
          const M = getModel();
          const s = spaceById[currentSpaceId];
          if (M && s && !applying) {
            try { publishAllSpaceLayouts(); } catch (e) { console.warn('[HomeStudio] 鍏ㄧ┖闂磋〃鍙戝竷澶辫触', e); }
            if (typeof sync9 === 'function') sync9();
            const cap = captureSpaceItems(s, currentSpaceId);
            const cur = M.hsLayout;
            if (!cur || cur.spaceId !== currentSpaceId || layoutSignature(cur.items) !== layoutSignature(cap)) {
              // 首次挂表 / 用户真的改了：生成新版本
              M.hsLayout = makeLayoutEnvelope(currentSpaceId, cap);
            }
            // 内容没变就沿用 cur，不制造“新版本”
          }
        } catch (e) { console.error('[HomeStudio] 保存前刷新资产表失败', e); }
        return baseCommit(manual);
      };
      wrapped.__hsWrapped = true;
      commit33 = wrapped;
    }
  } catch (e) { console.error('[HomeStudio] 包装保存通道失败', e); }

  setInterval(scheduleTableSync, 300000);
  window.addEventListener('beforeunload', () => flushTableSync(true));

  window.addEventListener('load', () => setTimeout(async () => {
    try {
      const wanted = new URLSearchParams(location.search).get('space') ||
        localStorage.getItem('hs_active_space') || 'L1-01';
      const sel = buildSpaceBar();
      if (spaceById[wanted]) sel.value = wanted;
      for (let i = 0; i < 60 && !(typeof ready33 !== 'undefined' && ready33); i++) {
        await new Promise(r => setTimeout(r, 250));
      }
      window.HS_WORLD_CONTEXT?.select(sel.value,false);
    } catch (e) {
      console.error('[HomeStudio] 启动应用资产表失败', e);
    }
  }, 1200));
})();

});
