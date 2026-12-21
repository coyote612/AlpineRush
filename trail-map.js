/* Original shaded-relief map rendered from the bundled USGS DEM and OSM trail geometry. */
(function(root){
'use strict';
root.mountTrailMap=function(cv,data,route,buttons){
  const colors={easy:'#328157',intermediate:'#286faa',advanced:'#26384a',expert:'#26384a',freeride:'#765c91',unknown:'#84919c'};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let view='detail',lastSize='';
  const height=(x,z)=>{
    const u=clamp((x-data.xmin)/(data.xmax-data.xmin)*(data.nx-1),0,data.nx-1.00001),v=clamp((z-data.zmin)/(data.zmax-data.zmin)*(data.nz-1),0,data.nz-1.00001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*data.nx+i,h=data.values;
    return (h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+data.nx]*(1-a)+h[k+data.nx+1]*a)*b;
  };
  function render(){
    const w=cv.clientWidth,h=cv.clientHeight;if(w<5||h<5)return;
    const dpr=Math.min(2,devicePixelRatio||1),size=[w,h,dpr,view].join(':');if(size===lastSize)return;lastSize=size;
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    let pts=view==='detail'?route.points:data.trails.flatMap(t=>t.points);
    let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
    for(const [x,z] of pts){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
    const padding=view==='detail'?Math.max(160,Math.max(maxX-minX,maxZ-minZ)*.18):220;
    const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,scale=Math.min(w/(maxX-minX+2*padding),h/(maxZ-minZ+2*padding));
    const proj=([x,z])=>[w/2+(x-cx)*scale,h/2-(z-cz)*scale];
    // Low-resolution elevation hillshade scaled to screen; lines and labels are full resolution.
    const raster=document.createElement('canvas');raster.width=Math.min(440,Math.round(w));raster.height=Math.min(350,Math.round(h));const rc=raster.getContext('2d'),im=rc.createImageData(raster.width,raster.height);
    for(let y=0;y<raster.height;y++)for(let x=0;x<raster.width;x++){
      const gx=cx+(x/raster.width*w-w/2)/scale,gz=cz-(y/raster.height*h-h/2)/scale;
      const e=height(gx,gz),dx=(height(gx+23,gz)-height(gx-23,gz))/46,dz=(height(gx,gz+23)-height(gx,gz-23))/46;
      const light=clamp((.65+dx*.42-dz*.55)/Math.sqrt(1+dx*dx+dz*dz),.05,1.15),alt=clamp((e-2100)/1100,0,1);
      const shade=15+light*31+alt*17,k=4*(y*raster.width+x);
      im.data[k]=clamp(174+shade,0,255);im.data[k+1]=clamp(190+shade*.85,0,255);im.data[k+2]=clamp(196+shade*.9,0,255);im.data[k+3]=255;
    }
    rc.putImageData(im,0,0);ctx.drawImage(raster,0,0,w,h);
    function line(points,col,width,opacity=1){
      ctx.globalAlpha=opacity;ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      for(let i=0;i<points.length;i++){const [x,y]=proj(points[i]);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.globalAlpha=1;
    }
    for(const t of data.trails)line(t.points,colors[t.difficulty]||colors.unknown,view==='detail'?1.7:1.2,view==='detail'?.55:.82);
    line(route.points,'#fff',view==='detail'?9:6);line(route.points,'#e85e32',view==='detail'?5:3.4);
    function marker(p,type,txt,offset){
      const [x,y]=proj(p);ctx.save();ctx.fillStyle=type==='start'?'#173b51':'#e85e32';ctx.strokeStyle='#fff';ctx.lineWidth=2.5;
      ctx.beginPath();if(type==='start')ctx.arc(x,y,6,0,Math.PI*2);else ctx.rect(x-5,y-5,10,10);ctx.fill();ctx.stroke();
      if(txt){ctx.font='bold 11px system-ui';let tw=ctx.measureText(txt).width;const xx=clamp(x+offset[0],5,w-tw-13),yy=clamp(y+offset[1],15,h-8);ctx.fillStyle='#ffffffed';ctx.fillRect(xx-4,yy-12,tw+8,17);ctx.fillStyle='#19364a';ctx.fillText(txt,xx,yy);}
      ctx.restore();
    }
    const start=route.points[0],end=route.points.at(-1),a=proj(start),b=proj(end);
    if(view==='overview'){
      const seen=[];for(const r of data.routes){if(r.id===route.id||seen.some(p=>Math.hypot(p[0]-r.points[0][0],p[1]-r.points[0][1])<125))continue;seen.push(r.points[0]);const [x,y]=proj(r.points[0]);ctx.fillStyle='#24465c';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();}
    }
    marker(start,'start',view==='detail'?'START · '+Math.round(route.startElevation*3.28084).toLocaleString()+' ft':'START',[10,-10]);
    marker(end,'finish',view==='detail'?'FINISH · '+Math.round(route.endElevation*3.28084).toLocaleString()+' ft':'FINISH',[10,(a[1]>b[1]?-10:19)]);
    // North arrow and distance scale.
    ctx.fillStyle='#f4f9fbe8';ctx.fillRect(8,8,31,42);ctx.fillStyle='#234154';ctx.font='bold 11px system-ui';ctx.fillText('N',19,21);ctx.beginPath();ctx.moveTo(23,24);ctx.lineTo(16,39);ctx.lineTo(23,35);ctx.lineTo(30,39);ctx.closePath();ctx.fill();
    const meters=[100,200,500,1000,2000].filter(n=>n*scale<110).at(-1)||100,len=meters*scale;
    ctx.fillStyle='#f4f9fbea';ctx.fillRect(8,h-34,len+18,26);ctx.fillStyle='#234154';ctx.font='10px system-ui';ctx.fillText(meters>=1000?meters/1000+' km':meters+' m',13,h-19);ctx.fillRect(13,h-14,len,2);ctx.fillRect(13,h-17,1,6);ctx.fillRect(13+len,h-17,1,6);
  }
  function select(v){view=v;buttons.detail.setAttribute('aria-pressed',String(v==='detail'));buttons.overview.setAttribute('aria-pressed',String(v==='overview'));render();}
  buttons.detail.onclick=()=>select('detail');buttons.overview.onclick=()=>select('overview');
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(render).observe(cv);else addEventListener('resize',render);
  render();return {render,select};
};
})(window);
