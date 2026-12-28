// ===== Summer deck battle: local, single-player roguelite =====
// Card and student effects: https://note.com/glad_flea9922/n/nb6f5da6ed2db?hl=en
// Students: https://note.com/glad_flea9922/n/n8cff141999dd?hl=en
// The starting composition, enemies and encounter balance are adapted for this standalone game.
(function(){
 'use strict';
 const root=document.getElementById('cgGame'),screen=document.getElementById('s-cards');
 if(!root||!screen)return;
 const SAVE='ba_summer_card_run_v1',MAX_HAND=10,MAX_COST=10;
 const students={
  ichika:{name:'Ichika (Swimsuit)',short:'Ichika',hp:8,cost:2,damage:3,skill:'Red Dragon',art:'848001'},
  tsurugi:{name:'Tsurugi (Swimsuit)',short:'Tsurugi',hp:9,cost:3,damage:5,skill:'Blood & Gunpowder',art:'848008'},
  hasumi:{name:'Hasumi (Swimsuit)',short:'Hasumi',hp:11,cost:4,damage:4,skill:'Impalement',art:'848002'},
  mashiro:{name:'Mashiro (Swimsuit)',short:'Mashiro',art:'848103'}
 };
 const cards={
  heat:{name:'Nắng gay gắt',eng:'Scorching Heat',cost:1,kind:'Sự kiện',desc:'Gây 1–3 sát thương ngẫu nhiên.',art:'848208'},
  darts:{name:'Ném phi tiêu',eng:'Darts Throw',cost:2,kind:'Sự kiện',desc:'Gây 3 sát thương ngẫu nhiên; trúng địch trước tạo 1 bản dùng một lần.',art:'848223'},
  draw:{name:'Tiến hết tốc lực',eng:'Full Speed Ahead',cost:2,kind:'Sự kiện',desc:'Rút 2 thẻ.',art:'848201'},
  fortress:{name:'Phòng thủ vững chắc',eng:'Impregnable',cost:3,kind:'Sự kiện',desc:'Toàn đội +1 khiên.',art:'848202'},
  watergun:{name:'Súng nước',eng:'Loaded Water Gun',cost:2,kind:'Trang bị',desc:'Sau EX: 1 sát thương ngẫu nhiên, tối đa 3 lần.',art:'848301'},
  sand:{name:'Lâu đài cát',eng:'Sandcastle',cost:1,kind:'Sự kiện',desc:'Striker trước nhận 1 khiên và +1 sức mạnh EX.',art:'848240'},
  smile:{name:'Nụ cười 100 điểm',eng:'A 100-Point Smile',cost:0,kind:'Sự kiện',desc:'Hồi 2 Cost.',art:'848205'},
  ice:{name:'Thùng đá',eng:'Ice Box',cost:2,kind:'Sự kiện',desc:'Tạo 3 Dưa hấu: 0 Cost, 1 sát thương ngẫu nhiên, dùng một lần.',art:'848216'},
  melon:{name:'Dưa hấu',eng:'Seasonal Watermelon',cost:0,kind:'Một lần',desc:'Gây 1 sát thương ngẫu nhiên; biến mất sau khi dùng.',art:'848902'},
  heal:{name:'Kỳ nghỉ thư giãn',eng:'Relaxing Vacation',cost:1,kind:'Sự kiện',desc:'Hồi 3 HP cho một Striker ngẫu nhiên.',art:'848203'},
  armband:{name:'Băng tay JTF',eng:'Justice Task Force Armband',cost:3,kind:'Trang bị',desc:'Đầu lượt: Striker trước +1 sức mạnh EX, tối đa 3 lần.',art:'848310'},
  merchant:{name:'Thương nhân Hyakkiyako',eng:'Hyakkiyako Traveling Merchant',cost:2,kind:'Địa điểm',desc:'Đầu lượt giảm 1 lượt hồi SP của một Special.',art:'848401'}
 };
 const rewardPool=['heat','darts','draw','sand','smile','ice','heal','watergun','armband','merchant'];
 const kinds={battle:{name:'Chiến đấu',icon:'rp-battle'},event:{name:'Gặp gỡ',icon:'rp-recruit'},rest:{name:'Nghỉ ngơi',icon:'rp-heal'},boss:{name:'Boss',icon:'rp-boss'}};
 const firstDeck=['heat','heat','heat','heat','draw','draw','watergun','watergun','fortress','fortress'];
 let state,spinePlayer=null,spineStarted=false;
 const shuffle=a=>{const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
 const choice=a=>a[Math.floor(Math.random()*a.length)];
 const clone=x=>JSON.parse(JSON.stringify(x));
 const member=id=>({id,hp:students[id].hp,shield:0,bonus:0,phaseBonus:0,equip:null});
 const front=()=>state.party.find(p=>p.hp>0);
 const alive=()=>state.party.filter(p=>p.hp>0);
 const eventArt=id=>`assets/card-game/cards/CCG_2D_Character_Event848_${id}.png`;
 const equipmentArt=id=>`assets/card-game/equipment/CCG_2D_Equipment_Event848_${id}.png`;
 const portrait=id=>eventArt(students[id].art);
 const icon=(name,cls='')=>`<img class="${cls}" src="Icons/badge/${name}.png" alt="" draggable="false">`;
 const freshMap=()=>[['battle'],['event','battle'],['battle','rest'],['event','battle'],['rest','battle'],['event','battle'],['boss']];
 function newRun(){
  state={version:1,view:'map',round:1,step:0,map:freshMap(),chosen:[],party:[member('ichika')],special:[],deck:[...firstDeck],rerolls:5,battle:null,message:'Chọn điểm đầu tiên để bắt đầu chuyến đi.'};
  render();
 }
 function save(){try{localStorage.setItem(SAVE,JSON.stringify(state));}catch(_){/* Play remains possible without storage. */}}
 function load(){
  try{const s=JSON.parse(localStorage.getItem(SAVE));
   if(s&&s.version===1&&['map','battle','reward','event','rest','remove','defeat','victory'].includes(s.view)&&Array.isArray(s.party)&&s.party.length&&s.party.every(p=>students[p.id])&&Array.isArray(s.deck)&&s.deck.every(c=>cards[c])&&Array.isArray(s.map)&&s.round>=1&&s.round<=3&&s.step>=0&&s.step<=6)return s;
  }catch(_){}return null;
 }
 function drawOne(b){
  if(!b.pile.length&&b.discard.length){b.pile=shuffle(b.discard);b.discard=[];}
  if(!b.pile.length)return;
  const c=b.pile.pop();if(b.hand.length<MAX_HAND)b.hand.push(c);else if(!c.once)b.discard.push(c);
 }
 function draw(b,n){for(let i=0;i<n;i++)drawOne(b);}
 function makeFoes(isBoss){
  const r=state.round;
  if(isBoss){
   const bosses=[[[ '848045',6],[ '848046',7],[ '848047',5]],[[ '848033',5],[ '848034',5],[ '848035',12]],[[ '848054',16],[ '848053',3]]];
   return bosses[r-1].map(([id,hp],i)=>({id,name:r===3&&i===0?'Perorodzilla':`Đối thủ ${i+1}`,hp,max:hp,atk:r===3&&i===0?2:1}));
  }
  const count=state.step===0?1:(state.step>=3&&r>=2?2:1);
  return Array.from({length:count},(_,i)=>({id:state.round===1&&state.step===0?'848015':['848030','848031','848032'][(state.step+i+r)%3],name:`Đối thủ ${i+1}`,hp:4+r+i,max:4+r+i,atk:1+(r===3&&state.step>=4?1:0)}));
 }
 function startBattle(type,setup,checkpoint){
  const snap=checkpoint||{party:clone(state.party),special:clone(state.special)};
  state.party.forEach(p=>{p.shield=0;p.bonus=0;p.phaseBonus=0;p.equip=null;});state.special.forEach(s=>s.cooldown=0);
  const initialFoes=clone(setup||makeFoes(type==='boss'));
  const b={type,turn:1,cost:3,pile:shuffle(state.deck.map(id=>({id,once:false}))),discard:[],hand:[],foes:clone(initialFoes),initialFoes,mulligan:true,location:null,checkpoint:snap};
  draw(b,4);state.battle=b;state.view='battle';state.message='Chọn giữ bài hoặc đổi tay bài một lần trước khi vào trận.';render();
 }
 function completeStage(){
  state.battle=null;state.chosen.push(state.selected);state.selected=null;
  if(state.step===6){
   if(state.round===3){state.view='victory';state.message='Bạn đã vượt qua cả ba vòng!';return;}
   state.round++;state.step=0;state.map=freshMap();state.chosen=[];state.message='Đã sang vòng tiếp theo. Chọn điểm đầu tiên.';
  }else{state.step++;state.message='Chọn điểm tiếp theo trên bản đồ.';}
  state.view='map';
 }
 function chooseNode(i){
  if(state.view!=='map')return;const type=state.map[state.step]?.[i];if(!type)return;
  state.selected=i;
  if(type==='battle'||type==='boss'){startBattle(type);return;}
  state.view=type;state.message=type==='event'?'Chọn một học sinh gia nhập đội.':'Chọn một cách nghỉ ngơi.';render();
 }
 function offers(){return shuffle(rewardPool).slice(0,3);}
 function battleWin(){
  const b=state.battle;state.party.forEach(p=>{p.shield=0;p.bonus=0;p.phaseBonus=0;p.equip=null;});
  state.special.forEach(s=>s.cooldown=0);state.view='reward';state.reward={left:b.type==='boss'?1:3,offers:offers()};
  state.message='Chiến thắng! Chọn thẻ để bổ sung vào bộ bài, hoặc bỏ qua.';
 }
 function damageEnemy(amount,target){
  const b=state.battle;if(!b.foes.length)return;
  const foe=target||choice(b.foes);foe.hp-=amount;
  if(foe.hp<=0){b.foes.splice(b.foes.indexOf(foe),1);const p=front();if(p?.id==='tsurugi')p.hp=Math.min(students[p.id].hp,p.hp+2);}
 }
 function checkBattleWin(){if(!state.battle.foes.length){battleWin();return true;}return false;}
 function equipmentTick(p){
  if(!p.equip)return;const b=state.battle,id=p.equip.card.id;
  if(id==='watergun'){damageEnemy(1);p.equip.durability--;}
  if(p.equip&&p.equip.durability<=0){b.discard.push(p.equip.card);p.equip=null;}
 }
 function nextTurn(){
  const b=state.battle;let report=[];state.party.forEach(p=>{p.phaseBonus=0;});
  for(const e of b.foes){const p=front();if(!p)break;let damage=e.atk;const blocked=Math.min(p.shield,damage);p.shield-=blocked;damage-=blocked;p.hp=Math.max(0,p.hp-damage);report.push(`${students[p.id].short} −${damage} HP`);
   if(p.hp===0&&alive().length){state.party.splice(state.party.indexOf(p),1);state.party.push(p);}
  }
  if(!front()){state.view='defeat';state.message='Tất cả Striker đã rút lui. Bạn có thể thử lại trận này.';return;}
  b.turn++;b.cost=Math.min(MAX_COST,Math.min(MAX_COST,b.turn+2));
  state.special.forEach(s=>{s.cooldown=Math.max(0,s.cooldown-1);});
  if(b.location&&state.special.length){const s=choice(state.special);s.cooldown=Math.max(0,s.cooldown-1);}
  const p=front();if(p.equip?.card.id==='armband'){
   p.bonus++;p.equip.durability--;if(p.equip.durability<=0){b.discard.push(p.equip.card);p.equip=null;}
  }
  draw(b,1);state.message=`Lượt địch: ${report.join(', ')}. Bắt đầu lượt ${b.turn}.`;
 }
 function useCard(index){
  const b=state.battle,c=b.hand[index];if(!c||!cards[c.id]||b.mulligan)return;
  const def=cards[c.id];if(def.cost>b.cost)return;b.cost-=def.cost;b.hand.splice(index,1);
  let discard=true,description=`Đã dùng ${def.name}.`;
  switch(c.id){
   case 'heat': damageEnemy(1+Math.floor(Math.random()*3));break;
   case 'darts':{const target=choice(b.foes),isFront=target===b.foes[0];damageEnemy(3,target);if(isFront&&b.hand.length<MAX_HAND)b.hand.push({id:'darts',once:true});break;}
   case 'melon':damageEnemy(1);break;
   case 'draw':draw(b,2);break;
   case 'fortress':alive().forEach(p=>p.shield++);break;
   case 'sand':front().shield++;front().bonus++;break;
   case 'smile':b.cost=Math.min(MAX_COST,b.cost+2);break;
   case 'heal':{const p=choice(alive());p.hp=Math.min(students[p.id].hp,p.hp+3);description=`${students[p.id].short} được hồi tối đa 3 HP.`;break;}
   case 'ice':for(let i=0;i<3;i++)if(b.hand.length<MAX_HAND)b.hand.push({id:'melon',once:true});break;
   case 'watergun':case 'armband':{
    const p=front();if(p.equip)b.discard.push(p.equip.card);p.equip={card:c,durability:3};discard=false;
    if(p.id==='hasumi')p.phaseBonus=(p.phaseBonus||0)+1;break;
   }
   case 'merchant':if(b.location)b.discard.push(b.location);b.location=c;discard=false;break;
  }
  if(discard&&!c.once)b.discard.push(c);
  if(!checkBattleWin())state.message=description;
  render();
 }
 function useEx(){
  const b=state.battle,p=front();if(!p||b.mulligan||b.cost<students[p.id].cost)return;
  const def=students[p.id];b.cost-=def.cost;damageEnemy(def.damage+p.bonus+(p.phaseBonus||0),b.foes[0]);
  if(b.foes.length)equipmentTick(p);
  const mashiro=state.special.find(s=>s.id==='mashiro');if(mashiro&&b.foes.length)damageEnemy(1);
  if(!checkBattleWin())nextTurn();render();
 }
 function useSpecial(id){
  const b=state.battle,s=state.special.find(x=>x.id===id);if(!s||s.cooldown||b.cost<2||b.mulligan)return;
  b.cost-=2;front().bonus+=2;s.cooldown=3;state.message='Mashiro tăng sức mạnh EX của Striker phía trước thêm 2.';render();
 }
 function switchFront(index){
  const b=state.battle,p=state.party[index],f=front();if(!p||p===f||p.hp<=0||b.cost<1||b.mulligan)return;
  const j=state.party.indexOf(f);[state.party[j],state.party[index]]=[state.party[index],state.party[j]];b.cost--;state.message=`${students[p.id].short} lên hàng trước (−1 Cost).`;render();
 }
 function claimReward(id){
  if(state.view!=='reward'||(id&&!state.reward.offers.includes(id)))return;
  if(id)state.deck.push(id);state.reward.left--;
  if(state.reward.left<=0){state.reward=null;completeStage();}else{state.reward.offers=offers();state.message=id?`Đã thêm ${cards[id].name}. Chọn phần thưởng tiếp theo.`:'Đã bỏ qua. Chọn phần thưởng tiếp theo.';}
  render();
 }
 function recruit(id){
  if(state.view!=='event'||!students[id]||state.party.some(p=>p.id===id)||state.special.some(s=>s.id===id))return;
  if(id==='mashiro'){if(state.special.length>=2)return;state.special.push({id,cooldown:0});state.deck.push('armband','armband');}
  else{if(state.party.length>=4)return;state.party.push(member(id));if(id==='tsurugi')state.deck.push('sand','sand');}
  completeStage();state.message=`${students[id].short} đã gia nhập. Chọn điểm tiếp theo.`;render();
 }
 function rest(kind){
  if(state.view!=='rest')return;
  if(kind==='heal')state.party.forEach(p=>{if(p.hp>0)p.hp=Math.min(students[p.id].hp,p.hp+3);});
  else if(kind==='revive'){const p=state.party.find(x=>x.hp<=0);if(!p)return;p.hp=Math.ceil(students[p.id].hp/2);}
  else if(kind==='remove'){state.view='remove';state.message='Chọn một thẻ để loại khỏi bộ bài.';render();return;}
  else return;
  completeStage();state.message=kind==='heal'?'Đã hồi tối đa 3 HP cho từng Striker còn lại.':'Đã đưa một Striker trở lại đội.';render();
 }
 const cardHtml=(id,attrs='',extra='',once=false)=>{const c=cards[id],equip=c.kind==='Trang bị';return `<button type="button" class="cg-card ${equip?'cg-equipment-card':''} ${extra}" ${attrs} aria-label="${c.name}, ${c.cost} Cost, ${c.desc}${once?' Dùng một lần.':''}"><span class="cg-card-art"><img src="${equip?equipmentArt(c.art):eventArt(c.art)}" alt="" draggable="false"></span><span class="cg-cost">${c.cost}</span><span class="cg-card-type">${once?'Một lần':c.kind}</span><span class="cg-card-body"><b>${c.name}</b><small>${c.desc}</small></span></button>`;};
 function mapView(){
  return `<div class="cg-topline"><div><span class="cg-kicker">KHÁM PHÁ · VÒNG ${state.round}/3</span><h3>Chuyến đi mùa hè</h3><p>Chọn điểm tiếp theo để đi đến trận boss ở cuối vòng.</p></div><div class="cg-counts"><span>${icon('rp-card')} ${state.deck.length} thẻ</span><span>${icon('rp-students')} ${state.party.length+state.special.length} học sinh</span></div></div>
   <div class="cg-map-scroll"><div class="cg-map" aria-label="Bản đồ bảy chặng">${state.map.map((options,i)=>`<div class="cg-map-stage ${i===state.step?'current':''}"><span class="cg-stage-title">${state.round}–${i+1}</span><div class="cg-node-list">${options.map((type,j)=>{const k=kinds[type],done=i<state.step&&state.chosen[i]===j;return `<button type="button" class="cg-node cg-node-${type} ${done?'done':''}" data-node="${j}" ${i===state.step?'':'disabled'} aria-label="Chặng ${state.round}–${i+1}: ${k.name}${done?', đã hoàn thành':''}">${icon(k.icon)}<span>${k.name}</span>${done?'<b>✓</b>':''}</button>`;}).join('')}</div></div>`).join('')}</div></div>
   <div class="cg-team-strip"><span>ĐỘI HÌNH</span>${state.party.map(p=>`<div class="cg-team-chip ${p.hp<=0?'down':''}"><img src="${portrait(p.id)}" alt=""><b>${students[p.id].short}</b><small>${p.hp}/${students[p.id].hp} HP</small></div>`).join('')}${state.special.map(s=>`<div class="cg-team-chip"><img src="${portrait(s.id)}" alt=""><b>${students[s.id].short}</b><small>SPECIAL</small></div>`).join('')}</div>`;
 }
 function foeSlot(e,i){return e?`<div class="cg-foe-card"><img src="${eventArt(e.id)}" alt=""><b>${e.name}</b><span class="cg-foe-hp">${e.hp}/${e.max} HP</span><small>Đòn kế: ${e.atk}</small>${i===0?'<em>HÀNG TRƯỚC</em>':''}</div>`:'<div class="cg-vacant" aria-hidden="true"></div>';}
 function playerSlot(p,i){
  if(!p)return '<div class="cg-vacant" aria-hidden="true"></div>';
  const d=students[p.id],isFront=p===front(),info=`${d.name}, ${p.hp}/${d.hp} HP${p.shield?', khiên '+p.shield:''}${isFront?', hàng trước':', chạm để đổi hàng trước'}`;
  return `<button type="button" class="cg-unit ${isFront?'front':''} ${p.hp<=0?'down':''}" data-switch="${i}" aria-label="${info}" ${isFront||p.hp<=0||state.battle.mulligan||state.battle.cost<1?'disabled':''}><img src="${portrait(p.id)}" alt=""><span class="cg-hp">${p.hp}/${d.hp} HP${p.shield?' · Khiên '+p.shield:''}</span><span class="cg-unit-name">${d.short}</span>${p.equip?`<span class="cg-equip" title="${cards[p.equip.card.id].name}">Trang bị · ${p.equip.durability}</span>`:''}${isFront?'<span class="cg-front">FRONT</span>':''}</button>`;
 }
 function battleView(){
  const b=state.battle,p=front(),d=students[p?.id],special=state.special[0];
  return `<div class="cg-battle-top"><span class="cg-stage-pill">VÒNG ${state.round} · CHẶNG ${state.step+1}</span><span class="cg-stage-pill">LƯỢT ${b.turn}</span><span class="cg-enemy-count">${b.foes.length} ĐỊCH</span><button class="rf cg-retry" type="button" data-action="retry"><span>Đánh lại</span></button></div>
   <div class="cg-board"><div class="cg-row-label"><b>ĐỐI THỦ</b><span>EX nhắm vào địch hàng trước</span></div><div class="cg-board-row">${Array.from({length:4},(_,i)=>foeSlot(b.foes[i],i)).join('')}</div><div class="cg-centerline"><span>${b.type==='boss'?'BOSS BATTLE':'BATTLE PHASE'}</span></div><div class="cg-board-row cg-player-row">${Array.from({length:4},(_,i)=>playerSlot(state.party[i],i)).join('')}</div><div class="cg-row-label"><b>STRIKER</b><span>Đổi vị trí: 1 Cost</span></div>
    <div class="cg-sidecards"><div class="cg-location">${icon('rp-event')}<span>ĐỊA ĐIỂM<b>${b.location?cards[b.location.id].name:'Trống'}</b></span></div><div class="cg-special">${special?`<button type="button" data-special="${special.id}" ${b.mulligan||special.cooldown||b.cost<2?'disabled':''}>${icon('rp-buff')}<span>SP · ${students[special.id].short}<small>${special.cooldown?`Hồi sau ${special.cooldown} lượt`:'2 Cost · EX +2'}</small></span></button>`:`${icon('rp-buff')}<span>SPECIAL<b>Trống</b></span>`}</div></div></div>
   <div class="cg-playbar"><div class="cg-energy"><span>COST</span><b>${b.cost}<small> / ${MAX_COST}</small></b><div aria-hidden="true">${Array.from({length:10},(_,i)=>`<i class="${i<b.cost?'on':''}"></i>`).join('')}</div></div><div class="cg-piles"><span>Rút <b>${b.pile.length}</b></span><span>Bỏ <b>${b.discard.length}</b></span></div><button class="go cg-ex" type="button" data-action="ex" title="${d?`${d.skill}: kết thúc lượt`:''}" aria-label="${d?`${d.skill}: ${d.cost} Cost, ${d.damage+p.bonus+(p.phaseBonus||0)} sát thương, kết thúc lượt`:''}" ${b.mulligan||!d||b.cost<d.cost?'disabled':''}><span>EX · ${d?d.cost:0} Cost · ${d?d.damage+p.bonus+(p.phaseBonus||0):0} DMG</span></button><button class="rf cg-end" type="button" data-action="end" ${b.mulligan?'disabled':''}><span>Kết thúc lượt</span></button></div>
   <div class="cg-hand-head"><b>THẺ TRÊN TAY · ${b.hand.length}/${MAX_HAND}</b><span>Chạm thẻ để sử dụng</span></div><div class="cg-hand">${b.hand.map((c,i)=>cardHtml(c.id,`data-card="${i}" ${b.mulligan||cards[c.id].cost>b.cost?'disabled':''}`,'',c.once)).join('')||'<p>Không còn thẻ trên tay.</p>'}</div>
   ${b.mulligan?`<div class="cg-mulligan"><div><b>Tay bài khởi đầu</b><p>Bạn có thể đổi cả 4 thẻ một lần trước khi chiến đấu.</p><div><button class="rf" type="button" data-action="redraw"><span>Đổi bài</span></button><button class="go" type="button" data-action="keep"><span>Bắt đầu trận</span></button></div></div></div>`:''}`;
 }
 function rewardView(){return `<div class="cg-choice-head"><span class="cg-kicker">CHIẾN THẮNG · PHẦN THƯỞNG</span><h3>Chọn thẻ cho bộ bài</h3><p>Còn ${state.reward.left} lần chọn · có thể bỏ qua nếu muốn giữ bộ bài gọn.</p></div><div class="cg-choice-cards">${state.reward.offers.map(id=>cardHtml(id,`data-reward="${id}"`,'cg-reward-card')).join('')}</div><div class="cg-choice-actions"><button class="rf" type="button" data-action="reroll" ${state.rerolls?'':'disabled'}><span>Đổi lựa chọn (${state.rerolls})</span></button><button class="rf" type="button" data-action="skip-reward"><span>Bỏ qua</span></button></div>`;}
 function eventView(){
  const ids=['tsurugi','hasumi','mashiro'].filter(id=>!state.party.some(p=>p.id===id)&&!state.special.some(s=>s.id===id));
  return `<div class="cg-choice-head"><span class="cg-kicker">ĐIỂM GẶP GỠ</span><h3>Một người bạn mới</h3><p>Chọn một học sinh để đồng hành cùng Ichika.</p></div><div class="cg-recruits">${ids.map(id=>{const d=students[id];return `<button type="button" class="cg-recruit" data-recruit="${id}"><img src="${portrait(id)}" alt=""><span><b>${d.short}</b><small>${id==='mashiro'?'SPECIAL · SP tăng sức mạnh EX':`${d.hp} HP · EX ${d.cost} Cost / ${d.damage} sát thương`}</small></span></button>`;}).join('')||'<p>Các học sinh có sẵn đã gia nhập đội.</p>'}</div><div class="cg-choice-actions"><button class="rf" type="button" data-action="skip-event"><span>Tiếp tục</span></button></div>`;
 }
 function restView(){return `<div class="cg-choice-head"><span class="cg-kicker">NGHỈ NGƠI</span><h3>Nạp lại năng lượng</h3><p>Chọn một hành động trước khi tiếp tục.</p></div><div class="cg-rest-options"><button type="button" class="cg-option" data-rest="heal">${icon('rp-heal')}<span><b>Hồi phục</b><small>Mỗi Striker còn lại hồi tối đa 3 HP.</small></span></button><button type="button" class="cg-option" data-rest="revive" ${state.party.some(p=>p.hp<=0)?'':'disabled'}>${icon('rp-recruit')}<span><b>Đưa học sinh trở lại</b><small>Hồi sinh người đã rút lui với nửa HP.</small></span></button><button type="button" class="cg-option" data-rest="remove" ${state.deck.length<=1?'disabled':''}>${icon('rp-card')}<span><b>Loại bỏ một thẻ</b><small>Làm gọn bộ bài cho những trận sau.</small></span></button></div>`;}
 function removeView(){return `<div class="cg-choice-head"><span class="cg-kicker">BỘ BÀI · ${state.deck.length} THẺ</span><h3>Chọn thẻ muốn loại</h3><p>Thẻ được chọn sẽ rời bộ bài trong lượt chơi này.</p></div><div class="cg-remove-list">${state.deck.map((id,i)=>`<button type="button" data-remove="${i}"><span>${cards[id].cost}</span><b>${cards[id].name}</b><small>${cards[id].desc}</small></button>`).join('')}</div><div class="cg-choice-actions"><button class="rf" type="button" data-action="back-rest"><span>Quay lại</span></button></div>`;}
 function resultView(win){return `<div class="cg-result-view">${icon(win?'rp-check':'rp-battle')}<span class="cg-kicker">${win?'HOÀN THÀNH':'TRẬN ĐẤU KẾT THÚC'}</span><h3>${win?'Chuyến đi hoàn tất!':'Đội đã rút lui'}</h3><p>${win?'Bạn đã vượt qua boss cuối cùng ở vòng 3.':'Bạn có thể đánh lại trận này với đội hình và HP trước trận.'}</p><div class="cg-choice-actions">${win?'':`<button class="go" type="button" data-action="retry"><span>Đánh lại trận</span></button>`}<button class="${win?'go':'rf'}" type="button" data-action="new"><span>Bắt đầu chuyến đi mới</span></button></div></div>`;}
 function render(){
  const handScroll=root.querySelector('.cg-hand')?.scrollLeft||0,oldView=root.dataset.view,active=document.activeElement;
  const hadFocus=root.contains(active),focusData=hadFocus?[...active.attributes].find(a=>a.name.startsWith('data-')):null;
  const views={map:mapView,battle:battleView,reward:rewardView,event:eventView,rest:restView,remove:removeView,defeat:()=>resultView(false),victory:()=>resultView(true)};
  root.innerHTML=`<div class="cg-shell cg-view-${state.view}">${views[state.view]()}<div class="cg-status" role="status" aria-live="polite" tabindex="-1">${state.message}</div><div class="cg-bottom"><small>Tự lưu trên trình duyệt này · Không ảnh hưởng roster</small><button class="rf" type="button" data-action="new"><span>Chuyến đi mới</span></button></div></div>`;
  root.dataset.view=state.view;
  const hand=root.querySelector('.cg-hand');if(hand)hand.scrollLeft=handScroll;
  const map=root.querySelector('.cg-map-scroll'),stage=map?.querySelector('.current');if(stage)map.scrollLeft=Math.max(0,stage.offsetLeft-map.offsetLeft-map.clientWidth/2+stage.offsetWidth/2);
  if(hadFocus){
   const same=oldView===state.view&&focusData?root.querySelector(`[${focusData.name}="${focusData.value}"]:not(:disabled)`):null;
   const fallback=oldView===state.view&&state.view==='battle'?root.querySelector('.cg-ex:not(:disabled),.cg-end:not(:disabled)'):null;
   const first={map:'[data-node]:not(:disabled)',battle:'[data-action="keep"],.cg-ex:not(:disabled)',reward:'[data-reward]',event:'[data-recruit],[data-action="skip-event"]',rest:'[data-rest]:not(:disabled)',remove:'[data-remove]',defeat:'.cg-result-view [data-action="retry"]',victory:'.cg-result-view [data-action="new"]'};
   const next=oldView!==state.view?root.querySelector(first[state.view]):null;
   (same||fallback||next||root.querySelector('.cg-status'))?.focus({preventScroll:true});
  }
  save();
 }
 root.addEventListener('click',e=>{
  let x;
  if((x=e.target.closest('[data-node]')))chooseNode(+x.dataset.node);
  else if((x=e.target.closest('[data-card]')))useCard(+x.dataset.card);
  else if((x=e.target.closest('[data-switch]')))switchFront(+x.dataset.switch);
  else if((x=e.target.closest('[data-special]')))useSpecial(x.dataset.special);
  else if((x=e.target.closest('[data-reward]')))claimReward(x.dataset.reward);
  else if((x=e.target.closest('[data-recruit]')))recruit(x.dataset.recruit);
  else if((x=e.target.closest('[data-rest]')))rest(x.dataset.rest);
  else if((x=e.target.closest('[data-remove]'))){if(state.view==='remove'&&state.deck.length>1){state.deck.splice(+x.dataset.remove,1);completeStage();state.message='Đã loại thẻ khỏi bộ bài.';render();}}
  else if((x=e.target.closest('[data-action]'))){
   const a=x.dataset.action;
   if(a==='new'){if(state.view==='victory'||confirm('Bắt đầu chuyến đi mới? Tiến trình mini game hiện tại sẽ bị thay thế.'))newRun();}
   else if(a==='retry'&&state.battle){if(state.view==='defeat'||confirm('Đánh lại trận từ đầu với HP trước trận?')){const b=state.battle,s=b.checkpoint;state.party=clone(s.party);state.special=clone(s.special);startBattle(b.type,b.initialFoes||makeFoes(b.type==='boss'),s);}}
   else if(a==='redraw'&&state.view==='battle'&&state.battle.mulligan){const b=state.battle;b.pile=shuffle([...b.pile,...b.hand]);b.hand=[];draw(b,4);b.mulligan=false;state.message='Đã đổi bài. Chọn thẻ hoặc dùng EX.';render();}
   else if(a==='keep'&&state.view==='battle'&&state.battle.mulligan){state.battle.mulligan=false;state.message='Lượt của bạn: dùng thẻ và EX để đánh bại địch.';render();}
   else if(a==='end'&&state.view==='battle'&&!state.battle.mulligan){nextTurn();render();}
   else if(a==='ex'&&state.view==='battle')useEx();
   else if(a==='skip-reward')claimReward(null);
   else if(a==='reroll'&&state.view==='reward'&&state.rerolls>0){state.rerolls--;state.reward.offers=offers();state.message='Đã đổi các lựa chọn phần thưởng.';render();}
   else if(a==='skip-event'&&state.view==='event'){completeStage();render();}
   else if(a==='back-rest'&&state.view==='remove'){state.view='rest';render();}
  }
 });
 state=load();if(state)render();else newRun();

 // Reuse the existing Hoshino rig and pause it when the screen is not visible.
 const host=document.getElementById('cgSpine'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 function playerLibrary(){
  if(window.spine&&window.spine.SpinePlayer)return Promise.resolve();
  return new Promise((ok,no)=>{let s=[...document.scripts].find(x=>x.src.includes('Spine/spine-player-4.2.min.js'));
   if(!s){s=document.createElement('script');s.src='Spine/spine-player-4.2.min.js';s.addEventListener('load',ok,{once:true});s.addEventListener('error',no,{once:true});document.head.appendChild(s);}
   else{s.addEventListener('load',ok,{once:true});s.addEventListener('error',no,{once:true});}});
 }
 function syncSpine(){
  const active=screen.classList.contains('on')&&!document.hidden&&!motion.matches;
  if(spinePlayer){if(active)spinePlayer.play();else spinePlayer.pause();return;}
  if(!active||spineStarted||!host)return;spineStarted=true;
  playerLibrary().then(()=>new window.spine.SpinePlayer(host,{
   skeleton:'Spine/game/hoshino_swimsuit_spr.skel',atlas:'Spine/game/hoshino_swimsuit_spr.atlas',animation:'Idle_01',
   showControls:false,interactive:false,alpha:true,backgroundColor:'#00000000',premultipliedAlpha:true,
   viewport:{x:-480,y:480,width:860,height:860,padLeft:0,padRight:0,padTop:0,padBottom:0},
   success(p){spinePlayer=p;host.classList.add('ready');if(!screen.classList.contains('on')||document.hidden||motion.matches)p.pause();},
   error(){host.classList.remove('ready');}
  })).catch(()=>{host.classList.remove('ready');});
 }
 addEventListener('hashchange',syncSpine);document.addEventListener('visibilitychange',syncSpine);
 if(motion.addEventListener)motion.addEventListener('change',syncSpine);syncSpine();
})();
