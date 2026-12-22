/* Alpine Rush 1.3 — image-free, mipmapped snow surfaces. */
(function(root){
'use strict';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const profiles={
 groomed:{color:'#f4f8fc',roughness:.78,normal:.12,ridges:1,grain:.48,spec:.13,shine:28,spray:[.035,.13,.13,.43],groove:[.025,.18]},
 powder:{color:'#fcfdfe',roughness:.95,normal:.18,ridges:.025,grain:1,spec:.055,shine:16,spray:[.055,.20,.26,.82],groove:[.053,.25]},
 ice:{color:'#e5f0fa',roughness:.25,normal:.05,ridges:.15,grain:.23,spec:.32,shine:105,spray:[.018,.065,.09,.27],groove:[.013,.11]},
 soft:{color:'#f8fbfd',roughness:.87,normal:.15,ridges:.4,grain:.75,spec:.09,shine:24,spray:[.045,.16,.20,.60],groove:[.038,.22]},
 wet:{color:'#ebf2f8',roughness:.53,normal:.08,ridges:.16,grain:.38,spec:.23,shine:58,spray:[.04,.13,.13,.42],groove:[.032,.20]},
 storm:{color:'#fcfdfe',roughness:.95,normal:.14,ridges:0,grain:.85,spec:.035,shine:14,spray:[.06,.22,.30,.85],groove:[.050,.18]}
};
function profile(weather){return profiles[weather.code>=71&&weather.code<=86&&(weather.wind>=25||weather.code>=75)?'storm':weather.kind]||profiles.groomed}
function edgeMask(u,width){return smooth(Math.min(u,1-u)*width/Math.min(3,width*.22))}
function hash(x,y){let n=Math.imul(x+193,374761393)^Math.imul(y+971,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function createMaps(B,scene,label,meters,repeat,trail){
 const w=trail?2048:256,h=128;
 function texture(name,gamma){const t=new B.DynamicTexture(label+' '+name,{width:w,height:h},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);t.gammaSpace=gamma;t.wrapU=trail?B.Texture.CLAMP_ADDRESSMODE:B.Texture.WRAP_ADDRESSMODE;t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=1;t.vScale=repeat;t.anisotropicFilteringLevel=8;return t}
 const color=texture('snow albedo',true),normal=texture('snow micro normal',false),spec=texture('snow crystal gloss',false);
 function update(p){
  const maps=[color,normal,spec],ctx=maps.map(t=>t.getContext()),im=ctx.map(c=>c.createImageData(w,h));
  const cycles=Math.round(meters/.16);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x+.5)/w,v=(y+.5)/h,edge=trail?edgeMask(u,meters):0,ridge=p.ridges*edge;
   const a=2*Math.PI*(cycles*u+.05*Math.sin(v*2*Math.PI)),wave=Math.cos(a);
   const fine=hash(x,y)-.5,soft=Math.sin(2*Math.PI*(u*11+Math.sin(v*6.283)*.5))*Math.cos(2*Math.PI*v*3);
   const detail=(1-.6*ridge)*p.grain;
   const g=249+ridge*wave*2.3+fine*detail*3.4+soft*detail*1.7;
   const nx=-Math.sin(a)*ridge*.14+(hash(x+12,y)-.5)*detail*.075;
   const ny=(hash(x,y+27)-.5)*detail*.075;
   const nz=Math.sqrt(Math.max(.9,1-nx*nx-ny*ny));
   const sparkle=hash(x+73,y+19)>.987?1:0;
   const gloss=clamp((.44+.22*edge+.34*sparkle)*(p.roughness>.9?.65:1))*255;
   const i=(y*w+x)*4;
   im[0].data.set([g,g+.8,g+1.5,255],i);
   im[1].data.set([128+nx*127,128+ny*127,nz*255,255],i);
   im[2].data.set([gloss,gloss,gloss,255],i);
  }
  for(let i=0;i<maps.length;i++){ctx[i].putImageData(im[i],0,0);maps[i].update();}
 }
 return {color,normal,spec,update};
}
function create(B,scene,materials,width,length,chute){
 const [mountain,far,piste,launch]=materials;
 const natural=createMaps(B,scene,'natural',5,1,false);
 const race=createMaps(B,scene,'race',width*2,(length+24)/5,true);
 const start=createMaps(B,scene,'chute',chute.half*2,(chute.end-chute.start)/5,true);
 let last=null,p=profiles.groomed;
 function apply(weather,quality){
  p=profile(weather);
  if(p!==last){natural.update(p);race.update(p);start.update(p);last=p}
  for(const [m,t,isFar] of [[mountain,natural,false],[far,natural,true],[piste,race,false],[launch,start,false]]){
   m.diffuseColor=B.Color3.FromHexString(p.color);
   m.diffuseTexture=isFar?null:t.color;
   m.bumpTexture=isFar||quality==='performance'?null:t.normal;
   if(m.bumpTexture)m.bumpTexture.level=p.normal;
   m.specularTexture=isFar||quality==='performance'?null:t.spec;
   const k=isFar?.025:p.spec;
   m.specularColor=new B.Color3(k*.9,k,k*1.07);m.specularPower=p.shine;
  }
  return p;
 }
 return {apply,get profile(){return p}};
}
const api={profiles,profile,edgeMask,create};if(typeof module!=='undefined')module.exports=api;else root.AlpineSnow=api;
})(typeof window!=='undefined'?window:globalThis);
