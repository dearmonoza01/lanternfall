
/* ---- r286 COOKUI286 (TEST ONLY). New campfire cooking window, look passed by DeaRz 29 Nov 2026 05:22 UTC on the mockup
   (artifact 2NJcbZjwzsKowBohvu85FB v11): title + close, fire bar, LEFT one-column menu (craftable first, status per row, recipe-scroll lock),
   RIGHT big dish + buff chips + a FIXED-height status line + ingredient slots (have/need) + quantity -/+ + start button with time.
   Ingredient picking: real bag stacks, MIXED per slot (- / + per row, "เลือกแล้ว X / ต้องใช้ N", clear, fill with plain), every fish species
   with its own Art icon, group tier limits from r183 (*fishU uncommon+, *fishR rare+). Each dish gets the statuses of ITS OWN pieces
   (pieces handed out in the order chosen; r183 pool rules: fish first, max 3 stats, caps, shiny fish x1.5 already in the values).
   Flags: ?cookui2=off  -> the r183 window exactly (nothing here runs)
          ?cooktime=off -> no long cooking: 2 s per serving, the food goes straight into the bag (old timing)
          ?cookmini=off -> no speed-up button / minigame
   COOKING TIME + MINIGAME NUMBERS = Balance proposal r3b, NOT APPROVED (one table: CK.cfg):
     per serving = 3 min (DeaRz 29 Nov 06:52 'start at 3 min') + 1 min x (pieces - 2), +1 min recipe-scroll dish, +1 more Steamed Fish (3-7 min); batch N = T x (1 + 0.5 (N-1)), N max 10
     the fire is needed only to START; the pot keeps cooking in real time (Date.now, saved in the house save) even after the fire dies;
     collect at the campfire / at the pot spot. Minigame: cook timer keeps running, 3 s per cleared tile, cascade x1.5 (2nd step) x2 (3rd+),
     total cut capped at 70% of the batch time, no item reward. Helper cooking is not touched.
   Debug: window.__CK286 ---- */
