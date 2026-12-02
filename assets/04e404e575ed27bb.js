
/* ---- r297: fistsk2-r297 = r295 + x1.3 (DeaRz 16:16 UTC 'ขยาย 1.3 เท่า'; Motion's wide fkfx.js loaded as window.SKFX_FISTW; every hit area x1.3; ?wide13=off = r295)
   + the new 14-hit skill 2 หมัดทะลวง (Motion r5, DeaRz 16:45 UTC 'Okผ่าน'; data from fistskills r5 loaded as window.__FIST5; ?fist2new=off = the 2-hit skill 2 of r295).
   Skill 2 numbers: Balance proposal (?fistbal on): dash 4 x 12, jabs 5 x 12, uppercut 3 x 15, ground punch 60, aftershock 46 = 259 % at Lv4 (curve A); ?fistbal=off = the old total 259 % / 14.
   Dash hits 1 monster (Lv5+: 2), the rest everything in the drawn areas; Lv10 knock-into stun on the last uppercut hit (with ?fistbal). MP 22 / cd 9 s unchanged. ---- */
/* ---- r295: fistsk2-r295 = r291b + the hit rule (realTargets below, window.HITREAL, ?hitreal=off = r291b hits). ---- */
/* ---- fistsk2-r291b (TEST r291b, 1 Dec 2026): r291 + Balance PROPOSAL (unapproved, behind ?fistbal): Piercing Fist Lv10 uppercut (hit 2) knocks the target back 120 px;
   any other monster it touches on the way is stunned 1.0 s (bosses immune), no extra damage, once per monster per cast.
   ---- r291: fistsk2-r291 (TEST r291, 1 Dec 2026): KNUCKLE attack skills 1-4 = Motion's chainable fist combo r3 (DeaRz passed 1 Dec 10:01 / 10:29 UTC "ok ผ่าน" / "ผ่านหมด ส่งเลย").
   Files (motion fist_skills_combo_r1, handoff r3): fistskills.js (motion data D[1..4], PUPPET.WEAPON_KF fstsk_c1..4 / fstsk_s1..4), fkfx.js (gold chi SKFX; loaded into its own
   name here, the scythe skills keep window.SKFX). 1 Fist Storm (replaces the Storm Fists motion r9) / 2 Piercing Fist / 3 Charge Fist / 4 Ground Pound.
   Names, icons, rows, unlocks, buttons stay. 64 Fists, buffs, passives untouched. ?fistsk2=off = the current fist skills (Storm Fists r9, the other three "in development").
   * timing: frames of 30 ms, hits on the handoff hit frames (8 / 2 / 10 / 9), effects on the vfx frames, the game's shake() at the effects that shake in the demo.
   * chain: a skill pressed after the running one passed its 'cut' frame starts at once from READY; before = busy. Travel = the lunge track (rig units x hero scale), walls stop it; hero locked.
   * Charge Fist: press = charge (hero rooted, READY pose); release < 1 s = tap = one knuckle basic attack (no MP / cooldown); release >= 1 s = the 10-hit motion; >= 2 s = the 10-hit motion
     with the hold-2 numbers (8 melee hits + 2 chi-fist ticks as a 420 x 120 px line). Auto-release at 3 s.
   * NUMBERS = PLACEHOLDERS, NOT APPROVED: Balance per-hit PROPOSAL (Lv4 per hit x curve A) unless ?fistbal=off. Unit = % of one model punch (STORM.base(), Balance r13b).
     ?fistbal=off: Fist Storm = the game's current total (STORM PCT) / 8; the other three have NO numbers in the game (they were "in development"), so they use the same table.
   * easy-play rule (CDEASY196): knx_pierce / knx_charge / knx_ground are added to its list (spStorm is already there), cooldown converted on write and that converted value is the
     real gate, MP refund by the rule, damage x0.75 applied here (the rule's damage hook needs a skill context, which would change the knuckle damage unit). ?cdeasy=off = base.
   Debug: window.FISTSK2 ---- */
