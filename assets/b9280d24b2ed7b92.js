
/* ---- r287c M4FIX287C (TEST ONLY; DeaRz 30 Nov 09:38 / 09:40 UTC while walking r287b: "วงบนทำไมฉากมันตัดกันแบบนั้น ต้นไม้ที่ลอยเอาออก ขีดสีดำตรงต้นไม้เอาออก",
   "น้ำไม่ขยับเลย แก้ใหม่"). Off with ?m4ground2=off (whole new Map 4); ?m4water=off = no moving water (item 4 only).
   1. black line on tree trunks: Map 4 trees were drawn in 2 pieces (crown 72 % / trunk) so the crown could fade when the hero walks behind; the seam between the
      2 pieces showed as a dark line. Now one piece (crown fade done on a scratch copy, then drawn once). Art's sprite is not changed.
   2. straight cut at the map edges: the camera may look 90 px past the top edge and 70 px past the sides; the old code filled that with a dark grass pattern
      that does not match the new painting. On the new Map 4 the camera stops at the top and side edges (the bottom keeps its 190 px so the south warp clears the HUD).
   3. trees standing in open ground (trunk foot on walkable meadow / path, not on the painted forest band) are hidden; + the edge trees right of the north warp.
   4. moving water: Art's water mask (deep 255) handed to the same moving-water code DeaRz passed on Map 11/12 and Map 1 r276 (waterfx-r2: surface wobble,
      2 caustic light layers, bank shimmer, sparkles; Map 1 strength .8); stream = flow layer pointing downstream (north -> south), south pool = slow drifting layer;
      shallows (128) and the 3 fall faces are left out of the wobble (soft edge, nothing on banks / rocks); + Map 1's faded swaying seaweed (streambed noBed).
   5. falls: the r287b streaks made clearly visible (more, brighter, faster) - still only inside the painted fall width, no strip drawn on top.
   Debug: window.M4FIX287C ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M4FIX287C={ver:'m4fix-r287c',on:!/[?&]m4ground2=off\b/.test(Q)&&!!window.M4G287&&M4G287.on,water:!/[?&]m4water=off\b/.test(Q),err:null,hiddenTrees:[],stats:{treeDraw:0,treeComp:0}};
if(!X.on)return;
const G4=window.M4G287,F7=window.M4FIX287B,M4=window.__M4T,A=window.__M4T_ART||{},ID=M4.id||'w22_map4_test',W=2000,H=4827,TT=.866;
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[M4FIX287C]',w,e)}catch(_){}};
const img=k=>{const a=A[k];if(!a)return null;M4.art=M4.art||{};if(!M4.art[k]){const i=new Image();i.decoding='async';i.src=a.src;M4.art[k]=i}const i=M4.art[k];return i.complete&&i.naturalWidth?i:null};
/* ---------- 1. trees in one piece ---------- */
let SC=null;
function liveTree1(c,p){const k=p.m4k,a=A[k],im=img(k);if(!im)return;X.stats.treeDraw++;const hT=a.gh/TT,fx=a.foot[0];
  let behind=!!P&&Math.abs(P.x-(p.x-fx+a.gw/2))<a.gw*.42&&P.y<p.y-6&&P.y>p.y-hT*.95;const lo=p.m4edge?.12:.5;
  if(p.m4edge&&P&&!behind)behind=Math.abs(P.x-(p.x-fx+a.gw/2))<a.gw*.55&&P.y<p.y+4&&P.y>p.y-hT*1.05;
  if(p.m4edge&&!behind&&typeof enemies!=='undefined'){const cx=p.x-fx+a.gw/2;for(const e of enemies)if(!e.dead&&Math.abs(e.x-cx)<a.gw*.5&&e.y<p.y+4&&e.y>p.y-hT*1.05){behind=true;break}}
  p.m4al=(p.m4al==null?1:p.m4al)+((behind?lo:1)-(p.m4al==null?1:p.m4al))*.15;
  const x0=p.x-fx,y0=p.y-(a.gh-3),al=p.m4al;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(p.m4edge||al>.995){c.globalAlpha*=p.m4edge?al:1;c.drawImage(im,x0,y0,a.gw,a.gh);c.restore();return}
  /* crown fades, trunk stays solid: composed once on a scratch copy, then ONE draw (no seam) */
  X.stats.treeComp++;const nw=im.naturalWidth,nh=im.naturalHeight;if(!SC){SC=document.createElement('canvas')}if(SC.width!==nw||SC.height!==nh){SC.width=nw;SC.height=nh}
  const g=SC.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,nw,nh);g.drawImage(im,0,0);
  const cut=nh*.72,gr=g.createLinearGradient(0,cut-6,0,cut+6);gr.addColorStop(0,'rgba(0,0,0,'+(1-al)+')');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,'+(1-al)+')';g.fillRect(0,0,nw,cut-6);g.fillStyle=gr;g.fillRect(0,cut-6,nw,12);g.globalCompositeOperation='source-over';
  c.drawImage(SC,x0,y0,a.gw,a.gh);c.restore()}