(function(){'use strict';
const Q=String(location.search);
const CK=window.__CK286={ver:'cookui-r286',on:!/[?&]cookui2=off\b/.test(Q),longTime:!/[?&]cooktime=off\b/.test(Q),mini:!/[?&]cookmini=off\b/.test(Q),err:null,stats:{opened:0,started:0,collected:0,mgTiles:0},log:[]};
if(!CK.on)return;
const ERR=(w,e)=>{CK.err=w+': '+((e&&e.message)||e);try{console.error('[CK286]',w,e)}catch(_){}};
CK.cfg={
  baseSec:180, minPerPiece:60, scrollPlus:60, steamedPlus:60, maxSec:600, batchK:.5, maxQty:10, offSec:2,
  mgPerTile:3, mgChain:[1,1.5,2], mgCap:.7, mgW:8, mgH:6, mgKinds:5};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let C,F,FS,H;
/* ---------------- data ---------------- */
const GROUPN={'*fish':'ปลาอะไรก็ได้','*fishU':'ปลาไม่ธรรมดาขึ้นไป','*fishR':'ปลาหายากขึ้นไป','*apple':'แอปเปิล'};
const TIERN={common:'ธรรมดา',uncommon:'ไม่ธรรมดา',rare:'หายาก',veryrare:'หายากมาก'},TR={common:0,uncommon:1,rare:2,veryrare:3};
let FBI=null;function fishMap(){const n=Object.keys(FS.cfg.fish).length;if(FBI&&FBI.n===n)return FBI.m;const m={};for(const sp in FS.cfg.fish){const f=FS.cfg.fish[sp];m[f.item]={sp,r:f.r,n:f.n}}FBI={n,m};return m}
const isFish=id=>id==='riverFish'||!!fishMap()[id];
const isShiny=id=>/_s$/.test(String(id||''));
const tierOf=id=>id==='riverFish'?'common':((fishMap()[id]||{}).r||null);
function groupIds(g){const fm=fishMap(),all=Object.keys(fm);if(g==='*fish')return all.concat(['riverFish']);if(g==='*fishU')return all.filter(i=>TR[fm[i].r]>=1);if(g==='*fishR')return all.filter(i=>TR[fm[i].r]>=2);if(g==='*apple')return ['farmApple','eastApple'];return [g]}
const idsOf=id=>id[0]==='*'?groupIds(id):[id];
const baseName=id=>String((ITEMS[id]||{}).n||id).replace(/\s*ไชนี่$/,'');
const nameOfIng=id=>id[0]==='*'?GROUPN[id]:baseName(id);
function icon(id){try{return itemIcon({id,q:1})||''}catch(_){return ''}}
/* every recipe the game has: the campfire list (8 r130 + known r2) + r2 dishes still locked behind a recipe scroll */
function allRecipes(){const out=[];const seen=new Set();for(const r of C.recipes){out.push({id:r.id,ing:r.ing,out:r.out,known:true,rd:(F.R||[]).find(x=>x.id===r.id)||null});seen.add(r.id)}
  for(const rd of (F.R||[]))if(!seen.has(rd.id))out.push({id:rd.id,ing:rd.ing,out:rd.id,known:false,rd});return out}
const pieces=r=>r.ing.reduce((s,a)=>s+a[1],0);
const isScroll=r=>!!(r.rd&&!r.rd.known);
function perServing(r){if(!CK.longTime)return CK.cfg.offSec;let s=CK.cfg.baseSec+CK.cfg.minPerPiece*Math.max(0,pieces(r)-2);if(isScroll(r))s+=CK.cfg.scrollPlus;if(r.id==='steamedFish')s+=CK.cfg.steamedPlus;return Math.max(CK.cfg.baseSec,Math.min(CK.cfg.maxSec,s))}
function batchSec(r,n){return CK.longTime?Math.round(perServing(r)*(1+CK.cfg.batchK*(n-1))):CK.cfg.offSec*n}
CK.timeTable=()=>{const o={};for(const r of allRecipes())o[r.id]=perServing(r);return o};
const fmt=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const fmtMin=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' นาที'};
function buffChips(r){let d=r.rd?r.rd.d:((ITEMS[r.out]||{}).d||'');d=d.replace(/\s*นาน\s*\d+\s*นาที/g,'').replace(/\s*\(ใช้ร่วมกับอาหารได้\)/,'');return d.split(/\s*·\s*/).filter(Boolean)}
function durTxt(r){try{const f=(ITEMS[r.out]||{}).food||{};if(!f.buff&&!f.hot)return '';if(!f.buff)return '';const s=f.sec==='cook'?C.cfg.FOOD_SEC:f.sec==='shop'?C.cfg.SHOP_FOOD_SEC:(f.sec||0);return s?'บัฟนาน '+Math.round(s/60)+' นาที':''}catch(_){return ''}}
/* ---------------- bag ---------------- */
function stacks(id){const ids=new Set(idsOf(id));const out=[];P.inv.forEach(it=>{if(it&&ids.has(it.id)&&it.q>0)out.push(it)});return out}
const haveOf=id=>stacks(id).reduce((a,it)=>a+it.q,0);
const canMake=r=>r.known?Math.min(...r.ing.map(a=>Math.floor(haveOf(a[0])/a[1]))):0;
const shortOf=r=>r.ing.filter(a=>haveOf(a[0])<a[1]).length;
/* chosen pieces: CH[recipe][slot] = [[stackObject,count],...] in the order chosen */
const CH={};let sel=null,QTY=1;
const needOf=(r,i)=>r.ing[i][1]*QTY;
function autoMix(r,i){const k=needOf(r,i);const st=stacks(r.ing[i][0]).sort((a,b)=>((a.st&&a.st.length?1:0)-(b.st&&b.st.length?1:0))||(b.q-a.q));const m=[];let need=k;for(const it of st){if(need<=0)break;const n=Math.min(it.q,need);if(n>0){m.push([it,n]);need-=n}}return m}
function mix(r,i){const cur=(CH[r.id]||{})[i];if(cur){const tot=cur.reduce((a,x)=>a+x[1],0);if(tot===needOf(r,i)&&cur.every(x=>P.inv.includes(x[0])&&x[0].q>=x[1]))return cur;delete CH[r.id][i]}return autoMix(r,i)}
/* per-dish statuses from the pieces of THAT dish (r183 pool rules) */
function dishPools(r){const dishes=[];for(let d=0;d<QTY;d++)dishes.push([]);
  r.ing.forEach((a,i)=>{const k=a[1];const list=[];for(const [it,n] of mix(r,i))for(let j=0;j<n;j++)list.push(it);
    for(let d=0;d<QTY;d++){const seen=new Set();for(const it of list.slice(d*k,(d+1)*k))if(!seen.has(it)){seen.add(it);dishes[d].push({id:a[0],it})}}});
  return dishes.map(ings=>{try{return F.status?F.pool(ings):{}}catch(_){return {}}})}
const poolTxt=p=>Object.keys(p).map(s=>F.cfg.name[s]+' +'+(Math.round(p[s]*100)/100)+'%').join(' ✦ ');
function statusLine(r){if(!r.known)return '';const P2=dishPools(r).map(poolTxt);if(QTY===1)return P2[0]?'✦ '+P2[0]:'';const parts=[];let a=0;
  for(let d=1;d<=P2.length;d++){if(d===P2.length||P2[d]!==P2[a]){parts.push('จานที่ '+(a+1)+(d-1>a?'-'+d:'')+': '+(P2[a]?'✦ '+P2[a]:'ไม่มีสถานะ'));a=d}}return parts.join(' / ')}
/* derived dish ids (same format + registration as r183) */
function regDerived(id){try{if(ITEMS[id])return true;const m=/^ds:([^:]+):(.*)$/.exec(id||'');if(!m||!ITEMS[m[1]])return false;const pool={};for(const part of m[2].split('_')){const q=/^(\w+)=([\d.]+)$/.exec(part);if(q&&q[1] in F.cfg.val)pool[q[1]]=+q[2]}
  const b=ITEMS[m[1]],f=b.food||{},nb=Object.assign({},f.buff||{});const add=(k,v)=>{nb[k]=(nb[k]||0)+v};for(const s in pool){const v=pool[s];if(s==='atk')add('atk',v/100);else if(s==='def')add('def',v/100);else if(s==='hp')add('hpPct',v/100);else if(s==='mp')add('mpPct',v/100);else if(s==='crit')add('crit',v);else if(s==='aspd')add('aspd',v/100)}
  const tx=Object.keys(pool).map(s=>F.cfg.name[s]+' +'+(Math.round(pool[s]*100)/100)+'%').join(' · ');ITEMS[id]=Object.assign({},b,{n:b.n+' ✦',d:(b.d||'')+' · สถานะวัตถุดิบ: '+tx,stTxt:tx,food:Object.assign({},f,{buff:nb,sec:f.sec||F.cfg.foodSec}),base:m[1]});return true}catch(e){ERR('regDerived',e);return false}}
/* ---------------- the pot (one at a time, saved) ---------------- */
const potState=()=>{try{const S=H.state();return S.cookPot286||null}catch(_){return null}};
function setPot(p){try{const S=H.state();if(p)S.cookPot286=p;else delete S.cookPot286;H.save()}catch(e){ERR('setPot',e)}}
CK.pot=potState;
const potLeft=p=>Math.max(0,(p.endsAt-Date.now())/1000);
function startCook(r){try{if(potState()){say('หม้อยังไม่ว่าง เก็บอาหารก่อน',1);return false}if(!fireNear()){say('ต้องอยู่ใกล้กองไฟที่ติดอยู่',1);return false}
  const n=Math.min(QTY,canMake(r));if(n<1||n!==QTY)return false;const pools=dishPools(r);const stl=statusLine(r);const outs=pools.map(p=>F.dishId?F.dishId(r.out,p):r.out);
  for(let i=0;i<r.ing.length;i++)for(const [it,k] of mix(r,i))it.q-=k;for(let i=P.inv.length-1;i>=0;i--)if(P.inv[i]&&P.inv[i].q<=0)P.inv.splice(i,1);
  const tot=batchSec(r,n);const f=C.fire;setPot({rid:r.id,out:r.out,outs,n,st:stl,total:tot,startAt:Date.now(),endsAt:Date.now()+tot*1000,cut:0,zone:G.zone,x:f?f.x:P.x,y:f?f.y:P.y});
  delete CH[r.id];QTY=1;CK.stats.started++;CK.log.push(['start',r.id,n,tot]);try{if(G.win==='wInv')renderInv()}catch(_){}
  if(!CK.longTime){/* old timing: food goes to the bag when the short timer ends, wherever the hero is */}
  return true}catch(e){ERR('startCook',e);return false}}
function collect(){const p=potState();if(!p||potLeft(p)>0)return false;try{const used=(window.QBAG222?QBAG222.used(P):P.inv.length);const need=new Set(p.outs.filter(id=>!P.inv.some(it=>it.id===id))).size;if(used+need>P.invSize){say('กระเป๋าเต็ม เก็บอาหารไม่ได้',1);return false}
  for(const id of p.outs){if(id!==p.out)regDerived(id);addItem({id,q:1})}setPot(null);CK.stats.collected++;CK.log.push(['collect',p.rid,p.n]);
  try{textAt(P.x,P.y-60,'+ '+baseName(p.out)+' ×'+p.n,'#ffd98a',16);log('เก็บ '+baseName(p.out)+' ×'+p.n+' แล้ว','g')}catch(_){}try{if(G.win==='wInv')renderInv()}catch(_){}return true}catch(e){ERR('collect',e);return false}}
CK.collect=collect;
const fireNear=()=>{const f=C.fire;return !!f&&f.lit&&f.zone===G.zone&&Math.hypot(f.x-P.x,f.y-P.y)<(C.cfg.FIRE_INTERACT||95)+80};
const potNear=p=>p&&p.zone===G.zone&&Math.hypot(p.x-P.x,p.y-P.y)<140;
function say(t,bad){try{log(t,bad?'r':'g')}catch(_){}toast(t)}
/* ---------------- CSS ---------------- */
const css=document.createElement('style');css.textContent=`
#ck2{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6);font-family:"Noto Sans Thai",system-ui,sans-serif;color:#f3e8d4;--u:6px}
#ck2.k-in{display:flex}
#ck2 *{box-sizing:border-box}
#ck2 .k-pn{position:relative;display:flex;flex-direction:column;gap:calc(var(--u)*1.1);padding:calc(var(--u)*1.3) calc(var(--u)*1.7) calc(var(--u)*1.6);border:calc(var(--u)*.25) solid #4a3c2e;border-radius:calc(var(--u)*2);background:linear-gradient(180deg,#221b15,#14100c);box-shadow:0 10px 50px #000c;overflow:hidden}
#ck2 .k-hd{display:flex;align-items:center;gap:calc(var(--u)*1.3);border-bottom:1px solid #3a3027;padding-bottom:calc(var(--u)*.9);flex:none}
#ck2 .k-hd svg{width:calc(var(--u)*3.6);height:calc(var(--u)*3.6);flex:none}
#ck2 .k-hd h3{margin:0;flex:1;font-weight:700;font-size:calc(var(--u)*3.1);line-height:1.1;padding-left:calc(var(--u)*1.3);border-left:1px solid #3a3027}
#ck2 .k-x{width:calc(var(--u)*4.6);height:calc(var(--u)*4.6);border-radius:calc(var(--u)*1);border:1px solid #4a3c2e;background:#0007;color:#f3e8d4;font-size:calc(var(--u)*2.6);cursor:pointer;flex:none}
#ck2 .k-fire{display:flex;align-items:center;gap:calc(var(--u)*1.4);padding:calc(var(--u)*.8) calc(var(--u)*1.6);border-radius:calc(var(--u)*1.3);border:1px solid #8a5a1e;background:linear-gradient(90deg,#3a230e,#24170c);flex:none}
#ck2 .k-fire .k-fl{font-size:calc(var(--u)*2.6);line-height:1}
#ck2 .k-fire .k-lbl{font-size:calc(var(--u)*1.9);padding-left:calc(var(--u)*1.2);border-left:1px solid #6a4a22;white-space:nowrap}
#ck2 .k-fire .k-tm{font-weight:700;font-size:calc(var(--u)*2.8);color:#ffb340;font-variant-numeric:tabular-nums;min-width:calc(var(--u)*8)}
#ck2 .k-bar{flex:1;height:calc(var(--u)*1.4);border-radius:9px;background:#120b05;border:1px solid #5a3c1a;overflow:hidden;min-width:20px}
#ck2 .k-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffb340,#ff9a1e)}
#ck2 .k-fire .k-pc{font-size:calc(var(--u)*2);font-variant-numeric:tabular-nums;min-width:calc(var(--u)*4.6);text-align:right}
#ck2 .k-bd{flex:1;min-height:0;display:grid;grid-template-columns:34% 1fr;gap:calc(var(--u)*1.3)}
#ck2.k-pt .k-bd{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}
#ck2.k-pt .k-box.k-menu{order:2}
#ck2 .k-box{background:#1b1612;border:1px solid #3a3027;border-radius:calc(var(--u)*1.3);min-height:0;display:flex;flex-direction:column}
#ck2 .k-box h4{margin:0;font-weight:600;font-size:calc(var(--u)*2.1);padding:calc(var(--u)*1) calc(var(--u)*1.4) calc(var(--u)*.6)}
#ck2 .k-ml{flex:1;overflow-y:auto;padding:0 calc(var(--u)*.9) calc(var(--u)*.9);display:flex;flex-direction:column;gap:calc(var(--u)*.7);scrollbar-width:thin;scrollbar-color:#5a4632 transparent}
#ck2 .k-it{display:flex;align-items:center;gap:calc(var(--u)*1.1);width:100%;padding:calc(var(--u)*.6) calc(var(--u)*.9);border-radius:calc(var(--u)*1);border:1px solid #3a3027;background:#241d17;color:inherit;font:inherit;text-align:left;cursor:pointer;flex:none}
#ck2 .k-it img{width:calc(var(--u)*5.8);height:calc(var(--u)*5.8);object-fit:contain;flex:none}
#ck2 .k-it .k-nm{flex:1;min-width:0;font-weight:600;font-size:calc(var(--u)*1.85);line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ck2 .k-it .k-nm small{display:block;font-weight:400;font-size:calc(var(--u)*1.4);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-ok{color:#7fd88a}#ck2 .k-bad{color:#ff6b5a}#ck2 .k-lk{color:#a3937c}#ck2 .k-tme{color:#a3937c}
#ck2 .k-it.k-sel{border-color:#e0a23a;box-shadow:0 0 0 1px #e0a23a inset,0 0 calc(var(--u)*1.4) #e0a23a55;background:#2e2416}
#ck2 .k-it.k-lock img{filter:grayscale(1) brightness(.55)}#ck2 .k-it.k-lock .k-nm{color:#a3937c}
#ck2 .k-rt{display:flex;flex-direction:column;gap:calc(var(--u)*.6);padding-bottom:calc(var(--u)*1.3);overflow:hidden}
#ck2 .k-hero{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:calc(var(--u)*1.8);padding:calc(var(--u)*.9) calc(var(--u)*2) 0;background:radial-gradient(ellipse at 22% 60%,#4a2e14 0%,transparent 60%)}
#ck2 .k-hero .k-big{width:calc(var(--u)*11.5);height:calc(var(--u)*11.5);object-fit:contain;filter:drop-shadow(0 6px 8px #000a)}
#ck2 .k-hero h5{margin:0;font-weight:700;font-size:calc(var(--u)*3.1);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-sw{height:2px;width:calc(var(--u)*13);background:linear-gradient(90deg,transparent,#ffb340,transparent);margin:calc(var(--u)*.3) 0 calc(var(--u)*.7)}
#ck2 .k-chips{display:flex;gap:calc(var(--u)*.55);flex-wrap:nowrap;overflow:hidden;height:calc(var(--u)*3);align-items:center}
#ck2 .k-chip{font-size:calc(var(--u)*1.5);padding:calc(var(--u)*.3) calc(var(--u)*.9);border-radius:calc(var(--u)*.8);background:#3a2a12;border:1px solid #6a5028;color:#ffe2a8;white-space:nowrap;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-pd{font-size:calc(var(--u)*1.4);color:#ffd76a;margin-top:calc(var(--u)*.45);line-height:1.3;height:calc(var(--u)*3.7);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#ck2 .k-dur{font-size:calc(var(--u)*1.4);color:#a3937c;margin-top:calc(var(--u)*.3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-ingT{font-weight:600;font-size:calc(var(--u)*1.9);padding:0 calc(var(--u)*2);display:flex;gap:calc(var(--u)*1);align-items:baseline;white-space:nowrap;overflow:hidden}
#ck2 .k-ingT small{font-weight:400;font-size:calc(var(--u)*1.35);color:#ffd98a;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-ings{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:calc(var(--u)*1.1);padding:0 calc(var(--u)*2)}
#ck2 .k-slot{position:relative;background:#241d17;border:1px solid #4a3c2e;border-radius:calc(var(--u)*1);padding:calc(var(--u)*.5) calc(var(--u)*.3) calc(var(--u)*.4);display:flex;flex-direction:column;align-items:center;color:inherit;font:inherit;cursor:pointer;min-width:0}
#ck2 .k-slot.k-empty{visibility:hidden}
#ck2 .k-slot img{width:calc(var(--u)*5.6);height:calc(var(--u)*5.6);object-fit:contain}
#ck2 .k-slot .k-stk{display:flex;gap:2px;height:calc(var(--u)*5.6);align-items:center}
#ck2 .k-slot .k-stk span{position:relative;display:block}
#ck2 .k-slot .k-stk img{width:calc(var(--u)*3.3);height:calc(var(--u)*3.3)}
#ck2 .k-slot .k-stk small{position:absolute;right:-3px;bottom:-4px;font-size:calc(var(--u)*1.15);font-weight:700;color:#fff;text-shadow:0 0 3px #000}
#ck2 .k-slot .k-cnt{font-weight:700;font-size:calc(var(--u)*2);font-variant-numeric:tabular-nums;line-height:1.1}
#ck2 .k-slot .k-sn{font-size:calc(var(--u)*1.2);color:#a3937c;text-align:center;line-height:1.15;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-slot .k-stb{position:absolute;left:4px;top:2px;color:#ffd76a;font-size:calc(var(--u)*1.6)}
#ck2 .k-slot .k-chg{position:absolute;right:3px;top:2px;font-size:calc(var(--u)*1.1);padding:0 calc(var(--u)*.5);border-radius:5px;background:#0009;color:#ffb340}
#ck2 .k-slot.k-short{border-color:#ff6b5a;background:#3a1610}#ck2 .k-slot.k-short img{filter:grayscale(.75) brightness(.7)}#ck2 .k-slot.k-short .k-cnt{color:#ff6b5a}
#ck2 .k-slot.k-hst{border-color:#c9a24a;box-shadow:0 0 10px #ffd76a33 inset}
#ck2 .k-act{display:flex;gap:calc(var(--u)*1.1);margin:auto calc(var(--u)*2) 0;height:calc(var(--u)*6.2);flex:none}
#ck2 .k-qst{display:flex;align-items:center;border:1px solid #4a3c2e;border-radius:calc(var(--u)*1.3);overflow:hidden;flex:none}
#ck2 .k-qst button{width:calc(var(--u)*4.4);height:100%;border:0;background:#0006;color:#f3e8d4;font-size:calc(var(--u)*2.5);cursor:pointer}
#ck2 .k-qst output{min-width:calc(var(--u)*5);text-align:center;font-weight:700;font-size:calc(var(--u)*2.2);font-variant-numeric:tabular-nums}
#ck2 button:disabled{opacity:.35;cursor:default}
#ck2 .k-go{flex:1;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*1.8);border-radius:calc(var(--u)*1.3);border:1px solid #ffd08a;background:linear-gradient(180deg,#ffc24d,#f09a12);color:#1a0e00;font:inherit;font-weight:700;font-size:calc(var(--u)*2.6);cursor:pointer;box-shadow:0 0 calc(var(--u)*2) #ff9a1e55;min-width:0;white-space:nowrap}
#ck2 .k-go .k-t{display:flex;align-items:center;gap:calc(var(--u)*.7);padding-left:calc(var(--u)*1.8);border-left:2px solid #0004;font-size:calc(var(--u)*2.3);font-variant-numeric:tabular-nums}
#ck2 .k-go:disabled{background:#3a3226;border-color:#4a4030;color:#8a7d66;box-shadow:none;opacity:1}
#ck2 .k-prog{flex:1;position:relative;border-radius:calc(var(--u)*1.3);border:1px solid #8a5a1e;background:#120b05;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:calc(var(--u)*2.1);font-variant-numeric:tabular-nums;min-width:0;white-space:nowrap}
#ck2 .k-prog i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#7a3e0a,#e07a12)}
#ck2 .k-prog span{position:relative}
#ck2 .k-boost{flex:none;padding:0 calc(var(--u)*1.8);border-radius:calc(var(--u)*1.3);border:1px solid #c9a8ff;background:linear-gradient(180deg,#9a6bff,#5b34c8);color:#fff;font:inherit;font-weight:700;font-size:calc(var(--u)*2.1);cursor:pointer;white-space:nowrap}
#ck2 .k-collect{flex:1;border-radius:calc(var(--u)*1.3);border:1px solid #b8f0b0;background:linear-gradient(180deg,#8fe39a,#3a9a4a);color:#06200a;font:inherit;font-weight:700;font-size:calc(var(--u)*2.5);cursor:pointer}
/* overlays */
#ck2 .k-ov{position:absolute;inset:0;z-index:5;background:#000b;display:flex;align-items:center;justify-content:center;border-radius:calc(var(--u)*2)}
#ck2 .k-pk{width:min(92%,calc(var(--u)*62));max-height:92%;display:flex;flex-direction:column;background:linear-gradient(180deg,#2c2216,#17100a);border:2px solid #e0a23a;border-radius:calc(var(--u)*1.5)}
#ck2 .k-pkh{display:flex;align-items:center;gap:calc(var(--u)*1.2);padding:calc(var(--u)*1) calc(var(--u)*1.4);border-bottom:1px solid #3a3027}
#ck2 .k-pkh h6{margin:0;flex:1;font-weight:700;font-size:calc(var(--u)*2.3);color:#ffb340;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-pkn{font-size:calc(var(--u)*1.5);color:#a3937c;white-space:nowrap}#ck2 .k-pkn.k-full{color:#7fd88a}
#ck2 .k-pkl{flex:1 1 auto;overflow-y:auto;padding:calc(var(--u)*.9) calc(var(--u)*1.1);display:flex;flex-direction:column;gap:calc(var(--u)*.7);min-height:0}
#ck2 .k-pr{display:flex;align-items:center;gap:calc(var(--u)*1.1);padding:calc(var(--u)*.6) calc(var(--u)*1);border-radius:calc(var(--u)*1);border:1px solid #3a3027;background:#241d17;flex:none}
#ck2 .k-pr.k-on{border-color:#e0a23a;background:#2e2416}#ck2 .k-pr.k-none{opacity:.38}
#ck2 .k-pr img{width:calc(var(--u)*5.2);height:calc(var(--u)*5.2);object-fit:contain;flex:none}
#ck2 .k-pt2{flex:1;min-width:0;display:flex;flex-direction:column}
#ck2 .k-pt2 b{font-weight:600;font-size:calc(var(--u)*1.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ck2 .k-pt2 small{font-size:calc(var(--u)*1.35);color:#a3937c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ck2 .k-pt2 small.k-st{color:#ffd76a}
#ck2 .k-tr{font-size:calc(var(--u)*1.2);font-weight:700;margin-left:calc(var(--u)*.7);padding:0 calc(var(--u)*.6);border-radius:5px}
#ck2 .k-tr.k-t0{background:#2e2a24;color:#cfc4b0}#ck2 .k-tr.k-t1{background:#16331d;color:#7fd88a}#ck2 .k-tr.k-t2{background:#132a44;color:#7fb8ff}#ck2 .k-tr.k-t3{background:#3a1844;color:#e09aff}
#ck2 .k-shn{font-size:calc(var(--u)*1.2);margin-left:calc(var(--u)*.5);color:#ffd76a}
#ck2 .k-pq{font-weight:600;font-size:calc(var(--u)*1.7);font-variant-numeric:tabular-nums;white-space:nowrap}
#ck2 .k-ps{display:flex;align-items:center;gap:3px;flex:none}
#ck2 .k-ps button{width:calc(var(--u)*3.8);height:calc(var(--u)*3.8);border-radius:calc(var(--u)*.8);border:1px solid #4a3c2e;background:#0006;color:#f3e8d4;font-size:calc(var(--u)*2);cursor:pointer}
#ck2 .k-ps output{min-width:calc(var(--u)*2.8);text-align:center;font-weight:700;font-size:calc(var(--u)*1.9)}
#ck2 .k-psec{font-weight:600;font-size:calc(var(--u)*1.5);color:#a3937c;padding:calc(var(--u)*.5) 2px 0}
#ck2 .k-pf{display:flex;align-items:center;gap:calc(var(--u)*.9);padding:calc(var(--u)*.9) calc(var(--u)*1.2);border-top:1px solid #3a3027;flex-wrap:wrap}
#ck2 .k-pf .k-sp{flex:1}
#ck2 .k-pb{height:calc(var(--u)*4.2);padding:0 calc(var(--u)*1.3);border-radius:calc(var(--u)*.9);border:1px solid #4a3c2e;background:#0006;color:#f3e8d4;font:inherit;font-weight:600;font-size:calc(var(--u)*1.6);cursor:pointer}
#ck2 .k-pb.k-okb{border-color:#ffd08a;background:linear-gradient(180deg,#ffc24d,#f09a12);color:#1a0e00;padding:0 calc(var(--u)*3)}
#ck2 .k-mg{position:absolute;inset:0;z-index:6;background:radial-gradient(ellipse at 30% 40%,#2a1f3a,#0d0a12 75%);display:grid;grid-template-columns:auto minmax(0,1fr);gap:calc(var(--u)*2.2);padding:calc(var(--u)*1.8) calc(var(--u)*2.2);align-items:center}
#ck2.k-pt .k-mg{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:center;justify-items:center}
#ck2 .k-board{display:grid;gap:calc(var(--u)*.35);padding:calc(var(--u)*.8);border-radius:calc(var(--u)*1.5);background:#00000080;border:2px solid #5b4a7a;touch-action:none}
#ck2 .k-tile{width:calc(var(--u)*6);height:calc(var(--u)*6);border-radius:calc(var(--u)*.9);background:#ffffff10;border:0;padding:2px;display:grid;place-items:center;cursor:pointer;transition:transform .12s,opacity .18s}
#ck2 .k-tile img{width:88%;height:88%;object-fit:contain;pointer-events:none}
#ck2 .k-tile.k-sel{background:#ffd76a55;box-shadow:0 0 0 2px #ffd76a inset;transform:scale(1.06)}#ck2 .k-tile.k-pop{opacity:0;transform:scale(1.5)}
#ck2.k-pt .k-tile{width:calc(var(--u)*5.4);height:calc(var(--u)*5.4)}
#ck2 .k-ings.k-busy{opacity:.4;pointer-events:none}
#ck2 .k-mgs{display:flex;flex-direction:column;gap:calc(var(--u)*1.2);min-width:0;width:100%}
#ck2 .k-mgs h6{margin:0;font-weight:700;font-size:calc(var(--u)*2.8);color:#ffd76a}
#ck2 .k-mgs p{margin:0;font-size:calc(var(--u)*1.55);color:#cfc2e8;line-height:1.4}
#ck2 .k-mgst{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*.9)}
#ck2 .k-mgst div{background:#0006;border:1px solid #5b4a7a;border-radius:calc(var(--u)*1.1);padding:calc(var(--u)*.8) calc(var(--u)*1.2)}
#ck2 .k-mgst small{display:block;font-size:calc(var(--u)*1.3);color:#a99cc6}
#ck2 .k-mgst b{font-size:calc(var(--u)*2.8);font-variant-numeric:tabular-nums;color:#fff}#ck2 .k-mgst .k-cut b{color:#7fd88a}
#ck2 .k-mgb{height:calc(var(--u)*1.8);border-radius:9px;background:#0008;border:1px solid #5b4a7a;overflow:hidden}#ck2 .k-mgb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7fd88a,#d8ff7a)}
#ck2 .k-combo{font-weight:700;font-size:calc(var(--u)*2.2);color:#ffd76a;min-height:calc(var(--u)*3)}
#ck2 .k-toast{position:absolute;left:50%;top:calc(var(--u)*9);transform:translateX(-50%);background:#1d3a22;border:1px solid #7fd88a;color:#7fd88a;padding:calc(var(--u)*.7) calc(var(--u)*1.8);border-radius:9px;font-weight:700;font-size:calc(var(--u)*2);white-space:nowrap;z-index:9;pointer-events:none}
#ck2Pot{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 54px);transform:translateX(-50%);z-index:60;display:none;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;background:rgba(20,12,6,.88);border:1px solid #b8924a;color:#ffe9b0;font:600 13px "Noto Sans Thai",system-ui,sans-serif;white-space:nowrap;pointer-events:auto;cursor:default}
#ck2Pot.k-done{border-color:#8fe39a;color:#c8ffcf;cursor:pointer}
#ck2Pot img{width:22px;height:22px;object-fit:contain}
`;document.head.appendChild(css);
const win=document.createElement('div');win.id='ck2';win.setAttribute('role','dialog');win.setAttribute('aria-label','ทำอาหาร');document.body.appendChild(win);
for(const ev of ['pointerdown','mousedown','touchstart','pointerup','mouseup','touchend','wheel','click'])win.addEventListener(ev,e=>e.stopPropagation(),{passive:ev!=='click'});
const chip=document.createElement('div');chip.id='ck2Pot';document.body.appendChild(chip);
for(const ev of ['pointerdown','mousedown','touchstart','pointerup','mouseup','touchend'])chip.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
chip.addEventListener('click',e=>{e.stopPropagation();const p=potState();if(!p)return;if(potLeft(p)>0){toast2('อาหารยังไม่เสร็จ');return}if(potNear(p)||fireNear())collect();else toast2('ไปเก็บที่กองไฟ / จุดตั้งหม้อ')});
function toast2(t){try{textAt(P.x,P.y-70,t,'#ffe9b0',15,{life:1.2})}catch(_){}}
const K=c=>String(c).split(' ').filter(Boolean).map(x=>'k-'+x).join(' ');const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=K(c);if(x!=null)e.textContent=x;return e};
const img=(id,cls)=>{const i=new Image();i.alt=baseName(id);i.src=icon(id);if(cls)i.className=K(cls);i.draggable=false;return i};
let open=false,frame=null,menuScroll=0,toastT=0;
function toast(t){if(!open||!frame)return;frame.querySelectorAll('.k-toast').forEach(x=>x.remove());const e=el('div','toast',t);frame.append(e);clearTimeout(toastT);toastT=setTimeout(()=>e.remove(),1700)}
/* size: one picture that scales; landscape = panel 1 : 0.58 ; portrait = full width, menu under the dish */
function layout(){if(!frame)return;const vw=innerWidth,vh=innerHeight,pt=vh>vw*1.05;win.classList.toggle('k-pt',pt);
  if(pt){const W=Math.min(vw-12,620),Hh=Math.min(vh-12,W*2.2);frame.style.width=W+'px';frame.style.height=Hh+'px';win.style.setProperty('--u',(W/100*1.85).toFixed(2)+'px')}
  else{const W=Math.min(vw-14,(vh-14)/.58,1000);frame.style.width=W+'px';frame.style.height=(W*.58)+'px';win.style.setProperty('--u',(W/100).toFixed(2)+'px')}}
