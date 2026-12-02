
/* ---- swsk2-r295 (TEST r295, 1 Dec 2026): new SWORD attack skills 1-4 = Motion's combo set r4 "dash, jump slam, defence buff, stun" (DeaRz passed 1 Dec 15:01 UTC "Okผ่าน";
   15:02 "ส่งเลย แทนเดิม"; mapping chosen 15:10 UTC "ตามที่เสนอ"). Files (motion sword_skills_combo_r1, handoff r4): swskills.js (motion data, its PUPPET.WEAPON_KF keys renamed swsk2_c / swsk2_s
   in this build), swfx.js (code-drawn effects, PLACEHOLDER, not through VFX QA; kept under its own name, window.SKFX stays the scythe one).
   Slots (same buttons, keys, unlock, skill level and cooldown id as the skill each replaces; icons stay the old ones until Art makes new ones):
     1 พุ่งทะลวง     -> slot of พายุคมดาบ (sk1, J, wsSword1)        2 ทุบฟ้าถล่ม  -> slot of ดาบพิพากษา (atk4, N, wsAtk4)
     3 ปราการเหล็ก   -> slot of เขตแดนดาบพิทักษ์ (atk5, R, wsAtk5)   4 กระแทกสะท้าน -> slot of เขี้ยวผ่าศิลา (sk2, U, wsSword2)
     (names = Motion's placeholders). วังวนเจ็ดคม and the buffs stay. ?swsk2=off = the old four exactly as before (their code / data are not touched).
   * hit rule (handoff, binding): every hit only on the monsters inside its area at that frame: 'rad' = circle (size x 0.27 px) at its offset ahead of the hero's position at that frame
     (also in the air); 'wave' = the giant sword wave: each monster in its lane (half-width 110 px) is hit once when the wave front reaches it. Ground areas flattened like the drawn rings (depth / 2).
   * travel = lunge track x 0.1485 px per rig unit (300 px dash, 240 px back, 165 px leap, 120 px bash dash), walls stop it in 6 px steps. Effects drawn at the handoff scale (0.27 px per stage unit).
   * chain: any of the 4 after the running one passed its 'cut' frame starts at once from READY; before = busy. Basic attack and วังวนเจ็ดคม wait while a new skill plays.
   * NUMBERS = PLACEHOLDERS, NOT APPROVED: Balance PROPOSAL (Lv4 % of the sword attack x curve A, MP / cd per skill, dome 8 s DEF +30 %, stuns 1.0 / 1.5 s) unless ?swbal=off
     (= average total of the current sword attack skills split evenly, average MP / cd, dome = ตั้งรับเหล็กกล้า 30 % 5 s, stun 1.0 s = Hammer Smash stun).
     Easy rule CDEASY196 on top (the slot ids wsSword1 / wsAtk4 / wsAtk5 / wsSword2 are in its list). Debug: window.SWSK2 ---- */
