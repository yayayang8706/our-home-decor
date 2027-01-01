// Convert only formally owned, fully hydrated placements to persistent records.
const list = v => Array.isArray(v) ? v : v?.items || [];
const keyOf = o => o.hsGroundInstanceId || o.instanceId || o.id;
const round = n => Math.round(n*1000)/1000;
const eq = (a,b) => Math.abs(Number(a)-Number(b))<0.0011;
export function captureWorld(model, source, hydrated, unrendered = new Set()) {
  if(!Array.isArray(model?.objects)) throw Error('场景尚未完成加载');
  if(!(hydrated instanceof Set)) throw Error('空间尚未完成加载，禁止写回');
  const spaces = new Map((source.spaces?.spaces || source.spaces || []).map(s=>[s.spaceId,s]));
  const grounds = new Map((source.grounds?.zones || source.grounds || []).map(s=>[s.groundId,s]));
  const assets = source.assets?.assets || source.assets || [];
  const byId = new Map(assets.map(a=>[a.assetId,a]));
  const byLegacy = new Map(assets.filter(a=>a.legacyKey).map(a=>[a.legacyKey,a]));
  const result = {layouts:{},groundLayouts:{}};
  const buckets = new Map();
  const seen = new Set();
  for(const [bucket,defs] of [['layouts',spaces],['groundLayouts',grounds]]) for(const [id, envelope] of Object.entries(source[bucket]||{})){
    if(!defs.has(id)) throw Error('未定义空间 '+id);
    const prior=list(envelope);
    result[bucket][id]=structuredClone(prior);
    if(hydrated.has(id) && defs.get(id).editable!==false && defs.get(id).editableFurniture!==false) {
      buckets.set(id,{bucket,def:defs.get(id),prior:new Map(prior.map(i=>[i.instanceId,i])),next:prior.filter(i=>!i.assetId||unrendered.has(i.instanceId)).map(i=>structuredClone(i))});
    }
  }
  const nativeGroups=new Map();for(const o of model.objects) { if(o?.deleted||!o||o.category!=="furniture"||o.hsNativePart==null)continue;const id=keyOf(o);if(!nativeGroups.has(id))nativeGroups.set(id,[]);nativeGroups.get(id).push(o); }
  for(const o of model.objects) {
    if(o?.deleted||!o||o.category!=='furniture')continue;
    const id=o.hsGroundId || o.hsSpaceId;
    if(!id)continue; // only formally managed placements; legacy geometry remains untouched
    if(o.hsGroundId&&o.hsSpaceId)throw Error('物品拥有重复的空间归属：'+keyOf(o));
    const b=buckets.get(id);
    if(!b)continue;
    const aid=byId.get(o.assetId)||byId.get(o.assetKey)||byLegacy.get(o.assetKey);
    const iid=keyOf(o);
    if(!aid||!iid||!Array.isArray(o.center)||!Array.isArray(o.size))throw Error('无效的家具记录 '+id+' / '+iid);
    if(aid.nativeGeometry){if(seen.has(iid))continue;const members=nativeGroups.get(iid)||[],tpl=aid.nativeGeometry.parts;if(members.length!==tpl.length)throw Error("incomplete native furniture group "+iid);const ordered=members.slice().sort((a,b)=>a.hsNativePart-b.hsNativePart);if(ordered.some((p,i)=>p.hsNativePart!==i||p.hsSpaceId!==id||p.assetId!==aid.assetId||!p.center?.every(Number.isFinite)||!p.size?.every(v=>Number.isFinite(v)&&v>0)))throw Error("invalid native furniture group "+iid);seen.add(iid);const old=b.prior.get(iid),anchor=ordered[0],base=(Number(b.def.level)-1)*3.6,x=anchor.center[0],y=anchor.center[1]-base,z=anchor.center[2],rotation=anchor.rotation||0,scale=1;const nativeParts=ordered.map(p=>({center:p.center.slice(),size:p.size.slice(),rotation:p.rotation||0,rot:p.rot||0,color:p.color}));const record={instanceId:iid,assetId:aid.assetId,x,y,z,rotation,scale,nativeParts};const bounds=b.def.bounds;if(!(x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]))throw Error("native furniture outside owner "+iid);b.next.push(old&&JSON.stringify(old)===JSON.stringify(record)?structuredClone(old):record);continue;}
    if(seen.has(iid))throw Error('重复的摆放编号 '+iid);
    seen.add(iid);
    const isGround=b.bucket==='groundLayouts';
    const base=isGround?Number(b.def.groundY??b.def.elevationY??b.def.floorY??0):(Number(b.def.level)-1)*3.6;
    const pivot=o.assetPivot||aid.pivot||'bottom';
    const vals=[o.center[0],o.center[1]-base-(pivot==='bottom'?o.size[1]/2:0),o.center[2],o.rotation??o.rot??0,o.assetScale??1];
    if(vals.some(x=>!Number.isFinite(Number(x))))throw Error('无效的坐标 '+iid);
    const [x,y,z,rotation,scale]=vals.map(v=>round(Number(v)));
    const old=b.prior.get(iid);
    const unchanged=old&&old.assetId===aid.assetId&&eq(old.x,x)&&eq(old.y,y)&&eq(old.z,z)&&eq(old.rotation??0,rotation)&&eq(old.scale??1,scale);
    const bounds=b.def.bounds;
    const inside=Array.isArray(bounds)&&x>=bounds[0]&&x<=bounds[1]&&z>=bounds[2]&&z<=bounds[3]&&!(b.def.cutouts||[]).some(c=>Array.isArray(c.x)&&Array.isArray(c.z)&&x>c.x[0]&&x<c.x[1]&&z>c.z[0]&&z<c.z[1]);
    if(!unchanged&&!inside)throw Error('物品超出所属空间 '+id+' / '+iid);
    if(scale<=0)throw Error('无效比例 '+iid);
    const item=unchanged?structuredClone(old):{...(old||{}),instanceId:iid,assetId:aid.assetId,x,y,z,rotation,scale};
    const idx=b.next.findIndex(i=>i.instanceId===iid);
    if(idx>=0)b.next[idx]=item;else b.next.push(item);
  }
  for(const [id,b] of buckets){const remaining=new Map(b.next.map(i=>[i.instanceId,i]));const ordered=[];for(const key of b.prior.keys())if(remaining.has(key)){ordered.push(remaining.get(key));remaining.delete(key)}result[b.bucket][id]=[...ordered,...remaining.values()];}
  return result;
}
