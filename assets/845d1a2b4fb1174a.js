
// SKFX (hammer build: brass/steam + blue lightning, built on the fist build): grand code-drawn skill effects for the fist skill demo (Motion placeholder, NOT final VFX; 1 Dec 2026 DeaRz "ขอเอฟเฟกอลังกว่านี้").
// Stage units (same space as SCYFX). Every piece grows in and fades out; long pieces keep moving. Layers: 'back' behind the hero, 'front' over.
(function(){
var L=[], SH=[], TAU=Math.PI*2;
// drawn ground-slam fire pack (Art rows 530-531, fistspike_* + fistground_*), 2x images
var ARTG=(function(){ var S={"spike1_rising": {"src": "assets/531312b4d9720cdb.png", "w": 151, "h": 148, "px": 75, "py": 145}, "spike2_rising": {"src": "assets/951730d860e782b0.png", "w": 149, "h": 141, "px": 74, "py": 138}, "spike3_rising": {"src": "assets/b9ac4132eab00158.png", "w": 202, "h": 155, "px": 101, "py": 152}, "spike4_rising": {"src": "assets/5f98e061b19cef5a.png", "w": 108, "h": 170, "px": 54, "py": 167}, "spike1_full": {"src": "assets/9958f5172672537e.png", "w": 158, "h": 309, "px": 79, "py": 306}, "spike2_full": {"src": "assets/b86877c599b6880c.png", "w": 174, "h": 308, "px": 87, "py": 305}, "spike3_full": {"src": "assets/8bbd48789922a9d1.png", "w": 224, "h": 308, "px": 112, "py": 305}, "spike4_full": {"src": "assets/b38336fa2933aa7b.png", "w": 110, "h": 308, "px": 55, "py": 305}, "spike1_dying": {"src": "assets/4c2b4546b4ca3948.png", "w": 122, "h": 206, "px": 61, "py": 203}, "spike2_dying": {"src": "assets/1e6da9e34312868f.png", "w": 130, "h": 195, "px": 65, "py": 192}, "spike3_dying": {"src": "assets/a97d817a9f50e728.png", "w": 175, "h": 217, "px": 87, "py": 214}, "spike4_dying": {"src": "assets/c752116998bce778.png", "w": 90, "h": 218, "px": 45, "py": 215}, "decal_a": {"src": "assets/d8d3aa1fc6ee1d8f.png", "w": 355, "h": 153, "px": 177, "py": 76}, "decal_b": {"src": "assets/6ff023d04619a4fc.png", "w": 226, "h": 136, "px": 113, "py": 68}, "burst_flash": {"src": "assets/3c40176b3dea562e.png", "w": 221, "h": 314, "px": 110, "py": 157}, "burst_fade": {"src": "assets/396f894d918f2ff1.png", "w": 136, "h": 207, "px": 68, "py": 103}, "rock_1": {"src": "assets/3a8df1bf729ea821.png", "w": 231, "h": 230, "px": 115, "py": 115}, "rock_2": {"src": "assets/8ea98b58363475a6.png", "w": 220, "h": 107, "px": 110, "py": 53}, "rock_3": {"src": "assets/fd7723bb5565ab8f.png", "w": 182, "h": 199, "px": 91, "py": 99}, "rock_4": {"src": "assets/1c7f5b8559825123.png", "w": 102, "h": 90, "px": 51, "py": 45}, "ring_1": {"src": "assets/dac42072a06faea1.png", "w": 317, "h": 181, "px": 158, "py": 90}, "ring_2": {"src": "assets/920c8d158cdfe1dd.png", "w": 308, "h": 140, "px": 154, "py": 70}, "ring_3": {"src": "assets/c4b20dadc8cc331c.png", "w": 333, "h": 137, "px": 166, "py": 68}, "ring_4": {"src": "assets/c66c0fb95e8e6ddb.png", "w": 329, "h": 149, "px": 164, "py": 74}}, K=0.5/0.27, k; for(k in S){ S[k].img=new Image(); S[k].img.src=S[k].src; }
 return function(g,name,x,y,m,al,rot,sx,sy){ var a=S[name]; if(!a||al<=0.01||!a.img.complete||!a.img.naturalWidth) return; g.save(); g.globalAlpha=Math.min(1,al); g.translate(x,y); if(rot) g.rotate(rot); g.scale(K*m*(sx||1),K*m*(sy||1)); g.drawImage(a.img,-a.px,-a.py); g.restore(); }; })();
// one fire spike: rising -> full (flickers) -> dying, cross-faded. H = full height in stage units, t = seconds since it shot up
function fireSpike(g,v,sx,sy,H,t,fl,ph){ var w0=0.5+0.035*(ph%10), n='spike'+(v%4+1), n2='spike'+((v+1+Math.floor(ph))%4+1), m=H/570, a=cl(t/0.11), b=cl((t-0.3-0.004*ph)/0.16), end=cl((t-0.44)/0.22);
 var fk=1+0.09*Math.sin(t*31+ph)+0.05*Math.sin(t*53+ph*2.3), sway=(0.1*Math.sin(t*13+ph)+0.06*Math.sin(t*29+ph*1.7))*(0.4+0.6*a)+0.05*fl, mix=cl(0.5+1.6*Math.sin(t*24+ph*3));
 glow(g,sx,sy-H*0.1,H*0.34,CY,0.3*(1-end)*a*(0.8+0.2*Math.sin(t*40+ph)));
 g.save(); g.translate(sx,sy); g.transform(1,0,sway,1,0,0); fl*=w0;
 if(a<1) ARTG(g,n+'_rising',0,0,m*(0.75+0.55*a),1-a*a,0,fl,1);
 if(a>0&&b<1){ var hs=(0.45+0.55*eo(a))*fk, al=a*(1-b); ARTG(g,n+'_full',0,0,m,al*(1-mix*0.85),0,fl*(2-fk),hs); ARTG(g,n2+'_full',0,0,m*0.96,al*mix*0.85,0,-fl*(2-fk),hs*1.04); }
 if(b>0){ ARTG(g,n+'_dying',0,-H*0.1*end,m*1.4,b*(1-end)*(1-end),0,fl*(1-0.45*end),(1-0.3*end)*fk); if(end>0.15) ARTG(g,n2+'_rising',0,-H*(0.35+0.5*end),m*0.6,0.7*(1-end),0,-fl,1+0.5*end); }
 g.restore(); }
// rising embers + heat shimmer for the ground fire (code drawn, additive)
function fireEmbers(g,o,x,gy,R,age){ g.save(); g.globalCompositeOperation='lighter'; for(var i=0;i<34;i++){ var r=o.r2[i%26], r2=o.r2[(i*7+3)%26], t=age-0.08-r[0]*0.5; if(t<0) continue; var life=0.45+0.4*r2[1], q=t/life; if(q>=1) continue; var a=(i/34+r2[0]*0.1)*TAU, rd=R*(0.15+0.8*r[2]), px=x+Math.cos(a)*rd+Math.sin(t*9+i)*26*q, py=gy+Math.sin(a)*rd*0.3-60-(380+520*r[1])*t*(1-0.35*q), s=(5+7*r2[2])*(1-q*0.6); g.fillStyle=C(q<0.4?WH:CY,0.9*(1-q)*(0.6+0.4*Math.sin(t*50+i))); g.beginPath(); g.arc(px,py,s,0,TAU); g.fill(); g.fillStyle=C(CY,0.25*(1-q)); g.beginPath(); g.arc(px,py,s*2.6,0,TAU); g.fill(); } g.restore(); }
var SCALE={riseSlash:1.6,tornado:1.55,slamBig:2.3,vortex:1.6,chargeAura:1.5,moon:1.6,megaCrescent:1.5}, SHAKE={slamBig:20,megaCrescent:14,riseSlash:7,vortex:5,megaPunch:12,chiFist:8,quake:11,punchHit:3,zap:6,thunder:20,thump:13};
function cl(x){ return x<0?0:x>1?1:x; } function eo(x){ x=cl(x); return 1-Math.pow(1-x,3); } function ei(x){ x=cl(x); return x*x; }
function C(c,a){ if(c===VIO||c===DEEP) a*=1.9; else if(c===CY||c===PINK) a*=1.25; return 'rgba('+c[0]+','+c[1]+','+c[2]+','+cl(a).toFixed(3)+')'; } // normal blending (additive washes out to white on bright sand), so colours are pushed
var VIO=[255,112,16], DEEP=[120,44,4], CY=[255,190,50], WH=[255,255,255], PINK=[255,236,170];
function dim(g,a){ if(a<=0.004) return; g.fillStyle='rgba(38,16,4,'+cl(a).toFixed(3)+')'; g.fillRect(-9000,-9000,18000,18000); }
// chi fist pointing +x, s = height. Layered gold.
function fistShape(g,s,al){ if(al<=0.01||s<2) return;
  function path(k){ var u=s*k; g.beginPath(); g.moveTo(-0.62*u,-0.30*u); g.bezierCurveTo(-0.35*u,-0.36*u,-0.05*u,-0.52*u,0.22*u,-0.50*u); g.bezierCurveTo(0.42*u,-0.50*u,0.54*u,-0.40*u,0.53*u,-0.26*u);
    g.quadraticCurveTo(0.60*u,-0.14*u,0.52*u,-0.04*u); g.quadraticCurveTo(0.58*u,0.08*u,0.49*u,0.17*u); g.quadraticCurveTo(0.53*u,0.28*u,0.42*u,0.34*u); g.quadraticCurveTo(0.40*u,0.48*u,0.22*u,0.47*u);
    g.bezierCurveTo(0.02*u,0.52*u,-0.22*u,0.50*u,-0.34*u,0.38*u); g.quadraticCurveTo(-0.5*u,0.34*u,-0.62*u,0.30*u); g.closePath(); }
  glow(g,0.1*s,0,s*1.15,CY,0.5*al);
  g.lineJoin='round'; path(1.16); g.fillStyle=C(VIO,0.45*al); g.fill();
  var gr=g.createRadialGradient(0.28*s,-0.08*s,s*0.05,0.05*s,0,s*0.78); gr.addColorStop(0,C(WH,0.98*al)); gr.addColorStop(0.22,C(PINK,0.95*al)); gr.addColorStop(0.6,C(CY,0.95*al)); gr.addColorStop(1,C(VIO,0.55*al)); path(1); g.fillStyle=gr; g.fill();
  g.strokeStyle=C(DEEP,0.5*al); g.lineWidth=Math.max(1.5,s*0.028); g.lineCap='round'; path(1); g.stroke();
  // finger gaps (curved), thumb folded across the lower fingers
  for(var j=0;j<3;j++){ var y0=(-0.15+j*0.21)*s; g.beginPath(); g.moveTo(0.52*s-(j*0.03*s),y0+0.01*s); g.quadraticCurveTo(0.3*s,y0-0.03*s,0.12*s,y0+0.02*s); g.stroke(); }
  g.beginPath(); g.moveTo(-0.3*s,0.2*s); g.bezierCurveTo(-0.12*s,0.02*s,0.2*s,0.06*s,0.3*s,0.2*s); g.bezierCurveTo(0.34*s,0.32*s,0.1*s,0.36*s,-0.05*s,0.3*s); g.fillStyle=C(PINK,0.75*al); g.fill(); g.stroke();
  // flame wisps streaming back from the wrist
  for(var w=0;w<4;w++){ var yw=(-0.3+w*0.2)*s, ln=(0.5+0.25*((w*37)%3))*s; g.fillStyle=C(w%2?CY:VIO,0.5*al); g.beginPath(); g.moveTo(-0.55*s,yw-0.09*s); g.quadraticCurveTo(-0.6*s-ln*0.5,yw-0.14*s,-0.6*s-ln,yw+0.02*s); g.quadraticCurveTo(-0.6*s-ln*0.4,yw+0.06*s,-0.55*s,yw+0.1*s); g.closePath(); g.fill(); } }
// faint brass GEAR emblem lying on the ground (replaces the fist yin-yang), ry = squash
function yy(g,x,y,R,ry,rot,al){ if(R<4||al<=0.005) return; g.save(); g.translate(x,y); g.scale(1,ry); g.rotate(rot); g.globalAlpha=Math.min(1,al*1.6); var n=12, i; g.beginPath(); for(i=0;i<n;i++){ var a=i/n*TAU, w=TAU/n; g.lineTo(Math.cos(a)*R*0.84,Math.sin(a)*R*0.84); g.lineTo(Math.cos(a+w*0.12)*R,Math.sin(a+w*0.12)*R); g.lineTo(Math.cos(a+w*0.42)*R,Math.sin(a+w*0.42)*R); g.lineTo(Math.cos(a+w*0.54)*R*0.84,Math.sin(a+w*0.54)*R*0.84); } g.closePath(); g.moveTo(R*0.5,0); g.arc(0,0,R*0.5,0,TAU,true); g.fillStyle='rgb(255,226,150)'; g.fill('evenodd'); g.strokeStyle='rgb(96,52,10)'; g.lineWidth=Math.max(2,R*0.02); g.stroke(); for(i=0;i<4;i++){ g.beginPath(); g.moveTo(Math.cos(i*TAU/4)*R*0.5,Math.sin(i*TAU/4)*R*0.5); g.lineTo(Math.cos(i*TAU/4)*R*0.14,Math.sin(i*TAU/4)*R*0.14); g.lineWidth=R*0.07; g.strokeStyle='rgb(255,226,150)'; g.stroke(); } g.restore(); }
var ST=[246,246,240], EL=[50,140,255], ELL=[140,215,255], IM={}; Object.keys(window.WD_SRC||{}).forEach(function(k){ var im=new Image(); im.src=window.WD_SRC[k]; IM[k]=im; }); function ok(im){ return im&&im.complete&&im.naturalWidth>0; }
var T8N=['N','NE','E','SE','S','SW','W','NW'], T8={}, T8M=(window.TUR8_MUZ||{}); T8N.forEach(function(n){ var im=new Image(); if(window.TUR8&&window.TUR8[n]) im.src=window.TUR8[n]; T8[n]=im; if(!T8M[n]) T8M[n]=[0,-70]; });
function bolt(g,x0,y0,x1,y1,seed,w,al){ if(al<=0.01) return; var r=rng(seed+3), n=7, pts=[[x0,y0]], dx=x1-x0, dy=y1-y0, l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, i; for(i=1;i<n;i++){ var u=i/n, j=(r()-0.5)*l*0.3; pts.push([x0+dx*u+nx*j,y0+dy*u+ny*j]); } pts.push([x1,y1]);
  g.lineCap='round'; g.lineJoin='round'; [[w*3.4,EL,0.4],[w*1.7,ELL,0.85],[w*0.6,WH,1]].forEach(function(p){ g.strokeStyle=C(p[1],p[2]*al); g.lineWidth=p[0]; g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]); g.stroke(); }); }
