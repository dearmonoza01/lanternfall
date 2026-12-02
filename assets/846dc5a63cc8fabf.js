
/* ---- r295: dgsk2-r295 = r294b + the hit rule with Motion's dagger hit areas (realTargets below; ?hitreal=off = r294b areas). ---- */
/* ---- dgsk2-r294 (TEST r294, 1 Dec 2026): TWIN DAGGER attack skills 1-4 = Motion's redesign r2 "combo, stealth, agile" (DeaRz passed 1 Dec 14:26 "Okเยี่ยม" / 14:27 "ผ่าน" / "ผ่านหมด ส่งเลย").
   Files (motion dagger_skills_r1, handoff r2): dgskills.js (motion data D[1..4]; its PUPPET.WEAPON_KF keys renamed to dgsk2_c / dgsk2_s in this build so the scythe skill poses stay),
   dgfx.js (violet smoke + toxic green effects, code-drawn PLACEHOLDER, not through VFX QA; kept under its own name here, window.SKFX stays the scythe one).
   1 เงาสังหาร / 2 ใบมีดพิษ / 3 พายุกริช / 4 ระเบิดควันพิษ. Names, icons, rows, keys, slots, unlocks, MP, cooldowns stay. Buffs, passives, the ult ราตรีพันเงา and the 3-click basic combo untouched.
   * timing: frames of 30 ms. Hits 7 / 8 / 9 / 8 on the handoff hit frames; effects on the handoff vfx frames; the game's shake() where the demo shakes.
   * chain: a dagger attack skill pressed after the running one passed its 'cut' frame starts at once from READY (any order); before = busy. From idle: 3 lead-in frames (0.09 s).
   * travel = the motion's lunge track x 0.1485 px per rig unit (the handoff's 0.55 x 0.27, so the handoff distances hold: dash 300 px, blinks 134 / 371 / 237 px, backflip 163 px), effects drawn at the hero's scale with their distances stretched to the real travel; walls (blocked()) stop it in 6 px steps, so a blink never leaves the hero inside a wall / water.
     Skill 3 hidden jump and skill 4 jump into the cloud are scaled to land on the locked target / the bomb point (demo: 193 / 190 px).
   * hide: inside the handoff hide ranges the hero is NOT drawn (body, shadow, aura), only the effects - the same switch as Blade Storm since 16 Nov (window.__DGHIDE; ?dghide=off shows
     the hero in every hide range, also the ult's). r294b: untouchable in the hide ranges of all four skills (Balance proposal, unapproved; ?dgbal=off = skills 1 and 3 only).
   * r294b: the 10 s cloud of skill 4 is drawn behind the hero (its front puffs move from the over-entities pass to the ground pass, same look); ?dgcloudback=off = r294 order.
   * NUMBERS = PLACEHOLDERS, NOT APPROVED: Balance per-hit PROPOSAL (Lv4 % of the dagger skill unit x curve A) unless ?dgbal=off (= even split of each skill's current total;
     skill 4 cloud ticks included, no lingering cloud). Easy rule CDEASY196 on top (ids dgShadow / dgBlades / dgStorm / dgSmoke are in its list).
   ?dgsk2=off = the dagger skills of r293. Debug: window.DGSK2 ---- */
