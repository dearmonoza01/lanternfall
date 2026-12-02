
/* ---- r288b M3MARKET288 (TEST ONLY, ?m3market=off = r287g layout exactly).
   r288 (DeaRz 1 Dec 01:52 Bangkok): "เอาเก้าอี้หินด้านซ้ายกับพวกพร้อพต้นหญ้าไว่ตรงอื่นแล้วขยับตลาดชิดซ้ายมาอีกให้ใช้งานได้".
   r288b (DeaRz 1 Dec 06:30 Bangkok): "ช่องระหว่างร้านลดลงเหลือ 36 px ให้ชิดไปทางขวา" -> pottery stays at its r288 x, the other three
   pack right so each gap between neighbouring stall collision footprints is 36 px; the freed left end stays open lawn.
   Map 3 (astoria_capital) market row: produce / bread / fabric / pottery.
   Stall pieces (posts + crates + stool + north set + roof + slot frame), vendor spot, roof-fade areas and the contact-shadow
   anchor move together: real positions, not a draw offset. Bench + left flowers / pot + barrel stay on the north lawn (as r288).
   Front goods move with their stall. Colliders are untouched (same types, same discs). Debug: window.M3MARKET288 ---- */
(function(){'use strict';
const X=window.M3MARKET288={on:!/[?&]m3market=off\b/.test(String(location.search)),ver:'r288b',err:null,stats:{loads:0,moved:0,missed:[]}};
if(!X.on)return;
const Z='astoria_capital';
/* stall key -> [r287g centre, r288 centre, r288b centre] */
const S3=X.s3={produce:[537,268,382],bread:[709,492,566],fabric:[881,724,762],pottery:[1053,956,956]};
const ST=X.stalls={};for(const k in S3)ST[k]=[S3[k][0],S3[k][2]];
const DX=k=>ST[k][1]-ST[k][0];
const D2=k=>S3[k][2]-S3[k][1];
/* [type, oldX, oldY, newX, newY] for every non-stall-piece prop that moves */
const MV=X.moves=[
 /* stall slot frames (layout frames, no collision) */
 ['w22ds38',537,2240,ST.produce[1],2240],['w22ds39',709,2240,ST.bread[1],2240],['w22ds40',881,2240,ST.fabric[1],2240],['w22ds41',1053,2240,ST.pottery[1],2240],
 /* left end -> lawn north of the road, by the general-store flower bed (as r288) */
 ['m3BenchStoneN01',344,2150,770,1862],['w22ds35',344,2150,770,1862],
 ['m3d_potY',430,2140,676,1866],
 ['m3d_fl8',432,2185,890,1818],['m3d_fl1',406,2200,690,1812],['m3d_fl6',399,2233,808,1810],['m3d_fl1',300,2205,624,1836],
 ['m3d_barrel',430,2242,872,1864],['w22ds37',390,2263,832,1885],
 /* flower that would sit under the pottery roof */
 ['m3d_fl2',968,2190,1080,2104]];
/* front goods: [type, r287g x,y, r288 x,y, stall] -> the r288 spot shifted with its stall */
const FG=X.front=[
 ['m3d_crate',436,2275,236,2278,'produce'],['m3d_sackT',470,2300,280,2302,'produce'],['m3d_gs4',450,2336,305,2338,'produce'],['w22ds51',464,2340,319,2342,'produce'],
 ['w22ds43',526,2326,309,2326,'produce'],
 ['m3k_crate',616,2326,446,2292,'bread'],['w22ds44',616,2326,446,2292,'bread'],
 ['m3k_sack_T',700,2340,483,2340,'bread'],['w22ds48',700,2340,483,2340,'bread'],['m3d_gs6',735,2292,518,2292,'bread'],['m3d_sackO',760,2330,543,2330,'bread'],['w22ds45',766,2326,549,2326,'bread'],
 ['m3d_basket',824,2313,667,2313,'fabric'],['w22ds52',824,2313,667,2313,'fabric'],['m3d_gs5',880,2335,723,2335,'fabric'],['w22ds46',886,2326,729,2326,'fabric'],['w22ds49',950,2340,793,2340,'fabric'],
 ['m3d_basket',1040,2318,943,2318,'pottery'],['w22ds47',1046,2326,949,2326,'pottery'],['m3d_crate',1088,2290,991,2290,'pottery'],['m3d_barrel',1118,2300,1021,2300,'pottery'],['w22ds50',1100,2340,1003,2340,'pottery']];
for(const g of FG)MV.push([g[0],g[1],g[2],g[3]+D2(g[5]),g[4]]);
const sh=(a,d)=>{a[0]+=d;a[2]+=d};
try{
 /* produce stall data (p171 r4): pieces, contact-shadow anchor, roof-fade areas (same array objects the p171/p173 closures hold) */
 const PD=window.__M3STALL_PRODUCE;if(PD){const d=DX('produce');for(const p of PD.pieces)p.place[0]+=d;PD.anchor[0]+=d;if(PD.fade&&PD.fade.areas)PD.fade.areas.forEach(a=>sh(a,d))}else X.err='no produce data';
 /* stalls 2-4 data (p176) */
 const SD=window.__M3STALLS234;if(SD){for(const s of SD.stalls){const k=s.key;if(!ST[k]){X.err='stall key '+k;continue}const d=DX(k);
   for(const p of s.pieces)p.place[0]+=d;s.anchor[0]+=d;if(s.fade&&s.fade.areas)s.fade.areas.forEach(a=>sh(a,d))}}else X.err='no stalls234 data';
 /* vendor spots (r112 townnpc reads window.__TNSPOT every 400 ms; patch exposes it) */
 const SP=window.__TNSPOT;if(SP){SP.ast_fruit[0]=ST.produce[1];SP.ast_baker[0]=ST.bread[1];SP.ast_emma[0]=ST.fabric[1];SP.ast_cat_stall[0]=ST.pottery[1]}else X.err='no __TNSPOT';
}catch(e){X.err='data: '+e.message}
try{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==Z||!Array.isArray(out))return out;
  try{const left=MV.map(m=>m.slice());X.stats.missed=[];let n=0;
    for(const p of out){if(!p||typeof p.t!=='string')continue;const k=left.findIndex(m=>m&&m[0]===p.t&&Math.abs(m[1]-p.x)<=1.5&&Math.abs(m[2]-p.y)<=1.5);
      if(k<0)continue;const m=left[k];left[k]=null;p.x=m[3];p.y=m[4];p.__m3mk=1;n++}
    X.stats.missed=left.filter(Boolean).map(m=>m.slice(0,3).join(','));X.stats.moved=n;X.stats.loads++;out.sort((a,b)=>a.y-b.y)}catch(e){X.err='props: '+e.message}
  return out}}catch(e){X.err='hook: '+e.message}
/* if Map 3 is already the live zone (save loaded there before this script), rebuild its props once */
try{if(typeof G!=='undefined'&&G.zone===Z&&typeof loadZone==='function'&&typeof P!=='undefined'&&P)setTimeout(()=>{try{loadZone(Z,{x:P.x,y:P.y});X.reloaded=1}catch(_){}},0)}catch(_){}
})();

