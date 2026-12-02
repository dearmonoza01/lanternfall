
/* ---- r271 FISHSHADOW271 (TEST ONLY, ?fishshadow=off = r270 behaviour). DeaRz 27 Nov 2026 08:53 UTC: "ให้ปลาไหวในน้ำด้วยก็ได้ เป็นเงาดำๆ ว่ายวนไปมา ทั้งกลุ่มและเดี่ยว"
   + 08:54 "ใช้เป็นมาตรฐานให้เหมือนกันทุกลำธารน้ำ แมพ 1-4-5-11-12" + "10ด้วย".
   One shared module, one config per map: soft dark fish shadows (code silhouettes, no detail, no outline) swim slowly in the WHOLE water of
   Map 1 (Sylva river), Map 4 (stream), Map 5 (pool + stream), Map 10 (rivers), Map 11 (pond + creek), Map 12 (stage pond), the yard fish pond(s)
   and the Astoria garden pond. Singles + small schools (3-6) that wander and circle, turn smoothly. ONE fish kind (one silhouette, size +-15 %) - the species is decided only when a fish is caught (DeaRz 09:08).
   Water per map = a coarse mask (8 px cells) built once on entering the map from data the game already has:
     Map 1: river centre line + bank widths (W22.sylva river, minus its 'shallow' areas) · Map 4: the stream polygon (__M4T.stream) ·
     Map 5 / Map 10: blue pixels of the ground painting that are also not walkable (same rule as the Map 5 fishing, r249) ·
     Map 11 / Map 12: the water class of Art's walk masks (same masks as the moving-water effect waterfx-r2) ·
     yard: water_poly of each placed fishPond · Astoria: the pond water_outline.
   Fish keep 1-2 cells away from the bank. Fishing: the shadows near the bobber scatter when it lands; shortly before a bite one shadow swims to the bobber.
   Purely cosmetic (catch results unchanged). Cheap: drawn in the ground pass (after the water, the moving-water layer and the ground-layer props), only fish near the view,
   cap per screen high 16 / medium 9 / ประหยัด 0. Debug: window.FISHSHADOW271 ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.FISHSHADOW271={on:!/[?&]fishshadow=off\b/.test(Q),ver:'r271',err:null,maps:{},stats:{draws:0,fish:0,builds:0,scatter:0,approach:0},cap:{high:16,med:9,low:0}};
if(!X.on)return;
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[FISHSHADOW271]',w,e)}catch(_){}};
const now=()=>performance.now()/1000;
const CS=8;   // mask cell (world px)
/* ONE place for the look (defaults = Art's Map 1 clear-stream demo numbers, 27 Nov, not passed yet - change here) */
const LOOK=X.look={singles:2,schools:2,schoolMin:3,schoolMax:6,fishLen:30,sizeVar:.15,alpha:.34,circleR:[34,70],fleeR:95,seaweedTip:5,seaweedT:2.6,tint:.20};
/* r275 (DeaRz 28 Nov 01:09 'ลำธารลองใส่ปลาลงไปหน่อย'): per-map overrides in the same config - Map 1's bright teal stream: 3 singles + 2 schools per screen, opacity .45, dark blue-green */
X.lookMap={sylva_lab:{singles:3,schools:2,alpha:.45,tone:'rgb(4,40,46)'}};const LM=()=>(typeof G!=='undefined'&&X.lookMap[G.zone])||{};
const FL=LOOK.fishLen;  // the one fish shadow length (world px) before the per-map size factor
function pip(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
/* ---------- mask helpers ---------- */
function newMask(W,H){const w=Math.ceil(W/CS),h=Math.ceil(H/CS);return {w,h,W,H,M:new Uint8Array(w*h)}}
function fromCanvas(m,cv,pred){const g=cv.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,m.w,m.h).data;for(let i=0;i<m.w*m.h;i++)if(pred(d[i*4],d[i*4+1],d[i*4+2],d[i*4+3]))m.M[i]=1}
function polyMask(W,H,polys,holes){const m=newMask(W,H),cv=document.createElement('canvas');cv.width=m.w;cv.height=m.h;const g=cv.getContext('2d');g.setTransform(1/CS,0,0,1/CS,0,0);g.fillStyle='#fff';
 for(const P of polys){if(!P||P.length<3)continue;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()}
 if(holes){g.globalCompositeOperation='destination-out';for(const P of holes){if(!P||P.length<3)continue;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()}}
 fromCanvas(m,cv,(r,gg,b,a)=>a>128);return m}
