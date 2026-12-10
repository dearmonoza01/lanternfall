
/* dgult333 r1 (cloud Code, 10 Dec 2026): twin dagger ULT "ราตรีพันเงา" = Motion's redesign r3.
   DeaRz in the Motion thread 10 Dec 2026 11:52 UTC: "ok ผ่าน" + "ให้ลงเกมจริงได้เลย". Source: motion/dagger_ult_r1 (ultfx.js r3, mk_ult.py skill data, HANDOFF_CODE_dagger_ult_r3.md).
   What it does: the cast of the dagger ult (DGR key 'ult', id dgUlt) is taken over here. Name, icon, slot, key, unlock, MP, cooldown and DAMAGE stay as they are
   (DGR.cfg.ult: shad = total of the shadow hits, cuts = number of hits (30, Lv5 40), fin = finisher, sure crit; all read at cast time).
   * clip: frames of 30 ms, 3 lead-in frames from idle (none when chained from a dagger skill that is back in READY), hero hidden frames 5-43, in the air 43-49, READY at frame 57 (other skills may start), idle at 65.
   * pool: centre = the aim point (locked / best monster, else the aim direction) at most DGR.cfg.ult.range px away; radius 1500 stage = 302 px at the hero scale (x cfg.r / 200, so Lv5 is +20 %).
     Any direction: the pool slides from the hero's feet to the centre; the moon hangs above it; the hero reappears 52 px beside the centre under the moon (walls stop the move in 6 px steps).
   * hits: cfg.cuts hits spread over frames 10-39 (30 hits = one per frame), every live monster inside the pool (ground ellipse, depth / 2); finisher at frame 49, radius x 1.1, sure crit.
   * untouchable: Balance PROPOSAL 10 Dec (balance/dagger_ult_r1/BALANCE_dagger_ult_r3_timing.md, awaits DeaRz): while hidden + in the air = frames 5-49 (240-1560 ms). ?dgultinv=old = the old "first 1 s" (cfg.inv).
   * the 4 shadows are the player's own hero as a dark violet shadow; each dash line is fixed when that shadow starts to rise (monsters move in the game).
   * effect layers: back (night, moon, pool, falling crescent) under the monsters, front over everything. No o.ang in Motion's effect: it is placed by the pool centre instead.
   Needs DGR (p300), DGSK2 (dagger skills 1-4: scale, hero hide switch, pose library) and PUPPET. Load after dash360_320 / dgshade; before groundfresh329 is fine.
   Off: ?dgult=off = the old ult. Debug: window.DGULT */