(function(){'use strict';
const Q=String(location.search),SV=window.__FISTSK2_SAVE||{};
const K2={def:window.comboDef,pose:window.comboPose,D:window.SCY_SKILLS,FX:window.SKFX};
for(const k of ['COMBO','COMBO_SOLO','SCY_SKILLS','comboDef','comboPose','comboQ','comboTotal','SKFX'])window[k]=SV[k];   /* scythe basic combo + scythe skill effects get their own back */
const F2=window.FISTSK2={ver:'fistsk2-r297',w13:!/[?&]wide13=off\b/.test(Q),new2:!/[?&]fist2new=off\b/.test(Q),on:!/[?&]fistsk2=off\b/.test(Q),bal:!/[?&]fistbal=off\b/.test(Q),err:null,A:null,charge:null,clips:K2,fxLive:false,lastEnd:-99,addedToRule:[],
  stats:{kinto:0,casts:[0,0,0,0,0],taps:0,refused:{},hits:0,dmg:0,hitLog:[],vfx:0,shakes:[],stuns:0,fissure:0,kb:0,dims:0,draws:0,drawMs:0,maxMs:0,fxMs:0,fxMax:0,blocked:0,chains:0,frames:[]},
  cfg:{FT:.03,SHAKE:{slamBig:14,megaCrescent:14,riseSlash:7,vortex:5,megaPunch:12,chiFist:8,quake:6,punchHit:3},SHK:.45,DEMO_SC:.55,REACH:85,TW:95,SP:119,LINE:150,MAXT:6,
    HOLD1:1,HOLD2:2,HOLDMAX:3}};
if(!K2.def||!K2.pose||!K2.D||!K2.FX){F2.on=false;F2.err='fist files missing';return}
const K5=window.__FIST5||null;if(F2.new2&&!K5)F2.new2=false;
if(F2.w13&&window.SKFX_FISTW)K2.FX=window.SKFX_FISTW;   /* r297: Motion's wide fkfx.js (all fist effects x1.3) */
const NEW2=n=>n===2&&F2.new2;const DD=n=>NEW2(n)?K5.D[2]:K2.D[n];const DEF=(n,m)=>NEW2(n)?K5.def(2,m):K2.def(n,m);const POS=(n,q,m)=>NEW2(n)?K5.pose(2,q,m):K2.pose(n,q,m);
if(!F2.on)return;
const ERR=(w,e)=>{F2.err=w+': '+((e&&e.message)||e);try{console.error('[FISTSK2]',w,e)}catch(_){}};
const PU=()=>window.PUPPET,held=()=>{try{return !!(P&&P.weapon&&P.weapon.t==='knuckle')}catch(_){return false}};
const playing=()=>G.state==='play'&&!P.dead&&!G.win&&!G.edit;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ST=()=>window.STORM;
const isBoss=e=>!!(e&&e.m&&e.m.boss),isElite=e=>!!(e&&((e.m&&e.m.elite)||e.eliteX));
const EZ=()=>{const R=window.CDEASY196;return R&&R.on&&typeof R.conv==='function'?R:null};
/* the three new ids go into the easy rule's list (spStorm is already in it) */
{const R=EZ();if(R&&R.T){for(const k of ['knx_pierce','knx_charge','knx_ground'])if(!R.T[k]){R.T[k]='a';F2.addedToRule.push(k)}}}
/* ---------------- numbers ---------------- */
const A10=[.70,.80,.90,1.00,1.15,1.25,1.36,1.48,1.61,1.78];
const per=(v4,L)=>Math.round(v4*A10[clamp(L|0,1,10)-1]*10+1e-6)/10;
const V4={1:28.375,2:129.5,3:28.0,h2:60.75,t2:121.5,4:23.4};
const SK={
  1:{k:'kn_storm',cd:'spStorm',mp:L=>{const s=ST();return s?s.cfg.MP[clamp(L,1,10)-1]:18},cdv:()=>{const s=ST();return s?s.cfg.CD:7},lv:()=>{const s=ST();return s?s.lv:1}},
  2:{k:'knx_pierce',cd:'knx_pierce',mp:()=>22,cdv:()=>9,lv:()=>1},
  3:{k:'knx_charge',cd:'knx_charge',mp:()=>24,cdv:()=>10,lv:()=>1},
  4:{k:'knx_ground',cd:'knx_ground',mp:()=>26,cdv:()=>12,lv:()=>1}};
function pctFor(A,k){const L=clamp(A.L,1,10);
  if(A.n===1)return F2.bal?per(V4[1],L):(()=>{const s=ST();return s?s.cfg.PCT[L-1]/8:per(V4[1],L)})();
  if(A.n===2){if(!F2.new2)return per(V4[2],L);   /* r297 new 14-hit skill 2: Balance proposal per hit (Lv4) or the old 2-hit total split over 14 */
    if(!F2.bal)return per(V4[2]*2/14,L);return per([12,12,12,12,12,12,12,12,12,15,15,15,60,46][k]||12,L)}
  if(A.n===3)return A.hold===2?(k<8?per(V4.h2,L):per(V4.t2,L)):per(V4[3],L);
  return per(V4[4],L)}
F2.table=()=>{const o={};for(let L=1;L<=10;L++)o['Lv'+L]={storm:F2.bal?per(V4[1],L):+(ST()?ST().cfg.PCT[L-1]/8:0).toFixed(1),pierce:per(V4[2],L),charge1:per(V4[3],L),charge2melee:per(V4.h2,L),charge2tick:per(V4.t2,L),ground:per(V4[4],L)};return o};
const base=()=>{try{return ST().base()}catch(_){return 3.234}};
/* ---------------- clip clock (frames of 30 ms) ---------------- */
const F0of=A=>A.mode==='solo'?-3:(A.n===1?-3:0);
const defOf=A=>DEF(A.n,A.mode);
const frameAt=(A,t)=>F0of(A)+(t-A.T0)/F2.cfg.FT;
function poseAt(A,t){const d=defOf(A),f=Math.min(frameAt(A,t),d.F1),q=clamp((f-d.F0)/(d.F1-d.F0),0,1);return POS(A.n,q,A.mode)}
function heroSc(){if(F2.sc)return F2.sc;try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)}catch(_){return .11}}
/* ---------------- cast ---------------- */
function busyWhy(){if(F2.A){const d=DD(F2.A.n),f=frameAt(F2.A,time);if(f<d.cut)return 'busy'}if(F2.charge)return 'busy';
  try{if((P.stunT||0)>0||P.dash||P.casting)return 'busy';if(typeof stunned==='function'&&stunned())return 'busy'}catch(_){}
  try{const s=ST();if(s&&s.run)return 'busy'}catch(_){}return ''}
