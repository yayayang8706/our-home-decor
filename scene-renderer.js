// View detail is a render-only decision. Object IDs, transforms and persistence remain authoritative.
function hsDetailAllowed(o){return !!(o?.assetKey&&window.HS_VIEW_DETAIL?.isFull(o)===true)}
function hsDetailScale(o,data){
 const sz=o?.size,ds=data?.size;
 if(Array.isArray(sz)&&Array.isArray(ds)&&sz.length===3&&ds.length===3&&sz.every(v=>Number.isFinite(v)&&v>0)&&ds.every(v=>Number.isFinite(v)&&v>0))return Math.min(...sz.map((v,i)=>v/ds[i]));
 return Number.isFinite(o.assetScale)&&o.assetScale>0?o.assetScale:1;
}
function hsDetailY(o,data){return o.center[1]-((data?.meta?.pivot||o.assetPivot)==='bottom'?o.size[1]/2:0)}
function hsDrawDetailed(o){return !!(o.assetKey&&hsDetailAllowed(o)&&cc0Runtime.has(o.assetKey))}

// Native multi-part furniture remains separate objects for collision/persistence.
// Only the top-view rendering uses a temporary group envelope in the main part's rotation frame.
function hsPlanGroupKey(o){return o&&o.category==='furniture'&&!o.assetKey&&(o.group||o.instanceId)?(o.level||1)+'|'+(o.group||o.instanceId):null}
function hsNativePlanEnvelope(rows){
 const valid=rows.filter(o=>o?.center?.length===3&&o.size?.length===3&&o.center.every(Number.isFinite)&&o.size.every(n=>Number.isFinite(n)&&n>0));
 const top=o=>o.center[1]+o.size[1]/2,area=o=>o.size[0]*o.size[2],parts=new Map(),q=v=>Math.round(v*1000000);
 for(const o of valid){
  const yaw=((o.rotation??o.rot??0)%180+180)%180,key=[o.center[0],o.center[2],o.size[0],o.size[2],yaw].map(q).join('|'),prev=parts.get(key);
  if(!prev||top(o)>top(prev))parts.set(key,o);
 }
 const retained=[...parts.values()],primary=retained.reduce((a,b)=>!a||area(b)>area(a)||area(b)===area(a)&&top(b)>top(a)?b:a,null);
 return {retained:new Set(retained),primary};
}
const hsProxyCache=new WeakMap();
function hsProxyType(o){
 const n=[o.name,o.assetKey,o.assetCategory,o.assetId,o.userData?.name].filter(Boolean).join(' ').toLowerCase();
 if(/花洒|喷头|shower/.test(n))return 'bath';
 if(/花盆|花瓶|空盆|flowerpot|vase|plant_pot|planter|basket/.test(n)&&!/绿植|盆栽|花丛|树|bush|flowering/.test(n))return 'pot';
 if(/树|乔木|柏|橄榄|发财树|橘|柚|桃|梨|玉兰|tree|cyprus|cypress|olive|pachira/.test(n))return 'tree';
 if(/月季|玫瑰|绣球|铁线莲|花|紫藤|rose|clematis|hydrangea|blossom|flower/.test(n)&&!/花洒|花纹|花格|床|沙发/.test(n))return 'flower';
 if(/植物|绿植|盆栽|草|苔|灌木|葵|蕨|竹芋|plant|fern|bush|grass|shrub|ivy|aloe|succulent|calathea/.test(n))return 'plant';
 if(/沙发床|日床|sofa.bed|daybed/.test(n))return 'sofa';
 if(/床头柜|nightstand|bedside|柜|书架|架子|cabinet|dresser|shelf|wardrobe|storage|bookshelf/.test(n))return 'cabinet';
 if(/沙发|sofa|couch|loveseat/.test(n))return 'sofa';
 if(/床|bed|mattress/.test(n))return 'bed';
 if(/椅|chair|armchair/.test(n))return 'chair';
 if(/凳|stool|bench/.test(n))return 'stool';
 if(/桌|茶几|边几|table|desk/.test(n))return 'table';
 if(/灯|lamp|lantern/.test(n))return 'lamp';
 if(/浴缸|bathtub|washbasin|sink|马桶|浴室|toilet|水槽/.test(n))return 'bath';
 return 'misc';
}
function hsProxyPieces(o,plan=false,mark=true){
 if(!o.center||!o.size||o.center.length!==3||o.size.length!==3||!o.center.every(Number.isFinite)||!o.size.every(v=>Number.isFinite(v)&&v>0))return [];
 const type=hsProxyType(o),[w,h,d]=o.size,[x,y,z]=o.center,r=(o.rotation??o.rot??0)*Math.PI/180,c=Math.cos(r),sn=Math.sin(r);
 const key=[plan,mark,type,...o.center,...o.size,r,o.color,o.name,o.assetCategory,o.assetKey].join('|'),cached=hsProxyCache.get(o);
 if(cached?.key===key)return cached.pieces;
 const sets=new Map(),wood='#a67851',dark='#6f5140',green='#61924c',leaf='#87ad66',light='#e5d9bf',soil='#8e6957';
 const safeColor=typeof o.color==='string'&&/^#[0-9a-f]{6}$/i.test(o.color)?o.color:null;
 const neutral=['#b59a78','#eee4cd','#ffffff','#eee8dc','#789b5b'];
 const main=safeColor&&!neutral.includes(safeColor.toLowerCase())?safeColor:'#bda58d';
 const lower=y-h/2;
 function p(a,b,e){return [x+a*w*c-e*d*sn,lower+b*h,z+a*w*sn+e*d*c]}
 function tri(a,b,e,col){
  const v=p(...a),u=p(...b),t=p(...e),n=norm(cross(sub(u,v),sub(t,v)));
  if(!sets.has(col))sets.set(col,[]);sets.get(col).push(...v,...n,...u,...n,...t,...n);
 }
 function quad(a,b,e,f,col){tri(a,b,e,col);tri(a,e,f,col)}
 function box(px,py,pz,sx,sy,sz,col){
  if(sx<=0||sy<=0||sz<=0)return;
  const a=px-sx/2,b=px+sx/2,l=pz-sz/2,m=pz+sz/2,t=py+sy;
  const v=[[a,py,l],[b,py,l],[b,t,l],[a,t,l],[a,py,m],[b,py,m],[b,t,m],[a,t,m]];
  for(const F of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]])quad(...F.map(i=>v[i]),col);
 }
 function cylinder(px,py,pz,sx,sy,sz,col,upper=1,n=8){
  if(sy<=0)return;
  const point=(i,k)=>{const a=i*2*Math.PI/n,f=k?upper:1;return[px+Math.cos(a)*sx/2*f,py+k*sy,pz+Math.sin(a)*sz/2*f]};
  for(let i=0;i<n;i++){quad(point(i,0),point(i,1),point(i+1,1),point(i+1,0),col);tri([px,py,pz],point(i,0),point(i+1,0),col);if(upper>0.001)tri([px,py+sy,pz],point(i+1,1),point(i,1),col);}
 }
 function crown(px,py,pz,sx,sy,sz,col,n=8){
  const a=(i)=>[px+Math.cos(i*2*Math.PI/n)*sx/2,py+sy*.48,pz+Math.sin(i*2*Math.PI/n)*sz/2];
  for(let i=0;i<n;i++){tri([px,py+sy,pz],a(i+1),a(i),col);tri([px,py,pz],a(i),a(i+1),col);}
 }
 function legs(z1,z2,level=.64){
  for(const xx of [-.38,.38])for(const zz of [z1,z2])box(xx,0,zz,.105,level,.105,dark);
 }
 if(plan){
  // A shallow symbol at the object's actual top preserves the visible footprint and overlap order.
  const native=!o.assetKey,thickness=Math.min((native?.002:.012)/h,.035),offset=Math.min((native?.004:.04)/h,.12),top=1-thickness;
  const color=native?(safeColor||main):['tree','flower','plant'].includes(type)?green:type==='pot'?soil:type==='bed'?'#b9c9ce':type==='sofa'?'#c8b899':type==='chair'?'#b7895e':type==='table'?'#cbb08b':type==='bath'?'#c9dae0':main;
  box(0,top,0,1,thickness,1,dark);
  box(0,1,0,.91,thickness,.91,color);
  if(!native&&type==='bed'){box(0,1+offset,-.27,.72,thickness,.27,light);box(0,1+offset,.14,.72,thickness,.48,'#9db5b9')}
  else if(!native&&type==='sofa'){box(0,1+offset,-.34,.82,thickness,.20,dark);box(-.36,1+offset,.06,.14,thickness,.69,dark);box(.36,1+offset,.06,.14,thickness,.69,dark)}
  else if(!native&&type==='chair'){box(0,1+offset,-.31,.75,thickness,.18,dark)}
  else if(!native&&(type==='tree'||type==='plant'||type==='flower')){
   cylinder(0,1+offset,0,.67,thickness,.67,leaf,1,8);
   if(type==='flower')for(const [xx,zz] of [[-.18,-.16],[.17,-.11],[0,.19]])cylinder(xx,1+offset*2,zz,.17,thickness,.17,'#db839d');
  }
  const cy=1+offset*2+thickness,arrowColor=type==='tree'||type==='plant'||type==='flower'?'#ecf4da':'#f8f0dc';
  // Direction marker points along local +Z using the exact stored rotation.
  if(mark)tri([-.12,cy,.19],[0,cy,.43],[.12,cy,.19],arrowColor);
 }else if(type==='tree'){
  cylinder(0,0,0,.16,.64,.16,dark,.72,6);
  crown(0,.30,0,1,.70,1,green,8);
  crown(-.20,.43,.1,.48,.48,.56,leaf,6);crown(.2,.38,-.14,.50,.54,.48,'#709b52',6);
 }else if(type==='flower'||type==='plant'){
  if(!o.hsGroundId&&!o.groundId){cylinder(0,0,0,.60,.22,.60,soil,1.18,8)}
  else cylinder(0,0,0,.30,.09,.30,dark,1,6);
  for(const [xx,zz,b] of [[0,0,.18],[-.23,.18,.20],[.22,-.16,.23],[-.17,-.24,.21],[.24,.18,.17]]){
   crown(xx,b,zz,.45,.57,.45,xx>0?leaf:green,6);
   if(type==='flower'){
    const n=[o.name,o.assetKey].join(' '),col=/黄|yellow|油菜/.test(n)?'#eec950':/白|white/.test(n)?'#f5f1d5':/紫|purple/.test(n)?'#ac83bd':/红|red/.test(n)?'#cf5260':'#de89a2';
    crown(xx,.74,zz,.22,.26,.22,col,5);
   }
  }
 }else if(type==='pot'){
  cylinder(0,0,0,.70,.91,.70,soil,1.25,8);cylinder(0,.91,0,.9,.09,.90,light,1,8);
 }else if(type==='table'||type==='stool'){
  const round=/圆|round|circular/.test([o.name,o.assetKey].join(' '));
  legs(-.36,.36,.78);if(round)cylinder(0,.78,0,1,.22,1,wood,1,12);else box(0,.78,0,1,.22,1,wood)
 }else if(type==='chair'){
  legs(-.37,.37,.44);box(0,.44,0,.93,.12,.90,main);box(0,.56,-.41,.9,.44,.15,wood);
 }else if(type==='sofa'){
  box(0,0,0,.94,.23,.92,dark);box(0,.23,0,.90,.27,.91,main);box(0,.50,-.39,1,.50,.22,main);
  box(-.42,.50,.02,.16,.28,.78,main);box(.42,.50,.02,.16,.28,.78,main);
  const count=w>1.7?3:2;for(let i=0;i<count;i++)box((i+.5)/count*.68-.34,.51,.06,.65/count,.08,.60,light);
 }else if(type==='bed'){
  box(0,0,0,.98,.23,.98,wood);box(0,.23,.045,.94,.29,.91,light);box(0,.27,-.44,1,.73,.12,main);
  box(0,.52,.16,.91,.11,.63,'#a4b6b4');for(const xx of [-.23,.23])box(xx,.52,-.26,.39,.14,.26,'#f9efe0');
 }else if(type==='cabinet'){
  box(0,0,0,1,1,1,main);box(-.015,.08,.49,.025,.84,.016,dark);box(.11,.45,.49,.035,.09,.02,light);box(-.14,.45,.49,.035,.09,.02,light);
 }else if(type==='lamp'){
  cylinder(0,0,0,.66,.12,.66,dark,1,8);cylinder(0,.12,0,.12,.6,.12,wood,1,6);cylinder(0,.72,0,1,.28,1,light,.58,8);
 }else if(type==='bath'){
  box(0,0,0,.84,.70,.86,'#bfcfd0');box(0,.70,0,1,.30,1,'#e8ede4');box(0,.89,0,.74,.10,.76,'#8fb7c1')
 }else{
  // Unclassified assets still retain a colored, bevel-like silhouette rather than a beige placeholder.
  box(0,0,0,.92,.78,.92,main);box(0,.78,0,1,.22,1,light)
 }
 const pieces=[...sets].map(([color,data])=>({color,data:new Float32Array(data),kind:0}));
 hsProxyCache.set(o,{key,pieces});return pieces;
}

