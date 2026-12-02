
/* ---- r287e M4ROCKS287E (TEST ONLY; DeaRz 30 Nov 14:07 UTC "เช็คหินแมพ 4 ดูว่ามันวางถูกที่หรือเปล่าถ้าไม่ถูกก็เอาออก").
   Every rock / boulder / flat stone on Map 4 and the small decor that can sit wrong the same way were checked against the r287d ground (Art's cliff mask,
   water mask r2, walk mask r287d, stairs / bridges / lamps / cave / crystal / warps, dirt paths) and looked at in the game one by one.
   The ones below are hidden (with their collision and shadow, they are just not placed); nothing is moved. Only with the r287d ground (?m4dens=off = r287c
   exactly); ?m4rocks=off = r287d. Debug: window.M4ROCKS287E ---- */
/* ---- r287e part 2 (DeaRz 14:24 UTC "ดูสะพานด้วยนะ มันผิด"): the bridge front rail (and other moved props) went missing.
   Cause: r287 drew every moved / copied Map 4 prop by its own code at its OLD spot inside a shifted canvas. The game's drawImg() skips anything whose
   (old) spot is off screen, so a prop showed only while its old spot happened to be on screen too. Bridge 1's front rail came from (988,1120): bridges 2 and 3
   never showed their front rail (only the deck sprite's own beam ends were left, floating on the water), bridge 1 only sometimes; stairs / lamps / decor
   copied from far away blinked the same way. Fix: moved props are drawn natively at their new spot (stair tops get their cut line moved with them);
   only the flower beds (drawn from their own table, not from the prop) keep the shifted-canvas draw. ?m4movefix=off = r287d behaviour. ---- */
(function(){'use strict';const Q=String(location.search);
  const ON=!/[?&]m4movefix=off\b/.test(Q)&&!!(window.M4G287&&M4G287.on)&&!/[?&]m4ground2=off\b/.test(Q);window.M4MOVEFIX287E={on:ON,native:0,proxy:0};if(!ON)return;
  const S=window.M4MOVEFIX287E;const _d=drawProp;
  drawProp=function(p){if(!p||!p.m4gS||/^m4Fl\d/.test(p.t)){if(p&&p.m4gS)S.proxy++;return _d.apply(this,arguments)}
    let n=p.__m4n;if(!n){n=p.__m4n=Object.assign({},p);delete n.m4gS;delete n.__m4gP;delete n.__m4n}
    const dy=p.y-p.m4gS[1];n.x=p.x;n.y=p.y;n.m4sy=p.m4sy;if(p.m4cut!=null)n.m4cut=p.m4cut+dy;if(p.m4clip!=null)n.m4clip=p.m4clip+dy;S.native++;return _d.call(this,n)}})();
(function(){'use strict';
const Q=String(location.search);
const X=window.M4ROCKS287E={ver:'m4rocks-r287e',on:!/[?&]m4rocks=off\b/.test(Q)&&!!(window.M4DENS287D&&M4DENS287D.on),hidden:[],missing:[],err:null};
if(!X.on)return;
const M4=window.__M4T,ID=(M4&&M4.id)||'w22_map4_test';
const HIDE=[['m4Rs_rock-pair',1077,456],['m4R_rock-tilted-crack',1182,684],['m4Rf_1',631,1032],['m4Rf_1',256,1041],['m4Rf_2',603,1059],['m4Rf_3',558,1083],['m4R_rock-tilted-crack',300,2068],['m4R_rock-pair',1061,2339],['m4R_rock-pair',1290,2368],['m4Rs_rock-tilted-crack',1081,3036],['m4R_boulder-wide-a',1086,3044],['m4R_rock-pair',380,3137],['m4Rs_boulder-wide-b',684,3804],['m4Rs_rock-pair',236,3814],
  ['m4B_reeds-b',1130,600],['m4Fs_bush-round-a',1188,778],['m4B_reeds-a',717,825],['m4Fs_bush-round-a',709,834],['m4Fs_grass-clump-b',1773,1288],['m4Fs_bush-round-a',827,1396],['m4B_reeds-a',1104,1398],['m4Fs_bush-round-b',825,1551],['m4Fs_bush-round-b',1227,1555],['m4Fs_bush-round-a',205,2103],['m4B_bush-round-b',700,2368],['m4Fs_grass-clump-b',369,2417],['m4Fs_bush-round-a',754,3202],['m4Fs_bush-round-a',771,3547],['m4B_reeds-b',730,3784],['m4CG_svChCG2',921,3955],['m4CG_svChCG1',1130,4009],['m4CG_svChCG2',840,4088],['m4CG_svChCG5',859,4090]];
X.list=HIDE;
{const _l=loadPropsFor;loadPropsFor=function(zid){const out=_l.apply(this,arguments);if(zid!==ID||!Array.isArray(out))return out;
  try{const left=HIDE.map(h=>h.slice());X.hidden=[];const res=[];
    for(const p of out){let k=-1;if(p&&typeof p.t==='string')k=left.findIndex(h=>h[0]===p.t&&Math.abs(h[1]-p.x)<=1&&Math.abs(h[2]-p.y)<=1);
      if(k>=0){X.hidden.push(left[k]);left.splice(k,1);continue}res.push(p)}
    X.missing=left;try{if(typeof G!=='undefined'&&G.zone===ID)setTimeout(()=>{try{buildSolids()}catch(_){}},0)}catch(_){}
    return res}catch(e){X.err=String(e&&e.message||e);return out}}}
})();

