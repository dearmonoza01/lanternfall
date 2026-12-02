
/* ---- r297: scysk2-r297 = r295 + x1.3 (DeaRz decision card 16:16 UTC 'ขยาย 1.3 เท่า'): Motion's wide skfx.js (loaded as window.SKFX_SCYW), the per-hit scythe waves drawn x1.3 (FXW 3.5 -> 4.55),
   every hit area x1.3 (radius, reach, lane half-width, centre offsets); the slam / storm vortex / giant crescent areas now also include the effect's own draw scale (1.7 / 1.6 / 1.5,
   left out in r295 by mistake). ?wide13=off = r295 sizes and look. ---- */
/* ---- r295: scysk2-r295 = r290c + the hit rule (realHit below, window.HITREAL, ?hitreal=off = r290c hits). ---- */
/* ---- scysk2-r290c (TEST r290c, 1 Dec 2026): r290b + the new scythe skills go through the easy-play rule CDEASY196 (DeaRz 23 Nov: attack cd x0.5 min 3 s, damage x0.75, MP x0.6; ?cdeasy=off = base) like every other skill line:
   the real cooldown gate = the rule-converted P.cds value (r290b gated on the base cooldown, only the shown number was converted); Death Moon uses the listed ids (scy_dm) so its MP, cooldown and damage get the rule too;
   the ?scybal=off hit path carries the listed skill id as well.
   ---- r290b: scysk2-r290b (TEST r290b, 1 Dec 2026): r290 + Balance PROPOSAL numbers as PLACEHOLDERS (NOT approved by DeaRz), ?scybal=off = the r290 numbers.
   r290b with Balance on: per-hit % from the proposal table (Lv1-10), hits go through the scythe module's own hit() (dark element, damage buffs, lifesteal with the per-cast cap 4% max HP),
   Soul Reap bleed Lv5+ (module bleed ticks), Storm pull 30 px per hit (elites 50%, bosses none), Flying pull to the storm centre 450 px/s (elites 50%, bosses none) + Lv5+ slow 20% (module slow),
   Death Moon max 8 targets, no bounce / graze, Lv10 moon mark on the first target (game's moon-mark damage hook).
   ---- r290: scysk2-r290 (TEST r290, 1 Dec 2026): scythe ATTACK skills 1-4 = Motion's BDO-style combo r4 (DeaRz passed 1 Dec 09:04-09:05 UTC "Okผ่าน" / "ผ่านหมด ส่งเลย").
   Files (motion/scythe_skills_bdo_r1, handoff r4): scyskills.js (motion data D[1..4], PUPPET.WEAPON_KF scysk_c1..4 chain + scysk_s1..4 solo), skfx.js (SKFX skill effects),
   the per-hit waves are the game's SCYFX (same as the basic combo). Names, icons, keys, slots, levels, unlocks stay. Night Harvest is not touched.
   1 Soul Reap (เกี่ยววิญญาณ) / 2 Scythe Storm (พายุเคียว) / 3 Flying Scythe (เคียวบิน) / 4 Death Moon (จันทร์มรณะ) start the new motion instead of the old skill.
   * timing: frames of 30 ms from the handoff; hits on the handoff hit frames; effects on the vfx frames; screen shake = the game's shake() at the effects that shake in the demo.
   * chain: a skill pressed after the running one reached its 'cut' frame starts at once from READY (chain clip); otherwise 'busy'.
   * travel: the lunge track moves the hero for real (world px = rig units x hero scale), stopped by walls; the hop is drawn only.
   * damage (Balance has decided nothing): the CURRENT per-target total of each skill at the skill's level, split evenly over the new hits (see S2.tab());
     hit area per hit = the drawn wave of that hit (same radii x 0.745 as the basic combo), 'none' hits = front half only; max targets = the skill's current max.
     Not carried over (not in the handoff, waiting for Balance): Soul Reap bleed (Lv5+), Storm pull / walking, Flying pull / slow, Death Moon ricochet / graze / mark / lifesteal.
   * MP / cooldown: the current values (Soul Reap 18 / 7 s, Storm 26 / 12 s, Flying 20 / 9 s, Death Moon 24 / 10 s with CDR), MP spent and cooldown started at the press.
   ?scysk2=off = the current scythe skills. Debug: window.SCYSK2 ---- */
