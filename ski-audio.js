/* Alpine Rush: original synthesized ski scrape and impact audio; no external assets. */
(function(root){
'use strict';
function makeSkiAudio(ctx){
  const gain=ctx.createGain();gain.gain.value=.68;gain.connect(ctx.destination);
  let seed=19274;
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[i]=(seed/4294967296)*2-1;}
  const scrape=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
  scrape.buffer=noise;scrape.loop=true;filter.type='bandpass';filter.frequency.value=1550;filter.Q.value=.65;amp.gain.value=0;
  scrape.connect(filter);filter.connect(amp);amp.connect(gain);scrape.start();
  let lastLevel=0,impacts=0;
  function carve(s,running,surface='groomed'){
    const edge=Math.abs(s.edge),load=Math.min(1,Math.max(0,s.load)),speed=Math.min(1,s.speed/22),slip=Math.min(1,s.slip/5);
    // A hard edge or loaded/skidding turn produces the textured, sustained ski scrape.
    const active=running&&s.speed>4&&edge>.28;
    const hardness=active?Math.min(1,Math.max(0,(edge-.28)/.72)*(.55+.32*load+.20*slip)*speed):0;
    lastLevel=hardness;
    const icy=surface==='ice',powder=surface==='powder',t=ctx.currentTime;
    amp.gain.setTargetAtTime(hardness*(icy?.36:powder?.18:.28),t,hardness>.05?.065:.045);
    filter.frequency.setTargetAtTime((icy?2600:powder?650:1250)+hardness*550,t,.08);
  }
  function crash(){
    impacts++;
    const now=ctx.currentTime,src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),ng=ctx.createGain();
    src.buffer=noise;low.type='lowpass';low.frequency.setValueAtTime(1850,now);low.frequency.exponentialRampToValueAtTime(180,now+.48);
    ng.gain.setValueAtTime(.001,now);ng.gain.linearRampToValueAtTime(.65,now+.018);ng.gain.exponentialRampToValueAtTime(.001,now+.55);
    src.connect(low);low.connect(ng);ng.connect(gain);src.start(now,.64,.6);src.stop(now+.61);
    const thud=ctx.createOscillator(),tg=ctx.createGain();thud.type='sine';thud.frequency.setValueAtTime(105,now);thud.frequency.exponentialRampToValueAtTime(35,now+.24);
    tg.gain.setValueAtTime(.48,now);tg.gain.exponentialRampToValueAtTime(.001,now+.28);thud.connect(tg);tg.connect(gain);thud.start(now);thud.stop(now+.3);
  }
  function silence(){lastLevel=0;amp.gain.setTargetAtTime(0,ctx.currentTime,.025);}
  return {carve,crash,silence,get level(){return lastLevel},get impacts(){return impacts}};
}
root.makeSkiAudio=makeSkiAudio;
})(window);
