/* Alpine Rush 0.7: terrain patches, slope coloring, and instanced alpine forests. */
(function(root){
'use strict';
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),lerp=(a,b,t)=>a+(b-a)*t;
function makeTerrain(B,scene,data,course,material,farMaterial){
 const nx=224,nz=224,dx=(data.xmax-data.xmin)/nx,dz=(data.zmax-data.zmin)/nz;
 const points=course.route.points,margin=245;
 const ix0=clamp(Math.floor((Math.min(...points.map(p=>p[0]))-margin-data.xmin)/dx),0,nx-1),ix1=clamp(Math.ceil((Math.max(...points.map(p=>p[0]))+margin-data.xmin)/dx),ix0+1,nx);
 const iz0=clamp(Math.floor((Math.min(...points.map(p=>p[1]))-margin-data.zmin)/dz),0,nz-1),iz1=clamp(Math.ceil((Math.max(...points.map(p=>p[1]))+margin-data.zmin)/dz),iz0+1,nz);
 const patch={x0:data.xmin+ix0*dx,x1:data.xmin+ix1*dx,z0:data.zmin+iz0*dz,z1:data.zmin+iz1*dz,nx:(ix1-ix0)*6,nz:(iz1-iz0)*6};
 function triang(x,z,x0,z0,x1,z1,W,H,fn){
  let u=clamp((x-x0)/(x1-x0)*W,0,W-.000001),v=clamp((z-z0)/(z1-z0)*H,0,H-.000001),i=Math.floor(u),j=Math.floor(v),fx=u-i,fz=v-j,ddx=(x1-x0)/W,ddz=(z1-z0)/H,xx=x0+i*ddx,zz=z0+j*ddz,a=fn(xx,zz),b=fn(xx+ddx,zz),c=fn(xx,zz+ddz),d=fn(xx+ddx,zz+ddz);
  return fx+fz<=1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz)
 }
 const coarse=(x,z)=>triang(x,z,data.xmin,data.zmin,data.xmax,data.zmax,nx,nz,course.worldHeight);
 function detailed(x,z){
  const edge=Math.min(x-patch.x0,patch.x1-x,z-patch.z0,patch.z1-z);
  const t=clamp(edge/Math.max(dx,dz),0,1);
  return lerp(coarse(x,z),course.worldHeight(x,z),t);
 }
 function height(x,z){return x>=patch.x0&&x<=patch.x1&&z>=patch.z0&&z<=patch.z1?triang(x,z,patch.x0,patch.z0,patch.x1,patch.z1,patch.nx,patch.nz,detailed):coarse(x,z)}
 function surfaceColor(x,z,y){
  let slope=Math.hypot(course.worldHeight(x+8,z)-course.worldHeight(x-8,z),course.worldHeight(x,z+8)-course.worldHeight(x,z-8))/16;
  let noise=(Math.sin(x*.018+Math.sin(z*.012)*2)*Math.cos(z*.023)+Math.sin(x*.055-z*.031)*.4)*.5+.5;
  let rock=clamp((slope-.68)*1.35+(noise-.5)*.18,0,.72);
  let ridge=clamp((y+data.base-2890)/230,0,1);
  rock*=.38+.75*ridge;let tint=.97+.03*noise;
  return [lerp(tint,.40,rock),lerp(tint,.37,rock),lerp(tint,.33,rock),1];
 }
 function grid(name,x0,z0,x1,z1,w,h,fn,hole){
  const p=[],ids=[],uv=[],colors=[],norm=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   let x=lerp(x0,x1,i/w),z=lerp(z0,z1,j/h),y=fn(x,z);p.push(x,y,z);uv.push(x/5,z/5);colors.push(...surfaceColor(x,z,y));
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(hole&&i>=ix0&&i<ix1&&j>=iz0&&j<iz1)continue;let a=j*(w+1)+i;ids.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)}
  B.VertexData.ComputeNormals(p,ids,norm);const v=new B.VertexData();v.positions=p;v.indices=ids;v.normals=norm;v.uvs=uv;v.colors=colors;const mesh=new B.Mesh(name,scene);v.applyToMesh(mesh);mesh.material=hole?farMaterial:material;mesh.receiveShadows=true;mesh.hasVertexAlpha=false;return mesh
 }
 const far=grid('Park City regional terrain',data.xmin,data.zmin,data.xmax,data.zmax,nx,nz,course.worldHeight,true);
 const near=grid('detailed summit terrain',patch.x0,patch.z0,patch.x1,patch.z1,patch.nx,patch.nz,detailed,false);
 return {far,near,height,patch,surfaceColor};
}
function forest(B,scene,course,data,height,quality){
 let seed=871;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const material=new B.StandardMaterial('alpine vegetation vertex colors',scene);material.diffuseColor=B.Color3.White();material.specularColor=new B.Color3(.035,.04,.04);material.backFaceCulling=false;
 const close=[],far=[];
 function prototype(name,variant,detail){
  const p=[],ids=[],colors=[],normal=[];
  const add=(x,y,z,col)=>{p.push(x,y,z);colors.push(...col,1);return p.length/3-1};
  const tri=(a,b,c)=>ids.push(a,b,c);
  const bark=[.23,.17,.12],green=[.075+.015*variant,.19+.02*variant,.15+.013*variant],snow=[.80,.86,.91];
  let h=7.6+variant*.8,r=2.0-variant*.18,tiers=detail?10:4,n=detail?12:5;
  // Irregular branch skirts: drooping tips and rising inner whorls, distinct snow on upper branches.
  for(let j=0;j<tiers;j++){
   let t=j/tiers,y=1.1+t*(h-1.2),radius=r*Math.pow(1-t,.78)*(1+.11*Math.sin(j*1.9+variant)),phase=j*1.17+variant,top=add(0,y+(detail?.69:.95),0,snow);
   const mid=[],tip=[],bottom=[];
   for(let k=0;k<n;k++){
    let a=phase+k/n*2*Math.PI,rr=radius*(.79+.23*rand()+(k%2?.10:-.04)),drop=.15+rand()*.25;
    mid.push(add(Math.cos(a)*rr*.53,y+.25+rand()*.18,Math.sin(a)*rr*.53,[.69+rand()*.18,.77+rand()*.13,.82+rand()*.12]));
    tip.push(add(Math.cos(a)*rr,y-drop,Math.sin(a)*rr,green.map(v=>v*(.78+rand()*.4))));
    bottom.push(add(Math.cos(a)*rr*.46,y-.23,Math.sin(a)*rr*.46,green.map(v=>v*.65)));
   }
   for(let k=0;k<n;k++){let l=(k+1)%n;tri(top,mid[k],mid[l]);tri(mid[k],tip[k],mid[l]);tri(mid[l],tip[k],tip[l]);if(detail){tri(tip[k],bottom[k],tip[l]);tri(tip[l],bottom[k],bottom[l])}}
  }
  for(let k=0;k<7;k++){let a=k/7*Math.PI*2,b=(k+1)/7*Math.PI*2;let q=add(Math.cos(a)*.15,0,Math.sin(a)*.15,bark),s=add(Math.cos(b)*.15,0,Math.sin(b)*.15,bark),t=add(Math.cos(a)*.045,h*.92,Math.sin(a)*.045,bark),u=add(Math.cos(b)*.045,h*.92,Math.sin(b)*.045,bark);tri(q,s,t);tri(s,u,t)}
  B.VertexData.ComputeNormals(p,ids,normal);const m=new B.Mesh(name,scene),vd=new B.VertexData();vd.positions=p;vd.indices=ids;vd.normals=normal;vd.colors=colors;vd.applyToMesh(m);m.material=material;m.hasVertexAlpha=false;m.isPickable=false;return m
 }
 for(let i=0;i<3;i++){close.push(prototype('detailed spruce '+i,i,true));far.push(prototype('distance optimized spruce '+i,i,false))}
 // Spatial index of mapped runs; avoid placing forest in existing ski corridors.
 const grid=new Map(),cell=35;
 function index(x,z){let k=Math.floor(x/cell)+','+Math.floor(z/cell),a=grid.get(k)||[];a.push([x,z]);grid.set(k,a)}
 for(const tr of data.trails)for(let i=0;i<tr.points.length-1;i++){let a=tr.points[i],b=tr.points[i+1],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/18));for(let j=0;j<=n;j++)index(lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n))}
 function clear(x,z,r){let u=Math.floor(x/cell),v=Math.floor(z/cell);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(let a of grid.get((u+i)+','+(v+j))||[])if(Math.hypot(a[0]-x,a[1]-z)<r)return false;return true}
 let buckets=Array.from({length:6},()=>[]),pts=course.route.points;
 function place(x,z,near){
  if(x<data.xmin||x>data.xmax||z<data.zmin||z>data.zmax)return;
  let y=height(x,z),e=y+data.base;if(e>2975||e<2220)return;
  let slope=Math.hypot(height(x+7,z)-height(x-7,z),height(x,z+7)-height(x,z-7))/14;if(slope>.9||!clear(x,z,near?course.route.width+13:15))return;
  const forestMask=.48+.27*Math.sin(x*.009+Math.cos(z*.004)*2)+.21*Math.cos(z*.011-x*.003);if(rand()>forestMask+.25)return;
  let scale=.58+rand()*.84,variant=Math.floor(rand()*3),m=B.Matrix.Compose(new B.Vector3(scale*(.86+rand()*.22),scale,scale),B.Quaternion.RotationAxis(B.Vector3.Up(),rand()*Math.PI*2),new B.Vector3(x,y-.12,z));
  buckets[(near?0:3)+variant].push(...m.toArray());
 }
 // Sample along the whole course and mountain rather than a single repetitive tree row.
 for(let i=0;i<1900;i++){let s=rand()*course.length,x=(rand()<.5?-1:1)*(course.route.width+12+Math.pow(rand(),1.4)*270),p=course.world(x,s);place(p.x,p.z,Math.abs(x)<130)}
 for(let i=0;i<10000;i++){let x=lerp(data.xmin,data.xmax,rand()),z=lerp(data.zmin,data.zmax,rand());if(pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<280))continue;place(x,z,false)}
 const meshes=[...close,...far];
 function setQuality(q){for(let i=0;i<6;i++){let b=buckets[i],n=b.length/16,ratio=q==='performance'?.42:q==='ultra'?1:.72;let count=Math.floor(n*ratio);meshes[i].thinInstanceSetBuffer('matrix',new Float32Array(b.slice(0,count*16)),16,true);meshes[i].setEnabled(count>0)}}
 setQuality(quality);return {meshes,setQuality,count:buckets.reduce((s,x)=>s+x.length/16,0)};
}
function skiMarks(B,scene,height){
 const max=260,positions=new Float32Array(max*2*4*3),indices=[],normals=new Float32Array(positions.length);
 for(let i=0;i<max*2;i++){const a=i*4;indices.push(a,a+1,a+2,a+1,a+3,a+2);for(let j=0;j<4;j++)normals[(a+j)*3+1]=1}
 const mesh=new B.Mesh('recent paired ski grooves',scene),v=new B.VertexData();v.positions=positions;v.indices=indices;v.normals=normals;v.applyToMesh(mesh,true);mesh.alwaysSelectAsActiveMesh=true;mesh.isPickable=false;
 const m=new B.StandardMaterial('compressed snow trail',scene);m.diffuseColor=new B.Color3(.43,.55,.68);m.emissiveColor=new B.Color3(.33,.45,.56);m.disableLighting=true;m.alpha=.19;m.backFaceCulling=false;m.disableDepthWrite=true;mesh.material=m;
 let last=null,index=0,grooveWidth=.025;
 function setSnow(p){grooveWidth=p.groove[0];m.alpha=p.groove[1]}
 function clear(){positions.fill(0);mesh.updateVerticesData(B.VertexBuffer.PositionKind,positions,false);last=null;index=0}
 function add(x,z,yaw,gap,edge,progress){
  if(!last||progress<last.progress){clear();last={x,z,yaw,gap,progress};return}
  if(Math.hypot(x-last.x,z-last.z)<1.0)return;
  const width=grooveWidth+Math.abs(edge)*.018;
  for(let n=0;n<2;n++){let side=n===0?-1:1,base=(index*2+n)*12,corners=[];
   for(const p of [last,{x,z,yaw,gap,progress}])for(let w of [-width,width]){let sx=p.x+Math.cos(p.yaw)*(side*p.gap+w),sz=p.z-Math.sin(p.yaw)*(side*p.gap+w);corners.push(sx,height(sx,sz)+.21,sz)}
   positions.set(corners,base);
  }
  index=(index+1)%max;last={x,z,yaw,gap,progress};mesh.updateVerticesData(B.VertexBuffer.PositionKind,positions,false);
 }
 return {clear,add,setSnow};
}
root.AlpineVisuals={makeTerrain,forest,skiMarks};
})(window);
