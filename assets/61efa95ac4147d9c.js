
/* ---- r287 M4G287 (TEST ONLY). Map 4 "Veilwater Pass" on the new sharp ground (Art PR485-488, layout A as DeaRz picked, prop moves = map4_prop_move_r5,
   DeaRz 30 Nov 07:26 UTC "ได้ ขยับเสา"). ?m4ground2=off = r286 exactly (nothing here runs).
   - ground: ONE painting 2000x4827 at 1 px = 1 world px (JPEG q92 of the Art PNG, no rescale); the old code-baked ground, code stream, code cliff
     bands / cliff sprites / waterfall strips + crests / old water colliders are not used (the painting already has water, cliffs and falls)
   - walk: mask r287 (Art masks_r1 + cliff mask + the 6 stair lanes + the 3 bridge decks opened by Code) tested at the hero centre + 8 points
     (r 12.8) with axis sliding, like Map 12; the same mask gives a ring of boundary discs so monsters and paths see water / cliffs too
   - props: r5 list (moves keep the game's own art: each moved prop is drawn by its own code at its old spot, shifted to the new one);
     bridge 1 (m1-bridge, both layers) at the 3 crossings, 6 stair sets (4 from the layout + 2 Code added on the lowest cliff: without them the
     lower terraces cannot be reached from the entrance), cave, crystal alone + 5 pillars (layout C, front pair 40 px out), portal + shrine
     platform + old pillars hidden; Pell's quest spot, shrine quest points and the Map 5 return follow DeaRz's choices
   - water: __M4T.inWater = Art water mask (fishing, campfire, fish shadows); bridges stay walkable
   Debug: window.M4G287 ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M4G287={ver:'m4ground-r287',on:!/[?&]m4ground2=off\b/.test(Q),err:null,ready:false,stats:{moved:0,added:0,hidden:0,slide:0,revert:0,snap:0,deny5:0},texts:[],log:[]};
if(!X.on)return;
const D=window.__M4G287,M4=window.__M4T;
if(!D||!M4){X.err='data or Map 4 module missing';return}
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[M4G287]',w,e)}catch(_){}};
const ID=M4.id||'w22_map4_test',W=2000,H=4827,HR=12.8;
/* ---------- fixed spots ---------- */
const BRG=[[967,900],[1029,1952],[991,3238]];
const STAIRS=[[423,1448],[1584,1545],[519,2577],[1494,2743],[540,4015],[1580,4045]];   /* last 2 = Code's addition (lowest cliff) */
const PILLARS=[[1643,605],[1500,652],[1786,652],[1460,748],[1826,748]];
const CRYSTAL=[1643,700],CAVE_NEW=[1830,1870],NWARP=[1200,56];
X.spots={BRG,STAIRS,PILLARS,CRYSTAL,CAVE_NEW};
/* ---------- masks ---------- */
let WALK=null,WATER=null;
function readMask(src,cb){const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);const d=g.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);for(let i=0,j=0;j<a.length;i+=4,j++)a[j]=d[i+1];cb(a)}catch(e){ERR('mask',e)}};im.onerror=()=>ERR('mask','load');im.src=src}
readMask(D.walk,a=>{for(let i=0;i<a.length;i++)a[i]=a[i]>127?1:0;
  /* pillar + crystal bases (the walk mask is painted ground only) */
  const disc=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(x>=0&&y>=0&&x<W&&y<H&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)a[y*W+x]=0};
  for(const p of PILLARS)disc(p[0],p[1]-8,16);disc(CRYSTAL[0],CRYSTAL[1]-6,14);
  /* bridge decks: the walkable band follows the painted planks (anchor -92 .. +22), water below the front edge stays closed */
  if(WATER)deck(a);else X.deckLater=a;
  WALK=a;X.walk=a;edgeDiscs();X.ready=!!WATER});
