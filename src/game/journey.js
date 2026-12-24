const colors={paper:'#fff8e4',mint:'#99eee3',gold:'#ffd475',blue:'#97d8ff',fog:'#bdd0e3',red:'#ff987a'};
const {paper,mint,gold,blue,fog,red}=colors;
const track=[[357,874],[391,836],[401,798],[375,757],[367,693],[366,619],[380,595],[463,594],[527,578],[548,557],[518,534],[442,497],[442,470],[480,440],[550,414],[566,389],[529,356],[434,319],[370,293],[359,258],[353,218],[327,195]];
const other=[[315,837],[347,790],[344,735],[340,674],[341,618],[328,585],[246,543],[163,506],[173,462],[188,438],[100,395],[106,362],[218,316],[325,280],[379,237],[403,196]];
// Resampling the curves by length keeps the pace consistent through turns.
function trail(points){
 const f=curve(points.map(([x,y],i)=>[i,x,y])), path=[[0,...points[0]]], stops=[0];
 let len=0,prev=points[0];
 for(let i=1;i<=(points.length-1)*24;i++){
  const pt=f(i/24);len+=hypot(pt[0]-prev[0],pt[1]-prev[1]);
  path.push([len,...pt]);prev=pt;if(i%24===0)stops.push(len)
 }
 return {len,stops,at(d){
   if(d<=0)return points[0].slice();if(d>=len)return points[points.length-1].slice();
   let a=0,b=path.length-1;
   while(b>a+1){const mid=(a+b)>>1;if(path[mid][0]>d)b=mid;else a=mid}
   const p=path[a],q=path[b],u=(d-p[0])/(q[0]-p[0]);
   return [mix(p[1],q[1],u),mix(p[2],q[2],u)]
 }}
}
const road=trail(track),foe=trail(other),end=road.len;
const pass=road.stops[9],ledge=road.stops[18];
// Cinder keeps moving during Pip’s first demonstration. Replays give him no extra distance.
const shortcutDuration=fullTrail?4.4:3.72;
const levels=['Restless','Unbothered','Fairly Lit','Locked In','At Max'];
const fork=featherRoute?road.stops[12]:ledge;
const riskIndex=featherRoute?3:4;
const goals=['Starting lanterns','First climb','Lantern pattern',...(featherRoute?['Coinax’s shortcut','Last climb']:['Last climb','Final choice'])];
// Leave all approach pickups in place. Space the six ridge coins along
// the actual walking route so the labels and the pickups use one count.
const coinsAt=Array.from({length:fullTrail?6:10},(_,i)=>ledge*(.056+i*.1));
if(fullTrail){
 const count=6;
 for(let i=0;i<count;i++)coinsAt.push(mix(fork,ledge,(i+.5)/count))
}
// The regular fourth position falls behind the lantern pillar on the turn.
// Move both its drawing and its pickup to the first open paving stone.
coinsAt[3]=road.stops[7]+6;
const pipPenalty=2;
const ridgeCoins=coinsAt.filter(d=>d>fork).length;
const featherPrize=50,windCount=100;
const featherIds=fullTrail?['featherLeft','featherInnerLeft','featherCenter','featherInnerRight','featherRight']:['featherLeft','featherRight'];
const featherWin=stake=>fullTrail?featherPrize:2*stake;
// The same indices drive the physical row, prompts, input and hints.
const lampIds=['left','center','right'],lampNames=['Left','Center','Right'];
const patterns=[
 [0,2,1, 0,0,2,1], [1,0,1, 2,0,2,1], [2,1,1, 0,2,0,2],
 [1,2,0, 1,0,2,2], [2,0,2, 1,1,0,1], [0,1,2, 0,2,1,0]
];
// A short rest separates the first three flashes from the last four.
const phraseBreak=3,flashLength=.56;
const flashStarts=patterns[0].map((_,i)=>.5+.88*i+(i>=phraseBreak?.38:0));
const patternDuration=flashStarts[flashStarts.length-1]+flashLength+.38;
function flashIndex(){
 return flashStarts.findIndex(start=>S.age>=start&&S.age<start+flashLength)
}
const firstPattern=floor(Math.random()*patterns.length);
const drafts=[[.108,.34,.551,.79],[.09,.31,.617,.84],[.152,.36,.61,.828]];
let S,overlay='',hover='',held=false,pointer=null,session=0;
const moving=()=>inLower()?lowerMoving():['trail','return','gate','watch','rolling','glide','climb'].includes(S.phase);
const wind=()=>S.phase==='trail'&&!S.freshFork&&drafts[session%3].some(a=>S.d>=a*end&&S.d<(a+.074)*end);
// Preserve the first walk with the cub. Above the second Aura level the reward grows faster,
// including on half ranks. The separation check and meter use the same reach.
function auraReach(energy){
 const tier=clamp(energy,1,levels.length);
 if(tier<=2){
  const x=tier-1;
  return 48+8*x+4*x*x
 }
 const earned=tier-2;
 return 60+31*earned+earned*earned
}
// At Max is awarded after the final sprint. Scale the track to the last
// sprintable half rank so the early meter keeps its original size.
const meterCapacity=Math.ceil(auraReach(levels.length-.5));
const safeGap=()=>fullTrail?auraReach(S.energy):72;
const rangeWidth=()=>fullTrail?clamp(safeGap()/meterCapacity):1;
function glowRadius(){
 if(!fullTrail)return 44+72*.48;
 const tier=clamp(S.energy,1,levels.length);
 if(tier<=2)return 52+4.7*(tier-1)**2;
 const earned=tier-2;
 return 56.7+26.3*earned+earned*earned
}
const light=()=>clamp(1-S.gap/safeGap());
const aura=()=>S.energy;
function auraLabel(level=rank()){
 return level==='At Max'?'Aura at Max':'Aura at '+level
}
const rank=()=>levels[Math.max(0,floor(S.energy)-1)];
const blown=()=>S.outcome==='gust';
const atEnd=()=>['choice','feathers','rolling','windResult','glide','steps','climb','summit','finish'].includes(S.phase);
// In the full story Cinder leaves on the first signal. Separate his head
// start from the player's travel clock and cap it while the player reads.
const cinderEvents=fullTrail?[
 {text:'Left while one lantern was still blue',change:-1},
 {text:'Skipped Pip’s trial',change:0}
]:[
 {text:'Waited for both lanterns',change:1},
 {text:'Took the shortcut past Pip',change:-1}
];
const cinderStartingAura=fullTrail?2:1;
function cinderAura(){
 return S.cinder.log.reduce((total,step)=>total+step.change,cinderStartingAura)
}
const cinderRank=()=>levels[cinderAura()-1];
// Give Cinder a head start under the arch. Stop behind the keystone
// while the player reads, without advancing the journey clock.
const cinderTrip=27;
const gateLead=cinderTrip*mix(foe.stops[2],foe.stops[3],.25)/foe.len;
const cinderMoving=()=>S.phase==='watch'&&S.cinder.headStart<shortcutDuration||
 fullTrail&&S.phase==='gate'&&S.litAt.length===1;