const cdLeft=n=>Math.max(0,(P.cds&&+P.cds[SK[n].cd])||0);
function face(){try{const tg=typeof aimPoint==='function'?aimPoint(400):null;if(tg&&isFinite(tg.x)&&(tg.x!==P.x||tg.y!==P.y)){P.face=Math.atan2(tg.y-P.y,tg.x-P.x);return}
  let b=null,bd=360;for(const e of enemies){if(e.dead||!(e.hp>0))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}if(b)P.face=Math.atan2(b.y-P.y,b.x-P.x)}catch(_){}}
function pay(n,L){const s=SK[n],mp=s.mp(L);if(P.mp<mp)return 'mp';P.mp-=mp;P.cds=P.cds||{};P.cds[s.cd]=s.cdv();/* the easy rule converts this on write and refunds 40 % of the MP */return ''}
function begin(n,L,hold){const prev=F2.A,chain=!!prev;
  const A={n,L,hold:hold||0,mode:chain?'chain':'solo',T0:time,hit:0,face:P.face,id:(F2._id=(F2._id||0)+1),lun:null,zone:G.zone,px:P.x,py:P.y,ko:[],fis:null,pend:[]};
  F2.A=A;F2.stats.casts[n]++;if(chain)F2.stats.chains++;try{sfx('swing','knuckle')}catch(_){}return A}