readMask(D.water,a=>{WATER=a;X.waterMask=a;if(X.deckLater){deck(X.deckLater);delete X.deckLater;edgeDiscs()}X.ready=!!WALK});
function deck(a){for(const b of BRG)for(let y=b[1]-100;y<=b[1]+60;y++)for(let x=b[0]-212;x<=b[0]+212;x++){const i=y*W+x;if(WATER[i]>60)a[i]=(y>=b[1]-92&&y<=b[1]+22)?1:0}}
const wk=(x,y)=>{if(!WALK)return true;x=x|0;y=y|0;return x>=0&&y>=0&&x<W&&y<H&&WALK[y*W+x]===1};
const DIRS=[[1,0],[.7071,.7071],[0,1],[-.7071,.7071],[-1,0],[-.7071,-.7071],[0,-1],[.7071,-.7071]];
function walkR(x,y,r){if(!WALK)return true;if(!wk(x,y))return false;if(r>0)for(const d of DIRS)if(!wk(x+d[0]*r,y+d[1]*r))return false;return true}
X.walkR=walkR;
function water(x,y){if(!WATER)return false;x=x|0;y=y|0;if(x<0||y<0||x>=W||y>=H)return false;return WATER[y*W+x]>60}
X.water=water;
/* boundary discs: blocked pixels next to walkable ones, 24 px grid, r 14 -> SOLIDS (monsters, nav) */
let EDGE=[];
function edgeDiscs(){const out=[],S=24;for(let y=S/2;y<H;y+=S)for(let x=S/2;x<W;x+=S){if(wk(x,y))continue;let n=false;for(const d of DIRS)if(wk(x+d[0]*S,y+d[1]*S)){n=true;break}if(n)out.push({dx:x,dy:y,r:14})}
  EDGE=out;X.stats.edgeDiscs=out.length;try{PROP_DEFS.m4gSolid.solid=out;if(typeof G!=='undefined'&&G.zone===ID)buildSolids()}catch(e){ERR('edge',e)}}
