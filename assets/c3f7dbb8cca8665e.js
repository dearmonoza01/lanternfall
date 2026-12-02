
/* ---- r272 STREAMBED272 (TEST ONLY, ?streambed=off = r271 behaviour). DeaRz 27 Nov 2026 09:32 UTC (r271 pictures): "ทำไมลำธารไม่เป็นน้ำใสเห็นหินดินสาหร่ายในน้ำ" + 09:18 Map 1 first.
   Clear stream water with a visible bed on the WHOLE Map 1 stream, ported from Art's demo map1_clearwater_demo_r1.html (MD5 e83c523b6098e9b72789f4672a26640c):
   - bed = Art's pondBed_full (pondbed_pack_r1) mirrored 2 x 2 into one seamless tile (exactly the demo's 1040 x 414 'bed'), repeated over the water;
     the demo's clear-water tint rgba(40,150,160,.20) is laid on the bed (under rocks, seaweed and fish), as in the demo;
   - 3 mossy rocks + 9 faded seaweed clumps per demo view (900 x 800 demo px), half of the clumps in front of the fish; clump scale .9-1.3, rock scale 1-1.5;
     sway = 2 px slices shifted by sin(2*pi*t/2.6 + phase + row*.03) * 5 px * (1 - row/h)^1.5 (root fixed, tip moves most) - the demo's code;
   - variant A (?streamwater=a): the demo's tint .20 + 6 soft surface ripple lines (alpha .10, drifting 7 px/s), kept inside the water;
   - variant B (default): Map 12 water = the bed multiplied by teal rgb(40,185,185) + a teal glow rgb(9,161,159) at .24 ('screen') - Art's Map 12 colour; a plain .32 overlay made the bed murky + the Map 11/12 moving-water code (waterfx-r2:
     surface wobble, two drifting light-net (caustic) layers, bank shimmer, sparkles) drawn on top of bed + seaweed + fish, its strength x CFG.fxStrength;
   - everything clipped by the water area with a soft 3 px edge so the banks stay clean.
   Demo px -> world: the demo's 900 x 800 view shows the stream about 230 demo px wide; the game stream is about 150 px wide -> one demo px = CFG.k (.65) world px.
   Art pictures are 2x px: drawn at <= 1 of their pixels (never upscaled), no code-drawn rocks or plants.
   Layer order (drawBeacons, ground pass, so bridges / props / hero stay on top): bed + tint + rocks (pre-rendered once per map) -> back seaweed -> fish shadows
   (FISHSHADOW271) -> front seaweed -> ripple lines. ประหยัด graphics: static bed, seaweed without sway, no ripple lines.
   Data driven: SB.maps[zone] = {water(), tile, ...}; Maps 4, 5, 10, 11, 12 = config only, when Art's stream tiles (row 435) arrive. Debug: window.STREAMBED272 ---- */
