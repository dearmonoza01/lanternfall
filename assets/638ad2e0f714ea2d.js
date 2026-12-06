
/* helperroam326 (desktop Code, 6 Dec 2026). DeaRz 6 Dec 02:25 UTC (picture: sprout helper on the sky-yard deck, zzz bubble):
   "ผู้ช่วย ให้มีตอนพักด้วยสิ นี่วิ่งตลอดเลย และกำหนดพื้นที่ให้เดินได้ทั้งวงบ้านไม่ใช่วิ่งแค่ซ้ายกับขวา"
   Helpers in their free time (no work to do / tired) in the yard:
   1) used to pick a new spot the moment they arrived, always 120-280 px to the left or right (+-25 px up/down) -> walked forever, left-right only.
      Now: the next spot is a random walkable spot anywhere on the whole yard deck (any direction, up / down too), preferably with a clear straight line.
   2) after arriving they now stand still and rest for 4-10 s (sometimes they go straight on); the "zzz" bubble shows only while they rest,
      not while they walk. Working helpers (watering, harvesting, fishing, cooking) and the walk to a work spot are NOT touched.
   Works as a wrapper around the game's update(): the helper module (r176) runs first, then this module swaps any NEW free-time target
   for a roam target and holds the helper in place while it rests. Off: ?helperroam=off. */
(function(){
var Q=String(location.search); if(/[?&]helperroam=off\b/.test(Q)) return;
var M=window.HELPERROAM326={ver:'helperroam326-r1',on:true,err:null,picks:0,rests:0,cfg:{restMin:4,restMax:10,restChance:0.75,minLeg:90,maxLeg:520,margin:22,tries:24},stats:{}};
function rnd(){ return Math.random(); }
var BB=null, BBT=0, BBZ='';
function walkOk(x,y){ try{ var H=window.HOUSE; return !!(H.walkable(x,y)&&!(H.build&&H.build.solidAt&&H.build.solidAt(x,y))); }catch(e){ return true; } }
function bbox(){ var now=Date.now(), z=''; try{ z=String(G.zone); }catch(_){}
  if(BB&&now-BBT<8000&&BBZ===z) return BB; var mn=1e9,mx=-1e9,my=1e9,My=-1e9,n=0;
  for(var y=0;y<1600;y+=20) for(var x=0;x<2500;x+=20) if(walkOk(x,y)){ n++; if(x<mn)mn=x; if(x>mx)mx=x; if(y<my)my=y; if(y>My)My=y; }
  BB=n?{x0:mn,x1:mx,y0:my,y1:My,n:n}:null; BBT=now; BBZ=z; return BB; }
function clearLine(x0,y0,x1,y1){ var d=Math.hypot(x1-x0,y1-y0), n=Math.max(2,Math.ceil(d/24)); for(var i=1;i<n;i++){ var t=i/n; if(!walkOk(x0+(x1-x0)*t,y0+(y1-y0)*t)) return false; } return true; }
function roomy(x,y){ var m=M.cfg.margin; return walkOk(x,y)&&walkOk(x+m,y)&&walkOk(x-m,y)&&walkOk(x,y+m)&&walkOk(x,y-m); }
function pick(E){ var b=bbox(); if(!b) return null; var C=M.cfg, best=null;
  for(var i=0;i<C.tries;i++){ var x=b.x0+rnd()*(b.x1-b.x0), y=b.y0+rnd()*(b.y1-b.y0), d=Math.hypot(x-E.x,y-E.y);
    if(d<C.minLeg||d>C.maxLeg||!roomy(x,y)) continue;
    if(clearLine(E.x,E.y,x,y)) return {x:x,y:y};
    if(!best) best={x:x,y:y}; }
  if(best) return best;
  for(var j=0;j<C.tries;j++){ var x2=b.x0+rnd()*(b.x1-b.x0), y2=b.y0+rnd()*(b.y1-b.y0); if(roomy(x2,y2)) return {x:x2,y:y2}; }
  return null; }
function after(dt){ var HP=window.__HELPER; if(!HP||!HP.ents||!HP.on) return; var now=Date.now(), list=[]; try{ list=HP.list(); }catch(_){ return; }
  for(var i=0;i<list.length;i++){ var r=list[i]; if(!r||!r.out) continue; var E=HP.ents[r.id]; if(!E) continue;
    var R=E._rm||(E._rm={mine:null,pause:0,last:now,px:E.x,py:E.y}); var el=Math.min(0.5,Math.max(0,(now-R.last)/1000)); R.last=now;
    var tg=E.tg, free=!!(tg&&(tg.k==='wander'||tg.k==='rest'));
    if(!free){ R.mine=null; R.pause=0; continue; }
    if(tg!==R.mine){ /* a NEW free-time target made by the helper module: swap it for a roam target, maybe rest first */
      var p=null; try{ p=pick(E); }catch(e){ M.err=String(e&&e.message||e); }
      if(p){ tg.x=p.x; tg.y=p.y; M.picks++; }
      R.mine=tg; if(rnd()<M.cfg.restChance){ R.pause=M.cfg.restMin+rnd()*(M.cfg.restMax-M.cfg.restMin); R.px=E._rmx!=null?E._rmx:E.x; R.py=E._rmy!=null?E._rmy:E.y; M.rests++; } else R.pause=0; }
    if(R.pause>0){ R.pause-=el; /* hold still: undo this frame's step */
      if(E._rmx!=null){ E.x=E._rmx; E.y=E._rmy; } E.moving=false; E.status='rest'; if(R.pause<=0) R.pause=0; }
    else { if(!r.rest) E.status=null; }          /* walking in free time: no zzz bubble (tired helpers keep theirs) */
    E._rmx=E.x; E._rmy=E.y; } }
function install(){ try{ if(typeof update!=='function'||!window.__HELPER) return false; if(update._hr326) return true;
  var _u=update; var f=function(dt){ var HP=window.__HELPER, prev=null; try{ if(HP&&HP.ents) prev=1; }catch(_){}
    /* remember where every helper stands before the helper tick, so a resting helper can be put back */
    try{ if(HP&&HP.on&&HP.ents) for(var k in HP.ents){ var E=HP.ents[k]; if(E&&E._rm&&E._rm.pause>0){ E._rmx=E.x; E._rmy=E.y; } } }catch(_){}
    var res=_u.apply(this,arguments); try{ if(M.on) after(dt); }catch(e){ M.err=String(e&&e.message||e); } return res; };
  f._hr326=1; update=f; return true; }catch(e){ M.err=String(e&&e.message||e); return false; } }
if(!install()){ var n=0, iv=setInterval(function(){ if(install()||++n>400) clearInterval(iv); },150); }
})();