(function(){'use strict';
const Q=String(location.search),SV=window.__SWSK2_SAVE||{};
const K2={def:window.comboDef,pose:window.comboPose,D:window.SCY_SKILLS,FX:window.SKFX};
for(const k of ['COMBO','COMBO_SOLO','SCY_SKILLS','comboDef','comboPose','comboQ','comboTotal','SKFX'])window[k]=SV[k];   /* the scythe gets its globals back */
const G2=window.SWSK2={ver:'swsk2-r295b',on:!/[?&]swsk2=off\b/.test(Q),bal:!/[?&]swbal=off\b/.test(Q),err:null,A:null,lvOv:null,clips:K2,fxLive:false,lastEnd:-99,dome:null,
  stats:{casts:[0,0,0,0,0],chains:0,refused:{},hits:0,dmg:0,hitLog:[],vfx:0,shakes:[],stuns:0,stunSkips:0,pushes:0,wall:0,blocked:0,waveHits:0,draws:0,drawMs:0,maxMs:0,fxMs:0,fxMax:0,frames:[],domeIn:0},
  cfg:{FT:.03,PXR:.1485,S:.27,DEMO_SC:.55,SHK:.45,SHAKE:{steelDome:7,bladeRing:6,slamBig:14,megaCrescent:14,quake:6,punchHit:3},WAVEHW:110,
    SLOT:{1:'sk1',2:'atk4',3:'atk5',4:'sk2'},CDID:{1:'wsSword1',2:'wsAtk4',3:'wsAtk5',4:'wsSword2'},NAME:{1:'พุ่งทะลวง',2:'ทุบฟ้าถล่ม',3:'ปราการเหล็ก',4:'กระแทกสะท้าน'},
    OLD:{1:'พายุคมดาบ',2:'ดาบพิพากษา',3:'เขตแดนดาบพิทักษ์',4:'เขี้ยวผ่าศิลา'}}};
if(!G2.on)return;
/* r314 ?swfit=off = r313: the sword skills were drawn / moved / hit at the DEMO scale (PXR .1485, S .27) but the game hero is 0.745 of the demo hero (rig scale 0.1106) -> 1.34 x wider than the demo relative to the hero. FIT = effects, travel, hit areas and the wave half-width use the hero scale. */
G2.fit=!/[?&]swfit=off\b/.test(String(location.search||""));
if(G2.fit){const _hs=()=>{try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)}catch(_){return .1485}},C0=G2.cfg;try{Object.defineProperty(C0,"PXR",{get(){return _hs()},set(v){},configurable:true});Object.defineProperty(C0,"S",{get(){return _hs()/C0.DEMO_SC},set(v){},configurable:true});Object.defineProperty(C0,"WAVEHW",{get(){return 110*_hs()/.1485},set(v){},configurable:true})}catch(e){G2.err="swfit "+e}}
if(!K2.def||!K2.pose||!K2.D||!K2.FX||!window.__WSK){G2.on=false;G2.err='sword motion files / skill window missing';return}
const ERR=(w,e)=>{G2.err=w+': '+((e&&e.message)||e);try{console.error('[SWSK2]',w,e)}catch(_){}};
const C=G2.cfg,FT=C.FT,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const held=()=>{try{return !!(P&&P.weapon&&P.weapon.t==='sword')}catch(_){return false}};
const playing=()=>{try{return G.state==='play'&&!P.dead&&!G.win&&!G.edit}catch(_){return false}};
const MOD={sk1:()=>window.__SK1,atk4:()=>window.__SKATK4,atk5:()=>window.__SKATK5,sk2:()=>window.__SK2L,atk3:()=>window.__SKATK3};
const isBoss=e=>!!(e&&(e.boss||(e.m&&e.m.boss)||(e.isBoss)||(typeof MOBS!=='undefined'&&MOBS[e.type]&&MOBS[e.type].boss))),isElite=e=>!!(e&&((e.m&&e.m.elite)||e.eliteX));
/* ---------------- numbers ---------------- */
const A10=[.70,.80,.90,1.00,1.15,1.25,1.36,1.48,1.61,1.78];
const per=(v4,L)=>Math.round(v4*A10[clamp(L|0,1,10)-1]*10+1e-6)/10;
const V4={1:[30,30,30,30,30,15,15,15,15,50,20,20],2:[30,30,30,30,30,30,30,100,60,160,70],3:[50,50,50,50,50,62.5,62.5,62.5,62.5],4:[40,25,25,25,25,25,25,25,30,30,55,70]};
const PART={1:['thrust','thrust','thrust','thrust','thrust','back cut','back cut','back cut','back cut','smash','wave','wave'],2:['air spin','air spin','air spin','air spin','air spin','air spin','air spin','slam','quake','sky sword','aftershock'],
  3:['shock','ring 1','ring 2','ring 3','ring 4','dome burst','dome burst','dome burst','dome burst'],4:['bash+stun','slash','slash','slash','slash','slash','slash','slash','spin','spin','smash','stun wave']};
const BCOST={1:[18,8],2:[30,15],3:[35,45],4:[22,10]};
function oldTotals(){const o={};try{const c=__SK1.cfg.damage;o.sk1=100*(c.total||c.mul.reduce((a,b)=>a+b,0))}catch(_){}try{o.sk2=100*__SK2L.cfg.damage.mul.reduce((a,b)=>a+b,0)}catch(_){}
  try{const c=__SKATK3.cfg.damage;o.atk3=100*(c.total||c.mul.reduce((a,b)=>a+b,0))}catch(_){}try{const c=__SKATK4.cfg.damage;o.atk4=100*(c.min+c.max)/2}catch(_){}try{const c=__SKATK5.cfg.damage;o.atk5=100*(c.total||c.mul.reduce((a,b)=>a+b,0))}catch(_){}return o}
