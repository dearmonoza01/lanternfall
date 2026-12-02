
/* ---- r308: ONE special skill at a time (DeaRz 2 Dec 06:23 "สกิลพิเศษ กำหนดให้ใส่ได้แค่1อย่าง"). TEST only. ?special1=off = r307 behaviour (several special skills at once).
   Of every learned special skill (Sakura Blade, Demon Domain, Guardian 18 Arms, Thunder, Fist Storm, Dragon Hunter, Sword Wings, ...) only ONE is "equipped": only that one can sit in a skill slot / on its round button and be cast.
   The list is a registry (SPECIAL1_308.register) so future special skills plug in. Learned state, level-by-use (PROF) and cooldowns of the others are NOT touched.
   Equip = the existing "สกิลพิเศษ" page buttons (K -> ★ สกิลพิเศษ): pressing the button of another learned skill SWAPS it in (the old one leaves its slot, the new one takes that slot).
   My choices (SPECIAL1_308.cfg, pending DeaRz): swap only out of combat (no enemy aware of me within 700 px and no damage taken for 5 s); cooldowns carry over (each skill keeps its own cooldown, a swap resets nothing);
   default equipped when more than one is set = last used, else first learned in the registry order; the choice is saved per character (localStorage lf_special1_v1). ---- */
(function(){'use strict';
const Q=String(location.search||'');
/* r309 (DeaRz 2 Dec 08:27): default mode 'block' = place a special skill in ANY slot with the original buttons; a SECOND one is refused with "สกิลพิเศษใส่ได้แค่ 1 สกิล" (remove the old one first). ?special1=swap = the r308 auto-swap (out of combat only). ?special1=off = no limit. */
const S1=window.SPECIAL1_309=window.SPECIAL1_308={ver:'special1-r309',on:!/[?&]special1=off\b/.test(Q),mode:/[?&]special1=swap\b/.test(Q)?'swap':'block',err:null,reg:[],eq:null,last:null,stats:{swaps:0,blocked:0,removed:0,casts:0,refused:0},log:[],
  cfg:{status:'CODE CHOICE pending DeaRz',msg:'สกิลพิเศษใส่ได้แค่ 1 สกิล',outOfCombatOnly:true,combatRadius:700,combatSec:5,keepCooldown:true,tick:200}};
if(!S1.on)return;
const ERR=(w,e)=>{S1.err=w+': '+((e&&e.message)||e);try{console.error('[SPECIAL1]',w,e)}catch(_){}};
const KEY='lf_special1_v1';
const charKey=()=>{try{if(typeof CH!=='undefined'&&CH&&CH.cur>=0&&CH.list&&CH.list[CH.cur])return CH.cur+':'+(CH.list[CH.cur].name||'')}catch(_){}return 'solo'};
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return {}}};
function load(){const r=rd()[charKey()]||{};S1.eq=r.eq||null;S1.last=r.last||null}
function save(){try{const o=rd();o[charKey()]={eq:S1.eq,last:S1.last};localStorage.setItem(KEY,JSON.stringify(o))}catch(e){ERR('save',e)}}
let toastT=null;
function domToast(m){try{let e=document.getElementById('sp1Toast');if(!e){e=document.createElement('div');e.id='sp1Toast';e.style.cssText='position:fixed;left:50%;top:13%;transform:translateX(-50%);z-index:99999;max-width:min(86vw,560px);padding:10px 20px;border-radius:12px;background:rgba(18,16,30,.94);border:2px solid #ffd36b;color:#fff6e0;font:700 18px/1.4 Sarabun,"Noto Sans Thai",system-ui,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .15s';document.body.appendChild(e)}
  e.textContent=m;e.style.opacity='1';clearTimeout(toastT);toastT=setTimeout(()=>{e.style.opacity='0'},2400)}catch(_){}}
