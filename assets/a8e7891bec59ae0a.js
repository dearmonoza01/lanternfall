
/* ---- r305: SWORD WINGS = the new SPECIAL skill ปีกดาบพิพากษา (Judgment Sword Wings), Motion demo r10 (DeaRz 2 Dec 05:05 UTC "Okเยี่ยม", 05:06 "12 hit ต่อเล่ม"). TEST. ?swordwings=off = the skill does not exist; ?swordwings=unlock = unlocked.
   8 Art swords (sword_fall_straight@2x) float behind the hero (3 looks: ?wingstyle=A|B|C, default A, DeaRz has not picked). When a monster is in range (420 px; Lv5+ 500 with ?wingsbal) the swords leave one by one (6 frames apart),
   each takes monster i mod n (nearest first), makes CFG.passes stab passes (a pass = a fast stab through the monster + a slow wide loop, 20 frames), hit frames 26 + 6i + 20k (the moment the blade crosses the monster = hit rule),
   then flies back to the (moving) hero. A sword whose monster died retargets the nearest living monster in range; with none its stab is lost. Leftover stabs are lost when the effect ends (CFG.lifeSec).
   Effect formulas = Motion's swordwings_fx_r1.js (r9; MD5 48916b17e91f60a1e1acc1534261065a) ported to live targets in game px (stage unit = 0.27 px, the hammer r13 scale). Everything that can change with Motion's next file is in WINGS305.cfg.
   Damage: % of the held weapon's basic hit through hitEnemy (like Dragon Hunter), crit per hit, no knockback, no element. NUMBERS = Balance proposal (?wingsbal on) / my neutral placeholder (?wingsbal=off): UNAPPROVED. Easy rule 'u' (cd x0.5 min 15 s, damage x0.8, MP x0.6) through CDEASY196.
   Own namespace: window.WINGS305 / WINGS305_IMG only. ---- */