function oldCosts(){const o={};for(const k of ['sk1','sk2','atk3','atk4','atk5']){try{const c=MOD[k]().cfg.cost;o[k]=[c.mp,c.cd]}catch(_){}}return o}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
G2.offInfo=()=>{const t=oldTotals(),c=oldCosts();return {totals:t,avgTotal:+avg(Object.values(t)).toFixed(1),costs:c,avgMp:+avg(Object.values(c).map(v=>v[0])).toFixed(1),avgCd:+avg(Object.values(c).map(v=>v[1])).toFixed(1)}};
function pctOf(n,k,L){if(G2.bal)return per(V4[n][k],L);return avg(Object.values(oldTotals()))/K2.D[n].hits.length}
function costOf(n){if(G2.bal)return {mp:BCOST[n][0],cd:BCOST[n][1]};const i=G2.offInfo();return {mp:Math.round(i.avgMp),cd:i.avgCd}}
const lvOf=n=>{if(G2.lvOv)return G2.lvOv;try{const S=window.__SKUP;return S&&S.lv?clamp(S.lv(C.SLOT[n])|0||1,1,10):1}catch(_){return 1}};
const domeDef=L=>G2.bal?(L<=4?.21+(L-1)*.03:Math.min(.40,.30+(L-4)*.10/6)):.30;
const domeDur=()=>G2.bal?8:5;
const domeR=L=>185*(G2.bal&&L>=5?1.15:1);
const stunDur=w=>G2.bal?(w==='wave'?1.5:1.0):1.0;
G2.table=()=>{const o={};for(const L of [1,4,5,10]){const r={};for(let n=1;n<=4;n++){let tot=0;const parts={};K2.D[n].hits.forEach((_,k)=>{const p=pctOf(n,k,L);tot+=p;parts[PART[n][k]]=+p.toFixed(1)});r[C.NAME[n]]=Object.assign(parts,{total:+tot.toFixed(1)},costOf(n))}
  r.dome={def:+domeDef(L).toFixed(3),dur:domeDur(),r:domeR(L)};o['Lv'+L]=r}return o};
/* ---------------- clip clock ---------------- */
const F0of=A=>A.mode==='solo'?-3:(A.n===1?-3:0);
const defOf=A=>K2.def(A.n,A.mode);
const frameAt=(A,t)=>F0of(A)+(t-A.T0)/FT;
function poseAt(A,t){const d=defOf(A),f=Math.min(frameAt(A,t),d.F1),q=clamp((f-d.F0)/(d.F1-d.F0),0,1);return K2.pose(A.n,q,A.mode)}
const fwOf=A=>Math.cos(A.face)>=0?1:-1;
const busy=()=>{const A=G2.A;return !!(A&&frameAt(A,time)<K2.D[A.n].cut)};
/* ---------------- damage / stun / push ---------------- */
function hitFn(e,pct,id){const hp0=e.hp,vx0=e.vx,vy0=e.vy;
  try{const Ap=C182.api,wd=(Ap.D().weapons.sword),basic=wd.actionCoef*wd.weights.reduce((a,b)=>a+b,0);
    const d={id,mode:'native',coefTotal:basic*pct/100,flatTotal:0,weights:[1],schedule:[0],maxTargets:1,targeting:'around',element:'Neutral'};
    const c=Ap.ctxFor('skill',id,d,{dt:'phys',lvScale:1,m0:1,reach:9999,cdId:id});hitEnemy(e,1,{dt:'phys',ctx:c,kb:0,knk:1})}catch(er){ERR('hit',er)}
  try{if(vx0!=null&&(e.vx!==vx0||e.vy!==vy0)){e.vx=vx0;e.vy=vy0}}catch(_){}   /* no knockback in this set */
  const dd=Math.max(0,hp0-Math.max(0,e.hp));G2.stats.hits++;G2.stats.dmg+=dd;return dd}
