
/* ---- r310: how each special skill is OBTAINED (DeaRz 2 Dec 08:37/08:39, via coordinator). TEST only. ?spobtain=off = r309 behaviour (Lv30 unlocks, the r306 wings numbers 15 % / pity 15 / first clear only).
   * Demon Domain: tied to Kraga (npc_demon_wounded, Map 6 where he already stands): the story affinity (CH1Q.api.aff) reaching 100 teaches it (placeholder grant text until Story writes it).
   * Sakura Blade: tied to Sabi (npc_beggar_reaper, NOT placed in any map yet): grant code is built but OFF (cfg.npc.sakura.enabled=false); Sakura keeps its Lv30 unlock until it is switched on.
   * Guardian 18 Arms: untouched (Luang Ta Suri, MONKQ).
   * Skill books (bound, use = learn, stop dropping once learned, icon = the r306 temporary wings-book icon, no new art): sword wings (gate bosses Lv>=60, WDROP306), Thunder Sword God (lightning fish in the house tank: one roll per pellet a fish actually eats while that fish is in the tank),
     Dragon Hunter (Veilwater Serpent, the Map 5 chapter-2 boss). 0.2 % each, pity OFF (pityAt 0 = off), onlyFirstClear false for the wings book. EVERYTHING below is UNAPPROVED / placeholder and lives in SPOBTAIN310.cfg.
   * Old saves keep a skill already used (PROF level > 1 or uses > 0, or it sits in a slot). GM buttons (not REAL or ?gm=on) grant each book / set Kraga + Sabi affinity 100. ---- */
(function(){'use strict';
const Q=String(location.search||'');
const SO=window.SPOBTAIN310={ver:'spobtain-r310',on:!/[?&]spobtain=off\b/.test(Q),err:null,log:[],rng:null,stats:{rolls:{},drops:{},learned:[]},
  cfg:{status:'UNAPPROVED - placeholders (DeaRz rules 2 Dec; numbers/pity/sources pending DeaRz + Balance)',
    books:{
      wings:{chance:0.002,pityAt:0,onlyFirstClear:false,minBossLv:60},
      thunder:{itemId:'thunderBook',chance:0.002,pityAt:0,source:'tankFeed',fishId:'cloudDragon',fishCandidates:['fs10','cloudDragon','mistEel','fs15'],perFish:false,name:'เทพดาบสายฟ้า'},
      dragon:{itemId:'dragonBook',chance:0.002,pityAt:0,source:'kill',bossType:'veilwater_serpent',name:'นักล่ามังกร'}},
    npc:{demon:{npc:'npc_demon_wounded',aff:100,enabled:true,skill:'dd',text:'ครากา: (ข้อความชั่วคราว รอ Story) เจ้าคือคนที่ข้าไว้ใจ... รับพลังนี้ไป — อาณาเขตปีศาจ'},
         sakura:{npc:'npc_beggar_reaper',aff:100,enabled:false,skill:'sak',text:'ซาบิ: (ข้อความชั่วคราว รอ Story) ดาบเล่มนี้ข้าเฝ้ามานาน... เจ้าควรได้ใช้มัน — ดาบซากุระ'},
         guardian:'unchanged: Luang Ta Suri / MONKQ'},
    keepIfUsed:true,syncMs:1500}};
if(!SO.on)return;
const C=SO.cfg;
const ERR=(w,e)=>{SO.err=w+': '+((e&&e.message)||e);try{console.error('[SPOBTAIN310]',w,e)}catch(_){}};
const KEY='lf_spobtain310';
const charKey=()=>{try{if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur])return CH.cur+':'+(CH.list[CH.cur].name||'')}catch(_){}return 'solo'};
const rdAll=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return {}}};
const rec=()=>{const o=rdAll()[charKey()]||{};o.thunder=o.thunder||{dry:0,learned:false};o.dragon=o.dragon||{dry:0,learned:false};o.demon=!!o.demon;o.sakura=!!o.sakura;return o};
const wr=r=>{try{const o=rdAll();o[charKey()]=r;localStorage.setItem(KEY,JSON.stringify(o))}catch(e){ERR('save',e)}};
SO.state=()=>rec();SO.reset=()=>wr({thunder:{dry:0,learned:false},dragon:{dry:0,learned:false},demon:false,sakura:false});
const R=()=>SO.rng?SO.rng():Math.random();
const say=m=>{try{if(window.SPECIAL1_309&&0){}typeof toast==='function'?toast(m):textAt(P.x,P.y-62,m,'#ffd3e2',13)}catch(_){}try{log(m,'w')}catch(_){}};
/* ---------- wings numbers (the r306 module) ---------- */
function applyWings(){try{const D=window.WDROP306;if(!D||!D.cfg)return;const b=C.books.wings;D.cfg.chance=b.chance;D.cfg.pityAt=b.pityAt;D.cfg.onlyFirstClear=b.onlyFirstClear;D.cfg.minBossLv=b.minBossLv;D.cfg.status='UNAPPROVED (r310: 0.2 %, pity off)'}catch(e){ERR('wings',e)}}
/* ---------- generic book ---------- */
const BOOK={thunder:{lab:'thunder',unlock:()=>{try{if(window.TH&&TH.give)TH.give();else if(window.THUNDER&&THUNDER.cfg)THUNDER.cfg.MINLV=0}catch(e){ERR('unlock th',e)}},isOn:()=>{try{return !!(window.SPSK&&SPSK.state('th')==='on')}catch(_){return false}}},
            dragon:{lab:'dragon',unlock:()=>{try{if(window.DH&&DH.unlock)DH.unlock(true)}catch(e){ERR('unlock dh',e)}},isOn:()=>{try{return !!(window.SPSK&&SPSK.state('dh')==='on')}catch(_){return false}}}};
