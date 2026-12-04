
/* housechar320 (cloud Code, 3 Dec 2026). DeaRz 17:17 UTC "ทำไมสร้างตัวไหม่แล้วถึงได้บ้านลอยฟ้าเลย", decision card 19:30 UTC: "แยกต่อตัวละคร".
   Before: the sky house saved one blob for the whole browser (localStorage lf_house_v1), so every new character shared the first one's house and
   reconcile() handed it the house lantern at once.
   Now: one house blob per character, same pattern the game uses for character saves: lf_house_v1 stays the ACTIVE blob, the others are stashed in
   lf_house_chars320 {owner:<charKey of the active blob>, blobs:{charKey:json}, strip:{charKey:1}}. Swapped when the active character changes.
   First run (migration): the existing house goes to ONE character = the highest-level one (tie: lowest slot) [Code's pick for "the first character"].
   Every other character starts with no house; a lantern such a character already got from the bug is taken back unless it finished the
   blacksmith quest m2_02_forge_gift (then it keeps the lantern and gets its own empty house).
   Nothing is deleted: the old blob is also kept once in lf_house_v1_backup320. Off: ?housechar=off. Add after the house scripts and the character select script. */
(function(){
var Q=location.search; if(/[?&]housechar=off\b/.test(Q)) return;
var KEY='lf_house_chars320', HK='lf_house_v1', QID='m2_02_forge_gift';
var M=window.HOUSECHAR320={ver:'housechar320-r1',err:null,swaps:0,strips:0,migrated:null,log:[]};
function ERR(w,e){ M.err=w+': '+(e&&e.message||e); }
function ck(){ try{ if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur]) return CH.cur+':'+(CH.list[CH.cur].name||''); }catch(_){ } return null; }
function rd(){ try{ var o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&typeof o==='object'){ o.blobs=o.blobs||{}; o.strip=o.strip||{}; return o; } }catch(_){ } return null; }
function wr(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){ ERR('write',e); } }
function lvOf(i){ try{ var r=CH.list[i]; var raw=(i===CH.cur?localStorage.getItem(typeof SAVE_KEY!=='undefined'?SAVE_KEY:''):null)||(r&&r.save); var s=raw?JSON.parse(raw):null; var p=s&&(s.P||s.p||s.player||s); return (p&&(p.lvl||p.lv||p.level))|0; }catch(_){ return 0; } }
function migrate(){ var o=rd(); if(o) return o; o={v:1,owner:null,blobs:{},strip:{}};
  try{ var blob=localStorage.getItem(HK), best=-1, bl=-1, i;
    if(typeof CH!=='undefined'&&CH&&CH.list){ for(i=0;i<CH.list.length;i++){ if(!CH.list[i]) continue; var l=lvOf(i); if(l>bl){ bl=l; best=i; } } }
    var cur=ck();
    if(blob&&best>=0){ var ok=best+':'+(CH.list[best].name||''); try{ if(!localStorage.getItem(HK+'_backup320')) localStorage.setItem(HK+'_backup320',blob); }catch(_){ }
      o.blobs[ok]=blob; for(i=0;i<CH.list.length;i++){ if(CH.list[i]&&i!==best) o.strip[i+':'+(CH.list[i].name||'')]=1; }
      o.owner=ok; M.migrated=ok; }
    else { o.owner=cur; }
  }catch(e){ ERR('migrate',e); }
  wr(o); return o; }
function fresh(){ try{ localStorage.removeItem(HK); HOUSE.importSave({format:'lf_house',data:{}}); }catch(e){ ERR('fresh',e); } }
function swapTo(nk,isNew){ try{ if(!window.HOUSE||!HOUSE.load||!nk) return; var o=migrate(); if(o.owner===nk&&!isNew) return;
    if(o.owner&&o.owner!==nk){ try{ HOUSE.save(); }catch(_){ } var cur=localStorage.getItem(HK); if(cur) o.blobs[o.owner]=cur; }
    if(isNew){ delete o.blobs[nk]; delete o.strip[nk]; }
    var nb=o.blobs[nk];
    if(nb){ localStorage.setItem(HK,nb); HOUSE.load(); } else fresh();
    o.owner=nk; wr(o); M.swaps++; if(M.log.length<40) M.log.push([nk,!!nb,!!isNew]);
  }catch(e){ ERR('swap',e); } }
function questDone(){ try{ var r=CH1Q.api.state().q[QID]; return !!(r&&r.s==='d'); }catch(_){ return false; } }
function stripCheck(){ try{ var k=ck(); if(!k||typeof P==='undefined'||!P||!P.inv||typeof G==='undefined'||G.state!=='play') return; var o=rd(); if(!o||!o.strip[k]||o.owner!==k) return;
    if(typeof countItem!=='function'||typeof takeItem!=='function'||!window.CH1Q||!CH1Q.api) return;
    var S=HOUSE.state();
    if(!questDone()){ var n=countItem('houseLantern'); if(n>0){ takeItem('houseLantern',n); M.strips++; } if(S){ S.owned=false; S.lantern=null; HOUSE.save(); } }
    delete o.strip[k]; wr(o);
  }catch(e){ ERR('strip',e); } }
function hook(){ try{
  if(typeof chActivate!=='function'||!window.HOUSE||!HOUSE.importSave||typeof CH==='undefined') return false;
  if(!chActivate._hc320){ var _a=chActivate; var f=function(i){ var isNew=false; try{ isNew=!!(CH.list[i]&&!CH.list[i].save&&i!==CH.cur); }catch(_){ }
      var r=_a.apply(this,arguments); try{ swapTo(ck(),isNew); }catch(e){ ERR('act',e); } return r; }; f._hc320=1; chActivate=f; try{ window.chActivate=f; }catch(_){ } }
  migrate(); var k=ck(); if(k) swapTo(k,false);
  setInterval(function(){ try{ var k=ck(); if(k){ var o=rd(); if(o&&o.owner!==k) swapTo(k,false); } stripCheck(); }catch(e){ ERR('tick',e); } },500);
  return true; }catch(e){ ERR('hook',e); return true; } }
var tries=0, iv=setInterval(function(){ if(hook()||++tries>300) clearInterval(iv); },100);
})();