function start(n,L){if(!held()||!playing())return 'off';const why=busyWhy();if(why){F2.stats.refused[why]=(F2.stats.refused[why]||0)+1;return why}
  if(cdLeft(n)>0)return 'cd';if(n===3){if(P.mp<SK[3].mp(L))return 'mp';face();F2.charge={T0:time,L,px:P.x,py:P.y,face:P.face};return ''}
  const r=pay(n,L);if(r)return r;face();begin(n,L,0);return ''}
F2.cast=(n,L)=>start(n,L||SK[n].lv());
/* Charge Fist release (keyup / pointerup / touchend after the press, or 3 s) */
function release(){const C=F2.charge;if(!C)return;F2.charge=null;const held_=time-C.T0;F2.lastHold=+held_.toFixed(2);
  if(held_<F2.cfg.HOLD1){F2.stats.taps++;try{P.atkCd=0;basicAttack()}catch(e){ERR('tap',e)}return}
  const r=pay(3,C.L);if(r)return;P.face=C.face;begin(3,C.L,held_>=F2.cfg.HOLD2?2:1)}
F2.release=release;
for(const ev of ['keyup','pointerup','touchend','mouseup'])addEventListener(ev,()=>{if(F2.charge&&time-F2.charge.T0>.05)release()},true);
/* the old Storm Fists start -> the new skill 1; the 3 "in development" rows -> the new skills */
{const s=ST();if(s){const old=s.start;s.start=function(){if(F2.on&&held())return start(1,s.lv)==='';return old.apply(this,arguments)}}}
function wireRows(){try{const W=window.__WSK,L=W&&W.lines&&W.lines.knuckle;if(!L||!L.cols)return false;let n=0;
  for(const c of L.cols)for(const e of c.skills){const m={knx_pierce:2,knx_charge:3,knx_ground:4}[e.k];if(!m||e._f2)continue;e._f2=1;n++;
    e.start=()=>{const r=start(m,SK[m].lv());if(r&&r!=='off'){try{textAt(P.x,P.y-62,e.name+': '+(r==='cd'?'คูลดาวน์':r==='mp'?'MP ไม่พอ':'กำลังใช้ท่าอื่น'),'#ffd98a',13)}catch(_){}}return r===''};
    e.cost=()=>({mp:SK[m].mp(1),cd:SK[m].cdv()});
    e.desc=()=>'TEST r291 ท่าใหม่ (Motion r3) · ตัวเลขชั่วคราว ยังไม่อนุมัติ'+(m===3?'\nกดค้าง 1 วิ = ท่า 10 ฮิต · 2 วิ = ท่าชาร์จเต็ม · กดแตะ = ต่อยปกติ':'')}
  return n>0||!!(L.cols[0].skills.find(e=>e._f2))}catch(e){ERR('rows',e);return false}}
{const iv=setInterval(()=>{if(wireRows())clearInterval(iv)},500)}
try{const _b=basicAttack;basicAttack=function(){if(F2.A&&held()){F2.stats.blocked++;return}return _b.apply(this,arguments)}}catch(e){ERR('hook basic',e)}
/* ---------------- damage ---------------- */
function hitFn(e,pct,tag){const hp0=e.hp,vx0=e.vx,vy0=e.vy,ez=EZ();
  try{hitEnemy(e,pct/100*base()*(ez?.75:1),{dt:'phys',st:1,kb:0,knk:1})}catch(er){ERR('hit',er)}
  try{if(vx0!=null&&(e.vx!==vx0||e.vy!==vy0)){e.vx=vx0;e.vy=vy0}}catch(_){}
  const d=Math.max(0,hp0-Math.max(0,e.hp));F2.stats.hits++;F2.stats.dmg+=d;return d}
