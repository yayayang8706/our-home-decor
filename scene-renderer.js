function geometry(o,cut=false){if(o.kit8)return geo8(o);if(o.round||o.cyl){let key=[...o.center,...o.size,o.rotation].join(),m=memo.get(o);if(!m||m.key!==key){m={key,v:new Float32Array(rounded(o))};memo.set(o,m)}return m.v}
 let v,f;
 if(o.shape==='asset'&&cc0Runtime.has(o.assetKey)){
  const a=cc0Runtime.get(o.assetKey),[x,y,z]=o.center,r=(o.rotation??o.rot??0)*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),sc=o.assetScale||1;
  const out=new Float32Array(a.parts.reduce((n,p)=>n+p.count*6,0))
  const base=y-(o.assetPivot==='bottom'?o.size[1]/2:0)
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
let data=[],map=new Map();if(window.HS_QUEUE_VISIBLE_ASSETS)window.HS_QUEUE_VISIBLE_ASSETS();else ensureVisibleCC0Assets();ensureVisibleWallTextures();refreshWallTextureButtons();for(let o of [...model.objects,...extra]){if(!visible(o))continue;
 if(o.center&&['furniture','wall','stair'].includes(o.category)&&o.mat!==5&&!o.name.includes('地毯')){
 let [x,y,z]=o.center,[w,h,t]=o.size;if(y-h/2-(o.level-1)*3.6<.63){
 ctx.fillStyle=o.category==='wall'?'#969696':'#b6b6b6';ctx.shadowColor='#0008';ctx.shadowBlur=13;ctx.shadowOffsetY=4;ctx.fillRect((x-w/2)*50,(z-t/2+(o.level-1)*13)*50,w*50,t*50);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.shadowColor='transparent'}}
 if(o.shape==='asset'&&cc0Runtime.has(o.assetKey))continue; let g=geometry(o,$('cut').checked);if(!g.length)continue;const mt=window.HOMESTUDIO_MATERIALS||{materials:[],defaults:{}};const mm=o.materialId?mt.materials?.find(m=>m.materialId===o.materialId):null;let gs9=typeof __hsGhost==='function'?__hsGhost(o):0;let color=gs9===2?'#d86b5c':(o.group&&o.group===selected&&mode!=='walk'&&!gs9?'#cfaa70':(mm?.baseColor||o.color));let alpha=o.category==='glass'?.17:(gs9?(gs9===2?.32:.48):1),wallKey=o.category==='wall'?(o.wallTextureKey||''):(o.category==='floor'?(o.floorTextureKey||''):'');let renderKind=(o.id==='r5_1998'&&window.HS_GROUND_VISUAL?.colorReady)?26:(o.mat||0);const pieces=window.HS_SURFACE_FINISHES?.partition(o,g)||[{data:g}];for(const piece of pieces){const cc=piece.color||color,kk=piece.kind??renderKind,ww=piece.materialId?"":wallKey;let key=cc+"|"+alpha+"|"+kk+"|"+o.sz+"|"+ww;if(!map.has(key))map.set(key,{color:cc,alpha,kind:kk,sz:o.sz||.2,wallTextureKey:ww,data:[]});for(let v of piece.data)map.get(key).data.push(v)}}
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

function drawMap(){let c=$('map'),ctx=c.getContext('2d'),scale=19,ox=28,oz=18,lev=mode==='walk'?walkLevel:level||1;ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#e8ebe4';ctx.fillRect(0,0,c.width,c.height);let zz=z=>c.height-oz-z*scale;for(let o of model.objects){if(o.level!==lev||o.shape!=='box'||!['floor','wall','beam','furniture'].includes(o.category))continue;let [x,y,z]=o.center,[w,h,l]=o.size;ctx.fillStyle=o.category==='wall'?'#53665a':o.category==='beam'?'#8d8a83':o.category==='floor'?'#c2b097':'#a17f61';ctx.fillRect(ox+(x-w/2)*scale,zz(z+l/2),w*scale,l*scale)}
 ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#253a2e';for(let r of model.rooms.filter(r=>r.level===lev))ctx.fillText(r.name,ox+r.x*scale,zz(r.z));if(mode==='walk'){ctx.fillStyle='#d84c30';ctx.beginPath();ctx.arc(ox+eye[0]*scale,zz(eye[2]),5,0,7);ctx.fill()}}