function imgMask(W,H,src,pred,notWalk,done){const im=new Image();im.onload=()=>{try{const m=newMask(W,H),cv=document.createElement('canvas');cv.width=m.w;cv.height=m.h;const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,0,0,m.w,m.h);
   fromCanvas(m,cv,pred);if(notWalk)for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const k=j*m.w+i;if(m.M[k]&&notWalk((i+.5)*CS,(j+.5)*CS)===false)m.M[k]=0}done(m)}catch(e){ERR('imgMask',e);done(null)}};im.onerror=()=>done(null);im.src=src}
function runWalk(rows,cell){return (x,y)=>{const row=rows[Math.floor(y/cell)];if(!row)return true;const c=Math.floor(x/cell);for(let i=0;i<row.length;i+=2)if(c>=row[i]&&c<row[i+1])return false;return true}}   // true = NOT walkable
/* erode: deep[k]=1 when every cell within r is water */
function erode(m,r){const D=new Uint8Array(m.w*m.h),w=m.w,h=m.h,M=m.M;for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!M[j*w+i])continue;let ok=1;for(let dj=-r;dj<=r&&ok;dj++)for(let di=-r;di<=r;di++){const x=i+di,y=j+dj;if(x<0||y<0||x>=w||y>=h||!M[y*w+x]){ok=0;break}}D[j*w+i]=ok}
 const list=[];for(let k=0;k<D.length;k++)if(D[k])list.push(k);m.D=D;m.list=list;return m}
