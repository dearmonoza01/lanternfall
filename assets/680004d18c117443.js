
// SKFX r1: grand code-drawn skill effects for the scythe skill demo (Motion placeholder, NOT final VFX; 1 Dec 2026 DeaRz "ขอเอฟเฟกอลังกว่านี้").
// Stage units (same space as SCYFX). Every piece grows in and fades out; long pieces keep moving. Layers: 'back' behind the hero, 'front' over.
(function(){
var L=[], SH=[], TAU=Math.PI*2;
// ---- cast direction (2 Dec 2026, asked by Code for DeaRz): spawn(type,T,o) accepts o.ang = radians on the game screen, 0 = right, +y down.
// Without o.ang everything behaves as before from o.fw. Model: the ground is a plane; a point at forward distance f and height h maps to
// (X + cos(ang)*f, gy + sin(ang)*f - h). Upright pieces (pillars, spikes, flames, ground rings) only MOVE (UPR); flat directional pieces
// (trails, lanes, crescents, thrown shapes) are also turned to point along ang (DIR).
function ANG(o){ if(o.ang!=null){ var a=o.ang+(o.rev?Math.PI:0), c=Math.cos(a); o.fw=Math.abs(c)<0.01?(o.rev?-(o.fw||1):(o.fw||1)):(c>0?1:-1); o.ca=Math.cos(a); o.sa=Math.sin(a); if(Math.abs(o.sa)<1e-9){ o.sa=0; } o.th=Math.atan2(o.sa*o.fw,o.ca*o.fw); if(Math.abs(o.th)<1e-6) o.th=0; } else { if(o.rev) o.fw=-o.fw; o.ca=o.fw; o.sa=0; o.th=0; } }
function MP(o,x,y){ if(!o.th) return [x,y]; var f=(x-o.X)*o.fw; return [o.X+o.ca*f, y+o.sa*f]; }
function UPR(g,o,x,y){ g.save(); if(o.th){ var p=MP(o,x,y); g.translate(p[0]-x,p[1]-y); } }
function DIR(g,o,x,y){ g.save(); if(o.th){ var p=MP(o,x,y); g.translate(p[0],p[1]); g.rotate(o.th); g.translate(-x,-y); } }
var MODE={kickArc:function(o,age){ return ['dir',0,o.h||130]; },
 punchHit:function(o,age){ return ['dir',o.dx||130,o.h||160]; },
 slamBig:function(o,age){ return ['up',o.dx!=null?o.dx:130]; },
 quake:function(o,age){ return ['up',o.dx!=null?o.dx:90]; },
 skySword:function(o,age){ return ['up',o.dx||240]; },
 bladeRing:function(o,age){ return ['up',o.dx||0]; },
 steelDome:function(o,age){ return ['up',o.dx||0]; },
 spinRing:function(o,age){ return ['up',(o.vx||0)*age]; },
 riseSlash:function(o,age){ return ['up',110]; },
 fistFan:function(o,age){ return ['dir',0,160]; },
 tornado:function(o,age){ return ['up',o.vx*Math.min(age,0.86)]; },
 vortex:function(o,age){ return ['up',130]; },
 moon:function(o,age){ return ['up',o.dx!=null?o.dx:260]; },
 thump:function(o,age){ return ['up',o.dx!=null?o.dx:180]; },
 steam:function(o,age){ return ['up',o.dx||150]; },
 zap:function(o,age){ return ['up',o.dx||200]; },
 thunder:function(o,age){ return ['up',o.dx||200]; },
 smokePuff:function(o,age){ return ['up',o.dx||0]; },
 shadowCut:function(o,age){ return ['up',o.dx||0]; },
 xBurst:function(o,age){ return ['dir',o.dx||0,150]; },
 xSlash:function(o,age){ return ['up',o.dx||140]; },
 stormShadows:function(o,age){ return ['up',o.dx||0]; },
 plungeHit:function(o,age){ return ['up',o.dx||0]; },
 smokeCloud:function(o,age){ return ['up',o.dx||0]; }};
var SCALE={riseSlash:1.6,tornado:1.55,slamBig:1.7,vortex:1.6,chargeAura:1.5,moon:1.6,megaCrescent:1.5}, SHAKE={slamBig:12,megaCrescent:14,riseSlash:7,vortex:5};
function cl(x){ return x<0?0:x>1?1:x; } function eo(x){ x=cl(x); return 1-Math.pow(1-x,3); } function ei(x){ x=cl(x); return x*x; }
function C(c,a){ if(c===VIO||c===DEEP) a*=1.9; else if(c===CY||c===PINK) a*=1.25; return 'rgba('+c[0]+','+c[1]+','+c[2]+','+cl(a).toFixed(3)+')'; } // normal blending (additive washes out to white on bright sand), so colours are pushed
var VIO=[132,64,240], DEEP=[52,14,120], CY=[120,214,255], WH=[255,255,255], PINK=[255,150,240];
function rng(s){ s=(Math.abs(s)%2147483646)+1; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
function glow(g,x,y,r,col,al){ if(r<=0.5||al<=0.004) return; var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,C(WH,al)); gr.addColorStop(0.3,C(col,al*0.75)); gr.addColorStop(1,C(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
// crescent bulging toward +x (use g.scale(fw,1) to flip), R outer radius, d = thickness at the middle, a = half opening angle
function crescent(g,R,d,a,col,al){ var ex=R*Math.cos(a)+d, ey=R*Math.sin(a), Ri=Math.hypot(ex,ey), a2=Math.atan2(ey,ex); g.fillStyle=C(col,al); g.beginPath(); g.arc(0,0,R,-a,a); g.arc(-d,0,Ri,a2,-a2,true); g.closePath(); g.fill(); }
function bandPts(g,pts,wFn,col,al){ var n=pts.length, up=[], dn=[]; for(var i=0;i<n;i++){ var a=pts[Math.max(0,i-1)], b=pts[Math.min(n-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=wFn(i/(n-1))/2; up.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]); dn.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]); }
  g.fillStyle=C(col,al); g.beginPath(); g.moveTo(up[0][0],up[0][1]); for(i=1;i<n;i++) g.lineTo(up[i][0],up[i][1]); for(i=n-1;i>=0;i--) g.lineTo(dn[i][0],dn[i][1]); g.closePath(); g.fill(); }
var LIFE={dashTrail:0.75,riseSlash:0.55,tornado:1.1,slamBig:0.95,leapArc:0.8,vortex:0.75,chargeAura:0.55,moon:0.85,megaCrescent:0.8,moonDive:0.5};
var D={
 // S1: long streak along the dash with cross cuts
 dashTrail:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, pr=eo(age/0.2), al=age<0.3?1:1-(age-0.3)/0.45, x0=o.X, y=o.gy-78, x1=x0+fw*len*pr;
  if(layer==='back'){ for(var i=0;i<9;i++){ var u=(i+0.5)/9; if(pr<u) continue; var q=cl((age-0.2*u)/0.55), px=x0+fw*len*u; UPR(g,o,px,o.gy); g.fillStyle=C([190,170,210],0.35*(1-q)); g.beginPath(); g.ellipse(px,o.gy+4-30*q,40+50*q,12+16*q,0,0,TAU); g.fill(); g.restore(); } return; }
  DIR(g,o,x0,y); g.globalCompositeOperation='source-over';
  function taper(h,col,a){ g.fillStyle=C(col,a*al); g.beginPath(); g.moveTo(x0,y); g.quadraticCurveTo((x0+x1)/2,y-h,x1,y); g.quadraticCurveTo((x0+x1)/2,y+h,x0,y); g.fill(); }
  taper(230,VIO,0.3); taper(120,CY,0.55); taper(36,WH,0.9);
  for(var j=0;j<14;j++){ var r=o.r2[j], lx=x0+fw*len*pr*r[0], ly=y+(r[1]-0.5)*300; g.strokeStyle=C(CY,0.5*al*(1-r[0]*0.5)); g.lineWidth=2+3*r[2]; g.beginPath(); g.moveTo(lx,ly); g.lineTo(lx-fw*(120+200*r[2]),ly); g.stroke(); }
  for(var c=0;c<5;c++){ var uc=(c+0.6)/5.4, ta=0.2*uc; if(age<ta) continue; var q2=cl((age-ta)/0.38), cx=x0+fw*len*uc, sz=320*(0.6+0.4*eo(q2*3)), a2=(1-q2)*(1-q2);
   for(var s=-1;s<=1;s+=2){ g.save(); g.translate(cx,y-10); g.rotate(s*0.75); g.fillStyle=C(VIO,0.5*a2); g.beginPath(); g.ellipse(0,0,sz,30,0,0,TAU); g.fill(); g.fillStyle=C(WH,0.95*a2); g.beginPath(); g.ellipse(0,0,sz*0.92,8,0,0,TAU); g.fill(); g.restore(); }
   glow(g,cx,y-10,130*(1-q2),PINK,0.7*a2); }
  glow(g,x1,y,140*(1-k),CY,0.8*al*(1-pr*0.3)); g.restore(); },
 // S1 finisher: tall rising crescent + light column
 riseSlash:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, x=o.X+fw*110, gi=cl(age/0.05), al=gi*(1-k*k), up=260*eo(k);
  g.save(); g.globalCompositeOperation='source-over';
  var gr=g.createLinearGradient(0,o.gy,0,o.gy-640); gr.addColorStop(0,C(WH,0.75*al)); gr.addColorStop(0.4,C(VIO,0.45*al)); gr.addColorStop(1,C(VIO,0)); g.fillStyle=gr; var w=70*(1-0.6*k); g.fillRect(x-w/2,o.gy-640,w,640);
  g.translate(x-fw*40,o.gy-170-up); g.scale(fw,1); g.rotate(-0.95); var R=230*(1+0.3*k); crescent(g,R,95,1.15,VIO,0.35*al); crescent(g,R,55,1.1,CY,0.7*al); crescent(g,R+4,16,1.0,WH,0.95*al); g.restore();
  g.save(); g.globalCompositeOperation='source-over'; for(var i=0;i<12;i++){ var r=o.r2[i], t=age-r[2]*0.1; if(t<0) continue; var q=t/0.45; if(q>1) continue; glow(g,x+(r[0]-0.5)*220,o.gy-60-(260+380*r[1])*eo(q),(9+8*r[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); } g.restore(); },
 // S2: whirlwind column that travels with the hero
 tornado:function(g,o,age,k,layer){ var act=0.86, x=o.X+o.fw*o.vx*Math.min(age,act), gy=o.gy, al=cl(age/0.12)*(age>act?cl(1-(age-act)/0.24):1), sp=o.fw;
  g.save();
  if(layer==='back'){ g.fillStyle=C(DEEP,0.3*al); g.beginPath(); g.ellipse(x,gy+4,250,70,0,0,TAU); g.fill();
   var gr=g.createLinearGradient(0,gy,0,gy-560); gr.addColorStop(0,C(DEEP,0.34*al)); gr.addColorStop(0.6,C(VIO,0.2*al)); gr.addColorStop(1,C(VIO,0)); g.fillStyle=gr; g.beginPath(); g.moveTo(x-90,gy); g.lineTo(x-260,gy-560); g.lineTo(x+260,gy-560); g.lineTo(x+90,gy); g.fill(); }
  g.globalCompositeOperation='source-over'; g.lineCap='round';
  for(var j=0;j<8;j++){ var y=gy-16-j*66, rx=120+j*27+12*Math.sin(age*9+j*1.3), ry=rx*0.27, wob=18*Math.sin(age*6+j*0.8);
   for(var m=0;m<3;m++){ var a0=sp*(age*15+j*0.85)+m*TAU/3, span=1.7, n=9;
    for(var i=0;i<n;i++){ var a=a0+sp*span*i/n, b=a0+sp*span*(i+1)/n, mid=(a+b)/2; if((Math.sin(mid)<0)!==(layer==='back')) continue; var f=(i+1)/n;
     var ax=x+wob+Math.cos(a)*rx, ay=y+Math.sin(a)*ry, bx=x+wob+Math.cos(b)*rx, by=y+Math.sin(b)*ry;
     g.strokeStyle=C(VIO,0.45*al*f); g.lineWidth=38*f; g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by); g.stroke();
     g.strokeStyle=C(CY,0.8*al*f); g.lineWidth=15*f; g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by); g.stroke();
     if(i>=n-3){ g.strokeStyle=C(WH,al); g.lineWidth=5; g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by); g.stroke(); } } } }
  if(layer==='back'){ for(var w=0;w<3;w++){ var qw=((age*1.8+w/3)%1); g.strokeStyle=C(CY,0.6*al*(1-qw)); g.lineWidth=7*(1-qw)+1; g.beginPath(); g.ellipse(x,gy+4,120+260*qw,(120+260*qw)*0.28,0,0,TAU); g.stroke(); } }
  else { var rb=rng(Math.floor(age*20)*17+3); g.strokeStyle=C(WH,0.9*al); g.lineWidth=3; g.lineJoin='round'; for(var bz=0;bz<2;bz++){ var bx=x+(rb()-0.5)*160, by=gy-560; g.beginPath(); g.moveTo(bx,by); for(var z=0;z<7;z++){ bx+=(rb()-0.5)*120; by+=60+rb()*40; g.lineTo(bx,by); } g.stroke(); } }
  for(var p=0;p<18;p++){ var r=o.r2[p], h=((age*0.95+r[0])%1), ang=sp*(age*11+r[1]*TAU), rr=110+h*230; if((Math.sin(ang)<0)!==(layer==='back')) continue; glow(g,x+Math.cos(ang)*rr,gy-h*560+Math.sin(ang)*rr*0.27,(7+9*r[2])*(1-h*0.5),p%3?CY:PINK,0.9*al*(1-h*h)); }
  g.restore(); },
 // ground slam: crater cracks, light spikes, shock dome, chips
 slamBig:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:130), gy=o.gy, i;
  g.save();
  if(layer==='back'){ g.fillStyle=C(DEEP,0.45*(1-k)); g.beginPath(); g.ellipse(x,gy,330*eo(k*4),100*eo(k*4),0,0,TAU); g.fill();
   g.lineCap='round'; g.lineJoin='round'; for(i=0;i<o.ck.length;i++){ var ck=o.ck[i], gr=eo(age/0.16), n=Math.max(2,Math.ceil(ck.length*gr));
    for(var pass=0;pass<2;pass++){ g.strokeStyle=pass?C(PINK,0.95*(1-k*k)):C([30,10,60],0.8*(1-k)); g.lineWidth=pass?4:11; g.beginPath(); g.moveTo(x,gy); for(var q=1;q<n;q++) g.lineTo(x+ck[q][0],gy+ck[q][1]); g.stroke(); } }
   g.globalCompositeOperation='source-over'; glow(g,x,gy,300*(1-k*0.5),VIO,0.55*(1-k)); g.restore(); return; }
  g.globalCompositeOperation='source-over';
  glow(g,x,gy-40,230,PINK,0.7*cl(1-age/0.14));
  for(i=0;i<o.sp.length;i++){ var s=o.sp[i], t=age-s.d; if(t<0) continue; var h=s.h*eo(t/0.1)*(1-ei(t/0.6)); if(h<=2) continue; var sx=x+s.x, sy=gy+s.y, w=s.w*(1-0.5*cl(t/0.6));
   var lg=g.createLinearGradient(0,sy,0,sy-h); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.35,C(CY,0.8)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(sx-w,sy); g.lineTo(sx+s.lean*h*0.12,sy-h); g.lineTo(sx+w,sy); g.closePath(); g.fill(); }
  for(var d=0;d<2;d++){ var kk=cl((age-d*0.09)/0.5); if(kk<=0||kk>=1) continue; g.strokeStyle=C(d?VIO:WH,0.9*(1-kk)); g.lineWidth=(d?22:9)*(1-kk)+1; g.beginPath(); g.ellipse(x,gy,90+400*eo(kk),(90+400*eo(kk))*0.3,0,0,TAU); g.stroke(); }
  for(i=0;i<o.ch.length;i++){ var c=o.ch[i], px=x+c.vx*age, py=gy+c.vy*age+900*age*age; if(py>gy+10) continue; glow(g,px,py,c.sz*(1.5-k),i%2?PINK:CY,0.9*(1-k)); }
  g.restore(); },
 // S3: moon-arc trail along the jump
 leapArc:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, pr=cl(age/0.345), al=age<0.42?1:1-(age-0.42)/0.38, u0=Math.max(0,pr-0.75), pts=[], n=26;
  for(var i=0;i<=n;i++){ var u=u0+(pr-u0)*i/n; pts.push(MP(o,o.X+fw*o.len*u, o.gy-250-4*o.h*u*(1-u)-(u>0.85?-(u-0.85)/0.15*230:0))); }
  g.save(); g.globalCompositeOperation='source-over'; function wf(m){ return function(u){ return m*Math.sin(Math.PI*Math.pow(u,0.7)); }; }
  bandPts(g,pts,wf(280),VIO,0.3*al); bandPts(g,pts,wf(160),CY,0.6*al); bandPts(g,pts,wf(46),WH,0.95*al);
  for(var j=0;j<12;j++){ var r=o.r2[j], uu=u0+(pr-u0)*r[0], q=cl((age-0.345*uu)/0.5); var pg=MP(o,o.X+fw*o.len*uu, o.gy-250-4*o.h*uu*(1-uu)); glow(g,pg[0]+(r[1]-0.5)*60, pg[1]+90*q+(r[2]-0.5)*70,(8+8*r[2])*(1-q),j%2?CY:PINK,0.85*al*(1-q)); }
  g.restore(); },
 // S4: diagonal dive cut from the sky down to the ground
 moonDive:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, pr=cl(age/0.12), al=age<0.2?1:1-(age-0.2)/0.3, u0=Math.max(0,pr-0.9), pts=[], n=22;
  function P(u){ return MP(o,o.X+fw*o.len*(u*u*0.55+u*0.45)-fw*60*Math.sin(Math.PI*u), o.gy-o.h*(1-u)*(1-u*0.35)-40*(1-u)); }
  for(var i=0;i<=n;i++) pts.push(P(u0+(pr-u0)*i/n));
  g.save(); g.globalCompositeOperation='source-over'; function wf(m){ return function(u){ return m*Math.pow(Math.sin(Math.PI*Math.pow(u,0.8)),0.8); }; }
  bandPts(g,pts,wf(240),VIO,0.3*al); bandPts(g,pts,wf(140),CY,0.6*al); bandPts(g,pts,wf(40),WH,0.97*al);
  for(var j=0;j<14;j++){ var r=o.r2[j], p=P(r[0]*pr), q=cl((age-0.12*r[0])/0.38); glow(g,p[0]+(r[1]-0.5)*150-fw*90*q,p[1]+(r[2]-0.5)*120-60*q,(9+9*r[2])*(1-q),j%2?CY:PINK,0.85*al*(1-q)); }
  g.restore(); },
 // S3: pull storm on the ground after the landing
 vortex:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*130, gy=o.gy, act=0.46, al=cl(age/0.1)*(age>act?cl(1-(age-act)/0.28):1), sp=fw, i;
  g.save();
  if(layer==='back'){ g.fillStyle=C([14,4,40],0.22*al); g.fillRect(-9000,-9000,18000,18000); var gr=g.createRadialGradient(x,gy,0,x,gy,360); gr.addColorStop(0,C([20,0,50],0.75*al)); gr.addColorStop(0.5,C(DEEP,0.45*al)); gr.addColorStop(1,C(DEEP,0)); g.save(); g.translate(x,gy); g.scale(1,0.32); g.translate(-x,-gy); g.fillStyle=gr; g.beginPath(); g.arc(x,gy,360,0,TAU); g.fill(); g.restore();
   g.globalCompositeOperation='source-over'; g.lineCap='round';
   for(var m=0;m<5;m++){ g.beginPath(); for(var s=0;s<=22;s++){ var rr=350-330*s/22, ang=sp*(m*TAU/5+age*10+(350-rr)*0.011), px=x+Math.cos(ang)*rr, py=gy+Math.sin(ang)*rr*0.32; if(s) g.lineTo(px,py); else g.moveTo(px,py); }
    g.strokeStyle=C(VIO,0.35*al); g.lineWidth=16; g.stroke(); g.strokeStyle=C(CY,0.8*al); g.lineWidth=5; g.stroke(); }
   g.restore(); return; }
  g.globalCompositeOperation='source-over';
  var fl=0.6+0.4*Math.sin(age*60); var lg=g.createLinearGradient(0,gy,0,gy-520); lg.addColorStop(0,C(WH,0.8*al*fl)); lg.addColorStop(0.5,C(VIO,0.4*al)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(x-34,gy); g.lineTo(x-8,gy-520); g.lineTo(x+8,gy-520); g.lineTo(x+34,gy); g.fill();
  for(i=0;i<24;i++){ var r=o.r2[i], h=((age*1.9+r[0])%1), rr2=360*(1-h), a2=sp*(r[1]*TAU+age*7+h*3); glow(g,x+Math.cos(a2)*rr2,gy-30*h-r[2]*40+Math.sin(a2)*rr2*0.32,(6+9*r[2])*(0.5+h),i%3?CY:PINK,0.9*al*h); }
  var rb=rng(Math.floor(age*22)*31+7); g.strokeStyle=C(WH,0.9*al); g.lineWidth=3; g.lineJoin='round'; for(var b=0;b<3;b++){ var bx=x+(rb()-0.5)*40, by=gy-10; g.beginPath(); g.moveTo(bx,by); for(var z=0;z<6;z++){ bx+=(rb()-0.5)*130; by-=40+rb()*50; g.lineTo(bx,by); } g.stroke(); }
  if(age>act){ var q=cl((age-act)/0.28); g.strokeStyle=C(WH,0.9*(1-q)); g.lineWidth=14*(1-q)+1; g.beginPath(); g.ellipse(x,gy,60+420*eo(q),(60+420*eo(q))*0.32,0,0,TAU); g.stroke(); glow(g,x,gy-60,300*(1-q),PINK,0.8*(1-q)); }
  g.restore(); },
 // S4: charge - rune ring, dark orb, energy pulled in
 chargeAura:function(g,o,age,k,layer){ var x=o.X, gy=o.gy, act=0.4, al=cl(age/0.1)*(age>act?cl(1-(age-act)/0.14):1), cyy=gy-170, i;
  g.save();
  if(layer==='back'){ g.globalCompositeOperation='source-over'; for(i=0;i<2;i++){ g.strokeStyle=C(i?CY:VIO,(i?0.8:0.6)*al); g.lineWidth=i?4:12; g.setLineDash(i?[26,16]:[60,24]); g.lineDashOffset=(i?-1:1)*age*420; g.beginPath(); g.ellipse(x,gy+4,(i?150:215)*eo(age/0.18),(i?46:66)*eo(age/0.18),0,0,TAU); g.stroke(); } g.setLineDash([]);
   glow(g,x-o.fw*60,cyy,90+190*eo(age/act),DEEP,0.75*al); glow(g,x-o.fw*60,cyy,50+70*eo(age/act),VIO,0.7*al); g.restore(); return; }
  g.globalCompositeOperation='source-over';
  for(i=0;i<22;i++){ var r=o.r2[i], h=((age*2.3+r[0])%1), rr=300*(1-h), a=r[1]*TAU+age*3; glow(g,x-o.fw*60*h+Math.cos(a)*rr,cyy+Math.sin(a)*rr*0.8,(5+8*r[2])*(0.4+h),i%2?CY:PINK,0.9*al*h); g.strokeStyle=C(CY,0.35*al*h); g.lineWidth=2; g.beginPath(); g.moveTo(x-o.fw*60*h+Math.cos(a)*rr,cyy+Math.sin(a)*rr*0.8); g.lineTo(x-o.fw*60*h+Math.cos(a)*(rr+50),cyy+Math.sin(a)*(rr+50)*0.8); g.stroke(); }
  g.restore(); },
 // S4: giant moon rises behind the spin
 moon:function(g,o,age,k,layer){ if(layer!=='back') return; var x=o.X+o.fw*(o.dx!=null?o.dx:260), y=o.gy-(o.dy||380), R=(o.R||300)*eo(age/0.16), al=cl(age/0.08)*(age>0.5?cl(1-(age-0.5)/0.33):1);
  g.fillStyle=C([14,4,40],0.42*al); g.fillRect(-9000,-9000,18000,18000); g.save(); g.globalCompositeOperation='source-over'; glow(g,x,y,R*2.3,VIO,0.45*al);
  var gr=g.createRadialGradient(x-R*0.25,y-R*0.25,R*0.1,x,y,R); gr.addColorStop(0,C(WH,0.95*al)); gr.addColorStop(0.6,C([205,225,255],0.85*al)); gr.addColorStop(0.93,C(VIO,0.75*al)); gr.addColorStop(1,C(VIO,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,R,0,TAU); g.fill(); g.restore();
  g.save(); var cr=[[0.3,-0.2,0.2],[-0.35,0.25,0.26],[0.1,0.45,0.13],[-0.15,-0.45,0.15]]; for(var i=0;i<cr.length;i++){ g.fillStyle=C([90,70,170],0.16*al); g.beginPath(); g.arc(x+cr[i][0]*R,y+cr[i][1]*R,cr[i][2]*R,0,TAU); g.fill(); }
  for(i=0;i<3;i++){ var q=((age*1.4+i/3)%1); g.strokeStyle=C(CY,0.5*al*(1-q)); g.lineWidth=5*(1-q)+1; g.beginPath(); g.arc(x,y,R*(1+0.7*q),0,TAU); g.stroke(); } g.restore(); },
 // S4 release: huge crescent flies forward, cuts the ground
 megaCrescent:function(g,o,age,k,layer){ var fw=o.fw, x0=o.X+fw*60, y=o.gy-170, d=1250*eo(k), x=x0+fw*d, gi=cl(age/0.05), al=gi*(1-k*k*k), i;
  g.save();
  if(layer==='back'){ g.globalCompositeOperation='source-over'; g.lineCap='round'; var xa=x0, xb=x-fw*60; DIR(g,o,x0,o.gy+4); g.strokeStyle=C(VIO,0.5*(1-k)); g.lineWidth=26*(1-k)+2; g.beginPath(); g.moveTo(xa,o.gy+4); g.lineTo(xb,o.gy+4); g.stroke(); g.strokeStyle=C(WH,0.9*(1-k)); g.lineWidth=5*(1-k)+1; g.beginPath(); g.moveTo(xa,o.gy+4); g.lineTo(xb,o.gy+4); g.stroke(); g.restore();
   for(i=0;i<16;i++){ var r=o.r2[i], px=xa+(xb-xa)*r[0], t=cl(age-0.04-r[0]*0.3), q=t/0.4; if(t<=0||q>1) continue; UPR(g,o,px,o.gy); glow(g,px,o.gy-(60+180*r[1])*eo(q)+140*q*q,(6+7*r[2])*(1-q),i%2?PINK:CY,0.9*(1-q)); g.restore(); } g.restore(); return; }
  if(age<0.09){ g.fillStyle=C(WH,0.5*(1-age/0.09)); g.fillRect(-6000,-6000,12000,12000); }
  g.globalCompositeOperation='source-over'; DIR(g,o,x0,y);
  for(var e=2;e>=0;e--){ var xe=x-fw*e*110*(0.4+k), ae=al/(1+e*1.6), R=300*(1+0.3*k)*(1-e*0.08); g.save(); g.translate(xe-fw*R*0.55,y); g.scale(fw,1); crescent(g,R,150,1.2,VIO,0.34*ae); crescent(g,R,90,1.15,CY,0.7*ae); if(!e) crescent(g,R+5,28,1.05,WH,0.97*ae); g.restore(); }
  glow(g,x+fw*120,y,200*(1-k*0.5),CY,0.6*al);
  for(i=0;i<18;i++){ var r2=o.r2[i], tt=age-r2[2]*0.2; if(tt<0) continue; var q2=cl(tt/0.5); glow(g,x0+fw*d*r2[0]+(r2[1]-0.5)*40,y+(r2[1]-0.5)*520*(0.4+q2),(7+9*r2[2])*(1-q2),i%2?CY:PINK,0.8*(1-q2)); }
  g.restore();
  for(i=0;i<9;i++){ var us=(i+0.5)/9, xs=x0+fw*1250*us, ts=age-o.life*(1-Math.pow(1-us,1/3))-0.02; if(ts<0) continue; var hs=(300+140*o.r2[i][0])*eo(ts/0.08)*(1-ei(ts/0.45)); if(hs<2) continue; var ws=26*(1-0.5*cl(ts/0.45));
   UPR(g,o,xs,o.gy); var lg=g.createLinearGradient(0,o.gy,0,o.gy-hs); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.4,C(CY,0.8)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(xs-ws,o.gy+4); g.lineTo(xs+(o.r2[i][1]-0.5)*40,o.gy-hs); g.lineTo(xs+ws,o.gy+4); g.closePath(); g.fill(); g.restore(); }
  if(k>0.72){ var qb=(k-0.72)/0.28; UPR(g,o,x,y); glow(g,x,y,420*eo(qb),PINK,0.9*(1-qb)); g.strokeStyle=C(WH,0.9*(1-qb)); g.lineWidth=12*(1-qb)+1; g.beginPath(); g.arc(x,y,80+360*eo(qb),0,TAU); g.stroke(); g.restore(); }
  g.restore(); }
};
window.SKFX_SCYW={
 clear:function(){ L.length=0; SH.length=0; },
 shake:function(T){ var x=0,y=0; for(var i=0;i<SH.length;i++){ var a=T-SH[i][0]; if(a<0||a>0.32) continue; var m=SH[i][1]*(1-a/0.32); x+=Math.sin(a*95)*m; y+=Math.cos(a*120)*m*0.7; } return [x,y]; },
 spawn:function(type,T,o){ if(!D[type]) return; ANG(o); var r=rng(Math.floor(T*1000)+type.length*7919); o.type=type; o.t0=T; o.life=LIFE[type]; o.r2=[]; for(var i=0;i<26;i++) o.r2.push([r(),r(),r()]);
  if(type==='slamBig'){ o.ck=[]; for(i=0;i<10;i++){ var pts=[[0,0]], ang=i/10*TAU+(r()-0.5)*0.5, x=0, y=0; for(var j=0;j<6;j++){ var a=ang+(r()-0.5)*0.9; x+=Math.cos(a)*(40+r()*30); y+=Math.sin(a)*(40+r()*30)*0.32; pts.push([x,y]); } o.ck.push(pts); }
   o.sp=[]; for(i=0;i<9;i++){ var sa=i/9*TAU+r()*0.4, rr=120+r()*150; o.sp.push({x:Math.cos(sa)*rr,y:Math.sin(sa)*rr*0.3,h:240+r()*260,w:16+r()*16,d:0.02+r()*0.1,lean:(r()-0.5)*2}); }
   o.ch=[]; for(i=0;i<18;i++) o.ch.push({vx:(r()-0.5)*900,vy:-420-r()*520,sz:5+r()*7}); }
  if(SHAKE[type]) SH.push([T,SHAKE[type]]); if(SH.length>12) SH.shift();
  L.push(o); },
 draw:function(g,T,layer){ for(var i=L.length-1;i>=0;i--){ var o=L[i], age=T-o.t0; if(age<0||age>o.life){ if(layer==='front') L.splice(i,1); continue; } g.save(); var sc=(SCALE[o.type]||1)*({dashTrail:1,leapArc:1,moonDive:1,fistDash:1}[o.type]?1:1.3); if(sc!==1){ var ox=o.type==='tornado'?o.X+o.fw*o.vx*Math.min(age,0.86):o.X; if(o.th){ var mo=MP(o,ox,o.gy); g.translate((mo[0]-ox)*(1-sc),(mo[1]-o.gy)*(1-sc)); } g.translate(ox,o.gy); g.scale(sc,sc); g.translate(-ox,-o.gy); } var md=o.th&&MODE[o.type]?MODE[o.type](o,age):null; if(md){ if(md[0]==='up') UPR(g,o,o.X+o.fw*md[1],o.gy); else DIR(g,o,o.X+o.fw*md[1],o.gy-md[2]); } D[o.type](g,o,age,age/o.life,layer); if(md) g.restore(); g.restore(); } }
};
})();

