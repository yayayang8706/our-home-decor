(()=>{"use strict";
const style=document.createElement("style");style.id="hs-ui-feedback-style";style.textContent=`
button:not(:disabled):active {filter:brightness(.82);transform:translateY(1px)}
button[data-hs-save-state]::after {display:inline-block;margin-left:.35em;font-size:.78em;font-weight:700}
button[data-hs-save-state="saving"]::after {content:"保存中…";color:inherit}
button[data-hs-save-state="saved"]::after {content:"✓ 已保存";color:inherit}
button[data-hs-save-state="error"]::after {content:"⚠ 保存失败";color:inherit}
button[data-hs-save-state="saving"] {opacity:.72;cursor:wait}
button[data-hs-save-state="saved"] {outline:2px solid #3a8660;outline-offset:1px}
button[data-hs-save-state="error"] {outline:2px solid #b43e26;outline-offset:1px}
#hs-json-save-status[data-state="saved"] {color:#276241;font-weight:650}
#hs-json-save-status[data-state="error"] {color:#a32d25;font-weight:650}
`;document.head.append(style);
let held=false;
const typing=e=>{const el=e.target;return el?.isContentEditable||!!el?.closest?.("input,textarea,select,[contenteditable]:not([contenteditable='false'])")};
window.addEventListener("keydown",e=>{
 if(e.key!=="Delete"||e.ctrlKey||e.metaKey||e.altKey)return;
 if(held){e.preventDefault();e.stopImmediatePropagation();return;}
 if(e.repeat||typing(e))return;
 const W=window.HS_WORLD_CONTEXT,r=W?.get(),G=typeof groups!=="undefined"&&typeof selected!=="undefined"?groups[selected]:null;
 if(!G?.length||!r||r.editable===false||r.editableFurniture===false||!G.every(o=>o.category==="furniture"&&(o.hsSpaceId||o.hsGroundId)&&W.owner(o)?.id===r.id))return;
 held=true;e.preventDefault();e.stopImmediatePropagation();remove8();
},true);
window.addEventListener("keyup",e=>{if(e.key!=="Delete")return;if(held){held=false;e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener("blur",()=>{held=false;});
})();