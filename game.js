'use strict';
(async()=>{
const $=id=>document.getElementById(id), B=window.BABYLON, V=B.Vector3, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, c=(hex)=>B.Color3.FromHexString(hex);
let quality=matchMedia('(pointer:coarse)').matches?'performance':'balanced';try{const q=localStorage.getItem('alpineGraphics');if(['performance','balanced','ultra'].includes(q))quality=q}catch{}
const engine=new B.Engine($('view'),true,{stencil:true,preserveDrawingBuffer:false,adaptToDeviceRatio:false});engine.setHardwareScalingLevel(quality==='performance'?1.45:quality==='ultra'?.85:1);
const scene=new B.Scene(engine);scene.skipPointerMovePicking=true;scene.autoClear=true;scene.clearColor=new B.Color4(.57,.76,.91,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogColor=c('#bad7ea');scene.fogDensity=.00065;
scene.onNewMeshAddedObservable.add(mesh=>{mesh.renderingGroupId=1});
scene.setRenderingAutoClearDepthStencil(1,true,true,true);
const cam=new B.FreeCamera('chase',new V(0,10,-16),scene); cam.minZ=.75;cam.maxZ=6500;cam.fov=.94;scene.activeCamera=cam;
const hemi=new B.HemisphericLight('sky',new V(0,1,0),scene);hemi.intensity=.78;hemi.groundColor=c('#7291ad');
const sun=new B.DirectionalLight('sun',new V(-.55,-.85,.35),scene);sun.intensity=1.75;sun.position=new V(60,140,-40);sun.autoUpdateExtends=false;sun.shadowMinZ=1;sun.shadowMaxZ=260;sun.orthoScale=.2;
const shadows=new B.ShadowGenerator(quality==='ultra'?2048:1024,sun);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_MEDIUM;shadows.bias=.00035;shadows.normalBias=.025;
const mat=(n,col,rough=.85)=>{let m=new B.StandardMaterial(n,scene);m.diffuseColor=c(col);m.specularColor=new B.Color3(.15*(1-rough),.15*(1-rough),.18*(1-rough));m.specularPower=24;return m};
// Solid, diffuse snow: no environment reflection, texture alpha or refractive path.
function snowMaterial(name,hex){const m=new B.StandardMaterial(name,scene);m.diffuseColor=c(hex);m.specularColor=new B.Color3(.035,.045,.055);m.specularPower=32;m.alpha=1;m.transparencyMode=B.Material.MATERIAL_OPAQUE;m.useAlphaFromDiffuseTexture=false;m.disableDepthWrite=false;m.forceDepthWrite=true;m.backFaceCulling=false;m.twoSidedLighting=true;return m}
const snow=snowMaterial('photographic mountain snow','#fffdfb'), piste=snowMaterial('groomed piste','#edf6ff'), pine=mat('pine','#24443f'), pine2=mat('snow branches','#afc8d5'), wood=mat('trunk','#5d5148'), red=mat('race red','#c92832'), blue=mat('race blue','#175cba'), dark=mat('suit','#172a3a'), skin=mat('helmet','#28394e',.37), visor=mat('visor','#3e97bc',.22), polemat=mat('pole','#a5b9ca',.38), white=mat('white','#f7faff'), yellow=mat('finish','#ffb82f');
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.02;scene.imageProcessingConfiguration.contrast=1.22;
// The sky is rendered as a separate backdrop; snow and racer never sample a reflected horizon.
// Load optional photo textures from the same directory as index.html.
// Never attach Babylon's error/checkerboard texture to any snow material.
function optionalSnowTexture(filename){
 return new Promise(resolve=>{
  let tex, settled=false;
  const finish=ok=>{
   if(settled)return;
   settled=true;clearTimeout(timer);
   if(!ok){tex?.dispose();console.warn('Snow texture unavailable; using procedural snow:',filename);}
   resolve(ok?tex:null);
  };
  const timer=setTimeout(()=>finish(false),6500);
  try{tex=new B.Texture('./'+filename+'?v=12',scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>queueMicrotask(()=>finish(true)),()=>queueMicrotask(()=>finish(false)));}
  catch{finish(false);}
 });
}
const [snowTex,normalTex]=await Promise.all([optionalSnowTexture('snow-color.jpg'),optionalSnowTexture('snow-normal.jpg')]);
if(snowTex)snowTex.anisotropicFilteringLevel=8;
if(normalTex){normalTex.gammaSpace=false;normalTex.level=.22;normalTex.anisotropicFilteringLevel=8;}
snow.diffuseColor=c('#e8eff7');snow.bumpTexture=normalTex;
const data=await fetch('./parkcity.json?v=12').then(r=>{if(!r.ok)throw Error('Park City terrain unavailable');return r.json()}), params=new URLSearchParams(location.search);
const route=data.routes.find(r=>r.id===params.get('run'))||data.routes[0], course=AlpineTerrain.terrain(data,route),length=course.length,halfWidth=route.width;
const center=()=>0;
const world=(x,z,y)=>{let p=course.world(x,z);return new V(p.x,y===undefined?worldVisible(p.x,p.z):y,p.z)};
const farSnow=snowMaterial('distant alpine snow','#e8eff7');const terrainVisual=AlpineVisuals.makeTerrain(B,scene,data,course,snow,farSnow),terrain=terrainVisual.far;
const worldVisible=terrainVisual.height;
function visibleHeight(x,z){let p=course.world(x,z);return worldVisible(p.x,p.z)}
const layout=AlpineRaceLayout.create(course,halfWidth,visibleHeight),height=layout.physics,raceSurface=layout.surface,chute=layout.chute;
function routeMesh(name,x0,x1,z0,z1,nx,nz,offset,m,surface=visibleHeight){let p=[],idx=[],uv=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let x=lerp(x0,x1,i/nx),z=lerp(z0,z1,j/nz),w=course.world(x,z);p.push(w.x,surface(x,z)+offset,w.z);uv.push(i/nx,j/nz)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let k=j*(nx+1)+i;idx.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}let normals=[];B.VertexData.ComputeNormals(p,idx,normals);let vd=new B.VertexData();vd.positions=p;vd.indices=idx;vd.normals=normals;vd.uvs=uv;let obj=new B.Mesh(name,scene);vd.applyToMesh(obj);obj.material=m;obj.receiveShadows=true;return obj}
const track=routeMesh('mapped trail groomed race ribbon',-halfWidth,halfWidth,-12,length+12,18,Math.ceil(length/2),.15,piste);
const safety=mat('trail boundary','#547f9c',1);
for(let side of [-1,1])routeMesh('course boundary',side*halfWidth-.14,side*halfWidth+.14,0,length,1,Math.ceil(length/4),.19,safety);
const stripe=new B.DynamicTexture('corduroy',{width:256,height:256},scene,true), ctx=stripe.getContext();
const im=ctx.createImageData(256,256);let st=571;for(let y=0;y<256;y++)for(let x=0;x<256;x++){st=(st*1664525+1013904223)>>>0;let g=Math.sin(x/12*Math.PI*2)*5+((st>>>24)/255-.5)*9,k=(y*256+x)*4;im.data[k]=235+g;im.data[k+1]=239+g*.83;im.data[k+2]=242+g*.58;im.data[k+3]=255}ctx.putImageData(im,0,0);stripe.update();stripe.uScale=Math.max(2,halfWidth/3);stripe.vScale=length/12;piste.diffuseTexture=stripe;
const grain=new B.DynamicTexture('powder surface',{width:128,height:128},scene,true),gc=grain.getContext(),gi=gc.createImageData(128,128);for(let i=0;i<gi.data.length;i+=4){st=(st*1664525+1013904223)>>>0;let h=((st>>>24)/255-.5)*13;gi.data[i]=235+h;gi.data[i+1]=244+h*.7;gi.data[i+2]=251+h*.45;gi.data[i+3]=255}gc.putImageData(gi,0,0);grain.update();grain.uScale=halfWidth/3;grain.vScale=length/5;const pisteNormal=normalTex?normalTex.clone():null;if(pisteNormal){pisteNormal.uScale=halfWidth*2/5;pisteNormal.vScale=length/5;pisteNormal.level=.42;}piste.bumpTexture=pisteNormal;const powderTex=snowTex?snowTex.clone():grain;powderTex.uScale=halfWidth*2/5;powderTex.vScale=length/5;
const sky=B.MeshBuilder.CreateSphere('sky gradient',{diameter:12000,segments:32,sideOrientation:B.Mesh.BACKSIDE},scene); // camera-centered atmospheric backdrop
const skyMat=new B.ShaderMaterial('sky colors',scene,{vertexSource:'precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 dir;void main(){dir=position;gl_Position=worldViewProjection*vec4(position,1.);}',fragmentSource:'precision highp float;varying vec3 dir;uniform vec3 topColor;uniform vec3 bottomColor;uniform vec3 sunDir;uniform float clouds;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}void main(){vec3 n=normalize(dir);float h=smoothstep(-.04,.87,n.y);vec3 col=mix(bottomColor,topColor,h);float s=max(0.,dot(n,normalize(sunDir)));col+=vec3(.11,.085,.045)*pow(s,14.)*(1.-clouds);col=mix(col,vec3(1.,.94,.79),smoothstep(.9994,.99986,s)*(1.-clouds));vec2 q=n.xz/max(.13,n.y+.12)*2.;float f=noise(q)*.58+noise(q*2.1)*.28+noise(q*4.3)*.14;float mask=smoothstep(.53-clouds*.34,.9-clouds*.30,f)*smoothstep(.01,.17,n.y);col=mix(col,vec3(.92,.94,.97),mask*(.35+.45*clouds));gl_FragColor=vec4(col,1.);}'},{attributes:['position'],uniforms:['worldViewProjection','topColor','bottomColor','sunDir','clouds']});skyMat.backFaceCulling=false;skyMat.disableDepthWrite=true;skyMat.depthFunction=B.Constants.ALWAYS;sky.material=skyMat;sky.infiniteDistance=true;sky.isPickable=false;sky.renderingGroupId=0;scene.onNewMeshAddedObservable.add(mesh=>{if(mesh===sky)mesh.renderingGroupId=0});
let seed=417;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function box(n,w,h,dep,m,p,parent){let o=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:dep},scene);o.material=m;if(parent){o.position.copyFrom(p);o.parent=parent}else{o.position.copyFrom(world(p.x,p.z,p.y));o.rotation.y=course.frame(p.z).bearing}return o}
function tube(n,h,r,m,p,parent,top=r,tess=9){let o=B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:r*2,diameterTop:top*2,tessellation:tess},scene);o.material=m;if(parent){o.position.copyFrom(p);o.parent=parent}else{o.position.copyFrom(world(p.x,p.z,p.y));o.rotation.y=course.frame(p.z).bearing}return o}
function ball(n,r,m,p,parent,scale){let o=B.MeshBuilder.CreateSphere(n,{diameter:r*2,segments:12},scene);o.position.copyFrom(parent?p:world(p.x,p.z,p.y));o.material=m;if(parent)o.parent=parent;if(scale)o.scaling.copyFrom(scale);return o}
const forestVisual=AlpineVisuals.forest(B,scene,course,data,worldVisible,quality),marks=AlpineVisuals.skiMarks(B,scene,worldVisible);
const racer=buildRacer(B,scene,shadows),root=racer.root;
const gates=layout.gates;
for(let [i,g] of gates.entries()){let m=i%2?blue:red;for(let p of g.panels){for(let j=0;j<2;j++){let h=p.postTop-p.bases[j];tube(j?'outer post':'gate post',h,j?.05:.065,m,new V(j?p.b:p.a,p.bases[j]+h/2,g.z));}box('gate flag',Math.abs(p.b-p.a),p.top-p.bottom,.045,m,new V((p.a+p.b)/2,(p.top+p.bottom)/2,g.z));box('flag white accent',1.28,.10,.06,white,new V((p.a+p.b)/2,p.bottom+.11,g.z));}}
const finishGate=layout.finish;
for(let j=0;j<2;j++){let h=finishGate.top-finishGate.bases[j];box('finish post',.5,h,.5,yellow,new V(j?finishGate.b:finishGate.a,finishGate.bases[j]+h/2,length));}
box('finish banner',finishGate.b-finishGate.a,.9,.5,yellow,new V(0,(finishGate.top+finishGate.bottom)/2,length));
const launchSnow=snowMaterial('packed start chute snow','#eaf4ff'); launchSnow.bumpTexture=pisteNormal;
const ramp=routeMesh('downhill start chute',-chute.half,chute.half,chute.start,chute.end,24,108,0,launchSnow,chute.floor);
const railMat=mat('start chute navy','#173e59'),railTop=mat('start chute ice blue','#a5d9ed');
function rail(side,low,high,m){let p=[],ix=[];const N=36;for(let i=0;i<=N;i++){let z=lerp(chute.start,chute.straight,i/N),x=side*chute.half,y=chute.floor(x,z);for(let h of [low,high]){let w=world(x,z,y+h);p.push(w.x,w.y,w.z)}if(i<N){let k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}let n=[];B.VertexData.ComputeNormals(p,ix,n);let d=new B.VertexData();d.positions=p;d.indices=ix;d.normals=n;let mesh=new B.Mesh('chute side rail',scene);d.applyToMesh(mesh);mesh.material=m;mesh.receiveShadows=true;}
railMat.backFaceCulling=false;railTop.backFaceCulling=false;
for(let side of [-1,1]){rail(side,.02,.58,railMat);rail(side,.58,.68,railTop);for(let zz=-6;zz<=10;zz+=4){let xx=side*chute.half,y=chute.floor(xx,zz);box('chute rail support',.15,.78,.18,railMat,new V(xx,y+.36,zz));}
 let xx=side*2.82,y=chute.floor(xx,chute.barZ);box('start tower',.24,3.75,.28,dark,new V(xx,y+1.86,chute.barZ));box('start marker',.36,.42,.32,yellow,new V(xx,y+3.55,chute.barZ));}
const barClosed=chute.floor(0,chute.barZ)+.95,releaseBar=new B.TransformNode('lifting start bar',scene);
releaseBar.position.copyFrom(world(0,chute.barZ,barClosed));releaseBar.rotation.y=course.frame(chute.barZ).bearing;
box('release bar red',5.6,.16,.16,red,new V(0,0,0),releaseBar);for(let xx of [-2,-1,0,1,2])box('start bar white stripe',.47,.164,.165,white,new V(xx,0,0),releaseBar);
function setBar(t){t=clamp(t,0,1);releaseBar.position.y=barClosed+2.65*t*t*(3-2*t);}
for(let z=10;z<length;z+=36)for(let side of [-1,1]){let x=side*(halfWidth+.2),yy=visibleHeight(x,z);tube('boundary marker',1.25,.055,side===1?blue:red,new V(x,yy+.75,z),null,.055,6);}
const staticNames=new Set(['gate post','outer post','gate flag','flag white accent','finish post','finish banner','boundary marker','start tower','start marker']);let stat=new Map();for(let m of scene.meshes){if(staticNames.has(m.name)){let arr=stat.get(m.material)||[];arr.push(m);stat.set(m.material,arr)}}for(let [material,arr] of stat)if(arr.length>1){let merged=B.Mesh.MergeMeshes(arr,true,true);merged.material=material;merged.isPickable=false;merged.receiveShadows=true;merged.freezeWorldMatrix();}
let physics=false;try{let hk=await HavokPhysics({locateFile:f=>'./'+f});scene.enablePhysics(new V(0,-9.81,0),new B.HavokPlugin(true,hk));new B.PhysicsAggregate(terrain,B.PhysicsShapeType.MESH,{mass:0,friction:.25},scene);new B.PhysicsAggregate(terrainVisual.near,B.PhysicsShapeType.MESH,{mass:0,friction:.25},scene);physics=true;$('physics').textContent='Havok physics active'}catch(e){console.warn('Havok fallback',e);$('physics').textContent='Simulation fallback'}
const flakeTex=new B.DynamicTexture('flake',{width:32,height:32},scene,false);let fc=flakeTex.getContext();fc.clearRect(0,0,32,32);let grad=fc.createRadialGradient(16,16,1,16,16,15);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(1,'rgba(255,255,255,0)');fc.fillStyle=grad;fc.fillRect(0,0,32,32);flakeTex.update();flakeTex.hasAlpha=true;
const flakes=new B.ParticleSystem('falling snow',850,scene);flakes.particleTexture=flakeTex;flakes.emitter=new V(0,0,0);flakes.minEmitBox=new V(-18,4,-10);flakes.maxEmitBox=new V(18,10,35);flakes.color1=new B.Color4(1,1,1,.85);flakes.color2=new B.Color4(.8,.9,1,.5);flakes.colorDead=new B.Color4(1,1,1,0);flakes.minSize=.035;flakes.maxSize=.14;flakes.minLifeTime=1.7;flakes.maxLifeTime=3;flakes.emitRate=0;flakes.direction1=new V(-1,-2,0);flakes.direction2=new V(1,-4,1);flakes.minEmitPower=.7;flakes.maxEmitPower=1.4;flakes.start();
flakes.renderingGroupId=1;
const spray=new B.ParticleSystem('ski spray',280,scene);spray.particleTexture=flakeTex;spray.emitter=new V();spray.minEmitBox=new V(-.35,0,-.7);spray.maxEmitBox=new V(.35,.12,.2);spray.color1=new B.Color4(1,1,1,.9);spray.color2=new B.Color4(.75,.89,1,.6);spray.colorDead=new B.Color4(1,1,1,0);spray.minSize=.07;spray.maxSize=.22;spray.minLifeTime=.18;spray.maxLifeTime=.55;spray.direction1=new V(-1,1,-3);spray.direction2=new V(1,2,-1);spray.gravity=new V(0,-4,0);spray.emitRate=0;spray.start();spray.renderingGroupId=1;
let weather={t:-5,snow:0,wind:5,code:0,depth:0,kind:'groomed',label:'Groomed demo',source:'DEMO CONDITIONS',stamp:''},live=null,mode='live';
function surface(w){return w.snow>=12?'powder':w.t>1?'wet':w.t<0&&w.prevMax>1&&w.snow<2?'ice':w.snow>3?'soft':'groomed'}
async function fetchWeather(){try{let u='https://api.open-meteo.com/v1/forecast?latitude='+encodeURIComponent((route.points[0][1]/111195+data.origin[0]).toFixed(5))+'&longitude='+encodeURIComponent((route.points[0][0]/(111195*Math.cos(data.origin[0]*Math.PI/180))+data.origin[1]).toFixed(5))+'&current=temperature_2m,snowfall,wind_speed_10m,weather_code,cloud_cover&hourly=temperature_2m,snowfall,snow_depth&past_days=1&forecast_days=1&timezone=America%2FDenver';let r=await fetch(u,{signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(10000):undefined});if(!r.ok)throw Error(r.status);let a=await r.json(),i=a.hourly.time.findIndex(t=>t.slice(0,13)===a.current.time.slice(0,13));if(i<0)throw Error('Missing recent hours');let start=Math.max(0,i-24);let ss=a.hourly.snowfall.slice(start,i).reduce((t,v)=>t+(v||0),0);live={t:a.current.temperature_2m,snow:ss,wind:a.current.wind_speed_10m,code:a.current.weather_code,depth:a.hourly.snow_depth[i],prevMax:Math.max(...a.hourly.temperature_2m.slice(start,i)),cloud:a.current.cloud_cover,source:'LIVE MODEL WEATHER',stamp:a.current.time.replace('T',' ')};live.kind=surface(live);live.label=live.kind;try{localStorage.setItem('alpine03Weather:'+route.id,JSON.stringify({...live,cached:Date.now()}))}catch{} }catch(e){try{let q=JSON.parse(localStorage.getItem('alpine03Weather:'+route.id));if(q&&Date.now()-q.cached<10800000)live={...q,source:'CACHED MODEL WEATHER'}}catch{} }if((state==='menu'||state==='done')&&mode==='live'){applyWeather();bestText();} }
const sample={groomed:{t:-5,snow:0,wind:6,code:0,kind:'groomed'},powder:{t:-9,snow:22,wind:8,code:71,kind:'powder'},ice:{t:-3,snow:0,wind:6,code:0,kind:'ice'},storm:{t:-10,snow:25,wind:45,code:75,kind:'powder'}};
function applyWeather(){weather=mode==='live'?(live||{...sample.groomed,source:'DEMO / LIVE UNAVAILABLE'}):{...sample[mode],source:'SELECTED CONDITIONS'};$('weatherlabel').textContent=weather.source;$('condition').textContent=Math.round(weather.t*1.8+32)+'°F · '+weather.kind.toUpperCase();$('weatherdetail').textContent=(weather.snow/2.54).toFixed(1)+'″ snow / 24h · '+Math.round(weather.wind*.6214)+' mph wind'+(weather.stamp?' · '+weather.stamp.slice(11)+' MT':'');let storm=weather.code>=71&&weather.code<=86;scene.fogDensity=storm?.003:weather.cloud>80?.00085:.00022;piste.specularPower=weather.kind==='ice'?72:weather.kind==='wet'?45:24;piste.specularColor=c(weather.kind==='ice'?'#334657':weather.kind==='wet'?'#18222c':'#0a0e12');if(piste.bumpTexture)piste.bumpTexture.level=weather.kind==='ice'?.12:weather.kind==='powder'?.67:.37;piste.diffuseTexture=weather.kind==='powder'||weather.kind==='soft'?powderTex:stripe;piste.diffuseColor=c(weather.kind==='wet'?'#d2dce0':weather.kind==='ice'?'#e0edfa':'#fffdf9');flakes.emitRate=storm?(weather.code===75?230:90):0;flakes.direction1.x=weather.wind*.035;flakes.direction2.x=weather.wind*.07;applyStyle()}
function applyStyle(){
 let storm=weather.code>=71&&weather.code<=86,cloud=weather.cloud>80;
 let hour=Number((weather.stamp||'12:00').match(/(\d{2}):(\d{2})/)?.[1]||12),elev=clamp(Math.sin((hour-7)/10*Math.PI),.12,.9),az=(hour-12)*.17;
 let dir=new V(-Math.cos(az)*Math.sqrt(1-elev*elev),-elev,Math.sin(az)*.65+.32).normalize();
 let horizon=storm?'#bcc8d1':cloud?'#b9c6cf':'#c2d9ee';
 scene.clearColor=B.Color4.FromColor3(c(horizon),1);scene.fogColor=c(horizon);scene.fogDensity=storm?.0025:cloud?.00085:.00022;
 skyMat.setColor3('bottomColor',c(horizon));skyMat.setColor3('topColor',c(storm?'#a8b8c8':cloud?'#92a6bd':'#366fae'));skyMat.setVector3('sunDir',dir.scale(-1));skyMat.setFloat('clouds',storm?.92:cloud?.75:clamp((weather.cloud||10)/100,0,.6));
 sun.diffuse=c(elev<.35?'#ffd7a8':'#fff0dd');sun.intensity=storm?.42:cloud?.75:2.4;hemi.intensity=storm?.84:cloud?.85:.62;hemi.groundColor=c('#8da9c1');sun.direction=dir;
 scene.environmentIntensity=storm?.50:.56;
}
let startPhase='held',openingElapsed=0;const openingDuration=.42;
let state='menu',x=0,z=0,speed=0,heading=0,elapsed=0,penalty=0,pass=0,next=0,cameraMode=0,crash=0,msgUntil=0,boostReadyAt=0,boostFlashUntil=0,boostCount=0;const key={left:false,right:false,brake:false,tuck:false};let controls=null,audio=null,skiAudio=null,sim=SkiSim.fresh(),accumulator=0;const fixedStep=1/120;
function beep(freq, dur=.11,type='sine',vol=.08){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.7,audio.currentTime+dur);g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}
function notice(t,kind='info'){$('notice').textContent=t;$('notice').dataset.kind=kind;$('notice').style.opacity='1';msgUntil=performance.now()+1400}
function clearNotice(){msgUntil=0;$('notice').style.opacity='0'}
function unlockAudio(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();skiAudio=makeSkiAudio(audio)}audio.resume().catch(()=>{})}catch{}}
function stopInput(){controls?.clear();for(let k in key)key[k]=false}
function setPausedUI(paused){document.body.dataset.play=state;for(let id of ['route','racer','mode'])$(id).disabled=paused;$('mid').classList.toggle('paused',paused);$('restart').classList.toggle('hidden',!paused);$('mainMenu').classList.toggle('hidden',!paused)}
function reset(){startPhase='held';openingElapsed=0;setBar(0);marks.clear();const restarting=state==='paused';racer.color($('racer').value);x=center(0);z=0;heading=0;sim=SkiSim.fresh(x,z);speed=sim.speed;accumulator=0;elapsed=0;penalty=0;pass=0;next=0;crash=0;boostReadyAt=0;boostFlashUntil=0;boostCount=0;stopInput();clearNotice();if(!restarting)applyWeather();state='race';setPausedUI(false);$('mid').classList.add('hidden');$('pause').textContent='Pause';unlockAudio();skiAudio?.silence();beep(660);update(0,true);}
function recordKey(){return 'alpine08Best:'+route.id+':'+weather.kind}function bestText(){let v;try{v=localStorage.getItem(recordKey())}catch{};$('best').textContent=v?'Personal best · '+weather.kind+': '+Number(v).toFixed(2)+' s':'No '+weather.kind+' personal best yet'}
function finish(){state='done';stopInput();setPausedUI(false);skiAudio?.silence();clearNotice();const score=elapsed+penalty;try{let b=Number(localStorage.getItem(recordKey()))||Infinity;if(score<b)localStorage.setItem(recordKey(),score)}catch{};$('title').textContent=score.toFixed(2)+' s';$('description').textContent=pass+' / '+gates.length+' gates cleared · '+elapsed.toFixed(2)+'s race + '+penalty+'s penalties.';$('start').textContent='Race again';$('mid').classList.remove('hidden');bestText();beep(880,.3)}
function pause(){if(state==='race'){state='paused';setPausedUI(true);$('title').textContent='Paused';$('description').textContent='Resume, restart this course, or return to the main menu.';$('start').textContent='Resume race';$('mid').classList.remove('hidden');$('pause').textContent='Resume';stopInput();skiAudio?.silence();clearNotice();}else if(state==='paused'){state='race';setPausedUI(false);stopInput();$('mid').classList.add('hidden');$('pause').textContent='Pause';unlockAudio();}}
function mainMenu(){
  if(state!=='paused')return;
  state='menu';startPhase='held';openingElapsed=0;setBar(0);marks.clear();x=center(0);z=0;heading=0;speed=0;sim=SkiSim.fresh(x,0);sim.vz=0;sim.speed=0;
  elapsed=0;penalty=0;pass=0;next=0;crash=0;accumulator=0;boostReadyAt=0;boostFlashUntil=0;boostCount=0;cameraMode=0;
  stopInput();skiAudio?.silence();clearNotice();setPausedUI(false);applyWeather();bestText();
  $('title').textContent='Alpine Rush';$('description').textContent='Choose a summit descent, racer and snow conditions.';$('start').textContent='Enter starting chute';$('pause').textContent='Pause';$('mid').classList.remove('hidden');$('menuBody').scrollTop=0;update(0,true);
}
function pressTuck(){if(state!=='race')return false;if(startPhase==='held'){startPhase='opening';openingElapsed=0;unlockAudio();beep(460,.15,'triangle');updateBoostStatus();return true}return startPhase==='opening'||sim.z<chute.end;}
function activateBoost(){
  if(state!=='race'||startPhase!=='running'||sim.z<chute.end||crash>0||key.brake)return;
  if(elapsed<boostReadyAt){notice('Boost recharging');return}
  const delta=SkiSim.boost(sim);
  if(delta<.05){notice('Maximum speed');return}
  speed=sim.speed;boostCount++;boostReadyAt=elapsed+4;boostFlashUntil=elapsed+.85;
  beep(980,.15,'sine',.1);notice('Speed boost · +'+Math.round(delta*2.23694)+' mph','good');update(0,true);
}
function updateBoostStatus(){
  const el=$('boostStatus'),remaining=Math.max(0,boostReadyAt-elapsed);
  document.body.dataset.launch=startPhase;
  $('startPrompt').textContent=startPhase==='held'?'PRESS TUCK TO RELEASE':'START BAR OPENING';
  if(startPhase!=='running'){el.textContent=startPhase==='held'?'START · PRESS TUCK':'START · BAR OPENING';el.dataset.boost='ready';return;}
  if(state==='race'&&sim.z<chute.end){el.textContent='GRAVITY LAUNCH';el.dataset.boost='ready';return;}
  if(state==='race'&&elapsed<boostFlashUntil){el.textContent='BOOST ACTIVATED';el.dataset.boost='active'}
  else if(remaining>0){el.textContent='BOOST · '+remaining.toFixed(1)+'s';el.dataset.boost='cooldown'}
  else{const taps=controls?.tapProgress()||0;el.textContent=taps?'BOOST · '+taps+'/3 TAPS':'BOOST · TUCK ×3';el.dataset.boost='ready'}
}
function hit(){crash=1.1;penalty+=5;skiAudio?.crash();notice('Off course · +5 seconds','bad');if(physics){let puff=ball('impact snow',.18,white,new V(x,visibleHeight(x,z)+.7,z));let agg=new B.PhysicsAggregate(puff,B.PhysicsShapeType.SPHERE,{mass:.05,restitution:.3},scene);agg.body.setLinearVelocity(new V((rnd()-.5)*6,4,4));setTimeout(()=>{agg.dispose();puff.dispose()},1800)}}
function advance(dt){if(state!=='race'||startPhase==='held')return;accumulator+=Math.min(.25,dt);while(accumulator>=fixedStep&&state==='race'){accumulator-=fixedStep;if(startPhase==='opening'){openingElapsed+=fixedStep;setBar(openingElapsed/openingDuration);if(openingElapsed>=openingDuration){startPhase='running';setBar(1);beep(880,.13);}continue;}elapsed+=fixedStep;let oldX=sim.x,oldZ=sim.z;let input=crash>0?{}:key;if(sim.z<chute.straight)input={...input,left:false,right:false,noPush:true};SkiSim.step(sim,input,height,weather,fixedStep);if(sim.z<chute.end&&Math.abs(sim.x)>chute.half-.45){sim.x=Math.sign(sim.x)*(chute.half-.45);sim.vx=0;sim.yaw*=.92;}let side=sim.x-center(sim.z);if(Math.abs(side)>halfWidth){let impact=crash<=0;SkiSim.rebound(sim,center(sim.z),Math.sign(side),impact,halfWidth);if(impact)hit()}if(crash>0)crash=Math.max(0,crash-fixedStep);while(next<gates.length&&sim.z>=gates[next].z){let g=gates[next++];let cross=lerp(oldX,sim.x,clamp((g.z-oldZ)/Math.max(.00001,sim.z-oldZ),0,1));if(Math.abs(cross-g.x)<=g.half){pass++;beep(760);notice('Gate '+next+' / '+gates.length+' cleared','good')}else{penalty+=3;beep(150,.15,'triangle');notice('Missed gate · +3 seconds','bad')}}if(sim.z>=length){sim.z=length;finish()}}
x=sim.x;z=sim.z;speed=sim.speed;heading=sim.yaw;if(sim.stalled>1.4&&state==='race')notice('Hold TUCK to pole-push');}
let hudTick=0;
function update(dt,snap=false){if(state==='race')advance(dt);
const w=course.world(x,z),yaw=w.bearing+heading,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
const fxl=Math.sin(heading),fzl=Math.cos(heading),rxl=Math.cos(heading),rzl=-Math.sin(heading);
const gz=(raceSurface(x-fxl*1.5,z-fzl*1.5)-raceSurface(x+fxl*1.5,z+fzl*1.5))/3;
const gx=(raceSurface(x+rxl,z+rzl)-raceSurface(x-rxl,z-rzl))/2;
const pitch=Math.atan(gz),roll=clamp(Math.atan(gx),-.30,.30);root.rotation.set(pitch,yaw,roll);
const rm=B.Matrix.RotationYawPitchRoll(yaw,pitch,roll),skiGap=.20+.085*sim.brake;
// Resolve each ski's support separately, allowing the legs to flex independently on uneven snow.
function skiSupport(sx){let y=-Infinity;for(const zz of [-.75,0,.75]){let off=V.TransformCoordinates(new V(sx,0,zz),rm);y=Math.max(y,raceSurface(x+Math.cos(w.bearing)*off.x-Math.sin(w.bearing)*off.z,z+Math.sin(w.bearing)*off.x+Math.cos(w.bearing)*off.z)+.07-off.y)}return y}
const supportL=skiSupport(-skiGap),supportR=skiSupport(skiGap),y=Math.max(raceSurface(x,z)+.07,(supportL+supportR)/2);
const localUp=V.TransformNormal(V.Up(),rm).y,verticalScale=Math.max(.55,localUp),skiHeightL=clamp((supportL-y)/verticalScale,-.24,.24),skiHeightR=clamp((supportR-y)/verticalScale,-.24,.24);
root.position.set(w.x,y,w.z);if(state==='race'&&speed>2&&z>chute.end)marks.add(w.x,w.z,yaw,skiGap,sim.edge,z);racer.pose({...sim,time:elapsed,terrainRoll:roll,crash:crash*Math.sin(crash*7),skiHeightL,skiHeightR});
// Third-person camera is aimed at the skier's torso, not far ahead of the skier.
// Lift it over intervening terrain and keep the full model inside the frustum.
const wide=cameraMode===2,distance=wide?17:6.8,camX=x-Math.sin(heading)*distance*.28,camZ=z-distance;
const cy=Math.max(y+(wide?7.2:3.8),raceSurface(camX,camZ)+2.3);
const torsoTarget=new V(w.x,y+1.02,w.z);
function clearance(pos){let lift=0;for(let i=1;i<=12;i++){const t=i/12,px=lerp(torsoTarget.x,pos.x,t),pz=lerp(torsoTarget.z,pos.z,t);const raw=worldVisible(px,pz),local=raceSurface(lerp(x,camX,t),lerp(z,camZ,t));const floor=Math.max(raw,local);lift=Math.max(lift,(floor+.32-lerp(torsoTarget.y,pos.y,t))/t)}pos.y+=Math.max(0,lift);return pos}
let targetPos=cameraMode===1?world(x,z+.36,y+1.55):clearance(world(camX,camZ,cy));
if(snap||dt===0||cameraMode===1)cam.position.copyFrom(targetPos);else{cam.position=V.Lerp(cam.position,targetPos,1-Math.exp(-dt*9));clearance(cam.position);}
if(cameraMode===1){let lookZ=Math.min(z+28,length+20),lookX=x+Math.sin(heading)*4;cam.setTarget(world(lookX,lookZ,raceSurface(lookX,lookZ)+1.5));}
else{const ahead=world(x+Math.sin(heading)*1.8,Math.min(z+(wide?6:3.4),length+10),y+1.0);cam.setTarget(V.Lerp(torsoTarget,ahead,wide?.25:.27));}
cam.fov=.89+Math.min(.15,speed*.0028);racer.setVisible(cameraMode!==1);sun.position.copyFrom(new V(w.x,y,w.z).subtract(sun.direction.scale(100)));
flakes.emitter.copyFrom(cam.position);spray.emitter.copyFrom(world(x,z-.6,y+.03));let back=course.frame(z).bearing+heading;spray.direction1.set(-Math.sin(back)*3-Math.cos(back)*sim.edge*2,1.1,-Math.cos(back)*3+Math.sin(back)*sim.edge*2);spray.direction2.set(-Math.sin(back)*1.2+Math.cos(back)*.8,1.7,-Math.cos(back)*1.2+Math.sin(back)*.8);let p=SkiSim.profiles[weather.kind]||SkiSim.profiles.groomed;spray.emitRate=state==='race'?Math.min(220,speed*p.spray*(.6+Math.abs(sim.edge)*1.6+sim.brake*2)):0;
skiAudio?.carve(sim,state==='race'&&crash<=0,weather.kind);
if(performance.now()>msgUntil)$('notice').style.opacity='0';else{
  const cv=$('view'),n=$('notice'),W=cv.clientWidth,H=cv.clientHeight;
  let px=W*.5,py=H*.77;
  if(cameraMode!==1){
    const point=B.Vector3.Project(root.position,B.Matrix.Identity(),cam.getViewMatrix().multiply(cam.getProjectionMatrix()),new B.Viewport(0,0,W,H));
    if(Number.isFinite(point.x)&&Number.isFinite(point.y)){px=point.x;py=point.y+Math.max(23,H*.045);}
  }
  n.style.left=clamp(px,Math.min(W/2,n.offsetWidth/2+8),Math.max(W/2,W-n.offsetWidth/2-8))+'px';
  const padTop=document.querySelector('.bottom').getBoundingClientRect().top;const maxY=Math.min(H-36-n.offsetHeight,padTop-8-n.offsetHeight);n.style.top=clamp(py,Math.min(H*.52,maxY),Math.max(0,maxY))+'px';
}hudTick+=dt;if(hudTick>.09||snap){hudTick=0;updateBoostStatus();$('speed').textContent=Math.round(speed*2.23694);$('time').textContent=elapsed.toFixed(1);$('gates').textContent=pass+'/'+gates.length;$('dist').textContent=Math.max(0,Math.round(length-z)).toLocaleString()+' m to finish';$('bar').style.width=(100*z/length)+'%';$('penalty').textContent='Penalty +'+penalty+'s';let gate=gates[next];$('nextGate').textContent=gate?('Next: '+Math.max(0,Math.round(gate.z-z))+'m · '+(gate.x-x>1.5?'RIGHT':gate.x-x< -1.5?'LEFT':'STRAIGHT')):'Finish ahead';$('edgeLabel').textContent='Edge '+Math.round(Math.abs(sim.edge)*55)+'°';$('gripLabel').textContent='Grip '+Math.round(sim.grip*100)+'%';$('slipLabel').textContent='Slip '+sim.slip.toFixed(1);$('gripBar').style.width=Math.round(sim.grip*100)+'%';$('gripBar').style.background=sim.grip<.4?'#f4896d':'#85d2f2';}}
controls=AlpineControls.mountTouchControls({key,isRacing:()=>state==='race',onPause:pause,onCamera:cycle,onBoost:activateBoost,onTuckPress:pressTuck});
function cycle(){cameraMode=(cameraMode+1)%3;update(0,true);notice(['Chase camera','First person','Wide camera'][cameraMode])}$('camera').onclick=cycle;$('pause').onclick=pause;$('start').onclick=()=>state==='paused'?pause():reset();$('restart').onclick=()=>{if(state==='paused')reset()};$('mainMenu').onclick=mainMenu;$('mode').onchange=e=>{if(state==='paused'){e.target.value=mode;return}mode=e.target.value;applyWeather();bestText()};$('racer').onchange=e=>{if(state==='paused'){return}racer.color(e.target.value);};addEventListener('blur',()=>{if(state==='race')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='race')pause()});let resizePending=false,orientation=innerWidth>innerHeight;
function fitViewport(){if(resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;const vv=window.visualViewport;const h=vv&&Math.abs(vv.scale-1)<.02?Math.round(vv.height):innerHeight;document.documentElement.style.setProperty('--app-height',h+'px');engine.resize();const now=innerWidth>innerHeight;if(now!==orientation){orientation=now;stopInput();if(state==='race')pause();}if(state!=='race')update(0,true);});}
addEventListener('resize',fitViewport);window.visualViewport?.addEventListener('resize',fitViewport);fitViewport();
window.addEventListener('pagehide',()=>{stopInput();if(state==='race')pause()});
function applyQuality(q){quality=q;try{localStorage.setItem('alpineGraphics',q)}catch{};engine.setHardwareScalingLevel(q==='performance'?1.45:q==='ultra'?.85:1);shadows.filteringQuality=q==='performance'?B.ShadowGenerator.QUALITY_LOW:q==='ultra'?B.ShadowGenerator.QUALITY_HIGH:B.ShadowGenerator.QUALITY_MEDIUM;forestVisual.setQuality(q);snow.bumpTexture.level=q==='performance'?.10:.22;scene.shadowsEnabled=true;qualityAt=performance.now()+3500}
const graphicsDescriptions={performance:'Lower rendering resolution and fewer trees for smoother play on phones.',balanced:'A balance of visual detail and frame rate.',ultra:'More scenery detail and higher-quality shadows for faster devices.'};
function showGraphicsDescription(){$('graphicsDetail').textContent=graphicsDescriptions[$('graphics').value]||graphicsDescriptions.balanced}
$('graphics').value=quality;showGraphicsDescription();$('graphics').onchange=e=>{applyQuality(e.target.value);showGraphicsDescription()};
$('settingsBtn').onclick=()=>{if(state==='menu'||state==='done'){$('graphics').value=quality;showGraphicsDescription();$('settingsDialog').showModal();}};
$('settingsClose').onclick=()=>$('settingsDialog').close();
$('settingsDialog').addEventListener('close',()=>{$('settingsBtn').focus({preventScroll:true})});
const sel=$('route');for(let summit of [...new Set(data.routes.map(r=>r.start))]){let group=document.createElement('optgroup');group.label=summit;for(let r of data.routes.filter(q=>q.start===summit)){let opt=document.createElement('option');opt.value=r.id;opt.textContent=r.name+' · '+Math.round(r.length)+'m';group.append(opt)}sel.append(group)}sel.value=route.id;
try{let r=sessionStorage.getItem('alpineRacer'),m=sessionStorage.getItem('alpineMode');if(r)$('racer').value=r;if(m){$('mode').value=m;mode=m}}catch{}
sel.onchange=()=>{if(state==='paused'||state==='race')return;try{sessionStorage.setItem('alpineRacer',$('racer').value);sessionStorage.setItem('alpineMode',$('mode').value)}catch{}let u=new URL(location.href);u.searchParams.set('v','1.2');u.searchParams.set('run',sel.value);location.href=u.toString()};
$('routeInfo').textContent=route.start+' · '+route.difficulty.toUpperCase()+' · '+Math.round(route.startElevation*3.28084).toLocaleString()+' ft start · '+Math.round(route.drop*3.28084).toLocaleString()+' ft vertical';$('courseName').textContent=route.name;$('gates').textContent='0/'+gates.length;mountTrailMap($('routeMap'),data,route,{detail:$('mapDetail'),overview:$('mapOverview')});
for(const mesh of scene.meshes)mesh.renderingGroupId=mesh===sky?0:1;
x=center(0);sim=SkiSim.fresh(x,0);sim.vz=0;sim.speed=0;racer.color($('racer').value);update(0,true);bestText();applyWeather();fetchWeather();setInterval(fetchWeather,15*60*1000);$('loading').classList.add('hidden');let qualityAt=performance.now()+3500;engine.runRenderLoop(()=>{let dt=Math.min(.25,engine.getDeltaTime()/1000);if(state!=='paused')update(dt);scene.render();if(engine.getFps()<25&&performance.now()>qualityAt&&engine.getHardwareScalingLevel()<2.5){engine.setHardwareScalingLevel(Math.min(2.5,engine.getHardwareScalingLevel()+.25));qualityAt=performance.now()+2500;}});
window.__alpine={scene,engine,get state(){return state},get launch(){return {phase:startPhase,barY:releaseBar.position.y,closedY:barClosed}},get progress(){return z},get physics(){return physics},get quality(){return quality},get forestCount(){return forestVisual.count},get detailedTerrain(){return terrainVisual.patch},get weather(){return weather},get terrain(){return data},get route(){return route},get score(){return {elapsed,penalty,pass}},get simulation(){return {...sim}},get inputs(){return {...key}},get boost(){return {count:boostCount,cooldown:Math.max(0,boostReadyAt-elapsed),taps:controls?.tapProgress()||0}},get sound(){return skiAudio?{carve:skiAudio.level,impacts:skiAudio.impacts}:null},get racer(){return $('racer').value},get bodyBalance(){return racer.balance()},get cameraMode(){return cameraMode},get racerVisible(){return racer.visible()},get gates(){return gates.map(g=>({...g}))},reset,advance,tick:update};
})().catch(e=>{console.error(e);document.getElementById('loading').innerHTML='<span class="error">Unable to load the game. Use a web server (GitHub Pages), not a file preview.</span>'});
