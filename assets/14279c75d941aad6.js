
/* r4b (6 Dec 2026, DeaRz 09:54 UTC): rain arrows stuck in the ground were drawn upside down; now tip down, feathers up. Drawing only. */
/* bow324 (cloud Code, 5 Dec 2026). NEW BOW basic 3-hit combo + bow skills 1-5 = Motion's bow_combo_skills_r1 (demo v3),
   DeaRz passed 5 Dec 13:34 UTC "ok ผ่าน" (Motion thread). Handoff motion/bow_combo_skills_r1/HANDOFF_CODE_bow_combo_r1.md.
   Inside: Motion's bwdata.js (poses, times, events), helpers.js + helpers2.js + bwdraw.js drawFx (code-drawn ranger wind FX), unchanged
   except the sky-shot flash height (screen top -> 440 demo px above the feet). The game engine below is Code's.
   * BASIC (B1 quick shot, B2 hop + double shot, B3 jump backflip + 3 dive arrows on the ONE nearest monster, blast R30, no splash):
     played by the existing BOW3 engine (same input, ASPD timing, chain reset, 8-direction aim); the clips replace bow_c1..3.
     Damage per chain on one target unchanged: 0.50 / 0.45 split into 2 arrows / 1.40 split into 3 dives (x BOW3 CAL). No knockback.
   * SKILLS (same slots, keys, unlock, skill level, MP and cooldown as now = BSK): when BSK starts ยิงทะลวง / ห่าธนู / กระโดดถอยยิง /
     ยิงพัด (triple shot slot) / ศรตะเกียงวิญญาณ, this module takes the cast over at once (BSK's own shot is dropped) and plays Motion's skill.
     HIT RULE: damage only when the arrow / blast / rain / beam reaches the monster (projectiles stepped every frame, walls stop them).
     Geometry = Motion's demo px x (hero scale / 0.1485). Damage per hit from BSK.cfg at the skill's level (Code's split, Balance not asked):
       S1 (r2, Balance bow_resplit_r1) heavy 0.6 mul + 2 follow-ups 0.2 mul, all pierce up to cfg.pierce monsters, knockback 60 on the heavy;
       S2 cfg.waves waves x cfg.mul in Motion's rune circle R250 on the densest group in cast range; S3 3 dive blasts R90 x mul/3, knockback 120;
       S4 (r2) 2 fans x 5 arrows, triple-shot table total of the skill level / 5 per arrow (Lv4 160%), max 5 arrows per monster per cast; S5 cfg.ticks beam ticks x cfg.mul, last tick knockback 70.
     Bosses are never pushed. Skills chain (a new skill starts at once; arrows already flying keep going). Basic attack waits while a skill plays.
   r3 (6 Dec 2026, DeaRz 02:10 UTC "สกิลธนู 2 และ 3 แก้ไขให้วางได้ทุกทิศ ตอนนี้วางได้แค่ 2-3"): S2 (rain) is centred on the aimed point in every direction (it used to jump to the
     densest monster anywhere in range); S3 (leap) landing blasts and target search follow the aim angle (they used to go only left / right, 150 / 220 / 290 px ahead).
   Off: ?bow324=off (all), ?bow324basic=off (old basic), ?bow324sk=off (old skills). Debug: window.BOW324. DeaRz typed go 5 Dec 16:41 UTC "ขึ้นทั้งหมด" (build v3l21l). */
(function(){
if(/[?&]bow324=off\b/.test(String(location.search))){ window.BOW324={ver:'bow324-r1',on:false}; return; }
var cx=null, TL={fx:[],imp:[]}, HX=0, HY=0, SC=0.1485, GZ=2, U=null;
function rnd(s){ var x=Math.sin(s*127.1+311.7)*43758.5453; return x-Math.floor(x); }
U=window.PUPPET;
var COL={core:'255,255,255',jade:'150,245,205',sky:'110,205,255',gold:'255,214,120',deep:'12,112,112',mint:'205,255,235'};
function A(a){ return Math.max(0,Math.min(1,a)); }
function eo(x){ x=A(x); return 1-(1-x)*(1-x)*(1-x); }
function glow(x,y,r,col,a){ if(r<=0||a<=0) return; var g=cx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba('+col+','+A(a)+')'); g.addColorStop(1,'rgba('+col+',0)'); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r,0,6.2832); cx.fill(); }
function ring(x,y,rx,ry,col,a,w){ cx.strokeStyle='rgba('+col+','+A(a)+')'; cx.lineWidth=w; cx.beginPath(); cx.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,6.2832); cx.stroke(); }
// tapered streak along a horizontal line: thin at the tail, full width near the head, rounded head
function streak(x0,x1,y,w,col,a,wob,ph){ if(a<=0||x1-x0<1) return; var n=10, top=[], bot=[];
  for(var i=0;i<=n;i++){ var u=i/n, x=x0+(x1-x0)*u, k=Math.pow(u,0.8)*(u>0.9?1-(u-0.9)*6:1), yy=y+(wob?Math.sin(u*7+ph)*wob*(1-u):0); top.push([x,yy-w*k/2]); bot.push([x,yy+w*k/2]); }
  var gc=cx.globalCompositeOperation; if(col===COL.deep) cx.globalCompositeOperation='source-over';
  cx.fillStyle='rgba('+col+','+A(a)+')'; cx.beginPath(); cx.moveTo(top[0][0],top[0][1]); for(i=1;i<=n;i++) cx.lineTo(top[i][0],top[i][1]); for(i=n;i>=0;i--) cx.lineTo(bot[i][0],bot[i][1]); cx.closePath(); cx.fill(); cx.globalCompositeOperation=gc; }
// tapered crescent band on an ellipse (angles in radians), width max in the middle
function crescent(x,y,rx,ry,a0,a1,w,col,a){ if(a<=0||w<=0) return; var n=16, o=[], q=[];
  for(var i=0;i<=n;i++){ var u=i/n, an=a0+(a1-a0)*u, k=Math.sin(Math.PI*u), ww=w*k; o.push([x+Math.cos(an)*(rx+ww/2),y+Math.sin(an)*(ry+ww/2)]); q.push([x+Math.cos(an)*(rx-ww/2),y+Math.sin(an)*(ry-ww/2)]); }
  var gc=cx.globalCompositeOperation; if(col===COL.deep) cx.globalCompositeOperation='source-over';
  cx.fillStyle='rgba('+col+','+A(a)+')'; cx.beginPath(); cx.moveTo(o[0][0],o[0][1]); for(i=1;i<=n;i++) cx.lineTo(o[i][0],o[i][1]); for(i=n;i>=0;i--) cx.lineTo(q[i][0],q[i][1]); cx.closePath(); cx.fill(); cx.globalCompositeOperation=gc; }
// curved wind wisp (quadratic), tapers by drawing 2 passes
function wisp(x,y,dx,dy,bend,w,col,a){ if(a<=0) return; var mx=x+dx/2-dy*bend, my=y+dy/2+dx*bend; cx.lineCap='round';
  cx.strokeStyle='rgba('+col+','+A(a*0.5)+')'; cx.lineWidth=w; cx.beginPath(); cx.moveTo(x,y); cx.quadraticCurveTo(mx,my,x+dx,y+dy); cx.stroke();
  cx.strokeStyle='rgba('+col+','+A(a)+')'; cx.lineWidth=Math.max(0.6,w*0.45); cx.beginPath(); cx.moveTo(x+dx*0.25,y+dy*0.25); cx.quadraticCurveTo(mx,my,x+dx,y+dy); cx.stroke(); }
var RUNE_IMG=new Image(), RUNE_OK=false, RUNE_TINT={}; RUNE_IMG.onload=function(){ RUNE_OK=true; }; RUNE_IMG.src='assets/13beb52e855b0113.png';
function runeTint(col){ if(RUNE_TINT[col]) return RUNE_TINT[col]; if(!RUNE_OK) return null; var c=document.createElement('canvas'); c.width=768; c.height=64; var g=c.getContext('2d'); g.drawImage(RUNE_IMG,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='rgb('+col+')'; g.fillRect(0,0,768,64); return RUNE_TINT[col]=c; }
function runeCircle(x,y,R,rot,al,grow){ if(al<=0) return; var ry=0.3, im=runeTint(COL.jade), imw=runeTint(COL.mint);
  // rims: outer double ring + inner ring (deep underlay keeps it readable on sand)
  crescent(x,y,R,R*ry,0,6.2832,5,COL.deep,al*0.45); ring(x,y,R,R*ry,COL.jade,al*0.9,2.2); ring(x,y,R*0.86,R*0.86*ry,COL.sky,al*0.6,1.2); ring(x,y,R*0.52,R*0.52*ry,COL.jade,al*0.7,1.6);
  // glyph rim between the two outer rings, turning
  var n=16, gs=R*0.17; if(im){ for(var i=0;i<n;i++){ var a=rot+i/n*6.2832, k=A(grow*n-i); if(k<=0) continue; var gx=x+Math.cos(a)*R*0.93, gy=y+Math.sin(a)*R*0.93*ry;
      cx.save(); cx.globalAlpha=al*k*(0.65+0.35*Math.sin(a*3+rot*5)); cx.translate(gx,gy); cx.scale(1,ry*1.6); cx.drawImage(i%4?im:imw,(i%12)*64,0,64,64,-gs/2,-gs/2,gs,gs); cx.restore(); } }
  // inner star (two rotated squares) turning the other way
  for(var s=0;s<2;s++){ cx.strokeStyle='rgba('+COL.mint+','+A(al*0.7)+')'; cx.lineWidth=1.4; cx.beginPath(); for(var j=0;j<=4;j++){ var b=-rot*1.3+s*0.785+j*1.5708; var px=x+Math.cos(b)*R*0.84, py=y+Math.sin(b)*R*0.84*ry; if(j) cx.lineTo(px,py); else cx.moveTo(px,py); } cx.stroke(); } }
function flare(x,y,r,al,rot){ if(al<=0) return; cx.lineCap='round'; [[0,1,COL.core],[1.5708,0.55,COL.sky],[0.785,0.35,COL.mint],[-0.785,0.35,COL.mint]].forEach(function(f){ var a=f[0]+(rot||0), L=r*f[1];
    cx.strokeStyle='rgba('+f[2]+','+A(al*0.45)+')'; cx.lineWidth=Math.max(1,r*0.08); cx.beginPath(); cx.moveTo(x-Math.cos(a)*L,y-Math.sin(a)*L); cx.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L); cx.stroke();
    cx.strokeStyle='rgba(255,255,255,'+A(al)+')'; cx.lineWidth=Math.max(0.6,r*0.025); cx.beginPath(); cx.moveTo(x-Math.cos(a)*L*0.8,y-Math.sin(a)*L*0.8); cx.lineTo(x+Math.cos(a)*L*0.8,y+Math.sin(a)*L*0.8); cx.stroke(); }); }
function feather(x,y,s,a,col,al){ if(al<=0) return; cx.save(); cx.translate(x,y); cx.rotate(a); cx.fillStyle='rgba('+col+','+A(al)+')'; cx.beginPath(); cx.moveTo(-s,0); cx.quadraticCurveTo(0,-s*0.45,s,0); cx.quadraticCurveTo(0,s*0.45,-s,0); cx.fill();
  cx.strokeStyle='rgba(255,255,255,'+A(al*0.8)+')'; cx.lineWidth=0.8; cx.beginPath(); cx.moveTo(-s,0); cx.lineTo(s,0); cx.stroke(); cx.restore(); }
function ghostArrow(x,y,len,al){ var im=U.imgs.w_arrow; if(!im||!im.complete||al<=0) return; cx.save(); cx.globalAlpha=al; cx.globalCompositeOperation='lighter'; var s=len/im.width; cx.translate(x,y); cx.scale(-s,s); cx.drawImage(im,0,-40); cx.restore(); }

function drawImpacts(t){ TL.imp.forEach(function(o,i){ var dt=t-o.t, H=o.heavy, D=H?0.5:0.32; if(dt<0||dt>D) return; var k=dt/D, e=eo(k), al=(1-k)*(1-k)*A(dt/0.02), x=o.x, y=o.y;
  cx.save(); cx.globalCompositeOperation='lighter';
  var st=H?0.5:1; /* heavy hits come 3 in a row on the same target: keep each one lighter so they do not stack into a white blob */
  glow(x,y,(H?26:18)*(0.6+0.6*e),COL.core,al*0.5*st); glow(x,y,(H?80:38)*(0.5+e),COL.jade,al*0.35*st);
  flare(x,y,(H?70:34)*(0.6+0.6*e)*(1-0.4*k),al*(H?0.6:1),0); if(H) flare(x,y,46*(0.6+0.6*e),al*0.4,0.393);
  for(var rr=0;rr<(H?2:1);rr++){ var kr=A((dt-rr*0.06)/(D*0.8)); if(kr<=0) continue; var R=(H?12:7)+(H?62:30)*Math.sqrt(kr), ar=(1-kr)*(1-kr);
    crescent(x,y,R+1,R+1,0,6.2832,(H?11:6)*(1-kr)+1.5,COL.deep,ar*0.4); crescent(x,y,R,R,0,3.1416,(H?8:4.5)*(1-kr)+1,COL.jade,ar*0.95); crescent(x,y,R,R,3.1416,6.2832,(H?8:4.5)*(1-kr)+1,COL.sky,ar*0.8); }
  for(var j=0;j<(H?12:7);j++){ var a=j/(H?12:7)*6.2832+rnd(i*7+j)*0.5, sp=(H?80:40), r0=(H?10:5)+e*sp, r1=r0+(H?22:11)*(1-k), gy=40*k*k;
    cx.strokeStyle='rgba('+COL.gold+','+A(al)+')'; cx.lineWidth=(H?2.8:1.8)*(1-0.5*k); cx.beginPath(); cx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0+gy*0.6); cx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1+gy); cx.stroke(); }
  // feather shards: burst out, spin, drift down
  for(var f=0;f<(H?7:4);f++){ var fa=rnd(i*13+f)*6.2832, fs=(H?70:40)*(0.5+rnd(i+f*3)), fx=x+Math.cos(fa)*fs*e, fy=y+Math.sin(fa)*fs*e*0.7+50*k*k; feather(fx,fy,(H?7:5)*(1-0.3*k),fa+t*12*(f%2?1:-1),f%2?COL.mint:COL.jade,al*0.9); }
  for(var q=0;q<2;q++){ var rr2=(H?24:13)+(H?24:11)*e, a0=t*8*(q?-1:1)+q*3.14; crescent(x,y,rr2,rr2*0.75,a0,a0+2.4,(H?5:2.8)*(1-k),q?COL.mint:COL.jade,al*0.7); }
  if(H){ [1,-1].forEach(function(sg,z){ var kz=A((dt-z*0.04)/0.12); if(kz<=0) return; cx.save(); cx.translate(x,y); cx.rotate(sg*0.78); crescent(0,0,10+38*kz,46*kz+4,-0.9,0.9,8*(1-k)+1,COL.core,al*0.95); crescent(0,0,12+38*kz,48*kz+4,-0.9,0.9,16*(1-k)+1,COL.sky,al*0.4); cx.restore(); });
    // short wind pillar rising from the target's feet
    var gy2=HY+(o.m&&o.m.dy||0), ph=A(dt/0.3), pa=al*(1-ph*0.3); for(var pw=0;pw<3;pw++){ var pr=16+pw*7, top=gy2-(40+70*eo(ph))*(1-pw*0.15); var prev=null;
      for(var u=0;u<=14;u++){ var yy=gy2-(gy2-top)*u/14, an=u*0.9+t*14+pw*2.1, px=x+Math.cos(an)*pr*(1-u/20), py=yy+Math.sin(an)*pr*0.25; if(prev){ cx.strokeStyle='rgba('+(pw%2?COL.sky:COL.mint)+','+A(pa*(Math.cos(an)>0?0.8:0.3)*(1-u/15))+')'; cx.lineWidth=2.6*(1-u/16)+0.5; cx.beginPath(); cx.moveTo(prev[0],prev[1]); cx.lineTo(px,py); cx.stroke(); } prev=[px,py]; } } }
  cx.restore(); }); }