const say=m=>{domToast(m);try{textAt(P.x,P.y-62,m,'#ffd3e2',13)}catch(_){}try{log(m,'w')}catch(_){}};
const SP=()=>window.SPSK;
/* ---- registry: {id (SK / cooldown id), k (SPSK key), name, learned():bool, active():bool, deactivate()} ---- */
S1.register=function(d){if(!d||!d.id||S1.reg.some(x=>x.id===d.id))return false;S1.reg.push(d);return true};
const slotOf=id=>{try{return P.slots.indexOf(id)}catch(_){return -1}};
const stateOn=k=>{try{return !!(SP()&&SP().state&&SP().state(k)==='on')}catch(_){return false}};
function slotted(id,k,name,extra){S1.register(Object.assign({id,k,name,learned:()=>stateOn(k),active:()=>slotOf(id)>=0,deactivate:()=>{const i=slotOf(id);if(i>=0){P.slots[i]=null;try{buildBar()}catch(_){}}}},extra||{}))}
slotted('spSakura','sak','ดาบซากุระ');
slotted('spDemon','dd','อาณาเขตปีศาจ');
S1.register({id:'spGuardian',k:'g18',name:'ผู้พิทักษ์ 18 กร',learned:()=>stateOn('g18'),active:()=>{try{return !!(SP()&&SP().placed&&SP().placed.g18)&&stateOn('g18')}catch(_){return false}},deactivate:()=>{try{if(SP()&&SP().placed)SP().placed.g18=0;SP().sig=''}catch(_){}},activate:()=>{try{if(SP()&&SP().placed)SP().placed.g18=1;SP().sig=''}catch(_){}},round:true});
slotted('spThunder','th','เทพดาบสายฟ้า');
/* Fist Storm (spStorm) is a knuckle weapon skill, not a special skill: NOT registered (DeaRz/Code 2 Dec), it never blocks and is never blocked */
slotted('spDragon','dh','นักล่ามังกร');
slotted('spWings','sw','ปีกดาบพิพากษา');
const by=id=>S1.reg.find(x=>x.id===id);
const byK=k=>S1.reg.find(x=>x.k===k);
/* ---- combat check ---- */
let hurtAt=-99;
try{const _h=hurtPlayer;hurtPlayer=function(){try{hurtAt=time}catch(_){}return _h.apply(this,arguments)}}catch(e){ERR('hook hurt',e)}
S1.inCombat=function(){try{if(typeof time!=='undefined'&&time-hurtAt<S1.cfg.combatSec)return true;const R=S1.cfg.combatRadius;for(const e of enemies){if(!e||e.dead||e.hp<=0||!e.aggro)continue;if(Math.hypot(e.x-P.x,e.y-P.y)<R)return true}}catch(_){}return false};
S1.canSwap=()=>!S1.cfg.outOfCombatOnly||!S1.inCombat();
/* ---- state helpers ---- */
const activeIds=()=>S1.reg.filter(d=>{try{return d.active()}catch(_){return false}}).map(d=>d.id);
function deact(d){try{d.deactivate();S1.stats.removed++}catch(e){ERR('deact',e)}}
let prev=null,warm=0;
function enforce(){try{if(typeof P==='undefined'||!P||!P.slots||G.state!=='play')return;
  const A=activeIds();
  if(prev===null){/* first look (load / old save): keep one */
    if(A.length){let keep=(S1.eq&&A.includes(S1.eq))?S1.eq:(S1.last&&A.includes(S1.last))?S1.last:S1.reg.map(d=>d.id).find(id=>A.includes(id));
      for(const id of A)if(id!==keep)deact(by(id));S1.eq=keep;save()}
    prev=activeIds();return}
  const fresh=A.filter(id=>!prev.includes(id));
  if(fresh.length){/* the player pressed "place" on another special skill = a swap request (or a first equip) */
    const want=fresh[fresh.length-1],oldIds=A.filter(id=>id!==want);
    const changing=S1.eq&&S1.eq!==want&&(oldIds.length>0||by(S1.eq));
    if(S1.mode==='block'&&oldIds.length>0){deact(by(want));S1.stats.refused++;S1.log.push('refuse '+want);say(S1.cfg.msg);}
    else if(S1.mode==='block'){S1.eq=want;S1.log.push('equip '+want);save();try{saveGame()}catch(_){}}
    else if(changing&&!S1.canSwap()){deact(by(want));S1.stats.blocked++;say('สลับสกิลพิเศษได้เมื่อไม่อยู่ในการต่อสู้');}
    else{let at=-1;for(const id of oldIds){const d=by(id);if(d&&!d.round&&slotOf(id)>=0&&at<0)at=slotOf(id)}
      const old=oldIds.slice();for(const id of old)deact(by(id));
      /* the new skill takes the old one's slot when it is a slotted skill */
      try{const w=by(want);if(at>=0&&!w.round){const j=slotOf(want);if(j>=0&&j!==at&&P.slots[at]==null){P.slots[j]=null;P.slots[at]=want;buildBar()}}}catch(_){}
      if(S1.eq!==want){S1.stats.swaps++;S1.log.push((S1.eq||'-')+'>'+want);say('สกิลพิเศษ: สวมใส่ '+(by(want)?by(want).name:want)+(old.length?' (ถอดสกิลเดิมออกแล้ว · คูลดาวน์ของแต่ละสกิลนับต่อ)':''))}
      S1.eq=want;save();try{saveGame()}catch(_){}}
  }
  /* more than one active without a fresh one (another module placed it silently): keep the equipped one */
  const A2=activeIds();if(A2.length>1){const keep=(S1.eq&&A2.includes(S1.eq))?S1.eq:A2[0];for(const id of A2)if(id!==keep)deact(by(id));S1.eq=keep;save()}
  prev=activeIds();
  if(S1.eq&&prev.length===0){/* unequipped by the player: remember the choice, nothing active */}
}catch(e){ERR('enforce',e)}}
/* ---- cast gate: only the equipped one can be cast ---- */
function gate(id){const d=by(id);if(!d)return true;if(d.active()&&(S1.eq==null||S1.eq===id))return true;
  if(d.active()&&S1.eq&&S1.eq!==id){S1.stats.blocked++;return false}
  S1.stats.blocked++;return false}