(function(){'use strict';
var Q=String(location.search||''),M=window.DGULT={ver:'dgult333-r1',on:!/[?&]dgult=off\b/.test(Q),err:null,A:null,stats:{casts:0,hits:0,fin:0,dmg:0,refused:0,wall:0,draws:0,fxMax:0,hitLog:[]},INVHIDE:!/[?&]dgultinv=old\b/.test(Q)};
if(!M.on)return;
var R=window.DGR,G2=window.DGSK2,U=window.PUPPET,API=R&&R.api;
if(!R||!R.on||!API||!G2||!G2.on||!G2.clips||!U||!U.WEAPON_KF||!U.pose){M.on=false;M.err='DGR / DGSK2 / PUPPET missing';return}
function ERR(w,e){M.err=w+': '+((e&&e.message)||e);try{console.error('[DGULT]',w,e)}catch(_){}}
var TAU=Math.PI*2,FT=0.03;
/* ---------------- helpers copied from the dagger effect library (dgfx_r11_game.js) ---------------- */
function cl(x){ return x<0?0:x>1?1:x; } function eo(x){ x=cl(x); return 1-Math.pow(1-x,3); } function ei(x){ x=cl(x); return x*x; }
function C(c,a){ return 'rgba('+c[0]+','+c[1]+','+c[2]+','+cl(a).toFixed(3)+')'; }
var VIO=[150,70,230], DEEP=[36,18,58], MID=[74,36,112], HL=[122,79,176], CY=[156,255,60], WH=[255,255,255], PINK=[214,176,255];
var LIFE={},SHAKE={},D={};
function dim(g,a){ if(a<=0.004) return; g.fillStyle='rgba(14,6,30,'+cl(a).toFixed(3)+')'; g.fillRect(-9000,-9000,18000,18000); }
function rng(s){ s=(Math.abs(s)%2147483646)+1; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
function glow(g,x,y,r,col,al){ if(r<=0.5||al<=0.004) return; var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,C(WH,al)); gr.addColorStop(0.3,C(col,al*0.75)); gr.addColorStop(1,C(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
function crescent(g,R,d,a,col,al){ var ex=R*Math.cos(a)+d, ey=R*Math.sin(a), Ri=Math.hypot(ex,ey), a2=Math.atan2(ey,ex); g.fillStyle=C(col,al); g.beginPath(); g.arc(0,0,R,-a,a); g.arc(-d,0,Ri,a2,-a2,true); g.closePath(); g.fill(); }
function moon(g,R,d,a,al){ crescent(g,R+10,d*1.5,a,DEEP,0.55*al); crescent(g,R,d,a,VIO,0.95*al); crescent(g,R,d*0.62,a*0.96,PINK,0.9*al); crescent(g,R+3,d*0.26,a*0.9,WH,al); }
function blob(g,x,y,r,al){ if(r<2||al<=0.01) return; var gr=g.createRadialGradient(x-r*0.25,y-r*0.35,r*0.1,x,y,r); gr.addColorStop(0,C(HL,0.5*al)); gr.addColorStop(0.4,C(MID,0.46*al)); gr.addColorStop(0.75,C(DEEP,0.3*al)); gr.addColorStop(1,C(DEEP,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
/* ---------------- Motion ultfx.js r3 (MD5 60d870ef..., 10 Dec 2026 12:00 UTC), game edits: hero picture, pool centre, monster list, fixed dash lines ---------------- */
// ===== ULT ราตรีพันเงา redesign r3 (Motion, 10 Dec 2026; DeaRz 09:52 UTC "แก้ไขสกิลมีดคู่ราตรีพันเงา ออกแบบสกิลใหม่ให้ดูหน่อย") =====
// One long effect 'thousandNight' spawned at clip frame 1. Times below are seconds after the spawn (frame f = (f-1)*0.03; ticks at frames 10..39, crash at frame 49).
// Stage units (x0.27 = demo px). Ground plane is drawn at ratio RY 0.5 (same as the demo hit test). No rune circles, no ground cracks.
// Shadow clones = the hero's own figure as a dark violet shadow, hero-sized (rules passed 1-2 Dec).
var NT={pool0:0.12,pool1:0.26,tick0:0.27,gap:0.03,n:30,gather:1.17,appear:1.26,fall0:1.35,crash:1.44,lift0:1.58};
LIFE.thousandNight=2.11; LIFE.moonCrashShake=0.1; SHAKE.moonCrashShake=16; SHAKE.thousandNight=3;
D.moonCrashShake=function(){};
var SHC={};
function nshade(k){ if(k in SHC) return SHC[k]; if(!window.drawCombo) return (SHC[k]=null);
  var def={a:[1,0.45],b:[1,0.35],r:[1,0.0909]}[k], W=680,H=620,ox=340,oy=560, c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d');
  var hk=U._dgsk2Orig&&U.draw!==U._dgsk2Orig?U.draw:null;
  try{ if(hk) U.draw=U._dgsk2Orig; var ps=G2.clips.pose(def[0],def[1],'solo'), pp=Object.create(ps); pp.lunge=0; pp.air=0; pp.alpha=1; pp.turn=0; window.drawCombo(x,ox,oy,window.SHADE_SC||0.55,window.SHADE_FACE||1,pp); }catch(e){ if(hk) U.draw=hk; return (SHC[k]=null); } if(hk) U.draw=hk;
  x.globalCompositeOperation='source-atop'; x.fillStyle='rgba(20,9,38,0.92)'; x.fillRect(0,0,W,H);
  var c2=document.createElement('canvas'); c2.width=W; c2.height=H; var y=c2.getContext('2d'); y.shadowColor='rgba(170,90,255,0.95)'; y.shadowBlur=16; y.drawImage(c,0,0); y.shadowBlur=5; y.shadowColor='rgba(225,190,255,0.95)'; y.drawImage(c,0,0);
  c2.ox=ox; c2.oy=oy; return (SHC[k]=c2); }
// one shadow clone, feet at (x,y), face 1 = looks toward +x. tail = smoke tail + ghost behind (dashing)
function nclone(g,x,y,face,al,k,tail){ if(al<=0.01) return; var im=nshade(k), i; g.save(); g.translate(x,y); g.scale(face,1);
  glow(g,0,-170,240,VIO,0.32*al);
  if(tail){ for(i=0;i<4;i++){ g.fillStyle=C(DEEP,0.3*al*(1-i/4)); g.beginPath(); g.ellipse(-100-i*75,-170+i*8,76-i*8,105-i*14,0,0,TAU); g.fill(); } }
  if(im){ g.globalAlpha*=Math.min(1,al); if(tail){ g.globalAlpha*=0.35; g.drawImage(im,-im.ox-46,-im.oy); g.globalAlpha/=0.35; } g.drawImage(im,-im.ox,-im.oy); }
  else { g.fillStyle=C([22,10,40],0.95*al); g.beginPath(); g.ellipse(0,-170,70,170,0,0,TAU); g.fill(); g.strokeStyle=C(VIO,0.8*al); g.lineWidth=5; g.stroke(); }
  g.restore(); }
function moonDisc0(g,r,al,age){ var gr=g.createRadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r), i; gr.addColorStop(0,C([255,250,255],al)); gr.addColorStop(0.7,C([226,204,255],al)); gr.addColorStop(1,C([170,120,240],al)); g.fillStyle=gr; g.beginPath(); g.arc(0,0,r,0,TAU); g.fill();
  [[0.3,-0.25,0.2],[-0.35,0.2,0.26],[0.1,0.45,0.14],[-0.15,-0.5,0.12]].forEach(function(c){ g.fillStyle=C([150,110,215],0.26*al); g.beginPath(); g.arc(c[0]*r,c[1]*r,c[2]*r,0,TAU); g.fill(); });
  g.save(); g.beginPath(); g.arc(0,0,r,0,TAU); g.clip(); for(i=0;i<3;i++){ var u=((age*(0.22+0.08*i)+i*0.37)%1), bx=-r*1.6+u*r*3.2, by=-r*0.5+i*r*0.45; g.fillStyle=C(DEEP,0.42*al*Math.sin(Math.PI*u)); g.beginPath(); g.ellipse(bx,by,r*0.9,r*0.15,0,0,TAU); g.fill(); } g.restore();
  g.strokeStyle=C(WH,0.85*al); g.lineWidth=6; g.beginPath(); g.arc(0,0,r,0,TAU); g.stroke(); }
function star4(g,x,y,s,rot,al){ if(al<=0.01||s<2) return; g.save(); g.translate(x,y); g.rotate(rot); g.fillStyle=C(WH,al); g.beginPath(); for(var i=0;i<8;i++){ var r=i%2?s*0.16:s, a=i*TAU/8; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fill(); g.restore(); }
D.thousandNight=function(g,o,age,k,layer){ var fw=o.fw, R=o.R||1500, cx0=o.cx, gy=o.cy, RY=0.5, my=gy-(o.mh||1350), MR=330, mx=cx0-fw*(o.mdx!=null?o.mdx:260), n=o.n||NT.n, gap=(NT.n-1)*NT.gap/Math.max(1,n-1), i, j, tc=age-NT.crash; // o.n = number of shadow hits (Lv5: 40); they always fill the same window as the 30
  var env=cl(age/0.15)*cl((o.life-age)/0.45), sd=o.r2[0][0]*50;
  function hsh(a){ var x=Math.sin(a*127.1+sd)*43758.5453; return x-Math.floor(x); }
  var pg=eo((age-NT.pool0)/(NT.pool1-NT.pool0)), shr=ei(cl((age-NT.lift0)/0.45)), pR=R*pg*(1-shr), pcx=o.X+(cx0-o.X)*pg, pcy=o.gy+(gy-o.gy)*pg, pa=cl((age-NT.pool0)/0.06)*cl((o.life-age)/0.2);
  var MS=MONS(), IN=MS.filter(function(m){ return Math.hypot(m.x-cx0,(m.gy-gy)*2)<R; });
  // r3 (DeaRz 10 Dec 2026 11:24 UTC "แก้ไข 4 ตัวนี้ยืนเฉยๆ"; r2 10:21 UTC "เงาเยอะเกิน ลดลงซัก 70%"): only 4 shadows and none of them stands still.
  // Each one rises out of the pool at the rim already crouched, dashes rim to rim through a monster, dives back into the pool where it lands and at the same moment
  // rises at another point of the rim for the next dash: 6 dashes each = 24, from every direction. The 30 hits stay.
  var NA=4, ND=6, DT=0.09, PER=0.145, STG=0.02, Rr=R*0.9, FH=350;
  function chain(s){ var Lc=[], k2, tr;
    for(k2=0;k2<ND;k2++){ var id=s+k2*NA, tk=NT.tick0+s*STG+k2*PER; if(o._ch[id]){ Lc.push(o._ch[id]); continue; } var a=id*2.399963+hsh(id)*0.5, A=[Math.cos(a)*Rr,Math.sin(a)*Rr], B=null;
      for(tr=0;tr<=IN.length&&!B;tr++){ var M; if(tr<IN.length){ var m=IN[(id+tr)%IN.length]; M=[m.x-cx0,(m.gy-gy)*2]; } else M=[(hsh(id+7)-0.5)*R*0.5,(hsh(id+13)-0.5)*R*0.5];
        var ux=M[0]-A[0], uy=M[1]-A[1], ul=Math.hypot(ux,uy)||1; ux/=ul; uy/=ul; var t2=-2*(A[0]*ux+A[1]*uy); if(t2>Rr*1.15||tr===IN.length) B=[A[0]+ux*t2,A[1]+uy*t2]; }
      var en={S:[cx0+A[0],gy+A[1]*RY],E:[cx0+B[0],gy+B[1]*RY],t:tk}; if(age>=tk-0.075) o._ch[id]=en; Lc.push(en); }
    return Lc; }
  var CH=[]; for(j=0;j<NA;j++) CH.push(chain(j));
  // a shadow partly sunk into the pool: dep = how deep (0 = standing on it, FH = gone), with a ripple and smoke where it goes through the surface
  function nsink(x,y,face,dep,al,sd2){ var q=cl(dep/FH); g.strokeStyle=C(VIO,0.7*al*Math.sin(Math.PI*cl(q*0.9+0.1))); g.lineWidth=7; g.beginPath(); g.ellipse(x,y,90+90*(1-q),(90+90*(1-q))*0.42,0,0,TAU); g.stroke();
    g.save(); g.beginPath(); g.rect(x-460,y-800,920,804); g.clip(); nclone(g,x,y+dep,face,al,'b',false); g.restore();
    for(var z=0;z<3;z++){ var uz=((age*3+hsh(sd2+z))%1); blob(g,x+(hsh(sd2+z*5)-0.5)*170,y-16-uz*150,56+46*uz,0.5*al*(1-uz)*Math.sin(Math.PI*cl(q*0.8+0.2))); } }
  if(layer==='back'){
    dim(g,0.7*env);
    if(tc>=0&&tc<0.14){ g.fillStyle=C([232,214,255],0.5*(1-tc/0.14)); g.fillRect(-9000,-9000,18000,18000); }
    // stars
    for(i=0;i<14;i++){ var r=o.r2[i+8]; star4(g,mx+(r[0]-0.5)*2700,my+(r[1]-0.5)*1000,16+18*r[2],age*0.8+i,0.8*env*(0.45+0.55*Math.sin(age*6+i*1.7))); }
    // the moon: rises, hangs, is cut in two at the crash
    var rise=eo(age/0.3), mA=cl(age/0.14), mY=my+380*(1-rise), mS=0.6+0.4*rise;
    if(tc<0){ glow(g,mx,mY,MR*2.7*mS*(1+0.05*Math.sin(age*5)),VIO,0.6*mA); g.save(); g.translate(mx,mY); g.scale(mS,mS); moonDisc0(g,MR,mA,age); g.restore(); }
    else if(tc<0.5){ var q=tc/0.5, ca=-0.55, ma=(1-q)*(1-q); glow(g,mx,my,MR*2.7*(1+0.4*q),VIO,0.6*ma);
      [-1,1].forEach(function(s){ g.save(); g.translate(mx,my); g.rotate(ca); g.translate(s*36*eo(q*2),s*(10+110*eo(q))); g.beginPath(); g.rect(-MR*1.3,s>0?0:-MR*1.3,MR*2.6,MR*1.3); g.clip(); g.rotate(-ca+s*0.12*q); moonDisc0(g,MR,ma,age); g.restore(); });
      var la=cl(1-tc/0.16); if(la>0){ g.save(); g.translate(mx,my); g.rotate(ca); g.strokeStyle=C(VIO,0.7*la); g.lineWidth=40*la; g.beginPath(); g.moveTo(-MR*1.7,0); g.lineTo(MR*1.7,0); g.stroke(); g.strokeStyle=C(WH,la); g.lineWidth=10*la+2; g.stroke(); g.restore(); } }
    // shadow pool on the ground
    if(pR>6){ g.save(); g.translate(pcx,pcy+6); g.scale(1,RY); var gr=g.createRadialGradient(0,0,pR*0.1,0,0,pR); gr.addColorStop(0,C([12,5,26],0.85*pa)); gr.addColorStop(0.7,C(DEEP,0.72*pa)); gr.addColorStop(0.92,C(MID,0.45*pa)); gr.addColorStop(1,C(MID,0)); g.fillStyle=gr; g.beginPath(); g.arc(0,0,pR,0,TAU); g.fill();
      for(i=0;i<3;i++){ var a0=age*(0.9+0.4*i)*(i%2?-1:1)+i*2.1; g.strokeStyle=C(HL,0.2*pa); g.lineWidth=pR*0.05; g.lineCap='round'; g.beginPath(); for(j=0;j<=20;j++){ var u2=j/20, rr=pR*(0.18+0.7*u2), aa=a0+u2*2.4; if(j) g.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr); else g.moveTo(Math.cos(aa)*rr,Math.sin(aa)*rr); } g.stroke(); }
      for(i=0;i<2;i++){ var a1=age*1.6+i*Math.PI; glow(g,Math.cos(a1)*pR*0.95,Math.sin(a1)*pR*0.95,pR*0.1,VIO,0.5*pa); }
      g.restore();
      for(i=0;i<18;i++){ var r3=o.r2[i], a2=i/18*TAU+age*0.25+r3[0], br=1+0.25*Math.sin(age*3+i); blob(g,pcx+Math.cos(a2)*pR*0.97,pcy+Math.sin(a2)*pR*0.97*RY-24,(100+80*r3[1])*br*Math.min(1,pR/420),0.6*pa); } }
    // the falling moon blade (behind the hero): forms at the blades, drops with the hero
    var tf=(age-NT.fall0)/(NT.crash-NT.fall0), x0=mx, y0=gy-(o.mh||1350)+30, x1=cx0, y1=gy-170, RB=560, ba=Math.atan2(y1-y0,x1-x0);
    function bladeAt(t,al){ var sB=t<0?0.35*eo((age-NT.appear-0.02)/0.07):0.35+0.65*eo(t*1.4), e=t<0?0:t, bx=x0+(x1-x0)*e, by=y0+(y1-y0)*e; g.save(); g.translate(bx,by); g.rotate(ba); g.translate(-RB*sB*0.8,0); moon(g,RB*sB,RB*0.5*sB,1.15,al); g.restore(); return [bx,by,sB]; }
    if(age>NT.appear+0.02&&tc<0){
      if(tf>0){ var e1=tf, bx1=x0+(x1-x0)*e1, by1=y0+(y1-y0)*e1, wv=RB*0.45*(0.35+0.65*eo(tf*1.4)), nx=-Math.sin(ba), ny=Math.cos(ba), ax0=x0-Math.cos(ba)*200, ay0=y0-Math.sin(ba)*200;
        g.fillStyle=C(VIO,0.3); g.beginPath(); g.moveTo(ax0,ay0); g.lineTo(bx1+nx*wv,by1+ny*wv); g.lineTo(bx1-nx*wv,by1-ny*wv); g.closePath(); g.fill(); g.fillStyle=C(PINK,0.35); g.beginPath(); g.moveTo(ax0,ay0); g.lineTo(bx1+nx*wv*0.3,by1+ny*wv*0.3); g.lineTo(bx1-nx*wv*0.3,by1-ny*wv*0.3); g.closePath(); g.fill();
        if(tf>0.3) bladeAt(tf-0.3,0.2); if(tf>0.15) bladeAt(tf-0.15,0.38); }
      var bb=bladeAt(tf,1); glow(g,bb[0]+Math.cos(ba)*RB*bb[2]*0.2,bb[1]+Math.sin(ba)*RB*bb[2]*0.2,RB*bb[2]*0.9,CY,0.35); }
    // ground shock after the crash: smoke ring rolling outward
    if(tc>=0&&tc<0.5){ var qs=tc/0.5, Rs=R*1.12*eo(qs); g.save(); g.translate(cx0,gy+6); g.scale(1,RY); g.strokeStyle=C(VIO,0.5*(1-qs)); g.lineWidth=110*(1-qs)+10; g.beginPath(); g.arc(0,0,Rs,0,TAU); g.stroke(); g.strokeStyle=C(WH,0.9*(1-qs)); g.lineWidth=16*(1-qs)+2; g.stroke(); g.restore();
      for(i=0;i<20;i++){ var r4=o.r2[i], a4=i/20*TAU+r4[0]; blob(g,cx0+Math.cos(a4)*Rs,gy+Math.sin(a4)*Rs*RY-30-90*qs*r4[1],130+130*qs,0.7*(1-qs)); } }
    return; }
  // ---------------- front layer
  var BH=150;
  for(j=0;j<NA;j++){ var Lc=CH[j], t0=Lc[0].t, ta=t0-0.07, te=Lc[ND-1].t+DT, tg=te+0.02, d, tau, S, E, dx, dy, p;
    // cut lines left hanging in the night (the web): they stay until the crash, then flash
    for(i=0;i<ND;i++){ d=Lc[i]; tau=age-d.t; if(tau<0) continue; S=d.S; E=d.E; dx=E[0]-S[0]; dy=E[1]-S[1]; p=cl(tau/DT);
      var la2=tau<DT?1:Math.pow(1-cl((tau-DT)/0.4),2), keep=tc<0.3?0.26:0, fl2=tc>=0?cl(1-tc/0.12):0, a=Math.max(la2,keep), wd=1; if(tc>=0.12) a*=cl(1-(tc-0.12)/0.18); if(fl2>0){ a=Math.max(a,fl2); wd=1+2*fl2; }
      if(a>0.01){ var ex=S[0]+dx*p, ey=S[1]+dy*p; g.lineCap='round'; g.strokeStyle=C(VIO,0.5*a); g.lineWidth=16*wd; g.beginPath(); g.moveTo(S[0],S[1]-BH); g.lineTo(ex,ey-BH); g.stroke(); g.strokeStyle=C(WH,0.95*a); g.lineWidth=4*wd; g.stroke(); } }
    if(age<ta||age>=tg+0.05) continue;
    if(age<t0){ S=Lc[0].S; nsink(S[0],S[1],Lc[0].E[0]>=S[0]?1:-1,FH*(1-eo((age-ta)/0.07)),1,j*9); continue; } // rising out of the pool, already crouched to spring
    var kq=Math.min(ND-1,Math.floor((age-t0)/PER)); d=Lc[kq]; tau=age-d.t; S=d.S; E=d.E; dx=E[0]-S[0]; dy=E[1]-S[1]; var Ld=Math.hypot(dx,dy)||1, face=dx>=0?1:-1, tx=dx/Ld, ty=dy/Ld;
    // one faint after-image trails the shadow along its line (it moves with it and is gone 0.03 s after it lands)
    var pq=(tau-0.03)/DT; if(pq>0&&pq<1) nclone(g,S[0]+dx*pq,S[1]+dy*pq,face,0.3,'a',false);
    if(tau<DT){ p=tau/DT; var px=S[0]+dx*p, py=S[1]+dy*p, tl=Math.min(Ld*p,560); g.lineCap='round'; g.strokeStyle=C(DEEP,0.6); g.lineWidth=70; g.beginPath(); g.moveTo(px,py-BH); g.lineTo(px-tx*tl,py-ty*tl-BH); g.stroke(); g.strokeStyle=C(VIO,0.85); g.lineWidth=24; g.beginPath(); g.moveTo(px,py-BH); g.lineTo(px-tx*tl*0.9,py-ty*tl*0.9-BH); g.stroke();
      nclone(g,px,py,face,0.95,'a',true); }
    else { var nx=Lc[kq+1], u=cl((tau-DT)/(PER-DT));
      if(nx){ nsink(E[0]+tx*40*u,E[1]+ty*40*u,face,FH*ei(u),1,j*9+kq+1); nsink(nx.S[0],nx.S[1],nx.E[0]>=nx.S[0]?1:-1,FH*(1-eo(u)),1,j*9+kq+5); } // dives in where it lands, rises at the next start
      else { var al=cl((tg+0.05-age)/0.05); blob(g,E[0]-tx*90,E[1]-ty*90-24,90,0.4*al); nclone(g,E[0],E[1],face,0.95*al,'b',false); } } } // after the last dash: leaps to the moon
  // a moon cut on every monster inside the pool at every tick
  for(i=0;i<n;i++){ var tt=age-(NT.tick0+i*gap); if(tt<0||tt>=0.16) continue; var qc=tt/0.16, ac=(1-qc)*(1-qc);
    IN.forEach(function(m,mi){ var rot=hsh(i*3+mi+90)*TAU, Rc=170*(0.7+0.5*eo(qc*2)); g.save(); g.translate(m.x,m.gy-150); g.rotate(rot); g.translate(-Rc*0.8,0); moon(g,Rc,44,1.2,ac); g.restore(); glow(g,m.x,m.gy-150,110*(1-qc),CY,0.5*ac); }); }
  // all shadows fly up into the moon
  for(j=0;j<NA;j++){ var Le=CH[j][ND-1], tg=age-(Le.t+DT+0.02); if(tg<0||tg>=0.12) continue; var sx=Le.E[0], sy=Le.E[1]-170, ph=eo(tg/0.08), pt=Math.max(0,ph-0.4), ga=1-cl((tg-0.08)/0.04), ty1=my+MR;
    var hx=sx+(mx-sx)*ph, hy=sy+(ty1-sy)*ph, qx=sx+(mx-sx)*pt, qy=sy+(ty1-sy)*pt; g.lineCap='round'; g.strokeStyle=C(DEEP,0.6*ga); g.lineWidth=60; g.beginPath(); g.moveTo(qx,qy); g.lineTo(hx,hy); g.stroke(); g.strokeStyle=C(VIO,0.9*ga); g.lineWidth=24; g.stroke(); g.strokeStyle=C(WH,ga); g.lineWidth=6; g.stroke(); glow(g,hx,hy,90,PINK,0.8*ga); }
  // ambient motes drifting up over the pool
  for(i=0;i<18;i++){ var r5=o.r2[i], u5=((age*0.5+r5[0])%1); glow(g,cx0+(r5[1]-0.5)*1.8*pR,gy+(r5[2]-0.5)*pR*RY*1.6-u5*260,9+8*r5[0],i%3?PINK:CY,0.6*env*pg*Math.sin(Math.PI*u5)); }
  if(tc<0) return;
  // ---------------- the crash: shadow geyser, giant cross of two moon cuts, moon shards, sparks
  var hy0=gy-210;
  if(tc<0.6){ var qg=tc/0.6; for(i=0;i<16;i++){ var r6=o.r2[i+3], ug=cl(qg*1.3-r6[2]*0.3); if(ug<=0||ug>=1) continue; blob(g,cx0+(r6[0]-0.5)*700*(0.35+ug),gy-70-(260+760*r6[1])*eo(ug),150+190*ug,0.85*(1-ug)); } }
  if(tc<0.48){ var qx2=tc/0.48, ax=(1-qx2)*(1-qx2), sX=0.5+0.5*eo(tc/0.14), RX=2400;
    [-1,1].forEach(function(s){ g.save(); g.translate(cx0,hy0); g.rotate(s*(Math.PI/2-0.52)); g.scale(sX,sX); g.translate(-RX,0); moon(g,RX,2000,0.6,ax); g.restore(); });
    var fq=cl(tc/0.3); glow(g,cx0,hy0,900*(1-fq)+320,PINK,0.9*(1-fq)); star4(g,cx0,hy0,520*(1-fq*0.6),0.2+tc,0.9*(1-fq)); }
  if(tc<0.6){ var qm=tc/0.6; for(i=0;i<12;i++){ var r7=o.r2[i+12], am=r7[0]*TAU, dm=(160+1000*r7[1])*eo(qm), sxm=mx+Math.cos(am)*dm, myy=my+Math.sin(am)*dm*0.7+900*qm*qm; g.save(); g.translate(sxm,myy); g.rotate(am+qm*(6+6*r7[2])*(i%2?1:-1)); crescent(g,70+50*r7[2],30,0.9,i%2?PINK:WH,0.95*(1-qm)); g.restore(); glow(g,sxm,myy,60,VIO,0.5*(1-qm)); } }
  if(tc<0.55){ var qp=tc/0.55; for(i=0;i<26;i++){ var r8=o.r2[i], ap=r8[0]*TAU, dp=R*(0.25+0.85*r8[1])*eo(qp); glow(g,cx0+Math.cos(ap)*dp,gy-60+Math.sin(ap)*dp*RY-420*Math.sin(Math.PI*qp)*r8[2],16+14*r8[2],i%3?CY:PINK,0.95*(1-qp)); } }
  if(tc<0.3){ var qh=tc/0.3, ah=(1-qh)*(1-qh); MS.forEach(function(m,mi){ if(Math.hypot(m.x-cx0,(m.gy-gy)*2)>R*1.1) return; g.save(); g.translate(m.x,m.gy-150); g.rotate(mi*1.3+0.4); g.translate(-230,0); moon(g,290*(0.7+0.4*eo(qh*2)),70,1.25,ah); g.restore(); star4(g,m.x,m.gy-150,240*(1-qh*0.5),mi+tc*4,ah); glow(g,m.x,m.gy-150,200*(1-qh),CY,0.6*ah); }); }
};

/* ---------------- skill data (mk_ult.py D[5]) + clip builder (same as dgskills.js) ---------------- */
function E_(x){return x<0?0:x>1?1:x*x*(3-2*x);}
function key(keys,q){ if(!keys) return 0; for(var i=1;i<keys.length;i++){ if(q<=keys[i][0]){ var a=keys[i-1],b=keys[i],u=E_((q-a[0])/((b[0]-a[0])||1)); return a[1]+(b[1]-a[1])*u; } } return keys[keys.length-1][1]; }
function mk(F0,F1){ function Qf(f){ return (f-F0)/(F1-F0); }
  function tr(items){ var o=[]; items.forEach(function(it){ if(it.lin){ var l=it.lin, n=Math.max(1,Math.round((l[1]-l[0])*2)); for(var i=0;i<=n;i++){ var u=i/n; o.push([Qf(l[0]+(l[1]-l[0])*u), l[2]+(l[3]-l[2])*u]); } } else o.push([Qf(it[0]),it[1]]); });
    if(o[0][0]>0) o.unshift([0,o[0][1]]); if(o[o.length-1][0]<1) o.push([1,o[o.length-1][1]]); return o; }
  return {Q:Qf,tr:tr}; }
function build(d){ var m=mk(d.F0,d.F1), tr=m.tr, legN=[], legF=[], ftN=[], ftF=[];
  function fv(a,f,i){ if(f<=a[0][0]) return a[0][i]; for(var j=1;j<a.length;j++){ if(f<=a[j][0]){ var u=E_((f-a[j-1][0])/((a[j][0]-a[j-1][0])||1)); return a[j-1][i]+(a[j][i]-a[j-1][i])*u; } } return a[a.length-1][i]; }
  for(var f=d.F0;f<=d.F1+1e-6;f+=0.5){ var to=fv(d.torso,f,1), a=fv(d.stance,f,1), b=fv(d.stance,f,2); legN.push([f,a-to]); legF.push([f,b-to]); ftN.push([f,-0.85*a]); ftF.push([f,-0.85*b]); }
  var FL=d.flip||[[d.F0,0]];
  function fl(items){ var o=[]; for(var f=d.F0;f<=d.F1+1e-6;f+=0.5) o.push([f,fv(items,f,1)+fv(FL,f,1)]); return tr(o); }
  var torso=fl(d.torso), head=tr(d.torso).map(function(k){ return [k[0],-0.6*k[1]]; });
  var keys={torso:torso,head:head,leg_near:tr(legN),leg_far:tr(legF),foot_near:tr(ftN),foot_far:tr(ftF)};
  return {F0:d.F0,F1:d.F1,dur:(d.F1-d.F0)*FT,hits:d.hits.map(m.Q),env:tr(d.env),
    world:{arm_near:fl(d.armN),'sword@fist_near':fl(d.aim),arm_far:fl(d.armF),'offhand@fist_far':fl(d.aimF)},keys:keys,sc:{},hop:tr(d.hop)}; }
var D5={F0:0,F1:65,cut:57,HIT0:10,HIT1:39,FIN:49,HIDE:[5,43],MOVE:6,FXF:1,PUFF:5,
  flip:[[0,0],[46,0],[49,-360],[65,-360]],
  armN:[[0,250],[2,335],[5,335],[43,25],[46,40],[48,215],[49,230],[54,230],[57,250],[65,215]],
  aim:[[0,300],[2,25],[5,25],[43,45],[46,60],[48,200],[49,215],[54,215],[57,300],[65,200]],
  armF:[[0,215],[2,315],[5,315],[43,10],[46,25],[48,170],[49,150],[54,150],[57,215],[65,185]],
  aimF:[[0,140],[2,335],[5,335],[43,30],[46,45],[48,170],[49,145],[54,145],[57,140],[65,180]],
  torso:[[0,-14],[2,-2],[4,4],[5,-6],[43,10],[46,14],[48,-30],[49,-36],[54,-34],[57,-14],[65,0]],
  stance:[[0,34,-34],[2,22,-22],[5,22,-22],[43,8,-26],[46,6,-30],[49,62,-60],[54,62,-60],[57,34,-34],[65,0,0]],
  hop:[[0,0],[42,0],[43,2100],[46,2180],[47,2120],[49,0],[65,0]],hits:[49]};
function ext(a,b){ var o={}, k; for(k in a) o[k]=a[k]; for(k in b) o[k]=b[k]; return o; }
var CLIP={solo:build(ext(D5,{F0:-3,env:[[-3,0],[0,1],[D5.cut,1],[D5.F1,0]]})),chain:build(ext(D5,{F0:0,env:[[0,1],[D5.cut,1],[D5.F1,0]]}))};
['solo','chain'].forEach(function(m){var c=CLIP[m];U.WEAPON_KF['dgult333_'+m]={dur:c.dur,hits:c.hits,env:c.env,world:c.world,keys:c.keys,sc:c.sc}});
function poseAt(A,t){var c=CLIP[A.mode],f=Math.min(c.F0+(t-A.T0)/FT,c.F1),q=Math.max(0,Math.min(1,(f-c.F0)/(c.F1-c.F0)));
  var p=U.pose('dgult333_'+A.mode,q*c.dur,{dur:c.dur});p.off=p.off||{};p.lunge=0;p.air=(p.air||0)+key(c.hop,q)*(A.hk||1);p.turn=0;p.hold='chest';p.over=false;p.swordBack=false;p.q=q;p.frame=f;p.alpha=1;p.strike=Math.abs(f-D5.FIN)<0.7;p.beat='';return p}
var frameAt=function(A,t){return CLIP[A.mode].F0+(t-A.T0)/FT};
var hiddenF=function(f){return f>=D5.HIDE[0]&&f<D5.HIDE[1]};
/* ---------------- game glue ---------------- */
var held=function(){try{return !!(P&&P.weapon&&P.weapon.t==='dagger')}catch(_){return false}};
var rS=function(){return G2.cfg.PXR/G2.cfg.DEMO_SC};   /* game px per stage unit (0.201 at the hero scale) */
var OFF=function(){return G2.off||{x:0,y:0}};
var szOf=function(e){return e.sz||16};
function MONS(){var r=rS(),o=OFF(),out=[];try{for(var i=0;i<enemies.length;i++){var e=enemies[i];if(API.liveE(e))out.push({x:(e.x+o.x)/r,gy:(e.y+o.y)/r})}}catch(_){}return out}
function inPool(A,k){var out=[];for(var i=0;i<enemies.length;i++){var e=enemies[i];if(!API.liveE(e))continue;var R_=A.R*k+szOf(e)*.5;if(Math.hypot(e.x-A.cx,(e.y-A.cy)*2)<=R_)out.push(e)}return out}
var FXL=[];   /* live effects of this module */
function spawnNight(A){var r=rS(),o=OFF(),rg=rng(Math.floor(time*1000)+7919*13),r2=[];for(var i=0;i<26;i++)r2.push([rg(),rg(),rg()]);SHC={};
  FXL.push({type:'thousandNight',t0:time,life:LIFE.thousandNight,r2:r2,_ch:{},fw:A.fw,X:(A.x0+o.x)/r,gy:(A.y0+o.y)/r,cx:(A.cx+o.x)/r,cy:(A.cy+o.y)/r,R:A.R/r,n:A.N,mdx:260,mh:A.mh,zone:G.zone});
  try{shake(3*.45)}catch(_){}}
/* the moon (and the hero's jump to it) must stay on the screen: Motion's height is 1350 stage (271 px) above the pool, more than half a phone screen in landscape.
   Height used = what fits between the pool and the top bar of this screen, never above Motion's 1350 and never below 520. ?dgultmoon=full = always 1350. */
function moonH(){if(/[?&]dgultmoon=full\b/.test(Q))return 1350;try{var v=M.view;if(!v)return 1350;var dpr=window.devicePixelRatio||1,half=v.h/v.d/2,margin=50*dpr/v.d;return Math.max(520,Math.min(1350,(half-margin)/rS()-330))}catch(_){return 1350}}
function start(chain){var c=R.cfg.ult;if(!API.canStart('ult'))return false;
  var prev=G2.A,rg=c.range||320,a=API.aimAt(rg),dx=a.pt.x-P.x,dy=a.pt.y-P.y,dl=Math.hypot(dx,dy);if(dl>rg){dx*=rg/dl;dy*=rg/dl;dl=rg}
  var ang=(dl>1?Math.atan2(dy,dx):a.ang)||0,ca=Math.cos(ang),fw=Math.abs(ca)<0.01?(Math.cos(P.face||0)>=0?1:-1):(ca>0?1:-1);
  var N=Math.max(1,c.cuts|0),A={k:'ult',mode:chain?'chain':'solo',T0:time,face:ang,fw:fw,zone:G.zone,x0:P.x,y0:P.y,px:P.x,py:P.y,cx:P.x+dx,cy:P.y+dy,
    R:1500*rS()*((c.r||200)/200),N:N,per:c.shad/N,fin:c.fin,hit:0,finDone:false,moved:false,fx:false,puff:false,lastF:-99,ctx:API.mkCtx(c.id,N+1)};
  A.ctx.el=c.el;
  P.mp-=c.mp;P.cds[c.id]=c.cd;P.atkCd=0;if(!M.INVHIDE)P.invT=Math.max(P.invT||0,c.inv||0);
  try{if(window.DG3&&DG3.A)DG3.A=null}catch(_){}
  if(prev){G2.post=prev;G2.A=null;G2.lastEnd=time}
  A.mh=moonH();A.hk=A.mh/1350;M.A=A;M.stats.casts++;P.face=(fw>0?0:Math.PI);A.pface=P.face;
  try{R.stats.casts.ult=(R.stats.casts.ult||0)+1}catch(_){}
  try{sfx('swing','dagger')}catch(_){}
  return true}
M.start=start;
var busy=function(){var A=M.A;return !!(A&&frameAt(A,time)<D5.cut)};
(function(){var prevHook=R.castHook;R.castHook=function(k){try{
  if(!M.on||!held())return prevHook?prevHook.apply(this,arguments):undefined;
  if(busy()){M.stats.refused++;return API.refuse(k,'กำลังใช้สกิลอื่น')}
  if(k!=='ult'){var r0=prevHook?prevHook.apply(this,arguments):undefined;if(r0!==false&&M.A)M.A=null;return r0}   /* after READY: another skill ends the ult clip (its effect plays out) */
  var was=G2.A,r1=prevHook?prevHook.apply(this,arguments):undefined;if(r1===false)return false;   /* a dagger skill is still before its cut frame */
  return start(!!was)}catch(e){ERR('cast',e);return false}}})();
try{var _b=basicAttack;basicAttack=function(){if(M.A&&held())return;return _b.apply(this,arguments)}}catch(e){ERR('hook basic',e)}
function hitTick(A,j){var tg=inPool(A,1),sum=0;for(var i=0;i<tg.length;i++){var r=0;try{r=API.dmg(tg[i],A.ctx,A.per,{})||0}catch(er){ERR('hit',er)}M.stats.hits++;sum+=Math.max(0,r)}M.stats.dmg+=sum;
  if(M.stats.hitLog.length<200)M.stats.hitLog.push({j:j,t:+(time-A.T0).toFixed(3),n:tg.length,dmg:Math.round(sum)});if(tg.length&&j%3===0){try{sfx('hit','dagger')}catch(_){}}}
function hitFin(A){var tg=inPool(A,1.1),sum=0;for(var i=0;i<tg.length;i++){var r=0;try{r=API.dmg(tg[i],A.ctx,A.fin,{crit:1})||0}catch(er){ERR('fin',er)}M.stats.fin++;sum+=Math.max(0,r)}M.stats.dmg+=sum;
  if(M.stats.hitLog.length<200)M.stats.hitLog.push({j:'fin',t:+(time-A.T0).toFixed(3),n:tg.length,dmg:Math.round(sum)});try{shake(16*.45)}catch(_){}try{sfx('hit','dagger')}catch(_){}}
function moveHero(A){var Z=null;try{Z=ZONES[G.zone]}catch(_){}var tx=A.cx-A.fw*A_MDX*rS(),ty=A.cy,dx=tx-A.px,dy=ty-A.py,L=Math.hypot(dx,dy);if(L<.5)return;var n=Math.ceil(L/6);
  for(var i=0;i<n;i++){var nx=A.px+dx/n,ny=A.py+dy/n;if((typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*.8))||(Z&&(nx<16||ny<16||nx>Z.w-16||ny>Z.h-16))){M.stats.wall++;break}A.px=nx;A.py=ny}}
var A_MDX=260;
function tick(){try{if(typeof P==='undefined'||!P)return;var A=M.A;if(!A)return;
  var f=frameAt(A,time),hid=hiddenF(f);
  var stun=false;try{stun=typeof stunned==='function'&&stunned()}catch(_){}
  if(P.dead||!held()||G.zone!==A.zone||G.state!=='play'||(stun&&!hid&&f<D5.HIDE[0])){M.A=null;return}
  if(!A.fx&&f>=D5.FXF){A.fx=true;spawnNight(A)}
  if(!A.puff&&f>=D5.PUFF){A.puff=true;try{var r=rS(),o=OFF();G2.clips.FX.spawn('smokePuff',time,{X:(A.px+o.x)/r,gy:(A.py+o.y)/r,fw:A.fw,dx:0,h:150,s:1});G2.fxLive=true;G2.lastEnd=time+1}catch(e){}}
  if(!A.moved&&f>=D5.MOVE){A.moved=true;moveHero(A)}
  P.x=A.px;P.y=A.py;P.vx=0;P.vy=0;P.face=A.pface;
  if(hid){var h=window.__DGHIDE;if(h&&h.on)h.until=time+1e-6}
  if(M.INVHIDE&&f>=D5.HIDE[0]&&f<D5.FIN)P.invT=Math.max(P.invT||0,Math.min(.12,(D5.FIN-f)*FT));   /* Balance proposal 10 Dec: untouchable while hidden + in the air (240-1560 ms) */
  while(A.hit<A.N){var fj=A.N>1?D5.HIT0+A.hit*(D5.HIT1-D5.HIT0)/(A.N-1):D5.HIT0;if(f>=fj){hitTick(A,A.hit);A.hit++}else break}
  if(!A.finDone&&f>=D5.FIN){A.finDone=true;hitFin(A)}
  A.lastF=f;if(f>=D5.F1)M.A=null}catch(e){ERR('tick',e)}}
try{var _u=update;update=function(dt){var r=_u.apply(this,arguments);tick();return r}}catch(e){ERR('hook update',e)}
/* hero drawing: the ult clip on the puppet, nothing while hidden */
var mine=false;
function hookPuppet(){if(U._dgultHook||!U._dgsk2Hook||!window.drawCombo)return;var _d=U.draw;U._dgultHook=1;
  U.draw=function(c,x,y,sc,fac,pose){var A=M.A;if(mine||!A||!held()||P.dead)return _d.apply(this,arguments);
    G2.sc=sc;G2.off={x:x-P.x,y:y-P.y};
    var h=window.__DGHIDE;if(h&&h.on&&hiddenF(frameAt(A,time)))return null;
    mine=true;try{var p=poseAt(A,time);M.stats.draws++;return window.drawCombo(c,x,y,sc,fac,p)}finally{mine=false}}}
setInterval(function(){try{hookPuppet()}catch(e){ERR('hookPuppet',e)}},300);
/* effect drawing: back layer behind the entities (once per rendered frame), front layer over them */
var rafN=0,backN=-1;(function L(){rafN++;requestAnimationFrame(L)})();
function fxDraw(c,layer){try{var T=c.getTransform();if(T&&T.d>0)M.view={d:T.d,h:c.canvas.height}}catch(_){}if(!FXL.length)return;var t0=performance.now(),r=rS(),of=c.fillRect;c.save();c.scale(r,r);
  c.fillRect=function(x,y,w,h){if(w>=10000&&h>=10000){c.save();c.setTransform(1,0,0,1,0,0);of.call(c,0,0,c.canvas.width,c.canvas.height);c.restore();return}return of.apply(c,arguments)};
  try{for(var i=FXL.length-1;i>=0;i--){var o=FXL[i],age=time-o.t0;if(age<0||age>o.life||o.zone!==G.zone){if(layer==='front')FXL.splice(i,1);continue}
      c.save();try{D.thousandNight(c,o,age,age/o.life,layer)}finally{c.restore()}}}
  catch(e){ERR('fx '+layer,e)}finally{c.fillRect=of;c.restore()}
  var ms=performance.now()-t0;if(ms>M.stats.fxMax)M.stats.fxMax=ms}
try{var _bk=drawBeacons;drawBeacons=function(){var r0=_bk.apply(this,arguments);try{if(backN!==rafN){backN=rafN;fxDraw(ctx,'back')}}catch(e){ERR('draw back',e)}return r0}}catch(e){ERR('hook back',e)}
try{var _tx=drawTexts;drawTexts=function(){var r0=_tx.apply(this,arguments);try{fxDraw(ctx,'front')}catch(e){ERR('draw front',e)}return r0}}catch(e){ERR('hook front',e)}
try{if(typeof loadZone==='function'){var _lz=loadZone;loadZone=function(){try{M.A=null;FXL.length=0}catch(_){}return _lz.apply(this,arguments)}}}catch(e){ERR('hook zone',e)}
/* skill row text: the old one describes the old move */
(function(){var iv=setInterval(function(){try{var s=R.skills&&R.skills.ult;if(!s)return;clearInterval(iv);if(s._u333)return;s._u333=1;var pc=function(v){return Math.round(v*100)};
  s.desc=function(){var c=R.cfg.ult;return '🌑 ราตรีมาเยือน จมลงเงา บ่อเงาแผ่คลุมรัศมี '+Math.round(1500*rS()*((c.r||200)/200))+' px เงา 4 ร่างพุ่งฟันไปมา '+c.cuts+' ครั้ง รวม '+pc(c.shad)+'%\nแล้วทิ้งตัวจากดวงจันทร์ฟันปิดฉาก '+pc(c.fin)+'% คริแน่นอน · โดนทุกตัวในบ่อเงา · ไม่โดนตีช่วงหายตัว'}}catch(e){}},500)})();
console.info('[DGULT] dgult333 r1 ready');
})();
