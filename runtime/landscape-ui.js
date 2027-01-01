(()=>{"use strict";
const $=id=>document.getElementById(id);
function start(){
 if(!window.HS_BOOT_MOBILE)return;
 const bar=$("hs-toolbar-v2"),dock=$("hs-responsive-bottom"),view=$("hs-responsive-view"),save=$("hs-responsive-save"),toggle=$("hs-responsive-drawer-toggle");
 if(!bar||!dock||!view||!save||!toggle)return;
 const body=document.body;const forced=()=>!!window.HS_FIXED_VIEW?.forced();
 function make(tag,id,label){const e=document.createElement(tag);if(id)e.id=id;if(label!=null)e.textContent=label;return e}
 function button(id,label,action){const b=make("button",id,label);b.type="button";b.addEventListener("click",action);return b}
 const backdrop=make("div","hs-fixed-backdrop");backdrop.hidden=true;body.append(backdrop);const menu=make("dialog","hs-mobile-tools");menu.setAttribute("aria-label","其他工具");const grid=make("div","hs-mobile-tools-grid"),title=make("div","hs-mobile-tools-title");title.append(make("strong",null,"视角与画面工具"));
 const close=button("hs-mobile-menu-close","关闭",()=>menu.close());close.autofocus=true;title.append(close);menu.append(title,grid);
 const more=button("hs-mobile-more","更多",()=>{if(!menu.open){releaseKeys();body.classList.add("hs-mobile-menu-open");if(forced()){backdrop.hidden=false;menu.show()}else menu.showModal();close.focus()}});
 more.setAttribute("aria-haspopup","dialog");more.setAttribute("aria-controls",menu.id);more.setAttribute("aria-expanded","false");
 menu.addEventListener("close",()=>{body.classList.remove("hs-mobile-menu-open");backdrop.hidden=true;more.setAttribute("aria-expanded","false");releaseKeys();more.focus()});
 more.addEventListener("click",()=>more.setAttribute("aria-expanded",String(menu.open)));
 menu.addEventListener("click",ev=>{if(ev.target===menu){const r=menu.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)menu.close()}});
 function releaseKeys(){window.HS_DIRECTION_PAD?.stop(true);try{if(typeof keys!=="undefined")for(const k of Object.keys(keys))keys[k]=false}catch{}}
 const hide=button("hs-mobile-hide","收起",()=>{if(menu.open)menu.close();body.classList.add("hs-mobile-toolbar-hidden");expand.focus()});
 const expand=button("hs-mobile-expand","显示工具",()=>{body.classList.remove("hs-mobile-toolbar-hidden");hide.focus()});
 hide.setAttribute("aria-label","收起顶部工具栏");
 const help=button("hs-mobile-help-toggle","显示操作提示",()=>{const on=body.classList.toggle("hs-mobile-hints");help.textContent=on?"隐藏操作提示":"显示操作提示";help.setAttribute("aria-pressed",String(on));menu.close()});
 help.setAttribute("aria-pressed","false");
 bar.append(more,hide,expand,menu);
 const targets=[...bar.querySelectorAll(":scope > [data-sun],:scope > .hs-live-light"),$("hs-toolbar-solar-status"),$("hs-responsive-lamp"),$("hs-screenshot"),$("hs-mobile-high-detail"),$("hs-mobile-detail-progress")].filter(Boolean);
 for(const el of targets)grid.append(el);
 grid.append(help);grid.append(button("hs-fixed-flip","换横屏方向",()=>{menu.close();window.HS_FIXED_VIEW?.flip()}));
 $("hs-screenshot")?.addEventListener("click",()=>menu.close(),true);
 let retryObserver=null;
 const syncRetry=()=>{const r=$("hsMobileRetry");if(r&&r.parentNode!==grid){grid.append(r);retryObserver?.disconnect();retryObserver=new MutationObserver(syncRetry);retryObserver.observe(r,{attributes:true,attributeFilter:["hidden"]})}const active=!!r&&!r.hidden;more.classList.toggle("has-retry",active);more.setAttribute("aria-label",active?"更多操作，高清下载可重试":"更多操作")};
 new MutationObserver(syncRetry).observe(bar,{childList:true});syncRetry();
 // Preserve original location and operation status nodes and their update handlers.
 const location=document.querySelector(".scene .status");if(location){location.classList.add("hs-mobile-location");dock.prepend(location)}
 const live=$("hs-responsive-live");if(live){live.setAttribute("aria-label","最近操作反馈");if(!live.textContent.trim())live.textContent="尚未编辑 · 确认后可保存"}
 const note=make("div","hs-portrait-note","建议横屏布置");dock.append(note);
 const right=make("div","hs-mobile-right-edit");right.setAttribute("aria-label","所选物品操作");
 const rot=$("hs-touch-rotate"),del=$("hs-touch-delete");
 const deleteDialog=make("dialog","hs-fixed-delete-dialog");deleteDialog.setAttribute("aria-label","确认删除");deleteDialog.setAttribute("aria-modal","true");deleteDialog.append(make("p",null,"确定删除选中的物品？"));const deleteActions=make("div");let approved=false;const no=button("hs-fixed-delete-cancel","取消",()=>deleteDialog.close());no.autofocus=true;const yes=button("hs-fixed-delete-confirm","删除",()=>{deleteDialog.close();approved=true;try{del?.click()}finally{approved=false}});deleteActions.append(no,yes);deleteDialog.append(deleteActions);body.append(deleteDialog);
 deleteDialog.addEventListener("close",()=>{backdrop.hidden=true;del?.focus()});backdrop.onclick=()=>{if(deleteDialog.open)deleteDialog.close();else if(menu.open)menu.close()};
 if(rot&&del){right.append(rot,del);body.append(right);rot.title="旋转已选中的物品";del.title="删除已选中的物品";del.addEventListener("click",event=>{if(del.disabled){event.preventDefault();event.stopImmediatePropagation();return}if(approved)return;if(forced()){event.preventDefault();event.stopImmediatePropagation();backdrop.hidden=false;deleteDialog.show();no.focus();return}if(!confirm("确定删除选中的物品？")){event.preventDefault();event.stopImmediatePropagation()}},true)}
 // Frequently used actions stay in the right thumb zone; original handlers stay authoritative.
 const day=bar.querySelector('[data-sun="day"]'),night=bar.querySelector('[data-sun="night"]'),lamp=$("hs-responsive-lamp"),shot=$("hs-screenshot");
 const sun=button("hs-mobile-sun","日照开",()=>{(day?.getAttribute("aria-pressed")==="true"?night:day)?.click()});
 const syncSun=()=>{const on=day?.getAttribute("aria-pressed")==="true";sun.textContent=on?"日照开":"日照关";sun.setAttribute("aria-pressed",String(on));sun.setAttribute("aria-label",on?"日照开启，点击关闭":"日照关闭，点击开启")};
 if(day&&night){syncSun();new MutationObserver(syncSun).observe(day,{attributes:true,attributeFilter:["aria-pressed"]});day.hidden=true;night.hidden=true}
 if(lamp){const syncLampText=()=>{const on=lamp.getAttribute("aria-pressed")==="true";lamp.textContent=on?"灯光开":"灯光关";lamp.setAttribute("aria-label",on?"灯光开启，点击关闭":"灯光关闭，点击开启")};syncLampText();new MutationObserver(syncLampText).observe(lamp,{attributes:true,attributeFilter:["aria-pressed"]})}
 right.setAttribute("aria-label","右手快速操作");
 for(const b of [shot,save,sun,rot,lamp,del])if(b)right.append(b);
 // Report actual outcomes from the original action handlers, never optimistic success.
 function trackAction(b,op){if(!b)return;let prior=null;
 b.addEventListener("click",()=>{try{const g=groups[selected];prior=g?.length?{id:selected,name:g[0].name||"所选物品",angle:g.map(o=>[o.rotation,o.rot])}:null}catch{prior=null}},true);
 b.addEventListener("click",()=>{const prev=prior;prior=null;if(!prev||!live)return;queueMicrotask(()=>{try{const g=groups[prev.id];if(op==="delete"){live.textContent=g?.length?"删除未完成，请重新选中物品。":"已删除："+prev.name;return}const changed=g?.length&&JSON.stringify(g.map(o=>[o.rotation,o.rot]))!==JSON.stringify(prev.angle);live.textContent=changed?"已旋转："+prev.name:"旋转未完成 · 请先移动到有足够空间的位置。"}catch{live.textContent="操作未完成，请重试。"}})})
 }
 trackAction(rot,"rotate");trackAction(del,"delete");
 let previous;
 function syncSelection(){let valid=false;try{const W=window.HS_WORLD_CONTEXT,r=W?.get();const G=typeof groups!=="undefined"&&typeof selected!=="undefined"?groups[selected]:null;valid=!!(r&&G?.length&&r.editable!==false&&r.editableFurniture!==false&&G.every(o=>o.category==="furniture"&&(o.hsSpaceId||o.hsGroundId)&&W.owner(o)?.id===r.id))}catch{}
 if(valid!==previous){previous=valid;for(const b of [rot,del])if(b)b.disabled=!valid;right.setAttribute("aria-disabled",String(!valid))}
 }
 syncSelection();setInterval(syncSelection,200);
 const drawer=$("hs-furniture-drawer"),region=$("hs-furniture-region"),tabs=$("hs-responsive-tabs"),search=$("hs-furniture-search"),cats=$("hs-furniture-tabs");
 if(drawer&&region&&tabs&&search&&cats){const head=make("div","hs-mobile-drawer-head"),row=make("div","hs-mobile-search-row");drawer.insertBefore(head,region);head.append(region,tabs);drawer.insertBefore(row,search);row.append(search,cats)}
 body.classList.add("hs-mobile-layout-ready");
 const sizeDock=()=>{const h=Math.ceil(dock.offsetHeight);if(h>0)body.style.setProperty("--hs-mobile-dock-size",h+"px")};
 sizeDock();if(window.ResizeObserver)new ResizeObserver(sizeDock).observe(dock);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();