
/* guide318 (3 Dec 2026, DeaRz 12:15 UTC): step-by-step tutorial that LOCKS the screen and lets the player press only the one thing
   being taught ("press only the 3-line button, then the bag, then the sky-house item, then use, then pick green ground, then OK;
   not just a card of text").
   Engine: the screen is dimmed by four panels that swallow every touch / click; the one hole left open sits on the current target,
   with a pulsing gold ring and a short bubble. Keys are blocked too. The step is worked out from what is on screen every 100 ms,
   so closing something or going back simply shows the right step again. A small "ข้ามการสอน" button always works (never traps the player).
   First tutorial = house lantern (replaces the r233 text card as the automatic one; the card stays in SET as reference):
     1 press the 3-line menu button  2 press ไอเท็ม  3 press the house lantern in the bag  4 press ใช้
     5 walk until the ring on the ground is green  6 press วาง
   Starts once per character when the lantern is in the bag, not planted, no window open, no monster within 420 px.
   Stops by itself (without marking as done) if the hero is hit or the lantern leaves the bag.
   Off: ?guide=off   Replay: GUIDE318.start('lantern')   Add more tutorials: GUIDE318.add(name,{steps:fn,done:fn,can:fn}).
   Wording and the choice of steps are Code's own; cloud-tested only. */
