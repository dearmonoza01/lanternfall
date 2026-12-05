

/* ---- r274 = r273 M1G273 with Art's SHARP Map 1 ground (map1sharp_pack_r1, WebP .95) and the stream / collision re-cut from its 3-level mask (255 deep, 128 shallow band; both walk-blocked);
   + 10-14 extra small/medium Art rocks on land (fixed list below). (TEST ONLY, ?m1ground2=off = r272 Map 1 exactly). DeaRz passed the new Map 1 ground + rock props (Art thread, 27 Nov) and asked
   "ลองใส่จริงให้ดูหน่อย". Map 1 (sylva_lab) only; other maps untouched.
   1. ground = Art's map1_ground_r6_preview_3600x1800.jpg drawn 1:1 into the map background (BGS 1, not resampled). The old painter still runs first
      (its side effects - lights, caches - stay), its picture is replaced.
   2. stream = the deep channel of Art's water mask (measured every 6 px, see the data file); collision = that + 25 px pale shallows (walk-blocked)
      via the patched centre line (slRiver), so the river solids, the fishing water (WATERFISH256) and the stream fords/bridge rules all follow the new stream.
   3. old stream rocks removed with their collision: every svChCR*_bank rock (15, the river boulders at ~(2600,380), (2605,814), (2730,1400) and the bank group
      at ~(2870,1700)) + the 2 svChCR3_rkt slabs of that group. r272's interim stream bed, tint and 45 rim rocks are off on Map 1 (painted banks now).
   4. the other grey svChCR*_rkt rocks -> Art's m1Rock01-20 by size class (drawn width <50 small, <80 medium, else large; seeded choice in the class),
      drawn at draw_scale .5 from the json anchor, solid only where the json says (3 circles along the foot ellipse); + a few small non-solid land rocks
      (fixed list, open grass only, away from roads, water, props, plots, NPCs).
   5. on the new stream: faded swaying seaweed + the Map 11/12 moving water (STREAMBED272 'noBed', variant B) and fish shadows, clipped to the deep channel.
   Debug: window.M1G273 ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M1G273={on:!/[?&]m1ground2=off\b/.test(Q),ver:'r276',err:null,stats:{bg:0,removed:0,swapped:0,added:0,rockDraws:0}};
if(!X.on)return;
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[M1G273]',w,e)}catch(_){}};
const D=window.__M1G273;if(!D){X.err='no data';return}
const Z='sylva_lab';
const ok=im=>!!(im&&im.complete&&im.naturalWidth);
/* ---------- deep channel (for seaweed / moving water / fish) ---------- */
const DEEP=(()=>{const R=D.river,out=[];for(let i=0;i<R.length;i++){const a=R[Math.min(R.length-1,i+1)],b=R[Math.max(0,i-1)],dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1;out.push({x:R[i][0],y:R[i][1],h:R[i][2],nx:-dy/l,ny:dx/l})}return out})();
X.deepQuads=()=>{const Qd=[];for(let i=0;i<DEEP.length-1;i++){const a=DEEP[i],b=DEEP[i+1];Qd.push([[a.x-a.nx*a.h,a.y-a.ny*a.h],[a.x+a.nx*a.h,a.y+a.ny*a.h],[b.x+b.nx*b.h,b.y+b.ny*b.h],[b.x-b.nx*b.h,b.y-b.ny*b.h]])}return Qd};
X.inDeep=(x,y,m)=>{for(const q of DEEP){if(Math.abs(q.y-y)>4)continue;return Math.abs(x-q.x)<q.h+(m||0)}return false};
/* ---------- 1. ground ---------- */
const GIM=new Image();GIM.src=D.ground;
try{const _g=genBG;genBG=function(zid){const c=_g.apply(this,arguments);if(zid!==Z)return c;if(!ok(GIM)){X.pending=true;return c}
  try{const n=document.createElement('canvas');n.width=GIM.naturalWidth;n.height=GIM.naturalHeight;n.getContext('2d').drawImage(GIM,0,0);BGS=n.width/ZONES[Z].w;X.stats.bg++;return n}catch(e){ERR('bg',e);return c}}}catch(e){ERR('hook genBG',e)}
