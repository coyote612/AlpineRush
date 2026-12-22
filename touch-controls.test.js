const assert=require('node:assert/strict'),{createInputState}=require('./touch-controls.js');
let last;const input=createInputState(s=>last=s);
input.pointer(1,'left');input.pointer(2,'tuck');assert(last.left&&last.tuck&&!last.right&&!last.brake);
input.pointer(1,'right');assert(!last.left&&last.right&&last.tuck);
input.pointer(2,null);assert(last.right&&!last.tuck);
input.key('ArrowRight','right');input.pointer(1,null);assert(last.right);
input.key('KeyD','right');input.key('ArrowRight',null);assert(last.right);
input.key('KeyD',null);assert(!last.right);
input.pointer(3,'brake');input.pointer(4,'brake');input.pointer(3,null);assert(last.brake);
input.pointer(5,'left');input.clear();assert.deepEqual(last,{left:false,right:false,tuck:false,brake:false});
console.log('PASS independent multi-touch, slide transition, release, keyboard coexistence, duplicate press, clear');
// Rapid taps: count releases, reject holds, cancellation, overlapping contacts and slow sequences.
const {createTapCombo}=require('./touch-controls.js');let triggers=0;const combo=createTapCombo(()=>triggers++);
function tap(id,t,duration=60){combo.down(id,t);combo.up(id,t+duration)}
tap('t',0);tap('t',180);assert.equal(combo.progress(250),2);tap('t',360);assert.equal(triggers,1);assert.equal(combo.progress(430),0);
tap('k',1000);tap('k',2000);tap('k',3000);assert.equal(triggers,1);combo.clear();
tap('k',4000,350);tap('k',4400);tap('k',4560);assert.equal(triggers,1);
combo.clear();combo.down('a',5000);combo.down('b',5030);combo.up('a',5080);combo.up('b',5100);assert.equal(combo.progress(5100),0);
tap('a',5200);combo.down('a',5350);combo.cancel('a');combo.up('a',5400);tap('a',5500);assert.equal(triggers,1);assert.equal(combo.progress(5570),1);
combo.clear();combo.down('k',6000);combo.down('k',6010);combo.up('k',6060);assert.equal(combo.progress(6070),1);
console.log('PASS triple-tap timing, hold rejection, cancellation, overlapping and repeated keydown rejection');
// Deliberate reversal wins even if the prior finger/key is still held.
input.clear();input.pointer(1,'left');input.pointer(2,'right');assert(last.right&&!last.left);
input.pointer(1,'left');assert(last.right&&!last.left); // stationary old finger
input.pointer(2,null);assert(last.left&&!last.right);
input.key('ArrowRight','right');assert(last.right&&!last.left);
input.pointer(1,null);input.key('ArrowRight',null);assert(!last.left&&!last.right);
input.key('ArrowLeft','left');input.key('ArrowRight','right');input.key('ArrowLeft','left');assert(last.right&&!last.left);
input.clear();assert(!last.left&&!last.right);
console.log('PASS opposing input priority, stationary touch and key repeat rejection, full release');
