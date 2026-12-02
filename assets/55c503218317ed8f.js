
// Sword skills 1-4 combo set (Motion r1, 1 Dec 2026). Frames of 30 ms.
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
  function fv(a,f,i){ if(f<=a[0][0]) return a[0][i]; for(var j=1;j<a.length;j++){ if(f<=a[j][0]){ var u=E((f-a[j-1][0])/((a[j][0]-a[j-1][0])||1)); return a[j-1][i]+(a[j][i]-a[j-1][i])*u; } } return a[a.length-1][i]; }
  for(var f=d.F0;f<=d.F1+1e-6;f+=0.5){ var to=fv(d.torso,f,1), a=fv(d.stance,f,1), b=fv(d.stance,f,2); legN.push([f,a-to]); legF.push([f,b-to]); ftN.push([f,-0.85*a]); ftF.push([f,-0.85*b]); } // legs hang from the torso: keep the stance in world angles
  var FL=d.flip||[[d.F0,0]];
  function fl(items){ var o=[]; for(var f=d.F0;f<=d.F1+1e-6;f+=0.5) o.push([f,fv(items,f,1)+fv(FL,f,1)]); return tr(o); } // world tracks follow the somersault
  var torso=fl(d.torso), head=tr(d.torso).map(function(k){ return [k[0],-0.6*k[1]]; });
  var keys={torso:torso,head:head,leg_near:tr(legN),leg_far:tr(legF),foot_near:tr(ftN),foot_far:tr(ftF)};
  if(d.elbowN) keys.forearm_near=tr(d.elbowN); if(d.elbowF) keys.forearm_far=tr(d.elbowF);
  var sc={};
  function rg(a){ return (a||[]).map(function(r){ return [m.Q(r[0]),m.Q(r[1]),r[2]]; }); }
  return {fx:d.fx,name:d.name,F0:d.F0,F1:d.F1,dur:(d.F1-d.F0)*FT,hits:d.hits.map(m.Q),hitF:d.hits,
    env:{solo:tr(d.envSolo),chain:tr(d.envChain)},
    world:{arm_near:fl(d.armN),'sword@fist_near':fl(d.aim),arm_far:fl(d.armF)},keys:keys,sc:sc,hide:rg((d.hide||[]).map(function(h){return [h[0],h[1],1];})),
    reachN:tr(d.reachN||[[d.F0,0]]),reachF:tr(d.reachF||[[d.F0,0]]),lunge:tr(d.lunge),hop:tr(d.hop||[[d.F0,0]]),turn:tr(d.turn),over:rg(d.over),holds:rg(d.holds),beats:d.beats}; }