GIM.onload=()=>{try{if(X.pending&&typeof G!=='undefined'&&G.zone===Z){BG=genBG(Z);X.pending=false}}catch(e){ERR('late bg',e)}};
/* ---------- 4. rocks: Art m1Rock01-20 ---------- */
const META=D.meta||{},RIMG={};const K=Object.keys(D.rocks||{}).sort();
for(const k of K){const m=META[k];if(!m)continue;const im=new Image();im.src=D.rocks[k];RIMG[k]=im;
 const w=m.draw_wh_1x[0],h=m.draw_wh_1x[1],ax=m.anchor_1x[0],ay=m.anchor_1x[1],fe=m.foot_ellipse_1x;let solid=[];
 if(m.solid&&fe){const r=fe.ry*1.15,off=Math.max(0,fe.rx-r);solid=[{dx:fe.cx-ax,dy:fe.cy-ay,r},{dx:fe.cx-ax-off,dy:fe.cy-ay,r},{dx:fe.cx-ax+off,dy:fe.cy-ay,r}]}
 PROP_DEFS[k]={n:'Map 1 rock '+k+' (Art map1ground_pack_r1)',cat:'m1g',w,h,ax,ay,solid,draw(){}}}
const CLS={small:K.filter(k=>META[k]&&META[k].kind==='small'),medium:K.filter(k=>META[k]&&META[k].kind==='medium'),large:K.filter(k=>META[k]&&META[k].kind==='large')};
function rng(seed){let s=seed>>>0||1;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
const isRock=t=>/^m1Rock\d\d$/.test(t);
try{const _dp=drawProp;drawProp=function(p){if(p&&isRock(p.t)){const d=PROP_DEFS[p.t],im=RIMG[p.t];if(ok(im)&&d){ctx.save();ctx.translate(p.x,p.y);if(p.f<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,-d.ax,-d.ay,d.w,d.h);ctx.restore();X.stats.rockDraws++}return}return _dp.apply(this,arguments)}}catch(e){ERR('hook drawProp',e)}
const GROUP=[2870,1700];
X.moves=[['svHouseR',2260,500,-68],['svChGdnMailM1',2278,599,-68],['svChGdnPotBM1',2330,602,-68],['svChGdnLampM1',2347,617,-68],['svHouseP1',837,548,45,-35],['svChBirch',2454,62,-73],['svChBirch',2475,105,-46],['svChPine',2670,146,15],['svChWillow',2392,242,-15],['svChBirch',2503,1620,-20],['svChBirch',2631,1720,-93],['svChWillow',2556,1753,-20],['svChWillow',2150,1266,385,-51],['svChWillow',2193,1302,217,160],['svChBirch',2239,1341,161,319],['svChOakR',2265,1444,150,101],['svChOakT',2157,1540,-167,100],['svBridgeA',2650,956.59,-90],['svBridgeB',2650,1063.41,-90]];
try{const T=W22.sylva.targets;if(T&&T.house_P3_steps)T.house_P3_steps=[T.house_P3_steps[0]-68,T.house_P3_steps[1]];for(const k of ['house_P1_steps','workshop_P1'])if(T&&T[k])T[k]=[T[k][0]+45,T[k][1]-35]}catch(_){}   /* the cottage's and the smith house's steps targets move with them */
X.extra=[[2465,734,'m1Rock01',1],[2682,259,'m1Rock03',-1],[2444,1280,'m1Rock06',1],[2614,420,'m1Rock05',-1],[2749,1463,'m1Rock09',1],[2368,183,'m1Rock08',-1],[2772,629,'m1Rock11',1],[299,1524,'m1Rock13',-1],[3419,1183,'m1Rock02',1],[2227,809,'m1Rock10',-1],[2887,1548,'m1Rock04',1],[1839,313,'m1Rock15',-1],[573,1455,'m1Rock07',1]];   /* r274: 13 extra Art rocks on land - 7 by the stream banks 25-70 px outside the shallow band, 6 at meadow / forest edges; chosen by a seeded search on the sharp ground: grass only, >= 22 px from any water, away from painted paths, roads (70), props (46), targets / NPCs (110), the farm field and the warp; small or medium only (medium = solid per json) */
try{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==Z||!Array.isArray(out))return out;
  try{const R=rng(273);let rm=0,sw=0;for(let i=out.length-1;i>=0;i--){const p=out[i];if(!p||typeof p.t!=='string')continue;
     if(/^svChCR\d_bank$/.test(p.t)||(/^svChCR\d_rkt$/.test(p.t)&&Math.hypot(p.x-GROUP[0],p.y-GROUP[1])<130)){out.splice(i,1);rm++;continue}
     if(/^svChCR\d_rkt$/.test(p.t)){const d=PROP_DEFS[p.t],wd=(d?d.w:50)*(p.s||1),cls=wd<50?'small':wd<80?'medium':'large',L=CLS[cls].length?CLS[cls]:CLS.small;const t=L[(R()*L.length)|0];out[i]={t,x:p.x,y:p.y,s:1,v:0,f:R()<.5?-1:1,ph:0,m1g:p.t};sw++}}
   /* r275 (DeaRz 28 Nov 'แก้2จุด' + 01:08 + 01:09): the cottage (-68) with its mailbox / pot / lamp; the smith house svHouseP1 (+45,-35) so its roof hides the painted stone steps at ~(975,355) (its anvil, grindstone, work table and the smith NPC stay on the painted cobble yard);
      every tree whose trunk was within 30 px of the water / shallow band, moved the least distance away from the stream; the 5 trees standing on the south trail beside the stream (from the main road down past the painted terrace steps) moved west into open meadow / the painted forest edge; props whose footprint (solid circles) touched the sharp ground's water / shallow band, moved the least distance west that clears it + 14 px of bank; the bridge layers follow the bridge centre (-90). */
   for(const p of out){if(!p||typeof p.t!=='string')continue;for(const mv of X.moves)if(p.t===mv[0]&&Math.abs(p.x-mv[1])<2&&Math.abs(p.y-mv[2])<2&&!p.m1gMoved){p.x+=mv[3];p.y+=(mv[4]||0);p.m1gMoved=mv[3];X.stats.moved=(X.stats.moved||0)+1}}
   let ad=0;for(const e of X.extra){out.push({t:e[2],x:e[0],y:e[1],s:1,v:0,f:e[3]||1,ph:0,m1gExtra:1});ad++}
   out.sort((a,b)=>a.y-b.y);X.stats.removed=rm;X.stats.swapped=sw;X.stats.added=ad;X.mine=out.filter(p=>p&&isRock(p.t))}catch(e){ERR('props',e)}
  return out}}catch(e){ERR('hook loadPropsFor',e)}
/* an older Map 1 clean-up step inside the zone load drops prop types it does not know; put the Art rocks back right after the load */
function restore(){try{if(typeof G==='undefined'||G.zone!==Z||!X.mine||!X.mine.length)return;let n=0;for(const p of X.mine)if(PROPS.indexOf(p)<0){PROPS.push(p);n++}if(n){PROPS.sort((a,b)=>a.y-b.y);try{buildSolids()}catch(_){}X.stats.restored=(X.stats.restored||0)+n}}catch(e){ERR('restore',e)}}
try{const _lz=loadZone;loadZone=function(zid){const r=_lz.apply(this,arguments);if(zid===Z)restore();return r}}catch(e){ERR('hook loadZone',e)}
setInterval(restore,2000);
/* ---------- 5. stream: seaweed + Map 12 moving water on the painted stream (no bed, no rim rocks) ---------- */
try{const SB=window.STREAMBED272;if(SB&&SB.on&&SB.maps){SB.maps[Z]={name:'Map 1 (r273 painted stream)',tile:'bed_full',noBed:1,water(){return {polys:X.deepQuads(),holes:[],line:null}}};if(SB.built)delete SB.built[Z]}}catch(e){ERR('streambed',e)}
X.ready=true;
})();