const IMG=new Image();try{if(window.__WINGS305_IMG)IMG.src=window.__WINGS305_IMG}catch(_){}
function regItems(){try{if(typeof ITEMS!=='object'||!ITEMS)return;
  const mk=(id,name,why)=>{if(ITEMS[id])return;const w=ITEMS.swordWingsBook;ITEMS[id]={n:'ตำราสกิล: '+name,d:'ตำราสกิลพิเศษ ผูกกับตัวละคร (ซื้อขายไม่ได้) ใช้แล้วเรียนสกิล "'+name+'" ทันที · '+why+' · ไอคอนชั่วคราว (ใช้ภาพเดียวกับตำราปีกดาบ)',k:'use',col:'#9fd8ff',sell:0,bound:1,icon:(w&&w.icon)||function(g){}}};
  mk(C.books.thunder.itemId,'เทพดาบสายฟ้า','ดรอปตอนให้อาหารปลาสายฟ้าในตู้ปลา (ตัวเลข 0.2 % รอยืนยัน)');
  mk(C.books.dragon.itemId,'นักล่ามังกร','ดรอปจากงูหมอก Veilwater Serpent (ตัวเลข 0.2 % รอยืนยัน)')}catch(e){ERR('items',e)}}
function learnBook(key,silent){const r=rec();if(!r[key]||r[key].learned)return false;r[key].learned=true;wr(r);BOOK[key].unlock();SO.stats.learned.push(key);if(!silent)say('เรียนสกิล "'+C.books[key].name+'" แล้ว — ติดตั้งได้ที่หน้าสกิลพิเศษ');return true}
function bookRoll(key){const b=C.books[key],r=rec(),out={key,drop:false,why:''};
  if(r[key].learned){out.why='already-learned';return out}
  SO.stats.rolls[key]=(SO.stats.rolls[key]||0)+1;
  const n=(r[key].dry|0)+1;const pity=b.pityAt>0&&n>=b.pityAt;
  if(pity||R()<b.chance){out.drop=true;out.pity=pity;r[key].dry=0;out.why=pity?'pity':'roll'}else{r[key].dry=n;out.why='dry'}
  wr(r);out.dry=r[key].dry;return out}