function rng(s){ s=(Math.abs(s)%2147483646)+1; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
function glow(g,x,y,r,col,al){ if(r<=0.5||al<=0.004) return; var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,C(WH,al)); gr.addColorStop(0.3,C(col,al*0.75)); gr.addColorStop(1,C(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
// crescent bulging toward +x (use g.scale(fw,1) to flip), R outer radius, d = thickness at the middle, a = half opening angle
function crescent(g,R,d,a,col,al){ var ex=R*Math.cos(a)+d, ey=R*Math.sin(a), Ri=Math.hypot(ex,ey), a2=Math.atan2(ey,ex); g.fillStyle=C(col,al); g.beginPath(); g.arc(0,0,R,-a,a); g.arc(-d,0,Ri,a2,-a2,true); g.closePath(); g.fill(); }
function bandPts(g,pts,wFn,col,al){ var n=pts.length, up=[], dn=[]; for(var i=0;i<n;i++){ var a=pts[Math.max(0,i-1)], b=pts[Math.min(n-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=wFn(i/(n-1))/2; up.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]); dn.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]); }
  g.fillStyle=C(col,al); g.beginPath(); g.moveTo(up[0][0],up[0][1]); for(i=1;i<n;i++) g.lineTo(up[i][0],up[i][1]); for(i=n-1;i>=0;i--) g.lineTo(dn[i][0],dn[i][1]); g.closePath(); g.fill(); }
var LIFE={dollBoom:0.6,dashTrail:0.75,riseSlash:0.55,tornado:1.1,slamBig:0.95,leapArc:0.8,vortex:0.75,chargeAura:0.55,moon:0.85,megaCrescent:0.8,moonDive:0.5,fistDash:0.6,punchHit:0.3,fistFan:0.52,spinRing:0.4,megaPunch:0.6,chiFist:0.75,quake:1.0,kickArc:0.32,steam:0.5,thump:0.55,turret:1.05,doll:1,coilTrap:1.05,zap:0.22,thunder:0.6};
var D={
 // ---- hammer build (Motion r1): steam, turret, wind-up dolls, coil trap + lightning
 thump:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:180), gy=o.gy, R=o.R||380, i;
  if(layer==='back'){ dim(g,0.22*cl(age/0.05)*(1-k)); yy(g,x,gy+6,R*0.75*eo(k*3.5),0.3,age*2.4*fw,0.3*(1-k*k)); g.save(); g.translate(x,gy); g.scale(1,0.32); for(i=0;i<2;i++){ var q=cl((age-i*0.09)/0.4); if(q<=0||q>=1) continue; g.strokeStyle=C(i?WH:VIO,0.85*(1-q)); g.lineWidth=(i?8:22)*(1-q)+2; g.beginPath(); g.arc(0,0,R*(0.25+0.85*eo(q)),0,TAU); g.stroke(); } g.restore(); return; }
  glow(g,x,gy-20,170*(1-k),CY,0.9*(1-k)*(1-k));
  for(i=0;i<10;i++){ var r=o.r2[i], q2=cl(age/0.42), px=x+(r[0]-0.5)*R*1.5*eo(q2), py=gy-(120+200*r[1])*eo(q2)+300*q2*q2; g.fillStyle=C(i%2?[120,80,40]:[255,210,120],1-q2); g.save(); g.translate(px,py); g.rotate(q2*8*(r[2]-0.5)); g.fillRect(-6,-6,12,12); g.restore(); } },
 steam:function(g,o,age,k,layer){ if(layer!=='front') return; var x=o.X+o.fw*(o.dx||150), y=o.gy-(o.h||40), s=o.s||1; for(var i=0;i<12;i++){ var r=o.r2[i], a=-Math.PI*(0.08+0.84*r[0]), d=(50+230*r[1])*s*eo(k*1.4), R=(22+46*r[2])*s*(0.45+0.9*k); g.fillStyle=C(ST,0.6*(1-k)*(1-k)); g.beginPath(); g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*0.75-50*k,R,0,TAU); g.fill(); } },
 turret:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||200), gy=o.gy, rise=eo(age/0.1), sc=1.0, i, al=cl((o.life-age)/0.25), sh=o.shots||[], py=gy-150*sc;
  // r5: head turns in 8 drawn directions (Art steam_turret_r1 pack) toward the LOCKED monster; switches target when it dies
  var A=window.MONAPI, tg=A?A.aim(x,gy):null, want=fw>0?2:6, ang=fw>0?0:Math.PI;
  if(tg){ ang=Math.atan2((tg.y-gy)*1.6,tg.x-x); want=((Math.round(ang/(Math.PI/4))+2)%8+8)%8; }
  if(o.cd==null){ o.cd=fw>0?2:6; o.la=age; }
  if(layer==='front'){ var dt=Math.max(0,Math.min(0.1,age-o.la)); o.la=age; var df=((want-o.cd+12)%8)-4; if(Math.abs(df)>0.01){ var stp=Math.min(Math.abs(df),dt*14); o.cd=((o.cd+(df>0?stp:-stp))%8+8)%8; } }
  var di=((Math.round(o.cd)%8)+8)%8, nm=T8N[di], hd=T8[nm], mz=T8M[nm], hs=1.05*sc;
  if(layer==='back'){ var q=cl(age/0.45); g.fillStyle=C([225,190,130],0.45*(1-q)); g.beginPath(); g.ellipse(x,gy+4,110+170*q,24+32*q,0,0,TAU); g.fill(); yy(g,x,gy+6,150*rise,0.3,age*3*fw,0.22*al); return; }
  for(i=0;i<3;i++){ var pt=(age*0.9+i/3)%1; g.fillStyle=C(ST,0.4*(1-pt)*al*cl(age/0.3)); g.beginPath(); g.arc(x+12*Math.sin(age*3+i),gy-250-120*pt,10+22*pt,0,TAU); g.fill(); }
  var rec=0, fl=0; sh.forEach(function(t){ var a=age-t; if(a>=0&&a<0.07){ rec=1-a/0.07; fl=rec; } });
  var sy=(0.25+0.75*rise)*(1+0.12*Math.sin(Math.min(1,age/0.2)*Math.PI));
  g.save(); g.globalAlpha=al; g.translate(x,gy); g.scale(-fw*sc,sc*sy); if(ok(IM.turret_base)) g.drawImage(IM.turret_base,-136,-199); g.restore();
  var mvx=mz[0], mvy=mz[1]+70, ml=Math.hypot(mvx,mvy)||1, hx=x-(mvx/ml)*rec*16, hy=gy-150*sc*sy+4*Math.sin(age*7)-(mvy/ml)*rec*10;
  if(ok(hd)){ g.save(); g.globalAlpha=al; g.translate(hx,hy); g.scale(hs,hs*sy); g.drawImage(hd,-144,-169); g.restore(); }
  var mx=hx+mz[0]*hs, my=hy+mz[1]*hs;
  if(tg&&al>0.5){ var rr=34+5*Math.sin(age*9), tx0=tg.x, ty0=tg.y-150; g.save(); g.translate(tx0,ty0); g.rotate(age*2.2); g.strokeStyle=C([255,60,40],0.85); g.lineWidth=5; for(i=0;i<4;i++){ g.beginPath(); g.arc(0,0,rr,i*TAU/4+0.25,i*TAU/4+1.3); g.stroke(); } g.restore(); g.fillStyle=C([255,60,40],0.9); g.beginPath(); g.arc(tx0,ty0,5,0,TAU); g.fill(); }
  sh.forEach(function(t,j){ var a=age-t; if(a<0||a>0.2) return; var ex=tg?tg.x:mx+fw*(o.range||560), ey=tg?tg.y-150:my, vx=ex-mx, vy=ey-my, rg=Math.hypot(vx,vy)||1, ux=vx/rg, uy=vy/rg, d=Math.min(rg,a*5200), q=cl(a/0.2);
   if(a*5200<rg+260){ var d0=Math.max(0,d-260); g.lineCap='round'; g.strokeStyle=C(VIO,0.7); g.lineWidth=30; g.beginPath(); g.moveTo(mx+ux*d0,my+uy*d0); g.lineTo(mx+ux*d,my+uy*d); g.stroke(); g.strokeStyle=C(WH,0.95); g.lineWidth=12; g.beginPath(); g.moveTo(mx+ux*Math.min(d,d0+40),my+uy*Math.min(d,d0+40)); g.lineTo(mx+ux*d,my+uy*d); g.stroke(); }
   glow(g,mx,my,90*(1-q),CY,0.9*(1-q));
   if(a<0.07&&ok(IM.muzzle_puff)){ g.save(); g.globalAlpha=al*(1-a/0.07); g.translate(mx,my); g.rotate(Math.atan2(uy,ux)-Math.PI); g.drawImage(IM.muzzle_puff,-134,-37); g.restore(); }
   if(a>rg/5200){ var q2=cl((a-rg/5200)/0.1), BG=(j%5===4?1.7:1); glow(g,ex,ey,230*BG*(1-q2*0.5),CY,0.9*(1-q2)); g.strokeStyle=C(CY,0.9*(1-q2)); g.lineWidth=12*(1-q2)+2; g.beginPath(); g.ellipse(ex,ey+140,(60+230*BG*eo(q2)),(60+230*BG*eo(q2))*0.3,0,0,TAU); g.stroke(); for(i=0;i<6;i++){ var r=o.r2[(i+j*6)%26], an=(i/6)*TAU+r[0]*2, l0=20+30*r[1], l1=l0+240*BG*eo(q2); g.strokeStyle=C(WH,0.9*(1-q2)); g.lineWidth=8; g.beginPath(); g.moveTo(ex+Math.cos(an)*l0,ey+Math.sin(an)*l0); g.lineTo(ex+Math.cos(an)*l1,ey+Math.sin(an)*l1); g.stroke(); } }
   var sx=x+fw*(30+220*a)*-1, sy2=gy-190*sc-260*a+1800*a*a; g.fillStyle=C([255,200,90],1-q); g.fillRect(sx-5,sy2-3,12,6); }); },
 /* r304: dollBoom = the explosion part of Motion's 'doll' effect as its own effect (the game draws its own art dolls and runs / rams them in hamsk2); o.last = the last doll (x2.1), else x1.6; X / gy = the blast point */
 dollBoom:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, q=cl(age/o.life), bx=o.X, gy=o.gy, by=gy-70, XS=(o.last?2.1:1.6), i; dim(g,0.2*(1-q)); g.translate(bx,gy); g.scale(XS,XS); g.translate(-bx,-gy);
   g.strokeStyle=C(VIO,0.8*(1-q)); g.lineWidth=18*(1-q)+2; g.beginPath(); g.ellipse(bx,gy,60+300*eo(q),18+80*eo(q),0,0,TAU); g.stroke();
   glow(g,bx,by,300*(0.5+0.5*eo(q*3))*(1-q*0.4),CY,1-q);
   for(i=0;i<12;i++){ var r=o.r2[i], an=(i/12)*TAU+r[0], l0=40+30*r[1], l1=l0+(160+170*r[2])*eo(q*1.6); g.strokeStyle=C(i%2?WH:CY,(1-q)); g.lineWidth=(7+7*r[1])*(1-q)+1; g.lineCap='round'; g.beginPath(); g.moveTo(bx+Math.cos(an)*l0,by+Math.sin(an)*l0*0.8); g.lineTo(bx+Math.cos(an)*l1,by+Math.sin(an)*l1*0.8); g.stroke(); }
   for(i=0;i<8;i++){ var r3=o.r2[12+i], px=bx+(r3[0]-0.5)*700*q, py=by-(300+300*r3[1])*q+700*q*q; g.fillStyle=C(i%2?[90,60,30]:[255,200,90],1-q); g.save(); g.translate(px,py); g.rotate(q*9*(r3[2]-0.5)); g.fillRect(-7,-7,14,14); g.restore(); }
   for(i=0;i<5;i++){ var r4=o.r2[20+i]; g.fillStyle=C(ST,0.5*(1-q)); g.beginPath(); g.arc(bx+(r4[0]-0.5)*260*q,by-40-(120+160*r4[1])*q,(30+40*r4[2])*(0.4+q),0,TAU); g.fill(); } },
 doll:function(g,o,age,k,layer){ if(layer!=='front') return; if(!o.tgd){ o.tgd=1; var TG=window.MONAPI&&window.MONAPI.pick?window.MONAPI.pick(o.ti||0,o.X,o.fw):null; if(TG){ o.dist=Math.max(200,(TG.x-o.X)*o.fw-60-[0,70,-55,40,-20][(o.ti||0)%5]); o.ty=TG.y-o.gy+[0,-34,30,44,-50][(o.ti||0)%5]; } } var fw=o.fw, bat=0.06, fly=0.06, gy=o.gy+(o.ty||0)*cl(age/(o.run||0.12)), x0=o.X+fw*130, y0=gy-90, x1=o.X+fw*o.dist, x, y, rot=0, s=0.8, u, i;
  if(age>=o.ex){ var q=cl((age-o.ex)/(o.life-o.ex)), bx=x1+fw*30, by=gy-70, XS=(o.last?2.1:1.6); dim(g,0.2*(1-q)); g.translate(bx,gy); g.scale(XS,XS); g.translate(-bx,-gy);
   g.strokeStyle=C(VIO,0.8*(1-q)); g.lineWidth=18*(1-q)+2; g.beginPath(); g.ellipse(bx,gy,60+300*eo(q),18+80*eo(q),0,0,TAU); g.stroke();
   glow(g,bx,by,300*(0.5+0.5*eo(q*3))*(1-q*0.4),CY,1-q);
   for(i=0;i<12;i++){ var r=o.r2[i], an=(i/12)*TAU+r[0], l0=40+30*r[1], l1=l0+(160+170*r[2])*eo(q*1.6); g.strokeStyle=C(i%2?WH:CY,(1-q)); g.lineWidth=(7+7*r[1])*(1-q)+1; g.lineCap='round'; g.beginPath(); g.moveTo(bx+Math.cos(an)*l0,by+Math.sin(an)*l0*0.8); g.lineTo(bx+Math.cos(an)*l1,by+Math.sin(an)*l1*0.8); g.stroke(); }
   if(ok(IM.robot_boom)){ var bs=1.3+2.6*eo(q*2); g.save(); g.globalAlpha=q<0.45?1:cl(1-(q-0.45)/0.4); g.translate(bx,by+30); g.scale(bs,bs); g.drawImage(IM.robot_boom,-73,-98); g.restore(); }
   for(i=0;i<8;i++){ var r3=o.r2[12+i], px=bx+(r3[0]-0.5)*700*q, py=by-(300+300*r3[1])*q+700*q*q; g.fillStyle=C(i%2?[90,60,30]:[255,200,90],1-q); g.save(); g.translate(px,py); g.rotate(q*9*(r3[2]-0.5)); g.fillRect(-7,-7,14,14); g.restore(); }
   for(i=0;i<5;i++){ var r4=o.r2[20+i]; g.fillStyle=C(ST,0.5*(1-q)); g.beginPath(); g.arc(bx+(r4[0]-0.5)*260*q,by-40-(120+160*r4[1])*q,(30+40*r4[2])*(0.4+q),0,TAU); g.fill(); }
   return; }
  if(o.run){ bat=0; fly=o.run; }
  if(o.run&&age<fly){ u=age/fly; x=o.X+fw*(90+(o.dist-90)*u); y=gy-Math.abs(Math.sin(u*9.4))*34; rot=-0.25;
   for(i=0;i<4;i++){ var qd=cl(u-i*0.2); if(qd<=0) continue; g.fillStyle=C([225,190,130],0.45*(1-qd)); g.beginPath(); g.arc(x-fw*(40+70*i),gy-10-14*i*qd,14+10*i,0,TAU); g.fill(); } }
  else if(age<bat){ u=age/bat; x=o.X+fw*(80+50*u); y=gy-40-50*Math.sin(u*1.57); rot=-1.2*(1-u); }
  else if(age<bat+fly){ u=(age-bat)/fly; x=x0+(x1-x0)*u; y=y0+(gy-30-y0)*u-70*Math.sin(Math.PI*u); rot=u*12;
   g.lineCap='round'; g.strokeStyle=C(CY,0.7); g.lineWidth=34; g.beginPath(); g.moveTo(x-fw*220*Math.min(1,u*3),y-50); g.lineTo(x,y-50); g.stroke(); g.strokeStyle=C(WH,0.9); g.lineWidth=12; g.beginPath(); g.moveTo(x-fw*150*Math.min(1,u*3),y-50); g.lineTo(x,y-50); g.stroke(); }
  else { u=age-bat-fly; x=x1+fw*30*Math.min(1,u*5); y=gy-Math.abs(Math.sin(u*16))*46*Math.max(0,1-u*3.5); rot=0;
   if(u<0.14){ var q5=u/0.14; glow(g,x1,gy-70,170*(1-q5*0.5),CY,0.95*(1-q5)); for(i=0;i<7;i++){ var r5=o.r2[i], a5=(i/7)*TAU+r5[0], m0=30+20*r5[1], m1=m0+130*eo(q5); g.strokeStyle=C(WH,1-q5); g.lineWidth=6; g.lineCap='round'; g.beginPath(); g.moveTo(x1+Math.cos(a5)*m0,gy-70+Math.sin(a5)*m0); g.lineTo(x1+Math.cos(a5)*m1,gy-70+Math.sin(a5)*m1); g.stroke(); } }
   var w=cl(u/(o.ex-bat-fly)); glow(g,x,gy-60,(60+70*w)*(0.7+0.3*Math.sin(age*(30+60*w))),[255,60,30],0.35+0.5*w); }
  var keyA=age*24, wk=age*2;
  g.save(); g.translate(x,y-50); g.rotate(rot*fw); g.translate(0,50); g.scale(-fw*s,s);
  var R=IM.robot_leg_r, B=IM.robot_body, K=IM.robot_key, Lg=IM.robot_leg_l, sw=Math.sin(wk*14);
  if(ok(R)){ g.save(); g.translate(-30,-60); g.rotate(sw*0.35); g.drawImage(R,-41,-10); g.restore(); }
  if(ok(B)) g.drawImage(B,-87,-236); if(ok(K)){ g.save(); g.translate(90,-120); g.scale(Math.cos(keyA),1); g.drawImage(K,-10,-58); g.restore(); }
  if(ok(Lg)){ g.save(); g.translate(30,-60); g.rotate(-sw*0.35); g.drawImage(Lg,-44,-10); g.restore(); }
  g.restore(); },
 coilTrap:function(g,o,age,k,layer){ var fw=o.fw, fly=o.fly||0.2, gy=o.gy, x1=o.X+fw*o.dist, x, y, rot=0, u, i, fired=age>=o.on, al=cl((o.life-age)/0.2), sc=0.85, FR=o.FR||420;
  if(age<fly){ u=age/fly; x=o.X+fw*(90+(o.dist-90)*u); y=gy-170*(1-u)-190*Math.sin(Math.PI*u); rot=u*TAU*1.5*fw; } else { x=x1; y=gy; u=age-fly; if(u<0.08) y=gy-22*Math.sin(u/0.08*Math.PI); }
  if(layer==='back'){ if(fired){ var act=age<o.off+0.12?1:cl(1-(age-o.off-0.12)/0.15); dim(g,0.3*act); var gr=g.createRadialGradient(x1,gy,0,x1,gy,FR); gr.addColorStop(0,C(ELL,0.5*act)); gr.addColorStop(0.5,C(EL,0.22*act)); gr.addColorStop(1,C(EL,0)); g.save(); g.translate(x1,gy); g.scale(1,0.32); g.translate(-x1,-gy); g.fillStyle=gr; g.beginPath(); g.arc(x1,gy,FR,0,TAU); g.fill();
     g.lineCap='round'; for(i=0;i<4;i++){ var a0=age*(7+i*2)*(i%2?-1:1)+i*2.1, Rr=FR*(0.3+i*0.2)+12*Math.sin(age*20+i); g.strokeStyle=C(i%2?WH:ELL,0.75*act); g.lineWidth=8-i*1.3; g.beginPath(); g.arc(x1,gy,Rr,a0,a0+1.6); g.stroke(); g.beginPath(); g.arc(x1,gy,Rr,a0+Math.PI,a0+Math.PI+1.6); g.stroke(); } g.restore(); }
   var im=fired?IM.trap_fired:IM.trap_idle; if(ok(im)){ g.save(); g.globalAlpha=al; g.translate(x,y-60*sc); g.rotate(rot); g.translate(0,60*sc); g.scale(-fw*sc,sc); g.drawImage(im,-im.naturalWidth/2,-im.naturalHeight+10); g.restore(); }
   return; }
  if(age<fly){ g.strokeStyle=C(ELL,0.5); g.lineWidth=5; g.lineCap='round'; g.beginPath(); g.moveTo(x-fw*70,y-40+30*Math.cos(u*3)); g.lineTo(x,y-60); g.stroke(); return; }
  if(fired&&age<o.off+0.1){ var sd=Math.floor(age/0.03); for(i=0;i<6;i++){ var rr=rng(sd*31+i*7), an=rr()*TAU, R2=FR*(0.25+rr()*0.5); bolt(g,x1,gy-70,x1+Math.cos(an)*R2,gy-70+Math.sin(an)*R2*0.7-40*rr(),sd*17+i,4,0.85); } glow(g,x1,gy-80,90+30*Math.sin(age*50),ELL,0.6); } },
 zap:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||200), gy=o.gy, R=(o.R||300)*(o.big?1.25:1), i, a=(1-k);
  if(layer==='back'){ g.save(); g.translate(x,gy); g.scale(1,0.32); g.strokeStyle=C(ELL,0.85*a); g.lineWidth=(o.big?30:18)*a+2; g.beginPath(); g.arc(0,0,R*(0.35+0.75*eo(k)),0,TAU); g.stroke(); g.strokeStyle=C(WH,0.9*a); g.lineWidth=6*a+1; g.beginPath(); g.arc(0,0,R*(0.3+0.75*eo(k)),0,TAU); g.stroke(); g.restore(); return; }
  var sd=Math.floor(age/0.03), n=o.big?12:10; for(i=0;i<n;i++){ var r=o.r2[i], an=(i/n)*TAU+r[0]*0.8+sd*0.37, L=R*(0.6+0.5*r[1])*(0.5+0.5*eo(k*3)); bolt(g,x,gy-50,x+Math.cos(an)*L,gy-10+Math.sin(an)*L*0.32,sd*13+i*5+Math.floor(o.t0*100),o.big?7:5,a); }
  for(i=0;i<(o.big?3:2);i++){ var r6=o.r2[10+i]; bolt(g,x,gy-60,x+(r6[0]-0.5)*260,gy-(260+320*r6[1])*(o.big?1.3:1),sd*19+i*3,o.big?7:5,a); }
  glow(g,x,gy-70,(o.big?260:170)*(1-k*0.5),ELL,0.9*a);
  for(i=0;i<8;i++){ var r7=o.r2[14+i], px=x+(r7[0]-0.5)*R*1.6*eo(k), py=gy-30-(200+260*r7[1])*eo(k)+260*k*k; glow(g,px,py,14*(1-k)+3,WH,a); } },
 thunder:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||200), gy=o.gy, i, a=1-k*k, sd=Math.floor(age/0.035);
  if(layer==='back'){ dim(g,0.45*cl(age/0.04)*(1-k)); var gr=g.createLinearGradient(0,gy,0,gy-900); gr.addColorStop(0,C(ELL,0.55*a)); gr.addColorStop(1,C(EL,0)); g.fillStyle=gr; var w=260*(1-0.5*k); g.fillRect(x-w/2,gy-900,w,900);
   g.save(); g.translate(x,gy); g.scale(1,0.32); for(i=0;i<3;i++){ var q=cl((age-i*0.07)/0.45); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?WH:ELL,0.9*(1-q)); g.lineWidth=26*(1-q)+2; g.beginPath(); g.arc(0,0,120+(o.R||620)*eo(q),0,TAU); g.stroke(); } g.restore(); return; }
  if(age<0.33){ var b=1-age/0.33; for(i=0;i<3;i++){ var rr=rng(sd*7+i); bolt(g,x+(rr()-0.5)*420,gy-920,x+(i-1)*36,gy-20,sd*23+i,16-i*4,0.6+0.4*b); } 
   for(i=0;i<10;i++){ var r=o.r2[i], an=(i/10)*TAU+r[0]+sd*0.5, L=(o.R||620)*(0.45+0.5*r[1])*eo(age/0.12); bolt(g,x,gy-40,x+Math.cos(an)*L,gy-10+Math.sin(an)*L*0.32,sd*29+i,7,b); } }
  glow(g,x,gy-80,420*(0.6+0.4*eo(k*3))*(1-k*0.5),ELL,a); glow(g,x,gy-80,170*(1-k),WH,a);
  for(i=0;i<14;i++){ var r8=o.r2[12+i], t=age-r8[2]*0.08; if(t<0) continue; var q8=t/0.5; if(q8>1) continue; glow(g,x+(r8[0]-0.5)*700*eo(q8),gy-40-(360+420*r8[1])*eo(q8)+300*q8*q8,(13+9*r8[2])*(1-q8),i%2?WH:ELL,1-q8); } },
 // S1: long streak along the dash with cross cuts
 dashTrail:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, pr=eo(age/0.2), al=age<0.3?1:1-(age-0.3)/0.45, x0=o.X, y=o.gy-78, x1=x0+fw*len*pr;
  if(layer==='back'){ for(var i=0;i<9;i++){ var u=(i+0.5)/9; if(pr<u) continue; var q=cl((age-0.2*u)/0.55), px=x0+fw*len*u; g.fillStyle=C([225,190,130],0.35*(1-q)); g.beginPath(); g.ellipse(px,o.gy+4-30*q,40+50*q,12+16*q,0,0,TAU); g.fill(); } return; }
  g.save(); g.globalCompositeOperation='source-over';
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
    for(var pass=0;pass<2;pass++){ g.strokeStyle=pass?C(PINK,0.95*(1-k*k)):C([70,34,8],0.8*(1-k)); g.lineWidth=pass?4:11; g.beginPath(); g.moveTo(x,gy); for(var q=1;q<n;q++) g.lineTo(x+ck[q][0],gy+ck[q][1]); g.stroke(); } }
   g.globalCompositeOperation='source-over'; glow(g,x,gy,300*(1-k*0.5),VIO,0.55*(1-k)); g.restore(); return; }
  g.globalCompositeOperation='source-over';
  glow(g,x,gy-40,230,PINK,0.7*cl(1-age/0.14));
  for(i=0;i<o.sp.length;i++){ var s=o.sp[i], t=age-s.d; if(t<0) continue; var h=s.h*eo(t/0.1)*(1-ei(t/0.6)); if(h<=2) continue; var sx=x+s.x, sy=gy+s.y, w=s.w*(1-0.5*cl(t/0.6));
   if(t<0.66) fireSpike(g,i,sx,sy,s.h*1.1,t,s.lean>0?1:-1,i*1.7); }
  for(var d=0;d<2;d++){ var kk=cl((age-d*0.09)/0.5); if(kk<=0||kk>=1) continue; g.strokeStyle=C(d?VIO:WH,0.9*(1-kk)); g.lineWidth=(d?22:9)*(1-kk)+1; g.beginPath(); g.ellipse(x,gy,90+400*eo(kk),(90+400*eo(kk))*0.3,0,0,TAU); g.stroke(); }
  for(i=0;i<o.ch.length;i++){ var c=o.ch[i], px=x+c.vx*age, py=gy+c.vy*age+900*age*age; if(py>gy+10) continue; glow(g,px,py,c.sz*(1.5-k),i%2?PINK:CY,0.9*(1-k)); }
  g.restore(); },
 // S3: moon-arc trail along the jump
 leapArc:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, pr=cl(age/0.345), al=age<0.42?1:1-(age-0.42)/0.38, u0=Math.max(0,pr-0.75), pts=[], n=26;
  for(var i=0;i<=n;i++){ var u=u0+(pr-u0)*i/n; pts.push([o.X+fw*o.len*u, o.gy-250-4*o.h*u*(1-u)-(u>0.85?-(u-0.85)/0.15*230:0)]); }
  g.save(); g.globalCompositeOperation='source-over'; function wf(m){ return function(u){ return m*Math.sin(Math.PI*Math.pow(u,0.7)); }; }
  bandPts(g,pts,wf(280),VIO,0.3*al); bandPts(g,pts,wf(160),CY,0.6*al); bandPts(g,pts,wf(46),WH,0.95*al);
  for(var j=0;j<12;j++){ var r=o.r2[j], uu=u0+(pr-u0)*r[0], q=cl((age-0.345*uu)/0.5); glow(g,o.X+fw*o.len*uu+(r[1]-0.5)*60, o.gy-250-4*o.h*uu*(1-uu)+90*q+(r[2]-0.5)*70,(8+8*r[2])*(1-q),j%2?CY:PINK,0.85*al*(1-q)); }
  g.restore(); },
 // S4: diagonal dive cut from the sky down to the ground
 moonDive:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, pr=cl(age/0.12), al=age<0.2?1:1-(age-0.2)/0.3, u0=Math.max(0,pr-0.9), pts=[], n=22;
  function P(u){ return [o.X+fw*o.len*(u*u*0.55+u*0.45)-fw*60*Math.sin(Math.PI*u), o.gy-o.h*(1-u)*(1-u*0.35)-40*(1-u)]; }
  for(var i=0;i<=n;i++) pts.push(P(u0+(pr-u0)*i/n));
  g.save(); g.globalCompositeOperation='source-over'; function wf(m){ return function(u){ return m*Math.pow(Math.sin(Math.PI*Math.pow(u,0.8)),0.8); }; }
  bandPts(g,pts,wf(240),VIO,0.3*al); bandPts(g,pts,wf(140),CY,0.6*al); bandPts(g,pts,wf(40),WH,0.97*al);
  for(var j=0;j<14;j++){ var r=o.r2[j], p=P(r[0]*pr), q=cl((age-0.12*r[0])/0.38); glow(g,p[0]+(r[1]-0.5)*150-fw*90*q,p[1]+(r[2]-0.5)*120-60*q,(9+9*r[2])*(1-q),j%2?CY:PINK,0.85*al*(1-q)); }
  g.restore(); },
 // ---- fist skills (gold chi) ----
 fistDash:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, pr=eo(age/(o.dt||0.18)), al=age<0.25?1:1-(age-0.25)/0.35, x0=o.X, y=o.gy-150, x1=x0+fw*len*pr, i;
  if(layer==='back'){ dim(g,0.2*cl(age/0.05)*cl(al)); for(i=0;i<9;i++){ var u=(i+0.5)/9; if(pr<u) continue; var q=cl((age-0.18*u)/0.5), px=x0+fw*len*u; g.fillStyle=C([225,190,130],0.4*(1-q)); g.beginPath(); g.ellipse(px,o.gy+4-34*q,44+60*q,13+18*q,0,0,TAU); g.fill(); } return; }
  g.save(); function taper(h,col,a){ g.fillStyle=C(col,a*al); g.beginPath(); g.moveTo(x0,y); g.quadraticCurveTo(x0+(x1-x0)*0.7,y-h,x1,y); g.quadraticCurveTo(x0+(x1-x0)*0.7,y+h,x0,y); g.fill(); }
  taper(250,VIO,0.28); taper(140,CY,0.5); taper(44,WH,0.9);
  for(i=0;i<16;i++){ var r=o.r2[i], lx=x0+fw*len*pr*r[0], ly=y+(r[1]-0.5)*330; g.strokeStyle=C(i%2?CY:WH,0.6*al*(1-r[0]*0.5)); g.lineWidth=2+4*r[2]; g.beginPath(); g.moveTo(lx,ly); g.lineTo(lx-fw*(140+240*r[2]),ly); g.stroke(); }
  g.save(); g.translate(x1+fw*110,y); g.scale(fw,1); fistShape(g,120,0.8*al*(1-pr*0.25)); g.restore();
  glow(g,x1,y,170*(1-k),CY,0.7*al); g.restore(); },
 punchHit:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, s=o.s||1, x=o.X+fw*(o.dx||130), y=o.gy-(o.h||160), i; g.save();
  glow(g,x,y,150*s*(1-k*0.6),CY,0.95*(1-k));
  for(i=0;i<9;i++){ var r=o.r2[i], a=(i/9)*TAU+r[0], l0=(30+40*r[1])*s, l1=l0+(120+150*r[2])*s*eo(k*2), w=(9+8*r[1])*s*(1-k); g.fillStyle=C(i%2?WH:CY,0.95*(1-k)); g.beginPath(); g.moveTo(x+Math.cos(a)*l0-Math.sin(a)*w,y+Math.sin(a)*l0+Math.cos(a)*w); g.lineTo(x+Math.cos(a)*l1,y+Math.sin(a)*l1); g.lineTo(x+Math.cos(a)*l0+Math.sin(a)*w,y+Math.sin(a)*l0-Math.cos(a)*w); g.closePath(); g.fill(); }
  g.strokeStyle=C(WH,0.9*(1-k)); g.lineWidth=(10*(1-k)+1)*s; g.beginPath(); g.ellipse(x+fw*30*k*s,y,(26+70*eo(k))*s,(80+170*eo(k))*s,0,0,TAU); g.stroke();
  g.strokeStyle=C(VIO,0.6*(1-k)); g.lineWidth=(18*(1-k)+1)*s; g.beginPath(); g.ellipse(x+fw*70*k*s,y,(18+50*eo(k))*s,(60+120*eo(k))*s,0,0,TAU); g.stroke(); g.restore(); },
 fistFan:function(g,o,age,k,layer){ if(layer!=='front'){ dim(g,0.26*cl(age/0.06)*cl((o.life-age)/0.14)); return; } var fw=o.fw, n=o.n||12, gap=o.gap||0.03, i; g.save();
  for(i=0;i<n;i++){ var r=o.r2[i], t=age-i*gap; if(t<0||t>0.16) continue; var q=t/0.16, x=o.X+fw*(150+420*eo(q)), y=o.gy-160+(r[0]-0.5)*330, a=1-q*q*q;
   g.strokeStyle=C(CY,0.6*a); g.lineWidth=30*(1-q)+3; g.lineCap='round'; g.beginPath(); g.moveTo(x-fw*60,y); g.lineTo(x-fw*(260+160*r[1]),y); g.stroke(); g.strokeStyle=C(WH,0.85*a); g.lineWidth=5*(1-q)+1; g.beginPath(); g.moveTo(x-fw*40,y); g.lineTo(x-fw*(150+100*r[1]),y); g.stroke();
   g.save(); g.translate(x,y); g.scale(fw,1); fistShape(g,120+60*r[2],a); g.restore(); }
  var pu=cl(age/0.1)*cl((o.life-age)/0.12); glow(g,o.X+fw*330,o.gy-150,210+30*Math.sin(age*60),CY,0.35*pu);
  for(i=12;i<24;i++){ var r2=o.r2[i], tt=((age*3+r2[0])%1); glow(g,o.X+fw*(200+320*tt),o.gy-150+(r2[1]-0.5)*300,(7+8*r2[2])*(1-tt),i%2?CY:PINK,0.8*pu*(1-tt)); }
  g.restore(); },
 spinRing:function(g,o,age,k,layer){ var x=o.X+o.fw*(o.vx||0)*age, y=o.gy-(o.h||150), al=cl(age/0.05)*(1-k*k), R=(o.R||260)*(0.6+0.4*eo(k*2)), i; g.save(); g.lineCap='round';
  for(i=0;i<3;i++){ var a0=o.fw*age*22+i*TAU/3, a1=a0+2.2, b=layer==='back'; g.save(); g.translate(x,y+i*26-26); g.scale(1,0.3);
   g.beginPath(); g.rect(-900,b?-900:0,1800,900); g.clip();
   g.strokeStyle=C(VIO,0.5*al); g.lineWidth=70; g.beginPath(); g.arc(0,0,R,a0,a1); g.stroke(); g.strokeStyle=C(CY,0.8*al); g.lineWidth=34; g.beginPath(); g.arc(0,0,R,a0+0.25,a1); g.stroke(); g.strokeStyle=C(WH,0.95*al); g.lineWidth=10; g.beginPath(); g.arc(0,0,R,a0+0.7,a1); g.stroke(); g.restore(); }
  if(layer==='back'&&!o.h){ g.fillStyle=C([225,190,130],0.35*al); g.beginPath(); g.ellipse(x,o.gy+4,R*1.1,R*0.3,0,0,TAU); g.fill(); }
  g.restore(); },
 megaPunch:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||150), y=o.gy-(o.h||160), i; g.save();
  if(layer==='back'){ dim(g,0.34*cl(age/0.05)*(1-k)); yy(g,o.X+fw*120,o.gy+6,300*eo(k*3),0.3,age*4*fw,0.2*(1-k)); g.fillStyle=C([225,190,130],0.45*(1-k)); for(i=0;i<7;i++){ var u=(i+0.5)/7, q=cl((age-0.12*u)/0.45); if(q<=0) continue; g.beginPath(); g.ellipse(x+fw*620*u,o.gy+4-40*q,(50+70*q),(16+22*q),0,0,TAU); g.fill(); } g.restore(); return; }
  if(age<0.05){ g.fillStyle=C(WH,0.16*(1-age/0.05)); g.fillRect(-6000,-6000,12000,12000); }
  glow(g,x,y,330*(1-k*0.5),CY,0.9*(1-k));
  for(i=0;i<3;i++){ var t=age-i*0.06; if(t<0) continue; var q2=cl(t/0.42), R=(170+230*eo(q2))*(1+i*0.12), a=(1-q2)*(1-q2); g.save(); g.translate(x+fw*(60+420*eo(q2)+i*40)-fw*R*0.6,y); g.scale(fw,1); crescent(g,R,120,1.15,VIO,0.4*a); crescent(g,R,70,1.1,CY,0.75*a); crescent(g,R+4,22,1.0,WH,0.97*a); g.restore(); }
  for(i=0;i<14;i++){ var r=o.r2[i], ang=(r[0]-0.5)*1.5, l0=60+60*r[1], l1=l0+(300+420*r[2])*eo(k*1.6), w=(10+12*r[1])*(1-k), cxv=Math.cos(ang)*fw, sy=Math.sin(ang); g.fillStyle=C(i%2?WH:CY,0.95*(1-k)); g.beginPath(); g.moveTo(x+cxv*l0-sy*w,y+sy*l0+w); g.lineTo(x+cxv*l1,y+sy*l1); g.lineTo(x+cxv*l0+sy*w,y+sy*l0-w); g.closePath(); g.fill(); }
  var qf=cl(age/0.3); g.save(); g.translate(x+fw*(40+260*eo(qf)),y); g.scale(fw,1); fistShape(g,230+90*qf,(1-qf)*(1-qf)); g.restore();
  for(i=14;i<26;i++){ var r3=o.r2[i], q3=cl((age-r3[2]*0.1)/0.5); if(q3<=0) continue; glow(g,x+fw*(80+560*r3[0]*eo(q3)),y+(r3[1]-0.5)*380*eo(q3)+120*q3*q3,(8+9*r3[2])*(1-q3),i%2?CY:PINK,0.9*(1-q3)); }
  g.restore(); },
 kickArc:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, sc=o.s||1, x=o.X+fw*((o.dx||140)+90*eo(k)), y=o.gy-(o.h||130), R=210*sc*(0.75+0.35*eo(k*2)), a=(1-k)*(1-k), i; g.save();
  g.save(); g.translate(x-fw*R*0.55,y); g.scale(fw,1); g.rotate(o.rot||0); crescent(g,R,130*sc,1.25,VIO,0.45*a); crescent(g,R,78*sc,1.2,CY,0.8*a); crescent(g,R+4,24*sc,1.1,WH,0.97*a); g.restore();
  glow(g,x,y,150*sc*(1-k),CY,0.7*a);
  for(i=0;i<10;i++){ var r=o.r2[i], q=cl((age-r[2]*0.05)/0.3); glow(g,x+fw*(40+260*r[0]*eo(q)),y+(r[1]-0.5)*300*sc*eo(q),(7+8*r[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); }
  g.restore(); },
 // giant chi fist flies down a line (charge fist shockwave)
 chiFist:function(g,o,age,k,layer){ var fw=o.fw, d=(o.d||1500)*eo(k*1.15), x0=o.X+fw*170, y=o.gy-(o.h||170), x=x0+fw*d, s=o.s||330, al=cl(age/0.05)*(1-Math.pow(k,4)), i; g.save();
  if(layer==='back'){ dim(g,0.36*al); g.lineCap='round'; g.strokeStyle=C(DEEP,0.5*(1-k)); g.lineWidth=60*(1-k)+4; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x-fw*80,o.gy+6); g.stroke(); g.strokeStyle=C(CY,0.9*(1-k)); g.lineWidth=14*(1-k)+2; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x-fw*80,o.gy+6); g.stroke();
   for(i=0;i<16;i++){ var r=o.r2[i], px=x0+(x-x0)*r[0], t=cl(age-0.03-r[0]*0.3), q=t/0.4; if(t<=0||q>1) continue; g.fillStyle=C([225,190,130],0.45*(1-q)); g.beginPath(); g.ellipse(px,o.gy-50*q,40+60*q,14+18*q,0,0,TAU); g.fill(); } g.restore(); return; }
  var pts=[], n=18; for(i=0;i<=n;i++){ var u=i/n; pts.push([x-fw*(60+Math.min(d,900)*(1-u)),y+Math.sin(u*9+age*30)*10*(1-u)]); }
  bandPts(g,pts,function(u){ return s*1.05*Math.pow(u,0.8); },VIO,0.3*al); bandPts(g,pts,function(u){ return s*0.7*Math.pow(u,0.9); },CY,0.5*al); bandPts(g,pts,function(u){ return s*0.25*u; },WH,0.9*al);
  for(i=0;i<5;i++){ var ur=(i+0.5)/5, tr=age-o.life*ur*0.8; if(tr<0) continue; var qr=cl(tr/0.35), xr=x0+fw*(o.d||1500)*eo(ur*0.8*1.15); g.strokeStyle=C(WH,0.85*(1-qr)); g.lineWidth=10*(1-qr)+1; g.beginPath(); g.ellipse(xr,y,30+70*eo(qr),s*0.5+s*0.55*eo(qr),0,0,TAU); g.stroke(); g.strokeStyle=C(VIO,0.5*(1-qr)); g.lineWidth=22*(1-qr)+1; g.beginPath(); g.ellipse(xr-fw*24,y,24+56*eo(qr),s*0.42+s*0.45*eo(qr),0,0,TAU); g.stroke(); }
  glow(g,x,y,s*1.1,CY,0.5*al);
  g.save(); g.translate(x,y+Math.sin(age*50)*5); g.scale(fw,1); fistShape(g,s*(1+0.12*Math.sin(age*40)),al); g.restore();
  for(i=0;i<20;i++){ var r2=o.r2[i], tt=age-r2[2]*0.25; if(tt<0) continue; var q2=cl(tt/0.45); glow(g,x0+fw*d*r2[0]+(r2[1]-0.5)*60,y+(r2[1]-0.5)*s*1.5*(0.4+q2),(8+10*r2[2])*(1-q2),i%2?CY:PINK,0.85*(1-q2)); }
  if(k>0.74){ var qb=(k-0.74)/0.26; glow(g,x+fw*100,y,460*eo(qb),PINK,0.9*(1-qb)); g.strokeStyle=C(WH,0.9*(1-qb)); g.lineWidth=14*(1-qb)+1; g.beginPath(); g.arc(x+fw*100,y,90+380*eo(qb),0,TAU); g.stroke(); }
  g.restore(); },
 // ground pound extras: faint yin-yang, rock shards, pillar rings
 quake:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:90), gy=o.gy, i; g.save();
  if(layer==='back'){ dim(g,0.34*cl(age/0.05)*(1-k)); yy(g,x,gy+6,(o.R||520)*eo(k*3.5),0.3,age*2.4*fw,0.26*(1-k*k)); var R0=(o.R||520); ARTG(g,'decal_a',x,gy+6,R0*1.25/657*(0.55+0.45*eo(k*6)),cl(age/0.04)*(1-k*k*k)); ARTG(g,'decal_b',x+fw*R0*0.08,gy+6,R0*0.62/418*eo(k*8),0.9*(1-k*k));
   for(i=0;i<3;i++){ var q=cl((age-i*0.12)/0.6); if(q<=0||q>=1) continue; var rw=2*(140+R0*eo(q)); ARTG(g,'ring_'+(1+Math.min(3,Math.floor(q*4))),x,gy+6,rw/587,(1-q*q)*(1-(q*4%1)*0.25),0,i%2?-1:1,1); } g.restore(); return; }
  var bt=age/0.24; if(bt<1){ var bf=cl(age/0.1); ARTG(g,'burst_flash',x,gy-110,0.95*(0.5+0.6*eo(bf)),1-bf*bf,0,1,1); if(bf>0.4) ARTG(g,'burst_fade',x,gy-110,1.5*(0.9+0.3*bt),(1-bt)*cl((bf-0.4)*4)); }
  for(var ring=0;ring<2;ring++){ var n=ring?14:9, rad=(ring?0.92:0.5)*(o.R||520), dl=0.05+ring*0.13; for(i=0;i<n;i++){ var r=o.r2[(i+ring*9)%26], a=i/n*TAU+ring*0.3, t=age-dl-r[0]*0.05; if(t<0) continue; var h=(260+280*r[1])*(ring?0.8:1.15)*eo(t/0.09)*(1-ei(t/0.6)); if(h<3) continue; var sx=x+Math.cos(a)*rad, sy=gy+Math.sin(a)*rad*0.3, w=(22+18*r[2])*(1-0.5*cl(t/0.6));
    } }
  var SPK=[]; for(ring=0;ring<2;ring++){ n=ring?14:9; rad=(ring?0.92:0.5)*(o.R||520); dl=0.05+ring*0.13; for(i=0;i<n;i++){ r=o.r2[(i+ring*9)%26]; var r3=o.r2[(i*5+ring*11+2)%26]; a=i/n*TAU+ring*0.3+(r3[0]-0.5)*0.34; var rj=rad*(0.82+0.36*r3[1]); t=age-dl-r[0]*0.11; if(t<0||t>0.68) continue; SPK.push([gy+Math.sin(a)*rj*0.3,x+Math.cos(a)*rj,(190+400*r[1]*r[1]+90*r3[2])*(ring?0.8:1.15),t,i+ring,r[2]]); } }
  SPK.sort(function(p,q){return p[0]-q[0];}); for(i=0;i<SPK.length;i++){ var S=SPK[i]; fireSpike(g,S[4],S[1],S[0],S[2],S[3],S[5]>0.5?1:-1,S[5]*20); }
  fireEmbers(g,o,x,gy,(o.R||520),age);
  for(i=0;i<12;i++){ var rr=o.r2[i+10], vx=(rr[0]-0.5)*1500, vy=-700-rr[1]*700, px=x+vx*age, py=gy-20+vy*age+2300*age*age; if(py>gy+16) continue; var sz=16+26*rr[2]; ARTG(g,'rock_'+(i%4+1),px,py,sz/135,cl((1-k)*4),age*(6+8*rr[0])*(i%2?1:-1)); }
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
 chargeAura:function(g,o,age,k,layer){ var x=o.X, gy=o.gy, act=o.act||0.4, al=cl(age/0.1)*(age>act?cl(1-(age-act)/0.14):1), cyy=gy-170, i;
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
  if(layer==='back'){ g.globalCompositeOperation='source-over'; g.lineCap='round'; var xa=x0, xb=x-fw*60; g.strokeStyle=C(VIO,0.5*(1-k)); g.lineWidth=26*(1-k)+2; g.beginPath(); g.moveTo(xa,o.gy+4); g.lineTo(xb,o.gy+4); g.stroke(); g.strokeStyle=C(WH,0.9*(1-k)); g.lineWidth=5*(1-k)+1; g.beginPath(); g.moveTo(xa,o.gy+4); g.lineTo(xb,o.gy+4); g.stroke();
   for(i=0;i<16;i++){ var r=o.r2[i], px=xa+(xb-xa)*r[0], t=cl(age-0.04-r[0]*0.3), q=t/0.4; if(t<=0||q>1) continue; glow(g,px,o.gy-(60+180*r[1])*eo(q)+140*q*q,(6+7*r[2])*(1-q),i%2?PINK:CY,0.9*(1-q)); } g.restore(); return; }
  if(age<0.09){ g.fillStyle=C(WH,0.5*(1-age/0.09)); g.fillRect(-6000,-6000,12000,12000); }
  g.globalCompositeOperation='source-over';
  for(var e=2;e>=0;e--){ var xe=x-fw*e*110*(0.4+k), ae=al/(1+e*1.6), R=300*(1+0.3*k)*(1-e*0.08); g.save(); g.translate(xe-fw*R*0.55,y); g.scale(fw,1); crescent(g,R,150,1.2,VIO,0.34*ae); crescent(g,R,90,1.15,CY,0.7*ae); if(!e) crescent(g,R+5,28,1.05,WH,0.97*ae); g.restore(); }
  glow(g,x+fw*120,y,200*(1-k*0.5),CY,0.6*al);
  for(i=0;i<18;i++){ var r2=o.r2[i], tt=age-r2[2]*0.2; if(tt<0) continue; var q2=cl(tt/0.5); glow(g,x0+fw*d*r2[0]+(r2[1]-0.5)*40,y+(r2[1]-0.5)*520*(0.4+q2),(7+9*r2[2])*(1-q2),i%2?CY:PINK,0.8*(1-q2)); }
  for(i=0;i<9;i++){ var us=(i+0.5)/9, xs=x0+fw*1250*us, ts=age-o.life*(1-Math.pow(1-us,1/3))-0.02; if(ts<0) continue; var hs=(300+140*o.r2[i][0])*eo(ts/0.08)*(1-ei(ts/0.45)); if(hs<2) continue; var ws=26*(1-0.5*cl(ts/0.45));
   var lg=g.createLinearGradient(0,o.gy,0,o.gy-hs); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.4,C(CY,0.8)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(xs-ws,o.gy+4); g.lineTo(xs+(o.r2[i][1]-0.5)*40,o.gy-hs); g.lineTo(xs+ws,o.gy+4); g.closePath(); g.fill(); }
  if(k>0.72){ var qb=(k-0.72)/0.28; glow(g,x,y,420*eo(qb),PINK,0.9*(1-qb)); g.strokeStyle=C(WH,0.9*(1-qb)); g.lineWidth=12*(1-qb)+1; g.beginPath(); g.arc(x,y,80+360*eo(qb),0,TAU); g.stroke(); }
  g.restore(); }
};
window.SKFX_HM13={
 clear:function(){ L.length=0; SH.length=0; },
 shake:function(T){ var x=0,y=0; for(var i=0;i<SH.length;i++){ var a=T-SH[i][0]; if(a<0||a>0.32) continue; var m=SH[i][1]*(1-a/0.32); x+=Math.sin(a*95)*m; y+=Math.cos(a*120)*m*0.7; } return [x,y]; },
 spawn:function(type,T,o){ if(!D[type]) return; var r=rng(Math.floor(T*1000)+type.length*7919); o.type=type; o.t0=T; o.life=LIFE[type]; o.r2=[]; for(var i=0;i<26;i++) o.r2.push([r(),r(),r()]);
  if(type==='slamBig'){ o.ck=[]; for(i=0;i<10;i++){ var pts=[[0,0]], ang=i/10*TAU+(r()-0.5)*0.5, x=0, y=0; for(var j=0;j<6;j++){ var a=ang+(r()-0.5)*0.9; x+=Math.cos(a)*(40+r()*30); y+=Math.sin(a)*(40+r()*30)*0.32; pts.push([x,y]); } o.ck.push(pts); }
   o.sp=[]; for(i=0;i<9;i++){ var sa=i/9*TAU+r()*0.4, rr=120+r()*150; o.sp.push({x:Math.cos(sa)*rr,y:Math.sin(sa)*rr*0.3,h:240+r()*260,w:16+r()*16,d:0.02+r()*0.1,lean:(r()-0.5)*2}); }
   o.ch=[]; for(i=0;i<18;i++) o.ch.push({vx:(r()-0.5)*900,vy:-420-r()*520,sz:5+r()*7}); }
  if(type==='doll'){ o.life=o.ex+0.42; SH.push([T+0.12,3]); SH.push([T+o.ex,8]); } if(type==='turret'){ if(o.stay) o.life=o.stay; (o.shots||[]).forEach(function(s){ SH.push([T+s,3]); }); }
  if(SHAKE[type]) SH.push([T,SHAKE[type]]); if(SH.length>60) SH.shift();
  L.push(o); },
 draw:function(g,T,layer){ for(var i=L.length-1;i>=0;i--){ var o=L[i], age=T-o.t0; if(age<0||age>o.life){ if(layer==='front') L.splice(i,1); continue; } g.save(); var sc=SCALE[o.type]; if(sc){ var ox=o.type==='tornado'?o.X+o.fw*o.vx*Math.min(age,0.86):o.X; g.translate(ox,o.gy); g.scale(sc,sc); g.translate(-ox,-o.gy); } D[o.type](g,o,age,age/o.life,layer); g.restore(); } }
};
})();