for(const k of Object.keys(PROP_DEFS))if(/^m4T_/.test(k)&&PROP_DEFS[k].live){PROP_DEFS[k].__live0=PROP_DEFS[k].live;PROP_DEFS[k].live=liveTree1}
/* ---------- 2. camera: no look past the top / side edges on the new Map 4 ---------- */
{const _c=clampCam;clampCam=function(){const r=_c.apply(this,arguments);try{if(G.zone===ID){const Z=ZONES[G.zone];if(Z.w>=VW)cam.x=Math.max(0,Math.min(Z.w-VW,cam.x));if(Z.h>=VH&&cam.y<0)cam.y=0}}catch(_){}return r}}
/* ---------- 3. trees on open ground ---------- */
const wk=(x,y)=>{const a=G4.walk;if(!a)return false;x|=0;y|=0;return x>=0&&y>=0&&x<W&&y<H&&a[y*W+x]===1};
function floating(p){if(p.x<15||p.x>W-15||p.y<40||p.y>H-40)return false;if(!wk(p.x,p.y))return false;let n=0;for(const d of [[12,0],[-12,0],[0,-12],[0,12]])if(wk(p.x+d[0],p.y+d[1]))n++;return n>=2}
const NWARP_TREES=[1300,40,1950,330];   /* the trees DeaRz circled right of the north warp */
{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==ID||!Array.isArray(out))return out;
  try{X.hiddenTrees=[];const res=[];for(const p of out){if(p&&typeof p.t==='string'&&/^m4T_/.test(p.t)){const nw=p.x>NWARP_TREES[0]&&p.x<NWARP_TREES[2]&&p.y>NWARP_TREES[1]&&p.y<NWARP_TREES[3];
      if(nw||floating(p)){X.hiddenTrees.push({t:p.t.slice(4),x:Math.round(p.x),y:Math.round(p.y),why:nw?'north warp (circled)':'open ground',moved:!!p.m4gS});continue}}res.push(p)}
    try{if(typeof G!=='undefined'&&G.zone===ID)setTimeout(()=>{try{buildSolids()}catch(_){}},0)}catch(_){}
    return res}catch(e){ERR('trees',e);return out}}}