(function(){'use strict';
const Q=String(location.search),SV=window.__SCYSK2_SAVE||{};
const K2={def:window.comboDef,pose:window.comboPose,D:window.SCY_SKILLS};
for(const k of ['COMBO','COMBO_SOLO','SCY_SKILLS','comboDef','comboPose','comboQ','comboTotal'])window[k]=SV[k];   /* the basic combo gets its own data back */
const S2=window.SCYSK2={ver:'scysk2-r297',w13:!/[?&]wide13=off\b/.test(Q),on:!/[?&]scysk2=off\b/.test(Q),err:null,A:null,clips:K2,cd:{},fxLive:false,lastEnd:-99,
  stats:{bleeds:0,pulls:0,fpulls:0,marks:0,balHits:0,casts:[0,0,0,0,0],refused:{},hits:0,dmg:0,hitLog:[],waves:0,vfx:0,shakes:[],draws:0,drawMs:0,maxMs:0,fxMs:0,fxMax:0,blocked:0,chains:0,frames:[]},
  cfg:{FT:.03,WORLD:.745,VW:2,R:{none:190,twirl:128,spin:160,slam:236,ring:293,arc:200,thrust:200},SHAKE:{slamBig:12,megaCrescent:14,riseSlash:7,vortex:5},SHK:.45,DEMO_SC:.55}};
if(!K2.def||!K2.pose||!K2.D){S2.on=false;S2.err='scyskills missing';return}
if(!S2.on)return;
const ERR=(w,e)=>{S2.err=w+': '+((e&&e.message)||e);try{console.error('[SCYSK2]',w,e)}catch(_){}};
const PU=()=>window.PUPPET,held=()=>!!(typeof P!=='undefined'&&P&&P.weapon&&P.weapon.t==='scythe');
const playing=()=>G.state==='play'&&!P.dead&&!G.win&&!G.edit;
const SKFXo=()=>(S2.w13&&window.SKFX_SCYW)||window.SKFX;const SCYM=window.SCY,DMM=window.__SCY&&__SCY.dm;
if(!SCYM||!SCYM.TAB){S2.on=false;S2.err='SCY missing';return}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lvOf=k=>{try{const u=window.__SKUP;const v=u&&u.lv?(u.lv(k)|0):0;return clamp(v||1,1,5)}catch(_){return 1}};
const T=SCYM.TAB,DT=DMM&&DMM.tbl;
const dmCd=()=>{try{return DT.cd*(1-clamp(B('cdr'),0,.7))}catch(_){return DT?DT.cd:10}};
/* the four skills: current numbers (per-target total % of a basic hit at skill level L) */
const SK={
  1:{id:'soulreap',k:'scy_soulreap',mp:L=>T.soulreap.mp(L),cd:()=>T.soulreap.cd,tot:L=>T.soulreap.direct(L),maxT:()=>T.soulreap.max},
  2:{id:'storm',k:'scy_storm',mp:L=>T.storm.mp(L),cd:()=>T.storm.cd,tot:L=>T.storm.n(L)*T.storm.pct(L),maxT:()=>T.storm.max},
  3:{id:'flying',k:'scy_flying',mp:L=>T.flying.mp(L),cd:()=>T.flying.cd,tot:L=>T.flying.slash(L)+T.flying.ticks(L)*T.flying.tick(L),maxT:()=>T.flying.max},
  4:{id:'dm',k:'scy_dm',mp:()=>DT?DT.mp:24,cd:dmCd,tot:L=>DT?DT.first[L-1]:150,maxT:()=>6}};
const BYID={soulreap:1,storm:2,flying:3};
/* r290b Balance proposal (PLACEHOLDER, not approved): per-hit % of a basic hit, skill Lv1..10 */
const SI=SCYM._int||null;S2.bal=!/[?&]scybal=off\b/.test(Q)&&!!SI;
const PH={1:[28.0,32.0,36.0,40.0,32.7,36.0,39.7,43.2,47.0,47.8],2:[33.2,38.0,42.8,47.5,54.6,59.4,64.6,70.2,76.5,84.5],3:[39.2,44.8,50.4,56.0,64.4,70.0,76.2,82.8,90.2,99.6],4:[42.0,48.0,54.0,60.0,69.0,75.0,81.8,89.0,96.6,107.0]};S2.PH=PH;
const isBoss=e=>!!(e&&e.m&&e.m.boss),isElite=e=>!!(e&&((e.m&&e.m.elite)||e.eliteX));
S2.tab=()=>{const o={};for(const n in SK){const s=SK[n],h=K2.D[n].hits.length,r=[];for(let L=1;L<=5;L++)r.push({L,total:+s.tot(L).toFixed(1),perHit:+(s.tot(L)/h).toFixed(1)});o[s.id]={hits:h,mp:s.mp(1),cd:+s.cd().toFixed(2),maxT:s.maxT(),lv:r}}return o};
/* ---------------- clip clock (frames of 30 ms) ---------------- */
const F0of=A=>A.mode==='solo'?-3:(A.n===1?-3:0);
const defOf=A=>K2.def(A.n,A.mode);
const frameAt=(A,t)=>F0of(A)+(t-A.T0)/S2.cfg.FT;
function poseAt(A,t){const d=defOf(A),f=Math.min(frameAt(A,t),d.F1),q=clamp((f-d.F0)/(d.F1-d.F0),0,1);return K2.pose(A.n,q,A.mode)}
function heroSc(){if(S2.sc)return S2.sc;try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)}catch(_){return .11}}
/* ---------------- cast ---------------- */
let origLocked=SCYM.locked.bind(SCYM);
function busyWhy(){if(S2.A){const d=K2.D[S2.A.n],f=frameAt(S2.A,time);if(f<d.cut)return 'busy'}
  try{if(origLocked())return 'busy'}catch(_){}try{if(DMM&&DMM.fx)return 'busy'}catch(_){}
  try{if((P.stunT||0)>0||P.dash)return 'busy';if(typeof stunned==='function'&&stunned())return 'busy'}catch(_){}return ''}