function stunE(A,e,w){if(!e||e.dead||isBoss(e)){G2.stats.stunSkips++;return}A.stunned=A.stunned||new Set();
  if(A.stunned.has(e)&&w!=='wave'){return}if(!A.stunned.has(e)&&time<(e._swImm||0)){G2.stats.stunSkips++;return}
  const d=stunDur(w)*(isElite(e)?.5:1);e.st=e.st||{};e.st.stun=Math.max(A.stunned.has(e)?d:(e.st.stun||0),d);e._swImm=time+e.st.stun+2;A.stunned.add(e);G2.stats.stuns++;
  try{textAt(e.x,e.y-(e.sz||16)*2.2,'สตั้น!','#ffe08a',13,{life:.6})}catch(_){}}
function pushOut(e,cx,cy,d){if(!e||e.dead)return;const dx=e.x-cx,dy=e.y-cy,l=Math.hypot(dx,dy)||1,nx=e.x+dx/l*d,ny=e.y+dy/l*d;if(!(typeof blocked==='function'&&blocked(nx,ny,(e.sz||16)*.5))){e.x=nx;e.y=ny;G2.stats.pushes++}}
/* ---------------- hits (handoff hit rule) ---------------- */
const HRx=()=>window.HITREAL;
function inC(e,x,y,R){return Math.hypot(e.x-x,(e.y-y)*2)<=R+(e.sz||16)*.5}
const live=()=>enemies.filter(e=>e&&!e.dead&&e.hp>0&&!e.sprGhost&&!e.dev&&!e.removed);
const eo=x=>{x=clamp(x,0,1);return 1-Math.pow(1-x,3)};
function doHit(A,k){const n=A.n,d=K2.D[n],h=d.hits[k],fx=d.fx[h]||['rad',0,0,300],L=A.L,pct=pctOf(n,k,L),id=C.CDID[n],ang=A.face,X=P.x,Y=P.y,HR=HRx(),lab='sword S'+n+' f'+h+' '+PART[n][k];
  let tg=[];
  if(fx[0]==='wave'){const fr=a=>(60*1.9+2375*eo(a/.8))*C.S,max=(114+2375)*C.S,hw=C.WAVEHW,ca=Math.cos(ang),sa=Math.sin(ang);
    if(HR)HR.shape({k:'wave',x:X,y:Y,ang,front:fr,max,hw,life:.8,label:lab});
    for(const e of live()){const dx=e.x-X,dy=e.y-Y,u=dx*ca+dy*sa,v=Math.abs(-dx*sa+dy*ca),s=(e.sz||16)*.5;if(u<-s||u>max+s||v>hw+s)continue;
      let a=0;const want=Math.max(0,u-s);if(fr(0)<want){let lo=0,hi=.8;for(let i=0;i<20;i++){const m=(lo+hi)/2;if(fr(m)>=want)hi=m;else lo=m}a=hi}
      const go=()=>{if(e.dead||!(e.hp>0))return;hitFn(e,pct,id);G2.stats.waveHits++;if(HR)HR.shape({k:'hit',x:e.x,y:e.y});if(n===4)stunE(A,e,'wave')};
      if(a>.001){if(HR)HR.after(a,go);else setTimeout(go,a*1000)}else go();tg.push(e)}}
  else{let cx=X+Math.cos(ang)*(fx[2]||0)*C.S,cy=Y+Math.sin(ang)*(fx[2]||0)*C.S;if(n===3&&A.dx!=null){cx=A.dx+Math.cos(ang)*(fx[2]||0)*C.S;cy=A.dy+Math.sin(ang)*(fx[2]||0)*C.S}const R=(fx[3]||300)*C.S;
    if(HR)HR.shape({k:'c',x:cx,y:cy,r:R,vy:.5,label:lab});
    tg=live().filter(e=>inC(e,cx,cy,R));
    for(const e of tg){hitFn(e,pct,id);if(HR)HR.shape({k:'hit',x:e.x,y:e.y});if(n===4&&k===0)stunE(A,e,'bash');if(n===3&&k>=1&&k<=4&&G2.bal)pushOut(e,cx,cy,60)}}
  const lg=G2.stats.hitLog;if(lg.length<500)lg.push({n,k,part:PART[n][k],frame:h,frameNow:+frameAt(A,time).toFixed(2),t:+(time-A.T0).toFixed(3),targets:tg.length,pct:+pct.toFixed(1),L,hx:Math.round(P.x),hy:Math.round(P.y),wave:fx[0]==='wave'?1:0});
  try{sfx('hit','sword')}catch(_){}}