function live(){return enemies.filter(e=>!e.dead&&e.hp>0)}
function around(R,max){return live().map(e=>({e,d:Math.hypot(e.x-P.x,e.y-P.y)})).filter(o=>o.d<=R+(o.e.sz||16)*.5).sort((a,b)=>a.d-b.d).slice(0,max).map(o=>o.e)}
function front(A,R,max){const ca=Math.cos(A.face),sa=Math.sin(A.face);return live().map(e=>{const dx=e.x-P.x,dy=e.y-P.y;return {e,d:Math.hypot(dx,dy),u:dx*ca+dy*sa}}).filter(o=>o.d<=R+(o.e.sz||16)*.6&&o.u>-12).sort((a,b)=>a.d-b.d).slice(0,max).map(o=>o.e)}
function line(A,len,w,max){const ca=Math.cos(A.face),sa=Math.sin(A.face);return live().map(e=>{const dx=e.x-P.x,dy=e.y-P.y;return {e,u:dx*ca+dy*sa,v:Math.abs(-dx*sa+dy*ca)}}).filter(o=>o.u>-12&&o.u<=len&&o.v<=w/2+(o.e.sz||16)*.5).sort((a,b)=>a.u-b.u).slice(0,max).map(o=>o.e)}
function targets(A,k){const d=DD(A.n),h=d.hits[k],type=(d.fx[h]||['none'])[0],L=A.L,c=F2.cfg,last=k===d.hits.length-1;
  if(A.n===4)return around(L>=5?190:150,8);
  if(A.n===2){if(k===0)return line(A,c.LINE,90,L>=5?2:1);return around(c.TW,1)}
  if(A.n===3&&k>=8){if(A.hold===2)return line(A,420,L>=5?160:120,L>=10?99:1);return front(A,c.LINE,1)}
  if(A.n===1&&last&&L>=10)return front(A,220,c.MAXT);
  if(type==='twirl')return around(c.TW,c.MAXT);if(type==='spin')return around(c.SP,c.MAXT);if(type==='arc'||type==='thrust')return front(A,c.LINE,c.MAXT);
  return front(A,c.REACH,c.MAXT)}
function knock(A,e,dist,touch){if(isBoss(e))return;A.ko.push({e,t0:time,x0:e.x,y0:e.y,dx:Math.cos(A.face)*dist,dy:Math.sin(A.face)*dist,touch:!!touch});F2.stats.kb++}
/* ---------------- r295 hit rule (DeaRz 1 Dec 14:50): a hit counts only where the fist / kick / effect really is at that moment ----------------
   punch = the drawn punch burst (r 170 x size, x 1.2, at its offset); kick = the drawn kick arc (r 210 x size x 1.2 at its offset + 45); spin ring = its drawn radius x 1.2 around the hero;
   mega punch = its glow (r 330 x 1.2 at 150 ahead); quake = the growing quake ring, each monster hit when the ring reaches it; chi fist = the flying fist, each monster hit when it arrives.
   Positions are the hero's at that frame (also in the air); stage units x the drawn hero scale. Max targets as before. ?hitreal=off = r291b areas. */