addEventListener('resize',()=>{try{if(open)layout()}catch(_){}});
const POT='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 18h28v4c0 7-6 12-14 12S6 29 6 22z" fill="#f3e8d4"/><rect x="3" y="16" width="34" height="3" rx="1.5" fill="#f3e8d4"/><path d="M15 12c-2-2 2-4 0-7M20 12c-2-2 2-4 0-7M25 12c-2-2 2-4 0-7" stroke="#f3e8d4" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const CLOCK='<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 6.5V12l3.5 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
function status(r){if(!r.known)return ['lk','🔒 ต้องมีม้วนสูตร'];const m=canMake(r);return m>0?['ok','ทำได้ ×'+Math.min(m,99)]:['bad','ขาด '+shortOf(r)+' อย่าง']}
const rank=r=>!r.known?2:canMake(r)>0?0:1;
function render(){if(!open)return;try{const L=allRecipes();if(!sel||!L.find(r=>r.id===sel)){const s=L.slice().sort((a,b)=>rank(a)-rank(b))[0];sel=s&&s.id}
  const r=L.find(x=>x.id===sel);const ml=frame&&frame.querySelector('.k-ml');if(ml)menuScroll=ml.scrollTop;
  frame=el('div','pn');win.textContent='';win.append(frame);layout();
  const hd=el('div','hd');hd.insertAdjacentHTML('beforeend',POT);hd.append(el('h3','','คราฟอาหาร'));const x=el('button','x','✕');x.type='button';x.setAttribute('aria-label','ปิด');x.onclick=closeWin;hd.append(x);frame.append(hd);
  const fb=el('div','fire');fb.innerHTML='<span class="k-fl" aria-hidden="true">🔥</span><span class="k-lbl">ไฟจะดับใน</span><span class="k-tm"></span><span class="k-bar"><i></i></span><span class="k-pc"></span>';frame.append(fb);
  const bd=el('div','bd');const mb=el('div','box menu');mb.append(el('h4','','เลือกเมนู'));const ml2=el('div','ml');
  for(const rr of L.slice().sort((a,b)=>rank(a)-rank(b))){const [k,t]=status(rr);const b=el('button','it'+(rr.id===sel?' sel':'')+(rr.known?'':' lock'));b.type='button';b.append(img(rr.out));
    const nm=el('span','nm',baseName(rr.out));const sm=el('small',k,t);sm.append(el('span','tme',' · ⏱ '+fmt(perServing(rr))));nm.append(sm);b.append(nm);b.onclick=()=>{if(sel!==rr.id){sel=rr.id;QTY=1}render()};ml2.append(b)}
  mb.append(ml2);const rb=el('div','box rt');bd.append(mb,rb);frame.append(bd);
  if(r)right(rb,r);tick();ml2.scrollTop=menuScroll}catch(e){ERR('render',e)}}