/* ---------- 5. falls: clearly moving streaks ---------- */
const tnow=()=>performance.now()/1000;
if(F7&&F7.on&&F7.falls&&PROP_DEFS.m4gFallFx){const live0=PROP_DEFS.m4gFallFx.live,FALLS=F7.FALLS;
  PROP_DEFS.m4gFallFx.live=function(c,p){const f=FALLS[p.m4fi];if(!f)return;const t=tnow(),[x0,y0,x1,y1]=f.fall,w=x1-x0,ct=y0+Math.max(20,(y1-y0)*.18);
    c.save();c.beginPath();c.rect(x0+6,ct,w-12,y1-ct);c.clip();c.globalCompositeOperation='lighter';
    const n=Math.max(8,Math.round(w/9)),hh=y1-ct;
    for(let i=0;i<n;i++){const r1=((i*0.618034)%1),sp=150+90*r1,L=Math.max(30,hh*(.16+.12*((i*0.37)%1))),x=x0+8+(w-16)*((i+.5)/n)+Math.sin(t*1.7+i*2.3)*1.5,span=hh+L,yy=ct+((t*sp+r1*span)%span)-L;
      const g=c.createLinearGradient(0,yy,0,yy+L);g.addColorStop(0,'rgba(240,252,255,0)');g.addColorStop(.6,'rgba(240,252,255,.42)');g.addColorStop(1,'rgba(240,252,255,0)');c.fillStyle=g;c.fillRect(x-1.6,yy,3.2,L)}
    c.restore();
    /* foot foam + mist: the r287b recipe (game's ring-foam-thick + code puffs + mist) */
    const sh=c.save;try{c.save();c.beginPath();c.rect(x0-200,y1-4,w+400,400);c.clip();live0.call(this,c,Object.assign({},p,{__noStreak:1}));c.restore()}catch(_){}}}
/* ---------- 4. moving water ---------- */
if(X.water){
  /* fall faces + the 3 bridge decks (planks and rails, so no light net / wobble is painted over the wood) are left out */
  const FALLR=(F7&&F7.FALLS||[]).map(f=>[f.fall[0]-6,f.fall[1],f.fall[2]+6,f.foam[3]]).concat(((G4.spots&&G4.spots.BRG)||[]).map(b=>[b[0]-225,b[1]-110,b[0]+225,b[1]+75]));
  let URL_=null;
  function maskURL(){if(URL_)return URL_;const wm=G4.waterMask;if(!wm)return null;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const id=g.createImageData(W,H),d=id.data;
    for(let i=0,j=0;j<wm.length;i+=4,j++){let v=wm[j]>100?255:0;   /* deep + shallow: the effect ends at the painted bank line, not inside the water (a deep-only edge showed as a seam) */if(v){const x=j%W,y=(j/W)|0;for(const r of FALLR)if(x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]){v=0;break}}d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
    g.putImageData(id,0,0);URL_=c.toDataURL('image/png');return URL_}
  const POOLY=3880;   /* south pool starts below the lowest cliff */
  function setup(){try{const WF=window.__WATERFX;if(!WF||!WF.on||!WF._M){X.err='no waterfx';return true}if(!G4.waterMask)return false;
      if(!WF._M[ID])WF._M[ID]={key:ID,w:W,h:H,src:maskURL,isWater:r=>r>128,ok:()=>true,ext:1,k:.8};X.wf=WF._M[ID];
      /* streambed (Map 1 r276 recipe, noBed): faded swaying seaweed on the deep water */
      const SB=window.STREAMBED272;if(SB&&SB.on&&SB.maps&&!SB.maps[ID]){SB.maps[ID]={name:'Map 4 r287c painted stream',tile:'bed_full',noBed:1,water(){return {polys:deepQuads(),holes:[],line:null}}};if(SB.built)delete SB.built[ID]}
      return true}catch(e){ERR('water setup',e);return true}}
  function deepQuads(){const wm=G4.waterMask,out=[],S=8;for(let y=0;y<H-S;y+=S){let x=0;while(x<W){while(x<W&&!(wm[y*W+x]>200&&inFall(x,y)===false))x++;const s=x;while(x<W&&wm[y*W+x]>200&&!inFall(x,y))x++;if(x-s>=24)out.push([[s+6,y],[x-6,y],[x-6,y+S],[s+6,y+S]])}}return out}
  function inFall(x,y){for(const r of FALLR)if(x>=r[0]&&x<=r[2]&&y>=r[1]-20&&y<=r[3])return true;return false}
  /* flow: after the bake, the stream part (above the pool) moves downstream, the pool drifts slowly */
  function flowFix(){const M=X.wf;if(!M||M.state!=='ready'||M.m4flow)return false;try{const mw=M.mw,mh=M.mh,RS=mw/W,py=Math.floor(POOLY*RS);
      const mk=(f)=>{const c=document.createElement('canvas');c.width=mw;c.height=mh;const g=c.getContext('2d');const id=g.createImageData(mw,mh);for(let j=0;j<mw*mh;j++){if(f(j)){const i=j*4;id.data[i]=id.data[i+1]=id.data[i+2]=255;id.data[i+3]=255}}g.putImageData(id,0,0);return c};
      M.cm=mk(j=>M.water[j]&&((j/mw)|0)<py);M.pm=mk(j=>M.water[j]&&((j/mw)|0)>=py);M.flow={x:0,y:1};M.m4flow=1;X.flowSet=true;return true}catch(e){ERR('flow',e);return true}}
  {let n=0;const iv=setInterval(()=>{if(setup()||++n>600)clearInterval(iv)},200)}
  {let n=0;const iv=setInterval(()=>{if(flowFix()||++n>3000)clearInterval(iv)},300)}
}
/* ---------- 5b. fish shadows: FISHSHADOW271 builds its own 1/8 water grid; the 3 fall faces are cleared from it (r287b's stream filter did not reach it) ---------- */
{const FR=(F7&&F7.FALLS||[]).map(f=>[f.fall[0]-10,f.fall[1]-20,f.fall[2]+10,f.fall[3]+6]).concat(((G4.spots&&G4.spots.BRG)||[]).map(b=>[b[0]-225,b[1]-110,b[0]+225,b[1]+40])),inF=(x,y)=>FR.some(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]);
  setInterval(()=>{try{const FS=window.FISHSHADOW271;if(!FS||!FS.maps||typeof G==='undefined'||G.zone!==ID)return;const S=FS.maps[ID];if(!S||!S.m||S.m.__m4f)return;const m=S.m,k=m.W/m.w;let n=0;
    for(let j=0;j<m.w*m.h;j++){const x=(j%m.w+.5)*k,y=(((j/m.w)|0)+.5)*k;if(inF(x,y)){if(m.M&&m.M[j]){m.M[j]=0;n++}if(m.D&&m.D[j])m.D[j]=0}}
    if(Array.isArray(m.list))m.list=m.list.filter(q=>{if(typeof q==='number')return !inF((q%m.w+.5)*k,(((q/m.w)|0)+.5)*k);if(Array.isArray(q))return !inF(q[0]*(q[0]<m.w?k:1),q[1]*(q[1]<m.h?k:1));if(q&&q.x!=null)return !inF(q.x,q.y);return true});
    if(Array.isArray(S.fish))S.fish=S.fish.filter(f=>!(f&&f.x!=null&&inF(f.x,f.y)));m.__m4f=1;X.fishCleared=n}catch(e){ERR('fish',e)}},500)}