const EZ=()=>{const R=window.CDEASY196;return R&&R.on&&typeof R.conv==='function'?R:null};S2.ez=()=>!!EZ();
function cdLeft(n){const s=SK[n];if(n===4)return (P.cds&&P.cds.scyDM)||0;return Math.max(0,(P.cds&&+P.cds['scy_'+s.id])||0)}
function start(n,L){const s=SK[n],why=busyWhy();if(why){S2.stats.refused[why]=(S2.stats.refused[why]||0)+1;return why}
  if(cdLeft(n)>0)return 'cd';const mp=s.mp(L);if(P.mp<mp)return 'mp';
  P.cds=P.cds||{};const ez=EZ();if(n===4){/* scyDM is not in the rule's list: convert MP and cooldown here (as scy_dm) */P.mp-=ez?mp*.6:mp;P.cds.scyDM=ez?ez.conv('scy_dm',s.cd()):s.cd()}else{P.mp-=mp;/* the rule converts this cooldown on write (and refunds 40 % of the MP drop) */P.cds['scy_'+s.id]=s.cd();S2.cd[s.id]=time+((+P.cds['scy_'+s.id])||0)}S2.stats.lastCd=+(cdLeft(n)).toFixed(2);
  const prev=S2.A,chain=!!prev;
  /* face the aim / nearest monster (same rule as the basic combo) */
  try{const tg=typeof aimPoint==='function'?aimPoint(400):null;if(tg&&isFinite(tg.x)&&(tg.x!==P.x||tg.y!==P.y))P.face=Math.atan2(tg.y-P.y,tg.x-P.x);else{let b=null,bd=360;for(const e of enemies){if(e.dead||!(e.hp>0))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}if(b)P.face=Math.atan2(b.y-P.y,b.x-P.x)}}catch(_){}
  const A={n,L,mode:chain?'chain':'solo',T0:time,hit:0,face:P.face,id:(S2._id=(S2._id||0)+1),lun:null,tot:s.tot(L),per:(S2.bal?PH[n][clamp(L,1,10)-1]:s.tot(L)/K2.D[n].hits.length),maxT:(S2.bal&&n===4?8:s.maxT()),zone:G.zone};
  S2.A=A;S2.stats.casts[n]++;if(chain)S2.stats.chains++;
  try{if(window.SCY3){SCY3.A=null;SCY3.fxLive=false}}catch(_){}
  try{G.basicT=time;P.lastAtk=time}catch(_){}
  try{if(window.__WSK&&__WSK.log)__WSK.log.push({k:s.k,L,t:time,r290:1})}catch(_){}
  try{sfx('swing','scythe')}catch(_){}
  return ''}
