(()=>{"use strict";
const D=JSON.parse(document.getElementById("homestudio-studio-data").textContent),assets=D.assets||[],byId=new Map(),byKey=new Map(),rawAliases=new Map(),entries=[];
for(const a of assets){const key=a.legacyKey||a.assetId,kind=a.nativeGeometry?"native":a.modelFile?.startsWith("garden-plants-yup/models/")?"direct":"packed",available=kind==="native"||a.modelAvailable!==false&&(kind==="direct"||!!PACK_FILES[a.modelFile]),reason=a.status==="deprecated"?"历史资产已停用（模型保留）":available?"":a.unavailableReason||"本地模型资源未登记",e={asset:a,key,kind,available,placeable:available&&a.status!=="deprecated",reason};entries.push(e);byId.set(a.assetId,e);byKey.set(key,e);}
const ready=initCC0Manifest().then(()=>{
 const raw=[...cc0Meta.values()];for(const e of entries){if(e.kind==="native"||!e.available)continue;const a=e.asset,basename=a.modelFile.split("/").pop(),old=cc0Meta.get(e.key)||raw.find(m=>m.file===a.modelFile)||((e.kind==="direct")?raw.find(m=>m.source==="garden-plants"&&m.file.split("/").pop()===basename):null);
 const meta={...(old||{}),key:e.key,assetId:a.assetId,name_zh:a.name,category:old?.category||a.category,subcategory:a.subcategory||old?.subcategory,source:a.source||old?.source,file:a.modelFile,thumb:old?.thumb||a.thumbnail,size_mm:old?.size_mm||a.sizeMm,pivot:a.pivot||old?.pivot||"bottom",license:a.license||old?.license,credit:a.credit||old?.credit,tier:a.tier||old?.tier||"A",zUp:e.kind==="direct"?false:!!old?.zUp};if(!meta.size_mm||!["w","h","d"].every(k=>Number(meta.size_mm[k])>0)){e.available=e.placeable=false;e.reason="资产尺寸无效";continue;}cc0Meta.set(e.key,meta);e.meta=meta;if(old&&old.key!==e.key)rawAliases.set(old.key,e);}
 // Legacy garden keys are kept only as exact aliases for compatibility, not as additional catalog items.
 for(const m of raw)if(m.source==="garden-plants"&&m.file.startsWith("garden-plants/models/")){m.file=m.file.replace("garden-plants/models/","garden-plants-yup/models/");m.zUp=false;}
 const lib=document.getElementById("library7");if(lib&&typeof hsNativeTemplate==="function")for(const opt of lib.options)opt.disabled=!hsNativeTemplate(items7(opt.value));return entries;
});
function resolve(id){return byId.get(id)||byKey.get(id)||rawAliases.get(id)||null}
function fail(e){return new Error(e?.reason||"该旧素材没有正式资产编号")}
async function add(id,opts={}){await ready;const e=resolve(id);if(!e?.placeable)throw fail(e);if(e.kind==="native")return hsPlaceNative(e.asset,e.asset.nativeGeometry.parts,window.HS_WORLD_CONTEXT.get(),false);return addCC0Asset(e.key,opts);}
window.HS_ASSET_REGISTRY={entries,ready,resolve,add,fail,isPlaceableKey:id=>!!resolve(id)?.placeable&&resolve(id)?.key===id};
})();