(function(){'use strict';
const Q=String(location.search);
const SB=window.STREAMBED272={on:!/[?&]streambed=off\b/.test(Q),ver:'r272',err:null,maps:{},built:{},stats:{builds:0,draws:0,clumps:0,rocks:0}};
if(!SB.on)return;
const ERR=(w,e)=>{SB.err=w+': '+((e&&e.message)||e);try{console.error('[STREAMBED272]',w,e)}catch(_){}};
const now=()=>performance.now()/1000;
const PB=window.__PONDBED271||{},DATA=PB.data||{},META=PB.meta||{};
/* ---- the demo's CFG (demo px) + the port's own numbers; one place ---- */
/* variant: ?streamwater=a (pond style: tint .20 + the demo's soft lines) | b (default: Map 12 water = tint (9,161,159) .32 from Art's measurement + the Map 11/12 moving-water code on top) */
const VAR=SB.variant=(/[?&]streamwater=a\b/.test(Q)?'a':'b');
const CFG=SB.cfg={k:.65,tint:VAR==='b'?.24:.20,tintRGB:VAR==='b'?[9,161,159]:[40,150,160],fxStrength:.8,tintMode:VAR==='b'?'clear':'over',mulRGB:[40,185,185],weeds:9,weedAmp:5,weedPeriod:2.6,weedScale:[.9,1.3],weedFront:.5,rocks:3,rockScale:[1,1.5],weedMargin:14,rockMargin:22,
 demoView:[900,800],ripples:6,rippleGap:140,rippleSpeed:7,rippleAlpha:.10,feather:3,seed:1};
const IMG={};function img(k){if(IMG[k])return IMG[k];const s=DATA[k];if(!s)return null;const im=new Image();im.src=s;return IMG[k]=im}
const ok=im=>!!(im&&im.complete&&im.naturalWidth);
function rng(seed){let s=seed>>>0||1;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}   // the demo's generator
/* ---- per-map config ---- */
SB.maps.sylva_lab={name:'Map 1',tile:'bed_full',paintWater:(r,g,b)=>g>140&&b>125&&r<130&&g-r>60,
 /* rim rocks (DeaRz 09:36: Map 12 looks better because the pool-edge rocks show): stand-in = Art rocks_moss until the row 435 rim pieces; data per map */
 rim:{pieces:['rocks_moss'],gap:[34,96],scale:[.7,1],inset:[-4,9],flip:.5,keepOut(x,y){try{const L=W22.sylva.layout,b=L.bridge;if(b&&x>b.deck_x[0]-40&&x<b.deck_x[1]+40&&Math.abs(y-b.centre[1])<90)return true;for(const r of Object.values(L.roads||{})){const P_=r&&r.pts;if(!P_)continue;for(const q of P_)if(Math.hypot(q[0]-x,q[1]-y)<60)return true}}catch(_){}return false}},
 water(){const A=typeof __slRiver==='function'?__slRiver():null;if(!A||!A.length)return null;const quads=[];
   for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1];quads.push([[a.x-a.nx*a.wl,a.y-a.ny*a.wl],[a.x+a.nx*a.wr,a.y+a.ny*a.wr],[b.x+b.nx*b.wr,b.y+b.ny*b.wr],[b.x-b.nx*b.wl,b.y-b.ny*b.wl]])}
   let holes=[];try{holes=W22.sylva.layout.shallow||[]}catch(_){}return {polys:quads,holes,line:A}}};
function bbox(polys){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const P of polys)for(const q of P){x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}return [Math.floor(x0)-8,Math.floor(y0)-8,Math.ceil(x1)+8,Math.ceil(y1)+8]}
function pathAll(g,polys){g.beginPath();for(const P of polys){if(!P||P.length<3)continue;P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}}
/* the demo's bed tile: pondBed_full mirrored 2 x 2 (seamless) */
function mirrorTile(im){const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');
 for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){g.save();g.translate(sx<0?w*2:0,sy<0?h*2:0);g.scale(sx,sy);g.drawImage(im,0,0);g.restore()}return c}
