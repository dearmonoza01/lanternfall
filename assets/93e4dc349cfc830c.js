
/* ---- r316: EDGE BLUR SETTING (?blurset=off = r315 look: fixed ellipse 0.42 x screen width). TEST only.
   DeaRz 3 Dec: on a phone only a small circle round the hero is sharp. The blur/darkening is the "vision" module (#visFog, backdrop-filter, FRAC .42 of the screen WIDTH; objects outside the same circle are not drawn).
   This module replaces #visFog by #visFog2 driven by a level the player sets in the camera/settings panel (slider "ระยะเบลอขอบจอ"), saved per device (localStorage lf_blurset316), applies live:
     0 off (no blur, no darkening)   1 narrow (= the old look)   2 default   3 wide   4 widest
   Default (2): landscape / PC = the old look; portrait phone = ellipse that follows the screen shape (half-width 0.75 x screen width, half-height 0.47 x screen height, clear part = 75 % of that).
   The "draw only inside the circle" culling radius (__VIS.r, a getter now) follows the chosen ellipse so nothing is hidden inside the clear area; "off" culls only what is off screen. ---- */
(function(){'use strict';
const Q=String(location.search||'');if(/[?&]blurset=off\b/.test(Q))return;
const V=window.__VIS;if(!V)return;
const KEY='lf_blurset316',DEF=2;
const S=window.BLURSET316={ver:'blurset-r316',err:null,level:DEF,geo:null,names:['ปิดเบลอ','แคบ (แบบเดิม)','ปกติ (ค่าเริ่มต้น)','กว้าง','กว้างที่สุด']};
try{const v=localStorage.getItem(KEY);if(v!=null&&/^[0-4]$/.test(v))S.level=+v}catch(_){}
const m=/[?&]blurlv=([0-4])\b/.exec(Q);if(m)S.level=+m[1];
S.set=function(n){n=Math.max(0,Math.min(4,n|0));S.level=n;try{localStorage.setItem(KEY,String(n))}catch(_){}sync()};
function rect(){return (window.__PERF&&__PERF.dom)?__PERF.cvRect():cv.getBoundingClientRect()}
function geo(){const c=rect(),k=c.width/W,cw=c.width,ch=c.height,ct=camT(),z=camZ();let rx,ry,L=S.level;
  const portrait=ch>cw*1.05;
  if(L===0)return {c,k,z,off:1,r:Math.hypot(W,H)/z};
  if(L===3){rx=.9*cw;ry=.6*ch}else if(L===4){rx=1.15*cw;ry=.8*ch}
  else if(L===2&&portrait){rx=.75*cw;ry=.47*ch}
  else{rx=.42*cw;ry=rx*ct}
  const r=Math.max(rx/(k*z),ry/(k*z*ct));
  return {c,k,z,rx,ry,r}}
/* culling radius follows the ellipse (the vision module writes V.r every frame: the setter ignores it) */
try{Object.defineProperty(V,'r',{configurable:true,get:()=>{try{if(typeof G!=='undefined'&&G.state==='play'&&P&&W>0){const g=geo();S.geo=g;return g.r}}catch(e){S.err=e.message}return 500},set:()=>{}})}catch(e){S.err='defprop '+e.message}
/* overlay */
const css=document.createElement('style');css.textContent=`#visFog{display:none!important}
#visFog2{position:fixed;inset:0;pointer-events:none;z-index:1;background:rgba(6,10,20,.38);
 -webkit-mask-image:radial-gradient(ellipse var(--vr) var(--vry) at var(--vx) var(--vy),transparent 0,transparent 75%,#000 100%);
 mask-image:radial-gradient(ellipse var(--vr) var(--vry) at var(--vx) var(--vy),transparent 0,transparent 75%,#000 100%)}
#visFog2.blur{-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
body:not(.hv-play) #visFog2{display:none}
#bs316Row{display:block;margin:8px 0 2px}#bs316Row input{width:100%}`;
document.head.appendChild(css);
const fog=document.createElement('div');fog.id='visFog2';if(V.blur)fog.classList.add('blur');document.body.appendChild(fog);
function tick(){try{if(typeof G!=='undefined'&&G.state==='play'&&P&&typeof W!=='undefined'&&W>0&&S.level>0){
    const g=geo(),[sx,sy]=w2s(P.x,P.y),z=g.z,c=g.c,k=g.k;S.geo=g;
    fog.style.display='';fog.style.setProperty('--vx',(c.left+sx*k).toFixed(1)+'px');fog.style.setProperty('--vy',(c.top+(sy-20*z)*k).toFixed(1)+'px');
    fog.style.setProperty('--vr',g.rx.toFixed(1)+'px');fog.style.setProperty('--vry',g.ry.toFixed(1)+'px')}
  else fog.style.display='none'}catch(e){S.err=e.message}
  requestAnimationFrame(tick)}
requestAnimationFrame(tick);
/* slider in the camera / settings panel */
function sync(){try{const r=document.getElementById('bs316R'),v=document.getElementById('bs316V');if(r)r.value=S.level;if(v)v.textContent=S.names[S.level]}catch(_){}}
const add=setInterval(()=>{try{const p=document.getElementById('camPanel');if(!p)return;if(document.getElementById('bs316Row')){clearInterval(add);return}
  const d=document.createElement('div');d.id='bs316Row';d.className='sl';d.innerHTML='<span>ระยะเบลอขอบจอ <b id="bs316V"></b></span><input type="range" id="bs316R" min="0" max="4" step="1" value="'+S.level+'">';
  const ref=document.getElementById('camPersp');const host=ref&&ref.closest('label');if(host&&host.parentNode)host.parentNode.insertBefore(d,host);else p.appendChild(d);
  d.querySelector('input').addEventListener('input',e=>S.set(+e.target.value));sync();clearInterval(add)}catch(e){S.err='ui '+e.message}},500);
})();

