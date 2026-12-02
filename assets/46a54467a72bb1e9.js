
/* ---- hitreal-r295 (TEST r295, 1 Dec 2026): DeaRz's hit rule (Motion thread 1 Dec 14:50 UTC): damage counts only when the blade or the effect really reaches the monster at that moment;
   never at the start of a jump, never before a wave / projectile arrives. Shared helper for the skill modules of r290c (scythe), r291b (fist), r293 (hammer), r294b (dagger), r295 (sword):
   HITREAL.after(sec, fn)   run fn when the game clock has moved sec further (pending travelling-wave hits; dropped on zone change / death)
   HITREAL.arrive(front, d) game seconds until a growing front (front(age) -> px) reaches distance d (0 if it is already there)
   HITREAL.shape(o)         debug overlay (?hitdbg=on): {k:'c',x,y,r} circle / {k:'lane',x,y,ang,l0,l1,hw} lane / {k:'wave',x,y,ang,r,front:fn,life} growing front, drawn 0.3 s
   ?hitreal=off = every module uses its r294b hit timing and areas. Debug: window.HITREAL ---- */
(function(){'use strict';
const Q=String(location.search);
const HR=window.HITREAL={ver:'hitreal-r295',on:!/[?&]hitreal=off\b/.test(Q),dbg:/[?&]hitdbg=on\b/.test(Q),err:null,Q:[],S:[],stats:{queued:0,fired:0,dropped:0,shapes:0}};
const zone=()=>{try{return G.zone}catch(_){return ''}};
HR.after=function(sec,fn){if(!(sec>0)){try{fn()}catch(e){HR.err=String(e&&e.message||e)}return}HR.Q.push({t:time+sec,fn,z:zone()});HR.stats.queued++};
HR.arrive=function(front,d){if(front(0)>=d)return 0;let a=0,b=2;if(front(b)<d)return -1;for(let i=0;i<22;i++){const m=(a+b)/2;if(front(m)>=d)b=m;else a=m}return b};
/* ground areas are flattened like the drawn ground rings: an area of radius R covers R across and R/2 in depth (world y); monster size counts half */
HR.VW=2;
HR.inC=(e,x,y,R)=>Math.hypot(e.x-x,(e.y-y)*HR.VW)<=R+(e.sz||16)*.5;
HR.dC=(e,x,y)=>Math.hypot(e.x-x,(e.y-y)*HR.VW);
HR.inLane=(e,x,y,ang,l0,l1,hw)=>{const ca=Math.cos(ang),sa=Math.sin(ang),dx=e.x-x,dy=e.y-y,u=dx*ca+dy*sa,v=Math.abs(-dx*sa+dy*ca),s=(e.sz||16)*.5;return u>=l0-s&&u<=l1+s&&v<=hw+s};
HR.uOf=(e,x,y,ang)=>(e.x-x)*Math.cos(ang)+(e.y-y)*Math.sin(ang);
HR.live=()=>enemies.filter(e=>e&&!e.dead&&e.hp>0&&!e.sprGhost&&!e.dev&&!e.removed);
HR.eo=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
HR.shape=function(o){if(!HR.dbg)return;o.t=time;o.life=o.life||.3;HR.S.push(o);HR.stats.shapes++;if(HR.S.length>300)HR.S.shift()};
function tick(){const z=zone();let dead=false;try{dead=!!(P&&P.dead)}catch(_){}
  for(let i=HR.Q.length-1;i>=0;i--){const q=HR.Q[i];if(q.z!==z||dead){HR.Q.splice(i,1);HR.stats.dropped++;continue}if(time>=q.t){HR.Q.splice(i,1);HR.stats.fired++;try{q.fn()}catch(e){HR.err=String(e&&e.message||e)}}}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{tick()}catch(e){HR.err=String(e)}return r}}catch(e){HR.err='hook update '+e}
/* overlay: red = circle area, orange = lane, cyan = travelling front (drawn at its current radius), filled dot = monster hit at that moment */
function draw(){if(!HR.dbg||!HR.S.length)return;const c=ctx;c.save();c.lineWidth=2.5;
  for(let i=HR.S.length-1;i>=0;i--){const o=HR.S[i],age=time-o.t;if(age>o.life||age<0){if(age>o.life)HR.S.splice(i,1);continue}const al=1-age/o.life*.6;
    if(o.k==='c'){c.strokeStyle='rgba(255,60,60,'+al+')';c.fillStyle='rgba(255,60,60,'+(.12*al)+')';c.beginPath();c.ellipse(o.x,o.y,o.r,o.r*(o.vy||1),0,0,6.283);c.fill();c.stroke()}
    else if(o.k==='lane'){c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.strokeStyle='rgba(255,160,40,'+al+')';c.fillStyle='rgba(255,160,40,'+(.12*al)+')';c.beginPath();c.rect(o.l0,-o.hw,o.l1-o.l0,o.hw*2);c.fill();c.stroke();c.restore()}
    else if(o.k==='wave'){const r=Math.max(1,o.front(age));c.strokeStyle='rgba(60,230,255,'+al+')';c.setLineDash([8,6]);c.beginPath();if(o.full)c.ellipse(o.x,o.y,r,r*(o.vy||1),0,0,6.283);else{c.save();c.translate(o.x,o.y);c.rotate(o.ang||0);c.moveTo(r,-(o.hw||90));c.lineTo(r,(o.hw||90));c.restore()}c.stroke();c.setLineDash([]);
      if(o.max){c.strokeStyle='rgba(60,230,255,'+(.5*al)+')';c.beginPath();if(o.full)c.ellipse(o.x,o.y,o.max,o.max*(o.vy||1),0,0,6.283);else{c.save();c.translate(o.x,o.y);c.rotate(o.ang||0);c.rect(0,-(o.hw||90),o.max,(o.hw||90)*2);c.restore()}c.stroke()}}
    else if(o.k==='hit'){c.fillStyle='rgba(255,255,255,'+al+')';c.strokeStyle='rgba(255,0,0,'+al+')';c.beginPath();c.arc(o.x,o.y-8,7,0,6.283);c.fill();c.stroke()}
    if(o.label&&o.k!=='hit'){c.font='bold 13px sans-serif';c.fillStyle='rgba(255,255,255,'+al+')';c.strokeStyle='rgba(0,0,0,'+al+')';c.lineWidth=3;c.strokeText(o.label,o.x-20,o.y-(o.r||40)-6);c.fillText(o.label,o.x-20,o.y-(o.r||40)-6);c.lineWidth=2.5}}
  c.restore()}
try{const _t=drawTexts;drawTexts=function(){const r=_t.apply(this,arguments);try{draw()}catch(e){HR.err='draw '+e}return r}}catch(e){HR.err='hook draw '+e}
try{if(typeof loadZone==='function'){const o=loadZone;loadZone=function(){try{HR.Q.length=0;HR.S.length=0}catch(_){}return o.apply(this,arguments)}}}catch(_){}
})();

