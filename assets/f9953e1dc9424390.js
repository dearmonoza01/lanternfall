
/* ---- r269 HELPERART269 (TEST ONLY, ?helperart=off = r268i behaviour). DeaRz 27 Nov 2026 06:53 UTC, helper manager screenshot (Mossback Tortoise card drawn as green
   code blobs): "ทำไมไม่ใช้รูปจริงล่ะ".
   Cause: the r235 card picture is made ONCE per species per session by calling the game's drawEnemy. drawEnemy only uses the monster Art when EVERY sheet of that
   monster has finished loading (MON_SPRITES R.ready). On the web build the sheets are separate files that download after the game starts (Mossback = 6 sheets;
   measured on the web copy: ready ~40 s after a cold load on a fast line, longer on a phone). Opening "จัดการผู้ช่วย" before that = drawEnemy drew the code shape,
   and r235 cached that picture for the rest of the session (the yard helper itself switches to the Art once loaded; the card never did).
   Now (flag on), for every monster that HAS Art (MON_SPRITES entry):
   - the picture is the Art's own idle frame (front view S, else SE/SW/default), cut straight from its sheet: trimmed to the drawn pixels, feet at the bottom,
     never scaled up (max 176 px, only scaled down), no outline / glow added. Only that ONE sheet is needed (asked with high priority if the game's copy is not in yet).
   - nothing is cached until the Art is there; while it loads the card shows an empty glow box, filled in by itself when the sheet arrives. A sheet that fails
     to load is asked again every 15 s.
   - any monster sheet that FAILED to download (e.g. a busy server) is asked again (5 s, 15 s, 45 s, then every 60 s) and handed to the game, so that monster
     switches from the code shape to its Art without a reload (before: code shape for the whole session).
   - used by: helper manager cards (bag / house box / current helpers), the bag icon + tooltip of captured monsters (cap_<id>, was the blue orb), the capture
     card "#hpCard", and the yard helper while its sheets are still loading (only its shadow until the idle sheet is in, then a static Art frame, never the code shape;
     the animated Art takes over when every sheet is ready).
   - audit find: the Gale Feather on Map 5 / Map 6 was drawn as a white glow blob (code shape) although its approved Art is in the game: now its Art (see 5.).
   - r269b (coordinator 27 Nov 07:46 UTC): the desert monsters (Map 11, ds_*) and the gate monsters (crystal_bat, shard_crab, crystal_golem, g2_..g5_, gb_/ge_)
     get the same treatment on cards / bag icon / capture card: frame 1 of their own idle sheet, wait-then-show, never a cached code shape.
   Monsters without Art keep the r235 behaviour (game's own shape). Debug: window.HELPERART269 ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.HELPERART269={on:!/[?&]helperart=off\b/.test(Q),ver:'r269b',cache:{},own:{},made:0,err:null,stats:{card:0,bag:0,pop:0,yard:0,retry:0}};
if(!X.on)return;
const MAXS=176,PREF=['S','SE','SW'];
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[HELPERART269]',w,e)}catch(_){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function RR(sp){try{const M=window.MON_SPRITES;return (M&&M.byType&&M.byType[sp])||null}catch(_){return null}}
/* r269b: monsters drawn from their own sheet sets (not MON_SPRITES): desert (SHAPES.desertspr, window.__DESERT_ART['<slug>_idle']) and gate
   (SHAPES.gatespr, window.__GATE_ART.mon / window.__GATES2_ART['<species>_idle']). Their idle sheet = 6 frames in one row, facing left; frame 1 is used. */
function altSrc(sp){try{const m=(typeof MOBS!=='undefined'&&MOBS[sp])||null;if(!m)return null;let k=null,src=null;
  if(m.sh==='desertspr'){k=(m.ds||String(sp).replace(/^ds_/,''))+'_idle';src=window.__DESERT_ART&&__DESERT_ART[k]}
  else if(m.sh==='gatespr'||m.gspr){k=(m.spk||sp)+'_idle';src=(window.__GATE_ART&&__GATE_ART.mon&&__GATE_ART.mon[k])||(window.__GATES2_ART&&__GATES2_ART[k])}
  return src?{src:String(src),n:6}:null}catch(_){return null}}