S2.cast=(n,L)=>start(n,L||lvOf(SK[n].k));
/* SCYG.cast -> SCY.cast(id,L,opt): the 3 old attack skills start the new motion; buffs stay old */
{const oc=SCYM.cast.bind(SCYM);SCYM.cast=function(id,L,opt){if(S2.on&&BYID[id]&&held()){const r=start(BYID[id],L);return r}return oc(id,L,opt)}}
{const ol=SCYM.cdLeft.bind(SCYM);SCYM.cdLeft=function(id){const b=ol(id);if(S2.on&&BYID[id])return Math.max(b,Math.max(0,(P.cds&&+P.cds['scy_'+id])||0));return b}}
{const orc=SCYM.resetCd&&SCYM.resetCd.bind(SCYM);if(orc)SCYM.resetCd=function(){S2.cd={};return orc.apply(null,arguments)}}
SCYM.locked=function(){return origLocked()||!!(S2.A)};
/* Death Moon: the skill-bar entry calls DM.begin(); DM.cast({force}) is the GM / test path */
if(DMM){const ob=DMM.begin,oc=DMM.cast;
  DMM.begin=function(){if(!S2.on||!held())return ob.apply(this,arguments);const why=DMM.ready(false);if(why){try{textAt(P.x,P.y-62,'จันทร์มรณะ: '+why,'#d8c9ff',13)}catch(_){}return false}return start(4,lvOf('scy_dm'))===''};
  DMM.cast=function(o){if(!S2.on||!held())return oc.apply(this,arguments);o=o||{};if(!o.force){const why=DMM.ready(false);if(why)return false}return start(4,o.lv?clamp(o.lv|0,1,5):lvOf('scy_dm'))===''}}
/* no basic attack while a skill plays */
try{const _b=basicAttack;basicAttack=function(){if(S2.A&&held()){S2.stats.blocked++;return}return _b.apply(this,arguments)}}catch(e){ERR('hook basic',e)}
/* ---------------- damage ---------------- */
function hitFn(e,pct,tag){const hp0=e.hp,vx0=e.vx,vy0=e.vy;
  try{const Ap=C182.api,wd=(Ap.D().weapons.scythe||Ap.D().weapons.sword),basic=wd.actionCoef*wd.weights.reduce((a,b)=>a+b,0);
    let ea=1;try{const X=typeof mobInfo==='function'?mobInfo(e):{};if(X.race==='undead'||X.ele==='undead')ea=.25;else if(X.ele==='holy'||e.elem==='Light')ea=1.5}catch(_){}
    const id='scy_'+tag,d={id,mode:'native',coefTotal:basic*pct/100*ea,flatTotal:0,weights:[1],schedule:[0],maxTargets:1,targeting:'around',element:'Neutral'};
    const c=Ap.ctxFor('skill',id,d,{dt:'phys',lvScale:1,m0:1,reach:9999,cdId:'scyX'});
    hitEnemy(e,1,{dt:'phys',ctx:c,pl:(typeof THEMES!=='undefined'&&THEMES.void)||undefined,kb:0,knk:1})}catch(er){ERR('hit',er)}
  try{if(vx0!=null&&(e.vx!==vx0||e.vy!==vy0)){e.vx=vx0;e.vy=vy0}}catch(_){}
  const d=Math.max(0,hp0-Math.max(0,e.hp));S2.stats.hits++;S2.stats.dmg+=d;return d}