function geometry(o,cut=false){if(o.assetKey&&!hsDrawDetailed(o))return hsProxyPieces(o,false).flatMap(p=>Array.from(p.data));if(o.kit8)return geo8(o);if(o.round||o.cyl){let key=[...o.center,...o.size,o.rotation].join(),m=memo.get(o);if(!m||m.key!==key){m={key,v:new Float32Array(rounded(o))};memo.set(o,m)}return m.v}
 let v,f;
 if(hsDrawDetailed(o)){
  const a=cc0Runtime.get(o.assetKey),[x,y,z]=o.center,r=(o.rotation??o.rot??0)*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),sc=hsDetailScale(o,a);
  const out=new Float32Array(a.parts.reduce((n,p)=>n+p.count*6,0))
  const base=hsDetailY(o,a)
  let cursor=0
  for(const {stream} of a.parts){
   for(let i=0;i<stream.length;i+=11){
    out[cursor++]=x+sc*(stream[i]*c-stream[i+2]*sn)
    out[cursor++]=base+sc*stream[i+1]
    out[cursor++]=z+sc*(stream[i]*sn+stream[i+2]*c)
    out[cursor++]=stream[i+3]*c-stream[i+5]*sn
    out[cursor++]=stream[i+4]
    out[cursor++]=stream[i+3]*sn+stream[i+5]*c
   }
  }
  return out
 }else if(o.shape==='mesh'){v=o.vertices;f=o.faces;if(o.level===3&&(o.name==='南向实体山墙'||o.name==='门厅山墙'))f=f.map(q=>q.slice().reverse())}
 else{let [x,y,z]=o.center,[w,h,l]=o.size;if(cut&&o.category==='wall'){let base=o.level===1?0:3.6; if(y-h/2>base+1.1)return [];h=Math.min(h,base+1.1-(y-h/2));y=o.center[1]-o.size[1]/2+h/2}
 let r=(o.rotation||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r);v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,d])=>[x+a*w/2*c-d*l/2*s,y+b*h/2,z+a*w/2*s+d*l/2*c]);f=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]]}
 let out=[];for(let face of f){for(let i=1;i<face.length-1;i++){let pts=[v[face[0]],v[face[i]],v[face[i+1]]],n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));for(let p of pts)out.push(...p,...n)}}return out
}
function visible(o){if(mode==='top'&&(o.mat===22||o.name==='面板灯'||o.name==='线形吸顶灯'||o.name==='花房顶格'||o.mat===15||o.name==='吊灯'||o.name==='餐吊灯'))return false;if(o.category==='roof'&&!$('roof').checked&&!(mode==='walk'&&o.name==='屋顶楼板示意'))return false;if((o.category==='wall'||o.category==='beam')&&!$('walls').checked)return false;if(['window','glass'].includes(o.category)&&!$('windows').checked)return false;if(o.category==='furniture'&&!$('furniture').checked)return false;if(o.category==='rail'&&!$('rails').checked)return false;if(level&&o.level!==level&&!(level===2&&o.category==='stair'))return false;if(o.name!=='屋顶楼板示意'&&o.mat!==12&&mode==='walk'&&o.level===3&&!$('roof').checked)return false;return true}

