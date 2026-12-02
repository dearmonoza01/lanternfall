
/* ---- r270 CHAINBOOK270 (TEST ONLY, ?chainbook=off = r269b behaviour). DeaRz 27 Nov 2026 08:26 UTC: "เน€เธเธฅเธตเนเธขเธเนเธเนเธ—เธตเนเธญเธญเธเธกเธฒเธเธฒเธเธ•เธฑเธง เนเธซเนเธญเธญเธเธกเธฒเธเธฒเธเธซเธเธฑเธเธชเธทเธญเธซเธเนเธญเธข"
   + 08:26:55 UTC: "เน€เธเธดเนเธกเธงเธเน€เธงเธ—เน€เธฅเนเธเนเธฃเธญเธเนเธซเธเธฑเธเธชเธทเธญเนเธฅเธฐเธกเธตเนเธเนเธญเธญเธเธกเธฒเธ•เธฃเธเธเธฅเธฒเธ".
   Before: the soul-capture chain started at a point beside the hero's body (heroHand = 18 px in front, 22 px up).
   Now: (1) the chain's hero-side end (bookHand) = the centre of the open soul book that SOULBOOK245 draws beside the hero (left or right of the hero by facing, gentle bob) - recomputed every
   frame from the same formula the book uses, so the chain end stays on the book while the hero moves / animates (the aim line + fireball still start in front of the hero, so straight up / down throws still hit); the prize flies back to the book;
   (2) a small magic circle (code VFX, flat, facing the viewer) centred on the book while the chain is out: radius 36 px (72 px across = about 1.6 x the drawn
   book width 45 px); rune ring = the approved warp rune atlas (WARP_RUNES, 8 glyphs, tinted), dashed inner ring, soft violet glow; scale + fade in when the
   chain starts, slow rotation, flickers while the chain strains, glows blue and pulses on success, shrinks + fades out when the chain breaks or the capture ends;
   (3) draw order: book -> circle -> chain, so the chain visibly comes out of the circle's centre (the chain is drawn by the helper module's own drawCapture,
   unchanged: curved, grows from both ends, breaks on fail, blue on success). Debug: window.CHAINBOOK270 ---- */
