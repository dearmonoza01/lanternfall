

/* ---- r320 (Code, 4 Dec 2026): + Motion's cast-direction code (o.ang; ANG/MP/UPR/DIR helpers, MODE table, the UPR/DIR/MP calls, spawn + draw lines) from motion/skill_dir_r1/swfx_dir.js, DeaRz passed 4 Dec 00:30 UTC. Still NOT taken: bladeRing drawn swords, Motion's shake numbers. ---- */
/* ---- r301b: sword ground-slam fire ART (DeaRz 1 Dec 22:53 UTC passed the drawn ground-slam fire for the sword: 'Ok ผ่าน'). = swfx_r4.js + from Motion/Art draft swfx_art_DRAFT.js ONLY:
   the ARTG image module (the fist fire pieces recoloured blue-white), fireSpike(), fireEmbers(), the bodies of quake and slamBig (slamBig spike height x0.62), and in skySword only the 12 spikes around the sword (fireSpike calls).
   NOT taken (no verdict yet): the drawn swords (ART module, skySword body stuck in the ground, bladeRing), nor the draft's shake numbers. All helpers local to this file; the global stays window.SKFX (used by swsk2295b only). ?swordfireart=off = the r300 code-drawn look. Debug window.SWORDFIRE ---- */
// SKFX (sword build, steel blue + gold palette): grand code-drawn skill effects for the fist skill demo (Motion placeholder, NOT final VFX; 1 Dec 2026 DeaRz "ขอเอฟเฟกอลังกว่านี้").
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
// SWORD: fist ground-slam fire pack recoloured blue-white in code (DeaRz 1 Dec 20:59); drawn ground-slam fire pack (Art rows 530-531, fistspike_* + fistground_*), 2x images
var ARTG=(function(){ var S={"spike1_rising": {"src": "assets/0da4c298f61f1017.png", "w": 151, "h": 148, "px": 75, "py": 145}, "spike2_rising": {"src": "assets/000528f7e773b5ba.png", "w": 149, "h": 141, "px": 74, "py": 138}, "spike3_rising": {"src": "assets/83c694e16cee0be3.png", "w": 202, "h": 155, "px": 101, "py": 152}, "spike4_rising": {"src": "assets/037f895774880d36.png", "w": 108, "h": 170, "px": 54, "py": 167}, "spike1_full": {"src": "assets/f0e8d688419f31c9.png", "w": 158, "h": 309, "px": 79, "py": 306}, "spike2_full": {"src": "assets/a9d0aec03d8713f6.png", "w": 174, "h": 308, "px": 87, "py": 305}, "spike3_full": {"src": "assets/97fb9a3b748d2b7c.png", "w": 224, "h": 308, "px": 112, "py": 305}, "spike4_full": {"src": "assets/2830cb09ecc3e938.png", "w": 110, "h": 308, "px": 55, "py": 305}, "spike1_dying": {"src": "assets/ff13e76a5ead1d3e.png", "w": 122, "h": 206, "px": 61, "py": 203}, "spike2_dying": {"src": "assets/5f2e27b27b89ab5a.png", "w": 130, "h": 195, "px": 65, "py": 192}, "spike3_dying": {"src": "assets/bbc71f042901f76f.png", "w": 175, "h": 217, "px": 87, "py": 214}, "spike4_dying": {"src": "assets/264bcf4a25ce9028.png", "w": 90, "h": 218, "px": 45, "py": 215}, "decal_a": {"src": "assets/66ef3d97ab9a210a.png", "w": 355, "h": 153, "px": 177, "py": 76}, "decal_b": {"src": "assets/af099f55dc894c77.png", "w": 226, "h": 136, "px": 113, "py": 68}, "burst_flash": {"src": "assets/e4cf7e9d181f06a2.png", "w": 221, "h": 314, "px": 110, "py": 157}, "burst_fade": {"src": "assets/e0e10942e60e4229.png", "w": 136, "h": 207, "px": 68, "py": 103}, "rock_1": {"src": "assets/3a8df1bf729ea821.png", "w": 231, "h": 230, "px": 115, "py": 115}, "rock_2": {"src": "assets/8ea98b58363475a6.png", "w": 220, "h": 107, "px": 110, "py": 53}, "rock_3": {"src": "assets/fd7723bb5565ab8f.png", "w": 182, "h": 199, "px": 91, "py": 99}, "rock_4": {"src": "assets/1c7f5b8559825123.png", "w": 102, "h": 90, "px": 51, "py": 45}, "ring_1": {"src": "assets/30c45ae9fdd33bb0.png", "w": 317, "h": 181, "px": 158, "py": 90}, "ring_2": {"src": "assets/c70bfa7e171b88d0.png", "w": 308, "h": 140, "px": 154, "py": 70}, "ring_3": {"src": "assets/9711989f676960c7.png", "w": 333, "h": 137, "px": 166, "py": 68}, "ring_4": {"src": "assets/6b8f878bda38baaa.png", "w": 329, "h": 149, "px": 164, "py": 74}}, K=0.5/0.27, k; for(k in S){ S[k].img=new Image(); S[k].img.src=S[k].src; }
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
/* r319 (Code, 3 Dec 2026): sword skill 2 giant sword = Art's drawn sword stuck 24 % in the ground + drawn earth mound + cracks (Motion swfx_dir.js r9, DeaRz passed 3 Dec 15:30 UTC 'ดาบด้วยนะผ่าน', 'ลงเกมจริงได้เลย').
   Taken from Motion's file ONLY: the SWG + ART image modules and the skySword body. NOT taken: cast direction (o.ang), bladeRing drawn swords, shake numbers. ?swmound=off = the r301b skySword. */
var SWM_OFF=/[?&]swmound=off\b/.test(String(location.search));
// drawn art pack r1 from Art (skill_shapes_r1), 2x images; K = stage units per 2x pixel
// r9: earth mound at the base of the stuck giant sword, drawn by Art (pack swordground_mound_*, @2x, pivot = base centre)
var SWG=(function(){ var S={"mound_a": {"src": "assets/f8871762529d84c5.png", "px": 180, "py": 108}, "mound_b": {"src": "assets/74bc0374ccb6112e.png", "px": 160, "py": 96}, "mound_c": {"src": "assets/2d2e4c28ff1d3901.png", "px": 111, "py": 82}, "mound_d": {"src": "assets/01785b97c7aa9a94.png", "px": 169, "py": 57}}, k; for(k in S){ S[k].im=new Image(); S[k].im.src=S[k].src; }
 return function(g,n,x,y,m,al,rot,fl,hs){ var q=S[n]; if(!q||!q.im.complete||!q.im.naturalWidth||al<=0.01) return; g.save(); g.translate(x,y); g.rotate(rot||0); g.scale((fl||1)*m,m*(hs==null?1:hs)); g.globalAlpha*=Math.min(1,al); g.drawImage(q.im,-q.px,-q.py); g.restore(); }; })();
var ART=(function(){ var S={"fall_straight": {"src": "assets/335a4de779031d9e.png", "w": 128, "h": 376, "px": 64, "py": 26}, "fall_tiltcw": {"src": "assets/6d3a11b0c2e3073e.png", "w": 128, "h": 377, "px": 64, "py": 26}, "fall_tiltccw": {"src": "assets/c919b3b05196a352.png", "w": 130, "h": 376, "px": 65, "py": 26}, "fall_finisher": {"src": "assets/9797dc7c6a09e54e.png", "w": 226, "h": 388, "px": 113, "py": 27}, "stuck_straight": {"src": "assets/fc6901efc97dfb10.png", "w": 206, "h": 325, "px": 103, "py": 309}, "stuck_tilt": {"src": "assets/a933149f3251df00.png", "w": 200, "h": 330, "px": 100, "py": 314}, "crack_a": {"src": "assets/ed0be4c6ef11fe3c.png", "w": 282, "h": 122, "px": 141, "py": 61}, "crack_b": {"src": "assets/afb26f2cf7224e3e.png", "w": 216, "h": 119, "px": 108, "py": 59}}, K=0.5/0.27, k; for(k in S){ S[k].img=new Image(); S[k].img.src=S[k].src; }
 return function(g,name,x,y,m,al,rot,sx,sy){ var a=S[name]; if(!a||al<=0.01||!a.img.complete||!a.img.naturalWidth) return; g.save(); g.globalAlpha=Math.min(1,al); g.translate(x,y); if(rot) g.rotate(rot); g.scale(K*m*(sx||1),K*m*(sy||1)); g.drawImage(a.img,-a.px,-a.py); g.restore(); }; })();

function skySwordOld(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx||240), gy=o.gy, L=o.L||900, tf=0.09, d=cl(age/tf), y=gy+30-(1-d*d)*1500, hit=age-tf, al=cl((o.life-age)/0.3), i;
  g.save();
  if(layer==='back'){ dim(g,0.4*cl(age/0.05)*al); if(hit>0){ g.fillStyle=C(DEEP,0.5*al); g.beginPath(); g.ellipse(x,gy+6,420*eo(hit*5),120*eo(hit*5),0,0,TAU); g.fill(); for(i=0;i<3;i++){ var q=cl((hit-i*0.09)/0.5); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?PINK:CY,0.9*(1-q)); g.lineWidth=34*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,(160+760*eo(q)),(160+760*eo(q))*0.3,0,0,TAU); g.stroke(); } }
   var lg=g.createLinearGradient(0,gy,0,gy-1500); lg.addColorStop(0,C(CY,0.5*al)); lg.addColorStop(1,C(CY,0)); g.fillStyle=lg; g.fillRect(x-110,gy-1500,220,1500); g.restore(); return; }
  if(hit>0&&hit<0.06){ g.fillStyle=C(WH,0.4*(1-hit/0.06)); g.fillRect(-6000,-6000,12000,12000); }
  var sh=hit>0&&hit<0.2?Math.sin(hit*120)*8*(1-hit/0.2):0; g.save(); g.translate(x+sh,y); var W=L*0.13;
  glow(g,0,-L*0.5,L*0.55,CY,0.45*al);
  g.fillStyle=C(VIO,0.9*al); g.beginPath(); g.moveTo(0,0); g.lineTo(-W,-L*0.16); g.lineTo(-W,-L*0.74); g.lineTo(W,-L*0.74); g.lineTo(W,-L*0.16); g.closePath(); g.fill();
  var bg=g.createLinearGradient(-W,0,W,0); bg.addColorStop(0,C(CY,0.95*al)); bg.addColorStop(0.5,C(WH,al)); bg.addColorStop(1,C(CY,0.95*al)); g.fillStyle=bg; g.beginPath(); g.moveTo(0,-L*0.03); g.lineTo(-W*0.72,-L*0.17); g.lineTo(-W*0.72,-L*0.74); g.lineTo(W*0.72,-L*0.74); g.lineTo(W*0.72,-L*0.17); g.closePath(); g.fill();
  g.strokeStyle=C(VIO,0.7*al); g.lineWidth=6; g.beginPath(); g.moveTo(0,-L*0.08); g.lineTo(0,-L*0.74); g.stroke();
  g.fillStyle=C(GOLD,al); g.beginPath(); g.moveTo(-W*2.3,-L*0.74); g.quadraticCurveTo(0,-L*0.7,W*2.3,-L*0.74); g.lineTo(W*2.1,-L*0.79); g.quadraticCurveTo(0,-L*0.76,-W*2.1,-L*0.79); g.closePath(); g.fill();
  g.fillStyle=C([150,100,30],al); g.fillRect(-W*0.34,-L*0.95,W*0.68,L*0.17); g.fillStyle=C(GOLD,al); g.beginPath(); g.arc(0,-L*0.97,W*0.6,0,TAU); g.fill();
  var sw=((age*1.6)%1); g.fillStyle=C(WH,0.55*al); g.fillRect(-W*0.7,-L*0.74+L*0.55*sw,W*1.4,L*0.05); g.restore();
  if(hit>0){ if(SFA_ON){ for(i=0;i<12;i++){ var r=o.r2[i], a=i/12*TAU, t=hit-r[0]*0.05; if(t<0) continue; if(t<0.66) fireSpike(g,i,x+Math.cos(a)*330*(0.85+0.3*r[2]),gy+Math.sin(a)*100,(240+330*r[1]),t,Math.cos(a)>0?1:-1,r[2]*20); } } else { for(i=0;i<12;i++){ var r=o.r2[i], a=i/12*TAU, t=hit-r[0]*0.05; if(t<0) continue; var h=(260+320*r[1])*eo(t/0.08)*(1-ei(t/0.5)); if(h<3) continue; var sx=x+Math.cos(a)*330, sy=gy+Math.sin(a)*100, w=(22+18*r[2])*(1-0.5*cl(t/0.5)); var lg2=g.createLinearGradient(0,sy,0,sy-h); lg2.addColorStop(0,C(WH,0.95)); lg2.addColorStop(0.35,C(CY,0.85)); lg2.addColorStop(1,C(VIO,0)); g.fillStyle=lg2; g.beginPath(); g.moveTo(sx-w,sy); g.lineTo(sx+Math.cos(a)*h*0.35,sy-h); g.lineTo(sx+w,sy); g.closePath(); g.fill(); } }
   for(i=0;i<20;i++){ var r2=o.r2[i], q2=cl((hit-r2[2]*0.1)/0.5); if(q2<=0) continue; glow(g,x+(r2[0]-0.5)*900*eo(q2),gy-60-(200+420*r2[1])*eo(q2)+260*q2*q2,(8+10*r2[2])*(1-q2),i%2?PINK:CY,0.9*(1-q2)); } }
  g.restore(); }