(function(){
  if(/[?&]guide=off\b/.test(location.search))return;
  var X=window.GUIDE318={ver:'318',on:true,cur:null,step:-1,err:null,tuts:{},stats:{started:0,finished:0,skipped:0,aborted:0}};
  var KEY='lf_guide318';
  function who(){try{if(window.CHARNAME237)return CHARNAME237()||'_';return String((P&&(P.name||P.nm||P.charName))||'_')}catch(e){return '_'}}
  function seen(n){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return !!(o[who()]&&o[who()][n])}catch(e){return false}}
  function mark(n){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');(o[who()]=o[who()]||{})[n]=Date.now();localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  X.seen=seen;
  /* ---------- overlay ---------- */
  var css=document.createElement('style');
  css.textContent='#gd318{position:fixed;inset:0;z-index:9500;display:none;pointer-events:none;font-family:"Noto Sans Thai",system-ui,sans-serif}'+
   '#gd318.on{display:block}'+
   '#gd318 .pn{position:fixed;background:rgba(4,6,12,.66);pointer-events:auto;touch-action:none}'+
   '#gd318 .rg{position:fixed;border:3px solid #ffd98a;border-radius:12px;box-shadow:0 0 0 2px rgba(0,0,0,.55),0 0 18px 4px rgba(255,217,138,.75);pointer-events:none;animation:gd318p 1s ease-in-out infinite}'+
   '@keyframes gd318p{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.06);opacity:.75}}'+
   '#gd318 .bb{position:fixed;max-width:min(300px,78vw);padding:10px 14px;border-radius:12px;border:1px solid #ffd98a;background:linear-gradient(180deg,#2a2016,#17120c);color:#fff4dc;font-size:15px;line-height:1.45;box-shadow:0 6px 24px rgba(0,0,0,.6);pointer-events:none}'+
   '#gd318 .bb b{color:#ffd98a}#gd318 .bb small{display:block;margin-top:2px;color:#cdbb94;font-size:12px}'+
   '#gd318 .sk{position:fixed;left:8px;bottom:8px;min-height:36px;white-space:nowrap;width:auto;max-width:none;padding:0 12px;border-radius:999px;border:1px solid rgba(255,217,138,.6);background:rgba(20,14,8,.9);color:#e9dcc0;font-family:inherit;font-size:13px;pointer-events:auto;touch-action:manipulation;cursor:pointer}';
  document.head.appendChild(css);
  var el,pn=[],rg,bb,sk;
  function build(){if(el)return;el=document.createElement('div');el.id='gd318';
    for(var i=0;i<4;i++){var d=document.createElement('div');d.className='pn';el.appendChild(d);pn.push(d)}
    rg=document.createElement('div');rg.className='rg';el.appendChild(rg);
    bb=document.createElement('div');bb.className='bb';el.appendChild(bb);
    sk=document.createElement('button');sk.type='button';sk.className='sk';sk.textContent='ข้ามการสอน';el.appendChild(sk);
    document.body.appendChild(el);
    var evs=['pointerdown','pointerup','pointermove','mousedown','mouseup','click','dblclick','touchstart','touchmove','touchend','wheel','contextmenu'];
    pn.forEach(function(d){evs.forEach(function(ev){d.addEventListener(ev,function(e){e.stopPropagation();if(e.cancelable)e.preventDefault()},{passive:false})})});
    /* game closes menus from document-level listeners: stop blocked touches at the window, before they get there */
    evs.forEach(function(ev){window.addEventListener(ev,function(e){if(!X.cur)return;var t=e.target;if(t&&t.classList&&t.classList.contains('pn')&&t.parentNode===el){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}},{capture:true,passive:false})});
    sk.addEventListener('click',function(e){e.stopPropagation();X.stats.skipped++;stop(true)});
  }
  function px(n){return Math.round(n)+'px'}
  function place(r,text,n,total){
    var W=innerWidth,H=innerHeight,p=6,x0=Math.max(0,r.left-p),y0=Math.max(0,r.top-p),x1=Math.min(W,r.right+p),y1=Math.min(H,r.bottom+p);
    var set=function(d,l,t,w,h){d.style.left=px(l);d.style.top=px(t);d.style.width=px(Math.max(0,w));d.style.height=px(Math.max(0,h))};
    set(pn[0],0,0,W,y0);set(pn[1],0,y1,W,H-y1);set(pn[2],0,y0,x0,y1-y0);set(pn[3],x1,y0,W-x1,y1-y0);
    rg.style.display='';set(rg,x0,y0,x1-x0,y1-y0);
    bb.innerHTML=text+'<small>ขั้นที่ '+n+' / '+total+'</small>';
    var bw=bb.offsetWidth||260,bh=bb.offsetHeight||60,bx=Math.min(W-bw-8,Math.max(8,(x0+x1)/2-bw/2)),by=y1+12;
    if(by+bh>H-52)by=y0-bh-12;if(by<8)by=Math.min(H-bh-52,y1+12);
    bb.style.left=px(bx);bb.style.top=px(by);
  }
  function blockAll(text,n,total){var W=innerWidth,H=innerHeight;pn[0].style.cssText='left:0;top:0;width:'+W+'px;height:'+H+'px';for(var i=1;i<4;i++)pn[i].style.cssText='width:0;height:0';
    rg.style.display='none';bb.innerHTML=text+'<small>ขั้นที่ '+n+' / '+total+'</small>';bb.style.left=px((W-(bb.offsetWidth||260))/2);bb.style.top=px(H*.4)}
  function vis(e){if(!e)return null;var r=e.getBoundingClientRect();if(r.width<4||r.height<4)return null;var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;return r}
  X.vis=vis;
  /* keys are locked while a tutorial runs */
  addEventListener('keydown',function(e){if(X.cur&&!X.keysFree){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}},true);
  /* ---------- runner ---------- */
  var hp0=0,missT=0;
  function start(name){try{var T=X.tuts[name];if(!T||X.cur)return false;build();X.cur=name;X.step=-1;X.keysFree=false;hp0=(typeof P!=='undefined'&&P)?P.hp:0;missT=0;el.classList.add('on');X.stats.started++;
      try{if(T.begin)T.begin()}catch(e){}return true}catch(e){X.err='start '+e.message;return false}}
  function stop(done){var n=X.cur;X.cur=null;X.step=-1;if(el)el.classList.remove('on');if(done&&n)mark(n);try{var T=X.tuts[n];if(T&&T.end)T.end(done)}catch(e){}}
  X.start=start;X.stop=stop;X.add=function(n,t){X.tuts[n]=t};
  setInterval(function(){try{
    if(typeof G==='undefined'||typeof P==='undefined'||!P)return;
    if(!X.cur){for(var n in X.tuts){var T0=X.tuts[n];if(T0.auto&&!seen(n)&&G.state==='play'&&!P.dead&&!G.fade&&T0.can&&T0.can()){start(n);break}}return}
    var T=X.tuts[X.cur];
    if(T.done&&T.done()){X.stats.finished++;var msg=T.finish;stop(true);try{if(msg&&typeof notify==='function')notify(msg)}catch(e){}return}
    if(P.dead||G.state!=='play'||(X.locked&&P.hp<hp0-.5)||(T.abort&&T.abort())){X.stats.aborted++;stop(false);return}
    hp0=X.locked?Math.max(hp0,P.hp):P.hp;
    var st=T.steps(),total=T.total||st.total||6;
    if(!st){blockAll('รอสักครู่...',1,total);return}
    X.step=st.n;X.keysFree=!!st.keysFree;
    X.locked=!(st.hide||st.free||st.soft);
    if(st.hide){el.classList.remove('on');return}el.classList.add('on');
    var r=st.el?vis(st.el):null;
    if(st.soft&&r){for(var j=0;j<4;j++)pn[j].style.cssText='width:0;height:0';var pd=6;rg.style.display='';rg.style.left=px(r.left-pd);rg.style.top=px(r.top-pd);rg.style.width=px(r.width+pd*2);rg.style.height=px(r.height+pd*2);
      bb.innerHTML=st.text+'<small>ขั้นที่ '+st.n+' / '+total+'</small>';var bw=bb.offsetWidth||260,bh=bb.offsetHeight||60;bb.style.left=px(Math.min(innerWidth-bw-8,Math.max(8,r.left+r.width/2-bw/2)));bb.style.top=px(Math.max(8,r.top-pd-bh-12));missT=0;return}
    if(st.free){for(var i=0;i<4;i++)pn[i].style.cssText='width:0;height:0';rg.style.display='none';bb.innerHTML=st.text+'<small>ขั้นที่ '+st.n+' / '+total+'</small>';bb.style.left=px((innerWidth-(bb.offsetWidth||260))/2);bb.style.top=px(70);return}
    if(!r){missT+=100;blockAll(st.text,st.n,total);if(missT>6000){X.stats.aborted++;stop(false)}return}
    missT=0;place(r,st.text,st.n,total);
  }catch(e){X.err='tick '+e.message;try{stop(false)}catch(_){}}},100);

  /* ---------- tutorial: house lantern ---------- */
  var touch=(function(){try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
  function lanIdx(){try{return P.inv.findIndex(function(x){return x&&x.id==='houseLantern'})}catch(e){return -1}}
  function q(s){return document.querySelector(s)}
  X.add('lantern',{auto:true,total:6,
    finish:'ปักตะเกียงบ้านแล้ว · ยืนใกล้ตะเกียงแล้ว'+(touch?'แตะป้ายที่ขึ้นมา':'กด F')+'เพื่อขึ้นบ้านลอยฟ้า',
    can:function(){var H=window.HOUSE;if(!H||!H.state||typeof countItem!=='function'||countItem('houseLantern')<1)return false;
      var S=H.state();if(S&&S.lantern){mark('lantern');return false}
      if(G.win||vis(q('#housePlaceBar'))||vis(q('.mbtn')))return false;
      if(H.calmLeft&&H.calmLeft()>0)return false;
      try{if(H.valid&&typeof H.valid(P.x,P.y)==='string'&&/ที่นี่/.test(H.valid(P.x,P.y)))return false}catch(e){}
      for(var i=0;i<enemies.length;i++){var e=enemies[i];if(e&&!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<420)return false}
      var d=q('#dlg,#dialog,.dlg');if(d&&vis(d))return false;
      if(!this._t){this._t=Date.now();return false}return Date.now()-this._t>2500},
    begin:function(){this._t=0;try{var o=JSON.parse(localStorage.getItem('lf_lantut233')||'{}');o[who()]=o[who()]||Date.now();localStorage.setItem('lf_lantut233',JSON.stringify(o))}catch(e){}},
    done:function(){try{var S=HOUSE.state();return !!(S&&S.lantern)}catch(e){return false}},
    abort:function(){return typeof countItem==='function'&&countItem('houseLantern')<1&&!vis(q('#housePlaceBar'))},
    steps:function(){
      var bar=q('#housePlaceBar');
      if(vis(bar)){var ok=/✔/.test((bar.querySelector('.hpm')||{}).textContent||'');
        if(ok)return{n:6,el:bar.querySelector('.ok'),text:'วงที่พื้นเป็น<b>สีเขียว</b>แล้ว ตรงนี้ปักได้ กด <b>วาง</b>'};
        var joy=q('#joyZone')||q('#joyBase');
        if(touch&&vis(joy))return{n:5,el:joy,text:'ตรงนี้ปักไม่ได้ ใช้<b>จอยเดิน</b>ไปที่พื้นว่าง จนวงที่พื้นเป็น<b>สีเขียว</b>'};
        return{n:5,free:true,keysFree:true,text:'ตรงนี้ปักไม่ได้ <b>เดิน</b>ไปที่พื้นว่าง จนวงที่พื้นเป็น<b>สีเขียว</b>'}}
      var i=lanIdx(),use=q('[data-iia="use"][data-i="'+i+'"]');
      if(vis(use))return{n:4,el:use,text:'กด <b>ใช้</b> เพื่อเริ่มปักตะเกียงบ้าน'};
      var inv=q('#wInv');
      if(vis(inv)&&(typeof G==='undefined'||!G.win||G.win==='wInv')){var c=q('#wInv .cell[data-inv="'+i+'"]');
        if(c){var r=c.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){try{c.scrollIntoView({block:'center'})}catch(e){}}return{n:3,el:c,text:'กดที่ <b>ตะเกียงบ้าน</b> ในกระเป๋า'}}
        return{n:3,el:inv,text:'หา <b>ตะเกียงบ้าน</b> ในกระเป๋าแล้วกดที่มัน'}}
      if(typeof G!=='undefined'&&G.win&&G.win!=='wInv'){try{closeWin()}catch(e){}}
      var bag=q('.mbtn[data-hl="ไอเท็ม"]');
      if(vis(bag))return{n:2,el:bag,text:'กด <b>ไอเท็ม</b> เพื่อเปิดกระเป๋า'};
      var m=q('#hudMenuBtn');
      if(vis(m))return{n:1,el:m,text:'มาปัก<b>ตะเกียงบ้านลอยฟ้า</b>กัน กดปุ่ม <b>☰</b> ตรงนี้'};
      return{n:1,free:true,keysFree:true,text:'กด <b>I</b> เพื่อเปิดกระเป๋า'};
    }});
  /* ---------- tutorial: first weapon (prologue pedestals). NOT locked: the player has to walk between 5 pedestals to choose ---------- */
  function pro(){try{var R=window.PROLOGUE;return R&&R.state&&typeof R.state==='object'?R.state:null}catch(e){return null}}
  function calm(d){try{for(var i=0;i<enemies.length;i++){var e=enemies[i];if(e&&!e.dead&&!e.qDummy&&!e.c1Dummy&&!e.g318&&Math.hypot(e.x-P.x,e.y-P.y)<(d||420))return false}}catch(e){}return true}
  X.add('weapon',{auto:true,total:2,finish:'',
    can:function(){var S=pro();return !!(S&&S.cur==='pro_02_choose_weapon'&&!S.weapon&&/^w00_/.test(String(G.zone)))},
    done:function(){var S=pro();return !S||S.cur!=='pro_02_choose_weapon'||!!S.weapon},
    steps:function(){var d=q('#qDlg');if(d&&!d.hidden&&vis(d))return{n:1,hide:true};
      var a=q('#qAct');
      var mt=/เลือก.+$/.exec(a?a.textContent||'':'');if(mt&&vis(a))return{n:2,soft:true,el:a,text:'ถ้าชอบอาวุธนี้ กดปุ่ม <b>'+mt[0]+'</b> · ถ้ายังไม่ชอบ เดินไปดูแท่นอื่นก่อนได้'};
      return{n:1,free:true,keysFree:true,text:'<b>เดิน</b>ไปยืนหน้า<b>แท่นอาวุธ</b>ที่ชอบ มีให้เลือก 5 แท่น'}}});

  /* ---------- tutorial: put a skill into a slot (after the prologue, first calm moment on a normal map) ---------- */
  function instBtn(root){var a=root.querySelectorAll('.spInst,button');for(var i=0;i<a.length;i++){var b=a[i];if(!b.disabled&&/^(ติดตั้ง|ใส่ช่องสกิล)$/.test((b.textContent||'').trim())&&vis(b))return b}return null}
  X.add('skill',{auto:true,total:6,finish:'ใส่สกิลแล้ว · กดปุ่มสกิลเพื่อใช้ได้เลย',
    can:function(){var S=pro();if(!S||!S.flags||!S.flags.prologueDone||S.cur)return false;if(S.flags.legacy&&(P.lvl|0)>5)return false;
      if(/^w00_/.test(String(G.zone))||G.win||vis(q('.mbtn'))||document.body.classList.contains('wsAssign')||X.tuts.lantern.can&&vis(q('#housePlaceBar')))return false;
      if(!vis(q('#hudMenuBtn'))||!calm())return false;var d=q('#qDlg');if(d&&!d.hidden&&vis(d))return false;
      if(!this._t){this._t=Date.now();return false}return Date.now()-this._t>3000},
    begin:function(){this._t=0;this._k=null;this._as=false;this._none=false},
    slot:function(){if(!this._k)return null;var a=document.querySelectorAll('[data-ws="'+this._k+'"]');var f=null;for(var i=0;i<a.length;i++){if(a[i].closest('#wWpnSk'))continue;if(vis(a[i]))return a[i];if(!f||a[i].closest('#tSkills')&&touch)f=a[i]}return f},
    done:function(){if(this._none)return true;if(document.body.classList.contains('wsAssign'))return false;var s=this.slot();if(!s)return false;
      var pg=q('#skPg219');if(vis(pg)&&s.dataset.ti!=null&&s.closest('#tSkills'))return ((+s.dataset.ti/5)|0)===(/2\/2/.test(pg.textContent)?1:0);
      return true},
    steps:function(){
      if(document.body.classList.contains('wsAssign')){this._as=true;var e=document.querySelectorAll('#tSkills .tsk.h2s-empty, #bar .slot.h2s-empty');for(var i=0;i<e.length;i++)if(vis(e[i]))return{n:5,el:e[i],text:'แตะ<b>ช่องว่าง</b>ตรงนี้ สกิลจะมาอยู่ที่ปุ่มนี้'};
        return{n:5,free:true,keysFree:true,text:'แตะ<b>ช่องสกิล</b>ที่ต้องการวาง'}}
      if(this.slot()&&this._as&&!this.done()){var pg=q('#skPg219');if(vis(pg))return{n:6,el:pg,text:'สกิลไปอยู่<b>หน้าที่ 2</b> ของปุ่มสกิล กดปุ่มนี้เพื่อ<b>สลับหน้า</b>'}}
      var w=q('#wWpnSk');
      if(vis(w)&&G.win==='wWpnSk'){var b=instBtn(w);
        if(b){var row=b.closest('[data-k]');this._k=row?row.dataset.k:null;var nm=row&&row.querySelector('.nm')?row.querySelector('.nm').textContent:'สกิล';return{n:4,el:b,text:'กด <b>ติดตั้ง</b> ที่สกิล <b>'+nm+'</b>'}}
        var rows=w.querySelectorAll('.col[data-col] .row[data-k]');
        for(var j=0;j<rows.length;j++){var bt=rows[j].querySelector('.spInst');if(bt&&!bt.disabled&&/^ติดตั้ง$/.test(bt.textContent.trim())){var tb=w.querySelector('.tabrow [data-tab="'+rows[j].closest('.col').dataset.col+'"]');if(vis(tb)&&!tb.classList.contains('on'))return{n:3,el:tb,text:'กดแท็บ <b>'+tb.textContent+'</b> เพื่อดูสกิลที่ยังไม่ได้ใส่'}}}
        this._none=true;return{n:3,hide:true}}
      if(G.win){try{closeWin()}catch(e){}}
      var sb=q('.mbtn[data-hl="สกิล"]');if(vis(sb))return{n:2,el:sb,text:'กด <b>สกิล</b> เพื่อเปิดหน้าทักษะอาวุธ'};
      var m=q('#hudMenuBtn');if(vis(m))return{n:1,el:m,text:'มาลอง<b>ใส่สกิล</b>กัน กดปุ่ม <b>☰</b> ตรงนี้'};
      return{n:1,free:true,keysFree:true,text:'กด <b>K</b> เพื่อเปิดหน้าทักษะอาวุธ'}}});

  /* ---------- tutorial: soul book (first capture item). DeaRz 3 Dec 12:39 UTC: must NOT lock the screen while monsters are around.
     Locked part = only opening the bag and pressing use, and only when no monster is near; aiming / throwing is a hint, never locked. ---------- */
  function HPm(){return window.__HELPER}
  function inYard(){try{return !!(window.HOUSE&&HOUSE.ZID&&G.zone===HOUSE.ZID)}catch(e){return false}}
  function idxOf(id){try{return P.inv.findIndex(function(x){return x&&x.id===id})}catch(e){return -1}}
  X.add('catch',{auto:true,total:5,finish:'',
    can:function(){var H=HPm();if(!H||!H.on||H.aim||typeof countItem!=='function'||countItem('soulBook')<1)return false;
      if(inYard()||/^w00_/.test(String(G.zone))||G.win||vis(q('.mbtn'))||vis(q('#housePlaceBar'))||!vis(q('#hudMenuBtn'))||!calm(420))return false;
      if(X.quest&&X.quest.active()){var m=X.quest.mon();if(!m||Math.hypot(m.x-P.x,m.y-P.y)>520)return false}
      if(!this._t){this._t=Date.now();return false}return Date.now()-this._t>(X.quest&&X.quest.active()?600:2500)},
    begin:function(){this._t=0;this._n0=(HPm().stats||{}).throws|0},
    done:function(){return ((HPm().stats||{}).throws|0)>this._n0},
    abort:function(){var H=HPm();return !H.aim&&typeof countItem==='function'&&countItem('soulBook')<1},
    steps:function(){var H=HPm(),go=q('#hpAim .go');
      if(H.aim){var qm=X.quest&&X.quest.mon();if(qm&&vis(go)){if(Math.hypot(qm.x-P.x,qm.y-P.y)<230)return{n:5,el:go,text:'เส้นเล็งชี้ไปที่สัตว์แล้ว กด <b>ปาลูกไฟ</b> เพื่อจับ'};
          return{n:5,free:true,keysFree:true,text:'<b>เดิน</b>เข้าไปใกล้สัตว์อีกหน่อย'}}
        if(vis(go))return{n:5,soft:true,keysFree:true,el:go,text:'ตีมอนให้<b>เลือดเหลือน้อย</b> หันหน้าเข้าหามัน แล้วกด <b>ปาลูกไฟ</b> · เลือดยิ่งน้อยยิ่งจับง่าย'};
        return{n:5,free:true,keysFree:true,text:'ตีมอนให้<b>เลือดเหลือน้อย</b> หันหน้าเข้าหามัน แล้วกด <b>F</b> ปาลูกไฟ'}}
      if(!calm(300))return{n:1,hide:true,keysFree:true};
      var i=idxOf('soulBook'),use=q('[data-iia="use"][data-i="'+i+'"]');
      if(vis(use))return{n:4,el:use,text:'กด <b>ใช้</b> เพื่อเริ่มเล็ง'};
      var inv=q('#wInv');
      if(vis(inv)&&G.win==='wInv'){var c=q('#wInv .cell[data-inv="'+i+'"]');
        if(c){var r=c.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){try{c.scrollIntoView({block:'center'})}catch(e){}}return{n:3,el:c,text:'กดที่ <b>หนังสือผนึกวิญญาณ</b> ของใช้จับสัตว์'}}
        return{n:3,el:inv,text:'หา <b>หนังสือผนึกวิญญาณ</b> ในกระเป๋าแล้วกดที่มัน'}}
      if(G.win){try{closeWin()}catch(e){}}
      var bag=q('.mbtn[data-hl="ไอเท็ม"]');if(vis(bag))return{n:2,el:bag,text:'กด <b>ไอเท็ม</b> เพื่อเปิดกระเป๋า'};
      var m=q('#hudMenuBtn');if(vis(m))return{n:1,el:m,text:'ได้<b>ของจับสัตว์</b>มาแล้ว มาลองใช้กัน กดปุ่ม <b>☰</b> ตรงนี้'};
      return{n:1,free:true,keysFree:true,text:'กด <b>I</b> เพื่อเปิดกระเป๋า'}}});

  /* ---------- tutorial: first captured monster -> make it a helper at the yard landing point (the yard is safe, so this one locks) ---------- */
  function capN(){try{var n=0;for(var i=0;i<P.inv.length;i++){var x=P.inv[i];if(x&&typeof x.id==='string'&&x.id.indexOf('cap_')===0)n++}return n}catch(e){return 0}}
  function giveBtn(){var w=q('#hpMgr');if(!w)return null;var a=w.querySelectorAll('button');for(var i=0;i<a.length;i++)if(!a[i].disabled&&/ให้เป็นผู้ช่วย/.test(a[i].textContent||'')&&vis(a[i]))return a[i];return null}
  X.add('helper',{auto:true,total:3,finish:'ได้ผู้ช่วยแล้ว · เลือกงานให้มันได้ที่หน้านี้',
    can:function(){var M=window.__HELPERMGR;if(!M||!M.on)return false;if(!inYard()||capN()<1||G.win||M.open||vis(q('.mbtn')))return false;
      if(!this._t){this._t=Date.now();return false}return Date.now()-this._t>1500},
    begin:function(){this._t=0;this._n0=capN()},
    done:function(){return capN()<this._n0},
    abort:function(){return !inYard()},
    steps:function(){var M=window.__HELPERMGR,b=giveBtn();
      if(b)return{n:3,el:b,text:'กด <b>ให้เป็นผู้ช่วย</b> สัตว์ที่จับมาจะออกมาช่วยงานในบ้าน'};
      if(M&&M.open)return{n:3,hide:true};
      var pr=q('#hpMgrPrompt');if(vis(pr))return{n:2,el:pr,text:'กด <b>จัดการผู้ช่วย</b>'};
      return{n:1,free:true,keysFree:true,text:'<b>เดิน</b>ไปที่<b>จุดลงจากลาน</b> (จุดที่ขึ้นมาบนลาน) เพื่อจัดการสัตว์ที่จับมา'}}});
  /* one short notice at the first capture, wherever it happens */
  var cap0=-1;setInterval(function(){try{if(typeof P==='undefined'||!P||!P.inv||G.state!=='play')return;var n=capN();if(cap0>=0&&n>cap0&&!seen('helper')&&!seen('helperHint')&&!inYard()){mark('helperHint');if(typeof notify==='function')notify('จับได้แล้ว! กลับไปที่ลานบ้านลอยฟ้า แล้วไปที่จุดลงจากลาน เพื่อให้มันเป็นผู้ช่วย')}cap0=n}catch(e){}},1000);

  /* ---------- special quest "catch a monster" (DeaRz 3 Dec 12:45 UTC): after the sky-house quest of the blacksmith (m2_02_forge_gift),
     Ferro offers a quest; accepting it gives 1 soul book and puts ONE harmless monster in the field by the windmill house (Map 1),
     and the capture is taught right there. Objectives: catch it -> make it a helper at the yard -> back to Ferro.
     Code's own choices (not yet DeaRz / Story / Balance): quest name, Ferro's lines, the reward, monster kind, 100 % catch for this one monster.
     Off: ?catchquest=off ---------- */
  (function(){
    if(/[?&]catchquest=off\b/.test(location.search))return;
    var QID='sp318_first_helper',SPOT={zone:'sylva_lab',x:2790,y:900},Q=X.quest={id:QID,spot:SPOT,err:null,spawned:0,ok:false,
      active:function(){try{var r=CH1Q.api.state().q[QID];return !!(r&&r.s==='a'&&r.i===0)}catch(e){return false}},
      mon:function(){try{if(G.zone!==SPOT.zone)return null;for(var i=0;i<enemies.length;i++)if(enemies[i]&&enemies[i].g318&&!enemies[i].dead)return enemies[i]}catch(e){}return null}};
    var quest={id:QID,type:'side',name:'ผู้ช่วยตัวแรก',zone:SPOT.zone,giver:'npc_ferro',receiver:'npc_ferro',auto:false,startGive:[{id:'soulBook',n:1}],
      requires:{after:['m2_02_forge_gift'],lv:3,aff:null},
      objectives:[{kind:'flag',name:'g318_caught',text:'ไปที่ทุ่งนาข้างบ้านกังหันลม แล้วจับสัตว์ด้วยหนังสือผนึกวิญญาณ'},
                  {kind:'flag',name:'g318_helper',text:'ขึ้นลานบ้านลอยฟ้า แล้วให้สัตว์ที่จับมาเป็นผู้ช่วย'}],
      dialogue:{before:[{who:'เฟอร์โร',say:'บ้านลอยฟ้านั่นกว้างเกินจะดูแลคนเดียว เจ้าต้องมีผู้ช่วย'},{who:'เฟอร์โร',say:'เอาหนังสือผนึกวิญญาณนี่ไป มีสัตว์ตัวหนึ่งป้วนเปี้ยนอยู่ที่ทุ่งนาข้างบ้านกังหันลม ลองจับมันดู'}],
        done:[{who:'เฟอร์โร',say:'จับได้แล้วรึ ดี ทีนี้บ้านเจ้าจะไม่เงียบเหงาแล้ว'}]},
      reward:{exp:120,expLevelUsed:3,goldMult:2,items:[],flags:[],affinity:{npc_ferro:5}}};
    var iv=setInterval(function(){try{var D=window.__QDATA2,C=window.CH1Q;if(!D||!C||!C.api||!C.api.QBY)return;
      if(!C.api.QBY[QID]){D.quests.push(quest);C.api.QBY[QID]=quest}Q.ok=true;clearInterval(iv)}catch(e){Q.err='reg '+e.message}},400);
    /* 100 % catch for the quest monster only */
    var iv2=setInterval(function(){try{var H=HPm();if(!H||!H.catchP||H.catchP.__g318)return;var _c=H.catchP;H.catchP=function(e){if(e&&e.g318)return 1;return _c.apply(this,arguments)};H.catchP.__g318=1;
      /* on a phone the tap on the throw button itself turns the hero (seen in the cloud test), so for the quest monster the throw is aimed again at the moment of the throw */
      if(H.throwBall){var _t=H.throwBall;H.throwBall=function(){try{var m=Q.mon();if(m&&H.aim&&Math.hypot(m.x-P.x,m.y-P.y)<250)P.face=Math.atan2((m.y-(m.sz||20)*.9)-(P.y-28),m.x-P.x)}catch(e){}return _t.apply(this,arguments)}}
      clearInterval(iv2)}catch(e){}},500);
    var safe0=null,ok0=-1;
    function lift(on){try{var Z=ZONES[SPOT.zone];if(!Z)return;if(on&&safe0==null){safe0=!!Z.fullSafe;Z.fullSafe=false}else if(!on&&safe0!=null){Z.fullSafe=safe0;safe0=null}}catch(e){}}
    function spot(){var b=typeof blocked==='function'?blocked:function(){return false};for(var r=0;r<260;r+=40)for(var a=0;a<8;a++){var x=SPOT.x+Math.cos(a*.785)*r,y=SPOT.y+Math.sin(a*.785)*r;if(!b(x,y,40))return[x,y]}return[SPOT.x,SPOT.y]}
    setInterval(function(){try{if(!Q.ok||typeof G==='undefined'||G.state!=='play'||typeof P==='undefined'||!P)return;
      var H=HPm(),api=CH1Q.api,st=api.state(),r=st&&st.q&&st.q[QID],fl=api.flags();
      if(r&&r.s==='a'&&H){var ok=(H.stats.ok|0),ros=0;try{var L=H.list();for(var i=0;i<L.length;i++)if(L[i]&&(L[i].out||L[i].hmr))ros++}catch(e){}
        if(r.i===0&&!fl.g318_caught&&((ok0>=0&&ok>ok0)||capN()>0)){fl.g318_caught=true;api.ev('flag',{})}
        if(r.i>=1&&!fl.g318_helper&&ros>0){fl.g318_helper=true;api.ev('flag',{})}
        ok0=ok}
      var act=Q.active()&&G.zone===SPOT.zone;
      if(!act){if(safe0!=null){for(var k=enemies.length-1;k>=0;k--)if(enemies[k]&&enemies[k].g318&&!enemies[k]._hlpHold)enemies.splice(k,1);lift(false)}return}
      lift(true);var m=Q.mon();
      if(!m){if(typeof countItem==='function'&&countItem('soulBook')<1&&capN()<1)addItem({id:'soulBook',q:1});
        var ty=(typeof MOBS!=='undefined'&&MOBS.slime)?'slime':((ZONES.cartroad_plains&&ZONES.cartroad_plains.mobs&&ZONES.cartroad_plains.mobs[0]||[])[0]);if(!ty||!MOBS[ty])return;
        var s=spot();m=makeEnemy(ty,1,s[0],s[1]);if(!m)return;m.g318=1;m.g318x=s[0];m.g318y=s[1];m.atk=0;m.sp=0;m.aggro=false;enemies.push(m);Q.spawned++}
      if(m&&H&&H.aim&&Math.hypot(m.x-P.x,m.y-P.y)<250){P.face=Math.atan2((m.y-(m.sz||20)*.9)-(P.y-28),m.x-P.x)}   /* the aim line turns to the quest monster by itself */
      if(m&&!m._hlpHold){m.aggro=false;m.atkCd=9;m.wind=0;m.strikeT=0;m.x=m.g318x;m.y=m.g318y;m.vx=0;m.vy=0;if(m.hp<m.maxHp*.2)m.hp=m.maxHp*.2}
    }catch(e){Q.err='tick '+e.message}},100);
  })();

  /* the old text card no longer pops up by itself while the guide has not been done */
  var t=setInterval(function(){try{var L=window.LANTUT233;if(!L||!L.show||L.__g318)return;var _s=L.show;L.show=function(){if(!seen('lantern')&&X.tuts.lantern.can&&typeof countItem==='function'&&countItem('houseLantern')>0&&!X.cur){X.tuts.lantern._t=1;if(start('lantern'))return true}return _s.apply(this,arguments)};L.__g318=1;clearInterval(t)}catch(e){}},500);
})();