for(const fn of ['castSkill','castSkillNow']){try{const o=window[fn];if(typeof o==='function')window[fn]=function(id){if(by(id)){if(!gate(id)){say(S1.cfg.msg+': ใช้ได้เฉพาะที่สวมอยู่');return false}S1.stats.casts++;S1.last=id;save()}return o.apply(this,arguments)}}catch(e){ERR('hook '+fn,e)}}
/* Guardian 18 has a round button + key 9 instead of a slot: hide it / ignore the key unless it is the equipped one */
try{const st=document.createElement('style');st.textContent='body.sp1NoG18 #g18Btn{display:none!important}';document.head.appendChild(st)}catch(_){}
addEventListener('keydown',e=>{try{if(e.key==='9'&&!e.repeat&&!(by('spGuardian').active()))e.stopImmediatePropagation()}catch(_){}},true);
function syncBody(){try{document.body.classList.toggle('sp1NoG18',!by('spGuardian').active())}catch(_){}}
/* equip UI = the existing special-skill page: relabel its buttons + a one-line banner */
function ui(){try{const w=document.getElementById('wWpnSk');if(!w)return;
  const h=w.querySelector('#wWpnSk .sph,.sph');const cur=S1.eq&&by(S1.eq);
  if(h){const tx=S1.mode==='swap'?'สกิลพิเศษ — ช่องสกิล: สวมใส่ได้ 1 อย่างเท่านั้น (กดปุ่มของสกิลอื่นเพื่อสลับ · สลับได้เมื่อไม่อยู่ในการต่อสู้) · สวมอยู่: '+(cur&&cur.active()?cur.name:'ไม่มี'):'สกิลพิเศษ — ติดตั้งลงช่องสกิลไหนก็ได้ · สวมใส่ได้ 1 อย่าง · สวมอยู่: '+(cur&&cur.active()?cur.name:'ไม่มี');if(h.textContent!==tx)h.textContent=tx}
  if(S1.mode!=='swap')return;   /* block mode: the original buttons and wording stay */
  for(const b of w.querySelectorAll('[data-spslot]')){const d=byK(b.dataset.spslot);if(!d)continue;if(!d.learned()){continue}
    const eq=S1.eq===d.id&&d.active();const tx=eq?'✔ สวมอยู่ · ถอดออก':'สวมใส่ (สลับกับสกิลที่ใส่อยู่)';if(b.textContent!==tx)b.textContent=tx;b.classList.toggle('on',eq);b.disabled=false}
  const go=document.getElementById('spGo');if(go&&window.SPSK){const d=byK(SPSK.sel);if(d&&d.learned()){const eq=S1.eq===d.id&&d.active();const tx=eq?'ถอดออก':'สวมใส่ (สลับ)';if(go.textContent!==tx)go.textContent=tx;go.disabled=false}}
}catch(e){ERR('ui',e)}}
/* run: after every click (their handlers ran first) + a slow tick */
document.addEventListener('click',()=>{setTimeout(enforce,0);setTimeout(enforce,80)},true);
document.addEventListener('pointerup',()=>{setTimeout(enforce,60)},true);
setInterval(()=>{enforce();syncBody()},S1.cfg.tick);
setInterval(ui,100);
load();setInterval(()=>{const k=charKey();if(S1._ck!==k){S1._ck=k;load();prev=null}},1000);
/* test / debug hooks */
S1.equip=function(id){const d=by(id);if(!d||!d.learned())return false;if(S1.eq&&S1.eq!==id&&!S1.canSwap()){S1.stats.blocked++;return false}
  const A=activeIds();let at=-1;for(const a of A){const o=by(a);if(o&&!o.round&&slotOf(a)>=0&&at<0)at=slotOf(a)}for(const a of A)if(a!==id)deact(by(a));
  if(d.round){d.activate&&d.activate()}else if(slotOf(id)<0){const f=(at>=0&&P.slots[at]==null)?at:P.slots.findIndex((s,i)=>s==null&&String(SLOT_KEYS[i]).toLowerCase()!=='r');if(f>=0){P.slots[f]=id;try{buildBar()}catch(_){}}}
  if(S1.eq!==id){S1.stats.swaps++;S1.log.push((S1.eq||'-')+'>'+id)}S1.eq=id;save();prev=activeIds();return true};
S1.reload=function(){load();prev=null};
S1.state=()=>({eq:S1.eq,last:S1.last,active:activeIds(),stored:rd()[charKey()]||null});
})();

