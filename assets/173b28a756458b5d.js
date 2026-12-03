
/* r318 monloot: monster loot instead of gold (Balance spec balance/approved/BALANCE_monster_loot_v1.md, rules 1-3 + r1b + r1c;
   reported APPROVED by DeaRz 3 Dec 2026 00:47 UTC "ผ่าน" in Balance's thread).
   1. kill gold removed (the gold a monster drops at its own spot when it dies: ordinary, elite, boss) for every species with a loot item (30 + 16 desert + 10 bosses).
      Gate clear / quest / chest / steal gold untouched. A species with no loot item keeps its gold.
   2. one loot item per species (30 + 16 desert), every map: ordinary 40% x1, elite 100% x1-2. Straight into the bag like the old cooking mats (bag full -> on the ground).
   3. sell price = round((6 + 3.4*Lv)*0.9), Lv = the species' base (lowest spawn) level, fixed table (Balance v1.1). Gate / crystal cave species
      have no fixed level in the data: lowest level seen at a kill, remembered per browser (Code's fallback).
   4. 6 bosses + 4 desert field bosses: trophy 100% on top of their drops, sell = 12 x that price.
   5. the old campfire 8% / 25% material roll is switched off (replaced, not added). Camp kit 1% stays.
   Icons: one shared code-drawn sack / cup until Art delivers (30 loot + 6 trophy icons).
   Load after the campfire (COOK) module. Off: ?monloot=off. Debug: window.MONLOOT (cfg.mob / cfg.elite, stats). */