function targets(type,fw,maxT){const R=(S2.cfg.R[type]||190)*S2.cfg.WORLD,out=[];
  for(const e of enemies){if(e.dead||!(e.hp>0))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy*S2.cfg.VW);if(d>R+(e.sz||0)*.5)continue;if(type==='none'&&dx*fw<-10)continue;out.push({e,d})}
  out.sort((a,b)=>a.d-b.d);return out.slice(0,maxT)}
/* ---------------- r295 hit rule (DeaRz 1 Dec 14:50): a hit counts only where the blade / effect really is at that moment ----------------
   none = the blade's reach along the facing over the last 2 frames (+20 px), 45 px deep; spin / twirl = circle of the blade's reach around the hero (+20 px);
   slam = the drawn slam (slamBig, r 330 x 1.2 at 130 ahead); ring (Flying Scythe storm) = the drawn vortex (r 360 x 1.2 at 130 ahead);
   arc = the travelling wave: each monster in front is hit when the wave front reaches it (Death Moon: the giant crescent spawned at f23; else the per-hit wave). ?hitreal=off = r290c areas. */
function realHit(A,k,h,type,fw,HR){const g=S2.geo||{dx:0,dy:0,sc:.11},sc=g.sc,Wd=S2.w13?1.3:1,r=sc/S2.cfg.DEMO_SC*Wd,X=P.x,Y=P.y,ang=fw>0?0:Math.PI,PAD=20*Wd,SC=S2.w13?{slam:1.7,ring:1.6,moon:1.5}:{slam:1,ring:1,moon:1},lab='scythe S'+A.n+' f'+h+' '+type;
  const blades=()=>{let lo=1e9,hi=-1e9;for(const dt of [0,.03,.06]){const p=poseAt(A,Math.max(A.T0,time-dt));p.lunge=0;const b=window.comboBlade(X+g.dx,Y+g.dy,sc,g.fac!=null?g.fac:fw,p);for(const q of [b.tip,b.heel]){const u=(q[0]-X-g.dx)*fw;lo=Math.min(lo,u);hi=Math.max(hi,u)}}return {lo,hi}};
  let cand=[];
  if(type==='none'){const b=blades(),l0=Math.min(0,b.lo)-10,l1=b.hi*Wd+PAD,hw=45*Wd;cand=HR.live().filter(e=>HR.inLane(e,X,Y,ang,l0,l1,hw)).map(e=>({e,d:Math.abs(e.x-X),t:0}));HR.shape({k:'lane',x:X,y:Y,ang,l0,l1,hw,label:lab})}
  else if(type==='spin'||type==='twirl'){const b=blades(),R=Math.max(Math.abs(b.lo),Math.abs(b.hi),30)*Wd+PAD;cand=HR.live().filter(e=>HR.inC(e,X,Y,R)).map(e=>({e,d:HR.dC(e,X,Y),t:0}));HR.shape({k:'c',x:X,y:Y,r:R,vy:.5,label:lab})}
  else if(type==='slam'||type==='ring'){const sk=type==='slam'?SC.slam:SC.ring,cx=X+fw*130*r*sk,R=(type==='slam'?330:360)*r*1.2*sk;cand=HR.live().filter(e=>HR.inC(e,cx,Y,R)).map(e=>({e,d:HR.dC(e,cx,Y),t:0}));HR.shape({k:'c',x:cx,y:Y,r:R,vy:.5,label:lab})}
  else{let front,maxD,hw,age0=0;
    if(A.n===4){age0=Math.max(0,frameAt(A,time)-23)*S2.cfg.FT;front=a=>(60+1250*HR.eo(a/.8))*r*SC.moon;maxD=1310*r*SC.moon;hw=60*Wd}
    else{const b=blades();front=a=>Math.max(0,b.hi)*Wd+(380*HR.eo(a/.55)+43)*r;maxD=Math.max(0,b.hi)*Wd+423*r;hw=45*Wd}
    cand=HR.live().filter(e=>HR.inLane(e,X,Y,ang,0,maxD,hw)).map(e=>{const u=HR.uOf(e,X,Y,ang)-(e.sz||16)*.5,a=HR.arrive(front,u);return {e,d:u,t:a<0?0:Math.max(0,a-age0)}});
    HR.shape({k:'wave',x:X,y:Y,ang,front:a=>front(a+age0),max:maxD,hw,life:.6,label:lab})}
  cand.sort((a,b)=>a.d-b.d);cand=cand.slice(0,A.maxT);
  cand.forEach((o,j)=>{o.j=j;const go=()=>{if(!o.e||o.e.dead||!(o.e.hp>0))return;HR.shape({k:'hit',x:o.e.x,y:o.e.y});balHit(A,k,[o])};if(o.t>0.001)HR.after(o.t,go);else go()});
  const lg=S2.stats.hitLog;if(lg.length<200)lg.push({n:A.n,k,frame:h,type,t:+(time-A.T0).toFixed(3),frameNow:+frameAt(A,time).toFixed(2),targets:cand.length,delays:cand.map(o=>+o.t.toFixed(3)),pct:+A.per.toFixed(1),real:1})}function doHit(A,k){const d=K2.D[A.n],h=d.hits[k],type=(d.fx[h]||['arc'])[0],fw=Math.cos(A.face)>=0?1:-1;{const HR=window.HITREAL;if(HR&&HR.on){try{realHit(A,k,h,type,fw,HR);try{sfx('hit','scythe')}catch(_){}return}catch(e){ERR('realHit',e)}}}
  const tg=targets(type,fw,A.maxT);balHit(A,k,tg);
  const lg=S2.stats.hitLog;if(lg.length<200)lg.push({n:A.n,k,frame:h,type,t:+(time-A.T0).toFixed(3),frameNow:+frameAt(A,time).toFixed(2),targets:tg.length,pct:+A.per.toFixed(1)});
  try{sfx('hit','scythe')}catch(_){}}