function rebuild(){if(!moving8)sunlight();
 ctx.fillStyle='white';ctx.fillRect(0,0,1250,1300);
 let extra=[];
 if(mode!=='top'&&window.__HSYard)extra.push(...window.__HSYard.scenery());
 if(mode==='walk'){
 for(let z of [-12,24])extra.push({shape:'box',size:[85,44,.1],center:[12,4,z],mat:11,color:'#ffffff'})
 for(let x of [-15,39])extra.push({shape:'box',size:[.1,44,85],center:[x,4,6],mat:11,color:'#ffffff'})
 
 }
if(mode==='walk'&&selected&&groups[selected])extra.push(...walkSelectionEdges(groups[selected]));else if(mode==='walk'&&selectedSurface){const so=model.objects.find(o=>o.id===selectedSurface);if(so)extra.push(...walkSelectionEdges([so]));}
let data=[],map=new Map(),hsTopGroups=new Map(),hsTopPlans=new Map();const hsMobilePlan=mode==='top'&&window.HS_VIEW_DETAIL?.isMobile?.()===true;if(hsMobilePlan)for(const o of model.objects){const k=hsPlanGroupKey(o);if(k&&visible(o)){if(!hsTopGroups.has(k))hsTopGroups.set(k,[]);hsTopGroups.get(k).push(o)}}if(hsMobilePlan)for(const [k,rows] of hsTopGroups)hsTopPlans.set(k,hsNativePlanEnvelope(rows));window.HS_VIEW_DETAIL?.requestVisible();ensureVisibleWallTextures();refreshWallTextureButtons();for(let o of [...model.objects,...extra]){if(!visible(o))continue;
 if(o.center&&['furniture','wall','stair'].includes(o.category)&&o.mat!==5&&!o.name.includes('地毯')){
 let [x,y,z]=o.center,[w,h,t]=o.size;if(y-h/2-(o.level-1)*3.6<.63){
 ctx.fillStyle=o.category==='wall'?'#969696':'#b6b6b6';ctx.shadowColor='#0008';ctx.shadowBlur=13;ctx.shadowOffsetY=4;ctx.fillRect((x-w/2)*50,(z-t/2+(o.level-1)*13)*50,w*50,t*50);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.shadowColor='transparent'}}
 if(hsDrawDetailed(o))continue; const proxy=!!o.assetKey||(hsMobilePlan&&o.category==='furniture');let mark=true;if(proxy&&hsMobilePlan){const plan=hsTopPlans.get(hsPlanGroupKey(o));if(plan){if(!plan.retained.has(o))continue;mark=plan.primary===o}}const proxyPieces=proxy?hsProxyPieces(o,hsMobilePlan,mark):null;let g=proxy?null:geometry(o,$('cut').checked);if(proxy?!proxyPieces.length:!g.length)continue;const mt=window.HOMESTUDIO_MATERIALS||{materials:[],defaults:{}};const mm=o.materialId?mt.materials?.find(m=>m.materialId===o.materialId):null;let gs9=typeof __hsGhost==='function'?__hsGhost(o):0;let color=gs9===2?'#d86b5c':(o.group&&o.group===selected&&mode!=='walk'&&!gs9?'#cfaa70':(mm?.baseColor||o.color));let alpha=o.category==='glass'?.17:(gs9?(gs9===2?.32:.48):1),wallKey=o.category==='wall'?(o.wallTextureKey||''):(o.category==='floor'?(o.floorTextureKey||''):'');let renderKind=(o.id==='r5_1998'&&window.HS_GROUND_VISUAL?.colorReady)?26:(o.mat||0);const pieces=proxy?proxyPieces:window.HS_SURFACE_FINISHES?.partition(o,g)||[{data:g}];for(const piece of pieces){const cc=proxy&&(gs9||(o.group&&o.group===selected&&mode!=='walk'))?color:piece.color||color,kk=piece.kind??renderKind,ww=proxy||piece.materialId?"":wallKey;let key=cc+"|"+alpha+"|"+kk+"|"+o.sz+"|"+ww;if(!map.has(key))map.set(key,{color:cc,alpha,kind:kk,sz:o.sz||.2,wallTextureKey:ww,data:[]});for(let v of piece.data)map.get(key).data.push(v)}}
 bindTex(tex1,1,sheet);batches=[];for(let b of [...map.values()].sort((a,b)=>b.alpha-a.alpha)){b.start=data.length/6;b.count=b.data.length/6;for(let v of b.data)data.push(v);batches.push({start:b.start,count:b.count,color:b.color,alpha:b.alpha,kind:b.kind,sz:b.sz,wallTextureKey:b.wallTextureKey})}gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);dirty=false;drawMap()}

