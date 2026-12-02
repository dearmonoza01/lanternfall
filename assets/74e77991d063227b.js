
/* ---- r295: hamsk2-r295 = r293 + the hit rule: Hammer Smash aftershocks hit each monster when the drawn quake / thump ring reaches it (area unchanged: the smash sector / ring, smaller than the drawing). ?hitreal=off = r293. Other hammer hits already land where their effect is (turret shots, doll ram / boom at the doll, trap at the trap). ---- */
/* ---- hamsk2-r293 (TEST r293, 1 Dec 2026): HAMMER skills 1-4 keep the original skills and poses, with extra hits and effects (Motion handoff r5, PASSED by DeaRz 1 Dec
   12:35 "Okผ่าน ใช้ตามนี้ก่อน" / 13:44 "ผ่านหมด ส่งเลย"). hkfx.js = Motion's code-drawn effects (placeholder, no VFX QA), kept under its own name (window.SKFX stays the scythe one).
   Hit frames (30 ms from the cast): Gear Turret landing f13 + 5 bursts x 5 shots (shots 60 ms apart, first burst f18); Hammer Smash slam f17 (the original hit + stun) + aftershocks
   f20 23 26; Wind-up Dolls ram f35 37 39 then explode f41 43 45 (Lv5 dolls 4-5: +2 frames each); Coil Trap per trigger burst + zaps 3 6 9 12 frames later + thunder 15 frames later.
   Turret (DeaRz): fires only while a monster is in range; locks ONE monster and shoots it; when it dies and bursts remain it locks the nearest one in range; head in 8 drawn directions
   (Art steam_turret_r1, window.__TURRET8, 1.05 x the demo stage scale; no mirroring). Motion's readings, NOT confirmed by DeaRz: 5 bursts is the whole budget of one turret, a started burst
   waits for a target instead of being lost, bursts are kept until a target appears or the turret's life (20 s) ends, the turret leaves 1 s after its last burst.
   NUMBERS = PLACEHOLDERS, NOT APPROVED: Balance PROPOSAL unless ?hambal=off (= even split of the current totals with the current radii). Coil Trap field drawn about twice as wide
   (r 130); the REAL hit radius is the table's (Balance 130 / 160, ?hambal=off 60). MP / cooldown / turret count / ground cap / Lv5 / Lv10 rules unchanged.
   Hit ids hmsk_turret / smash / doll / trap = in the easy rule's list (r292 cdeasyfix). ?hamsk2=off = the hammer skills of r292. Debug: window.HAMSK2 ---- */
(function(){'use strict';
const Q=String(location.search),SV=window.__HAMSK2_SAVE||{};
const FX0=window.SKFX;window.SKFX=SV.SKFX;   /* the scythe skills get their SKFX back */
/* r304: ?hamr13 (Motion hammer set r13, DeaRz 2 Dec 00:16 UTC 'ผ่าน'): the drawn-fire effects module hkfx_art304.js (window.SKFX_HM13) replaces the r5 effects, new skill 2 pose + 9 hits, 5 locking dolls, wider areas. ?hamr13=off = r303 */
const R13=!/[?&]hamr13=off\b/.test(Q)&&!/[?&]hamsk2=off\b/.test(Q)&&!!window.SKFX_HM13&&!!window.HMR13&&window.HMR13.on;
const FX=R13?window.SKFX_HM13:FX0;
const H=window.HAMSK2={ver:'hamsk2-r304',r13:R13,shots13:[],on:!/[?&]hamsk2=off\b/.test(Q),bal:!/[?&]hambal=off\b/.test(Q),t2:!/[?&]turret2=off\b/.test(Q),tbal:!/[?&]turretbal=off\b/.test(Q)&&!/[?&]turret2=off\b/.test(Q),err:null,FX,dolls:[],ghosts:[],tseen:[],
  stats:{casts:{},turretShots:0,landing:0,bursts:0,locks:0,switches:0,waits:0,smashAfter:0,dollRam:0,dollBoom:0,trapHits:0,trapSeq:0,vfx:0,fxMs:0,fxMax:0,hitLog:[]}};
const S=window.HMSK,A2=S&&S.api2,A=S&&S.api,T8=window.__TURRET8;
if(!H.on)return;
if(!S||!A||!A2||!FX||!T8){H.on=false;H.err='hammer module / api2 / hkfx / turret art missing';return}
const ERR=(w,e)=>{H.err=w+': '+((e&&e.message)||e);try{console.error('[HAMSK2]',w,e)}catch(_){}};
const C2=A2.C2(),C=S.cfg,alive=e=>e&&!e.dead&&e.hp>0;
const FT=.03,curveA=A.curveA,lv=A.lv;
const HFIT=!/[?&]hamfit=off\b/.test(String(location.search||""));H.fit=HFIT;   /* r314 ?hamfit=off = r313: r13 effects + hit radii at the demo scale 0.27 (1.34 x the hero-proportional size); fit = the hero scale 0.201 */
const FXR=()=>(H.r13&&!HFIT)?.27:(function(){try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)/.55}catch(_){return .2}})();   /* r304: with ?hamr13 the effects are drawn at Motion's demo scale 0.27 px per stage unit (the game's own hero scale gives 0.201), so Motion's radii (landing 151, spins 113-130, waves 162 216 270, blasts 155 204, zaps 205-248, thunder 365, field 278) are the real drawn sizes */
/* r303: ?turretbal (Balance 'Gear Turret r1b', UNAPPROVED placeholders): burst every 4.0 s, no '70 % each when 2 are up', Lv5 bonus = range 360 -> 420 px. ?turret2: up to 2 turrets from Lv1 (patch in the base addObj). Both ?...=off = r302 */
const turR=l=>C2.turret.range*(H.tbal&&l>=5?420/360:1)*A2.rngMul();
/* ---------------- numbers (per hit, % of the hammer basic hit at Lv4; x curveA(level) x object bonus where the game applies it) ---------------- */
const N=H.N={
  bal:{turret:C2.turret.pct,land:C2.turret.pct,landR:80,gap:2.0,smashSlam:110,smashAfter:30,dollRam:25,dollBoom:45,dollR:70,trapBurst:60,trapZap:20,trapThunder:70,trapTrig:60,trapR:130,trapThR:160},
  off:{turret:C2.turret.pct*C2.turret.life/C2.turret.iv/26,land:C2.turret.pct*C2.turret.life/C2.turret.iv/26,landR:80,gap:.6,smashSlam:C.smash.pct/4,smashAfter:C.smash.pct/4,
       dollRam:C2.dolls.pct/2,dollBoom:C2.dolls.pct/2,dollR:C2.dolls.r,trapBurst:35,trapZap:35,trapThunder:35,trapTrig:C2.trap.r,trapR:C2.trap.r,trapThR:C2.trap.r}};