(function(){'use strict';
const Q=String(location.search),W=window.WINGS305={ver:'wings-r305',on:!/[?&]swordwings=off\b/.test(Q),ok:true,err:null,unlocked:/[?&]swordwings=unlock\b/.test(Q),A:null,lvOv:null,uses:0,log:[],stats:{casts:0,hits:0,misses:0,retarget:0,lost:0,bursts:0,sparks:0,drawMs:0,drawMax:0,frames:0}};
if(!W.on)return;
const ERR=(w,e)=>{W.err=w+': '+((e&&e.message)||e);try{console.error('[WINGS305]',w,e)}catch(_){}};
const BAL=!/[?&]wingsbal=off\b/.test(Q);W.bal=BAL;
/* ---------------- ONE config table (Motion's timing + Balance's numbers; change here) ---------------- */
const CFG=W.cfg={
  swords:8,passes:12,            /* r10: 12 passes per sword = 96 hits (r9 was 8 = 64) */
  P:0.6,stabFrac:0.22,cross:0.11,/* pass 20 frames; the stab ends at 22 % of a pass, the blade crosses the monster at 11 % */
  stagger:0.18,T0:0.366,         /* sword i leaves 6 frames after sword i-1; the volley can start 0.366 s after the swords appear (effect age 0 = cast frame 6) */
  appear:0.18,returnSec:0.3,lifeSec:10.1,/* effect life: Motion's 7.7 s (8 passes) + 80 frames */
  L:400,DL:1.35,S:0.27,mFloat:0.364,mFly:0.49,
  lock:420,lock5:500,            /* lock range px; Lv5+ perk 500 (?wingsbal) */
  total:BAL?1200:1000,           /* total % of one basic hit per cast at Lv4 (curve A), split evenly over swords x passes (Balance r1: 64 x 18.75 = 1200; kept 1200 over 96 hits = 12.5 each; neutral placeholder 1000) */
  cd:30,mp:40,                   /* base cooldown / MP (Balance); the easy rule turns cd into 15 s and MP x0.6 */
  burstR:80,burstPct:.5,         /* Lv10 perk (?wingsbal): each sword's LAST stab bursts r80 for 50 % of a stab */
  easyDmg:0.8,hitFlash:.12};
Object.defineProperties(CFG,{hits:{get(){return CFG.swords*CFG.passes}},hitCap:{get(){return CFG.swords*CFG.passes}}});
const NEED=[20,30,45,65,90,120,160,210,270];   /* uses per level step, same table as the game's proficiency (PROF) */
const K2=0.5/0.27;                              /* Motion's ART scale constant: stage units per 2x art px */
const TAU=Math.PI*2,eo=x=>{x=x<0?0:x>1?1:x;return 1-Math.pow(1-x,3)},cl=x=>x<0?0:x>1?1:x,sm=x=>x*x*(3-2*x);
const HA=()=>window.HMSK&&HMSK.api;
const curveA=L=>{try{return HA().curveA(L)}catch(_){return L<=1?.7:L>=10?1.78:.7+(L-1)*(.3/3)}};
const mpOf=(b,L)=>{try{return HA().mpOf(b,L)}catch(_){return b}};
/* ---------------- level by use (same rule as the other special skills) ---------------- */
const charKey=()=>{try{if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur])return CH.cur+':'+(CH.list[CH.cur].name||'')}catch(_){}return 'solo'};
const UK='lf_wings305_uses';
function loadUses(){try{const o=JSON.parse(localStorage.getItem(UK)||'{}');W.uses=+o[charKey()]||0}catch(_){W.uses=0}}
function saveUses(){try{const o=JSON.parse(localStorage.getItem(UK)||'{}');o[charKey()]=W.uses;localStorage.setItem(UK,JSON.stringify(o))}catch(_){}}
W.level=()=>{if(W.lvOv!=null)return W.lvOv;let n=W.uses,L=1;for(const need of NEED){if(n>=need){n-=need;L++}else break}return Math.min(10,L)};
W.perHit=L=>CFG.total/CFG.hits*curveA(L!=null?L:W.level())*(window.CDEASY196&&CDEASY196.on?CFG.easyDmg:1);
W.range=L=>(BAL&&(L!=null?L:W.level())>=5)?CFG.lock5:CFG.lock;
/* ---------------- special-skill registration (the Thunder / Dragon Hunter way) ---------------- */
const ID='spWings';
W.cfgApi={MP:CFG.mp,CD:CFG.cd,MINLV:W.unlocked?0:99999};
W.api={on:true,ok:true,cfg:W.cfgApi};
W.unlock=(v)=>{W.unlocked=v!==false;W.cfgApi.MINLV=W.unlocked?0:99999;try{if(window.SPSK)SPSK.sig=''}catch(_){}return W.unlocked};
function reg(){try{if(typeof SK==='object'&&SK&&!SK[ID])SK[ID]={id:ID,name:'ปีกดาบพิพากษา',type:'spsk',cls:'novice',idx:65,cd:CFG.cd,mp:CFG.mp,m:0,dt:'phys',r:0,range:0,th:'spirit',glyph:'🗡'}}catch(e){ERR('reg',e)}
  try{const S=window.SPSK;if(S&&S.defs&&!S.defs.some(d=>d.id==='sw')){S.defs.push({id:'sw',name:'ปีกดาบพิพากษา',en:'Judgment Sword Wings',col:'#9fd8ff',lv:0,cd:CFG.cd,mp:CFG.mp,key:'—',npc:'ยังไม่เปิด (GM / ?swordwings=unlock)',api:()=>W.api,cdId:ID,
    desc:'ดาบ 8 เล่มลอยเป็นปีกด้านหลัง เมื่อมีมอนในระยะ ดาบพุ่งไปแทงทีละเล่ม วนกลับมาแทงซ้ำเล่มละ '+CFG.passes+' ครั้ง (รวม '+CFG.hits+' ฮิต)',
    full:'ใช้ได้ทุกอาวุธ ล็อกมอนในระยะ '+CFG.lock+' px (Lv5+ '+CFG.lock5+') ใกล้สุดก่อน ดาบเล่มที่ i เล่นมอนตัวที่ i mod n แต่ละเล่มแทง '+CFG.passes+' รอบ ฮิตเฉพาะตอนใบดาบผ่านตัวมอน (ตัวเลขชั่วคราว ยังไม่อนุมัติ: รวม '+CFG.total+'% ของฮิตปกติที่ Lv4 แบ่ง '+CFG.hits+' ฮิต, คูลดาวน์ '+CFG.cd+' วิ MP '+CFG.mp+') ปีกลอยอยู่จนจบ ไม่มีบัฟต่อเนื่อง'});S.sig=''}}catch(e){ERR('regdef',e)}
  try{const C=window.CDEASY196;if(C&&C.T&&!C.T[ID])C.T[ID]='u'}catch(_){}}