/* ---------------- dome (skill 3): stays where the sword was planted; hero inside = DEF bonus ---------------- */
function domeStart(A){const L=A.L;G2.dome={x:A.dx,y:A.dy,r:domeR(L),def:domeDef(L),t0:time,end:time+domeDur(),zone:G.zone};try{recalc()}catch(_){}}
const inDome=()=>{const D=G2.dome;if(!D||time>=D.end||G.zone!==D.zone||!P||P.dead)return false;return Math.hypot(P.x-D.x,(P.y-D.y)*2)<=D.r};
let domeWas=false;
try{const _rc=recalc;recalc=function(){const r=_rc.apply(this,arguments);try{if(G2.dome&&inDome()&&held()){P.def=Math.round(P.def*(1+G2.dome.def))}}catch(_){}return r}}catch(e){ERR('hook recalc',e)}
/* ---------------- cast ---------------- */
function refuse(n,why){G2.stats.refused[why]=(G2.stats.refused[why]||0)+1;try{textAt(P.x,P.y-62,(C.NAME[n]||'วังวนเจ็ดคม')+': '+why,'#ffd98a',13)}catch(_){}return false}
function entryOf(n){try{for(const c of __WSK.lines.sword.cols)for(const s of c.skills)if(s.k===C.SLOT[n])return s}catch(_){}return null}
function unlockedN(n){try{const s=entryOf(n),u=__WSK.cfg.unlock,need=u[Math.min((s&&s.row)|0,u.length-1)];return ((P&&P.lvl)|0)>=need}catch(_){return true}}
function oldBusy(){for(const k of ['sk1','sk2','atk3','atk4','atk5']){try{const m=MOD[k]();if(m&&m.state)return true}catch(_){}}return false}
function start(n){if(!held()||!playing())return false;
  if(!unlockedN(n))return refuse(n,'ล็อกอยู่');
  if(busy()||oldBusy())return refuse(n,'กำลังใช้สกิลอื่น');
  try{if((P.stunT||0)>0||P.dash||(typeof stunned==='function'&&stunned()))return refuse(n,'กำลังทำท่าอื่น')}catch(_){}
  const id=C.CDID[n],cs=costOf(n);if((P.cds[id]||0)>0)return refuse(n,'คูลดาวน์ '+(+P.cds[id]).toFixed(1)+' วิ');if(P.mp<cs.mp)return refuse(n,'MP ไม่พอ');
  let ang=P.face||0;try{const t=window.TLOCK&&TLOCK.e;if(t&&!t.dead&&Math.hypot(t.x-P.x,t.y-P.y)<420)ang=Math.atan2(t.y-P.y,t.x-P.x);else{const a=aimPoint(400);if(a&&isFinite(a.x)&&(a.x!==P.x||a.y!==P.y))ang=Math.atan2(a.y-P.y,a.x-P.x)}}catch(_){}
  P.mp-=cs.mp;P.cds[id]=cs.cd;P.atkCd=0;   /* MP then cooldown in the same tick (easy rule refund + cooldown conversion) */
  const prev=G2.A;if(prev)G2.stats.chains++;
  G2.A={n,L:lvOf(n),mode:prev?'chain':'solo',T0:time,hit:0,face:ang,id:(G2._id=(G2._id||0)+1),lun:null,zone:G.zone,px:P.x,py:P.y,lastF:-99,dx:P.x,dy:P.y};
  G2.stats.casts[n]++;P.face=ang;try{sfx('swing','sword')}catch(_){}return true}
