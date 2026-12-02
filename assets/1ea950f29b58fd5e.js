
// SKFX (dagger build, violet smoke + toxic green): code-drawn skill effects for the twin dagger skill redesign demo (Motion placeholder, NOT final VFX; 1 Dec 2026).
// Stage units. Layers: 'back' behind the hero, 'front' over. No rune circles, no ground cracks (DeaRz dagger rules). Slashes are crescent moons: solid violet body + white rim.
(function(){
var L=[], SH=[], TAU=Math.PI*2;
var SCALE={riseSlash:2.0,spinRing:1.75,shadowDash:1.7,shadowCut:1.75,xBurst:1.75,xSlash:1.75,stormShadows:1.75,plungeHit:1.75,smokeCloud:1.75,venomFan:1.7,blinkLine:1.3}, SHAKE={venomFan:6,xBurst:9,plungeHit:13,smokeCloud:5,riseSlash:6,shadowDash:5,venomDagger:3};
function cl(x){ return x<0?0:x>1?1:x; } function eo(x){ x=cl(x); return 1-Math.pow(1-x,3); } function ei(x){ x=cl(x); return x*x; }
function C(c,a){ return 'rgba('+c[0]+','+c[1]+','+c[2]+','+cl(a).toFixed(3)+')'; }
var VIO=[150,70,230], DEEP=[36,18,58], MID=[74,36,112], HL=[122,79,176], CY=[156,255,60], WH=[255,255,255], PINK=[214,176,255];
function dim(g,a){ if(a<=0.004) return; g.fillStyle='rgba(14,6,30,'+cl(a).toFixed(3)+')'; g.fillRect(-9000,-9000,18000,18000); }
function rng(s){ s=(Math.abs(s)%2147483646)+1; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
function glow(g,x,y,r,col,al){ if(r<=0.5||al<=0.004) return; var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,C(WH,al)); gr.addColorStop(0.3,C(col,al*0.75)); gr.addColorStop(1,C(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
// crescent bulging toward +x (use g.scale(fw,1) to flip), R outer radius, d = thickness at the middle, a = half opening angle
function crescent(g,R,d,a,col,al){ var ex=R*Math.cos(a)+d, ey=R*Math.sin(a), Ri=Math.hypot(ex,ey), a2=Math.atan2(ey,ex); g.fillStyle=C(col,al); g.beginPath(); g.arc(0,0,R,-a,a); g.arc(-d,0,Ri,a2,-a2,true); g.closePath(); g.fill(); }
function bandPts(g,pts,wFn,col,al){ var n=pts.length, up=[], dn=[]; for(var i=0;i<n;i++){ var a=pts[Math.max(0,i-1)], b=pts[Math.min(n-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=wFn(i/(n-1))/2; up.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]); dn.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]); }
  g.fillStyle=C(col,al); g.beginPath(); g.moveTo(up[0][0],up[0][1]); for(i=1;i<n;i++) g.lineTo(up[i][0],up[i][1]); for(i=n-1;i>=0;i--) g.lineTo(dn[i][0],dn[i][1]); g.closePath(); g.fill(); }

// crescent moon slash (bulges toward +x): solid violet body, bright rim
function moon(g,R,d,a,al){ crescent(g,R+10,d*1.5,a,DEEP,0.55*al); crescent(g,R,d,a,VIO,0.95*al); crescent(g,R,d*0.62,a*0.96,PINK,0.9*al); crescent(g,R+3,d*0.26,a*0.9,WH,al); }
// one smoke blob (dark violet, lit from the top)
function blob(g,x,y,r,al){ if(r<2||al<=0.01) return; var gr=g.createRadialGradient(x-r*0.25,y-r*0.35,r*0.1,x,y,r); gr.addColorStop(0,C(HL,0.5*al)); gr.addColorStop(0.4,C(MID,0.46*al)); gr.addColorStop(0.75,C(DEEP,0.3*al)); gr.addColorStop(1,C(DEEP,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
// shadow clone: dark lunging figure facing +x, s = height, feet at (0,0). Green eyes, two blade glints, smoke tail.
var CURSC=1, HEROU=330/300;   /* r295b (Code): clone height multiplier, set from the measured in-game hero height via SKFX.heroU(v) */
function shade(g,s,al,pose){ if(al<=0.01) return; var u=HEROU/CURSC; g.save(); g.scale(u,u); g.lineJoin='round'; g.lineCap='round';
  for(var i=0;i<4;i++){ g.fillStyle=C(DEEP,0.34*al*(1-i/4)); g.beginPath(); g.ellipse(-90-i*70,-150+i*8,70-i*8,95-i*14,0,0,TAU); g.fill(); }
  g.fillStyle=C([22,10,40],0.96*al); g.strokeStyle=C(VIO,0.8*al); g.lineWidth=5;
  g.beginPath(); g.moveTo(-70,-8); g.lineTo(-20,-110); g.quadraticCurveTo(-30,-190,40,-215); g.quadraticCurveTo(95,-210,110,-170); g.lineTo(70,-120); g.lineTo(95,-40); g.lineTo(130,-4); g.lineTo(84,0); g.lineTo(30,-70); g.lineTo(-30,-2); g.closePath(); g.fill(); g.stroke(); // body + legs
  g.beginPath(); g.arc(88,-232,46,0,TAU); g.fill(); g.stroke(); // head
  g.beginPath(); g.moveTo(60,-262); g.quadraticCurveTo(-40,-300,-120,-262); g.quadraticCurveTo(-50,-268,48,-232); g.closePath(); g.fill(); // scarf
  g.lineWidth=20; g.strokeStyle=C([22,10,40],0.96*al); g.beginPath(); g.moveTo(60,-190); g.lineTo(pose?150:160,pose?-250:-170); g.stroke(); g.beginPath(); g.moveTo(40,-180); g.lineTo(-30,-150); g.stroke(); // arms
  function bl(x,y,a,L){ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=C(PINK,al); g.beginPath(); g.moveTo(0,-9); g.lineTo(L,0); g.lineTo(0,9); g.closePath(); g.fill(); g.fillStyle=C(WH,al); g.beginPath(); g.moveTo(0,-3); g.lineTo(L,0); g.lineTo(0,3); g.closePath(); g.fill(); g.restore(); }
  bl(pose?150:160,pose?-250:-170,pose?-1.0:0.05,120); bl(-30,-150,2.6,100);
  g.fillStyle=C(CY,al); g.beginPath(); g.ellipse(104,-238,12,5,-0.2,0,TAU); g.fill(); glow(g,104,-238,34,CY,0.6*al);
  g.restore(); }
// big dagger pointing +x, L = length
function dagger(g,L,al){ if(al<=0.01) return; var w=L*0.11; glow(g,L*0.5,0,L*0.42,CY,0.35*al);
  g.fillStyle=C([40,22,66],al); g.fillRect(-L*0.2,-w*0.3,L*0.2,w*0.6); g.fillStyle=C(CY,al); g.fillRect(-L*0.02,-w*1.05,L*0.045,w*2.1);
  g.fillStyle=C(VIO,al); g.beginPath(); g.moveTo(L*0.03,-w); g.quadraticCurveTo(L*0.7,-w*0.9,L,0); g.quadraticCurveTo(L*0.7,w*0.9,L*0.03,w); g.closePath(); g.fill();
  g.fillStyle=C(PINK,al); g.beginPath(); g.moveTo(L*0.03,-w*0.55); g.quadraticCurveTo(L*0.7,-w*0.5,L,0); g.lineTo(L*0.03,0); g.closePath(); g.fill();
  g.strokeStyle=C(CY,0.9*al); g.lineWidth=Math.max(2,w*0.14); g.beginPath(); g.moveTo(L*0.08,0); g.lineTo(L*0.9,0); g.stroke(); }
function motes(g,o,x,y,sx,sy,n,age,al){ for(var i=0;i<n;i++){ var r=o.r2[i%26], q=cl((age-r[2]*0.12)/0.5); if(q<=0||q>=1) continue; glow(g,x+(r[0]-0.5)*sx*(0.4+q),y+(r[1]-0.5)*sy-90*q,(7+9*r[2])*(1-q),i%3?CY:PINK,0.9*al*(1-q)); } }
var LIFE={smokePuff:0.6,shadowDash:0.6,shadowCut:0.38,xBurst:0.5,venomDagger:0.56,xSlash:0.32,blinkLine:0.24,venomFan:0.55,stormShadows:0.82,plunge:0.24,plungeHit:0.65,smokeCloud:0.95,riseSlash:0.55,spinRing:0.4};
var D={
 riseSlash:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, x=o.X+fw*110, gi=cl(age/0.05), al=gi*(1-k*k), up=260*eo(k);
  g.save(); g.globalCompositeOperation='source-over';
  var gr=g.createLinearGradient(0,o.gy,0,o.gy-640); gr.addColorStop(0,C(WH,0.75*al)); gr.addColorStop(0.4,C(VIO,0.45*al)); gr.addColorStop(1,C(VIO,0)); g.fillStyle=gr; var w=70*(1-0.6*k); g.fillRect(x-w/2,o.gy-640,w,640);
  g.translate(x-fw*40,o.gy-170-up); g.scale(fw,1); g.rotate(-0.95); var R=230*(1+0.3*k); crescent(g,R,95,1.15,VIO,0.35*al); crescent(g,R,55,1.1,CY,0.7*al); crescent(g,R+4,16,1.0,WH,0.95*al); g.restore();
  g.save(); g.globalCompositeOperation='source-over'; for(var i=0;i<12;i++){ var r=o.r2[i], t=age-r[2]*0.1; if(t<0) continue; var q=t/0.45; if(q>1) continue; glow(g,x+(r[0]-0.5)*220,o.gy-60-(260+380*r[1])*eo(q),(9+8*r[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); } g.restore(); },
 spinRing:function(g,o,age,k,layer){ var x=o.X+o.fw*(o.vx||0)*age, y=o.gy-(o.h||150), al=cl(age/0.05)*(1-k*k), R=(o.R||260)*(0.6+0.4*eo(k*2)), i; g.save(); g.lineCap='round';
  for(i=0;i<3;i++){ var a0=o.fw*age*22+i*TAU/3, a1=a0+2.2, b=layer==='back'; g.save(); g.translate(x,y+i*26-26); g.scale(1,0.3);
   g.beginPath(); g.rect(-900,b?-900:0,1800,900); g.clip();
   g.strokeStyle=C(VIO,0.5*al); g.lineWidth=70; g.beginPath(); g.arc(0,0,R,a0,a1); g.stroke(); g.strokeStyle=C(CY,0.8*al); g.lineWidth=34; g.beginPath(); g.arc(0,0,R,a0+0.25,a1); g.stroke(); g.strokeStyle=C(WH,0.95*al); g.lineWidth=10; g.beginPath(); g.arc(0,0,R,a0+0.7,a1); g.stroke(); g.restore(); }
  if(layer==='back'&&!o.h){ g.fillStyle=C([225,190,130],0.35*al); g.beginPath(); g.ellipse(x,o.gy+4,R*1.1,R*0.3,0,0,TAU); g.fill(); }
  g.restore(); },
 // vanish / appear puff
 smokePuff:function(g,o,age,k,layer){ var x=o.X+o.fw*(o.dx||0), y=o.gy-(o.h||150), s=o.s||1, i; if(layer==='back'){ for(i=0;i<5;i++){ var r=o.r2[i], a=i/5*TAU+r[0]; blob(g,x+Math.cos(a)*(40+190*eo(k))*s,y+Math.sin(a)*(30+110*eo(k))*s-70*k,(110+90*r[1])*s*(0.5+0.7*eo(k*2)),(1-k)); } return; }
  for(i=5;i<12;i++){ var r2=o.r2[i], a2=i/7*TAU+r2[0]*2; blob(g,x+Math.cos(a2)*(30+230*eo(k))*s,y+Math.sin(a2)*(20+150*eo(k))*s-90*k,(90+80*r2[1])*s*(0.5+0.8*eo(k*2)),0.85*(1-k*k)); }
  glow(g,x,y,170*s*(1-k),VIO,0.7*cl(1-age/0.12)); motes(g,o,x,y,360*s,300*s,10,age,1); },
 // S1: dash through. dark streak, shadow at the head, 3 moon cuts along the way
 shadowDash:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, dt=o.dt||0.15, pr=cl(age/dt), al=age<0.26?1:1-(age-0.26)/0.34, x0=o.X, y=o.gy-150, x1=x0+fw*len*pr, i;
  if(layer==='back'){ dim(g,0.3*cl(age/0.04)*cl(al)); for(i=0;i<8;i++){ var u=(i+0.5)/8; if(pr<u) continue; var q=cl((age-dt*u)/0.45); blob(g,x0+fw*len*u,o.gy-30-50*q,80+70*q,0.8*(1-q)); } return; }
  g.save(); function taper(h,col,a){ g.fillStyle=C(col,a*al); g.beginPath(); g.moveTo(x0,y); g.quadraticCurveTo(x0+(x1-x0)*0.75,y-h,x1,y); g.quadraticCurveTo(x0+(x1-x0)*0.75,y+h,x0,y); g.fill(); }
  taper(210,DEEP,0.6); taper(120,VIO,0.7); taper(34,WH,0.95);
  for(i=0;i<14;i++){ var r=o.r2[i], lx=x0+fw*len*pr*r[0], ly=y+(r[1]-0.5)*300; g.strokeStyle=C(i%3?PINK:CY,0.65*al*(1-r[0]*0.5)); g.lineWidth=2+4*r[2]; g.beginPath(); g.moveTo(lx,ly); g.lineTo(lx-fw*(140+220*r[2]),ly); g.stroke(); }
  for(i=0;i<3;i++){ var ta=dt*(0.4+0.2*i), tc=age-ta; if(tc<0) continue; var qc=cl(tc/0.3), a2=(1-qc)*(1-qc), cxp=x0+fw*len*(0.42+0.2*i); g.save(); g.translate(cxp,y-10+(i-1)*24); g.scale(fw,1); g.rotate((i%2?0.9:-0.9)); g.translate(-150,0); moon(g,230*(0.7+0.4*eo(qc*3)),64,1.2,a2); g.restore(); glow(g,cxp,y-10,120*(1-qc),CY,0.6*a2); }
  if(age<dt+0.05){ g.save(); g.translate(x1,o.gy); g.scale(fw,1); shade(g,330,0.9*cl(1-(age-dt)/0.05)); g.restore(); }
  g.restore(); },
 // S1: after-shadow follows and cuts again
 shadowCut:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, x=o.X+fw*(o.dx||0), y=o.gy-150, a=(1-k)*(1-k), q=eo(k*1.6); g.save();
  g.save(); g.translate(x-fw*(260-420*q),o.gy); g.scale(fw,1); shade(g,330,0.85*cl(1-k*1.25)); g.restore();
  g.save(); g.translate(x,y); g.scale(fw,1); g.rotate(o.rot||0); g.translate(-170,0); moon(g,250*(0.7+0.4*eo(k*3)),70,1.2,a); g.restore();
  glow(g,x,y,150*(1-k),CY,0.7*a); motes(g,o,x,y,300,260,8,age,1); g.restore(); },
 // S1 finisher: all cut marks burst at once
 xBurst:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||0), y=o.gy-150, w=o.w||800, i; if(layer==='back'){ dim(g,0.42*cl(age/0.03)*(1-k)); return; } g.save();
  if(age<0.05){ g.fillStyle=C(WH,0.3*(1-age/0.05)); g.fillRect(-6000,-6000,12000,12000); }
  for(i=0;i<5;i++){ var r=o.r2[i], ang=(i-2)*0.42+(r[0]-0.5)*0.2, cxp=x+(i-2)*w*0.2, Lh=(w*0.55+r[1]*160)*(0.5+0.5*eo(k*5)), th=(1-k)*(1-k); g.save(); g.translate(cxp,y+(r[2]-0.5)*90); g.rotate(ang);
   g.fillStyle=C(DEEP,0.6*th); g.beginPath(); g.ellipse(0,0,Lh,34*th+6,0,0,TAU); g.fill(); g.fillStyle=C(VIO,0.95*th); g.beginPath(); g.ellipse(0,0,Lh*0.97,22*th+3,0,0,TAU); g.fill(); g.fillStyle=C(WH,th); g.beginPath(); g.ellipse(0,0,Lh*0.92,7*th+1,0,0,TAU); g.fill(); g.restore(); }
  glow(g,x,y,420*(1-k*0.5),VIO,0.6*(1-k)); g.strokeStyle=C(CY,0.9*(1-k)); g.lineWidth=12*(1-k)+1; g.beginPath(); g.ellipse(x,y,(120+w*0.6*eo(k)),(60+220*eo(k)),0,0,TAU); g.stroke();
  for(i=0;i<26;i++){ var r3=o.r2[i], q=cl((age-r3[2]*0.06)/0.44); if(q<=0) continue; glow(g,x+(r3[0]-0.5)*w*1.3*(0.3+eo(q)),y+(r3[1]-0.5)*420*(0.3+eo(q))+120*q*q,(8+10*r3[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); }
  g.restore(); },
 // S2: giant venom dagger flies out, splits into 5 spinning blades at the far end, then flies back
 venomDagger:function(g,o,age,k,layer){ var fw=o.fw, t1=o.out, t2=o.out+o.spin, t3=t2+o.back, x0=o.X+fw*150, y=o.gy-150, xe=o.X+fw*o.dist, x, i, al=cl(age/0.03)*cl((o.life-age)/0.05);
  if(age<t1) x=x0+(xe-x0)*(age/t1); else if(age<t2) x=xe; else x=xe+(x0-xe)*cl((age-t2)/o.back);
  if(layer==='back'){ dim(g,0.24*al); g.lineCap='round'; var xa=Math.min(x0,x), xb=Math.max(x0,x); g.strokeStyle=C(DEEP,0.5*al); g.lineWidth=46; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x,o.gy+6); g.stroke(); g.strokeStyle=C(CY,0.7*al); g.lineWidth=8; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x,o.gy+6); g.stroke();
   for(i=0;i<10;i++){ var r=o.r2[i], px=x0+(xe-x0)*r[0], q=((age*2.2+r[1])%1); if(Math.abs(px-x0)>Math.abs(x-x0)&&age<t1) continue; blob(g,px,o.gy-30-110*q,50+50*q,0.5*al*(1-q)); } return; }
  g.save();
  if(age<t1||age>=t2){ var dirx=age<t1?fw:-fw, pts=[], n=16; for(i=0;i<=n;i++){ var u=i/n; pts.push([x-dirx*(40+620*(1-u)),y+Math.sin(u*8+age*40)*14*(1-u)]); }
   bandPts(g,pts,function(u){ return 230*Math.pow(u,0.8); },DEEP,0.55*al); bandPts(g,pts,function(u){ return 150*Math.pow(u,0.9); },CY,0.5*al); bandPts(g,pts,function(u){ return 46*u; },WH,0.9*al);
   g.save(); g.translate(x,y); g.scale(dirx,1); g.translate(-250,0); dagger(g,520,al); g.restore(); }
  else { var ts=age-t1, qs=ts/o.spin, R=360*(0.5+0.5*eo(qs*4)), rot=fw*ts*38;
   for(i=0;i<3;i++){ var qr=((ts*5+i/3)%1); g.strokeStyle=C(i%2?CY:VIO,0.8*(1-qr)); g.lineWidth=16*(1-qr)+2; g.beginPath(); g.ellipse(xe,y,(120+330*qr),(120+330*qr)*0.9,0,0,TAU); g.stroke(); }
   g.save(); g.translate(xe,y); for(i=0;i<5;i++){ g.save(); g.rotate(rot+i*TAU/5); g.translate(40,0); dagger(g,R,0.95); g.restore(); g.save(); g.rotate(rot+i*TAU/5-0.5*fw); g.scale(1,1); g.translate(R*0.2,0); g.globalAlpha=0.5; g.rotate(Math.PI/2*fw); g.translate(0,-R*0.9*fw); g.restore(); }
   for(i=0;i<5;i++){ g.save(); g.rotate(rot+i*TAU/5+0.15*fw); g.scale(fw,1); g.translate(-R*0.25,0); g.rotate(0); crescent(g,R*1.12,26,0.5,PINK,0.55); g.restore(); }
   g.restore(); glow(g,xe,y,150,CY,0.55); }
  motes(g,o,x,y,420,300,14,(age*3)%0.5,al);
  g.restore(); },
 // small crossing cut right in front
 xSlash:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, s=o.s||1, x=o.X+fw*(o.dx||140), y=o.gy-(o.h||150), a=(1-k)*(1-k), i; g.save();
  for(i=0;i<2;i++){ g.save(); g.translate(x,y); g.scale(fw,1); g.rotate(i?0.8:-0.8); g.translate(-190*s,0); moon(g,260*s*(0.75+0.35*eo(k*3)),70*s,1.15,a); g.restore(); }
  glow(g,x,y,170*s*(1-k),CY,0.7*a); motes(g,o,x,y,340,280,10,age,1); g.restore(); },
 // S2: blink streak from the previous spot to the new one
 blinkLine:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, x1=o.X, x0=o.X+fw*o.from, y1=o.gy-150-(o.h||0), y0=o.gy-150, a=(1-k)*(1-k), i; g.save(); g.lineCap='round';
  g.strokeStyle=C(DEEP,0.6*a); g.lineWidth=90*a+6; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke(); g.strokeStyle=C(VIO,0.9*a); g.lineWidth=34*a+3; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke(); g.strokeStyle=C(WH,a); g.lineWidth=8*a+1; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke();
  for(i=0;i<3;i++){ var u=(i+0.5)/3; g.save(); g.translate(x0+(x1-x0)*u,o.gy-(o.h||0)*u); g.scale(o.from<0?fw:-fw,1); shade(g,310,0.4*a*(0.4+u*0.6)); g.restore(); }
  for(i=0;i<10;i++){ var r=o.r2[i], q=cl(age/0.24); glow(g,x0+(x1-x0)*r[0],y0+(y1-y0)*r[0]+(r[1]-0.5)*160-50*q,(6+8*r[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); } g.restore(); },
 // S2 finisher: 5 venom daggers thrown down in a fan from mid-air, each bursts on landing
 venomFan:function(g,o,age,k,layer){ var fw=o.fw, x0=o.X+fw*60, y0=o.gy-(o.h||400), fl=o.fl||0.05, i; if(layer==='back'){ dim(g,0.3*cl(age/0.03)*(1-k)); for(i=0;i<5;i++){ var tx=o.X+fw*(260+i*290), q=cl((age-fl)/0.45); if(q<=0) continue; g.fillStyle=C(DEEP,0.5*(1-q)); g.beginPath(); g.ellipse(tx,o.gy+6,170*eo(q*3),50*eo(q*3),0,0,TAU); g.fill(); g.strokeStyle=C(CY,0.9*(1-q)); g.lineWidth=14*(1-q)+1; g.beginPath(); g.ellipse(tx,o.gy+6,60+210*eo(q),(60+210*eo(q))*0.3,0,0,TAU); g.stroke(); } return; }
  g.save(); g.lineCap='round';
  for(i=0;i<5;i++){ var tx2=o.X+fw*(260+i*290), ty=o.gy-10, d=cl((age-i*0.006)/fl), px=x0+(tx2-x0)*d, py=y0+(ty-y0)*d, ang=Math.atan2(ty-y0,tx2-x0), fa=age<fl+0.2?1:cl(1-(age-fl-0.2)/0.2);
   var ta=cl(1-(age-fl)/0.22); if(ta>0){ g.strokeStyle=C(DEEP,0.5*ta); g.lineWidth=20; g.beginPath(); g.moveTo(x0,y0); g.lineTo(px,py); g.stroke(); g.strokeStyle=C(CY,0.75*ta); g.lineWidth=8; g.beginPath(); g.moveTo(x0,y0); g.lineTo(px,py); g.stroke(); g.strokeStyle=C(WH,0.95*ta); g.lineWidth=4; g.beginPath(); g.moveTo(x0,y0); g.lineTo(px,py); g.stroke(); }
   g.save(); g.translate(px,py); g.rotate(ang); var dl=150/CURSC; g.translate(-dl*0.92,0); dagger(g,dl,fa); g.restore();
   if(d>=1){ var q2=cl((age-fl)/0.4), a2=(1-q2)*(1-q2); glow(g,tx2,ty-30,130*(1-q2*0.5),CY,0.8*a2); for(var j=0;j<5;j++){ var r=o.r2[(i*5+j)%26], aa=-Math.PI*(0.15+0.7*j/4), L1=(110+150*r[0])/CURSC*eo(q2*2.5), w=(14+10*r[1])/CURSC*(1-q2); g.fillStyle=C(j%2?CY:VIO,0.95*(1-q2)); g.beginPath(); g.moveTo(tx2-w,ty); g.lineTo(tx2+Math.cos(aa)*L1,ty+Math.sin(aa)*L1); g.lineTo(tx2+w,ty); g.closePath(); g.fill(); }
    blob(g,tx2,ty-60-80*q2,110+110*q2,0.8*(1-q2)); } }
  motes(g,o,o.X+fw*840,o.gy-120,1500,300,22,age-fl,1); g.restore(); },
 // S3: 8 shadows dash through the target area one after another, each leaves a moon cut
 stormShadows:function(g,o,age,k,layer){ var fw=o.fw, cxp=o.X+fw*(o.dx||0), cy=o.gy-150, n=o.n||8, gap=o.gap||0.06, i, env=cl(age/0.05)*cl((o.life-age)/0.2);
  if(layer==='back'){ dim(g,0.4*env); for(i=0;i<8;i++){ var r=o.r2[i], q=((age*1.3+r[0])%1), a=r[1]*TAU; blob(g,cxp+Math.cos(a)*420*(0.5+0.5*q),o.gy-20+Math.sin(a)*120-50*q,90+80*q,0.5*env*(1-q)); } return; }
  g.save();
  for(i=0;i<n;i++){ var t=age-(0.03+i*gap)+0.07; if(t<0) continue; var rr=o.r2[i+8], side=(i%2?1:-1), ang=(rr[0]-0.5)*1.1, hy=(rr[1]-0.5)*180, qd=cl(t/0.14), qf=cl((t-0.07)/0.34);
   var dx=Math.cos(ang)*side, dy=Math.sin(ang), d=-700+1400*qd, px=cxp+dx*d, py=cy+hy+dy*d*0.5;
   if(t<0.2){ var ta=cl(1-(t-0.12)/0.08); g.lineCap='round'; g.strokeStyle=C(DEEP,0.6*ta); g.lineWidth=70; g.beginPath(); g.moveTo(px,py); g.lineTo(px-dx*520,py-dy*260); g.stroke(); g.strokeStyle=C(VIO,0.8*ta); g.lineWidth=24; g.beginPath(); g.moveTo(px,py); g.lineTo(px-dx*460,py-dy*230); g.stroke(); g.strokeStyle=C(WH,0.95*ta); g.lineWidth=5; g.beginPath(); g.moveTo(px,py); g.lineTo(px-dx*420,py-dy*210); g.stroke();
    g.save(); g.translate(px,py+150); g.scale(side,1); shade(g,300,0.92*ta,i%3===0); g.restore(); }
   if(t>=0.07&&qf<1){ var a2=(1-qf)*(1-qf); g.save(); g.translate(cxp+(rr[2]-0.5)*260,cy+hy); g.scale(side,1); g.rotate(ang*side+(i%2?0.5:-0.5)); g.translate(-190,0); moon(g,270*(0.7+0.4*eo(qf*3)),72,1.25,a2); g.restore(); glow(g,cxp+(rr[2]-0.5)*260,cy+hy,130*(1-qf),CY,0.6*a2); } }
  motes(g,o,cxp,cy,900,420,20,(age*2)%0.5,env);
  g.restore(); },
 // S3: fall from the sky
 plunge:function(g,o,age,k,layer){ if(layer!=='front') return; var x=o.X, top=o.gy-1100, bot=o.gy-(o.h||360)*(1-cl(age/0.09))-120, al=cl(age/0.03)*(1-k); g.save();
  var lg=g.createLinearGradient(0,top,0,bot); lg.addColorStop(0,C(VIO,0)); lg.addColorStop(0.6,C(VIO,0.7*al)); lg.addColorStop(1,C(WH,0.95*al)); g.fillStyle=lg; g.beginPath(); g.moveTo(x-10,top); g.lineTo(x-90,bot); g.lineTo(x+90,bot); g.lineTo(x+10,top); g.closePath(); g.fill();
  g.fillStyle=C(WH,0.9*al); g.fillRect(x-10,top,20,bot-top); g.restore(); },
 plungeHit:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||0), gy=o.gy, i; g.save();
  if(layer==='back'){ dim(g,0.4*cl(age/0.03)*(1-k)); g.fillStyle=C(DEEP,0.6*(1-k)); g.beginPath(); g.ellipse(x,gy+4,520*eo(k*3),150*eo(k*3),0,0,TAU); g.fill();
   for(i=0;i<3;i++){ var q=cl((age-i*0.07)/0.5); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?CY:VIO,0.9*(1-q)); g.lineWidth=30*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,(120+560*eo(q)),(120+560*eo(q))*0.3,0,0,TAU); g.stroke(); } g.restore(); return; }
  if(age<0.05){ g.fillStyle=C(WH,0.28*(1-age/0.05)); g.fillRect(-6000,-6000,12000,12000); }
  for(i=0;i<12;i++){ var r=o.r2[i], a=i/12*TAU, t=age-r[0]*0.05; if(t<0) continue; var h=(240+300*r[1])*eo(t/0.08)*(1-ei(t/0.5)); if(h<3) continue; var sx=x+Math.cos(a)*300, sy=gy+Math.sin(a)*90, w=(20+18*r[2])*(1-0.5*cl(t/0.5)), lean=Math.cos(a)*0.5;
   var lg=g.createLinearGradient(0,sy,0,sy-h); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.35,C(VIO,0.9)); lg.addColorStop(1,C(CY,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(sx-w,sy); g.lineTo(sx+lean*h,sy-h); g.lineTo(sx+w,sy); g.closePath(); g.fill(); }
  for(i=0;i<10;i++){ var r2=o.r2[i+12], a2=i/10*TAU+r2[0]; blob(g,x+Math.cos(a2)*(140+420*eo(k)),gy-40+Math.sin(a2)*(40+110*eo(k))-80*k,(100+80*r2[1])*(0.6+0.6*eo(k*2)),0.8*(1-k*k)); }
  for(i=0;i<2;i++){ g.save(); g.translate(x,gy-150); g.rotate(i?0.8:-0.8); var th=(1-k)*(1-k), Lh=520*(0.5+0.5*eo(k*5)); g.fillStyle=C(VIO,0.95*th); g.beginPath(); g.ellipse(0,0,Lh,26*th+3,0,0,TAU); g.fill(); g.fillStyle=C(WH,th); g.beginPath(); g.ellipse(0,0,Lh*0.94,8*th+1,0,0,TAU); g.fill(); g.restore(); }
  motes(g,o,x,gy-150,900,400,22,age,1); g.restore(); },
 // S4: poison smoke cloud; hidden hero cuts from inside (moon flashes + green eyes)
 smokeCloud:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||0), gy=o.gy, R=o.R||620, gi=eo(age/0.12), out=age>0.5?cl(1-(age-0.5)/0.3):1, al=gi*out, i;
  if(layer==='back'){ dim(g,0.36*cl(age/0.05)*out); if(age<0.07){ var u=age/0.07, bx=o.X+(x-o.X)*u, by=gy-260-260*Math.sin(Math.PI*u)+120*u; g.fillStyle=C([30,16,50],1); g.beginPath(); g.arc(bx,by,26,0,TAU); g.fill(); glow(g,bx-fw*10,by-24,30,CY,0.9); }
   g.fillStyle=C(DEEP,0.5*al); g.beginPath(); g.ellipse(x,gy+6,R*1.05*gi,R*0.3*gi,0,0,TAU); g.fill();
   for(i=0;i<13;i++){ var r=o.r2[i], a=i/13*TAU+age*(0.8+r[0])*(i%2?1:-1); blob(g,x+Math.cos(a)*R*0.62*gi*(0.6+0.5*r[1]),gy-150-90*r[2]+Math.sin(a)*R*0.17*gi-40*k,(190+130*r[1])*(0.5+0.5*gi)*(1+0.3*k),0.8*al); } return; }
  g.save();
  if(age>0.03&&age<0.12){ var qf=(age-0.03)/0.09; glow(g,x,gy-150,R*0.9*eo(qf),CY,0.5*(1-qf)); g.strokeStyle=C(CY,0.9*(1-qf)); g.lineWidth=14*(1-qf)+1; g.beginPath(); g.ellipse(x,gy-40,R*eo(qf),R*0.34*eo(qf),0,0,TAU); g.stroke(); }
  for(i=13;i<26;i++){ var r2=o.r2[i], a2=i/13*TAU-age*(0.7+r2[0])*(i%2?1:-1); blob(g,x+Math.cos(a2)*R*0.78*gi*(0.55+0.5*r2[1]),gy-120-150*r2[2]+Math.sin(a2)*R*0.2*gi-50*k,(170+120*r2[1])*(0.5+0.5*gi)*(1+0.3*k),0.5*al); }
  (o.cuts||[]).forEach(function(tc,j){ var t=age-tc+0.03; if(t<0||t>0.3) return; var rr=o.r2[j*3%26], q=t/0.3, a3=(1-q)*(1-q), px=x+(rr[0]-0.5)*R*1.1, py=gy-150+(rr[1]-0.5)*150, sd=j%2?1:-1;
   if(t<0.12){ g.save(); g.translate(px-sd*120,py+150); g.scale(sd,1); shade(g,300,0.75*(1-t/0.12),j%2===0); g.restore(); }
   g.save(); g.translate(px,py); g.scale(sd,1); g.rotate((rr[2]-0.5)*1.8); g.translate(-200,0); moon(g,290*(0.7+0.4*eo(q*3)),78,1.25,a3); g.restore(); glow(g,px,py,150*(1-q),CY,0.7*a3); });
  for(i=0;i<20;i++){ var r3=o.r2[i], h=((age*0.9+r3[0])%1); glow(g,x+(r3[1]-0.5)*R*1.7,gy-20-h*420,(6+8*r3[2])*(1-h*0.6),CY,0.75*al*(1-h)); }
  g.restore(); }
};
window.SKFX={ heroU:function(v){ if(v>0) HEROU=v; return HEROU; },
 clear:function(){ L.length=0; SH.length=0; },
 shake:function(T){ var x=0,y=0; for(var i=0;i<SH.length;i++){ var a=T-SH[i][0]; if(a<0||a>0.32) continue; var m=SH[i][1]*(1-a/0.32); x+=Math.sin(a*95)*m; y+=Math.cos(a*120)*m*0.7; } return [x,y]; },
 spawn:function(type,T,o){ if(!D[type]) return; var r=rng(Math.floor(T*1000)+type.length*7919); o.type=type; o.t0=T; o.life=LIFE[type]; o.r2=[]; for(var i=0;i<26;i++) o.r2.push([r(),r(),r()]);
  if(SHAKE[type]) SH.push([T,SHAKE[type]]); if(SH.length>12) SH.shift(); L.push(o); },
 draw:function(g,T,layer){ for(var i=L.length-1;i>=0;i--){ var o=L[i], age=T-o.t0; if(age<0||age>o.life){ if(layer==='front') L.splice(i,1); continue; } g.save(); var sc=SCALE[o.type]; CURSC=sc||1; if(sc){ var ox=(o.type==='venomFan'||o.type==='blinkLine')?o.X:o.X+o.fw*(o.dx||0); g.translate(ox,o.gy); g.scale(sc,sc); g.translate(-ox,-o.gy); } D[o.type](g,o,age,age/o.life,layer); g.restore(); } }
};
})();

