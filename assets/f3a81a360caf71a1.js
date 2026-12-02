
// Scythe skills 1-4 BDO-style combo (r4: skill 4 redesigned as rising spin + moon dive). Frames of 30 ms.
// All keys are written in CLIP FRAME numbers, so every pose can be checked against the clip. World aim: 0 up, 270 forward, 180 down, 90 back.
(function(){
var U=window.PUPPET, K=U.WEAPON_KF, FT=0.03;
function E(x){return x<0?0:x>1?1:x*x*(3-2*x);}
function key(keys,q){ if(!keys) return 0; for(var i=1;i<keys.length;i++){ if(q<=keys[i][0]){ var a=keys[i-1],b=keys[i],u=E((q-a[0])/((b[0]-a[0])||1)); return a[1]+(b[1]-a[1])*u; } } return keys[keys.length-1][1]; }
// track builder: items are [frame,value] or {lin:[fa,fb,va,vb]} (constant-speed segment, dense keys)
function mk(F0,F1){ function Q(f){ return (f-F0)/(F1-F0); }
  function tr(items){ var o=[]; items.forEach(function(it){ if(it.lin){ var l=it.lin, n=Math.max(1,Math.round((l[1]-l[0])*2)); for(var i=0;i<=n;i++){ var u=i/n; o.push([Q(l[0]+(l[1]-l[0])*u), l[2]+(l[3]-l[2])*u]); } } else o.push([Q(it[0]),it[1]]); });
    if(o[0][0]>0) o.unshift([0,o[0][1]]); if(o[o.length-1][0]<1) o.push([1,o[o.length-1][1]]); return o; }
  return {Q:Q,tr:tr}; }
function build(d){ var m=mk(d.F0,d.F1), tr=m.tr, legN=[], legF=[], ftN=[], ftF=[];
  d.stance.forEach(function(s){ legN.push([s[0],s[1]]); legF.push([s[0],s[2]]); ftN.push([s[0],-0.85*s[1]]); ftF.push([s[0],-0.85*s[2]]); });
  var torso=tr(d.torso), head=torso.map(function(k){ return [k[0],-0.6*k[1]]; });
  var keys={torso:torso,head:head,leg_near:tr(legN),leg_far:tr(legF),foot_near:tr(ftN),foot_far:tr(ftF)};
  if(d.elbowN) keys.forearm_near=tr(d.elbowN); if(d.elbowF) keys.forearm_far=tr(d.elbowF);
  var sc={};
  function rg(a){ return (a||[]).map(function(r){ return [m.Q(r[0]),m.Q(r[1]),r[2]]; }); }
  return {fx:d.fx,name:d.name,F0:d.F0,F1:d.F1,dur:(d.F1-d.F0)*FT,hits:d.hits.map(m.Q),hitF:d.hits,
    env:{solo:tr(d.envSolo),chain:tr(d.envChain)},
    world:{arm_near:tr(d.armN),'sword@fist_near':tr(d.aim),arm_far:tr(d.armF)},keys:keys,sc:sc,
    reachN:tr(d.reachN||[[d.F0,0]]),reachF:tr(d.reachF||[[d.F0,0]]),lunge:tr(d.lunge),hop:tr(d.hop||[[d.F0,0]]),turn:tr(d.turn),over:rg(d.over),holds:rg(d.holds),beats:d.beats}; }
// R = clip transcription per old set (R[2] kept as backup, not used since DeaRz 12 Nov 03:52)
// ===== Scythe skills 1-4 BDO-style redesign r1 (Motion, 1 Dec 2026; DeaRz "ออกแบบสกิลเคียวใหม่ทั้ง4สกิล ให้เน้นคอมโบแบบ BDO ทั้งการพุ่งกระโดด หมุนตัว") =====
// Frames are 30 ms. Every skill starts at frame 0 in READY and comes back to READY at its 'cut' frame (chain point), so 1->2->3->4 flows without a pop.
// lunge: rig units, negative = forward (x SC 0.55 x game 0.27 = game px). hop: rig units up.
var RD={armN:215,armF:205,aim:268,torso:8,st:[30,-30]};
var D={
 1:{vfx:[[5,'dashTrail',{len:880}],[12,'slamBig',{dx:0}],[20,'riseSlash']],name:'สกิล 1 ฟันวิญญาณ: พุ่งทะลุ หมุนกวาด ฟันเสยขึ้น',F0:0,F1:32,cut:24,hits:[6,8,10,13,15,20],
  fx:{6:['none'],8:['none'],10:['none'],13:['spin'],15:['spin'],20:['none']},
  armN:[[0,215],[4,130],[11,130],[12,215],[17,215],[18,200],[20,310],[21,330],[24,215],[32,190]],
  armF:[[0,205],[4,140],[11,140],[12,225],[17,225],[18,210],[20,300],[21,320],[24,205],[32,185]],
  aim:[[0,268],[4,140],[11,140],[12,268],[17,268],[18,210],[20,330],[21,350],[24,268+360],[32,30+360]],
  reachN:[[0,0],[19,0],[20,120],[22,0]],
  torso:[[0,8],[4,-18],[11,-20],[12,6],[17,8],[18,-6],[20,14],[21,12],[24,8],[32,0]],
  stance:[[0,30,-30],[4,58,-58],[8,64,-64],[11,58,-58],[12,40,-40],[17,40,-40],[18,50,-50],[20,22,-30],[24,30,-30],[32,0,0]],
  lunge:[[0,0],[4,30],[5,0],{lin:[5,11,0,-1600]},[13,-1680],[24,-1700],[32,-1700]],
  turn:[[0,0],[11,0],{lin:[11,17,0,360]},[32,360]], holds:[[11,17,'low']],
  beats:[[0,4,'ย่อตัว ลากเคียวไปข้างหลัง'],[4,11,'พุ่งทะลุไปข้างหน้า 240 px เคียวลากต่ำ ดาเมจ 3 ครั้ง'],[11,17,'เบรก หมุนตัวกวาดต่ำ 1 รอบ ดาเมจ 2 ครั้ง'],[17,21,'ฟันเสยขึ้น ดาเมจเฟรม 20'],[21,24,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[24,32,'กลับท่ายืน']]},
 2:{vfx:[[6,'tornado',{vx:393}],[42,'slamBig']],name:'สกิล 2 พายุเคียว: หมุน 3 รอบเคลื่อนไปข้างหน้า ควงเหนือหัว ฟาดลง',F0:0,F1:54,cut:46,hits:[8,13,18,23,28,33,37,42],
  fx:{8:['spin'],13:['spin'],18:['spin'],23:['spin'],28:['spin'],33:['spin'],37:['twirl'],42:['slam']},
  armN:[[0,215],[4,150],[6,230],[34,230],[36,8],[40,8],[42,240],[43,240],[46,215],[54,190]],
  armF:[[0,205],[4,160],[6,225],[34,225],[36,200],[40,200],[42,232],[43,232],[46,205],[54,185]],
  aim:[[0,268],[4,110],[6,268],[34,268],{lin:[34,40,270,630]},[42,560],[43,560],[46,628],[54,30+360]],
  reachN:[[0,0],[35,0],[36,200],[40,200],[41,0]], over:[[35.3,40.6]],
  torso:[[0,8],[4,14],[6,4],[34,4],[36,-4],[40,-4],[42,16],[43,16],[46,8],[54,0]],
  stance:[[0,30,-30],[4,45,-45],[6,36,-36],[34,36,-36],[36,10,-10],[40,10,-10],[42,58,-58],[43,58,-58],[46,30,-30],[54,0,0]],
  lunge:[[0,0],[6,0],{lin:[6,34,0,-600]},[42,-650],[54,-650]],
  turn:[[0,0],[5,0],{lin:[5,34,0,1080]},[54,1080]], holds:[[5,34,'chest']],
  beats:[[0,5,'ง้างเคียวไปข้างหลัง'],[5,34,'หมุนตัว 3 รอบ ลอยไปข้างหน้า 90 px ดาเมจทุกครึ่งรอบ 6 ครั้ง'],[34,41,'ชูเคียวควงเหนือหัว 1 รอบ ดาเมจเฟรม 37'],[41,43,'ฟาดลงพื้น ดาเมจเฟรม 42'],[43,46,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[46,54,'กลับท่ายืน']]},
 3:{vfx:[[5,'leapArc',{len:688,h:181}],[17,'slamBig'],[17,'vortex']],name:'สกิล 3 เคียวบิน: กระโดดหมุนกลางอากาศ ฟาดลงเปิดพายุดูด',F0:0,F1:46,cut:38,hits:[17,19,23,27,31],
  fx:{17:['slam'],19:['ring'],23:['ring'],27:['ring'],31:['ring']},
  armN:[[0,215],[4,300],[6,8],[14,8],[16,240],[17,240],[30,240],[34,230],[38,215],[46,190]],
  armF:[[0,205],[4,280],[6,352],[14,352],[16,232],[17,232],[30,232],[34,220],[38,205],[46,185]],
  aim:[[0,268],[4,330],[6,360],[14,720],[16,560],[17,560],[30,560],[34,600],[38,628],[46,30+360]],
  reachN:[[0,0],[5,0],[6,200],[14,200],[15,0]], reachF:[[0,0],[5,0],[6,200],[14,200],[15,0]], over:[[5.3,15]],
  torso:[[0,8],[4,-10],[6,-4],[14,-4],[16,16],[17,18],[30,16],[34,10],[38,8],[46,0]],
  stance:[[0,30,-30],[4,55,-55],[6,14,-20],[14,14,-20],[16,40,-40],[17,58,-58],[30,58,-58],[34,40,-40],[38,30,-30],[46,0,0]],
  hop:[[0,0],[5,0],[8,250],[11,330],[14,220],[16.5,0],[46,0]],
  lunge:[[0,0],[5,0],{lin:[5,16.5,0,-1250]},[46,-1250]],
  turn:[[0,0],[7,0],{lin:[7,14,0,360]},[46,360]], holds:[[7,14,'over']],
  beats:[[0,5,'ย่อตัว ชูเคียวขึ้น'],[5,14,'กระโดดไปข้างหน้า 185 px หมุนตัวกลางอากาศ 1 รอบ'],[14,17,'ฟาดลงตอนลงพื้น ดาเมจเฟรม 17'],[17,32,'ปักเคียว พายุดูดศัตรูเข้ากลาง ดาเมจ 4 ครั้ง'],[32,38,'ดึงเคียวขึ้น กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[38,46,'กลับท่ายืน']]},
 4:{vfx:[[5,'riseSlash'],[9,'moon',{dx:60,dy:270,R:250}],[19,'moonDive',{len:330,h:370}],[23,'slamBig'],[23,'megaCrescent']],name:'สกิล 4 จันทร์มรณะ: หมุนตัวทะยานขึ้นฟ้า ค้างหน้าพระจันทร์ ฟาดดิ่งลงปล่อยจันทร์เสี้ยว',F0:0,F1:50,cut:42,hits:[6,9,23,26,29],
  fx:{6:['spin'],9:['spin'],23:['slam'],26:['arc',0],29:['none']},
  armN:[[0,215],[4,150],[5,230],[12,230],[14,8],[19,8],[22,240],[38,240],[42,215],[50,190]],
  armF:[[0,205],[4,160],[5,225],[12,225],[14,352],[19,352],[22,232],[38,232],[42,205],[50,185]],
  aim:[[0,268],[4,250],[5,268],[12,268],[14,390],[19,390],[22,560],[38,560],[42,628],[50,30+360]],
  reachN:[[0,0],[13,0],[14,200],[19,200],[20,0]], reachF:[[0,0],[13,0],[14,200],[19,200],[20,0]], over:[[13.3,20]],
  torso:[[0,8],[4,14],[5,4],[12,0],[14,-12],[19,-14],[22,16],[23,18],[38,16],[42,8],[50,0]],
  stance:[[0,30,-30],[4,55,-55],[5,20,-26],[12,14,-20],[19,30,-40],[22,40,-40],[23,58,-58],[38,58,-58],[42,30,-30],[50,0,0]],
  hop:[[0,0],[4,0],[8,330],[12,520],[16,570],[19,520],[23,0],[50,0]],
  lunge:[[0,0],[4,0],{lin:[4,12,0,-450]},{lin:[19,23,-450,-1050]},[50,-1050]],
  turn:[[0,0],[4,0],{lin:[4,12,0,360]},[50,360]], holds:[[4,12,'chest'],[12,20,'over']],
  beats:[[0,4,'ย่อตัว ง้างเคียว'],[4,12,'หมุนตัวทะยานขึ้นฟ้า 1 รอบ ดาเมจ 2 ครั้ง (เฟรม 6 และ 9)'],[12,19,'ลอยค้างหน้าพระจันทร์ ชูเคียวเหนือหัว'],[19,23,'ฟาดดิ่งลงเฉียงไปข้างหน้า ดาเมจเฟรม 23'],[23,38,'ปักเคียว จันทร์เสี้ยวผ่าพื้นออกไป ดาเมจอีก 2 ครั้ง (เฟรม 26 และ 29)'],[38,42,'กลับท่าพร้อม'],[42,50,'กลับท่ายืน']]}
};
function ext(a,b){ var o={}, k; for(k in a) o[k]=a[k]; for(k in b) o[k]=b[k]; return o; }
function lunAt(L,f){ var v=0; L.forEach(function(it){ if(it.lin){ var l=it.lin; if(f>=l[0]) v=f>=l[1]?l[3]:l[2]+(l[3]-l[2])*(f-l[0])/(l[1]-l[0]); } else if(f>=it[0]) v=it[1]; }); return v; }
function shiftL(L,o){ return L.map(function(it){ return it.lin?{lin:[it.lin[0],it.lin[1],it.lin[2]+o,it.lin[3]+o]}:[it[0],it[1]+o]; }); }
var C={}, S={}, acc=0;
for(var n=1;n<=4;n++){ var d=D[n];
  // solo: 3-frame lead-in from idle, recover to idle at F1
  S[n]=build(ext(d,{F0:-3,envSolo:[[-3,0],[0,1],[d.cut,1],[d.F1,0]],envChain:[[-3,0],[0,1],[d.cut,1],[d.F1,0]],lunge:[[-3,0]].concat(d.lunge),beats:[[-3,0,'เริ่มจากท่ายืน']].concat(d.beats)}));
  // chain: skill n starts where skill n-1 was cut (READY), last skill keeps its recover
  var last=n===4, F0=n===1?-3:0, F1=last?d.F1:d.cut, e=n===1?[[-3,0],[0,1]]:[[0,1]]; e.push([d.cut,1]); e.push([F1,last?0:1]);
  C[n]=build(ext(d,{F0:F0,F1:F1,envSolo:e,envChain:e,lunge:shiftL([[F0,0]].concat(d.lunge),acc),hits:d.hits.filter(function(h){return h<=F1;}),beats:d.beats.filter(function(b){return b[0]<F1;}).concat(n===1?[[-3,0,'เริ่มจากท่ายืน']]:[])}));
  S[n].vfx=d.vfx; C[n].vfx=d.vfx.filter(function(v){return v[0]<=F1;});
  acc+=lunAt(d.lunge,d.cut); }
window.COMBO=C; window.COMBO_SOLO=S; window.SCY_SKILLS=D;
window.comboDef=function(n,mode){ return mode==='solo'?S[n]:C[n]; };
for(var n in C){ K['scysk_c'+n]={dur:C[n].dur,hits:C[n].hits,env:C[n].env.chain,world:C[n].world,keys:C[n].keys,sc:C[n].sc}; K['scysk_s'+n]={dur:S[n].dur,hits:S[n].hits,env:S[n].env.solo,world:S[n].world,keys:S[n].keys,sc:S[n].sc}; }
function inR(rs,q){ for(var i=0;i<rs.length;i++) if(q>=rs[i][0]&&q<rs[i][1]) return rs[i]; return null; }
window.comboPose=function(n,q,mode){ var so=mode==='solo', c=so?S[n]:C[n], id=(so?'scysk_s':'scysk_c')+n;
  var p=U.pose(id, q*c.dur, {dur:c.dur});
  p.off=p.off||{}; var rn=key(c.reachN,q), rf=key(c.reachF,q); if(rn) p.off.fist_near=[0,rn]; if(rf) p.off.fist_far=[0,rf]; p.lunge=key(c.lunge,q); p.air=(p.air||0)+key(c.hop,q); p.turn=key(c.turn,q);
  var h=inR(c.holds,q); p.hold=h?h[2]:'chest'; p.over=!!inR(c.over,q); p.swordBack=false; p.q=q; p.hit=n; p.frame=c.F0+q*(c.F1-c.F0);
  var w=0.7/(c.F1-c.F0); p.strike=c.hits.some(function(x){return Math.abs(q-x)<w;});
  var b=null; c.beats.forEach(function(x){ if(p.frame>=x[0]&&p.frame<x[1]) b=x[2]; }); p.beat=b||'';
  return p; };
window.comboQ=function(n,t,f,mode){ return Math.min(1,t*f/comboDef(n,mode).dur); };
window.comboTotal=function(n,f,mode){ return comboDef(n,mode).dur/f; };
})();

