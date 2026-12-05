
/* hairfill322 (cloud Code, 5 Dec 2026). DeaRz 5 Dec 03:35-03:36 UTC (phone pictures, creator page, girl styles 1/2/4):
   a thin skin crescent / outline shows at the back of the head between the front hair and the back hair.
   Not new: same in v3l19g, v3l21d, v3l21g (the cut 3/4 front-hair art does not cover the back of the bald 3/4 head, and parts of it are see-through).
   Fix (no art file changed): for each hairstyle + hair colour a copy of the head picture is made once where the back of the skull
   (above the ear) is painted with that hair's own pixels (the front hair pushed back a few px, clipped to the head shape), and the
   puppet draws that head instead. The front hair is still drawn on top, so the face, bangs and ear look the same.
   Works everywhere the puppet is drawn (creator, dressing room, character select, the hero in game). Off: ?hairfill=off.
   r2 (5 Dec 05:40 UTC, DeaRz 05:30 "ยังเป็นอยู่นะ", creator, purple style): r1 skipped every frame where the hair sway
   (hairmesh, PUPPET.SWAY on in REAL) had swapped the hair slot to its moving copy '_hm_hair', so in the creator the fix almost never showed.
   Now the moving copy is used too (the skull part of it never moves), placed with its own align offset; the cached head is remade
   only when the look changes (setHair / setHairColor / setChar / ...), not every frame.
   r3 (5 Dec 06:10 UTC, DeaRz 06:01 "ตัวละครหญิงกดเปลี่ยนสีตาสีไม่เปลี่ยนตาม ต้องเปลี่ยนทรงผม"): faces_h31 swaps the head picture object
   for every face / eye colour / blink frame under the same name 'girl_head3q', and r1/r2 cached by the name only, so the old eyes stayed.
   The cache now follows the picture object itself (new face, eye colour or blink frame = its own cached head), max 80 kept. */
(function(){
var Q=location.search; if(/[?&]hairfill=off\b/.test(Q)) return;
var M=window.HAIRFILL322={ver:'hairfill322-r3',made:0,err:null,keys:{},gen:0,hid:0,order:[]};
var CFG=M.cfg={shifts:[[3,0],[6,0],[9,0],[12,0],[4,-3],[8,-3],[12,-3],[6,3],[10,3]],earTop:{default:0.5}, backX:0.64, skip:{'default':1}, heads:{girl_head3q:1}};  /* girls only: boys' short styles show the nape / ear on purpose */
/* the hair's own body colour: median of opaque, not-dark, not-white pixels, a little darker (shade at the back of the head) */
function tone(R){ try{ var c=document.createElement('canvas'),W=Math.min(160,R.width),Hh=Math.round(R.height*W/R.width); c.width=W; c.height=Hh; var g=c.getContext('2d'); g.drawImage(R,0,0,W,Hh);
    var d=g.getImageData(0,0,W,Hh).data, a=[]; for(var i=0;i<d.length;i+=4){ if(d[i+3]<250) continue; var mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]); if(mx<70||mn>235) continue; a.push([mx+mn,d[i],d[i+1],d[i+2]]); }
    if(!a.length) return 'rgba(0,0,0,0)'; a.sort(function(p,q){ return p[0]-q[0]; }); var m=a[Math.floor(a.length*0.45)], k=0.9;
    return 'rgb('+Math.round(m[1]*k)+','+Math.round(m[2]*k)+','+Math.round(m[3]*k)+')'; }catch(e){ M.err='tone '+e.message; return 'rgba(0,0,0,0)'; } }
