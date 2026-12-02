
// Twin dagger skills 1-4 redesign (Motion r1, 1 Dec 2026). Frames of 30 ms.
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
    world:{arm_near:fl(d.armN),'sword@fist_near':fl(d.aim),arm_far:fl(d.armF),'offhand@fist_far':fl(d.aimF)},keys:keys,sc:sc,hide:rg((d.hide||[]).map(function(h){return [h[0],h[1],1];})),
    reachN:tr(d.reachN||[[d.F0,0]]),reachF:tr(d.reachF||[[d.F0,0]]),lunge:tr(d.lunge),hop:tr(d.hop||[[d.F0,0]]),turn:tr(d.turn),over:rg(d.over),holds:rg(d.holds),beats:d.beats}; }
// ===== Twin dagger skills 1-4 redesign r1 (Motion, 1 Dec 2026; DeaRz 13:48 UTC "ออกแบบสกิลมีดสั้น1-4 ใหม่ ให้เน้นคอมโบ ลอบเร้น ว่องไว") =====
// Frames are 30 ms. Every skill starts at frame 0 in READY (low crouch, near blade forward, far blade reverse grip) and is back in READY at 'cut'.
// World angles: 0 up, 90 back, 180 down, 270 forward. torso NEGATIVE = lean forward. lunge: rig units, negative = forward (x 0.55 x 0.27 = game px). hop: rig units up.
// hide:[[a,b]] = hero invisible between frames a and b (stealth). flip:[[f,deg]] = whole-body somersault added on top of the pose (positive = backward).
var D={
 1:{name:'สกิล 1 เงาสังหาร: หายตัว พุ่งทะลุ 300 px เงาตามฟันซ้ำ 3 ที ปิดด้วยรอยฟันระเบิด',F0:0,F1:30,cut:22,hits:[5,6,7,10,12,14,17],
  fx:{5:['rad',0,0,610],6:['rad',0,0,610],7:['rad',0,0,610],10:['rad',0,-820,680],12:['rad',0,-560,680],14:['rad',0,-300,680],17:['rad',0,-560,1130]}, hide:[[2.5,8]],
  vfx:[[2,'smokePuff',{dx:0,h:150,s:1}],[3,'shadowDash',{len:815,dt:0.15}],[8,'smokePuff',{dx:0,h:150,s:0.8}],[10,'shadowCut',{dx:-820,rot:-0.7}],[12,'shadowCut',{dx:-560,rot:0.6}],[14,'shadowCut',{dx:-300,rot:-0.5}],[17,'xBurst',{dx:-560,w:820}]],
  armN:[[0,250],[2,150],[8,300],[14,265],[16,200],[17,200],[22,250],[30,215]],
  aim:[[0,300],[2,120],[8,320],[14,285],[16,170],[17,160],[22,300],[30,200]],
  armF:[[0,215],[2,140],[8,120],[14,130],[16,150],[17,255],[19,255],[22,215],[30,185]],
  aimF:[[0,140],[2,110],[8,100],[14,110],[16,150],[17,300],[19,300],[22,140],[30,180]],
  torso:[[0,-14],[2,-26],[8,-32],[14,-18],[17,-10],[22,-14],[30,0]],
  stance:[[0,34,-34],[2,48,-48],[8,62,-62],[14,44,-44],[17,30,-30],[22,34,-34],[30,0,0]],
  lunge:[[0,0],[3,0],{lin:[3,8,0,-2000]},[30,-2000]], turn:[[0,0],[30,0]], holds:[], over:[],
  beats:[[0,3,'ย่อตัว หายเข้าควัน'],[3,8,'หายตัว พุ่งทะลุ 300 px ฟัน 3 ที ดาเมจเฟรม 5 6 7'],[8,15,'โผล่ปลายทาง ค้างท่า เงาตามมาฟันซ้ำ ดาเมจเฟรม 10 12 14'],[15,19,'สะบัดมีด รอยฟันระเบิดพร้อมกัน ดาเมจเฟรม 17'],[19,22,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[22,30,'กลับท่ายืน']]},
 2:{name:'สกิล 2 ใบมีดพิษ: วาร์ปฟัน 3 จุด (หน้า หลัง กลางอากาศ) แล้วตีลังกาถอยซัดกริชพิษ 5 เล่ม',F0:0,F1:30,cut:22,hits:[4,5,7,8,10,11,17,18],
  fx:{4:['rad',0,150,680],5:['rad',0,150,680],7:['rad',0,-150,680],8:['rad',0,-150,680],10:['rad',0,70,810],11:['rad',0,70,810],17:['box',0,120,2540],18:['box',0,120,2540]}, hide:[[2,3.5],[5,7],[8,10]],
  vfx:[[2,'smokePuff',{dx:0,h:150,s:0.6}],[3.2,'blinkLine',{from:-495}],[4,'xSlash',{dx:150,h:150,s:1}],[5.3,'smokePuff',{dx:0,h:150,s:0.6}],[6.7,'blinkLine',{from:-880}],[7,'xSlash',{dx:-150,h:150,s:1,flip:1}],[8.3,'smokePuff',{dx:0,h:150,s:0.6}],[9.7,'blinkLine',{from:495,h:300}],[10,'xSlash',{dx:70,h:150,s:1.35}],[15.5,'venomFan',{h:400,fl:0.045}]],
  flip:[[0,0],[12,0],[18,360],[30,360]],
  armN:[[0,250],[2.5,150],[4,300],[5,240],[6.5,150],[7,300],[8,240],[9.5,20],[10,200],[11,200],[12,230],[15,280],[16,250],[18,250],[22,250],[30,215]],
  aim:[[0,300],[2.5,120],[4,330],[5,220],[6.5,120],[7,330],[8,220],[9.5,30],[10,190],[11,180],[12,280],[15,250],[18,300],[22,300],[30,200]],
  armF:[[0,215],[2.5,140],[4,200],[5,290],[6.5,140],[7,200],[8,290],[9.5,340],[10,170],[11,170],[12,200],[14,120],[15,265],[18,215],[22,215],[30,185]],
  aimF:[[0,140],[2.5,110],[4,160],[5,320],[6.5,110],[7,160],[8,320],[9.5,330],[10,180],[11,180],[12,150],[14,100],[15,250],[18,140],[22,140],[30,180]],
  torso:[[0,-14],[2.5,-24],[4,-28],[5,-20],[6.5,-24],[7,-28],[8,-20],[9.5,-6],[10.5,-34],[12,-20],[15,0],[18,-22],[22,-14],[30,0]],
  stance:[[0,34,-34],[4,56,-56],[8,56,-56],[9.5,10,-24],[11.5,60,-58],[12,46,-46],[15,20,-10],[18,54,-54],[22,34,-34],[30,0,0]],
  hop:[[0,0],[8.5,0],[9,300],[10,300],[11.5,0],[12,0],[15,320],[18,0],[30,0]],
  lunge:[[0,0],[2.5,0],[3,-900],[5.5,-900],[6,-2500],[8.5,-2500],[9,-1600],[12,-1600],{lin:[12,18,-1600,-500]},[30,-500]],
  turn:[[0,0],[5.5,0],[6,180],[8.5,180],[9,0],[30,0]], holds:[], over:[],
  beats:[[0,2.5,'ย่อตัว หายเข้าควัน'],[2.5,5.5,'วาร์ปโผล่หน้าเป้า ฟันไขว้ ดาเมจเฟรม 4 5'],[5.5,8.5,'วาร์ปไปโผล่หลังเป้า หันกลับมาฟัน ดาเมจเฟรม 7 8'],[8.5,12,'วาร์ปขึ้นกลางอากาศ ฟันกดลง ดาเมจเฟรม 10 11'],[12,18,'ตีลังกาถอยหลัง ซัดกริชพิษ 5 เล่มกลางอากาศ ดาเมจเฟรม 17 18'],[18,22,'ลงพื้น กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[22,30,'กลับท่ายืน']]},
 3:{name:'สกิล 3 พายุกริช: หายตัว เงา 8 ตัวพุ่งฟันทะลุทีละตัว แล้วโผล่จากฟ้าปักลง',F0:0,F1:38,cut:30,hits:[5,7,9,11,13,15,17,19,25],
  fx:{5:['rad',0,0,1050],7:['rad',0,0,1050],9:['rad',0,0,1050],11:['rad',0,0,1050],13:['rad',0,0,1050],15:['rad',0,0,1050],17:['rad',0,0,1050],19:['rad',0,0,1050],25:['rad',0,0,1130]}, hide:[[2.5,21]],
  vfx:[[2,'smokePuff',{dx:0,h:150,s:1}],[4,'stormShadows',{dx:0,n:8,gap:0.06}],[21,'smokePuff',{dx:0,h:480,s:0.7}],[22,'plunge',{h:360}],[25,'plungeHit',{dx:0}]],
  armN:[[0,250],[2,300],[4,190],[21,190],[25,200],[27,200],[30,250],[38,215]],
  aim:[[0,300],[2,60],[4,180],[21,180],[25,180],[27,180],[30,300],[38,200]],
  armF:[[0,215],[2,290],[4,170],[21,170],[25,165],[27,165],[30,215],[38,185]],
  aimF:[[0,140],[2,50],[4,180],[21,180],[25,180],[27,180],[30,140],[38,180]],
  torso:[[0,-14],[2,-22],[4,-8],[21,-8],[25,-36],[27,-34],[30,-14],[38,0]],
  stance:[[0,34,-34],[2,40,-40],[4,8,-26],[21,8,-26],[25,62,-60],[27,62,-60],[30,34,-34],[38,0,0]],
  hop:[[0,0],[3,0],[4,640],[21,640],[25,0],[38,0]],
  lunge:[[0,0],[3,0],[4,-1300],[38,-1300]], turn:[[0,0],[38,0]], holds:[], over:[],
  beats:[[0,3,'ไขว้มีด หายเข้าควัน'],[3,21,'หายตัว เงา 8 ตัวพุ่งฟันทะลุเป้าทีละตัว ดาเมจเฟรม 5 7 9 11 13 15 17 19'],[21,25,'โผล่เหนือเป้า ทิ้งตัวปักลง'],[25,27,'ปักลงพื้น ดาเมจเฟรม 25'],[27,30,'กลับท่าพร้อม (กดสกิลถัดไปต่อได้)'],[30,38,'กลับท่ายืน']]},
 4:{name:'สกิล 4 ระเบิดควันพิษ: ปาระเบิดควันไปข้างหน้า หายเข้าไปในควัน ฟันรัว 6 ที หมุนทะยานออกกลางควัน',F0:0,F1:38,cut:30,hits:[4,8,10,12,14,16,18,22],
  fx:{4:['rad',0,700,1300],8:['rad',0,0,1300],10:['rad',0,0,1300],12:['rad',0,0,1300],14:['rad',0,0,1300],16:['rad',0,0,1300],18:['rad',0,0,1300],22:['rad',0,0,840]}, hide:[[5,20]],
  vfx:[[3,'smokeCloud',{dx:700,cuts:[0.15,0.21,0.27,0.33,0.39,0.45]}],[20,'riseSlash'],[22,'spinRing',{vx:0,R:300,h:230}]],
  armN:[[0,250],[2,20],[3,205],[5,205],[20,260],[26,260],[27,250],[30,250],[38,215]],
  aim:[[0,300],[2,30],[3,190],[5,190],[20,270],[26,270],[27,300],[30,300],[38,200]],
  armF:[[0,215],[2,200],[5,200],[20,100],[26,100],[27,215],[30,215],[38,185]],
  aimF:[[0,140],[2,150],[5,150],[20,90],[26,90],[27,140],[30,140],[38,180]],
  torso:[[0,-14],[2,6],[3,-28],[5,-26],[20,-6],[26,-6],[27,-22],[30,-14],[38,0]],
  stance:[[0,34,-34],[2,20,-30],[3,50,-50],[5,50,-50],[20,14,-22],[26,14,-22],[27,56,-56],[30,34,-34],[38,0,0]],
  hop:[[0,0],[20,0],[23,340],[25,300],[27,0],[38,0]],
  lunge:[[0,0],[5,0],[6,-1270],[38,-1270]], turn:[[0,0],[20,0],{lin:[20,26,0,360]},[38,360]], holds:[[20,26,'chest']], over:[],
  beats:[[0,3,'ชูระเบิดควัน ปาลงพื้น'],[3,5,'ควันพิษระเบิด ดาเมจเฟรม 4'],[5,20,'หายในควัน ฟันรัวจากในควัน ดาเมจเฟรม 8 10 12 14 16 18'],[20,27,'หมุนตัวทะยานออกจากควัน ดาเมจเฟรม 22'],[27,30,'ลงพื้น กลับท่าพร้อม'],[30,38,'กลับท่ายืน']]}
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
for(var n in C){ K['dgsk2_c'+n]={dur:C[n].dur,hits:C[n].hits,env:C[n].env.chain,world:C[n].world,keys:C[n].keys,sc:C[n].sc}; K['dgsk2_s'+n]={dur:S[n].dur,hits:S[n].hits,env:S[n].env.solo,world:S[n].world,keys:S[n].keys,sc:S[n].sc}; }
function inR(rs,q){ for(var i=0;i<rs.length;i++) if(q>=rs[i][0]&&q<rs[i][1]) return rs[i]; return null; }
window.comboPose=function(n,q,mode){ var so=mode==='solo', c=so?S[n]:C[n], id=(so?'dgsk2_s':'dgsk2_c')+n;
  var p=U.pose(id, q*c.dur, {dur:c.dur});
  p.off=p.off||{}; var rn=key(c.reachN,q), rf=key(c.reachF,q); if(rn) p.off.fist_near=[0,rn]; if(rf) p.off.fist_far=[0,rf]; p.lunge=key(c.lunge,q); p.air=(p.air||0)+key(c.hop,q); p.turn=key(c.turn,q);
  var h=inR(c.holds,q); p.hold=h?h[2]:'chest'; p.over=!!inR(c.over,q); p.swordBack=false; p.q=q; p.hit=n; p.frame=c.F0+q*(c.F1-c.F0);
  p.alpha=1; (c.hide||[]).forEach(function(h){ var fa=(q-h[0])*(c.F1-c.F0), fb=(h[1]-q)*(c.F1-c.F0); if(fa>=0&&fb>=0) p.alpha=Math.max(0,1-Math.min(fa,fb)); }); var w=0.7/(c.F1-c.F0); p.strike=c.hits.some(function(x){return Math.abs(q-x)<w;});
  var b=null; c.beats.forEach(function(x){ if(p.frame>=x[0]&&p.frame<x[1]) b=x[2]; }); p.beat=b||'';
  return p; };
window.comboQ=function(n,t,f,mode){ return Math.min(1,t*f/comboDef(n,mode).dur); };
window.comboTotal=function(n,f,mode){ return comboDef(n,mode).dur/f; };
})();

