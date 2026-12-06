
/* keys10_327 (desktop Code, 6 Dec 2026). DeaRz 6 Dec 04:24-04:25 UTC:
   (1) "แก้ใหม่เป็น 1 2 3 4 5 6 7 8 Q E" = the 10 skill-bar slots are keyed 1 2 3 4 5 6 7 8 Q E (were 1 2 3 4 5 6 Q E R F).
       Done in the page source by the build (every hard-coded slot-key list + the bar label list replaced; F is no longer a slot key and keeps its
       interact use through the main key handler). R / F do not cast slots any more, the old "slot 9 = R is reserved for the sword's Guardian Domain" rule is gone with R.
   (2) "ปุ่มตรงสกิล เอาออก หรือให้ขึ้นเหมือนที่เราตั้งในช่องเท่านั้น ไม่ให้มีฟิกช่อง": no fixed per-skill hotkeys.
       - this module (first script of the page, so its key listener runs before every other one) swallows the old fixed skill keys J U B N Y O R
         (sword / bow / dagger / staff rows: J U B N R + O Y) while the game is playing, so skills cast only from their bar slot keys.
         NOT swallowed: with ctrl / meta / alt, in text boxes, when any window is open, the housing build mode (R rotates), O next to the house lantern,
         R with the hammer in hand, and while the prologue skill trial is open (its table opens every row).
       - the skill window shows "ปุ่ม X" only for a skill that stands in a bar slot, and X is that slot's key (live: moves with the skill); not installed = no key text.
   Off (everything back to the old keys / old tooltip text): ?keys10=old (the slot arrays of the source stay on the new keys unless the build without this module is used). */
(function(){
var Q=String(location.search); var OFF=/[?&]keys10=old\b/.test(Q);
var M=window.KEYS10_327={ver:'keys10-r1',off:OFF,blocked:0,err:null,keys:['1','2','3','4','5','6','7','8','q','e'],getters:0};
var FIX={j:1,u:1,b:1,n:1,y:1,o:1,r:1};
function trial(){ try{ var a=window.__WSK&&__WSK.cfg&&__WSK.cfg.unlock; if(!a||!a.length) return false; for(var i=0;i<a.length;i++) if(a[i]!==1) return false; return true; }catch(_){ return false; } }
function onKey(e){ try{ if(OFF) return;
  var k=String(e.key||'').toLowerCase(); if(!FIX[k]) return;
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  var t=e.target; if(t&&/INPUT|TEXTAREA|SELECT/.test(String(t.tagName||''))) return;
  if(typeof G==='undefined'||!G||G.state!=='play') return;
  if(G.win) return;
  var H=window.HOUSE;
  if(k==='r'){ if(H&&H.build&&H.build.on) return; try{ if(typeof P!=='undefined'&&P&&P.weapon&&P.weapon.t==='hammer') return; }catch(_){} }
  if(k==='o'){ try{ if(H&&H.nearLantern&&H.nearLantern()) return; }catch(_){} }
  if(trial()) return;
  e.stopImmediatePropagation(); M.blocked++;
 }catch(x){ M.err=String(x&&x.message||x); } }
window.addEventListener('keydown',onKey,true);
/* the key label of the VISIBLE slot (desktop bar or phone ring) that holds a skill row, '' when it is not installed (a hidden, not repainted ring element is ignored) */
function slotKeyOf(rowK){ var alt=[rowK,rowK.replace(/^(bsk_|stf_|dg_|scy_|pas_)/,''),rowK.replace(/^stf_h_/,'h_')];
  var els=document.querySelectorAll('#bar .slot, #tSkills .tsk');
  for(var i=0;i<els.length;i++){ var el=els[i]; if(!el.getClientRects||!el.getClientRects().length) continue; var ds=el.dataset, hit=false;
    for(var k in ds){ if(k==='i'||k==='ti') continue; var v=ds[k]; if(v&&alt.indexOf(v)>=0){ hit=true; break; } }
    if(!hit) continue; var kb=el.querySelector('kbd'), t=kb&&kb.textContent?kb.textContent.trim().toUpperCase():''; if(t) return t; }
  return ''; }
/* tooltip key text of the weapon skill window follows the bar slot */
function wire(){ try{ if(OFF) return true; var W=window.__WSK, S=window.SLOTUI; if(!W||!W.lines||!S||!S.slotOf) return false; var n=0;
  for(var w in W.lines){ var cols=W.lines[w].cols||[]; for(var c=0;c<cols.length;c++){ var sk=cols[c].skills||[]; for(var i=0;i<sk.length;i++){ var s=sk[i]; if(!s||!s.k||s._k10) continue;
      if(c>=2) continue;                                     /* passives have no key */
      (function(s){ try{ Object.defineProperty(s,'key',{configurable:true,enumerable:true,get:function(){ try{ return slotKeyOf(s.k); }catch(_){ return ''; } },set:function(){}}); s._k10=1; n++; }catch(e){ M.err='def '+e.message; } })(s); } } }
  M.getters=n; return n>0; }catch(e){ M.err='wire '+e.message; return true; } }
if(!OFF&&!wire()){ var t=0, iv=setInterval(function(){ if(wire()||++t>600) clearInterval(iv); },300); }
})();