reg();setInterval(reg,1500);loadUses();
/* ---------------- icon (Art sword piece fanned; a code placeholder frame only) ---------------- */
const IMG=new Image();IMG.src=window.__WINGS305_IMG||'';
function iconUrl(){try{if(!IMG.complete||!IMG.naturalWidth)return null;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,70,8,64,64,70);gr.addColorStop(0,'#2a4f8a');gr.addColorStop(1,'#0c1830');g.fillStyle=gr;g.fillRect(0,0,128,128);
  for(let i=0;i<5;i++){const a=(-50+i*25)*Math.PI/180;g.save();g.translate(64,104);g.rotate(a);g.scale(.26,.26);g.drawImage(IMG,-64,-340);g.restore()}return c.toDataURL('image/png')}catch(_){return null}}
let ICON=null;
try{const o=skillIcon;skillIcon=function(id){if(id===ID){if(!ICON)ICON=iconUrl();if(ICON)return ICON}return o.apply(this,arguments)}}catch(e){ERR('hook icon',e)}
setInterval(()=>{try{if(window.SPSK&&SPSK.icons&&!SPSK.icons.sw){const u=ICON||(ICON=iconUrl());if(u){SPSK.icons.sw=u;SPSK.sig=''}}}catch(_){}},1200);
/* ---------------- geometry (Motion's formulas, live targets, game px) ---------------- */
const fwOf=()=>Math.cos(P.face||0)>=0?1:-1,S=CFG.S;
const styleOf=()=>{const m=Q.match(/[?&]wingstyle=([ABC])/i);return String(window.WINGSTYLE||(m&&m[1])||'A').toUpperCase()};
function slot(i,t){const Wd=styleOf(),open=eo(t/0.3),D2=Math.PI/180,fw=fwOf(),bx=-fw*30,by=-235;
  if(Wd==='A'){const side=i<4?1:-1,jj=i%4,beat=Math.sin(t*2.6-jj*0.35),e=(90-(16+jj*21)*open+(5+4*jj)*beat)*D2,d=(182+jj*14)*open,kx=side>0?1:0.6,dx=-fw*side*Math.cos(e)*kx,dy=-Math.sin(e)*(side>0?1:0.93);return [bx-fw*side*36+dx*d,by+45-(side<0?26:0)+dy*d,Math.atan2(dy,dx)]}
  if(Wd==='C'){const tl=(8+i*5.5)*D2+0.05*Math.sin(t*2.4-i*0.5),wv=18*Math.sin(t*3-i*0.6);return [bx-fw*(70+i*44*open),by-120+(i*i*3.3+wv*0.8)*open,Math.atan2(Math.cos(tl),-fw*Math.sin(tl))]}
  const ph=t*1.7*fw+i*TAU/8,r=(225+20*Math.sin(t*2.6+i*1.3))*open,cx0=bx-fw*110,cy0=by-40;return [cx0+Math.cos(ph)*r,cy0+Math.sin(ph)*r*0.86+10*Math.sin(t*3.1+i),ph+0.35*Math.sin(t*2.2+i)]}
const slotPx=(i,t)=>{const s=slot(i,t);return [P.x+s[0]*S,P.y+s[1]*S,s[2]]};
/* pass geometry relative to the target centre T (px): stab (u<stabFrac) then the slow wide loop */
function apos(i,ta,T){const P_=CFG.P,kk=Math.floor(ta/P_),u=ta/P_-kk,a0=(i*TAU/CFG.swords)+kk*(Math.PI+CFG.DL),Li=CFG.L*(0.8+0.45*((i*5)%8)/7);let a,c;
  if(u<CFG.stabFrac){const v=u/CFG.stabFrac;c=Math.cos(Math.PI*sm(v));a=a0}else{const w=(u-CFG.stabFrac)/(1-CFG.stabFrac),ws=sm(w);c=-(1+3.3*Math.sin(Math.PI*w));a=a0+CFG.DL*ws}
  return [T.x+Li*c*Math.cos(a)*S,T.y+Li*c*Math.sin(a)*0.62*S,kk,u]}
