/* Original deformable race suit, shaped anatomical lofts and rig-driven procedural pose. */
// Balance the hips and upper body independently from the ski-ground bank.
function raceBalance(p){
  const e=Math.max(-1,Math.min(1,p.edge||0)),t=p.tuck||0,b=p.brake||0,cr=p.crash||0,r=p.terrainRoll||0;
  const flex=.06*Math.sin((p.time||0)*7)*Math.min(1,(p.speed||0)/15);
  const lean=e*(.21+.12*Math.min(1,(p.speed||0)/20)),h=.91-.22*t-.12*b+flex;
  // Rotate desired gravity-relative hip displacement back into the banked ski rig.
  const x=lean*Math.cos(r)+h*Math.sin(r),y=h*Math.cos(r)-lean*Math.sin(r);
  return {e,t,b,lean,hipX:x,hipY:y,hipZ:-.10-.07*b,pelvisRoll:-e*.16-r,torsoRoll:-e*.32-r+cr*.6,terrainRoll:r,netTorsoRoll:-e*.32+cr*.6};
}
if(typeof module!=='undefined')module.exports={raceBalance};
if(typeof window!=='undefined')window.buildRacer=function(B,scene,shadow){
 const V=B.Vector3, C=B.Color3;
 const material=(n,hex,spec=.15)=>{let m=new B.StandardMaterial(n,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(spec*.42,spec*.45,spec*.5);m.specularPower=24+spec*88;m.alpha=1;m.transparencyMode=B.Material.MATERIAL_OPAQUE;m.useAlphaFromDiffuseTexture=false;m.forceDepthWrite=true;m.disableDepthWrite=false;m.backFaceCulling=false;return m};
 const primary=material('race suit primary','#a90e21'),secondary=material('race panels','#252f3a'),accent=material('race piping','#f0f4f7'),skiMat=material('ski top','#e5313e',.55),helmet=material('helmet','#263445',.46),lens=material('mirrored goggle lens','#65b4d7',.85),rubber=material('boot rubber','#141b24'),metal=material('hardware','#bdc9d6',.65),snow=material('ski base','#202733');
 const root=new B.TransformNode('simulation racer',scene),racerMeshes=[];
 const node=(name,parent)=>{let n=new B.TransformNode(name,scene);n.parent=parent;return n};
 const mesh=(o,m,p,pos)=>{o.material=m;o.parent=p;if(pos)o.position.copyFrom(pos);o.alwaysSelectAsActiveMesh=true;o.isPickable=false;racerMeshes.push(o);shadow.addShadowCaster(o);return o};
 const ell=(n,x,y,z,m,p,pos)=>{let o=mesh(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:24},scene),m,p,pos);o.scaling.set(x,y,z);return o};
 const bx=(n,x,y,z,m,p,pos)=>mesh(B.MeshBuilder.CreateBox(n,{width:x,height:y,depth:z},scene),m,p,pos);
 const link=(n,top,bottom,m,p)=>mesh(B.MeshBuilder.CreateCylinder(n,{height:1,diameterTop:top*2,diameterBottom:bottom*2,tessellation:12},scene),m,p);
 const align=(obj,a,b)=>{let d=b.subtract(a),len=d.length();obj.position.copyFrom(a.add(b).scale(.5));obj.scaling.y=Math.max(.015,len);let axis=V.Cross(V.Up(),d.normalize()),dot=Math.max(-1,Math.min(1,V.Dot(V.Up(),d.normalize())));obj.rotationQuaternion=axis.lengthSquared()<1e-9?B.Quaternion.RotationAxis(V.Right(),dot<0?Math.PI:0):B.Quaternion.RotationAxis(axis.normalize(),Math.acos(dot));};
 // Continuous elliptical surfaces, with anatomy-specific ring cross sections.
 function loft(name,parent,mat,rows,segments=24){
  const p=[],uv=[],ids=[],norm=[];
  for(let i=0;i<rows.length;i++){const [y,rx,rz,cx=0,cz=0]=rows[i];for(let k=0;k<=segments;k++){let a=k/segments*2*Math.PI;p.push(cx+Math.cos(a)*rx,y,cz+Math.sin(a)*rz);uv.push(k/segments,i/(rows.length-1))}}
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<segments;k++){const a=i*(segments+1)+k,b=a+segments+1;ids.push(a,a+1,b,a+1,b+1,b)}
  B.VertexData.ComputeNormals(p,ids,norm);let m=new B.Mesh(name,scene),v=new B.VertexData();v.positions=p;v.indices=ids;v.normals=norm;v.uvs=uv;v.applyToMesh(m);return mesh(m,mat,parent);
 }
 const fabric=new B.DynamicTexture('woven race fabric normal',{width:128,height:128},scene,true);let fc=fabric.getContext(),fi=fc.createImageData(128,128);
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){let k=(j*128+i)*4;fi.data[k]=128+Math.round(14*Math.sin(i*Math.PI/2));fi.data[k+1]=128+Math.round(14*Math.cos(j*Math.PI/2));fi.data[k+2]=253;fi.data[k+3]=255}fc.putImageData(fi,0,0);fabric.update();fabric.gammaSpace=false;fabric.uScale=8;fabric.vScale=8;fabric.level=.34;primary.bumpTexture=fabric;secondary.bumpTexture=fabric;
 const torso=node('upper body pivot',root);const pelvis=ell('continuous suit pelvis',.43,.25,.29,secondary,root,new V(0,.86,-.1));
 loft('anatomical fitted race suit',torso,primary,[[-.10,.12,.11],[-.065,.205,.145],[.025,.228,.152],[.12,.205,.143],[.23,.22,.15],[.35,.258,.167],[.46,.292,.147],[.52,.27,.127],[.57,.17,.10],[.59,.105,.085],[.60,.035,.035]]);
 loft('ribbed suit collar',torso,secondary,[[.54,.12,.09],[.57,.115,.095],[.62,.105,.08],[.635,.088,.075]],20);
 const back=ell('back protector',.35,.44,.045,secondary,torso,new V(0,.27,-.135));back.rotation.x=.05;
 const bib=bx('fabric race bib',.295,.235,.012,accent,torso,new V(0,.31,-.174));
 let bt=new B.DynamicTexture('race number', {width:256,height:256},scene,false);let bc=bt.getContext();
 let bm=material('bib cotton','#ffffff',0);bm.diffuseTexture=bt;bib.material=bm;
 for(let side of [-1,1]){
  let seam=bx('contrast suit piping',.022,.32,.015,accent,torso,new V(side*.19,.29,-.139));seam.rotation.z=side*.22;seam.rotation.y=side*.32;
  let cuff=ell('sculpted shoulder cap',.17,.165,.18,primary,torso,new V(side*.265,.47,0));cuff.rotation.z=side*.30;
 }
 // Moving continuous sleeves and legs: ring geometry follows each joint, rather than separate rods.
 function flexible(name,mat,profile){
  const segments=16,rows=profile.length,positions=new Float32Array(rows*(segments+1)*3),uv=[],ids=[],normals=new Float32Array(positions.length);
  for(let i=0;i<rows;i++)for(let k=0;k<=segments;k++)uv.push(k/segments,i/(rows-1));
  for(let i=0;i<rows-1;i++)for(let k=0;k<segments;k++){let a=i*(segments+1)+k,b=a+segments+1;ids.push(a,b,a+1,a+1,b,b+1)}
  const o=new B.Mesh(name,scene),v=new B.VertexData();v.positions=positions;v.indices=ids;v.normals=normals;v.uvs=uv;v.applyToMesh(o,true);mesh(o,mat,root);
  o.alwaysSelectAsActiveMesh=true;
  return {o,fit(a,b,c){
   const pp=profile.map(([segment,t,rx,rz])=>({p:segment===0?V.Lerp(a,b,t):V.Lerp(b,c,t),rx,rz}));
   for(let i=0;i<rows;i++){const tangent=pp[Math.min(rows-1,i+1)].p.subtract(pp[Math.max(0,i-1)].p).normalize(),axis=V.Cross(tangent,new V(0,0,1)).normalize();if(axis.lengthSquared()<.01)axis.set(1,0,0);const normal=V.Cross(tangent,axis).normalize();for(let k=0;k<=segments;k++){let ang=k/segments*Math.PI*2,offset=axis.scale(Math.cos(ang)*pp[i].rx).add(normal.scale(Math.sin(ang)*pp[i].rz)),p=pp[i].p.add(offset),j=(i*(segments+1)+k)*3;positions[j]=p.x;positions[j+1]=p.y;positions[j+2]=p.z}}
   B.VertexData.ComputeNormals(positions,ids,normals);o.updateVerticesData(B.VertexBuffer.PositionKind,positions,true);o.updateVerticesData(B.VertexBuffer.NormalKind,normals,false);
  }};
 }
 const head=node('head pivot',torso);head.position.set(0,.67,.045);
 ell('helmet shell',.315,.34,.365,helmet,head,new V(0,.08,0));
 ell('balaclava',.245,.22,.26,rubber,head,new V(0,-.06,.018));
 ell('goggle frame',.32,.115,.14,rubber,head,new V(0,.065,.137));
 ell('goggle lens',.285,.088,.12,lens,head,new V(0,.07,.169));
 bx('helmet crown stripe',.045,.026,.215,accent,head,new V(0,.265,-.005));
 for(let s of [-1,1]){ell('ear protection',.073,.14,.13,rubber,head,new V(s*.158,.04,0));bx('goggle strap',.027,.045,.175,secondary,head,new V(s*.148,.077,.018));}
 const sides=[];
 function makeSki(parent){let ps=[],ids=[],ns=[],uv=[];let rows=[[-.91,.025,.049],[-.72,.006,.057],[-.35,0,.046],[0,0,.042],[.43,0,.05],[.70,.018,.062],[.92,.09,.047],[.99,.13,.016]];
 for(let [z,y,w] of rows){ps.push(-w,y,z,w,y,z,-w,y-.024,z,w,y-.024,z);uv.push(0,(z+1)/2,1,(z+1)/2,0,(z+1)/2,1,(z+1)/2)}
 for(let i=0;i<rows.length-1;i++){let a=i*4,q=a+4;ids.push(a,a+1,q,a+1,q+1,q,a+2,q+2,a+3,a+3,q+2,q+3,a,q,a+2,a+2,q,q+2,a+1,a+3,q+1,a+3,q+3,q+1)}
 ids.push(0,2,1,1,2,3,28,29,30,29,31,30);B.VertexData.ComputeNormals(ps,ids,ns);let o=new B.Mesh('curved race ski',scene),v=new B.VertexData();v.positions=ps;v.indices=ids;v.normals=ns;v.uvs=uv;v.applyToMesh(o);mesh(o,skiMat,parent);bx('steel edge',.105,.014,1.65,metal,parent,new V(0,-.012,-.02));bx('race ski stripe',.026,.006,.65,accent,parent,new V(.025,.018,.37));return o}
 for(let s of [-1,1]){
  const ski=node('ski '+s,root);makeSki(ski);bx('binding',.12,.065,.37,rubber,ski,new V(0,.06,0));
  ell('boot shell',.195,.22,.345,helmet,ski,new V(0,.17,.045));ell('boot cuff',.17,.26,.20,secondary,ski,new V(0,.26,-.045));
  for(let q=0;q<3;q++)bx('boot buckle',.117,.021,.038,metal,ski,new V(0,.20+q*.036,.13-q*.073));
  const leg=flexible('continuous racing leg',primary,[[0,0,.116,.116],[0,.18,.124,.13],[0,.45,.119,.12],[0,.72,.101,.105],[0,.92,.098,.102],[1,.08,.095,.102],[1,.28,.095,.10],[1,.55,.084,.089],[1,.82,.074,.077],[1,1,.067,.065]]),knee=ell('low profile knee pad',.16,.17,.095,secondary,root,new V()),legStripe=link('outer thigh race stripe',.017,.015,accent,root);
  const arm=flexible('continuous flexing sleeve',primary,[[0,0,.087,.084],[0,.25,.088,.086],[0,.55,.079,.079],[0,.85,.068,.07],[1,.10,.066,.07],[1,.35,.065,.067],[1,.7,.053,.055],[1,1,.047,.05]]),elbow=ell('elbow pad',.098,.10,.075,secondary,root,new V()), glove=ell('glove',.108,.117,.14,rubber,root,new V()),pole=link('ski pole',.013,.009,metal,root),grip=link('pole grip',.025,.021,rubber,root),basket=ell('pole basket',.10,.025,.10,rubber,root,new V());
  sides.push({s,ski,leg,knee,legStripe,arm,elbow,glove,pole,grip,basket});
 }
 function color(selection){
  const blue=selection==='blue';primary.diffuseColor=C.FromHexString(blue?'#103f86':'#a90e21');secondary.diffuseColor=C.FromHexString(blue?'#142944':'#16232e');accent.diffuseColor=C.FromHexString(blue?'#f5faff':'#e6ebed');skiMat.diffuseColor=C.FromHexString(blue?'#2876bf':'#e5313e');helmet.diffuseColor=C.FromHexString(blue?'#c7def1':'#263445');
  bc.fillStyle='#f0f4f7';bc.fillRect(0,0,256,256);bc.fillStyle='#233c55';bc.fillRect(0,0,256,36);bc.font='bold 19px sans-serif';bc.textAlign='center';bc.textBaseline='middle';bc.fillStyle='#fff';bc.fillText('ALPINE RUSH',128,18);bc.font='bold 158px sans-serif';bc.fillStyle='#182b43';bc.fillText(blue?'38':'27',128,145);bt.update();
 }
 let lastBalance=null;
 function pose(p){
  const bal=lastBalance=raceBalance(p),{e,t,b}=bal;
  const hip=new V(bal.hipX,bal.hipY,bal.hipZ);pelvis.position.copyFrom(hip.add(new V(0,-.055,0)));pelvis.rotation.z=bal.pelvisRoll;
  torso.position.copyFrom(hip);
  // Undo the ski-frame bank before applying the upper body's own orientation.
  torso.rotationQuaternion=B.Quaternion.RotationAxis(new V(0,0,1),-bal.terrainRoll).multiply(B.Quaternion.RotationYawPitchRoll(e*.09,.13+.82*t+.14*b,bal.netTorsoRoll));
  const torsoMatrix=B.Matrix.Identity();torso.rotationQuaternion.toRotationMatrix(torsoMatrix);
  head.rotation.x=-.16-.65*t;head.rotation.z=e*.16;
  torso.computeWorldMatrix(true);
  for(const a of sides){
   let s=a.s, outside=s*e<0, gap=.20+.085*b;
   let skiY=s<0?(p.skiHeightL||0):(p.skiHeightR||0);a.ski.position.set(s*gap,skiY,0);a.ski.rotation.set(0,-s*b*.17,-e*.53);
   const ankle=V.TransformCoordinates(new V(0,.33,-.045),B.Matrix.RotationYawPitchRoll(a.ski.rotation.y,a.ski.rotation.x,a.ski.rotation.z)).add(a.ski.position), knee=new V(s*(gap+.035)+bal.hipX*.30,.56-.10*t+(outside?.045:-.035)*Math.abs(e)+skiY*.5,.23+.16*t+.09*b);
   const hp=hip.add(new V(s*.12,-.04,0));
   a.leg.fit(hp,knee,ankle);a.knee.position.copyFrom(knee.add(new V(0,0,.06)));
   const trim=new V(s*.075,0,-.045);align(a.legStripe,hp.add(trim),knee.add(trim));
   const shoulder=V.TransformCoordinates(new V(s*.30,.49,0),torsoMatrix).add(hip);
   // Transform local upper-body joints into racer-local coordinates.
   const elbow=shoulder.add(new V(s*(.17-.05*t),-.22+.04*t,.04+.19*t));
   const hand=elbow.add(new V(s*(.09-.04*t),-.16+.15*t,.31+.12*t));
   a.arm.fit(shoulder,elbow,hand);a.elbow.position.copyFrom(elbow.add(new V(0,0,-.035)));a.glove.position.copyFrom(hand);
   const tip=new V(s*(gap+.23),.08,-.56-.34*t);
   align(a.pole,hand,tip);align(a.grip,hand.add(new V(0,.06,0)),hand.add(new V(0,-.065,-.04)));a.basket.position.copyFrom(tip.add(new V(0,.08,.02)));
  }
 }
 color('red');let shown=true;function setVisible(on){if(shown===on)return;shown=on;for(const mesh of racerMeshes)mesh.isVisible=on;}return {root,pose,color,setVisible,visible:()=>shown&&racerMeshes.every(m=>m.isVisible&&m.isEnabled()),balance:()=>lastBalance&&({...lastBalance})};
};
