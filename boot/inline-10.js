
// V4.2：保留第三人称人物漫游，并让人物脚底跟随各地面标高。
let walkView='third',thirdPersonDistance=2.85,thirdPersonPitch=.12,selectedSurface=null,replaceTargetGroup=null;
let walkPointer=null,avatarParts=[],avatarWhiteTexture=null,avatarReady=false;
const walkScene=document.querySelector('.scene');
const walkMenu=document.createElement('div');walkMenu.id='walkContextMenu';walkScene.append(walkMenu);
function walkGroundAt(x,z,L=walkLevel){const floors=model.objects.filter(o=>o.category==='floor'&&o.level===L&&o.id!=='r5_1998'&&o.name!=='室外地坪示意'&&o.center&&o.size&&x>=o.center[0]-o.size[0]/2-.015&&x<=o.center[0]+o.size[0]/2+.015&&z>=o.center[2]-o.size[2]/2-.015&&z<=o.center[2]+o.size[2]/2+.015);if(!floors.length){const outside=!(x>0&&x<24.5&&z>.8&&z<12.6);if(L===1&&outside&&x>=-13&&x<=30&&z>=-9&&z<=16)return -0.456;return L===2?3.6:0;}floors.sort((a,b)=>(b.center[1]+b.size[1]/2)-(a.center[1]+a.size[1]/2));return floors[0].center[1]+floors[0].size[1]/2;}
function walkFloorY(){return walkGroundAt(eye[0],eye[2],walkLevel);}
function walkCameraPose(){
 const fy=walkFloorY(),c=Math.cos(thirdPersonPitch),sn=Math.sin(thirdPersonPitch),fx=Math.sin(yaw),fz=Math.cos(yaw);
 const target=[eye[0],fy+1.06,eye[2]];
 let distance=thirdPersonDistance;
 const desired=[eye[0]-fx*c*distance,fy+1.48+sn*distance,eye[2]-fz*c*distance];
 // 摄像机遇墙时缩短距离，避免镜头穿墙。
 const dx=desired[0]-target[0],dy=desired[1]-target[1],dz=desired[2]-target[2],len=Math.hypot(dx,dy,dz)||1,dir=[dx/len,dy/len,dz/len];
 for(const o of model.objects){
  if(o.level!==walkLevel||o.category!=='wall'||!o.center||!o.size)continue;
  const hit=walkRayBox(target,dir,o,len);
  if(hit!==null)distance=Math.min(distance,Math.max(.62,hit-.20));
 }
 return {eye:[eye[0]-fx*c*distance,fy+1.48+sn*distance,eye[2]-fz*c*distance],target};
}
function walkRayBox(origin,dir,o,maxDistance=100){
 const [cx,cy,cz]=o.center,[w,h,d]=o.size,a=(o.rotation||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);
 const ox=origin[0]-cx,oz=origin[2]-cz;
 const p=[ox*c+oz*sn,origin[1]-cy,-ox*sn+oz*c];
 const v=[dir[0]*c+dir[2]*sn,dir[1],-dir[0]*sn+dir[2]*c];
 let lo=0,hi=maxDistance;
 for(let i=0;i<3;i++){
  const half=[w/2,h/2,d/2][i];
  if(Math.abs(v[i])<1e-8){if(p[i]<-half||p[i]>half)return null;continue;}
  let t1=(-half-p[i])/v[i],t2=(half-p[i])/v[i];if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi)return null;
 }
 return hi>=0&&lo<=maxDistance?Math.max(0,lo):null;
}
function walkRayFromPointer(e){
 const r=window.HS_FIXED_VIEW?.rect(cv)||cv.getBoundingClientRect();e=window.HS_FIXED_VIEW?.point(e)||e;const nx=-(((e.clientX-r.left)/r.width)*2-1),ny=1-((e.clientY-r.top)/r.height)*2;
 let origin,forward,right,up,fov;
 if(mode==='walk'&&walkView==='third'){const cp=walkCameraPose();origin=cp.eye;forward=walkNorm([cp.target[0]-origin[0],cp.target[1]-origin[1],cp.target[2]-origin[2]]);}
 else{origin=eye;forward=walkNorm([Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]);}
 right=walkNorm(walkCross(forward,[0,1,0]));up=walkNorm(walkCross(right,forward));fov=mode==='walk'&&walkView==='third'?.98:1.12;
 const tan=Math.tan(fov/2),dir=walkNorm([forward[0]+right[0]*nx*(r.width/r.height)*tan+up[0]*ny*tan,forward[1]+right[1]*nx*(r.width/r.height)*tan+up[1]*ny*tan,forward[2]+right[2]*nx*(r.width/r.height)*tan+up[2]*ny*tan]);
 return {origin,dir};
}
function walkNorm(v){const n=Math.hypot(...v)||1;return v.map(x=>x/n)}
function walkCross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function walkPick(e){
 const {origin,dir}=walkRayFromPointer(e);let best=Infinity,hit=null;
 const allowed=new Set(['furniture','wall','floor','beam','stair','window','roof','rail']);
 for(const o of model.objects){
  if(!o.center||!o.size||!allowed.has(o.category)||o.level!==walkLevel||!visible(o))continue;
  const t=walkRayBox(origin,dir,o,120);if(t===null||t>=best)continue;
  // 忽略摄像机背后的表面和极薄的装饰片。
  if(t<.08)continue;best=t;hit=o;
 }
 if(hit&&hit.category==='wall'){
  const fy=walkFloorY(),dy=dir[1];
  if(Math.abs(dy)>1e-6){const tt=(fy-origin[1])/dy;if(tt>.05&&tt<120){const px=origin[0]+dir[0]*tt,pz=origin[2]+dir[2]*tt;const floor=model.objects.find(o=>o.category==='floor'&&o.level===walkLevel&&px>=o.center[0]-o.size[0]/2&&px<=o.center[0]+o.size[0]/2&&pz>=o.center[2]-o.size[2]/2&&pz<=o.center[2]+o.size[2]/2);if(floor){best=tt;hit=floor;}}}
 }
 return hit;
}
function walkSelectHit(o){
 selectedSurface=null;
 if(o?.category==='furniture'){
  if(!o.group){keep7();o.group=o.id||('walk_'+Date.now());groupList();}
  $('object').value=o.group;choose();
 }else{
  selected='';$('object').selectedIndex=-1;selectedSurface=o?.id||null;
  const label=o?o.name||o.category:'未选择';$('read9').textContent='已选中：'+label;
  dirty=true;
 }
 dirty=true;walkHideMenu();
}
function walkSelectionEdges(G){
 const out=[],line=.014;
 for(const o of (G||[]).slice(0,20)){
  if(!o?.center||!o?.size)continue;
  const [x,y,z]=o.center,[w,h,d]=o.size,a=(o.rotation||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);
  const addBar=(lx,ly,lz,sx,sy,sz)=>out.push({id:'walk_outline_'+out.length,name:'选中轮廓',category:'selection',level:o.level,shape:'box',center:[x+lx*c-lz*sn,y+ly,z+lx*sn+lz*c],size:[sx,sy,sz],rotation:o.rotation||0,color:'#ffffff',mat:0,group:''});
  for(const sx of [-1,1])for(const sz of [-1,1])addBar(sx*w/2,0,sz*d/2,line,h+line*2,line);
  for(const sy of [-1,1]){
   for(const sz of [-1,1])addBar(0,sy*(h/2+line/2),sz*d/2,w+line,line,line);
   for(const sx of [-1,1])addBar(sx*w/2,sy*(h/2+line/2),0,line,line,d+line);
  }
 }
 return out;
}
function walkHitAt(x,z,ignoreFurniture){
 // 返回 null=可走；'bounds'=出界；'wall'=墙；'furniture'=家具中心区
 if(x<-13||x>30||z<-9||z>16)return 'bounds'; /* 庭院有限范围（含原有室内） */
 const foot=walkFloorY(),radius=.17;
 for(const o of model.objects){
  if(o.level!==walkLevel||!o.center||!o.size||!['wall','furniture'].includes(o.category))continue;
  if(o.assetCategory==='墙饰'||o.assetCategory==='灯具')continue;
  const isF=o.category==='furniture';
  if(isF&&ignoreFurniture)continue;
  const [cx,cy,cz]=o.center,[w,h,d]=o.size;
  if(cy+h/2<foot+.28||cy-h/2>foot+1.48)continue;
  // 家具碰撞放宽：小的/矮的（凳、边几、花盆、篮、落地灯…）不挡路；大件只挡正中 1/3 区域
  if(isF&&(Math.min(w,d)<.55||h<.5))continue;
  const a=(o.rotation||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),dx=x-cx,dz=z-cz;
  const lx=dx*c+dz*sn,lz=-dx*sn+dz*c;
  const ex=isF?w*.33:w/2+radius, ez=isF?d*.33:d/2+radius;
  if(Math.abs(lx)<ex&&Math.abs(lz)<ez)return isF?'furniture':'wall';
 }
 return null;
}
function walkCanOccupy(x,z,ignoreFurniture){
 const hit=walkHitAt(x,z,ignoreFurniture);
 if(!hit)return true;
 if(hit==='bounds')return false;
 if(ignoreFurniture&&hit==='furniture')return true;
 // 已经与该障碍重叠（被家具/墙包住）时放行，保证能走出来
 const foot=walkFloorY(),radius=.17;
 for(const o of model.objects){
  if(o.level!==walkLevel||!o.center||!o.size||!['wall','furniture'].includes(o.category))continue;
  if(o.assetCategory==='墙饰'||o.assetCategory==='灯具')continue;
  const isF=o.category==='furniture';
  if(isF!==(hit==='furniture'))continue;
  if(isF&&(Math.min(o.size[0],o.size[2])<.55||o.size[1]<.5))continue;
  const [cx,cy,cz]=o.center,[w,h,d]=o.size;
  if(cy+h/2<foot+.28||cy-h/2>foot+1.48)continue;
  const ex=isF?w*.33:w/2+radius, ez=isF?d*.33:d/2+radius;
  const a=(o.rotation||0)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a),dx=x-cx,dz=z-cz;
  const lx=dx*c+dz*sn,lz=-dx*sn+dz*c;
  if(!(Math.abs(lx)<ex&&Math.abs(lz)<ez))continue;
  const ox=eye[0]-cx,oz=eye[2]-cz,lx0=ox*c+oz*sn,lz0=-ox*sn+oz*c;
  if(Math.abs(lx0)<ex&&Math.abs(lz0)<ez)continue;
  return false;
 }
 return true;
}
function walkEntryGuard(){
 // 每次进入漫游的落点保护：若落点出界或压在墙/大件家具上，统一放到门厅玄关
 try{
  if(walkHitAt(eye[0],eye[2])){
   walkLevel=1;eye[0]=12.25;eye[2]=1.05;
   if(typeof travel!=='undefined')travel=null;
  }
 }catch(e){}
}
function walkMove(f,r,dt){
 if(!f&&!r)return;
 const speed=1.7,dx=(Math.sin(yaw)*f+Math.cos(yaw)*r)*dt*speed,dz=(Math.cos(yaw)*f-Math.sin(yaw)*r)*dt*speed;
 const ox=eye[0],oz=eye[2],nx=ox+dx,nz=oz+dz;
 // 允许沿墙滑动；跨越 -0.10 / -0.18 小高差时，人物脚底自动跟随对应地面。
 if(walkCanOccupy(nx,nz)){eye[0]=nx;eye[2]=nz;}
 else{
  if(walkCanOccupy(nx,oz))eye[0]=nx;
  if(walkCanOccupy(eye[0],nz))eye[2]=nz;
  // 仍被家具粘住（一步没动）时，允许从家具穿出去，但绝不穿墙
  if(eye[0]===ox&&eye[2]===oz&&walkCanOccupy(nx,nz,true)){eye[0]=nx;eye[2]=nz;}
 }
 eye[1]=walkGroundAt(eye[0],eye[2],walkLevel)+1.6;
}
function walkHideMenu(){walkMenu.classList.remove('open');walkMenu.replaceChildren()}
function walkMenuButton(label,fn,cls=''){const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=()=>{walkHideMenu();fn()};walkMenu.append(b);return b}
function walkShowMenu(hit,e){
 walkMenu.replaceChildren();
 const title=document.createElement('strong');title.textContent=hit?.name||'场景对象';walkMenu.append(title);
 if(hit?.category==='floor'){ walkMenuButton('添加家具',()=>{replaceTargetGroup=null;$('cc0AssetDrawer').open=true;msg('请选择家具并放置到当前地面');}); walkMenuButton('添加植物',()=>{replaceTargetGroup=null;$('cc0AssetDrawer').open=true;msg('请选择植物并放置到当前地面');}); } else if(hit?.category==='furniture'){
  walkMenuButton('↶ 左转 90°',()=>rotate9(90));
  walkMenuButton('↷ 右转 90°',()=>rotate9(-90));
  walkMenuButton('替换家具模型…',()=>{replaceTargetGroup=selected;$('cc0AssetDrawer').open=true;$('cc0AssetDrawer').scrollIntoView({behavior:'smooth',block:'center'});msg('请选择家具类资产进行替换；原位置与朝向将尽量保留。')});
  walkMenuButton('删除整组家具',()=>remove8(),'danger');
 }else if(hit?.category==='wall'||hit?.category==='floor'||hit?.category==='beam'){
  const colorLabel=document.createElement('label');colorLabel.textContent='颜色';colorLabel.className='walk-edit-row';
  const color=document.createElement('input');color.type='color';color.value=/^#[0-9a-f]{6}$/i.test(hit.color||'')?hit.color:'#e8e2d7';colorLabel.append(color);walkMenu.append(colorLabel);
  let material=null;
  if(hit.category==='floor'){
   const row=document.createElement('label');row.className='walk-edit-row';row.textContent='地面材质';material=document.createElement('select');
   for(const [v,n] of [['keep','保持当前'],['2','木纹砖 · 600×1200'],['16','古堡拼 · 莱姆石'],['6','浅色石材']])material.add(new Option(n,v));row.append(material);walkMenu.append(row);
  }
  let texture=null;
  if(hit.category==='wall'){
   const row=document.createElement('label');row.className='walk-edit-row';row.textContent='墙面贴图';texture=document.createElement('select');texture.add(new Option('保持当前贴图','keep'));texture.add(new Option('恢复纯色','none'));
   for(const m of cc0WallMeta.values())texture.add(new Option(m.name_zh,m.key));row.append(texture);walkMenu.append(row);
  }
  const apply=walkMenuButton('应用到当前选中面',()=>{
   keep7();hit.color=color.value;
   if(hit.category==='floor'&&material?.value!=='keep'){hit.mat=Number(material.value);hit.sample=material.options[material.selectedIndex].textContent;}
   if(hit.category==='wall'&&texture){if(texture.value==='none'){delete hit.wallTextureKey;delete hit.wallTextureName;delete hit.wallTextureTint;}else if(texture.value!=='keep'){const meta=cc0WallMeta.get(texture.value);hit.wallTextureKey=texture.value;hit.wallTextureName=meta?.name_zh||texture.value;hit.wallTextureTint=meta?.tint_screen_hex||'#ffffff';loadWallTexture(texture.value).catch(()=>{});}}
   revision++;dirty=true;queueSave25();msg('已更新选中'+(hit.category==='floor'?'地面':hit.category==='wall'?'墙面':'构件')+'材质');
  });
  apply.className='primary';
 }else{
  walkMenuButton('取消选择',()=>walkSelectHit(null));
 }
 const note=document.createElement('div');note.className='walk-menu-note';note.textContent='左键点选 · 左键拖动转视角 · 右键打开操作';walkMenu.append(note);
 const r=window.HS_FIXED_VIEW?.rect(walkScene)||walkScene.getBoundingClientRect(),q=window.HS_FIXED_VIEW?.point(e)||e,x=q.clientX-r.left,y=q.clientY-r.top;
 walkMenu.style.left=Math.max(8,Math.min(r.width-230,x))+'px';walkMenu.style.top=Math.max(8,Math.min(r.height-250,y))+'px';walkMenu.classList.add('open');
}
function walkReplaceWithAsset(key){
 const group=replaceTargetGroup||selected,G=groups[group];if(!G?.length)return msg('请先选择要替换的家具');
 if(FIXED_GROUPS25.has(group))return msg('固定厨房组合暂不支持整组替换，以免破坏柜体结构。');
 const meta=cc0Meta.get(key);if(!cc0IsFurnitureMeta(meta))return msg('替换操作只接受家具、床具或衣柜模型。');
 const bounds=rect9(G),x=bounds.m[0],z=bounds.m[2],L=G[0].level,rot=G[0].rotation||G[0].rot||0,old=structuredClone(G);
 keep7();model.objects=model.objects.filter(o=>o.group!==group);groupList();replaceTargetGroup=null;
 addCC0Asset(key,{x,z,level:L,rot,noUndo:true}).then(()=>{msg('已替换为：'+meta.name_zh);$('cc0AssetDrawer').open=false;queueSave25();}).catch(err=>{model.objects.push(...old);groupList();$('object').value=group;choose();msg('替换失败，原家具已恢复：'+err.message);dirty=true;});
}
// 资产抽屉处于“替换模式”时，拦截卡片原本的“新增”动作。
$('cc0AssetGroups').addEventListener('click',e=>{
 if(!replaceTargetGroup)return;const card=e.target.closest('[data-cc0-key]');if(!card)return;
 const meta=cc0Meta.get(card.dataset.cc0Key);if(!cc0IsFurnitureMeta(meta)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();msg('替换模式只显示家具、床具和衣柜模型，请选择家具。');return;}
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();walkReplaceWithAsset(card.dataset.cc0Key);
},true);
function walkBuildAvatar(){
 if(avatarReady||!window.THREE)return;const T=window.THREE;
 avatarWhiteTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,avatarWhiteTexture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
 const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 function part(geo,color,pos=[0,0,0],rot=[0,0,0],swing=null,pivot=[0,0,0]){
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff}));mesh.position.set(...pos);mesh.rotation.set(...rot);mesh.updateMatrixWorld(true);
  const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),stream=new Float32Array(pa.count*11),v=new T.Vector3(),n=new T.Vector3(),uv=new T.Vector2();
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mesh.matrixWorld);n.fromBufferAttribute(na,i).applyMatrix3(normalMatrix).normalize();if(ua)uv.fromBufferAttribute(ua,i);const j=i*11;stream[j]=v.x;stream[j+1]=v.y;stream[j+2]=v.z;stream[j+3]=n.x;stream[j+4]=n.y;stream[j+5]=n.z;stream[j+6]=ua?uv.x:0;stream[j+7]=ua?uv.y:0;stream[j+8]=stream[j+9]=stream[j+10]=1;}
  const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,stream,gl.STATIC_DRAW);const item={vbo,count:pa.count,tint:hexRgb(color),map:avatarWhiteTexture,cut:0,swing,pivot};g.dispose();mesh.material.dispose();avatarParts.push(item);
 }
 // 1.60 m 中性人物：头顶1.60m、鞋底贴地；肩(含手臂)≈0.45m、肩比腰宽，符合1.6m成年人体型；离线生成。
 part(new T.CylinderGeometry(.16,.14,.45,12,1,false),'#82917d',[0,1.08,0]);
 part(new T.BoxGeometry(.30,.18,.20),'#8a735e',[0,.82,0]);
 part(new T.CylinderGeometry(.042,.042,.085,10),'#d5ad8b',[0,1.345,0]);
 part(new T.SphereGeometry(.098,12,9),'#d7b18f',[0,1.485,.008]);
 part(new T.SphereGeometry(.101,12,7,0,Math.PI*2,0,Math.PI*.48),'#493a30',[0,1.502,-.012]);
 // Arms close to the torso: shoulder pivots at ±.168, outer edge ≈.23 → 总宽≈.45m
 part(new T.CylinderGeometry(.045,.052,.29,9),'#82917d',[-.168,1.15,0],[0,0,-.04],'leftArm',[-.168,1.28,0]);
 part(new T.CylinderGeometry(.038,.045,.25,9),'#d5ad8b',[-.178,.89,.005],[0,0,-.02],'leftArm',[-.168,1.28,0]);
 part(new T.SphereGeometry(.038,8,6),'#d5ad8b',[-.180,.755,.012],[0,0,0],'leftArm',[-.168,1.28,0]);
 part(new T.CylinderGeometry(.045,.052,.29,9),'#82917d',[.168,1.15,0],[0,0,.04],'rightArm',[.168,1.28,0]);
 part(new T.CylinderGeometry(.038,.045,.25,9),'#d5ad8b',[.178,.89,.005],[0,0,.02],'rightArm',[.168,1.28,0]);
 part(new T.SphereGeometry(.038,8,6),'#d5ad8b',[.180,.755,.012],[0,0,0],'rightArm',[.168,1.28,0]);
 // Legs and shoes: swing together around the hip for a light walking cycle.
 for(const side of [-1,1]){const x=side*.08,swing=side<0?'leftLeg':'rightLeg',pivot=[x,.79,0];
  part(new T.CylinderGeometry(.068,.076,.38,9),'#766c5d',[x,.59,0],[0,0,0],swing,pivot);
  part(new T.CylinderGeometry(.052,.062,.34,9),'#766c5d',[x,.23,0],[0,0,0],swing,pivot);
  part(new T.BoxGeometry(.12,.09,.21),'#4d463d',[x,.045,.03],[0,0,0],swing,pivot);
 }
 avatarReady=true;
}
function drawWalkAvatar(){
 if(mode!=='walk'||walkView!=='third')return;if(!avatarReady)walkBuildAvatar();if(!avatarReady)return;
 const T=window.THREE,fy=walkFloorY(),moving=!!(keys.w||keys.s||keys.a||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright),phase=performance.now()*.010,leg=moving?Math.sin(phase)*.34:Math.sin(phase*.18)*.012,arm=moving?-leg*.62:0,pose=new T.Matrix4();
 gl.uniform1f(loc('assetOn'),1);gl.uniform1f(loc('highlight'),0);gl.uniform1f(loc('cutAlpha'),0);gl.uniform1f(loc('emitBulb'),0);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,avatarWhiteTexture);gl.enableVertexAttribArray(atUV);gl.enableVertexAttribArray(atTint);
 for(const p of avatarParts){
  pose.makeTranslation(eye[0],fy,eye[2]);pose.multiply(new T.Matrix4().makeRotationY(yaw));
  if(p.swing){const angle=p.swing==='leftLeg'?leg:p.swing==='rightLeg'?-leg:p.swing==='leftArm'?arm:-arm;pose.multiply(new T.Matrix4().makeTranslation(...p.pivot));pose.multiply(new T.Matrix4().makeRotationX(angle));pose.multiply(new T.Matrix4().makeTranslation(-p.pivot[0],-p.pivot[1],-p.pivot[2]));}
  gl.uniformMatrix4fv(loc('assetPose'),false,pose.elements);gl.bindBuffer(gl.ARRAY_BUFFER,p.vbo);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,44,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,44,12);gl.vertexAttribPointer(atUV,2,gl.FLOAT,false,44,24);gl.vertexAttribPointer(atTint,3,gl.FLOAT,false,44,32);gl.bindTexture(gl.TEXTURE_2D,p.map);gl.uniform3fv(uc,p.tint);gl.drawArrays(gl.TRIANGLES,0,p.count);
 }
 gl.uniform1f(loc('assetOn'),0);gl.disableVertexAttribArray(atUV);gl.disableVertexAttribArray(atTint);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);
}
function walkOpenCamera(modeName){walkView=modeName;walkHideMenu();dirty=true;updateUI();$('hint').textContent=modeName==='third'?'WASD移动 · 左键拖动转向 · 滚轮拉近/拉远 · 左键点选 · 右键编辑':'WASD移动 · 左键拖动环顾 · 左键点选 · 右键编辑';}
$('walkThird').onclick=()=>walkOpenCamera('third');$('walkFirst').onclick=()=>walkOpenCamera('first');
const v41UpdateUI=updateUI;updateUI=function(){v41UpdateUI();walkScene.classList.toggle('walk-mode',mode==='walk');$('walkThird').classList.toggle('active',mode==='walk'&&walkView==='third');$('walkFirst').classList.toggle('active',mode==='walk'&&walkView==='first');if(mode==='walk')$('hint').textContent=walkView==='third'?'WASD移动 · 左键拖动转向 · 滚轮拉近/拉远 · 左键点选 · 右键编辑':'WASD移动 · 左键拖动环顾 · 左键点选 · 右键编辑';};
function walkHideOnOutside(e){if(!walkMenu.contains(e.target)&&e.target!==cv)walkHideMenu();}
document.addEventListener('pointerdown',walkHideOnOutside,true);
const oldDown41=cv.onpointerdown,oldMove41=cv.onpointermove,oldUp41=cv.onpointerup,oldCancel41=cv.onpointercancel;
cv.onpointerdown=e=>{
 if(mode==='walk'&&e.pointerType==='mouse'&&e.button===0){cv.setPointerCapture(e.pointerId);walkPointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};walkHideMenu();return;}
 return oldDown41?.(e);
};
cv.onpointermove=e=>{
 if(walkPointer&&walkPointer.id===e.pointerId){const dx=e.clientX-walkPointer.lastX,dy=e.clientY-walkPointer.lastY;if(Math.hypot(e.clientX-walkPointer.x,e.clientY-walkPointer.y)>12)walkPointer.moved=true;if(walkPointer.moved){yaw-=dx*.005;if(walkView==='third')thirdPersonPitch=Math.max(-.22,Math.min(.72,thirdPersonPitch+dy*.004));else pitch=Math.max(-1.35,Math.min(1.35,pitch+dy*.005));}walkPointer.lastX=e.clientX;walkPointer.lastY=e.clientY;return;}
 return oldMove41?.(e);
};
cv.onpointerup=e=>{
 if(walkPointer&&walkPointer.id===e.pointerId){const p=walkPointer;walkPointer=null;if(!p.moved){const hit=walkPick(e);walkSelectHit(hit);if(hit)msg('已选中：'+(hit.name||hit.category)+'；右键可编辑');}return;}
 return oldUp41?.(e);
};
cv.onpointercancel=e=>{if(walkPointer&&walkPointer.id===e.pointerId){walkPointer=null;return;}return oldCancel41?.(e)};
cv.oncontextmenu=async e=>{
 e.preventDefault();if(mode!=='walk')return;
 await initCC0Manifest();const hit=walkPick(e);if(!hit){walkHideMenu();msg('这里没有可编辑物体');return;}walkSelectHit(hit);walkShowMenu(hit,e);
};
const oldWheel41=cv.onwheel;cv.onwheel=e=>{if(mode==='walk'&&walkView==='third'){e.preventDefault();thirdPersonDistance=Math.max(1.65,Math.min(5.8,thirdPersonDistance*Math.exp(e.deltaY*.001)));return;}return oldWheel41?.(e)};
// Restore the initial third-person state whenever the user enters indoor roaming.
const oldSetmode41=setmode;setmode=function(m){oldSetmode41(m);if(m==='walk'){walkView='third';walkHideMenu();}updateUI();};