PROP_DEFS.m4gSolid={n:'Map 4 r287 walk-mask edge discs',cat:'m4test',w:10,h:10,ax:5,ay:5,liveOnly:1,solid:[],live(){}};
/* ---------- ground ---------- */
const gim=new Image();let gBG=null;gim.decoding='async';
function paint(){if(!gBG||!gim.complete||!gim.naturalWidth)return;const g=gBG.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(gim,0,0,W,H);X.painted=true}
gim.onload=()=>{try{paint()}catch(e){ERR('paint',e)}};gim.src=D.ground;
{const _g=genBG;genBG=function(zid){if(zid!==ID)return _g.apply(this,arguments);BGS=1;LIGHTS=[];const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#5f8f3a';g.fillRect(0,0,W,H);gBG=c;if(gim.complete&&gim.naturalWidth)paint();return c}}
/* ---------- props ---------- */
const HIDE=/^(m4Water\d+|m4C_.*|m4Top_cliff-side-[AB]|m4Low|m4Fall|m4CrestB|m4CrestF|m4L[12]_b1-stone-arch-bridge|m4L[12]_b1-wooden-plank-bridge|m4Portal|m4P_b3-portal-pillar-left|m4P_b3-portal-pillar-right|m4ShrinePlat|m4ShrinePillar|m4Solid)$/;
const MV=new Map();for(const m of D.moves)MV.set(m[0]+'|'+m[1]+'|'+m[2],m);
function shifted(p,src,nx,ny){p.m4gS=[src.x,src.y];p.x=nx;p.y=ny;return p}
{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==ID||!Array.isArray(out))return out;
  try{const res=[];let hid=0,mov=0,add=0;const src={};
    for(const p of out){if(!p||typeof p.t!=='string'){res.push(p);continue}
      if(p.t==='m4L1_m1-bridge'||p.t==='m4L2_m1-bridge'||p.t==='m4G_stairs-straight'||p.t==='m4Top_stairs-straight')if(!src[p.t])src[p.t]=Object.assign({},p);
      if(HIDE.test(p.t)&&p.t!=='m4ShrinePillar'){hid++;continue}
      if(p.t==='m4ShrinePillar'){hid++;continue}
      const m=MV.get(p.t+'|'+p.x+'|'+p.y);
      if(m){const o={x:p.x,y:p.y};if(p.m4sy!=null)p.m4sy=p.m4sy-p.y+m[4];shifted(p,o,m[3],m[4]);m.used=1;mov++}
      res.push(p)}
    /* a few decor pieces are placed with a little randomness (grass, cliff grass) and the flower beds draw at their own table spot:
       an unmatched move takes the same kind's nearest unmoved piece within 70 px (flower beds: the one piece of that kind) */
    let fb=0;for(const m of D.moves){if(m.used)continue;const uniq=/^m4Fl\d+$/.test(m[0]);let best=null,bd=uniq?1e9:70;
      for(const p of res){if(!p||p.t!==m[0]||p.m4gS)continue;const d=uniq?0:Math.hypot(p.x-m[1],p.y-m[2]);if(d<bd){bd=d;best=p}}
      if(best){const o=uniq?{x:m[1],y:m[2]}:{x:best.x,y:best.y};if(best.m4sy!=null)best.m4sy=best.m4sy-best.y+m[4];shifted(best,o,m[3]+(uniq?0:best.x-m[1]),m[4]+(uniq?0:best.y-m[2]));mov++;fb++}}
    X.stats.fallback=fb;for(const m of D.moves)delete m.used;
    /* old cliff-edge grass (m4CG_) belonged to the code cliffs that are gone: hidden. Other old decor that the r5 list did not move and that
       now stands in the painted water (not reeds) or on a stair lane / bridge head / crystal ring / north warp path: hidden too */
    const BOX=[...STAIRS.map(s=>[s[0]-110,s[1]-360,s[0]+110,s[1]+80]),...BRG.map(b=>[b[0]-240,b[1]-110,b[0]+240,b[1]+90]),[1420,560,1870,900],[1080,0,1320,300]];
    const before=res.length;let dh=0;
    for(let i=res.length-1;i>=0;i--){const p=res[i];if(!p||typeof p.t!=='string'||p.m4gS)continue;
      if(/^m4CG_/.test(p.t)){res.splice(i,1);dh++;continue}
      if(!/^m4(Fs|B|Gr|Rs|R|W)_/.test(p.t))continue;
      if(WATER&&!/reeds/.test(p.t)&&water(p.x,p.y)){res.splice(i,1);dh++;continue}
      if(!/^m4W_/.test(p.t)&&BOX.some(q=>p.x>q[0]&&p.x<q[2]&&p.y>q[1]&&p.y<q[3])){res.splice(i,1);dh++}}
    X.stats.decorHidden=dh;
    /* bridge 1 copies on crossings 2 and 3 */
    for(const t of ['m4L1_m1-bridge','m4L2_m1-bridge']){const s=src[t];if(!s)continue;for(const b of BRG.slice(1)){const p=Object.assign({},s);if(s.m4sy!=null)p.m4sy=s.m4sy-s.y+b[1];shifted(p,{x:s.x,y:s.y},b[0],b[1]);res.push(p);add++}}
    /* stairs: the 2 old sets were moved by the list; copies for the other 4 spots */
    for(const t of ['m4G_stairs-straight','m4Top_stairs-straight']){const s=src[t];if(!s)continue;for(const st of STAIRS.slice(1).filter(q=>!(q[0]===1494&&q[1]===2743))){const p=Object.assign({},s);if(s.m4sy!=null)p.m4sy=s.m4sy-s.y+st[1];shifted(p,{x:s.x,y:s.y},st[0],st[1]);res.push(p);add++}}
    /* 5 pillars (layout C, front pair moved out) */
    for(const q of PILLARS){res.push({t:'m4ShrinePillar',x:q[0],y:q[1],s:1,v:0,f:1,ph:0,edge:1,nc:0,m4:1,m4g:1});add++}
    res.push({t:'m4gSolid',x:0,y:0,s:1,v:0,f:1,ph:0});
    res.sort((a,b)=>((a.m4sy!=null?a.m4sy:a.y)-(b.m4sy!=null?b.m4sy:b.y)));
    X.stats.moved=mov;X.stats.added=add;X.stats.hidden=hid;return res}catch(e){ERR('props',e);return out}}}
/* moved props: the prop's own draw code runs at its old spot inside a shifted canvas */
{const _d=drawProp;drawProp=function(p){if(!p||!p.m4gS)return _d.apply(this,arguments);const dx=p.x-p.m4gS[0],dy=p.y-p.m4gS[1];let q=p.__m4gP;if(!q){q=p.__m4gP=Object.assign({},p);delete q.m4gS;delete q.__m4gP}q.x=p.m4gS[0];q.y=p.m4gS[1];if(p.m4sy!=null)q.m4sy=p.m4sy-dy;
  const c=(typeof ctx!=='undefined')?ctx:null;if(!c)return _d.call(this,q);c.save();c.translate(dx,dy);try{return _d.call(this,q)}finally{c.restore()}}}