const V=()=>H.bal?N.bal:N.off;
/* r304b: Balance r1d (UNAPPROVED): skill 3 Lv1-4 = 210 % x A per cast (ram 5 x12 + explosion 5 x30), Lv5+ = 350 % x A (ram 5 x20 + explosion 5 x50), splash 50 % at ALL levels (no 80 % at Lv5). r304 r13 numbers: Balance 'hammer hits r1c' = UNAPPROVED placeholders. ?hambal on: skill 2 = rising 20 + 4 spins x15 + slam 60 (stun 1.0 s) + 3 waves x20 = 200 % at Lv4; skill 3 = 5 dolls, ram 5 x12 + explosion 5 x30 (= 210 %) + 50 % splash to OTHER monsters in the blast ring (Lv5+ 80 %).
   ?hambal=off: each skill's old TOTAL split evenly over the new hits (skill 2: 9 hits of base smash % / 9; skill 3: old 3 dolls x (ram + boom) / 10 hits). Areas: landing / blasts / spins / waves = the DRAWN radii (hit rule), not Motion's x0.27 nominal (game stage scale is 0.2468 px per stage unit). */
const SMASH0=C.smash.pct;
if(R13){const s9=SMASH0/9,d10=3*C2.dolls.pct/10,d5=5*C2.dolls.pct/10;
  Object.assign(N.bal,{smashRise:20,smashSpin:15,smashSlam:60,smashWave:20,dollRam:12,dollBoom:30,dollRam5:20,dollBoom5:50,dollSplash:.5,landR:Math.round(560*FXR())});
  Object.assign(N.off,{smashRise:s9,smashSpin:s9,smashSlam:s9,smashWave:s9,dollRam:d10,dollBoom:d10,dollRam5:d5,dollBoom5:d5,dollSplash:.5,landR:Math.round(560*FXR())});
  if(window.HMR13){C.smash.dur=HMR13.dur;C.smash.hit=(24-HMR13.F0)*FT;C.smash.reach=Math.round(200*FXR()/.27);C.smash.ring=Math.round(200*FXR()/.27);C.smash.arc=360}}
H.table=()=>{const o={};for(const L of [1,4,5,10]){const v=V(),k=curveA(L);o['Lv'+L]={turretShot:+(v.turret*k).toFixed(1),landing:+(v.land*k).toFixed(1),smashSlam:+(v.smashSlam*k).toFixed(1),smashAfter:+(v.smashAfter*k).toFixed(1),
  dollRam:+(v.dollRam*k).toFixed(1),dollBoom:+(v.dollBoom*k).toFixed(1),trapBurst:+(v.trapBurst*k).toFixed(1),trapZap:+(v.trapZap*k).toFixed(1),trapThunder:+(v.trapThunder*k).toFixed(1)}}return o};
