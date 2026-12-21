/* Local metric terrain and trail coordinates for Alpine Rush 0.3. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function terrain(data,route){
 let pts=route.points,dist=[0];for(let i=1;i<pts.length;i++)dist.push(dist[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));let length=dist.at(-1);
 function worldHeight(x,z){let u=clamp((x-data.xmin)/(data.xmax-data.xmin)*(data.nx-1),0,data.nx-1.00001),v=clamp((z-data.zmin)/(data.zmax-data.zmin)*(data.nz-1),0,data.nz-1.00001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*data.nx+i;return mix(mix(data.values[k],data.values[k+1],f),mix(data.values[k+data.nx],data.values[k+data.nx+1],f),g)-data.base}
 function center(s){let lo=0,hi=dist.length-1;if(s<=0){let dx=(pts[1][0]-pts[0][0])/dist[1],dz=(pts[1][1]-pts[0][1])/dist[1];return [pts[0][0]+s*dx,pts[0][1]+s*dz]}if(s>=length){let a=pts.length-1,L=dist[a]-dist[a-1],dx=(pts[a][0]-pts[a-1][0])/L,dz=(pts[a][1]-pts[a-1][1])/L;return [pts[a][0]+(s-length)*dx,pts[a][1]+(s-length)*dz]}while(hi-lo>1){let mid=(lo+hi)>>1;if(dist[mid]<s)lo=mid;else hi=mid}let t=(s-dist[lo])/(dist[hi]-dist[lo]);return [mix(pts[lo][0],pts[hi][0],t),mix(pts[lo][1],pts[hi][1],t)]}
 function frame(s){let p=center(s),a=center(s-8),b=center(s+8);let bearing=Math.atan2(b[0]-a[0],b[1]-a[1]);return {x:p[0],z:p[1],bearing}}
 function world(x,s){let f=frame(s);return {x:f.x+Math.cos(f.bearing)*x,z:f.z-Math.sin(f.bearing)*x,bearing:f.bearing}}
 function raw(x,s){let p=world(x,s);return worldHeight(p.x,p.z)}
 // Smooth along the centerline so DEM noise and small trail crests don't produce artificial jumps;
 // retain a reduced cross-slope grade for controllable carving over the actual mapped mountains.
 function height(x,s){let mid=(raw(0,s-12)+2*raw(0,s)+raw(0,s+12))*.25;let side=(raw(x,s)-raw(0,s));return mid+clamp(side,-Math.abs(x)*.32,Math.abs(x)*.32)*.47}
 return {data,route,length,center,frame,world,worldHeight,raw,height};
}
let api={terrain};if(typeof module!=='undefined')module.exports=api;else root.AlpineTerrain=api;
})(typeof window!=='undefined'?window:globalThis);
