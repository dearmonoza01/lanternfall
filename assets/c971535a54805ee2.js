
/* ---- r302: YARDTICKET = "ใบขยายลาน" (DeaRz 1 Dec 22:54 UTC "ขยายจากเติมแครชซื้อใบขยายลานได้อย่างเดียว"; 23:28 UTC 5 levels, helpers 2 at Lv1-2, 3 at Lv3-4, 4 at Lv5).
   The ONLY way to raise the sky-yard platform level (plat.level 1-5). Sold in the crystal shop CASH228 (tab 🏠 ของแต่งบ้าน, first card), one ticket = one step, in order, no skipping (a ticket you hold blocks buying the next one),
   used from the yard with a 🪧 button + confirm prompt (cannot be undone). Not tradeable (bound), no daily limit. The old gold upgradeCost table of HOUSE.cfg is untouched and wired to nothing.
   PRICES = Balance PROPOSAL, NOT approved by DeaRz (YARDTICKET302.cfg.price). ART: no art for a bigger platform exists, so with this system on the platform PICTURE keeps its Lv1 scale (900 world px) at every level - the level changes data only (level, helper cap, pond cap),
   placed items stay where they are. ?yardscale=on = the old behaviour (picture stretched to 1100 / 1300 / 1500 / 1700) for looking only. ?yardticket=off = r301 behaviour (no ticket item, no button; geometry as before). Debug: window.YARDTICKET302 ---- */
(function(){'use strict';
const Q=String(location.search),Y=window.YARDTICKET302={ver:'yardticket-r302',on:!/[?&]yardticket=off\b/.test(Q),scale:/[?&]yardscale=on\b/.test(Q),err:null,stats:{bought:0,used:0,uses:[]}};
Y.cfg={price:{2:150,3:250,4:400,5:600},max:5,helpers:{1:2,2:2,3:3,4:3,5:4},diam:{1:900,2:1100,3:1300,4:1500,5:1700}};/* price per step TO that level: PROPOSAL, NOT approved. diam = the old per-level diameter, kept as DATA (placement radius = diam/2) until Art paints bigger platforms */
if(!Y.on)return;
const ERR=(w,e)=>{Y.err=w+': '+((e&&e.message)||e);try{console.error('[YARDTICKET]',w,e)}catch(_){}};
const T=(m,c)=>{try{toast(m,c||'#ffe9b0')}catch(_){}};
const lvl=()=>{try{return Math.max(1,Math.min(Y.cfg.max,HOUSE.state().plat.level|0||1))}catch(_){return 1}};
const have=()=>{try{return countItem('yardTicket')}catch(_){return 0}};
const price=()=>Y.cfg.price[lvl()+1]||0;
Y.level=lvl;Y.have=have;Y.price=price;Y.helperCap=()=>Y.cfg.helpers[lvl()];
try{ITEMS.yardTicket=ITEMS.yardTicket||{n:'ใบขยายลาน',d:'ใช้ที่ลานบ้านลอยฟ้า (ปุ่ม 🪧) เพื่อขยายลาน 1 ระดับ (ผู้ช่วยทำงานได้เพิ่มที่ระดับ 3 และ 5) · ใช้แล้วย้อนกลับไม่ได้ · ผูกติดตัว ขาย/ทิ้งไม่ได้',k:'mat',col:'#8fd0ff',sell:0,bound:1,nodrop:1,
  icon:g=>{g.fillStyle='#2a4f8a';g.strokeStyle='#bfe8ff';g.lineWidth=3;g.beginPath();g.moveTo(8,18);g.lineTo(56,18);g.lineTo(56,28);g.arc(56,32,4,-1.5708,1.5708,true);g.lineTo(56,46);g.lineTo(8,46);g.lineTo(8,36);g.arc(8,32,4,1.5708,-1.5708,true);g.closePath();g.fill();g.stroke();
   g.fillStyle='#ffe08a';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText('Lv+',32,39)}}}catch(e){ERR('item',e)}
/* ---- crystal shop hooks (called from the 3 small CASH228 patches) ---- */
Y.why=function(){const l=lvl();if(l>=Y.cfg.max)return 'ลานเต็มระดับแล้ว (Lv'+Y.cfg.max+')';if(have()>0)return 'มีใบขยายลานที่ยังไม่ได้ใช้';return null};
Y.give=function(){let ok=false;try{ok=!!addItem({id:'yardTicket',q:1})}catch(e){ERR('give',e)}if(ok){Y.stats.bought++;T('ได้ ใบขยายลาน · ใช้ที่ลานบ้านลอยฟ้า (ปุ่ม 🪧)','#bfe8ff')}return ok};
const shopItem={id:'v_yard',yard:1,ic:'🪧',
 get n(){const l=lvl();return l>=Y.cfg.max?'ใบขยายลาน (เต็มแล้ว)':'ใบขยายลาน Lv'+l+' → Lv'+(l+1)},
 get c(){return price()},
 get q2(){const l=lvl();return l>=Y.cfg.max?'ผู้ช่วย '+Y.cfg.helpers[l]+' ตัว':'ผู้ช่วยทำงานได้ '+Y.cfg.helpers[l]+' → '+Y.cfg.helpers[l+1]+' ตัว · ใช้ที่ลาน'}};
Y.shopItem=shopItem;
(function reg(){let n=0;const iv=setInterval(()=>{try{const C=window.CASH228;if(C&&C.SHOP&&C.SHOP.home){if(!C.SHOP.home.some(x=>x.id==='v_yard'))C.SHOP.home.unshift(shopItem);clearInterval(iv)}else if(++n>240)clearInterval(iv)}catch(e){ERR('reg',e);clearInterval(iv)}},500)})();
/* ---- use it in the yard: 🪧 button + confirm ---- */
const yard=()=>{try{const H=HOUSE;return G.state==='play'&&G.zone===H.ZID&&!H.build.on&&!H.roomOn&&!G.win&&!P.dead}catch(_){return false}};
Y.use=function(){const l=lvl();if(l>=Y.cfg.max){T('ลานเต็มระดับแล้ว');return 'max'}if(!have()){T('ไม่มีใบขยายลาน');return 'none'}
 if(!takeItem('yardTicket',1))return 'take';const S=HOUSE.state();S.plat.level=l+1;HOUSE.save();Y.stats.used++;Y.stats.uses.push({t:Date.now(),from:l,to:l+1});
 try{if(HOUSE.rebuild)HOUSE.rebuild()}catch(e){ERR('rebuild',e)}
 T('ขยายลานเป็นระดับ '+(l+1)+' แล้ว · ผู้ช่วยทำงานได้ '+Y.cfg.helpers[l+1]+' ตัว','#bfe8ff');return true};
let btn=null,cf=null;
function mkUI(){if(btn)return;btn=document.createElement('button');btn.id='yardTicketBtn';btn.type='button';btn.className='f193Seed';btn.style.cssText='position:fixed;right:12px;z-index:30;display:none;min-height:40px;padding:0 14px;border-radius:12px;border:1px solid #ffd98a;background:linear-gradient(#3a6bc0,#22468a);color:#eaf6ff;font:800 14px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 12px rgba(0,0,0,.5)';
 btn.textContent='🪧 ใบขยายลาน';btn.addEventListener('click',e=>{e.stopPropagation();ask()});document.body.appendChild(btn);
 cf=document.createElement('div');cf.id='yardTicketCf';cf.style.cssText='position:fixed;inset:0;z-index:9100;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.5)';
 cf.innerHTML='<div style="background:rgba(14,22,48,.97);border:1px solid #8fd0ff;border-radius:14px;padding:16px 20px;max-width:86vw;text-align:center;color:#fff;font:15px system-ui,sans-serif"><div class="t" style="margin-bottom:12px;line-height:1.5"></div><div style="display:flex;gap:10px;justify-content:center"><button data-a="no" style="min-width:90px;min-height:44px;border-radius:10px;border:1px solid #8fd0ff;background:#1a2a58;color:#fff;font:700 14px system-ui">ยกเลิก</button><button data-a="yes" style="min-width:90px;min-height:44px;border-radius:10px;border:1px solid #ffe2a0;background:linear-gradient(#ffd77a,#e0a840);color:#2a1a00;font:800 14px system-ui">ใช้เลย</button></div></div>';
 cf.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;cf.style.display='none';if(b.dataset.a==='yes')Y.use()});
 ['pointerdown','touchstart','mousedown'].forEach(ev=>cf.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));document.body.appendChild(cf)}
