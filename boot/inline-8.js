
if(!window.structuredClone){window.structuredClone=o=>JSON.parse(JSON.stringify(o));}
let model=structuredClone(ORIGINAL);model.furnished291=true;
const $=id=>document.getElementById(id),cv=$('view'),gl=cv.getContext('webgl',{antialias:true,alpha:false});
function populateRoomOptions(){
 const sel=$('room7');if(!sel)return;
 const old=sel.value;sel.replaceChildren();
 for(const r of (model.rooms||[])){
  const label=(r.level||1)+'F · '+r.name;
  const value=JSON.stringify([r.x,r.z,r.level||1]);
  sel.add(new Option(label,value));
 }
 const preferred=[...sel.options].findIndex(o=>o.textContent==='1F · 右栋客厅');
 sel.selectedIndex=old?[...sel.options].findIndex(o=>o.value===old):preferred;
 if(sel.selectedIndex<0)sel.selectedIndex=0;
}
populateRoomOptions();

if(!gl){$('hint').textContent='当前浏览器未启用 WebGL，请使用支持 WebGL 的浏览器。';throw Error('WebGL unavailable')}
const VS=`attribute vec3 p,n,vertexTint;
 attribute vec2 texCoord;
 uniform mat4 mvp,assetPose;
 uniform float assetOn;
 varying vec3 normal,P,tint;
 varying vec2 assetUV;
 void main(){
  P=p;normal=n;tint=vertexTint;assetUV=texCoord;
  if(assetOn>.5){P=(assetPose*vec4(p,1.)).xyz;normal=mat3(assetPose)*n;}
  gl_Position=mvp*vec4(P,1.);
 }`;