/* ---------- per-map config ---------- */
const CFG={
 sylva_lab:{name:'Map 1',sz:1,build(done){if(window.M1G273&&M1G273.on&&M1G273.deepQuads)return done(polyMask(ZONES.sylva_lab.w,ZONES.sylva_lab.h,M1G273.deepQuads(),[]));const S=window.W22&&W22.sylva;const A=typeof __slRiver==='function'?__slRiver():null;if(!A||!A.length)return done(null);const quads=[];
   for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1];quads.push([[a.x-a.nx*a.wl,a.y-a.ny*a.wl],[a.x+a.nx*a.wr,a.y+a.ny*a.wr],[b.x+b.nx*b.wr,b.y+b.ny*b.wr],[b.x-b.nx*b.wl,b.y-b.ny*b.wl]])}
   let holes=[];try{holes=(S.layout.shallow||[])}catch(_){}done(polyMask(ZONES.sylva_lab.w,ZONES.sylva_lab.h,quads,holes))}},
 w22_map4_test:{name:'Map 4',sz:1.1,build(done){const T=window.__M4T;if(!T||typeof T.stream!=='function')return done(null);const S=T.stream(),P_=[];for(const q of S)P_.push([q.lx,q.ly]);for(let i=S.length-1;i>=0;i--)P_.push([S[i].rx,S[i].ry]);
   done(polyMask(ZONES.w22_map4_test.w,ZONES.w22_map4_test.h,[P_]))}},
 w22_map5_test:{name:'Map 5',sz:1.1,build(done){const A=window.__M5_ART,D=window.__M5_DATA;if(!A||!A.ground||!D)return done(null);
   imgMask(D.W,D.H,A.ground.src,(r,g,b)=>b>r+45&&b>g+8,(x,y)=>{if(D.fall&&y>D.fall.top-40)return false;return runWalk(D.walk,D.g4)(x,y)},done)}},
 w24_map10_test:{name:'Map 10',sz:1.1,build(done){const D=window.__M10_DATA,G0=window.__M10_GROUND;if(!D||!G0)return done(null);
   imgMask(D.W,D.H,String(G0),(r,g,b)=>b>r+40&&b>g-6&&b>90,runWalk(D.walk,D.g10),done)}},
 map11:{name:'Map 11',sz:1,build(done){const M=window.__WATERFX&&__WATERFX._M&&__WATERFX._M.map11;const s=M&&M.src();if(!s)return done(null);imgMask(M.w,M.h,s,M.isWater,null,done)}},
 map12:{name:'Map 12',sz:1,build(done){const M=window.__WATERFX&&__WATERFX._M&&__WATERFX._M.map12;const s=M&&M.src();if(!s)return done(null);imgMask(M.w,M.h,s,M.isWater,null,done)}},
 astoria_capital:{name:'Astoria pond',sz:.9,build(done){const o=window.__M3RIVER&&__M3RIVER.pond&&__M3RIVER.pond.water_outline;if(!o)return done(null);done(polyMask(ZONES.astoria_capital.w,ZONES.astoria_capital.h,[o]))}},
 house_platform:{name:'yard pond',sz:.55,r:1,dyn:1,build(done){try{const H=window.HOUSE,it=H&&H.items&&H.items.fishPond,dd=window.__HOUSE_DECOR&&__HOUSE_DECOR.items&&__HOUSE_DECOR.items.fishPond,wp=dd&&dd.water_poly;
   const pl=((H.state&&H.state().placed)||[]).filter(o=>o&&o.id==='fishPond');if(!it||!wp||!pl.length)return done(null);const ax=it.ax,ay=it.ay,sx=(it.sw||it.w)/(dd.w||125),sy=(it.sh||it.h)/(dd.h||71);
   const polys=pl.map(o=>wp.map(q=>[o.x+(q[0]-ax)*sx*((o.f|0)<0?-1:1),o.y+(q[1]-ay)*sy]));let W=0,H2=0;for(const P of polys)for(const q of P){W=Math.max(W,q[0]+40);H2=Math.max(H2,q[1]+40)}
   const m=polyMask(W,H2,polys);m.key=pl.map(o=>o.uid+':'+Math.round(o.x)+','+Math.round(o.y)).join('|');m.ponds=polys;done(m)}catch(e){ERR('yard',e);done(null)}}}
};
X.cfg=CFG;
const yardKey=()=>{try{return ((HOUSE.state().placed)||[]).filter(o=>o&&o.id==='fishPond').map(o=>o.uid+':'+Math.round(o.x)+','+Math.round(o.y)).join('|')}catch(_){return ''}};
let cur=null;   // {z, m, fish:[], t}
function ensure(z){const C=CFG[z];if(!C)return null;let S=X.maps[z];
 if(S&&C.dyn&&S.m&&S.m.key!==yardKey()){S=null;delete X.maps[z]}
 if(S)return S.m?S:null;S=X.maps[z]={state:'building',m:null,fish:[],t:0};X.stats.builds++;
 try{C.build(m=>{if(!m){S.state='nodata';setTimeout(()=>{if(X.maps[z]===S)delete X.maps[z]},3000);return}erode(m,C.r!=null?C.r:2);if(!m.list.length)erode(m,1);if(!m.list.length)erode(m,0);S.m=m;S.state='ready';S.cells=m.list.length})}catch(e){ERR('build '+z,e);S.state='err'}
 return null}