function drawCharge(p,t,tip){ var c=p.charge; if(!c||!tip) return; var x=tip[0], y=tip[1], gin=Math.min(1,c*4), fx=HX-(p.lunge||0)*SC, gy=HY+4;
  cx.save(); cx.globalCompositeOperation='lighter';
  // rune circle at the feet: grows in, glyphs appear one by one, turns
  var R=(46+30*c)*eo(gin); cx.save(); cx.globalCompositeOperation='source-over'; runeCircle(fx,gy,R,t*1.6,0.35*gin,c); cx.restore(); runeCircle(fx,gy,R,t*1.6,0.75*gin,c);
  // wind pillar around the hero: 3 spiral ribbons rising, faster with charge
  for(var pw=0;pw<3;pw++){ var prev=null; for(var u=0;u<=16;u++){ var yy=gy-u*(70+30*c)/16, an=u*0.7+t*(8+10*c)+pw*2.1, pr=(R*0.7)*(1-u/26), px=fx+Math.cos(an)*pr, py=yy+Math.sin(an)*pr*0.28;
      if(prev){ cx.strokeStyle='rgba('+(pw%2?COL.sky:COL.mint)+','+A(gin*(0.25+0.5*c)*(Math.cos(an)>0?1:0.35)*(1-u/17))+')'; cx.lineWidth=2.6*(1-u/18)+0.5; cx.beginPath(); cx.moveTo(prev[0],prev[1]); cx.lineTo(px,py); cx.stroke(); } prev=[px,py]; } }
  // tip: core ball + lens flare + gathering wind
  glow(x,y,(14+30*c)*(1+0.12*Math.sin(t*40)),COL.jade,(0.35+0.5*c)*gin); glow(x,y,(5+7*c)*(1+0.2*Math.sin(t*55+1)),COL.core,0.6*gin); flare(x,y,(20+44*c)*(1+0.08*Math.sin(t*47)),gin*(0.3+0.4*c),t*0.6);
  for(var i=0;i<10;i++){ var ph=((t*1.7+i/10)%1), r=(1-eo(ph))*(80+30*c)+6, a=i*0.628+t*4+ph*2.4, ln=0.55*(1-ph)+0.15;
    var x0=x+Math.cos(a)*r, y0=y+Math.sin(a)*r*0.8, x1=x+Math.cos(a+ln)*Math.max(4,r-16), y1=y+Math.sin(a+ln)*Math.max(4,r-16)*0.8;
    wisp(x0,y0,x1-x0,y1-y0,0.3,2+2*c,i%3?COL.jade:COL.sky,gin*Math.sin(ph*Math.PI)*0.95); }
  for(var m=0;m<8;m++){ var ph2=((t*2.3+m/8)%1), r2=(1-ph2)*60+3, a2=m*0.785-t*5; glow(x+Math.cos(a2)*r2,y+Math.sin(a2)*r2*0.8,2.4+2.4*ph2,COL.mint,gin*Math.sin(ph2*Math.PI)*0.85); }
  var rp=(t*3.4)%1; crescent(x,y,56*(1-rp)+6,56*(1-rp)+6,0,6.2832,3*rp+0.4,COL.jade,gin*rp*0.8);
  cx.restore(); }

// ===== Bow combo r1 drawing: ranger wind look of the passed combo FX (deep teal under-layer, jade, sky, white core, wind wisps, feathers). Code placeholders for Art.
function arrowAt(x,y,ang,len,al){ var im=U.imgs.w_arrow; if(!im||!im.complete||al<=0) return; var s=len/im.width; cx.save(); cx.globalAlpha=al; cx.translate(x,y); cx.rotate(ang); cx.scale(-s,s); cx.drawImage(im,0,-40); cx.restore(); }
// a flying arrow in local frame: trail behind (x<0), head at 0
function flyer(x,y,ang,tl,big,fade,t,seed){ cx.save(); cx.translate(x,y); cx.rotate(ang); cx.globalCompositeOperation='lighter';
  var W=big?1:0.6; streak(-tl*1.05,0,0,40*W,COL.deep,0.35*fade,3*W,t*22); streak(-tl,0,0,24*W,COL.jade,0.6*fade,2*W,t*24); streak(-tl*0.7,0,0,11*W,COL.sky,0.85*fade,0,0); streak(-tl*0.45,4,0,4.5*W,COL.core,fade,0,0);
  for(var w=0;w<2;w++){ var prev=null; for(var u=0;u<=16;u++){ var px=-u*(tl/16), ph=px*0.07-t*32+w*3.14, amp=(12*W)*(1-u/17), py=Math.sin(ph)*amp, fr=Math.cos(ph)>0;
      if(prev){ cx.strokeStyle='rgba('+(w?COL.sky:COL.mint)+','+A((fr?0.9:0.3)*(1-u/17)*fade)+')'; cx.lineWidth=(fr?3.4:2)*W*(1-u/18)+0.5; cx.beginPath(); cx.moveTo(prev[0],prev[1]); cx.lineTo(px,py); cx.stroke(); } prev=[px,py]; } }
  glow(0,0,36*W,COL.jade,0.55*fade); glow(0,0,12*W,COL.core,0.7*fade); flare(3,0,(big?46:26)*(1+0.1*Math.sin(t*50+seed)),0.8*fade,0);
  if(big){ var wv=1+0.18*Math.sin(t*60); crescent(6,0,12*wv,28*wv,-1.15,1.15,9,COL.sky,0.6*fade); crescent(3,0,8,18,-1,1,4,COL.core,0.8*fade);
    for(var d=0;d<3;d++){ var r=(t*9+d/3)%1; crescent(-r*60,0,8+r*10,18+r*26,-1.2,1.2,5*(1-r)+1,d%2?COL.sky:COL.mint,(1-r)*0.8*fade); } } // wind drill rings
  cx.restore(); }