function ask(){const l=lvl();if(l>=Y.cfg.max){T('ลานเต็มระดับแล้ว');return}if(!have()){T('ยังไม่มีใบขยายลาน · ซื้อได้ที่ร้านคริสตัล (💎)');return}
 cf.querySelector('.t').innerHTML='ใช้ใบขยายลาน?<br>ลานบ้านลอยฟ้า ระดับ '+l+' → '+(l+1)+'<br><span style="color:#9fe0ff;font-size:13px">ผู้ช่วยทำงานได้ '+Y.cfg.helpers[l]+' → '+Y.cfg.helpers[l+1]+' ตัว · ใช้แล้วย้อนกลับไม่ได้</span>';cf.style.display='flex'}
Y.ask=ask;
function loop(){try{mkUI();const y=yard()&&have()>0&&lvl()<Y.cfg.max;if(!y){btn.style.display='none';return}
 const sb=document.querySelector('.f193Seed:not(#yardTicketBtn)'),hb=document.getElementById('hBuildBtn');let top=184;if(hb){const r=hb.getBoundingClientRect();if(r.width>0&&r.height>0)top=Math.round(r.bottom+8)}
 if(sb&&sb.style.display==='block'){const r=sb.getBoundingClientRect();if(r.height>0)top=Math.round(r.bottom+8)}
 btn.style.top=top+'px';btn.style.display='block'}catch(e){ERR('loop',e)}}
setInterval(loop,300);
})();