const deep=(m,x,y)=>{const i=Math.floor(x/CS),j=Math.floor(y/CS);return i>=0&&j>=0&&i<m.w&&j<m.h&&!!m.D[j*m.w+i]};
const wet=(m,x,y)=>{const i=Math.floor(x/CS),j=Math.floor(y/CS);return i>=0&&j>=0&&i<m.w&&j<m.h&&!!m.M[j*m.w+i]};
X.water=(x,y)=>{try{const S=X.maps[G.zone];return !!(S&&S.m&&wet(S.m,x,y))}catch(_){return false}};
/* ---------- fish ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const SPRS={};function sprite(){const tone=LM().tone||'rgb(8,20,28)';if(SPRS[tone])return SPRS[tone];const SPR=SPRS[tone]={};const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');try{g.filter='blur(2.2px)'}catch(_){}g.fillStyle=tone;f(g);return c};
 SPR.b=mk(72,34,g=>{g.beginPath();g.ellipse(38,17,26,9.5,0,0,6.2832);g.fill();g.beginPath();g.ellipse(52,17,10,7.2,0,0,6.2832);g.fill()});           // body (head to the right)
 SPR.t=mk(30,30,g=>{g.beginPath();g.moveTo(26,15);g.quadraticCurveTo(12,11,4,4);g.quadraticCurveTo(9,15,4,26);g.quadraticCurveTo(12,19,26,15);g.closePath();g.fill()});   // tail (joint at the right)
 return SPR}
function view(){try{const vw=VW||innerWidth,vh=VH||innerHeight;return {x0:cam.x,y0:cam.y,x1:cam.x+vw,y1:cam.y+vh}}catch(_){return {x0:P.x-900,y0:P.y-600,x1:P.x+900,y1:P.y+600}}}
function pickCell(m,V,pad){for(let n=0;n<40;n++){const k=m.list[(Math.random()*m.list.length)|0];const x=(k%m.w+.5)*CS,y=((k/m.w|0)+.5)*CS;if(x>V.x0-pad&&x<V.x1+pad&&y>V.y0-pad&&y<V.y1+pad)return [x,y]}return null}
function spawn(S,V,C,want){const m=S.m,p=pickCell(m,V,60);if(!p)return 0;const big=false,k=(C.sz||1)*FL,V2=V,inV=f=>f.x>V2.x0-60&&f.x<V2.x1+60&&f.y>V2.y0-60&&f.y<V2.y1+60,nS=S.fish.filter(f=>!f.lead&&!f.school&&inV(f)).length,nG=S.fish.filter(f=>f.school&&inV(f)).length,school=nG<want.g&&(nS>=want.s||Math.random()<.5);if(!school&&nS>=want.s)return 0;const sv=()=>rnd(1-LOOK.sizeVar,1+LOOK.sizeVar);   /* DeaRz 09:08: ONE fish kind for every shadow (species only when caught): one shape, size +-15 % */
 const base={x:p[0],y:p[1],a:rnd(0,6.2832),v:0,va:0,ph:rnd(0,6.28),born:now(),flee:0,fa:0,want:null};
 if(!school){S.fish.push(Object.assign(base,{L:sv()*k,sp:rnd(14,22)*(C.sz||1),lead:null,big}));return 1}
 const n=LOOK.schoolMin+((Math.random()*(LOOK.schoolMax-LOOK.schoolMin+1))|0),L=sv()*k,lead=Object.assign(base,{L,sp:rnd(16,22)*(C.sz||1),lead:null,school:n});S.fish.push(lead);
 for(let i=1;i<n;i++){const ang=rnd(2.2,4.1),dist=rnd(18,36)*(C.sz||1);S.fish.push({x:p[0]+Math.cos(lead.a+ang)*dist,y:p[1]+Math.sin(lead.a+ang)*dist,a:lead.a,v:0,va:0,ph:rnd(0,6.28),born:now(),flee:0,fa:0,want:null,L:sv()*k,sp:lead.sp,lead,off:[ang,dist]})}
 return n}
