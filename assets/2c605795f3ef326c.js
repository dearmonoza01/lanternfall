
/* holy331 r2 (cloud Code, 8 Dec 2026). DeaRz 8 Dec 14:46 UTC in the Code thread: "ผ่าน ลงเกมเลย" = the new holy staff skills (Motion buff r4 + attack r5 with
   Art pack holy_skills_r2/pack_r1) go into the game. Numbers = Balance proposal balance/holy_support_r1/BALANCE_holy_support_r1.md (Lv4, not formally approved).
   The 8 new skills REUSE the keys, cooldown ids, slots and unlock rows of the p319 holy kit, so slot maps, lessons and the easy-play rule keep working:
     attack : h_jl = ลำแสงอรุณ, h_lant = ระฆังพิพากษา, h_seal = โซ่แสงตรึง, h_ring = สุริยะแตก (h_sr ฝนหอกศักดิ์สิทธิ์ untouched)
     support: h_heal = แสงฟื้นฟู, h_bless = วงแสงอรุณ, h_ward = ม่านพิทักษ์, h_mana = เร่งมานา (h_halo stays in the window and the slots, r2)
   The game is single-player, so "everyone in range" is the hero for now. Poses = the existing holy clips (shot / slam / buff / aura).
   Damage and status only where the effect reaches (ground ellipse, depth x2). Bosses take the damage but no stun / pull / knockback.
   Needs p319 (window.HOLYK), STF, HOLYW, C182 and window.__HOLY331 (picture paths). Place after the holy scripts and BEFORE groundfresh329.
   Off: ?holy331=off (= the old holy skills). Debug: window.HOLY331 */
