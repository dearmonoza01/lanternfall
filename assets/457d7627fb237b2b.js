
/* hairfill322 (cloud Code, 5 Dec 2026). DeaRz 5 Dec 03:35-03:36 UTC (phone pictures, creator page, girl styles 1/2/4):
   a thin skin crescent / outline shows at the back of the head between the front hair and the back hair.
   Not new: same in v3l19g, v3l21d, v3l21g (the cut 3/4 front-hair art does not cover the back of the bald 3/4 head, and parts of it are see-through).
   Fix (no art file changed): for each hairstyle + hair colour a copy of the head picture is made once where the back of the skull
   (above the ear) is painted with that hair's own pixels (the front hair pushed back a few px, clipped to the head shape), and the
   puppet draws that head instead. The front hair is still drawn on top, so the face, bangs and ear look the same.
   Works everywhere the puppet is drawn (creator, dressing room, character select, the hero in game). Off: ?hairfill=off. */
(function(){
var Q=location.search; if(/[?&]hairfill=off\b/.test(Q)) return;
var M=window.HAIRFILL322={ver:'hairfill322-r1',made:0,err:null,keys:{}};
var CFG=M.cfg={shifts:[[3,0],[6,0],[9,0],[12,0],[4,-3],[8,-3],[12,-3],[6,3],[10,3]],earTop:{default:0.5}, backX:0.64, skip:{'default':1}, heads:{girl_head3q:1}};  /* girls only: boys' short styles show the nape / ear on purpose */
/* the hair's own body colour: median of opaque, not-dark, not-white pixels, a little darker (shade at the back of the head) */
function tone(R){ try{ var c=document.createElement('canvas'),W=Math.min(160,R.width),Hh=Math.round(R.height*W/R.width); c.width=W; c.height=Hh; var g=c.getContext('2d'); g.drawImage(R,0,0,W,Hh);
    var d=g.getImageData(0,0,W,Hh).data, a=[]; for(var i=0;i<d.length;i+=4){ if(d[i+3]<250) continue; var mx=Math.max(d[i],d[i+1],d[i+2]), mn=Math.min(d[i],d[i+1],d[i+2]); if(mx<70||mn>235) continue; a.push([mx+mn,d[i],d[i+1],d[i+2]]); }
    if(!a.length) return 'rgba(0,0,0,0)'; a.sort(function(p,q){ return p[0]-q[0]; }); var m=a[Math.floor(a.length*0.45)], k=0.9;
    return 'rgb('+Math.round(m[1]*k)+','+Math.round(m[2]*k)+','+Math.round(m[3]*k)+')'; }catch(e){ M.err='tone '+e.message; return 'rgba(0,0,0,0)'; } }
function mk(U){ var hk=U.slots.hair, dk=U.slots.head; if(!hk||!dk||hk==='_none'||/^_/.test(hk)||/@hf322$/.test(dk)) return null;
  if(!CFG.heads[dk]) return null;
  var base=hk.split('@')[0].replace(/^hair3?_/,''); if(CFG.skip[base]) return null;
  var key=dk+'|'+hk+'|'+(U.P.hair.at||[0,0]).join(','); if(M.keys[key]) return M.keys[key];
  var H=U.imgs[dk], R=U.imgs[hk]; if(!H||!R||!H.width||!R.width||(R.complete===false)) return null;
  var at=U.P.hair.at||[0,0], w=H.width, h=H.height, yMax=Math.round(h*(CFG.earTop[base]||CFG.earTop.default));
  var f=document.createElement('canvas'); f.width=w; f.height=h; var x=f.getContext('2d');
  for(var i=0;i<CFG.shifts.length;i++){ var s=CFG.shifts[i]; x.drawImage(R,at[0]+s[0],at[1]+s[1]); }
  x.drawImage(R,at[0],at[1]);
  x.globalCompositeOperation='source-in'; x.fillStyle=tone(R); x.fillRect(0,0,w,h);   /* one flat hair tone (no copied outlines / shine) */
  x.globalCompositeOperation='destination-in'; x.drawImage(H,0,0);           /* only inside the head shape */
  x.globalCompositeOperation='destination-out'; x.fillRect(0,yMax,w,h-yMax);   /* never below the ear top (ear, cheek, chin) */
  var bx=Math.round(w*CFG.backX), gr=x.createLinearGradient(bx-18,0,bx+6,0); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=gr; x.fillRect(0,0,bx+6,h);                       /* only the back of the skull (soft edge), never the forehead / eyebrows */
  var c=document.createElement('canvas'); c.width=w; c.height=h; var y=c.getContext('2d'); y.drawImage(H,0,0); y.drawImage(f,0,0);
  var nk=dk+'@'+M.made+'@hf322'; U.imgs[nk]=c; M.keys[key]=nk; M.made++; return nk; }
function install(){ var U=window.PUPPET; if(!U||!U.draw||!U.slots||!U.imgs||!U.P||!U.P.hair) return false; if(U.draw._hf322) return true;
  var _d=U.draw; var f=function(){ var S=U.slots, old=S.head, nk=null; try{ nk=mk(U); }catch(e){ M.err=String(e&&e.message||e); }
    if(!nk) return _d.apply(this,arguments); S.head=nk; try{ return _d.apply(this,arguments); } finally{ S.head=old; } };
  f._hf322=1; U.draw=f; return true; }
if(!install()){ var n=0, iv=setInterval(function(){ if(install()||++n>400) clearInterval(iv); },150); }
})();