/* Smash: the original slam keeps its area + stun, its % becomes the slam value */
C.smash.pct=V().smashSlam;
/* ---------------- helpers ---------------- */
const log=(k,o)=>{const l=H.stats.hitLog;if(l.length<400)l.push(Object.assign({k,t:+time.toFixed(3)},o))};
function heroR(){try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)/.55}catch(_){return .2}}
const facing=()=>Math.cos(P.face||0)>=0?1:-1;
function spawn(type,x,y,o){try{const r=FXR(),fw=facing(),oo=Object.assign({X:x/r,gy:y/r,fw,dx:.0001},o||{});FX.spawn(type,time,oo);H.stats.vfx++;const SH=H.r13?{slamBig:20,quake:11,thunder:20,thump:13,zap:6}:{slamBig:14,quake:6,thump:5,thunder:8,zap:3};if(SH[type])try{shake(SH[type]*.45)}catch(_){}}catch(e){ERR('spawn '+type,e)}}
function inR(x,y,R){const o=[];for(const e of enemies){if(!alive(e))continue;if(Math.hypot(e.x-x,e.y-y)<=R+(e.sz||16)*.6)o.push(e)}return o}
const T=[];   /* timed events */
const at=(t,fn)=>T.push({t,fn});
/* ---------------- 1 Gear Turret ---------------- */
const IMG={};for(const k of T8.order){const i=new Image();i.src=T8.heads[k].src;IMG[k]=i}
function turretStart(){const l=lv('hm_turret'),mp=A.mpOf(C2.turret.mp,l);if(!A.canCast('hmTurret',C2.turret.cd,mp,'ป้อมปืนเฟือง'))return false;A.pay('hmTurret',C2.turret.cd,mp,'turret');
  const q=A2.placePos(),o=A2.addObj('turret',q.x,q.y,l,C2.turret.life,C2.turret.hp);o.hm2=1;o.next=1e12;o.budget=5;o.burst=null;o.lock=null;o.lastBurst=-99;o.lastShot=null;o.cd=facing()>0?2:6;o.t0=time;o.firstAt=time+18*FT;
  A2.placeCd('hmTurret');H.stats.casts.turret=(H.stats.casts.turret|0)+1;
  at(time+13*FT,()=>{if(S.objs.indexOf(o)<0)return;const v=V(),pct=v.land*curveA(l)*A2.objMul();const tg=inR(o.x,o.y,v.landR*A2.rngMul());tg.forEach(e=>A.hitPct(e,pct,'turret'));H.stats.landing++;log('land',{n:tg.length,pct:+pct.toFixed(1)});spawn('thump',o.x,o.y,{R:H.r13?560:360});spawn('steam',o.x,o.y,{h:30,s:H.r13?1.3:.8})});
  try{sfx('cast','sword')}catch(_){}return true}
function lockFor(o){const R=turR(lv('hm_turret'));if(alive(o.lock)&&Math.hypot(o.lock.x-o.x,o.lock.y-o.y)<=R+(o.lock.sz||16)*.6)return o.lock;
  const had=!!o.lock;o.lock=A2.nearest(o.x,o.y,R);if(o.lock){H.stats.locks++;if(had)H.stats.switches++}return o.lock}
function turretTick(o,nT){const v=V(),l=lv('hm_turret');o.lv=l;const tg=lockFor(o);
  if(tg){o.ang=Math.atan2(tg.y-o.y,tg.x-o.x);const a2=Math.atan2((tg.y-o.y)*1.6,tg.x-o.x);o.want=((Math.round(a2/(Math.PI/4))+2)%8+8)%8}
  /* turn the head 14 direction steps per second */
  if(o.want!=null){const dt=Math.min(.1,time-(o.lt||time));const df=((o.want-o.cd+12)%8)-4;if(Math.abs(df)>.01){const s=Math.min(Math.abs(df),dt*14);o.cd=((o.cd+(df>0?s:-s))%8+8)%8}}o.lt=time;
  /* bursts */
  if(!o.burst&&o.budget>0&&time>=o.firstAt&&time>=o.lastBurst+(H.tbal?4.0:v.gap)/(time<o.fast?C2.turret.fast:1)){if(tg){o.burst={left:5,next:time};o.budget--;o.lastBurst=time;H.stats.bursts++;log('burst',{budget:o.budget})}else H.stats.waits++}
  const b=o.burst;if(b&&time>=b.next){if(!tg){b.next=time+.03}else{b.left--;b.next=time+.06;fire(o,tg,nT,l);if(b.left<=0)o.burst=null}}
  if(o.budget<=0&&!o.burst&&o.lastShot!=null&&time>=o.lastShot+1){o.gone=1;A2.removeObj(o,'timeout')}}
