
/* ---- r287b M4FIX287B (TEST ONLY, follow-up of r287 inside DeaRz's 30 Nov 07:26 UTC Map 4 approval). Off with ?m4ground2=off (whole r287 Map 4) ;
   ?m4falls=off = no waterfall FX (item 1 only).
   1. waterfall FX on the 3 PAINTED falls (Art rects map4_waterfalls.json): foam at the foot (the game's own 'ring-foam-thick' rings + the
      same code foam puffs and mist the old code falls used), a faint moving shimmer over the painted fall face (thin light streaks, 'lighter',
      low alpha, clipped to the fall rect). No strip, no second waterfall.
   2. the 17 r5 decor moves that found no piece: the piece of that kind nearest the move's source spot (runtime position) is checked; on water /
      stairs / bridges / landings / cave apron / crystal ring / fishing bank / north warp path -> moved to the r5 target if that spot is clean,
      else hidden. Others untouched.
   3. cave: edge-forest trees whose crown covers the cave apron slide along the east map edge (same x) to the nearest y where the apron is
      clear and the trunk is on dry ground.
   Debug: window.M4FIX287B ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M4FIX287B={ver:'m4fix-r287b',on:!/[?&]m4ground2=off\b/.test(Q)&&!!window.M4G287&&M4G287.on,falls:!/[?&]m4falls=off\b/.test(Q),err:null,decor:[],trees:[],stats:{fallDraw:0}};
if(!X.on)return;
const G4=window.M4G287,M4=window.__M4T,A=window.__M4T_ART||{},ID=M4.id||'w22_map4_test';
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[M4FIX287B]',w,e)}catch(_){}};
const tnow=()=>performance.now()/1000;
const img=k=>{const a=A[k];if(!a)return null;M4.art=M4.art||{};if(!M4.art[k]){const i=new Image();i.decoding='async';i.src=a.src;M4.art[k]=i}const i=M4.art[k];return i.complete&&i.naturalWidth?i:null};
function ringAt(c,k,x,y,ph,sc){const a=A[k],im=img(k);if(!im)return;const t=tnow();for(let i=0;i<2;i++){const q=(t/2.8+i*.5+ph)%1,z=sc*(.9+.12*q);c.save();c.globalAlpha*=(1-q)*.9;c.translate(x,y);c.scale(z,z);c.drawImage(im,-a.gw/2,-a.gh/2,a.gw,a.gh);c.restore()}}
/* ---------- 1. falls ---------- */
const FALLS=[{id:'F1',fall:[805,405,915,640],foam:[805,640,990,705]},{id:'F2',fall:[844,1168,1078,1620],foam:[844,1600,1078,1660]},{id:'F3',fall:[836,2333,1045,2610],foam:[824,2600,1057,2670]}];
X.FALLS=FALLS;
function liveFallFx(c,p){if(!X.falls)return;const f=FALLS[p.m4fi];if(!f)return;X.stats.fallDraw++;const t=tnow(),[x0,y0,x1,y1]=f.fall,w=x1-x0,cx=(x0+x1)/2;
  /* shimmer: thin streaks sliding down the painted face */
  const ct=y0+Math.max(20,(y1-y0)*.18);   /* Art's rect starts above the painted crest: streaks begin below it, never on the upstream water */
  c.save();c.beginPath();c.rect(x0+6,ct,w-12,y1-ct);c.clip();c.globalCompositeOperation='lighter';
  const n=Math.max(5,Math.round(w/16)),L=Math.max(40,(y1-y0)*.22),sp=70;
  for(let i=0;i<n;i++){const ph=(i*0.618)%1,x=x0+6+(w-12)*((i+.5)/n)+Math.sin(t*1.3+i*2.1)*2,yy=y0+((t*sp+ph*(y1-y0+L))%(y1-y0+L))-L;
    const g=c.createLinearGradient(0,yy,0,yy+L);g.addColorStop(0,'rgba(235,250,255,0)');g.addColorStop(.5,'rgba(235,250,255,.26)');g.addColorStop(1,'rgba(235,250,255,0)');
    c.fillStyle=g;c.fillRect(x-1.5,yy,3,L)}
  c.restore();
  /* foot: foam rings across the plunge line + foam puffs + mist (same recipe as the old code fall foot) */
  const fy=f.fall[3]+4,fw=f.foam[2]-f.foam[0],fcx=(f.foam[0]+f.foam[2])/2,nr=Math.max(2,Math.round(w/60));
  const fa=A['ring-foam-thick'],fs=fa?Math.min(60,w/nr*1.1)/fa.gw:1;
  const rw=fa?fa.gw*fs:40,ra=x0+rw*.5,rb=x1-rw*.5;   /* rings stay inside the fall width (not on the side rocks) */
  for(let i=0;i<nr;i++)ringAt(c,'ring-foam-thick',nr>1?ra+(rb-ra)*i/(nr-1):cx,fy,(i*.37+p.m4fi*.23)%1,fs);
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){const q=(t*.9+i/7)%1,x=cx+(i/6-.5)*w*.95+Math.sin(t*3+i)*4,y=fy+4-q*10;c.globalAlpha=.42*(1-q);c.fillStyle='#eaf8ff';c.beginPath();c.ellipse(x,y,10+8*q,5+3*q,0,0,Math.PI*2);c.fill()}
  for(let i=0;i<3;i++){const q=(t*.25+i/3)%1,x=fcx+(i-1)*fw*.28,y=fy-6-q*46,r=w*.32+q*w*.25,g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(225,245,255,${.16*(1-q)})`);g.addColorStop(1,'rgba(225,245,255,0)');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  c.restore()}
/* fish shadows (FISHSHADOW271) read __M4T.stream(): leave out the rows of the 3 fall faces so no fish swims on a vertical waterfall */
{const _s=M4.stream;M4.stream=function(){const r=_s.apply(this,arguments);try{if(G.zone===ID&&Array.isArray(r))return r.filter(q=>!FALLS.some(f=>q.y>=f.fall[1]-10&&q.y<=f.fall[3]+10))}catch(_){}return r}}
PROP_DEFS.m4gFallFx={n:'Map 4 r287b painted-fall FX (foam, mist, shimmer)',cat:'m4test',w:400,h:700,ax:200,ay:650,liveOnly:1,nofade:1,live:liveFallFx};
/* ---------- 2 + 3: props ---------- */
const S=G4.spots,STAIRS=S.STAIRS,BRG=S.BRG;
const BAD=[...STAIRS.map(s=>['stair/landing',s[0]-120,s[1]-400,s[0]+120,s[1]+110]),...BRG.map(b=>['bridge',b[0]-250,b[1]-115,b[0]+250,b[1]+95]),
  ['cave apron',1640,1740,1999,2060],['crystal ring',1420,540,1870,900],['fishing bank',760,4400,1130,4700],['north warp path',1080,0,1320,420]];
X.BAD=BAD;
const wet=(x,y)=>{try{return G4.water(x,y)}catch(_){return false}};
const why=(x,y)=>{if(wet(x,y))return 'water';const b=BAD.find(q=>x>q[1]&&x<q[3]&&y>q[2]&&y<q[4]);return b?b[0]:null};
const APRON=[1700,1800,1960,2010];   /* cave mouth to the walk-in spot */
function crownBox(p){const d=PROP_DEFS[p.t]||{},s=p.s||1;const w=(d.w||200)*s,h=(d.h||260)*s,ax=(d.ax!=null?d.ax:w/2/s)*s,ay=(d.ay!=null?d.ay:h/s)*s;return [p.x-ax,p.y-ay,p.x-ax+w,p.y-ay+h]}
const hit=(a,b)=>!(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]);
{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==ID||!Array.isArray(out))return out;
  try{X.decor=[];X.trees=[];const D=window.__M4G287,moved=new Set();for(const p of out)if(p&&p.m4gS)moved.add(p.t+'|'+p.m4gS[0]+'|'+p.m4gS[1]);
    const used=new Set();
    for(const m of D.moves){if(/^m4Fl\d+$/.test(m[0]))continue;if(out.some(p=>p&&p.m4gS&&p.t===m[0]&&Math.round(p.x)===m[3]&&Math.round(p.y)===m[4]))continue;
      let best=null,bd=220;for(const p of out){if(!p||p.t!==m[0]||p.m4gS||used.has(p))continue;const d=Math.hypot(p.x-m[1],p.y-m[2]);if(d<bd){bd=d;best=p}}
      const rec={t:m[0],src:[m[1],m[2]],r5:[m[3],m[4]]};
      if(!best){rec.res='no piece (already hidden by r287 or not placed)';X.decor.push(rec);continue}
      used.add(best);rec.at=[Math.round(best.x),Math.round(best.y)];const w0=why(best.x,best.y);rec.why=w0;
      if(!w0){rec.res='kept (clean spot)'}
      else if(!why(m[3],m[4])){rec.res='moved to r5 target';best.x=m[3];best.y=m[4];if(best.m4sy!=null)best.m4sy=best.m4sy-rec.at[1]+m[4]}
      else{rec.res='hidden';best.__m4fixHide=1}
      X.decor.push(rec)}
    /* 3. cave apron trees */
    for(const p of out){if(!p||!/^m4T_/.test(p.t))continue;if(p.x<1600||p.y<1650||p.y>2250)continue;const b=crownBox(p);if(!hit(b,APRON))continue;
      const o=[Math.round(p.x),Math.round(p.y)];let ny=null;
      for(let d=10;d<900&&ny==null;d+=10)for(const sg of [1,-1]){const y=p.y+sg*d;const q=Object.assign({},p,{y});if(!hit(crownBox(q),APRON)&&!wet(p.x,y)&&y>40&&y<4780){ny=y;break}}
      if(ny!=null){if(p.m4sy!=null)p.m4sy=p.m4sy-p.y+ny;p.y=ny;X.trees.push({t:p.t,from:o,to:[Math.round(p.x),Math.round(ny)]})}}
    const res=out.filter(p=>!(p&&p.__m4fixHide));
    if(X.falls)FALLS.forEach((f,i)=>res.push({t:'m4gFallFx',x:(f.fall[0]+f.fall[2])/2,y:f.foam[3]-8,s:1,v:0,f:1,ph:0,m4fi:i,edge:1,nc:0}));
    res.sort((a,b)=>((a.m4sy!=null?a.m4sy:a.y)-(b.m4sy!=null?b.m4sy:b.y)));
    try{if(typeof G!=='undefined'&&G.zone===ID)setTimeout(()=>{try{buildSolids()}catch(_){}},0)}catch(_){}
    return res}catch(e){ERR('props',e);return out}}}
/* 4. south warp: r287 opened the whole bottom strip (y 4560+); the picture shows the paved opening only between the edge-tree rows,
   so below y 4600 only x 805..1185 stays walkable (the trees have no collision of their own) */
X.south=[805,1185,4600];
{let n=0;const iv=setInterval(()=>{const a=G4.walk;if(a){for(let y=X.south[2];y<4827;y++)for(let x=0;x<2000;x++)if(x<X.south[0]||x>X.south[1])a[y*2000+x]=0;X.southDone=true;clearInterval(iv)}else if(++n>600)clearInterval(iv)},100)}
X.installed=true;
})();