X.has=sp=>!!(RR(sp)||altSrc(sp));
function sheetsOf(D){return Array.isArray(D.sheets)&&D.sheets.length?D.sheets:[{src:D.sheet,cell:D.cell,anchor:D.anchor}]}
function clipOf(D){const C=D.clips||{},ids=PREF.map(d=>'idle_'+d);if(D.defDir)ids.push('idle_'+D.defDir);ids.push('idle_L','idle');
 for(const k of ids){const c=C[k];if(c&&c.row!=null&&c.n>0)return c}
 const k=Object.keys(C).find(k=>/^idle/.test(k)&&C[k]&&C[k].row!=null);return k?C[k]:null}
const okIm=im=>!!(im&&im.complete&&im.naturalWidth);
/* the sheet image of the idle clip: the game's own copy, else our own high-priority request (same URL = same download / cache) */
const BACK=[5000,15000,45000,60000];
function loadSheet(sp,R,si){const k=sp+'#'+si;let o=X.own[k];const now=performance.now();
 if(o&&(!o.bad||now-o.t<BACK[Math.min(o.n,BACK.length-1)]))return o;
 const n=o?o.n+1:0;if(n)X.stats.retry++;let src=String(sheetsOf(R.data)[si].src||'');if(n&&!/^data:/.test(src))src+=(src.indexOf('?')<0?'?':'&')+'r269='+n;   // a retry skips any cached failure
 const im=new Image();try{im.fetchPriority='high'}catch(_){}
 o=X.own[k]={im,t:now,bad:false,n};
 im.onload=()=>{o.bad=false;try{if(R.imgs&&!okIm(R.imgs[si])){R.imgs[si]=im;if(!R.ready&&R.imgs.every(okIm)){R.ready=true;R.img=R.imgs[0];X.stats.healed=(X.stats.healed||0)+1}}}catch(_){}done(sp)};
 im.onerror=()=>{o.bad=true;o.t=performance.now()};im.src=src;return o}
function loadAlt(sp,A){const k=sp+'#alt';let o=X.own[k];const now=performance.now();
 if(o&&(!o.bad||now-o.t<BACK[Math.min(o.n,BACK.length-1)]))return o;
 const n=o?o.n+1:0;if(n)X.stats.retry++;let src=A.src;if(n&&!/^data:/.test(src))src+=(src.indexOf('?')<0?'?':'&')+'r269='+n;
 const im=new Image();try{im.fetchPriority='high'}catch(_){}o=X.own[k]={im,t:now,bad:false,n};
 im.onload=()=>{o.bad=false;done(sp)};im.onerror=()=>{o.bad=true;o.t=performance.now()};im.src=src;return o}
function sheetImg(sp,R,C){const si=(C.s)||0,g=R.imgs&&R.imgs[si];if(okIm(g))return g;const o=loadSheet(sp,R,si);return okIm(o.im)?o.im:null}
/* ---------- 0. any monster sheet that FAILED to download (game shows the code shape for that monster until a reload) is asked again: 5 s, 15 s, 45 s, then every 60 s ---------- */
function heal(){try{const M=window.MON_SPRITES;if(!M||!M.byType)return;for(const sp in M.byType){const R=M.byType[sp];if(R.ready||!R.imgs||!R.stats)continue;
  for(let i=0;i<R.imgs.length;i++){if(okIm(R.imgs[i]))continue;if(X.own[sp+'#'+i]||R.stats.errors.indexOf('sheet '+i+' failed to load')>=0)loadSheet(sp,R,i)}}}catch(e){ERR('heal',e)}}