/* ---- build once per map ---- */
function build(z){const M=SB.maps[z];if(!M)return null;let B=SB.built[z];if(B)return B.ready?B:null;
 const tile=img('bed_full'),rk=img('rocks_moss'),W8=['seaweed_big_faded','seaweed_small_faded','kelp_faded'].map(img);if(!ok(tile)||!ok(rk)||!W8.every(ok))return null;
 const W=M.water();if(!W)return null;B=SB.built[z]={ready:false};SB.stats.builds++;
 try{const [x0,y0,x1,y1]=bbox(W.polys),w=x1-x0,h=y1-y0,k=CFG.k;
  const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.translate(-x0,-y0);return [c,g]};
  const [mc,mg]=mk();mg.fillStyle='#fff';pathAll(mg,W.polys);mg.fill('nonzero');if(W.holes&&W.holes.length){mg.globalCompositeOperation='destination-out';pathAll(mg,W.holes);mg.fill()}
  /* + the painted water of the map's own ground picture next to the stream (the painted river is wider than the centre-line data in places) */
  if(M.paintWater){try{const src=(typeof BG!=='undefined'&&BG&&BG.getContext)?BG:null,S0=typeof BGS!=='undefined'?BGS:1;if(src){const d=src.getContext('2d').getImageData(Math.round(x0*S0),Math.round(y0*S0),Math.round(w*S0),Math.round(h*S0)),id=mg.getImageData(0,0,w,h),sw=d.width;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=Math.min(d.width-1,Math.round(i*S0)),v=Math.min(d.height-1,Math.round(j*S0)),p=(v*sw+u)*4;if(M.paintWater(d.data[p],d.data[p+1],d.data[p+2])){const q=(j*w+i)*4;id.data[q]=id.data[q+1]=id.data[q+2]=id.data[q+3]=255}}
    mg.putImageData(id,0,0)}}catch(e){ERR('paint mask',e)}}
  const md=mg.getImageData(0,0,w,h).data,inW=(x,y)=>{const i=Math.round(x-x0),j=Math.round(y-y0);return i>=0&&j>=0&&i<w&&j<h&&md[(j*w+i)*4+3]>240},inWm=(x,y,m)=>inW(x,y)&&inW(x-m,y)&&inW(x+m,y)&&inW(x,y-m)&&inW(x,y+m);
  const [fc,fg]=mk();fg.setTransform(1,0,0,1,0,0);try{fg.filter='blur('+CFG.feather+'px)'}catch(_){}fg.drawImage(mc,0,0);fg.filter='none';
  /* bed: demo tile at k (2x art drawn at .65 of its pixels) + tint, then rocks; clipped by the soft mask */
  const T=M.noBed?null:mirrorTile(tile),[bc,bg]=mk();   /* r273: noBed = only seaweed + moving water on a painted stream */if(!M.noBed){bg.save();bg.scale(k,k);const pat=bg.createPattern(T,'repeat');bg.fillStyle=pat;bg.fillRect(x0/k,y0/k,w/k,h/k);bg.restore();}
  if(M.noBed){}else if(CFG.tintMode==='clear'){   /* clear water: the bed takes the water colour (multiply by a light teal), then a teal glow (screen) - the bed stays readable */
   bg.globalCompositeOperation='multiply';bg.fillStyle='rgb('+CFG.mulRGB.join(',')+')';bg.fillRect(x0,y0,w,h);bg.globalCompositeOperation='screen';bg.fillStyle='rgba('+CFG.tintRGB.join(',')+','+CFG.tint+')';bg.fillRect(x0,y0,w,h);bg.globalCompositeOperation='source-over'}
  else{bg.fillStyle='rgba('+CFG.tintRGB.join(',')+','+CFG.tint+')';bg.fillRect(x0,y0,w,h)}
  /* seeded layout, density per demo view along the stream */
  let area=0;for(let i=0;i<md.length;i+=4)if(md[i+3]>240)area++;const R=rng(CFG.seed);
  const viewArea=CFG.demoView[0]*CFG.demoView[1]*k*k,demoWater=.30;   // the demo view is ~30 % water
  const perArea=n=>Math.max(1,Math.round(area/(viewArea*demoWater)*n));
  const pick=(m)=>{for(let i=0;i<4000;i++){const x=x0+R()*w,y=y0+R()*h;if(inWm(x,y,m))return [x,y]}return null};
  const nR=M.noBed?0:perArea(CFG.rocks),rocks=[];for(let i=0;i<nR;i++){const p=pick(CFG.rockMargin*k);if(!p)continue;const sc=(CFG.rockScale[0]+R()*(CFG.rockScale[1]-CFG.rockScale[0]))*k,rw=rk.naturalWidth*sc,rh=rk.naturalHeight*sc;rocks.push(p);bg.drawImage(rk,p[0]-rw/2,p[1]-rh*.85,rw,rh)}
  bg.setTransform(1,0,0,1,0,0);bg.globalCompositeOperation='destination-in';bg.drawImage(fc,0,0);
  const nW=perArea(CFG.weeds),weeds=[];for(let i=0;i<nW;i++){const p=pick(CFG.weedMargin*k);if(!p)continue;weeds.push({x:p[0],y:p[1],im:W8[i%3],ph:R()*6.28,front:R()>CFG.weedFront,sc:(CFG.weedScale[0]+R()*(CFG.weedScale[1]-CFG.weedScale[0]))*k})}
  weeds.sort((a,b)=>a.y-b.y);SB.stats.clumps=weeds.length;SB.stats.rocks=rocks.length;
  const clip=new Path2D();for(const P of W.polys){if(!P||P.length<3)continue;P.forEach((q,i)=>i?clip.lineTo(q[0],q[1]):clip.moveTo(q[0],q[1]));clip.closePath()}
  /* variant B: hand the same water area to the Map 11/12 moving-water module (waterfx-r2) as a full-size mask */
  if(VAR==='b'){try{const ZW=ZONES[z].w,ZH=ZONES[z].h,mc2=document.createElement('canvas');mc2.width=ZW;mc2.height=ZH;const g2=mc2.getContext('2d');g2.fillStyle='#000';g2.fillRect(0,0,ZW,ZH);g2.drawImage(mc,x0,y0);   /* the same water area as the bed (data + painted water) */
    const url=mc2.toDataURL('image/png'),WF=window.__WATERFX;if(WF&&WF.on&&WF._M&&!WF._M[z])WF._M[z]={key:z,w:ZW,h:ZH,src:()=>url,isWater:(r)=>r>128,ok:()=>true,ext:1,k:CFG.fxStrength};B.fx=!!(WF&&WF.on&&typeof WF.draw==='function')}catch(e){ERR('fx mask',e)}}
  /* rim rocks along both banks, seeded, irregular gaps, partly in the water; not solid (walking unchanged); skipped at the bridge, roads and paths */
  const rimL=[];if(M.rim&&W.line){const RM=M.rim,R2=rng(CFG.seed+7),A=W.line;let s=0,next=0;for(let i=1;i<A.length;i++){s+=Math.hypot(A[i].x-A[i-1].x,A[i].y-A[i-1].y);if(s<next)continue;next=s+RM.gap[0]+R2()*(RM.gap[1]-RM.gap[0]);
    for(const side of [-1,1]){if(R2()<.25)continue;const q=A[i],wd=side>0?q.wr:q.wl,ins=RM.inset[0]+R2()*(RM.inset[1]-RM.inset[0]),x=q.x+side*q.nx*(wd-ins),y=q.y+side*q.ny*(wd-ins);if(RM.keepOut&&RM.keepOut(x,y))continue;
     const key=RM.pieces[(R2()*RM.pieces.length)|0],im=img(key);if(!ok(im))continue;const sc=RM.scale[0]+R2()*(RM.scale[1]-RM.scale[0]);rimL.push({im,x,y,sc,fl:R2()<RM.flip})}}}
  rimL.sort((a,b)=>a.y-b.y);SB.stats.rim=rimL.length;
  Object.assign(B,{ready:true,x0,y0,w,h,bed:bc,weeds,clip,area,rim:rimL})}catch(e){ERR('build '+z,e);B.err=e.message}
 return B.ready?B:null}