(function(){'use strict';
var Q=String(location.search); if(/[?&]holy331=off\b/.test(Q)) return;
var M=window.HOLY331={ver:'holy331-r2',ok:false,err:null,casts:{},hits:{},heal:0,stuns:0,kbs:0,list:[]};
try{
var HK=window.HOLYK,R=window.STF,HW=window.HOLYW,W=window.__WSK,SA=window.__STFA,D=window.__HOLY331;
if(!HK||!HK.ok||!R||!R.cfg||!R.skills||!R.hcast||!HW||!W||!SA||!SA.icons||!D||!window.C182||typeof hitEnemy!=='function'){M.err='missing parts';return;}
var CFG=R.cfg,SKB=R.skills,TAU=6.2832,KL=.5;
var GOLD='#ffd36b',CREAM='#fff6dc',AMB='#ffb347',PINK='#ffc7a8',HEALC='#b8f07a',SKY='#7fd0ff';
function clk(){return typeof time==='number'?time:performance.now()/1000;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function seg(t,a,b){return clamp((t-a)/(b-a),0,1);}
function eo(x){return 1-Math.pow(1-clamp(x,0,1),3);}
function liveE(e){return !!(e&&!e.dead&&e.hp>0&&!e.sprGhost&&!e.dev&&!e.removed);}
function isBoss(e){return !!(e&&(e.boss||(e.m&&e.m.boss)||e.isBoss||(typeof MOBS!=='undefined'&&MOBS[e.type]&&MOBS[e.type].boss)));}
function holyOn(){return !!(HW.on&&typeof P!=='undefined'&&P&&P.weapon&&P.weapon.t==='staff');}
function gd(ax,ay,bx,by){return Math.hypot(ax-bx,(ay-by)/KL);}
function inR(e,x,y,r){return gd(e.x,e.y,x,y)<=r+(e.sz||16)*.6;}
function pasOn(k){try{var c=CFG[k],u=(W.cfg&&W.cfg.unlock)||[1,10,15,20,25];return holyOn()&&((P.lvl|0)>=u[Math.min(c.row|0,u.length-1)]);}catch(_){return false;}}
function faithK(){return 1+(pasOn('h_faith')?(CFG.h_faith.heal||0):0);}
/* ---------- numbers (Balance proposal, Lv4). Support cd / MP are written as BASE so that the easy-play rule (cd x0.5, MP -40 %) lands on the table. ---------- */
var N={
 h_jl:{name:'ลำแสงอรุณ',ic:'a1',mp:20,cd:6,lock:.66,clip:'shot',len:580,hw:36,mul:1.4,t:[.27,.36,.45],push:20,kb:115},
 h_lant:{name:'ระฆังพิพากษา',ic:'a2',mp:24,cd:14,lock:.84,clip:'buff',range:420,rr:[130,175,215],mul:1.6,t:[.33,.45,.57],stun:1.0},
 h_seal:{name:'โซ่แสงตรึง',ic:'a3',mp:26,cd:16,lock:.84,clip:'slam',dist:365,r:195,mul:1.7,tPull:.27,t:[.36,.48,.60],pull:.62,hold:.75},
 h_ring:{name:'สุริยะแตก',ic:'a4',mp:35,cd:20,lock:.9,clip:'aura',r1:405,r2:513,m1:3.0,m2:4.0,t:[.42,.60],kb:120,stun:1.0},
 h_heal:{name:'แสงฟื้นฟู',ic:'s1',mp:33,cd:12,lock:.66,clip:'shot',pct:[.28,.08,.08],t:[.33,.42,.51]},
 h_bless:{name:'วงแสงอรุณ',ic:'s2',mp:50,cd:24,lock:.84,clip:'slam',r:338,pct:.10,t:[.24,.42,.60]},
 h_ward:{name:'ม่านพิทักษ์',ic:'s3',mp:50,cd:50,lock:.84,clip:'buff',r:338,sh:.15,shDur:8,def:.15,atk:.10,spd:.10,dur:15,t:.33},
 h_mana:{name:'เร่งมานา',ic:'s4',mp:0,cd:180,lock:.9,clip:'aura',mpNow:.15,regen:2.0,dur:60,t:.60}};
var pc=function(v){return Math.round(v*1000)/10;};
var DESC={
 h_jl:function(c){return 'ยิงลำแสงตรงยาว '+c.len+' px ทะลุทุกตัวในแนว 3 ฮิต × '+pc(c.mul)+'% ลูกแสง 5 ลูกแตกออกแล้วรวมกลับระเบิด · ฮิตสุดท้ายกระเด็น '+c.kb+' px';},
 h_lant:function(c){return 'ระฆังแสงตกใส่กลุ่มมอนที่หนาแน่นสุดในระยะ '+c.range+' px 3 ฮิต × '+pc(c.mul)+'% วงกว้างขึ้นทุกฮิต ('+c.rr.join(' / ')+' px) · ฮิต 1 และ 3 มึน '+c.stun+' วิ';},
 h_seal:function(c){return 'กางตราแสงข้างหน้า '+c.dist+' px รัศมี '+c.r+' px โซ่แสงดึงมอนในวงเข้ากลางแล้วตรึง '+c.hold+' วิ · 3 ฮิต × '+pc(c.mul)+'%';},
 h_ring:function(c){return 'ดวงอาทิตย์ตกแตกรอบตัว คลื่นแรก '+pc(c.m1)+'% รัศมี '+c.r1+' px กระเด็น '+c.kb+' px · คลื่นสอง '+pc(c.m2)+'% รัศมี '+c.r2+' px มึน '+c.stun+' วิ';},
 h_heal:function(c){return 'เสาแสงฮีลคนที่เลือดน้อยสุดในระยะ (ตอนนี้คือตัวเรา) '+pc(c.pct[0])+'% ของ HP สูงสุด แล้วฮีลตามอีก 2 ครั้ง ครั้งละ '+pc(c.pct[1])+'%';},
 h_bless:function(c){return 'ปักคทา วงแสงรัศมี '+c.r+' px คลื่นฮีล 3 ระลอก ระลอกละ '+pc(c.pct)+'% ของ HP สูงสุด ให้ทุกคนในวงรวมตัวเรา';},
 h_ward:function(c){return 'โล่แสงคลุมทุกคนในระยะ '+c.r+' px กันดาเมจ '+pc(c.sh)+'% ของ HP สูงสุด '+c.shDur+' วิ · ป้องกัน +'+pc(c.def)+'% โจมตี +'+pc(c.atk)+'% ความเร็ว +'+pc(c.spd)+'% นาน '+c.dur+' วิ';},
 h_mana:function(c){return 'เติมมานาทันที '+pc(c.mpNow)+'% ของ MP สูงสุด แล้วมานาฟื้นเร็วขึ้น +'+pc(c.regen)+'% นาน '+c.dur+' วิ';}};
var MINE={};
for(var k in N){(function(k){var c=CFG[k],n=N[k];if(!c||!SKB[k])throw new Error('no '+k);MINE[k]=1;
  c.name=n.name;c.mp=n.mp;c.cd=n.cd;c.lock=n.lock;c.clip=n.clip;delete c.ext;c.buff=0;c.aimArea=(k==='h_seal'||k==='h_jl')?1:0;c.h331=1;
  var src=D.icons&&D.icons[n.ic];if(src&&SA.icons[c.ic])SA.icons[c.ic]={src:src};
  var s=SKB[k];s.name=n.name;s.desc=function(){return DESC[k](n)+' · Lv4 (ตัวเลขทดสอบ)';};s.cost=function(){return {mp:c.mp,cd:c.cd};};if(src)s.icon=function(){return SA.icons[c.ic].src;};})(k);}
/* the easy-play table capped hkMana at 13 s; the new เร่งมานา is 90 s live */
try{if(window.CDEASY196&&CDEASY196.CAP)delete CDEASY196.CAP.hkMana;}catch(_){}
/* r2: keep (was: remove) รัศมีอรุณ from the holy window and from the slots */
function patchLine(){try{var L=W.lines&&W.lines.staff;if(!L||!L.holy)return false;L._h331=1;
  var S=R.slots,ch=false;if(S&&S.map){if(ch){try{S.save();}catch(_){}try{buildBar();}catch(_){}try{if(typeof buildTouchSkills==='function')buildTouchSkills();}catch(_){}}}
  return true;}catch(e){M.err='line '+e.message;return false;}}
setInterval(patchLine,300);
/* ---------- pictures ---------- */
var IM={};for(var pk in (D.pieces||{})){var im=new Image();im.decoding='async';im.src=D.pieces[pk];IM[pk]=im;}
function okI(k){var i=IM[k];return i&&i.complete&&i.naturalWidth>0?i:null;}
var GL={};function glowS(col){return GL[col]||(GL[col]=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,col);r.addColorStop(.3,col+'bb');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return c;})());}
function glow(col,x,y,w,h,a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);ctx.drawImage(glowS(col),x-w/2,y-h/2,w,h);ctx.restore();}
function pic(k,x,y,w,o){var i=okI(k);if(!i)return false;o=o||{};var h=w*i.naturalHeight/i.naturalWidth*(o.sy||1);ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.globalAlpha=clamp(o.a==null?1:o.a,0,1);if(o.add)ctx.globalCompositeOperation='lighter';
  ctx.drawImage(i,-w*(o.ax==null?.5:o.ax),-h*(o.ay==null?.5:o.ay),w,h);ctx.restore();return true;}