const cinderClock=()=>S.time+S.cinder.headStart+(S.cinder.lead||0);
const cinderDistance=()=>foe.len*clamp(cinderClock()/cinderTrip);
// The final climb has a fixed duration. At the steps we know whether to
// give Tick his reflection here to leave room for Cinder or the crown at the bell.
const cinderFirst=(remaining=0)=>fullTrail&&cinderClock()+remaining>cinderTrip+1e-6;
const cinderAtBell=()=>S.phase==='summit'&&cinderFirst();
const rate=()=>(S.phase==='trail'||pacing())&&held;
const warn=()=>(S.phase==='trail'||pacing())&&light()<.4&&!wind();
const atPipPrompt=()=>S.phase==='pass'||S.phase==='retry';
const atPass=()=>atPipPrompt()||S.phase==='watch'||S.phase==='echo';
const firstLightDelay=.6,betweenLights=2.4;
// Continue starts the two lanterns. Only a fresh sprint input starts the climb.
const atStart=()=>S.time===0&&S.d===0;
// Time the second change from the moment the left lantern turns gold.
const lightAge=side=>S.litAt[side]===undefined?-1:S.clock-S.litAt[side];
const sequence=()=>patterns[(firstPattern+session)%patterns.length];
function highlight(){
 if(S.phase==='watch'){
  const step=flashIndex();
  return step<0?-1:sequence()[step]
 }
 return S.phase==='echo'&&S.clock-S.lastTap<.27?S.lastSide:-1
}
function reset(){
 held=false;pointer=null;overlay=''
 S={phase:'intro',takes:[],litAt:[],cinder:{log:[],headStart:0,lead:0},d:0,gap:0,time:0,energy:1,marks:[],coins:0,picked:0,coinAt:-10,atRisk:0,freshFork:false,decisionTime:0,previousBest:null,winningSide:-1,selectedSide:-1,climbAt:0,climbFrom:0,outcome:'',die:0,delta:0,waiting:true,separated:false,breaks:0,clock:0,age:0,auraAt:-10,
    flash:-10,message:'',before:0,stamp:0,pipMisses:0,pipLoss:0,pipFlightAt:null,answers:[],patternEnd:-1,lastTap:-10,lastSide:-1};
 if(fullTrail)initLower();
 refreshTick()
}
function phase(next){
 held=false;pointer=null;S.phase=next;S.age=0;
 refreshTick()
}
function announce(msg){if($('state').textContent!==msg)$('state').textContent=msg}
function mark(clean){
 const before=S.energy,decision=S.marks.length===riskIndex;
 // Pip gates progress only. Coinax is scored before the draw.
 const pip=fullTrail&&S.marks.length===2;
 const change=pip?0:decision?(clean?(fullTrail?.5:0):-1):fullTrail?(clean?.5:-.5):(clean?1:-1);
 const floorValue=fullTrail?(decision&&!clean?0:1):Math.min(before,decision?0:1);
 S.energy=clamp(before+change,floorValue,levels.length);
 S.delta=S.energy-before;if(S.delta)S.auraAt=S.clock;
 if(fullTrail)(S.shrineDeltas??(S.shrineDeltas=[]))[S.marks.length]=S.delta;
 S.marks.push(clean);S.flash=S.clock;
 S.message=S.delta>0?'Aura up · '+rank():S.delta<0?'Aura down · '+rank():'Aura held';
}
// Inspecting a route never charges Aura or adds a decision to the log.
function canSwitchRoute(){
 if(!fullTrail)return false;
 if(S.phase==='feathers')return true;
 if(!inLower())return false;
 const l=S.lower;
 return !!l.stonePreview&&(settingLimit()||l.step==='jump'||l.step==='walk'&&l.leg==='stones')
}
function switchRoute(){
 if(overlay||!canSwitchRoute())return;
 hover='';
 if(inLower())switchToBridge();
 else{
   S.winningSide=-1;
   walkTogether()
 }
}
function walkTogether(){
 mark(true);S.outcome='kept';
 if(fullTrail)phase('windResult');else if(featherRoute)resumeRidge();else startClimb()
}
function choose(risk){
 if(overlay||S.phase!=='choice')return;
 S.gap=0;S.atRisk=S.coins;
 if(risk&&featherRoute){
   // Draw once before the player picks. In the full journey winds 0–4
   // each lift one feather. All remaining winds lift none.
   const windIndex=floor(Math.random()*(fullTrail?windCount:2));
   S.winningSide=windIndex<featherIds.length?windIndex:-1;
   phase('feathers')
 }else if(risk){mark(false);phase('rolling')}
 else walkTogether()
}
function pickFeather(side){
 if(overlay||S.phase!=='feathers'||!Number.isInteger(side)||side<0||side>=featherIds.length)return;
 S.selectedSide=side;mark(false);phase('rolling')
}
function resumeRidge(){
 S.gap=0;S.freshFork=true;S.waiting=true;phase('trail')
}
function startClimb(){
 S.climbFrom=S.d;S.climbAt=S.time;phase('climb')
}
function climbTime(fast=blown()){return fast?(featherRoute?2.85:1.03):3.75}
function finishTenths(fast){return round((S.decisionTime+climbTime(fast))*10)}
function choicePrompt(){
 const best=S.previousBest,fast=finishTenths(true),walk=finishTenths(false);
 if(fullTrail)return 'Coinax offers a 1 in '+windCount+' chance at '+featherPrize+' coins.';
 if(featherRoute)return 'Take Coinax’s shortcut?';
 if(best!==null&&fast<best&&walk>=best)return 'Risk '+S.coins+' coins to beat your '+seconds(best)+' best?';
 if(best!==null&&walk<best)return 'Walking beats your '+seconds(best)+' best. Risk '+S.coins+' coins?';
 return 'Risk '+S.coins+' coins to finish '+seconds(walk-fast)+' faster?'
}
function startLeg(){
 S.gap=0;S.separated=false;S.waiting=true;phase('trail')
}
// Sprint and Replay cannot start the first demonstration.
function playPattern(source){
 if(overlay)return;
 if(!(atPipPrompt()&&source==='pipContinue'||S.phase==='echo'&&source==='replay'))return;
 S.answers=[];phase('watch')
}
function tap(side){
 if(overlay||S.phase!=='echo'||!Number.isInteger(side)||!lampIds[side])return;
 sound.score.fx('pip-'+lampIds[side]);
 S.answers.push(side);S.lastTap=S.clock;S.lastSide=side;
 if(S.answers.length!==sequence().length)return;
 // Grade a complete attempt. A miss leaves the player at Pip with the same pattern.
 if(S.answers.some((v,i)=>sequence()[i]!==v)){
   S.pipMisses++;
   if(S.pipMisses===1){
     S.pipLoss=Math.min(pipPenalty,S.coins);
     S.coins-=S.pipLoss;S.coinAt=S.clock
   }
   phase('retry');return
 }
 S.patternEnd=S.clock;mark(true);startLeg()
}
function startAction(){
 if(S.welcome){closeTrailGuide();return}
 if(denPlaying())return;
 if(overlay){if(cinema&&S.phase==='finish'){toggle(overlay);return}overlay='';held=false;return}
 if(inLower()){lowerAction();return}
 switch(S.phase){
  case 'intro':phase('atGate');break;
  case 'atGate':phase('gate');break;
  case 'gate':
   if(fullTrail&&S.litAt.length){
     mark(S.litAt.length===2);startLeg()
   }
   return;
  case 'lost':S.before=S.d;phase('return');break;
  case 'windResult':
    if(blown()){S.climbAt=S.time;phase('glide')}else resumeRidge();
    break;
  case 'steps':startClimb();break;
  case 'summit':
    S.bellArrival={cub:cinderAtBell()&&!low?cubAnswer(S.age).distance:0,rival:cinderAtBell()};
    logRun();phase('finish');sound.score.bell();break;
  case 'finish':if(cinema)startFromBeginning();else{current=null;session++;reset()}break;
 }
}
// Automatic travel runs on the original course clock. Slow just that clock
// during walks so the extra reading time never changes a leg's score.
const walkSpeed=.75,minimumWalkSeconds=3;
function travelRate(){
 if(!fullTrail)return 1;
 if(inLower()){
   const l=S.lower;
   // The short approach to the first coin has no new tip to read.
   if(l.step==='walk'&&l.leg==='opening')return 1;
   if(l.step==='walk')return Math.min(walkSpeed,l.span/minimumWalkSeconds);
   if(l.step==='invite'||l.step==='regroup')return walkSpeed;
 }else if(S.phase==='return'||S.phase==='climb')return walkSpeed;
 return 1
}
function tick(frameSeconds){
 if(overlay)return;
 S.clock+=frameSeconds;
 const dt=frameSeconds*travelRate();
 S.age+=dt;
 if(inLower()){tickLower(dt);return}
 if(S.phase==='gate'){
   if(!S.litAt.length&&S.age>=firstLightDelay){
     S.litAt.push(S.clock);
     if(fullTrail)S.cinder.log.push(cinderEvents[0])
   }else if(S.litAt.length===1){
     if(fullTrail){
       const lead=gateLead*clamp(lightAge(0)/betweenLights);
       const firstStep=gateLead*.23/betweenLights;
       if(S.cinder.lead<firstStep&&lead>=firstStep)S.tickLine=firstStepAside;
       S.cinder.lead=lead
     }
     if(lightAge(0)>=betweenLights){
       S.litAt.push(S.clock);
       if(!fullTrail){S.cinder.log.push(cinderEvents[0]);mark(true);startLeg()}
     }
   }
   return
 }
 if(S.phase==='watch'){
  // Showing the same lights again never gives Cinder another shortcut.
  S.cinder.headStart=Math.min(shortcutDuration,S.cinder.headStart+dt);
  if(S.age>=patternDuration)phase('echo');
  return
 }
 if(S.phase==='rolling'){
  if(S.age>=1.85){
    if(featherRoute)S.outcome=S.selectedSide===S.winningSide?'gust':'lost';
    else {S.die=1+floor(Math.random()*6);S.outcome=S.die>=4?'gust':'lost'}
    S.coins=blown()?featherWin(S.atRisk):0;
    S.coinAt=S.clock;
    if(fullTrail){
      if(blown())S.marks.push(null);
      phase('windResult')
    }else if(featherRoute&&!blown())resumeRidge();
    else {
      if(featherRoute)S.marks.push(null); // The gust bypassed the remaining leg.
      startClimb()
    }
  }
  return
 }
 if(S.phase==='glide'){
   S.time=S.climbAt+Math.min(S.age,2.85);
   S.d=mix(fork,ledge,range(S.age,0,2.85));
   if(S.age>=2.85){S.d=ledge;phase('steps')}
   return
 }
 if(S.phase==='climb'){
   const span=fullTrail?climbTime(false):climbTime();
   S.time=S.climbAt+Math.min(S.age,span);
   S.d=mix(S.climbFrom,end,range(S.age,0,span));
   if(S.age>=span){S.d=end;phase('summit')}
   return
 }
 if(!moving())return;
 // Neither traveler moves until the player begins the first sprint.
 if(S.waiting){if(!held)return;S.waiting=false;S.freshFork=false}
 S.time+=dt;
 if(S.phase==='return'){
   const pct=range(S.age,.04,1.36);
   S.d=Math.max(featherRoute&&S.marks.length>3?fork:S.marks.length>1?pass:0,S.before-92*pct);S.gap=safeGap()*(1-pct);
   if(S.age>=1.64){S.waiting=true;phase('trail');S.message='Together again';S.flash=S.clock}
   return
 }
 const together=wind(),pace=held?(together?76:63):0;
 const first=S.marks.length===1,stop=first?pass:featherRoute&&S.marks.length===3?fork:ledge;
 // Once the player stops at a checkpoint, the rest of the frame cannot
 // drain the cub's remaining range. Releasing still allows a full catch-up.
 const movingTime=pace?Math.min(dt,Math.max(0,stop-S.d)/pace):dt;
 S.d=Math.min(stop,S.d+dt*pace);
 // Pip lands just before the prompt, even on a continuous tailwind.
 // The animation runs only once if the player stops or comes back for the cub.
 if(fullTrail&&first&&S.d>=pass-90&&S.pipFlightAt===null)S.pipFlightAt=S.clock;
 if(S.picked<coinsAt.length&&S.d>=coinsAt[S.picked]){
   S.picked++;S.coins++;S.coinAt=S.clock
 }
 S.gap=clamp(S.gap+movingTime*(held&&!together?28:together&&held?-28:-39),0,safeGap());
 if(S.gap>=safeGap()){S.separated=true;S.breaks++;phase('lost');return}
 if(S.d>=stop){
   S.stamp=S.gap;
   if(first){
     mark(!S.separated);S.cinder.log.push(cinderEvents[1]);phase('pass')
   }else if(stop===fork){
     if(!featherRoute)mark(!S.separated);
     else {S.flash=S.clock;S.message=''}
     if(persistent)loadScores();
     S.previousBest=fastestTime();S.decisionTime=S.time;
     phase('choice')
   }else {
     // The flight skips this leg. A recovery walk cannot reroll the grade.
     if(fullTrail&&S.outcome==='lost')S.marks.push(null);
     else mark(!S.separated);
     S.gap=0;if(fullTrail)phase('steps');else startClimb()
   }
 }
}
function update(dt){
 if(overlay==='takes')volume.time+=dt;
 while(dt>0.000001){const h=Math.min(1/90,dt);tick(h);dt-=h}
 if(['choice','pass','watch'].includes(S.phase))S.gap=S.stamp*(1-range(S.clock-S.flash,0,.74));
 if(S.phase==='finish')S.gap=0
}