SB.build=build;SB.rebuild=()=>{SB.built={};try{const WF=window.__WATERFX;if(WF&&WF._M)for(const z in SB.maps)delete WF._M[z]}catch(_){}};
/* ---- per frame ---- */
function view(){try{return {x0:cam.x-40,y0:cam.y-60,x1:cam.x+VW+40,y1:cam.y+VH+60}}catch(_){return null}}
const low=()=>typeof G!=='undefined'&&G.gfx==='low';
function weed(c,wd,t){const im=wd.im,h=im.height*wd.sc,ww=im.width*wd.sc,sl=2,still=low();
 if(still){c.drawImage(im,wd.x-ww/2,wd.y-h,ww,h);return}
 for(let y=0;y<im.height;y+=sl){const kk=1-(y+sl)/im.height,off=Math.sin(t*6.283/CFG.weedPeriod+wd.ph+y*.03)*CFG.weedAmp*Math.pow(kk,1.5)*wd.sc;c.drawImage(im,0,y,im.width,sl,wd.x-ww/2+off,wd.y-h+y*wd.sc,ww,sl*wd.sc+.6)}}
function weeds(c,B,front,t){const V=view();c.save();c.clip(B.clip);for(const wd of B.weeds){if(!!wd.front!==front)continue;if(V&&(wd.x<V.x0||wd.x>V.x1||wd.y<V.y0||wd.y>V.y1))continue;weed(c,wd,t)}c.restore()}
SB.back=function(c){try{if(typeof G==='undefined')return false;const B=build(G.zone);if(!B)return false;const V=view();
  if(V){const sx=Math.max(B.x0,V.x0),sy=Math.max(B.y0,V.y0),ex=Math.min(B.x0+B.w,V.x1),ey=Math.min(B.y0+B.h,V.y1);if(ex>sx&&ey>sy)c.drawImage(B.bed,sx-B.x0,sy-B.y0,ex-sx,ey-sy,sx,sy,ex-sx,ey-sy)}else c.drawImage(B.bed,B.x0,B.y0);
  {const V2=view();for(const r of (B.rim||[])){if(V2&&(r.x<V2.x0||r.x>V2.x1||r.y<V2.y0||r.y>V2.y1))continue;const w=r.im.naturalWidth*r.sc,h=r.im.naturalHeight*r.sc;c.save();c.translate(r.x,r.y);if(r.fl)c.scale(-1,1);c.drawImage(r.im,-w/2,-h*.75,w,h);c.restore()}}   /* rim rocks: 2x art at <= 1 (scaled down only), some flipped */
  weeds(c,B,false,now());SB.stats.draws++;return true}catch(e){ERR('back',e);return false}};