function puff(x,y,r,al){ if(al<=0) return; cx.save(); cx.globalCompositeOperation='source-over'; cx.fillStyle='rgba(205,175,125,'+A(al)+')'; cx.beginPath(); cx.ellipse(x,y,r*1.5,r*0.55,0,0,6.2832); cx.fill(); cx.restore(); }
function blast(x,y,R,dt,big,seed){ var D=big?0.5:0.36, k=dt/D; if(k<0||k>1) return; var e=eo(k), al=(1-k)*(1-k)*A(dt/0.02);
  cx.save(); for(var p=0;p<8;p++){ var a=p/8*6.2832+rnd(seed+p), d=R*0.9*e; puff(x+Math.cos(a)*d,y+Math.sin(a)*d*0.45-8*e,(10+14*k)*(big?1.3:1),0.45*al); }
  cx.globalCompositeOperation='lighter';
  crescent(x,y,R*e+4,(R*e+4)*0.45,0,6.2832,18*(1-k)+2,COL.deep,al*0.4); crescent(x,y,R*e,R*e*0.45,0,3.1416,10*(1-k)+2,COL.sky,al*0.9); crescent(x,y,R*e,R*e*0.45,3.1416,6.2832,10*(1-k)+2,COL.jade,al*0.95);
  glow(x,y-20,R*0.9*(0.5+e),COL.jade,al*0.5); glow(x,y-14,30,COL.core,al*0.7); flare(x,y-16,R*(0.7+0.5*e),al,0.3);
  for(var j=0;j<(big?14:9);j++){ var aa=-Math.PI*(0.1+0.8*rnd(seed*3+j)), r0=10+R*0.6*e, r1=r0+26*(1-k); wisp(x+Math.cos(aa)*r0*0.8,y+Math.sin(aa)*r0*0.6,Math.cos(aa)*r1*0.5,Math.sin(aa)*r1*0.5,0.3*(j%2?1:-1),2.6,j%2?COL.mint:COL.sky,al); }
  for(var f=0;f<(big?8:5);f++){ var fa=rnd(seed+f*5)*6.2832, fs=R*(0.5+rnd(seed+f)), fx=x+Math.cos(fa)*fs*e, fy=y-30+Math.sin(fa)*fs*e*0.5+50*k*k; feather(fx,fy,7*(1-0.3*k),fa+dt*14*(f%2?1:-1),f%2?COL.mint:COL.jade,al*0.9); }
  cx.restore(); }
function drawFx(t,layer){ TL.fx.forEach(function(s){ var dt=t-s.t0; if(dt<0||t>s.end+0.45) return; var after=t>s.end?(t-s.end):0;
  if(s.k==='arrow'){ if(layer!=='front') return; var tt=Math.min(dt,s.end-s.t0), x=s.x0+s.v*tt, fade=1-A(after/(s.heavy?0.3:0.2)); if(fade<=0) return;
    if(s.heavy){ for(var d=0;d<8;d++){ var bx=x-d*36-((t*400)%36), ag=(x-bx)/s.v; if(bx<s.x0) continue; var kd=A(ag/0.35); if(kd<1) puff(bx,HY+2-(6+14*kd)*0.4,6+14*kd,0.35*(1-kd)*fade); } }
    flyer(x,s.y0,0,Math.min(x-s.x0,s.heavy?360:150)*(1-0.5*A(after/0.3)),s.heavy,fade,t,s.seed); if(t<=s.end) arrowAt(x,s.y0,0,s.heavy?80:44,1);
    if(dt<0.3){ var k=dt/(s.heavy?0.4:0.2), al=(1-k)*(1-k); cx.save(); cx.globalCompositeOperation='lighter'; for(var c=0;c<(s.heavy?4:2);c++){ var kc=eo(A((dt-c*0.03)/0.16)); if(kc<=0) continue; crescent(s.x0+(6+c*16)*kc,s.y0,(s.heavy?8:3)+(s.heavy?26+c*14:9+c*6)*kc,(s.heavy?26:9)+(s.heavy?60+c*26:16+c*8)*kc,-1.25,1.25,(s.heavy?9:3.5)*(1-0.4*kc),c%2?COL.sky:COL.jade,(1-kc)*al); } flare(s.x0+4,s.y0,(s.heavy?90:34)*(0.6+0.6*eo(k)),al,0); cx.restore(); } }
  else if(s.k==='fan'){ if(layer!=='front') return; var tt2=Math.min(dt,s.end-s.t0), gx=s.gx+s.dgx*s.v*tt2, gy=s.gy+s.dgy*s.v*tt2/GZ, sy=gy-s.h, ang=Math.atan2(s.dgy/GZ,s.dgx), fade2=1-A(after/0.2); if(fade2<=0) return;
    flyer(gx,sy,ang,Math.min(s.v*tt2,130),false,fade2,t,s.seed); if(t<=s.end) arrowAt(gx,sy,ang,46,1);
    cx.save(); cx.globalCompositeOperation='lighter'; cx.strokeStyle='rgba('+COL.jade+','+A(0.22*fade2)+')'; cx.lineWidth=5; cx.beginPath(); cx.moveTo(s.gx,s.gy); cx.lineTo(gx,gy); cx.stroke(); cx.restore();
    if(!s.stop&&after>0&&after<0.2) puff(gx,gy,10,0.4*(1-after/0.2)); }
  else if(s.k==='dive'){ var u=A(dt/(s.end-s.t0)), x2=s.x0+(s.x1-s.x0)*u, y2=s.y0+(s.y1-s.y0)*u*u, an=Math.atan2(s.y1-s.y0,s.x1-s.x0);
    if(layer==='back'){ if(after>0) blast(s.x1,s.y1+6,s.R,after,!!s.kb,s.seed); if(after>0&&after<1.2){ cx.save(); cx.translate(s.x1,s.y1+2); cx.rotate(an); arrowAt(0,0,0,40,A(1-(after-0.8)/0.4)); cx.restore(); } return; }
    if(t<=s.end){ flyer(x2,y2,an,Math.min(Math.hypot(x2-s.x0,y2-s.y0),190),true,1,t,s.seed); arrowAt(x2,y2,an,56,1); }
    else if(after<0.25){ cx.save(); cx.globalCompositeOperation='lighter'; glow(s.x1,s.y1-10,s.R*1.2*(1-after*2),COL.core,0.7*(1-after/0.25)); cx.restore(); } }
  else if(s.k==='sky'){ if(layer!=='front') return; var u2=A(dt/0.22), y3=s.y0-u2*(s.y0-s.yTop+60); if(t<=s.end){ flyer(s.x0,y3,-Math.PI/2,Math.min(s.y0-y3,240),true,1,t,s.seed); arrowAt(s.x0,y3,-Math.PI/2,56,1); }
    else if(after<0.4){ var k3=after/0.4; cx.save(); cx.globalCompositeOperation='lighter'; glow(s.x0,s.yTop+30,160*(0.5+k3),COL.jade,0.6*(1-k3)); flare(s.x0,s.yTop+30,180*(0.6+k3),1-k3,0.4); cx.restore(); } }
  else if(s.k==='rain'){ var tot=s.end-s.t0, al3=A(dt/0.12)*A((tot-dt+0.3)/0.3), R=s.R;
    if(layer==='back'){ var gr=eo(A(dt/0.25)); cx.save(); cx.globalCompositeOperation='source-over'; runeCircle(s.x,s.y,R*gr,t*1.8,0.3*al3,1); cx.restore(); cx.save(); cx.globalCompositeOperation='lighter'; runeCircle(s.x,s.y,R*gr,t*1.8,0.8*al3,1);
      for(var pw=0;pw<3;pw++){ var prev=null; for(var uu=0;uu<=14;uu++){ var yy=s.y-uu*9, a5=uu*0.7+t*10+pw*2.1, pr=R*0.95*(1-uu/30), px=s.x+Math.cos(a5)*pr, py=yy+Math.sin(a5)*pr*0.3; if(prev){ cx.strokeStyle='rgba('+(pw%2?COL.sky:COL.mint)+','+A(al3*0.6*(Math.cos(a5)>0?1:0.3)*(1-uu/15))+')'; cx.lineWidth=2.4; cx.beginPath(); cx.moveTo(prev[0],prev[1]); cx.lineTo(px,py); cx.stroke(); } prev=[px,py]; } }
      cx.restore();
      for(var w=0;w<s.waves;w++) for(var i=0;i<s.n;i++){ var land=s.t0+0.2+w*s.gap+0.12+i*0.012, ag=t-land; if(ag<0||ag>0.9) continue; var r=rnd(s.seed+w*31+i), q=rnd(s.seed+w*17+i*3), rr=R*Math.sqrt(r)*0.95, aa=q*6.2832, lx=s.x+Math.cos(aa)*rr, ly=s.y+Math.sin(aa)*rr/GZ;
        if(ag<0.2) puff(lx,ly,6+10*ag/0.2,0.4*(1-ag/0.2)); cx.save(); cx.translate(lx,ly); cx.rotate(Math.PI/2-0.25); arrowAt(9,0,0,40,A(1-(ag-0.6)/0.3)*0.95); cx.restore(); }
      return; }
    cx.save(); for(var w2=0;w2<s.waves;w2++) for(var i2=0;i2<s.n;i2++){ var land2=s.t0+0.2+w2*s.gap+0.12+i2*0.012, fl=t-(land2-0.14); if(fl<0||fl>0.14+0.12) continue; var r2=rnd(s.seed+w2*31+i2), q2=rnd(s.seed+w2*17+i2*3), rr2=R*Math.sqrt(r2)*0.95, aa2=q2*6.2832, lx2=s.x+Math.cos(aa2)*rr2, ly2=s.y+Math.sin(aa2)*rr2/GZ, an2=Math.PI/2-0.25;
      if(fl<=0.14){ var u4=fl/0.14, hx2=lx2-Math.cos(an2)*(1-u4)*420, hy2=ly2-Math.sin(an2)*(1-u4)*420; flyer(hx2,hy2,an2,90,false,1,t,i2); arrowAt(hx2,hy2,an2,40,1); }
      else { var k4=(fl-0.14)/0.12; cx.globalCompositeOperation='lighter'; flare(lx2,ly2-6,30*(1-k4)+6,(1-k4),0.4); cx.globalCompositeOperation='source-over'; } }
    cx.restore(); }
  else if(s.k==='beam'){ if(layer!=='front') return; var dur=s.ticks*s.gap, gin=eo(A(dt/0.06)), fo=A((s.end-t)/0.2), al4=gin*fo; if(al4<=0) return; var x0=s.x0, y=s.y0, x1=x0+s.len*gin, pul=0.85+0.15*Math.sin(t*70);
    cx.save(); for(var d2=0;d2<12;d2++){ var bx2=x0+d2*52+((t*500)%52); if(bx2<x1) puff(bx2,HY+2,8+6*rnd(d2+Math.floor(t*20)),0.22*al4); }
    cx.globalCompositeOperation='lighter';
    streak(x0,x1,y,110*pul,COL.deep,0.4*al4,6,t*20); streak(x0,x1,y,74*pul,COL.jade,0.6*al4,5,t*26); streak(x0,x1,y,40*pul,COL.sky,0.85*al4,0,0); streak(x0,x1+10,y,16*pul,COL.core,al4,0,0);
    for(var w3=0;w3<4;w3++){ var prev3=null; for(var u5=0;u5<=40;u5++){ var px3=x0+(x1-x0)*u5/40, ph3=px3*0.05-t*30+w3*1.57, py3=y+Math.sin(ph3)*(46+8*(w3%2)), fr3=Math.cos(ph3)>0; if(prev3){ cx.strokeStyle='rgba('+(w3%2?COL.sky:COL.mint)+','+A((fr3?0.9:0.25)*al4)+')'; cx.lineWidth=fr3?4.5:2.4; cx.beginPath(); cx.moveTo(prev3[0],prev3[1]); cx.lineTo(px3,py3); cx.stroke(); } prev3=[px3,py3]; } }
    for(var rg=0;rg<5;rg++){ var rr3=(t*2.6+rg/5)%1, rx=x0+(x1-x0)*rr3; crescent(rx,y,16,60,-1.3,1.3,8*(1-rr3)+2,rg%2?COL.sky:COL.mint,0.8*al4*(1-rr3*0.5)); }
    glow(x0,y,120*pul,COL.jade,0.6*al4); flare(x0+6,y,150*pul,al4,t*0.5); glow(x1,y,90,COL.sky,0.6*al4); flare(x1,y,90*pul,0.8*al4,-t);
    // lantern spirit flame riding at the muzzle
    for(var lf=0;lf<6;lf++){ var lu=(t*3+lf/6)%1; glow(x0+10+lu*40,y-lu*50+Math.sin(t*20+lf)*8,22*(1-lu)+6,COL.gold,0.7*(1-lu)*al4); }
    cx.restore(); }
  }); }
