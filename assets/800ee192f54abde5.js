
/* ---- r306: sword wings skill BOOK (bound item) dropped by gate bosses, learn-on-use. TEST only. ?wingsdrop=off = GM grant only (r305 behaviour).
   Eligible = the gate boss's own level (enemy.L, read from boss data) >= cfg.minBossLv. Chance per eligible kill with pity: the Nth dry kill is guaranteed.
   NO player-level requirement to use the book. All numbers below are UNAPPROVED (Balance proposal, relayed 2 Dec). Counter saved per character in localStorage.
   Icon is TEMPORARY: a book drawn in code + the Art sword sprite from r305. ---- */
(function(){'use strict';
const Q=String(location.search||'');
const D=window.WDROP306={ver:'wingsdrop-r306',on:!/[?&]wingsdrop=off\b/.test(Q),err:null,log:[],
  cfg:{status:'UNAPPROVED',minBossLv:60,chance:0.15,pityAt:15,onlyFirstClear:true,itemId:'swordWingsBook'},
  stats:{kills:0,eligible:0,drops:0},rng:null};
const ERR=(w,e)=>{D.err=w+': '+((e&&e.message)||e);try{console.error('[WDROP306]',w,e)}catch(_){}};
const C=D.cfg,SKEY='lf_wdrop306';
const charKey=()=>{try{if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur])return CH.cur+':'+(CH.list[CH.cur].name||'')}catch(_){}return 'solo'};
const rd=()=>{try{return JSON.parse(localStorage.getItem(SKEY)||'{}')}catch(_){return {}}};
const rec=()=>{const o=rd()[charKey()];return o||{dry:0,learned:false}};
const wr=r=>{try{const o=rd();o[charKey()]=r;localStorage.setItem(SKEY,JSON.stringify(o))}catch(e){ERR('save',e)}};
D.state=()=>Object.assign({},rec());
D.reset=()=>wr({dry:0,learned:false});
const say=m=>{try{toast(m)}catch(_){}};
const R=()=>D.rng?D.rng():Math.random();
/* ---------- item (bound, temporary icon) ---------- */
const IMG=new Image();try{if(window.__WINGS305_IMG)IMG.src=window.__WINGS305_IMG}catch(_){}
function regItem(){try{if(typeof ITEMS!=='object'||!ITEMS||ITEMS[C.itemId])return;
  ITEMS[C.itemId]={n:'ตำราสกิล: ปีกดาบพิพากษา',d:'ตำราสกิลพิเศษ ผูกกับตัวละคร (ซื้อขายไม่ได้) ใช้แล้วเรียนสกิล "ปีกดาบพิพากษา" ทันที ไม่มีเงื่อนไขเลเวลผู้เล่น · ดรอปจากบอสเกตที่เลเวลบอส ≥ '+C.minBossLv+' · ไอคอนชั่วคราว',k:'use',col:'#9fd8ff',sell:0,bound:1,
    icon(g){try{g.globalCompositeOperation='lighter';g.drawImage(glowSprite('#9fd8ff'),4,4,56,56);g.globalCompositeOperation='source-over';
      g.fillStyle='#24345a';g.fillRect(14,10,36,44);g.fillStyle='#3a5a9a';g.fillRect(14,10,6,44);g.strokeStyle='#ffd36b';g.lineWidth=2;g.strokeRect(14,10,36,44);
      if(IMG.complete&&IMG.naturalWidth){g.save();g.translate(34,32);g.rotate(0.5);const s=34/IMG.naturalHeight;g.scale(s,s);g.drawImage(IMG,-64,-IMG.naturalHeight/2);g.restore()}
      else{g.fillStyle='#e8f4ff';g.fillRect(31,16,4,28)}}catch(_){}}}}catch(e){ERR('item',e)}}
/* ---------- learn-on-use ---------- */
D.learn=function(){try{const W=window.WINGS305;if(!W)return false;const r=rec();r.learned=true;wr(r);W.unlock(true);return true}catch(e){ERR('learn',e);return false}};
D.use=function(){try{if(typeof countItem==='function'&&countItem(C.itemId)<1)return false;const r=rec();
  if(r.learned){say('เรียนสกิลปีกดาบพิพากษาแล้ว');return true}
  if(typeof takeItem==='function')takeItem(C.itemId,1);D.learn();say('เรียนสกิล "ปีกดาบพิพากษา" แล้ว — ติดตั้งได้ที่หน้าสกิลพิเศษ');try{log('เรียนสกิลปีกดาบพิพากษา','g')}catch(_){}
  try{if(G.win==='wInv'&&typeof renderInv==='function')renderInv()}catch(_){}return true}catch(e){ERR('use',e);return false}};
try{const _u=useItemId;useItemId=function(id){if(D.on&&id===C.itemId)return D.use();return _u.apply(this,arguments)}}catch(e){ERR('hook use',e)}
/* ---------- drop roll ---------- */
D.roll=function(bossLv){const out={bossLv,eligible:false,drop:false,why:''};
  if(!D.on){out.why='off';return out}
  if(!(bossLv>=C.minBossLv)){out.why='below-min-level';return out}
  const r=rec();out.eligible=true;D.stats.eligible++;
  if(r.learned){out.why='already-learned';return out}
  const n=(r.dry|0)+1;
  if((C.pityAt>0&&n>=C.pityAt)||R()<C.chance){out.drop=true;out.pity=C.pityAt>0&&n>=C.pityAt;r.dry=0;out.why=out.pity?'pity':'roll'}else{r.dry=n;out.why='dry'}
  wr(r);out.dry=r.dry;return out};
D.give=function(x,y){try{const it={id:C.itemId,q:1,br:1};const ok=(typeof addItem==='function')?addItem(it):false;
  if(!ok&&typeof dropLoot==='function')dropLoot(x,y,{item:it,_gt:1,rare:1});
  D.stats.drops++;say('ได้รับ: ตำราสกิล ปีกดาบพิพากษา');try{log('★ ตำราสกิลปีกดาบพิพากษา ดรอป!','g')}catch(_){}return true}catch(e){ERR('give',e);return false}};
D.onBossKill=function(e){const lv=e.L!=null?e.L:(e.lvl||0);D.stats.kills++;
  if(C.onlyFirstClear){let first=false;try{if(e._first!=null)first=!!e._first;else{const R0=window.GATE2&&GATE2.run;first=!!(R0&&R0.reward&&R0.reward.first)}}catch(_){}
    if(!first){D.stats.notFirst=(D.stats.notFirst||0)+1;D.log.push("skip not-first-clear");return {bossLv:lv,eligible:false,drop:false,why:"not-first-clear"}}}
  const o=D.roll(lv);D.log.push(JSON.stringify(o));if(D.log.length>60)D.log.shift();if(o.drop)D.give(e.x,e.y);return o};
/* test hook: simulate one kill of a gate boss of level lv (no real boss needed) */
D.testKill=function(lv,first){return D.onBossKill({L:lv,_first:first===undefined?true:first,x:(window.P&&P.x)||0,y:(window.P&&P.y)||0,gateBoss:1,dead:true})};
try{const _k=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_k.apply(this,arguments);
  try{if(D.on&&e&&e.gateBoss&&e.dead&&!was&&!e._wd306){e._wd306=1;D.onBossKill(e)}}catch(er){ERR('kill',er)}return r}}catch(e){ERR('hook kill',e)}
/* ---------- keep the learned skill unlocked (saved per character) ---------- */
function sync(){try{regItem();if(!D.on)return;const W=window.WINGS305;if(W&&!W.unlocked&&rec().learned)W.unlock(true)}catch(_){}}
regItem();setInterval(sync,1500);
})();

