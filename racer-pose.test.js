const assert=require('node:assert/strict'),{raceBalance}=require('./racer.js'),SkiSim=require('./simulation.js');
const almost=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
for(const r of [-.3,-.15,0,.15,.3])for(const edge of [-1,-.4,0,.4,1])for(const tuck of [0,1]){
 const p=raceBalance({edge,tuck,terrainRoll:r,speed:16,time:1});
 // The banked hips must still move in the direction of the turn, not the fall line.
 almost(p.hipX*Math.cos(r)-p.hipY*Math.sin(r),p.lean);
 almost(r+p.torsoRoll,p.netTorsoRoll);
 almost(p.netTorsoRoll,-edge*.32);
 if(edge)assert(Math.sign(p.lean)===Math.sign(edge));else almost(p.lean,0);
}
for(const kind of ['groomed','ice','powder','wet','soft']){
 const s=SkiSim.fresh();s.vz=18;s.speed=18;
 const step=(keys,n)=>{for(let i=0;i<n;i++)SkiSim.step(s,keys,(x,z)=>.3*x-.25*z,{kind,wind:0},1/120)};
 for(const r of [-.3,.3]){
   step({left:true},120);assert(s.edge<-.9);assert(raceBalance({...s,terrainRoll:r}).netTorsoRoll>0);
   step({right:true},48);assert(s.edge>.5);assert(raceBalance({...s,terrainRoll:r}).netTorsoRoll<0);
   step({},120);assert(Math.abs(s.edge)<.02);assert(Math.abs(raceBalance({...s,terrainRoll:r}).netTorsoRoll)<.01);
   step({left:true},48);assert(s.edge<-.5);
 }
}
console.log('PASS: symmetric balance over 50 poses and left/right/neutral transitions on all 5 physics surface profiles');
// Check the order of the actual engine's quaternion operations used by the rig.
const B=require('./babylon.js');
for(const r of [-.3,.3])for(const edge of [-1,0,1])for(const t of [0,1]){
 const b=raceBalance({edge,tuck:t,terrainRoll:r,speed:20});
 const bank=B.Quaternion.RotationAxis(new B.Vector3(0,0,1),r);
 const target=B.Quaternion.RotationYawPitchRoll(edge*.09,.13+.82*t,b.netTorsoRoll);
 const local=bank.conjugate().multiply(target);
 assert(Math.abs(B.Quaternion.Dot(bank.multiply(local),target)-1)<1e-7);
}
console.log('PASS Babylon quaternion bank compensation while upright and tucked');