function right(P2,r){const pot=potState();const m=canMake(r);if(r.known){QTY=Math.max(1,Math.min(QTY,Math.max(1,Math.min(m,CK.cfg.maxQty))))}else QTY=1;
  const h=el('div','hero');h.append(img(r.out,'big'));const tx=el('div');tx.style.minWidth='0';tx.append(el('h5','',baseName(r.out)),el('div','sw'));
  const ch=el('div','chips');for(const c of buffChips(r)){const cc=el('span','chip',c);cc.title=c;ch.append(cc)}tx.append(ch);
  const pd=el('div','pd',pot&&pot.rid===r.id?(pot.st||''):statusLine(r));pd.title=pd.textContent;tx.append(pd);
  const dt=durTxt(r);tx.append(el('div','dur',(dt?dt+' · ':'')+'วัตถุดิบ '+pieces(r)+' ชิ้น'));h.append(tx);P2.append(h);
  const busy=!!(pot&&pot.rid===r.id);const it=el('div','ingT','วัตถุดิบ');it.append(el('small','',busy?'กำลังทำอยู่ในหม้อ · เลือกวัตถุดิบรอบใหม่ได้เมื่อเก็บอาหารแล้ว':'แตะช่องเพื่อเลือก / คละได้ · ✦ สถานะติดไปกับอาหาร'));P2.append(it);
  const g=el('div',busy?'ings busy':'ings');for(let i=0;i<4;i++){const a=r.ing[i];if(!a){const s=el('div','slot empty');s.append(el('div','cnt','0'));g.append(s);continue}
    const k=needOf(r,i),hv=haveOf(a[0]),ms=r.known?mix(r,i):[],anySt=ms.some(x=>x[0].st&&x[0].st.length),nc=stacks(a[0]).length;
    const s=el('button','slot'+(hv<k?' short':'')+(anySt?' hst':''));s.type='button';s.title=nameOfIng(a[0])+' · มี '+hv+' ต้องใช้ '+k;
    if(ms.length>1){const sk=el('span','stk');for(const [st,n] of ms.slice(0,3)){const o=el('span');o.append(img(st.id),el('small','','×'+n));sk.append(o)}s.append(sk)}
    else s.append(img(ms.length?ms[0][0].id:(a[0][0]==='*'?(a[0]==='*apple'?'eastApple':'riverFish'):a[0])));
    if(anySt)s.append(el('span','stb','✦'));if(nc>1)s.append(el('span','chg',nc+' แบบ ▾'));
    s.append(el('div','cnt',hv+'/'+k),el('div','sn',ms.length>1?'คละ '+ms.length+' แบบ':ms.length?baseName(ms[0][0].id)+(isShiny(ms[0][0].id)?' ★':''):nameOfIng(a[0])));
    s.onclick=()=>{if(r.known&&!(pot&&pot.rid===r.id))openPicker(r,i)};g.append(s)}P2.append(g);
  const act=el('div','act');
  if(pot&&pot.rid===r.id){const left=potLeft(pot);if(left<=0){const b=el('button','collect','เก็บอาหาร ×'+pot.n);b.type='button';b.onclick=()=>{if(collect())render()};act.append(b)}
    else{const pg=el('div','prog');const fi=el('i');fi.dataset.pot='1';const sp=el('span','','กำลังทำ… '+fmt(left));sp.dataset.pott='1';pg.append(fi,sp);act.append(pg);
      if(CK.mini&&CK.longTime){const bo=el('button','boost','⚡ เร่งเวลา');bo.type='button';bo.onclick=openGame;act.append(bo)}}}
  else{const qs=el('div','qst');const qm=el('button','','−'),qo=el('output','','×'+QTY),qp=el('button','','+');qm.type=qp.type='button';qm.setAttribute('aria-label','ลดจำนวนจาน');qp.setAttribute('aria-label','เพิ่มจำนวนจาน');
    qm.disabled=QTY<=1||!!pot;qp.disabled=QTY>=Math.min(m,CK.cfg.maxQty)||!!pot;qm.onclick=()=>{QTY--;render()};qp.onclick=()=>{QTY++;render()};qs.append(qm,qo,qp);
    const b=el('button','go');b.type='button';b.disabled=!r.known||m<1||!!pot;
    b.append(el('span','',pot?'หม้อไม่ว่าง ('+baseName(pot.out)+')':!r.known?'ต้องมีม้วนสูตรก่อน':m<1?'วัตถุดิบไม่พอ':'เริ่มทำอาหาร'));
    const t=el('span','t');t.innerHTML=CLOCK;t.append(fmt(batchSec(r,QTY)));b.append(t);b.onclick=()=>{if(startCook(r)){render();toast('เริ่มทำ '+baseName(r.out)+' ×'+potState().n)}};act.append(qs,b)}
  P2.append(act)}