// ===== Bow (ธนู) combo redesign r1 (Motion, 5 Dec 2026; DeaRz 12:17 UTC "ออกแบบคอมโบนักธนู มันๆหน่อย ทั้ง Basic โจมตี 3 Hit และ สกิล 1-5") =====
// Times in SECONDS. Part keys are added to the idle pose (deg), like the passed 3-click combo (bow_combo_r1). Every draw uses the elbow (DeaRz rule 12 Nov).
// aim = extra bow angle (deg, + = up, - = down) added to the bow arm, string arm and the arrow. lunge: + = backward, - = forward (rig units; x SC = demo px).
// ev = what each moment fires: arrow (straight lane), fan (n arrows spread on the ground), dive (from the air down to points), sky (arrow straight up), rain, beam, blast.
var BW={};
(function(){
function E(x){return x<0?0:x>1?1:x*x*(3-2*x);}
function key(keys,t){ if(!keys||!keys.length) return 0; if(t<=keys[0][0]) return keys[0][1]; for(var i=1;i<keys.length;i++){ if(t<=keys[i][0]){ var a=keys[i-1],b=keys[i],u=E((t-a[0])/((b[0]-a[0])||1)); return a[1]+(b[1]-a[1])*u; } } return keys[keys.length-1][1]; }
function add(a,b){ var ts={}; a.concat(b).forEach(function(k){ ts[k[0].toFixed(4)]=1; }); return Object.keys(ts).map(Number).sort(function(x,y){return x-y;}).map(function(t){ return [t,key(a,t)+key(b,t)]; }); }
// draw cycles: [nock, fully drawn, release]; the string hand comes back to the quiver between cycles
function draws(cy,end,hold){ var an=[[0,0]], fe=[[0,0]], fn=[[0,0]], af=[[0,0]], ff=[[0,0]], up=Math.max(0,cy[0][0]-0.07);
  af.push([up,0],[cy[0][0],89.2]); ff.push([up,0],[cy[0][0],-14.3]);
  cy.forEach(function(c,i){ var n=c[0], d=c[1], r=c[2], nx=cy[i+1];
    an.push([n,40],[d,-60],[r,-60],[r+0.03,-74]); fe.push([n,10],[d,180],[r,180],[r+0.03,150]); fn.push([n,0],[r,0],[r+0.03,-22]);
    if(nx){ an.push([nx[0]-0.005,40]); fe.push([nx[0]-0.005,10]); fn.push([nx[0]-0.005,0]); } });
  var lr=cy[cy.length-1][2], h=hold||0.08; af.push([lr+0.03,96],[lr+h,93],[end,0]); ff.push([lr+h,-14.3],[end,0]); an.push([lr+h,-70],[end,0]); fe.push([lr+h,150],[end,0]); fn.push([lr+h,-20],[end,0]);
  return {arm_near:an,forearm_near:fe,fist_near:fn,arm_far:af,fist_far:ff}; }
function legs(k,ln,lf){ k.leg_near=ln; k.leg_far=lf; k.foot_near=ln.map(function(x){return [x[0],-x[1]];}); k.foot_far=lf.map(function(x){return [x[0],-x[1]];}); return k; }
function S(o){ var k=draws(o.cy,o.dur,o.hold); if(o.aim){ k.arm_far=add(k.arm_far,o.aim); k.arm_near=add(k.arm_near,o.aim.map(function(x){return [x[0],x[1]*0.9];})); }
  legs(k,o.ln||[[0,0],[0.1,-20],[o.dur-0.1,-20],[o.dur,0]],o.lf||[[0,0],[0.1,20],[o.dur-0.1,20],[o.dur,0]]);
  k.torso=o.torso||[[0,0],[0.1,4],[o.dur-0.1,4],[o.dur,0]]; k.head=o.head||[[0,0],[0.1,-4],[o.dur-0.1,-4],[o.dur,0]];
  o.k=k; o.pulls=o.cy.map(function(c){return [c[0]+0.02,c[1]];}); o.arrows=o.cy.map(function(c){return [c[0]-0.02,c[2]];}); o.rel=o.cy.map(function(c){return c[2];}); return o; }

// ---------------- BASIC 3 hits (normal attack clicks) ----------------
BW.b1=S({name:'Basic 1 ยิงเร็ว',dur:0.5,cy:[[0.06,0.2,0.27]],
  torso:[[0,0],[0.1,6],[0.27,6],[0.3,-4],[0.5,0]], lunge:[[0,0],[0.27,0],[0.31,24],[0.5,24]],
  ev:[[0.27,'arrow',{}]],
  beats:[[0,0.06,'ยกธนู'],[0.06,0.2,'พาดลูก ง้างศอก'],[0.2,0.27,'เล็ง'],[0.27,0.32,'ปล่อย ตัวสะท้านถอยนิด'],[0.32,0.5,'กลับท่าพร้อม']]});
BW.b2=S({name:'Basic 2 ก้าวข้างยิงคู่',dur:0.6,cy:[[0.05,0.16,0.22],[0.27,0.36,0.4]],
  lunge:[[0,0],[0.08,-54],[0.18,-84],[0.6,-84]], air:[[0,0],[0.04,0],[0.1,220],[0.17,0],[0.6,0]],
  torso:[[0,0],[0.08,-6],[0.2,8],[0.26,2],[0.38,9],[0.45,2],[0.6,0]],
  ev:[[0.22,'arrow',{}],[0.4,'arrow',{}]],
  beats:[[0,0.17,'ก้าวกระโดดไปข้างหน้า ง้างกลางอากาศ'],[0.17,0.23,'ลงเท้า ปล่อยดอก 1'],[0.23,0.4,'ดึงดอก 2 เร็ว ปล่อย'],[0.4,0.6,'กลับท่าพร้อม']]});
BW.b3=S({name:'Basic 3 ตีลังกากลางอากาศ ยิงดิ่ง 3 ดอก',dur:1.0,cy:[[0.3,0.38,0.44],[0.46,0.5,0.53],[0.55,0.59,0.62]],hold:0.1,
  aim:[[0,0],[0.3,0],[0.38,-38],[0.66,-38],[0.8,0],[1,0]],
  lunge:[[0,0],[1,0]], air:[[0,0],[0.06,0],[0.2,640],[0.36,700],[0.64,640],[0.78,0],[1,0]],
  flip:[[0,0],[0.06,0],[0.3,-360],[1,-360]],
  ln:[[0,0],[0.06,-30],[0.12,50],[0.3,40],[0.62,30],[0.78,-26],[0.9,-20],[1,0]], lf:[[0,0],[0.06,30],[0.12,40],[0.3,30],[0.62,20],[0.78,26],[0.9,20],[1,0]],
  torso:[[0,0],[0.06,10],[0.3,-4],[0.38,-14],[0.62,-14],[0.78,6],[1,0]],
  ev:[[0.44,'dive',{tg:0,R:30}],[0.53,'dive',{tg:0,R:30}],[0.62,'dive',{tg:0,R:30}]],
  beats:[[0,0.06,'ย่อตัว'],[0.06,0.3,'กระโดดสูง ตีลังกาหลัง 1 รอบ'],[0.3,0.64,'ค้างกลางอากาศ ยิงดิ่งลง 3 ดอก ล็อกมอนตัวที่ใกล้สุดตัวเดียว'],[0.64,0.78,'ลงพื้น'],[0.78,1,'กลับท่าพร้อม']]});

// ---------------- SKILLS 1-5 (chainable: start and end in the bow-ready stance) ----------------
BW.s1=S({name:'สกิล 1 ยิงทะลวง: สไลด์ถอย ย่อกางขากว้างชาร์จ ยิงศรสว่านลมทะลุทั้งแนว แล้วยิงตามอีก 2 ดอก',dur:1.15,cy:[[0.12,0.3,0.62],[0.72,0.8,0.84],[0.88,0.95,0.99]],charge:[0.3,0.62],
  lunge:[[0,0],[0.04,0],[0.14,300],[0.62,300],[0.66,380],[1.15,380]],
  ln:[[0,0],[0.1,-30],[0.18,-62],[0.62,-62],[0.7,-40],[1.05,-30],[1.15,0]], lf:[[0,0],[0.1,30],[0.18,70],[0.62,70],[0.7,40],[1.05,30],[1.15,0]],
  torso:[[0,0],[0.14,-10],[0.3,6],[0.62,8],[0.66,-10],[0.72,2],[0.99,6],[1.15,0]],
  ev:[[0.62,'arrow',{heavy:1,pierce:1,kb:60}],[0.84,'arrow',{}],[0.99,'arrow',{}]],
  beats:[[0,0.14,'สไลด์ถอยหลัง'],[0.14,0.3,'ย่อตัวกางขากว้าง พาดลูก'],[0.3,0.62,'ชาร์จ สว่านลมหมุนที่หัวลูก'],[0.62,0.7,'ปล่อยศรสว่านลม ทะลุทุกตัวในแนว ผลักถอย แรงดีดตัวถอย'],[0.7,1.0,'ลุกขึ้นยิงตามอีก 2 ดอกเร็ว'],[1.0,1.15,'กลับท่าพร้อม']]});
BW.s2=S({name:'สกิล 2 ห่าธนู: กระโดดยิงศรขึ้นฟ้า วงรูนลมเกิดใต้กลุ่มมอน ฝนลูกธนูตก 8 ระลอก',dur:1.1,cy:[[0.12,0.3,0.4]],
  aim:[[0,0],[0.12,20],[0.28,62],[0.44,62],[0.6,10],[1.1,0]],
  air:[[0,0],[0.08,0],[0.24,480],[0.44,520],[0.62,0],[1.1,0]],
  ln:[[0,0],[0.06,-30],[0.14,30],[0.5,20],[0.62,-24],[1.0,-20],[1.1,0]], lf:[[0,0],[0.06,30],[0.14,10],[0.5,0],[0.62,24],[1.0,20],[1.1,0]],
  torso:[[0,0],[0.08,8],[0.3,-10],[0.44,-12],[0.62,6],[1.1,0]], head:[[0,0],[0.2,8],[0.44,10],[0.62,-2],[1.1,0]],
  ev:[[0.4,'sky',{}],[0.55,'rain',{R:250,waves:8,gap:0.11,n:16}]],
  beats:[[0,0.1,'ย่อตัว'],[0.1,0.4,'กระโดด ง้างชี้ฟ้า'],[0.4,0.62,'ยิงศรแสงลมขึ้นฟ้า แล้วลงพื้น วงรูนลมเกิดใต้กลุ่มมอน'],[0.62,1.1,'ฝนลูกธนูตก 8 ระลอก (ตกต่อได้ขณะกดสกิลถัดไป)']]});
BW.s3=S({name:'สกิล 3 กระโดดถอยยิง: ตีลังกาถอยหลัง ยิงดิ่ง 3 ดอกใส่จุดที่ยืน ระเบิดลมผลักมอนกระเด็น',dur:0.95,cy:[[0.18,0.26,0.3],[0.33,0.36,0.39],[0.42,0.45,0.48]],hold:0.1,
  aim:[[0,0],[0.16,0],[0.24,-50],[0.52,-50],[0.62,0],[0.95,0]],
  lunge:[[0,0],[0.06,0],[0.5,230],[0.66,250],[0.95,250]], air:[[0,0],[0.06,0],[0.22,560],[0.44,600],[0.62,0],[0.95,0]],
  flip:[[0,0],[0.06,0],[0.24,-360],[0.95,-360]],
  ln:[[0,0],[0.06,-30],[0.12,50],[0.5,40],[0.62,-30],[0.85,-20],[0.95,0]], lf:[[0,0],[0.06,30],[0.12,40],[0.5,30],[0.62,30],[0.85,20],[0.95,0]],
  torso:[[0,0],[0.06,-8],[0.24,-12],[0.5,-14],[0.64,8],[0.95,0]],
  ev:[[0.3,'dive',{at:150,R:90,kb:120}],[0.39,'dive',{at:220,R:90,kb:120}],[0.48,'dive',{at:290,R:90,kb:120}]],
  beats:[[0,0.06,'ย่อตัว'],[0.06,0.24,'ตีลังกาหลัง ถอยลอยขึ้นฟ้า'],[0.24,0.52,'กลางอากาศ ยิงดิ่ง 3 ดอก ระเบิดลมผลักมอนกระเด็น'],[0.52,0.66,'ลงพื้นไกลออกมา'],[0.66,0.95,'กลับท่าพร้อม']]});
BW.s4=S({name:'สกิล 4 ยิงพัด: กระโดดม้วนหน้าไปข้างหน้า ยิงพัด 5 ดอก 2 ชุด',dur:1.05,cy:[[0.3,0.42,0.5],[0.58,0.68,0.74]],
  lunge:[[0,0],[0.04,0],[0.26,-330],[1.05,-330]], air:[[0,0],[0.04,0],[0.13,260],[0.26,0],[1.05,0]], flip:[[0,0],[0.05,0],[0.26,360],[1.05,360]],
  ln:[[0,0],[0.06,-40],[0.26,-26],[0.9,-24],[1.05,0]], lf:[[0,0],[0.06,40],[0.26,30],[0.9,24],[1.05,0]],
  torso:[[0,0],[0.06,16],[0.24,10],[0.4,4],[0.5,-6],[0.6,4],[0.74,-6],[0.85,2],[1.05,0]],
  ev:[[0.5,'fan',{n:5,spread:50}],[0.74,'fan',{n:5,spread:50,off:5}]],
  beats:[[0,0.26,'กระโดดม้วนหน้าไปข้างหน้า 1 รอบ'],[0.26,0.5,'ง้างกว้าง 5 ดอก ปล่อยพัดชุด 1'],[0.5,0.74,'ง้างอีกชุด ปล่อยพัดชุด 2'],[0.74,1.05,'กลับท่าพร้อม']]});
BW.s5=S({name:'สกิล 5 ศรตะเกียงวิญญาณ: ตั้งท่ากว้าง ชาร์จพายุลมกับตะเกียงวิญญาณ ยิงลำแสงลมทะลุทั้งแนว 12 ครั้ง',dur:2.2,cy:[[0.15,0.5,1.0]],charge:[0.4,1.0],hold:1.05,
  lunge:[[0,0],[1.0,0],[1.06,90],[2.05,120],[2.2,120]],
  ln:[[0,0],[0.15,-34],[2.05,-34],[2.2,0]], lf:[[0,0],[0.15,34],[2.05,34],[2.2,0]],
  torso:[[0,0],[0.15,6],[1.0,10],[1.04,-6],[2.05,-3],[2.2,0]],
  ev:[[1.0,'beam',{len:620,ticks:12,gap:0.09}]],
  beats:[[0,0.4,'ตั้งท่ากว้าง พาดลูก ง้างลึก'],[0.4,1.0,'ชาร์จ วงรูนลม พายุหมุนรอบตัว ตะเกียงวิญญาณที่หัวลูก'],[1.0,2.05,'ปล่อยลำแสงลม ทะลุทั้งแนว ดาเมจ 12 ครั้ง ตัวไถลถอย'],[2.05,2.2,'กลับท่าพร้อม']]});
})();
/* ================= bow324 game engine (Code) ================= */
var Q=String(location.search);
var R=window.BOW324={ver:'bow324-r4b',on:true,err:null,A:null,basic:!/[?&]bow324basic=off\b/.test(Q),skills:!/[?&]bow324sk=off\b/.test(Q),
  fx:[],imp:[],proj:[],kbs:[],pend:[],lastSc:0,
  stats:{casts:{},hits:0,dmg:0,byId:{},dives:0,takeover:0,chain:0,blocked:0,kb:0,wall:0,draws:0,drawMs:0,fxMs:0,log:[]}};