const FS=`precision highp float;
uniform vec4 hsGroundOuter,hsGroundHole;
uniform float landscapeOn;uniform vec2 landscapeTexel;uniform vec3 solar,directSunTint;uniform vec4 shadowBounds;uniform vec3 shadowU,shadowV;uniform vec2 shadowDepthRange;uniform float shadowBias,shadowTexel,naturalOn,ambientLevel;uniform float lighting;uniform float taskLighting;uniform sampler2D depthTex;uniform sampler2D atlas,occlusion;uniform sampler2D wallDiffMap,wallNormalMap,wallArmMap;uniform float wallTexOn;uniform vec3 wallTint;varying vec3 normal,P;uniform vec3 color,cam;uniform float alpha,kind,light,sz;uniform float assetOn,cutAlpha,highlight;uniform sampler2D assetMap;varying vec3 tint;varying vec2 assetUV;uniform vec3 palette0,palette1,palette2,palette3;uniform float trialPalette;uniform sampler2D daylight;uniform float emitBulb;uniform vec4 lightPoints[14];
float hash(vec2 p){return fract(sin(dot(p,vec2(31.71,87.13)))*7413.3);}
vec3 tex(vec2 uv,vec2 start){return texture2D(atlas,start+.005+.488*clamp(uv,0.,1.)).rgb;}
float band(float x,float w){return 1.-smoothstep(w,w+.045,abs(x));}
vec3 landscapeTile(float sector,vec2 uv){vec2 tile=vec2(mod(sector,3.),floor(sector/3.)),cell=vec2(1./3.,.5);return texture2D(assetMap,tile*cell+landscapeTexel*.5+clamp(uv,0.,1.)*(cell-landscapeTexel)).rgb;}
vec3 landscapeArc(vec3 ray){float u=fract(atan(ray.x,ray.z)*.159154943+.5)*6.;float sector=floor(u),local=fract(u),elev=asin(clamp(ray.y,-1.,1.)),v=.607-elev*1.909859317;vec3 scene=landscapeTile(sector,vec2(local,v));float edge=min(local,1.-local);if(edge<.025){float neighbour=mod(sector+(local<.5?5.:1.),6.);scene=mix(scene,landscapeTile(neighbour,vec2(1.-local,v)),.5*(1.-smoothstep(0.,.025,edge)));}
// Preserve the actual photograph in its 60 by 30 degree field; no top/bottom stretching.
vec3 sky=mix(vec3(.511,.700,.965),vec3(.34,.57,.84),smoothstep(.32,1.57,elev));vec3 ground=mix(vec3(.387,.554,.199),vec3(.40,.53,.29),smoothstep(.21,1.57,-elev));scene=mix(scene,sky,1.-smoothstep(0.,.10,v));scene=mix(scene,ground,smoothstep(.90,1.,v));return scene;}
float depthCompare(vec2 uv,float receiver){vec4 dd=texture2D(depthTex,uv);float depth=(dd.r*65280.+dd.g*255.-1.)/65534.;return step(depth,receiver);}
float compareBilinear(vec2 uv,float receiver,vec2 origin,vec2 gradient){vec2 p=uv/shadowTexel-.5;vec2 t=fract(p);vec2 b=(floor(p)+.5)*shadowTexel;
// Compare each texel against the receiver plane at its own position, not the centre pixel.
vec2 dx=vec2(shadowTexel,0.),dy=vec2(0.,shadowTexel);float r=receiver+dot(b-origin,gradient);
float a=depthCompare(b,r),c=depthCompare(b+dx,r+dot(dx,gradient)),d=depthCompare(b+dy,r+dot(dy,gradient)),e=depthCompare(b+dx+dy,r+dot(dx+dy,gradient));
return mix(mix(a,c,t.x),mix(d,e,t.x),t.y);}

bool front9(vec3 p,vec3 n){
float x=p.x,z=p.z,y=p.y;
return x<-.09||x>24.59||z>12.6||(z>11.64&&x<18.49)||(n.z<-.7&&(z<2.||y>3.5&&z<3.2))||(x>9.8&&x<14.7&&z<7.4)||(x>6.6&&x<9.8&&y>3.59&&z<6.1)||(x>20.26&&y>3.62&&z<8.7);}
void main(){
vec3 n=normalize(normal);vec3 c=color;float x=P.x,y=P.y,z=P.z,h=y>3.58?y-3.6:y;
float grain=hash(gl_FragCoord.xy)-.5;
vec2 uv=abs(n.x)>.6?P.zy:(abs(n.z)>.6?P.xy:P.xz);
float b=.756+.177*n.y-.07*n.x-.085*n.z;
float sun=0.;
vec3 V=normalize(cam-P);float nd=max(0.,dot(n,solar));
if(naturalOn>.5&&solar.y>0.&&nd>.01){
vec3 pt=P+n*.025;
vec2 uvS=(vec2(dot(pt,shadowU),dot(pt,shadowV))-shadowBounds.xy)/shadowBounds.zw;
float receiver=(dot(pt,solar)-shadowDepthRange.x+shadowBias)/shadowDepthRange.y;
if(uvS.x<=0.||uvS.x>=1.||uvS.y<=0.||uvS.y>=1.)sun=nd;
else{vec2 p=vec2(shadowTexel*.72);vec2 gradient=-vec2(dot(n,shadowU),dot(n,shadowV))*shadowBounds.zw/(max(nd,.01)*shadowDepthRange.y);
sun=nd*.25*(compareBilinear(uvS+vec2(-p.x,-p.y),receiver,uvS,gradient)+compareBilinear(uvS+vec2(p.x,-p.y),receiver,uvS,gradient)+compareBilinear(uvS+vec2(-p.x,p.y),receiver,uvS,gradient)+compareBilinear(uvS+p,receiver,uvS,gradient));}}
float ao=1.;
if(y>=-.01&&h<.82&&x>0.&&x<25.&&z>0.&&z<13.)ao=mix(texture2D(occlusion,vec2(x/25.,(z+(y>3.58?13.:0.))/26.)).r,1.,smoothstep(.0,.82,h));
bool wet=(x>0.107&&x<2.8129999999999997&&z>6.187&&z<8.013&&y>-0.01&&y<2.63)||(x>6.667&&x<7.913&&z>9.907&&z<11.453&&y>-0.01&&y<2.05)||(x>18.487&&x<20.153000000000002&&z>10.157&&z<12.553&&y>-0.01&&y<2.63)||(x>0.107&&x<2.8129999999999997&&z>6.187&&z<8.013&&y>3.5900000000000003&&y<6.23)||(x>8.067&&x<9.653&&z>8.827&&z<11.453&&y>3.5900000000000003&&y<6.23)||(x>18.487&&x<20.153000000000002&&z>10.157&&z<12.553&&y>3.5900000000000003&&y<6.23);if(wet&&(kind==1.||kind==2.||kind==0.&&abs(n.y)<.1&&min(min(abs(x-7.9),abs(x-6.68)),abs(z-9.92))<.012)){c=vec3(.91,.88,.81);}else if(kind==1.){
bool court=x>9.84&&x<14.66&&z>1.65&&z<7.4;
bool front=n.z<-.7&&((z<1.71)||(y>3.5&&z<3.15)||(x>20.&&z<.72));
bool side=(x<-.09||x>24.59||z>12.6||(z>11.64&&x<18.43));
if(false){c=vec3(.998,.992,.971)+grain*.062;b=.91+.04*n.x;}
else if(false){c=vec3(1.);b=.94;}
else{c+=grain*.021;b+=.067+.115*exp(-abs(z-2.)*.92)-.09*exp(-abs(h-3.3)*6.);}
}
if(kind==2.||kind==3.||kind==8.){
vec2 a=uv;float f=0.;
if(kind==2.){vec2 q=a/vec2(1.2,sz);vec2 fr=fract(q);f=hash(floor(q));a=fr*vec2(.98,.35)+vec2(0.,f*.64);float seam=min(min(fr.x,1.-fr.x)*1.2,min(fr.y,1.-fr.y)*sz);c*=.78+.22*smoothstep(0.,.0035,seam);c*=.915+f*.16;}
float g=tex(fract(a),vec2(0.)).r;c*=.33+g*.90;
}
if(kind==21.||kind==22.||(wet&&(kind==1.||kind==2.||kind==0.&&abs(n.y)<.1&&min(min(abs(x-7.9),abs(x-6.68)),abs(z-9.92))<.012))){
 vec2 size=kind==22.?vec2(.3,.6):vec2(.8,.4);vec2 f=fract(uv/size);vec2 e=min(f,1.-f)*size;
 float stone=.98+.019*sin(uv.y*53.+sin(uv.x*11.))+.018*sin(uv.x*21.+sin(uv.y*32.))+grain*.05;
 c=(kind==22.?vec3(.975,.96,.93):vec3(.94,.9,.83)*stone)*mix(.73,1.,smoothstep(.0,.002,min(e.x,e.y)));b=.94;}
if(kind==27.){c*=1.+grain*.016;}
if(kind==28.||kind==23.){vec2 q=P.xz/vec2(1.2,kind==23.?.6:.18);vec2 f=fract(q);float seam=min(min(f.x,1.-f.x)*1.2,min(f.y,1.-f.y)*(kind==23.?.6:.18));c*=.88+.12*smoothstep(0.,.003,seam);c*=.78+.36*tex(fract(P.xz),vec2(0.)).r;}
if(kind==24.){vec2 f=fract(P.xz/vec2(.6,.3));float seam=min(min(f.x,1.-f.x)*.6,min(f.y,1.-f.y)*.3);c*=.82+.18*smoothstep(0.,.004,seam);c*=1.+grain*.046;}
if(kind==25.){c*=1.+grain*.065+.014*sin(x*43.)*sin(z*28.);}
if(kind==4.){c*=1.+grain*.087+.022*sin(uv.x*1140.)*sin(uv.y*1360.);}
if(kind==5.)c=tex((P.xz-vec2(5.5,2.815))/vec2(3.,2.37),vec2(0.,.5));
if(kind==16.){
 float yy=mod(uv.y,2.4);
 float bandY=0.0, bandH=0.8, tileX=0.0, tileW=0.8;
 float shift=mod(floor(uv.y/2.4),2.0)*0.4;
 float xx=mod(uv.x+shift,2.4);
 if(yy<0.8){
   bandY=0.0;bandH=0.8;
   if(xx<0.8){tileX=0.0;tileW=0.8;}
   else if(xx<2.0){tileX=0.8;tileW=1.2;}
   else{tileX=2.0;tileW=0.4;}
 }else if(yy<1.2){
   bandY=0.8;bandH=0.4;
   if(xx<0.4){tileX=0.0;tileW=0.4;}
   else if(xx<1.2){tileX=0.4;tileW=0.8;}
   else if(xx<2.0){tileX=1.2;tileW=0.8;}
   else{tileX=2.0;tileW=0.4;}
 }else if(yy<2.0){
   bandY=1.2;bandH=0.8;
   if(xx<1.2){tileX=0.0;tileW=1.2;}
   else if(xx<2.0){tileX=1.2;tileW=0.8;}
   else{tileX=2.0;tileW=0.4;}
 }else{
   bandY=2.0;bandH=0.4;
   if(xx<0.8){tileX=0.0;tileW=0.8;}
   else if(xx<1.2){tileX=0.8;tileW=0.4;}
   else if(xx<2.0){tileX=1.2;tileW=0.8;}
   else{tileX=2.0;tileW=0.4;}
 }
 float localX=xx-tileX, localY=yy-bandY;
 float edge=min(min(localX,tileW-localX),min(localY,bandH-localY));
 float tileTone=hash(vec2(floor((uv.x+shift)/0.4),floor(uv.y/0.4)));
 float surface=tex(fract(uv*vec2(0.73,0.91)),vec2(0.)).r;
 c*=0.93+tileTone*0.11;
 c*=0.94+0.12*(surface-0.5);
 c*=mix(0.58,1.0,smoothstep(0.003,0.014,edge));
 c*=0.985+0.018*sin(uv.x*8.1+uv.y*5.3)+0.012*sin(uv.x*17.7-uv.y*11.2);
} if(kind==26.){bool outer=x>=hsGroundOuter.x&&x<=hsGroundOuter.y&&z>=hsGroundOuter.z&&z<=hsGroundOuter.w;bool hole=x>=hsGroundHole.x&&x<=hsGroundHole.y&&z>=hsGroundHole.z&&z<=hsGroundHole.w;if(!hole)c=outer?vec3(.67,.66,.62):vec3(.40,.53,.29);}
if(kind==6.){vec2 q=fract(uv/.8);c*=.93+.06*smoothstep(.0,.005,min(q.x,q.y))+grain*.04;}
if(kind==9.)c=tex(vec2((z-3.5),(.5-(y-1.72)/.82)),vec2(.5,0.));
if(kind==13.)c=tex(vec2(fract((z- (z<6.?3.85:9.84))/1.1+.5),(.5-(y-(y>3.6?5.22:1.62))/.70)),vec2(.5,0.));
if(kind==14.){float f=abs(n.x)>.05?z:x;c*=.88+.24*cos(f*29.)+.055*cos(f*58.)+.08*smoothstep(.0,.18,fract(y*6.));} if(kind==15.)c=vec3(.64,.81,.88);if(kind==10.){gl_FragColor=vec4(mix(vec3(.68),vec3(1.,.975,.86),lighting),1.);return;}
if(kind==11.){vec3 ray=normalize(P-cam);vec3 landscape;if(landscapeOn>.5){landscape=landscapeArc(ray);}else landscape=tex(vec2(fract(atan(ray.x,ray.z)*.48+.5),.59-ray.y*1.32),vec2(.5));gl_FragColor=vec4((solar.y<0.?vec3(.09,.12,.19):vec3(1.))*landscape,1.);return;}
if((kind==2.||kind==6.)&&n.y<-.8){c=vec3(.985,.974,.945);b=.92;ao=1.;} if(kind==12.){c=vec3(.96,.945,.91);b=.93;}
bool facade=kind>=29.||(kind==1.&&(front9(P,n)));
if(facade){
float a=hash(floor(uv*420.)),v=hash(floor(uv*970.));
vec3 N=normalize(n+.045*vec3(a-.5,v-.5,a-v));
float rough=.55+.15*v;
c=vec3(.96078,.95686,.93725)*(1.+.06*(a-.5)+.04*(v-.5))+.012*(1.-rough)*pow(max(0.,dot(N,normalize(V+solar))),12.)*sun;
b=.91+.06*N.y-.045*N.z;
if(kind>=30.&&n.y<-.8)c*=.57+.43*smoothstep(.003,.007,abs(abs((kind==30.?x:z)-(sz-30.))-.045));
}

if(!facade&&wallTexOn>.5&&(kind==1.||kind==2.||kind==16.)){
 vec2 wuv=uv*.85;
 vec3 arm=texture2D(wallArmMap,fract(wuv)).rgb;
 vec3 mapN=texture2D(wallNormalMap,fract(wuv)).xyz*2.-1.;
 vec3 T=kind==2.?vec3(1.,0.,0.):(abs(n.x)>.6?vec3(0.,0.,n.x>0.?-1.:1.):vec3(n.z>0.?1.:-1.,0.,0.));
 vec3 B=kind==2.?vec3(0.,0.,1.):vec3(0.,1.,0.);
 n=normalize(T*mapN.x+B*mapN.y+n*mapN.z);
 nd=max(0.,dot(n,solar));
 c=texture2D(wallDiffMap,fract(wuv)).rgb*wallTint;
 ao*=mix(1.,arm.r,.72);
 float rough=clamp(arm.g,.08,1.);
 float metal=clamp(arm.b,0.,1.);
 float spec=pow(max(0.,dot(n,normalize(V+solar))),mix(64.,8.,rough));
 c+=mix(vec3(.04),c,metal)*spec*.12*sun;
 b*=mix(.92,1.02,rough);
}
float sunH=degrees(asin(clamp(solar.y,-1.,1.)));
float dayK=smoothstep(-2.,9.,sunH);
float beamK=smoothstep(0.,16.,sunH);
float beamPeak=.92-.09*smoothstep(58.,86.,sunH);
vec3 beamCol=directSunTint;
float night=1.-dayK;
// The old daylight map is an indoor approximation only; exterior surfaces must not inherit its clamped room cells.
float visibility=texture2D(daylight,vec2(x/25.,(z+step(3.59,y)*13.)/26.)).r;
bool exterior=facade||kind==26.||x<0.||x>24.62||z<0.||z>12.68||y<-.3||y>6.88;
if(exterior){visibility=1.;ao=1.;}
 float skyAmbient=.39+.36*visibility;
 vec3 amb=mix(vec3(.28,.30,.35),vec3(skyAmbient,skyAmbient+.025,skyAmbient+.055),dayK)*ambientLevel;
float lamp=0.,taskLamp=0.;
if(lighting>.001||taskLighting>.001){
 for(int k=0;k<14;k++){
  vec3 delta=lightPoints[k].xyz-P;float r2=dot(delta,delta),w=lightPoints[k].w;
  float g=abs(w)*(.32+max(0.,dot(n,delta*inversesqrt(max(.0001,r2)))))*max(0.,1.-r2*.07)/(1.+.48*r2);
  if(w<0.)taskLamp+=g*taskLighting;else lamp+=g*lighting;
 }
}
lamp=min(1.35,lamp);taskLamp=min(1.35,taskLamp);
if(kind==17.){float a=sin(uv.x*360.)*sin(y*393.);c*=.88+.14*a;c+=vec3(.29,.18,.075)*lighting;}
if(kind==18.)c+=lighting*vec3(.32,.23,.13);
if(kind==2.||kind==3.||kind==8.){
float grainDetail=tex(fract(uv*1.7),vec2(0.)).g-.6;
vec3 bump=normalize(n+vec3(grainDetail*.22,0.,grainDetail*.14));float sheen=pow(max(0.,dot(bump,normalize(V+solar))),18.);c+=vec3(.16,.145,.115)*sheen*sun;c+=.047*pow(1.-abs(dot(n,V)),3.);
}
if(assetOn>.5){
   vec4 base=texture2D(assetMap,assetUV);
   if(base.a<cutAlpha)discard;
   c=base.rgb*color*tint;
   c=mix(c,vec3(.95,.72,.35),highlight);
   b=.91+.13*n.y-.04*n.x;
  }
 if(trialPalette>.5&&assetOn<.5&&!facade&&y<3.39&&z>=1.915&&z<=7.3){
 bool rcWest=x>=4.355&&x<=9.645;
 bool rcEast=x>=14.855&&x<=20.145;
 if(rcWest||rcEast){
  if(kind==1.)c=rcWest?palette0:palette2;
  if(kind==2.&&n.y>.8&&y<.05)c=(rcWest?palette1:palette3)*clamp(dot(c,vec3(.299,.587,.114))/max(.05,dot(color,vec3(.299,.587,.114))),.55,1.4);
 }
}
vec3 outc=c*(b*amb*ao+sun*beamCol*(beamK*beamPeak)+(lamp+taskLamp)*(x>14.74?vec3(.86,.73,.55):vec3(.87,.74,.56))*ao);
if(kind==1.||kind==12.||kind==22.||wet)outc+=vec3(.035,.032,.029)*(1.-night)*ambientLevel;outc*=light;
if(emitBulb>.5&&lighting>0.)outc+=vec3(.63,.46,.24)*lighting*smoothstep(.19,.8,c.r);outc=outc/(1.+max(outc-.84,0.)*.66);
gl_FragColor=vec4(outc,alpha);}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
let ap=gl.getAttribLocation(prog,'p'),an=gl.getAttribLocation(prog,'n'),um=gl.getUniformLocation(prog,'mvp'),uc=gl.getUniformLocation(prog,'color'),ua=gl.getUniformLocation(prog,'alpha');gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);gl.enable(gl.DEPTH_TEST);gl.clearColor(.80,.85,.82,1);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mulv=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mulv(a,1/(Math.hypot(...a)||1));
function mm(a,b){let r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i*4+j]+=a[k*4+j]*b[i*4+k];return r}
function look(e,t,u=[0,1,0]){let z=norm(sub(e,t)),x=norm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function persp(f,a,n,fa){let q=1/Math.tan(f/2);return new Float32Array([q/a,0,0,0,0,q,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])}
function ortho(w,h,n,f){return new Float32Array([2/w,0,0,0,0,2/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
function rgb(c){return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)}
let mode='orbit',level=0,walkLevel=1,theta=-.18,phi=.58,dist=25,target=[15,1.6,3],eye=[12.25,1.62,1.05],yaw=0,pitch=0,dirty=true,travel=null,selected='',groups={};
let buffer=gl.createBuffer(),batches=[];
function rounded(o){
 let [X,Y,Z]=o.center,[w,h,d]=o.size.map(t=>t/2),r=Math.min(o.round||0,w,h,d),a=o.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),t=o.tilt||0,A=Math.cos(t),B=Math.sin(t),out=[];
 function tr([x,y,z],f){let u=x*A-y*B;return [u*c-z*s+X*f,x*B+y*A+Y*f,u*s+z*c+Z*f]}
 function emit(p,n){return [...tr(p,1),...tr(n,0)]}
 function quad(p,q,u,v){out.push(...p,...q,...u,...p,...u,...v)}
 if(o.cyl){
 let pt=(i,k,cap)=>{let a=i*Math.PI/12,u=Math.cos(a),v=Math.sin(a),f=k>0?o.cyl:1;return emit([u*w*f,h*k,v*d*f],cap?[0,k,0]:[u,0,v])}
 for(let i=0;i<24;i++){quad(pt(i,1),pt(i+1,1),pt(i+1,-1),pt(i,-1));for(let k of [-1,1])out.push(...emit([0,k*h,0],[0,k,0]),...pt(i,k,1),...pt(i+1,k,1))}
 }else{
 let W=[w,h,d];
 for(let i=0;i<3;i++)for(let k of [-1,1]){
 let pt=(a,b)=>{let p=[0,0,0];p[i]=k*W[i];p[(i+1)%3]=a*W[(i+1)%3];p[(i+2)%3]=b*W[(i+2)%3];let q=p.map((x,j)=>Math.sign(x)*Math.min(Math.abs(x),W[j]-r)),n=norm(sub(p,q));return emit(add(q,mulv(n,r)),n)};
 let seq=j=>[-1,-1+r/W[j]*.5,-1+r/W[j],1-r/W[j],1-r/W[j]*.5,1].filter((x,i,a)=>!i||x>a[i-1]);
 let U=seq((i+1)%3),V=seq((i+2)%3);
 for(let j=1;j<U.length;j++)for(let l=1;l<V.length;l++)quad(pt(U[j-1],V[l-1]),pt(U[j],V[l-1]),pt(U[j],V[l]),pt(U[j-1],V[l]));
 }}
 return out
}
const memo=new WeakMap();
// 新增：CC0 GLB 运行时缓存。模型只在当前楼层需要时加载，JSON仅保存key/位置/旋转等轻量信息。
const CC0_ROOT=new URL('./gpt_asset_pack/',location.href);
const cc0Runtime=new Map(),cc0Pending=new Map(),cc0Failed=new Set();
let cc0Manifest=null,cc0Meta=new Map(),cc0WallMeta=new Map(),cc0ManifestPromise=null,cc0Three=null,cc0Loader=null,cc0InitPromise=null;
function cc0ActiveLevel(){return mode==='walk'?walkLevel:(level||1)}
async function initCC0Manifest(){
 if(cc0Manifest)return cc0Manifest;
 if(cc0ManifestPromise)return cc0ManifestPromise;
 cc0ManifestPromise=(async()=>{
cc0Manifest={"version":"v4","source":"Poly Haven","license":"全部 CC0 1.0（可商用免署名）","units":"mm","coordinate":"glTF Y-up, meters","usage":"候选白名单，正式发布前复核许可","models":[{"key":"sofa_02","name_zh":"黑皮拉扣沙发","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":1810,"d":820,"h":710},"file":"models/sofa_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":2728,"kb":171,"license":"CC0 1.0","credit":"Poly Haven","note":"复古切斯特菲尔德，不宜家自然风","group":"other"},{"key":"mid_century_lounge_chair","name_zh":"棕皮休闲单椅","category":"家具","tier":"A","room_hint":"左栋客厅","size_mm":{"w":1010,"d":1190,"h":1170},"file":"models/mid_century_lounge_chair.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":6148,"kb":285,"license":"CC0 1.0","credit":"Poly Haven","note":"可配托斯卡纳原木风","group":"other"},{"key":"coffee_table_round_01","name_zh":"白色圆茶几","category":"家具","tier":"A","room_hint":"客厅","size_mm":{"w":1300,"d":1300,"h":490},"file":"models/coffee_table_round_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":4044,"kb":217,"license":"CC0 1.0","credit":"Poly Haven","note":"白面细腿，意式留白","group":"other"},{"key":"modern_coffee_table_01","name_zh":"木石面茶几","category":"家具","tier":"A","room_hint":"客厅","size_mm":{"w":600,"d":1200,"h":390},"file":"models/modern_coffee_table_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":4504,"kb":217,"license":"CC0 1.0","credit":"Poly Haven","note":"意式自然，木+石台面","group":"other"},{"key":"dining_table","name_zh":"格纹桌布餐桌","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":2260,"d":1390,"h":880},"file":"models/dining_table.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":1048,"kb":178,"license":"CC0 1.0","credit":"Poly Haven","note":"自带格纹桌布，风格不符","group":"other"},{"key":"dining_chair_02","name_zh":"深皮拉扣餐椅","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":430,"d":580,"h":970},"file":"models/dining_chair_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":22013,"kb":631,"license":"CC0 1.0","credit":"Poly Haven","note":"复古皮质，谨慎使用","group":"other"},{"key":"wooden_bookshelf_worn","name_zh":"做旧灰木书架","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":1370,"d":580,"h":2060},"file":"models/wooden_bookshelf_worn.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":10106,"kb":424,"license":"CC0 1.0","credit":"Poly Haven","note":"乡村做旧，谨慎使用","group":"other"},{"key":"modern_wooden_cabinet","name_zh":"柚木格栅边柜","category":"家具","tier":"A","room_hint":"客厅/餐厅","size_mm":{"w":2440,"d":520,"h":680},"file":"models/modern_wooden_cabinet.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":24976,"kb":1238,"license":"CC0 1.0","credit":"Poly Haven","note":"现代自然风，餐边柜/电视柜","group":"other"},{"key":"painted_wooden_nightstand","name_zh":"蓝漆床头柜","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":500,"d":510,"h":620},"file":"models/painted_wooden_nightstand.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":470,"kb":149,"license":"CC0 1.0","credit":"Poly Haven","note":"乡村蓝漆，风格不符","group":"other"},{"key":"side_table_01","name_zh":"浅橡方边几","category":"家具","tier":"A","room_hint":"客厅/卧室","size_mm":{"w":550,"d":450,"h":550},"file":"models/side_table_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":2756,"kb":210,"license":"CC0 1.0","credit":"Poly Haven","note":"浅橡自然风，直接可用","group":"other"},{"key":"ArmChair_01","name_zh":"法式雕花扶手椅","category":"家具","tier":"B","room_hint":"备选","size_mm":{"w":850,"d":770,"h":1070},"file":"models/ArmChair_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":5626,"kb":280,"license":"CC0 1.0","credit":"Poly Haven","note":"古典雕花，风格不符","group":"other"},{"key":"potted_plant_04","name_zh":"小盆栽多肉","category":"植物","tier":"A","room_hint":"桌面/窗台","size_mm":{"w":170,"d":180,"h":270},"file":"models/potted_plant_04.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8929,"kb":386,"license":"CC0 1.0","credit":"Poly Haven","note":"袖珍，高约270mm","group":"plant"},{"key":"planter_pot_clay","name_zh":"赤陶花盆","category":"装饰品","tier":"A","room_hint":"阳台/花房","size_mm":{"w":270,"d":260,"h":220},"file":"models/planter_pot_clay.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":3080,"kb":173,"license":"CC0 1.0","credit":"Poly Haven","note":"托斯卡纳陶土","group":"plant"},{"key":"ceramic_vase_01","name_zh":"白陶花瓶","category":"装饰品","tier":"A","room_hint":"客厅/餐桌","size_mm":{"w":200,"d":200,"h":400},"file":"models/ceramic_vase_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":10296,"kb":302,"license":"CC0 1.0","credit":"Poly Haven","note":"插干枝","group":"plant"},{"key":"ceramic_vase_03","name_zh":"细颈陶瓶","category":"装饰品","tier":"A","room_hint":"玄关/卧室","size_mm":{"w":110,"d":110,"h":410},"file":"models/ceramic_vase_03.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":11136,"kb":390,"license":"CC0 1.0","credit":"Poly Haven","note":"插单枝","group":"plant"},{"key":"fern_02","name_zh":"蕨类绿植丛","category":"植物","tier":"A","room_hint":"庭院/花房","size_mm":{"w":1970,"d":1720,"h":430},"file":"models/fern_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":6232,"kb":248,"license":"CC0 1.0","credit":"Poly Haven","note":"大丛，室内可缩至0.3","group":"plant"},{"key":"anthurium_botany_01","name_zh":"红掌绿植丛","category":"植物","tier":"A","room_hint":"花房/庭院","size_mm":{"w":2800,"d":1800,"h":500},"file":"models/anthurium_botany_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":67152,"kb":1802,"license":"CC0 1.0","credit":"Poly Haven","note":"大丛，室内可缩至0.3","group":"plant"},{"key":"calathea_orbifolia_01","name_zh":"竹芋绿植丛","category":"植物","tier":"A","room_hint":"花房/庭院","size_mm":{"w":2490,"d":1190,"h":420},"file":"models/calathea_orbifolia_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":16688,"kb":499,"license":"CC0 1.0","credit":"Poly Haven","note":"大丛，室内可缩至0.4","group":"plant"},{"key":"hanging_picture_frame_01","name_zh":"挂画框","category":"墙饰","tier":"A","room_hint":"客厅/书房","size_mm":{"w":590,"d":20,"h":840},"file":"models/hanging_picture_frame_01.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":2586,"kb":175,"license":"CC0 1.0","credit":"Poly Haven","note":"挂墙，中心原点","group":"other"},{"key":"modern_ceiling_lamp_01","name_zh":"现代吊灯","category":"灯具","tier":"A","room_hint":"餐厅/起居","size_mm":{"w":430,"d":430,"h":950},"file":"models/modern_ceiling_lamp_01.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":5602,"kb":217,"license":"CC0 1.0","credit":"Poly Haven","note":"悬挂，中心原点","group":"other","subcategory":"吊灯"},{"key":"ceramic_pot","name_zh":"陶土大盆","category":"装饰品","tier":"A","room_hint":"花房/庭院","size_mm":{"w":660,"d":500,"h":370},"file":"models/ceramic_pot.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":3592,"kb":197,"license":"CC0 1.0","credit":"Poly Haven","note":"配绿植","group":"plant"},{"key":"planter_box_01","name_zh":"木质花箱","category":"装饰品","tier":"A","room_hint":"阳台/庭院","size_mm":{"w":910,"d":410,"h":420},"file":"models/planter_box_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8094,"kb":384,"license":"CC0 1.0","credit":"Poly Haven","note":"长条花箱","group":"plant"},{"key":"wooden_lantern_01","name_zh":"木质提灯","category":"灯具软装","tier":"A","room_hint":"花房/阳台","size_mm":{"w":220,"d":230,"h":530},"file":"models/wooden_lantern_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8321,"kb":464,"license":"CC0 1.0","credit":"Poly Haven","note":"托斯卡纳","group":"other"},{"key":"wall_clock","name_zh":"圆形挂钟","category":"墙饰","tier":"A","room_hint":"厨房/餐厅","size_mm":{"w":320,"d":50,"h":320},"file":"models/wall_clock.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":3658,"kb":245,"license":"CC0 1.0","credit":"Poly Haven","note":"挂墙，中心原点","group":"other"},{"key":"Sofa_01","name_zh":"米白亚麻双人沙发","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1570,"d":660,"h":800},"file":"models/Sofa_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":4101,"kb":204,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"sofa_03","name_zh":"浅褐亚麻三人沙发","category":"家具","tier":"A","room_hint":"","size_mm":{"w":2730,"d":930,"h":1120},"file":"models/sofa_03.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8004,"kb":371,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"throw_pillows_01","name_zh":"赤陶几何抱枕组","category":"家具/软装","tier":"A","room_hint":"","size_mm":{"w":1020,"d":630,"h":450},"file":"models/throw_pillows_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":6362,"kb":341,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"wicker_basket_01","name_zh":"深藤编收纳篮","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":380,"d":300,"h":120},"file":"models/wicker_basket_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":22276,"kb":749,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"wicker_basket_02","name_zh":"浅藤编带盖篮","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":370,"d":270,"h":220},"file":"models/wicker_basket_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":17850,"kb":604,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"WoodenTable_01","name_zh":"原木长凳","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1800,"d":660,"h":550},"file":"models/WoodenTable_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":952,"kb":170,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"WoodenTable_02","name_zh":"原木圆凳","category":"家具","tier":"A","room_hint":"","size_mm":{"w":300,"d":300,"h":420},"file":"models/WoodenTable_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":1514,"kb":171,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"small_wooden_table_01","name_zh":"原木小边柜","category":"家具","tier":"A","room_hint":"","size_mm":{"w":920,"d":440,"h":530},"file":"models/small_wooden_table_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":3410,"kb":162,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"folding_wooden_stool","name_zh":"折叠原木凳","category":"家具","tier":"A","room_hint":"","size_mm":{"w":530,"d":550,"h":440},"file":"models/folding_wooden_stool.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":6324,"kb":323,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"wooden_stool_01","name_zh":"原木高脚凳","category":"家具","tier":"A","room_hint":"","size_mm":{"w":430,"d":440,"h":440},"file":"models/wooden_stool_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":10946,"kb":425,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"wooden_stool_02","name_zh":"原木小矮凳","category":"家具","tier":"A","room_hint":"","size_mm":{"w":270,"d":180,"h":180},"file":"models/wooden_stool_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":11146,"kb":415,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"drawer_cabinet","name_zh":"原木抽屉立柜","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1140,"d":490,"h":1880},"file":"models/drawer_cabinet.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":26406,"kb":864,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"vintage_wooden_drawer_01","name_zh":"暖木五斗柜","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1720,"d":1010,"h":1090},"file":"models/vintage_wooden_drawer_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":5184,"kb":338,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"modern_coffee_table_02","name_zh":"藤编圆形茶几","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1200,"d":1200,"h":370},"file":"models/modern_coffee_table_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":13645,"kb":958,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"Shelf_01","name_zh":"白色开放书架","category":"家具","tier":"A","room_hint":"","size_mm":{"w":1000,"d":260,"h":2080},"file":"models/Shelf_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":182,"kb":134,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"potted_plant_01","name_zh":"赤陶盆绿植","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":590,"d":630,"h":1350},"file":"models/potted_plant_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":176226,"kb":5461,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"potted_plant_02","name_zh":"赤陶盆阔叶绿植","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":700,"d":660,"h":840},"file":"models/potted_plant_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":69806,"kb":1997,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"planter_box_03","name_zh":"原木花箱","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":910,"d":660,"h":860},"file":"models/planter_box_03.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":13112,"kb":560,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"ceramic_vase_02","name_zh":"白陶花瓶","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":220,"d":220,"h":310},"file":"models/ceramic_vase_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":11128,"kb":381,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"ceramic_vase_04","name_zh":"白陶双耳花瓶","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":180,"d":180,"h":340},"file":"models/ceramic_vase_04.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":9000,"kb":312,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"standing_picture_frame_01","name_zh":"黑白摆台画","category":"家具/软装","tier":"A","room_hint":"","size_mm":{"w":100,"d":200,"h":250},"file":"models/standing_picture_frame_01.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":1634,"kb":199,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"hanging_picture_frame_02","name_zh":"风景挂画","category":"家具/软装","tier":"A","room_hint":"","size_mm":{"w":750,"d":30,"h":500},"file":"models/hanging_picture_frame_02.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":3678,"kb":254,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"outdoor_table_chair_set_01","name_zh":"户外藤编桌椅组","category":"家具","tier":"A","room_hint":"","size_mm":{"w":780,"d":1830,"h":860},"file":"models/outdoor_table_chair_set_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":9828,"kb":641,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"other"},{"key":"brass_vase_01","name_zh":"黄铜细颈花瓶","category":"装饰品","tier":"A","room_hint":"","size_mm":{"w":230,"d":230,"h":690},"file":"models/brass_vase_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":21440,"kb":563,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"plant"},{"key":"pachira_aquatica_01_a","name_zh":"发财树·小株","category":"植物","tier":"A","room_hint":"客厅/书房角落","size_mm":{"w":740,"d":650,"h":1300},"file":"models/pachira_aquatica_01_a.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":23167,"kb":785,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"large_plant"},{"key":"pachira_aquatica_01_b","name_zh":"发财树·矮株","category":"植物","tier":"A","room_hint":"茶几旁/玄关","size_mm":{"w":500,"d":610,"h":740},"file":"models/pachira_aquatica_01_b.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":5091,"kb":350,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"large_plant"},{"key":"pachira_aquatica_01_c","name_zh":"发财树·中株","category":"植物","tier":"A","room_hint":"客厅/起居室","size_mm":{"w":980,"d":920,"h":1150},"file":"models/pachira_aquatica_01_c.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":20551,"kb":759,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"large_plant"},{"key":"pachira_aquatica_01_d","name_zh":"发财树·高株","category":"植物","tier":"A","room_hint":"挑高客厅/花房","size_mm":{"w":1050,"d":1000,"h":1900},"file":"models/pachira_aquatica_01_d.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":28105,"kb":958,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"large_plant"},{"key":"shrub_02_a","name_zh":"庭院灌木·A","category":"植物","tier":"A","room_hint":"庭院/露台","size_mm":{"w":1640,"d":1830,"h":2160},"file":"models/shrub_02_a.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7590,"kb":296,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"garden_plant"},{"key":"shrub_02_b","name_zh":"庭院灌木·B","category":"植物","tier":"A","room_hint":"庭院/露台","size_mm":{"w":2060,"d":1820,"h":1950},"file":"models/shrub_02_b.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":5242,"kb":235,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"garden_plant"},{"key":"shrub_02_c","name_zh":"庭院灌木·大株","category":"植物","tier":"A","room_hint":"庭院角隅","size_mm":{"w":2480,"d":2540,"h":2380},"file":"models/shrub_02_c.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":9234,"kb":344,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"garden_plant"},{"key":"shrub_02_d","name_zh":"庭院灌木·D","category":"植物","tier":"A","room_hint":"庭院/露台","size_mm":{"w":1610,"d":1820,"h":1950},"file":"models/shrub_02_d.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":5188,"kb":232,"license":"CC0 1.0","credit":"Poly Haven","note":"由 4 株集合拆出的单株，已居中落地","group":"garden_plant"},{"key":"quiver_tree_01","name_zh":"芦荟树·高株","category":"植物","tier":"A","room_hint":"花房/庭院","size_mm":{"w":1180,"d":970,"h":2720},"file":"models/quiver_tree_01.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":150124,"kb":4578,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"large_plant"},{"key":"quiver_tree_02","name_zh":"芦荟树·中株","category":"植物","tier":"A","room_hint":"露台/庭院","size_mm":{"w":870,"d":880,"h":1470},"file":"models/quiver_tree_02.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":82074,"kb":2188,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"large_plant"},{"key":"wild_rooibos_bush","name_zh":"南非灌木丛","category":"植物","tier":"B","room_hint":"庭院边界","size_mm":{"w":2280,"d":840,"h":540},"file":"models/wild_rooibos_bush.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":27519,"kb":1351,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"garden_plant"},{"key":"shrub_03","name_zh":"低矮草丛","category":"植物","tier":"B","room_hint":"花池/花箱","size_mm":{"w":1370,"d":150,"h":400},"file":"models/shrub_03.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8287,"kb":348,"license":"CC0 1.0","credit":"Poly Haven","note":"","group":"garden_plant"},{"key":"mint_smart_toilet_concept","name_zh":"智能马桶（示意自制）","category":"卫浴洁具","tier":"A","room_hint":"5处卫生间","size_mm":{"w":410,"d":680,"h":720},"file":"models/mint_smart_toilet_concept.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":1984,"kb":49,"license":"CC0 1.0","credit":"自制示意","note":"按常见成品外形自制示意，非实拍扫描；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_white-porcelain-toilet","name_zh":"连体陶瓷马桶","category":"卫浴洁具","tier":"A","room_hint":"5处卫生间","size_mm":{"w":400,"d":700,"h":750},"file":"models/mint_white-porcelain-toilet.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7550,"kb":660,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 真实洁具；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_wall-mounted-toilet","name_zh":"壁挂马桶","category":"卫浴洁具","tier":"A","room_hint":"主卧套卫/公卫","size_mm":{"w":370,"d":560,"h":420},"file":"models/mint_wall-mounted-toilet.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7700,"kb":591,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 真实洁具；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_pedestal-bathroom-sink","name_zh":"立柱式洗手盆","category":"卫浴洁具","tier":"A","room_hint":"左栋2F外置洗手盆","size_mm":{"w":560,"d":450,"h":830},"file":"models/mint_pedestal-bathroom-sink.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7468,"kb":674,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_stone-vessel-sink-bowl","name_zh":"石质台上盆","category":"卫浴洁具","tier":"A","room_hint":"主卫/公卫台面","size_mm":{"w":480,"d":380,"h":150},"file":"models/mint_stone-vessel-sink-bowl.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7694,"kb":742,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0，当下流行款；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_wooden-bathroom-vanity","name_zh":"原木浴室柜+台盆","category":"家具","tier":"A","room_hint":"2F-R04/主卫","size_mm":{"w":800,"d":500,"h":820},"file":"models/mint_wooden-bathroom-vanity.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7664,"kb":1117,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0，自然风；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_bathroom-sink","name_zh":"台盆浴室柜组合","category":"家具","tier":"A","room_hint":"公卫/主卫","size_mm":{"w":600,"d":460,"h":820},"file":"models/mint_bathroom-sink.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7468,"kb":674,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_glass-shower-cabin","name_zh":"玻璃淋浴隔断房","category":"卫浴洁具","tier":"A","room_hint":"5处卫生间","size_mm":{"w":900,"d":900,"h":2000},"file":"models/mint_glass-shower-cabin.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7820,"kb":598,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0，含玻璃与型材；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_rain-shower-head","name_zh":"顶喷花洒","category":"卫浴洁具","tier":"A","room_hint":"淋浴区","size_mm":{"w":250,"d":250,"h":220},"file":"models/mint_rain-shower-head.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":7788,"kb":1122,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_chrome-bathroom-faucet","name_zh":"洗手盆龙头","category":"卫浴洁具","tier":"A","room_hint":"洗手台","size_mm":{"w":160,"d":180,"h":250},"file":"models/mint_chrome-bathroom-faucet.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":7746,"kb":780,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_heated-towel-radiator","name_zh":"电热毛巾架","category":"卫浴洁具","tier":"A","room_hint":"卫生间墙面","size_mm":{"w":500,"d":100,"h":1000},"file":"models/mint_heated-towel-radiator.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":7812,"kb":1370,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_full-length-floor-mirror","name_zh":"全身落地镜","category":"卫浴/卧室","tier":"A","room_hint":"衣帽间/卫生间外","size_mm":{"w":500,"d":40,"h":1700},"file":"models/mint_full-length-floor-mirror.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7578,"kb":939,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_modern-freestanding-bathtub","name_zh":"独立式浴缸","category":"卫浴洁具","tier":"B","room_hint":"主卧套卫（如有位）","size_mm":{"w":1600,"d":750,"h":580},"file":"models/mint_modern-freestanding-bathtub.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7528,"kb":660,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bath_fixture"},{"key":"mint_wooden-platform-bed","name_zh":"原木平台床","category":"家具","tier":"A","room_hint":"夫妻主卧/女性卧室","size_mm":{"w":1926,"d":1912,"h":877},"file":"models/mint_wooden-platform-bed.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7374,"kb":801,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 真实床；原始导出统一归一化，须按 size_mm 声明尺寸缩放；尺寸按GLB实际包围盒校正，避免床具导入后被错误缩小","group":"bed"},{"key":"mint_upholstered-queen-bed","name_zh":"软包双人床","category":"家具","tier":"A","room_hint":"夫妻主卧","size_mm":{"w":1891,"d":1917,"h":1325},"file":"models/mint_upholstered-queen-bed.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7768,"kb":987,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 真实床；原始导出统一归一化，须按 size_mm 声明尺寸缩放；尺寸按GLB实际包围盒校正，避免床具导入后被错误缩小","group":"bed"},{"key":"mint_king-size-bed","name_zh":"大双人床","category":"家具","tier":"A","room_hint":"夫妻主卧","size_mm":{"w":1820,"d":1898,"h":1162},"file":"models/mint_king-size-bed.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7428,"kb":1022,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 真实床；原始导出统一归一化，须按 size_mm 声明尺寸缩放；尺寸按GLB实际包围盒校正，避免床具导入后被错误缩小","group":"bed"},{"key":"mint_wooden-daybed","name_zh":"木制日床/沙发床","category":"家具","tier":"B","room_hint":"起居室/客房","size_mm":{"w":1900,"d":800,"h":750},"file":"models/mint_wooden-daybed.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7738,"kb":1457,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bed"},{"key":"mint_mattress","name_zh":"床垫","category":"家具","tier":"A","room_hint":"搭配床架","size_mm":{"w":1800,"d":2000,"h":220},"file":"models/mint_mattress.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7492,"kb":1217,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bed"},{"key":"mint_wooden-baby-crib","name_zh":"婴儿床","category":"家具","tier":"B","room_hint":"儿童房（备选）","size_mm":{"w":1200,"d":650,"h":900},"file":"models/mint_wooden-baby-crib.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7854,"kb":727,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"bed"},{"key":"mint_flowering-hydrangea-shrub","name_zh":"绣球花灌木（近似中华木绣球）","category":"植物","tier":"A","room_hint":"庭院/花房","size_mm":{"w":1200,"d":1200,"h":1500},"file":"models/mint_flowering-hydrangea-shrub.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8866,"kb":2134,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"近似替代，非精确中华木绣球品种；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_blue-hydrangea-flower","name_zh":"蓝绣球花（近似蓝雪花色调）","category":"植物","tier":"A","room_hint":"庭院/花房","size_mm":{"w":500,"d":500,"h":700},"file":"models/mint_blue-hydrangea-flower.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7476,"kb":1265,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"近似替代，非精确蓝雪花品种；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_potted-pink-hydrangea","name_zh":"盆栽绣球","category":"植物","tier":"A","room_hint":"露台/花房","size_mm":{"w":500,"d":500,"h":700},"file":"models/mint_potted-pink-hydrangea.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7864,"kb":1364,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_climbing-ivy-vine","name_zh":"常春藤爬藤","category":"植物","tier":"A","room_hint":"庭院墙/花房架","size_mm":{"w":800,"d":300,"h":1800},"file":"models/mint_climbing-ivy-vine.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":10326,"kb":2132,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 爬藤；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_wisteria-tree","name_zh":"紫藤爬藤","category":"植物","tier":"A","room_hint":"庭院廊架/门头","size_mm":{"w":1500,"d":1200,"h":2500},"file":"models/mint_wisteria-tree.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7532,"kb":2806,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 爬藤；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_magenta-bougainvillea-plant","name_zh":"三角梅（叶子花）","category":"植物","tier":"A","room_hint":"庭院墙/阳台","size_mm":{"w":1200,"d":1200,"h":2000},"file":"models/mint_magenta-bougainvillea-plant.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":11984,"kb":2859,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"地中海经典爬藤；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_potted-mint-plant","name_zh":"盆栽薄荷（香草）","category":"植物","tier":"A","room_hint":"西厨/阳台","size_mm":{"w":300,"d":300,"h":400},"file":"models/mint_potted-mint-plant.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":9942,"kb":2155,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 香草；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_lemongrass-plant","name_zh":"香茅（香草）","category":"植物","tier":"A","room_hint":"庭院/露台","size_mm":{"w":500,"d":500,"h":900},"file":"models/mint_lemongrass-plant.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8974,"kb":1870,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0 香草；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_italian-cypress-tree","name_zh":"意大利柏","category":"植物","tier":"A","room_hint":"庭院/入口","size_mm":{"w":900,"d":900,"h":3500},"file":"models/mint_italian-cypress-tree.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8942,"kb":2117,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"托斯卡纳标志树；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_olive-tree","name_zh":"橄榄树","category":"植物","tier":"A","room_hint":"庭院/花房","size_mm":{"w":1800,"d":1800,"h":2800},"file":"models/mint_olive-tree.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8560,"kb":2955,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"地中海标志树；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_pampas-grass-plant","name_zh":"蒲苇","category":"植物","tier":"A","room_hint":"庭院边界","size_mm":{"w":1000,"d":1000,"h":1800},"file":"models/mint_pampas-grass-plant.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":8220,"kb":1938,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"地中海常见观赏草；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_boxwood-hedge-section","name_zh":"黄杨绿篱","category":"植物","tier":"A","room_hint":"庭院边界","size_mm":{"w":1200,"d":500,"h":900},"file":"models/mint_boxwood-hedge-section.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","tris":7772,"kb":2258,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"地中海规整绿篱；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"mint_hanging-basket-plant","name_zh":"垂吊花篮","category":"植物","tier":"A","room_hint":"花房/阳台","size_mm":{"w":400,"d":400,"h":600},"file":"models/mint_hanging-basket-plant.glb","thumb":"icons/asset-placeholder.png","pivot":"center","tris":10018,"kb":1892,"license":"CC0 1.0","credit":"Mint (mint.gg)","note":"Mint CC0；原始导出统一归一化，须按 size_mm 声明尺寸缩放","group":"plant_mediterranean"},{"key":"kitchen.fridge_french_door_steel","name_zh":"冰箱 · 法式对开门（不锈钢）","category":"家电","tier":"A","room_hint":"","size_mm":{"w":901,"d":792,"h":1921},"file":"models/kitchen.fridge_french_door_steel.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC0 1.0","credit":"mint.gg（CC0 1.0）","note":"CC0 免费模型，非品牌官方；法式对开门不锈钢"},{"key":"kitchen.fridge_top_freezer_white","name_zh":"冰箱 · 上冷冻双门（白色）","category":"家电","tier":"A","room_hint":"","size_mm":{"w":846,"d":896,"h":1911},"file":"models/kitchen.fridge_top_freezer_white.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC0 1.0","credit":"mint.gg（CC0 1.0）","note":"CC0 免费模型，非品牌官方；经典上冷冻双门"},{"key":"kitchen.fridge_retro_cream","name_zh":"冰箱 · 复古单门（奶油黄）","category":"家电","tier":"A","room_hint":"","size_mm":{"w":600,"d":610,"h":1500},"file":"models/kitchen.fridge_retro_cream.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC0 1.0","credit":"grab3d.com（CC0 1.0）","note":"CC0 免费模型，非品牌官方；复古奶油黄，双门可开"},{"key":"plant.rose_climbing_trellis","name_zh":"藤本月季·红花爬藤花架","category":"植物","tier":"A","room_hint":"藤本月季","size_mm":{"w":2226,"d":1170,"h":1820},"file":"models/plant.rose_climbing_trellis.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC-BY 4.0","credit":"Zacxophone · Sketchfab","note":"实拍扫描藤本月季爬藤花架（红花+木格栅）· 原 50 万面 → 减面 6 万面 · 来源 Sketchfab","tris":60000,"source_url":"https://sketchfab.com/3d-models/996ddcfb900d4e379f95d3e86c822c5e","author":"Zacxophone · Sketchfab","sub":"藤本月季"},{"key":"plant.rose_bush_dark_red","name_zh":"月季花丛·深红","category":"植物","tier":"A","room_hint":"月季花丛","size_mm":{"w":760,"d":753,"h":1050},"file":"models/plant.rose_bush_dark_red.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC-BY 4.0","credit":"RosticOstafi · Sketchfab","note":"景观用月季丛（1.9 万面，alpha 叶片面片）· 已提亮 albedo · 来源 Sketchfab","tris":19345,"source_url":"https://sketchfab.com/3d-models/3f97dc47b0fd4b1382f169d2f1d3b309","author":"RosticOstafi · Sketchfab","sub":"月季花丛"},{"key":"plant.clematis_sweet_autumn_white","name_zh":"铁线莲·白花（圆锥铁线莲）","category":"植物","tier":"A","room_hint":"铁线莲","size_mm":{"w":1348,"d":732,"h":1150},"file":"models/plant.clematis_sweet_autumn_white.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC0 1.0","credit":"ffish.asia / floraZia.com · Sketchfab","note":"植物标本实拍扫描 Clematis terniflora（福冈）· 原 51 万面 → 减面 6 万面 · 来源 Sketchfab","tris":59998,"source_url":"https://sketchfab.com/3d-models/f1a1632b24744d3488174d1263d787bb","author":"ffish.asia / floraZia.com · Sketchfab","sub":"铁线莲"},{"key":"plant.clematis_purple_bush","name_zh":"铁线莲·紫花攀藤花境","category":"植物","tier":"A","room_hint":"铁线莲","size_mm":{"w":1584,"d":1727,"h":2150},"file":"models/plant.clematis_purple_bush.glb","thumb":"icons/asset-placeholder.png","pivot":"bottom","license":"CC-BY 4.0","credit":"jdipierro · Sketchfab","note":"实景扫描紫花铁线莲爬路灯柱+花坛小景 · 原 44 万面 → 减面 6 万面 · 来源 Sketchfab","tris":60000,"source_url":"https://sketchfab.com/3d-models/4963671e57b741afa71fca7c0a31fbaf","author":"jdipierro · Sketchfab","sub":"铁线莲"}],"wall_textures":[{"key":"white_stucco","name_zh":"白灰泥（水包砂近似）","use":"外墙/山茶白近似","tint_screen_hex":"#F1ECDF","maps":{"diff":"textures/white_stucco_diff.jpg","nor":"textures/white_stucco_nor.jpg","arm":"textures/white_stucco_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"白底颗粒法线，运行时乘目标色","group":"wall"},{"key":"white_stucco_02","name_zh":"白灰泥 02","use":"外墙/阳台","tint_screen_hex":"#F1ECDF","maps":{"diff":"textures/white_stucco_02_diff.jpg","nor":"textures/white_stucco_02_nor.jpg","arm":"textures/white_stucco_02_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"细颗粒，水包砂质感","group":"wall"},{"key":"clay_plaster","name_zh":"黏土抹灰","use":"左栋托斯卡纳墙面","tint_screen_hex":"#EFE6D4","maps":{"diff":"textures/clay_plaster_diff.jpg","nor":"textures/clay_plaster_nor.jpg","arm":"textures/clay_plaster_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"暖白石灰泥质感","group":"wall"},{"key":"painted_plaster_wall","name_zh":"涂刷灰泥","use":"室内墙面质感层","tint_screen_hex":"#EFE6D4","maps":{"diff":"textures/painted_plaster_wall_diff.jpg","nor":"textures/painted_plaster_wall_nor.jpg","arm":"textures/painted_plaster_wall_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"滚涂微起伏","group":"wall"},{"key":"beige_wall_001","name_zh":"米白墙面","use":"右栋意式自然墙面","tint_screen_hex":"#F3EEE3","maps":{"diff":"textures/beige_wall_001_diff.jpg","nor":"textures/beige_wall_001_nor.jpg","arm":"textures/beige_wall_001_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"奶油白近似","group":"wall"},{"key":"plastered_wall_02","name_zh":"抹灰墙面","use":"通用室内墙面","tint_screen_hex":"#F3EEE3","maps":{"diff":"textures/plastered_wall_02_diff.jpg","nor":"textures/plastered_wall_02_nor.jpg","arm":"textures/plastered_wall_02_arm.jpg"},"license":"CC0","credit":"Poly Haven (polyhaven.com)","note":"中性灰泥底","group":"wall"},{"key":"decor_limestone_tiles_139","name_zh":"莱姆石瓷砖·米白","use":"厨卫/阳台/庭院地面","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_139_diff.jpg","nor":"textures/limestone_tiles_139_nor.jpg","arm":"textures/limestone_tiles_139_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Tiles139","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_limestone_tiles_142","name_zh":"莱姆石瓷砖·浅暖灰","use":"厨卫/门厅/庭院","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_142_diff.jpg","nor":"textures/limestone_tiles_142_nor.jpg","arm":"textures/limestone_tiles_142_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Tiles142","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_limestone_tiles_143","name_zh":"莱姆石瓷砖·米黄粗面","use":"庭院/露台/外墙","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_143_diff.jpg","nor":"textures/limestone_tiles_143_nor.jpg","arm":"textures/limestone_tiles_143_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Tiles143","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_travertine_001","name_zh":"洞石·浅米","use":"意式自然风墙面/台面","tint_screen_hex":"","maps":{"diff":"textures/travertine_001_diff.jpg","nor":"textures/travertine_001_nor.jpg","arm":"textures/travertine_001_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Travertine001","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_travertine_005","name_zh":"洞石·暖棕","use":"托斯卡纳墙面/地面","tint_screen_hex":"","maps":{"diff":"textures/travertine_005_diff.jpg","nor":"textures/travertine_005_nor.jpg","arm":"textures/travertine_005_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Travertine005","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_woodfloor_051","name_zh":"木纹地板·浅橡","use":"木纹砖近似/室内地面","tint_screen_hex":"","maps":{"diff":"textures/woodfloor_051_diff.jpg","nor":"textures/woodfloor_051_nor.jpg","arm":"textures/woodfloor_051_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:WoodFloor051","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_woodfloor_064","name_zh":"木纹地板·原木","use":"木纹砖近似/右栋地面","tint_screen_hex":"","maps":{"diff":"textures/woodfloor_064_diff.jpg","nor":"textures/woodfloor_064_nor.jpg","arm":"textures/woodfloor_064_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:WoodFloor064","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_plaster_001","name_zh":"灰泥墙面·细腻白","use":"山茶白外墙/室内墙面","tint_screen_hex":"","maps":{"diff":"textures/plaster_001_diff.jpg","nor":"textures/plaster_001_nor.jpg","arm":"textures/plaster_001_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Plaster001","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_painted_plaster_017","name_zh":"涂刷灰泥·暖白","use":"左栋托斯卡纳墙面","tint_screen_hex":"","maps":{"diff":"textures/painted_plaster_017_diff.jpg","nor":"textures/painted_plaster_017_nor.jpg","arm":"textures/painted_plaster_017_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:PaintedPlaster017","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_terrazzo_tiles_040","name_zh":"水磨石瓷砖","use":"阳台/门厅/厨卫","tint_screen_hex":"","maps":{"diff":"textures/terrazzo_tiles_040_diff.jpg","nor":"textures/terrazzo_tiles_040_nor.jpg","arm":"textures/terrazzo_tiles_040_arm.jpg"},"license":"CC0 1.0","credit":"ambientcg:Tiles040","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_oak_veneer_01","name_zh":"浅橡木纹","use":"木纹砖/柜体/地板近似","tint_screen_hex":"","maps":{"diff":"textures/oak_veneer_01_diff.jpg","nor":"textures/oak_veneer_01_nor.jpg","arm":"textures/oak_veneer_01_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:oak_veneer_01","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_black_walnut_veneer_02","name_zh":"莫奈胡桃近似","use":"左栋木纹砖/胡桃柜体","tint_screen_hex":"","maps":{"diff":"textures/black_walnut_veneer_02_diff.jpg","nor":"textures/black_walnut_veneer_02_nor.jpg","arm":"textures/black_walnut_veneer_02_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:black_walnut_veneer_02","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_natural_walnut_veneer","name_zh":"自然胡桃木纹","use":"左栋胡桃/家具饰面","tint_screen_hex":"","maps":{"diff":"textures/natural_walnut_veneer_diff.jpg","nor":"textures/natural_walnut_veneer_nor.jpg","arm":"textures/natural_walnut_veneer_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:natural_walnut_veneer","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_marble_tiles","name_zh":"大理石瓷砖","use":"厨卫/洗手台墙面","tint_screen_hex":"","maps":{"diff":"textures/marble_tiles_diff.jpg","nor":"textures/marble_tiles_nor.jpg","arm":"textures/marble_tiles_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:marble_tiles","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_floor_tiles_06","name_zh":"石纹地砖","use":"厨卫/天井/阳台","tint_screen_hex":"","maps":{"diff":"textures/floor_tiles_06_diff.jpg","nor":"textures/floor_tiles_06_nor.jpg","arm":"textures/floor_tiles_06_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:floor_tiles_06","note":"实拍 PBR 512px","group":"floor"},{"key":"decor_white_stucco_02","name_zh":"白灰泥 02","use":"外墙水包砂近似","tint_screen_hex":"","maps":{"diff":"textures/white_stucco_02_diff.jpg","nor":"textures/white_stucco_02_nor.jpg","arm":"textures/white_stucco_02_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:white_stucco_02","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_clay_plaster","name_zh":"黏土抹灰","use":"托斯卡纳墙面","tint_screen_hex":"","maps":{"diff":"textures/clay_plaster_diff.jpg","nor":"textures/clay_plaster_nor.jpg","arm":"textures/clay_plaster_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:clay_plaster","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_painted_plaster_wall","name_zh":"涂刷墙面","use":"意式自然风墙面","tint_screen_hex":"","maps":{"diff":"textures/painted_plaster_wall_diff.jpg","nor":"textures/painted_plaster_wall_nor.jpg","arm":"textures/painted_plaster_wall_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:painted_plaster_wall","note":"实拍 PBR 512px","group":"wall"},{"key":"decor_plastered_wall_02","name_zh":"抹灰墙面","use":"通用室内墙面","tint_screen_hex":"","maps":{"diff":"textures/plastered_wall_02_diff.jpg","nor":"textures/plastered_wall_02_nor.jpg","arm":"textures/plastered_wall_02_arm.jpg"},"license":"CC0 1.0","credit":"polyhaven:plastered_wall_02","note":"实拍 PBR 512px","group":"wall"},{"key":"decor.kinto.wood_tile_600x1200","name_zh":"金意陶风格 · 木纹砖 600×1200","use":"客餐厅/卧室地面","tint_screen_hex":"","maps":{"diff":"textures/kinto_wood_tile_600x1200_diff.jpg","nor":"textures/kinto_wood_tile_600x1200_nor.jpg","arm":"textures/kinto_wood_tile_600x1200_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · wood_floor_deck","spec":"600×1200mm","note":"品牌风格参考纹理，非官方产品图；长条木纹砖铺贴近似","group":"floor"},{"key":"decor.limestone.300x600_cream","name_zh":"莱姆石瓷砖 · 米白 300×600","use":"厨卫/阳台/庭院","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_139_diff.jpg","nor":"textures/limestone_tiles_139_nor.jpg","arm":"textures/limestone_tiles_139_arm.jpg"},"license":"CC0 1.0","credit":"ambientCG · Tiles139","spec":"300×600mm","note":"实拍 PBR；莱姆石规格化条目","group":"floor"},{"key":"decor.limestone.300x600_warmgrey","name_zh":"莱姆石瓷砖 · 浅暖灰 300×600","use":"厨卫/门厅/庭院","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_142_diff.jpg","nor":"textures/limestone_tiles_142_nor.jpg","arm":"textures/limestone_tiles_142_arm.jpg"},"license":"CC0 1.0","credit":"ambientCG · Tiles142","spec":"300×600mm","note":"实拍 PBR；莱姆石规格化条目","group":"floor"},{"key":"decor.limestone.300x600_honed","name_zh":"莱姆石瓷砖 · 米黄粗面 300×600","use":"庭院/露台/外墙","tint_screen_hex":"","maps":{"diff":"textures/limestone_tiles_143_diff.jpg","nor":"textures/limestone_tiles_143_nor.jpg","arm":"textures/limestone_tiles_143_arm.jpg"},"license":"CC0 1.0","credit":"ambientCG · Tiles143","spec":"300×600mm","note":"实拍 PBR；莱姆石规格化条目","group":"floor"},{"key":"decor.beam.oak_aged","name_zh":"木梁 · 老橡木","use":"坡屋顶木梁/屋架/横梁","tint_screen_hex":"","maps":{"diff":"textures/beam_oak_aged_diff.jpg","nor":"textures/beam_oak_aged_nor.jpg","arm":"textures/beam_oak_aged_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · beam_wall_01","spec":"","note":"木梁 PBR，配合 GLB 木梁构件使用","group":"trim"},{"key":"decor.lamp.brass","name_zh":"吊灯 · 黄铜/哑光金属","use":"吊灯灯体/灯具五金","tint_screen_hex":"","maps":{"diff":"textures/lamp_brass_diff.jpg","nor":"textures/lamp_brass_nor.jpg","arm":"textures/lamp_brass_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · metal_plate","spec":"","note":"吊灯金属 PBR，配合 GLB 吊灯构件使用","group":"trim"},{"key":"decor.lamp.linen_shade","name_zh":"吊灯 · 亚麻灯罩","use":"吊灯灯罩/布艺灯饰","tint_screen_hex":"","maps":{"diff":"textures/lamp_linen_shade_diff.jpg","nor":"textures/lamp_linen_shade_nor.jpg","arm":"textures/lamp_linen_shade_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · rough_linen","spec":"","note":"吊灯布罩 PBR","group":"trim"},{"key":"decor.counter.quartz","name_zh":"橱柜台面 · 石英石/岩板","use":"橱柜台面/岛台/洗手台","tint_screen_hex":"","maps":{"diff":"textures/counter_quartz_diff.jpg","nor":"textures/counter_quartz_nor.jpg","arm":"textures/counter_quartz_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · marble_01","spec":"","note":"台面 PBR，配合 GLB 台面构件使用","group":"trim"},{"key":"decor.cabinet.walnut","name_zh":"橱柜门板 · 胡桃木纹","use":"橱柜/柜体饰面","tint_screen_hex":"","maps":{"diff":"textures/cabinet_walnut_diff.jpg","nor":"textures/cabinet_walnut_nor.jpg","arm":"textures/cabinet_walnut_arm.jpg"},"license":"CC0 1.0","credit":"Poly Haven · black_walnut_veneer_01","spec":"","note":"橱柜 PBR，配合 GLB 橱柜构件使用","group":"trim"}],"generated":"2026-12-28","pivot":"bottom=底面中心落地；center=挂墙/吊挂件中心"};
 for(const m of (cc0Manifest.models||[])){
if((m.source==='garden-plants'||m.credit==='IKEA'||m.license.startsWith('CC0')||m.license.startsWith('CC-BY')))cc0Meta.set(m.key,m);
  }
  for(const t of (cc0Manifest.wall_textures||[])){
if(t.license.startsWith('CC0'))cc0WallMeta.set(t.key,t);
  }
  // 统一资产 UI 分类，优先使用名称和型号语义，避免宜家英文类别把沙发归到植物或其他。
  for(const m of cc0Meta.values()){
   const text=[m.key,m.name_zh,m.category,m.type,m.series,m.room_hint].filter(Boolean).join(' ');
   if(/吊灯|吸顶灯|pendant|ceiling lamp/i.test(text)){m.category='灯具';m.subcategory='吊灯';}
   else if(/落地灯|台灯|floor lamp|table lamp|desk lamp/i.test(text)){m.category='灯具';m.subcategory=/台灯|table lamp|desk lamp/i.test(text)?'台灯':'落地灯';}
   else if(/冰箱|洗衣机|电视|空调|烤箱|咖啡机|家电/i.test(text)){m.category='家电';}
   else if(/花瓶|花器|摆件|装饰|收纳篮|wicker basket|vase|decor/i.test(text)){m.category='装饰品';}
   else if(/植物|盆栽|绿植|花卉|绣球|蕨类|橄榄|月季|灌木|plant|flower|shrub|tree/i.test(text)){m.category='植物';}
   else if(/沙发|扶手椅|餐椅|椅|凳|床|衣柜|柜|书架|桌|茶几|边几|衣架|sofa|chair|bed|wardrobe|cabinet|bookcase|table|desk|shelf/i.test(text)){m.category='家具';}
  }
  return cc0Manifest;
 })().catch(err=>{cc0ManifestPromise=null;throw err});
 return cc0ManifestPromise;
}
async function initCC0Pack(){
 if(cc0InitPromise)return cc0InitPromise;
 cc0InitPromise=(async()=>{
  await initCC0Manifest();
  try{
cc0Three=window.THREE;cc0Loader=new window.THREE.GLTFLoader();




  }catch(loaderError){
   console.warn('[CC0 GLTFLoader不可用，将使用体块回退]',loaderError);
  }
  return cc0Meta;
 })();
 return cc0InitPromise;
}
async function hsLoadDetailScene(file,key){if(window.HS_VIEW_DETAIL?.isMobile()&&window.HS_MOBILE_MODEL_CACHE){const signal=window.HS_VIEW_DETAIL.signal(key),result=await HS_MOBILE_MODEL_CACHE.get(file,PACK_FILES[file],signal,key,window.HS_VIEW_DETAIL.manual(key));let scene;try{if(signal?.aborted||!window.HS_VIEW_DETAIL.canLoad(key))throw new DOMException("detail request cancelled","AbortError");scene=await new Promise((ok,bad)=>new THREE.GLTFLoader().parse(result.bytes,new URL(".",location.href).href,ok,bad));if(signal?.aborted||!window.HS_VIEW_DETAIL.canLoad(key)){hsDisposeDetailScene(scene);throw new DOMException("detail request cancelled","AbortError");}void HS_MOBILE_MODEL_CACHE.commit(result,signal);return scene;}catch(e){if(!signal?.aborted)void HS_MOBILE_MODEL_CACHE.invalidate(result);throw e}}try{await ensurePacked(file);if(!window.HS_VIEW_DETAIL?.canLoad(key))throw Error("detail request cancelled");return await new THREE.GLTFLoader().loadAsync(resource(file));}finally{if(PACK_FILES[file]&&/.glb$/i.test(file)){delete packed[file];packChunkPending.delete(PACK_FILES[file]);}}}
 function hsDisposeDetailScene(gltf){const geometries=new Set(),materials=new Set(),textures=new Set();gltf.scene?.traverse(node=>{if(node.geometry)geometries.add(node.geometry);for(const m of Array.isArray(node.material)?node.material:[node.material])if(m)materials.add(m);});for(const g of geometries)g.dispose?.();for(const m of materials){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose?.();}const images=new Set();for(const tex of textures){if(tex.image)images.add(tex.image);tex.dispose?.();}for(const img of images)img.close?.();}
 function hsPruneDetailTextures(){const kept=new Set();for(const data of cc0Runtime.values())for(const part of data.parts||[])if(part.map)kept.add(part.map);for(const [img,tex] of [...assetTextures])if(!kept.has(tex)){gl.deleteTexture(tex);assetTextures.delete(img);}}
 async function loadCC0Geometry(key){
 if(!window.HS_VIEW_DETAIL?.canLoad(key))throw Error("精细模型仅由漫游加载队列请求");
 if(cc0Runtime.has(key))return cc0Runtime.get(key);
 if(cc0Pending.has(key))return cc0Pending.get(key);
 const task=(async()=>{let detailScene=null;const parts=[],allocated=[];try{
  await initCC0Pack();
  const meta=cc0Meta.get(key);if(!meta)throw new Error('清单中不存在：'+key);if(!cc0Loader)throw new Error('GLTFLoader未初始化');
if(!window.HS_VIEW_DETAIL?.canLoad(key))throw Error("漫游空间已切换");
const gltf=await hsLoadDetailScene(meta.file,key);detailScene=gltf;
  const THREE=cc0Three,scene=gltf.scene;
  if(meta.zUp){scene.rotation.x=-Math.PI/2;}
  scene.updateMatrixWorld(true);
if(key==='mint_stone-vessel-sink-bowl'&&!scene.userData.fitted){const s=new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());scene.scale.multiply(new THREE.Vector3(.48/s.x,.15/s.y,.38/s.z));scene.userData.fitted=true;scene.updateMatrixWorld(true)}  if(['mint_wooden-bathroom-vanity','mint_bathroom-sink'].includes(key)&&!scene.userData.fitted){
 const bounds=new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3())
 const spec=meta.size_mm
 const factor=Math.min(spec.w/bounds.x,spec.d/bounds.z,spec.h/bounds.y)
 scene.scale.x*=spec.w/bounds.x/factor
 scene.userData.fitted=true
 scene.updateMatrixWorld(true)
 }
 const box=new THREE.Box3().setFromObject(scene),raw=box.getSize(new THREE.Vector3());
  if(!Number.isFinite(raw.x)||raw.x<=0||raw.y<=0||raw.z<=0)throw new Error('GLB包围盒无效：'+key);
  const target=new THREE.Vector3(meta.size_mm.w/1000,meta.size_mm.h/1000,meta.size_mm.d/1000);
  // 统一比例缩放，按声明尺寸的包络框等比适配，绝不分别拉伸XYZ。
  const scale=Math.min(target.x/raw.x,target.y/raw.y,target.z/raw.z);
  const center=box.getCenter(new THREE.Vector3());
  const origin=meta.pivot==='bottom'?new THREE.Vector3(center.x,box.min.y,center.z):center.clone();
  const vertices=[],faces=[];let colorSum=[0,0,0],colorN=0;
  scene.traverse(node=>{
   if(!node.isMesh||!node.geometry?.attributes?.position)return;
   const geo=node.geometry,pos=geo.attributes.position,idx=geo.index,total=idx?idx.count:pos.count;
   const mats=Array.isArray(node.material)?node.material:[node.material];
   for(const mat of mats){if(mat?.color){colorSum[0]+=mat.color.r;colorSum[1]+=mat.color.g;colorSum[2]+=mat.color.b;colorN++}}
   const ranges=geo.groups?.length?geo.groups:[{start:0,count:total}];
   for(const range of ranges){
    const end=Math.min(total,range.start+range.count);
    const material=mats[range.materialIndex||0]||mats[0]
    const stream=new Float32Array((end-range.start)*11)
    const matrix=new THREE.Matrix3().getNormalMatrix(node.matrixWorld)
    if(!geo.attributes.normal)geo.computeVertexNormals()
    const {normal,uv,color:vertexColor}=geo.attributes
    const dir=new THREE.Vector3(),texPoint=new THREE.Vector2()
    const map=material.map
    if(map)map.updateMatrix()
    let offset=0
    for(let i=range.start;i+2<end;i+=3){
     const face=[];
     for(let j=0;j<3;j++){
      const vi=idx?idx.getX(i+j):i+j;
      const p=new THREE.Vector3().fromBufferAttribute(pos,vi).applyMatrix4(node.matrixWorld);
      const local=p.sub(origin).multiplyScalar(scale);
      dir.fromBufferAttribute(normal,vi).applyNormalMatrix(matrix)
      if(uv)texPoint.fromBufferAttribute(uv,vi)
      if(map)texPoint.applyMatrix3(map.matrix)
      local.toArray(stream,offset)
      dir.toArray(stream,offset+3)
      texPoint.toArray(stream,offset+6)
      stream[offset+8]=vertexColor?Math.sqrt(vertexColor.getX(vi)):1
      stream[offset+9]=vertexColor?Math.sqrt(vertexColor.getY(vi)):1
      stream[offset+10]=vertexColor?Math.sqrt(vertexColor.getZ(vi)):1
      offset+=11;

     }

    }
    const vbo=gl.createBuffer();if(!vbo)throw Error("GPU buffer unavailable");allocated.push(vbo);
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
    gl.bufferData(gl.ARRAY_BUFFER,stream,gl.STATIC_DRAW)
    const tint=material.color.clone().convertLinearToSRGB().toArray()
    const img=map?.image,w=img?.width||img?.naturalWidth||1,h=img?.height||img?.naturalHeight||1;parts.push({stream,vbo,count:offset/11,tint,map:assetTexture(map),texBytes:Math.ceil(w*h*4*2.34),cut:material.alphaTest||0})
   }
  });
  if(!parts.length)throw new Error('GLB没有可用三角面：'+key);
  const size=[raw.x*scale,raw.y*scale,raw.z*scale];
  const color=colorN?'#'+[0,1,2].map(i=>Math.round(colorSum[i]/colorN*255).toString(16).padStart(2,'0')).join(''):'#b59a78';
  const data={vertices,faces,size,color,meta,parts};
  cc0Runtime.set(key,data);return data;
 }catch(e){for(const b of allocated)gl.deleteBuffer(b);hsPruneDetailTextures();throw e;}finally{if(detailScene)hsDisposeDetailScene(detailScene);}
 })().finally(()=>cc0Pending.delete(key));
 cc0Pending.set(key,task);return task;
}
async function ensureCC0Asset(key){window.HS_VIEW_DETAIL?.requestVisible();}
function ensureVisibleCC0Assets(){window.HS_VIEW_DETAIL?.requestVisible();}
function cc0WallSide(o){
 if(o.category!=='wall'||o.level!==1||!o.center)return null;
 const x=o.center[0],z=o.center[2];
 if(x>=14.74)return 'left';
 if(x<=9.76||(x<14.74&&z>7.42))return 'right';
 return null;
}
function cc0OpeningHit(wall,lo,hi,ylo,yhi){
 for(const op of wall.openings||[]){
  const [a,w,sill,h]=op;let s0,s1;
  if(Math.abs(wall.start[1]-wall.end[1])<1e-6){
   s0=Math.min(wall.start[0],wall.end[0])+a;s1=s0+w;
  }else{
   s0=Math.min(wall.start[1],wall.end[1])+a;s1=s0+w;
  }
  const floor=(wall.level===2?3.6:0)+sill,top=floor+h;
  if(hi>s0&&lo<s1&&yhi>floor&&ylo<top)return true;
 }
 return false;
}
function cc0FloorYAt(x,z,L){
 const floors=model.objects.filter(o=>o.category==='floor'&&o.level===L&&o.id!=='r5_1998'&&o.name!=='室外地坪示意'&&o.center&&o.size&&
  x>=o.center[0]-o.size[0]/2-.015&&x<=o.center[0]+o.size[0]/2+.015&&
  z>=o.center[2]-o.size[2]/2-.015&&z<=o.center[2]+o.size[2]/2+.015);
 if(!floors.length)return L===2?3.6:0;
 floors.sort((a,b)=>(b.center[1]+b.size[1]/2)-(a.center[1]+a.size[1]/2));
 return floors[0].center[1]+floors[0].size[1]/2;
}
function cc0FindWallMount(L,x,z,w,h,d){
 const base=cc0FloorYAt(x,z,L),cy=base+1.55,ylo=cy-h/2,yhi=cy+h/2,candidates=[];
 for(const wall of model.wallSchedule||[]){
  if(wall.level!==L)continue;
  const [x1,z1]=wall.start,[x2,z2]=wall.end,th=wall.thickness||.24;
  if(Math.abs(z1-z2)<1e-6){
   const a=Math.min(x1,x2),b=Math.max(x1,x2);if(b-a<w+.04)continue;
   const nx=Math.max(a+w/2+.02,Math.min(b-w/2-.02,x));
   if(cc0OpeningHit(wall,nx-w/2,nx+w/2,ylo,yhi))continue;
   for(const side of [1,-1]){
    const nz=z1+side*(th/2+d/2+.012);
    candidates.push({x:nx,z:nz,rot:0,dist:Math.hypot(nx-x,nz-z),wall:wall.name});
   }
  }else if(Math.abs(x1-x2)<1e-6){
   const a=Math.min(z1,z2),b=Math.max(z1,z2);if(b-a<w+.04)continue;
   const nz=Math.max(a+w/2+.02,Math.min(b-w/2-.02,z));
   if(cc0OpeningHit(wall,nz-w/2,nz+w/2,ylo,yhi))continue;
   for(const side of [1,-1]){
    const nx=x1+side*(th/2+d/2+.012);
    candidates.push({x:nx,z:nz,rot:90,dist:Math.hypot(nx-x,nz-z),wall:wall.name});
   }
  }
 }
 candidates.sort((a,b)=>a.dist-b.dist);
 return candidates.find(c=>{const hx=c.rot===90?d/2:w/2,hz=c.rot===90?w/2:d/2;return c.x-hx>=0&&c.x+hx<=24.5&&c.z-hz>=.8&&c.z+hz<=12.56})||null;
}
function cc0CollidesFurniture(candidate){
 const a=rect9([candidate]);
 return model.objects.some(o=>{
  if(o.name?.includes('地毯'))return false;if(o.category!=='furniture'||o.level!==candidate.level||!o.center||o.group===candidate.group)return false;
  if(o.assetCategory==='墙饰'||o.assetCategory==='灯具')return false;
  const b=rect9([o]);
  const vertical=a.u[1]>b.l[1]&&a.l[1]<b.u[1];
  return vertical&&a.u[0]>b.l[0]+.025&&a.l[0]<b.u[0]-.025&&a.u[2]>b.l[2]+.025&&a.l[2]<b.u[2]-.025;
 });
}
function cc0FindFloorPosition(candidate,x,z,strict){
 const offsets=[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45],[.75,0],[-.75,0],[0,.75],[0,-.75],[.45,.45],[-.45,.45],[.45,-.45],[-.45,-.45],[1.05,0],[-1.05,0],[0,1.05],[0,-1.05]]; for(let radius=1.25;radius<=2.25;radius+=.25)for(let j=0;j<16;j++)offsets.push([radius*Math.cos(j*Math.PI/8),radius*Math.sin(j*Math.PI/8)])
 for(const [dx,dz] of (strict?[[0,0]]:offsets)){
  const px=x+dx,pz=z+dz,base=cc0FloorYAt(px,pz,candidate.level);
  const c={...candidate,center:[px,base+candidate.size[1]/2,pz]};
  if(legalPlacement([c])&&!cc0CollidesFurniture(c))return c;
 }
 return null;
}
function hsPreviewImage(img,p){const load=()=>ensurePacked(p).then(()=>{img.src=resource(p)}).catch(()=>{});if(!window.HS_BOOT_MOBILE||typeof IntersectionObserver==="undefined"){load();return}const ob=new IntersectionObserver(rows=>{if(rows.some(r=>r.isIntersecting)){ob.disconnect();load()}});ob.observe(img)}
function cc0TextureImage(path){
 return new Promise((resolve,reject)=>{
  const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('贴图读取失败：'+path));
  ensurePacked(path).then(()=>{img.src=resource(path)}).catch(()=>img.onerror());
 });
}
function cc0MakeGLTexture(img){
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 const pot=v=>v>0&&(v&(v-1))===0,isPOT=pot(img.width)&&pot(img.height);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,isPOT?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,isPOT?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,isPOT?gl.REPEAT:gl.CLAMP_TO_EDGE);
 if(isPOT)gl.generateMipmap(gl.TEXTURE_2D);
 return tex;
}
const wallTextureGL=new Map(),wallTexturePending=new Map(),wallTextureFailed=new Set();
async function loadWallTexture(key){
 if(wallTextureGL.has(key))return wallTextureGL.get(key);
 if(wallTexturePending.has(key))return wallTexturePending.get(key);
 const task=(async()=>{
  await initCC0Manifest();
  const meta=cc0WallMeta.get(key);if(!meta)throw new Error('墙贴图不在CC0清单中：'+key);
  const [diffImg,norImg,armImg]=await Promise.all([
   cc0TextureImage(meta.maps.diff),cc0TextureImage(meta.maps.nor),cc0TextureImage(meta.maps.arm)
  ]);
  const tint=meta.render_tint_hex||meta.tint_screen_hex||'#ffffff';
  const result={
   diff:cc0MakeGLTexture(diffImg),nor:cc0MakeGLTexture(norImg),arm:cc0MakeGLTexture(armImg),
   tint:[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16)/255),name:meta.name_zh,key
  };
  wallTextureGL.set(key,result);dirty=true;return result;
 })().catch(err=>{
  wallTextureFailed.add(key);console.warn('[墙面贴图加载失败，保留原墙面颜色]',key,err);throw err;
 }).finally(()=>wallTexturePending.delete(key));
 wallTexturePending.set(key,task);return task;
}
function ensureVisibleWallTextures(){
 if(window.HS_BOOT_MOBILE){if(!window.HS_MOBILE_HIGH_DETAIL||!window.HS_HYDRATION_READY||mode!=="walk"||wallTexturePending.size)return;const active=window.HS_WORLD_CONTEXT?.get();if(!active)return;const p=typeof eye!=="undefined"?eye:[0,0,0];const list=model.objects.filter(o=>o.center&&visible(o)&&Math.hypot(o.center[0]-p[0],o.center[2]-p[2])<8).sort((a,b)=>Math.hypot(a.center[0]-p[0],a.center[2]-p[2])-Math.hypot(b.center[0]-p[0],b.center[2]-p[2]));for(const o of list){const k=o.category==="wall"?o.wallTextureKey:o.category==="floor"?o.floorTextureKey:"";if(k&&!wallTextureGL.has(k)&&!wallTextureFailed.has(k)){loadWallTexture(k).catch(()=>{});break}}return;}

 for(const o of model.objects){
  const k=o.category==='wall'?o.wallTextureKey:(o.category==='floor'?o.floorTextureKey:'');
  if(k&&visible(o)&&!wallTextureGL.has(k)&&!wallTextureFailed.has(k)){
   loadWallTexture(k).catch(()=>{});
  }
 }
}
function setWallTexture(side,key){
 const meta=key?cc0WallMeta.get(key):null;let changed=0;
 for(const o of model.objects){
  if(cc0WallSide(o)!==side)continue;
  if(key){o.wallTextureKey=key;o.wallTextureName=meta?.name_zh||key;o.wallTextureTint=meta?.tint_screen_hex||'#ffffff';}
  else{delete o.wallTextureKey;delete o.wallTextureName;delete o.wallTextureTint;}
  changed++;
 }
 if(key)loadWallTexture(key).catch(()=>{});
 revision++;dirty=true;queueSave25();
 const sideName=side==='left'?'左栋（东侧）':'右栋（西侧）';
 $('note').textContent=sideName+' · 一层墙面 · '+(meta?.name_zh||'恢复纯色墙面')+'；屏幕示意，落地以实物色板为准。';
 refreshWallTextureButtons();msg(sideName+'一层墙面已更新（'+changed+'段墙体）');
}
function refreshWallTextureButtons(){
 for(const side of ['left','right']){
  const current=model.objects.find(o=>cc0WallSide(o)===side&&o.wallTextureKey)?.wallTextureKey||'';
  const rootEl=$(side==='left'?'cc0WallLeft':'cc0WallRight');if(!rootEl)continue;
  rootEl.querySelectorAll('[data-wall-key]').forEach(b=>b.classList.toggle('active',b.dataset.wallKey===current));
 }
 for(const side of ['left','right']){
  const rootEl=$(side==='left'?'cc0FloorLeft':'cc0FloorRight');if(!rootEl)continue;
  const x=o=>o.center?.[0]??o.vertices?.[0]?.[0]??0;
  const cur=model.objects.find(o=>o.category==='floor'&&o.level===1&&o.mat===2&&o.floorTextureKey&&(side==='left'?x(o)<=14.71:x(o)>14.71))?.floorTextureKey||'';
  rootEl.querySelectorAll('[data-floor-key]').forEach(b=>b.classList.toggle('active',b.dataset.floorKey===cur));
 }
}
function setFloorTexture(side,key){
 const meta=key?cc0WallMeta.get(key):null;let changed=0;
 for(const o of model.objects){
  if(o.category!=='floor'||o.level!==1||o.mat!==2)continue;
  const x=o.center?.[0]??o.vertices?.[0]?.[0]??0;
  if(side==='left'&&x>14.71)continue;
  if(side==='right'&&x<=14.71)continue;
  if(key){
   if(!o.floorTextureKey)o.floorColorBefore=o.color;
   o.floorTextureKey=key;o.floorTextureName=meta?.name_zh||key;o.color='#ffffff';
  }else{
   delete o.floorTextureKey;delete o.floorTextureName;
   if(o.floorColorBefore){o.color=o.floorColorBefore;delete o.floorColorBefore;}
  }
  changed++;
 }
 if(key)loadWallTexture(key).catch(()=>{});
 revision++;dirty=true;queueSave25();
 const sideName=side==='left'?'左栋（东侧）':'右栋（西侧）';
 $('note').textContent=sideName+' · 地面 · '+(meta?.name_zh||'恢复原地面颜色')+'（PBR 贴图，屏幕示意）';
 refreshWallTextureButtons();msg(sideName+'地面材质已更新（'+changed+'块）');
}
async function populateCC0WallControls(){
 await initCC0Manifest();
 for(const side of ['left','right']){
  const host=$(side==='left'?'cc0WallLeft':'cc0WallRight');if(!host)continue;
  host.replaceChildren();
  const clear=document.createElement('button');clear.className='cc0-wall-choice';clear.dataset.wallKey='';
  clear.innerHTML='<span class="cc0-wall-preview cc0-wall-none">无贴图</span><span>恢复纯色</span>';
  clear.onclick=()=>setWallTexture(side,null);host.append(clear);
  const seenDiff=new Set();
  for(const meta of cc0WallMeta.values()){
   if((meta.group||'wall')!=='wall')continue;
   const dk=meta.maps?.diff||meta.key;if(seenDiff.has(dk))continue;seenDiff.add(dk);
   const btn=document.createElement('button');btn.className='cc0-wall-choice';btn.dataset.wallKey=meta.key;
   const img=document.createElement('img');img.className='cc0-wall-preview';img.loading='lazy';img.alt=meta.name_zh;
   hsPreviewImage(img,meta.maps.diff);
   const label=document.createElement('span');label.textContent=meta.name_zh;
   const tint=document.createElement('i');tint.className='cc0-wall-tint';tint.style.background=meta.tint_screen_hex;
   btn.append(img,label,tint);btn.onclick=()=>setWallTexture(side,meta.key);host.append(btn);
  }
 }
 refreshWallTextureButtons();
}
async function populateCC0FloorControls(){
 await initCC0Manifest();
 const floors=[...cc0WallMeta.values()].filter(m=>m.group==='floor');
 const preferred=new Set(floors.filter(m=>/^decor\./.test(m.key)).map(m=>m.maps?.diff||m.key));
 for(const side of ['left','right']){
  const host=$(side==='left'?'cc0FloorLeft':'cc0FloorRight');if(!host)continue;
  host.replaceChildren();
  const clear=document.createElement('button');clear.className='cc0-wall-choice';clear.dataset.floorKey='';
  clear.innerHTML='<span class="cc0-wall-preview cc0-wall-none">无贴图</span><span>恢复原地面</span>';
  clear.onclick=()=>setFloorTexture(side,null);host.append(clear);
  const seenDiff=new Set();
  for(const meta of floors){
   const dk=meta.maps?.diff||meta.key;
   if(seenDiff.has(dk))continue;if(/^decor_/.test(meta.key)&&preferred.has(dk))continue;seenDiff.add(dk);
   const btn=document.createElement('button');btn.className='cc0-wall-choice';btn.dataset.floorKey=meta.key;
   const img=document.createElement('img');img.className='cc0-wall-preview';img.loading='lazy';img.alt=meta.name_zh;
   hsPreviewImage(img,meta.maps.diff);
   const label=document.createElement('span');label.textContent=meta.name_zh;
   btn.append(img,label);btn.onclick=()=>setFloorTexture(side,meta.key);host.append(btn);
  }
 }
 refreshWallTextureButtons();
}
function cc0IsFurnitureMeta(meta){
 if(!meta)return false;
 const key=(meta.key||'').toLowerCase(),s=[meta.category,meta.type,meta.name_zh,meta.series].filter(Boolean).join(' ').toLowerCase();
 if(/台上盆|台上洗手盆|pedestal|vessel|花卉|花器|绿植|灯具|墙饰|curtain|plant|flower|lamp/.test(s))return false;
 if(/浴室柜|台盆浴室柜|bathroom-vanity|bathroom-sink/.test(s))return true;
 return /家具|bed|wardrobe|storage|dresser|nightstand|cabinet|sofa|chair|table|desk|bookcase|armchair|pax|småstad|malm|tarva|nordli/.test(s)||key.startsWith('mint_')||key.startsWith('ikea_');
}
function populateCC0Drawer(){
 return initCC0Manifest().then(()=>{
  const host=$('cc0AssetGroups');if(!host)return;
  host.replaceChildren();
  const featuredKeys=[
   'mint_upholstered-queen-bed','mint_wooden-platform-bed','mint_king-size-bed',
   'ikea_09574367','ikea_70404818','ikea_00349849','ikea_89009573',
   'ikea_59555899','ikea_70588167'
  ];
  const featuredSet=new Set(featuredKeys);
  const all=[...cc0Meta.values()].filter(m=>!window.HS_ASSET_REGISTRY||window.HS_ASSET_REGISTRY.isPlaceableKey(m.key));
  const decorationKeys=new Set(['ceramic_vase_01','ceramic_vase_02','ceramic_vase_03','ceramic_vase_04','brass_vase_01','ceramic_pot','wicker_basket_01','wicker_basket_02','throw_pillows_01','wooden_lantern_01']);
  for(const meta of all){if(decorationKeys.has(meta.key)){meta.category='装饰品';meta.assetType='decoration';}}
  const search=$('cc0Search'),filter=$('cc0Filter');
  const addSection=(title,items)=>{
   if(!items.length)return;
   const section=document.createElement('section');section.className='cc0-asset-section';
   const heading=document.createElement('h3');heading.textContent=title+'（'+items.length+'）';section.append(heading);
   const grid=document.createElement('div');grid.className='cc0-asset-grid';
   for(const meta of items){
    const btn=document.createElement('button');btn.type='button';btn.className='cc0-asset-card';btn.draggable=true;
    btn.dataset.cc0Key=meta.key;btn.title=meta.name_zh+' · '+(meta.room_hint||'');
    const img=document.createElement('img');img.loading='lazy';img.alt=meta.name_zh;hsPreviewImage(img,meta.thumb);
    const name=document.createElement('strong');name.textContent=meta.name_zh;
    const license=meta.credit==='IKEA'?'宜家官方模型 · 家庭项目使用':(meta.credit||meta.tier||'');
    const hint=document.createElement('small');hint.textContent=[meta.size_mm.w,meta.size_mm.d,meta.size_mm.h].join('×')+' mm · '+license;
    btn.append(img,name,hint);
    btn.onclick=()=>{
     if(typeof replaceTargetGroup!=='undefined'&&replaceTargetGroup){
      if(!cc0IsFurnitureMeta(meta)){msg('替换模式只接受家具、床具或衣柜模型。');return;}
      walkReplaceWithAsset(meta.key);return;
     }
     addCC0Asset(meta.key).catch(err=>msg('添加失败：'+err.message));
    };
    btn.addEventListener('dragstart',e=>{
     e.dataTransfer.setData('text/plain',meta.key);e.dataTransfer.effectAllowed='copy';
     const room=JSON.parse($('room7').value||'[12.25,6,1]'),L=room[2]||1;
     level=L;setmode('top');target=[room[0],L===2?3.6:0,room[1]];dist=14;updateUI();cv.classList.add('cc0-drop-ready');
    });
    btn.addEventListener('dragend',()=>cv.classList.remove('cc0-drop-ready'));
    grid.append(btn);
   }
   section.append(grid);host.append(section);
  };
  const render=()=>{
   host.replaceChildren();
   const q=(search?.value||'').trim().toLowerCase(),f=filter?.value||'all';
   const matches=meta=>{
    const hay=[meta.key,meta.name_zh,meta.category,meta.room_hint,meta.series,meta.type,meta.article,meta.note].filter(Boolean).join(' ').toLowerCase();
    if(q&&!hay.includes(q))return false;
    if(f==='bedwardrobe')return featuredSet.has(meta.key);
    if(f==='furniture')return cc0IsFurnitureMeta(meta)&&!featuredSet.has(meta.key);
    if(f==='plants')return /植物|花卉|花器|绿植|庭院|plant|flower|artificial potted/i.test([meta.category,meta.name_zh,meta.type].join(' '));
    if(f==='lighting')return /灯具|lamp|lantern/i.test([meta.category,meta.name_zh,meta.type].join(' '));
    if(f==='decor')return /墙饰|卫浴|软装|decor|bath|mirror|frame/i.test([meta.category,meta.name_zh,meta.type].join(' '));
    return true;
   };
   const visible=all.filter(matches);
   if(!visible.length){const empty=document.createElement('p');empty.className='cc0-attribution';empty.textContent='没有找到匹配的模型。可以换一个关键词或选择“全部”。';host.append(empty);return;}
   if(f==='all'||f==='bedwardrobe'){
    const beds=visible.filter(m=>featuredSet.has(m.key));
    addSection('床与衣柜 · 真实家具模型',beds);
   }
   const rest=visible.filter(m=>!featuredSet.has(m.key));
   if(f==='bedwardrobe'&&rest.length===0){
    const note=document.createElement('p');note.className='cc0-attribution';note.textContent='含软包双人床、原木平台床、宜家 MALM / TARVA / NORDLI 床架、SMÅSTAD 成品衣柜及 PAX 柜框。PAX 当前模型为柜框示意，不是完整门板组合。';host.append(note);return;
   }
   const grouped=new Map();
   for(const meta of rest){const category=meta.category||'其他';if(!grouped.has(category))grouped.set(category,[]);grouped.get(category).push(meta);}
   for(const [category,items] of grouped)addSection(category,items);
   const note=document.createElement('p');note.className='cc0-attribution';
   note.textContent='宽 × 深 × 高；点击添加或拖入俯视图。宜家官方模型仅用于本家庭项目，不公开分发。';host.append(note);
  };
  if(search&&!search.dataset.bound){search.addEventListener('input',render);search.dataset.bound='1';}
  if(filter&&!filter.dataset.bound){filter.addEventListener('change',render);filter.dataset.bound='1';}
  render();
 });
}
function addCC0Asset(key,opts={}){
 const requested=window.HS_WORLD_CONTEXT?.get()?.id;
 return (window.HS_ASSET_REGISTRY?.ready||initCC0Manifest()).then(async()=>{
  const registry=window.HS_ASSET_REGISTRY,e=registry?.resolve(key);if(registry&&(!e?.placeable||e.kind==="native"))throw registry.fail(e);key=e?.key||key;
  const meta=cc0Meta.get(key);if(!meta)throw new Error("该资产没有匹配的本地模型："+key);
  // Formal metadata defines placement; detail queue performs visual resource loading only.
  if(requested&&window.HS_WORLD_CONTEXT?.get()?.id!==requested)throw Error("模型加载期间空间已切换，请在目标空间重新添加");

  const hsCtx=window.HOMESTUDIO_EDIT_CONTEXT||{};
  if(hsCtx.domain==='ground'&&hsCtx.id){
   const groundId=hsCtx.id,region=hsGroundRegion(groundId);if(!region)throw new Error('未知庭院地块：'+groundId);
   const b=region.bounds||[],factor=opts.scale??1,w=meta.size_mm.w/1000*factor,d=meta.size_mm.d/1000*factor,h=meta.size_mm.h/1000*factor;
   const W=window.HS_WORLD_CONTEXT,rg=W.byId(groundId),ox=Number(opts.x),oz=Number(opts.z),pt=Number.isFinite(ox)&&Number.isFinite(oz)&&W.contains(rg,ox,oz)?[ox,oz]:W.center(rg),x=pt[0],z=pt[1];
   const id='ground_'+groundId+'_'+key+'_'+Date.now(),gy=hsGroundY(groundId);
   const obj={id,instanceId:id,assetId:e?.asset.assetId||meta.assetId,hsGroundId:groundId,hsGroundInstanceId:id,domain:'ground',ownerId:groundId,group:id,name:meta.name_zh,level:1,category:'furniture',assetCategory:meta.category,shape:'box',center:[x,gy+h/2,z],size:[w,h,d],color:'#789b5b',mat:0,rotation:opts.rot||0,rot:opts.rot||0,assetKey:key,assetFile:meta.file,assetPivot:meta.pivot,assetScale:factor,assetSizeMm:meta.size_mm,assetLicense:meta.license,assetCredit:meta.credit,assetLoaded:false,userData:{name:meta.name_zh,asset:key,license:meta.license,credit:meta.credit}};
   if(!legalPlacement([obj]))throw new Error('物品超出庭院地块：'+groundId);
   if(!opts.noUndo)keep7();model.objects.push(obj);groupList();$('object').value=id;choose();dirty=true;ensureCC0Asset(key);hsCaptureGround(groundId);queueSave25();msg(meta.name_zh+' 已添加到 '+groundId);return id;
  }
  const activeSpace=window.HS_WORLD_CONTEXT?.get();if(!activeSpace||activeSpace.domain!=="building"||activeSpace.editableFurniture===false)throw Error("当前位置不可编辑");const activeSid=activeSpace.id;const room=[...activeSpace.center,activeSpace.level],L=activeSpace.level;const roomName=activeSpace.name;
  const bigPlant=['fern_02','anthurium_botany_01','calathea_orbifolia_01'].includes(key);
  const garden=/花房|庭院|天井|露台|阳台/.test(roomName),scaleChoice=$('cc0PlantScale')?.value||'auto';
  const factor=opts.scale??(bigPlant?(scaleChoice==='auto'?(garden?1:.35):Number(scaleChoice)):1);
  const w=meta.size_mm.w/1000*factor,d=meta.size_mm.d/1000*factor,h=meta.size_mm.h/1000*factor;
  const id='cc0_'+key+'_'+Date.now(),x=opts.x??room[0],z=opts.z??room[1];if(!window.HS_WORLD_CONTEXT.contains(activeSpace,x,z))throw Error('超出当前正式空间');
  const base=cc0FloorYAt(x,z,L),ceiling=base+(L===2?3.3:3.6);
  if(x<0||x>24.5||z<.8||z>12.56)throw new Error('超出建筑范围，已回退');
  const obj={id,instanceId:id,assetId:e?.asset.assetId||meta.assetId,group:id,name:meta.name_zh,domain:'building',ownerId:activeSid,hsSpaceId:activeSid,roomId:activeSid,level:L,category:'furniture',assetCategory:meta.category,
   shape:'box',center:[x,base+h/2,z],size:[w,h,d],color:'#b59a78',mat:0,
   rotation:opts.rot||0,rot:opts.rot||0,assetKey:key,assetFile:meta.file,
   assetPivot:meta.pivot,assetScale:factor,assetSizeMm:meta.size_mm,
   assetLicense:meta.license,assetCredit:meta.credit,assetLoaded:false,
   userData:{name:meta.name_zh,asset:key,license:meta.license,credit:meta.credit}};
  const lampName=[meta.name_zh,meta.type,meta.subcategory,meta.key].filter(Boolean).join(' ').toLowerCase();
  const isCeilingLamp=meta.category==='灯具' && !/(落地灯|台灯|floor lamp|table lamp|desk lamp)/i.test(lampName) && /(吊灯|吸顶|ceiling|pendant)/i.test(lampName);
  if(isCeilingLamp){
   if(x-w/2<0||x+w/2>24.5||z-d/2<.8||z+d/2>12.56)throw new Error('吊灯投影越界，已回退');
   obj.center[1]=ceiling-h/2;
  }else if(meta.category==='墙饰'){
   const mount=cc0FindWallMount(L,x,z,w,h,d);
   if(!mount)throw new Error('附近没有避开门窗的可挂墙段，未添加');
   obj.center=[mount.x,base+1.55,mount.z];obj.rotation=mount.rot;obj.rot=mount.rot;
  }else{
   const placed=cc0FindFloorPosition(obj,x,z,!!opts.strictPlacement);
   if(!placed)throw new Error(opts.strictPlacement?'该位置会穿墙、压门窗或越界，已回退':'当前房间没有足够的安全落位空间');
   obj.center=placed.center;
  }
  if(!window.HS_WORLD_CONTEXT.contains(activeSpace,obj.center[0],obj.center[2]))throw Error('落位点超出当前正式空间，请换个位置');
  if(!opts.noUndo)keep7();model.objects.push(obj);groupList();$('object').value=id;choose();
  dirty=true;ensureCC0Asset(key);queueSave25();msg(meta.name_zh+' 已添加');return id;
 });
}
window.addCC0Asset=addCC0Asset;
window.getCC0AssetCatalog=()=>(window.HS_ASSET_REGISTRY?.ready||initCC0Manifest()).then(()=>[...cc0Meta.values()].filter(m=>!window.HS_ASSET_REGISTRY||window.HS_ASSET_REGISTRY.isPlaceableKey(m.key)));

window.getCC0AssetCatalog=()=>(window.HS_ASSET_REGISTRY?.ready||initCC0Pack()).then(()=>[...cc0Meta.values()].filter(m=>!window.HS_ASSET_REGISTRY||window.HS_ASSET_REGISTRY.isPlaceableKey(m.key)));
let tex0=gl.createTexture(),tex1=gl.createTexture();
function bindTex(tex,i,img){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(let t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}
let img=new Image();img.onload=()=>{bindTex(tex0,0,img);dirty=true};img.src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAc0lEQVR4nO3UuRGAMBBDUfVfiDHgY33bVEfqnFHE5hoFP3gQZ3p2yR+j+BzsrKHEc7VY5Xq6tHR/HIBxug/AON0HoPZp6Qa1zyge1D6rRVD7iDOg9snBgtqnygVqn54dqH1mDVAqlAqlQqlQKpQKpeIfVLw9P0RzvNMNoQAAAABJRU5ErkJggg==";
let sheet=document.createElement('canvas');sheet.width=1250;sheet.height=1300;let ctx=sheet.getContext('2d');bindTex(tex0,0,sheet);
gl.uniform1i(gl.getUniformLocation(prog,'atlas'),0);gl.uniform1i(gl.getUniformLocation(prog,'occlusion'),1);
const loc=k=>gl.getUniformLocation(prog,k),uk=loc('kind'),ul=loc('light'),ue=loc('cam'),us=loc('sz');
const wallTexOnLoc=loc('wallTexOn'),wallTintLoc=loc('wallTint');
gl.uniform1i(loc('wallDiffMap'),3);gl.uniform1i(loc('wallNormalMap'),4);gl.uniform1i(loc('wallArmMap'),5);
 const assetTextures=new Map()
 const atUV=gl.getAttribLocation(prog,'texCoord'),atTint=gl.getAttribLocation(prog,'vertexTint')
 gl.uniform1i(loc('assetMap'),6)
 function assetTexture(map){
  const image=map?.image||null
  if(assetTextures.has(image))return assetTextures.get(image)
  const tex=gl.createTexture()
  gl.activeTexture(gl.TEXTURE6)
  gl.bindTexture(gl.TEXTURE_2D,tex)
  if(image){
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!!map.flipY)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
  const repeat=image&&THREE.MathUtils.isPowerOfTwo(image.width)&&THREE.MathUtils.isPowerOfTwo(image.height)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE)
  if(repeat)gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
  assetTextures.set(image,tex)
  return tex
 }
 function drawModels(){
  gl.uniform1f(loc('assetOn'),1)
  gl.uniform1f(wallTexOnLoc,0)
  gl.uniform1f(uk,-1)
  gl.uniform1f(ua,1)
  gl.activeTexture(gl.TEXTURE6)
  gl.enableVertexAttribArray(atUV)
  gl.enableVertexAttribArray(atTint)
  gl.disable(gl.BLEND)
  gl.depthMask(true)
  const pose=new THREE.Matrix4()
  for(const obj of model.objects){
   const data=cc0Runtime.get(obj.assetKey)
   if(!data||!visible(obj)||!hsDetailAllowed(obj))continue
   const [x,y,z]=obj.center,s=hsDetailScale(obj,data)
   pose.makeRotationY(-THREE.MathUtils.degToRad(obj.rotation??obj.rot??0))
   pose.scale(new THREE.Vector3(s,s,s))
   pose.setPosition(x,hsDetailY(obj,data),z)
   gl.uniformMatrix4fv(loc('assetPose'),false,pose.elements)
   const gs9=typeof __hsGhost==='function'?__hsGhost(obj):0;if(gs9){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(ua,gs9===2?.34:.55)}else{gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(ua,1)}
   gl.uniform1f(loc('highlight'),gs9?0:(selected===obj.group&&mode!=='walk' ? .3 : 0))
   gl.uniform1f(loc('emitBulb'),/lamp|lantern/.test(obj.assetKey)||['ikea_00405048','ikea_00585921'].includes(obj.assetKey)?1:0);for(const part of data.parts){
    gl.bindBuffer(gl.ARRAY_BUFFER,part.vbo)
    gl.vertexAttribPointer(ap,3,gl.FLOAT,false,44,0)
    gl.vertexAttribPointer(an,3,gl.FLOAT,false,44,12)
    gl.vertexAttribPointer(atUV,2,gl.FLOAT,false,44,24)
    gl.vertexAttribPointer(atTint,3,gl.FLOAT,false,44,32)
    gl.bindTexture(gl.TEXTURE_2D,part.map)
    const baseTint=rgb(data.color||'#ffffff'),userTint=(typeof __hsGhost==='function'&&__hsGhost(obj)===2)?[1,.42,.36]:rgb(obj.color||data.color||'#ffffff');gl.uniform3fv(uc,part.tint.map((v,i)=>Math.max(0,Math.min(2,v*userTint[i]/Math.max(.08,baseTint[i])))))
    gl.uniform1f(loc('cutAlpha'),part.cut)
    gl.drawArrays(gl.TRIANGLES,0,part.count)
   }
  }
  gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(ua,1)
  if(typeof drawWalkAvatar==='function')drawWalkAvatar();gl.uniform1f(loc('emitBulb'),0);gl.disableVertexAttribArray(atUV)
  gl.disableVertexAttribArray(atTint)
  gl.uniform1f(loc('assetOn'),0)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0)
  gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12)
 }
 function walkEntranceView(){ // 启动进入漫游的固定落点：门厅玄关
 travel=null;walkLevel=1;level=0;eye=[12.25,(typeof walkGroundAt==='function'?walkGroundAt(12.25,1.05,1):0)+1.6,1.05];yaw=0;pitch=0;try{currentSpaceId='C1-03';if(typeof spaceById!=='undefined'&&spaceById['C1-03']){const hs=document.getElementById('hs-space-select');if(hs)hs.value='C1-03';if(typeof syncRoom7==='function')syncRoom7('C1-03');try{localStorage.setItem('hs_active_space','C1-03')}catch(e){}}}catch(e){} $('furniture').checked=true;$('windows').checked=true;setmode('walk');dirty=true;} 
function plantView(i){
  const [x,z,a,b]=[[5.34,5.94,-1.02,-.20],[20.67,5.44,-2.32,-.25],[13.7,5.45,.86,-.2],[16.87,4.5,.62,-.17]][i]
  travel=null;walkLevel=1;level=0;eye=[x,1.6,z];yaw=Math.PI+a;pitch=b
  $('furniture').checked=true;$('windows').checked=true
  setmode('walk');dirty=true
 }
 const daylightMap=gl.createTexture()
 gl.activeTexture(gl.TEXTURE7)
 gl.bindTexture(gl.TEXTURE_2D,daylightMap)
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,50,52,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,255,255,255,255,255,255,255,255,255,68,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,68,68,68,68,68,68,68,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,204,255,255,255,255,255,236,136,255,68,68,255,255,255,255,255,68,68,68,68,255,255,255,255,255,255,68,68,68,68,68,255,255,255,255,255,68,68,68,68,68,255,255,255,255,255,255,68,68,68,226,255,255,255,255,255,236,204,255,118,255,255,255,255,255,255,193,68,96,167,255,255,255,255,255,255,204,136,68,216,236,255,255,255,255,255,246,226,68,136,180,255,255,255,255,255,255,152,68,204,216,255,246,255,246,246,236,193,255,204,246,255,255,255,255,255,204,68,167,193,255,255,255,255,255,255,204,193,68,204,255,255,255,255,255,255,246,204,68,204,236,255,255,255,255,255,255,236,204,167,204,204,236,216,226,216,180,167,255,193,236,246,246,255,246,236,193,68,180,216,216,246,255,255,255,255,255,246,68,226,255,255,255,255,255,255,255,246,68,246,255,255,255,255,255,246,246,255,246,204,216,216,236,204,216,180,180,136,255,180,180,216,216,216,216,180,180,68,152,216,193,236,236,226,226,180,216,167,68,255,255,255,255,255,255,255,255,255,68,180,216,204,216,226,236,236,216,255,216,167,193,216,204,204,180,167,167,167,255,136,193,180,216,180,216,180,180,68,180,180,180,236,193,216,246,180,180,136,68,255,255,255,255,255,255,255,255,255,68,136,180,193,236,226,216,255,204,204,180,216,180,180,246,216,204,118,152,152,255,167,167,167,193,180,180,167,167,68,152,180,193,180,216,216,216,204,167,152,68,255,255,255,255,255,255,255,255,255,68,193,193,226,246,246,204,204,226,193,152,180,255,246,226,255,255,226,167,152,255,152,152,118,152,167,152,152,167,68,136,193,167,167,167,180,152,180,152,204,68,255,255,255,255,255,255,255,255,255,68,246,204,236,193,193,216,246,236,236,216,68,255,255,255,255,255,255,255,255,255,152,152,118,152,152,118,136,167,68,167,180,118,136,180,193,152,180,193,204,68,255,255,255,255,255,255,255,255,255,68,226,216,193,180,204,226,204,204,246,255,255,246,255,236,255,255,255,255,255,255,68,193,136,180,136,118,136,193,204,226,152,152,152,180,167,152,152,167,167,180,226,255,255,255,255,255,255,255,255,226,204,167,180,193,193,236,204,193,246,255,255,255,255,255,255,255,255,255,255,255,236,216,193,136,136,118,118,193,226,193,152,136,152,167,180,118,180,136,180,204,226,246,255,255,255,255,255,255,255,236,226,152,152,180,236,255,236,226,246,255,255,255,255,255,255,255,255,255,255,255,236,216,204,180,136,118,96,167,136,118,136,136,152,167,152,118,226,226,216,68,246,255,255,255,255,255,255,255,246,68,236,167,193,167,204,246,255,226,255,255,255,255,255,255,255,255,255,255,255,255,167,180,193,180,136,118,136,180,96,118,118,152,136,180,136,118,96,167,96,68,152,118,226,255,255,255,236,152,118,68,152,136,152,226,180,204,226,180,216,216,246,255,255,255,255,255,255,255,255,255,152,152,118,152,152,152,167,180,68,136,152,136,118,167,167,136,96,167,136,68,118,167,167,226,216,216,216,180,118,68,167,167,167,180,193,216,226,193,226,193,255,255,255,255,255,255,255,255,255,255,167,167,167,180,180,204,180,180,68,136,118,136,136,118,167,136,152,167,167,152,118,180,204,236,246,216,216,180,118,68,167,152,204,204,226,216,204,152,180,167,68,68,68,68,68,68,68,68,68,255,136,180,180,216,180,226,180,180,68,118,136,136,118,136,96,136,136,204,136,193,167,180,204,216,204,255,216,193,152,68,152,136,118,136,180,136,167,180,180,167,118,180,193,180,180,236,255,204,180,255,167,180,216,216,226,226,180,204,68,152,152,152,180,136,136,152,152,152,180,180,167,180,204,236,236,236,204,136,167,68,118,118,118,167,152,96,118,118,96,152,136,152,136,216,193,246,255,255,255,255,193,236,255,255,255,246,236,193,68,136,136,118,136,136,152,136,152,118,167,152,193,246,255,246,255,246,255,204,136,68,68,68,68,68,216,167,68,136,180,167,68,152,193,193,236,255,255,255,255,255,152,226,255,255,255,255,255,193,68,96,96,96,96,136,136,180,152,152,167,68,152,204,255,255,246,255,236,204,152,68,68,68,68,68,68,180,136,136,136,152,68,152,180,204,180,255,255,255,255,255,118,246,255,255,255,255,255,180,68,96,96,96,96,68,216,180,68,118,226,68,118,204,255,255,255,255,255,152,118,68,68,68,68,68,68,216,136,193,204,167,68,152,152,204,226,246,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,180,180,193,68,152,180,167,193,193,236,255,246,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,193,246,236,68,193,152,167,180,167,193,216,152,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,68,68,68,68,68,68,68,68,68,68,68,68,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,136,246,255,255,255,255,255,167,136,216,255,255,136,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,204,236,255,255,255,255,255,255,236,193,236,255,236,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,193,236,246,246,255,255,255,204,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,68,68,68,68,68,68,68,68,68,68,68,255,255,255,255,255,255,255,255,255,167,180,216,216,246,255,216,216,255,226,246,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,136,226,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,152,193,193,246,204,236,216,246,216,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,136,193,255,255,255,255,255,255,246,226,255,255,255,255,255,255,255,255,255,255,180,204,204,193,204,204,216,216,216,236,246,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,193,236,226,236,255,255,236,255,255,226,68,255,255,255,255,255,255,255,255,255,180,167,136,167,180,180,246,216,180,216,204,216,193,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,193,216,193,216,226,246,246,193,236,167,68,255,255,255,255,255,255,255,255,255,167,167,136,152,167,204,152,193,180,193,204,167,152,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,68,152,193,193,226,216,216,226,180,180,136,68,255,255,255,255,255,255,255,255,255,68,193,136,193,216,118,180,167,152,152,136,167,180,180,255,255,216,216,226,255,255,255,255,255,255,255,255,255,255,68,136,180,204,236,193,193,216,193,180,136,68,255,255,255,255,255,255,255,255,255,236,216,204,167,193,118,68,167,193,180,152,180,226,226,255,236,216,204,255,255,255,255,255,255,255,255,255,255,255,68,152,193,193,180,180,180,204,152,167,118,68,255,255,255,255,255,255,255,255,255,246,216,204,216,193,152,96,167,167,167,167,226,255,255,246,236,255,246,255,255,255,255,255,255,255,255,255,255,255,68,193,180,152,152,180,180,152,152,180,152,68,255,255,255,255,255,255,255,255,255,167,180,204,193,167,136,152,193,167,204,180,193,255,246,246,255,246,255,236,167,152,152,255,255,255,255,216,136,96,68,180,180,152,180,180,204,180,152,152,152,68,255,255,255,255,255,255,255,255,255,152,152,118,152,152,152,152,167,68,167,136,180,193,226,226,236,204,236,152,136,136,216,180,236,255,246,204,167,136,68,180,136,167,167,180,167,152,118,118,136,68,255,255,255,255,255,255,255,255,255,167,167,167,180,180,204,167,180,68,136,152,180,180,193,193,152,68,216,68,68,136,216,216,226,255,255,236,204,152,68,152,136,152,152,167,180,136,152,152,152,68,68,68,68,68,68,68,68,68,255,136,180,180,216,180,216,180,180,68,167,216,193,204,226,193,136,204,216,152,68,136,152,204,255,216,246,216,204,136,68,167,167,167,180,180,180,136,96,136,167,136,193,255,255,255,255,255,193,136,255,167,180,216,216,216,216,180,204,68,193,193,193,193,204,152,118,136,180,136,68,180,193,193,216,180,236,216,180,180,68,167,167,204,167,167,167,136,96,118,152,152,180,180,246,204,204,255,246,216,255,193,236,255,255,255,246,236,193,68,204,204,226,246,246,204,167,193,204,193,68,204,193,226,180,255,193,216,180,118,68,152,193,226,226,226,216,180,136,167,152,68,193,204,236,255,255,236,236,167,255,152,226,255,255,255,255,255,193,68,180,246,255,255,255,226,152,193,226,226,68,180,167,180,180,180,204,216,204,180,68,193,246,255,255,255,193,152,180,167,180,68,167,216,226,180,216,246,204,96,255,118,246,255,255,255,255,255,180,68,118,255,255,255,255,236,136,236,255,255,68,246,180,118,118,136,255,236,152,118,68,167,255,255,255,255,180,136,236,246,216,68,167,180,226,246,226,204,236,204,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,204,180,216,68,152,193,167,216,216,226,193,216,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,204,246,246,68,193,152,167,204,167,180,167,118,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255]))
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
 gl.uniform1i(loc('daylight'),7)
 gl.activeTexture(gl.TEXTURE0)
 function lightMode(i,v){chooseSun(i)}
let hsLampCache=null,hsLampAssets=null;
function lights31(){
 const ref=mode==="walk"?eye:target, key=revision+":"+ref.map(v=>Math.floor(v/2)).join(":");
 if(!hsLampAssets){const el=document.getElementById("homestudio-studio-data");if(el)hsLampAssets=JSON.parse(el.textContent).assets;}
 if(!hsLampCache||hsLampCache.key!==key){hsLampCache={key,...HS_LIGHTING.lampPoints(model.objects,hsLampAssets||[],ref)};}
 gl.uniform4fv(loc("lightPoints[0]"),hsLampCache.points);
}
gl.uniform1f(wallTexOnLoc,0);
let sd=[0,1,0],solarTint=HS_LIGHTING.directTint(90),D=HS_LIGHTING.config.shadow.resolution,dep,ds=gl.createTexture(),solarIndex=HS_LIGHTING.config.defaults.index,shadowBounds=[-6,-6,42,30],shadowProj=HS_LIGHTING.project(HS_LIGHTING.sun(solarIndex)),shadowRevision=-1,shadowObjects=null,shadowFingerprint="",shadowBuilds=0,shadowTriangles=0,shadowReady=false,shadowGpu=null,shadowGpuFailed=false,shadowMode="CPU fallback",shadowFallbackReason="",shadowBuildMs=0,shadowGeometryKey=null,shadowVerticesCache=null;
function sun9(i){return HS_LIGHTING.sun(i)}
function setNatural(on){$("sunEnabled").checked=!!on;dirty=true;window.HS_SYNC_LIGHT_CONTROLS?.()}
function sunlight(){
 const q=sun9(solarIndex);sd=q.dir;solarTint=HS_LIGHTING.directTint(q.h);
 $("sunInfo").textContent=q.title+"（"+q.date+"） · "+(q.h>0?"太阳高度 "+q.h.toFixed(1)+"° · 方位 "+q.az.toFixed(1)+"°（模型方位）":"太阳在地平线下")+" · 固定参考日照"+($("sunEnabled").checked?"":" · 日照已关闭");
 if(!$("sunEnabled").checked||!q.aboveHorizon){if(shadowReady)return;D=HS_LIGHTING.config.shadow.resolution;dep=new Uint8Array(D*D*4);}
 else{
 if(shadowRevision!==revision||shadowObjects!==model.objects){shadowRevision=revision;shadowObjects=model.objects;shadowFingerprint=HS_LIGHTING.fingerprint(model.objects);}
 const key=solarIndex+":"+shadowFingerprint;if(key===shadowKey&&shadowReady)return;
 shadowProj=HS_LIGHTING.project(q);shadowBounds=shadowProj.bounds;const started=performance.now();
 if(!shadowGpuFailed&&HS_LIGHTING.config.shadow.gpuEnabled!==false){try{
  if(!shadowGpu){const mobile=window.matchMedia?.("(max-width:760px),(pointer:coarse) and (max-width:900px)").matches;shadowGpu=window.HS_GPU_SHADOW.create(gl,mobile?HS_LIGHTING.config.shadow.mobileResolution:HS_LIGHTING.config.shadow.gpuResolution);}
  if(shadowGeometryKey!==shadowFingerprint){shadowVerticesCache=HS_LIGHTING.shadowVertices(model.objects,geometry);shadowGeometryKey=shadowFingerprint;}
  shadowTriangles=shadowGpu.render(shadowProj,shadowVerticesCache,shadowGeometryKey);D=shadowGpu.resolution;shadowMode="GPU";shadowBuildMs=performance.now()-started;shadowBuilds++;shadowKey=key;shadowReady=true;return;
 }catch(e){shadowGpuFailed=true;shadowFallbackReason=e.message||String(e);shadowGpu?.destroy();shadowGpu=null;shadowVerticesCache=null;console.warn("[GPU shadow fallback]",shadowFallbackReason);}}
 D=HS_LIGHTING.config.shadow.resolution;const r=HS_LIGHTING.raster(model.objects,geometry,shadowProj);dep=r.data;shadowMode="CPU fallback";shadowBuildMs=performance.now()-started;shadowBuilds++;shadowTriangles=r.triangles;shadowKey=key;
 }
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ds);for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(let t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,D,D,0,gl.RGBA,gl.UNSIGNED_BYTE,dep);shadowReady=true;
}
window.HS_LIGHTING_STATUS=()=>({solar:sun9(solarIndex),natural:$("sunEnabled").checked,artificial:$("lamp").checked,ambient:+$("ambientIntensity").value,shadowBuilds,shadowTriangles,shadowMode,shadowResolution:D,shadowBuildMs,shadowFallbackReason,bounds:shadowBounds,realLights:hsLampCache?.count||0});
let revision=0,shadowKey='';gl.uniform1i(loc('depthTex'),2);
let lastFullRebuild25=0;function updateUI(){for(let k of ['orbit','top','walk'])$(k).classList.toggle('active',k===mode);for(let k of ['floor1','floor2','both'])$(k).classList.toggle('active',k===(level===1?'floor1':level===2?'floor2':'both'));$('pad').classList.toggle('show',mode==='walk');$('viewname').textContent=mode==='walk'?'室内漫游 · '+walkLevel+'层':mode==='top'?'俯视平面':'空间总览';$('hint').textContent=mode==='walk'?'WASD / 方向键移动 · 拖动环顾（无碰撞）':mode==='top'?'拖动平移 · 滚轮缩放 · 小地图定位':'拖动旋转 · 滚轮缩放 · 右键拖动平移';dirty=true}
function setmode(m){mode=m;if(m==='orbit'){level=0;$('roof').checked=true;$('cut').checked=false;}if(m==='walk'){if(level)walkLevel=level;if(typeof walkEntryGuard==='function')walkEntryGuard();const ground=(typeof walkGroundAt==='function'?walkGroundAt(eye[0],eye[2],walkLevel):(walkLevel===2?3.6:0));eye[1]=ground+1.6;level=0;$('cut').checked=false;$('walls').checked=true}else if(m==='top'){$('roof').checked=false;dist=20;target=[12.25,level===2?3.6:0,6]}updateUI()}
function setlevel(l){level=l;if(mode==='walk'&&l){walkLevel=l;eye=[l===1?12.25:17.4,l===1?1.42:5.2,l===1?2.25:5.4];if(typeof walkGroundAt==='function')eye[1]=walkGroundAt(eye[0],eye[2],walkLevel)+1.6;yaw=0;level=0}else{target[1]=l===2?3.6:1.6;$('roof').checked=!l}updateUI()}
$('orbit').onclick=()=>setmode('orbit');$('top').onclick=()=>setmode('top');$('walk').onclick=()=>walkEntranceView();$('floor1').onclick=()=>setlevel(1);$('floor2').onclick=()=>setlevel(2);$('both').onclick=()=>setlevel(0);$('home').onclick=()=>{theta=.6;phi=.66;dist=37;target=[12.25,1.6,6];eye=[12.25,1.62,1.05];yaw=0;pitch=0;walkLevel=1;level=0;setmode('orbit')};
for(let k of ['roof','walls','windows','furniture','cut','rails'])$(k).onchange=()=>dirty=true;
let drag=null;cv.oncontextmenu=e=>e.preventDefault();cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,button:e.button};};cv.onpointerup=()=>drag=null;cv.onpointercancel=()=>drag=null;cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={...drag,x:e.clientX,y:e.clientY};if(mode==='walk'){yaw-=dx*.005;pitch=Math.max(-1.35,Math.min(1.35,pitch+dy*.005))}else if(mode==='top'||drag.button===2){target[0]-=dx*dist/cv.clientHeight;target[2]+=dy*dist/cv.clientHeight}else{theta-=dx*.006;phi=Math.max(.08,Math.min(1.48,phi+dy*.006))}};cv.onwheel=e=>{e.preventDefault();dist=Math.max(5,Math.min(85,dist*Math.exp(e.deltaY*.001)))};
let keys={};window.addEventListener('keydown',e=>{if(['INPUT','SELECT'].includes(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(!window.HS_DIRECTION_PAD?.keyboard(k,true))keys[k]=true;if(mode==='walk'&&['arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()});window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(!window.HS_DIRECTION_PAD?.keyboard(k,false))keys[k]=false});window.addEventListener('blur',()=>keys={});if(!window.HS_BOOT_MOBILE)document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.key]=false});
$('entrance').onclick=()=>{walkLevel=1;eye=[12.25,1.62,1.05];yaw=0;pitch=0;level=0;setmode('walk')};
$('stairs').onclick=()=>{let up=walkLevel===1;setmode('walk');let points=[[5.0,1.62,8.3],[5.0,2.9,10.55],[6.8,4.05,10.9],[7.2,5.22,8.35],[7.2,5.22,7.5]];if(!up)points.reverse();travel={points,start:performance.now(),up};eye=[...points[0]];yaw=up?0:Math.PI;pitch=0};
$('map').onclick=e=>{let r=window.HS_FIXED_VIEW?.rect(e.target)||e.target.getBoundingClientRect();e=window.HS_FIXED_VIEW?.point(e)||e;let x=((e.clientX-r.left)/r.width*530-28)/19,z=(240-18-(e.clientY-r.top)/r.height*240)/19;if(mode==='walk'){eye[0]=x;eye[2]=z}else{target[0]=x;target[2]=z}drawMap()};
function goRoom(){
 let v=JSON.parse($('room7').value||'[7,4,1]'),x=v[0],z=v[1],l=v[2],label=$('room7').selectedOptions[0]?.textContent||'选中空间';
 travel=null;selected='';$('roof').checked=l===1?true:false;$('walls').checked=true;$('windows').checked=true;$('furniture').checked=true;
 if(mode==='walk'){
  walkLevel=l;level=0;eye=[x,(l===2?3.6:0)+1.58,z-1.25];yaw=0;pitch=-.10;updateUI();
 }else{
  if(mode!=='orbit')setmode('orbit');
  setlevel(l);target=[x,(l===2?3.6:0)+1.45,z];dist=10.5;theta=.55;phi=.68;updateUI();
 }
 $('viewname').textContent='空间定位 · '+label;drawMap();dirty=true;
}
function groupList(){groups={};for(let o of model.objects)if(o.group){(groups[o.group]??=[]).push(o)}let sel=$('object'),cur=sel.value;sel.innerHTML='';for(let [id,os] of Object.entries(groups)){let opt=document.createElement('option');opt.value=id;opt.textContent=os[0].level+'F · '+id.split('_').slice(1).join('_');sel.append(opt)}if(groups[cur])sel.value=cur;else sel.selectedIndex=-1;choose()}
function choose(){selected=$('object').value;let g=groups[selected];if(!g)return;let o=g[0];$('ex').value=o.center[0];$('ez').value=o.center[2];$('er').value=o.rotation||0;$('ec').value=o.color;$('ew').value=1;$('el').value=1;dirty=true}
$('object').onchange=choose;
$('apply').onclick=()=>{revision++;let g=groups[selected];if(!g)return;let a=g[0],ox=a.center[0],oz=a.center[2],nx=+$('ex').value,nz=+$('ez').value,rot=+$('er').value,dr=(rot-(a.rotation||0))*Math.PI/180,sx=+$('ew').value,sz=+$('el').value;if(![nx,nz,rot,sx,sz].every(Number.isFinite)||sx<=0||sz<=0||sx>4||sz>4)return msg('请输入有效数值');let c=Math.cos(dr),s=Math.sin(dr);for(let o of g){let dx=(o.center[0]-ox)*sx,dz=(o.center[2]-oz)*sz;o.center[0]=nx+dx*c-dz*s;o.center[2]=nz+dx*s+dz*c;o.size[0]*=sx;o.size[2]*=sz;o.rotation=(o.rotation||0)+dr*180/Math.PI;o.color=$('ec').value}choose();msg('家具已更新');queueSave25()};
$('add').onclick=()=>msg('请使用正式资产目录添加家具');
$('del').onclick=()=>remove8();
for(let [id,cat] of [['wallColor','wall'],['frameColor','window'],['roofColor','roof']])$(id).oninput=()=>{for(let o of model.objects)if(o.category===cat&&(cat!=='roof'||o.mat===14))o.color=$(id).value;revision++;dirty=true};
function msg(t){$('msg').textContent=t}
function download(name,data,mime){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('save').onclick=()=>download('双栋住宅_V2.8_方案备份.json',JSON.stringify(sync9(),null,2),'application/json');
function applyV28Rules(){
 // Re-apply the established first-floor tile zoning for older imported backups.
 for(let o of model.objects){
  if(o.category!=='floor'||o.level!==1)continue;
  if(['o0001','o0003'].includes(o.id)){
   o.mat=2;o.sz=.6;o.color='#9b795d';
   o.sample='右栋（西侧）·远山臻木600×1200平缝模拟';
  }
  if(['o0004','o0005','o0006','o0008'].includes(o.id)){
   o.mat=2;o.sz=.6;o.color='#a98767';
   o.sample='左栋（东侧）·莫奈胡桃浅黄8850·600×1200平缝模拟';
  }
  if(o.id==='o0007'){
   o.mat=16;o.color='#af8e7a';
   o.sample='玻璃花房·古堡拼46SMG6621模块化混铺';
  }
  if(o.id==='o0002'){
   o.mat=16;o.color='#af8e7a';o.center=[12.25,-.24,3.86];o.size=[4.98,.12,4.12];
   o.name='中央天井·主体低平台 -0.18m';o.sample='古堡拼46SMG6621·中央天井主体地面·-0.18m';
  }
  if(o.id==='new2033')o.center=[12.25,-.23,1.79];
  if(o.id==='new2036')o.center=[12.25,-.226,1.8];
 }
 // Remove the previously misplaced north-side landing, the false third "beam",
 // and old V2.8 copies before rebuilding fixed architectural elements.
 model.objects=model.objects.filter(o=>![
  'v27_court_landing','v27_court_step_riser','v1853',
  'v28_court_eave_platform','v28_court_level_riser','v42_court_kitchen_landing','v42_court_level_riser',
  'v28_beam_stair_KL6','v28_beam_living_KL12'
 ].includes(o.id));
 let b=model.objects.find(o=>o.id==='v1854');
 if(b){
  b.name='左栋一层结构梁 KL12(1) 240×500 · 位置校正示意';
  b.center=[16.56,3.35,5.04];b.size=[3.64,.50,.24];
  b.color='#aaa79f';b.category='beam';b.level=1;b.mat=0;b.shape='box';b.rotation=0;b.group='';
 }else{
  model.objects.push({id:'v28_beam_living_KL12',name:'左栋一层结构梁 KL12(1) 240×500 · 位置校正示意',center:[16.56,3.35,5.04],size:[3.64,.50,.24],color:'#aaa79f',category:'beam',level:1,mat:0,shape:'box',rotation:0,group:''});
 }
 model.objects.push({id:'v28_beam_stair_KL6',name:'左栋一层结构梁 KL6(1) 240×500 · 楼梯平台处补建示意',center:[16.56,3.35,10.76],size:[3.64,.50,.24],color:'#aaa79f',category:'beam',level:1,mat:0,shape:'box',rotation:0,group:''});
 model.objects.push({id:'v42_court_kitchen_landing',name:'中央天井·西厨外侧完整平台 -0.10m（进深1.5m）',center:[12.25,-.16,6.67],size:[4.98,.12,1.50],color:'#af8e7a',level:1,category:'floor',group:'',rotation:0,shape:'box',mat:16,sz:.6,sample:'古堡拼46SMG6621·西厨外侧平台·-0.10m·进深1.5m'});
 model.objects.push({id:'v42_court_level_riser',name:'中央天井·平台至主体下沉立板80mm',center:[12.25,-.14,5.92],size:[4.98,.08,.045],color:'#8d6c5c',level:1,category:'stair',group:'',rotation:0,shape:'box',mat:16,sample:'古堡拼立板·80mm·横向平行门洞'});
 model.version='2.8';
 model.appVersion='4.2';
}

// 屋顶材质分层还原：现浇楼板(白) + 木梁屋架 + 红瓦坡面(仅红瓦=瓦片材质)，山墙/檐口/天沟恢复白色
function applyRoofMaterials(){
  const src=new Map();
  try{for(const o of ORIGINAL.objects)src.set(o.id,o)}catch(e){}
  for(const o of model.objects){
    const nm=o.name||'';
    if(o.category!=='roof'&&!/红瓦|屋面|瓦片/.test(nm))continue;
    if(/红瓦/.test(nm)){o.color='#704747';o.mat=14;continue;}
    const s=src.get(o.id);
    if(s){
      if(s.mat!==undefined)o.mat=s.mat;
      if(s.color)o.color=s.color;
    }else{
      o.mat=29;o.color='#f5f4ef';
    }
  }
  revision++;dirty=true;
}

// 中央天井地面三标高重建（只改天井地面/立板/材质；墙/门窗/梁柱/楼梯/其它楼板锁定）
function applyCourtyardGround(){
  const dropIds=['v27_court_landing','v27_court_step_riser','v1853',
    'v28_court_eave_platform','v28_court_level_riser'];
  model.objects=model.objects.filter(o=>!dropIds.includes(o.id));
  const byId=Object.fromEntries(model.objects.map(o=>[o.id,o]));
  // 西厨室内 o0003 保持 ±0.000m，原样不动
  // 西厨外侧完整横向平台 -0.100m：宽 4.98m × 进深 1.50m，与西厨门洞平行，木地板同西厨室内
  let landing=byId['v42_court_kitchen_landing'];
  if(!landing){landing={id:'v42_court_kitchen_landing',level:1,category:'floor',shape:'box',rotation:0,group:''};model.objects.push(landing)}
  Object.assign(landing,{
    name:'中央天井·西厨外侧完整平台 -0.10m（进深1.5m）',
    center:[12.25,-0.16,6.67],size:[4.98,0.12,1.50],
    color:'#9b795d',mat:2,sz:.6,
    sample:'右栋·远山臻木·西厨外侧平台·-0.10m·进深1.5m'
  });
  // 平台到主体 80mm 高差：横向立板，与西厨门洞方向平行
  let riser=byId['v42_court_level_riser'];
  if(!riser){riser={id:'v42_court_level_riser',level:1,category:'stair',shape:'box',rotation:0,group:''};model.objects.push(riser)}
  Object.assign(riser,{
    name:'中央天井·平台至主体下沉立板80mm',
    center:[12.25,-0.14,5.92],size:[4.98,0.08,0.045],
    color:'#8d6c5c',mat:16,
    sample:'古堡拼立板·80mm·横向平行门洞'
  });
  // 中央天井主体及大门入口侧延伸地面 -0.180m，沿用现有莱姆石木纹砖（古堡拼46SMG6621）
  const main=byId['o0002'];
  if(main)Object.assign(main,{
    name:'中央天井·主体低平台 -0.18m',
    center:[12.25,-0.24,3.86],size:[4.98,0.12,4.12],
    color:'#af8e7a',mat:16,sz:.6,
    sample:'古堡拼46SMG6621·中央天井主体地面·-0.18m'
  });
  revision++;dirty=true;
}
$('load').onclick=()=>$('file').click();$('file').onchange=async()=>{try{let r=JSON.parse(await $('file').files[0].text());if(!Array.isArray(r.objects)||r.objects.some(o=>!o.color||!(o.shape==='box'&&o.center?.length===3&&o.size?.length===3||o.shape==='mesh'&&o.vertices&&o.faces||o.shape==='asset'&&o.assetKey&&o.center?.length===3&&o.size?.length===3)))throw Error('invalid');revision++;model=r;applyV28Rules();model.version='2.8';model.appVersion='4.2';populateRoomOptions();$('doorSide').textContent=model.doorSide||'旧版';groupList();dirty=true;msg('方案已导入；已应用V4.2中央天井三标高与建筑节点规则');queueSave24()}catch{msg('无法导入：文件不符合方案格式')}};
$('reset').onclick=()=>{if(confirm('还原V4.2家具布局初始方案？未导出的修改将丢失。')){revision++;model=structuredClone(ORIGINAL);model.furnished291=true;populateRoomOptions();$('doorSide').textContent=model.doorSide;groupList();dirty=true;msg('已还原 V4.2 家具布局初始方案')}};
$('gltf').onclick=()=>{let gltf={asset:{version:'2.0',generator:'HomeStudio V4.2'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]};let chunks=[],offset=0,materials={};
function acc(arr,kind){let a=new Float32Array(arr),view=gltf.bufferViews.length;gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:a.byteLength,target:34962});offset+=a.byteLength;chunks.push(new Uint8Array(a.buffer));let idx=gltf.accessors.length,ac={bufferView:view,componentType:5126,count:arr.length/3,type:'VEC3'};if(kind==='POSITION'){ac.min=[0,1,2].map(i=>Math.min(...arr.filter((_,j)=>j%3===i)));ac.max=[0,1,2].map(i=>Math.max(...arr.filter((_,j)=>j%3===i)))}gltf.accessors.push(ac);return idx}
for(let o of model.objects){let v=geometry(o),p=[],n=[];for(let i=0;i<v.length;i+=6){p.push(v[i],v[i+1],-v[i+2]);n.push(v[i+3],v[i+4],-v[i+5])}for(let j=0;j<p.length;j+=9){for(let k=0;k<3;k++){[p[j+3+k],p[j+6+k]]=[p[j+6+k],p[j+3+k]];[n[j+3+k],n[j+6+k]]=[n[j+6+k],n[j+3+k]]}}let c=o.color+(o.category==='glass'?'g':'');if(!(c in materials)){materials[c]=gltf.materials.length;gltf.materials.push({name:o.color,pbrMetallicRoughness:{baseColorFactor:[...rgb(o.color),o.category==='glass'?.17:1],metallicFactor:0,roughnessFactor:.85},alphaMode:o.category==='glass'?'BLEND':'OPAQUE',doubleSided:true})}let mi=gltf.meshes.length;gltf.meshes.push({name:o.name,primitives:[{attributes:{POSITION:acc(p,'POSITION'),NORMAL:acc(n,'NORMAL')},material:materials[c]}]});gltf.scenes[0].nodes.push(gltf.nodes.length);gltf.nodes.push({name:o.name,mesh:mi,extras:{level:o.level,category:o.category,group:o.group,id:o.id}})}
let bytes=new Uint8Array(offset),at=0;for(let c of chunks){bytes.set(c,at);at+=c.length}let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));gltf.buffers.push({byteLength:offset,uri:'data:application/octet-stream;base64,'+btoa(bin)});download('住宅当前方案.gltf',JSON.stringify(gltf),'model/gltf+json');msg('已导出当前三维方案')};
let prev=performance.now();function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-prev)/1000);prev=now;if(revision!==lastPersistRevision24){lastPersistRevision24=revision;queueSave24()}if(mode==='walk'&&travel){let t=Math.min(1,(now-travel.start)/4800)*(travel.points.length-1),i=Math.min(travel.points.length-2,Math.floor(t)),f=t-i;eye=travel.points[i].map((v,j)=>v+(travel.points[i+1][j]-v)*f);let dir=sub(travel.points[i+1],travel.points[i]);yaw=Math.atan2(dir[0],dir[2]);if(t>=travel.points.length-1){walkLevel=travel.up?2:1;travel=null;updateUI()}}else if(mode==='walk'){let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);walkMove(f,r,dt);if(f||r)drawMap()}render()}groupList();dirty=true;updateUI();(document.readyState==='loading'?document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(loop),{once:true}):requestAnimationFrame(loop));
function checkWin(i){travel=null;level=0;walkLevel=i===3?2:1;setmode('walk');$('windows').checked=true;$('furniture').checked=false;let a=[[12.25,1.8,4.05,-Math.PI/2],[12.25,1.8,4.05,Math.PI/2],[22.38,1.8,6.3,0],[21.6,5.4,10.64,Math.PI/2]][i];eye=a.slice(0,3);yaw=a[3];pitch=0;dirty=true;$('viewname').textContent=['天井左墙','天井右墙','一楼左栋后卧朝花房','二楼左栋后卧外侧'][i];$('hint').textContent='650 + '+(i<2?'1400':'1100')+' + 650 mm　窗高 1800 mm · 家具已隐藏'}function visit(i,b){travel=null;level=0;walkLevel=[2,5].includes(i)?2:1;setmode('walk');$('furniture').checked=true;$('windows').checked=true;$('walls').checked=true;selected='';let a=[[20.23,1.65,5.64,-1.98],[23.95,1.53,7.83,-2.09],[19.5,5.17,7.65,-2.24],[4.45,1.65,5.41,1.93],[10.14,1.66,7.63,.83],[4.44,5.15,4,-1.6]][i];eye=a.slice(0,3);yaw=a[3];pitch=-.112;dirty=true;$('viewname').textContent=b.textContent}const opt=(id,arr)=>arr.forEach(([name,c,sz])=>{
let btn=document.createElement('button');btn.innerHTML='<span style="background:'+c+'"></span>'+name;$(id).append(btn);btn.onclick=()=>{
 let q=$('scope').selectedIndex;
 for(let o of model.objects){
 let x=o.center?o.center[0]:o.vertices[0][0];if(q<2&&((x>14.71?0:1)!==q))continue;
 if(o.mat===1){o.color=c;if(sz)o.sz=sz;o.sample=name;delete o.wallTextureKey;delete o.wallTextureName;delete o.wallTextureTint}}
 $('note').textContent=$('scope').value+' · 内墙 · '+name+'（立邦官网色卡色值）';revision++;dirty=true;if(typeof refreshWallTextureButtons==='function')refreshWallTextureButtons()
}})
opt('paint',[['汝窑 NN0148-4','#E4DFD9'],['可可蛋奶 NN0907-4','#ECE4D8'],['蜜合色 OW026-4','#F5F2E8'],['缅甸翡翠 NN0305-4','#D9D0C4'],['春雨 ON0058-4','#E8DDCE'],['新瓷 NN3801-4','#ECE5D4'],['霜竹青 NN0307-4','#C0B7AE'],['榉木白 NN0163-4','#CEC3B3'],['锡兰象牙 NN4760-4','#DFCFB2'],['杏子灰 OW067-4','#E5E0D6'],['霜花白 OW041-4','#F0F1ED'],['牛津白 NN7801-4','#DFE3DE'],['虔诚 YN3007-4','#FFFBEB'],['菱花白 OW025-4','#F3F0EA'],['象牙白 OW038-4','#F5F1E8']])
function addFloorSwatches(id,items,side){
 items.forEach(([name,color,code])=>{
  let btn=document.createElement('button');btn.innerHTML='<span style="background:'+color+'"></span>'+name;$(id).append(btn);
  btn.onclick=()=>{
   for(let o of model.objects){
    if(o.category!=='floor'||o.level!==1||o.mat!==2)continue;
    let x=o.center?.[0]??o.vertices?.[0]?.[0]??0;
    if(side==='left'&&x<=14.71)continue;
    if(side==='right'&&x>14.71)continue;
    o.color=color;o.sz=.6;o.sample=name+' · '+code+' · 600×1200平缝模拟';
   }
   $('note').textContent=(side==='left'?'左栋（东侧）':'右栋（西侧）')+' · '+name+'（屏幕试色，非色卡校准）';revision++;dirty=true;
  };
 });
}
addFloorSwatches('tileLeft',[
 ['莫奈胡桃·浅黄 8850','#a98767','K01268850MAN'],
 ['莫奈胡桃·深黄 8851','#98704f','K01268851MAN'],
 ['莫奈胡桃·棕色 8852','#805b45','K01268852MAN']
],'left');
addFloorSwatches('tileRight',[
 ['远山臻木 K01228952MAN','#9c795f','色号待图册核实'],
 ['远山臻木 K01228953MAN','#a88669','色号待图册核实'],
 ['远山臻木 K01228954MAN','#89684f','色号待图册核实'],
 ['远山臻木 K09158953MAN','#ad8b6e','色号待图册核实'],
 ['远山臻木 K09158954MAN','#967253','色号待图册核实']
],'right');
function steps(j){travel=null;walkLevel=1;setmode('walk');eye=[j?16.39:6.05,1.53,j?5.46:6.16];yaw=0;pitch=.01;$('rails').checked=true;selected='';dirty=true}
function run(j){let up=walkLevel===1;setmode('walk');let a=j?15.46:4.96,b=j?17.66:7.24;let points=[[a,1.6,j?6.92:7.75],[a,2.56,j?8.56:9.1],[a,j?3.56:3.02,10.55],[a+.4,j?3.56:3.19,10.87],[b-.4,4.12,10.87],[b,4.2,10.48],[b,5.2,j?8.89:8.62],[b,5.2,j?8.18:7.69]];if(!up)points.reverse();travel={points,start:performance.now(),up};eye=[...points[0]];pitch=-.39}
$('stairs').onclick=()=>run(eye[0]>14.7?1:0)
visit(0,{textContent:'左栋 · 原木与陶土'});pitch=-.112
function review(k){
travel=null;level=0;selected='';$('roof').checked=true;$('walls').checked=true;$('windows').checked=true;$('cut').checked=false;$('furniture').checked=true;walkLevel=k===3?2:1;
if(k===2){setmode('orbit');theta=.88;phi=.72;dist=18;target=[19.65,5.35,6.8]}
else{setmode('walk');let a=[[20.96,1.59,6.84,Math.PI/2,0],[28.51,1.76,6.88,-Math.PI/2,-.035],[],[22.52,5.03,2.24,.05,.24]][k];eye=a.slice(0,3);yaw=a[3];pitch=a[4]}
updateUI();$('viewname').textContent=['花房 · 向外看','花房 · 从外看','左栋 · 露台坡屋面','露台 · 向花房看'][k]}
function swapDoor(){revision++;for(let o of model.objects)if(o.flip)o.center[2]=13.76-o.center[2];let a=model.doorSide==='室内看右门';model.doorSide=a?'室内看左门':'室内看右门';let w=model.wallSchedule.find(w=>w.name==='右山墙');w.openings.splice(0,2,...(a?[[4.395,2.52,.54,2.68,'W'],[6.815,.95,0,3.22,'D']]:ORIGINAL.wallSchedule.find(w=>w.name==='右山墙').openings.slice(0,2)));$('doorSide').textContent=model.doorSide;dirty=true}
const assets={};
Object.assign(assets,{"藤木单椅":[{"id":"n0","name":"藤木单椅","level":1,"center":[0,0.405,0],"size":[0.62,0.1,0.62],"category":"furniture","shape":"box","color":"#d7c7ad","mat":4,"group":"lib_藤木单椅","rotation":0,"round":0.05},{"id":"n1","name":"藤木单椅","level":1,"center":[0,0.72,-0.245],"size":[0.62,0.58,0.12],"category":"furniture","shape":"box","color":"#d7c7ad","mat":4,"group":"lib_藤木单椅","rotation":0,"round":0.06},{"id":"n2","name":"藤木单椅","level":1,"center":[0,0.57,-0.285],"size":[0.54,0.08,0.1],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.025},{"id":"n3","name":"藤木单椅","level":1,"center":[-0.245,0.205,-0.245],"size":[0.055,0.4,0.055],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018},{"id":"n4","name":"藤木单椅","level":1,"center":[0.245,0.205,-0.245],"size":[0.055,0.4,0.055],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018},{"id":"n5","name":"藤木单椅","level":1,"center":[-0.245,0.205,0.245],"size":[0.055,0.4,0.055],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018},{"id":"n6","name":"藤木单椅","level":1,"center":[0.245,0.205,0.245],"size":[0.055,0.4,0.055],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018},{"id":"n7","name":"藤木单椅","level":1,"center":[-0.285,0.56,0],"size":[0.06,0.07,0.53],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018},{"id":"n8","name":"藤木单椅","level":1,"center":[0.285,0.56,0],"size":[0.06,0.07,0.53],"category":"furniture","shape":"box","color":"#9a7049","mat":3,"group":"lib_藤木单椅","rotation":0,"round":0.018}],"原木边柜":[{"id":"n0","name":"原木边柜","level":1,"center":[0,0.34,0],"size":[1.3,0.62,0.4],"category":"furniture","shape":"box","color":"#b78e60","mat":3,"group":"lib_原木边柜","rotation":0,"round":0.025},{"id":"n1","name":"原木边柜","level":1,"center":[0,0.68,0],"size":[1.36,0.07,0.45],"category":"furniture","shape":"box","color":"#c49a68","mat":3,"group":"lib_原木边柜","rotation":0,"round":0.025},{"id":"n2","name":"原木边柜","level":1,"center":[-0.32,0.35,0.205],"size":[0.58,0.52,0.018],"category":"furniture","shape":"box","color":"#c7a477","mat":3,"group":"lib_原木边柜","rotation":0,"round":0.012},{"id":"n3","name":"原木边柜","level":1,"center":[0.32,0.35,0.205],"size":[0.58,0.52,0.018],"category":"furniture","shape":"box","color":"#c7a477","mat":3,"group":"lib_原木边柜","rotation":0,"round":0.012},{"id":"n4","name":"原木边柜","level":1,"center":[0,0.35,0.22],"size":[0.025,0.08,0.025],"category":"furniture","shape":"box","color":"#70533b","mat":0,"group":"lib_原木边柜","rotation":0,"round":0.01}],"藤编收纳篮":[{"id":"n0","name":"藤编收纳篮","level":1,"center":[0,0.22,0],"size":[0.42,0.44,0.42],"category":"furniture","shape":"box","color":"#b88b5a","mat":0,"group":"lib_藤编收纳篮","rotation":0,"cyl":0.82},{"id":"n1","name":"藤编收纳篮","level":1,"center":[0,0.45,0],"size":[0.45,0.055,0.45],"category":"furniture","shape":"box","color":"#d1b184","mat":0,"group":"lib_藤编收纳篮","rotation":0,"cyl":0.95}],"阅读落地灯":[{"id":"n0","name":"阅读落地灯","level":1,"center":[0,0.035,0],"size":[0.3,0.07,0.3],"category":"furniture","shape":"box","color":"#8b6a48","mat":0,"group":"lib_阅读落地灯","rotation":0,"cyl":1},{"id":"n1","name":"阅读落地灯","level":1,"center":[0,0.76,0],"size":[0.035,1.42,0.035],"category":"furniture","shape":"box","color":"#8b6a48","mat":0,"group":"lib_阅读落地灯","rotation":0,"cyl":1},{"id":"n2","name":"阅读落地灯","level":1,"center":[0,1.48,0],"size":[0.34,0.4,0.34],"category":"furniture","shape":"box","color":"#e8ddc8","mat":17,"group":"lib_阅读落地灯","rotation":0,"cyl":0.78}],"桌面台灯":[{"id":"n0","name":"桌面台灯","level":1,"center":[0,0.035,0],"size":[0.2,0.07,0.2],"category":"furniture","shape":"box","color":"#98734d","mat":0,"group":"lib_桌面台灯","rotation":0,"cyl":1},{"id":"n1","name":"桌面台灯","level":1,"center":[0,0.2,0],"size":[0.035,0.32,0.035],"category":"furniture","shape":"box","color":"#98734d","mat":0,"group":"lib_桌面台灯","rotation":0,"cyl":1},{"id":"n2","name":"桌面台灯","level":1,"center":[0,0.39,0],"size":[0.25,0.22,0.25],"category":"furniture","shape":"box","color":"#eee1c9","mat":17,"group":"lib_桌面台灯","rotation":0,"cyl":0.78}],"陶盆绿植":[{"id":"n0","name":"陶盆绿植","level":1,"center":[0,0.18,0],"size":[0.4,0.36,0.4],"category":"furniture","shape":"box","color":"#b66f4e","mat":0,"group":"lib_陶盆绿植","rotation":0,"cyl":0.88},{"id":"n1","name":"陶盆绿植","level":1,"center":[0,0.37,0],"size":[0.43,0.055,0.43],"category":"furniture","shape":"box","color":"#d0a07a","mat":0,"group":"lib_陶盆绿植","rotation":0,"cyl":0.96},{"id":"n2","name":"陶盆绿植","level":1,"center":[0,0.82,0],"size":[0.055,0.88,0.055],"category":"furniture","shape":"box","color":"#6d6840","mat":0,"group":"lib_陶盆绿植","rotation":0,"cyl":1},{"id":"n3","name":"陶盆绿植","level":1,"center":[-0.12,1.22,0.02],"size":[0.42,0.48,0.42],"category":"furniture","shape":"box","color":"#75835e","mat":4,"group":"lib_陶盆绿植","rotation":0,"round":0.05,"cyl":0.72},{"id":"n4","name":"陶盆绿植","level":1,"center":[0.15,1.38,-0.04],"size":[0.42,0.5,0.42],"category":"furniture","shape":"box","color":"#89936b","mat":4,"group":"lib_陶盆绿植","rotation":0,"round":0.05,"cyl":0.72}],"北墙攀援花架":[{"id":"n0","name":"北墙攀援花架","level":1,"center":[-0.58,1.0,0],"size":[0.055,2.0,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n1","name":"北墙攀援花架","level":1,"center":[0.58,1.0,0],"size":[0.055,2.0,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n2","name":"北墙攀援花架","level":1,"center":[0,0.12,0],"size":[1.22,0.055,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n3","name":"北墙攀援花架","level":1,"center":[0,0.62,0],"size":[1.22,0.045,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n4","name":"北墙攀援花架","level":1,"center":[0,1.12,0],"size":[1.22,0.045,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n5","name":"北墙攀援花架","level":1,"center":[0,1.62,0],"size":[1.22,0.045,0.07],"category":"furniture","shape":"box","color":"#9a744c","mat":3,"group":"lib_北墙攀援花架","rotation":0,"round":0.012},{"id":"n6","name":"北墙攀援花架","level":1,"center":[-0.28,0.48,0.07],"size":[0.3,0.48,0.1],"category":"furniture","shape":"box","color":"#75845c","mat":4,"group":"lib_北墙攀援花架","rotation":0,"round":0.06,"cyl":0.65},{"id":"n7","name":"北墙攀援花架","level":1,"center":[0.24,0.78,0.07],"size":[0.32,0.52,0.1],"category":"furniture","shape":"box","color":"#829064","mat":4,"group":"lib_北墙攀援花架","rotation":0,"round":0.06,"cyl":0.65},{"id":"n8","name":"北墙攀援花架","level":1,"center":[-0.18,1.08,0.07],"size":[0.3,0.48,0.1],"category":"furniture","shape":"box","color":"#687c50","mat":4,"group":"lib_北墙攀援花架","rotation":0,"round":0.06,"cyl":0.65},{"id":"n9","name":"北墙攀援花架","level":1,"center":[0.32,1.42,0.07],"size":[0.32,0.52,0.1],"category":"furniture","shape":"box","color":"#879268","mat":4,"group":"lib_北墙攀援花架","rotation":0,"round":0.06,"cyl":0.65},{"id":"n10","name":"北墙攀援花架","level":1,"center":[-0.34,1.66,0.07],"size":[0.28,0.42,0.1],"category":"furniture","shape":"box","color":"#75845c","mat":4,"group":"lib_北墙攀援花架","rotation":0,"round":0.06,"cyl":0.65}],"月季陶盆":[{"id":"n0","name":"月季陶盆","level":1,"center":[0,0.18,0],"size":[0.4,0.36,0.4],"category":"furniture","shape":"box","color":"#b66f4e","mat":0,"group":"lib_月季陶盆","rotation":0,"cyl":0.88},{"id":"n1","name":"月季陶盆","level":1,"center":[0,0.37,0],"size":[0.43,0.055,0.43],"category":"furniture","shape":"box","color":"#d0a07a","mat":0,"group":"lib_月季陶盆","rotation":0,"cyl":0.96},{"id":"n2","name":"月季陶盆","level":1,"center":[0,0.78,0],"size":[0.035,0.82,0.035],"category":"furniture","shape":"box","color":"#6f794c","mat":0,"group":"lib_月季陶盆","rotation":0,"cyl":1},{"id":"n3","name":"月季陶盆","level":1,"center":[-0.12,1.1,0],"size":[0.34,0.42,0.34],"category":"furniture","shape":"box","color":"#77845b","mat":4,"group":"lib_月季陶盆","rotation":0,"round":0.05,"cyl":0.72},{"id":"n4","name":"月季陶盆","level":1,"center":[0.15,1.3,0.02],"size":[0.36,0.42,0.36],"category":"furniture","shape":"box","color":"#839066","mat":4,"group":"lib_月季陶盆","rotation":0,"round":0.05,"cyl":0.72},{"id":"n5","name":"月季陶盆","level":1,"center":[-0.16,1.46,0.08],"size":[0.16,0.16,0.16],"category":"furniture","shape":"box","color":"#d98f91","mat":0,"group":"lib_月季陶盆","rotation":0,"cyl":1},{"id":"n6","name":"月季陶盆","level":1,"center":[0.12,1.54,-0.05],"size":[0.17,0.17,0.17],"category":"furniture","shape":"box","color":"#d9a0a0","mat":0,"group":"lib_月季陶盆","rotation":0,"cyl":1}],"低矮书架":[{"id":"n0","name":"低矮书架","level":1,"center":[0,0.08,0],"size":[1.5,0.08,0.34],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.015},{"id":"n1","name":"低矮书架","level":1,"center":[0,0.52,0],"size":[1.5,0.06,0.34],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.015},{"id":"n2","name":"低矮书架","level":1,"center":[0,0.98,0],"size":[1.5,0.07,0.34],"category":"furniture","shape":"box","color":"#c49a68","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.015},{"id":"n3","name":"低矮书架","level":1,"center":[-0.72,0.53,0],"size":[0.06,1.0,0.34],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.015},{"id":"n4","name":"低矮书架","level":1,"center":[0.72,0.53,0],"size":[0.06,1.0,0.34],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.015},{"id":"n5","name":"低矮书架","level":1,"center":[0,0.53,0],"size":[0.05,0.9,0.32],"category":"furniture","shape":"box","color":"#b58a5b","mat":3,"group":"lib_低矮书架","rotation":0,"round":0.01}],"玄关换鞋凳":[{"id":"n0","name":"玄关换鞋凳","level":1,"center":[0,0.42,0],"size":[1.05,0.1,0.38],"category":"furniture","shape":"box","color":"#c49a68","mat":3,"group":"lib_玄关换鞋凳","rotation":0,"round":0.025},{"id":"n1","name":"玄关换鞋凳","level":1,"center":[-0.43,0.2,-0.12],"size":[0.06,0.4,0.06],"category":"furniture","shape":"box","color":"#98724c","mat":3,"group":"lib_玄关换鞋凳","rotation":0,"round":0.015},{"id":"n2","name":"玄关换鞋凳","level":1,"center":[0.43,0.2,-0.12],"size":[0.06,0.4,0.06],"category":"furniture","shape":"box","color":"#98724c","mat":3,"group":"lib_玄关换鞋凳","rotation":0,"round":0.015},{"id":"n3","name":"玄关换鞋凳","level":1,"center":[-0.43,0.2,0.12],"size":[0.06,0.4,0.06],"category":"furniture","shape":"box","color":"#98724c","mat":3,"group":"lib_玄关换鞋凳","rotation":0,"round":0.015},{"id":"n4","name":"玄关换鞋凳","level":1,"center":[0.43,0.2,0.12],"size":[0.06,0.4,0.06],"category":"furniture","shape":"box","color":"#98724c","mat":3,"group":"lib_玄关换鞋凳","rotation":0,"round":0.015}],"自然圆餐桌":[{"id":"n0","name":"自然圆餐桌","level":1,"center":[0,0.72,0],"size":[0.92,0.07,0.92],"category":"furniture","shape":"box","color":"#c49a68","mat":3,"group":"lib_自然圆餐桌","rotation":0,"cyl":1},{"id":"n1","name":"自然圆餐桌","level":1,"center":[0,0.38,0],"size":[0.16,0.68,0.16],"category":"furniture","shape":"box","color":"#9b744d","mat":3,"group":"lib_自然圆餐桌","rotation":0,"cyl":1},{"id":"n2","name":"自然圆餐桌","level":1,"center":[0,0.06,0],"size":[0.58,0.08,0.58],"category":"furniture","shape":"box","color":"#9b744d","mat":3,"group":"lib_自然圆餐桌","rotation":0,"cyl":1}]});
function tour(i){travel=null;level=0;walkLevel=1;selected='';setmode('walk');$('furniture').checked=true;$('windows').checked=true;$('roof').checked=true;
let a=[[12.25,1.49,1.52,0,-.085],[18.95,1.47,6.67,1.55,-.125],[9.49,1.48,9.21,-.91,-.099],[17.67,1.52,7.24,-.22,-.125],[20.65,1.57,4.59,2.52,-.18],[10.15,1.61,7.82,.83,-.19]][i];eye=a.slice(0,3);yaw=a[3];pitch=a[4];$('viewname').textContent=['露天天井 · -0.100','花房 · -0.100','右栋卫浴 · 东侧门','左栋储物库 · 120 墙','左栋 · 中厨','右栋 · 西厨'][i];dirty=true}
function fit(key){
let i=$('house').selectedIndex,tag=/竹编吊灯|纸灯笼|吊灯/.test(key)?'吊灯':/茶几|圆几/.test(key)?'茶几':'单品',id='sel'+Date.now()+'_'+key;
let [x,y,z]=[[17.17,0,4],[7.33,0,4],[12.94,-.1,5.35],[22.93,-.1,6.03]][i];
if(i<2&&tag!=='单品'){
let a=tag==='吊灯';if(a)x=i?7:17.5;
model.objects=model.objects.filter(o=>o.slot!==i+tag&&o.group!== (a?(i?'natural_右栋客厅_竹编吊灯':'natural_左栋客厅_竹编吊灯'):(i?'f802_右栋客厅茶几':'f821_左栋客厅茶几')))
}else if(i<2){x=i?6:18.52;z=5.62}
if(i>1&&tag==='吊灯'){msg('请选择有室内吊点的客厅');return}
if(i===3&&key==='北墙攀援花架'){x=21.35;z=8.30}
if(i===3&&key==='月季陶盆'){x=23.62;z=8.00}
if(i===3&&key==='陶盆绿植'){x=22.8;z=7.9}
assets[key].forEach((o,k)=>{let b=structuredClone(o);b.group=id;b.id=id+'-'+k;b.center=add(b.center,[x,y,z]);b.slot=i+tag;model.objects.push(b)});
revision++;groupList();$('object').value=id;choose();dirty=true;msg(key+' 已布置，编辑家具可移位')
}
const galleryKeys=['松木茶几','洞石圆几','开放边几','竹编吊灯','纸灯笼','陶罐白花','藤木单椅','原木边柜','藤编收纳篮','阅读落地灯','桌面台灯','陶盆绿植','北墙攀援花架','月季陶盆'];
for(let key of galleryKeys){let e=document.createElement('button');e.textContent='＋  '+key;e.onclick=()=>fit(key);$('gallery').append(e)}
function chooseSun(i){if(Number(i)===20){setNatural(false);return;}solarIndex=Math.max(0,Math.min(19,Math.floor(Number(i)||0)));$("tm").value=String(solarIndex);$("lightSelect").value=String(solarIndex);dirty=true;window.HS_SYNC_LIGHT_CONTROLS?.()}
function exterior(){travel=null;level=0;selected='';setmode('orbit');$('roof').checked=true;$('walls').checked=true;$('windows').checked=true;theta=.36;phi=.65;dist=39;target=[12.25,3.3,6];dirty=true;$('viewname').textContent='完整屋顶 · 南向总览'}
function sunTop(){$('drop7').checked=false;travel=null;level=0;selected='';setmode('top');$('walls').checked=true;$('roof').checked=false;target=[12.25,1.6,6];dist=28;dirty=true;$('viewname').textContent='俯视采光 · 屋顶仍遮光'}
exterior()
let undo7=[],serial7=0;
const catalog7=['a1086','a1270','c7','c17.5','f621','f657','f627','f655','f711','f741','f782','f783','f795','f814','f807','f826','f835','f884','f840','f889','gf','gp','p7_窗前盆栽','p17.5_窗前盆栽',...Object.keys(assets)];
function items7(key){
 if(key&&key.startsWith('kit:')){
  let n=key.slice(4),k=kit8[n];if(!k)return[];
  return Object.keys(k.f).map((m,i)=>({kit8:n,part8:m,id:'lib_'+n+'-'+i,name:n,group:'lib_'+n,level:1,shape:'box',center:[0,0,0],size:k.size.slice(),rotation:0,category:'furniture',mat:m.startsWith('wood')?3:4,color:({wood:'#bb885c',woodDark:'#71462c',plant:'#70845b',metal:'#887f72',metalDark:'#393531',metalLight:'#ccc9c2',carpetWhite:'#efe8d8',carpet:'#b49a80',carpetBlue:'#788e91',carpetDarker:'#896e54',glass:'#9ab3b4'})[m]||'#eee4cd'}));
 }
 if(assets[key])return assets[key];
 return ORIGINAL.objects.filter(o=>o.group&&(o.group===key||o.group.startsWith(key+'_'))&&o.center&&o.category==='furniture')
}
for(let k of catalog7){let os=items7(k);if(!os.length)continue;let opt=document.createElement('option');opt.value=k;opt.textContent=assets[k]?k:os[0].group.split('_').slice(1).join(' ');$('library7').append(opt)}

function keep7(){undo7.push(structuredClone(model.objects));if(undo7.length>8)undo7.shift()}
function back7(){if(!undo7.length)return msg('没有可撤销的布置');model.objects=undo7.pop();revision++;selected='';groupList();dirty=true}
function place7(g,x,z,l){let base=g[0].level===2?3.6:0,low=(x>9.76&&x<14.74&&z>1.8&&z<7.42)||(x>20.26&&x<24.5&&z>5.04&&z<8.72);
let dx=x-g[0].center[0],dz=z-g[0].center[2],dy=(l===2?3.6:low?-.1:0)-Math.min(...g.map(o=>o.center[1]-o.size[1]/2));for(let o of g){o.center=add(o.center,[dx,dy,dz]);o.level=l}revision++;dirty=true}
function hsNativeTemplate(raw){if(!raw?.length)return null;const defs=(window.HS_ASSET_REGISTRY?.entries.map(e=>e.asset)||JSON.parse(document.getElementById("homestudio-studio-data").textContent).assets).filter(a=>a.nativeGeometry),g=raw[0].group;let a=defs.find(a=>a.nativeGeometry.originalGroup===g&&raw.every(p=>p.group===g));if(!a&&raw.every(p=>p.kit8&&p.kit8===raw[0].kit8)){const signature=ps=>ps.map(p=>p.kit8+":"+p.part8).sort().join("|");a=defs.find(a=>a.nativeGeometry.parts.every(p=>p.kit8)&&signature(a.nativeGeometry.parts)===signature(raw));}return a||null;}
function new7(copy=false){
 const W=window.HS_WORLD_CONTEXT,r=W?.get(),picked=groups[$("object").value],o=picked?.[0];
 if(copy&&o?.assetKey&&r){addCC0Asset(o.assetKey,{scale:o.assetScale||1,rot:o.rotation||0}).catch(e=>msg(e.message));return;}
 if(!r||r.domain!=="building"||r.editable===false||r.editableFurniture===false)return msg("原手绘家具只允许添加或复制到可编辑建筑空间");
 let a,src;
 const defs=(window.HS_ASSET_REGISTRY?.entries.map(e=>e.asset)||JSON.parse(document.getElementById("homestudio-studio-data").textContent).assets).filter(a=>a.nativeGeometry);
 if(copy&&o?.hsNativePart!=null){a=defs.find(a=>a.assetId===o.assetId);src=picked;}
 else if(!copy){a=hsNativeTemplate(items7($("library7").value));src=a?.nativeGeometry.parts;}
 if(!a||!src?.length||src.length!==a.nativeGeometry.parts.length)return msg("此旧素材尚未登记为可保存资产，请选择正式模型或已登记的手绘家具");
 try{return hsPlaceNative(a,src,r,true)}catch(e){return msg(e.message)}
}
function hsPlaceNative(a,src,r,preview=false){
 const W=window.HS_WORLD_CONTEXT;
 if(!r||r.domain!=="building"||r.editable===false||r.editableFurniture===false)throw Error("原手绘家具只允许添加到可编辑建筑空间");
 if(!a?.nativeGeometry||!src?.length||src.length!==a.nativeGeometry.parts.length)throw Error("原手绘资产定义不完整");
 const id="native-copy-"+crypto.randomUUID(),g=structuredClone(src),[x,z]=W.center(r);
 g.forEach((p,i)=>{delete p.slot;delete p.assetKey;p.id=id+"-"+i;p.group=id;p.instanceId=id;p.assetId=a.assetId;p.hsNativePart=i;p.hsLayoutInstanceId=id;p.hsSpaceId=r.id;p.spaceId=r.id;p.roomId=r.id;p.ownerId=r.id;p.domain="building";});
 place7(g,x,z,r.level);if(!legalPlacement(g))throw Error("当前空间没有合法的手绘家具落位位置，请换空间");
 keep7();model.objects.push(...g);groupList();$("object").value=id;choose();dirty=true;msg("已添加："+a.name);if(preview)edit7();return id;
}
let carry7=null;
function edit7(){let g=groups[$('object').value],W=window.HS_WORLD_CONTEXT;if(!g?.length||g.some(o=>o.category!=='furniture'||!o.center))return msg('请选家具');let owner=W?.owner(g[0]);if(!owner||owner.editable===false||owner.editableFurniture===false||g.some(o=>W.owner(o)?.id!==owner.id))return msg('物品没有可编辑的正式空间');if(mode==='walk'&&W.get()?.id!==owner.id)return msg('请先进入物品所在空间');W.select(owner.id,false);choose();setmode('top');level=g[0].level;target=[g[0].center[0],owner.domain==='ground'?hsGroundY(owner.id):cc0FloorYAt(g[0].center[0],g[0].center[2],level),g[0].center[2]];dist=9;$('furniture').checked=true;$('drop7').checked=true;carry7={g,start:g.map(o=>o.center.slice()),ownerId:owner.id,domain:owner.domain,snap:structuredClone(model.objects),x:g[0].center[0],z:g[0].center[2],changed:false};updateUI();msg('已捡起家具，移动鼠标预览，左键放置，右键或 Esc 取消')}
let carryDown7=cv.onpointerdown,carryMove7=cv.onpointermove,carryUp7=cv.onpointerup;
function carryNext(e){let r=window.HS_FIXED_VIEW?.rect(cv)||cv.getBoundingClientRect();e=window.HS_FIXED_VIEW?.point(e)||e;let x=target[0]+(e.clientX-r.left-r.width/2)*dist/r.height,z=target[2]-(e.clientY-r.top-r.height/2)*dist/r.height,dx=x-carry7.start[0][0],dz=z-carry7.start[0][2];return carry7.g.map((o,i)=>({...o,center:[carry7.start[i][0]+dx,carry7.start[i][1],carry7.start[i][2]+dz]}))}
function cancelCarry(){if(!carry7)return;carry7.g.forEach((o,i)=>o.center=carry7.start[i].slice());carry7=null;$('drop7').checked=false;choose();dirty=true;rebuild();msg('已取消放置')}
cv.onpointerdown=e=>{if(!carry7)return carryDown7?.(e);if(e.button===2){cancelCarry();return}if(e.button!==0)return;let next=carryNext(e),W=window.HS_WORLD_CONTEXT,r=W.byId(carry7.ownerId);if(W.get()?.id!==r.id||!next.every(o=>W.contains(r,o.center[0],o.center[2]))||!legalPlacement(next)){msg('这里无法放置');return}undo7.push(carry7.snap);while(undo7.length>8)undo7.shift();carry7.g.forEach((o,j)=>o.center=next[j].center);if(carry7.domain==='ground')hsSnapGroundGroup(carry7.g,carry7.ownerId);else for(let i=0;i<carry7.g.length;i++){let o=carry7.g[i],st=carry7.start[i];o.center[1]+=cc0FloorYAt(o.center[0],o.center[2],o.level)-cc0FloorYAt(st[0],st[2],o.level)}carry7=null;$('drop7').checked=false;choose();revision++;dirty=true;queueSave25();rebuild();msg('家具已放置')};
cv.onpointermove=e=>{if(!carry7)return carryMove7?.(e);let next=carryNext(e);carry7.g.forEach((o,j)=>o.center=next[j].center);carry7.changed=true;dirty=true;rebuild()};
cv.onpointerup=e=>{if(!carry7)return carryUp7?.(e)};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&carry7)cancelCarry()});
function turn7(){let g=groups[$('object').value];if(!g||g.some(o=>o.category!=='furniture'))return;keep7();let [x,y,z]=g[0].center;for(let o of g){o.center=[x-o.center[2]+z,o.center[1],z+o.center[0]-x];o.rotation=(o.rotation||0)+90}choose();revision++;queueSave25()}
const kit8={};
for(let k of Object.keys(kit8)){let opt=new Option(k+' · 基础家具','kit:'+k);$('library7').append(opt)}
let moving8=null;
for(let k of Object.keys(kit8)){let a=document.createElement('option');a.value=a.textContent=k;$('pick8').append(a)}
function geo8(o){let k=kit8[o.kit8],r=o.rotation*Math.PI/180,c=Math.cos(r),s=Math.sin(r),pts=k.v.map(([x,y,z])=>{x*=o.size[0]/k.size[0];z*=o.size[2]/k.size[2];return add(o.center,[x*c-z*s,y,x*s+z*c])});return geometry({shape:'mesh',vertices:pts,faces:k.f[o.part8]})}
function plan8(l){setmode('top');level=l;target=[12.25,l===2?3.6:0,6.3];dist=Math.max(15,26*cv.clientHeight/cv.clientWidth);$('drop7').checked=false;$('furniture').checked=true;updateUI()}
function add8(){let n=$('pick8').value,k=kit8[n],id='kit'+Date.now()+'_'+n;if(mode!=='top'||!level)plan8(mode==='walk'?walkLevel:level||1);keep7();
let g=Object.keys(k.f).map((m,i)=>({kit8:n,part8:m,id:id+'-'+i,name:n,group:id,level,shape:'box',center:[0,0,0],size:k.size.slice(),rotation:0,category:'furniture',mat:m.startsWith('wood')?3:4,color:({wood:'#bb885c',woodDark:'#71462c',plant:'#70845b',metal:'#887f72',metalDark:'#393531',metalLight:'#ccc9c2',carpetWhite:'#efe8d8',carpet:'#b49a80',carpetBlue:'#788e91',carpetDarker:'#896e54',glass:'#9ab3b4'})[m]||'#eee4cd'}));place7(g,target[0],target[2],level);model.objects.push(...g);revision++;groupList();$('object').value=id;choose()}
const FIXED_GROUPS25=new Set(['fixed_右栋西厨完整一字型组合','fixed_左栋中厨下柜与水槽组合']);
function remove8(){let g=groups[selected];if(!g||g.some(o=>o.category!=='furniture'))return msg('请先点击家具');if(FIXED_GROUPS25.has(selected))return msg('这是固定厨房组合：为避免误删，当前版本只允许整组移动/旋转，不允许删除单个部件。');keep7();model.objects=model.objects.filter(o=>o.group!==selected);selected='';groupList();revision++;dirty=true;queueSave25()}
let down8=cv.onpointerdown,up8=cv.onpointerup,move8=cv.onpointermove;
function xy8(e){let r=window.HS_FIXED_VIEW?.rect(cv)||cv.getBoundingClientRect();e=window.HS_FIXED_VIEW?.point(e)||e;return [target[0]+(e.clientX-r.left-r.width/2)*dist/r.height,target[2]-(e.clientY-r.top-r.height/2)*dist/r.height]}
cv.onpointerdown=e=>{if(mode!=='top'||!level||e.button!==0||$('drop7').checked)return down8(e);let [x,z]=xy8(e),hit=null,best=1e6;for(let o of model.objects){if(o.level!==level||!o.group||!o.center||o.category!=='furniture'||o.center[1]-(level-1)*3.6>2.35)continue;
let dx=x-o.center[0],dz=z-o.center[2],a=o.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),[w,h,t]=o.size;if(Math.abs(dx*c+dz*s)>w/2+.04||Math.abs(dz*c-dx*s)>t/2+.04)continue;let v=w*t+(o.group===selected?-100:0);if(v<best){hit=o;best=v}}
if(!hit)return down8(e);let g=groups[hit.group];if(!g||g.some(o=>!o.center))return;cv.setPointerCapture(e.pointerId);$('object').value=hit.group;choose();moving8={g,x,z,start:g.map(o=>o.center.slice()),changed:false};};
cv.onpointermove=e=>{if(!moving8)return move8(e);let [x,z]=xy8(e),m=moving8;if(!m.changed){keep7();m.changed=true}m.g.forEach((o,i)=>{let [a,b,c]=m.start[i];o.center=[a+x-m.x,b,c+z-m.z]});dirty=true};
cv.onpointerup=cv.onpointercancel=e=>{if(moving8){let m=moving8;moving8=null;if(m.changed){let [x,y,z]=m.g[0].center,low=(a,b)=>level===1&&((a>9.76&&a<14.74&&b>1.8&&b<7.42)||(a>20.26&&a<24.5&&b>5.04&&b<8.72))?-.1:0;for(let o of m.g)o.center[1]+=low(x,z)-low(m.start[0][0],m.start[0][2]);revision++}choose();dirty=true;queueSave25()}up8(e)};
function bath8(i){tour(0);walkLevel=i<3?1:2;let v=[[1.91,6.39,.05],[7.72,10.35,-.63],[19.85,10.32,-.34],[2.54,6.48,-1.3],[8.48,9.02,.32],[19.85,10.32,-.34]][i];eye=[v[0],i<3?1.55:5.1,v[1]];yaw=v[2];pitch=-.59;updateUI()}

// V2.8：位置固定，仅通过四季时刻选择器查看日照。
// 替换 turn7 与尺寸交互
const FURNITURE_ASSETS=window.FURNITURE_ASSETS={};
for(let i=0;i<20;i++){let q=sun9(i),o=new Option(q.title+" · "+(q.h>0?q.h.toFixed(1)+"°":"地平线下"),i);$("tm").add(o);$("lightSelect").add(new Option(o.textContent,o.value))}
$("sunEnabled").checked=HS_LIGHTING.config.defaults.natural;$("lamp").checked=HS_LIGHTING.config.defaults.artificial;$("ambientIntensity").value=HS_LIGHTING.config.defaults.ambient;$("tm").value=String(solarIndex);$("lightSelect").value=String(solarIndex);$("tm").onchange=()=>chooseSun(+$("tm").value);for(const id of ["lampIntensity","taskLightIntensity","ambientIntensity","sunEnabled","lamp"])$(id).oninput=()=>{dirty=true;window.HS_SYNC_LIGHT_CONTROLS?.()};
// V2.8：旋转与尺寸控件已合并到家具编辑区。
cv.insertAdjacentHTML('afterend','<div id="labels9" style="pointer-events:none;position:absolute;inset:0;overflow:hidden"></div>')
function rect9(G,local=0){
 let l=[Infinity,Infinity,Infinity],u=l.map(x=>-x),r=-local*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
 for(let o of G){let [x,y,z]=o.center,[w,h,d]=o.size,a=(o.rotation-local||0)*Math.PI/180,p=Math.abs(Math.cos(a)),q=Math.abs(Math.sin(a))
 ;[x*c-z*s,y,x*s+z*c].forEach((t,i)=>{let b=[p*w+q*d,h,p*d+q*w][i]/2;l[i]=Math.min(l[i],t-b);u[i]=Math.max(u[i],t+b)})}
 return {l,u,m:u.map((x,i)=>(x+l[i])/2),v:[0,2,1].map(i=>Math.round((u[i]-l[i])*100)*10)}
}
function data9(G){let a=G[0],name=a.name||a.group.split('_').slice(1).join('_'),[w,d,h]=rect9(G,a.rot||0).v;FURNITURE_ASSETS[name]??=null;for(let o of G){o.rot=(o.rotation??o.rot??0)%360;o.userData={...(o.userData||{}),name,w,d,h,asset:o.assetKey||FURNITURE_ASSETS[name]||null,license:o.assetLicense||o.userData?.license,credit:o.assetCredit||o.userData?.credit}}return name+' '+[w,d,h].join('×')}
function sync9(){for(let G of Object.values(groups))if(G.every(o=>o.center&&o.size))data9(G);return model}
sync9()
// V2.8 本机持久化：IndexedDB + localStorage 双写，按时间戳恢复最新副本。
const STORE_DB24='house-design-private310', STORE_KEY24='house-design-private310-current';
let saveChain25=Promise.resolve();
let saveTimer24=null,lastPersistRevision24=revision,restoring24=false;
function saveState24(t){
 const e=$('saveState');if(e)e.textContent=t;
 const d=$('saveDockStatus26');if(d){
  d.textContent=/^已保存|^已恢复|^仅临时/.test(t)?t:/失败/.test(t)?'保存失败':/恢复/.test(t)?'本机方案已恢复':/保存中|正在保存|待保存/.test(t)?'正在保存…':'自动保存开启';
 }
}
function validModel24(r){return !!r&&Array.isArray(r.objects)&&Array.isArray(r.wallSchedule)&&r.objects.length>100&&r.objects.every(o=>o&&o.color&&((o.shape==='box'&&o.center?.length===3&&o.size?.length===3)||(o.shape==='mesh'&&o.vertices&&o.faces)||(o.shape==='asset'&&o.assetKey&&o.center?.length===3&&o.size?.length===3)));}
function openStore24(){return new Promise((resolve,reject)=>{if(!('indexedDB' in window))return reject(new Error('IndexedDB unavailable'));let q=indexedDB.open(STORE_DB24,1);q.onupgradeneeded=()=>{let db=q.result;if(!db.objectStoreNames.contains('drafts'))db.createObjectStore('drafts')};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error||new Error('IndexedDB open failed'))})}
function envelope24(payload){return {payload,savedAt:Date.now(),version:'2.6'}}
function unpack24(v){if(!v)return null;if(typeof v==='string'){try{let p=JSON.parse(v);if(p&&typeof p.payload==='string'&&p.savedAt)return p;return {payload:v,savedAt:0,version:'legacy'}}catch(e){return null}}if(typeof v==='object'&&typeof v.payload==='string')return v;return null}
const vault40=window.chrome?.webview?.hostObjects?.sync?.vault;let base33='',pending33=false,ready33=false
const key33='house-safe33',here33=location.pathname
function capture33(){return JSON.stringify(sync9())}
function commit33(){return Promise.resolve(false)}
const AUTO_SAVE_MS=300000; function queueSave25(){}
function queueSave24(){queueSave25()}
function saveLocal24(){return commit33(true)}
async function records33(){
 const out=[]
 if(vault40)try{const v=vault40.Latest();if(v)out.push(JSON.parse(v))}catch{}
 try{
 const db=await openStore24()
 const list=await new Promise((yes,no)=>{const q=db.transaction('drafts').objectStore('drafts').getAll();q.onsuccess=()=>yes(q.result);q.onerror=no})
 db.close();out.push(...list)
 }catch{}
 for(const k of [key33,STORE_KEY24])try{out.push(unpack24(localStorage.getItem(k)))}catch{}
 const seen=new Set()
 return out.filter(e=>e?.payload&&!seen.has(e.savedAt)&&seen.add(e.savedAt)).sort((a,b)=>Number(b.version==="3.3")-Number(a.version==="3.3")||b.savedAt-a.savedAt)
}
async function restoreLocal24(){restoring24=false;lastPersistRevision24=revision;}
function safeStart33(){ready33=true;}
function syncSaveOnExit24(){}


$('saveLocal').onclick=()=>saveLocal24().then(ok=>{if(ok)msg('已保存到本机；同一设备、同一浏览器再次打开会自动恢复');else{download('双栋住宅_V2.8_方案备份.json',JSON.stringify(sync9(),null,2),'application/json');msg('本机存储不可用，已改为下载 JSON 备份')}});
$('save').onclick=()=>{download('双栋住宅_V2.8_方案备份.json',JSON.stringify(sync9(),null,2),'application/json');msg('已下载方案备份 JSON，可发给家人或以后导入')};
$('load').onclick=()=>$('file').click();
window.addEventListener('pagehide',syncSaveOnExit24);
window.addEventListener('beforeunload',syncSaveOnExit24);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){syncSaveOnExit24()}});


/* HOMESTUDIO_WORLD_GROUND_RULES_V1 */
function hsStudioData(){try{const el=document.getElementById('homestudio-studio-data');return el?JSON.parse(el.textContent):{};}catch(e){return {};}}
function hsGroundRegion(id){const d=hsStudioData();return (d.grounds||[]).find(g=>g.groundId===id)||null;}
function hsGroundIdOf(G){for(const o of (G||[])){if(o&&o.hsGroundId)return o.hsGroundId;}/* Existing house objects must never inherit a stale ground dropdown context; newly created ground objects are tagged at creation. */return null;}
function hsWorldBounds(){const d=hsStudioData(),xs=[0,24.62],zs=[0,12.68];for(const s of (d.spaces||[])){const b=s.bounds||[];if(b.length>=4){xs.push(b[0],b[1]);zs.push(b[2],b[3]);}}for(const g of (d.grounds||[])){const b=g.bounds||[];if(b.length>=4){xs.push(b[0],b[1]);zs.push(b[2],b[3]);}}return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];}
function hsGroundY(id){const g=hsGroundRegion(id);if(!g)return 0;const v=Number(g.groundY??g.elevationY??g.floorY??0);return Number.isFinite(v)?v:0;}
function legalWorldPlacement(G){if(!Array.isArray(G)||!G.length)return false;const b=hsWorldBounds();return G.every(o=>o&&o.center&&o.center[0]>=b[0]&&o.center[0]<=b[1]&&o.center[2]>=b[2]&&o.center[2]<=b[3]);}
function legalGroundPlacement(G,groundId){const g=window.HS_WORLD_CONTEXT?.byId(groundId);return !!g&&g.editable!==false&&legalWorldPlacement(G)&&G.every(o=>window.HS_WORLD_CONTEXT.contains(g,o.center[0],o.center[2]));}
function legalPlacement(G){const w=window.HS_WORLD_CONTEXT,r=w?.owner(G[0]);if(!r)return false;if(r.domain==="ground")return legalGroundPlacement(G,r.id);return G.every(o=>w.contains(r,o.center[0],o.center[2]))&&legal9(G);}
function hsSnapGroundGroup(G,groundId){const y=hsGroundY(groundId);for(const o of (G||[])){if(o&&o.center&&o.size)o.center[1]=y+(Number(o.size[1])||0)/2;}}
function hsCaptureGround(){return null;}
function legal9(G){
 let {l,u}=rect9(G),L=G[0].level
 if(l[0]<0||u[0]>24.5||l[2]<.8||u[2]>12.56)return false
 function hit(x,X,z,Z){return u[0]>x&&l[0]<X&&u[2]>z&&l[2]<Z}
 if(hit(9.76,14.74,1.8,7.42)&&L===2||L===2&&hit(20.26,24.5,5.04,8.72))return false
 for(let t of model.wallSchedule)if(t.level===L){
 let [x,z]=t.start,[X,Z]=t.end,b=t.thickness/2+.0499
 if(hit(Math.min(x,X)-b,Math.max(x,X)+b,Math.min(z,Z)-b,Math.max(z,Z)+b))return false
 for(let [a,w,y,h,k] of t.openings)if(k==='D'&&w<1.5&&(X===x?hit(x-w,x+w,z+a,z+a+w):hit(x+a,x+a+w,z-w,z+w)))return false
 }
 return !model.objects.some(o=>o.level===L&&o.category==='stair'&&o.center&&hit(o.center[0]-o.size[0]/2,o.center[0]+o.size[0]/2,o.center[2]-o.size[2]/2,o.center[2]+o.size[2]/2))
}

function snapSelectedWall23(){
 let G=groups[selected];if(!G?.length||G.some(o=>o.category!=='furniture'||!o.center))return msg('请先选择一个完整家具组');
 let b=rect9(G),cx=b.m[0],cz=b.m[2],w=b.u[0]-b.l[0],d=b.u[2]-b.l[2],L=G[0].level;
 let y0=L===2?3.6:0,ymin=Math.min(...G.map(o=>o.center[1]-o.size[1]/2)),ymax=Math.max(...G.map(o=>o.center[1]+o.size[1]/2));
 let candidates=[];
 function openingConflict(wall,lo,hi){
  for(let op of wall.openings||[]){let [a,ww,sy,hh,kind]=op;let s0,s1;
   if(Math.abs(wall.start[1]-wall.end[1])<1e-6){s0=Math.min(wall.start[0],wall.end[0])+a;s1=s0+ww}else{s0=Math.min(wall.start[1],wall.end[1])+a;s1=s0+ww}
   let floor=y0+sy,top=floor+hh;
   if(hi>s0&&lo<s1&&ymax>floor&&ymin<top)return true;
  }return false;
 }
 for(let wall of model.wallSchedule){if(wall.level!==L)continue;let [x1,z1]=wall.start,[x2,z2]=wall.end,th=wall.thickness||.24,clear=th/2+.07;
  if(Math.abs(z1-z2)<1e-6){let a=Math.min(x1,x2),bb=Math.max(x1,x2);if(bb-a<w+.04)continue;
   let nx=Math.max(a+w/2+.02,Math.min(bb-w/2-.02,cx));
   let sides=Math.abs(cz-z1)<.03?[1,-1]:[cz>z1?1:-1];
   for(let side of sides){let nz=z1+side*(d/2+clear),lo=nx-w/2,hi=nx+w/2;if(openingConflict(wall,lo,hi))continue;let H=G.map(o=>({...o,center:[o.center[0]+nx-cx,o.center[1],o.center[2]+nz-cz]}));if(legal9(H))candidates.push({H,dist:Math.hypot(nx-cx,nz-cz),name:wall.name})}
  }else if(Math.abs(x1-x2)<1e-6){let a=Math.min(z1,z2),bb=Math.max(z1,z2);if(bb-a<d+.04)continue;
   let nz=Math.max(a+d/2+.02,Math.min(bb-d/2-.02,cz));
   let sides=Math.abs(cx-x1)<.03?[1,-1]:[cx>x1?1:-1];
   for(let side of sides){let nx=x1+side*(w/2+clear),lo=nz-d/2,hi=nz+d/2;if(openingConflict(wall,lo,hi))continue;let H=G.map(o=>({...o,center:[o.center[0]+nx-cx,o.center[1],o.center[2]+nz-cz]}));if(legal9(H))candidates.push({H,dist:Math.hypot(nx-cx,nz-cz),name:wall.name})}
  }
 }
 candidates.sort((a,b)=>a.dist-b.dist);
 if(!candidates.length)return msg('附近没有可吸附的完整墙段，或墙上有门窗；家具未移动');
 keep7();let best=candidates[0];G.forEach((o,i)=>Object.assign(o,best.H[i]));revision++;choose();dirty=true;labels9();msg('已靠墙摆放：'+best.name+' · 保留门窗净空');
}
$('snapWall').onclick=snapSelectedWall23;

function rotate9(step){
 let G=groups[selected];if(!G?.length||G.some(o=>!o.center||o.category!=='furniture'))return
 let old=G[0].rot||0;if(Math.abs(step)==90)step=step>0?90-old%90:-(old%90||90)
 let [x,,z]=rect9(G).m,r=step*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
 let H=G.map(o=>{let [a,y,b]=o.center;return {...o,center:[x+(a-x)*c-(b-z)*s,y,z+(a-x)*s+(b-z)*c],rotation:(o.rotation+step+360)%360,rot:(old+step+360)%360}})
 if(!legalPlacement(H))return msg('旋转位置不合法，已回退')
 keep7();G.forEach((o,i)=>Object.assign(o,H[i]));revision++;choose();dirty=true;labels9()
}
for(let [id,k] of [['ccw',1],['cw',-1]]){
 let b=$(id),timer,ids=new Set(),before;b.style.touchAction='none'
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ids.add(e.pointerId);clearInterval(timer);if(ids.size===1)before=groups[selected]?.[0]?.rot||0
 const isAsset=!!groups[selected]?.some(o=>o.assetKey);rotate9(k*(isAsset||e.shiftKey||ids.size>1?90:45));if(!isAsset&&!e.shiftKey&&ids.size===1)timer=setInterval(()=>rotate9(k*15),300)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{ids.delete(e.pointerId);clearInterval(timer)}
}
window.addEventListener('keydown',e=>{if(groups[selected]&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.matches('input,select')){e.preventDefault();e.stopImmediatePropagation();rotate9((e.key==='ArrowLeft'?1:-1)*(e.shiftKey?90:15))}},true)
function labels9(){
 let M=window.cam9;if(!M)return
 let a=[],txt='请选择家具',used=[]
 for(let [id,G] of Object.entries(groups).sort(([id])=>id===selected?-1:1)){
 if(id!==selected&&!$('dims').checked||!G.every(o=>o.size&&o.center))continue
 let label=data9(G);if(id===selected)txt=label+' mm · 示意 · '+((360-G[0].rot)%360)+'°'
 if(!visible(G[0]))continue
 let {m:[x,y,z],u}=rect9(G),[A,B,C,D]=[0,1,2,3].map(i=>M[i]*x+M[i+4]*u[1]+M[i+8]*z+M[i+12])
 if(D<=0||Math.max(Math.abs(A),Math.abs(B))>D)continue
 let p=(1+A/D)*cv.clientWidth/2,q=(1-B/D)*cv.clientHeight/2
 let b=document.createElement('span');b.textContent=label+'（示意）';b.style.cssText='position:absolute;background:'+(id===selected?'#a35225':'#153c34de')+';color:white;font-size:11px;white-space:nowrap;padding:3px 6px;border-radius:4px;transform:translateX(-50%);left:'+Math.max(84,Math.min(cv.clientWidth-84,p))+'px;top:'+q+'px';a.push(b)
 }
 $('read9').textContent=txt;$('labels9').replaceChildren(...a)
}
setInterval(labels9,160)
$('tables').onclick=()=>{
 let d=document.createElement('dialog');d.style='width:96vw;max-height:85vh;border:0;border-radius:12px;color:#244237';d.innerHTML='<button onclick="this.closest(\'dialog\').close()">关闭</button>　初始布置 · mm · 示意净距依次西/东/南/北，含相邻家具，— 为未检出。<style>td,th{padding:7px;text-align:left;border-bottom:1px solid #dde5df}th{background:#ebeee7}</style>'
 for(let [title,head,rs] of [['家具核算','房间 家具 W×D×H 墙段及参考净长 四向间隙 依据',ORIGINAL.schedule],['五卫审计','空间 净尺寸 现状 结论 动作',ORIGINAL.audit]]){
 d.innerHTML+='<h2>'+title+'</h2><table><tr>'+head.split(' ').map(s=>'<th>'+s+'</th>').join('')+'</tr>'+rs.map(r=>'<tr>'+r.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</table>'}
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
 
// V2.0 share edition: touch navigation only. Model and original editing callbacks retained.
(function(){
 const mobile=() => (navigator.maxTouchPoints||0)>0 || window.matchMedia('(max-width:760px)').matches;
 const zoom=f=>{if(mode==='walk')setmode('orbit');dist=Math.max(5,Math.min(85,dist*f));dirty=true};
 $('shareMinus').onclick=()=>zoom(1.22);
 $('sharePlus').onclick=()=>zoom(1/1.22);
 $('sharePanel').onclick=()=>{let m=document.querySelector('main'),on=m.classList.toggle('shareFull');$('sharePanel').textContent=on?'操作面板':'全屏看房';dirty=true};
 let oldDown=cv.onpointerdown,oldMove=cv.onpointermove,oldUp=cv.onpointerup,oldCancel=cv.onpointercancel;
 let fingers=new Map(),pinch=false,previous=0;
 function distance(){let p=[...fingers.values()];return Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])}
 function stopDrag(){
  if(moving8){for(let i=0;i<moving8.g.length;i++)moving8.g[i].center=moving8.start[i].slice();moving8=null;dirty=true}
  drag=null;
 }
 cv.onpointerdown=e=>{
  if(e.pointerType!=='touch')return oldDown(e);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);
  if(fingers.size===1 && !pinch)return oldDown(e);
  if(fingers.size===2){stopDrag();pinch=true;previous=distance()}
 };
 cv.onpointermove=e=>{
  if(e.pointerType!=='touch')return oldMove(e);
  if(!fingers.has(e.pointerId))return;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch){if(fingers.size===2){let next=distance();if(previous>0&&next>0&&mode!=='walk')zoom(previous/next);previous=next}return}
  return oldMove(e)
 };
 function end(e,original){
  if(e.pointerType!=='touch')return original(e);
  fingers.delete(e.pointerId);
  if(pinch){if(fingers.size===0){pinch=false;previous=0;stopDrag()}else if(fingers.size===2)previous=distance();return}
  return original(e)
 }
 cv.onpointerup=e=>end(e,oldUp);
 cv.onpointercancel=e=>end(e,oldCancel);
 cv.addEventListener('lostpointercapture',e=>{if(e.pointerType==='touch'&&fingers.has(e.pointerId))end(e,oldCancel)});
 let ui=updateUI;
 updateUI=function(){ui();if(mobile())$('hint').textContent=mode==='walk'?'方向按钮移动 · 单指拖动环顾':mode==='top'?'单指拖动 · 双指缩放 · 小地图定位':'单指旋转 · 双指缩放'};
 updateUI();
})();


window.loadSpaceRegistry=async function(){
  const el=document.getElementById('homestudio-studio-data');
  if(!el)return [];
  const parsed=JSON.parse(el.textContent);
  const seen=new Set();for(const s of parsed.spaces){if(seen.has(s.spaceId))throw Error('重复 spaceId '+s.spaceId);seen.add(s.spaceId)}
  window.HOMESTUDIO_SPACE_REGISTRY=parsed.spaces;model.roomRegistry=parsed.spaces;
  window.HOMESTUDIO_SPACE_REGISTRY_READY=true;return parsed.spaces;
};

// 等所有控件与持久化函数初始化后，再恢复上次本机方案。
restoreLocal24().then(async()=>{
 // 清除历史庭院布局缓存，室外对象只能来自 grounds/ground-layouts
 if(typeof model!=="undefined"&&Array.isArray(model.objects)){ model.objects=model.objects.filter(o=>{ const x=o.center?.[0],z=o.center?.[2]; const oldCourtyard=(x>=9.76&&x<=14.74&&z>=0&&z<=7.42)||(x>=20.26&&x<=24.62&&z>=5.04&&z<=8.72)||(x<0||x>24.62||z<0||z>12.68); return !((oldCourtyard&&o.assetKey&&o.category==='furniture')||(o.assetKey&&o.category==='furniture'&&x>20&&z>5)); }); }await window.loadSpaceRegistry();
 // 二次清理：布局注册完成后再次移除历史庭院/门厅资产，防止旧本机存档回注
 if(typeof model!=="undefined"&&Array.isArray(model.objects)){model.objects=model.objects.filter(o=>{const x=o.center?.[0],z=o.center?.[2];const old=(x<0||x>24.62||z<0||z>12.68)||(x>=9.76&&x<=14.74&&z>=0&&z<=7.42)||(x>=20.26&&x<=24.62&&z>=5.04&&z<=8.72);return !(old&&o.assetKey&&o.category==='furniture');});} if(model?.hsLayout?.spaceId){ try{localStorage.setItem("hs_active_space",model.hsLayout.spaceId);}catch{} } 

 // restore roof material after local snapshot
 applyRoofMaterials();
 dirty=true;revision++;
 // V4.3 startup safety: 不在启动时改写家具颜色、assetKey 或重新生成布置。仅预加载已有资产。
 const floorLampPattern=/(落地灯|台灯|floor.?lamp|table.?lamp|desk.?lamp)/i;
 let correctedFloorLamps=0;
 for(const obj of model.objects){
  const label=[obj.name,obj.assetKey,obj.assetCategory].filter(Boolean).join(' ');
  if(!obj.assetKey||!floorLampPattern.test(label)||/(吊灯|ceiling|pendant)/i.test(label)||!obj.center||!obj.size)continue;
  const floor=cc0FloorYAt(obj.center[0],obj.center[2],obj.level||1);
  if(obj.center[1]>floor+2.05){obj.center[1]=floor+obj.size[1]/2;correctedFloorLamps++;}
 }
 if(correctedFloorLamps){revision++;dirty=true;}
 ensureVisibleWallTextures();/* 启动停在屋外总览：由 homestudio-intro 的按钮调用 walkEntranceView() */const startLegacyWorkspace=()=>{startWorkspace();safeStart33();if(correctedFloorLamps){queueSave25();} /* 启动不自动切换空间，保持编辑主界面的初始视图。 */ /* 启动不再自动跳到上次空间（会把人物瞬移到房间中心、可能正压在家具上）；当前空间由 hs_active_space 在 load 时应用 */ (function paletteUI(){
 const target=document.getElementById('spaceBar')
 const line=document.createElement('details')
 line.innerHTML='<summary>Room Canvas · 客厅试色</summary><p>本机试色后，在换材面板导出方案，选取导出的 project.json。仅在主画面预览两间客厅的墙地底色，刷新后恢复。</p><a href="http://127.0.0.1:4178" target="_blank" rel="noopener">打开本机空间画布</a><input type="file" accept=".json" style="display:block;width:100%;margin:8px 0"><button>恢复原色</button><span role="status"></span>'
 target.append(line)
 const status=line.querySelector('span'),file=line.querySelector('input')
 file.onchange=async()=>{
  try{
   const doc=JSON.parse(await file.files[0].text())
   const shades=[]
   for(const id of ['west','east']){
    const section=doc.rooms.find(r=>r.id===id)
    for(const category of ['wall','floor']){
     const item=doc.materials.find(m=>m.id===section.finishes[category])
     if(!item||!/^#[0-9a-f]{6}$/i.test(item.color))throw Error()
     shades.push(rgb(item.color))
    }
   }
   gl.useProgram(prog)
   shades.forEach((v,i)=>gl.uniform3fv(loc('palette'+i),v))
   gl.uniform1f(loc('trialPalette'),1)
   dirty=true
   status.textContent=' 两栋客厅已试色'
  }catch{status.textContent=' 请选择双栋试色项目导出的 JSON'}
  file.value=''
 }
 line.querySelector('button').onclick=()=>{
  gl.useProgram(prog)
  gl.uniform1f(loc('trialPalette'),0)
  dirty=true;status.textContent=' 已恢复'
 }
})()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startLegacyWorkspace,{once:true});else setTimeout(startLegacyWorkspace,0);setTimeout(compare31,0);
}).catch(e=>console.warn('[CC0资产初始化不影响首屏]',e));
document.addEventListener('DOMContentLoaded',()=>{(window.HS_ASSET_REGISTRY?.ready||initCC0Manifest()).then(()=>populateCC0Drawer()).then(()=>populateCC0WallControls()).then(()=>populateCC0FloorControls()).catch(e=>{console.warn('[正式资产目录读取失败]',e);const h=$('cc0AssetGroups');if(h)h.textContent='正式资产目录暂时无法读取：'+e.message;});},{once:true});
cv.addEventListener('dragover',e=>{if(e.dataTransfer?.types?.includes('text/plain'))e.preventDefault()});
cv.addEventListener('drop',async e=>{
 const key=e.dataTransfer?.getData('text/plain');if(!key||!cc0Meta.has(key))return;
 e.preventDefault();cv.classList.remove('cc0-drop-ready');
 try{
  const [x,z]=xy8(e),L=level||JSON.parse($('room7').value||'[12.25,6,1]')[2]||1;
  await addCC0Asset(key,{x,z,level:L,strictPlacement:true});
 }catch(err){msg('未添加：'+err.message+'；原布局未改动。')}
});