function giveBook(key,x,y){try{const it={id:C.books[key].itemId,q:1,br:1};const ok=(typeof addItem==='function')?addItem(it):false;if(!ok&&typeof dropLoot==='function')dropLoot(x||P.x,y||P.y,{item:it,_gt:1,rare:1});
  SO.stats.drops[key]=(SO.stats.drops[key]||0)+1;say('ได้รับ: ตำราสกิล '+C.books[key].name);SO.log.push('drop '+key);return true}catch(e){ERR('give',e);return false}}
SO.roll=function(key){const o=bookRoll(key);SO.log.push(JSON.stringify(o));if(SO.log.length>60)SO.shift&&0;if(o.drop)giveBook(key);return o};
for(const key of ['thunder','dragon']){/* use hook per book */}
try{const _u=useItemId;useItemId=function(id){for(const key of ['thunder','dragon']){if(id===C.books[key].itemId){try{if(typeof countItem==='function'&&countItem(id)<1)return false;const r=rec();if(r[key].learned){say('เรียนสกิลนี้แล้ว');return true}takeItem(id,1);learnBook(key);try{if(G.win==='wInv'&&typeof renderInv==='function')renderInv()}catch(_){}return true}catch(e){ERR('use',e);return false}}}return _u.apply(this,arguments)}}catch(e){ERR('hook use',e)}
/* ---------- source: Dragon Hunter = Veilwater Serpent kill ---------- */
SO.onKill=function(e){const b=C.books.dragon;if(!e||e.type!==b.bossType)return null;try{if(G.zone==='anim_studio')return null}catch(_){}const o=SO.roll('dragon');return o};
try{const _k=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_k.apply(this,arguments);try{if(e&&!was&&e.dead&&!e._so310){e._so310=1;SO.onKill(e)}}catch(er){ERR('kill',er)}return r}}catch(e){ERR('hook kill',e)}
/* ---------- source: Thunder Sword God = feeding the tank while the lightning fish is in it ---------- */
let eatPrev=null;
SO.tankHas=function(id){try{const rt=window.__FISHTANK&&__FISHTANK.rt;if(!rt||!id)return false;return rt.some(f=>f&&f.rec&&(f.rec.sp===id||f.rec.sp===id+'_s'))}catch(_){return false}};
SO.onEat=function(force){const b=C.books.thunder;if(!b.fishId){return null}const has=force!=null?force:SO.tankHas(b.fishId);if(!has)return null;return SO.roll('thunder')};
function eatTick(){try{const t=window.__FISHTANK;if(!t||!t.stats)return;const n=t.stats.eaten|0;if(eatPrev===null){eatPrev=n;return}
  if(n>eatPrev){const d=n-eatPrev;eatPrev=n;for(let i=0;i<d;i++)SO.onEat()}else if(n<eatPrev)eatPrev=n}catch(e){ERR('eat',e)}}
setInterval(eatTick,120);
/* ---------- NPC affinity grants (Demon <- Kraga now; Sakura <- Sabi once placed) ---------- */
const affOf=id=>{try{return +CH1Q.api.aff(id)||0}catch(_){return 0}};
function usedBefore(k){try{const s=window.PROF&&PROF.state&&PROF.state()[k];if(s&&((s.lv|0)>1||(s.n|0)>0))return true}catch(_){}
  try{const id={dd:'spDemon',sak:'spSakura'}[k];if(id&&P.slots&&P.slots.indexOf(id)>=0)return true}catch(_){}return false}
