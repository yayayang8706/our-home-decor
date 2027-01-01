(()=>{"use strict";
const ids=["hs-space-select","hs-unified-region","hs-furniture-region"];
const D=JSON.parse(document.getElementById("homestudio-studio-data").textContent);
const regions=[...(D.spaces||[]).map(r=>({...r,id:r.spaceId,domain:"building"})),...(D.grounds||[]).map(r=>({...r,id:r.groundId,domain:"ground"}))];
const byId=new Map(regions.map(r=>[r.id,r]));
const within=(b,x,z)=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&x>=b[0]&&x<=b[1]&&z>=b[2]&&z<=b[3];
const area=r=>(r.bounds[1]-r.bounds[0])*(r.bounds[3]-r.bounds[2]);
function contains(r,x,z){return within(r.bounds,x,z)&&!(r.cutouts||[]).some(c=>within(c.bounds||[...c.x,...c.z],x,z))&&!(r.holes||[]).some(c=>within(c.bounds,x,z))}
function at(x,z,l){const hits=regions.filter(r=>r.domain==="building"?r.level===l&&contains(r,x,z):l===1&&contains(r,x,z));hits.sort((a,b)=>(a.domain!==b.domain?(a.domain==="building"?-1:1):area(a)-area(b))||a.id.localeCompare(b.id));return hits[0]||null}
let active=byId.get("L1-01")||regions[0];
function get(){if(typeof mode!=="undefined"&&mode==="walk"&&typeof eye!=="undefined")return at(eye[0],eye[2],Number(walkLevel)||1);return active}
function owner(o){if(!o||!o.center)return null;const id=o.hsGroundId||o.groundId||o.hsSpaceId||o.spaceId||o.roomId;return byId.get(id)||at(o.center[0],o.center[2],Number(o.level)||1)}
function center(r){const [a,b,c,d]=r.bounds;const points=[r.center||[(a+b)/2,(c+d)/2],[(a+b)/2,c+.3],[(a+b)/2,d-.3],[a+.3,(c+d)/2],[b-.3,(c+d)/2]];const p=points.find(([x,z])=>contains(r,x,z));if(!p)throw Error("no placement point "+r.id);return p}function select(id,navigate=true){const r=byId.get(id);if(!r)return null;active=r;if(navigate&&typeof mode!=="undefined"&&mode==="walk"&&Array.isArray(eye)){const [a,b,c,d]=r.bounds;let [x,z]=r.center||[(a+b)/2,(c+d)/2];if(!contains(r,x,z)){x=a+.2;z=c+.2}if(contains(r,x,z)){walkLevel=r.level||1;eye=[x,(r.domain==="ground"?hsGroundY(r.id):walkGroundAt(x,z,walkLevel))+1.6,z];travel=null;dirty=true}}sync();return r}
function sync(){const r=get();for(const id of ids){const el=document.getElementById(id);if(!el)continue;const v=r?(id==="hs-space-select"?(r.domain==="ground"?"ground:":"")+r.id:r.domain+":"+r.id):"";if([...el.options].some(o=>o.value===v))el.value=v;else el.selectedIndex=-1}const st=document.querySelector(".status strong");if(st)st.textContent=r?"当前位置 · "+r.name+" ("+r.id+")":"当前位置 · 非编辑区域";window.HS_SURFACE_FINISHES?.syncUI();return r}
Object.defineProperty(window,"HOMESTUDIO_EDIT_CONTEXT",{configurable:true,get(){const r=get();return r?{domain:r.domain,id:r.id,name:r.name}:{}},set(v){if(v&&byId.has(v.id))active=byId.get(v.id)}});
window.HS_WORLD_CONTEXT={get,at,owner,select,sync,contains,center,byId:id=>byId.get(id),model:()=>model};
document.addEventListener("change",e=>{if(!ids.includes(e.target.id))return;const id=e.target.value.split(":").pop();e.stopImmediatePropagation();select(id);},true);
setInterval(sync,300);
})();