function muzzle(o){const r=heroR(),hs=T8.scale*r,k=T8.order[((Math.round(o.cd)%8)+8)%8],m=T8.heads[k].muzzle;return {x:o.x+m[0]*hs,y:o.y-150*r+m[1]*hs,k}}
function fire(o,tg,nT,l){const v=V(),pct=v.turret*curveA(l)*A2.objMul()*(nT>=2&&!H.tbal?C2.turret.two:1),mz=muzzle(o),R=turR(l);H.stats.turretShots++;o.lastShot=time;
  if(l>=10){const x1=o.x+Math.cos(o.ang)*R,y1=o.y+Math.sin(o.ang)*R;let n=0;for(let b=0;b<2;b++)A2.segHit(o.x,o.y,x1,y1,8,e=>{A.hitPct(e,pct*.5,'turret');n++});A2.fx({k:'shot',x:mz.x,y:mz.y,x1,y1:y1-10,tw:1});log('shot',{tw:1,n,pct:+(pct*.5).toFixed(1),dir:mz.k})}
  if(H.r13){const b=o.burst,ex=l>=10?o.x+Math.cos(o.ang)*R:tg.x,ey=l>=10?o.y+Math.sin(o.ang)*R-10:tg.y-(tg.sz||16)*.5;H.shots13.push({x:mz.x,y:mz.y,x1:ex,y1:ey,t:time,big:!!(b&&b.left===0)});if(H.shots13.length>40)H.shots13.shift()}
  if(l>=10){}else{A.hitPct(tg,pct,'turret');A2.fx({k:'shot',x:mz.x,y:mz.y,x1:tg.x,y1:tg.y-(tg.sz||16)*.5});log('shot',{pct:+pct.toFixed(1),dir:mz.k,tg:enemies.indexOf(tg)})}}
/* ---------------- 2 Hammer Smash: 3 aftershocks after the original slam ---------------- */
let lastSmashT=null;
function smashWatch(){const ls=S.lastSmash,An=S.anim;if(!ls||ls.t===lastSmashT)return;lastSmashT=ls.t;const v=V(),l=(An&&An.lv)||lv('hm_smash'),ang=An?An.ang:(P.face||0),ring=!!ls.ring,fw=facing();
  log('slam',{pct:+ls.pct.toFixed(1),n:ls.n});if(H.r13){r13Waves(ls,l,v,fw);return}spawn('slamBig',P.x,P.y,{dx:130});spawn('steam',P.x,P.y,{dx:240,h:40,s:1.2});
  const half=C.smash.arc/2*Math.PI/180;
  [[3,'quake',{dx:240,R:420}],[6,'quake',{dx:240,R:560}],[9,'thump',{dx:240,R:700}]].forEach(([df,fx,po],i)=>at(ls.t+df*FT,()=>{const pct=v.smashAfter*curveA(l);let n=0;
    for(const e of enemies.slice()){if(!alive(e))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy),sz=(e.sz||16)*.6;
      if(ring){if(d>C.smash.ring+sz)continue}else{if(d>C.smash.reach+sz)continue;let da=Math.atan2(dy,dx)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>half&&d>(e.sz||16)*.8)continue}
      {const HR=window.HITREAL;if(HR&&HR.on){const r=heroR(),cx=P.x+fw*po.dx*r,cy=P.y,fr=fx==='thump'?(a=>po.R*(.25+.85*HR.eo(a/.4))*r):(a=>(140+po.R*HR.eo(a/.6))*r),dd=Math.max(0,HR.dC(e,cx,cy)-(e.sz||16)*.5),tA=HR.arrive(fr,dd);if(tA>.001){HR.after(tA,()=>{if(!e.dead&&e.hp>0){A.hitPct(e,pct,'smash');HR.shape({k:'hit',x:e.x,y:e.y})}});n++;continue}HR.shape({k:'hit',x:e.x,y:e.y})}}A.hitPct(e,pct,'smash');n++}
    H.stats.smashAfter++;log('after',{i,n,pct:+pct.toFixed(1)});spawn(fx,P.x,P.y,po);try{const HR=window.HITREAL;if(HR&&HR.on){const r=heroR(),cx=P.x+fw*po.dx*r;HR.shape({k:'wave',x:cx,y:P.y,full:1,vy:.5,front:fx==='thump'?(a=>po.R*(.25+.85*HR.eo(a/.4))*r):(a=>(140+po.R*HR.eo(a/.6))*r),max:(fx==='thump'?po.R*1.1:140+po.R)*r,life:.6,label:'hammer smash aftershock '+(i+1)});HR.shape({k:'c',x:P.x,y:P.y,r:ring?C.smash.ring:C.smash.reach,vy:.5,label:''})}}catch(_){}if(i===2)spawn('steam',P.x,P.y,{dx:240,h:60,s:2.2})}))}
