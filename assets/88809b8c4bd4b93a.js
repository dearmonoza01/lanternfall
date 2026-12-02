
/* ---- r289 / r289b M4FALLS289 (TEST ONLY). DeaRz 1 Dec 07:55 Bangkok: "แมพ4 ... ติดเรื่องเดียวคือน้ำตกมันไม่เนียนเลย".
   r287b drew the 3 painted falls as a still picture + thin 3 px light streaks sliding over it + solid foam ellipses at the foot.
   r289 (code only, no new art, Art's painted fall is the only texture):
   1. flow: the fall face is drawn again from the painted ground itself, scrolled down with two phase-shifted layers that cross-fade
      (each layer resets only while its weight is 0, so no jump), sub-pixel positions, through a feathered mask.
   2. foot: churning foam = soft radial blobs + the game's foam rings + soft rising mist. 3. the r287b streaks are not drawn.
   r289b (DeaRz 1 Dec 09:04 Bangkok, red box on the falling water: "แก้ใหม่ตัดแค่ตรงน้ำอย่าเอาขอบหินไปด้วย"):
      the r289 mask was a feathered rectangle, so the rock walls at the sides scrolled with the water. Now the mask is built per pixel
      from the painted ground: water = blue/cyan or white-foam pixels; rock / moss / bush pixels = 0. The mask is eroded 4 BG px inward
      from every non-water pixel and feathered inward only (never past the water's own edge). The scrolled source carries water pixels
      only (rock is transparent in it), so no rock pixel ever moves, and rock spurs inside the fall stay still. Top = crest line,
      bottom = where the foam starts. The foot foam/rings/mist are drawn through the same water mask, so they never cover the rock walls.
   Flags: ?m4fallmask=off = r289 rectangle mask; ?m4falls2=off = r287b falls; ?m4falls=off = no fall FX. Debug: window.M4FALLS289 ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M4FALLS289={ver:'r289b',on:!/[?&]m4falls2=off\b/.test(Q),pix:!/[?&]m4fallmask=off\b/.test(Q),err:null,stats:{draws:0,ms:0,builds:0},cfg:{D:56,T:1.05,strength:.9,foam:11,erode:4,blur:2}};
const B=window.M4FIX287B;
if(!X.on)return;
if(!B||!B.on||!B.falls||typeof PROP_DEFS==='undefined'||!PROP_DEFS.m4gFallFx||!B.FALLS){X.on=false;X.err='no r287b falls';return}
const FALLS=B.FALLS,A=window.__M4T_ART||{},M4=window.__M4T||{};
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[M4FALLS289]',w,e)}catch(_){}};
const tnow=()=>performance.now()/1000;
const img=k=>{const a=A[k];if(!a)return null;M4.art=M4.art||{};if(!M4.art[k]){const i=new Image();i.decoding='async';i.src=a.src;M4.art[k]=i}const i=M4.art[k];return i.complete&&i.naturalWidth?i:null};
function ringAt(c,k,x,y,ph,sc){const a=A[k],im=img(k);if(!im)return;const t=tnow();for(let i=0;i<2;i++){const q=(t/2.8+i*.5+ph)%1,z=sc*(.9+.12*q);c.save();c.globalAlpha*=(1-q)*.75;c.translate(x,y);c.scale(z,z);c.drawImage(im,-a.gw/2,-a.gh/2,a.gw,a.gh);c.restore()}}
const scl=()=>{const g=window.__M4G287;return (g&&g.scale)||1.25};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const isWater=(r,g,b)=>(b>=r+28&&g>=r+5)||(r>185&&g>205&&b>215&&b>=r-4);
/* ---- r289 rectangle mask (kept for ?m4fallmask=off) ---- */
function rectMask(g){const m=cv(g.mw,g.mh),mc=m.getContext('2d'),Y=v=>Math.min(1,Math.max(0,(v-g.top)/g.rh));
  const vg=mc.createLinearGradient(0,0,0,g.mh);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(Y(g.crest),'rgba(255,255,255,0)');vg.addColorStop(Y(g.crest+g.h*.14),'rgba(255,255,255,1)');
  vg.addColorStop(Y(g.y1-g.h*.07),'rgba(255,255,255,1)');vg.addColorStop(1,'rgba(255,255,255,0)');mc.fillStyle=vg;mc.fillRect(0,0,g.mw,g.mh);
  mc.globalCompositeOperation='destination-in';const hg=mc.createLinearGradient(0,0,g.mw,0);
  hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(.09,'rgba(255,255,255,1)');hg.addColorStop(.91,'rgba(255,255,255,1)');hg.addColorStop(1,'rgba(255,255,255,0)');
  mc.fillStyle=hg;mc.fillRect(0,0,g.mw,g.mh);return m}