/* ---------------- picker (mixed) ---------------- */
function openPicker(r,i){const id=r.ing[i][0],k=needOf(r,i);const draft=mix(r,i).map(x=>[x[0],x[1]]);const unit=isFish(idsOf(id)[0])||id.indexOf('*fish')===0?'ตัว':'ชิ้น';
  const ov=el('div','ov');const box=el('div','pk');const hd=el('div','pkh');const cnt=el('span','pkn');hd.append(el('h6','','เลือก '+nameOfIng(id)),cnt);const x=el('button','x','✕');x.type='button';x.setAttribute('aria-label','ปิด');x.onclick=()=>ov.remove();hd.append(x);box.append(hd);
  const L=el('div','pkl');const own=stacks(id).sort((a,b)=>(TR[tierOf(a.id)]||0)-(TR[tierOf(b.id)]||0)||(isShiny(a.id)-isShiny(b.id)));
  const fishSlot=idsOf(id).some(isFish);const ownIds=new Set(own.map(s=>s.id));const missing=fishSlot?idsOf(id).filter(z=>!isShiny(z)&&!ownIds.has(z)):[];
  const get=st=>{const d=draft.find(x=>x[0]===st);return d?d[1]:0};const sum=()=>draft.reduce((a,x)=>a+x[1],0);
  const rows=[];const ft=el('div','pf');const clr=el('button','pb','ล้าง'),fill=el('button','pb','เติมให้ครบด้วยของธรรมดา'),ok=el('button','pb okb','ตกลง');clr.type=fill.type=ok.type='button';ft.append(clr,fill,el('span','sp'),ok);
  const kinds=fishSlot?' · มี '+new Set(own.map(s=>s.id.replace(/_s$/,''))).size+'/'+new Set(idsOf(id).filter(z=>!isShiny(z))).size+' ชนิด':'';
  function upd(){const t=sum();cnt.textContent='เลือกแล้ว '+t+' / ต้องใช้ '+k+' '+unit+kinds;cnt.className='k-pkn'+(t===k?' k-full':'');ok.disabled=t!==k;fill.disabled=t>=k||!own.some(s=>!(s.st&&s.st.length)&&s.q>get(s));
    for(const o of rows){const v=get(o.s);o.n.textContent=v;o.row.classList.toggle('k-on',v>0);o.mi.disabled=v<1;o.pl.disabled=v>=o.s.q||t>=k}}
  function bump(s,d){const e=draft.find(x=>x[0]===s);if(e){e[1]+=d;if(e[1]<=0)draft.splice(draft.indexOf(e),1)}else if(d>0)draft.push([s,d]);upd()}
  if(!own.length)L.append(el('div','psec','ไม่มีในกระเป๋า'));
  for(const s of own){const row=el('div','pr');row.append(img(s.id));const t2=el('span','pt2');const nb=el('b','',baseName(s.id));const tr=tierOf(s.id);if(tr)nb.append(el('span','tr t'+TR[tr],TIERN[tr]));if(isShiny(s.id))nb.append(el('span','shn','★ ประกาย'));t2.append(nb);
    const hasSt=s.st&&s.st.length;t2.append(el('small',hasSt?'st':'',hasSt?'✦ '+F.txtSt(s.st,isShiny(s.id))+' → ติดไปกับอาหาร':'ไม่มีสถานะพิเศษ'));row.append(t2,el('span','pq','มี '+s.q));
    const ps=el('span','ps');const mi=el('button','','−'),n=el('output','','0'),pl=el('button','','+');mi.type=pl.type='button';mi.setAttribute('aria-label','ลด');pl.setAttribute('aria-label','เพิ่ม');
    mi.onclick=e=>{e.stopPropagation();bump(s,-1)};pl.onclick=e=>{e.stopPropagation();if(sum()<k&&get(s)<s.q)bump(s,1)};ps.append(mi,n,pl);row.append(ps);
    row.onclick=()=>{if(k===1){draft.length=0;draft.push([s,1]);upd();ok.click()}else if(sum()<k&&get(s)<s.q)bump(s,1)};rows.push({s,row,n,mi,pl});L.append(row)}
  if(missing.length){L.append(el('div','psec','ยังไม่มี (ตกได้ในเกม)'));for(const z of missing){const row=el('div','pr none');row.append(img(z));const t2=el('span','pt2');const nb=el('b','',baseName(z));const tr=tierOf(z);if(tr)nb.append(el('span','tr t'+TR[tr],TIERN[tr]));t2.append(nb,el('small','','มี 0'));row.append(t2);L.append(row)}}
  clr.onclick=()=>{draft.length=0;upd()};
  fill.onclick=()=>{let need=k-sum();for(const s of own.filter(z=>!(z.st&&z.st.length)).sort((a,b)=>b.q-a.q)){if(need<=0)break;const can=Math.min(s.q-get(s),need);if(can>0){bump(s,can);need-=can}}upd()};
  ok.onclick=()=>{(CH[r.id]=CH[r.id]||{})[i]=draft.map(x=>[x[0],x[1]]);ov.remove();render()};
  box.append(L,ft);ov.append(box);ov.onclick=e=>{if(e.target===ov)ov.remove()};frame.append(ov);upd()}
