
/* ---- r304: HMR13 = the NEW hammer skill 2 pose (Motion r13 'ค้อนพายุ', DeaRz 2 Dec 00:16 UTC 'ผ่าน') built with the same track builder as Motion's hamskills r1 / the scythe combo module, in its own namespace: K key hmr13_s2, global window.HMR13 only (no COMBO / comboPose / comboDef / SKFX globals touched). Pose data = hammer_skills_r13_data.js D[2] (MD5 ab1babe5feffd538cd9d62c8bcc67e12). HMR13.pose(q) = the solo clip with a 3-frame lead-in from idle (frames -3..48, 1.53 s) ---- */
(function(){'use strict';
var U=window.PUPPET; if(!U||!U.WEAPON_KF){ window.HMR13={on:false,err:'no PUPPET'}; return; }
var K=U.WEAPON_KF, FT=0.03, Q=String(location.search);
var R=window.HMR13={ver:'hmr13-r304',on:!/[?&]hamr13=off\b/.test(Q)&&!/[?&]hamsk2=off\b/.test(Q),err:null};
function E(x){return x<0?0:x>1?1:x*x*(3-2*x);}
function key(keys,q){ if(!keys) return 0; for(var i=1;i<keys.length;i++){ if(q<=keys[i][0]){ var a=keys[i-1],b=keys[i],u=E((q-a[0])/((b[0]-a[0])||1)); return a[1]+(b[1]-a[1])*u; } } return keys[keys.length-1][1]; }
function mk(F0,F1){ function Q(f){ return (f-F0)/(F1-F0); }
  function tr(items){ var o=[]; items.forEach(function(it){ if(it.lin){ var l=it.lin, n=Math.max(1,Math.round((l[1]-l[0])*2)); for(var i=0;i<=n;i++){ var u=i/n; o.push([Q(l[0]+(l[1]-l[0])*u), l[2]+(l[3]-l[2])*u]); } } else o.push([Q(it[0]),it[1]]); });
    if(o[0][0]>0) o.unshift([0,o[0][1]]); if(o[o.length-1][0]<1) o.push([1,o[o.length-1][1]]); return o; }
  return {Q:Q,tr:tr}; }
function build(d){ var m=mk(d.F0,d.F1), tr=m.tr, legN=[], legF=[], ftN=[], ftF=[];
  function fv(a,f,i){ if(f<=a[0][0]) return a[0][i]; for(var j=1;j<a.length;j++){ if(f<=a[j][0]){ var u=E((f-a[j-1][0])/((a[j][0]-a[j-1][0])||1)); return a[j-1][i]+(a[j][i]-a[j-1][i])*u; } } return a[a.length-1][i]; }
  for(var f=d.F0;f<=d.F1+1e-6;f+=0.5){ var to=fv(d.torso,f,1), a=fv(d.stance,f,1), b=fv(d.stance,f,2); legN.push([f,a-to]); legF.push([f,b-to]); ftN.push([f,-0.85*a]); ftF.push([f,-0.85*b]); }
  var torso=tr(d.torso), head=torso.map(function(k){ return [k[0],-0.6*k[1]]; });
  var keys={torso:torso,head:head,leg_near:tr(legN),leg_far:tr(legF),foot_near:tr(ftN),foot_far:tr(ftF)};
  if(d.elbowN) keys.forearm_near=tr(d.elbowN); if(d.elbowF) keys.forearm_far=tr(d.elbowF);
  function rg(a){ return (a||[]).map(function(r){ return [m.Q(r[0]),m.Q(r[1]),r[2]]; }); }
  return {name:d.name,F0:d.F0,F1:d.F1,dur:(d.F1-d.F0)*FT,hits:d.hits.map(m.Q),hitF:d.hits,
    env:{solo:tr(d.envSolo)},world:{arm_near:tr(d.armN),'sword@fist_near':tr(d.aim),arm_far:tr(d.armF)},keys:keys,sc:{},
    reachN:tr(d.reachN||[[d.F0,0]]),reachF:tr(d.reachF||[[d.F0,0]]),lunge:tr(d.lunge),hop:tr(d.hop||[[d.F0,0]]),turn:tr(d.turn),over:rg(d.over),holds:rg(d.holds),beats:d.beats}; }
function ext(a,b){ var o={}, k; for(k in a) o[k]=a[k]; for(k in b) o[k]=b[k]; return o; }
function inR(rs,q){ for(var i=0;i<rs.length;i++) if(q>=rs[i][0]&&q<rs[i][1]) return rs[i]; return null; }
var D2={custom:1,name:'สกิล 2 ค้อนพายุ: พุ่งเสย หมุนฟาด 2 รอบ กระโดดสูงทุบพื้น คลื่นไฟตาม 3 ระลอก',F0:0,F1:48,cut:40,hits:[5,7,10,13,16,24,27,30,33],
  fx:{5:['none'],7:['spin'],10:['spin'],13:['spin'],16:['spin'],24:['slam'],27:['ring'],30:['ring'],33:['ring']},
  vfx:[[3,'steam',{dx:-40,h:40,s:1.3}],[4,'steam',{dx:-140,h:40,s:1.0}],[5,'kickArc',{dx:120,h:190,rot:-0.8,s:1.3}],[5,'steam',{dx:120,h:120,s:1.2}],[6,'spinRing',{vx:560,R:420,h:150}],[9,'spinRing',{vx:560,R:440,h:170}],[12,'spinRing',{vx:560,R:460,h:150}],[15,'spinRing',{vx:560,R:480,h:170}],[24,'slamBig',{dx:130}],[24,'steam',{dx:200,h:40,s:1.8}],[27,'quake',{dx:200,R:600}],[30,'quake',{dx:200,R:800}],[33,'quake',{dx:200,R:1000}],[33,'thump',{dx:200,R:1050}],[33,'steam',{dx:200,h:60,s:3}]],
  armN:[[0,205],[3,150],[5,310],[6,250],[17,250],[20,372],[23,378],[24,236],[34,236],[40,205],[48,205]],
  armF:[[0,200],[3,142],[5,302],[6,242],[17,242],[20,364],[23,370],[24,228],[34,228],[40,200],[48,200]],
  aim:[[0,30],[3,110],[5,340],[6,270],[17,270],[20,400],[23,412],[24,222],[34,222],[40,30+360],[48,30+360]],
  torso:[[0,0],[3,8],[5,-14],[6,-4],[17,-4],[20,16],[23,20],[24,-32],[34,-30],[40,0],[48,0]],
  stance:[[0,0,0],[3,20,-42],[5,56,-50],[6,36,-36],[17,36,-36],[20,12,-22],[23,12,-22],[24,58,-56],[34,58,-56],[40,0,0],[48,0,0]],
  hop:[[0,0],[17,0],[20,330],[23,300],[24,0],[48,0]],
  lunge:[[0,0],[3,0],{lin:[3,6,0,-800]},{lin:[6,17,-800,-1200]},{lin:[17,24,-1200,-1500]},[48,-1500]],
  turn:[[0,0],[5.5,0],{lin:[5.5,17,0,720]},[48,720]], holds:[[5.5,17,'chest']], over:[[19.3,23.4]],
  beats:[[0,3,'ง้างค้อนไปข้างหลัง'],[3,6,'พุ่งเข้า 120 px ฟาดเสยขึ้น ดาเมจเฟรม 5'],[6,17,'หมุนตัวฟาด 2 รอบ เคลื่อนไปข้างหน้า ดาเมจเฟรม 7 10 13 16'],[17,24,'กระโดดสูง ชูค้อนเหนือหัว'],[24,27,'ทุบพื้น ไฟลุก มอนมึน ดาเมจเฟรม 24'],[27,35,'คลื่นไฟตาม 3 ระลอก ดาเมจเฟรม 27 30 33'],[35,40,'ดึงค้อนกลับ (กดสกิลถัดไปต่อได้)'],[40,48,'ยืนพัก']]};
D2.F0=0; D2.cut=D2.cut||D2.F1-1;
var S2=build(ext(D2,{F0:-3,envSolo:[[-3,0],[0,1],[D2.cut,1],[D2.F1,0]],lunge:[[-3,0]].concat(D2.lunge),beats:[[-3,0,'เริ่มจากท่ายืน']].concat(D2.beats)}));
K['hmr13_s2']={dur:S2.dur,hits:S2.hits,env:S2.env.solo,world:S2.world,keys:S2.keys,sc:S2.sc};
R.def=S2; R.dur=S2.dur; R.F0=-3; R.F1=D2.F1; R.hitF=D2.hits; R.name=D2.name;
R.frame=function(q){ return S2.F0+q*(S2.F1-S2.F0); };
R.lun=function(q){ return key(S2.lunge,q); };
R.pose=function(q){ var c=S2, p=U.pose('hmr13_s2', q*c.dur, {dur:c.dur});
  p.off=p.off||{}; var rn=key(c.reachN,q), rf=key(c.reachF,q); if(rn) p.off.fist_near=[0,rn]; if(rf) p.off.fist_far=[0,rf]; p.lunge=0; p.air=(p.air||0)+key(c.hop,q); p.turn=key(c.turn,q);
  var h=inR(c.holds,q); p.hold=h?h[2]:'chest'; p.over=!!inR(c.over,q); p.swordBack=false; p.q=q; p.hit=2; p.frame=c.F0+q*(c.F1-c.F0);
  var b=null; c.beats.forEach(function(x){ if(p.frame>=x[0]&&p.frame<x[1]) b=x[2]; }); p.beat=b||''; return p; };
})();