G2.start=start;
/* the four replaced skills start the new ones (their own code stays, untouched) */
function wrap(m,fn,n){if(!m||typeof m[fn]!=='function'||m[fn]._sw2)return;const o=m[fn];const f=function(){if(G2.on&&held())return start(n);return o.apply(this,arguments)};f._sw2=1;m[fn]=f}
function wire(){try{wrap(window.__SK1,'cast',1);wrap(window.__SKATK4,'cast',2);wrap(window.__SKATK4,'press',2);wrap(window.__SKATK5,'cast',3);wrap(window.__SK2L,'cast',4);
  const a3=window.__SKATK3;if(a3&&typeof a3.cast==='function'&&!a3.cast._sw2){const o=a3.cast;const f=function(){if(G2.A&&held()){if(busy())return refuse(0,'กำลังใช้สกิลอื่น');G2.A=null}return o.apply(this,arguments)};f._sw2=1;a3.cast=f}
  for(let n=1;n<=4;n++){const s=entryOf(n);if(!s||s._sw2)continue;s._sw2=1;s.name=C.NAME[n];
    s.cost=()=>costOf(n);
    s.desc=()=>{const L=lvOf(n),cs=costOf(n),hs=K2.D[n].hits.length,tot=K2.D[n].hits.reduce((q,_,k)=>q+pctOf(n,k,L),0);
      return 'เลเวล '+L+' / 10 · สเปก: '+hs+' ฮิต รวม '+tot.toFixed(0)+'% · MP '+cs.mp+' · คูลดาวน์ '+cs.cd+' วิ'+(LV5[n]?'\n✨ เลเวล 5: '+LV5[n]:'')+(LV10[n]?'\n✨ เลเวล 10: '+LV10[n]:'')+
        '\n\nTEST r295b ท่าใหม่ (Motion r4) แทน '+C.OLD[n]+' · ชื่อชั่วคราวของ Motion · ไอคอนยังเป็นของเดิม\n'+DESC[n](L)+'\nตัวเลขชั่วคราว ยังไม่อนุมัติ'}}
  /* r295b: the level table (SKLV_TABLE) shows the new names and level notes for the four slots; its per-level numbers of the old skills are left as they are (used only with ?swsk2=off) */
  try{if(typeof SKLV_TABLE!=='undefined')for(let n=1;n<=4;n++){const e=SKLV_TABLE[C.SLOT[n]];if(e&&!e._sw2){e._sw2={name:e.name,lv5:e.lv5,lv10:e.lv10};e.name=C.NAME[n];e.lv5=LV5[n]||'';e.lv10=LV10[n]||''}}}catch(_){}
  for(const b of document.querySelectorAll('#wsBar button[data-s],[data-ws]')){const k=b.dataset.s||b.dataset.ws;for(let n=1;n<=4;n++)if(k===C.SLOT[n]){b.title=C.NAME[n];b.setAttribute('aria-label',C.NAME[n]);const im=b.querySelector('img');if(im)im.alt=C.NAME[n];else{const t=[...b.childNodes].find(x=>x.nodeType===3);if(t)t.textContent=C.NAME[n];else{const w=b.querySelector('.wstx');if(w)w.textContent=C.NAME[n]}}}}
  return true}catch(e){ERR('wire',e);return false}}
