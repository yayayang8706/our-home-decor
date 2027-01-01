(()=>{"use strict";
function run(){
 const ov=document.getElementById("hs-boot-overlay"),st=document.getElementById("hs-boot-app-status"),retry=document.getElementById("hs-boot-app-retry");
 const begin=performance.now();let ready=false;
 const finish=()=>{if(window.HS_HYDRATION_READY&&typeof window.HOMESTUDIO_PERSISTENCE_SAVE_JSON==="function"&&!window.HS_STATIC_ERROR){ready=true;ov?.remove();document.documentElement.dataset.hsBootReady="true";document.documentElement.dataset.hsBootBasic="true";return} if(window.HS_HYDRATION_ERROR||window.HS_STATIC_ERROR||performance.now()-begin>65000){st.textContent="基础布局或存档未准备好，原存档没有被覆盖。请重试。";retry.hidden=false;return}setTimeout(finish,250)};
 retry.onclick=()=>location.reload();finish();
 if(!window.HS_BOOT_MOBILE)return;
 const button=document.createElement("button");button.id="hs-mobile-high-detail";button.type="button";button.textContent="本区高清";button.title="基础建筑与粗模可直接编辑；按需加载近邻精模，网络失败仍保留粗模。";
 const display=document.createElement("small");display.id="hs-mobile-detail-progress";display.setAttribute("role","status");display.textContent="粗模 · 未下载精模";
 button.onclick=()=>{if(!ready)return;if(typeof mode!=="undefined"&&mode!=="walk"){display.textContent="请先进入漫游再加载本区高清";return;}window.HS_MOBILE_HIGH_DETAIL=true;try{wallTextureFailed.clear();dirty=true;rebuild()}catch{}window.HS_VIEW_DETAIL?.requestVisible?.();};
 const parent=document.getElementById("hs-toolbar-v2")||document.querySelector("header");display.style.cssText="font-size:11px;max-width:150px;white-space:normal;";parent?.append(button,display);
 setInterval(()=>{if(!window.HS_MOBILE_HIGH_DETAIL)return;const r=window.HS_VIEW_DETAIL?.status?.()||{},n=r.requested?.length||0,l=r.loaded?.length||0,f=r.failed?.length||0;display.textContent="本区精模 "+l+"/"+n+(r.pending?" · 下载中":"")+(f?" · "+f+"项保留粗模，可重试":"");},350);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});else run();
})();