var SCALE={riseSlash:1.6,tornado:1.55,slamBig:2.2,vortex:1.6,chargeAura:1.5,moon:1.6,megaCrescent:1.9,steelDome:1,quake:1.15,dashTrail:1.4,skySword:1.3,bladeRing:1.3}, SHAKE={steelDome:7,bladeRing:6,slamBig:14,megaCrescent:14,riseSlash:7,vortex:5,megaPunch:12,chiFist:8,quake:6,punchHit:3};
function cl(x){ return x<0?0:x>1?1:x; } function eo(x){ x=cl(x); return 1-Math.pow(1-x,3); } function ei(x){ x=cl(x); return x*x; }
function C(c,a){ if(c===VIO||c===DEEP) a*=1.9; else if(c===CY||c===PINK) a*=1.25; return 'rgba('+c[0]+','+c[1]+','+c[2]+','+cl(a).toFixed(3)+')'; } // normal blending (additive washes out to white on bright sand), so colours are pushed
var VIO=[60,130,255], DEEP=[18,44,120], CY=[150,215,255], WH=[255,255,255], PINK=[255,226,140], GOLD=[255,200,60];
function dim(g,a){ if(a<=0.004) return; g.fillStyle='rgba(6,14,40,'+cl(a).toFixed(3)+')'; g.fillRect(-9000,-9000,18000,18000); }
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
// faint yin-yang lying on the ground (ry = squash)
function yy(){}
function rng(s){ s=(Math.abs(s)%2147483646)+1; return function(){ s=s*16807%2147483647; return (s-1)/2147483646; }; }
function glow(g,x,y,r,col,al){ if(r<=0.5||al<=0.004) return; var gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,C(WH,al)); gr.addColorStop(0.3,C(col,al*0.75)); gr.addColorStop(1,C(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
// crescent bulging toward +x (use g.scale(fw,1) to flip), R outer radius, d = thickness at the middle, a = half opening angle
function crescent(g,R,d,a,col,al){ var ex=R*Math.cos(a)+d, ey=R*Math.sin(a), Ri=Math.hypot(ex,ey), a2=Math.atan2(ey,ex); g.fillStyle=C(col,al); g.beginPath(); g.arc(0,0,R,-a,a); g.arc(-d,0,Ri,a2,-a2,true); g.closePath(); g.fill(); }
function bandPts(g,pts,wFn,col,al){ var n=pts.length, up=[], dn=[]; for(var i=0;i<n;i++){ var a=pts[Math.max(0,i-1)], b=pts[Math.min(n-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, w=wFn(i/(n-1))/2; up.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]); dn.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]); }
  g.fillStyle=C(col,al); g.beginPath(); g.moveTo(up[0][0],up[0][1]); for(i=1;i<n;i++) g.lineTo(up[i][0],up[i][1]); for(i=n-1;i>=0;i--) g.lineTo(dn[i][0],dn[i][1]); g.closePath(); g.fill(); }
