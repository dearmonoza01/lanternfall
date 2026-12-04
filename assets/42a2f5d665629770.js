
/* guideskill321 (cloud Code, 4 Dec 2026). DeaRz 4 Dec 04:57 UTC: "สอนการใส่สกิลยังผิดที่อยู่ ให้เริ่มตอนเราเลือกอาวุธ ...
   ตั้งแต่เลือกอาวุธครั้งแรกตอนเจอนางฟ้า และสอนการใส่สกิลตรงนั้น แค่ครั้งแรก".
   Before: guide318's skill tutorial waited until after the prologue, on the first calm normal map.
   Now: it starts in the white void right after the FIRST weapon pick at Lysel (quest pro_03_trial, once the pick dialogue is closed).
   Picking a weapon fills every skill slot by itself (until slotchar321: new characters start with empty slots), so there would be nothing to install. For the lesson the first attack skill of
   the new weapon is taken out of its slot just before the tutorial starts (Code's choice; only when it is in a slot), and the tutorial walks the player through
   ☰ -> สกิล -> ติดตั้ง -> tap the empty slot, all on the locked screen of guide318. If the player presses ข้ามการสอน (or the tutorial stops) the skill is put back.
   Once per character (the guide318 "seen" mark): re-choosing the weapon in pro_04, later weapon changes and characters that already
   finished the prologue never get it again; the old trigger on normal maps is switched off.
   Needs guide318.js (REAL since v3l21e). Off: ?guideskill321=off (old behaviour). */
(function(){
var Q=location.search; if(/[?&]guideskill321=off\b/.test(Q)) return;
var M=window.GUIDESKILL321={ver:'guideskill-321-r1',err:null,took:null,put:0,started:0};
function q(s){return document.querySelector(s)}
function pro(){try{var R=window.PROLOGUE;return R&&R.state&&typeof R.state==='object'?R.state:null}catch(e){return null}}
function dlgOpen(){var d=q('#qDlg');if(!d||d.hidden)return false;var cs=getComputedStyle(d);return cs.display!=='none'&&cs.visibility!=='hidden'}
/* first ACTIVE skill row of the held weapon that sits in a slot (needs the skill window rows; reads __WSK lines) */
function firstSkill(){try{var W=window.__WSK,t=P&&P.weapon&&P.weapon.t,L=W&&W.lines&&W.lines[t==='holy'?'staff':t];if(!L||!L.cols||!L.cols[0])return null;
  var a=L.cols[0].skills||[];for(var i=0;i<a.length;i++){var s=a[i];if(s&&s.type==='active'&&window.SLOTUI&&SLOTUI.slotOf&&SLOTUI.slotOf(s.k))return s.k}}catch(e){M.err='first '+e.message}return null}
function install(){try{
  var X=window.GUIDE318;if(!X||!X.tuts||!X.tuts.skill)return false;var T=X.tuts.skill;if(T._g321)return true;
  var oBegin=T.begin,oEnd=T.end,oDone=T.done;
  T.can=function(){var S=pro();if(!S||S.cur!=='pro_03_trial'||!S.weapon)return false;if(!/^w00_/.test(String(G.zone)))return false;
    if(G.win||dlgOpen()||document.body.classList.contains('wsAssign'))return false;var m=q('#hudMenuBtn');if(!m||!X.vis(m))return false;
    if(!window.SLOTUI||!SLOTUI.slotOf)return false;
    if(!this._t21){this._t21=Date.now();return false}return Date.now()-this._t21>1200};
  T.begin=function(){this._t21=0;try{if(oBegin)oBegin.call(this)}catch(e){}
    var k=firstSkill();M.took=k;M.started++;if(k){try{SLOTUI.uninstall(k)}catch(e){M.err='un '+e.message}}};
  /* the lesson is about the skill we took out: done when THAT skill is back in a slot (and the assign mode is over) */
  T.done=function(){var kk=M.took||this._k;if(kk){if(document.body.classList.contains('wsAssign'))return false;try{if(SLOTUI.slotOf(kk)){var s=this._k&&this.slot?this.slot():null;return s&&oDone?oDone.call(this):true}}catch(e){}return false}
    return oDone?oDone.call(this):true};
  T.end=function(done){try{if(oEnd)oEnd.call(this,done)}catch(e){}
    if(M.took){try{if(!SLOTUI.slotOf(M.took))setTimeout(function(){putBack(M.took)},200)}catch(e){M.err='back '+e.message}}};
  T._g321=1;return true}catch(e){M.err=String(e);return true}}
/* put the skill back after a skip: the same presses the lesson teaches (ติดตั้ง on its row in the skill window, then the empty slot) */
function tapEl(e){var r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,o={bubbles:true,cancelable:true,view:window,clientX:cx,clientY:cy,pointerType:'touch',isPrimary:true};
  try{var tc=new Touch({identifier:Date.now(),target:e,clientX:cx,clientY:cy});e.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[tc],targetTouches:[tc],changedTouches:[tc]}));
    e.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],targetTouches:[],changedTouches:[tc]}))}catch(_){}
  var PE=window.PointerEvent||MouseEvent;e.dispatchEvent(new PE('pointerdown',o));e.dispatchEvent(new PE('pointerup',o));e.dispatchEvent(new MouseEvent('click',o))}
function emptySlot(){var a=document.querySelectorAll('#tSkills .tsk.h2s-empty, #bar .slot.h2s-empty');for(var i=0;i<a.length;i++){var rr=a[i].getBoundingClientRect();if(rr.width>4&&rr.height>4&&getComputedStyle(a[i]).visibility!=='hidden')return a[i]}return null}
function putBack(k){try{if(G.win!=='wWpnSk')openWin('wSkill');
  setTimeout(function(){try{var row=document.querySelector('#wWpnSk .row[data-k="'+k+'"]'),b=row&&row.querySelector('.spInst');if(!b){M.err='back: no install button';try{closeWin()}catch(_){}return}b.click();
    setTimeout(function(){try{var e=emptySlot();if(e){tapEl(e);M.put++}else M.err='back: no empty slot';
      setTimeout(function(){try{if(document.body.classList.contains('wsAssign')){var SL=window.__WSK&&__WSK.slots;if(SL&&SL.stopAssign)SL.stopAssign()}if(G.win==='wWpnSk')closeWin()}catch(_){}},300)}catch(er){M.err='back2 '+er.message}},350)}catch(er){M.err='back1 '+er.message}},350)}catch(er){M.err='back0 '+er.message}}
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>200)clearInterval(iv)},150)}
})();

