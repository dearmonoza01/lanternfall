
// Fist skills 1-4 combo r1 (Motion, 1 Dec 2026). Frames of 30 ms. World angles: 0 up, 270 forward, 180 down, 90 back. armN/armF = upper arms, faN/faF = forearms.
(function(){
var U=window.PUPPET, K=U.WEAPON_KF, FT=0.03, FAN=162.3, FAF=164.3; // forearm world offsets (rig dirOf of a forearm is 'up' in the part image)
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
  // legs hang from the torso in this rig: keep the stance in WORLD angles by taking the torso lean back out (dense keys)
  var sN=tr(legN), sF=tr(legF), dN=[], dF=[], fN=[], fF=[], NN=Math.round((d.F1-d.F0)*2);
  for(var ii=0;ii<=NN;ii++){ var qq=ii/NN, tt=key(torso,qq), a=key(sN,qq), b=key(sF,qq); dN.push([qq,a-tt]); dF.push([qq,b-tt]); fN.push([qq,-0.85*a]); fF.push([qq,-0.85*b]); }
  var keys={torso:torso,head:head,leg_near:dN,leg_far:dF,foot_near:fN,foot_far:fF};
  if(d.elbowN) keys.forearm_near=tr(d.elbowN); if(d.elbowF) keys.forearm_far=tr(d.elbowF);
  var sc={};
  function rg(a){ return (a||[]).map(function(r){ return [m.Q(r[0]),m.Q(r[1]),r[2]]; }); }
  return {fx:d.fx,name:d.name,F0:d.F0,F1:d.F1,dur:(d.F1-d.F0)*FT,hits:d.hits.map(m.Q),hitF:d.hits,
    env:{solo:tr(d.envSolo),chain:tr(d.envChain)},
    world:{arm_near:tr(d.armN),arm_far:tr(d.armF),forearm_near:tr(d.faN.map(function(k){return [k[0],k[1]+FAN];})),forearm_far:tr(d.faF.map(function(k){return [k[0],k[1]+FAF];}))},keys:keys,sc:sc,
    reachN:tr(d.reachN||[[d.F0,0]]),reachF:tr(d.reachF||[[d.F0,0]]),lunge:tr(d.lunge),hop:tr(d.hop||[[d.F0,0]]),turn:tr(d.turn),over:rg(d.over),holds:rg(d.holds),beats:d.beats}; }
var D={
 1:{nofx:true,vfx:[[3,'fistDash',{len:330,dt:0.12}],[7,'fistFan',{n:14,gap:0.026}],[7,'punchHit',{dx:150,h:165,s:0.7}],[11,'punchHit',{dx:150,h:185,s:0.7}],[15,'punchHit',{dx:150,h:150,s:0.7}],[20,'spinRing',{}],[28,'megaPunch',{}]],
  name:'สกิล 1 หมัดพายุ: พุ่งเข้า รัวหมัดสลับ 6 หมัด หมุนตัวเหวี่ยงหลังมือ ปิดด้วยหมัดตรงระเบิด',F0:0,F1:44,cut:36,hits:[7,9,11,13,15,17,21,28],
  fx:{7:['none'],9:['none'],11:['none'],13:['none'],15:['none'],17:['none'],21:['twirl'],28:['arc']},
  armN:[[0,215],[3,150],[5,150],[7,268],[9,170],[11,268],[13,170],[15,268],[17,170],[18,235],[24,235],[26,130],[28,268],[32,268],[36,215],[44,190]],
  faN:[[0,320],[3,270],[5,270],[7,268],[9,290],[11,268],[13,290],[15,268],[17,290],[18,262],[24,262],[26,250],[28,268],[32,268],[36,320],[44,200]],
  armF:[[0,205],[3,220],[5,230],[7,170],[9,268],[11,170],[13,268],[15,170],[17,268],[18,230],[24,230],[26,250],[28,170],[32,170],[36,205],[44,185]],
  faF:[[0,305],[3,300],[5,300],[7,290],[9,268],[11,290],[13,268],[15,290],[17,268],[18,255],[24,255],[26,290],[28,290],[32,290],[36,305],[44,195]],
  torso:[[0,-6],[3,-14],[5,-18],[7,-12],[17,-12],[18,-4],[24,-4],[26,8],[28,-22],[32,-20],[36,-6],[44,0]],
  stance:[[0,34,-34],[3,50,-50],[5,56,-40],[7,44,-44],[17,44,-44],[18,30,-30],[24,30,-30],[26,40,-36],[28,60,-56],[32,58,-56],[36,34,-34],[44,0,0]],
  lunge:[[0,0],{lin:[3,7,0,-600]},{lin:[7,17,-600,-800]},[24,-820],{lin:[26,28,-820,-1050]},[44,-1050]],
  turn:[[0,0],[18,0],{lin:[18,24,0,360]},[44,360]], holds:[[18,24,'chest']],
  beats:[[0,3,'ย่อตัว ง้างหมัด'],[3,7,'พุ่งเข้าประชิด 90 px'],[7,18,'รัวหมัดตรงสลับซ้ายขวา 6 หมัด ก้าวดันไปข้างหน้า'],[18,24,'หมุนตัว 1 รอบ เหวี่ยงหลังมือ ดาเมจเฟรม 21'],[24,28,'ง้างหมัดสุดแขน แล้วปล่อยหมัดตรงระเบิด ดาเมจเฟรม 28'],[28,32,'ค้างท่าหมัด'],[32,36,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[36,44,'กลับท่ายืน']]},
 2:{nofx:true,vfx:[[5,'fistDash',{len:1100,dt:0.18}],[8,'punchHit',{dx:170,h:165,s:1.3}],[14,'riseSlash'],[16,'punchHit',{dx:110,h:330,s:1.5}]],
  name:'สกิล 2 หมัดทะลวง: ย่อตัว พุ่งหมัดทะลุ 300 px แล้วหมุนตัวเสยหมัดกระโดดขึ้น',F0:0,F1:36,cut:28,hits:[8,16],
  fx:{8:['thrust'],16:['twirl']},
  armN:[[0,215],[4,140],[5,140],[6,268],[11,268],[13,200],[15,300],[17,335],[20,335],[23,240],[28,215],[36,190]],
  faN:[[0,320],[4,250],[5,250],[6,268],[11,268],[13,235],[15,350],[17,372],[20,372],[23,300],[28,320],[36,200]],
  armF:[[0,205],[4,250],[5,250],[6,160],[11,160],[13,190],[15,170],[20,170],[23,200],[28,205],[36,185]],
  faF:[[0,305],[4,290],[5,290],[6,260],[11,260],[13,280],[15,250],[20,250],[23,290],[28,305],[36,195]],
  torso:[[0,-6],[4,-18],[6,-26],[11,-24],[13,-20],[15,4],[17,8],[20,6],[23,-12],[28,-6],[36,0]],
  stance:[[0,34,-34],[4,58,-58],[6,60,-50],[11,58,-52],[13,56,-56],[15,20,-26],[20,14,-20],[23,50,-50],[28,34,-34],[36,0,0]],
  lunge:[[0,0],{lin:[5,11,0,-2000]},{lin:[13,19,-2000,-2150]},[36,-2150]],
  hop:[[0,0],[13,0],[16,300],[19,390],[23,0],[36,0]],
  turn:[[0,0],[13,0],{lin:[13,19,0,360]},[36,360]], holds:[[13,19,'over']],
  beats:[[0,5,'ย่อตัวต่ำ ง้างหมัดไปข้างหลัง'],[5,11,'พุ่งหมัดตรงทะลุไปข้างหน้า 300 px ดาเมจเฟรม 8'],[11,13,'เบรก ย่อตัว'],[13,19,'หมุนตัวเสยหมัดกระโดดขึ้น ดาเมจเฟรม 16'],[19,23,'ลงพื้น'],[23,28,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[28,36,'กลับท่ายืน']]},
 3:{nofx:true,vfx:[[0,'chargeAura',{act:0.08}],[2,'fistDash',{len:550,dt:0.12}],[5,'punchHit',{dx:150,h:125,s:1.2}],[5,'kickArc',{dx:120,h:125,rot:0.25}],[8,'kickArc',{dx:120,h:110,rot:0.3}],[10,'kickArc',{dx:125,h:150,rot:-0.3}],[12,'kickArc',{dx:125,h:195,rot:-0.6,s:1.15}],[12,'punchHit',{dx:150,h:190,s:0.9}],[14,'spinRing',{}],[16,'kickArc',{dx:130,h:135,rot:-0.2,s:1.35}],[16,'punchHit',{dx:160,h:135,s:1.2}],[18,'punchHit',{dx:150,h:170,s:0.9}],[20,'punchHit',{dx:155,h:150,s:0.9}],[23,'megaPunch',{}],[23,'chiFist',{d:1500,s:330}]],
  name:'สกิล 3 หมัดชาร์จ: พุ่งเตะลอย เตะรัว 3 ครั้ง หมุนตัวเตะกวาด หมัดรัว ปิดด้วยหมัดยักษ์พุ่งเป็นแนวยาว',F0:0,F1:41,cut:33,hits:[5,8,10,12,16,18,20,23,24,26],
  fx:{5:['none'],8:['none'],10:['none'],12:['none'],16:['twirl'],18:['none'],20:['none'],23:['none'],24:['arc'],26:['arc']},
  armN:[[0,215],[2,140],[3,215],[16,205],[17,215],[18,170],[20,268],[21,130],[23,268],[29,268],[33,215],[41,190]],
  faN:[[0,320],[2,250],[3,320],[16,305],[17,320],[18,290],[20,268],[21,250],[23,268],[29,268],[33,320],[41,200]],
  armF:[[0,205],[2,230],[3,150],[6,150],[7,205],[13,205],[16,160],[17,205],[18,268],[20,170],[21,250],[23,160],[29,160],[33,205],[41,185]],
  faF:[[0,305],[2,300],[3,235],[6,235],[7,305],[13,305],[16,240],[17,300],[18,268],[20,290],[21,290],[23,270],[29,270],[33,305],[41,195]],
  torso:[[0,-6],[2,-16],[3,18],[6,16],[7,4],[8,16],[9,6],[10,16],[11,6],[12,20],[13,0],[15.5,0],[16,20],[17,2],[18,-12],[20,-12],[21,6],[23,-24],[29,-22],[33,-6],[41,0]],
  stance:[[0,34,-34],[2,50,-50],[3,96,-55],[6,96,-55],[7,36,-36],[8,100,-10],[9,36,-30],[10,-15,100],[11,30,-30],[12,125,-10],[13,30,-30],[15.5,30,-30],[16,100,-8],[17,40,-40],[20,44,-44],[21,44,-44],[23,62,-58],[29,60,-58],[33,34,-34],[41,0,0]],
  hop:[[0,0],[2,0],[4,100],[6,0],[41,0]],
  lunge:[[0,0],{lin:[2,6,0,-1000]},{lin:[7,13,-1000,-1150]},{lin:[13,16,-1150,-1250]},[21,-1250],{lin:[22,23,-1250,-1450]},[41,-1450]],
  turn:[[0,0],[13,0],{lin:[13,15.5,0,360]},[41,360]], holds:[[13,15.5,'chest']],
  beats:[[0,2,'ย่อตัว รวมพลัง (ในเกมกดค้างชาร์จได้ 1 หรือ 2 วินาที)'],[2,7,'พุ่งเตะลอยไปข้างหน้า 150 px ดาเมจเฟรม 5'],[7,13,'เตะรัวสลับขา 3 ครั้ง ต่ำ กลาง สูง ดาเมจเฟรม 8 10 12'],[13,17,'หมุนตัว 1 รอบ เตะกวาด ดาเมจเฟรม 16'],[17,21,'หมัดรัวซ้ายขวา ดาเมจเฟรม 18 และ 20'],[21,23,'ง้างหมัด ก้าวเข้า ปล่อยหมัดตรง ดาเมจเฟรม 23'],[23,29,'หมัดยักษ์พุ่งเป็นแนวยาว ดาเมจเฟรม 24 และ 26'],[29,33,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[33,41,'กลับท่ายืน']]},
 4:{nofx:true,vfx:[[2,'fistDash',{len:330,dt:0.1}],[6,'riseSlash'],[6,'kickArc',{dx:110,h:170,rot:-0.9}],[8,'kickArc',{dx:105,h:270,rot:-0.9}],[10,'kickArc',{dx:100,h:350,rot:-0.9,s:1.1}],[13,'spinRing',{h:420,R:300}],[16,'moonDive',{len:60,h:300}],[18,'quake',{dx:80,R:330}],[20,'punchHit',{dx:110,h:25,s:1.2}],[22,'punchHit',{dx:140,h:25,s:1.2}],[25,'slamBig',{dx:90}],[25,'quake',{dx:90,R:600}],[28,'quake',{dx:90,R:720}]],
  name:'สกิล 4 ทุบพสุธา: พุ่งเข้า เตะรัวลอยขึ้น หมุนเตะกลางอากาศ ฟาดส้นเท้าลง ทุบหมัดรัว 3 ครั้งแผ่นดินแตก',F0:0,F1:43,cut:35,hits:[6,8,10,13,18,20,22,25,28],
  fx:{6:['none'],8:['none'],10:['none'],13:['twirl'],18:['twirl'],20:['none'],22:['none'],25:['spin'],28:['spin']},
  armN:[[0,215],[2,170],[6,150],[16,150],[18,200],[19,5],[20,215],[22,215],[23.5,5],[25,215],[31,215],[35,215],[43,190]],
  faN:[[0,320],[2,260],[6,240],[16,240],[18,280],[19,350],[20,195],[22,195],[23.5,350],[25,195],[31,195],[35,320],[43,200]],
  armF:[[0,205],[2,230],[6,250],[16,250],[18,230],[20,230],[21,355],[22,210],[23.5,355],[25,210],[31,210],[35,205],[43,185]],
  faF:[[0,305],[2,300],[16,300],[18,290],[20,290],[21,345],[22,190],[23.5,345],[25,190],[31,190],[35,305],[43,195]],
  torso:[[0,-6],[2,-20],[5,-18],[6,22],[8,16],[10,20],[11,8],[15,6],[16,14],[18,-18],[19,-6],[20,-26],[21,-10],[22,-26],[23.5,4],[25,-34],[31,-32],[35,-6],[43,0]],
  stance:[[0,34,-34],[2,56,-50],[5,40,-44],[6,135,-20],[7,60,-10],[8,-20,120],[9,20,40],[10,130,-20],[11,20,-20],[15,20,-20],[16,150,-25],[18,24,-40],[19,40,-40],[25,64,-64],[31,62,-62],[35,34,-34],[43,0,0]],
  hop:[[0,0],[6,0],[9,260],[12,460],[14,520],[16,430],[18,0],[43,0]],
  lunge:[[0,0],{lin:[2,5,0,-600]},{lin:[6,18,-600,-1000]},[43,-1000]],
  turn:[[0,0],[11,0],{lin:[11,15,0,360]},[43,360]], holds:[[11,15,'over']],
  beats:[[0,2,'ย่อตัว'],[2,5,'พุ่งต่ำเข้าประชิด 90 px'],[5,11,'เตะรัวสลับขา 3 ครั้งพร้อมลอยขึ้น ดาเมจเฟรม 6 8 10'],[11,16,'หมุนตัวเตะกลางอากาศ ดาเมจเฟรม 13 แล้วยกขาสูง'],[16,18,'ฟาดส้นเท้าลงพื้น ดาเมจเฟรม 18'],[18,23,'ทุบหมัดซ้ายขวาลงพื้น ดาเมจเฟรม 20 และ 22'],[23,25,'ชูสองหมัดทุบพร้อมกัน ดาเมจเฟรม 25 แผ่นดินแตกรอบตัว'],[25,31,'แรงสั่นตามอีกระลอก ดาเมจเฟรม 28'],[31,35,'ลุกกลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[35,43,'กลับท่ายืน']]}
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
for(var n in C){ K['fstsk_c'+n]={dur:C[n].dur,hits:C[n].hits,env:C[n].env.chain,world:C[n].world,keys:C[n].keys,sc:C[n].sc}; K['fstsk_s'+n]={dur:S[n].dur,hits:S[n].hits,env:S[n].env.solo,world:S[n].world,keys:S[n].keys,sc:S[n].sc}; }
function inR(rs,q){ for(var i=0;i<rs.length;i++) if(q>=rs[i][0]&&q<rs[i][1]) return rs[i]; return null; }
window.comboPose=function(n,q,mode){ var so=mode==='solo', c=so?S[n]:C[n], id=(so?'fstsk_s':'fstsk_c')+n;
  var p=U.pose(id, q*c.dur, {dur:c.dur});
  p.off=p.off||{}; var rn=key(c.reachN,q), rf=key(c.reachF,q); if(rn) p.off.fist_near=[0,rn]; if(rf) p.off.fist_far=[0,rf]; p.lunge=key(c.lunge,q); p.air=(p.air||0)+key(c.hop,q); p.turn=key(c.turn,q);
  var h=inR(c.holds,q); p.hold=h?h[2]:'chest'; p.over=!!inR(c.over,q); p.swordBack=false; p.q=q; p.hit=n; p.frame=c.F0+q*(c.F1-c.F0);
  var w=0.7/(c.F1-c.F0); p.strike=c.hits.some(function(x){return Math.abs(q-x)<w;});
  var b=null; c.beats.forEach(function(x){ if(p.frame>=x[0]&&p.frame<x[1]) b=x[2]; }); p.beat=b||'';
  return p; };
window.comboQ=function(n,t,f,mode){ return Math.min(1,t*f/comboDef(n,mode).dur); };
window.comboTotal=function(n,f,mode){ return comboDef(n,mode).dur/f; };
})();