function maxOf(A,k){const d=DD(A.n),L=A.L,c=F2.cfg,last=k===d.hits.length-1;if(A.n===4)return 8;if(A.n===2)return F2.new2?(k<=3?(L>=5?2:1):99):(k===0?(L>=5?2:1):1);if(A.n===3&&k>=8)return A.hold===2?(L>=10?99:1):1;if(A.n===1&&last&&L>=10)return c.MAXT;return c.MAXT}
function fxNear(d,h,type,back){let best=null;for(const v of d.vfx){if(v[1]!==type)continue;if(v[0]<=h+1e-6&&v[0]>=h-back){if(!best||v[0]>best[0])best=v}}return best}
function realTargets(A,k,HR){const d=DD(A.n),h=d.hits[k],type=(d.fx[h]||['none'])[0],r=(F2.sc||heroSc())/F2.cfg.DEMO_SC*(F2.w13?1.3:1),fw=Math.cos(A.face)>=0?1:-1,ang=A.face,X=P.x,Y=P.y,lab='fist S'+A.n+' f'+h+' '+type,f=frameAt(A,time);
  const circ=(dx,R)=>{const cx=X+Math.cos(ang)*dx,cy=Y+Math.sin(ang)*dx;HR.shape({k:'c',x:cx,y:cy,r:R,vy:.5,label:lab});return HR.live().filter(e=>HR.inC(e,cx,cy,R)).map(e=>({e,d:HR.dC(e,cx,cy),t:0}))};
  const ring=(v,dxS,RS,age0)=>{const cx=X+Math.cos(ang)*dxS*r,cy=Y+Math.sin(ang)*dxS*r,front=a=>(140+RS*HR.eo(a/.6))*r,max=(140+RS)*r;HR.shape({k:'wave',x:cx,y:cy,full:1,vy:.5,front:a=>front(a+age0),max,life:.6,label:lab});
    return HR.live().filter(e=>HR.inC(e,cx,cy,max)).map(e=>{const dd=Math.max(0,HR.dC(e,cx,cy)-(e.sz||16)*.5),a=HR.arrive(front,dd);return {e,d:dd,t:a<0?0:Math.max(0,a-age0)}})};
  let c=[];const sr=fxNear(d,h,'spinRing',2),qk=fxNear(d,h,'quake',0),mp=fxNear(d,h,'megaPunch',0),kk=fxNear(d,h,'kickArc',0),ph=fxNear(d,h,'punchHit',h+3);
  if(A.n===3&&k>=8){const cf=fxNear(d,h,'chiFist',4),age0=Math.max(0,f-(cf?cf[0]:23))*F2.cfg.FT,S_=(cf&&cf[2]&&cf[2].s)||330,D_=(cf&&cf[2]&&cf[2].d)||1500,front=a=>(170+D_*HR.eo(Math.min(1,a*1.15/.75))+S_*.5)*r,max=(170+D_+S_*.5)*r,hw=S_*.5*r*1.2;
    HR.shape({k:'wave',x:X,y:Y,ang,front:a=>front(a+age0),max,hw,life:.6,label:lab});
    c=HR.live().filter(e=>HR.inLane(e,X,Y,ang,0,max,hw)).map(e=>{const u=HR.uOf(e,X,Y,ang)-(e.sz||16)*.5,a=HR.arrive(front,u);return {e,d:u,t:a<0?0:Math.max(0,a-age0)}})}
  else if(type==='spin'&&qk)c=ring(qk,(qk[2]&&qk[2].dx!=null)?qk[2].dx:90,(qk[2]&&qk[2].R)||520,0);
  else if(type==='twirl'&&qk)c=ring(qk,(qk[2]&&qk[2].dx!=null)?qk[2].dx:90,(qk[2]&&qk[2].R)||520,0);
  else if((type==='twirl'||type==='spin')&&sr)c=circ(0,((sr[2]&&sr[2].R)||260)*r*1.2);
  else if(mp)c=circ(((mp[2]&&mp[2].dx)||150)*r,330*r*1.2);
  else if(kk){const o=kk[2]||{};c=circ(((o.dx||140)+45)*r,210*(o.s||1)*r*1.2)}
  else if(ph){const o=ph[2]||{};c=circ((o.dx||130)*r,170*(o.s||1)*r*1.2)}
  else c=circ(150*r,170*.7*r*1.2);
  c.sort((a,b)=>a.d-b.d);return c.slice(0,maxOf(A,k))}function doHit(A,k,forced){const d=DD(A.n),L=A.L,pct=pctFor(A,k),HR=window.HITREAL,real=!forced&&HR&&HR.on;let tg;if(forced)tg=forced;else if(real){let rt=[];try{rt=realTargets(A,k,HR)}catch(e){ERR('realHit',e)}tg=rt.filter(o=>o.t<=.001).map(o=>o.e);rt.filter(o=>o.t>.001).forEach(o=>HR.after(o.t,()=>{if(o.e&&!o.e.dead&&o.e.hp>0){HR.shape({k:"hit",x:o.e.x,y:o.e.y});doHit(A,k,[o.e])}}));tg.forEach(e=>HR.shape({k:"hit",x:e.x,y:e.y}))}else tg=targets(A,k);const last=k===d.hits.length-1;
  tg.forEach(e=>hitFn(e,pct,'f'+A.n+'h'+k));
  if(A.n===1&&last){const s=ST();if(!s||s.kb)tg.forEach(e=>knock(A,e,150))}   /* Storm Fists finisher knockback toggle (?kb=off) kept */
  if(A.n===3&&A.hold===2&&k>=8&&L>=10)tg.forEach(e=>knock(A,e,100));
  if(A.n===2&&k===(F2.new2?11:1)&&L>=10&&F2.bal)tg.forEach(e=>knock(A,e,120,true));   /* r291b proposal: knock-into stun */
  if(A.n===4&&k===7){tg.forEach(e=>{if(isBoss(e)||e.dead)return;e.st=e.st||{};e.st.stun=Math.max(e.st.stun||0,L>=5?1.6:1.2);F2.stats.stuns++})}
  if(A.n===4&&last&&L>=10&&!A.fis){A.fis={x:P.x,y:P.y,t0:time,n:0,pct:.1*pctFor(A,0)*d.hits.length}}
  const lg=F2.stats.hitLog;if(lg.length<300)lg.push({n:A.n,k,frame:d.hits[k],t:+(time-A.T0).toFixed(3),frameNow:+frameAt(A,time).toFixed(2),targets:tg.length,pct,hold:A.hold,late:!!forced,real:!!real});
  try{sfx('hit','knuckle')}catch(_){}}
