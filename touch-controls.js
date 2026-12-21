/* Multi-source input: two independent touch pads, mouse, and keyboard. */
(function(root){
'use strict';
const ACTIONS=['left','right','tuck','brake'];
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'tuck',KeyW:'tuck',ArrowDown:'brake',KeyS:'brake'};
function createInputState(onChange=()=>{}){
  const pointers=new Map(),keys=new Map();
  function snapshot(){const result={left:false,right:false,tuck:false,brake:false};for(let value of [...pointers.values(),...keys.values()])if(ACTIONS.includes(value))result[value]=true;return result}
  function refresh(){onChange(snapshot())}
  return {
    pointer(id,action){if(ACTIONS.includes(action))pointers.set(id,action);else pointers.delete(id);refresh()},
    key(id,action){if(ACTIONS.includes(action))keys.set(id,action);else keys.delete(id);refresh()},
    clear(){pointers.clear();keys.clear();refresh()},snapshot
  };
}
function mountTouchControls({key,isRacing,onPause,onCamera}){
  const pads=[...document.querySelectorAll('[data-pad]')],buttons=[...document.querySelectorAll('[data-key]')],owners=new Map();
  const state=createInputState(s=>{Object.assign(key,s);for(let button of buttons){const active=s[button.dataset.key];button.classList.toggle('pressed',active);button.setAttribute('aria-pressed',String(active));}});
  const target=(pad,x,y)=>{
    for(let b of pad.querySelectorAll('[data-key]')){const r=b.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b.dataset.key}
    return null;
  };
  function begin(id,pad,x,y){
    if(!isRacing())return false;owners.set(id,pad);state.pointer(id,target(pad,x,y));return true;
  }
  function move(id,x,y){const pad=owners.get(id);if(pad)state.pointer(id,isRacing()?target(pad,x,y):null)}
  function end(id){owners.delete(id);state.pointer(id,null)}
  function clear(){
    const entries=[...owners];owners.clear();state.clear();
    for(const [id,pad] of entries){if(typeof id==='number')try{if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)}catch{}}
  }
  for(const pad of pads){
    if(window.PointerEvent){
      pad.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!begin(e.pointerId,pad,e.clientX,e.clientY))return;e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch{}});
      pad.addEventListener('pointermove',e=>{if(!owners.has(e.pointerId))return;e.preventDefault();move(e.pointerId,e.clientX,e.clientY)});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(owners.has(e.pointerId))end(e.pointerId)});
    }else{
      pad.addEventListener('touchstart',e=>{if(!isRacing())return;e.preventDefault();for(const t of e.changedTouches)begin('t'+t.identifier,pad,t.clientX,t.clientY)},{passive:false});
      pad.addEventListener('touchmove',e=>{if(!isRacing())return;e.preventDefault();for(const t of e.changedTouches)move('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
      for(const type of ['touchend','touchcancel'])pad.addEventListener(type,e=>{for(const t of e.changedTouches)end('t'+t.identifier)},{passive:true});
      pad.addEventListener('mousedown',e=>{if(e.button===0&&begin('mouse',pad,e.clientX,e.clientY))e.preventDefault()});
    }
    pad.addEventListener('contextmenu',e=>e.preventDefault());
    pad.addEventListener('dragstart',e=>e.preventDefault());
  }
  // Window-level fallback for release outside a pad when capture is not available.
  if(window.PointerEvent){
    window.addEventListener('pointermove',e=>{if(owners.has(e.pointerId))move(e.pointerId,e.clientX,e.clientY)});
    for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{if(owners.has(e.pointerId))end(e.pointerId)});
  }else{
    window.addEventListener('mousemove',e=>move('mouse',e.clientX,e.clientY));window.addEventListener('mouseup',()=>end('mouse'));
  }
  const actionFor=e=>KEYMAP[e.code]||KEYMAP[e.key]||({a:'left',d:'right',w:'tuck',s:'brake'})[e.key?.toLowerCase()];
  window.addEventListener('keydown',e=>{if(e.target?.matches?.('select,input,textarea'))return;const action=actionFor(e);
    if(action&&isRacing()){e.preventDefault();state.key(e.code||e.key,action)}
    if(e.key==='Escape'&&!e.repeat){e.preventDefault();onPause()}else if(e.key?.toLowerCase()==='c'&&!e.repeat){onCamera()}
  });
  window.addEventListener('keyup',e=>{if(actionFor(e))state.key(e.code||e.key,null)});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
  window.addEventListener('pagehide',clear);
  return {clear,snapshot:state.snapshot};
}
const api={createInputState,mountTouchControls};if(typeof module!=='undefined')module.exports=api;else root.AlpineControls=api;
})(typeof window!=='undefined'?window:globalThis);
