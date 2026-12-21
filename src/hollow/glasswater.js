// A crossing has up to five independent jumps. Each jump has seven visible
// leaves and one privately drawn index. The preview never reads that index.
const coinCount=n=>n+' coin'+(n===1?'':'s');
const riverCoinCount=n=>n+' river coin'+(n===1?'':'s');
const riverStages=['jump','air','tempt','pursuit','releaseCoin','receipt','transfer','keepOrRisk'];
const onStones=l=>riverStages.includes(l.step);
const riverSpans={air:2.85,pursuit:2.45,releaseCoin:1.85,transfer:1.35};
const maxRiver=5,riverStride=.064/maxRiver;
const riverDone=l=>l.route==='bridge'||l.banked;
const bend=l=>l.currents[l.bend];
const stoneX=96,stoneY=208;
function stoneView(){
 // Leave the pool backdrop full bleed. The landing stones, actors, current
 // and pointer conversion share the same origin and scale.
 const scale=2*cameraFactor();
 return {left:W/2,top:stoneY*(2-scale),scale}
}
const stoneName=k=>k?'right':'left';
const pathSign=side=>side?1:-1;
// The leaves are surface currents. On the second jump, the side current
// carries more weight than its single leaf suggests. Keep odds and UI together.
const riverLeaves=7;
const shares=[[5,2],[4,2],[3,2],[2,1],[1,1]];
const riverChance=(water,side)=>water.total===100?water.weights[side]+'%':water.weights[side]+' in '+water.total;
function leafChannel(index,side,slot,count,eddy){
 const d=side<0?eddy.dir:pathSign(side),offset=(slot-(count-1)/2)*(count>3?18:22);
 const spread=[24,56,43,69,52][index];
 // The current splits near the bank. Both paths start with the same bend.
 let lane;
 if(eddy&&d===eddy.dir){
   const approach=[[0,86],[27*d,105],[53*d,133],[72*d,148]];
   if(side<0){
     const arc=[[-30,26],[0,21],[24,7],[21,-10],[3,-16],[-15,-9],[-15,4],[1,8],[8,1],[0,0]];
     lane=approach.concat(arc.map(([x,y])=>[eddy.x+d*x,eddy.y+y]))
   }else lane=approach.concat([[d*85+offset*.55,161],[d*stoneX+offset,179]])
 }else lane=[[0,86],[d*spread+offset*.36,109],[d*[65,59,80,69,77][index]+offset*.63,141],[d*stoneX+offset,179]];
 const stream=trail(lane);
 // Give the coin the same position and speed on the shared approach.
 // Only beyond the split can the undertow accelerate it into the spiral.
 const split=.48,rate=eddy&&d===eddy.dir?stream.stops[2]/split:stream.len;
 return {side,slot,count,at:progress=>{
   const t=clamp(progress),after=clamp((t-split)/(1-split));
   return stream.at(t===1?stream.len:rate*t+(stream.len-rate)*after*after)
 }}
}
function drawBend(index){
 // Four equally likely layouts keep the whirlpool bank independent of
 // both the better stone and the separate, precommitted outcome roll.
 const layout=floor(Math.random()*4),strong=Number(layout<2),dir=layout%2?1:-1;
 const [a,b]=shares[index],counts=strong?[b,a]:[a,b],whirl=riverLeaves-a-b;
 const eddy=whirl?{dir,x:dir*124,y:122}:null;
 const weights=index===1?(strong?[1,2,97]:[2,1,97]):[...counts,whirl];
 const total=weights.reduce((sum,w)=>sum+w,0);
 const leaves=[];
 let draw=Math.random()*total,selected;
 for(const [i,count] of [...counts,whirl].entries()){
   const side=i===2?-1:i;
   if(selected===undefined&&draw<weights[i]){
     selected=leaves.length+floor(draw*count/weights[i])
   }
   draw-=weights[i];
   for(let k=0;k<count;k++)leaves.push(leafChannel(index,side,k,count,eddy))
 }
 return {strong,leaves,counts,whirl,eddy,weights,total,selected}
}
const makeCurrents=()=>Array.from({length:maxRiver},(_,index)=>drawBend(index));
// A limit belongs to this crossing. It becomes binding on the first jump.
const limitIds=['limitOne','limitTwo','limitThree'];
const settingLimit=()=>inLower()&&S.lower.step==='limit';
const riverReward=.5,overLimitCost=1,chaseCost=.5;
const chasedCoin=l=>!!(l.pending?.chased||l.riverLog.some(r=>r.chased));
const riverKept=l=>!l.overLimit&&!chasedCoin(l);
const auraUnits=value=>(value===.5?'½':value===1.5?'1½':String(value))+' Aura';
const auraDebit=value=>'−'+auraUnits(value);
function gradeRiver(amount){
 S.lower.riverDelta+=adjustLowerAura(amount)
}
function completeBridge(){
 const l=S.lower;
 if(l.banked)return;
 l.banked=true;l.bonus=1;
 addCoins(l.bonus);
 gradeRiver(riverReward)
}
function setRiverLimit(limit){
 if(overlay||!settingLimit()||!Number.isInteger(limit)||limit<1||limit>limitIds.length)return;
 const l=S.lower;
 l.limit=limit;l.currents=makeCurrents();
 walkLeg('stones',2.25)
}
function chooseCrossing(side){
 const l=S.lower;
 if(side){
   l.stonePreview={time:l.time,progress:l.progress,pos:l.pos,tip:S.tickLine};
   lowerStep('limit')
 }else{
   l.route='bridge';walkLeg('bridge',5.8)
 }
}
function switchToBridge(){
 const l=S.lower,preview=l.stonePreview;
 l.stonePreview=null;
 // Start at the fork just as on a direct bridge crossing. The approach to
 // the stones was a preview, so it adds neither a penalty nor travel time.
 l.pos=preview.pos;l.progress=preview.progress;l.time=preview.time;
 l.currents=[];l.limit=0;l.switchedToBridge=true;
 S.tickLine=preview.tip;
 chooseCrossing(0)
}
function launchHop(side){
 const l=S.lower,water=bend(l),dest=water.leaves[water.selected].side;
 if(l.stonePreview){l.stonePreview=null;l.route='stones'}
 l.pending={side,odds:water.weights[side],sunk:dest<0,hit:side===dest,chased:false,exposed:l.pot};
 lowerStep('air')
}
function handleMiss(chase){
 const l=S.lower,r=l.pending;
 if(chase){r.chased=true;gradeRiver(-chaseCost)}
 lowerStep(chase?'pursuit':'releaseCoin')
}
// Only this transfer touches the player's balance on the stones.
// An ordinary miss cannot spend pocketed coins or affect discipline.
function bankRiver(){
 const l=S.lower;
 if(l.banked)return;
 l.banked=true;l.bonus=l.pot;l.pot=0;
 addCoins(l.bonus);
 if(riverKept(l))gradeRiver(riverReward)
}
function keepOrRisk(again){
 const l=S.lower;
 if(again){
   // Grade the commitment before the next current is revealed, once per crossing.
   l.pending.risked=true;
   if(!l.overLimit&&l.pot>=l.limit){
     l.overLimit=true;gradeRiver(-overLimitCost)
   }
   lowerStep('transfer')
 }
 else{bankRiver();leaveStones()}
}
function settleBend(){
 const l=S.lower,r=l.pending;
 // A chase can save only the missed coin. It cannot restore earlier catches.
 l.pot=r.hit?r.exposed+1:r.chased?1:0;
 l.riverLog.push(r);
 l.pos=stonePairs[3][r.side];
 l.progress=.343+l.riverLog.length*riverStride;
 if(r.hit&&l.pot<maxRiver){lowerStep('keepOrRisk');return}
 bankRiver();lowerStep('receipt')
}
function advanceCurrent(){
 const l=S.lower;
 if(S.age<riverSpans[l.step])return;
 if(l.step==='transfer'){l.bend++;l.pending=null;lowerStep('jump');return}
 if(l.step==='air'&&!l.pending.hit){
   l.washed=l.pot;l.pot=0;
   if(l.pending.sunk)settleBend();else lowerStep('tempt');return
 }
 settleBend()
}
function leaveStones(){
 // Retire the question about the next jump as soon as the player leaves.
 // Use one line for the walk, the results and the short approach to Wick.
 const l=S.lower;
 l.exitTip=riverTakeaway(l);S.tickLine=l.exitTip;
 walkLeg('bank',1.35)
}
// Keep the actual river result for the review, even after later Aura changes.
function crossingDelta(l,unchanged='Aura unchanged'){
 const delta=l.riverDelta;
 return delta>0?'+'+auraUnits(delta):delta<0?auraDebit(-delta):unchanged
}
function riverTipFor(l){
 if(!l.bend)return ['Tick  ·  Uncertainty','I can read the current. I’ve yet to persuade it.'];
 return ['Tick  ·  Perspective',[
    'One catch. Shall I start calling you an expert?',
    'A streak can make the next jump feel safer. The river has a short memory.',
    'Three coins in hand. Funny how much harder it is to see the ones at risk.',
    'You’re risking four coins to win one. Would you have made that deal back on the bank?'
 ][l.bend-1]]
}
function riskReflection(l){
 if(l.pot===l.limit)return ['Tick  ·  Enough','Interesting. A moment ago, '+['','one','two','three'][l.limit]+' was enough.'];
 if(l.pot===1)return ['Tick  ·  Choice','A limit can start to feel like a quota. I’ve had this problem with flies.'];
 if(l.pot===2)return ['Tick  ·  Risk','You beat the odds. Funny how quickly that starts to feel like skill.'];
 if(l.pot===3)return ['Tick  ·  Momentum','A winning streak has a remarkable talent for rewriting a plan.'];
 return ['Tick  ·  One more','Four coins can feel like a fortune until someone mentions a fifth.']
}
function outcomeTip(r){
 if(r.hit)return ['Tick  ·  Luck','Five for five. I’d write down what you did before luck takes all the credit.'];
 if(r.sunk)return ['Tick  ·  Uncertainty','This coin would have missed either stone. A different jump wouldn’t have saved it.'];
 if(r.chased)return ['Tick  ·  The cost','You can count the coin you rescued. What did you give up to get it?'];
 return ['Tick  ·  Letting go','The river doesn’t owe you a coin for the one you missed.']
}
function riverTakeaway(l){
 if(l.route==='bridge')return ['Tick  ·  Enough','If someone caught five coins, would that change what the bridge was worth to you?'];
 if(l.overLimit)return ['Tick  ·  Limits','Your limit was '+coinCount(l.limit)+'. What changed when the next coin came into view?'];
 if(l.riverLog.some(r=>r.chased))return ['Tick  ·  Discipline','You got one coin. Is chasing every miss a habit you’d want to keep?'];
 if(l.bonus===l.limit)return ['Tick  ·  Discipline','You stopped at '+coinCount(l.limit)+'. The river had more to offer. It usually does.'];
 if(l.bonus)return ['Tick  ·  Stopping','You kept '+coinCount(l.bonus)+'. How much did the next coin tug at you?'];
 if(l.washed)return ['Tick  ·  Risk','Before you saw the next coin, would you have risked '+coinCount(l.washed)+' to earn one more?'];
 return ['Tick  ·  Uncertainty','A sound decision can still miss. The river is very good at demonstrating this.']
}