function steer(m,f,ta,dt,turnK){let d=((ta-f.a+Math.PI*3)%(Math.PI*2))-Math.PI;const look=f.L*.9+10;
 // keep off the banks: probe ahead, pick the nearest free direction
 const DQ=f.want?wet:deep,lk=f.want?Math.min(look,Math.hypot(f.want.x-f.x,f.want.y-f.y)):look;   /* the fish going to the bobber may come close to the bank */
 const ok=a=>DQ(m,f.x+Math.cos(a)*lk,f.y+Math.sin(a)*lk)&&DQ(m,f.x+Math.cos(a)*lk*.5,f.y+Math.sin(a)*lk*.5);
 if(!ok(f.a+d*.3)){let best=null;for(const s of [.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){if(ok(f.a+s)){best=s;break}}d=best==null?Math.PI:best;f.slow=1}else f.slow=0;
 const max=(turnK||1.4)*dt;f.va+=(Math.max(-max,Math.min(max,d))-f.va)*Math.min(1,dt*5);f.a+=f.va}
function tickFish(S,C,dt,t){const m=S.m,V=view();const FS=window.__FISHING,st=FS&&FS.st,bob=st&&st.bob&&wet(m,st.bob.x,st.bob.y)?st.bob:null;
 // fishing: scatter on landing, one shadow comes to the bobber before the bite
 if(bob){if(st._fs271!==st.tCast){st._fs271=st.tCast;S.app=null;for(const f of S.fish){const d=Math.hypot(f.x-bob.x,f.y-bob.y);if(d<LOOK.fleeR){f.flee=1.3;f.fa=Math.atan2(f.y-bob.y,f.x-bob.x);X.stats.scatter++}}}
   const left=st.ph==='wait'?(st.tCast+(st.wait||0))-t:0;
   if(!S.app&&((st.ph==='wait'&&left<3)||st.ph==='bite'||st.ph==='reel')){let b=null,bd=1e9;for(const f of S.fish){if(f.lead||f.big)continue;const d=Math.hypot(f.x-bob.x,f.y-bob.y);if(d<bd&&d<520){bd=d;b=f}}if(b){S.app=b;b.want=bob;X.stats.approach++}}}
 else if(S.app){S.app.want=null;S.app=null}
 /* the hero walking close to the water scares the shadows within LOOK.fleeR */
 {const mv=S.lp?Math.hypot(P.x-S.lp[0],P.y-S.lp[1]):0;S.lp=[P.x,P.y];if(mv>.8)for(const f of S.fish){if(f.flee<=0&&!f.want&&Math.hypot(f.x-P.x,f.y-(P.y+6))<LOOK.fleeR){f.flee=1;f.fa=Math.atan2(f.y-P.y,f.x-P.x)}}}
 for(const f of S.fish){f.ph+=dt*(f.flee>0?16:7);
  let ta=f.a,sp=f.sp;
  if(f.flee>0){f.flee-=dt;ta=f.fa;sp*=3}
  else if(f.want){const dx=f.want.x-f.x,dy=f.want.y-f.y,d=Math.hypot(dx,dy);ta=Math.atan2(dy,dx);sp=d<f.L*.6?0:Math.min(sp*2.2,d*1.8);if(d<f.L*.9){f.a+=Math.sin(t*3)*.004}}
  else if(f.lead&&S.fish.indexOf(f.lead)>=0&&f.lead.flee<=0){const L=f.lead,tx=L.x+Math.cos(L.a+f.off[0])*f.off[1],ty=L.y+Math.sin(L.a+f.off[0])*f.off[1],dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy);ta=Math.atan2(dy,dx);sp=Math.min(L.sp*1.6,L.sp*.6+d*1.2);if(d<4)ta=L.a}
  else{f.wt=(f.wt||0)-dt;if(f.wt<=0){f.wt=rnd(1.5,4.5);f.circ=Math.random()<.45?(Math.random()<.5?-1:1):0;f.R=rnd(LOOK.circleR[0],LOOK.circleR[1])*(C.sz||1);f.goal=f.a+rnd(-1.2,1.2)}ta=f.circ?f.a+f.circ*Math.min(1.2,(f.v/f.R)*.6):f.goal;   /* circling: turn rate v/R */sp*=(.75+.25*Math.sin(t*.7+f.ph*.1))}
  steer(m,f,ta,dt,f.flee>0?3:1.4);if(f.slow)sp*=.5;f.v+=(sp-f.v)*Math.min(1,dt*2.5);
  const nx=f.x+Math.cos(f.a)*f.v*dt,ny=f.y+Math.sin(f.a)*f.v*dt;if(wet(m,nx,ny)){f.x=nx;f.y=ny}else f.v*=.3}
 // retire fish far outside the view (fade), keep the count near the cap
 const pad=380;S.fish=S.fish.filter(f=>{const out=f.x<V.x0-pad||f.x>V.x1+pad||f.y<V.y0-pad||f.y>V.y1+pad;if(out&&!f.gone)f.gone=t;if(!out)f.gone=0;return !(f.gone&&t-f.gone>1.5)||f===S.app});
 const gq=(typeof G!=='undefined'&&G.gfx)||'high',cap=X.cap[gq]|0,want=C.dyn?{s:1,g:1}:gq==='med'?{s:1,g:1}:{s:LM().singles||LOOK.singles,g:LM().schools||LOOK.schools};
 const vis=S.fish.filter(f=>f.x>V.x0-60&&f.x<V.x1+60&&f.y>V.y0-60&&f.y<V.y1+60).length;
 if(cap>0&&vis<cap&&t-(S.t||0)>(S.fish.length?.7:0)){S.t=t;spawn(S,V,C,want)}
 if(cap===0)S.fish.length=0;X.stats.fish=S.fish.length}