/* ---------------- r304: ?hamr13 skill 2 = the new pose + 9 hits: rising f5, spins f7 10 13 16, slam f24 (base smashHit at C.smash.hit, stun 1.0 s), waves f27 30 33 ---------------- */
const PRE13=[[5,'rise',0],[7,'spin',0],[10,'spin',1],[13,'spin',2],[16,'spin',3]];
const VFX13=[[3,'steam',{dx:-40,h:40,s:1.3}],[4,'steam',{dx:-140,h:40,s:1.0}],[5,'kickArc',{dx:120,h:190,rot:-0.8,s:1.3}],[5,'steam',{dx:120,h:120,s:1.2}],[6,'spinRing',{vx:560,R:420,h:150}],[9,'spinRing',{vx:560,R:440,h:170}],[12,'spinRing',{vx:560,R:460,h:150}],[15,'spinRing',{vx:560,R:480,h:170}],[24,'slamBig',{dx:130}],[24,'steam',{dx:200,h:40,s:1.8}],[27,'quake',{dx:200,R:600}],[30,'quake',{dx:200,R:800}],[33,'quake',{dx:200,R:1000}],[33,'thump',{dx:200,R:1050}],[33,'steam',{dx:200,h:60,s:3}]];
const heroSc13=()=>{try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)}catch(_){return .1357}};
const eoo=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
let r13A=null;
function r13Hit(e,pct){A.hitPct(e,pct,'smash');H.stats.smashHits13=(H.stats.smashHits13|0)+1}
function preHit(An,kind,idx){const v=V(),l=An.lv||lv('hm_smash'),pct=(kind==='rise'?v.smashRise:v.smashSpin)*curveA(l),r=FXR();let n=0;
  const R=kind==='spin'?[420,440,460,480][idx]*r:110,ang=An.ang,half=60*Math.PI/180;
  for(const e of enemies.slice()){if(!alive(e))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy),sz=(e.sz||16)*.6;if(d>R+sz)continue;
    if(kind==='rise'){let da=Math.atan2(dy,dx)-ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>half&&d>(e.sz||16)*.8)continue}
    r13Hit(e,pct);n++}
  log('pre13',{kind,idx,n,pct:+pct.toFixed(1),R:Math.round(R)})}
function r13Waves(ls,l,v,fw){const r=FXR();[[3,200,600],[6,200,800],[9,200,1000]].forEach(([df,dx,R],i)=>at(ls.t+df*FT,()=>{const pct=v.smashWave*curveA(l);let n=0;
    const cx=P.x+fw*dx*r,cy=P.y,fr=a=>(140+R*eoo(a/.6))*r,mx=R*r;
    for(const e of enemies.slice()){if(!alive(e))continue;const HR=window.HITREAL;
      if(HR&&HR.on){const dd=Math.max(0,HR.dC(e,cx,cy)-(e.sz||16)*.5);if(dd>mx)continue;const tA=HR.arrive(fr,dd);if(tA>.001){HR.after(tA,()=>{if(!e.dead&&e.hp>0){r13Hit(e,pct);HR.shape({k:'hit',x:e.x,y:e.y})}});n++;continue}}
      else if(Math.hypot(e.x-cx,e.y-cy)-(e.sz||16)*.5>mx)continue;
      r13Hit(e,pct);n++}
    try{const HR=window.HITREAL;if(HR&&HR.on)HR.shape({k:'wave',x:cx,y:cy,full:1,vy:.5,front:fr,max:mx,life:.6,label:'hammer r13 wave '+(i+1)})}catch(_){}
    H.stats.smashAfter++;log('wave13',{i,n,pct:+pct.toFixed(1),R:Math.round(mx)})}))}
function r13Tick(){const An=S.anim;if(!H.r13||!An||An.k!=='smash'){r13A=null;return}
  if(r13A!==An){r13A=An;An.r13={vi:0,hi:0,lun:null,wall:0}}
  const st=An.r13,q=Math.max(0,Math.min(1,(time-An.t0)/An.dur)),f=HMR13.frame(q);
  while(st.vi<VFX13.length&&f>=VFX13[st.vi][0]){const o=VFX13[st.vi++];spawn(o[1],P.x,P.y,Object.assign({},o[2]))}
  while(st.hi<PRE13.length&&f>=PRE13[st.hi][0]){const k=PRE13[st.hi++];preHit(An,k[1],k[2])}
  try{const lun=HMR13.lun(q);if(st.lun!=null){const dl=-(lun-st.lun)*heroSc13();if(Math.abs(dl)>.01){const ca=Math.cos(An.ang),sa=Math.sin(An.ang),n=Math.ceil(Math.abs(dl)/6);
      for(let i=0;i<n;i++){const nx=P.x+ca*dl/n,ny=P.y+sa*dl/n;if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8)){st.wall++;break}P.x=nx;P.y=ny}}}st.lun=lun}catch(e){ERR('r13 travel',e)}}