function atk(i,ta,T){const dT=0.006,pa=apos(i,Math.max(0,ta),T),p0=apos(i,Math.max(0,ta-dT),T),p1=apos(i,Math.min(CFG.passes*CFG.P-0.0005,ta+dT),T);return [pa[0],pa[1],Math.atan2(p1[1]-p0[1],p1[0]-p0[0]),pa[2],pa[3]]}
const alive=e=>e&&!e.dead&&e.hp>0&&!e.dev;
const cen=e=>({x:e.x,y:e.y-(e.sz||16)*.9});
/* state of sword i at effect age a: [x,y,ang,pass,u,flying] */
function st(A,i,a){const sw=A.sw[i],s=slotPx(i,a);if(A.V==null)return [s[0],s[1],s[2],-1,0,0];
  const t1=A.V+CFG.appear+i*CFG.stagger,tEnd=t1+CFG.passes*CFG.P,T=sw.T;if(a<t1-CFG.appear)return [s[0],s[1],s[2],-1,0,0];
  if(a<t1){const p=atk(i,0,T),q=eo((a-(t1-CFG.appear))/CFG.appear);return [s[0]+(p[0]-s[0])*q,s[1]+(p[1]-s[1])*q,s[2]+(p[2]-s[2])*q,-1,0,1]}
  if(a<tEnd){const p2=atk(i,a-t1,T);return [p2[0],p2[1],p2[2],p2[3],p2[4],1]}
  const q2=eo((a-tEnd)/CFG.returnSec),e=atk(i,CFG.passes*CFG.P-0.001,T);return [e[0]+(s[0]-e[0])*q2,e[1]+(s[1]-e[1])*q2,e[2]+(s[2]-e[2])*q2,CFG.passes,0,q2<1?1:0]}
/* ---------------- targets ---------------- */
function inRange(L){const r=W.range(L),o=[];for(const e of enemies){if(!alive(e))continue;const d=Math.hypot(e.x-P.x,e.y-P.y)-(e.sz||16)*.5;if(d<=r)o.push([d,e])}o.sort((a,b)=>a[0]-b[0]);return o.map(x=>x[1])}
function pickNearest(L,not){const l=inRange(L);return l.find(e=>e!==not)||l[0]||null}
/* ---------------- the volley ---------------- */
W.cast=function(opt){try{
  if(!(W.api.cfg.MINLV<=0)&&!W.unlocked){try{toast('ปีกดาบพิพากษา: ยังไม่เปิดใช้งาน')}catch(_){}return false}
  if(typeof P==='undefined'||P.dead||G.state!=='play')return false;if(W.A){try{toast('ปีกดาบกำลังทำงาน')}catch(_){}return false}
  if((P.cds[ID]||0)>0){try{toast('ปีกดาบพิพากษา: คูลดาวน์ '+Math.ceil(P.cds[ID])+' วิ')}catch(_){}return false}
  const L=W.level(),mp=mpOf(CFG.mp,L);if(P.mp<mp){try{toast('MP ไม่พอ')}catch(_){}return false}
  P.mp-=mp;P.cds[ID]=CFG.cd;      /* the easy rule (CDEASY196 type u) converts the cooldown and gives 40 % of the MP back */
  W.uses++;saveUses();W.stats.casts++;
  const A=W.A={t0:time+CFG.appear,L,zone:G.zone,V:null,perHit:W.perHit(L),sw:[],sparks:[],bursts:[],hits:0,miss:0,done:0,ended:false,ts:[]};
  for(let i=0;i<CFG.swords;i++)A.sw.push({i,tg:null,T:null,fired:new Uint8Array(CFG.passes)});
  W.log.push(['cast',L,+A.perHit.toFixed(2)]);if(W.log.length>80)W.log.shift();
  try{sfx('cast','sword')}catch(_){}return true}catch(e){ERR('cast',e);return false}};