(function(){'use strict';
const Q=String(location.search),SV=window.__DGSK2_SAVE||{};
const K2={def:window.comboDef,pose:window.comboPose,D:window.SCY_SKILLS,FX:window.SKFX};
for(const k of ['COMBO','COMBO_SOLO','SCY_SKILLS','comboDef','comboPose','comboQ','comboTotal','SKFX'])window[k]=SV[k];   /* scythe basic combo + scythe skill effects get their own back */
const G2=window.DGSK2={ver:'dgsk2-r295b',cloudBack:!/[?&]dgcloudback=off\b/.test(Q),on:!/[?&]dgsk2=off\b/.test(Q),bal:!/[?&]dgbal=off\b/.test(Q),err:null,A:null,post:null,lvOv:null,clips:K2,lastEnd:-99,fxLive:false,
  stats:{casts:[0,0,0,0,0],chains:0,refused:{},hits:0,dmg:0,hitLog:[],vfx:0,shakes:[],hidF:0,inv:0,wall:0,blocked:0,cloudStacks:0,dims:0,draws:0,drawMs:0,maxMs:0,fxMs:0,fxMax:0,frames:[]},
  cfg:{FT:.03,DEMO_SC:.55,SHK:.45,SHAKE:{venomFan:6,xBurst:9,plungeHit:13,smokeCloud:5,riseSlash:6,shadowDash:5},
    PXR:.1485,DASH:300,DASHW:70,BURSTR:90,CUTR:80,STRIP:220,STRIPW:90,PLUNGER:80,STORMR:300,SMOKERANGE:320,RETARGET:220}};
if(!G2.on)return;
const R=window.DGR,API=R&&R.api;
if(!K2.def||!K2.pose||!K2.D||!K2.FX||!R||!R.on||!API){G2.on=false;G2.err='dagger motion files / DGR api missing';return}
const ERR=(w,e)=>{G2.err=w+': '+((e&&e.message)||e);try{console.error('[DGSK2]',w,e)}catch(_){}};
const KS=['shadow','blades','storm','smoke'],NUM={shadow:1,blades:2,storm:3,smoke:4},KEY=['','shadow','blades','storm','smoke'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const held=()=>{try{return !!(P&&P.weapon&&P.weapon.t==='dagger')}catch(_){return false}};
const CFG=()=>R.cfg;
const DH=()=>window.__DGHIDE;
/* ---------------- numbers ---------------- */
const A10=[.70,.80,.90,1.00,1.15,1.25,1.36,1.48,1.61,1.78];
const per=(v4,L)=>Math.round(v4*A10[clamp(L|0,1,10)-1]*10+1e-6)/10;
const V4={shadow:{dash:50,after:50,burst:100},blades:{cut:40,fan:80},storm:{shadow:100,plunge:200},smoke:{burst:60,cut:30,rise:60}};
const lvOf=k=>{if(G2.lvOv)return G2.lvOv;try{const S=window.__SKUP;return S&&S.lv?Math.max(1,S.lv('dg_'+k)|0):1}catch(_){return 1}};
/* part of hit k of skill n */
function partOf(n,k){if(n===1)return k<3?'dash':k<6?'after':'burst';if(n===2)return k<6?'cut':'fan';if(n===3)return k<8?'shadow':'plunge';return k===0?'burst':k<7?'cut':'rise'}
/* per-hit % (100 = the dagger skill unit = DGR mul 1.0) */
function pctOf(n,k,L){const sk=KEY[n],c=CFG()[sk];
  if(G2.bal)return per(V4[sk][partOf(n,k)],L);
  if(n===1)return c.mul*100/7;if(n===2)return c.mul*2*100/8;if(n===3)return c.mul*8*100/9;return c.mul*c.ticks*100/8}
G2.table=()=>{const o={};for(const L of [1,4,5,10]){const r={};for(let n=1;n<=4;n++){const hs=K2.D[n].hits;let tot=0;const parts={};hs.forEach((_,k)=>{const p=pctOf(n,k,L);tot+=p;parts[partOf(n,k)]=+p.toFixed(1)});r[KEY[n]]=Object.assign(parts,{total:+tot.toFixed(1)})}o['Lv'+L]=r}return o};
const smokeR=L=>G2.bal?((window.HITREAL&&HITREAL.on)?351*FK():(L<5?180:225*(1+.03*(L-5)))):CFG().smoke.r;   /* r295: the 10 s cloud = Motion's r6 cut radius 351, no Lv growth (Balance 15:29) */
/* ---------------- clip clock ---------------- */
const FT=G2.cfg.FT;
const F0of=A=>A.mode==='solo'?-3:(A.n===1?-3:0);
const defOf=A=>K2.def(A.n,A.mode);
const frameAt=(A,t)=>F0of(A)+(t-A.T0)/FT;
function poseAt(A,t){const d=defOf(A),f=Math.min(frameAt(A,t),d.F1),q=clamp((f-d.F0)/(d.F1-d.F0),0,1);return K2.pose(A.n,q,A.mode)}
const hiddenAt=(n,f)=>(K2.D[n].hide||[]).some(h=>f>=h[0]&&f<h[1]);
function heroSc(){if(G2.sc)return G2.sc;try{const X=window.PUPPETX;return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560)}catch(_){return .1485}}
const fwOf=A=>Math.cos(A.face)>=0?1:-1;
/* r313 ?dagfit=off = r312: the dagger skills were drawn / moved / hit at the DEMO scale (0.1485 px per rig unit, 0.27 per stage unit) but the game hero is 0.745 of the demo hero (rig scale 0.1106), so everything was 1.34 x wider than the demo relative to the hero. FIT = effects, travel and hit areas use the hero scale. */
G2.fit=!/[?&]dagfit=off\b/.test(String(location.search||""));try{Object.defineProperty(G2.cfg,"PXR",{get(){return G2.fit?heroSc():.1485},set(v){},configurable:true})}catch(e){G2.err="dagfit "+e}
const FK=()=>G2.cfg.PXR/.1485;
/* ---------------- targets ---------------- */
const live=()=>enemies.filter(e=>API.liveE(e));
const szOf=e=>(e.sz||16);
function lineFrom(x,y,ang,len,w,max){const ca=Math.cos(ang),sa=Math.sin(ang);return live().map(e=>{const dx=e.x-x,dy=e.y-y;return {e,u:dx*ca+dy*sa,v:Math.abs(-dx*sa+dy*ca)}})
  .filter(o=>o.u>-10&&o.u<=len+szOf(o.e)*.5&&o.v<=w/2+szOf(o.e)*.5).sort((a,b)=>a.u-b.u).slice(0,max||99).map(o=>o.e)}
function around(x,y,R_,max){return live().map(e=>({e,d:Math.hypot(e.x-x,e.y-y)})).filter(o=>o.d<=R_+szOf(o.e)*.5).sort((a,b)=>a.d-b.d).slice(0,max||99).map(o=>o.e)}
function lockOf(A){let e=API.liveE(A.e)?A.e:null;if(!e&&A.n===3){e=API.nearestE(A.lx!=null?A.lx:P.x,A.ly!=null?A.ly:P.y,G2.cfg.RETARGET);if(e)A.e=e}if(e){A.lx=e.x;A.ly=e.y}return e}
function targets(A,k){const n=A.n,L=A.L,c=G2.cfg,part=partOf(n,k);
  if(n===1){if(part==='burst')return around(P.x,P.y,c.BURSTR);
    if(!A.dashSet){const nT=L>=5?2:1;let s=lineFrom(A.x0,A.y0,A.face,c.DASH,c.DASHW,99);const lk=API.liveE(A.e)?A.e:null;
      if(lk&&s.indexOf(lk)>0){s.splice(s.indexOf(lk),1);s.unshift(lk)}A.dashSet=s.slice(0,nT)}
    return A.dashSet.filter(e=>API.liveE(e))}
  if(n===2){if(part==='cut'){const lk=lockOf(A),o=around(P.x,P.y,c.CUTR);if(lk&&o.indexOf(lk)<0)o.unshift(lk);return o}
    return lineFrom(P.x,P.y,A.face,L>=5?c.STRIP*1.2:c.STRIP,c.STRIPW,99)}
  if(n===3){const lk=lockOf(A);if(part==='shadow')return lk?[lk]:[];const o=around(P.x,P.y,c.PLUNGER);if(lk&&o.indexOf(lk)<0)o.unshift(lk);return o}
  return around(A.cx,A.cy,A.R)}
/* ---------------- damage ---------------- */
/* ---------------- r295 hit rule (DeaRz 1 Dec 14:50 / 15:03-15:04 "ดูเรื่องสกิลโดนตัวม้อน" + "เพิ่มระยะการโดนเข้าไปแต่ไม่ต้องเยอะมาก") ----------------
   Motion's hit areas (dgskills.js r6, passed by DeaRz 15:28 UTC: fx = [type, tilt, centre offset, size] in stage units x 0.27 = game px, offset along the cast facing from the hero at that frame),
   used in both ?dgbal modes: S1 dash r165 round the moving hero, after-shadows r184 at 221 / 151 / 81 px behind the hero's end point, burst r305 at 151 behind;
   S2 cuts r184 at 40 ahead / 40 behind / r219 at 19 ahead (air), fan lane 32-718 px ahead half-width 70 (Balance Lv5: 84); S3 shadows r284 round the reappear point, plunge r305;
   S4 bomb burst r351 at the bomb point (hit when the bomb has landed, +0.04 s), cuts r351 round the cloud centre, rise r227. Effects (dgfx r6) drawn at the handoff scale 0.27 px per stage unit, clones hero-sized (330 stage = 89 px). Ground areas flattened like the drawn rings (depth / 2).
   ?dgbal on (Balance proposal) limits: S1 dash 1 monster (Lv5+: 2); S2 max 2 cut hits and 2 fan hits per monster per cast; S3 each shadow = locked monster + up to 2 others. ?hitreal=off = r294b areas. */
function realTargets(A,k,HR){const d=K2.D[A.n],h=d.hits[k],fx=d.fx[h]||['rad',0,0,400],n=A.n,L=A.L,part=partOf(n,k),ang=A.face,X=P.x,Y=P.y,S=G2.cfg.PXR/G2.cfg.DEMO_SC,lab='dagger S'+n+' f'+h+' '+part;
  let out=[];
  if(fx[0]==='box'){const l0=(fx[2]||0)*S,l1=l0+(fx[3]||0)*S,hw=(G2.bal&&L>=5)?84:70;HR.shape({k:'lane',x:X,y:Y,ang,l0,l1,hw,label:lab});out=HR.live().filter(e=>HR.inLane(e,X,Y,ang,l0,l1,hw)).map(e=>({e,d:HR.uOf(e,X,Y,ang)}))}
  else{let cx=X+Math.cos(ang)*(fx[2]||0)*S,cy=Y+Math.sin(ang)*(fx[2]||0)*S;if(n===4&&k<7&&A.cx!=null){cx=A.cx;cy=A.cy}const R=(fx[3]||400)*S;
    HR.shape({k:'c',x:cx,y:cy,r:R,vy:.5,label:lab});out=HR.live().filter(e=>HR.inC(e,cx,cy,R)).map(e=>({e,d:HR.dC(e,cx,cy)}))}
  out.sort((a,b)=>a.d-b.d);let tg=out.map(o=>o.e);
  if(G2.bal){
    if(n===1&&part==='dash'){const nT=L>=5?2:1;A.dashSet=A.dashSet||[];const keep=A.dashSet.filter(e=>tg.indexOf(e)>=0);const lk=API.liveE(A.e)?A.e:null;
      for(const e of (lk&&tg.indexOf(lk)>=0?[lk]:[]).concat(tg)){if(keep.length>=nT)break;if(keep.indexOf(e)<0&&(A.dashSet.length<nT||A.dashSet.indexOf(e)>=0))keep.push(e)}
      for(const e of keep)if(A.dashSet.indexOf(e)<0)A.dashSet.push(e);tg=keep}
    if(n===2){A.cnt=A.cnt||new Map();const key=part==='fan'?'f':'c';tg=tg.filter(e=>{const c=A.cnt.get(e)||{c:0,f:0};if(c[key]>=2)return false;c[key]++;A.cnt.set(e,c);return true})}
    if(n===3&&part==='shadow'){const lk=lockOf(A);const o=tg.filter(e=>e!==lk).slice(0,2);tg=(lk&&tg.indexOf(lk)>=0?[lk]:[]).concat(o)}}
  tg.forEach(e=>HR.shape({k:'hit',x:e.x,y:e.y}));return tg}function doHit(A,k,late){const n=A.n,HR=window.HITREAL,real=!!(HR&&HR.on);if(real&&!late&&n===4&&k===0){HR.after(.04,()=>doHit(A,k,1));return}if(real&&!late&&n===2&&k>=6&&A.fanAt&&time<A.fanAt){HR.after(A.fanAt-time,()=>doHit(A,k,1));return}   /* the thrown daggers must have landed */const pct=pctOf(n,k,A.L),tg=real?realTargets(A,k,HR):targets(A,k),part=partOf(n,k),x={};
  if(n===1)x.crit=1;if(n===2&&part==='fan')x.pz=1;
  let sum=0;for(const e of tg){const hp0=e.hp;let r=0;try{r=API.dmg(e,A.ctx,pct/100,x)||0}catch(er){ERR('hit',er)}G2.stats.hits++;G2.stats.dmg+=Math.max(0,r);sum+=Math.max(0,r);
    if(r>0)A.dealt.set(e,r)}
  const lg=G2.stats.hitLog;if(lg.length<400)lg.push({n,k,part,frame:K2.D[n].hits[k],late:!!late,frameNow:+frameAt(A,time).toFixed(2),t:+(time-A.T0).toFixed(3),targets:tg.length,pct:+pct.toFixed(1),L:A.L,
    hx:Math.round(P.x),hy:Math.round(P.y)});
  try{sfx('hit','dagger')}catch(_){}}
/* ---------------- cast ---------------- */
const busy=()=>{const A=G2.A;return !!(A&&frameAt(A,time)<K2.D[A.n].cut)};
function refuse(k,why){G2.stats.refused[why]=(G2.stats.refused[why]||0)+1;try{return API.refuse(k,why)}catch(_){return false}}
function start(k){const n=NUM[k],c=CFG()[k],L=lvOf(k);
  if(!API.canStart(k))return false;   /* dead / weapon / unlock / another DGR cast / cooldown / stun / MP: DGR's own checks and messages */
  const a=API.aimAt(k==='smoke'?G2.cfg.SMOKERANGE:k==='storm'?G2.cfg.STORMR:G2.cfg.DASH);let e=a.e,ang=a.ang;
  const prev=G2.A,chain=!!prev;
  const A={n,k,L,mode:chain?'chain':'solo',T0:time,hit:0,face:ang,id:(G2._id=(G2._id||0)+1),lun:null,zone:G.zone,px:P.x,py:P.y,x0:P.x,y0:P.y,lastF:-99,dealt:new Map(),
    ctx:API.mkCtx(c.id,K2.D[n].hits.length),tr:1,trF:null};
  A.ctx.el=c.el;
  if(n===3){if(!e||Math.hypot(e.x-P.x,e.y-P.y)>G2.cfg.STORMR+szOf(e))return refuse(k,'ไม่มีเป้าในระยะ '+G2.cfg.STORMR+' px');
    A.face=Math.atan2(e.y-P.y,e.x-P.x);A.tr=clamp(Math.hypot(e.x-P.x,e.y-P.y)/(193*FK()),.05,1.6);A.trF=[3,4]}
  else if(n===4){let dx=a.pt.x-P.x,dy=a.pt.y-P.y,dl=Math.hypot(dx,dy);const rg=G2.cfg.SMOKERANGE;if(dl>rg){dx*=rg/dl;dy*=rg/dl;dl=rg}if(dl<1){dx=Math.cos(ang)*190;dy=Math.sin(ang)*190;dl=190}
    A.face=Math.atan2(dy,dx);A.cx=P.x+dx;A.cy=P.y+dy;A.cd=dl;A.R=smokeR(L);A.tr=clamp(dl/(189*FK()),.05,1.7);A.trF=[5,6]}
  else if(e&&n===1&&Math.hypot(e.x-P.x,e.y-P.y)>G2.cfg.DASH+szOf(e))e=null;
  A.e=e;
  /* pay: MP then cooldown in the same tick (the easy rule converts the cooldown on write and refunds 40 % of the MP) */
  P.mp-=c.mp;P.cds[c.id]=c.cd;P.atkCd=0;
  try{if(window.DG3&&DG3.A)DG3.A=null}catch(_){}
  if(prev){G2.post=prev;G2.stats.chains++}
  G2.A=A;G2.stats.casts[n]++;P.face=A.face;
  try{sfx('swing','dagger')}catch(_){}
  return true}
G2.start=start;
R.castHook=function(k){try{if(!G2.on||!held())return undefined;
  if(busy())return refuse(k,'กำลังใช้สกิลอื่น');
  if(KS.indexOf(k)<0){if(G2.A){G2.post=G2.A;G2.A=null;G2.lastEnd=time}return undefined}   /* buff / ult after the cut frame: the dagger skill ends, DGR casts */
  return start(k)}catch(e){ERR('cast',e);return false}};
/* rows: new descriptions (the old ones describe the old moves) */
const DESC={
  shadow:L=>'TEST r294 ท่าใหม่ (Motion r2): หายตัว พุ่งทะลุ 300 px ฟัน 3 ที · เงาตามฟันซ้ำ 3 ที (ตัวเดิม) · รอยฟันระเบิด r90 ที่ปลายทาง · คริติคอลทุกฮิต · ฮิตละ '+pctOf(1,0,L).toFixed(0)+'% ระเบิด '+pctOf(1,6,L).toFixed(0)+'%',
  blades:L=>'TEST r294 ท่าใหม่ (Motion r2): วาร์ปฟัน 3 จุด (หน้า หลัง กลางอากาศ) จุดละ 2 ที ('+pctOf(2,0,L).toFixed(0)+'%) โดนเป้าที่ล็อก + รอบตัว r80 · ตีลังกาถอยซัดกริชพิษ 2 ฮิต ('+pctOf(2,6,L).toFixed(0)+'% + พิษ 1 ชั้น/ฮิต)',
  storm:L=>'TEST r294 ท่าใหม่ (Motion r2): หายตัว (โจมตีไม่โดน) เงา 8 ตัวฟันเป้าเดียว ตัวละ '+pctOf(3,0,L).toFixed(0)+'% แล้วโผล่จากฟ้าปักลง '+pctOf(3,8,L).toFixed(0)+'% (รอบ r80)',
  smoke:L=>'TEST r294 ท่าใหม่ (Motion r2): ปาระเบิดควัน (r'+Math.round(smokeR(L))+') หายเข้าไปฟันรัว 6 ที หมุนทะยานออก · ทุกฮิตโดนทุกตัวในควัน'+(G2.bal?' · ควันอยู่ 10 วิ ไม่มีดาเมจต่อเนื่อง: หลบ +20 มอนในควันพลาด 30% พิษ +1 ชั้น/วิ':' · ควันหายเมื่อจบท่า')};
function wireRows(){try{const SK=R.skills;if(!SK)return false;let n=0;for(const k of KS){const s=SK[k];if(!s||s._g2)continue;s._g2=1;n++;const od=s.desc;s.desc=()=>DESC[k](lvOf(k))+'\nตัวเลขชั่วคราว ยังไม่อนุมัติ'}return true}catch(e){ERR('rows',e);return false}}
{const iv=setInterval(()=>{if(wireRows())clearInterval(iv)},500)}
/* no basic attack while a dagger skill plays (its recover frames after 'cut' included) */
try{const _b=basicAttack;basicAttack=function(){if(G2.A&&held()){G2.stats.blocked++;return}return _b.apply(this,arguments)}}catch(e){ERR('hook basic',e)}
/* ---------------- skill 4: the lingering cloud (Balance proposal) ---------------- */
const CLOUDS=[];G2.clouds=CLOUDS;R.cloudBack=()=>G2.cloudBack;   /* r294b: DGR draws the front puffs of this cloud on the ground pass (behind the hero) */
function cloudStart(A){if(!G2.bal)return;const c=CFG().smoke,D4=API.D4_ON(),t0=time-D4;   /* DGR's smoke scene (same look, dodge +20, blind) with NO damage ticks; it bursts now */
  const s={k:'smoke',x:A.cx,y:A.cy,t0,r:A.R,dur:c.dur,ticks:0,tick:c.tick,mul:0,blind:c.blind,ctx:A.ctx,puffs:[],n:0,ev:{},g2:1};
  try{API.SCN.push(s)}catch(e){ERR('cloud',e)}
  CLOUDS.push({x:A.cx,y:A.cy,R:A.R,t0:time,end:time+c.dur,next:time+1,dealt:A.dealt,zone:G.zone})}
function cloudTick(){for(let i=CLOUDS.length-1;i>=0;i--){const C=CLOUDS[i];if(time>=C.end||G.zone!==C.zone){CLOUDS.splice(i,1);continue}
  while(time>=C.next&&C.next<=C.end){C.next+=1;let avg=0,nA=0;C.dealt.forEach(v=>{avg+=v;nA++});avg=nA?avg/nA:0;
    for(const e of around(C.x,C.y,C.R)){const base=C.dealt.get(e)||avg;if(base>0){try{API.pzAdd(e,base,1);G2.stats.cloudStacks++}catch(er){ERR('pz',er)}}}}}}
/* ---------------- per frame ---------------- */
function end(A){G2.post=A;G2.A=null;G2.lastEnd=time}
/* r295b (DeaRz 15:21 "ตอนเงานินจา ให้ตัวเท่าเราพอ"): shadow clones are drawn at the measured in-game hero height (the puppet is drawn once off screen at its game scale, its visible pixels measured); the clone figure is about 290 units tall at 1.0 */
function heroPx(){const sc=G2.sc||heroSc();if(G2.hp&&Math.abs(G2.hp.sc-sc)<1e-4)return G2.hp.px;let px=83*sc/.1106;
  try{const U=window.PUPPET,cv=document.createElement('canvas');cv.width=400;cv.height=400;const g=cv.getContext('2d'),p=(G2.lastPose||null);if(U&&U.draw&&p){(U._dgsk2Orig||U.draw).call(U,g,200,360,sc,1,p);const D=g.getImageData(0,0,400,400).data;let y0=999,y1=-1;for(let y=0;y<400;y++)for(let x=0;x<400;x+=2)if(D[(y*400+x)*4+3]>40){if(y<y0)y0=y;if(y>y1)y1=y}if(y1>y0)px=y1-y0+1}}catch(_){}
  G2.hp={sc,px};G2.stats.heroPx=px;return px}
function cloneSize(){try{const px=heroPx(),u=px/(G2.cfg.PXR/G2.cfg.DEMO_SC)/290;K2.FX.heroU(u);G2.stats.cloneU=+u.toFixed(3);G2.stats.clonePx=Math.round(u*290*(G2.cfg.PXR/G2.cfg.DEMO_SC))}catch(e){ERR('clone size',e)}}
function spawnFx(A,v){if(!A._cl){A._cl=1;cloneSize()}const r=G2.cfg.PXR/G2.cfg.DEMO_SC,o=G2.off||{x:0,y:0},fw=fwOf(A),oo={X:(P.x+o.x)/r,gy:(P.y+o.y)/r,fw};
  for(const kk in (v[2]||{}))oo[kk]=v[2][kk];const kx=1;for(const kk of ['dx','len','from','w'])if(typeof oo[kk]==='number')oo[kk]*=kx;   /* distances follow the real travel, sizes follow the hero */
  if(v[1]==='smokeCloud'){oo.dx=(A.cd||190)/r}   /* the cloud lands on the bomb point; its drawn size follows the real radius */
  if(v[1]==='venomFan')A.fanAt=time+((v[2]&&v[2].fl)||.05)+.025;   /* r295: last of the 5 daggers lands */
  try{K2.FX.spawn(v[1],time,oo);G2.stats.vfx++;G2.fxLive=true}catch(e){ERR('spawn '+v[1],e)}
  const sh=G2.cfg.SHAKE[v[1]];if(sh){try{shake(sh*G2.cfg.SHK)}catch(_){}if(G2.stats.shakes.length<120)G2.stats.shakes.push({n:A.n,type:v[1],frame:v[0]})}}
function tick(dt){try{if(typeof P==='undefined'||!P)return;cloudTick();
  const A=G2.A;if(!A)return;
  const t=time;let f=frameAt(A,t);const hid=hiddenAt(A.n,f);
  const stun=(()=>{try{return typeof stunned==='function'&&stunned()}catch(_){return false}})();
  if(P.dead||!held()||G.zone!==A.zone||G.state!=='play'||(stun&&!hid)){end(A);return}
  /* travel (lunge deltas x hero scale; hidden jumps of skills 3 / 4 scaled to the target) */
  try{const p=poseAt(A,t),lun=p.lunge||0;if(A.lun!=null){let dl=-(lun-A.lun)*G2.cfg.PXR;if(A.trF&&f>=A.trF[0]-1&&f<=A.trF[1]+1)dl*=A.tr;
      if(Math.abs(dl)>.01){const ca=Math.cos(A.face),sa=Math.sin(A.face),n=Math.ceil(Math.abs(dl)/6);
        for(let i=0;i<n;i++){const nx=A.px+ca*dl/n,ny=A.py+sa*dl/n;if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8)){A.wall=(A.wall||0)+1;G2.stats.wall++;break}A.px=nx;A.py=ny}}}A.lun=lun}catch(e){ERR('travel',e)}
  P.x=A.px;P.y=A.py;P.vx=0;P.vy=0;P.face=A.face;
  /* hide + untouchable */
  if(hid){const h=DH();if(h&&h.on){h.until=t+1e-6;G2.stats.hidF++}}
  /* untouchable from one frame (30 ms) before each hide range until its exact end (no tail after he reappears) */
  if(A.n===1||A.n===3||G2.bal){const h=(K2.D[A.n].hide||[]).find(r=>r[0]<=f+1&&r[1]>f);if(h){P.invT=Math.max(P.invT||0,Math.min(.12,(h[1]-f)*FT));G2.stats.inv++}}
  /* effects, then hits */
  const d=K2.D[A.n];
  for(const v of d.vfx){if(v[0]>A.lastF&&v[0]<=f+1e-6)spawnFx(A,v)}
  for(let k=A.hit;k<d.hits.length;k++){if(f>=d.hits[k]){doHit(A,k);A.hit=k+1;if(A.n===4&&k===0)cloudStart(A)}else break}
  A.lastF=f;
  const dd=defOf(A);
  if(f>=dd.F1){if(A.mode==='chain'&&A.n<4){A.mode='solo';A.T0=t-(f+3)*FT;A.lun=null;A.lastF=f}else end(A)}}catch(e){ERR('tick',e)}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick(dt);return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
let rafN=0;{const L=()=>{rafN++;requestAnimationFrame(L)};requestAnimationFrame(L)}let backN=-1;
const fxDraw=(c,layer)=>{const t0=performance.now(),r=G2.cfg.PXR/G2.cfg.DEMO_SC,of=c.fillRect;c.save();c.scale(r,r);
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){G2.stats.dims++;c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{K2.FX.draw(c,time,layer)}catch(e){ERR('dgfx '+layer,e)}finally{c.fillRect=of;c.restore()}
  const ms=performance.now()-t0;G2.stats.fxMs+=ms;if(ms>G2.stats.fxMax)G2.stats.fxMax=ms};
let inDraw=false;
function noSpinView(fn){const sv=window.SPINVIEW;if(!sv)return fn();const ok=sv.ok;sv.ok=()=>false;try{return fn()}finally{sv.ok=ok}}
function hookPuppet(){const U=window.PUPPET;if(!U||U._dgsk2Hook)return;const _d=U.draw;if(typeof _d!=='function'||!window.drawCombo)return;U._dgsk2Hook=1;
  U._dgsk2Orig=_d;U.draw=function(c,x,y,sc,fac,pose){if(inDraw||!held()||P.dead)return _d.apply(this,arguments);if(pose&&!G2.A)G2.lastPose=pose;
    G2.sc=sc;G2.off={x:x-P.x,y:y-P.y};const A=G2.A;if(!A)return _d.apply(this,arguments);
    const t0=performance.now();inDraw=true;try{const p=poseAt(A,time);p.lunge=0;
      const h=DH();if(h&&h.on&&hiddenAt(A.n,frameAt(A,time)))return null;   /* not drawn while hidden (normally drawPlayer is skipped already) */
      const al=(h&&h.on)?clamp(p.alpha==null?1:p.alpha,0,1):1;
      if(al<.999){c.save();c.globalAlpha*=al}
      try{return noSpinView(()=>window.drawCombo(c,x,y,sc,fac,p))}finally{if(al<.999)c.restore()}}
    finally{inDraw=false;const ms=performance.now()-t0;G2.stats.drawMs+=ms;G2.stats.draws++;if(ms>G2.stats.maxMs)G2.stats.maxMs=ms}};}
setInterval(()=>{try{hookPuppet()}catch(e){ERR('hookPuppet',e)}},300);
/* back layer behind the entities (once per rendered frame: the scene dims must not stack), front layer over them */
try{const _b=drawBeacons;drawBeacons=function(){const r0=_b.apply(this,arguments);try{if(G2.fxLive&&backN!==rafN){backN=rafN;fxDraw(ctx,'back')}}catch(e){ERR('draw back',e)}return r0}}catch(e){ERR('hook back',e)}
try{const _t=drawTexts;drawTexts=function(){const r0=_t.apply(this,arguments);try{if(G2.fxLive){fxDraw(ctx,'front');if(!G2.A&&time-G2.lastEnd>1.5){try{K2.FX.clear()}catch(_){}G2.fxLive=false}}}catch(e){ERR('draw front',e)}return r0}}catch(e){ERR('hook front',e)}
{let lt=0;const loop=()=>{const n=performance.now();if(G2.A&&lt){const fr=G2.stats.frames;fr.push(+(n-lt).toFixed(1));if(fr.length>900)fr.shift()}lt=n;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
/* zone change / death: drop the skill and the clouds */
try{if(typeof loadZone==='function'){const o=loadZone;loadZone=function(){try{G2.A=null;CLOUDS.length=0;K2.FX.clear()}catch(_){}return o.apply(this,arguments)}}}catch(e){ERR('hook zone',e)}
console.info('[DGSK2] r294b ready, Balance placeholders '+(G2.bal?'on':'off'));
})();