/* ---------------- per frame ---------------- */
function tick(dt){try{if(typeof P==='undefined'||!P)return;
  const C=F2.charge;if(C){if(P.dead||!held()){F2.charge=null}else{P.x=C.px;P.y=C.py;P.vx=0;P.vy=0;P.face=C.face;if(time-C.T0>=F2.cfg.HOLDMAX)release()}}
  /* lingering: knockback slides and the Lv10 fissure keep running after the move */
  for(const X of [F2.A,F2.post]){if(!X)continue;for(const o of X.ko){const u=clamp((time-o.t0)/.6,0,1),e=o.e;if(!e||e.dead)continue;const k=1-Math.pow(1-u,3),nx=o.x0+o.dx*k,ny=o.y0+o.dy*k;if(!(typeof blocked==='function'&&blocked(nx,ny,8))){e.x=nx;e.y=ny}
      if(o.touch&&u<1){X.ks=X.ks||new Set();for(const m of live()){if(m===e||X.ks.has(m)||isBoss(m))continue;if(Math.hypot(m.x-e.x,m.y-e.y)<=((m.sz||16)+(e.sz||16))*.6){X.ks.add(m);m.st=m.st||{};m.st.stun=Math.max(m.st.stun||0,1.0);F2.stats.kinto++}}}}
    const fz=X.fis;if(fz&&fz.n<4&&time-fz.t0>=(fz.n+1)*.75){fz.n++;F2.stats.fissure++;const R=X.L>=5?190:150;for(const e of live())if(Math.hypot(e.x-fz.x,e.y-fz.y)<=R+(e.sz||16)*.5)hitFn(e,fz.pct,'fis')}}
  const A=F2.A;if(!A)return;
  if(P.dead||!held()||G.zone!==A.zone){F2.post=A;F2.A=null;F2.lastEnd=time;return}
  const t=time,d=DD(A.n);let f=frameAt(A,t);
  for(let k=A.hit;k<d.hits.length;k++){if(f>=d.hits[k]){doHit(A,k);A.hit=k+1}else break}
  try{const p=poseAt(A,t),lun=p.lunge||0;if(A.lun!=null){const dl=-(lun-A.lun)*heroSc();if(Math.abs(dl)>.01){const ca=Math.cos(A.face),sa=Math.sin(A.face),n=Math.ceil(Math.abs(dl)/6);
      for(let i=0;i<n;i++){const nx=A.px+ca*dl/n,ny=A.py+sa*dl/n;if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8)){A.wall=(A.wall||0)+1;break}A.px=nx;A.py=ny}A.moved=(A.moved||0)+Math.abs(dl)}}A.lun=lun}catch(e){ERR('travel',e)}
  P.x=A.px;P.y=A.py;P.vx=0;P.vy=0;P.face=A.face;
  const dd=defOf(A);
  if(f>=dd.F1){if(A.mode==='chain'&&A.n<4){A.mode='solo';A.T0=t-(f+3)*F2.cfg.FT;A.lun=null}else{F2.post=A;F2.A=null;F2.lastEnd=t}}}catch(e){ERR('tick',e)}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick(dt);return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
