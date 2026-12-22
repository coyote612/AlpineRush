/* Multi-source input: two independent touch pads, mouse, and keyboard. */
(function(root){
'use strict';
const ACTIONS=['left','right','tuck','brake'];
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'tuck',KeyW:'tuck',ArrowDown:'brake',KeyS:'brake'};
function createInputState(onChange=()=>{}){
  const pointers=new Map(),keys=new Map();let serial=0;
  function set(map,id,action){if(ACTIONS.includes(action)){if(map.get(id)?.action!==action)map.set(id,{action,order:++serial})}else map.delete(id)}
  function snapshot(){
    const result={left:false,right:false,tuck:false,brake:false};let latestSteer=null;
    // Opposing held inputs are resolved by the most recent deliberate direction change.
    // A repeating key or stationary touch does not steal priority.
    for(const entry of [...pointers.values(),...keys.values()]){
      if(entry.action==='left'||entry.action==='right'){if(!latestSteer||entry.order>latestSteer.order)latestSteer=entry}
      else result[entry.action]=true;
    }
    if(latestSteer)result[latestSteer.action]=true;return result;
  }
  function refresh(){onChange(snapshot())}
  return {
    pointer(id,action){set(pointers,id,action);refresh()},
    key(id,action){set(keys,id,action);refresh()},
    clear(){pointers.clear();keys.clear();refresh()},snapshot
  };
}
// Three discrete, short press-release cycles within 900 ms. Holds, drags and overlapping contacts do not count.
function createTapCombo(onTriple=()=>{},clock=()=>performance.now()){
  let taps=[],held=new Set(),active=null,pressedAt=0;
  function progress(now=clock()){if(taps.length&&now-taps[0]>900)taps=[];return taps.length}
  function down(id,now=clock()){
    if(held.has(id))return;
    progress(now);if(held.size){taps=[];active=null}else{active=id;pressedAt=now}
    held.add(id);
  }
  function up(id,now=clock()){
    if(!held.delete(id))return false;
    if(active!==id||held.size||now-pressedAt>280){taps=[];active=null;return false}
    active=null;progress(now);taps.push(now);
    if(taps.length===3){taps=[];onTriple();return true}return false;
  }
  function cancel(id){if(held.delete(id)){active=null;taps=[]}}
  function clear(){held.clear();active=null;taps=[]}
  return {down,up,cancel,clear,progress};
}
function mountTouchControls({key,isRacing,onPause,onCamera,onBoost=()=>{},onTuckPress=()=>false}){
  const pads=[...document.querySelectorAll('[data-pad]')],buttons=[...document.querySelectorAll('[data-key]')],owners=new Map();
  const combo=createTapCombo(onBoost);
  const state=createInputState(s=>{Object.assign(key,s);for(let button of buttons){const active=s[button.dataset.key];button.classList.toggle('pressed',active);button.setAttribute('aria-pressed',String(active));}});
  const target=(pad,x,y)=>{
    for(let b of pad.querySelectorAll('[data-key]')){const r=b.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b.dataset.key}
    return null;
  };
  function begin(id,pad,x,y){
    if(!isRacing())return false;owners.set(id,pad);const action=target(pad,x,y);state.pointer(id,action);if(action==='tuck'&&!onTuckPress())combo.down('p:'+id);return true;
  }
  function move(id,x,y){const pad=owners.get(id);if(pad){const action=isRacing()?target(pad,x,y):null;if(action!=='tuck')combo.cancel('p:'+id);state.pointer(id,action)}}
  function end(id,completed=false){owners.delete(id);state.pointer(id,null);if(completed&&isRacing())combo.up('p:'+id);else combo.cancel('p:'+id)}
  function clear(){
    const entries=[...owners];owners.clear();state.clear();combo.clear();
    for(const [id,pad] of entries){if(typeof id==='number')try{if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)}catch{}}
  }
  for(const pad of pads){
    if(window.PointerEvent){
      pad.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!begin(e.pointerId,pad,e.clientX,e.clientY))return;e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch{}});
      pad.addEventListener('pointermove',e=>{if(!owners.has(e.pointerId))return;e.preventDefault();move(e.pointerId,e.clientX,e.clientY)});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(owners.has(e.pointerId)){if(type==='pointerup')move(e.pointerId,e.clientX,e.clientY);end(e.pointerId,type==='pointerup')}});
    }else{
      pad.addEventListener('touchstart',e=>{if(!isRacing())return;e.preventDefault();for(const t of e.changedTouches)begin('t'+t.identifier,pad,t.clientX,t.clientY)},{passive:false});
      pad.addEventListener('touchmove',e=>{if(!isRacing())return;e.preventDefault();for(const t of e.changedTouches)move('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
      for(const type of ['touchend','touchcancel'])pad.addEventListener(type,e=>{for(const t of e.changedTouches)end('t'+t.identifier,type==='touchend')},{passive:true});
      pad.addEventListener('mousedown',e=>{if(e.button===0&&begin('mouse',pad,e.clientX,e.clientY))e.preventDefault()});
    }
    pad.addEventListener('contextmenu',e=>e.preventDefault());
    pad.addEventListener('dragstart',e=>e.preventDefault());
  }
  // Window-level fallback for release outside a pad when capture is not available.
  if(window.PointerEvent){
    window.addEventListener('pointermove',e=>{if(owners.has(e.pointerId))move(e.pointerId,e.clientX,e.clientY)});
    for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(owners.has(e.pointerId)){if(type==='pointerup')move(e.pointerId,e.clientX,e.clientY);end(e.pointerId,type==='pointerup')}});
  }else{
    window.addEventListener('mousemove',e=>move('mouse',e.clientX,e.clientY));window.addEventListener('mouseup',()=>end('mouse',true));
  }
  const actionFor=e=>KEYMAP[e.code]||KEYMAP[e.key]||({a:'left',d:'right',w:'tuck',s:'brake'})[e.key?.toLowerCase()];
  window.addEventListener('keydown',e=>{if(e.target?.matches?.('select,input,textarea'))return;const action=actionFor(e);
    if(action&&isRacing()){e.preventDefault();state.key(e.code||e.key,action);if(action==='tuck'&&!e.repeat&&!onTuckPress())combo.down('k:'+(e.code||e.key))}
    if(e.key==='Escape'&&!e.repeat){e.preventDefault();onPause()}else if(e.key?.toLowerCase()==='c'&&!e.repeat){onCamera()}
  });
  window.addEventListener('keyup',e=>{if(actionFor(e)){state.key(e.code||e.key,null);if(actionFor(e)==='tuck')combo.up('k:'+(e.code||e.key))}});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  window.addEventListener('pagehide',clear);
  return {clear,snapshot:state.snapshot,tapProgress:combo.progress};
}
const api={createInputState,createTapCombo,mountTouchControls};if(typeof module!=='undefined')module.exports=api;else root.AlpineControls=api;
})(typeof window!=='undefined'?window:globalThis);
