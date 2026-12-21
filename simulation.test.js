const assert=require('node:assert/strict'), sim=require('./simulation.js'), {terrain}=require('./terrain03.js'),d=require('./parkcity.json');
assert.equal(sim.LAUNCH_SPEED,10);assert.equal(sim.fresh().speed,10);assert.equal(sim.fresh().vz,10);
let boostState=sim.fresh();assert.equal(sim.boost(boostState),4.5);assert.equal(boostState.speed,14.5);assert.equal(boostState.vx,0);
boostState.vx=12;boostState.vz=16;assert.equal(sim.boost(boostState),4.5);assert(Math.abs(boostState.vx/boostState.vz-.75)<1e-9);
boostState.vx=0;boostState.vz=54;assert.equal(sim.boost(boostState),1);assert.equal(boostState.speed,55);assert.equal(sim.boost(boostState),0);
let flat=(x,z)=>500-z*.28;
const run=(kind,keys,n=600,start)=>{let s=start||sim.fresh();for(let i=0;i<n;i++)sim.step(s,keys,flat,{kind,wind:0},1/120);return s};
let g=run('groomed',{}),p=run('powder',{}),i=run('ice',{}),t=run('groomed',{tuck:true});assert(g.speed>p.speed);assert(i.speed>g.speed);assert(t.speed>g.speed);
let right=run('groomed',{right:true}),left=run('groomed',{left:true});assert(right.x>0&&left.x<0);assert(Math.abs(right.x+left.x)<.001);
let brake=run('groomed',{brake:true}),iceBrake=run('ice',{brake:true});assert(brake.speed<g.speed&&iceBrake.speed>=brake.speed);
let high=sim.fresh();high.vz=35;high=run('ice',{right:true},240,high);assert(high.load>1&&high.grip<1);
sim.rebound(high,0,1,true,18);assert(high.x<18&&high.vx<0);
assert.equal(d.values.length,d.nx*d.nz);assert(d.routes.length===7);assert(d.trails.length>=200);
for(let route of d.routes){let model=terrain(d,route);assert(Math.abs(model.length-route.length)<.2);for(let k of ['groomed','ice','powder','wet']){let s=sim.fresh(),j=0,max=0;for(;j<120*220&&s.z<model.length;j++){sim.step(s,{tuck:true},model.height,{kind:k},1/120);if(Math.abs(s.x)>route.width)sim.rebound(s,0,Math.sign(s.x),true,route.width);assert(Number.isFinite(s.x)&&Number.isFinite(s.z)&&s.speed<=55.01);max=Math.max(max,s.speed)}assert(s.z>=model.length,route.id+' '+k+' did not finish');console.log(route.name,k,(j/120).toFixed(1)+'s',Math.round(max*2.23694)+' mph peak')}}
console.log('PASS: physics, all 7 routes x 4 surfaces, real elevation grid');