function endA(why){const A=W.A;if(!A)return;W.A=null;let lost=0;for(const sw of A.sw)for(let k=0;k<CFG.passes;k++)if(!sw.fired[k])lost++;W.stats.lost+=lost;W.log.push(['end',why,A.hits,A.miss,lost]);if(W.log.length>80)W.log.shift()}
W.end=endA;
function tick(){const A=W.A;if(!A)return;try{
  if(P.dead||G.zone!==A.zone||G.state!=='play'){endA(P.dead?'dead':'map');return}
  const a=time-A.t0;if(a<0)return;if(a>CFG.lifeSec){endA('life');return}
  if(A.V==null&&a>=CFG.T0){const ms=inRange(A.L);if(ms.length){A.V=a;A.ts=ms.slice(0,CFG.swords);for(const sw of A.sw){sw.tg=ms[sw.i%ms.length];sw.T=cen(sw.tg)}}}
  if(A.V==null)return;
  for(const sw of A.sw){const i=sw.i;if(alive(sw.tg))sw.T=cen(sw.tg);
    const t1=A.V+CFG.appear+i*CFG.stagger;
    for(let k=0;k<CFG.passes;k++){if(sw.fired[k])continue;const tc=t1+k*CFG.P+CFG.cross*CFG.P;if(a<tc)break;
      sw.fired[k]=1;
      if(!alive(sw.tg)){const n=pickNearest(A.L,null);if(n){sw.tg=n;sw.T=cen(n);W.stats.retarget++}else{A.miss++;W.stats.misses++;continue}}
      /* the hit rule: the blade must really be at the monster when it crosses (it is, by construction; checked anyway) */
      const s=st(A,i,tc>a?a:tc),d=Math.hypot(s[0]-sw.T.x,s[1]-sw.T.y);if(d>(sw.tg.sz||16)*2+30){A.miss++;W.stats.misses++;continue}
      hit(A,sw,k)}}
  }catch(e){ERR('tick',e)}}
function dmg(e,pct,tag){try{hitEnemy(e,pct/100,{dt:'phys',kb:0,knk:1,wings:tag||1})}catch(er){ERR('hit',er)}}
function hit(A,sw,k){const e=sw.tg,pct=A.perHit;dmg(e,pct,'stab');A.hits++;W.stats.hits++;
  A.sparks.push({x:sw.T.x,y:sw.T.y,t:time,i:sw.i,k,ang:0});if(A.sparks.length>60)A.sparks.shift();W.stats.sparks++;
  if(BAL&&A.L>=10&&k===CFG.passes-1){let n=0;for(const o of enemies){if(!alive(o)||o===e)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<=CFG.burstR+(o.sz||16)*.5){dmg(o,pct*CFG.burstPct,'burst');n++}}
    A.bursts.push({x:sw.T.x,y:sw.T.y,t:time});W.stats.bursts++}}