(function(){'use strict';
  let off=false;try{off=/[?&]monloot=off\b/.test(String(location.search))}catch(_){}
  const M=window.MONLOOT={ver:'r318',on:!off,err:null,cfg:{mob:.4,elite:1,eliteQ:[1,2],trophyMul:12,noGold:true},stats:{kills:0,drops:0,items:0,trophies:0,goldCut:0,unknown:{}},lv:{}};
  if(off)return;
  if(typeof ITEMS==='undefined'||typeof killEnemy!=='function'||typeof addItem!=='function'){M.on=false;M.err='game api missing';return}
  const ERR=(w,e)=>{M.err=w+': '+((e&&e.message)||e)};
  /* species slug -> [item id, Thai name, kind text] */
  const T={slime:['slimeJelly','เยลลี่สไลม์','ทำอาหาร'],leafbun:['tenderLeaf','ยอดใบอ่อน','ทำอาหาร'],seedling:['sweetRoot','รากหวาน','ทำอาหาร'],venomslime:['venomGel','เจลพิษ','วัสดุปรุงยา'],
    puffcap:['puffcapMush','เห็ดพัฟแคป','ทำอาหาร'],briarfox:['foxHide','หนังจิ้งจอก','วัสดุหนัง'],mossback:['mossHerb','มอสสมุนไพร','ทำอาหาร'],stoneboar:['boarMeat','เนื้อหมูป่า','ทำอาหาร'],
    ruinwarden:['ancientStone','หินโบราณ','วัสดุหิน'],galefeather:['galePlume','ขนนกพายุ','วัสดุคราฟต์'],frostquill:['frostQuill','หนามน้ำแข็ง','วัสดุคราฟต์'],rimeguard:['rimeIron','เหล็กน้ำค้างแข็ง','แร่'],
    hollowlantern:['lanternWax','ไขโคมกลวง','วัสดุตกแต่งโคม'],mistling:['mistDew','น้ำค้างหมอก','ทำอาหาร'],bogtoad:['toadLeg','ขากบ','ทำอาหาร'],meadowram:['ramWool','ขนแกะ','วัสดุผ้า'],
    pinesquirrel:['pineWood','ไม้สน','ไม้'],buzzbee:['wildHoney','น้ำผึ้งป่า','ทำอาหาร'],strawman:['strawBundle','ฟางมัด','วัสดุคราฟต์'],gloomcrow:['crowFeather','ขนอีกา','วัสดุคราฟต์'],
    crystal_bat:['crystalChip','เศษคริสตัล','คริสตัล'],shard_crab:['crabMeat','เนื้อปู','ทำอาหาร'],drowned_guard:['rustedIron','เหล็กสนิม','แร่'],eel_serpentling:['eelFillet','เนื้อปลาไหล','ทำอาหาร'],
    sporeling:['sporeCap','หมวกเห็ดสปอร์','ทำอาหาร'],moth_sprite:['glowDust','ผงแสงแมลงเม่า','วัสดุตกแต่งโคม'],magma_imp:['emberCore','แก่นถ่านลาวา','วัสดุคราฟต์'],
    iron_golem_hound:['ironScrap','เศษเหล็ก','แร่'],shadow_knight:['shadowSteel','เหล็กเงา','วัสดุคราฟต์'],wraith:['wraithCloth','ผ้าวิญญาณ','วัสดุผ้า'],
    /* desert (Balance v1.1) */
    sand_scarab:['scarabShell','ด้วงกระดองทอง','วัสดุคราฟต์'],dune_gecko:['geckoTail','หางตุ๊กแกทราย','ทำอาหาร'],cactoid:['cactusFlesh','เนื้อกระบองเพชร','ทำอาหาร'],dust_jackal:['jackalHide','หนังหมาจิ้งจอกทราย','วัสดุหนัง'],
    sand_scorpion:['scorpionMeat','เนื้อแมงป่อง','ทำอาหาร'],mirage_wisp:['mirageDust','ผงภาพลวง','วัสดุคราฟต์'],desert_vulture:['vultureFeather','ขนแร้ง','วัสดุคราฟต์'],sandworm_pup:['wormMeat','เนื้อหนอนทราย','ทำอาหาร'],
    bandage_cat_mummy:['mummyWrap','ผ้าพันมัมมี่','วัสดุผ้า'],jar_mimic:['potShard','เศษไหโบราณ','วัสดุคราฟต์'],sand_cobra:['cobraEgg','ไข่งูเห่า','ทำอาหาร'],tomb_jackal_statue:['sandstone','หินทรายแกะ','วัสดุหิน'],
    fire_salamander:['salamanderTail','หางซาลาแมนเดอร์','ทำอาหาร'],lamp_djinn_imp:['lampSmoke','ควันตะเกียง','วัสดุคราฟต์'],dust_devil:['whirlSand','ทรายหมุน','วัสดุคราฟต์'],glass_golem:['glassShard','เศษแก้ว','วัสดุคราฟต์']};
  const B={veilwater_serpent:['veilwaterSerpentTrophy','อสรพิษม่านธาร'],crystal_golem:['crystalGolemTrophy','โกเลมคริสตัล'],tide_guardian:['tideGuardianTrophy','ผู้พิทักษ์กระแส'],
    mushroom_king:['mushroomKingTrophy','ราชาเห็ด'],forge_titan:['forgeTitanTrophy','ไททันเตาหลอม'],demon_lord_shadow:['demonLordShadowTrophy','เงาจอมมาร'],
    scarab_matriarch:['scarabMatriarchTrophy','ราชินีด้วงทราย'],dune_worm:['duneWormTrophy','หนอนเนินทราย'],pharaoh_sphinx:['pharaohSphinxTrophy','สฟิงซ์ฟาโรห์'],scorpion_king:['scorpionKingTrophy','ราชาแมงป่อง']};
  /* fixed base (lowest spawn) level per species, from the game's own spawn data (Balance v1.1). Species with no fixed level in the data
     (gate monsters scale with the gate, crystal cave species) use the LOWEST level seen at a kill (Code's fallback). */
  const LV={slime:1,leafbun:2,seedling:2,puffcap:3,briarfox:4,mossback:5,stoneboar:6,galefeather:7,venomslime:7,ruinwarden:8,mistling:18,veilwater_serpent:22,hollowlantern:30,frostquill:32,rimeguard:32,
    bogtoad:36,pinesquirrel:37,meadowram:37,buzzbee:38,strawman:38,gloomcrow:39,
    sand_scarab:40,dune_gecko:41,cactoid:42,dust_jackal:43,scarab_matriarch:45,sand_scorpion:45,mirage_wisp:46,desert_vulture:47,sandworm_pup:48,dune_worm:50,bandage_cat_mummy:50,jar_mimic:51,sand_cobra:52,
    tomb_jackal_statue:53,pharaoh_sphinx:55,fire_salamander:55,lamp_djinn_imp:56,dust_devil:57,glass_golem:58,scorpion_king:60,
    /* gate species: fixed by Balance 3 Dec (gates scale, so no level in the data) */
    crystal_bat:20,shard_crab:20,drowned_guard:20,eel_serpentling:20,crystal_golem:25,tide_guardian:25,sporeling:40,moth_sprite:40,magma_imp:40,iron_golem_hound:40,mushroom_king:50,forge_titan:50,shadow_knight:80,wraith:80,demon_lord_shadow:90};M.baseLv=LV;
  /* other names the same species carries in the monster registry (type id or English name, letters only) */
  const ALIAS={oasisjarmimic:'jar_mimic',drownedtempleguard:'drowned_guard',mossturtle:'mossback',briarfox:'briarfox',elderruinwarden:'ruinwarden',rimeguardknight:'rimeguard',pineconesquirrel:'pinesquirrel',
    hollowlantern:'hollowlantern',galefeather:'galefeather',stoneboar:'stoneboar',shadowofthedemonlordbossfinal:'demon_lord_shadow',shadowofthedemonlord:'demon_lord_shadow'};
  const norm=s=>String(s||'').toLowerCase().replace(/^(g\d+|w\d+|m\d+|ds)_/,'').replace(/[^a-z]/g,'');
  const BYN={};for(const k in T)BYN[norm(k)]=k;for(const k in B)BYN[norm(k)]=k;for(const k in ALIAS)BYN[k]=ALIAS[k];
  function speciesOf(e){if(!e)return null;return BYN[norm(e.type)]||BYN[norm(e.m&&e.m.n)]||null}
  M.speciesOf=speciesOf;
  const price=L=>Math.round((6+3.4*Math.max(1,L||1))*.9);
  M.price=price;
  /* ---- items ---- */
  const sack=(g,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(22,22);g.quadraticCurveTo(6,40,16,54);g.lineTo(48,54);g.quadraticCurveTo(58,40,42,22);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.28)';g.fillRect(22,18,20,6);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(26,36,5,9,.3,0,7);g.fill()};
  const cup=(g,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(16,12);g.lineTo(48,12);g.quadraticCurveTo(48,36,32,38);g.quadraticCurveTo(16,36,16,12);g.fill();g.fillRect(29,38,6,10);g.fillRect(20,48,24,6);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(21,15,5,14)};
  const KEY='lf_monloot318';
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.lv)M.lv=s.lv}catch(_){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({lv:M.lv}))}catch(_){}};
  const old={};
  for(const k in T){const [id,n,kind]=T[k];if(ITEMS[id]){old[id]=ITEMS[id].sell;ITEMS[id].d='ของประจำตัวมอนสเตอร์ · '+kind+' · ขายได้'}
    else ITEMS[id]={n,d:'ของประจำตัวมอนสเตอร์ · '+kind+' · ขายได้',k:'mat',col:'#c9a36a',icon:g=>sack(g,'#c9a36a'),sell:2,monloot:1}}
  for(const k in B){const [id,n]=B[k];if(!ITEMS[id])ITEMS[id]={n:'ถ้วยรางวัล'+n,d:'ถ้วยรางวัลจากบอส · ขายได้ราคาดี',k:'mat',col:'#ffd36b',icon:g=>cup(g,'#ffd36b'),sell:24,monloot:1}}
  function applyLv(){for(const id in M.lv){const it=ITEMS[id];if(!it)continue;const tro=/Trophy$/.test(id);it.sell=price(M.lv[id])*(tro?M.cfg.trophyMul:1)}}
  for(const k in LV){const id=(T[k]||B[k]||[])[0];if(id)M.lv[id]=LV[k]}
  const FIXED={};for(const k in LV){const id=(T[k]||B[k]||[])[0];if(id)FIXED[id]=1}
  applyLv();M.items=Object.assign({},...Object.values(T).map(v=>({[v[0]]:v[1]})),...Object.values(B).map(v=>({[v[0]]:'ถ้วยรางวัล'+v[1]})));
  function learn(id,L){if(FIXED[id])return;L=Math.max(1,Math.round(L||1));if(M.lv[id]==null||L<M.lv[id]){M.lv[id]=L;applyLv();save()}}
  /* ---- old campfire roll off ---- */
  try{const C=window.COOK;if(C&&C.cfg){M.oldCook={MAT_DROP:C.cfg.MAT_DROP,MAT_DROP_ELITE:C.cfg.MAT_DROP_ELITE};C.cfg.MAT_DROP=0;C.cfg.MAT_DROP_ELITE=0}}catch(e){ERR('cook',e)}
  /* ---- kill gold off + loot roll ---- */
  let cur=null;
  try{const _d=dropLoot;dropLoot=function(x,y,o){try{if(cur&&M.cfg.noGold&&o&&o.gold!=null&&!o.item&&x===cur.x&&y===cur.y){M.stats.goldCut++;return}}catch(e){ERR('gold',e)}return _d.apply(this,arguments)}}catch(e){ERR('hook dropLoot',e)}
  function give(e,id,q){let ok=false;try{ok=addItem({id,q})}catch(_){}
    if(ok){try{textAt(e.x,e.y-34,'+ '+ITEMS[id].n+(q>1?' x'+q:''),'#ffd98a',13)}catch(_){}}
    else{try{dropLoot(e.x+6,e.y+6,{item:{id,q}})}catch(er){ERR('ground',er)}}
    M.stats.drops++;M.stats.items+=q}
  function roll(e){if(!e||e.c1Dummy||e.qDummy||e.dt247||/^devdummy/.test(e.type||''))return;M.stats.kills++;
    const s=speciesOf(e);if(!s){const t=e.type||'?';M.stats.unknown[t]=(M.stats.unknown[t]||0)+1;return}
    const rnd=()=>{try{return rng()}catch(_){return Math.random()}};
    if(B[s]){const id=B[s][0];learn(id,e.L);M.stats.trophies++;give(e,id,1);return}   /* these 6 species exist only as bosses (the gate bosses carry no boss flag in the registry) */
    const id=T[s][0];learn(id,e.L);
    const el=!!((e.m&&e.m.elite)||e.eliteX);
    if(el){if(rnd()<M.cfg.elite){const a=M.cfg.eliteQ[0],b=M.cfg.eliteQ[1];give(e,id,a+Math.floor(rnd()*(b-a+1)))}}
    else if(rnd()<M.cfg.mob)give(e,id,1)}
  try{const _k=killEnemy;killEnemy=function(e){const was=!e||e.dead,prev=cur;cur=e&&!was&&speciesOf(e)?{x:e.x,y:e.y}:prev;   /* species with no loot item yet (desert set) keep their gold */let r;try{r=_k.apply(this,arguments)}finally{cur=prev}
    try{if(e&&!was&&e.dead&&!e._ml318){e._ml318=1;roll(e)}}catch(er){ERR('roll',er)}return r}}catch(e){ERR('hook kill',e)}
})();

