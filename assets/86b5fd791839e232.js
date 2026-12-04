
/* slotchar321 (cloud Code, 4 Dec 2026). DeaRz 4 Dec 06:04 UTC: "เมื่อสร้างตัว สกิลจะมีติดช่องมาเลยเหมือนตัวที่เคยสร้างไว้
   อยากให้มันไม่มีสกิลติดช่องสกิลเลย".
   Cause: every weapon keeps ONE skill-slot map for the whole browser (localStorage lanternfall_wsSlots_v1, _daggerSlots_v1, _bowSlots_v1,
   _staffSlots_v1, _holySlots_v1, _scytheSlots_v1, _knuckleSlots_v1, _hammerSlots_v1), never per character, and dagger + holy staff fill a
   default layout in memory when their map is empty. So a new character got the slots of the character played before (same family as the
   shared sky house, housechar320).
   Now: one set of slot maps per character (same pattern as housechar320): the 8 game keys stay the ACTIVE set, the others are stashed in
   lf_slots_chars321 {owner, sets:{charKey:{key:json}}}. A NEW character starts with every slot map EMPTY (no default layout either).
   Characters made before this file keep the slots they have now (first time seen = snapshot of the current set). Nothing is deleted.
   Off: ?slotchar=off. Add after the weapon skill scripts and the character select script (late; next to housechar320). */
(function(){
var Q=location.search; if(/[?&]slotchar=off\b/.test(Q)) return;
var KEY='lf_slots_chars321';
var M=window.SLOTCHAR321={ver:'slotchar321-r1',err:null,swaps:0,applied:0,log:[]};
function ERR(w,e){ M.err=w+': '+(e&&e.message||e); }
/* weapon -> [storage key, live slot object getter] (staff + holy share STF.slots; the holy module swaps the map object) */
var W=[['sw','lanternfall_wsSlots_v1',function(){return window.__WSK&&__WSK.slots}],
       ['dg','lanternfall_daggerSlots_v1',function(){return window.DGR&&DGR.slots}],
       ['bow','lanternfall_bowSlots_v1',function(){return window.BSK&&BSK.slots}],
       ['scy','lanternfall_scytheSlots_v1',function(){return window.SCYG&&SCYG.slots}],
       ['kn','lanternfall_knuckleSlots_v1',function(){return window.KNLINE&&KNLINE.slots}],
       ['ham','lanternfall_hammerSlots_v1',function(){return window.ROBOT&&ROBOT.slots}]];
var SK='lanternfall_staffSlots_v1', HK='lanternfall_holySlots_v1';
function holyOn(){ try{ return !!(window.HOLYW&&HOLYW.on); }catch(_){ return false; } }
function stf(){ return window.STF&&STF.slots; }
function ck(){ try{ if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur]) return CH.cur+':'+(CH.list[CH.cur].name||''); }catch(_){ } return null; }
function rd(){ try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o==='object'){ o.sets=o.sets||{}; return o; } }catch(_){ } return {v:1,owner:null,sets:{}}; }
function wr(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){ ERR('write',e); } }
function js(m){ try{ return JSON.stringify(m||{}); }catch(_){ return '{}'; } }
function fill(obj,src){ if(!obj) return; for(var k in obj) delete obj[k]; for(var j in (src||{})) obj[j]=src[j]; }
function parse(s){ try{ return JSON.parse(s||'{}')||{}; }catch(_){ return {}; } }
/* snapshot of the set in use now */
function snap(){ var s={},i,o; for(i=0;i<W.length;i++){ o=W[i][2](); s[W[i][1]]=o&&o.map?js(o.map):(localStorage.getItem(W[i][1])||'{}'); }
  var st=stf(); if(st&&st.map){ if(holyOn()){ s[HK]=js(st.map); s[SK]=localStorage.getItem(SK)||'{}'; } else { s[SK]=js(st.map); s[HK]=localStorage.getItem(HK)||'{}'; } }
  else { s[SK]=localStorage.getItem(SK)||'{}'; s[HK]=localStorage.getItem(HK)||'{}'; }
  return s; }