function ERR(w,e){ R.err=w+': '+((e&&e.message)||e); try{console.error('[BOW324]',w,e);}catch(_){} }
var SKID={pierce:'s1',rain:'s2',leap:'s3',fan:'s4',lantern:'s5'};
var NAME={s1:'ยิงทะลวง',s2:'ห่าธนู',s3:'กระโดดถอยยิง',s4:'ยิงพัด',s5:'ศรตะเกียงวิญญาณ'};
function held(){ try{ return !!(P&&P.weapon&&P.weapon.t==='bow'); }catch(_){ return false; } }
function playing(){ try{ return G.state==='play'&&!P.dead&&!G.win&&!G.edit; }catch(_){ return false; } }
function live(e){ return !!(e&&!e.dead&&e.hp>0&&!e.sprGhost&&!e.dev&&!e.removed); }
function isBoss(e){ return !!(e&&(e.boss||(e.m&&e.m.boss)||e.isBoss||(typeof MOBS!=='undefined'&&MOBS[e.type]&&MOBS[e.type].boss))); }
function now(){ return typeof time==='number'?time:performance.now()/1000; }
/* hero scale: the puppet's rig scale in world px per rig unit (demo = 0.1485); r = world px per demo px */
function heroSc(){ if(R.lastSc>0) return R.lastSc; try{ var X=window.PUPPETX; return X.cfg.TARGET_H*X.cfg.H_FACTOR/(X.refH||560); }catch(_){ return 0.1106; } }
function rr(){ return heroSc()/0.1485; }
U=window.PUPPET; var K=U&&U.WEAPON_KF;
if(!U||!K||!U.solve||!U.footY||!U.pose){ R.on=false; R.err='puppet missing'; return; }
var ARR_IMG=null;
/* ---------- clips: register Motion's entries as rig clips (keys in q 0..1) ---------- */
function regClip(name,c){ var o={}; Object.keys(c.k).forEach(function(p){ o[p]=c.k[p].map(function(x){return [x[0]/c.dur,x[1]];}); });
  var wa=(c.aim||[[0,0]]).map(function(x){ return [x[0]/c.dur,270+x[1]]; }); if(wa.length<2) wa.push([1,wa[0][1]]);
  K[name]={dur:c.dur,hits:c.rel.map(function(h){return h/c.dur;}),keys:o,arrow:[0,1],world:{arrow:wa}}; }
['s1','s2','s3','s4','s5'].forEach(function(id){ regClip('bw324_'+id,BW[id]); });
function skPose(id,t){ var c=BW[id], p=U.pose('bw324_'+id,t,{dur:c.dur});
  p.lunge=0; p.air=key(c.air,t); p.flip=key(c.flip,t); p.turn=0; p.over=false; p.id=id; p.tc=t;
  p.arrowOn=c.arrows.some(function(a){ return t>=a[0]&&t<=a[1]; }); p.pull=0;
  c.pulls.forEach(function(pl,i){ if(t>=pl[0]&&t<=c.rel[i]) p.pull=E((t-pl[0])/((pl[1]-pl[0])||1)); });
  p.snap=-1; c.rel.forEach(function(r0){ if(t>=r0) p.snap=t-r0; });
  p.charge=c.charge&&t>=c.charge[0]&&t<=c.charge[1]?(t-c.charge[0])/(c.charge[1]-c.charge[0]):0; return p; }
function E(x){return x<0?0:x>1?1:x*x*(3-2*x);}
function key(keys,t){ if(!keys||!keys.length) return 0; if(t<=keys[0][0]) return keys[0][1]; for(var i=1;i<keys.length;i++){ if(t<=keys[i][0]){ var a=keys[i-1],b=keys[i],u=E((t-a[0])/((b[0]-a[0])||1)); return a[1]+(b[1]-a[1])*u; } } return keys[keys.length-1][1]; }
/* tip of the arrow in demo px relative to the feet (facing right), flip included (Motion's tipAt) */
function tipLocal(p){ var W=U.solve(p), m=W.arrow, gy=U.footY(W), S0=0.1485, X=-(p.lunge||0)*S0, Y=-(p.air||0)*S0; if(!m) return [0,-40];
  var ax=m[0]*0+m[2]*40+m[4], ay=m[1]*0+m[3]*40+m[5], a=[X-ax*S0, Y+(ay-gy)*S0];
  if(p.flip){ var fcx=X, fcy=-((p.air||0)+280)*S0, r0=p.flip*Math.PI/180, dx=a[0]-fcx, dy=a[1]-fcy; a=[fcx+dx*Math.cos(r0)-dy*Math.sin(r0), fcy+dx*Math.sin(r0)+dy*Math.cos(r0)]; }
  return a; }