/* ---------------- 3 Wind-up Dolls: each rams one monster, then explodes ---------------- */
function dollsStart(){const l=lv('hm_dolls'),D=C2.dolls,mp=A.mpOf(D.mp,l);if(!A.canCast('hmDolls',D.cd,mp,'หุ่นจิ๋วไขลาน'))return false;A.pay('hmDolls',D.cd,mp,'dolls');
  const n=H.r13?5:(l>=5?D.n5:D.n),used=new Set(),t0=time,fw=facing();H.stats.casts.dolls=(H.stats.casts.dolls|0)+1;let lock13=null;
  for(let i=0;i<n;i++){const rel=(29+2*i)*FT,ram=(H.r13?41:35)*FT+2*i*FT,boom=(H.r13?50:41)*FT+2*i*FT;
    at(t0+rel,()=>{let tg,tx,ty;
      if(H.r13){/* r13 / r12: all 5 dolls lock the SAME monster = the nearest living one in front within 420 px, picked when the first doll is released (re-picked if it died); none = straight run */
        if(!alive(lock13)){lock13=null;let bd=420;const ca=Math.cos(P.face||0),sa=Math.sin(P.face||0);for(const e of enemies){if(!alive(e))continue;const dx=e.x-P.x,dy=e.y-P.y;if(dx*ca+dy*sa<=0)continue;const dd=Math.hypot(dx,dy)-(e.sz||16)*.5;if(dd<bd){bd=dd;lock13=e}}}
        tg=lock13;const r=FXR();if(tg){tx=tg.x-fw*(60+[0,-70,55,-40,20][i%5])*r;ty=tg.y+[0,-34,30,44,-50][i%5]*r}else{tx=P.x+fw*[420,510,600,690,780][i%5]*r;ty=P.y+(i-2)*10}}
      else{tg=A2.nearest(P.x,P.y,600,used);if(tg)used.add(tg);else tg=A2.nearest(P.x,P.y,600);tx=tg?tg.x:P.x+fw*(90+25*i);ty=tg?tg.y:P.y+(i-1)*14}
      const d={x:P.x,y:P.y,x0:P.x,y0:P.y,tx,ty,tg,t0:time,tr:t0+ram,tb:t0+boom,lv:l,ph:i*1.3,i,last:H.r13&&i===n-1};if(H.r13&&tg){d.ox=tx-tg.x;d.oy=ty-tg.y}H.dolls.push(d)})}
  try{sfx('cast','sword')}catch(_){}return true}
function dollTick(d){const u=Math.min(1,(time-d.t0)/Math.max(.05,d.tr-d.t0));if(alive(d.tg)){d.tx=d.tg.x+(d.ox||0);d.ty=d.tg.y+(d.oy||0)}d.x=d.x0+(d.tx-d.x0)*u;d.y=d.y0+(d.ty-d.y0)*u;
  const v=V();if(!d.rammed&&time>=d.tr){d.rammed=1;const e=alive(d.tg)&&Math.hypot(d.tg.x-d.x,d.tg.y-d.y)<=30+(d.tg.sz||16)?d.tg:A2.nearest(d.x,d.y,30+16);const pct=((H.r13&&d.lv>=5)?v.dollRam5:v.dollRam)*curveA(d.lv)*A2.objMul();
    if(e)A.hitPct(e,pct,'doll');H.stats.dollRam++;log('ram',{i:d.i,hit:!!e,pct:+pct.toFixed(1)})}
  if(time>=d.tb&&H.r13){/* r13: blast ring = the drawn ring (x1.6, last doll x2.1); the LOCKED monster takes the full explosion, every OTHER monster inside the ring takes the splash (50 %, Lv5+ 80 %) */
    const XS=d.last?2.1:1.6,R=(60+300)*XS*FXR(),pct=((d.lv>=5)?v.dollBoom5:v.dollBoom)*curveA(d.lv)*A2.objMul(),sp=pct*v.dollSplash,tg=inR(d.x,d.y,R);let n=0;
    tg.forEach(e=>{const full=(e===d.tg);A.hitPct(e,full?pct:sp,'doll');n++;if(d.lv>=10&&e.hp>0)A.stun(e,C2.dolls.stun)});
    H.stats.dollBoom++;log('boom',{i:d.i,n,pct:+pct.toFixed(1),splash:+sp.toFixed(1),R:Math.round(R),last:!!d.last});A2.fx({k:'boom',x:d.x,y:d.y,r:R});try{window.HAMART&&HAMART.addBoom(d.x,d.y)}catch(_){}spawn('dollBoom',d.x,d.y,{last:d.last?1:0});spawn('steam',d.x,d.y,{h:20,s:d.last?1.2:.9});H.dolls.splice(H.dolls.indexOf(d),1);return}
  if(time>=d.tb){const R=v.dollR*A2.rngMul(),pct=v.dollBoom*curveA(d.lv)*A2.objMul(),tg=inR(d.x,d.y,R);tg.forEach(e=>{A.hitPct(e,pct,'doll');if(d.lv>=10&&e.hp>0)A.stun(e,C2.dolls.stun)});
    H.stats.dollBoom++;log('boom',{i:d.i,n:tg.length,pct:+pct.toFixed(1)});A2.fx({k:'boom',x:d.x,y:d.y,r:R});try{window.HAMART&&HAMART.addBoom(d.x,d.y)}catch(_){}spawn('steam',d.x,d.y,{h:20,s:.7});H.dolls.splice(H.dolls.indexOf(d),1)}}
