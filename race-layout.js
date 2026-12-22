/* Shared metric launch and gate geometry. Used by game rendering and tests. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function create(course,width,raw){
 const length=course.length,nx=18,nz=Math.ceil(length/2),z0=-12,z1=length+12;
 // Reconstruct the rendered piste triangles in world coordinates, including bends.
 const nodes=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{
  let x=mix(-width,width,i/nx),z=mix(z0,z1,j/nz),p=course.world(x,z);
  return {x:p.x,z:p.z,y:raw(x,z)+.15};
 }));
 const cells=new Map(),size=8,cellKey=(x,z)=>x+':'+z;
 function add(a,b,c){const tri=[a,b,c];for(let j=Math.floor(Math.min(a.z,b.z,c.z)/size);j<=Math.floor(Math.max(a.z,b.z,c.z)/size);j++)for(let i=Math.floor(Math.min(a.x,b.x,c.x)/size);i<=Math.floor(Math.max(a.x,b.x,c.x)/size);i++){let k=cellKey(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(tri)}}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let a=nodes[j][i],b=nodes[j][i+1],c=nodes[j+1][i],d=nodes[j+1][i+1];add(a,b,c);add(b,d,c)}
 function track(x,z){let y=raw(x,z),p=course.world(x,z);for(const [a,b,c] of cells.get(cellKey(Math.floor(p.x/size),Math.floor(p.z/size)))||[]){
  let dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,px=p.x-a.x,pz=p.z-a.z,det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;
  let u=(px*ez-pz*ex)/det,v=(dx*pz-dz*px)/det;if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7)y=Math.max(y,a.y+u*(b.y-a.y)+v*(c.y-a.y));
 }return y}
 const start=-7,straight=11,end=20,half=3,grade=.45,barZ=1.5;
 let anchor=-Infinity;for(let z=start;z<=straight;z+=.25)for(let x=-half;x<=half;x+=.25)anchor=Math.max(anchor,track(x,z)+.17-grade*(straight-z));
 const plane=z=>anchor+grade*(straight-z);
 function floor(x,z){if(z<=straight)return plane(z);let t=smooth((z-straight)/(end-straight));return Math.max(track(x,z)+.025,mix(plane(z),track(x,z)+.025,t))}
 const surface=(x,z)=>Math.abs(x)<=half&&z>=start&&z<=end?floor(x,z):track(x,z);
 const physics=(x,z)=>z<=straight?plane(z):z>=end?course.height(x,z):mix(plane(z),course.height(x,z),smooth((z-straight)/(end-straight)));
 function highest(a,b,z,depth=.08){let max=-Infinity;for(let i=0;i<=Math.ceil(Math.abs(b-a)/.1);i++){let x=mix(a,b,i/Math.max(1,Math.ceil(Math.abs(b-a)/.1)));for(let dz of [-depth,0,depth])max=Math.max(max,surface(x,z+dz));}return max}
 const count=clamp(Math.round(length/55),7,30),gates=[];
 for(let i=0;i<count;i++){
  let z=30+i*(length-60)/(count-1),x=(i%2?1:-1)*Math.min(width*.38,5.5),half=Math.min(width*.45,7.6);
  let panels=[-1,1].map(side=>{let a=x+side*half,b=a+side*1.4,bottom=highest(a,b,z)+.75,top=bottom+.84;return {a,b,bottom,top,postTop:top+.12,bases:[surface(a,z)-.06,surface(b,z)-.06]}});
  gates.push({x,z,half,panels});
 }
 let a=-(width-1),b=width-1,bottom=highest(a,b,length,.32)+3.1;
 const finish={a,b,bottom,top:bottom+.9,bases:[surface(a,length)-.06,surface(b,length)-.06]};
 return {track,surface,physics,chute:{start,straight,end,half,grade,barZ,floor},gates,finish};
}
const api={create};if(typeof module!=='undefined')module.exports=api;else root.AlpineRaceLayout=api;
})(typeof window!=='undefined'?window:globalThis);