/* ---------- damage ---------- */
function bskCfg(k){ try{ return window.BSK.cfg[k]; }catch(_){ return null; } }
function mkCtx(id,n){ var Aa=C182.api, wd=Aa.D().weapons&&Aa.D().weapons.bow; var basic=wd.actionCoef*wd.weights.reduce(function(a,b){return a+b;},0);
  var def={id:id,mode:'native',coefTotal:basic,flatTotal:0,weights:Array(Math.max(1,n||1)).fill(1),maxTargets:99,targeting:'around',element:'Neutral',range:900};
  var c=Aa.ctxFor('skill',id,def,{dt:'phys',lvScale:1,m0:1,reach:900,cdId:id}); c.bsk=1; return c; }
function dmg(e,ctx,m,tag){ if(!live(e)) return 0; var prev=C182.cur, vx0=e.vx, vy0=e.vy, hp0=e.hp; C182.cur=ctx;
  try{ hitEnemy(e,m,{dt:'phys',ctx:ctx,kind:'arrow',kb:0,knk:1}); }catch(er){ ERR('dmg',er); }finally{ C182.cur=prev; }
  try{ if(vx0!=null&&(e.vx!==vx0||e.vy!==vy0)){ e.vx=vx0; e.vy=vy0; } }catch(_){}
  var d=Math.max(0,hp0-Math.max(0,e.hp)); R.stats.hits++; R.stats.dmg+=d; var b=R.stats.byId[tag]=R.stats.byId[tag]||{n:0,d:0}; b.n++; b.d+=d; return d; }
/* basic B3 dives: same damage path as the bow basic combo (BOW3 hitFn): % of the bow basic hit */
function basicHit(e,pct){ if(!live(e)) return 0; var hp0=e.hp,vx0=e.vx,vy0=e.vy;
  try{ var Ap=C182.api, wd=(Ap.D().weapons.bow||Ap.D().weapons.sword), basic=wd.actionCoef*wd.weights.reduce(function(a,b){return a+b;},0);
    var d={id:'bow3_c3',mode:'native',coefTotal:basic*pct/100,flatTotal:0,weights:[1],schedule:[0],maxTargets:1,targeting:'around',element:'Neutral'};
    var c=Ap.ctxFor('skill','bow3_c3',d,{dt:'phys',lvScale:1,m0:1,reach:9999,cdId:'bowX'}); hitEnemy(e,1,{dt:'phys',ctx:c,bow3:1,kb:0,knk:1}); }catch(er){ ERR('basic hit',er); }
  try{ if(vx0!=null&&(e.vx!==vx0||e.vy!==vy0)){ e.vx=vx0; e.vy=vy0; } }catch(_){}
  var dd=Math.max(0,hp0-Math.max(0,e.hp)); R.stats.hits++; R.stats.dmg+=dd; return dd; }
/* knockback: monster slides away over 0.3 s, walls stop it, bosses do not move */
function knock(e,fx,fy,dist){ if(!live(e)||isBoss(e)||!(dist>0)) return; var dx=e.x-fx, dy=(e.y-fy)*2, L=Math.hypot(dx,dy)||1; R.kbs.push({e:e,ux:dx/L,uy:dy/L/2,d:dist,done:0,t0:now()}); R.stats.kb++; }
function stepKb(){ var t=now(); R.kbs=R.kbs.filter(function(k){ if(!live(k.e)) return false; var u=Math.min(1,(t-k.t0)/0.3), want=k.d*(1-Math.pow(1-u,3)), step=want-k.done;
    if(step>0){ var n=Math.ceil(step/6); for(var i=0;i<n;i++){ var s=step/n, nx=k.e.x+k.ux*s, ny=k.e.y+k.uy*s; if(typeof blocked==='function'&&blocked(nx,ny,(k.e.sz||16)*0.5)){ k.done=k.d; return false; } k.e.x=nx; k.e.y=ny; k.done+=s; } }
    return u<1; }); }
/* ---------- geometry helpers (world px, ground depth x2 like the drawn rings) ---------- */
function gd(ax,ay,bx,by){ return Math.hypot(ax-bx,(ay-by)*2); }
function aimAngle(range){ var ang=P.face||0;
  try{ var t=window.TLOCK&&TLOCK.e; if(live(t)&&Math.hypot(t.x-P.x,t.y-P.y)<=range+60) return {ang:Math.atan2(t.y-P.y,t.x-P.x),e:t}; }catch(_){}
  try{ var a=aimPoint(range); if(a&&isFinite(a.x)&&(a.x!==P.x||a.y!==P.y)) return {ang:Math.atan2(a.y-P.y,a.x-P.x),pt:a}; }catch(_){}
  var best=null,bd=range; (enemies||[]).forEach(function(e){ if(!live(e)) return; var d=Math.hypot(e.x-P.x,e.y-P.y); if(d<bd){ bd=d; best=e; } });
  if(best) return {ang:Math.atan2(best.y-P.y,best.x-P.x),e:best}; return {ang:ang}; }
/* frame of one effect: world anchor, facing side, roll phi (straight lines), scale r */
function frameOf(x,y,side,phi){ return {x:x,y:y,side:side,phi:phi||0,r:rr()}; }
function addFx(it,fr,hy){ it.fr=fr; it.hy=hy||0; R.fx.push(it); if(R.fx.length>160) R.fx.shift(); return it; }
function addImp(e,heavy){ var r=rr(), lift=(e.sz||16)*0.9; R.imp.push({fr:{x:e.x,y:e.y-lift,side:1,phi:0,r:r},hy:lift/r,o:{t:now(),x:0,y:0,heavy:!!heavy,m:{dy:0}}}); if(R.imp.length>120) R.imp.shift(); }
/* ---------- events ---------- */
function shootLine(A,o,ev){ var c=A.cfg, r=rr(), p=skPose(A.id,ev[0]-0.003), tl=tipLocal(p), side=A.side, ca=Math.cos(A.ang), sa=Math.sin(A.ang);
  var tx=P.x+side*tl[0]*r, ty=P.y+tl[1]*r, phi=Math.atan2(sa,Math.abs(ca)), heavy=!!o.heavy, v=(heavy?1700:1300)*r;
  var it=addFx({k:'arrow',t0:now(),x0:0,y0:0,v:v/r,heavy:heavy,end:now()+5,seed:A.seq*10+(A.ev|0)},frameOf(tx,ty,side,phi),-tl[1]);
  var mul,cap; if(A.id==='s1'){ cap=Math.max(1,c.pierce|0); mul=heavy?c.mul*0.6:c.mul*0.2;   /* Balance bow_resplit_r1: 600% = heavy 360% + 2 follow-ups x 120%, all pierce the lane */ } else { mul=1; cap=1; }
  R.proj.push({x:P.x,y:P.y,ca:ca,sa:sa,v:v,trav:0,range:(heavy?760:620)*r,hw:34*r,left:cap,hit:new Set(),mul:mul,ctx:A.ctx,kb:(o.kb||0)*r,heavy:heavy,it:it,tag:A.id,ox:P.x,oy:P.y}); }
function stepProj(dt){ R.proj=R.proj.filter(function(p){ var dist=p.v*dt, n=Math.max(1,Math.ceil(dist/6)), dd=dist/n;
    for(var i=0;i<n;i++){ if(p.trav+dd>p.range){ p.it.end=now(); return false; }
      var nx=p.x+p.ca*dd, ny=p.y+p.sa*dd; if(typeof blocked==='function'&&blocked(nx,ny,2)){ p.it.end=now(); R.stats.wall++; return false; }
      p.x=nx; p.y=ny; p.trav+=dd;
      for(var j=0;j<enemies.length;j++){ var e=enemies[j]; if(!live(e)||p.hit.has(e)) continue; if(p.fan&&(p.fan.get(e)||0)>=5) continue;
        if(Math.hypot(e.x-p.x,(e.y-p.y))>(e.sz||16)*0.6+p.hw) continue;
        p.hit.add(e); if(p.fan) p.fan.set(e,(p.fan.get(e)||0)+1); dmg(e,p.ctx,p.mul,p.tag); addImp(e,p.heavy); if(p.kb) knock(e,p.ox,p.oy,p.kb);
        if(--p.left<=0){ p.it.end=now(); return false; } } }
    return true; }); }
/* Balance bow_resplit_r1: fan total = approved triple-shot row of the skill level (Lv4 = 2x240%+320% = 800%), 2 fans x 5 arrows, total/5 per arrow, max 5 arrows per monster per cast */
var FAN_L=[null,[3,1.68,2.24],[3,1.92,2.56],[3,2.16,2.88],[3,2.40,3.20],[3,2.76,3.68],[3,3.00,4.00],[3,3.26,4.35],[3,3.55,4.74],[3,3.86,5.15],[4,4.27,5.70]];
function fanTotal(c){ try{ var v=window.SKLV&&SKLV.on&&SKLV.lv&&SKLV.lv.fan, lv=Math.max(1,Math.min(10,v|0||4)), r=FAN_L[lv]; return (r[0]-1)*r[1]+r[2]; }catch(_){ return 8; } }
function fanShot(A,o){ var r=rr(), side=A.side, n=o.n||5, spread=o.spread||50, th0=Math.atan2(Math.sin(A.ang)*2,Math.cos(A.ang)), seen=A.fanSeen||(A.fanSeen=new Map()), c=A.cfg;
  var per=fanTotal(c)/5, v=1250*r, p=skPose(A.id,0.5), tl=tipLocal(p), h=-tl[1];
  for(var a=0;a<n;a++){ var th=th0+((a/(n-1))-0.5)*spread*Math.PI/180, rx=Math.cos(th), ry=Math.sin(th), wl=Math.hypot(rx,ry/2), wx=rx/wl, wy=(ry/2)/wl;
    var it=addFx({k:'fan',t0:now(),gx:0,gy:0,h:h,dgx:side*rx,dgy:ry,v:v/r,end:now()+5,seed:A.seq*10+a,stop:false},frameOf(P.x,P.y,side,0),0);
    R.proj.push({x:P.x,y:P.y,ca:wx,sa:wy,v:v*wl,trav:0,range:680*r,hw:30*r,left:1,hit:new Set(),fan:seen,mul:per,ctx:A.ctx,kb:0,heavy:false,it:it,tag:A.id,ox:P.x,oy:P.y}); } }