/* ---------------- minigame (match-3 with ingredient tiles) ---------------- */
let MG=null;
function openGame(){const p=potState();if(!p||potLeft(p)<=0)return;const r=allRecipes().find(x=>x.id===p.rid);const types=[...new Set(r.ing.map(a=>a[0][0]==='*'?(a[0]==='*apple'?'eastApple':'riverFish'):a[0]))];
  for(const z of ['tomato','onion','wheat','potato','mtGrape','indigoBerry','mistCarrot','cabbage'])if(types.length<CK.cfg.mgKinds&&!types.includes(z))types.push(z);types.length=Math.min(types.length,CK.cfg.mgKinds);
  const W=CK.cfg.mgW,Hh=CK.cfg.mgH;const ov=el('div','mg');const bd=el('div','board');bd.style.gridTemplateColumns='repeat('+W+',auto)';const side=el('div','mgs');
  side.append(el('h6','','⚡ เร่งไฟ! เรียงวัตถุดิบ'),el('p','','สลับช่องที่ติดกันให้เรียง 3 ขึ้นไป ทุกอันที่หาย = ลดเวลาทำ '+CK.cfg.mgPerTile+' วิ คอมโบต่อเนื่อง ×'+CK.cfg.mgChain[1]+' ×'+CK.cfg.mgChain[2]+' · ลดได้สูงสุด '+Math.round(CK.cfg.mgCap*100)+'% ของเวลาทั้งหม้อ · เวลาทำยังเดินอยู่'));
  const st=el('div','mgst');const a=el('div','cut');a.append(el('small','','ลดเวลาไปแล้ว'),el('b','','0 วิ'));const b=el('div');b.append(el('small','','เหลือเวลาทำ'),el('b','',fmt(potLeft(p))));st.append(a,b);
  const bar=el('div','mgb');const bi=el('i');bar.append(bi);const cb=el('div','combo','');const back=el('button','pb okb','กลับไปหน้าทำอาหาร');back.type='button';back.onclick=()=>closeGame();
  side.append(st,bar,cb,back);ov.append(bd,side);frame.append(ov);
  MG={types,W,Hh,bd,a:a.querySelector('b'),b:b.querySelector('b'),bi,cb,ov,grid:[],sel:null,busy:false};
  do{MG.grid=Array.from({length:W*Hh},()=>Math.floor(Math.random()*types.length))}while(find().size||!hasMove());draw();mgTick()}