function render(){let w=cv.clientWidth,h=cv.clientHeight,d=Math.min((navigator.maxTouchPoints||0)>0?1.0:1.25,devicePixelRatio||1);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}gl.viewport(0,0,cv.width,cv.height);
 if(dirty&&performance.now()-lastFullRebuild25>55){rebuild();lastFullRebuild25=performance.now()}gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let e,t,proj;
 if(mode==='walk'){if(!travel&&walkLevel===1)eye[1]=walkGroundAt(eye[0],eye[2],walkLevel)+(((eye[0]>9.76&&eye[0]<14.74&&eye[2]>1.8&&eye[2]<7.42)||(eye[0]>20.26&&eye[0]<24.5&&eye[2]>5.04&&eye[2]<8.72))?1.50:1.60);if(walkView==='third'){const cp=walkCameraPose();e=cp.eye;t=cp.target;proj=persp(.98,w/h,.035,120)}else{e=eye;t=add(e,[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]);proj=persp(1.12,w/h,.035,120)}}
 else if(mode==='top'){e=add(target,[0,45,0]);t=target;proj=ortho(dist*w/h,dist,.1,120)}
 else{e=add(target,[dist*Math.sin(theta)*Math.cos(phi),dist*Math.sin(phi),-dist*Math.cos(theta)*Math.cos(phi)]);t=target;proj=persp(.85,w/h,.1,160)}
 proj[0]*=-1;gl.uniformMatrix4fv(um,false,(window.cam9=mm(proj,look(e,t,mode==='top'?[0,0,1]:[0,1,0]))));gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);lights31();
 gl.uniform4fv(loc('shadowBounds'),shadowBounds);gl.uniform3fv(loc('solar'),sd);gl.uniform3fv(loc('directSunTint'),solarTint);if(window.HS_LIGHTING){gl.uniform3fv(loc('shadowU'),shadowProj.u);gl.uniform3fv(loc('shadowV'),shadowProj.v);gl.uniform2fv(loc('shadowDepthRange'),shadowProj.depth);gl.uniform1f(loc('shadowBias'),HS_LIGHTING.config.shadow.biasMeters);gl.uniform1f(loc('shadowTexel'),1/D);gl.uniform1f(loc('naturalOn'),$('sunEnabled').checked?1:0);gl.uniform1f(loc('ambientLevel'),+$('ambientIntensity').value);}gl.uniform1f(loc('lighting'),$('lamp').checked?+$('lampIntensity').value:0);gl.uniform1f(loc('taskLighting'),$('lamp').checked?+$('taskLightIntensity').value:0);gl.uniform3fv(ue,e);gl.uniform1f(ul,+$('sun').value);let drawn=false;for(let b of batches){if(!drawn&&b.alpha<1){drawModels();drawn=true}
 gl.uniform1f(uk,b.kind);gl.uniform1f(us,b.sz);if(b.kind===11){const on=window.HS_LANDSCAPE?.bind();gl.uniform1f(loc('landscapeOn'),on?1:0);if(on)gl.uniform2fv(loc('landscapeTexel'),window.HS_LANDSCAPE.texel());}
 const wt=b.wallTextureKey?wallTextureGL.get(b.wallTextureKey):null;
 gl.uniform1f(wallTexOnLoc,wt?1:0);
 if(wt){
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,wt.diff);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,wt.nor);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,wt.arm);
  gl.uniform3fv(wallTintLoc,wt.tint.map((v,i)=>v*rgb(b.color)[i]));
 }
 if(b.alpha<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}
 gl.uniform3fv(uc,rgb(b.color));gl.uniform1f(ua,b.alpha);gl.drawArrays(gl.TRIANGLES,b.start,b.count)
}if(!drawn)drawModels();gl.depthMask(true);gl.disable(gl.BLEND)
}