var LIFE={dashTrail:0.75,riseSlash:0.55,tornado:1.1,slamBig:0.95,leapArc:0.8,vortex:0.75,chargeAura:0.55,moon:0.85,megaCrescent:0.8,steelDome:1.5,stunStars:1.1,skySword:0.95,bladeRing:0.9,moonDive:0.5,fistDash:0.6,punchHit:0.3,fistFan:0.52,spinRing:0.4,megaPunch:0.6,chiFist:0.75,quake:1.0,kickArc:0.32};
var D={
 // S1: long streak along the dash with cross cuts
 dashTrail:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, pr=eo(age/0.2), al=age<0.3?1:1-(age-0.3)/0.45, x0=o.X, y=o.gy-78, x1=x0+fw*len*pr;
  if(layer==='back'){ for(var i=0;i<9;i++){ var u=(i+0.5)/9; if(pr<u) continue; var q=cl((age-0.2*u)/0.55), px=x0+fw*len*u; UPR(g,o,px,o.gy); g.fillStyle=C([225,190,130],0.35*(1-q)); g.beginPath(); g.ellipse(px,o.gy+4-30*q,40+50*q,12+16*q,0,0,TAU); g.fill(); g.restore(); } return; }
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
    for(var pass=0;pass<2;pass++){ g.strokeStyle=pass?C(PINK,0.95*(1-k*k)):C([70,34,8],0.8*(1-k)); g.lineWidth=pass?4:11; g.beginPath(); g.moveTo(x,gy); for(var q=1;q<n;q++) g.lineTo(x+ck[q][0],gy+ck[q][1]); g.stroke(); } }
   g.globalCompositeOperation='source-over'; glow(g,x,gy,300*(1-k*0.5),VIO,0.55*(1-k)); g.restore(); return; }
  g.globalCompositeOperation='source-over';
  glow(g,x,gy-40,230,PINK,0.7*cl(1-age/0.14));
  for(i=0;i<o.sp.length;i++){ var s=o.sp[i], t=age-s.d; if(t<0) continue; var h=s.h*eo(t/0.1)*(1-ei(t/0.6)); if(h<=2) continue; var sx=x+s.x, sy=gy+s.y, w=s.w*(1-0.5*cl(t/0.6));
   var lg=g.createLinearGradient(0,sy,0,sy-h); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.35,C(CY,0.8)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(sx-w,sy); g.lineTo(sx+s.lean*h*0.12,sy-h); g.lineTo(sx+w,sy); g.closePath(); g.fill(); }
  for(var d=0;d<2;d++){ var kk=cl((age-d*0.09)/0.5); if(kk<=0||kk>=1) continue; g.strokeStyle=C(d?VIO:WH,0.9*(1-kk)); g.lineWidth=(d?22:9)*(1-kk)+1; g.beginPath(); g.ellipse(x,gy,90+400*eo(kk),(90+400*eo(kk))*0.3,0,0,TAU); g.stroke(); }
  for(i=0;i<o.ch.length;i++){ var c=o.ch[i], px=x+c.vx*age, py=gy+c.vy*age+900*age*age; if(py>gy+10) continue; glow(g,px,py,c.sz*(1.5-k),i%2?PINK:CY,0.9*(1-k)); }
  g.restore(); },
 slamBigA:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:130), gy=o.gy, i;
  g.save();
  if(layer==='back'){ g.fillStyle=C(DEEP,0.45*(1-k)); g.beginPath(); g.ellipse(x,gy,330*eo(k*4),100*eo(k*4),0,0,TAU); g.fill();
   g.lineCap='round'; g.lineJoin='round'; for(i=0;i<o.ck.length;i++){ var ck=o.ck[i], gr=eo(age/0.16), n=Math.max(2,Math.ceil(ck.length*gr));
    for(var pass=0;pass<2;pass++){ g.strokeStyle=pass?C(PINK,0.95*(1-k*k)):C([70,34,8],0.8*(1-k)); g.lineWidth=pass?4:11; g.beginPath(); g.moveTo(x,gy); for(var q=1;q<n;q++) g.lineTo(x+ck[q][0],gy+ck[q][1]); g.stroke(); } }
   g.globalCompositeOperation='source-over'; glow(g,x,gy,300*(1-k*0.5),VIO,0.55*(1-k)); g.restore(); return; }
  g.globalCompositeOperation='source-over';
  glow(g,x,gy-40,230,PINK,0.7*cl(1-age/0.14));
  for(i=0;i<o.sp.length;i++){ var s=o.sp[i], t=age-s.d; if(t<0) continue; var h=s.h*eo(t/0.1)*(1-ei(t/0.6)); if(h<=2) continue; var sx=x+s.x, sy=gy+s.y, w=s.w*(1-0.5*cl(t/0.6));
   if(t<0.66) fireSpike(g,i,sx,sy,s.h*0.62,t,s.lean>0?1:-1,i*1.7); }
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
 // ---- fist skills (gold chi) ----
 fistDash:function(g,o,age,k,layer){ var fw=o.fw, len=o.len, pr=eo(age/(o.dt||0.18)), al=age<0.25?1:1-(age-0.25)/0.35, x0=o.X, y=o.gy-150, x1=x0+fw*len*pr, i;
  if(layer==='back'){ dim(g,0.2*cl(age/0.05)*cl(al)); for(i=0;i<9;i++){ var u=(i+0.5)/9; if(pr<u) continue; var q=cl((age-0.18*u)/0.5), px=x0+fw*len*u; UPR(g,o,px,o.gy); g.fillStyle=C([225,190,130],0.4*(1-q)); g.beginPath(); g.ellipse(px,o.gy+4-34*q,44+60*q,13+18*q,0,0,TAU); g.fill(); g.restore(); } return; }
  DIR(g,o,x0,y); function taper(h,col,a){ g.fillStyle=C(col,a*al); g.beginPath(); g.moveTo(x0,y); g.quadraticCurveTo(x0+(x1-x0)*0.7,y-h,x1,y); g.quadraticCurveTo(x0+(x1-x0)*0.7,y+h,x0,y); g.fill(); }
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
  if(layer==='back'){ dim(g,0.34*cl(age/0.05)*(1-k)); UPR(g,o,o.X+fw*120,o.gy); yy(g,o.X+fw*120,o.gy+6,300*eo(k*3),0.3,age*4*fw,0.2*(1-k)); g.restore(); g.fillStyle=C([225,190,130],0.45*(1-k)); for(i=0;i<7;i++){ var u=(i+0.5)/7, q=cl((age-0.12*u)/0.45); if(q<=0) continue; UPR(g,o,x+fw*620*u,o.gy); g.beginPath(); g.ellipse(x+fw*620*u,o.gy+4-40*q,(50+70*q),(16+22*q),0,0,TAU); g.fill(); g.restore(); } g.restore(); return; }
  if(age<0.05){ g.fillStyle=C(WH,0.16*(1-age/0.05)); g.fillRect(-6000,-6000,12000,12000); }
  DIR(g,o,x,y); glow(g,x,y,330*(1-k*0.5),CY,0.9*(1-k));
  for(i=0;i<3;i++){ var t=age-i*0.06; if(t<0) continue; var q2=cl(t/0.42), R=(170+230*eo(q2))*(1+i*0.12), a=(1-q2)*(1-q2); g.save(); g.translate(x+fw*(60+420*eo(q2)+i*40)-fw*R*0.6,y); g.scale(fw,1); crescent(g,R,120,1.15,VIO,0.4*a); crescent(g,R,70,1.1,CY,0.75*a); crescent(g,R+4,22,1.0,WH,0.97*a); g.restore(); }
  for(i=0;i<14;i++){ var r=o.r2[i], ang=(r[0]-0.5)*1.5, l0=60+60*r[1], l1=l0+(300+420*r[2])*eo(k*1.6), w=(10+12*r[1])*(1-k), cxv=Math.cos(ang)*fw, sy=Math.sin(ang); g.fillStyle=C(i%2?WH:CY,0.95*(1-k)); g.beginPath(); g.moveTo(x+cxv*l0-sy*w,y+sy*l0+w); g.lineTo(x+cxv*l1,y+sy*l1); g.lineTo(x+cxv*l0+sy*w,y+sy*l0-w); g.closePath(); g.fill(); }
  var qf=cl(age/0.3); g.save(); g.translate(x+fw*(40+260*eo(qf)),y); g.scale(fw,1); fistShape(g,230+90*qf,(1-qf)*(1-qf)); g.restore();
  for(i=14;i<26;i++){ var r3=o.r2[i], q3=cl((age-r3[2]*0.1)/0.5); if(q3<=0) continue; glow(g,x+fw*(80+560*r3[0]*eo(q3)),y+(r3[1]-0.5)*380*eo(q3)+120*q3*q3,(8+9*r3[2])*(1-q3),i%2?CY:PINK,0.9*(1-q3)); }
  g.restore(); g.restore(); },
 kickArc:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, sc=o.s||1, x=o.X+fw*((o.dx||140)+90*eo(k)), y=o.gy-(o.h||130), R=210*sc*(0.75+0.35*eo(k*2)), a=(1-k)*(1-k), i; g.save();
  g.save(); g.translate(x-fw*R*0.55,y); g.scale(fw,1); g.rotate(o.rot||0); crescent(g,R,130*sc,1.25,VIO,0.45*a); crescent(g,R,78*sc,1.2,CY,0.8*a); crescent(g,R+4,24*sc,1.1,WH,0.97*a); g.restore();
  glow(g,x,y,150*sc*(1-k),CY,0.7*a);
  for(i=0;i<10;i++){ var r=o.r2[i], q=cl((age-r[2]*0.05)/0.3); glow(g,x+fw*(40+260*r[0]*eo(q)),y+(r[1]-0.5)*300*sc*eo(q),(7+8*r[2])*(1-q),i%2?CY:PINK,0.9*(1-q)); }
  g.restore(); },
 // giant chi fist flies down a line (charge fist shockwave)
 chiFist:function(g,o,age,k,layer){ var fw=o.fw, d=(o.d||1500)*eo(k*1.15), x0=o.X+fw*170, y=o.gy-(o.h||170), x=x0+fw*d, s=o.s||330, al=cl(age/0.05)*(1-Math.pow(k,4)), i; g.save();
  if(layer==='back'){ dim(g,0.36*al); g.lineCap='round'; DIR(g,o,x0,o.gy+6); g.strokeStyle=C(DEEP,0.5*(1-k)); g.lineWidth=60*(1-k)+4; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x-fw*80,o.gy+6); g.stroke(); g.strokeStyle=C(CY,0.9*(1-k)); g.lineWidth=14*(1-k)+2; g.beginPath(); g.moveTo(x0,o.gy+6); g.lineTo(x-fw*80,o.gy+6); g.stroke(); g.restore();
   for(i=0;i<16;i++){ var r=o.r2[i], px=x0+(x-x0)*r[0], t=cl(age-0.03-r[0]*0.3), q=t/0.4; if(t<=0||q>1) continue; UPR(g,o,px,o.gy); g.fillStyle=C([225,190,130],0.45*(1-q)); g.beginPath(); g.ellipse(px,o.gy-50*q,40+60*q,14+18*q,0,0,TAU); g.fill(); g.restore(); } g.restore(); return; }
  DIR(g,o,x0,y); var pts=[], n=18; for(i=0;i<=n;i++){ var u=i/n; pts.push([x-fw*(60+Math.min(d,900)*(1-u)),y+Math.sin(u*9+age*30)*10*(1-u)]); }
  bandPts(g,pts,function(u){ return s*1.05*Math.pow(u,0.8); },VIO,0.3*al); bandPts(g,pts,function(u){ return s*0.7*Math.pow(u,0.9); },CY,0.5*al); bandPts(g,pts,function(u){ return s*0.25*u; },WH,0.9*al);
  for(i=0;i<5;i++){ var ur=(i+0.5)/5, tr=age-o.life*ur*0.8; if(tr<0) continue; var qr=cl(tr/0.35), xr=x0+fw*(o.d||1500)*eo(ur*0.8*1.15); g.strokeStyle=C(WH,0.85*(1-qr)); g.lineWidth=10*(1-qr)+1; g.beginPath(); g.ellipse(xr,y,30+70*eo(qr),s*0.5+s*0.55*eo(qr),0,0,TAU); g.stroke(); g.strokeStyle=C(VIO,0.5*(1-qr)); g.lineWidth=22*(1-qr)+1; g.beginPath(); g.ellipse(xr-fw*24,y,24+56*eo(qr),s*0.42+s*0.45*eo(qr),0,0,TAU); g.stroke(); }
  glow(g,x,y,s*1.1,CY,0.5*al);
  g.save(); g.translate(x,y+Math.sin(age*50)*5); g.scale(fw,1); fistShape(g,s*(1+0.12*Math.sin(age*40)),al); g.restore();
  for(i=0;i<20;i++){ var r2=o.r2[i], tt=age-r2[2]*0.25; if(tt<0) continue; var q2=cl(tt/0.45); glow(g,x0+fw*d*r2[0]+(r2[1]-0.5)*60,y+(r2[1]-0.5)*s*1.5*(0.4+q2),(8+10*r2[2])*(1-q2),i%2?CY:PINK,0.85*(1-q2)); }
  if(k>0.74){ var qb=(k-0.74)/0.26; glow(g,x+fw*100,y,460*eo(qb),PINK,0.9*(1-qb)); g.strokeStyle=C(WH,0.9*(1-qb)); g.lineWidth=14*(1-qb)+1; g.beginPath(); g.arc(x+fw*100,y,90+380*eo(qb),0,TAU); g.stroke(); }
  g.restore(); g.restore(); },
 // ground pound extras: faint yin-yang, rock shards, pillar rings
 quake:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:90), gy=o.gy, i; g.save();
  if(layer==='back'){ dim(g,0.34*cl(age/0.05)*(1-k)); yy(g,x,gy+6,(o.R||520)*eo(k*3.5),0.3,age*2.4*fw,0.26*(1-k*k)); for(i=0;i<3;i++){ var q=cl((age-i*0.12)/0.6); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?CY:VIO,0.8*(1-q)); g.lineWidth=26*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,(140+(o.R||520)*eo(q)),(140+(o.R||520)*eo(q))*0.3,0,0,TAU); g.stroke(); } g.restore(); return; }
  for(var ring=0;ring<2;ring++){ var n=ring?14:9, rad=(ring?0.92:0.5)*(o.R||520), dl=0.05+ring*0.13; for(i=0;i<n;i++){ var r=o.r2[(i+ring*9)%26], a=i/n*TAU+ring*0.3, t=age-dl-r[0]*0.05; if(t<0) continue; var h=(260+280*r[1])*(ring?0.8:1.15)*eo(t/0.09)*(1-ei(t/0.6)); if(h<3) continue; var sx=x+Math.cos(a)*rad, sy=gy+Math.sin(a)*rad*0.3, w=(22+18*r[2])*(1-0.5*cl(t/0.6));
    var lg=g.createLinearGradient(0,sy,0,sy-h); lg.addColorStop(0,C(WH,0.95)); lg.addColorStop(0.35,C(CY,0.85)); lg.addColorStop(1,C(VIO,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(sx-w,sy); g.lineTo(sx+(r[0]-0.5)*30,sy-h); g.lineTo(sx+w,sy); g.closePath(); g.fill(); } }
  for(i=0;i<12;i++){ var rr=o.r2[i+10], vx=(rr[0]-0.5)*1500, vy=-700-rr[1]*700, px=x+vx*age, py=gy-20+vy*age+2300*age*age; if(py>gy+16) continue; var sz=16+26*rr[2]; g.save(); g.translate(px,py); g.rotate(age*(8+10*rr[0])*(i%2?1:-1)); g.fillStyle=C([120,78,40],0.95); g.beginPath(); g.moveTo(-sz,-sz*0.4); g.lineTo(-sz*0.2,-sz); g.lineTo(sz,-sz*0.3); g.lineTo(sz*0.6,sz*0.8); g.lineTo(-sz*0.7,sz*0.7); g.closePath(); g.fill(); g.fillStyle=C([215,160,90],0.9); g.beginPath(); g.moveTo(-sz*0.2,-sz); g.lineTo(sz,-sz*0.3); g.lineTo(sz*0.1,-sz*0.1); g.closePath(); g.fill(); g.restore(); }
  g.restore(); },
 // S3: pull storm on the ground after the landing
 quakeA:function(g,o,age,k,layer){ var fw=o.fw, x=o.X+fw*(o.dx!=null?o.dx:90), gy=o.gy, i; g.save();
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
 // light sword pointing DOWN, tip at (0,0), L = total length
 // S2: giant sword of light falls from the sky and plants in the ground
 skySword:function(g,o,age,k,layer){ if(SWM_OFF) return skySwordOld(g,o,age,k,layer); var fw=o.fw, x=o.X+fw*(o.dx||240), gy=o.gy, L=o.L||900, tf=0.09, d=cl(age/tf), y=gy+(o.L||900)*0.24-(1-d*d)*1500, hit=age-tf, al=cl((o.life-age)/0.3), i;
  g.save();
  if(layer==='back'){ dim(g,0.4*cl(age/0.05)*al); if(hit>0){ ART(g,'crack_a',x,gy+8,2.3*(0.7+0.3*eo(hit*8)),al); ART(g,'crack_b',x+40,gy+8,3.4*eo(hit*5),0.8*al); g.fillStyle=C(DEEP,0.5*al); g.beginPath(); g.ellipse(x,gy+6,420*eo(hit*5),120*eo(hit*5),0,0,TAU); g.fill(); for(i=0;i<3;i++){ var q=cl((hit-i*0.09)/0.5); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?PINK:CY,0.9*(1-q)); g.lineWidth=34*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,(160+760*eo(q)),(160+760*eo(q))*0.3,0,0,TAU); g.stroke(); } }
   var lg=g.createLinearGradient(0,gy,0,gy-1500); lg.addColorStop(0,C(CY,0.5*al)); lg.addColorStop(1,C(CY,0)); g.fillStyle=lg; g.fillRect(x-110,gy-1500,220,1500); g.restore(); return; }
  if(hit>0&&hit<0.06){ g.fillStyle=C(WH,0.4*(1-hit/0.06)); g.fillRect(-6000,-6000,12000,12000); }
  var sh=hit>0&&hit<0.2?Math.sin(hit*120)*8*(1-hit/0.2):0, mS=L/718, sq=hit>0&&hit<0.12?1-0.1*Math.sin(hit/0.12*Math.PI):1;
  if(hit<0.02){ var sg=g.createLinearGradient(0,y-L,0,y-L-900); sg.addColorStop(0,C(WH,0.8)); sg.addColorStop(0.3,C(CY,0.6)); sg.addColorStop(1,C(CY,0)); g.fillStyle=sg; g.beginPath(); g.moveTo(x-70,y-L*0.8); g.lineTo(x,y-L-900); g.lineTo(x+70,y-L*0.8); g.closePath(); g.fill(); }
  glow(g,x+sh,y-L*0.5,L*0.6,CY,0.4*al);
  g.save(); g.beginPath(); g.rect(x-9000,gy-9000,18000,9000+6); g.clip(); ART(g,'fall_finisher',x+sh,y-L*sq+(hit>0?L*(1-sq):0),mS,al,0,1,sq); g.restore();
  if(hit>0&&hit<0.25){ glow(g,x,gy-L*0.35,L*0.5*(1-hit/0.25),WH,0.55*(1-hit/0.25)); }
  if(hit>0){ var mu=eo(hit/0.08), m1=cl(hit/0.05), m2=cl((hit-0.03)/0.07), m3=cl((hit-0.07)/0.08), bo=1+0.22*Math.sin(Math.min(1,hit/0.22)*Math.PI)*(1-cl(hit/0.3)*0.4), MW=1.5;
   g.fillStyle='rgba(60,36,20,'+(0.5*al).toFixed(3)+')'; g.beginPath(); g.ellipse(x,gy+12,300*mu,56*mu,0,0,TAU); g.fill();
   SWG(g,'mound_d',x,gy+26,MW*(0.6+0.5*m1),al*(1-m2),0,1,1); SWG(g,'mound_b',x,gy+28,MW*(0.8+0.2*m2),al*m2*(1-m3),0,1,0.7+0.3*m2); SWG(g,'mound_a',x,gy+30,MW,al*m3,0,1,bo);
   SWG(g,'mound_c',x-fw*330,gy+34,0.9,al*cl((hit-0.05)/0.08),0,-1,0.6+0.4*eo(cl((hit-0.05)/0.1))); SWG(g,'mound_c',x+fw*340,gy+20,0.75,al*cl((hit-0.08)/0.08),0,1,0.6+0.4*eo(cl((hit-0.08)/0.1)));
   for(i=0;i<7;i++){ var rr=o.r2[i+12], td=hit-rr[2]*0.04; if(td<0||td>0.5) continue; var px=x+(rr[0]-0.5)*700*td/0.5*1.6, py=gy-10-(520+500*rr[1])*td+2300*td*td; if(py>gy+20) continue; var rs=10+16*rr[2]; g.save(); g.translate(px,py); g.rotate(td*14*(i%2?1:-1)); g.fillStyle='rgba(92,58,32,'+al.toFixed(3)+')'; g.beginPath(); g.moveTo(-rs,rs*0.5); g.lineTo(-rs*0.4,-rs*0.8); g.lineTo(rs*0.7,-rs*0.6); g.lineTo(rs,rs*0.6); g.closePath(); g.fill(); g.fillStyle='rgba(190,138,84,'+al.toFixed(3)+')'; g.beginPath(); g.moveTo(-rs*0.6,rs*0.2); g.lineTo(-rs*0.3,-rs*0.6); g.lineTo(rs*0.4,-rs*0.45); g.closePath(); g.fill(); g.restore(); } }
  if(hit>0){ for(i=0;i<12;i++){ var r=o.r2[i], a=i/12*TAU, t=hit-r[0]*0.05; if(t<0) continue; if(t<0.66) fireSpike(g,i,x+Math.cos(a)*330*(0.85+0.3*r[2]),gy+Math.sin(a)*100,(240+330*r[1]),t,Math.cos(a)>0?1:-1,r[2]*20); }
   for(i=0;i<20;i++){ var r2=o.r2[i], q2=cl((hit-r2[2]*0.1)/0.5); if(q2<=0) continue; glow(g,x+(r2[0]-0.5)*900*eo(q2),gy-60-(200+420*r2[1])*eo(q2)+260*q2*q2,(8+10*r2[2])*(1-q2),i%2?PINK:CY,0.9*(1-q2)); } }
  g.restore(); },
 // S3: light swords erupt from the ground in 3 widening rings around the hero
 bladeRing:function(g,o,age,k,layer){ var x=o.X+o.fw*(o.dx||0), gy=o.gy, RR=[330,520,720,920], NN=[8,11,14,17], i, j; g.save();
  for(j=0;j<4;j++){ var t=age-0.03-j*0.06; if(t<0) continue; var up=eo(t/0.07), fa=cl(1-(t-0.3)/0.3); if(fa<=0) continue;
   for(i=0;i<NN[j];i++){ var a=i/NN[j]*TAU+j*0.4, sy0=Math.sin(a); if((sy0<0)!==(layer==='back')) continue; var bx=x+Math.cos(a)*RR[j], by=gy+sy0*RR[j]*0.3, h=(300+70*j)*up, w=26+6*j, lean=Math.cos(a)*0.22;
    glow(g,bx,by,90*fa,CY,0.5*fa);
    g.fillStyle=C(VIO,0.9*fa); g.beginPath(); g.moveTo(bx-w,by); g.lineTo(bx-w+lean*h,by-h*0.82); g.lineTo(bx+lean*h*1.15,by-h); g.lineTo(bx+w+lean*h,by-h*0.82); g.lineTo(bx+w,by); g.closePath(); g.fill();
    g.fillStyle=C(WH,0.95*fa); g.beginPath(); g.moveTo(bx-w*0.5,by); g.lineTo(bx-w*0.5+lean*h,by-h*0.8); g.lineTo(bx+lean*h*1.13,by-h*0.96); g.lineTo(bx+w*0.5+lean*h,by-h*0.8); g.lineTo(bx+w*0.5,by); g.closePath(); g.fill();
    g.fillStyle=C(PINK,0.9*fa); g.fillRect(bx-w*1.5,by-10,w*3,10); }
   if(layer==='back'){ var q=cl(t/0.4); g.strokeStyle=C(j%2?PINK:CY,0.8*(1-q)); g.lineWidth=18*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,RR[j]*(0.9+0.25*q),RR[j]*(0.9+0.25*q)*0.3,0,0,TAU); g.stroke(); } }
  g.restore(); },
 // S3: steel dome (defence buff): light pillar, hex-plated dome with a running light, 3 repel rings, gold motes
 steelDome:function(g,o,age,k,layer){ var x=o.X+o.fw*(o.dx||0), gy=o.gy, R=(o.R||380)*eo(age/0.14), H=R*0.95, al=cl(age/0.05)*cl((o.life-age)/0.4), i;
  function dome(){ g.beginPath(); g.moveTo(x-R,gy); g.bezierCurveTo(x-R,gy-H*1.32,x+R,gy-H*1.32,x+R,gy); g.closePath(); }
  g.save();
  if(layer==='back'){ dim(g,0.3*cl(age/0.05)*cl((0.7-age)/0.3));
   var RT=o.rt||[0.03,0.18,0.33], R0=o.R||380; for(i=0;i<RT.length;i++){ var q=cl((age-RT[i])/0.5); if(q<=0||q>=1) continue; g.strokeStyle=C(i%2?PINK:CY,0.9*(1-q)); g.lineWidth=30*(1-q)+2; g.beginPath(); g.ellipse(x,gy+6,(R0*0.4+R0*1.6*eo(q)),(R0*0.4+R0*1.6*eo(q))*0.3,0,0,TAU); g.stroke(); }
   g.fillStyle=C(DEEP,0.35*al); g.beginPath(); g.ellipse(x,gy+6,R*1.05,R*0.3,0,0,TAU); g.fill();
   g.setLineDash([46,20]); g.lineDashOffset=-age*260; g.strokeStyle=C(PINK,0.85*al); g.lineWidth=7; g.beginPath(); g.ellipse(x,gy+6,R*1.02,R*0.29,0,0,TAU); g.stroke(); g.setLineDash([]);
   if(age<0.4){ var qp=age/0.4, w=120*(1-qp); var lg=g.createLinearGradient(0,gy,0,gy-900); lg.addColorStop(0,C(WH,0.9*(1-qp))); lg.addColorStop(0.5,C(CY,0.5*(1-qp))); lg.addColorStop(1,C(CY,0)); g.fillStyle=lg; g.fillRect(x-w/2,gy-900,w,900); }
   var gr=g.createLinearGradient(0,gy-H,0,gy); gr.addColorStop(0,C(CY,0.34*al)); gr.addColorStop(1,C(VIO,0.12*al)); g.fillStyle=gr; dome(); g.fill(); g.restore(); return; }
  g.save(); dome(); g.clip(); var hs=74, br=0.5+0.5*Math.sin(age*7);
  g.strokeStyle=C(CY,(0.3+0.15*br)*al); g.lineWidth=3; for(var row=0;row<8;row++){ for(var col=-6;col<=6;col++){ var hx=x+col*hs*1.5+(row%2?hs*0.75:0), hy=gy-row*hs*0.86-20; g.beginPath(); for(i=0;i<6;i++){ var a=i*TAU/6; if(i) g.lineTo(hx+Math.cos(a)*hs*0.48,hy+Math.sin(a)*hs*0.48); else g.moveTo(hx+Math.cos(a)*hs*0.48,hy+Math.sin(a)*hs*0.48); } g.closePath(); g.stroke(); } }
  var sx=x-R*1.4+((age*1.3)%1)*R*2.8, sg=g.createLinearGradient(sx-140,0,sx+140,0); sg.addColorStop(0,C(WH,0)); sg.addColorStop(0.5,C(WH,0.5*al)); sg.addColorStop(1,C(WH,0)); g.fillStyle=sg; g.save(); g.transform(1,0,-0.5,1,0,0); g.fillRect(sx-140+gy*0.5-600,gy-900,280,900); g.restore();
  for(i=0;i<(o.rt||[1,2,3]).length;i++){ var qh=cl((age-(o.rt||[0.03,0.18,0.33])[i])/0.22); if(qh<=0||qh>=1) continue; g.fillStyle=C(WH,0.22*(1-qh)); g.fillRect(x-R,gy-H*1.1,R*2,H*1.1); }
  g.restore();
  g.strokeStyle=C(WH,0.9*al); g.lineWidth=7; dome(); g.stroke(); g.strokeStyle=C(VIO,0.5*al); g.lineWidth=18; g.beginPath(); g.moveTo(x-R,gy); g.bezierCurveTo(x-R,gy-H*1.32,x+R,gy-H*1.32,x+R,gy); g.stroke();
  for(i=0;i<22;i++){ var r=o.r2[i], h=((age*0.8+r[0])%1); glow(g,x+(r[1]-0.5)*R*1.9,gy-10-h*H*1.05,(6+8*r[2])*(1-h*0.6),i%2?PINK:CY,0.85*al*(1-h)); }
  g.restore(); },
 // stun marks: gold stars circling over the stunned spots
 stunStars:function(g,o,age,k,layer){ if(layer!=='front') return; var fw=o.fw, n=o.n||1, gap=o.gap||0, al=cl(age/0.06)*cl((o.life-age)/0.25), i, j; g.save();
  for(i=0;i<n;i++){ var p0=MP(o,o.X+fw*((o.dx||200)+i*gap),o.gy-(o.h||330)), x=p0[0], y=p0[1], t=age-i*0.04; if(t<0) continue; if(t<0.2){ var q=t/0.2; glow(g,x,y+90,170*(1-q*0.4),PINK,0.9*(1-q)); }
   g.strokeStyle=C(GOLD,0.5*al); g.lineWidth=5; g.beginPath(); g.ellipse(x,y,150,42,0,0,TAU); g.stroke();
   for(j=0;j<3;j++){ var a=t*9*(i%2?-1:1)+j*TAU/3, sx=x+Math.cos(a)*150, sy=y+Math.sin(a)*42, s=(62+12*Math.sin(t*20+j))*(0.7+0.3*Math.sin(a)); g.save(); g.translate(sx,sy); g.rotate(t*6+j); g.fillStyle=C(GOLD,al); g.strokeStyle=C([120,70,0],0.9*al); g.lineWidth=7; g.beginPath(); for(var p=0;p<10;p++){ var rr=p%2?s*0.45:s, pa=p*TAU/10-Math.PI/2; if(p) g.lineTo(Math.cos(pa)*rr,Math.sin(pa)*rr); else g.moveTo(Math.cos(pa)*rr,Math.sin(pa)*rr); } g.closePath(); g.fill(); g.stroke(); g.fillStyle=C(WH,0.9*al); g.beginPath(); g.arc(0,0,s*0.22,0,TAU); g.fill(); g.restore(); } }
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
var SFA_ON=!/[?&]swordfireart=off\b/.test(String(location.search)); D.slamBigOld=D.slamBig; D.quakeOld=D.quake; if(SFA_ON){ D.slamBig=D.slamBigA; D.quake=D.quakeA; } window.SWORDFIRE={ver:'swordfire-r301',on:SFA_ON};
window.SKFX={
 clear:function(){ L.length=0; SH.length=0; },
 shake:function(T){ var x=0,y=0; for(var i=0;i<SH.length;i++){ var a=T-SH[i][0]; if(a<0||a>0.32) continue; var m=SH[i][1]*(1-a/0.32); x+=Math.sin(a*95)*m; y+=Math.cos(a*120)*m*0.7; } return [x,y]; },
 spawn:function(type,T,o){ if(!D[type]) return; ANG(o); var r=rng(Math.floor(T*1000)+type.length*7919); o.type=type; o.t0=T; o.life=LIFE[type]; o.r2=[]; for(var i=0;i<26;i++) o.r2.push([r(),r(),r()]);
  if(type==='slamBig'){ o.ck=[]; for(i=0;i<10;i++){ var pts=[[0,0]], ang=i/10*TAU+(r()-0.5)*0.5, x=0, y=0; for(var j=0;j<6;j++){ var a=ang+(r()-0.5)*0.9; x+=Math.cos(a)*(40+r()*30); y+=Math.sin(a)*(40+r()*30)*0.32; pts.push([x,y]); } o.ck.push(pts); }
   o.sp=[]; for(i=0;i<9;i++){ var sa=i/9*TAU+r()*0.4, rr=120+r()*150; o.sp.push({x:Math.cos(sa)*rr,y:Math.sin(sa)*rr*0.3,h:240+r()*260,w:16+r()*16,d:0.02+r()*0.1,lean:(r()-0.5)*2}); }
   o.ch=[]; for(i=0;i<18;i++) o.ch.push({vx:(r()-0.5)*900,vy:-420-r()*520,sz:5+r()*7}); }
  if(SHAKE[type]) SH.push([T,SHAKE[type]]); if(SH.length>12) SH.shift();
  L.push(o); },
 draw:function(g,T,layer){ for(var i=L.length-1;i>=0;i--){ var o=L[i], age=T-o.t0; if(age<0||age>o.life){ if(layer==='front') L.splice(i,1); continue; } g.save(); var sc=SCALE[o.type]; if(sc){ var ox=o.type==='tornado'?o.X+o.fw*o.vx*Math.min(age,0.86):o.X; if(o.th){ var mo=MP(o,ox,o.gy); g.translate((mo[0]-ox)*(1-sc),(mo[1]-o.gy)*(1-sc)); } g.translate(ox,o.gy); g.scale(sc,sc); g.translate(-ox,-o.gy); } var md=o.th&&MODE[o.type]?MODE[o.type](o,age):null; if(md){ if(md[0]==='up') UPR(g,o,o.X+o.fw*md[1],o.gy); else DIR(g,o,o.X+o.fw*md[1],o.gy-md[2]); } D[o.type](g,o,age,age/o.life,layer); if(md) g.restore(); g.restore(); } }
};
})();