function closeGame(){if(!MG)return;MG.ov.remove();MG=null;render()}
CK.closeGame=closeGame;
function draw(){const {bd,grid,types,W}=MG;bd.textContent='';grid.forEach((v,i)=>{const t=el('button','tile'+(MG.sel===i?' sel':''));t.type='button';t.dataset.i=i;t.append(img(types[v]));t.onpointerdown=e=>{e.preventDefault();down(i,e)};bd.append(t)})}
let dragFrom=null,dragXY=null;
function down(i,e){if(!MG||MG.busy)return;dragFrom=i;dragXY=[e.clientX,e.clientY];const W=MG.W;
  const mv=ev=>{if(dragFrom==null||!MG)return;const dx=ev.clientX-dragXY[0],dy=ev.clientY-dragXY[1];const th=(MG.bd.firstChild?MG.bd.firstChild.offsetWidth:30)*.45;
    if(Math.max(Math.abs(dx),Math.abs(dy))>th){const x=dragFrom%W,y=Math.floor(dragFrom/W);const tx=x+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0),ty=y+(Math.abs(dy)>=Math.abs(dx)?Math.sign(dy):0);const f=dragFrom;dragFrom=null;up();if(tx>=0&&tx<W&&ty>=0&&ty<MG.Hh){MG.sel=null;trySwap(f,ty*W+tx)}}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',upc)};const upc=()=>{if(dragFrom!=null)tap(dragFrom);dragFrom=null;up()};
  addEventListener('pointermove',mv);addEventListener('pointerup',upc)}
function tap(i){if(!MG||MG.busy)return;const s=MG.sel,W=MG.W;if(s==null){MG.sel=i;return draw()}if(s===i){MG.sel=null;return draw()}const adj=(Math.abs(s-i)===1&&Math.floor(s/W)===Math.floor(i/W))||Math.abs(s-i)===W;MG.sel=null;if(adj)trySwap(s,i);else{MG.sel=i;draw()}}
CK._mgTap=tap;
const swap=(a,b)=>{const g=MG.grid;[g[a],g[b]]=[g[b],g[a]]};
function trySwap(a,b){swap(a,b);if(!find().size){swap(a,b);draw();MG.cb.textContent='สลับแล้วไม่เกิดแถว';return}draw();resolve(1)}
function find(){const g=MG.grid,W=MG.W,Hh=MG.Hh,out=new Set();for(let y=0;y<Hh;y++)for(let x=0;x<W-2;x++){const v=g[y*W+x];if(v<0)continue;let n=1;while(x+n<W&&g[y*W+x+n]===v)n++;if(n>=3)for(let k=0;k<n;k++)out.add(y*W+x+k)}
  for(let x=0;x<W;x++)for(let y=0;y<Hh-2;y++){const v=g[y*W+x];if(v<0)continue;let n=1;while(y+n<Hh&&g[(y+n)*W+x]===v)n++;if(n>=3)for(let k=0;k<n;k++)out.add((y+k)*W+x)}return out}