function drawFish(c,S,t){const s=sprite(),V=view();
 for(const f of S.fish){if(f.x<V.x0-80||f.x>V.x1+80||f.y<V.y0-80||f.y>V.y1+80)continue;
  const age=t-f.born,fade=Math.min(1,age/1.2)*(f.gone?Math.max(0,1-(t-f.gone)/1.5):1);if(fade<.02)continue;
  const al=(LM().alpha||LOOK.alpha)*fade,L=f.L,W=L*.47,wag=Math.sin(f.ph)*(f.v>2||f.want?.32:.12);
  c.save();c.globalAlpha=al;c.translate(f.x,f.y);c.scale(1,.8);c.rotate(f.a+wag*.12);
  c.drawImage(s.b,-L*.62,-W*.5,L*1.25,W);
  c.translate(-L*.37,0);c.rotate(wag);c.drawImage(s.t,-L*.44,-L*.22,L*.44,L*.44);
  c.restore()}}
/* ---------- hooks ---------- */
let last=0;
function frame(Z){try{if(typeof G==='undefined'||G.state!=='play'||!P)return;const z=G.zone;const C=CFG[z];if(!C)return;const S=ensure(z);if(!S)return;
  const t=now(),dt=Math.min(.05,Math.max(0,t-last||0));last=t;if(cur!==S){cur=S;S.fish.length=0}
  tickFish(S,C,dt,t);if(z!=='house_platform'){const SBx=window.STREAMBED272,bed=!!(SBx&&SBx.on&&SBx.back(ctx));drawFish(ctx,S,t);if(bed)SBx.front(ctx)}X.stats.draws++}catch(e){ERR('frame',e)}}
/* drawn at drawBeacons(): after the ground painting, the moving-water layers (surfaceFx) and the ground-layer props (Map 4 stream), before bridges / props / hero (y-sorted) */
try{const _b=drawBeacons;drawBeacons=function(){frame();return _b.apply(this,arguments)}}catch(e){ERR('hook drawBeacons',e)}
/* ---------- yard pond: clear water with a visible bed (Art pondbed_pack_r1, DeaRz OK 27 Nov 09:08), ?pondbed=off = shadows only ----------
   Layers inside the pond's water_poly, drawn right after the pond picture (the pond is a y-sorted decor prop 'housedeco'):
   bed picture -> mossy rocks -> back seaweed (faded) -> fish shadows -> front seaweed (faded) -> clear water surface (light teal veil).
   The fishing bobber / ripples are drawn later by the fishing module, so they stay on top. No light rays, no caustics.
   Seaweed sway (code): the sprite is drawn in 1 px rows, each row shifted by A*sin(2*pi*t/T + phase) * h^1.6 (h = 0 at the root, 1 at the tip): root fixed, tip moves most,
   period LOOK.seaweedT (x0.92-1.08 per clump), tip LOOK.seaweedTip px (x0.8-1), own phase per clump. Placement (pond-local px from the water centre, 1x): 1 rock group, 3 back clumps, 2 front clumps. */
const PB=X.pondbed={on:!/[?&]pondbed=off\b/.test(Q),err:null,draws:0,
 items:[{k:'rocks_moss',x:-26,y:-5,back:1,T:1},{k:'seaweed_big_faded',x:-34,y:4,back:1,A:1,T:1,ph:0},{k:'kelp_faded',x:20,y:-9,back:1,A:1,T:1.08,ph:1.7},{k:'seaweed_small_faded',x:33,y:-2,back:1,A:.8,T:.92,ph:3.1},
        {k:'seaweed_small_faded',x:-6,y:15,A:.8,T:.96,ph:.9},{k:'seaweed_big_faded',x:28,y:16,A:1,T:1.05,ph:2.4}]};
