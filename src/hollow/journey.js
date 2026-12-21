// A retry revisits just the missed bend. It can recover coins, never regrade Aura.
const inLower=()=>S.phase==='lower';
const inputScene=()=>S.welcome?'welcome':inLower()?S.lower.step:S.phase;
const lowerGoals=['First bend','Lantern signal','Path to Glasswater','Wick’s lantern'];
const lowerAdvice=[
 'Keep walking to pick up the coin. If you sprint, you’ll run past it.',
 'Wait for the lantern to turn gold. You’ll pick up the coin when you leave.',
 'Keep the cub in your light all the way to Glasswater. Release at the white mark, let him catch up, then sprint again.',
 'Three sparks lit the lamp. The fourth is for the next traveler.'
];
const lowerPair=()=>inLower()&&['bend','signal','river','jump','tempt','keepOrRisk','offer'].includes(S.lower.step);
const pacing=()=>inLower()&&S.lower.step==='pace';
const gathering=()=>inLower()&&S.lower.step==='wick';
const holdAction=()=>S.phase==='trail'||pacing()||gathering();
const lowerMoving=()=>['walk','wait','invite','regroup','pace','shrinePan'].includes(S.lower.step)||!!riverSpans[S.lower.step]||gathering()&&held;
const hollowGoldAt=1.65;
const lightsAt=[.62,1.32,2.04];
// Wick pays for placing the sparks. Settle the job once at the final choice.
const wickPayout=leaveLast=>leaveLast?3:4;
const wickCount=()=>S.lower.marks[3]===false?4:lightsAt.filter(t=>S.lower.charge>=t).length;
const onFoot=()=>inLower()&&['pace','separated','regroup'].includes(S.lower.step);
const trails={
 opening:trail([[343,2098],[312,2082],[284,2060]]),
 start:trail([[284,2060],[266,2042],[248,1994],[291,1938]]),
 oak:trail([[291,1938],[331,1909],[375,1881],[393,1824],[373,1780],[417,1755],[459,1717]]),
 woods:trail([[459,1717],[423,1754],[375,1779],[267,1722],[127,1678],[91,1635],[115,1596],[210,1540],[275,1498],[254,1439],[251,1390],[276,1336]]),
 bridge:trail([[276,1336],[198,1296],[153,1250],[116,1190],[121,1124],[189,1071],[272,1048],[370,1021]]),
 stones:trail([[276,1336],[376,1293],[490,1247]]),
 bank:trail([[477,1098],[461,1066],[370,1021]]),
 rise:trail([[370,1021],[406,966],[399,944]]),
 gate:trail([[399,944],[375,917],[357,874]])
};
// The right column is painted into the atlas. The second column is sampled
// from the same rocks. Both columns have identical hit areas.
const stonePairs=[[[392,1208],[506,1208]],[[360,1162],[477,1162]],[[386,1127],[500,1127]],[[360,1098],[477,1098]]];
const legEnd={opening:.023,start:.076,oak:.17,woods:.31,bridge:.43,stones:.343,bank:.43,rise:.46,gate:.49};
function journeyProgress(){
 if(!inLower())return .49+.51*S.d/end;
 const l=S.lower;
 if(l.step==='walk'||onFoot())return mix(l.progress,legEnd[l.leg],legFraction());
 if(l.step==='air')return l.progress+riverStride*clamp(S.age/riverSpans.air);
 if(l.step==='tempt'||l.step==='pursuit'||l.step==='releaseCoin')return l.progress+riverStride;
 return l.progress
}
const legFraction=()=>clamp((onFoot()?S.lower.elapsed:S.age)/S.lower.span);
function initLower(){
 S.phase='lower';
 if(!riverPractice)openChapter();
 
 S.lower={step:'begin',time:0,joined:false,earned:[false,false],marks:[],retry:false,
  leg:'opening',span:1,elapsed:0,progress:0,pos:trails.opening.at(0),bend:0,route:'',bonus:0,pot:0,washed:0,limit:0,overLimit:false,riverDelta:0,banked:false,
  lostOnWay:false,escortDelta:0,charge:0,backFrom:0,currents:[],riverLog:[],pending:null};
 if(riverPractice){
   Object.assign(S.lower,{step:'river',leg:'woods',pos:trails.woods.at(Infinity),progress:.31,joined:true,earned:[true,true],marks:[true,true,true]});
   S.coins=3;S.energy=2
 }
}
function lowerStep(name){
 S.lower.step=name;S.age=0;held=false;pointer=null;hover='';
 refreshTick()
}
function walkLeg(leg,duration){
 const l=S.lower;
 l.leg=leg;l.span=duration;l.elapsed=0;
 if(leg==='bank')trails.bank=trail([l.pos,[l.pos[0]<410?344:461,1066],[370,1021]]);
 S.waiting=true;S.gap=0;
 lowerStep(l.joined&&!['bridge','stones','bank'].includes(leg)?'pace':'walk')
}
function addCoins(n){
 if(n>0){S.coins+=n;S.coinAt=S.clock}
}
function adjustLowerAura(amount){
 const before=S.energy;
 S.energy=clamp(before+amount,1,levels.length);
 S.delta=S.energy-before;
 if(S.delta)S.auraAt=S.clock;
 return S.delta
}
function keepRule(index,ok){
 const l=S.lower;
 if(l.marks[index]===undefined){
   l.marks[index]=ok;
   // Keeping the cub close earns a coin. The next positive Aura change
   // belongs to the river decision, never to arriving at the fork.
   const escort=index===2;
   const delta=adjustLowerAura(!ok?-.5:escort?0:.5);
   if(escort)l.escortDelta=delta;
   S.flash=S.clock;
   if(escort&&ok)addCoins(1);
   if(index===3)addCoins(wickPayout(ok));
 }
 if(index<2&&ok&&!l.earned[index]){l.earned[index]=true;addCoins(1)}
}
function retryBend(){
 const l=S.lower;
 l.retry=true;
 const first=!l.earned[0];
 l.leg=first?'opening':'start';
 l.pos=trails[l.leg].at(Infinity);l.progress=legEnd[l.leg];
 lowerStep(first?'bend':'signal')
}
function trustAnswer(index,ok){
 const l=S.lower;
 keepRule(index,ok);
 if(l.retry&&!ok){lowerStep('miss');return}
 if(index===0)walkLeg('start',ok?3:1.5);
 else walkLeg('oak',3.65)
}
function lowerPick(side){
 if(overlay||!lowerPair()||!(side===0||side===1))return;
 const l=S.lower;
 switch(l.step){
 case 'bend':trustAnswer(0,side===0);break;
 case 'signal':if(side===1)lowerStep('wait');else trustAnswer(1,false);break;
 case 'river':chooseCrossing(side);break;
 case 'jump':launchHop(side);break;
 case 'tempt':handleMiss(side===1);break;
 case 'keepOrRisk':keepOrRisk(side===1);break;
 case 'offer':finishWick(!side);break
 }
}
function finishWick(onPlan){
 const l=S.lower;
 l.wickLoss=S.energy>1;keepRule(3,onPlan);
 lowerStep('settled')
}
function lowerAction(){
 if(!inLower()||overlay)return;
 const l=S.lower;
 switch(l.step){
 case 'begin':walkLeg('opening',1.6);break;
 case 'oak':
   if(l.earned.every(Boolean))lowerStep('invite');
   else retryBend();
   break;
 case 'miss':retryBend();break;
 case 'joined':walkLeg('woods',7.8);break;
 case 'separated':l.backFrom=l.elapsed;lowerStep('regroup');break;
 case 'receipt':leaveStones();break;
 case 'crossed':if(riverPractice){session++;reset()}else walkLeg('rise',1.55);break;
 case 'settled':
   l.wickAge=S.age;
   lowerStep(low?'shrineTitle':'shrinePan');break;
 case 'shrinePan':lowerStep('shrineTitle');break;
 case 'shrineTitle':
   openChapter(true);
   walkLeg('gate',1.52);break
 }
}
function endLeg(){
 const l=S.lower;
 l.pos=trails[l.leg].at(Infinity);l.progress=legEnd[l.leg];S.gap=0;
 switch(l.leg){
   case 'opening':lowerStep('bend');break;
   case 'start':
     if(l.earned[1]){l.skipEntry=true;walkLeg('oak',3.65)}else lowerStep('signal');
     break;
   case 'oak':l.retry=false;lowerStep('oak');break;
   case 'woods':
     // Reaching the fork grades the whole escort once. Regrouping never
     // repeats the checkpoint or charges the player for another attempt.
     keepRule(2,!l.lostOnWay);lowerStep('river');break;
   case 'stones':lowerStep('jump');break;
   case 'bridge':case 'bank':
     if(l.route==='bridge')completeBridge();
     lowerStep('crossed');break;
   case 'rise':lowerStep('wick');break;
   case 'gate':l.step='complete';phase('atGate');S.waiting=true;break
 }
}
function tickPace(dt){
 const l=S.lower;
 if(S.waiting){if(!held)return;S.waiting=false}
 l.time+=dt;
 // A held sprint cannot carry the player into the next question. Wait for
 // the cub at the end of each leg before unlocking the new controls.
 if(l.elapsed>=l.span){
   S.gap=Math.max(0,S.gap-47*dt);
   if(!S.gap)endLeg();
   return
 }
 // A sprint can finish partway through a frame. Red is just a warning.
 const movingTime=held?Math.min(dt,l.span-l.elapsed):dt;
 if(held)l.elapsed=Math.min(l.span,l.elapsed+dt);
 S.gap=clamp(S.gap+movingTime*(held?28:-39),0,safeGap());
 if(S.gap>=safeGap()){
   if(l.leg==='woods')l.lostOnWay=true;
   S.breaks++;lowerStep('separated')
 }
}
function tickLower(dt){
 const l=S.lower;
 if(!lowerMoving())return;
 // Only the camera moves here. No travel time, pickups or progress.
 if(l.step==='shrinePan'){
   if(S.age>=revealDuration)lowerStep('shrineTitle');
   return
 }
 if(pacing()){tickPace(dt);return}
 if(gathering()){
   l.charge+=dt;
   // Stopping is automatic. The fourth spark always requires a new choice.
   if(wickCount()===3)lowerStep('offer');
   return
 }
 // Reading, drifting water and the camera move are untimed. Count a jump
 // once and charge only the extra journey back for a chase.
 if(riverSpans[l.step]){
   if(l.step==='air'&&S.age<=.58||l.step==='pursuit')l.time+=dt;
   advanceCurrent();return
 }
 if(l.step!=='invite')l.time+=dt;
 switch(l.step){
 case 'walk':if(S.age>=l.span)endLeg();break;
 case 'wait':if(S.age>=2)trustAnswer(1,true);break;
 case 'invite':if(S.age>=2.25){l.joined=true;lowerStep('joined')}break;
 case 'regroup':{
   const r=range(S.age,0,1.2);
   S.gap=safeGap()*(1-r);
   l.elapsed=mix(l.backFrom,Math.max(0,l.backFrom-.83),r);
   if(S.age>=1.35){S.waiting=true;lowerStep('pace')}
   break
 }
 }
}
function lowerArea(){
 const l=S.lower,p=journeyProgress();
 return p<.119?'The Hollow':p<.26?'The Old Oak':p<=.43?'Glasswater':'The Lookout'
}
function lowerChapter(){
 const l=S.lower;
 if(onStones(l))return 'JUMP '+(l.bend+1)+' OF 5';
 if(l.step==='crossed')return 'RIVER CROSSED';
 if(!l.joined)return 'EARN HIS TRUST';
 if(l.step==='joined')return 'CALL HIS MOTHER';
 if(['wick','offer','settled'].includes(l.step))return 'WICK’S LANTERN';
 return journeyProgress()<.415?'CROSS THE RIVER':'REACH THE SHRINE'
}
function lowerGrade(i){
 const l=S.lower;
 if(l.marks[i]===undefined)return 'Ahead';
 if(i===2)return l.marks[2]?'Stayed together':'Went back';
 if(i===3)return l.marks[3]?'Stopped at 3':'Used 4';
 return l.marks[i]?'Kept':l.earned[i]?'Recovered':'Missed'
}
const lowerSummary=()=>lowerGoals.map((v,i)=>v+' '+lowerGrade(i)).join('. ')+'. Glasswater '+waterGrade(S.lower)+'. ';
function waterGrade(l){
 if(l.route==='bridge')return l.banked?'Bridge  ·  '+crossingDelta(l):'Bridge';
 if(l.stonePreview)return 'Undecided';
 if(!l.route)return 'Ahead';
 const chased=chasedCoin(l);
 if(!chased&&!l.overLimit&&!l.banked)return 'Limit of '+l.limit;
 return (chased?'Chased':l.overLimit?'Over limit':'Kept limit')+'  ·  '+crossingDelta(l,'Minimum')
}