SB.front=function(c){try{if(typeof G==='undefined')return;const B=SB.built[G.zone];if(!B||!B.ready)return;const t=now();weeds(c,B,true,t);
  if(VAR==='b'){const WF=window.__WATERFX;if(B.fx&&WF&&typeof WF.draw==='function'&&!low()){try{WF.draw()}catch(e){ERR('waterfx',e)}}return}
  if(low())return;const V=view();if(!V)return;c.save();c.clip(B.clip);c.globalAlpha=CFG.rippleAlpha;c.strokeStyle='#e8fffb';c.lineWidth=1.2;   // the demo's soft surface lines (not rays / caustics)
  const k=CFG.k,gap=CFG.rippleGap*k,yA=Math.max(B.y0,V.y0),yB=Math.min(B.y0+B.h,V.y1),xA=Math.max(B.x0,V.x0),xB=Math.min(B.x0+B.w,V.x1);
  for(let base=Math.floor((yA-t*CFG.rippleSpeed*k)/gap)*gap;base<yB+gap;base+=gap){const yy=base+t*CFG.rippleSpeed*k,i=Math.round(base/gap);c.beginPath();for(let x=xA;x<=xB;x+=12*k){const y=yy+Math.sin(x/k*.03+t*.8+i)*2.4*k;x===xA?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  c.restore()}catch(e){ERR('front',e)}};
if(!(window.FISHSHADOW271&&FISHSHADOW271.on)){try{const _b=drawBeacons;drawBeacons=function(){try{if(G.state==='play'&&SB.back(ctx))SB.front(ctx)}catch(_){}return _b.apply(this,arguments)}}catch(e){ERR('hook',e)}}
SB.ready=true;
})();

