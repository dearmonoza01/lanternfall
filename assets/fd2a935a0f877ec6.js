
/* ---- r289d M4FOOT289D (TEST ONLY). DeaRz 1 Dec 07:52 UTC, red loop round the pool under a fall: "เปิดน้ำตกสวยสุด มันมีภาพแปะไว้ตรงนี้".
   Cause: r287c's moving water (waterfx: wobble + caustic light net + bank sparkle line) cut a HARD RECTANGLE hole round every fall (face + foam box,
   M4FIX287C FALLR). Outside the box the water moved and was lighter, inside it was the still painted pool, and the bank sparkle line ran along the
   rectangle border, so the painted foot water read as a pasted picture with a straight lower edge.
   Fix (code only, the Art ground is not touched): after waterfx has baked Map 4, its masks are rebuilt round the 3 falls with a long soft ramp:
   the light net is 0 on the fall face, fades in from 28 px inside the foam box to 120 px outside it (smoothstep, no step), on water pixels only
   (Art's water mask: deep + shallow, same as before; rock / moss / bush never get the effect). The sparkle line along the old rectangle border
   fades out the same way; real bank lines further away are unchanged. The surface wobble (sideways strip shift) keeps r287c's mask, so no rock edge beside the foam is shifted. Bridge holes are unchanged.
   Off: ?m4footsoft=off (= r289c). Debug: window.M4FOOT289D ---- */
(function(){'use strict';
const Q=String(location.search);
const X=window.M4FOOT289D={ver:'r289d',on:!/[?&]m4footsoft=off\b/.test(Q),err:null,done:false,cfg:{inF:28,outF:120,edgeIn:40,edgeOut:150},stats:{}};
if(!X.on)return;
const C=window.M4FIX287C,F7=window.M4FIX287B,G4=window.M4G287;
if(!C||!C.on||!C.water||!F7||!F7.FALLS||!G4){X.on=false;X.err='no r287c water';return}
const W=2000,H=4827,POOLY=3880;
const RECTS=F7.FALLS.map(f=>({x0:f.fall[0]-6,y0:f.fall[1],x1:f.fall[2]+6,y1:f.foam[3],face:f.fall[3]}));
X.rects=RECTS;
const ss=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
/* signed distance to the nearest fall box (outside > 0, inside < 0); null = on a fall face (always 0) */
function sd(x,y){let best=1e9;for(const r of RECTS){const dx=Math.max(r.x0-x,0,x-r.x1),dy=Math.max(r.y0-y,0,y-r.y1);let d;
    if(dx>0||dy>0)d=Math.hypot(dx,dy);else{if(y<r.face+4)return null;d=-Math.min(x-r.x0,r.x1-x,y-r.y0,r.y1-y)}
    if(d<best)best=d}return best}
const inRect=(x,y)=>RECTS.some(r=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1);
function canvasFrom(mw,mh,alpha){const c=document.createElement('canvas');c.width=mw;c.height=mh;const g=c.getContext('2d'),im=g.createImageData(mw,mh),d=im.data;
  for(let j=0;j<mw*mh;j++){const a=alpha[j];if(!a)continue;const k=j*4;d[k]=d[k+1]=d[k+2]=255;d[k+3]=a}g.putImageData(im,0,0);return c}
function rebuild(){try{
  const M=C.wf;if(!M||M.state!=='ready'||!M.m4flow)return false;      /* wait for the bake and r287c's flow split */
  const wm=G4.waterMask;if(!wm)return false;
  const mw=M.mw,mh=M.mh,RS=mw/W,n=mw*mh,cf=X.cfg,py=Math.floor(POOLY*RS);
  const emD=M.em.getContext('2d').getImageData(0,0,mw,mh).data;
  const A=new Uint8Array(n),E=new Uint8Array(n);let ramp=0,edgeCut=0;
  for(let j=0;j<n;j++){const x=((j%mw)+.5)/RS,y=(((j/mw)|0)+.5)/RS;
    const wx=Math.min(W-1,x|0),wy=Math.min(H-1,y|0),water=wm[wy*W+wx]>100;
    const d=sd(x,y);
    /* moving-water alpha */
    let a=0;if(M.water[j])a=255;                                       /* r287c mask: water outside every hole */
    if(d!==null&&d<cf.outF&&water&&(M.water[j]||inRect(x,y))){a=Math.round(255*ss((d+cf.inF)/(cf.inF+cf.outF)));ramp++}
    if(d===null)a=0;
    A[j]=a;
    /* sparkle line: fade out near the falls */
    let e=emD[j*4+3];if(e&&d!==null&&d<cf.edgeOut){const k=ss((d-cf.edgeIn)/(cf.edgeOut-cf.edgeIn));if(k<1)edgeCut++;e=Math.round(e*k)}else if(e&&d===null){e=0;edgeCut++}
    E[j]=e}
  const AC=new Uint8Array(n),AP=new Uint8Array(n);for(let j=0;j<n;j++){if(((j/mw)|0)<py)AC[j]=A[j];else AP[j]=A[j]}
  X.old={wm:M.wm,em:M.em,cm:M.cm,pm:M.pm};
  /* wobble (ground strips shifted +-2.5 px) stays exactly as r287c: letting it into the old box nudged rock edges beside the foam */
  M.em=canvasFrom(mw,mh,E);if(M.cm)M.cm=canvasFrom(mw,mh,AC);if(M.pm)M.pm=canvasFrom(mw,mh,AP);
  X.stats={mw,mh,ramp,edgeCut};X.done=true;return true}catch(e){X.err='rebuild: '+((e&&e.message)||e);try{console.error('[M4FOOT289D]',e)}catch(_){}return true}}
{let k=0;const iv=setInterval(()=>{if(rebuild()||++k>4000)clearInterval(iv)},300)}
X.mask=()=>X.done?{wm:C.wf.wm,em:C.wf.em}:null;
})();