setInterval(wire,700);
const LV5={3:'โดมกว้างขึ้น 15% (ข้อเสนอ Balance)'},LV10={3:'ในโดม DEF +40% (ข้อเสนอ Balance)'};
const DESC={1:L=>'พุ่งแทงทะลุ 300 px (5 ฮิต) หันกลับพุ่งฟันย้อน 240 px (4 ฮิต) ฟาดดาบ แล้วปล่อยคลื่นดาบยักษ์ 2 ลูก (โดนเมื่อคลื่นถึงตัว) · 12 ฮิต รวม '+K2.D[1].hits.reduce((s,_,k)=>s+pctOf(1,k,L),0).toFixed(0)+'%',
  2:L=>'กระโดด 165 px หมุนฟันกลางอากาศ 7 ฮิต ทุบพื้น แผ่นดินสะเทือน ดาบยักษ์ตกจากฟ้า แรงสะเทือนตาม · 11 ฮิต รวม '+K2.D[2].hits.reduce((s,_,k)=>s+pctOf(2,k,L),0).toFixed(0)+'%',
  3:L=>'ปักดาบ กางโดมเหล็ก (r'+Math.round(domeR(L))+', '+domeDur()+' วิ) ยืนในโดม DEF +'+Math.round(domeDef(L)*100)+'% · ดาบแสง 4 วง'+(G2.bal?' (ผลักมอนออก 60 px)':'')+' · โดมกระแทก 4 ระลอก · 9 ฮิต รวม '+K2.D[3].hits.reduce((s,_,k)=>s+pctOf(3,k,L),0).toFixed(0)+'%',
  4:L=>'พุ่ง 120 px กระแทกด้ามดาบ สตั้น '+stunDur('bash')+' วิ · ฟันรัว 7 ที หมุนฟัน 2 รอบ ฟาด แล้วคลื่นสตั้น '+stunDur('wave')+' วิ (บอสไม่ติด) · 12 ฮิต รวม '+K2.D[4].hits.reduce((s,_,k)=>s+pctOf(4,k,L),0).toFixed(0)+'%'};
try{const _b=basicAttack;basicAttack=function(){if(G2.A&&held()){G2.stats.blocked++;return}return _b.apply(this,arguments)}}catch(e){ERR('hook basic',e)}
/* ---------------- per frame ---------------- */
function spawnFx(A,v){const r=C.S,fw=fwOf(A),oo={X:P.x/r,gy:P.y/r,fw};for(const kk in (v[2]||{}))oo[kk]=v[2][kk];
  if(v[1]==='steelDome'&&A.L>=5&&G2.bal)oo.R=(oo.R||380)*1.15;
  try{K2.FX.spawn(v[1],time,oo);G2.stats.vfx++;G2.fxLive=true}catch(e){ERR('spawn '+v[1],e)}
  const sh=C.SHAKE[v[1]];if(sh){try{shake(sh*C.SHK)}catch(_){}if(G2.stats.shakes.length<150)G2.stats.shakes.push({n:A.n,type:v[1],frame:v[0]})}}
function end(A){G2.A=null;G2.lastEnd=time}
function tick(){try{if(typeof P==='undefined'||!P)return;
  const D=G2.dome;if(D&&(time>=D.end||G.zone!==D.zone)){G2.dome=null;try{recalc()}catch(_){}}
  const iD=inDome();if(iD!==domeWas){domeWas=iD;try{recalc()}catch(_){}}if(iD)G2.stats.domeIn++;
  const A=G2.A;if(!A)return;const t=time;let f=frameAt(A,t);
  if(P.dead||!held()||G.zone!==A.zone||G.state!=='play'){end(A);return}
  try{const p=poseAt(A,t),lun=p.lunge||0;if(A.lun!=null){const dl=-(lun-A.lun)*C.PXR;if(Math.abs(dl)>.01){const ca=Math.cos(A.face),sa=Math.sin(A.face),m=Math.ceil(Math.abs(dl)/6);
      for(let i=0;i<m;i++){const nx=A.px+ca*dl/m,ny=A.py+sa*dl/m;if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8)){A.wall=(A.wall||0)+1;G2.stats.wall++;break}A.px=nx;A.py=ny}}}A.lun=lun}catch(e){ERR('travel',e)}
  P.x=A.px;P.y=A.py;P.vx=0;P.vy=0;P.face=A.face;
  const d=K2.D[A.n];
  for(const v of d.vfx){if(v[0]>A.lastF&&v[0]<=f+1e-6)spawnFx(A,v)}
  for(let k=A.hit;k<d.hits.length;k++){if(f>=d.hits[k]){if(A.n===3&&k===0&&!A.domed){A.domed=1;domeStart(A)}doHit(A,k);A.hit=k+1}else break}
  if(A.n===3&&f>=5&&!A.domed){A.domed=1;domeStart(A)}
  A.lastF=f;
  const dd=defOf(A);if(f>=dd.F1){if(A.mode==='chain'&&A.n<4){A.mode='solo';A.T0=t-(f+3)*FT;A.lun=null;A.lastF=f}else end(A)}}catch(e){ERR('tick',e)}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick();return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
