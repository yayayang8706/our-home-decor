(()=>{"use strict";
if(!window.HS_BOOT_MOBILE)return;
const doc=document.documentElement;let physicalW=0,physicalH=0,forced=false,clockwise=true,initialized=false;
function point(e){const x=e.clientX,y=e.clientY;if(!forced)return {clientX:x,clientY:y};return clockwise?{clientX:y,clientY:physicalW-x}:{clientX:physicalH-y,clientY:x}}
function screen(x,y){if(!forced)return {x,y};return clockwise?{x:physicalW-y,y:x}:{x:y,y:physicalH-x}}
function rect(el){const r=el.getBoundingClientRect();if(!forced)return r;const a=point({clientX:r.left,clientY:r.top}),b=point({clientX:r.right,clientY:r.bottom}),left=Math.min(a.clientX,b.clientX),right=Math.max(a.clientX,b.clientX),top=Math.min(a.clientY,b.clientY),bottom=Math.max(a.clientY,b.clientY);return {x:left,y:top,left,right,top,bottom,width:right-left,height:bottom-top}}
function refresh(){const w=doc.clientWidth,h=doc.clientHeight;if(!w||!h)return;
 const next=w<h,changed=initialized&&(forced!==next||physicalW!==w||physicalH!==h);
 physicalW=w;physicalH=h;forced=next;const body=document.body;if(!body)return;
 if(changed){window.HS_RESPONSIVE_UI?.resetPointers?.();for(const id of ["hs-mobile-tools","hs-fixed-delete-dialog"]){const d=document.getElementById(id);if(d?.open)d.close()}}
 body.classList.toggle("hs-fixed-landscape",forced);body.classList.toggle("hs-fixed-counterclockwise",forced&&!clockwise);doc.classList.toggle("hs-fixed-landscape-root",forced);
 body.style.setProperty("--hs-physical-width",w+"px");body.style.setProperty("--hs-physical-height",h+"px");body.style.setProperty("--hs-logical-width",(forced?h:w)+"px");body.style.setProperty("--hs-logical-height",(forced?w:h)+"px");
 doc.dataset.hsFixedLandscape=forced?(clockwise?"clockwise":"counterclockwise"):"native";initialized=true;
}
function flip(){if(!forced)return;window.HS_RESPONSIVE_UI?.resetPointers?.();clockwise=!clockwise;refresh()}
window.HS_FIXED_VIEW={point,rect,screen,forced:()=>forced,flip,dimensions:()=>({physicalW,physicalH,logicalW:forced?physicalH:physicalW,logicalH:forced?physicalW:physicalH,forced,clockwise})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
window.addEventListener("resize",refresh,{passive:true});window.addEventListener("orientationchange",()=>setTimeout(refresh,100),{passive:true});
})();