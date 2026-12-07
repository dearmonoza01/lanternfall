
/* lazyground328 (cloud Code, 7 Dec 2026). DeaRz 7 Dec 00:13 UTC chose "ย่อ+โหลดตามแมพ": the big map ground pictures (Map 1, Map 3, Map 4, Map 12)
   are no longer downloaded at the title. Each starts downloading when the hero enters its map; the map's own code paints it when it arrives.
   When a ground arrives after the map is shown, the core tile cache and path mask are dropped, the ground canvas is renewed for maps whose
   canvas the browser keeps showing stale (Map 4, Map 12; same cure as resizefix r169) and the minimap picture is taken again.
   Files are found by the maps' own data (window.__M1G273.ground, __M3G277.src, __M4D287.ground, __M12_GROUND.src), so the build's file names do not matter.
   Must be the FIRST script of the page (it watches picture src settings). Off: ?lazyground=off. Debug: window.LAZYGROUND328 */
(function(){
if(/[?&]lazyground=off\b/.test(location.search)) return;
var M=window.LAZYGROUND328={ver:'lazyground328-r2',held:0,released:[],refreshed:0,cloned:0,retries:0,err:null};
var T=[ /* zones, where the map keeps its ground file, renew the ground canvas when it arrives late */
  {zones:['sylva_lab'],      get:function(){ return window.__M1G273&&__M1G273.ground; }},
  {zones:['astoria_capital'],get:function(){ return window.__M3G277&&__M3G277.src; }},
  {zones:['w22_map4_test'],  get:function(){ return window.__M4D287&&__M4D287.ground; }, clone:1},
  {zones:['map12'],          get:function(){ return window.__M12_GROUND&&__M12_GROUND.src; }, clone:1}];
var P=[];
function tail(u){ u=String(u||''); return u.indexOf('base64,')>=0?u:u.split('/').pop().split('?')[0]; }
function entryOf(u){ var t=tail(u); if(!t) return null; for(var i=0;T.length>i;i++){ var v=null; try{ v=T[i].get(); }catch(_){} if(v&&tail(v)===t) return T[i]; } return null; }
function cur(){ try{ return (typeof G!=='undefined'&&G&&G.state==='play')?G.zone:null; }catch(_){ return null; } }
var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'), sa=Element.prototype.setAttribute;
function hold(img,url){ var e=entryOf(url); if(!e) return false; var c=cur(); if(c&&e.zones.indexOf(c)>=0) return false;
  for(var i=0;P.length>i;i++) if(P[i].img===img){ P[i].url=url; return true; }
  P.push({img:img,url:url,e:e}); M.held++; return true; }
Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:d.enumerable,get:function(){ return d.get.call(this); },
  set:function(v){ try{ if(hold(this,v)) return; }catch(er){ M.err=String(er); } d.set.call(this,v); }});
Element.prototype.setAttribute=function(n,v){ try{ if(this instanceof HTMLImageElement&&String(n).toLowerCase()==='src'&&hold(this,v)) return; }catch(er){ M.err=String(er); } return sa.apply(this,arguments); };
function refresh(p){
  try{ if(typeof trnClear==='function') trnClear(); }catch(_){}
  try{ if(typeof LMASK!=='undefined') LMASK=null; }catch(_){}
  try{ if(p.e.clone&&typeof BG!=='undefined'&&BG&&BG.getContext&&!(window.__TILEBG&&__TILEBG.zone===G.zone)){ var c=document.createElement('canvas'); c.width=BG.width; c.height=BG.height; c.getContext('2d').drawImage(BG,0,0); BG=c; M.cloned++; } }catch(er){ M.err='clone '+er.message; }
  try{ if(window.__MINIMAP2&&__MINIMAP2.capture) __MINIMAP2.capture(G.zone); }catch(_){}
  M.refreshed++; }
/* r2 (desktop Code, 7 Dec; DeaRz 11:39 UTC "แมพ 4 ไม่โหลด"): Map 4 keeps TWO picture objects for one file, one of them paints the ground. If the other one finished
   first, the ground canvas was renewed before the painting one had arrived, which then painted the discarded canvas -> flat green for good. Now the canvas is renewed
   only when every released picture of that map has arrived; a failed download is asked again (2, 4, 6 ... max 15 s). */
function watch(p){ try{ var e=p.e, tries=0; e.wait=(e.wait||0)+1;
  p.img.addEventListener('load',function(){ e.wait--; setTimeout(function(){ try{ if(!e.wait&&e.zones.indexOf(cur())>=0) refresh(p); }catch(_){} },250); },{once:true});
  p.img.addEventListener('error',function(){ M.retries++; setTimeout(function(){ try{ if(!(p.img.complete&&p.img.naturalWidth)) d.set.call(p.img,p.url); }catch(_){} },Math.min(15000,2000*(++tries))); });
 }catch(er){ M.err=String(er); } }
function tick(){ try{ var c=cur(); if(!c||!P.length) return; for(var i=P.length-1;i>=0;i--){ var p=P[i]; if(p.e.zones.indexOf(c)>=0){ P.splice(i,1); watch(p); d.set.call(p.img,p.url); M.released.push(tail(p.url).slice(0,24)+'@'+c); } } }catch(er){ M.err=String(er); } }
M.pending=function(){ return P.map(function(p){ return tail(p.url).slice(0,24); }); };
setInterval(tick,150);
})();
