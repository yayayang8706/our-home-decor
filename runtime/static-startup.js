(()=>{"use strict";
const el=document.getElementById("homestudio-studio-data"),baseline=JSON.parse(el.textContent);
window.HS_REFERENCE_DESIGN=null;
window.HS_STATIC_READY=import("./browser-storage.mjs").then(async({BrowserStorageAdapter,baselineWorld,validateSnapshot})=>{
 let timer;
 try{
  let referenceDesign;for(let attempt=0;attempt<2;attempt++){try{({referenceDesign}=await Promise.race([import("./design-layouts.mjs"+(attempt?"?retry=1":"")),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('参考设计读取超时')),15000)})]));break}catch(e){if(attempt)throw e;await new Promise(r=>setTimeout(r,400))}finally{clearTimeout(timer)}}
  const checked=validateSnapshot(baselineWorld(baseline),referenceDesign);
  for(const k of ['layouts','groundLayouts'])baseline[k]=Object.fromEntries(Object.entries(checked[k]).map(([id,v])=>[id,v.items]));
  window.HS_REFERENCE_DESIGN=checked;
 }catch(e){window.HS_REFERENCE_DESIGN_ERROR=e.message;console.warn('参考设计未加载，保留原默认数据',e)}finally{clearTimeout(timer)}
 const api=new BrowserStorageAdapter(baseline);window.HS_STATIC_ADAPTER=api;
 try{const w=await api.loadWorld();baseline.layouts=Object.fromEntries(Object.entries(w.layouts).map(([id,v])=>[id,v.items]));baseline.groundLayouts=Object.fromEntries(Object.entries(w.groundLayouts).map(([id,v])=>[id,v.items]));el.textContent=JSON.stringify(baseline);}catch(e){window.HS_STATIC_ERROR=e.message;}return api;
}).catch(e=>{window.HS_STATIC_ERROR=e.message;return null;});
function install(){
 const drawer=document.getElementById("hs-furniture-drawer");if(!drawer)return;
 const box=document.createElement("details");box.id="hs-static-backup";
 const summary=document.createElement("summary");summary.textContent="浏览器存档备份";box.append(summary);
 const info=document.createElement("p");info.textContent="只保存在本设备此浏览器；清除网站数据或更换设备前请导出存档。";box.append(info);
 const exp=document.createElement("button");exp.type="button";exp.textContent="导出已保存 JSON";
 const imp=document.createElement("button");imp.type="button";imp.textContent="导入 JSON 存档";
 const file=document.createElement("input");file.type="file";file.accept=".json,application/json";file.hidden=true;
 const status=document.createElement("small");status.setAttribute("role","status");box.append(exp,imp,file,status);
 const ref=document.createElement('button');ref.type='button';ref.textContent='载入参考设计（仅空档）';ref.disabled=true;drawer.append(ref,box);
 const report=t=>{status.textContent=t;const s=document.getElementById("hs-furniture-status");if(s)s.textContent=t;};
 const hasItems=w=>['layouts','groundLayouts'].some(k=>Object.values(w?.[k]||{}).some(v=>(Array.isArray(v)?v:v?.items||[]).some(i=>i.assetId)));
 const liveItems=()=>{const m=window.HS_WORLD_CONTEXT?.model?.();if(!Array.isArray(m?.objects))throw Error('尚未初始化');return m.objects.some(o=>o.category==='furniture');};
 window.HS_STATIC_READY.then(api=>{ref.disabled=!api||!window.HS_REFERENCE_DESIGN||!hasItems(api.base)||!!window.HS_STATIC_ERROR;if(ref.disabled&&window.HS_REFERENCE_DESIGN_ERROR){info.textContent+=' 参考设计暂不可用，原存档未受影响。';ref.title=window.HS_REFERENCE_DESIGN_ERROR;}});
 ref.onclick=async()=>{ref.disabled=true;try{const api=await window.HS_STATIC_READY;if(!api||window.HS_STATIC_ERROR||!window.HS_HYDRATION_READY)throw Error('布局尚未就绪');if(!window.HS_REFERENCE_DESIGN||!hasItems(api.base))throw Error('参考设计未发布');let before=await api.loadWorld();if(hasItems(before)||liveItems())throw Error('已有设计，不会覆盖现有修改');if(!confirm('仅向当前空档载入参考设计。此操作会保存并重新打开页面，继续？'))return;before=await api.loadWorld();if(hasItems(before)||liveItems())throw Error('设计已发生变化，未覆盖');await api.saveWorld({layouts:api.base.layouts,groundLayouts:api.base.groundLayouts});location.reload();}catch(e){report('载入失败：'+e.message)}finally{ref.disabled=false;}};
 exp.onclick=async()=>{try{const api=await window.HS_STATIC_READY;if(!api)throw Error("本机存档不可用");const snapshot=await api.exportSnapshot(),url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="OurHome-个人设计.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);report("已导出本浏览器保存的设计。");}catch(e){report("导出失败："+e.message)}};
 imp.onclick=()=>file.click();file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(!confirm("导入会覆盖此浏览器的当前设计。是否继续？"))return;const api=await window.HS_STATIC_READY;if(!api)throw Error("本机存档不可用");await api.importSnapshot(JSON.parse(await f.text()));location.reload();}catch(e){report("导入失败："+e.message)}finally{file.value=""}};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
})();
