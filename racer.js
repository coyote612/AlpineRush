/* Original procedural ski racer, articulated pose, two interchangeable designs. */
window.buildRacer=function(B,scene,shadow){
 const V=B.Vector3, C=B.Color3;
 const material=(n,hex,spec=.15)=>{let m=new B.StandardMaterial(n,scene);m.diffuseColor=C.FromHexString(hex);m.specularColor=new C(spec,spec,spec);m.specularPower=48;return m};
 const primary=material('race suit primary','#d82b36'),secondary=material('race panels','#252f3a'),accent=material('race piping','#f0f4f7'),skiMat=material('ski top','#e5313e',.55),helmet=material('helmet','#263445',.46),lens=material('mirrored goggle lens','#65b4d7',.85),rubber=material('boot rubber','#141b24'),metal=material('hardware','#bdc9d6',.65),snow=material('ski base','#202733');
 const root=new B.TransformNode('simulation racer',scene);
 const node=(name,parent)=>{let n=new B.TransformNode(name,scene);n.parent=parent;return n};
 const mesh=(o,m,p,pos)=>{o.material=m;o.parent=p;if(pos)o.position.copyFrom(pos);shadow.addShadowCaster(o);return o};
 const ell=(n,x,y,z,m,p,pos)=>{let o=mesh(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:12},scene),m,p,pos);o.scaling.set(x,y,z);return o};
 const bx=(n,x,y,z,m,p,pos)=>mesh(B.MeshBuilder.CreateBox(n,{width:x,height:y,depth:z},scene),m,p,pos);
 const link=(n,top,bottom,m,p)=>mesh(B.MeshBuilder.CreateCylinder(n,{height:1,diameterTop:top*2,diameterBottom:bottom*2,tessellation:12},scene),m,p);
 const align=(obj,a,b)=>{let d=b.subtract(a),len=d.length();obj.position.copyFrom(a.add(b).scale(.5));obj.scaling.y=Math.max(.015,len);let axis=V.Cross(V.Up(),d.normalize()),dot=Math.max(-1,Math.min(1,V.Dot(V.Up(),d.normalize())));obj.rotationQuaternion=axis.lengthSquared()<1e-9?B.Quaternion.RotationAxis(V.Right(),dot<0?Math.PI:0):B.Quaternion.RotationAxis(axis.normalize(),Math.acos(dot));};
 const torso=node('upper body pivot',root);
 ell('fitted jacket',.57,.66,.36,primary,torso,new V(0,.30,0));
 ell('shoulder yoke',.64,.25,.34,secondary,torso,new V(0,.51,-.005));
 ell('back protective panel',.37,.48,.115,secondary,torso,new V(0,.28,-.16));
 const bib=bx('race bib',.28,.24,.024,accent,torso,new V(0,.32,-.226));
 let bt=new B.DynamicTexture('race number', {width:128,height:128},scene,false);let bc=bt.getContext();bc.fillStyle='#f0f4f7';bc.fillRect(0,0,128,128);bc.font='bold 88px sans-serif';bc.textAlign='center';bc.textBaseline='middle';bc.fillStyle='#182b43';bc.fillText('27',64,68);bt.update();
 let bm=material('bib number','#ffffff',0);bm.diffuseTexture=bt;bib.material=bm;
 ell('waist',.43,.25,.31,secondary,torso,new V(0,.02,0));
 for(let s of [-1,1]){let trim=bx('reflective seam',.035,.29,.02,accent,torso,new V(s*.19,.23,-.166));trim.rotation.z=s*.18;}
 const head=node('head pivot',torso);head.position.set(0,.67,.045);
 ell('helmet shell',.32,.37,.34,helmet,head,new V(0,.08,0));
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
  const upper=link('quadriceps',.13,.097,primary,root), lower=link('shin',.096,.072,secondary,root), knee=ell('knee guard',.183,.18,.185,secondary,root,new V()),legStripe=link('outer thigh race stripe',.027,.023,accent,root);
  const arm=link('upper arm',.082,.067,primary,root), fore=link('forearm',.067,.051,secondary,root), elbow=ell('elbow pad',.115,.12,.12,secondary,root,new V()), glove=ell('glove',.108,.117,.14,rubber,root,new V()),pole=link('ski pole',.013,.009,metal,root),grip=link('pole grip',.025,.021,rubber,root),basket=ell('pole basket',.10,.025,.10,rubber,root,new V());
  sides.push({s,ski,upper,lower,knee,legStripe,arm,fore,elbow,glove,pole,grip,basket});
 }
 function color(selection){
  const blue=selection==='blue';primary.diffuseColor=C.FromHexString(blue?'#164c89':'#d82b36');secondary.diffuseColor=C.FromHexString(blue?'#152c4a':'#252f3a');accent.diffuseColor=C.FromHexString(blue?'#f5faff':'#e6ebed');skiMat.diffuseColor=C.FromHexString(blue?'#2876bf':'#e5313e');helmet.diffuseColor=C.FromHexString(blue?'#c7def1':'#263445');
  bc.fillStyle='#f0f4f7';bc.fillRect(0,0,128,128);bc.fillStyle='#182b43';bc.fillText(blue?'38':'27',64,68);bt.update();
 }
 function pose(p){
  const e=p.edge||0,t=p.tuck||0,b=p.brake||0,cr=p.crash||0,flex=.06*Math.sin(p.time*7)*Math.min(1,p.speed/15),lean=e*(.21+.12*Math.min(1,p.speed/20));
  const hip=new V(lean,.91-.22*t-.12*b+flex,-.10-.07*b);
  torso.position.copyFrom(hip);torso.rotation.set(.13+.82*t+.14*b, e*.09,-e*.32+cr*.6);
  head.rotation.x=-.16-.65*t;head.rotation.z=e*.16;
  torso.computeWorldMatrix(true);
  for(const a of sides){
   let s=a.s, outside=s*e<0, gap=.20+.085*b;
   a.ski.position.set(s*gap,0,0);a.ski.rotation.set(0,-s*b*.17,-e*.53);
   const ankle=new V(s*gap,.33,-.045), knee=new V(s*(gap+.035)+lean*.26,.56-.10*t+(outside?.045:-.035)*Math.abs(e),.23+.16*t+.09*b);
   const hp=hip.add(new V(s*.15,0,0));
   align(a.upper,hp,knee);align(a.lower,knee,ankle);a.knee.position.copyFrom(knee);
   const trim=new V(s*.075,0,-.045);align(a.legStripe,hp.add(trim),knee.add(trim));
   const shoulder=V.TransformCoordinates(new V(s*.30,.49,0),B.Matrix.RotationYawPitchRoll(torso.rotation.y,torso.rotation.x,torso.rotation.z)).add(hip);
   // Transform local upper-body joints into racer-local coordinates.
   const elbow=shoulder.add(new V(s*(.17-.05*t),-.22+.04*t,.04+.19*t));
   const hand=elbow.add(new V(s*(.09-.04*t),-.16+.15*t,.31+.12*t));
   align(a.arm,shoulder,elbow);align(a.fore,elbow,hand);a.elbow.position.copyFrom(elbow);a.glove.position.copyFrom(hand);
   const tip=new V(s*(gap+.23),.08,-.56-.34*t);
   align(a.pole,hand,tip);align(a.grip,hand.add(new V(0,.06,0)),hand.add(new V(0,-.065,-.04)));a.basket.position.copyFrom(tip.add(new V(0,.08,.02)));
  }
 }
 return {root,pose,color};
};