var AL=function(k){ var a=(window.PUPPET_ALIGN||{})[k]; return a&&a.length?a:[0,0]; };
function mk(U){ var hk=U.slots.hair, dk=U.slots.head, hm=hk==='_hm_hair'; if(!hk||!dk||hk==='_none'||(/^_/.test(hk)&&!hm)||/@hf322$/.test(dk)) return null;
  if(!CFG.heads[dk]) return null;
  var lk=hm?String(M.look||''):hk; if(hm&&!lk) return null;            /* sway copy: the real hair key comes from the last look */
  var base=lk.split('@')[0].replace(/^hair3?_/,''); if(CFG.skip[base]) return null;
  var R=U.imgs[hk], H=U.imgs[dk]; if(!H||!R||!H.width||!R.width||(R.complete===false)) return null;
  var a0=U.P.hair.at||[0,0], ah=AL(hk), ad=AL(dk), at=[a0[0]+ah[0]-ad[0], a0[1]+ah[1]-ad[1]];
  if(!H._hf322id) H._hf322id=++M.hid;                             /* r3: one id per head picture object (eye colour / face / blink) */
  var key=dk+'#'+H._hf322id+'|'+lk+'|'+(hm?'hm'+R.width+'x'+R.height+'|':'')+at.map(Math.round).join(','); if(M.keys[key]&&U.imgs[M.keys[key]]) return M.keys[key];
  if(M.order.length>=80){ var ok=M.order.shift(); delete U.imgs[M.keys[ok]]; delete M.keys[ok]; }
  var w=H.width, h=H.height, yMax=Math.round(h*(CFG.earTop[base]||CFG.earTop.default));
  var f=document.createElement('canvas'); f.width=w; f.height=h; var x=f.getContext('2d');
  for(var i=0;i<CFG.shifts.length;i++){ var s=CFG.shifts[i]; x.drawImage(R,at[0]+s[0],at[1]+s[1]); }
  x.drawImage(R,at[0],at[1]);
  x.globalCompositeOperation='source-in'; x.fillStyle=tone(hm&&U.imgs[lk]&&U.imgs[lk].width?U.imgs[lk]:R);   /* colour from the real hair picture (the sway copy has soft seams) */ x.fillRect(0,0,w,h);   /* one flat hair tone (no copied outlines / shine) */
  x.globalCompositeOperation='destination-in'; x.drawImage(H,0,0);           /* only inside the head shape */
  x.globalCompositeOperation='destination-out'; x.fillRect(0,yMax,w,h-yMax);   /* never below the ear top (ear, cheek, chin) */
  var bx=Math.round(w*CFG.backX), gr=x.createLinearGradient(bx-18,0,bx+6,0); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=gr; x.fillRect(0,0,bx+6,h);                       /* only the back of the skull (soft edge), never the forehead / eyebrows */
  try{ var hc=document.createElement('canvas'); hc.width=w; hc.height=h; var hx=hc.getContext('2d'); hx.drawImage(H,0,0); var hd=hx.getImageData(0,0,w,h).data, fd=x.getImageData(0,0,w,h);
    for(var p=0;p<hd.length;p+=4){ if(fd.data[p+3]&&hd[p+3]>20){ var L=0.3*hd[p]+0.59*hd[p+1]+0.11*hd[p+2]; if(L<110) fd.data[p+3]=Math.round(fd.data[p+3]*Math.max(0,(L-60)/50)); } }
    x.putImageData(fd,0,0); }catch(e){ M.err='line '+e.message; }      /* r2: keep the head's dark outline at the back of the skull */
  var c=document.createElement('canvas'); c.width=w; c.height=h; var y=c.getContext('2d'); y.drawImage(H,0,0); y.drawImage(f,0,0);
  var nk=dk+'@'+M.made+'@hf322'; U.imgs[nk]=c; M.keys[key]=nk; M.order.push(key); M.made++; return nk; }
function install(){ var U=window.PUPPET; if(!U||!U.draw||!U.slots||!U.imgs||!U.P||!U.P.hair) return false; if(U.draw._hf322) return true;
  var _d=U.draw; var f=function(){ var S=U.slots, old=S.head, nk=null; try{ if(S.hair&&S.hair!=='_hm_hair'&&!/^_/.test(S.hair)) M.look=S.hair; nk=mk(U); }catch(e){ M.err=String(e&&e.message||e); }
    if(!nk) return _d.apply(this,arguments); S.head=nk; try{ return _d.apply(this,arguments); } finally{ S.head=old; } };
  f._hf322=1; U.draw=f;
  function rec(){ var h=U.slots.hair; if(h&&h!=='_none'&&!/^_/.test(h)) M.look=h; }   /* remember the real hair key while it is in the slot */
  rec(); ['setHair','setHairColor','setLook','setChar','setHair3q','set3q','setGender','setRace','setOutfit','applyLayout','pose'].forEach(function(n){ var b=U[n]; if(typeof b!=='function'||b._hf322) return;
    var g=function(){ if(n==='pose') rec(); var r=b.apply(this,arguments); if(n!=='pose') rec(); return r; }; g._hf322=1; U[n]=g; });
  return true; }
if(!install()){ var n=0, iv=setInterval(function(){ if(install()||++n>400) clearInterval(iv); },150); }
})();