/* ---------------- 4 Coil Trap: trigger = burst + 4 zaps + closing thunder ---------------- */
function trapStart(){const l=lv('hm_trap'),Tc=C2.trap,mp=A.mpOf(Tc.mp,l);if(!A.canCast('hmTrap',Tc.cd,mp,'กับดักขดลวด'))return false;A.pay('hmTrap',Tc.cd,mp,'trap');
  const q=A2.placePos(),o=A2.addObj('trap',q.x,q.y,l,Tc.life,Tc.hp);o.hm2=1;o.armAt=time+18*FT;o.seq=null;A2.placeCd('hmTrap');H.stats.casts.trap=(H.stats.casts.trap|0)+1;try{sfx('cast','staff')}catch(_){}return true}
function trapTick(o){const v=V(),l=lv('hm_trap');o.lv=l;const m=A2.objMul()*curveA(l),rm=A2.rngMul();
  if(!o.seq&&time>=o.armAt){const tg=A2.nearest(o.x,o.y,v.trapTrig*rm+10);if(tg){o.seq={t0:time,i:0};o.armAt=time+C2.trap.rearm;o.actUntil=time+.6;H.stats.trapSeq++}}
  const s=o.seq;if(!s)return;const OFS=[0,3,6,9,12,15];
  while(s.i<6&&time>=s.t0+OFS[s.i]*FT){const i=s.i++,kind=i===0?'burst':i===5?'thunder':'zap',R=(H.r13?(kind==='thunder'?1350*FXR():[760,760,860,760,920][i]*FXR()):(kind==='thunder'?v.trapThR:v.trapR))*rm,pct=(kind==='burst'?v.trapBurst:kind==='thunder'?v.trapThunder:v.trapZap)*m,tg=inR(o.x,o.y,R);
    tg.forEach(e=>{A.hitPct(e,pct,'trap');if(kind==='burst'&&e.hp>0)A2.root(e,C2.trap.root)});H.stats.trapHits++;log('trap',{kind,i,n:tg.length,pct:+pct.toFixed(1),R});
    if(H.r13){if(kind==='thunder'){spawn('thunder',o.x,o.y,{R:1350});spawn('thump',o.x,o.y,{R:1400});spawn('steam',o.x,o.y,{h:60,s:2.6})}else{spawn('zap',o.x,o.y,{R:[760,760,860,760,920][i]||760,big:i===0?1:0});if(i===0)spawn('thump',o.x,o.y,{R:1000})}}else if(kind==='thunder')spawn('thunder',o.x,o.y,{R:1000});else spawn('zap',o.x,o.y,{R:[560,560,640,560,680][i]||560,big:i===0?1:0})}
  if(s.i>=6)o.seq=null}
/* ---------------- wiring ---------------- */
Object.assign(S.start,{turret:turretStart,dolls:dollsStart,trap:trapStart});
function tick(){try{
  for(let i=T.length-1;i>=0;i--){if(time>=T[i].t){const f=T[i].fn;T.splice(i,1);try{f()}catch(e){ERR('timed',e)}}}
  smashWatch();r13Tick();
  const nT=S.objs.filter(o=>o.type==='turret').length;
  /* r303: a turret replaced by a new cast (cap) or otherwise vanished while still alive fades out as a ghost for 0.35 s instead of popping away */
  for(const o of H.tseen){if(S.objs.indexOf(o)<0&&!o.gone&&o.hp>0&&time<o.until){H.ghosts.push({o,t0:time});H.stats.ghosts=(H.stats.ghosts|0)+1}}
  H.tseen=S.objs.filter(o=>o.hm2&&o.type==='turret');
  for(const o of S.objs.slice()){if(!o.hm2||o.hp<=0||time>=o.until)continue;if(o.type==='turret')turretTick(o,nT);else trapTick(o)}
  for(const d of H.dolls.slice())dollTick(d);
  if(P.dead||!A.held()){H.dolls.length=0}}catch(e){ERR('tick',e)}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick();return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
const fxDraw=(c,layer)=>{const t0=performance.now(),r=FXR(),of=c.fillRect;c.save();c.scale(r,r);
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{FX.draw(c,time,layer)}catch(e){ERR('hkfx '+layer,e)}finally{c.fillRect=of;c.restore()}const ms=performance.now()-t0;H.stats.fxMs+=ms;if(ms>H.stats.fxMax)H.stats.fxMax=ms};
function bar(x,y,w,k,col){ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-w/2-1,y-1,w+2,5);ctx.fillStyle=col;ctx.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,k)),3)}
function drawTurret(o){const r=heroR(),hs=T8.scale*r,k=T8.order[((Math.round(o.cd)%8)+8)%8],im=IMG[k],AR=window.HAMART&&HAMART.on&&HAMART.IMG.turret_base&&HAMART.IMG.turret_base.complete,py=o.y-(AR?HAMART.topH():150*r);
  ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(o.x,o.y+2,26,9,0,0,6.283);ctx.fill();
  /* base = the existing code-drawn turret base, scaled to carry the drawn head */
  if(!(AR&&HAMART.base(ctx,o))){ctx.fillStyle='#6b4a22';ctx.strokeStyle='#2c1c0a';ctx.lineWidth=1.5;ctx.fillRect(o.x-15,o.y-(o.y-py)+2,30,(o.y-py)-1);ctx.strokeRect(o.x-15,o.y-(o.y-py)+2,30,(o.y-py)-1)}
  if(im&&im.complete&&im.naturalWidth){ctx.translate(o.x,py);ctx.scale(hs,hs);ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-T8.pivot[0],-T8.pivot[1])}ctx.restore();
  if(time<o.fast){ctx.save();ctx.strokeStyle='#ffd27a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(o.x,py,18+2*Math.sin(time*20),0,6.283);ctx.stroke();ctx.restore()}
  const left=(o.until-time)/Math.max(.1,o.until-o.born);bar(o.x,py-36,30,o.hp/o.maxHp,'#7be08a');bar(o.x,py-31,30,left,'#ffd27a');
  ctx.save();ctx.fillStyle='#ffe9a8';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('●'.repeat(Math.max(0,o.budget))+(o.burst?'◐':''),o.x,py-40);ctx.restore()}