/* ---------- objects that other modules read ---------- */
try{if(M4.cave){M4.cave.x=CAVE_NEW[0];M4.cave.y=CAVE_NEW[1]}}catch(e){ERR('cave',e)}
M4.port={x:1200,y:80,gap:14};          /* Map 5 returns the hero at port.y + 60 = 140, just south of the north warp circle */
{const _w=M4.inWater;M4.inWater=function(x,y){if(typeof G!=='undefined'&&G.zone===ID&&WATER)return water(x,y);return _w.apply(this,arguments)}}
/* fish shadows read __M4T.stream(): one row-sample list of the painted water (left/right edge per 8 px row) */
let SR=null;function streamRows(){if(SR||!WATER)return SR||[];const out=[];for(let y=0;y<H;y+=8){let l=-1,r=-1;for(let x=0;x<W;x+=2)if(WATER[y*W+x]>60){if(l<0)l=x;r=x}if(l>=0)out.push({x:(l+r)/2,y,lx:l,ly:y,rx:r,ry:y,hw:(r-l)/2})}return SR=out}
{const _s=M4.stream;M4.stream=function(){if(typeof G!=='undefined'&&G.zone===ID&&WATER)return streamRows();return _s.apply(this,arguments)}}
/* the old portal doorway (1210,380) is gone: only the north warp circle goes to Map 5 */
/* kept on top: other modules wrap goMap5 later (gate check, loading screen); the old doorway would otherwise push the hero back at (1210,422) */
function wrap5(){const _g5=M4.goMap5;if(typeof _g5!=='function'||_g5.m4g)return;const f=function(){try{if(G.zone===ID&&P&&Math.hypot(P.x-NWARP[0],P.y-NWARP[1])>110){X.stats.deny5++;return true}}catch(_){}return _g5.apply(this,arguments)};
  for(const k in _g5)try{f[k]=_g5[k]}catch(_){}f.m4g=1;M4.goMap5=f;X.stats.wrap5=(X.stats.wrap5||0)+1}
wrap5();setInterval(wrap5,400);
/* ---------- monster zones (r5 outlines, same species / numbers) ---------- */
const NZ={1:[[60,160,740,980]],2:[[60,1620,800,2100]],3:[[1190,1720,1640,2280]],4:[[60,2760,800,3480]],5:[[1190,2900,1940,3520],[60,3720,560,4420],[1190,3720,1940,4420]]};
/* no spawns on stair lanes + landings, bridges, cave apron, crystal ring, fishing bank, north warp path: cut those boxes out of the rects */
const EXC=[...STAIRS.map(s=>[s[0]-130,s[1]-380,s[0]+130,s[1]+110]),...BRG.map(b=>[b[0]-270,b[1]-120,b[0]+270,b[1]+120]),
  [CAVE_NEW[0]-220,CAVE_NEW[1]-160,CAVE_NEW[0]+220,CAVE_NEW[1]+220],[CRYSTAL[0]-280,540,CRYSTAL[0]+280,900],[720,4360,1160,4700],[1070,0,1330,420]];
function cut(r,e){if(e[2]<=r[0]||e[0]>=r[2]||e[3]<=r[1]||e[1]>=r[3])return [r];const o=[];
  if(e[1]>r[1])o.push([r[0],r[1],r[2],e[1]]);if(e[3]<r[3])o.push([r[0],e[3],r[2],r[3]]);
  const y0=Math.max(r[1],e[1]),y1=Math.min(r[3],e[3]);if(e[0]>r[0])o.push([r[0],y0,e[0],y1]);if(e[2]<r[2])o.push([e[2],y0,r[2],y1]);
  return o.filter(q=>q[2]-q[0]>=80&&q[3]-q[1]>=80)}
try{for(const z of (M4.zc||[]))if(NZ[z.id]){let rs=NZ[z.id].map(r=>r.slice());for(const e of EXC)rs=rs.flatMap(r=>cut(r,e));z.rs=rs;
  z.r=[Math.min(...rs.map(r=>r[0])),Math.min(...rs.map(r=>r[1])),Math.max(...rs.map(r=>r[2])),Math.max(...rs.map(r=>r[3]))]}}catch(e){ERR('zones',e)}