/* the staff / holy map not in use is held by the holy module; it is filled the moment it becomes the active one */
var pend={}, lastMap=null;
function apply(s){ var i,o;
  for(i=0;i<W.length;i++){ try{ localStorage.setItem(W[i][1],s[W[i][1]]||'{}'); o=W[i][2](); if(o&&o.map) fill(o.map,parse(s[W[i][1]])); }catch(e){ ERR('apply '+W[i][0],e); } }
  try{ localStorage.setItem(SK,s[SK]||'{}'); localStorage.setItem(HK,s[HK]||'{}'); var st=stf();
    if(st&&st.map){ if(holyOn()){ fill(st.map,parse(s[HK])); pend={off:parse(s[SK])}; } else { fill(st.map,parse(s[SK])); pend={on:parse(s[HK])}; } lastMap=st.map; } }catch(e){ ERR('apply staff',e); }
  refresh(); M.applied++; }
function refresh(){ try{ var S=window.__WSK&&__WSK.slots; if(S&&S.refresh) S.refresh(true); }catch(_){ } try{ if(typeof buildBar==='function') buildBar(); }catch(_){ } try{ if(typeof buildTouchSkills==='function') buildTouchSkills(); }catch(_){ } }
function swapTo(nk,isNew){ try{ if(!nk) return; var o=rd();
    if(o.owner&&o.owner!==nk) o.sets[o.owner]=snap();
    if(isNew){ var e={},i; for(i=0;i<W.length;i++) e[W[i][1]]='{}'; e[SK]='{}'; e[HK]='{}'; o.sets[nk]=e; }
    if(!o.sets[nk]) o.sets[nk]=snap();          /* a character made before this file: keeps what it has now */
    if(o.owner!==nk||isNew) apply(o.sets[nk]);
    o.owner=nk; wr(o); M.swaps++; if(M.log.length<40) M.log.push([nk,!!isNew]);
  }catch(e){ ERR('swap',e); } }
function save(){ try{ var k=ck(); if(!k) return; var o=rd(); if(o.owner!==k) return; o.sets[k]=snap(); wr(o); }catch(e){ ERR('save',e); } }
function hook(){ try{
  if(typeof chActivate!=='function'||typeof CH==='undefined'||!window.__WSK||!__WSK.slots) return false;
  if(!chActivate._sc321){ var _a=chActivate; var f=function(i){ var isNew=!!M._new; M._new=false;
      try{ save(); }catch(_){ }
      var r=_a.apply(this,arguments); try{ swapTo(ck(),isNew); }catch(e){ ERR('act',e); } return r; }; f._sc321=1; chActivate=f; try{ window.chActivate=f; }catch(_){ } }
  if(typeof chCreate==='function'&&!chCreate._sc321){ var _c=chCreate; var g=function(){ M._new=true; try{ return _c.apply(this,arguments); }finally{ M._new=false; } }; g._sc321=1; chCreate=g; try{ window.chCreate=g; }catch(_){ } }
  /* page load: put the active character's own set back (dagger / holy defaults would otherwise refill an empty set) */
  var k=ck(); if(k){ var o=rd(); if(o.sets[k]&&o.owner===k) apply(o.sets[k]); else swapTo(k,false); }
  setInterval(function(){ try{
      var st=stf(); if(st&&st.map&&st.map!==lastMap){ var on=holyOn(); if(on&&pend.on){ fill(st.map,pend.on); delete pend.on; refresh(); } else if(!on&&pend.off){ fill(st.map,pend.off); delete pend.off; refresh(); } lastMap=st.map; }
      var k2=ck(); if(k2){ var o2=rd(); if(o2.owner!==k2) swapTo(k2,false); }
    }catch(e){ ERR('tick',e); } },150);
  setInterval(save,3000);
  return true; }catch(e){ ERR('hook',e); return true; } }
var tries=0, iv=setInterval(function(){ if(hook()||++tries>300) clearInterval(iv); },100);
})();