function drawTrap(o){const act=!!o.seq,armed=time>=o.armAt&&!act,FV=H.r13?Math.round(1030*FXR()):130,ART=window.HAMART&&HAMART.on&&HAMART.trap(ctx,o,[0,3,6,9,12,15],FT);ctx.save();ctx.strokeStyle=act?'rgba(150,220,255,.9)':armed?'rgba(200,170,90,.9)':'rgba(120,110,90,.6)';ctx.lineWidth=2;
  if(!ART)for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(o.x,o.y-i*3,14-i*3,6-i,0,0,6.283);ctx.stroke()}
  ctx.setLineDash([5,6]);ctx.strokeStyle=act?'rgba(150,220,255,.55)':'rgba(255,230,160,.25)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(o.x,o.y,FV,FV*.55,0,0,6.283);ctx.stroke();ctx.setLineDash([]);
  const left=(o.until-time)/Math.max(.1,o.until-o.born);bar(o.x,o.y-22,26,o.hp/o.maxHp,'#7be08a');bar(o.x,o.y-17,26,left,'#ffd27a');ctx.restore()}
function drawDoll(d){if(window.HAMART&&HAMART.on&&HAMART.doll(ctx,d,time))return;const bob=Math.abs(Math.sin(time*14+d.ph))*4;ctx.save();ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(d.x,d.y+1,8,3,0,0,6.283);ctx.fill();ctx.translate(d.x,d.y-9-bob);
  ctx.fillStyle='#c98b3a';ctx.strokeStyle='#3a2208';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-4,-2,2.5,2.5);ctx.fillRect(1.5,-2,2.5,2.5);ctx.restore()}
try{const _b=drawBeacons;drawBeacons=function(){const r0=_b.apply(this,arguments);try{fxDraw(ctx,'back');for(const o of S.objs){if(!o.hm2)continue;if(o.type==='turret')drawTurret(o);else drawTrap(o)}for(const d of H.dolls)drawDoll(d);if(H.r13)for(let i=H.shots13.length-1;i>=0;i--){const s=H.shots13[i],a=time-s.t;if(a>.2){H.shots13.splice(i,1);continue}const u=a/.2,w=(s.big?9:5)*(1-u*.6);ctx.save();ctx.globalAlpha=1-u;ctx.lineCap='round';ctx.strokeStyle='#ffb040';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x1,s.y1);ctx.stroke();ctx.strokeStyle='#fff6d8';ctx.lineWidth=w*.4;ctx.stroke();const ir=(s.big?26:16)*(.3+.7*u);ctx.strokeStyle='rgba(255,200,90,'+(1-u)+')';ctx.lineWidth=3*(1-u)+1;ctx.beginPath();ctx.ellipse(s.x1,s.y1+6,ir,ir*.35,0,0,6.283);ctx.stroke();ctx.restore()}
    for(const g of H.ghosts.slice()){const u=(time-g.t0)/.35;if(u>=1){H.ghosts.splice(H.ghosts.indexOf(g),1);continue}ctx.save();ctx.globalAlpha=1-u;drawTurret(g.o);ctx.restore()}if(window.HAMART&&HAMART.on)HAMART.drawBooms(ctx)}catch(e){ERR('draw back',e)}return r0}}catch(e){ERR('hook back',e)}
try{const _t=drawTexts;drawTexts=function(){const r0=_t.apply(this,arguments);try{fxDraw(ctx,'front')}catch(e){ERR('draw front',e)}return r0}}catch(e){ERR('hook front',e)}
console.info('[HAMSK2] r293 ready, Balance placeholders '+(H.bal?'on':'off'));
})();