const PBD=window.__PONDBED271||{},PBDATA=PBD.data||{},PBMETA=PBD.meta||{};
const PBI={};function pbImg(k){if(PBI[k])return PBI[k];const s=PBDATA[k];if(!s)return null;const im=new Image();im.src=s;return PBI[k]=im}
const okI=im=>!!(im&&im.complete&&im.naturalWidth);
function sway(c,k,x,y,t,A,T,ph){const im=pbImg(k),m=PBMETA[k];if(!okI(im)||!m)return;const w=m.w/2,h=m.h/2,ax=m.a[0]/2,ay=m.a[1]/2,s=Math.sin(t*6.2832/T+ph);
 if(!A){c.drawImage(im,x-ax,y-ay,w,h);return}
 const rows=Math.ceil(h);for(let r=0;r<rows;r++){const sy0=r*2,sh=Math.min(2,m.h-sy0);if(sh<=0)break;const hy=Math.max(0,(ay-r)/ay),off=A*s*Math.pow(hy,1.6);c.drawImage(im,0,sy0,m.w,sh,x-ax+off,y-ay+r,w,sh/2)}}
function pondLayers(c,p,poly,S,t){const it=HOUSE.items.fishPond,dd=__HOUSE_DECOR.items.fishPond,ax=it.ax,ay=it.ay,sx=(it.sw||it.w)/(dd.w||125),sy=(it.sh||it.h)/(dd.h||71),fl=(p.f|0)<0?-1:1;
 const cx=p.x+(dd.water_centre[0]-ax)*sx*fl,cy=p.y+(dd.water_centre[1]-ay)*sy;
 c.save();c.beginPath();poly.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.clip();
 if(PB.on){const bed=pbImg('bed');if(okI(bed)){const bw=bed.naturalWidth/2,bh=bed.naturalHeight/2;c.drawImage(bed,cx-bw/2,cy-bh/2,bw,bh)}
  for(const q of PB.items)if(q.back)sway(c,q.k,cx+q.x*fl,cy+q.y,t,q.A&&q.A*LOOK.seaweedTip,q.T*LOOK.seaweedT,q.ph)}
 if(S&&S.fish.length){const keep=S.fish;S.fish=keep.filter(f=>pip(poly,f.x,f.y));drawFish(c,S,t);S.fish=keep}
 if(PB.on){for(const q of PB.items)if(!q.back)sway(c,q.k,cx+q.x*fl,cy+q.y,t,q.A&&q.A*LOOK.seaweedTip,q.T*LOOK.seaweedT,q.ph);
  /* clear water surface: a light teal veil, a little deeper toward the middle */
  const g=c.createRadialGradient(cx,cy,4,cx,cy,60);g.addColorStop(0,'rgba(40,150,170,'+(LOOK.tint*1.4).toFixed(3)+')');g.addColorStop(1,'rgba(90,190,200,'+(LOOK.tint*.8).toFixed(3)+')');c.fillStyle=g;c.fillRect(cx-70,cy-40,140,80);PB.draws++}
 c.restore()}
try{const _dp=drawProp;drawProp=function(p){const r=_dp.apply(this,arguments);try{if(p&&p.t==='housedeco'&&G.zone==='house_platform'){const pl=((HOUSE.state().placed)||[]).find(o=>o&&o.id==='fishPond'&&(o.uid===p.uid||(Math.abs(o.x-p.x)<1&&Math.abs(o.y-p.y)<1)));
   if(pl){const S=X.maps.house_platform,it=HOUSE.items.fishPond,dd=__HOUSE_DECOR.items.fishPond,sx=(it.sw||it.w)/(dd.w||125),sy=(it.sh||it.h)/(dd.h||71),fl=(pl.f|0)<0?-1:1;
    const poly=dd.water_poly.map(q=>[pl.x+(q[0]-it.ax)*sx*fl,pl.y+(q[1]-it.ay)*sy]);pondLayers(ctx,pl,poly,S&&S.m?S:null,now());X.stats.yardDraw=(X.stats.yardDraw||0)+1}}}catch(e){ERR('yard draw',e)}return r}}catch(e){ERR('hook drawProp',e)}X.ready=true;
})();