setInterval(heal,2500);
/* returns {u:dataURL,c:canvas} | '' (no Art for this monster) | null (Art still loading) */
X.art=function(sp){sp=String(sp||'');const v=X.cache[sp];if(v)return v;const R=RR(sp),A=R?null:altSrc(sp);if(!R&&!A)return '';
 try{let IM,sx,sy,cw,ch;
  if(R){const D=R.data,C=clipOf(D);if(!C)return '';IM=sheetImg(sp,R,C);if(!IM)return null;const SH=sheetsOf(D)[(C.s)||0];cw=SH.cell[0];ch=SH.cell[1];sx=((C.c0)||0)*cw;sy=C.row*ch}
  else{const o=loadAlt(sp,A);if(!okIm(o.im))return null;IM=o.im;cw=Math.floor(IM.naturalWidth/A.n);ch=IM.naturalHeight;sx=0;sy=0}
  const t=document.createElement('canvas');t.width=cw;t.height=ch;const g=t.getContext('2d');
  g.drawImage(IM,sx,sy,cw,ch,0,0,cw,ch);
  const a=g.getImageData(0,0,cw,ch).data;let x0=cw,y0=ch,x1=-1,y1=-1;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)if(a[(y*cw+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)throw new Error('empty frame '+sp);
  const pad=3,bw=x1-x0+1+pad*2,bh=y1-y0+1+pad*2,side=Math.max(bw,bh),S=Math.min(MAXS,side),k=S/side,o=document.createElement('canvas');o.width=o.height=S;
  const q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(t,x0-pad-(side-bw)/2,y0-pad-(side-bh),side,side,0,0,S,S);   // feet at the bottom
  const r={u:o.toDataURL('image/png'),c:o,w:bw*k,h:bh*k};X.cache[sp]=r;X.made++;return r}catch(e){ERR('art '+sp,e);return ''}};
const imgTag=(u,cls)=>'<img class="'+cls+'" src="'+u+'" alt="">';
/* ---------- when a sheet arrives: fill every waiting box / icon ---------- */
const WANT=new Set();
function done(sp){try{const r=X.art(sp);if(!r)return;WANT.delete(sp);
  for(const el of document.querySelectorAll('[data-ha269="'+sp+'"]')){el.outerHTML=imgTag(r.u,el.getAttribute('data-cls')||'pt235')}
  bagRefresh(sp)}catch(e){ERR('done',e)}}
setInterval(()=>{for(const sp of Array.from(WANT)){if(X.art(sp))done(sp)}},500);
function box(sp,cls){const r=X.art(sp);if(r)return imgTag(r.u,cls);WANT.add(sp);return '<span data-ha269="'+esc(sp)+'" data-cls="'+cls+'" style="display:inline-block;width:100%;height:100%"></span>'}
X.box=box;
/* ---------- 1. helper manager cards (r235 HELPERCARDS235.ico) ---------- */
const H5=window.HELPERCARDS235;
if(H5&&H5.on&&typeof H5.ico==='function'){const _ico=H5.ico;H5.ico=function(r){try{const sp=String((r&&r.sp)||'');if(sp&&X.has(sp)){X.stats.card++;return '<span class="pt235w">'+box(sp,'pt235')+'</span>'}}catch(e){ERR('ico',e)}return _ico.apply(this,arguments)}}
/* ---------- 2. bag icon + tooltip of captured monsters (ITEMS['cap_<id>'], was the blue orb) ---------- */
const isCap=it=>it&&typeof it.id==='string'&&it.id.indexOf('cap_')===0&&it.rec&&typeof it.rec==='object';
function capIcon(sp,prev){const f=function(g){try{const r=X.art(sp);if(r){const k=Math.min(52/r.c.width,52/r.c.height,1),w=r.c.width*k,h=r.c.height*k;g.save();g.imageSmoothingQuality='high';g.drawImage(r.c,32-w/2,58-h,w,h);g.restore();return}WANT.add(sp)}catch(_){}
  if(typeof prev==='function')try{prev(g)}catch(_){}};f.__ha269=sp;return f}
const capSp={};   // item id -> species, for refresh
function bagScan(){try{if(typeof P==='undefined'||!P||!P.inv||typeof ITEMS==='undefined')return;
  for(const it of P.inv){if(!isCap(it))continue;const sp=String(it.rec.sp||''),d=ITEMS[it.id];if(!sp||!d||!X.has(sp))continue;capSp[it.id]=sp;
   if(!(d.icon&&d.icon.__ha269)){d.icon=capIcon(sp,d.icon);clearIcon(it.id);X.stats.bag++}
   if(!X.cache[sp])X.art(sp)}}catch(e){ERR('bag',e)}}
function clearIcon(id){try{if(typeof ICONS!=='undefined')delete ICONS['i_'+id]}catch(_){}try{if(typeof ICONCV!=='undefined')delete ICONCV['i_'+id]}catch(_){}}
function bagRefresh(sp){let n=0;for(const id in capSp)if(capSp[id]===sp){clearIcon(id);n++}
 if(n)try{if(typeof G!=='undefined'&&G.win==='wInv'&&typeof renderInv==='function')renderInv()}catch(_){}}
bagScan();setInterval(bagScan,700);
try{const _ri=renderInv;renderInv=function(){bagScan();return _ri.apply(this,arguments)}}catch(e){ERR('hook renderInv',e)}
/* ---------- 3. capture card (#hpCard, shown when a monster is caught) ---------- */
const HP=window.__HELPER;
if(HP&&typeof HP.hmCard==='function'){const _hc=HP.hmCard;HP.hmCard=function(r){const out=_hc.apply(this,arguments);try{const sp=String((r&&r.sp)||''),c=document.getElementById('hpCard');
  if(c&&sp&&X.has(sp)&&!c.querySelector('.ha269p')){const d=document.createElement('div');d.className='ha269p';d.style.cssText='width:96px;height:96px;margin:2px auto 4px;display:flex;align-items:flex-end;justify-content:center';
   d.innerHTML=box(sp,'ha269i');c.insertBefore(d,c.firstChild);X.stats.pop++}}catch(e){ERR('card',e)}return out}}
try{const st=document.createElement('style');st.textContent='#hpCard .ha269p img,#hpCard .ha269p .ha269i{max-width:96px;max-height:96px;object-fit:contain}';document.head.appendChild(st)}catch(_){}
/* ---------- 4. yard helper while its sheets are still loading: static Art frame instead of the code shape ---------- */
try{const _de=drawEnemy;drawEnemy=function(en){try{const HS=window.HOUSE;if(en&&HS&&typeof G!=='undefined'&&G.zone===HS.ZID){const R=RR(en.type);
   if(R&&!R.ready&&R.cfg&&R.cfg.enabled){const r=X.art(en.type);
    if(!r&&r!==''){const s=Math.max(10,en.sz||20);ctx.save();ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(en.x,en.y+s*.35,s*.9,s*.32,0,0,6.2832);ctx.fill();ctx.restore();X.stats.yardWait=(X.stats.yardWait||0)+1;return}   // Art still downloading: only its shadow, never the code shape
    if(r){const D=R.data,C=clipOf(D),SH=sheetsOf(D)[(C.s)||0],s=Math.max(10,en.sz||20),
     sc=(s*(R.cfg.hK||2.6))/(D.refH||SH.cell[1])*(R.cfg.drawK||1),IM=sheetImg(en.type,R,C);
     if(IM){const cw=SH.cell[0],ch=SH.cell[1],AN=SH.anchor||[cw/2,ch],ay=en.y+s*.35;ctx.save();ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(en.x,ay,s*.9,s*.32,0,0,6.2832);ctx.fill();
      ctx.drawImage(IM,((C.c0)||0)*cw,C.row*ch,cw,ch,en.x-AN[0]*sc,ay-AN[1]*sc,cw*sc,ch*sc);ctx.restore();X.stats.yard++;return}}}}}catch(e){ERR('yard',e)}
  return _de.apply(this,arguments)}}catch(e){ERR('hook drawEnemy',e)}
/* ---------- 5. Gale Feather on Map 5 / Map 6 (audit find): its Art (approved 17 Oct) was meant to show there (Map 5/6 galeScope), but that switch only runs
   in the old Map 5/6 spawner; the monsters are now spawned by another spawner, so the Gale Feather stayed a white glow blob (code shape). Same switch, made here,
   with a setter so the helper drawing (scope 'home' for one draw) keeps working. ---------- */
const GALE_Z=['w22_map5_test','w23_map6_test'];
function galeFix(){try{const R=RR('galefeather');if(!R||!R.data||R.data.ha269scope)return!!R;R.data.ha269scope=1;
  const d=Object.getOwnPropertyDescriptor(R.data,'scope'),old=d&&d.get?d.get:()=>d?d.value:'studio';let ov=null;
  Object.defineProperty(R.data,'scope',{configurable:true,get(){if(typeof G!=='undefined'&&GALE_Z.indexOf(G.zone)>=0)return 'map56r269';return ov!=null?ov:old.call(R.data)},set(v){ov=(v==='studio'||v==null)?null:v}});
  X.stats.gale=1;return true}catch(e){ERR('gale',e);return false}}
if(!galeFix()){const iv=setInterval(()=>{if(galeFix())clearInterval(iv)},1000)}
X.ready=true;
})();

