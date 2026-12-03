
/* spshow318 (3 Dec 2026, DeaRz 11:29 UTC "อยากให้ทำหน้าโชว์สกิลเวลาจิ้มสกิลพิเศษ"):
   tapping a special skill row on the "สกิลพิเศษ" page opens a showcase page for that skill:
   icon at its real size (never enlarged), Thai + English name, level / cooldown / MP chips, the FULL description,
   how to get it, learned / locked state, proficiency bar, damage by proficiency level, and the same install button as the row.
   Reads everything from the existing page (SPSK.defs + the row), so texts stay in one place. No rule change. Off: ?spshow=off
   Code's reading of the order: "showcase" = a detail page. A moving preview of the skill is NOT in this file (asked DeaRz). */
(function(){
  if(/[?&]spshow=off\b/.test(location.search))return;
  var X=window.SPSHOW={ver:'318',open:null,err:null};
  var css=document.createElement('style');
  css.textContent=
  '#spShow{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;background:rgba(6,4,2,.72);font-family:inherit}'+
  '#spShow.on{display:flex}'+
  '#spShow .bx{position:relative;box-sizing:border-box;width:min(94vw,600px);max-height:92vh;overflow-y:auto;padding:14px 16px 14px;border:1px solid rgba(214,176,92,.9);border-radius:14px;background:linear-gradient(180deg,#221a11,#12100b);box-shadow:0 0 0 2px rgba(0,0,0,.6),0 10px 40px rgba(0,0,0,.7);color:#eadfc4}'+
  '#spShow .x{position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:10px;border:1px solid rgba(214,176,92,.8);background:#2a1f14;color:#ffe1a0;font-size:20px;font-weight:700;cursor:pointer;touch-action:manipulation}'+
  '#spShow .hd{display:flex;gap:14px;align-items:center;padding-right:46px}'+
  '#spShow .ic{flex:0 0 auto;display:flex;align-items:center;justify-content:center;min-width:72px;min-height:72px;padding:6px;border-radius:12px;border:1px solid var(--c,#d6b05c);background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.08),rgba(0,0,0,.5));box-shadow:0 0 18px -4px var(--c,#d6b05c)}'+
  '#spShow .ic img{display:block;max-width:128px;max-height:128px}'+
  '#spShow .nm{font-size:22px;font-weight:800;color:var(--c,#ffe1a0);line-height:1.2}'+
  '#spShow .en{font-size:13px;color:#b9a67c;margin-top:2px}'+
  '#spShow .st{display:inline-block;margin-top:6px;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid rgba(160,128,64,.7);color:#d8c9a0}'+
  '#spShow .st.on{color:#bff0b0;border-color:#5fae58;background:rgba(40,80,36,.5)}'+
  '#spShow .chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px}'+
  '#spShow .chips span{padding:3px 10px;border-radius:999px;border:1px solid rgba(160,128,64,.7);background:rgba(0,0,0,.35);font-size:13px;color:#f0e2bd}'+
  '#spShow h4{margin:12px 0 4px;font-size:13px;font-weight:700;color:#c9a85a;letter-spacing:.02em}'+
  '#spShow p{margin:0;font-size:14px;line-height:1.55;color:#eadfc4}'+
  '#spShow .pf .bar{height:8px;border-radius:5px;background:rgba(0,0,0,.5);border:1px solid rgba(160,128,64,.6);overflow:hidden;margin:4px 0}'+
  '#spShow .pf .bar i{display:block;height:100%;background:linear-gradient(90deg,#f0c368,#ffe9a8)}'+
  '#spShow .lv{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;margin-top:4px}'+
  '#spShow .lv div{padding:3px 0;border-radius:6px;border:1px solid rgba(160,128,64,.45);background:rgba(0,0,0,.3);text-align:center;font-size:11px;color:#d8c9a0;line-height:1.3}'+
  '#spShow .lv div b{display:block;color:#fff;font-size:12px}'+
  '#spShow .lv div.cur{border-color:#ffe1a0;background:rgba(240,195,104,.18)}'+
  '#spShow .go{display:block;width:100%;margin-top:14px;min-height:44px;border-radius:10px;border:1px solid #ffe1a0;background:linear-gradient(180deg,#f0c368,#b8801f);color:#2c1a05;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;touch-action:manipulation}'+
  '#spShow .go[disabled]{filter:grayscale(1);opacity:.6;cursor:default}'+
  '@media (max-height:520px){#spShow .bx{width:min(96vw,820px);padding:10px 14px}#spShow .ic{min-width:60px;min-height:60px}#spShow .ic img{max-width:96px;max-height:96px}#spShow h4{margin-top:8px}#spShow .chips{margin:8px 0 2px}}'+
  '#wWpnSk .spr{cursor:pointer}';
  document.head.appendChild(css);
  /* how to get each skill: DeaRz's decisions of 2 Dec 2026 (the row text in the live page is older) */
  var OBT={sak:'ขอทานซาบิ (แมพ 7) ค่าความสนิท 100',dd:'ครากา (แมพ 6) ค่าความสนิท 100',g18:'หลวงตาสุริ (แมพ 10) ค่าความสนิท 100 แล้วทำเควส',
    dh:'ตำราสกิลดรอปจากบอสงู แมพ 5 โอกาส 0.2%',th:'ตำราสกิลจากการให้อาหารปลามังกรเมฆในตู้ปลา โอกาส 0.2%',sw:'ตำราสกิลดรอปจากบอสเกต Lv60 ขึ้นไป โอกาส 0.2%'};
  X.obtain=OBT;
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var el=null;
  function box(){if(el)return el;el=document.createElement('div');el.id='spShow';document.body.appendChild(el);
    el.addEventListener('click',function(e){var t=e.target;if(t===el||t.closest('.x')){close();return}
      var g=t.closest('.go');if(g&&!g.disabled&&X.open){var id=X.open,b=document.querySelector('#wWpnSk .spr[data-sp="'+id+'"] button[data-spslot]');close();if(b)b.click()}});
    return el}
  function close(){if(el)el.classList.remove('on');X.open=null}
  X.close=close;
  function txt(row,sel){var e=row.querySelector(sel);return e?e.textContent.trim():''}
  function show(id){try{
    var S=window.SPSK,d=S&&S.defs&&S.defs.filter(function(x){return x.id===id})[0],row=document.querySelector('#wWpnSk .spr[data-sp="'+id+'"]');if(!d||!row)return;
    var img=row.querySelector('.spic img'),chips=[].map.call(row.querySelectorAll('.spchips span'),function(s){return '<span>'+esc(s.textContent)+'</span>'}).join(''),
      st=row.querySelector('.spside .chip'),btn=row.querySelector('button[data-spslot]'),pt=txt(row,'.spProf .t'),pbar=row.querySelector('.spProf .bar i'),px=txt(row,'.spProfX'),
      cur=(/Lv\s*(\d+)/.exec(pt)||[])[1]|0,A=(window.PROFX&&PROFX.A)||null,lv='';
    if(A)for(var i=0;i<A.length;i++)lv+='<div class="'+(i+1===cur?'cur':'')+'">Lv'+(i+1)+'<b>×'+A[i].toFixed(2)+'</b></div>';
    var h='<div class="bx" style="--c:'+esc(d.col||'#d6b05c')+'"><button type="button" class="x" aria-label="ปิด">✕</button>'+
      '<div class="hd"><div class="ic">'+(img&&img.getAttribute('src')?'<img alt="" src="'+esc(img.getAttribute('src'))+'">':'')+'</div><div><div class="nm">'+esc(d.name)+'</div><div class="en">'+esc(d.en||'')+'</div>'+
      (st?'<span class="st'+(st.classList.contains('on')?' on':'')+'">'+esc(st.textContent)+'</span>':'')+'</div></div>'+
      '<div class="chips">'+chips+'</div>'+
      '<h4>รายละเอียดสกิล</h4><p>'+esc(d.full||d.desc||txt(row,'.spds'))+'</p>'+
      '<h4>วิธีได้มา</h4><p>'+esc(OBT[id]||txt(row,'.spnpc')||('เรียนจาก NPC '+(d.npc||'')))+'</p>'+
      (pt?'<h4>ความชำนาญ (เพิ่มจากการใช้สกิล)</h4><div class="pf"><p>'+esc(pt)+'</p><div class="bar"><i style="width:'+(pbar?esc(pbar.style.width):'0%')+'"></i></div>'+(px?'<p>'+esc(px)+'</p>':'')+'</div>':'')+
      (lv?'<h4>ดาเมจตามเลเวลชำนาญ</h4><div class="lv">'+lv+'</div>':'')+
      (btn?'<button type="button" class="go"'+(btn.disabled?' disabled':'')+'>'+esc(btn.textContent)+'</button>':'')+'</div>';
    var b=box();b.innerHTML=h;b.classList.add('on');X.open=id;
  }catch(e){X.err=String(e&&e.message)}}
  X.show=show;
  document.addEventListener('click',function(e){try{
    var t=e.target;if(!t||!t.closest)return;var row=t.closest('#wWpnSk .spr');if(!row||t.closest('button'))return;
    var id=row.getAttribute('data-sp');if(id){setTimeout(function(){show(id)},0);setTimeout(function(){if(X.open===id){var sc=el&&el.querySelector('.bx'),y=sc?sc.scrollTop:0;show(id);sc=el.querySelector('.bx');if(sc)sc.scrollTop=y}},700)}
  }catch(er){X.err=String(er&&er.message)}},true);
  /* close with the skill window */
  setInterval(function(){try{if(X.open){var w=document.getElementById('wWpnSk');if(!w||getComputedStyle(w).display==='none'||!w.classList.contains('sp'))close()}}catch(e){}},400);
})();