/* ---------- collision ---------- */
{const _b=blocked;blocked=function(x,y,r){if(typeof G!=='undefined'&&G.zone===ID&&WALK){if(!walkR(x,y,Math.min(r||0,HR*1.2)))return true}return _b.apply(this,arguments)}}
function nearestWalk(x,y){for(let r=0;r<900;r+=8)for(let a=0;a<6.283;a+=Math.max(.05,6/(r+1))){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(walkR(px,py,HR+2))return [px,py]}return null}
{const o=updPlayer;updPlayer=function(){if(typeof G==='undefined'||G.zone!==ID||!WALK||!P)return o.apply(this,arguments);
  /* an old save (or a warp) that puts the hero in water / on a cliff: move to the nearest walkable spot first */
  if(!walkR(P.x,P.y,HR*.6)){const n=nearestWalk(P.x,P.y);if(n){P.x=n[0];P.y=n[1];X.stats.snap++}}
  const x0=P.x,y0=P.y,ok0=walkR(x0,y0,HR);const r=o.apply(this,arguments);
  try{if(ok0&&!walkR(P.x,P.y,HR)){const x1=P.x,y1=P.y;if(walkR(x1,y0,HR)){P.y=y0;X.stats.slide++}else if(walkR(x0,y1,HR)){P.x=x0;X.stats.slide++}else{P.x=x0;P.y=y0;X.stats.revert++}}
    if(!walkR(P.x,P.y,HR*.5)&&ok0){P.x=x0;P.y=y0}}catch(e){ERR('slide',e)}return r}}
/* ---------- quests (data objects are shared with the quest engine: PT / NPC hold the same objects) ---------- */
function quests(){try{const QD=window.__QDATA2;if(!QD)return false;const pts=QD.points||[];const set=(id,x,y)=>{const p=pts.find(q=>q.id===id);if(p){p.x=x;p.y=y;X.log.push(['point',id,x,y])}};
  if(!WALK)return false;
  set('p_m4_shrine',1643,782);set('p_m4_shrine_path',1584,1150);set('p_m4_portal',1200,130);
  /* any other Map 4 quest point whose circle no longer touches walkable ground (p_m4_entry sat in the new pool) goes to the nearest walkable spot */
  for(const p of pts){if(!p||p.zone!==ID||typeof p.x!=='number')continue;const r=(p.r||60)*.6;let ok=false;
    for(let a=0;a<6.283&&!ok;a+=.3)for(let d=0;d<=r&&!ok;d+=6)if(walkR(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,HR))ok=true;
    if(!ok){const n=nearestWalk(p.x,p.y);if(n){X.log.push(['point-fit',p.id,p.x,p.y,Math.round(n[0]),Math.round(n[1])]);p.x=Math.round(n[0]);p.y=Math.round(n[1])}}}
  /* Pell has 2 records (fishing bank 940,4520 and the shrine one 1720,1110): only the shrine one moves */
  for(const n of (QD.npcs||[]))if(n&&n.id==='npc_pell'&&n.at&&n.at.zone===ID&&n.at.x===1720&&n.at.y===1110){n.at.x=1800;n.at.y=820;X.log.push(['npc','npc_pell',1800,820])}
  /* the one text DeaRz asked to change; every other portal / shrine line is listed in X.texts */
  const walk=(o,path)=>{if(!o||typeof o!=='object')return;for(const k in o){const v=o[k];if(typeof v==='string'){if(v.indexOf('พอร์ทัลสว่างขึ้น')>=0){o[k]=v.replace('พอร์ทัลสว่างขึ้น','วงวาร์ปสว่างขึ้น');X.log.push(['text',path+'.'+k])}else if(/พอร์ทัล|ศาลลูกแก้ว|แท่นศาล|เสาหิน/.test(v)&&X.texts.length<60)X.texts.push(path+'.'+k+': '+v)}else walk(v,path+'.'+k)}};
  walk(QD.quests||QD,'Q');return true}catch(e){ERR('quests',e);return false}}
{let n=0;const iv=setInterval(()=>{if(quests()||++n>120)clearInterval(iv)},500)}
X.installed=true;
})();