let rafN=0;{const L=()=>{rafN++;requestAnimationFrame(L)};requestAnimationFrame(L)}let backN=-1;
const fxDraw=(c,layer)=>{const t0=performance.now(),r=C.S,of=c.fillRect;c.save();c.scale(r,r);
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{K2.FX.draw(c,time,layer)}catch(e){ERR('swfx '+layer,e)}finally{c.fillRect=of;c.restore()}
  const ms=performance.now()-t0;G2.stats.fxMs+=ms;if(ms>G2.stats.fxMax)G2.stats.fxMax=ms};
function drawDome(){const D=G2.dome;if(!D||time>=D.end||G.zone!==D.zone)return;const a=Math.min(1,(D.end-time)/.5)*Math.min(1,(time-D.t0)/.3),pulse=.85+.15*Math.sin(time*3);
  const c=ctx;c.save();c.globalAlpha=a;const g=c.createRadialGradient(D.x,D.y-D.r*.25,D.r*.1,D.x,D.y,D.r);g.addColorStop(0,'rgba(200,220,255,.05)');g.addColorStop(.8,'rgba(170,200,255,.12)');g.addColorStop(1,'rgba(220,235,255,.28)');
  c.fillStyle=g;c.beginPath();c.ellipse(D.x,D.y,D.r,D.r*.5,0,0,6.283);c.fill();c.strokeStyle='rgba(225,238,255,'+(.55*pulse)+')';c.lineWidth=2.5;c.stroke();
  c.strokeStyle='rgba(200,220,255,'+(.35*pulse)+')';c.lineWidth=1.5;c.beginPath();c.ellipse(D.x,D.y-D.r*.42,D.r*.98,D.r*.9,0,Math.PI,2*Math.PI);c.stroke();c.restore()}
let inDraw=false;
function noSpinView(fn){const sv=window.SPINVIEW;if(!sv)return fn();const ok=sv.ok;sv.ok=()=>false;try{return fn()}finally{sv.ok=ok}}
function hookPuppet(){const U=window.PUPPET;if(!U||U._swsk2Hook)return;const _d=U.draw;if(typeof _d!=='function'||!window.drawCombo)return;U._swsk2Hook=1;
  U.draw=function(c,x,y,sc,fac,pose){const A=G2.A;if(inDraw||!A||!held()||P.dead)return _d.apply(this,arguments);
    const t0=performance.now();inDraw=true;try{const p=poseAt(A,time);p.lunge=0;return noSpinView(()=>window.drawCombo(c,x,y,sc,fac,p))}
    finally{inDraw=false;const ms=performance.now()-t0;G2.stats.drawMs+=ms;G2.stats.draws++;if(ms>G2.stats.maxMs)G2.stats.maxMs=ms}};}
setInterval(()=>{try{hookPuppet()}catch(e){ERR('hookPuppet',e)}},300);
try{const _b=drawBeacons;drawBeacons=function(){const r0=_b.apply(this,arguments);try{if(backN!==rafN){backN=rafN;drawDome();if(G2.fxLive)fxDraw(ctx,'back')}}catch(e){ERR('draw back',e)}return r0}}catch(e){ERR('hook back',e)}
try{const _t=drawTexts;drawTexts=function(){const r0=_t.apply(this,arguments);try{if(G2.fxLive){fxDraw(ctx,'front');if(!G2.A&&time-G2.lastEnd>1.6){try{K2.FX.clear()}catch(_){}G2.fxLive=false}}}catch(e){ERR('draw front',e)}return r0}}catch(e){ERR('hook front',e)}
{let lt=0;const loop=()=>{const n=performance.now();if(G2.A&&lt){const fr=G2.stats.frames;fr.push(+(n-lt).toFixed(1));if(fr.length>900)fr.shift()}lt=n;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
try{if(typeof loadZone==='function'){const o=loadZone;loadZone=function(){try{G2.A=null;G2.dome=null;K2.FX.clear()}catch(_){}return o.apply(this,arguments)}}}catch(e){ERR('hook zone',e)}
console.info('[SWSK2] r295 ready, Balance placeholders '+(G2.bal?'on':'off'));
})();

