
/* mpeco318 (3 Dec 2026): MP economy v1, TEST. Spec /mnt/project-files/balance/approved/BALANCE_mp_economy_v1.md
   (DeaRz 10:07 UTC in the Balance thread: "Ok อนุมัติรอผมเทสก่อน" = approved for TEST, final after his play-test).
   Off: ?mpeco=off   Parts: ?mpeco=nomax (keep old max MP) / ?mpeco=nocost (keep old skill cost)
   (1) max MP = round((60 + 10 INT + 0.1 INT^2) x classMp) x the same gear/set/card/food/staff multipliers. No level term. Current MP is clamped.
       How: recalc still runs the old chain; the result is rescaled by newBase/oldBase (all later steps are multipliers).
   (2) MP regen formula untouched (2.2% of max + 0.05 INT), it simply follows the new max.
   (3) Skill MP by SKILL level = damage curve A / A(Lv1) (Lv1 x1, Lv4 x1.43, Lv10 x2.54) instead of curve M. All listed skills (easy-rule list).
   (4) Element staff skills (stf...) x3 on top. The 40% easy refund stays.
       How (3)(4): generic layer, no weapon module is edited. When the easy rule logs a skill's MP payment, the extra
       (paid x 0.6 x (factor-1)) is taken at once; what the hero cannot pay becomes MP debt that incoming MP pays first.
   KNOWN LIMITS of this TEST layer (fix per weapon module at the notebook build when numbers are final):
     - skill buttons / tooltips still show the OLD cost, and a skill can still start when MP >= old cost (the rest goes to debt);
     - assumes each module's own cost follows curve M by skill level; skill level is read from __SKUP.lv (0/unknown = Lv1);
     - "staff" = element staff ids only (holy staff not x3): Code's reading of "คทาเวท". */
(function(){
  var q=String(location.search),m=/[?&]mpeco=([a-z]+)/.exec(q),mode=m?m[1]:'';
  if(mode==='off')return;
  var A=[.70,.80,.90,1.00,1.15,1.25,1.36,1.48,1.61,1.78],M=[.85,.90,.95,1.00,1.05,1.10,1.15,1.20,1.25,1.30];
  var X=window.MPECO={ver:'318',maxOn:mode!=='nomax',costOn:mode!=='nocost',STAFF:3,debt:0,err:null,stats:{casts:0,extra:0,paid:0,recalc:0},last:null,
    newBase:function(I){return 60+10*I+.1*I*I},oldBase:function(I,L){return 45+4*L+9*I+.15*I*L},
    factor:function(id){var k=X.keyOf(id),L=1;try{L=window.__SKUP&&k?(__SKUP.lv(k)|0):1}catch(e){}L=Math.max(1,Math.min(10,L||1));
      var f=(A[L-1]/A[0])/(M[L-1]/M[0]);if(/^stf/.test(id))f*=X.STAFF;return f},
    keyOf:function(id){if(!X.map){X.map={};try{var Ls=__WSK.lines;for(var ln in Ls)(Ls[ln].cols||[]).forEach(function(c){(c.skills||[]).forEach(function(s){if(s.cdId)X.map[s.cdId]=s.k})})}catch(e){X.map=null;return null}}return X.map[id]||null}};
  /* ---- (1) max MP ---- */
  function hookRecalc(){
    if(!X.maxOn||typeof recalc!=='function'||recalc.__mpeco)return;
    var _r=recalc,f=function(){var r=_r.apply(this,arguments);
      try{if(typeof P!=='undefined'&&P&&P.maxMp>0){var S=P.S||P.stats||{},I=+S.int||0,L=+P.lvl||1,ob=X.oldBase(I,L),nb=X.newBase(I);
        if(ob>0){P.maxMp=Math.max(1,Math.round(P.maxMp*nb/ob));if(!P.dead&&P.mp>P.maxMp)pay(function(){P.mp=P.maxMp});X.stats.recalc++}}}catch(e){X.err='recalc '+e.message}
      return r};
    f.__mpeco=1;recalc=f;try{recalc()}catch(e){}
  }
  /* write P.mp without the easy rule reading it as a skill payment */
  function pay(fn){var R=window.CDEASY196,o=R&&R.inRefund;try{if(R)R.inRefund=1;fn()}finally{if(R)R.inRefund=o||0}}
  /* ---- (3)(4) skill cost ---- */
  var seen=-1;
  function costTick(){
    var R=window.CDEASY196;if(!X.costOn||!R||!R.on||typeof P==='undefined'||!P)return;
    var n=R.stats.mpRefundN|0;if(seen<0){seen=n;return}
    if(n>seen){var need=n-seen,ev=[];seen=n;
      for(var i=R.log.length-1;i>=0&&ev.length<need;i--)if(R.log[i][0]==='mp')ev.push(R.log[i]);
      ev.forEach(function(e){var id=e[1],amt=+e[2]||0,f=X.factor(id),extra=amt*.6*(f-1);X.stats.casts++;X.last={id:id,paidOld:+(amt*.6).toFixed(1),factor:+f.toFixed(2),newCost:+(amt*.6*f).toFixed(1)};if(extra>0){X.debt+=extra;X.stats.extra+=extra}});
    }
    if(X.debt>0&&P.mp>0&&!P.dead){var t=Math.min(X.debt,P.mp);pay(function(){P.mp-=t});X.debt-=t;X.stats.paid+=t}
    if(P.dead)X.debt=0;
  }
  setInterval(function(){try{hookRecalc();costTick()}catch(e){X.err=String(e&&e.message)}},30);
})();