CK._mgFind=()=>MG?[...find()]:[];
function hasMove(){const N=MG.W*MG.Hh,W=MG.W;for(let i=0;i<N;i++)for(const j of [i+1,i+W]){if(j>=N||(j===i+1&&j%W===0))continue;swap(i,j);const ok=find().size>0;swap(i,j);if(ok)return true}return false}
CK._mgMove=()=>{if(!MG)return null;const N=MG.W*MG.Hh,W=MG.W;for(let i=0;i<N;i++)for(const j of [i+1,i+W]){if(j>=N||(j===i+1&&j%W===0))continue;swap(i,j);const ok=find().size>0;swap(i,j);if(ok)return [i,j]}return null};
function resolve(chain){if(!MG)return;const m=find();if(!m.size){MG.busy=false;if(!hasMove()){MG.cb.textContent='ไม่มีทางเดิน สับกระดานใหม่';do{MG.grid=MG.grid.map(()=>Math.floor(Math.random()*MG.types.length))}while(find().size||!hasMove());draw()}return}
  MG.busy=true;const mul=CK.cfg.mgChain[Math.min(chain,CK.cfg.mgChain.length)-1];const gain=m.size*CK.cfg.mgPerTile*mul;CK.stats.mgTiles+=m.size;
  MG.bd.querySelectorAll('.k-tile').forEach(t=>{if(m.has(+t.dataset.i))t.classList.add('k-pop')});
  const got=cut(gain);MG.cb.textContent=got>0?((chain>1?'คอมโบ ×'+mul+'! ':'')+'−'+(Math.round(got*10)/10)+' วิ'):'เร่งได้สูงสุดแล้ว ('+Math.round(CK.cfg.mgCap*100)+'%)';
  setTimeout(()=>{if(!MG)return;const g=MG.grid,W=MG.W,Hh=MG.Hh;for(const i of m)g[i]=-1;for(let x=0;x<W;x++){let w=Hh-1;for(let y=Hh-1;y>=0;y--){const v=g[y*W+x];if(v>=0){g[w*W+x]=v;w--}}for(;w>=0;w--)g[w*W+x]=Math.floor(Math.random()*MG.types.length)}draw();setTimeout(()=>MG&&resolve(chain+1),230)},200)}
function cut(sec){const p=potState();if(!p)return 0;const cap=p.total*CK.cfg.mgCap;const room=Math.max(0,cap-(p.cut||0));const left=potLeft(p);const real=Math.min(sec,room,left);if(real<=0)return 0;p.cut=(p.cut||0)+real;p.endsAt-=real*1000;setPot(p);CK.log.push(['cut',Math.round(real*10)/10,Math.round(p.cut)]);return real}
CK.cutBy=cut;
function mgTick(){if(!MG)return;const p=potState();if(!p){closeGame();return}const left=potLeft(p);MG.a.textContent=(Math.round((p.cut||0)*10)/10)+' วิ';MG.b.textContent=fmt(left);MG.bi.style.width=Math.min(100,(p.cut||0)/(p.total*CK.cfg.mgCap)*100)+'%';
  if(left<=0){MG.cb.textContent='อาหารเสร็จแล้ว!';setTimeout(()=>{if(MG)closeGame()},700)}}
/* ---------------- ticks ---------------- */
function tick(){try{const f=C.fire;if(open&&frame){const tm=frame.querySelector('.k-fire .k-tm'),bi=frame.querySelector('.k-fire .k-bar i'),pc=frame.querySelector('.k-fire .k-pc');if(tm){const left=f&&f.lit?Math.max(0,f.left||0):0;const p=Math.round(left/C.cfg.FIRE_SEC*100);tm.textContent=fmt(left);bi.style.width=p+'%';pc.textContent=p+'%'}
    const pot=potState();if(pot){const fi=frame.querySelector('[data-pot]'),sp=frame.querySelector('[data-pott]');const left=potLeft(pot);if(fi){fi.style.width=Math.min(100,100-left/pot.total*100)+'%';sp.textContent='กำลังทำ… '+fmt(left);if(left<=0&&!MG)render()}}}
  const pot=potState();if(pot){const left=potLeft(pot);if(!CK.longTime&&left<=0){collect();chip.style.display='none'}
    else{chip.style.display=open?'none':'flex';chip.classList.toggle('k-done',left<=0);const txt=left>0?'🍲 '+baseName(pot.out)+' ×'+pot.n+' · '+fmt(left):'🍲 '+baseName(pot.out)+' ×'+pot.n+' เสร็จแล้ว · '+(potNear(pot)||fireNear()?'แตะเพื่อเก็บ':'เก็บที่กองไฟ');
      if(chip._t!==txt){chip._t=txt;if(chip._o!==pot.out||!chip.firstChild){chip.textContent='';chip.append(img(pot.out),document.createTextNode(''));chip._o=pot.out}chip.lastChild.textContent=' '+txt}}}
  else chip.style.display='none';
  if(MG)mgTick()}catch(e){ERR('tick',e)}}
function openWin(){try{if(open)return true;open=true;CK.stats.opened++;try{for(const k in keys)keys[k]=false;mouse.down=false}catch(_){}sel=potState()?potState().rid:null;QTY=1;win.classList.add('k-in');render();return true}catch(e){ERR('open',e);return false}}
function closeWin(){if(MG){MG.ov.remove();MG=null}open=false;win.classList.remove('k-in');win.textContent='';frame=null;return true}
CK.open=openWin;CK.close=closeWin;CK.isOpen=()=>open;
CK.select=(id,q)=>{sel=id;QTY=q||1;render()};CK.setMix=(rid,i,list)=>{(CH[rid]=CH[rid]||{})[i]=list;render()};CK.dishPools=id=>{const r=allRecipes().find(x=>x.id===id);return r?dishPools(r).map(poolTxt):null};
CK.openPicker=i=>{const r=allRecipes().find(x=>x.id===sel);if(r)openPicker(r,i)};CK.openGame=openGame;CK.mg=()=>MG;
addEventListener('keydown',e=>{try{if(!open)return;if(e.key==='Escape'){if(MG)closeGame();else{const ov=frame&&frame.querySelector('.k-ov');if(ov)ov.remove();else closeWin()}e.stopImmediatePropagation();e.preventDefault();return}if(!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.stopImmediatePropagation();e.preventDefault()}}catch(_){}},true);
/* ---------------- boot: take over the r183 window ---------------- */
function boot(){C=window.COOK;F=window.__F183;FS=window.__FISHING;H=window.HOUSE;if(!(C&&C.on&&C.recipes&&F&&F.ok&&FS&&FS.cfg&&H&&H.on))return false;
  F.openWin=openWin;   /* r183 takeOver() calls __F183.openWin() when the campfire window is asked for */
  try{const _up=update;update=function(dt){const r=_up.apply(this,arguments);try{if(open&&!fireNear())closeWin();const now=performance.now();if(now-(CK._tt||0)>250){CK._tt=now;tick()}}catch(e){ERR('upd',e)}return r}}catch(e){ERR('hook update',e)}
  CK.ready=true;return true}
{let n=0;const iv=setInterval(()=>{if(boot()||++n>120)clearInterval(iv)},500)}
})();