/* ---------- 6. ground swap: a denser Art ground with the SAME layout only needs __M4G287.ground (new image) + __M4G287.scale (painted px per world px).
   The background canvas is then W*scale x H*scale with BGS=scale (the engine draws it back at world size); masks, anchors, props, collision stay in world px. ---------- */
{const D=window.__M4G287,S=+(D&&D.scale)||1;X.groundScale=S;
  if(S!==1){const gi=new Image();gi.decoding='async';let BGc=null;const paint=()=>{if(BGc&&gi.complete&&gi.naturalWidth){const g=BGc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(gi,0,0,BGc.width,BGc.height);X.groundPainted=[gi.naturalWidth,gi.naturalHeight]}};gi.onload=paint;gi.src=D.ground;
    const _g=genBG;genBG=function(zid){const r=_g.apply(this,arguments);if(zid!==ID)return r;try{if(r&&r.getContext&&r.width>1){r.width=1;r.height=1}}catch(_){}/* r287d: the r287 1:1 canvas is not used at scale!=1 - release its 38.6 MB */const c=document.createElement('canvas');c.width=Math.round(W*S);c.height=Math.round(H*S);const g=c.getContext('2d');g.fillStyle='#5f8f3a';g.fillRect(0,0,c.width,c.height);BGS=S;BGc=c;paint();return c}}}
X.installed=true;
})();

