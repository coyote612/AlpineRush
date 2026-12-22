/* Alpine Rush v0.6 — deterministic ski dynamics (SI units). */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const profiles={
  groomed:{grip:1.38,glide:.012,plow:0,edgeResponse:7.2,spray:.65},
  soft:{grip:1.08,glide:.022,plow:.009,edgeResponse:6.0,spray:1.1},
  powder:{grip:.84,glide:.033,plow:.024,edgeResponse:4.8,spray:2.0},
  ice:{grip:.66,glide:.008,plow:0,edgeResponse:4.2,spray:.25},
  wet:{grip:1.02,glide:.037,plow:.012,edgeResponse:5.7,spray:.9}
};
const LAUNCH_SPEED=0; // stationary until the release bar opens
const fresh=(x=0,z=0)=>({x,z,vx:0,vz:LAUNCH_SPEED,yaw:0,edge:0,tuck:0,brake:0,slip:0,load:0,air:0,verticalV:0,airOffset:0,speed:LAUNCH_SPEED,slope:0,turnRadius:Infinity,stalled:0,grip:0});
function step(s,keys,terrain,weather,dt){
  const p=profiles[weather.kind]||profiles.groomed;
  const steer=Number(!!keys.right)-Number(!!keys.left), braking=!!keys.brake;
  const smooth=(a,b,r)=>lerp(a,b,1-Math.exp(-r*dt));
  s.tuck=smooth(s.tuck,keys.tuck&&!braking?1:0,5);
  s.brake=smooth(s.brake,braking?1:0,7);
  s.edge=smooth(s.edge,steer*(braking?.36:1-.20*s.tuck),p.edgeResponse);
  const speed=Math.hypot(s.vx,s.vz), eps=1.8;
  const gx=(terrain(s.x+eps,s.z)-terrain(s.x-eps,s.z))/(eps*2);
  const gz=(terrain(s.x,s.z+eps)-terrain(s.x,s.z-eps))/(eps*2);
  const denom=1+gx*gx+gz*gz, normal=9.81/Math.sqrt(denom);
  let ax=-9.81*gx/denom, az=-9.81*gz/denom;
  // Edge angle and ski sidecut set desired radius. Available grip limits lateral load.
  const edgeAngle=Math.abs(s.edge)*.97, radius=16/Math.max(.045,Math.sin(edgeAngle));
  const req=speed*speed/radius, capacity=normal*p.grip*(1-.15*s.tuck);
  s.turnRadius=radius; s.load=Math.abs(steer)>.01?req/Math.max(.1,capacity)*Math.abs(s.edge):0;
  const rightX=Math.cos(s.yaw),rightZ=-Math.sin(s.yaw);
  const forwardX=Math.sin(s.yaw),forwardZ=Math.cos(s.yaw);
  const cross=s.vx*rightX+s.vz*rightZ, along=s.vx*forwardX+s.vz*forwardZ;
  // Yaw changes with carving input. Grip saturation causes drift instead of instant turning.
  const desiredYawRate=clamp(speed/radius+.13*Math.abs(s.edge),0,1.18)*Math.sign(s.edge);
  const actualYawRate=clamp(desiredYawRate,-capacity/Math.max(3,speed),capacity/Math.max(3,speed));
  s.yaw=clamp(s.yaw+actualYawRate*dt,-1.22,1.22);
  // With center/released edge, skis progressively realign with the fall line.
  if(!steer)s.yaw=smooth(s.yaw,0,1.75);
  const drift=clamp(-cross*(3.2+4.9*Math.abs(s.edge)), -capacity,capacity);
  ax+=rightX*drift; az+=rightZ*drift;
  const drag=(p.glide*normal+p.plow*speed+(.0019-.00135*s.tuck)*speed*speed+normal*.34*s.brake+Math.abs(cross)*.055);
  if(speed>.1){ax-=drag*s.vx/speed;az-=drag*s.vz/speed;}
  if(braking){const stop=Math.min(speed/dt,normal*1.18*p.grip);ax-=stop*s.vx/Math.max(.1,speed);az-=stop*s.vz/Math.max(.1,speed);}
  // Wind is a small cross-slope force; deterministic gusts.
  ax+=Math.sin(s.z*.021)*Math.max(0,(weather.wind||0)-12)*.004;
  // Pole-push when stalled; hold tuck to skate over a shallow crest.
  if(speed<4.3&&keys.tuck&&!braking&&!keys.noPush){az+=3.5; s.stalled=0;} else s.stalled=speed<1? s.stalled+dt:0;
  s.vx+=ax*dt;s.vz+=az*dt;
  if(s.vz<0){s.vz=0;s.vx*=.95;} // no uphill skating/backward racing
  const max=55, mag=Math.hypot(s.vx,s.vz);
  if(mag>max){s.vx*=max/mag;s.vz*=max/mag;}
  if(braking&&Math.hypot(s.vx,s.vz)<.28){s.vx=0;s.vz=0;}
  s.x+=s.vx*dt;s.z+=s.vz*dt;
  s.speed=Math.hypot(s.vx,s.vz);s.slip=smooth(s.slip,Math.abs(cross),5);
  s.grip=clamp(1-Math.max(0,s.load-1)*.7-s.slip/18,0,1);
  s.slope=Math.atan(-gz);
  return s;
}
function rebound(s,cx,side,crash,width=28){s.x=cx+side*(width-.55);s.vx=-side*Math.max(1.6,Math.abs(s.vx)*.28);s.vz*=crash?.45:.85;s.yaw=-side*.20;s.edge=0;}
const BOOST_SPEED=4.5,MAX_SPEED=55;
function boost(s){
  const old=Math.hypot(s.vx,s.vz),next=Math.min(MAX_SPEED,old+BOOST_SPEED);
  if(next<=old)return 0;
  if(old>.05){s.vx*=next/old;s.vz*=next/old}else{s.vx=0;s.vz=next}
  s.speed=next;return next-old;
}
const api={fresh,step,rebound,boost,profiles,LAUNCH_SPEED,BOOST_SPEED,MAX_SPEED};if(typeof module!=='undefined')module.exports=api;else root.SkiSim=api;
})(typeof window!=='undefined'?window:globalThis);