const fxDraw=(c,t,layer)=>{const t0=performance.now();const of=c.fillRect;
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){F2.stats.dims++;c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{K2.FX.draw(c,t,layer)}catch(e){ERR('fkfx '+layer,e)}finally{c.fillRect=of}
  const ms=performance.now()-t0;F2.stats.fxMs+=ms;if(ms>F2.stats.fxMax)F2.stats.fxMax=ms};
let inDraw=false,last=null;
/* r291: the hero is drawn twice per rendered frame (two body hooks); the back-layer effects and their scene dims must be drawn once, or the dims stack (?fxonce=off = old) */
let rafN=0;{const L=()=>{rafN++;requestAnimationFrame(L)};requestAnimationFrame(L)}const FXONCE=!/[?&]fxonce=off\b/.test(Q);let backN=-1;
function noSpinView(fn){const sv=window.SPINVIEW;if(!sv)return fn();const ok=sv.ok;sv.ok=()=>false;try{return fn()}finally{sv.ok=ok}}
function hookPuppet(){const U=PU();if(!U||U._fistsk2Hook)return;const _d=U.draw;if(typeof _d!=='function'||!window.drawCombo)return;U._fistsk2Hook=1;
  U.draw=function(c,x,y,sc,fac,pose){const A=F2.A,C=F2.charge;if(inDraw||(!A&&!C)||!held()||P.dead)return _d.apply(this,arguments);
    const t0=performance.now();inDraw=true;try{const t=time,face=fac>0?1:-1,r=sc/F2.cfg.DEMO_SC;F2.sc=sc;F2.r=r;
      const p=A?poseAt(A,t):K2.pose(3,0,'solo');p.lunge=0;
      if(!FXONCE||backN!==rafN){backN=rafN;c.save();c.scale(r,r);fxDraw(c,t,'back');c.restore()}
      const tp=noSpinView(()=>window.drawCombo(c,x,y,sc,fac,p));
      if(A){const fNow=frameAt(A,t),d=DD(A.n),lf=(last&&last.id===A.id)?last.f:-99;
        try{for(const v of d.vfx){if(v[0]>lf&&v[0]<=fNow+1e-6){const oo={X:tp.X/r,gy:y/r,fw:face};for(const kk in (v[2]||{}))oo[kk]=v[2][kk];K2.FX.spawn(v[1],t,oo);F2.stats.vfx++;
            const sh=F2.cfg.SHAKE[v[1]];if(sh){try{shake(sh*F2.cfg.SHK)}catch(_){}if(F2.stats.shakes.length<120)F2.stats.shakes.push({n:A.n,type:v[1],frame:v[0],t:+(t-A.T0).toFixed(3)})}}}}catch(e){ERR('spawn',e)}
        last={id:A.id,t,f:fNow}}
      F2.fxLive=true;return tp}
    finally{inDraw=false;const ms=performance.now()-t0;F2.stats.drawMs+=ms;F2.stats.draws++;if(ms>F2.stats.maxMs)F2.stats.maxMs=ms}};}
setInterval(()=>{try{hookPuppet()}catch(e){ERR('hookPuppet',e)}},300);
try{const _t=drawTexts;drawTexts=function(){const r=_t.apply(this,arguments);try{if(F2.fxLive){const rr=F2.r||1;ctx.save();ctx.scale(rr,rr);fxDraw(ctx,time,'front');ctx.restore();
      if(!F2.A&&!F2.charge&&time-F2.lastEnd>1.5){try{K2.FX.clear()}catch(_){}F2.fxLive=false}}}catch(e){ERR('front',e)}return r}}catch(e){ERR('hook texts',e)}
{let lt=0;const loop=()=>{const n=performance.now();if(F2.A&&lt){const fr=F2.stats.frames;fr.push(+(n-lt).toFixed(1));if(fr.length>900)fr.shift()}lt=n;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
console.info('[FISTSK2] r291 ready, Balance placeholders '+(F2.bal?'on':'off'));
})();