function dive(A,o,te,basicPct){ var r=rr(), side=A.side, p=A.basic?A.poseFn(te-0.003):skPose(A.id,te-0.003), tl=tipLocal(p), px,py,tgt=null;
  /* r3 (DeaRz 6 Dec 02:10 UTC "สกิลธนู 2และ3 ... วางได้ทุกทิศ"): the SKILL dives (S3 กระโดดถอยยิง) follow the aim angle (any direction), not only left / right */
  var ux=(A.basic||!isFinite(A.ang))?side:Math.cos(A.ang), uy=(A.basic||!isFinite(A.ang))?0:Math.sin(A.ang);
  if(o.tg!=null){ var best=null,bd=1e9; enemies.forEach(function(e){ if(!live(e)) return; if(A.basic?((e.x-P.x)*side<-20*r):(((e.x-P.x)*ux+(e.y-P.y)*uy)<-20*r)) return; var d=gd(e.x,e.y,P.x,P.y); if(d<bd&&d<(A.basic?420:600)){ bd=d; best=e; } });
    if(best){ tgt=best; px=best.x; py=best.y; } else { px=P.x+ux*200*r; py=P.y+uy*200*r; } }
  else { px=P.x+ux*(o.at||200)*r; py=P.y+uy*(o.at||200)*r; }
  var fr=frameOf(P.x,P.y,side,0), x1=side*(px-P.x)/r, y1=(py-P.y)/r;
  addFx({k:'dive',t0:now(),x0:tl[0],y0:tl[1],x1:x1,y1:y1-6,end:now()+0.11,R:o.R||60,seed:(A.seq||1)*10+(A.ev|0),kb:o.kb},fr,0);
  var Rw=(o.R||60)*r, kb=(o.kb||0)*r;
  R.pend.push({t:now()+0.11,fn:function(){ if(tgt){ if(live(tgt)){ if(basicPct) basicHit(tgt,basicPct); else dmg(tgt,A.ctx,A.cfg.mul/3,A.id); addImp(tgt,false); } return; }
    enemies.forEach(function(e){ if(!live(e)) return; if(gd(e.x,e.y,px,py)<Rw+(e.sz||16)*0.5){ if(basicPct) basicHit(e,basicPct); else dmg(e,A.ctx,A.cfg.mul/3,A.id); addImp(e,!!kb); if(kb) knock(e,px,py,kb); } }); }});
  R.stats.dives++; }
function sky(A){ var r=rr(), p=skPose(A.id,0.397), tl=tipLocal(p); addFx({k:'sky',t0:now(),x0:tl[0],y0:tl[1],yTop:-440,end:now()+0.22,seed:A.seq*10},frameOf(P.x,P.y,A.side,0),0); }
function rain(A,o){ var r=rr(), c=A.cfg, Rw=(o.R||250)*r, cast=(c&&c.castRange)||420, best=null, bn=-1;
  enemies.forEach(function(e){ if(!live(e)||Math.hypot(e.x-P.x,e.y-P.y)>cast+Rw*0.5) return; var n=0; enemies.forEach(function(f){ if(live(f)&&gd(f.x,f.y,e.x,e.y)<Rw) n++; }); if(n>bn){ bn=n; best=e; } });
  /* r3 (DeaRz 6 Dec 02:10 UTC): S2 ห่าธนู goes where the player aimed (BSK's clamped cast point, any direction); only the nearby densest monster refines it */
  if(A.pt&&isFinite(A.pt.x)){ var nb=null,nn=-1; enemies.forEach(function(e){ if(!live(e)||gd(e.x,e.y,A.pt.x,A.pt.y)>Rw*0.7) return; var n=0; enemies.forEach(function(f){ if(live(f)&&gd(f.x,f.y,e.x,e.y)<Rw) n++; }); if(n>nn){ nn=n; nb=e; } }); best=nb; }
  var cx0,cy0; if(best){ cx0=best.x; cy0=best.y; } else { var a=A.pt||{x:P.x+Math.cos(A.ang)*cast*0.6,y:P.y+Math.sin(A.ang)*cast*0.6}; cx0=a.x; cy0=a.y; }
  var waves=Math.max(1,(c&&c.waves)|0||o.waves), gap=o.gap||0.11, side=A.side, t0=now();
  addFx({k:'rain',t0:t0,x:side*(cx0-P.x)/r,y:(cy0-P.y)/r,R:o.R||250,waves:waves,gap:gap,n:o.n||16,end:t0+0.2+waves*gap+0.35,seed:A.seq*10},frameOf(P.x,P.y,side,0),0);
  for(var w=0;w<waves;w++){ (function(w){ R.pend.push({t:t0+0.2+w*gap+0.12,fn:function(){ enemies.forEach(function(e){ if(live(e)&&gd(e.x,e.y,cx0,cy0)<Rw+(e.sz||16)*0.5){ dmg(e,A.ctx,c.mul,A.id); if(w%2===0) addImp(e,false); } }); }}); })(w); } }
function beam(A,o){ var r=rr(), c=A.cfg, p=skPose(A.id,0.997), tl=tipLocal(p), side=A.side, ca=Math.cos(A.ang), sa=Math.sin(A.ang), phi=Math.atan2(sa,Math.abs(ca));
  var tx=P.x+side*tl[0]*r, ty=P.y+tl[1]*r, ticks=Math.max(1,(c&&c.ticks)|0||o.ticks), gap=o.gap||0.09, len=(o.len||620)*r, hw=34*r, t0=now(), ox=P.x, oy=P.y;
  addFx({k:'beam',t0:t0,x0:0,y0:0,len:o.len||620,ticks:ticks,gap:gap,end:t0+ticks*gap+0.2,seed:A.seq*10},frameOf(tx,ty,side,phi),-tl[1]);
  var L=len; for(var d=12;d<=len;d+=8){ if(typeof blocked==='function'&&blocked(tx+ca*d,ty+sa*d,2)){ L=d; break; } }
  for(var k=0;k<ticks;k++){ (function(k){ R.pend.push({t:t0+0.03+k*gap,fn:function(){ enemies.forEach(function(e){ if(!live(e)) return; var dx=e.x-ox, dy=e.y-oy, u=dx*ca+dy*sa, v=Math.abs(-dx*sa+dy*ca);
      if(u>-(e.sz||16)*0.5&&u<L+(e.sz||16)*0.5&&v<hw+(e.sz||16)*0.5){ var last=k===ticks-1; dmg(e,A.ctx,c.mul,A.id); if(k%3===0||last) addImp(e,last); if(last) knock(e,ox,oy,70*r); } }); }}); })(k); } }
/* ---------- skills: start / chain / tick ---------- */
function startSkill(k,S0){ var id=SKID[k], c=bskCfg(k); if(!id||!c) return false;
  var a=S0&&isFinite(S0.ang)?{ang:S0.ang,e:S0.e}:aimAngle(c.range||c.len||c.castRange||520);
  if(k==='rain'&&S0&&isFinite(S0.tx)) a.pt={x:S0.tx,y:S0.ty};
  var prev=R.A; if(prev) R.stats.chain++;
  var side=Math.cos(a.ang)>=0?1:-1, ctx=null; try{ ctx=mkCtx(c.id,24); }catch(er){ ERR('ctx',er); }
  R.A={id:id,k:k,cfg:c,ctx:ctx,ang:a.ang,side:side,pt:a.pt,T0:now(),ev:0,seq:(R._seq=(R._seq||0)+1),zone:G.zone,px:P.x,py:P.y,lun:0};
  R.stats.casts[id]=(R.stats.casts[id]||0)+1; P.face=a.ang; try{ sfx('shoot','bow'); }catch(_){} return true; }
R.start=startSkill;
function endSkill(){ R.A=null; R.lastEnd=now(); }
function skTick(dt){ var A=R.A; if(!A) return; var t=now()-A.T0, c=BW[A.id];
  if(P.dead||!held()||G.zone!==A.zone||G.state!=='play'){ endSkill(); return; }
  /* travel: lunge + = backward along the aim (world px = rig units x hero scale), walls stop it */
  var lun=key(c.lunge,Math.min(t,c.dur)), dl=-(lun-A.lun)*heroSc(), ca=Math.cos(A.ang), sa=Math.sin(A.ang);
  if(Math.abs(dl)>0.01){ var m=Math.ceil(Math.abs(dl)/6); for(var i=0;i<m;i++){ var nx=A.px+ca*dl/m, ny=A.py+sa*dl/m; if(typeof blocked==='function'&&blocked(nx,ny,(P.r||12)*0.8)){ R.stats.wall++; break; } A.px=nx; A.py=ny; } }
  A.lun=lun; P.x=A.px; P.y=A.py; P.vx=0; P.vy=0; P.face=A.ang;
  while(A.ev<c.ev.length&&t>=c.ev[A.ev][0]){ var ev=c.ev[A.ev], o=ev[2]||{};
    try{ if(ev[1]==='arrow') shootLine(A,o,ev); else if(ev[1]==='fan') fanShot(A,o); else if(ev[1]==='dive') dive(A,o,ev[0]); else if(ev[1]==='sky') sky(A); else if(ev[1]==='rain') rain(A,o); else if(ev[1]==='beam') beam(A,o); }catch(er){ ERR('ev '+A.id+' '+ev[1],er); }
    A.ev++; }
  if(t>=c.dur) endSkill(); }
/* BSK starts its own (old) skill: take it over at once (cost + cooldown already paid there, so MP / cooldown / level / unlock rules stay BSK's) */
function hookBsk(){ var B=window.BOW, X=window.BSK; if(!B||!X||!X.state||B._bw324) return !!(B&&B._bw324);
  var st=B.st; try{ Object.defineProperty(B,'st',{configurable:true,enumerable:true,get:function(){ return st; },set:function(v){ st=v; if(v&&v.bsk&&R.skills) queueMicrotask(take); }}); B._bw324=1; }catch(e){ ERR('hook BOW.st',e); return false; }
  return true; }
function take(){ try{ var X=window.BSK, S0=X.state&&X.state(); if(!S0||!SKID[S0.k]||S0._bw324||!held()) return; S0._bw324=1;
    if(window.BOW.st===S0.st) window.BOW.st=null;   /* BSK sees its pose gone and drops its own cast (no hits, no FX) */
    R.stats.takeover++; startSkill(S0.k,S0); }catch(e){ ERR('take',e); } }
setInterval(function(){ try{ hookBsk(); }catch(e){ ERR('hookBsk',e); } },400);
/* ---------- BASIC 3 hits: Motion's B1-B3 through the BOW3 engine (input, ASPD, chain, 8-dir aim stay) ---------- */
function convB(c){ var d=c.dur; function tq(a){ return (a||[[0,0]]).map(function(x){ return [x[0]/d,x[1]]; }); } var keys={}; Object.keys(c.k).forEach(function(p){ keys[p]=tq(c.k[p]); });
  return {name:c.name,dur:d,hits:c.rel.map(function(h){return h/d;}),hitT:c.rel.slice(),shot:'shot',arrow:[c.arrows[0][0]/d,c.arrows[c.arrows.length-1][1]/d],keys:keys,
    lunge:tq(c.lunge),air:tq(c.air),turn:[[0,0]],flip:tq(c.flip),pull:[c.pulls[0][0]/d,c.pulls[0][1]/d],charge:null,beats:c.beats.map(function(b){return [b[0]/d,b[1]/d,b[2]];}),_bw:c}; }
