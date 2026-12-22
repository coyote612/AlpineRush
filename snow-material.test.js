const assert=require('node:assert/strict');
const Snow=require('./snow-material.js');
for(const width of [6,30,32,34,36]){
 assert.equal(Snow.edgeMask(0,width),0);assert.equal(Snow.edgeMask(1,width),0);
 assert.equal(Snow.edgeMask(.5,width),1);
 for(let i=0;i<50;i++)assert(Math.abs(Snow.edgeMask(i/100,width)-Snow.edgeMask(1-i/100,width))<1e-10);
}
for(const kind of ['groomed','powder','ice','soft','wet']){
 assert.equal(Snow.profile({kind,code:0,wind:5}),Snow.profiles[kind]);
}
assert.equal(Snow.profile({kind:'powder',code:71,wind:8}),Snow.profiles.powder);
assert.equal(Snow.profile({kind:'powder',code:75,wind:45}),Snow.profiles.storm);
assert(Snow.profiles.ice.shine>Snow.profiles.groomed.shine);
assert(Snow.profiles.powder.groove[0]>Snow.profiles.ice.groove[0]);
assert(Snow.profiles.powder.spray[1]>Snow.profiles.ice.spray[1]);
console.log('PASS snow edge masks, surface and storm profiles, carving groove and spray variation');
// Run the actual texture-generation and material-assignment path with Babylon NullEngine.
// A small canvas adapter retains generated pixel bytes without a browser GPU.
const B=require('./babylon.js');
global.OffscreenCanvas=class {
 constructor(width,height){this.width=width;this.height=height;this.context={
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 putImageData:im=>{this.pixels=im.data}
 }}
 getContext(){return this.context}
};
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const mats=['near','far','piste','chute'].map(n=>new B.StandardMaterial(n,scene));
const snow=Snow.create(B,scene,mats,17,443,{half:3,start:-7,end:20});
for(const [kind,code,wind] of [['groomed',0,6],['powder',71,8],['ice',0,6],['soft',0,6],['wet',0,6],['powder',75,45]]){
 let profile=snow.apply({kind,code,wind},'balanced');
 assert(mats.every(m=>m.diffuseColor.toHexString().toLowerCase()===profile.color));
 const t=mats[2].diffuseTexture;
 assert(t instanceof B.DynamicTexture);
 const pixels=t._canvas.pixels;
 assert.equal(pixels.length,2048*128*4);
 let low=255,high=0;
 for(let i=0;i<pixels.length;i+=4){low=Math.min(low,pixels[i]);high=Math.max(high,pixels[i]);assert.equal(pixels[i+3],255)}
 assert(low>=244 && high<=255,[kind,low,high]);
 assert(mats[2].bumpTexture.level===profile.normal);
 assert(mats[2].specularTexture instanceof B.DynamicTexture);
 assert.equal(mats[1].bumpTexture,null);
 console.log('PASS generated',kind,code,'snow color range',low,high,'same base',profile.color);
 snow.apply({kind,code,wind},'performance');
 assert(mats.every(m=>!m.bumpTexture&&!m.specularTexture));
 assert(mats[2].diffuseTexture===t);
}
engine.dispose();
