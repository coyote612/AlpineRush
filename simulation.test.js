const assert=require('node:assert/strict'), sim=require('./simulation.js');
const slope=(x,z)=>500-z*.28;
const run=(kind,keys,n=600,start)=>{let s=start||sim.fresh();for(let i=0;i<n;i++)sim.step(s,keys,slope,{kind,wind:0},1/120);return s};
let g=run('groomed',{}), p=run('powder',{}), i=run('ice',{}), t=run('groomed',{tuck:true});assert(g.speed>p.speed);assert(i.speed>g.speed);assert(t.speed>g.speed);
let right=run('groomed',{right:true}),left=run('groomed',{left:true});assert(right.x>0&&left.x<0);assert(Math.abs(right.x+left.x)<.001);
let brake=run('groomed',{brake:true},600,sim.fresh());assert(brake.speed<g.speed);
let iceBrake=run('ice',{brake:true},600,sim.fresh());assert(iceBrake.speed>=brake.speed);
let stalled=sim.fresh();stalled.vz=0;for(let n=0;n<600;n++)sim.step(stalled,{tuck:true},()=>500,{kind:'groomed'},1/120);assert(stalled.z>0);
let high=sim.fresh();high.vz=35;high=run('ice',{right:true},240,high);assert(high.load>1);assert(high.grip<1);
sim.rebound(high,0,1,true);assert(high.x<28&&high.vx<0);
for(let k of ['groomed','powder','ice','wet','soft']){let s=run(k,{right:true,tuck:true},3600);assert(Number.isFinite(s.x)&&Number.isFinite(s.z)&&s.speed<=47.01);}
console.log('PASS: drag, tuck, brake, ice, symmetry, steering, stall push, grip saturation, collision recovery, finite integration');
// Complete the course using the same terrain sampling formula while holding tuck.
const d=require('./terrain.json'),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,dx=d.width/(d.nx-1),dz=(d.z1-d.z0)/(d.nz-1),base=Math.min(...d.values)-20;
function real(x,z){let u=clamp((x+d.width/2)/dx,0,d.nx-1.0001),v=clamp((z-d.z0)/dz,0,d.nz-1.0001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*d.nx+i;return lerp(lerp(d.values[k],d.values[k+1],f),lerp(d.values[k+d.nx],d.values[k+d.nx+1],f),g)-base}
const center=z=>Math.sin(z*.018)*3+Math.sin(z*.006)*4;
function height(x,z){let cx=center(z),w=clamp((38-Math.abs(x-cx))/20,0,1);w=w*w*(3-2*w);let sm=(real(cx,z-35)+2*real(cx,z)+real(cx,z+35))/4;return lerp(real(x,z),sm+Math.sin(x*.075)*.16,w)}
for(let kind of ['groomed','powder','ice','wet']){let s=sim.fresh(),i=0;for(;i<120*600&&s.z<d.length;i++){sim.step(s,{tuck:true},height,{kind},1/120);if(Math.abs(s.x-center(s.z))>28)sim.rebound(s,center(s.z),Math.sign(s.x-center(s.z)),true)}assert(s.z>=d.length,kind+' terrain completion');console.log('PASS terrain',kind,(i/120).toFixed(2)+' s (unpenalized, fixed-input physics test)')}