var BASIC_OK=false;
function installBasic(){ if(BASIC_OK) return true; var S3=window.BOW3; if(!R.basic||!S3||!S3.on||!window.BOWC||!window.bowPose) return false;
  try{ var C=window.BOWC; [1,2,3].forEach(function(n){ var c=BW['b'+n], cv=convB(c); C[n]=cv;
      var wa=(c.aim||[[0,0]]).map(function(x){ return [x[0]/c.dur,270+x[1]]; }); if(wa.length<2) wa.push([1,wa[0][1]]);
      K['bow_c'+n]={dur:cv.dur,hits:cv.hits,keys:cv.keys,arrow:cv.arrow,world:{arrow:wa}}; });
    C[3].hitT=[];   /* click 3 = 3 dive arrows, fired here (BOW3 shoots only straight arrows) */
    /* damage per arrow (chain total on one target unchanged: 0.50 + 0.45 + 1.40 of the bow basic hit x CAL) */
    S3.cfg.MULT={1:0.5,2:0.225,3:1.4/3}; S3.cfg.PLACEHOLDER={1:1,2:0.5,3:2.6/3};
    var bp=window.bowPose; window.bowPose=function(n,q){ var aim=S3.aim, e0=aim?aim.e:0; if(n===3&&aim) aim.e=0;
      var p; try{ p=bp(n,q); }finally{ if(n===3&&aim) aim.e=e0; }
      var cv=C[n]; if(cv&&cv._bw){ var c=cv._bw, t=q*c.dur; p.arrowOn=c.arrows.some(function(a){ return t>=a[0]&&t<=a[1]; }); p.pull=0;
        c.pulls.forEach(function(pl,i){ if(t>=pl[0]&&t<=c.rel[i]) p.pull=E((t-pl[0])/((pl[1]-pl[0])||1)); }); p.snap=-1; c.rel.forEach(function(r0){ if(t>=r0) p.snap=t-r0; }); }
      return p; };
    BASIC_OK=true; return true; }catch(e){ ERR('basic',e); return false; } }
var DIVE={id:0,n:0};
function basicTick(){ var S3=window.BOW3; if(!BASIC_OK||!S3) return; var A=S3.A; if(!A||A.n!==3){ return; }
  if(DIVE.id!==A.id){ DIVE.id=A.id; DIVE.n=0; }
  var c=BW.b3, el=(now()-A.T0)*A.f, mult=S3.bal?S3.cfg.MULT[3]*S3.cfg.CAL:S3.cfg.PLACEHOLDER[3];
  while(DIVE.n<c.ev.length&&el>=c.ev[DIVE.n][0]){ var ev=c.ev[DIVE.n], L=S3.last, side=L&&L.fac?L.fac:(Math.cos(P.face||0)>=0?1:-1);
    var B={basic:1,side:side,seq:A.id,ev:DIVE.n,poseFn:function(tq){ var p=window.bowPose(3,Math.max(0,Math.min(1,tq/c.dur))); p.lunge=(p.lunge||0)+(A.root||0); return p; }};
    try{ dive(B,ev[2]||{},ev[0],mult*100); }catch(er){ ERR('dive',er); } DIVE.n++; } }
/* ---------- per frame ---------- */
var lastT=null;
function tick(){ try{ if(typeof P==='undefined'||!P) return; var t=now(), dt=lastT==null?0.016:Math.max(0,Math.min(0.05,t-lastT)); lastT=t;
    installBasic(); basicTick(); skTick(dt); if(R.proj.length) stepProj(dt); if(R.kbs.length) stepKb();
    if(R.pend.length){ var due=R.pend.filter(function(x){ return t>=x.t; }); R.pend=R.pend.filter(function(x){ return t<x.t; }); due.forEach(function(x){ try{ x.fn(); }catch(er){ ERR('pend',er); } }); }
    R.fx=R.fx.filter(function(f){ return t<f.end+1.7; }); R.imp=R.imp.filter(function(o){ return t<o.o.t+0.6; }); }catch(e){ ERR('tick',e); } }
try{ var _u=update; update=function(dt){ var r0=_u.apply(this,arguments); tick(); return r0; }; }catch(e){ ERR('hook update',e); }
try{ var _b=basicAttack; basicAttack=function(){ if(R.A&&held()){ R.stats.blocked++; return; } return _b.apply(this,arguments); }; }catch(e){ ERR('hook basic',e); }
try{ if(typeof loadZone==='function'){ var _lz=loadZone; loadZone=function(){ R.A=null; R.fx=[]; R.imp=[]; R.proj=[]; R.pend=[]; R.kbs=[]; return _lz.apply(this,arguments); }; } }catch(e){ ERR('hook zone',e); }
/* ---------- drawing ---------- */
var NS=null; (function(){ try{ if(!window.BOW_NOSTRING) return; var im=new Image(); im.onload=function(){ im._ns=1; NS=im; }; im.src=window.BOW_NOSTRING; }catch(e){ ERR('nostring',e); } })();
var STR={top:[23,76],bot:[23,399],w:19,core:7};
function drawString(c,p,X0,Y0,sc,sg){ if(!NS) return; var W=U.solve(p), m=W.offhand, a=W.arrow; if(!m) return; var gy=U.footY(W), X=X0-(p.lunge||0)*sc*sg, Y=Y0-(p.air||0)*sc;
  function sp(M,pt){ var ax=M[0]*pt[0]+M[2]*pt[1]+M[4], ay=M[1]*pt[0]+M[3]*pt[1]+M[5]; return [X-sg*ax*sc, Y+(ay-gy)*sc]; }
  var T=sp(m,STR.top), Bt=sp(m,STR.bot), pts=[T,Bt], s=Math.hypot(m[0],m[1])*sc, dx=Bt[0]-T[0], dy=Bt[1]-T[1];
  if(U.slots.arrow==='w_arrow'&&a){ var n=sp(a,[352,40]), belly=sp(m,[100,240]), side=function(q){ return dx*(q[1]-T[1])-dy*(q[0]-T[0]); };
    if(side(n)*side(belly)<0&&p.pull>0){ var Mm=[(T[0]+Bt[0])/2,(T[1]+Bt[1])/2]; pts=[T,[Mm[0]+(n[0]-Mm[0])*p.pull,Mm[1]+(n[1]-Mm[1])*p.pull],Bt]; } }
  else if(p.snap>=0&&p.snap<0.16){ var k=p.snap/0.16, L=Math.hypot(dx,dy)||1, o=7*s*(1-k)*Math.sin(k*38); pts=[T,[(T[0]+Bt[0])/2-dy/L*o*19,(T[1]+Bt[1])/2+dx/L*o*19],Bt]; }
  c.save(); c.lineCap='round'; c.lineJoin='round';
  [[STR.w,'#1A0808'],[STR.core,'#FFFBEE']].forEach(function(L2){ c.strokeStyle=L2[1]; c.lineWidth=Math.max(0.6,L2[0]*s); c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(var i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]); c.stroke(); }); c.restore(); }
var inDraw=false;
function hookPuppet(){ if(!U||U._bw324Hook) return; var _d=U.draw; if(typeof _d!=='function'||!window.drawCombo) return; U._bw324Hook=1;
  U.draw=function(c,x,y,sc,fac,pose){ if(sc>0&&held()) R.lastSc=sc; var A=R.A; if(inDraw||!A||!held()||P.dead) return _d.apply(this,arguments);
    var t0=performance.now(); inDraw=true; var sw=null, arr0;
    try{ var p=skPose(A.id,Math.min(now()-A.T0,BW[A.id].dur)), face=fac>0?1:-1; R.lastPose={p:p,x:x,y:y,sc:sc,fac:face};
      arr0=U.slots.arrow; U.slots.arrow=p.arrowOn?'w_arrow':'_none'; if(NS){ sw=U.imgs.w_bow; U.imgs.w_bow=NS; }
      if(p.flip){ var fcy=y-((p.air||0)+280)*sc; c.save(); c.translate(x,fcy); c.rotate(p.flip*Math.PI/180*(face>0?1:-1)); c.translate(-x,-fcy); window.drawCombo(c,x,y,sc,fac,p); drawString(c,p,x,y,sc,face); c.restore(); }
      else { window.drawCombo(c,x,y,sc,fac,p); drawString(c,p,x,y,sc,face); }
      return null; }
    catch(e){ ERR('draw',e); return _d.apply(this,arguments); }
    finally{ inDraw=false; try{ if(sw) U.imgs.w_bow=sw; if(arr0!==undefined) U.slots.arrow=arr0; }catch(_){} var ms=performance.now()-t0; R.stats.drawMs+=ms; R.stats.draws++; } }; }
setInterval(function(){ try{ hookPuppet(); }catch(e){ ERR('hookPuppet',e); } },300);
function withFrame(c,fr,hy,fn){ c.save(); c.translate(fr.x,fr.y); c.scale(fr.side,1); if(fr.phi) c.rotate(fr.phi); c.scale(fr.r,fr.r); cx=c; HX=0; HY=hy||0; SC=0.1485; try{ fn(); }catch(e){ ERR('fx',e); } c.restore(); }
function drawLayer(c,layer){ var t=now(), t0=performance.now();
  R.fx.forEach(function(it){ TL.fx=[it]; TL.imp=[]; withFrame(c,it.fr,it.hy,function(){ drawFx(t,layer); }); });
  if(layer==='front'){
    var A=R.A, L=R.lastPose; if(A&&L&&L.p&&L.p.charge){ var tl=tipLocal(L.p); withFrame(c,{x:P.x,y:P.y,side:L.fac,phi:0,r:L.sc/0.1485},0,function(){ drawCharge(L.p,t,tl); }); }
    R.imp.forEach(function(m){ TL.fx=[]; TL.imp=[m.o]; withFrame(c,m.fr,m.hy,function(){ drawImpacts(t); }); }); }
  TL.fx=[]; TL.imp=[]; R.stats.fxMs+=performance.now()-t0; }
var rafN=0, backN=-1; (function L(){ rafN++; requestAnimationFrame(L); })();
try{ var _bb=drawBeacons; drawBeacons=function(){ var r0=_bb.apply(this,arguments); try{ if(backN!==rafN&&R.fx.length){ backN=rafN; drawLayer(ctx,'back'); } }catch(e){ ERR('draw back',e); } return r0; }; }catch(e){ ERR('hook back',e); }
try{ var _tt=drawTexts; drawTexts=function(){ var r0=_tt.apply(this,arguments); try{ if(R.fx.length||R.imp.length||R.A) drawLayer(ctx,'front'); }catch(e){ ERR('draw front',e); } return r0; }; }catch(e){ ERR('hook front',e); }
console.info('[BOW324] ready');
})();