function drawMap(){let c=$('map'),ctx=c.getContext('2d'),scale=19,ox=28,oz=18,lev=mode==='walk'?walkLevel:level||1;ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#e8ebe4';ctx.fillRect(0,0,c.width,c.height);let zz=z=>c.height-oz-z*scale;for(let o of model.objects){if(o.level!==lev||(!o.assetKey&&o.shape!=='box')||!['floor','wall','beam','furniture'].includes(o.category)||!o.center||!o.size)continue;let [x,y,z]=o.center,[w,h,l]=o.size;ctx.fillStyle=o.category==='wall'?'#53665a':o.category==='beam'?'#8d8a83':o.category==='floor'?'#c2b097':'#a17f61';if(o.category==='furniture'){ctx.save();ctx.translate(ox+x*scale,zz(z));ctx.rotate(-(o.rotation??o.rot??0)*Math.PI/180);ctx.fillRect(-w*scale/2,-l*scale/2,w*scale,l*scale);ctx.restore()}else ctx.fillRect(ox+(x-w/2)*scale,zz(z+l/2),w*scale,l*scale)}
 ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#253a2e';for(let r of model.rooms.filter(r=>r.level===lev))ctx.fillText(r.name,ox+r.x*scale,zz(r.z));if(mode==='walk'){ctx.fillStyle='#d84c30';ctx.beginPath();ctx.arc(ox+eye[0]*scale,zz(eye[2]),5,0,7);ctx.fill()}}
