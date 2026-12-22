const assert=require('node:assert/strict'),B=require('./babylon.js'),{terrain}=require('./terrain03.js'),{create}=require('./race-layout.js'),SkiSim=require('./simulation.js'),data=require('./parkcity.json');
global.window=global;global.addEventListener=()=>{};global.removeEventListener=()=>{};require('./realism.js');
let totals=0,minStart=Infinity,minClear=Infinity,minExit=Infinity;
const engine=new B.NullEngine();
for(const route of data.routes){
 const scene=new B.Scene(engine),course=terrain(data,route),visual=AlpineVisuals.makeTerrain(B,scene,data,course,null,null),raw=(x,z)=>{let p=course.world(x,z);return visual.height(p.x,p.z)},layout=create(course,route.width,raw);
 const first=layout.gates[0],a=course.world(0,0),b=course.world(first.x,first.z),dist=Math.hypot(a.x-b.x,a.z-b.z);assert(dist>=22.86);minStart=Math.min(minStart,dist);
 let clear=Infinity;
 for(const g of layout.gates)for(const p of g.panels){assert(Math.abs(p.top-p.bottom-.84)<1e-8);for(let i=0;i<=140;i++){let x=p.a+(p.b-p.a)*i/140;for(let dz of [-.08,0,.08])clear=Math.min(clear,p.bottom-layout.surface(x,g.z+dz));}assert(p.bases.every(y=>y<p.bottom));}
 assert(clear>=.60,route.name+' '+clear);minClear=Math.min(minClear,clear);totals+=layout.gates.length;
 for(let i=0;i<=100;i++){const f=layout.finish,x=f.a+(f.b-f.a)*i/100;assert(f.bottom-layout.surface(x,course.length)>=3);}
 let exit=Infinity;
 for(const kind of ['groomed','ice','powder','wet']){
  const s=SkiSim.fresh();let steps=0;for(;steps<120*260&&s.z<course.length;steps++){
   const before=s.z;SkiSim.step(s,{tuck:s.z>=11,noPush:s.z<11},layout.physics,{kind,wind:0},1/120);
   if(s.z<20&&Math.abs(s.x)>2.55){s.x=Math.sign(s.x)*2.55;s.vx=0;}
   if(before<11&&s.z>=11)exit=Math.min(exit,s.speed);
   if(Math.abs(s.x)>route.width)SkiSim.rebound(s,0,Math.sign(s.x),true,route.width);
  }assert(s.z>=course.length,route.name+' '+kind+' stalled at '+s.z);
 }
 assert(exit>=6,route.name+' gravity launch too slow '+exit);minExit=Math.min(minExit,exit);
 console.log(route.name,layout.gates.length,'first gate '+dist.toFixed(2)+'m','min flag clearance '+clear.toFixed(2)+'m','min gravity speed '+exit.toFixed(2)+'m/s');
 scene.dispose();
}
engine.dispose();console.log('PASS:',totals,'gates',totals*2,'panels; min distance',minStart.toFixed(2),'m; min clearance',minClear.toFixed(2),'m; min launch speed',minExit.toFixed(2),'m/s');