// ===== Sword skills 1-4 r1 (Motion, 1 Dec 2026; DeaRz 14:28 UTC "ออกแบบสกิลดาบหน่อย สกิล1-4 เน้น กระโดดกระแทก บัฟป้องกัน สตั้น พุ่ง") =====
// Frames are 30 ms. Every skill starts at frame 0 in READY (sword guard, blade up-forward) and is back in READY at 'cut'.
// World angles: 0 up, 90 back, 180 down, 270 forward. torso NEGATIVE = lean forward. lunge: rig units, negative = forward (x 0.55 x 0.27 = game px). hop: rig units up.
var D={
 1:{name:'สกิล 1 พุ่งทะลวง: พุ่งแทงทะลุ 300 px หันกลับพุ่งฟันย้อน แล้วปล่อยคลื่นดาบยักษ์',F0:0,F1:30,cut:23,hits:[3,4,5,6,7,10,11,12,13,18,19,21],
  fx:{3:['rad',0,120,270],4:['rad',0,120,270],5:['rad',0,120,270],6:['rad',0,120,270],7:['rad',0,120,270],10:['rad',0,0,460],11:['rad',0,0,460],12:['rad',0,0,460],13:['rad',0,0,460],18:['rad',0,200,480],19:['wave',0],21:['wave',0]},
  vfx:[[2,'dashTrail',{len:786}],[10,'dashTrail',{len:629,rev:1}],[18,'kickArc',{dx:200,h:160,s:2.2}],[19,'megaCrescent'],[21,'megaCrescent']],
  armN:[[0,240],[2,150],[3,275],[7,275],[9,200],[10,300],[12,270],[14,230],[16,20],[17,30],[18,250],[20,250],[23,240],[30,215]],
  aim:[[0,320],[2,300],[3,270],[7,270],[9,60],[10,340],[12,280],[14,210],[16,60],[17,50],[18,235],[20,235],[23,320],[30,200]],
  armF:[[0,200],[2,230],[3,120],[7,120],[9,160],[14,130],[16,340],[17,345],[18,235],[20,235],[23,200],[30,185]],
  torso:[[0,-8],[2,-20],[3,-34],[7,-30],[9,-10],[10,-30],[14,-26],[16,8],[18,-34],[20,-30],[23,-8],[30,0]],
  stance:[[0,30,-30],[3,64,-62],[7,60,-60],[9,30,-30],[10,62,-60],[14,58,-56],[16,30,-36],[18,64,-60],[23,30,-30],[30,0,0]],
  lunge:[[0,0],[2,0],{lin:[2,7,0,-2000]},[9,-2000],{lin:[10,14,-2000,-400]},[30,-400]], turn:[[0,0],[8,0],[9,180],[14,180],[15,360],[30,360]], holds:[], over:[],
  beats:[[0,2,'ย่อตัว ดึงดาบไปข้างหลัง'],[2,8,'พุ่งแทงทะลุ 300 px ดาเมจเฟรม 3 4 5 6 7'],[8,15,'หันกลับ พุ่งฟันย้อน 240 px ดาเมจเฟรม 10 11 12 13'],[15,20,'หันหน้า เงื้อดาบสองมือ ฟาดดาบ ดาเมจเฟรม 18 ปล่อยคลื่นดาบยักษ์ 2 ลูกเฟรม 19 21 ดาเมจขึ้นเมื่อคลื่นถึงตัว'],[20,23,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[23,30,'กลับท่ายืน']]},
 2:{name:'สกิล 2 ทุบฟ้าถล่ม: กระโดดสูงหมุนฟัน 2 รอบกลางอากาศ ทุบพื้น แล้วดาบยักษ์ตกจากฟ้า',F0:0,F1:38,cut:29,hits:[5,6,7,8,9,10,11,13,17,20,23],
  fx:{5:['rad',0,0,480],6:['rad',0,0,480],7:['rad',0,0,480],8:['rad',0,0,480],9:['rad',0,0,480],10:['rad',0,0,480],11:['rad',0,0,480],13:['rad',0,120,700],17:['rad',0,120,920],20:['rad',0,312,620],23:['rad',0,312,1150]},
  vfx:[[2,'leapArc',{len:600,h:420}],[4,'spinRing',{vx:1500,R:440,h:560}],[6,'spinRing',{vx:1500,R:440,h:640}],[8,'spinRing',{vx:1500,R:460,h:680}],[13,'slamBig',{dx:120}],[13,'quake',{dx:120,R:800}],[17,'skySword',{dx:240}]],
  armN:[[0,240],[2,200],[4,270],[11,270],[12,20],[13,245],[22,245],[29,240],[38,215]],
  aim:[[0,320],[2,170],[4,270],[11,270],[12,30],[13,235],[22,235],[29,320],[38,200]],
  armF:[[0,200],[2,160],[4,110],[11,110],[12,340],[13,230],[22,230],[29,200],[38,185]],
  torso:[[0,-8],[2,-24],[4,-6],[11,-6],[12,8],[13,-38],[22,-34],[29,-8],[38,0]],
  stance:[[0,30,-30],[2,48,-48],[5,20,-36],[11,24,-30],[13,66,-62],[22,62,-60],[29,30,-30],[38,0,0]],
  hop:[[0,0],[2,0],[6,700],[10,720],[12,560],[13,0],[38,0]],
  lunge:[[0,0],[2,0],{lin:[2,13,0,-1100]},[38,-1100]], turn:[[0,0],[3,0],{lin:[3,11,0,720]},[38,720]], holds:[[3,11,'chest']], over:[],
  beats:[[0,2,'ย่อตัว'],[2,11,'กระโดดสูงไปข้างหน้า 165 px หมุนฟัน 2 รอบกลางอากาศ ดาเมจเฟรม 5 ถึง 11 ทุกเฟรม'],[11,13,'ยกดาบเหนือหัว ทิ้งตัวลง'],[13,17,'ทุบดาบลงพื้น ดาเมจเฟรม 13 แผ่นดินสะเทือน ดาเมจเฟรม 17'],[17,25,'ดาบยักษ์ตกจากฟ้า ดาเมจเฟรม 20 แรงสะเทือนตาม ดาเมจเฟรม 23'],[25,29,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[29,38,'กลับท่ายืน']]},
 3:{name:'สกิล 3 ปราการเหล็ก: ปักดาบ กางโดมเหล็กเพิ่มป้องกัน ดาบแสงผุดจากพื้น 4 วง แล้วโดมกระแทกออก 4 ระลอก',F0:0,F1:37,cut:29,hits:[6,9,11,13,15,18,20,22,24],
  fx:{6:['rad',0,0,760],9:['rad',0,0,520],11:['rad',0,0,770],13:['rad',0,0,1030],15:['rad',0,0,1290],18:['rad',0,0,1300],20:['rad',0,0,1300],22:['rad',0,0,1300],24:['rad',0,0,1300]},
  vfx:[[5,'steelDome',{dx:0,R:680,rt:[0.03,0.39,0.45,0.51,0.57]}],[8,'bladeRing',{dx:0}]],
  armN:[[0,240],[3,340],[5,235],[24,235],[29,240],[37,215]],
  aim:[[0,320],[3,0],[5,180],[24,180],[29,320],[37,200]],
  armF:[[0,200],[3,330],[5,232],[24,232],[29,200],[37,185]],
  torso:[[0,-8],[3,6],[5,-24],[24,-22],[29,-8],[37,0]],
  stance:[[0,30,-30],[3,20,-20],[5,58,-56],[24,58,-56],[29,30,-30],[37,0,0]],
  lunge:[[0,0],[37,0]], turn:[[0,0],[37,0]], holds:[], over:[],
  beats:[[0,3,'ชูดาบขึ้นฟ้า'],[3,5,'ปักดาบลงพื้น'],[5,8,'โดมเหล็กกางออก เพิ่มป้องกัน คลื่นกระแทก ดาเมจเฟรม 6'],[8,17,'ดาบแสงผุดจากพื้น 4 วง ดาเมจเฟรม 9 11 13 15'],[17,25,'โดมกระแทกออก 4 ระลอก ดาเมจเฟรม 18 20 22 24'],[25,29,'ดึงดาบ กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[29,37,'กลับท่ายืน']]},
 4:{name:'สกิล 4 กระแทกสะท้าน: พุ่งกระแทกสตั้น ฟันรัว 7 ที หมุนฟัน 2 รอบ แล้วฟาดคลื่นสตั้นทั้งแนว',F0:0,F1:38,cut:30,hits:[4,7,8,9,10,11,12,13,16,18,23,24],
  fx:{4:['rad',0,150,260],7:['rad',0,200,440],8:['rad',0,200,440],9:['rad',0,200,440],10:['rad',0,200,440],11:['rad',0,200,440],12:['rad',0,200,440],13:['rad',0,200,440],16:['rad',0,0,500],18:['rad',0,0,500],23:['rad',0,200,480],24:['wave',0]},
  vfx:[[4,'punchHit',{dx:160,h:160,s:1.5}],[4,'stunStars',{dx:230,n:1}],[7,'kickArc',{dx:180,h:150,s:2,rot:0.5}],[8,'kickArc',{dx:190,h:190,s:1.8,rot:-0.2}],[9,'kickArc',{dx:190,h:170,s:2,rot:-0.6}],[10,'kickArc',{dx:200,h:130,s:1.8,rot:0.2}],[11,'kickArc',{dx:200,h:150,s:2.1,rot:0.5}],[12,'kickArc',{dx:210,h:190,s:1.9,rot:-0.2}],[13,'kickArc',{dx:210,h:170,s:2.2,rot:-0.6}],[14,'spinRing',{vx:0,R:460}],[23,'kickArc',{dx:200,h:160,s:2.2}],[24,'megaCrescent'],[26,'stunStars',{dx:380,n:4,gap:400}]],
  armN:[[0,240],[1,180],[3,290],[4,300],[6,330],[7,250],[9,320],[11,250],[13,330],[14,200],[19,200],[21,60],[22,80],[23,265],[26,265],[30,240],[38,215]],
  aim:[[0,320],[1,330],[3,20],[4,30],[6,40],[7,235],[9,345],[11,230],[13,350],[14,270],[19,270],[21,90],[22,100],[23,265],[26,265],[30,320],[38,200]],
  armF:[[0,200],[4,150],[13,170],[14,120],[19,120],[21,80],[22,90],[23,255],[26,255],[30,200],[38,185]],
  torso:[[0,-8],[1,-18],[4,-30],[6,-12],[7,-26],[9,-12],[11,-26],[13,-10],[19,-10],[21,8],[23,-32],[26,-28],[30,-8],[38,0]],
  stance:[[0,30,-30],[4,58,-56],[13,50,-48],[14,26,-26],[19,26,-26],[21,36,-40],[23,66,-60],[26,62,-58],[30,30,-30],[38,0,0]],
  lunge:[[0,0],[1,0],{lin:[1,4,0,-800]},[20,-800],{lin:[20,23,-800,-1100]},[38,-1100]], turn:[[0,0],[14,0],{lin:[14,19,0,360]},[38,360]], holds:[[14,19,'chest']], over:[],
  beats:[[0,1,'ตั้งท่า'],[1,5,'พุ่ง 120 px กระแทกด้ามดาบ สตั้น ดาเมจเฟรม 4'],[5,14,'ฟันรัว 7 ที ดาเมจเฟรม 7 ถึง 13 ทุกเฟรม'],[14,19,'หมุนตัวฟันรอบ ดาเมจเฟรม 16 18'],[19,23,'เงื้อดาบสองมือ ก้าวเข้าฟาด'],[23,27,'ฟาดดาบ ดาเมจเฟรม 23 แล้วคลื่นดาบยักษ์วิ่งไปข้างหน้า สตั้นและดาเมจเมื่อคลื่นถึงตัว (ปล่อยเฟรม 24)'],[27,30,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[30,38,'กลับท่ายืน']]}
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
for(var n in C){ K['swsk2_c'+n]={dur:C[n].dur,hits:C[n].hits,env:C[n].env.chain,world:C[n].world,keys:C[n].keys,sc:C[n].sc}; K['swsk2_s'+n]={dur:S[n].dur,hits:S[n].hits,env:S[n].env.solo,world:S[n].world,keys:S[n].keys,sc:S[n].sc}; }
function inR(rs,q){ for(var i=0;i<rs.length;i++) if(q>=rs[i][0]&&q<rs[i][1]) return rs[i]; return null; }
window.comboPose=function(n,q,mode){ var so=mode==='solo', c=so?S[n]:C[n], id=(so?'swsk2_s':'swsk2_c')+n;
  var p=U.pose(id, q*c.dur, {dur:c.dur});
  p.off=p.off||{}; var rn=key(c.reachN,q), rf=key(c.reachF,q); if(rn) p.off.fist_near=[0,rn]; if(rf) p.off.fist_far=[0,rf]; p.lunge=key(c.lunge,q); p.air=(p.air||0)+key(c.hop,q); p.turn=key(c.turn,q);
  var h=inR(c.holds,q); p.hold=h?h[2]:'chest'; p.over=!!inR(c.over,q); p.swordBack=false; p.q=q; p.hit=n; p.frame=c.F0+q*(c.F1-c.F0);
  p.alpha=1; (c.hide||[]).forEach(function(h){ var fa=(q-h[0])*(c.F1-c.F0), fb=(h[1]-q)*(c.F1-c.F0); if(fa>=0&&fb>=0) p.alpha=Math.max(0,1-Math.min(fa,fb)); }); var w=0.7/(c.F1-c.F0); p.strike=c.hits.some(function(x){return Math.abs(q-x)<w;});
  var b=null; c.beats.forEach(function(x){ if(p.frame>=x[0]&&p.frame<x[1]) b=x[2]; }); p.beat=b||'';
  return p; };
window.comboQ=function(n,t,f,mode){ return Math.min(1,t*f/comboDef(n,mode).dur); };
window.comboTotal=function(n,f,mode){ return comboDef(n,mode).dur/f; };
})();

