import { captureWorld } from './capture-layouts.mjs';

const api=await window.HS_STATIC_READY;
const ids = new Set(['save42','saveDockNow26','saveLocal','hs-save-json']);
let saving = false; let expectedWorld = null;
let feedbackTimer; const busyButtons=new Map();
const saveButtons=()=>[...document.querySelectorAll('button')].filter(b=>ids.has(b.id)||b.dataset.hsEdit==='save'||ids.has(b.dataset.old));
function saveFeedback(state,text){
  clearTimeout(feedbackTimer);
  for(const b of saveButtons()){ if(state==='saving'){if(!busyButtons.has(b))busyButtons.set(b,b.disabled);b.disabled=true;b.setAttribute('aria-busy','true');}else{if(busyButtons.has(b))b.disabled=busyButtons.get(b);b.removeAttribute('aria-busy');}
    b.dataset.hsSaveState=state;b.title=text; }
  if(state!=='saving')busyButtons.clear();
  if(state==='saved')feedbackTimer=setTimeout(()=>{for(const b of saveButtons())if(b.dataset.hsSaveState==='saved')delete b.dataset.hsSaveState;},3500);
}
const items = v => Array.isArray(v) ? v : v?.items;
const signature = v => JSON.stringify((items(v) || []).map(i => [i.instanceId,i.assetId??null,i.materialId??null,i.type??null,i.x,i.y,i.z,i.rotation??0,i.scale??1,i.nativeParts??null]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
function assertSameWorld(a,b) {
  for(const k of ['layouts','groundLayouts']){
    const ai=Object.keys(a?.[k]||{}).sort(), bi=Object.keys(b?.[k]||{}).sort();
    if(JSON.stringify(ai)!==JSON.stringify(bi))throw Error('Layout registry changed. Reload before saving.');
    for(const id of ai)if(signature(a[k][id])!==signature(b[k][id]))throw Error('浏览器存档已变更： '+id+'. Reload before saving.');
  }
}
function status(text, state) {
  const el = document.getElementById('hs-json-save-status');
  if (el){el.textContent = text;el.dataset.state=state||'idle';}
  if(state)saveFeedback(state,text);
  console.log('[HomeStudio persistence]',text);
}
function data() {
  const el=document.getElementById('homestudio-studio-data');
  if(!el) throw Error('Layout registry unavailable');
  return JSON.parse(el.textContent);
}
export async function saveEmbeddedLayoutsToJson() {
  if(saving) return;
  saving=true;
  try {
    status('正在保存到此浏览器…','saving');
    if(!api)throw Error(window.HS_STATIC_ERROR||"浏览器存档不可用");const before=await api.loadWorld(); if(!expectedWorld)throw Error("Page baseline unavailable"); assertSameWorld(expectedWorld,before);
    if(!window.HS_HYDRATION_READY)throw Error('布局尚未加载完成');
    const model=window.HS_WORLD_CONTEXT?.model?.();
    const world=captureWorld(model,before,window.HS_HYDRATED_IDS,window.HS_UNRENDERED_IDS||new Set());
    if(!world?.layouts||!world?.groundLayouts) throw Error('布局数据不完整，未写入文件');
    for(const k of ['layouts','groundLayouts']){
      const expected=Object.keys(before[k]||{}).sort();
      const actual=Object.keys(world[k]||{}).sort();
      if(JSON.stringify(expected)!==JSON.stringify(actual)) throw Error('空间布局缺失或额外，未写入文件');
    }
    await api.saveWorld({layouts:world.layouts,groundLayouts:world.groundLayouts});
    const after=await api.loadWorld();
    for(const k of ['layouts','groundLayouts']) for(const [id,v] of Object.entries(world[k])) {
      if(signature(v)!==signature(after[k]?.[id])) throw Error('本地存档重读不一致：'+id);
    }
    status('已保存本浏览器并核对 '+(Object.keys(world.layouts).length+Object.keys(world.groundLayouts).length)+' 个空间 · '+new Date().toLocaleTimeString(),'saved');
    expectedWorld=after; return after;
  } catch(e) {
    status('保存失败：'+e.message,'error');
    console.error(e);
    return null;
  } finally { saving=false; }
}
function install() {
  const host=document.querySelector('header')||document.body;
  if(!document.getElementById('hs-json-save-status')){
    const label=document.createElement('span');
    label.id='hs-json-save-status';
    label.style.cssText='font-size:12px;padding:4px 8px;color:inherit;max-width:240px;overflow-wrap:anywhere';
    label.setAttribute('role','status');label.setAttribute('aria-live','polite');
    label.textContent='浏览器本地存档初始化…';
    host.appendChild(label);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest?.('button');
    if(!b||(!ids.has(b.id)&&b.dataset.hsEdit!=='save'&&!ids.has(b.dataset.old)))return;
    e.preventDefault();e.stopImmediatePropagation();void saveEmbeddedLayoutsToJson();
  },true);
  window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)void saveEmbeddedLayoutsToJson();}},true);
  window.HOMESTUDIO_PERSISTENCE_SAVE_JSON=saveEmbeddedLayoutsToJson;
  expectedWorld=data(); if(!api){status("浏览器存档不可用："+(window.HS_STATIC_ERROR||"初始化失败"),"error");return;} api.loadWorld().then(initial=>{assertSameWorld(expectedWorld,initial); expectedWorld=initial; const check=()=>{if(window.HS_HYDRATION_ERROR)status('布局初始化失败：'+window.HS_HYDRATION_ERROR);else if(window.HS_HYDRATION_READY)status('浏览器本地存档已就绪 · '+window.HS_HYDRATED_IDS.size+' 个空间已加载');else setTimeout(check,250);};check();}).catch(e=>status('浏览器存档不可用：'+e.message));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();