function balHit(A,k,tg){if(!S2.bal){tg.forEach(o=>hitFn(o.e,A.per,SK[A.n].id+'_s2h'+k));return}
  const L=clamp(A.L,1,10),c=A.cast||(A.cast={id:SK[A.n].id,L,ls:0,fx:null,t:0});
  tg.forEach((o,i)=>{const e=o.e;const hp0=e.hp;try{SI.hit(e,A.per,c,{j:o.j!=null?o.j:i});S2.stats.balHits++;S2.stats.hits++;S2.stats.dmg+=Math.max(0,hp0-Math.max(0,e.hp))}catch(er){ERR('balhit',er)}
    if(A.n===1&&L>=5){A.bled=A.bled||new Set();if(!A.bled.has(e)&&!e.dead){A.bled.add(e);const T1=SI.TAB.soulreap;SI.ms(e).bleed={pct:T1.bleed(L),left:T1.bleedT(L),next:1,src:c};S2.stats.bleeds++}}
    if(A.n===2&&!e.dead){const res=isBoss(e)?0:isElite(e)?.5:1;if(res>0){const dx=P.x-e.x,dy=P.y-e.y,dl=Math.hypot(dx,dy)||1,m=Math.min(30*res,Math.max(0,dl-24));if(m>0&&!(typeof blocked==='function'&&blocked(e.x+dx/dl*m,e.y+dy/dl*m,(e.sz||16)*.5))){e.x+=dx/dl*m;e.y+=dy/dl*m}SI.ms(e).pulled=Math.max(SI.ms(e).pulled||0,.35);S2.stats.pulls++}}
    if(A.n===4&&L>=10&&!A.marked&&!e.dead){A.marked=1;e._dmMark=time+6;S2.stats.marks++}})}