/* ---- r289b per-pixel water mask over the whole fall + foot box ---- */
function waterMasks(g){const k=g.k,C=X.cfg;
  const bx0=Math.floor(g.x0*k),by0=Math.floor((g.top-C.D)*k),bw=Math.ceil(g.w*k),bh=Math.ceil((g.fbot-(g.top-C.D))*k);
  const id=BG.getContext('2d').getImageData(bx0,by0,bw,bh),d=id.data,n=bw*bh,M=new Uint8Array(n);
  for(let i=0;i<n;i++){const j=i*4;M[i]=isWater(d[j],d[j+1],d[j+2])?1:0}
  /* drop tiny water specks (blue moss highlights etc.): a pixel needs >= 5 water pixels in its 3x3 */
  const M2=new Uint8Array(n);for(let y=1;y<bh-1;y++)for(let x=1;x<bw-1;x++){const i=y*bw+x;if(!M[i])continue;let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)s+=M[i+dy*bw+dx];M2[i]=s>=5?1:0}
  /* erode r px (separable min) */
  const r=C.erode;let E=M2;for(const dir of [0,1]){const O=new Uint8Array(n);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let v=1;for(let q=-r;q<=r&&v;q++){const xx=dir?x:x+q,yy=dir?y+q:y;if(xx<0||yy<0||xx>=bw||yy>=bh||!E[yy*bw+xx])v=0}O[y*bw+x]=v}E=O}
  const raw=cv(bw,bh),ero=cv(bw,bh);const ri=raw.getContext('2d').createImageData(bw,bh),ei=ero.getContext('2d').createImageData(bw,bh);
  const src=cv(bw,bh),si=src.getContext('2d').createImageData(bw,bh);
  for(let i=0;i<n;i++){const j=i*4;ri.data[j]=ri.data[j+1]=ri.data[j+2]=255;ri.data[j+3]=M2[i]?255:0;ei.data[j]=ei.data[j+1]=ei.data[j+2]=255;ei.data[j+3]=E[i]?255:0;
    si.data[j]=d[j];si.data[j+1]=d[j+1];si.data[j+2]=d[j+2];si.data[j+3]=M2[i]?255:0}
  raw.getContext('2d').putImageData(ri,0,0);ero.getContext('2d').putImageData(ei,0,0);src.getContext('2d').putImageData(si,0,0);
  /* inward feather: blur the eroded mask, then keep it inside the raw water mask */
  const fin=cv(bw,bh),fc=fin.getContext('2d');fc.filter='blur('+C.blur+'px)';fc.drawImage(ero,0,0);fc.filter='none';fc.globalCompositeOperation='destination-in';fc.drawImage(raw,0,0);
  X.stats.builds++;
  return {bx0,by0,bw,bh,src,fin,waterPx:M2.reduce((a,b)=>a+b,0),erodedPx:E.reduce((a,b)=>a+b,0)}}
/* per fall geometry */
const GEO={};
function geo(i){let g=GEO[i];const k=scl();if(g&&g.k===k&&(!X.pix||g.wm))return g;const f=FALLS[i],[x0,y0,x1,y1]=f.fall,w=x1-x0,h=y1-y0,C=X.cfg;
  g={k,i,x0,y0,x1,y1,w,h,crest:y0+h*.18,top:y0+h*.08,bot:y1+12,fbot:f.foam[3]+6};g.rh=g.bot-g.top;g.mw=Math.max(2,Math.round(w*k));g.mh=Math.max(2,Math.round(g.rh*k));
  if(X.pix){if(typeof BG==='undefined'||!BG||!BG.width)return null;
    try{g.wm=waterMasks(g)}catch(e){ERR('mask',e);X.pix=false}}
  if(X.pix&&g.wm){const W=g.wm,Y=v=>(v-(g.top-C.D))*k;   /* rows in the mask box */
    /* flow mask (in mask-box px): fin x vertical band crest -> foam start */
    const fm=cv(W.bw,W.bh),fc=fm.getContext('2d');const vg=fc.createLinearGradient(0,0,0,W.bh),Hh=W.bh,P=v=>Math.min(1,Math.max(0,Y(v)/Hh));
    vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(P(g.crest-h*.01),'rgba(255,255,255,0)');vg.addColorStop(P(g.crest+h*.06),'rgba(255,255,255,1)');
    vg.addColorStop(P(y1-h*.05),'rgba(255,255,255,1)');vg.addColorStop(P(y1+2),'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(255,255,255,0)');
    fc.fillStyle=vg;fc.fillRect(0,0,W.bw,W.bh);fc.globalCompositeOperation='destination-in';fc.drawImage(W.fin,0,0);g.flowMask=fm;
    /* foot mask: fin x band from just above the plunge line to the foam box bottom */
    const om=cv(W.bw,W.bh),oc=om.getContext('2d');const og=oc.createLinearGradient(0,0,0,W.bh);
    og.addColorStop(0,'rgba(255,255,255,0)');og.addColorStop(P(y1-h*.10),'rgba(255,255,255,0)');og.addColorStop(P(y1-h*.03),'rgba(255,255,255,1)');og.addColorStop(1,'rgba(255,255,255,1)');
    oc.fillStyle=og;oc.fillRect(0,0,W.bw,W.bh);oc.globalCompositeOperation='destination-in';oc.drawImage(W.fin,0,0);g.footMask=om;
    g.tmp=cv(W.bw,W.bh);g.tx=g.tmp.getContext('2d')}
  else{g.mask=rectMask(g);g.tmp=cv(g.mw,g.mh);g.tx=g.tmp.getContext('2d')}
  GEO[i]=g;return g}