function gring(x,y,r,col,a,lw){if(a<=0||!(r>1))return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);ctx.strokeStyle=col;ctx.lineWidth=lw||3;ctx.beginPath();ctx.ellipse(x,y,r,r*KL,0,0,TAU);ctx.stroke();ctx.restore();}
function gdisc(x,y,r,col,a){if(a<=0||!(r>1))return;ctx.save();ctx.translate(x,y);ctx.scale(1,KL);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);ctx.drawImage(glowS(col),-r,-r,r*2,r*2);ctx.restore();}
/* cast circle = the painted clock (gear rim, tick face, 2 racing hands), laid flat under the hero */
function clock(x,y,r,age,a,blue){if(a<=0)return;var col=blue?SKY:GOLD;gdisc(x,y,r*1.15,col,.45*a);ctx.save();ctx.translate(x,y);ctx.scale(1,KL);
  var face=okI('clock_clockFace'),rim=okI(blue?'clock_gearRimBlue':'clock_gearRim'),hd=okI('clock_hands');
  if(face&&rim&&hd){ctx.globalAlpha=clamp(a,0,1);ctx.save();ctx.rotate(-age*5);ctx.drawImage(face,-r*.93,-r*.93,r*1.86,r*1.86);ctx.restore();ctx.save();ctx.rotate(age*3.2);ctx.drawImage(rim,-r*1.06,-r*1.06,r*2.12,r*2.12);ctx.restore();
    var hs=[[age*14,r*1.7],[age*3.5+1.3,r*1.15]];for(var i=0;2>i;i++){var w=hs[i][1],h=w*hd.naturalHeight/hd.naturalWidth*1.6;ctx.save();ctx.rotate(hs[i][0]);ctx.drawImage(hd,-w/2,-h/2,w,h);ctx.restore();}}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(age*14)*r*.8,Math.sin(age*14)*r*.8);ctx.stroke();}
  ctx.restore();}