/* r290b Flying Scythe: pull into the storm centre 450 px/s from the landing (frame 17) while the storm hits (to frame 31 + 6), Lv5+ slow 20% while pulled */
function flyPull(A,f){if(!S2.bal||A.n!==3)return;const t=time,dt=A.lt!=null?Math.min(.1,t-A.lt):0;A.lt=t;const T3=SI.TAB.flying,L=clamp(A.L,1,10);A.fp=A.fp||new Set();
  if(f>=17&&!A.fc){A.fc={x:P.x+Math.cos(A.face)*26,y:P.y+Math.sin(A.face)*26}}
  const on=A.fc&&f<37;
  if(on){const R=T3.R(L);for(const e of enemies){if(e.dead||!(e.hp>0))continue;const dx=A.fc.x-e.x,dy=A.fc.y-e.y,dl=Math.hypot(dx,dy);if(dl>R+(e.sz||0)*.5)continue;const res=isBoss(e)?0:isElite(e)?.5:1;const s=SI.ms(e);A.fp.add(e);s.pullSlow=L>=5?T3.slow(L):0;s.pulled=Math.max(s.pulled||0,.2);if(res<=0||dl<10)continue;const m=Math.min(dl-8,T3.pullV*res*dt);const nx=e.x+dx/dl*m,ny=e.y+dy/dl*m;if(!(typeof blocked==='function'&&blocked(nx,ny,(e.sz||16)*.5))){e.x=nx;e.y=ny;S2.stats.fpulls++}}}
  else if(A.fp.size){for(const e of A.fp){try{SI.ms(e).pullSlow=0}catch(_){}}A.fp.clear()}}
/* ---------------- per frame: hits, travel, end / hand-over ---------------- */
function tick(){try{if(typeof P==='undefined'||!P)return;const A=S2.A;if(!A)return;
  if(P.dead||!held()||G.zone!==A.zone){try{if(A.fp)for(const e of A.fp)SI.ms(e).pullSlow=0}catch(_){}S2.A=null;S2.lastEnd=time;return}
  const t=time,d=K2.D[A.n];let f=frameAt(A,t);try{flyPull(A,f)}catch(e){ERR('flyPull',e)}
  for(let k=A.hit;k<d.hits.length;k++){if(f>=d.hits[k]){doHit(A,k);A.hit=k+1}else break}
  /* travel: change of the lunge track since the last frame, along the facing, walls stop it */
  try{const p=poseAt(A,t),lun=p.lunge||0;if(A.lun!=null){const dl=-(lun-A.lun)*heroSc();if(Math.abs(dl)>.01){const ca=Math.cos(A.face),sa=Math.sin(A.face),n=Math.ceil(Math.abs(dl)/6);
      for(let i=0;i<n;i++){const nx=P.x+ca*dl/n,ny=P.y+sa*dl/n;if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8)){A.wall=(A.wall||0)+1;break}P.x=nx;P.y=ny}A.moved=(A.moved||0)+Math.abs(dl)}}A.lun=lun}catch(e){ERR('travel',e)}
  P.face=A.face;
  const dd=defOf(A);
  if(f>=dd.F1){if(A.mode==='chain'&&A.n<4){/* chain clip ends at READY: continue with the solo clip's recover from the same frame */A.mode='solo';A.T0=t-(f+3)*S2.cfg.FT;A.lun=null}
    else{try{if(A.fp)for(const e of A.fp)SI.ms(e).pullSlow=0}catch(_){}S2.A=null;S2.lastEnd=t}}}catch(e){ERR('tick',e)}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick();return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
const fxDraw=(c,t,layer)=>{const t0=performance.now();const of=c.fillRect;
  /* the moon's scene dim is a stage-space 18000 px rect: draw it over the whole screen instead */
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{SKFXo().draw(c,t,layer)}catch(e){ERR('skfx '+layer,e)}finally{c.fillRect=of}
  const ms=performance.now()-t0;S2.stats.fxMs+=ms;if(ms>S2.stats.fxMax)S2.stats.fxMax=ms};
