
/* ---- r307: TAP-TO-CAPTURE (?captap=off = r306 behaviour). TEST only. My reading of DeaRz's 2 Dec order (monsters overlap, aiming is hard):
   While the soul-book aim mode is active (book used, HP.aim), tapping / clicking a monster throws AT ONCE and the fireball flies to THAT monster only (it ignores every other monster on the way and homes on it if it moves).
   Pick among overlapping monsters = body centre nearest to the tap, boxes enlarged to >= 44 screen px, ties go to the one drawn in front (larger y).
   Out of range (> HP.cfg.range = 260 px from the hand): "ไกลเกินไป", nothing thrown, nothing consumed. Boss / already-failed monster: the existing refusal text, nothing consumed.
   Tapping empty ground in aim mode does nothing and is swallowed (no basic attack, no walk). Catch chance, HP rule, chain visuals unchanged. The aim line + the F / ปาลูกไฟ button (straight throw) are kept.
   A ring + the name show on the picked monster. Needs 4 string patches in the r176 helper module (CH.tg = target; homing; only that target can be hit). ---- */
(function(){'use strict';
const Q=String(location.search||'');
const T=window.CAPTAP307={ver:'captap-r307',on:!/[?&]captap=off\b/.test(Q),err:null,log:[],pick:null,stats:{taps:0,throws:0,far:0,refused:0,empty:0},
  cfg:{minBoxPx:44,boxW:.55,boxH:.65,ringSec:1.6,swallowMs:700}};
const ERR=(w,e)=>{T.err=w+': '+((e&&e.message)||e);try{console.error('[CAPTAP307]',w,e)}catch(_){}};
const H=()=>window.__HELPER;
const isBoss=e=>{try{return !!(e.m&&e.m.boss)||(typeof sxIsBoss==='function'&&sxIsBoss(e))||!!e.raidB}catch(_){return !!(e.m&&e.m.boss)}};
const say=(m,bad)=>{try{typeof toast==='function'?toast(m):textAt(P.x,P.y-60,m,'#ffd36b',14)}catch(_){}};
const nm=e=>{try{return (e.m&&e.m.n)||(typeof mobName==="function"&&mobName(e.type))||e.type}catch(_){return e.type}};
const zoom=()=>{try{return camZ()}catch(_){return 1}};
const bodyC=q=>({x:q.x,y:q.y-(q.sz||20)*.5});
/* pick the monster under a screen point; returns {e, d} or null */
T.pickAt=function(sx,sy){let best=null;const z=zoom(),mn=T.cfg.minBoxPx/2;
  for(const q of enemies){if(!q||q.dead||q.hp<=0)continue;const c=bodyC(q),s=w2s(c.x,c.y),sz=q.sz||20;
    const hw=Math.max(mn,T.cfg.boxW*sz*z),hh=Math.max(mn,T.cfg.boxH*sz*z),dx=sx-s[0],dy=sy-s[1];
    if(Math.abs(dx)>hw||Math.abs(dy)>hh)continue;const d=Math.hypot(dx,dy);
    if(!best||d<best.d-6||(Math.abs(d-best.d)<=6&&q.y>best.e.y))best={e:q,d}}
  return best};
const inRange=e=>{const hp=H(),m=monPt(e),h=handPt();return Math.hypot(m.x-h.x,m.y-h.y)<=hp.cfg.range};
const monPt=e=>({x:e.x,y:e.y-(e.sz||20)*.9});
const handPt=()=>({x:P.x+Math.cos(P.face||0)*18,y:P.y-22});
/* the tap itself: returns true when the tap was used (swallow) */
/* phone: the older drag-to-aim handler (AIMPTR225) steps aside when a monster is under the finger */
T.claim=e=>{try{const hp=H();if(!T.on||!hp||!hp.aim)return false;return !!T.pickAt(e.clientX,e.clientY)}catch(_){return false}};
T.hold=()=>{const hp=H();return !!(T.on&&hp&&hp.on&&hp.aim)};
T.tap=function(sx,sy){const hp=H();if(!T.on||!hp||!hp.on||!hp.aim)return false;T.stats.taps++;
  const r=T.pickAt(sx,sy);if(!r){T.stats.empty++;return true}
  const e=r.e;T.pick={e,t0:performance.now()};
  if(e._hlpNo){T.stats.refused++;say('โซ่ขาด ตัวนี้จับไม่ได้อีก',true);return true}
  if(isBoss(e)){T.stats.refused++;say('บอสจับไม่ได้ (หนังสือไม่หมด)',true);return true}
  if(!inRange(e)){T.stats.far++;say('ไกลเกินไป',true);return true}
  T.lastTg=e;hp.tapTg=e;const ok=hp.throwBall();if(ok){T.stats.throws++;T.log.push('throw '+e.type)}else hp.tapTg=null;return true};
/* swallow the whole gesture so the game does not also attack / walk */
let swallowUntil=0;
const EV=['pointerdown','mousedown','touchstart','pointerup','mouseup','touchend','click'];
function onEv(e){try{if(!T.on)return;const hp=H();if(!hp||!hp.on)return;const cvEl=document.getElementById('cv');if(!cvEl||e.target!==cvEl)return;
  const now=performance.now();
  if(e.type==='pointerdown'){if(!hp.aim)return;const ev=e;const used=T.tap(ev.clientX,ev.clientY);if(used){swallowUntil=now+T.cfg.swallowMs;e.stopImmediatePropagation();e.preventDefault()}return}
  if(now<swallowUntil){e.stopImmediatePropagation();e.preventDefault()}}catch(er){ERR('ev',er)}}
for(const t of EV)window.addEventListener(t,onEv,true);
/* ring + name on the picked monster */
function drawPick(){try{const p=T.pick;if(!p)return;const el=(performance.now()-p.t0)/1000;if(el>T.cfg.ringSec||!p.e||p.e.dead){T.pick=null;return}
  const e=p.e,u=el/T.cfg.ringSec,a=Math.min(1,(1-u)*2.2),sz=e.sz||20,R=Math.max(26,sz*.62);ctx.save();ctx.globalAlpha=a;
  ctx.strokeStyle='#ffd36b';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y+4,R*(1.25-.2*Math.min(1,el*5)),R*.5*(1.25-.2*Math.min(1,el*5)),0,0,6.283);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(e.x,e.y+4,R*.8,R*.4,0,0,6.283);ctx.stroke();
  ctx.font='700 13px "Noto Sans Thai",system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';const tx=nm(e),y=e.y-sz*1.15-8;ctx.strokeText(tx,e.x,y);ctx.fillStyle='#ffe9a8';ctx.fillText(tx,e.x,y);
  ctx.restore()}catch(er){ERR('draw',er);T.pick=null}}
try{const _t=drawTexts;drawTexts=function(){const r=_t.apply(this,arguments);drawPick();return r}}catch(e){ERR('hook',e)}
})();