const MIN={dd:()=>window.DDOM&&DDOM.cfg,sak:()=>window.SAKURA&&SAKURA.cfg};
const MINORIG={};
function npcGate(name){const g=C.npc[name],r=rec();if(!g||!g.enabled)return;const cfg=MIN[g.skill]&&MIN[g.skill]();if(!cfg)return;
  if(MINORIG[g.skill]==null)MINORIG[g.skill]=cfg.MINLV;
  if(!r[name]&&C.keepIfUsed&&usedBefore(g.skill)){r[name]=true;wr(r);SO.log.push('keep-used '+name)}   /* old saves keep a skill already used */
  if(!r[name]&&affOf(g.npc)>=g.aff){r[name]=true;wr(r);SO.stats.learned.push(name);SO.log.push('learn '+name);try{showDlg(g.text)}catch(_){say(g.text)}}
  cfg.MINLV=r[name]?MINORIG[g.skill]:99999}
function showDlg(t){say(t);try{let e=document.getElementById('so310Dlg');if(!e){e=document.createElement('div');e.id='so310Dlg';e.style.cssText='position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:99998;max-width:min(88vw,560px);padding:12px 18px;border-radius:12px;background:rgba(18,16,30,.95);border:2px solid #d9b65c;color:#fff6e0;font:600 16px/1.5 Sarabun,"Noto Sans Thai",system-ui,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .2s';document.body.appendChild(e)}
  e.textContent=t;e.style.opacity='1';clearTimeout(showDlg.t);showDlg.t=setTimeout(()=>{e.style.opacity='0'},5200)}catch(_){}}
/* ---------- keep learned books unlocked ---------- */
function sync(){try{regItems();applyWings();npcGate('demon');npcGate('sakura');const r=rec();
  for(const key of ['thunder','dragon']){if(r[key].learned&&!BOOK[key].isOn())BOOK[key].unlock();else if(!r[key].learned&&C.keepIfUsed){const k={thunder:'th',dragon:'dh'}[key];if(usedBefore(k)){r[key].learned=true;wr(r)}}}}catch(e){ERR('sync',e)}}
regItems();applyWings();setInterval(sync,C.syncMs);
/* ---------- GM buttons (not REAL, or ?gm=on) ---------- */
function gmTray(){try{if(window.__REAL&&!/[?&]gm=on\b/.test(Q))return;const d=document.createElement('div');d.id='so310Gm';d.style.cssText='position:fixed;left:8px;bottom:150px;z-index:20;display:flex;flex-direction:column;gap:3px';
  const mk=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='padding:3px 7px;border-radius:8px;border:1px solid #d9b65c;background:rgba(18,16,30,.9);color:#ffe9a8;font:700 11px system-ui;cursor:pointer';b.addEventListener('click',e=>{e.stopPropagation();fn()});for(const ev of ['pointerdown','mousedown','touchstart'])b.addEventListener(ev,e=>e.stopPropagation());d.appendChild(b)};
  mk('GM: ตำราปีกดาบ',()=>{try{addItem({id:'swordWingsBook',q:1,br:1})}catch(e){ERR('gm',e)}});
  mk('GM: ตำราสายฟ้า',()=>{try{regItems();addItem({id:C.books.thunder.itemId,q:1,br:1})}catch(e){ERR('gm',e)}});
  mk('GM: ตำรานักล่ามังกร',()=>{try{regItems();addItem({id:C.books.dragon.itemId,q:1,br:1})}catch(e){ERR('gm',e)}});
  mk('GM: ครากา ความสนิท 100',()=>SO.gmAff('npc_demon_wounded',100));
  mk('GM: ซาบิ ความสนิท 100',()=>SO.gmAff('npc_beggar_reaper',100));
  document.body.appendChild(d)}catch(e){ERR('gm tray',e)}}
SO.gmAff=function(id,v){try{const a=CH1Q.api;try{const f=a.flags();if(id==='npc_demon_wounded')f.kraga_met=true}catch(_){}const cur=affOf(id);if(v>cur)a.affAdd(id,null,v-cur);return affOf(id)}catch(e){ERR('gmAff',e);return -1}};
setTimeout(gmTray,1500);
})();