(function(){'use strict';
const X=window.CHAINBOOK270={on:!/[?&]chainbook=off\b/.test(String(location.search)),ver:'r270',R:36,err:null,n:{circle:0,cap:0},st:null};
if(!X.on)return;
const ERR=(w,e)=>{X.err=w+': '+((e&&e.message)||e);try{console.error('[CHAINBOOK270]',w,e)}catch(_){}};
const HPf=()=>window.__HELPER,SB=()=>window.SOULBOOK245;
X.pt=function(){try{const B=SB();if(B&&B.on&&typeof B.bookPt==='function'){const q=B.bookPt();if(q&&isFinite(q.x)&&isFinite(q.y))return {x:q.x,y:q.y}}}catch(_){}return null};
/* rune atlas (12 glyphs x 64 px in one row) */
const runes=new Image();try{if(typeof WARP_RUNES!=='undefined')runes.src=WARP_RUNES}catch(_){}
const okIm=i=>!!(i&&i.complete&&i.naturalWidth);
const tint={};function rune(i,col){const k=i+'|'+col;if(tint[k])return tint[k];if(!okIm(runes))return null;const o=document.createElement('canvas');o.width=o.height=64;const x=o.getContext('2d');
 x.drawImage(runes,i*64,0,64,64,0,0,64,64);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,64,64);return tint[k]=o}
const now=()=>performance.now()/1000;
let vis=0,last=0,t0=0,lastSt=null,okT=-1,brk=0;
const VIOLET=[140,120,255],BLUE=[110,205,255],rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+Math.max(0,Math.min(1,a)).toFixed(3)+')';
function drawCircle(c,x,y,t){const HP=HPf();let st=null;try{st=HP&&HP.chSt?HP.chSt():null}catch(_){}
 const dt=Math.min(.1,Math.max(0,t-last||0));last=t;
 const active=st==='chain'||st==='strain'||st==='lock'||st==='pull';
 if(active&&!(lastSt==='chain'||lastSt==='strain'||lastSt==='lock'||lastSt==='pull')){t0=t;okT=-1;brk=0}
 if((st==='lock'||st==='pull')&&okT<0)okT=t;
 if(st==='break'&&lastSt!=='break')brk=t;
 lastSt=st;X.st=st;
 vis+=((active?1:0)-vis)*Math.min(1,dt*(active?12:st==='break'?7:9));if(vis<.02)return;
 const ap=Math.min(1,(t-t0)/.28),ein=1-Math.pow(1-ap,3);   // scale-in 0.28 s
 const ok=okT>=0,okp=ok?Math.min(1,(t-okT)/.35):0,pulse=ok?(.75+.25*Math.sin((t-okT)*9)):1;
 const strain=st==='strain'?(Math.sin(t*50)>0?.55:1):1;
 const shrink=st==='break'?Math.max(0,1-(t-brk)/.45):1;
 const R=X.R*(.55+.45*ein)*(1+(ok?.08*Math.sin((t-okT)*9):0))*(.6+.4*shrink),col=ok?BLUE:VIOLET,cs=ok?'#cfeaff':'#d4ccff';
 const A=vis*strain;
 c.save();c.translate(x,y);
 /* soft disc glow */
 c.save();c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(0,0,R*.55,0,0,R*1.22);gr.addColorStop(0,rgba(col,0));gr.addColorStop(.55,rgba(col,.32*A*pulse));gr.addColorStop(1,rgba(col,0));c.fillStyle=gr;c.beginPath();c.arc(0,0,R*1.22,0,6.2832);c.fill();   /* glow only on the ring band: the inside stays clear (hero face / book visible) */c.restore();
 /* rings */
 c.save();c.globalCompositeOperation='lighter';c.shadowColor=rgba(col,1);c.shadowBlur=10;
 c.strokeStyle=rgba(col,.95*A);c.lineWidth=2.8;c.beginPath();c.arc(0,0,R,0,6.2832);c.stroke();
 c.strokeStyle=rgba([235,228,255],.8*A);c.lineWidth=1.2;c.beginPath();c.arc(0,0,R-3.5,0,6.2832);c.stroke();
 c.setLineDash([7,5]);c.lineDashOffset=-t*18;c.strokeStyle=rgba(col,.85*A);c.lineWidth=1.6;c.beginPath();c.arc(0,0,R*.42,0,6.2832);c.stroke();c.setLineDash([]);
 c.restore();
 /* rune ring (approved warp runes), slow turn */
 const N=8,rot=t*.55,rr=R*.71,sz=R*.36;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,A*1.1);c.shadowColor=rgba(col,1);c.shadowBlur=6;
 for(let i=0;i<N;i++){const im=rune((i*5)%12,cs);if(!im)break;const a=rot+i/N*6.2832;c.save();c.translate(Math.cos(a)*rr,Math.sin(a)*rr);c.rotate(a+Math.PI/2);c.drawImage(im,-sz/2,-sz/2,sz,sz);c.restore()}
 c.restore();
 /* bright centre: where the chain comes out */
 c.save();c.globalCompositeOperation='lighter';const cg=c.createRadialGradient(0,0,0,0,0,9);cg.addColorStop(0,rgba([255,255,255],.95*A));cg.addColorStop(1,rgba(col,0));c.fillStyle=cg;c.beginPath();c.arc(0,0,9,0,6.2832);c.fill();c.restore();
 c.restore();X.n.circle++}
function hook(){try{if(typeof drawEditorOverlay!=='function')return false;const _o=drawEditorOverlay;drawEditorOverlay=function(){const r=_o.apply(this,arguments);
  const HP=HPf();
  try{const q=X.pt();if(q)drawCircle(ctx,q.x,q.y,now())}catch(e){ERR('circle',e)}
  try{if(HP&&HP.on&&typeof HP.drawCap270==='function'){HP.drawCap270(ctx);X.n.cap++}}catch(e){ERR('cap',e)}
  return r};return true}catch(e){ERR('hook',e);return false}}
if(!hook())X.err='drawEditorOverlay missing';
X.ready=true;
})();