try{const _u=update;update=function(dt){const r=_u.apply(this,arguments);tick();return r}}catch(e){ERR('hook update',e)}
/* ---------------- drawing ---------------- */
function glow(g,x,y,r,col,al){if(r<=0.5||al<=0.004)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+al.toFixed(3)+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
const CY='120,210,255',WHc='255,255,255',PINK='255,236,200',GOLD='255,200,90';
function drawSw(g,i,s,A,a,fly){const m=fly?CFG.mFly:CFG.mFloat,pop=cl((a-i*0.025)/0.18);if(pop<=0||!IMG.complete||!IMG.naturalWidth)return;
  glow(g,s[0],s[1],120*m*S*2.2,i%2?PINK:CY,0.5*pop);
  g.save();g.translate(s[0],s[1]);g.rotate(s[2]-Math.PI/2);g.translate(0,-175*m*K2*S);const sc=K2*S*m*(0.6+0.4*eo(pop));g.globalAlpha=Math.min(1,pop);g.scale(sc,sc);g.imageSmoothingEnabled=true;g.drawImage(IMG,-64,-26);g.restore()}
function drawLayer(g,layer){const A=W.A;if(!A)return;const t0=performance.now();const a=time-A.t0;if(a<0)return;const fw=fwOf();
  if(layer==='back'){
    /* lock rings under the targets + judgment circle under the hero */
    if(A.V!=null){const q0=cl((a-A.V)/0.2),seen=new Set();for(const sw of A.sw){const T=sw.tg;if(!alive(T)||seen.has(T))continue;seen.add(T);const x=T.x,y=T.y,ti=seen.size;g.strokeStyle='rgba('+GOLD+','+(0.8*q0).toFixed(3)+')';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y+3,150*S*1.0+3*Math.sin(a*9+ti),46*S+1.2*Math.sin(a*9+ti),0,0,TAU);g.stroke();
      for(let j=0;j<4;j++){const an=a*1.6+j*TAU/4+ti;g.fillStyle='rgba(255,255,255,'+(0.8*q0).toFixed(3)+')';g.beginPath();g.arc(x+Math.cos(an)*150*S,y+3+Math.sin(an)*46*S,2.4,0,TAU);g.fill()}}}
    g.strokeStyle='rgba('+CY+','+(0.6*cl(a/0.2)).toFixed(3)+')';g.lineWidth=2;g.beginPath();g.ellipse(P.x,P.y+2,210*S,64*S,0,0,TAU);g.stroke();glow(g,P.x-fw*30*S,P.y-235*S,330*S*eo(a/0.3),CY,0.3);
    for(let i=0;i<CFG.swords;i++){const s=st(A,i,a);if(s[5])continue;drawSw(g,i,s,A,a,false)}return}
  /* front: flying swords with light trails, stab sparks, Lv10 bursts */
  for(let i=0;i<CFG.swords;i++){const s2=st(A,i,a);if(!s2[5])continue;
    g.lineCap='round';for(let j=7;j>=1;j--){const pa=st(A,i,a-j*0.012),pb=st(A,i,a-(j-1)*0.012);if(!pa[5]||!pb[5])continue;g.strokeStyle='rgba('+(j%2?CY:WHc)+','+(0.5*(1-j/8)).toFixed(3)+')';g.lineWidth=(20*(1-j/9))*S*1.6;g.beginPath();g.moveTo(pa[0],pa[1]);g.lineTo(pb[0],pb[1]);g.stroke()}
    drawSw(g,i,s2,A,a,true)}
  for(let n=A.sparks.length-1;n>=0;n--){const sp=A.sparks[n],u=(time-sp.t)/CFG.hitFlash;if(u>=1){A.sparks.splice(n,1);continue}const r=((sp.i*3+sp.k)%7)/7;glow(g,sp.x,sp.y+30*S,150*S*(1-u*0.5),sp.i%2?PINK:CY,0.9*(1-u));
    for(let j=0;j<5;j++){const an=(j-2)*0.5+r*6,l0=30*S,l1=(30+190*eo(u))*S;g.strokeStyle='rgba(255,255,255,'+(0.95*(1-u)).toFixed(3)+')';g.lineWidth=(7*(1-u)+1)*S*1.4;g.beginPath();g.moveTo(sp.x+Math.cos(an)*l0,sp.y+30*S+Math.sin(an)*l0*0.6);g.lineTo(sp.x+Math.cos(an)*l1,sp.y+30*S+Math.sin(an)*l1*0.6);g.stroke()}}
  for(let n=A.bursts.length-1;n>=0;n--){const b=A.bursts[n],u=(time-b.t)/0.4;if(u>=1){A.bursts.splice(n,1);continue}const R=CFG.burstR*eo(u);g.strokeStyle='rgba('+GOLD+','+(0.9*(1-u)).toFixed(3)+')';g.lineWidth=4*(1-u)+1;g.beginPath();g.ellipse(b.x,b.y+4,R,R*0.5,0,0,TAU);g.stroke();glow(g,b.x,b.y,CFG.burstR*0.9*(1-u),WHc,0.7*(1-u))}
  const ms=performance.now()-t0;W.stats.drawMs+=ms;W.stats.frames++;if(ms>W.stats.drawMax)W.stats.drawMax=ms}
