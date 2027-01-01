(()=>{"use strict";const W=window.HS_WORLD_CONTEXT, D=JSON.parse(document.getElementById("homestudio-studio-data").textContent), A=new Map((D.assets||[]).map(a=>[a.assetId,a])), legacy=new Set((D.assets||[]).map(a=>a.legacyKey).filter(Boolean));const done=window.HS_HYDRATED_IDS=new Set();window.HS_HYDRATION_ERROR=null;
// Start lightweight. One model at a time; mobile gets the active space and
// garden in the whole-house view, not every indoor model simultaneously.
let queueReady=false,queueTimer=0,queueBusy=false;
const mobileQuery=window.matchMedia("(max-width:760px), (pointer:coarse) and (max-width:900px), (orientation:landscape) and (pointer:coarse) and (max-height:600px), (orientation:landscape) and (max-width:1024px) and (max-height:500px)");
function desiredKeys(){
 const objs=model.objects.filter(o=>o.assetKey),out=new Set(),r=W.get();
 if(!mobileQuery.matches){for(const o of objs)out.add(o.assetKey);return [...out]}
 if(r){for(const o of objs)if(o.ownerId===r.id||o.hsGroundId===r.id||o.hsSpaceId===r.id)out.add(o.assetKey)}
 if(typeof selected!=="undefined"&&selected&&typeof groups!=="undefined")for(const o of (groups[selected]||[]))if(o.assetKey)out.add(o.assetKey);
 if(typeof mode!=="undefined"&&mode==="orbit"&&typeof level!=="undefined"&&!level)for(const o of objs)if(o.domain==="ground")out.add(o.assetKey);
 return [...out]
}
function queueVisible(){
 if(!queueReady||queueBusy||queueTimer)return;
 if(!desiredKeys().some(k=>!cc0Runtime.has(k)&&!cc0Failed.has(k)))return;
 queueTimer=setTimeout(()=>{queueTimer=0;void pump()},mobileQuery.matches?350:80)
}
async function pump(){
 if(!queueReady||queueBusy)return;
 if(cc0Pending.size){queueVisible();return}
 const k=desiredKeys().find(k=>!cc0Runtime.has(k)&&!cc0Failed.has(k));
 if(!k)return;queueBusy=true;const report=window.HS_ASSET_LOAD_REPORT;
 try{await ensureCC0Asset(k);if(cc0Runtime.has(k)){if(!report.loaded.includes(k))report.loaded.push(k)}else if(!report.failed.includes(k))report.failed.push(k)}
 catch(e){if(!report.failed.includes(k))report.failed.push(k);console.warn("asset load failed",k,e)}
 finally{queueBusy=false;queueVisible()}
}
window.HS_QUEUE_VISIBLE_ASSETS=queueVisible;
setInterval(queueVisible,900);

async function mount(){try{await window.HS_STATIC_READY;const latest=JSON.parse(document.getElementById("homestudio-studio-data").textContent);D.layouts=latest.layouts;D.groundLayouts=latest.groundLayouts;if(typeof model==="undefined"||!Array.isArray(model.objects))throw Error("model unavailable");await (window.HS_ASSET_REGISTRY?.ready||initCC0Manifest());if(!window.HS_ASSET_REGISTRY)for(const m of cc0Meta.values())if(m.source==="garden-plants"&&m.file.startsWith("garden-plants/models/")){m.file=m.file.replace("garden-plants/models/","garden-plants-yup/models/");m.zUp=false;}const next=[],keys=new Set(),nativeGroups=new Set([...A.values()].filter(a=>a.nativeGeometry).map(a=>a.nativeGeometry.originalGroup));for(const [domain,tables] of [["building",D.layouts||{}],["ground",D.groundLayouts||{}]])for(const [id,items] of Object.entries(tables)){const r=W.byId(id);if(!r||r.domain!==domain||!Array.isArray(items))throw Error("invalid bucket "+id);for(const it of items){if(!it||!it.assetId||it.type==="surface")continue;const a=A.get(it.assetId);if(!a)throw Error("unknown asset "+it.assetId);if(a.nativeGeometry){const tpl=a.nativeGeometry.parts,parts=it.nativeParts;if(!Array.isArray(parts)||parts.length!==tpl.length)throw Error("invalid native geometry "+it.instanceId);const group=it.instanceId===a.assetId+".original"?a.nativeGeometry.originalGroup:"hs_"+it.instanceId;for(let i=0;i<tpl.length;i++){const t=parts[i];if(!Array.isArray(t.center)||!Array.isArray(t.size)||[...t.center,...t.size,t.rotation??0].some(v=>!Number.isFinite(v)))throw Error("invalid native part "+it.instanceId);next.push({...structuredClone(tpl[i]),...structuredClone(t),id:group===a.nativeGeometry.originalGroup?tpl[i].id:group+"-"+i,group,level:r.level||1,assetId:a.assetId,instanceId:it.instanceId,hsNativePart:i,hsSpaceId:id,hsLayoutInstanceId:it.instanceId,spaceId:id,ownerId:id,domain:"building"});}continue;}const m=a.sizeMm||{w:1000,h:1000,d:1000},scale=Number(it.scale??1),size=[m.w,m.h,m.d].map(v=>Number(v)*.001*scale),x=Number(it.x),z=Number(it.z),y=Number(it.y??0);if(![...size,x,z,y].every(Number.isFinite))throw Error("bad transform "+it.instanceId);const key=window.HS_ASSET_REGISTRY?.resolve(it.assetId)?.key||(!window.HS_ASSET_REGISTRY&&it.assetId==="plant.magnolia_tree"?"plant.magnolia_tree.single":a.legacyKey||it.assetId);const pivot=a.pivot||"bottom",base=domain==="building"?((r.level||1)-1)*3.6:hsGroundY(id);next.push({id:"hs_"+it.instanceId,instanceId:it.instanceId,assetId:it.assetId,domain,ownerId:id,...(domain==="ground"?{hsGroundId:id,hsGroundInstanceId:it.instanceId}:{hsSpaceId:id,hsLayoutInstanceId:it.instanceId,spaceId:id,roomId:id}),group:"hs_"+it.instanceId,name:a.name||key,level:r.level||1,category:"furniture",shape:"box",assetCategory:a.category,center:[x,base+y+(pivot==="bottom"?size[1]/2:0),z],size,rotation:Number(it.rotation||0),rot:Number(it.rotation||0),assetKey:key,assetFile:a.modelFile||"",assetPivot:pivot,assetScale:scale,assetLoaded:false,color:a.category==="植物"?"#739050":"#b59a78",mat:0});keys.add(key)}}const tableIds=new Set([...Object.keys(D.layouts||{}),...Object.keys(D.groundLayouts||{})]);model.objects=model.objects.filter(o=>o.category!=="furniture");model.objects.push(...next);for(const id of tableIds)done.add(id);groupList();revision++;dirty=true;window.HS_ASSET_LOAD_REPORT={requested:[...keys],loaded:[],failed:[]};queueReady=true;rebuild();window.HS_HYDRATION_READY=true;window.__HS_GROUND_LAYOUTS_RENDERED=true;window.__HS_INDOOR_LAYOUTS_RENDERED=true;queueVisible()}catch(e){window.HS_HYDRATION_ERROR=e.message;console.error(e)}}
window.HS_HYDRATION_READY=false;if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(mount,2400),{once:true});else setTimeout(mount,2400);
})();