let inDraw=false,last=null;
function hookPuppet(){const U=PU();if(!U||U._scysk2Hook)return;const _d=U.draw;if(typeof _d!=='function'||!window.drawCombo||!window.SCYFX||!window.SKFX)return;U._scysk2Hook=1;
  U.draw=function(c,x,y,sc,fac,pose){const A=S2.A;if(inDraw||!A||!held()||P.dead)return _d.apply(this,arguments);
    const t0=performance.now();inDraw=true;try{const t=time,p=poseAt(A,t),FX=window.SCYFX,face=fac>0?1:-1,r=sc/S2.cfg.DEMO_SC,rW=r*(S2.w13?1.3:1);S2.rW=rW;S2.sc=sc;S2.r=r;S2.geo={dx:x-P.x,dy:y-P.y,sc,fac};p.lunge=0;
      c.save();c.scale(r,r);fxDraw(c,t,'back');c.restore();c.save();c.scale(rW,rW);try{FX.draw(c,t,'back')}catch(e){ERR('fx back',e)}c.restore();
      const tp=window.drawCombo(c,x,y,sc,fac,p);
      try{if(last&&last.id===A.id&&t>last.t&&t-last.t<.1){for(let s=1;s<6;s++){const ts=last.t+(t-last.t)*s/6,ps=poseAt(A,ts);ps.lunge=0;const bs=window.comboBlade(x,y,sc,fac,ps);FX.blade(ts,[bs.tip[0]/rW,bs.tip[1]/rW],[bs.heel[0]/rW,bs.heel[1]/rW],true)}}FX.blade(t,[tp.tip[0]/rW,tp.tip[1]/rW],[tp.heel[0]/rW,tp.heel[1]/rW],true)}catch(e){ERR('blade',e)}
      const fNow=frameAt(A,t),d=K2.D[A.n];
      try{const lf=(last&&last.id===A.id)?last.f:-99;
        for(const v of d.vfx){if(v[0]>lf&&v[0]<=fNow+1e-6){const oo={X:tp.X/r,gy:y/r,fw:face};for(const kk in (v[2]||{}))oo[kk]=v[2][kk];SKFXo().spawn(v[1],t,oo);S2.stats.vfx++;
            const sh=S2.cfg.SHAKE[v[1]];if(sh){try{shake(sh*S2.cfg.SHK)}catch(_){}if(S2.stats.shakes.length<60)S2.stats.shakes.push({n:A.n,type:v[1],frame:v[0],t:+(t-A.T0).toFixed(3),v:+(sh*S2.cfg.SHK).toFixed(1)})}}}
        for(const h of d.hits){if(h>lf&&h<=fNow+1e-6){const s=d.fx[h]||['arc',0];if(s[0]!=='none'){FX.spawn(s[0],t,{x:tp.tip[0]/rW,y:tp.tip[1]/rW,X:tp.X/rW,gy:y/rW,fw:face,spin:face,a0:face>0?-.5:Math.PI+.5,tilt:s[1]||0,seed:h+A.id*7});S2.stats.waves++}}}}catch(e){ERR('spawn',e)}
      last={id:A.id,t,f:fNow};S2.fxLive=true;return tp}
    finally{inDraw=false;const ms=performance.now()-t0;S2.stats.drawMs+=ms;S2.stats.draws++;if(ms>S2.stats.maxMs)S2.stats.maxMs=ms}};}
setInterval(()=>{try{hookPuppet()}catch(e){ERR('hookPuppet',e)}},300);
/* front layer after the entities; clear the effects 1.5 s after the last skill */
try{const _t=drawTexts;drawTexts=function(){const r=_t.apply(this,arguments);try{if(S2.fxLive&&window.SKFX&&window.SCYFX){const rr=S2.r||1,rw=S2.rW||rr;ctx.save();ctx.scale(rw,rw);
      const s3=window.SCY3;if(!(s3&&(s3.A||s3.fxLive)))try{SCYFX.draw(ctx,time,'front')}catch(e){ERR('fx front',e)}
      ctx.restore();ctx.save();ctx.scale(rr,rr);fxDraw(ctx,time,'front');ctx.restore();
      if(!S2.A&&time-S2.lastEnd>1.5){try{SKFXo().clear()}catch(_){}if(!(s3&&(s3.A||s3.fxLive)))try{SCYFX.clear()}catch(_){}S2.fxLive=false}}}catch(e){ERR('front',e)}return r}}catch(e){ERR('hook texts',e)}
/* frame time sampler while a skill plays */
{let lt=0;const loop=()=>{const n=performance.now();if(S2.A&&lt){const fr=S2.stats.frames;fr.push(+(n-lt).toFixed(1));if(fr.length>600)fr.shift()}lt=n;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
console.info('[SCYSK2] r290c ready, Balance placeholders '+(S2.bal?'on':'off'));
})();