try{const _b=drawBeacons;drawBeacons=function(){const r0=_b.apply(this,arguments);try{drawLayer(ctx,'back')}catch(e){ERR('draw back',e)}return r0}}catch(e){ERR('hook back',e)}
try{const _t=drawTexts;drawTexts=function(){const r0=_t.apply(this,arguments);try{drawLayer(ctx,'front')}catch(e){ERR('draw front',e)}return r0}}catch(e){ERR('hook front',e)}
/* ---------------- slot / cast hooks, GM ---------------- */
for(const fn of ['castSkill','castSkillNow']){try{const o=window[fn];if(typeof o==='function')window[fn]=function(id){if(id===ID){return W.cast()}return o.apply(this,arguments)}}catch(_){}}
function freeIdx(){try{const used=new Set();for(const el of document.querySelectorAll('#bar .slot.wsk,#tSkills .tsk.wsk')){const i=+(el.dataset.i!==undefined?el.dataset.i:el.dataset.ti);if(i>=0)used.add(i)}const K=['1','2','3','4','5','6','7','8','q','e'];for(let i=0;i<P.slots.length;i++){if(K[i]==='r')continue;if(P.slots[i]==null&&!used.has(i))return i}}catch(e){ERR('freeIdx',e)}return -1}
const say=m=>{try{toast(m)}catch(_){}};
W.place=function(){try{const i=P.slots.indexOf(ID);if(i>=0){P.slots[i]=null;buildBar();try{saveGame()}catch(_){}say('ปีกดาบพิพากษา: ถอดออกจากช่อง');return true}
  if(!W.unlocked){say('ยังไม่เปิดใช้งาน');return false}const f=freeIdx();if(f<0){say('ไม่มีช่องว่าง');return false}P.slots[f]=ID;buildBar();try{saveGame()}catch(_){}say('ปีกดาบพิพากษา: ติดตั้งช่องสกิลแล้ว');return true}catch(e){ERR('place',e);return false}};
document.addEventListener('click',e=>{try{const t=e.target&&e.target.closest?e.target:null;if(!t)return;const sl=t.closest('[data-spslot]');let k=sl&&sl.dataset.spslot;if(!k&&t.closest('#spGo')&&window.SPSK)k=SPSK.sel;if(k!=='sw')return;e.stopImmediatePropagation();e.preventDefault();W.place();try{SPSK.sig=''}catch(_){}}catch(er){ERR('click',er)}},true);
setInterval(()=>{try{const i=P&&P.slots?P.slots.indexOf(ID):-1;for(const b of document.querySelectorAll('#wWpnSk [data-spslot="sw"]')){const tx=!W.unlocked?'🔒 ยังไม่เปิดใช้งาน':i>=0?'✔ อยู่ช่องสกิล · ถอด':'ติดตั้งลงช่องสกิล';if(b.textContent!==tx)b.textContent=tx;b.classList.toggle('on',i>=0);b.disabled=!W.unlocked}
  const go=document.getElementById('spGo');if(go&&window.SPSK&&SPSK.sel==='sw'){const tx=!W.unlocked?'🔒 ยังไม่เปิดใช้งาน':P.slots.indexOf(ID)>=0?'ถอดออกจากช่องสกิล':'ติดตั้งลงช่องสกิล';if(go.textContent!==tx)go.textContent=tx;go.disabled=!W.unlocked}}catch(_){}},400);
try{if(!window.__REAL||new URLSearchParams(location.search).get('gm')==='on'){const b=document.createElement('button');b.id='swGm';b.type='button';b.textContent='🗡 GM: ปีกดาบ';b.style.cssText='position:fixed;left:8px;bottom:118px;z-index:20;padding:4px 8px;border-radius:8px;border:1px solid #9fd8ff;background:rgba(10,24,48,.9);color:#cfeeff;font:700 11px system-ui;cursor:pointer';document.body.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();W.unlock(true);W.place()});for(const ev of ['pointerdown','mousedown','touchstart'])b.addEventListener(ev,e=>e.stopPropagation())}}catch(e){ERR('gm',e)}
})();