function pillar(x,gy,w,H,a,col){if(a<=0||!(H>4))return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(a,0,1);var g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,col||'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(x-w/2,gy-H,w,H);ctx.restore();pic('holy_lightPillar',x,gy,w*.75,{ay:1,a:a*.9,add:1});glow(CREAM,x,gy,w*2.2,w*.9,a*.8);}
function tip(){var f=P.face||0;return {x:P.x+Math.cos(f)*16,y:P.y-56};}
/* ---------- damage, status ---------- */
function mkCtx(id,nh){var coef=(CFG.basic&&CFG.basic.coef)||3.4;var def={id:id,mode:'native',coefTotal:coef,flatTotal:0,weights:Array(nh||8).fill(1),maxTargets:99,targeting:'around',element:'Light',range:900};
  var c=C182.api.ctxFor('skill',id,def,{dt:'phys',lvScale:1,m0:1,reach:1400,cdId:id});c.el='Light';return c;}
var PAL={main:'#ffd36b',accent:'#fff2b8',core:'#fffbea',glow:'#ffa62e',dark:'#4a2e06',part:'feather'};
function deal(e,cx,m,k){var prev=C182.cur,r=0;C182.cur=cx;try{r=hitEnemy(e,m,{dt:'phys',pl:PAL,ctx:cx,kind:'orb',fx:P.x,fy:P.y})||0;}catch(er){M.err='dmg '+er.message;}finally{C182.cur=prev;}M.hits[k]=(M.hits[k]||0)+1;return r;}
function heal(v){if(!P||P.dead||!(v>0))return;var h0=P.hp;try{healP(Math.round(v*faithK()),false);}catch(_){P.hp=Math.min(P.maxHp,P.hp+Math.round(v));}M.heal+=P.hp-h0;}
function stun(e,sec){if(!liveE(e)||isBoss(e))return;var now=clk();if(e._h331st&&3>now-e._h331st)return;e._h331st=now;e.st=e.st||{};e.st.stun=Math.max(e.st.stun||0,sec);STARS.push({e:e,t0:now,d:sec});M.stuns++;}
var KB=[],STARS=[];
function knock(e,fx,fy,dist,dur){if(!liveE(e)||isBoss(e)||!(dist>0))return;var dx=e.x-fx,dy=(e.y-fy)/KL,L=Math.hypot(dx,dy)||1;KB.push({e:e,ux:dx/L,uy:dy/L*KL,d:dist,done:0,t0:clk(),dur:dur||.3});M.kbs++;}
function pullTo(e,x,y,frac,hold){if(!liveE(e)||isBoss(e))return;var dx=x-e.x,dy=y-e.y,L=Math.hypot(dx,dy)||1;KB.push({e:e,ux:dx/L,uy:dy/L,d:L*frac,done:0,t0:clk(),dur:.22});e.st=e.st||{};e.st.stun=Math.max(e.st.stun||0,hold);}
function stepKb(){var t=clk();KB=KB.filter(function(k){if(!liveE(k.e))return false;var u=Math.min(1,(t-k.t0)/k.dur),want=k.d*(1-Math.pow(1-u,3)),step=want-k.done;
  if(step>0){var n=Math.ceil(step/6);for(var i=0;n>i;i++){var s=step/n,nx=k.e.x+k.ux*s,ny=k.e.y+k.uy*s;if(typeof blocked==='function'&&blocked(nx,ny,(k.e.sz||16)*.5)){return false;}k.e.x=nx;k.e.y=ny;k.done+=s;}}return 1>u;});
  STARS=STARS.filter(function(s){return liveE(s.e)&&s.d>t-s.t0;});}
/* ---------- cast ---------- */
var LOCK=0;
function refuse(c,why){try{textAt(P.x,P.y-62,c.name+': '+why,'#ffe7a6',13);}catch(_){}return false;}
function lockT(range){try{var t=window.TLOCK&&TLOCK.e;if(liveE(t)&&Math.hypot(t.x-P.x,t.y-P.y)<=range+(t.sz||16))return t;}catch(_){}return null;}
function nearest(range){var b=null,bd=1e9;for(var i=0;enemies.length>i;i++){var e=enemies[i];if(!liveE(e))continue;var d=Math.hypot(e.x-P.x,e.y-P.y);if(range+(e.sz||16)>=d&&bd>d){bd=d;b=e;}}return b;}
function aimAng(range){try{if(R.aimOv)return Math.atan2(R.aimOv.y-P.y,R.aimOv.x-P.x);}catch(_){}var e=lockT(range)||nearest(range);if(e)return Math.atan2(e.y-P.y,e.x-P.x);
  try{var a=aimPoint(range);if(a&&isFinite(a.x)&&Math.hypot(a.x-P.x,a.y-P.y)>4)return Math.atan2(a.y-P.y,a.x-P.x);}catch(_){}return P.face||0;}
function pay(k){var c=CFG[k];P.mp-=c.mp;P.cds[c.id]=c.cd;var now=clk();LOCK=now+c.lock;M.casts[k]=(M.casts[k]||0)+1;try{if(c.clip)HW.pose(c.clip);}catch(_){}return now;}
function cast(k){var c=CFG[k],n=N[k];if(!holyOn())return refuse(c,'ต้องถือคทาพระ');if(LOCK>clk())return refuse(c,'กำลังร่าย');
  var L={k:k,x:P.x,y:P.y,ev:{},n:n};
  if(k==='h_jl'){L.ang=aimAng(n.len);P.face=L.ang;L.cx=mkCtx(c.id,4);L.orbs=[];for(var i=0;5>i;i++)L.orbs.push({s:(i-2)/2,ph:Math.random()*TAU});}
  else if(k==='h_lant'){var best=null,bn=-1;for(var i=0;enemies.length>i;i++){var e=enemies[i];if(!liveE(e)||Math.hypot(e.x-P.x,e.y-P.y)>n.range+(e.sz||16))continue;var cnt=0;for(var j=0;enemies.length>j;j++)if(liveE(enemies[j])&&inR(enemies[j],e.x,e.y,n.rr[0]))cnt++;
      if(cnt>bn||(cnt===bn&&best&&Math.hypot(best.x-P.x,best.y-P.y)>Math.hypot(e.x-P.x,e.y-P.y))){bn=cnt;best=e;}}
    if(!best)return refuse(c,'ไม่มีมอนในระยะ '+n.range+' px');L.tx=best.x;L.ty=best.y;P.face=Math.atan2(best.y-P.y,best.x-P.x);L.cx=mkCtx(c.id,4);}
  else if(k==='h_seal'){var a=aimAng(n.dist+n.r),dd=n.dist;var e2=!R.aimOv&&(lockT(n.dist+n.r)||nearest(n.dist+n.r));if(e2)dd=Math.min(n.dist,Math.hypot(e2.x-P.x,e2.y-P.y));
    L.tx=P.x+Math.cos(a)*dd;L.ty=P.y+Math.sin(a)*dd;P.face=a;L.cx=mkCtx(c.id,4);L.held=[];}
  else if(k==='h_ring'){L.cx=mkCtx(c.id,3);L.fol=1;}
  else L.fol=1;
  L.t0=pay(k);M.list.push(L);return true;}
var _hc=R.hcast;R.hcast=function(k){try{if(MINE[k])return cast(k);}catch(e){M.err='cast '+e.message;return false;}return _hc.apply(this,arguments);};
try{var _up=updPlayer;updPlayer=function(){var lock=LOCK>clk()&&P&&!P.dead,x0=P.x,y0=P.y;var r=_up.apply(this,arguments);if(lock&&!P.dash){P.x=x0;P.y=y0;P.vx=0;P.vy=0;}return r;};}catch(e){M.err='upd '+e.message;}
try{var _ba=basicAttack;basicAttack=function(){if(LOCK>clk())return;return _ba.apply(this,arguments);};}catch(e){M.err='basic '+e.message;}
if(typeof loadZone==='function'){var _lz=loadZone;loadZone=function(){try{LOCK=0;M.list=[];KB=[];STARS=[];}catch(_){}return _lz.apply(this,arguments);};}
/* ---------- buffs ---------- */
var B={ward:null,mana:null};
function pop(txt,col,dy){try{textAt(P.x,P.y-70-(dy||0),txt,col,14);}catch(_){}}
function wardOn(n){wardOff();var amt=Math.round(P.maxHp*n.sh);B.ward={left:amt,end:clk()+n.shDur};P.shield=Math.max(0,P.shield||0)+amt;
  P.buffs.hkWard={t:n.dur,max:n.dur,pl:{main:GOLD,accent:CREAM},name:n.name,def:n.def,atk:n.atk,matk:n.atk,speed:n.spd,h331:1};try{if(typeof recalc==='function')recalc();}catch(_){}
  pop('ป้องกัน ↑',GOLD,0);setTimeout(function(){pop('โจมตี ↑',AMB,0);},180);setTimeout(function(){pop('ความเร็ว ↑','#bff3ff',0);},360);}
function wardOff(){var b=B.ward;if(!b)return;B.ward=null;try{P.shield=Math.max(0,(P.shield||0)-Math.max(0,b.left));}catch(_){}}
function manaOn(n){var add=Math.round(P.maxMp*n.mpNow),m0=P.mp;P.mp=Math.min(P.maxMp,P.mp+add);try{textAt(P.x,P.y-56,'+'+Math.round(P.mp-m0)+' MP',SKY,16);}catch(_){}
  B.mana={end:clk()+n.dur,k:1+n.regen};P.buffs.hkMana={t:n.dur,max:n.dur,pl:{main:SKY,accent:'#e8f8ff'},name:n.name,h331:1};pop('มานาฟื้น +'+pc(n.regen)+'% '+n.dur+' วิ',SKY,18);}
try{var _mr=C182.mpRegen;if(typeof _mr==='function')C182.mpRegen=function(){var v=_mr.apply(this,arguments);try{if(B.mana&&B.mana.end>clk()&&holyOn())v*=B.mana.k;}catch(_){}return v;};}catch(e){M.err='regen '+e.message;}
try{var _hp=hurtPlayer;hurtPlayer=function(){var sh0=P.shield||0;var r=_hp.apply(this,arguments);try{var b=B.ward;if(b){var used=Math.max(0,sh0-(P.shield||0));if(used>0){b.left-=used;if(0>=b.left)B.ward=null;}}}catch(_){}return r;};}catch(e){M.err='hurt '+e.message;}
/* ---------- step ---------- */
function once(L,id,at,t,fn){if(t>=at&&!L.ev[id]){L.ev[id]=1;try{fn();}catch(e){M.err='ev '+id+' '+e.message;}}}
function lane(L,fn){var n=L.n,ca=Math.cos(L.ang),sa=Math.sin(L.ang);for(var i=0;enemies.length>i;i++){var e=enemies[i];if(!liveE(e))continue;var dx=e.x-L.x,dy=(e.y-L.y)/KL,sx=sa/KL,nl=Math.hypot(ca,sx),ux=ca/nl,uy=sx/nl;
  var al=dx*ux+dy*uy,pp=Math.abs(-dx*uy+dy*ux),len=n.len*nl;if(al>=-10&&len+(e.sz||16)*.6>=al&&n.hw+(e.sz||16)*.6>=pp)fn(e);}}
function step(){var now=clk();if(B.ward&&now>=B.ward.end)wardOff();if(B.mana&&now>=B.mana.end)B.mana=null;stepKb();
  for(var q=0;M.list.length>q;q++){var L=M.list[q],t=now-L.t0,n=L.n,k=L.k;if(L.fol&&P){L.x=P.x;L.y=P.y;}
    if(k==='h_jl'){for(var i=0;3>i;i++)(function(i){once(L,'h'+i,n.t[i],t,function(){var cx=0,cy=0,cn=0;lane(L,function(e){deal(e,L.cx,n.mul,k);cx+=e.x;cy+=e.y;cn++;if(2>i){if(!isBoss(e))knock(e,L.x,L.y,n.push,.12);}else knock(e,L.x,L.y,n.kb,.42);});
        if(i===2){L.bx=cn?cx/cn:L.x+Math.cos(L.ang)*n.len*.6;L.by=cn?cy/cn:L.y+Math.sin(L.ang)*n.len*.6*KL*1.4;L.bt=now;try{shake(4);}catch(_){}}});})(i);
      if(L.bx==null&&t>=n.t[0]){var sx=0,sy=0,sn=0;lane(L,function(e){sx+=e.x;sy+=e.y;sn++;});L.px=sn?sx/sn:L.x+Math.cos(L.ang)*n.len*.6;L.py=sn?sy/sn:L.y+Math.sin(L.ang)*n.len*.6;}}
    else if(k==='h_lant'){for(var i=0;3>i;i++)(function(i){once(L,'h'+i,n.t[i],t,function(){for(var j=0;enemies.length>j;j++){var e=enemies[j];if(liveE(e)&&inR(e,L.tx,L.ty,n.rr[i])){deal(e,L.cx,n.mul,k);if(i!==1){e._h331st=0;stun(e,n.stun);}}}try{shake(i===0?6:3);}catch(_){}});})(i);}
    else if(k==='h_seal'){once(L,'pull',n.tPull,t,function(){for(var j=0;enemies.length>j;j++){var e=enemies[j];if(liveE(e)&&inR(e,L.tx,L.ty,n.r)){L.held.push(e);pullTo(e,L.tx,L.ty,n.pull,n.hold);}}});
      for(var i=0;3>i;i++)(function(i){once(L,'h'+i,n.t[i],t,function(){for(var j=0;enemies.length>j;j++){var e=enemies[j];if(liveE(e)&&inR(e,L.tx,L.ty,n.r))deal(e,L.cx,n.mul,k);}try{shake(2);}catch(_){}});})(i);}
    else if(k==='h_ring'){once(L,'w1',n.t[0],t,function(){for(var j=0;enemies.length>j;j++){var e=enemies[j];if(liveE(e)&&inR(e,L.x,L.y,n.r1)){deal(e,L.cx,n.m1,k);knock(e,L.x,L.y,n.kb,.42);}}try{shake(8);}catch(_){}});
      once(L,'w2',n.t[1],t,function(){for(var j=0;enemies.length>j;j++){var e=enemies[j];if(liveE(e)&&inR(e,L.x,L.y,n.r2)){deal(e,L.cx,n.m2,k);e._h331st=0;stun(e,n.stun);}}try{shake(5);}catch(_){}});}
    else if(k==='h_heal'){for(var i=0;3>i;i++)(function(i){once(L,'h'+i,n.t[i],t,function(){heal(P.maxHp*n.pct[i]);});})(i);}
    else if(k==='h_bless'){for(var i=0;3>i;i++)(function(i){once(L,'h'+i,n.t[i],t,function(){heal(P.maxHp*n.pct);});})(i);}
    else if(k==='h_ward'){once(L,'on',n.t,t,function(){wardOn(n);});}
    else if(k==='h_mana'){once(L,'on',n.t,t,function(){manaOn(n);});}
    if(t>(k==='h_ward'?3.1:k==='h_mana'?1.6:1.5))L.dead=1;}
  M.list=M.list.filter(function(L){return !L.dead;});}
/* ---------- draw: ground layer ---------- */
function drawGround(){var now=clk();for(var q=0;M.list.length>q;q++){var L=M.list[q],t=now-L.t0,n=L.n,k=L.k,blue=k==='h_mana';
    clock(P.x,P.y+2,k==='h_ring'||k==='h_ward'||blue?78:68,t,seg(t,0,.1)*(1-seg(t,CFG[k].lock,CFG[k].lock+.25)),blue);
    if(k==='h_lant'){for(var i=0;3>i;i++){var u=seg(t,n.t[i],n.t[i]+.3);if(u>0&&1>u){gring(L.tx,L.ty,n.rr[i]*eo(u),CREAM,1-u,5);gdisc(L.tx,L.ty,n.rr[i]*eo(u),GOLD,.35*(1-u));}}
      var a=seg(t,.1,.3)*(1-seg(t,.7,1.0));gdisc(L.tx,L.ty,n.rr[0],AMB,.3*a);pic('holy_groundSunburst',L.tx,L.ty,n.rr[0]*1.7,{a:a*.8,sy:KL*1.0,add:1,rot:0});}
    else if(k==='h_seal'){var a=seg(t,.12,.27)*(1-seg(t,.95,1.25)),rr=n.r*eo(seg(t,.12,.3));gdisc(L.tx,L.ty,rr*1.05,GOLD,.4*a);gring(L.tx,L.ty,rr,CREAM,a,4);gring(L.tx,L.ty,rr*.66,GOLD,a*.8,2);
      ctx.save();ctx.translate(L.tx,L.ty);ctx.scale(1,KL);ctx.rotate(t*1.4);ctx.globalAlpha=clamp(a,0,1);var rim=okI('clock_gearRim');if(rim)ctx.drawImage(rim,-rr*.5,-rr*.5,rr,rr);ctx.restore();
      var w=seg(t,.03,.2);if(w>0&&1>seg(t,.3,.5)){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.8*(1-seg(t,.3,.5));ctx.strokeStyle=CREAM;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(L.x,L.y);ctx.lineTo(L.x+(L.tx-L.x)*w,L.y+(L.ty-L.y)*w);ctx.stroke();ctx.restore();}
      for(var i=0;3>i;i++){var u=seg(t,n.t[i],n.t[i]+.22);if(u>0&&1>u)gring(L.tx,L.ty,n.r*(.4+.6*eo(u)),CREAM,1-u,4);}}
    else if(k==='h_ring'){var w1=seg(t,n.t[0],n.t[0]+.35),w2=seg(t,n.t[1],n.t[1]+.4);
      if(w1>0&&1>w1){gdisc(L.x,L.y,n.r1*eo(w1),AMB,.5*(1-w1));gring(L.x,L.y,n.r1*eo(w1),CREAM,1-w1,7);pic('holy_groundSunburst',L.x,L.y,n.r1*1.6*eo(w1),{a:(1-w1)*.9,sy:KL,add:1});}
      if(w2>0&&1>w2){gdisc(L.x,L.y,n.r2*eo(w2),GOLD,.4*(1-w2));gring(L.x,L.y,n.r2*eo(w2),'#ffffff',1-w2,6);gring(L.x,L.y,n.r2*eo(w2)*.8,AMB,(1-w2)*.7,3);}}
    else if(k==='h_bless'){var a=seg(t,.15,.3)*(1-seg(t,.85,1.2));gdisc(L.x,L.y,n.r,HEALC,.28*a);gring(L.x,L.y,n.r*eo(seg(t,.15,.4)),CREAM,a*.9,3);
      for(var i=0;3>i;i++){var u=seg(t,n.t[i],n.t[i]+.35);if(u>0&&1>u){gring(L.x,L.y,n.r*eo(u),HEALC,1-u,5);gring(L.x,L.y,n.r*eo(u)*.7,PINK,(1-u)*.6,2);}}}
    else if(k==='h_heal'){var a=seg(t,.28,.36)*(1-seg(t,.7,1.0));gdisc(L.x,L.y,60,HEALC,.6*a);gring(L.x,L.y,46+20*seg(t,.3,.7),CREAM,a,3);}
    else if(k==='h_ward'){var a=seg(t,.3,.4)*(1-seg(t,2.6,3.0));gring(P.x,P.y+2,54,GOLD,a*.8,3);gdisc(P.x,P.y+2,64,GOLD,.25*a);}
    else if(k==='h_mana'){var a=seg(t,.1,.3)*(1-seg(t,1.0,1.4));gdisc(L.x,L.y,90,SKY,.35*a);}
    else if(k==='h_jl'){var a=seg(t,.24,.3)*(1-seg(t,.5,.7));if(a>0){var ex=L.x+Math.cos(L.ang)*n.len,ey=L.y+Math.sin(L.ang)*n.len;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*a;ctx.strokeStyle=AMB;ctx.lineWidth=n.hw*1.6*KL+8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(L.x,L.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();}}}}
/* ---------- draw: top layer ---------- */
function drawTop(){var now=clk();
  for(var q=0;M.list.length>q;q++){var L=M.list[q],t=now-L.t0,n=L.n,k=L.k,tp=tip();
    var tg=seg(t,.02,.12)*(1-seg(t,.3,.5));if(tg>0)glow(k==='h_mana'?SKY:CREAM,tp.x,tp.y,60*tg,60*tg,tg);
    if(k==='h_jl'){var a=seg(t,.24,.28)*(1-seg(t,.5,.68));if(a>0){var ex=tp.x+Math.cos(L.ang)*n.len,ey=tp.y+Math.sin(L.ang)*n.len+50;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
          var ws=[[26,AMB,.35],[14,GOLD,.6],[6,'#ffffff',.95]];for(var i=0;3>i;i++){ctx.globalAlpha=ws[i][2]*a;ctx.strokeStyle=ws[i][1];ctx.lineWidth=ws[i][0]*(1+.25*Math.sin(t*60));ctx.beginPath();ctx.moveTo(tp.x,tp.y);ctx.lineTo(ex,ey);ctx.stroke();}ctx.restore();glow(CREAM,tp.x,tp.y,80,80,a);}
      /* 5 orbs: leave the tip sideways at the shot, converge on one point at the last hit, burst there */
      var u=seg(t,n.t[0],n.t[2]);if(u>0&&L.bx==null&&L.px!=null){for(var i=0;5>i;i++){var o=L.orbs[i],sp=Math.sin(u*Math.PI)*120*o.s,x=tp.x+(L.px-tp.x)*eo(u)+(-Math.sin(L.ang))*sp,y=tp.y+(L.py-22-tp.y)*eo(u)+Math.cos(L.ang)*sp*KL-Math.sin(u*Math.PI)*30;
          if(!pic(i===2?'holy_orbBig':'holy_orbSmall',x,y,i===2?46:34,{rot:t*6+o.ph}))glow(CREAM,x,y,30,30,1);glow(GOLD,x,y,60,60,.7);}}
      if(L.bt){var b=seg(now-L.bt,0,.4);if(1>b){glow('#ffffff',L.bx,L.by-22,260*eo(b),260*eo(b),1-b);glow(GOLD,L.bx,L.by-22,380*eo(b),300*eo(b),(1-b)*.8);pic('holy_orbBig',L.bx,L.by-22,90+120*eo(b),{a:1-b,add:1,rot:b*3});}}}
    else if(k==='h_lant'){var bx=L.tx,by=L.ty,a,key,dy=0,sc=1;
      if(n.t[0]-.04>t){var f=seg(t,.12,n.t[0]-.04);a=f;key=.6>f?'holy_bell_forming':'holy_bell_full';dy=-170+40*f;sc=.6+.4*f;if(f>.85)dy=-130+130*seg(f,.85,1);}
      else if(n.t[2]>t){a=1;key='holy_bell_slam';dy=0;sc=1+.04*Math.sin(t*70);}
      else{a=1-seg(t,n.t[2],n.t[2]+.3);key='holy_bell_break';dy=0;sc=1+.15*seg(t,n.t[2],n.t[2]+.3);}
      if(a>0){pillar(bx,by,70,260*a,.5*a);glow(GOLD,bx,by+dy-110*sc,330*sc,330*sc,.55*a);if(!pic(key,bx,by+dy,210*sc,{ay:.99,a:a}))glow(CREAM,bx,by+dy-90,160,200,a);}}
    else if(k==='h_seal'){var a=seg(t,n.tPull-.05,n.tPull+.05)*(1-seg(t,n.tPull+n.hold,n.tPull+n.hold+.25));if(a>0){for(var i=0;L.held.length>i;i++){var e=L.held[i];if(!liveE(e))continue;var x0=L.tx,y0=L.ty,x1=e.x,y1=e.y-(e.sz||16),dx=x1-x0,dy=y1-y0,Ln=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),nn=Math.max(2,Math.round(Ln/26));
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4*a;ctx.strokeStyle=GOLD;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();
          for(var j=0;nn>j;j++){var u=(j+.5)/nn;pic('holy_chainLink',x0+dx*u,y0+dy*u,Ln/nn*1.45,{rot:ang,a:a,sy:j%2?.4:1});}
          pic('holy_chainLoop',e.x,e.y-(e.sz||16)*.9,(e.sz||16)*3.2,{a:a});}
        pillar(L.tx,L.ty,40,180,.5*a);}}
    else if(k==='h_ring'){var up=seg(t,.06,.36),fall=seg(t,.36,n.t[0]),a=seg(t,.06,.16)*(1-seg(t,n.t[0],n.t[0]+.12));if(a>0){var sy=P.y-150-30*up+170*eo(fall)*fall,s=(.5+.9*up)*(1+.06*Math.sin(t*40)),sx=P.x;
        glow(AMB,sx,sy,420*s,420*s,.6*a);pic('holy_corona2a',sx,sy,230*s,{rot:t*1.6,a:a,add:1});pic('holy_corona2b',sx,sy,230*s,{rot:-t*2.1,a:a,add:1});if(!pic('holy_sunCore',sx,sy,150*s,{a:a}))glow('#ffffff',sx,sy,150*s,150*s,a);}
      var fl=seg(t,n.t[0],n.t[0]+.3);if(fl>0&&1>fl){glow('#ffffff',P.x,P.y-30,700*eo(fl),420*eo(fl),(1-fl)*.9);pillar(P.x,P.y,120,340,(1-fl)*.8);}
      var f2=seg(t,n.t[1],n.t[1]+.3);if(f2>0&&1>f2)glow(GOLD,P.x,P.y-30,900*eo(f2),520*eo(f2),(1-f2)*.6);}
    else if(k==='h_heal'){var b=seg(t,.18,.33);if(b>0&&1>seg(t,.33,.45))glow(HEALC,tp.x+(P.x-tp.x)*b,tp.y-60*Math.sin(b*Math.PI),40,40,1);
      for(var i=0;3>i;i++){var u=seg(t,n.t[i],n.t[i]+(i?.3:.5));if(u>0&&1>u)pillar(P.x,P.y+4,i?40:64,(i?170:260)*eo(u*3),(1-u)*(i?.7:1),'rgba(214,248,160,.9)');}}
    else if(k==='h_bless'){for(var i=0;3>i;i++){var u=seg(t,n.t[i],n.t[i]+.35);if(u>0&&1>u)pillar(P.x,P.y+4,50,200*eo(u*3),(1-u)*.8,'rgba(214,248,160,.9)');}glow(PINK,P.x,P.y-30,160,120,.35*seg(t,.15,.3)*(1-seg(t,.8,1.1)));}
    else if(k==='h_ward'){var sb=seg(t,.21,.3)*(1-seg(t,.5,.75));if(sb>0)pillar(P.x,P.y-40,34,520,sb);
      var a=seg(t,.3,.42)*(1-seg(t,2.6,3.0));if(a>0){var dy=-90*(1-eo(seg(t,.3,.5))),s=1+.03*Math.sin(t*5);glow(GOLD,P.x,P.y-36+dy,170*s,170*s,.35*a);if(!pic('holy_shieldBubble',P.x,P.y-36+dy,120*s,{a:.5*a}))gring(P.x,P.y-36+dy,50,GOLD,a,3);
        for(var i=0;3>i;i++){var aa=t*2.6+i*2.094;glow(i===0?GOLD:i===1?AMB:'#bff3ff',P.x+Math.cos(aa)*46,P.y-36+Math.sin(aa)*18+dy,22,22,a);}}}
    else if(k==='h_mana'){var a=seg(t,.06,.3)*(1-seg(t,n.t,n.t+.4));if(a>0)for(var i=0;6>i;i++){var aa=t*7+i*1.047,rr=70*(1-seg(t,.3,n.t)*.75);glow(SKY,P.x+Math.cos(aa)*rr,P.y-40+Math.sin(aa)*rr*.4-30*seg(t,.3,n.t),26,26,a);}
      var f=seg(t,n.t,n.t+.5);if(f>0&&1>f){glow(SKY,P.x,P.y-36,260*eo(f),260*eo(f),(1-f)*.9);pillar(P.x,P.y+4,60,240*eo(f*2),(1-f)*.8,'rgba(150,215,255,.9)');}}}
  /* buffs that stay after the cast */
  try{if(B.mana&&P&&!P.dead&&holyOn()){var tt=now;for(var i=0;2>i;i++){var aa=tt*1.8+i*Math.PI;glow(SKY,P.x+Math.cos(aa)*24,P.y-8+Math.sin(aa)*9,12,12,.7);}}}catch(_){}
  /* stun stars */
  for(var i=0;STARS.length>i;i++){var s=STARS[i],e=s.e,tt=now-s.t0,fa=Math.min(1,tt/.1,(s.d-tt)/.15),x=e.x,y=e.y-(e.sz||16)*2.3-8+Math.sin(now*9)*2,f=(now*12)%2,kf=f%1;
    if(okI('holy_stunStars1')&&okI('holy_stunStars2')){pic('holy_stunStars1',x,y,52,{a:fa*(1>f?1-kf:kf)});pic('holy_stunStars2',x,y,52,{a:fa*(1>f?kf:1-kf)});}else glow(CREAM,x,y,30,14,fa);}}
/* ---------- hooks ---------- */
(function(){var o=update;update=function(dt){var r=o.apply(this,arguments);try{if(M.list.length||KB.length||STARS.length||B.ward||B.mana)step();}catch(e){M.err='tick '+e.message;}return r;};})();
if(typeof drawRaidTele==='function'){(function(){var o=drawRaidTele;drawRaidTele=function(){var r=o.apply(this,arguments);try{if(M.list.length&&P)drawGround();}catch(e){M.err='dg '+e.message;}return r;};})();}
(function(){var o=drawParts;drawParts=function(){var r=o.apply(this,arguments);try{if((M.list.length||STARS.length||B.mana)&&P)drawTop();}catch(e){M.err='dt '+e.message;}return r;};})();
M.N=N;M.cast=function(k){return R.cast?R.cast(k):cast(k);};M.buffs=B;M.ok=!M.err;
}catch(e){M.err='init '+e.message;M.ok=false;}
})();