function flow(c,i,t){if(typeof BG==='undefined'||!BG||!BG.width)return;const g=geo(i);if(!g)return;const k=g.k,C=X.cfg,tx=g.tx;
  tx.globalCompositeOperation='source-over';tx.globalAlpha=1;tx.clearRect(0,0,g.tmp.width,g.tmp.height);tx.globalCompositeOperation='lighter';tx.imageSmoothingEnabled=true;
  if(g.wm){const W=g.wm;
    for(const L of [0,.5]){const p=((t/C.T)+L+i*.31)%1,wgt=1-Math.abs(2*p-1),s=p*C.D*k;tx.globalAlpha=wgt;tx.drawImage(W.src,0,s)}   /* water-only source, slid down s px */
    tx.globalAlpha=1;tx.globalCompositeOperation='destination-in';tx.drawImage(g.flowMask,0,0);
    c.save();c.globalAlpha=C.strength;c.imageSmoothingEnabled=true;c.drawImage(g.tmp,W.bx0/k,W.by0/k,W.bw/k,W.bh/k);c.restore();return}
  for(const L of [0,.5]){const p=((t/C.T)+L+i*.31)%1,wgt=1-Math.abs(2*p-1),s=p*C.D;tx.globalAlpha=wgt;tx.drawImage(BG,g.x0*k,(g.top-s)*k,g.w*k,g.rh*k,0,0,g.mw,g.mh)}
  tx.globalAlpha=1;tx.globalCompositeOperation='destination-in';tx.drawImage(g.mask,0,0);
  c.save();c.globalAlpha=C.strength;c.imageSmoothingEnabled=true;c.drawImage(g.tmp,g.x0,g.top,g.w,g.rh);c.restore()}
function footDraw(c,i,t){const f=FALLS[i],[x0,,x1]=f.fall,w=x1-x0,cx=(x0+x1)/2,fy=f.fall[3]+4,fw=f.foam[2]-f.foam[0],fcx=(f.foam[0]+f.foam[2])/2;
  const nr=Math.max(2,Math.round(w/60)),fa=A['ring-foam-thick'],fs=fa?Math.min(60,w/nr*1.1)/fa.gw:1,rw=fa?fa.gw*fs:40,ra=x0+rw*.5,rb=x1-rw*.5;
  for(let j=0;j<nr;j++)ringAt(c,'ring-foam-thick',nr>1?ra+(rb-ra)*j/(nr-1):cx,fy,(j*.37+i*.23)%1,fs);
  c.save();c.globalCompositeOperation='lighter';
  const n=X.cfg.foam;for(let j=0;j<n;j++){const q=(t*.8+j/n+i*.17)%1,x=x0+w*((j+.5)/n)+Math.sin(t*2.1+j*1.7)*5,y=fy+3-q*12,r=(w/n)*(.9+.5*q)+6;
    const gr=c.createRadialGradient(x,y,0,x,y,r);const a=.30*Math.sin(Math.PI*q);gr.addColorStop(0,`rgba(240,250,255,${a})`);gr.addColorStop(.55,`rgba(235,248,255,${a*.45})`);gr.addColorStop(1,'rgba(235,248,255,0)');
    c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)}
  for(let j=0;j<3;j++){const q=(t*.22+j/3)%1,x=fcx+(j-1)*fw*.28+Math.sin(t*.7+j)*6,y=fy-6-q*44,r=w*.30+q*w*.25,gr=c.createRadialGradient(x,y,1,x,y,r);
    gr.addColorStop(0,`rgba(225,245,255,${.13*Math.sin(Math.PI*q)})`);gr.addColorStop(1,'rgba(225,245,255,0)');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)}
  c.restore()}
function foot(c,i,t){const g=geo(i);if(!g||!g.wm){footDraw(c,i,t);return}
  /* draw the foot FX into the mask box (world -> box px), keep only the water, then put it on the map */
  const W=g.wm,k=g.k,tx=g.tx;tx.globalCompositeOperation='source-over';tx.globalAlpha=1;tx.clearRect(0,0,W.bw,W.bh);
  tx.save();tx.scale(k,k);tx.translate(-W.bx0/k,-W.by0/k);footDraw(tx,i,t);tx.restore();
  tx.globalCompositeOperation='destination-in';tx.drawImage(g.footMask,0,0);tx.globalCompositeOperation='source-over';
  c.save();c.drawImage(g.tmp,W.bx0/k,W.by0/k,W.bw/k,W.bh/k);c.restore()}
const D=PROP_DEFS.m4gFallFx,old=D.live;X.oldLive=old;
D.live=function(c,p){if(!X.on)return old.apply(this,arguments);const t0=performance.now();try{const i=p.m4fi;if(!FALLS[i])return;const t=tnow();flow(c,i,t);foot(c,i,t);X.stats.draws++}catch(e){ERR('draw',e)}X.stats.ms+=performance.now()-t0};
X.geo=geo;X.GEO=GEO;X.installed=true;
})();

