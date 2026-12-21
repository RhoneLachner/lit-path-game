// The review belongs to this playthrough only. No decision data leaves the page.
let revealOutcomes=false;
function journalRows(){
 const l=S.lower,[walk,goldLight,close,leave]=l.marks;
 const finish=S.phase==='finish';
 const firstCoin=i=>l.marks[i]?'+1 coin':finish&&l.earned[i]?'+1 on retry':'Missed coin';
 const auraResult=i=>{
   const delta=S.shrineDeltas?.[i]??(S.marks[i]?.5:-.5);
   return delta===0?'Aura held':delta>0?'+½ Aura':'−½ Aura'
 };
 const rows=riverPractice?[]:[
   ['First bend',walk?'Walked':'Sprinted',walk,firstCoin(0)],
   ['Lantern',goldLight?'Waited for gold':'Left on blue',goldLight,firstCoin(1)],
   ['Cub',close?'Stayed close':'Went back',close,close?'+1 coin':l.escortDelta<0?'No coin, '+auraDebit(-l.escortDelta):'No bonus']
 ];
 if(l.route==='bridge')rows.push(['Glasswater','Bridge',true,l.riverDelta?'+1 coin, '+crossingDelta(l):'+1 coin']);
 else if(l.route==='stones'){
   rows.push(['Glasswater','Limit of '+coinCount(l.limit),riverKept(l),crossingDelta(l,'At minimum')]);
   l.riverLog.forEach(({side,hit,chased,sunk,risked},i)=>{
     const choice=(side?'Right':'Left')+(hit?risked?' · Risked '+(i+1):' · Kept '+(i+1):chased?' · Chased':sunk?'':' · Let go');
     const result=hit?(l.washed?'Washed away':'+1 coin'):chased?'+1 coin':sunk?'Sank':'Miss';
     rows.push(['Jump '+(i+1),choice,!chased&&!(risked&&i+1>=l.limit),result])
   })
 }
 if(leave!==undefined)rows.push(['Wick',leave?'Left one spark':'Used the last',leave,'+'+coinCount(wickPayout(leave))]);
 if(S.marks.length)rows.push(['Shrine gate',S.marks[0]?'Both gold':'One still blue',S.marks[0],finish?auraResult(0):S.marks[0]?'+½ Aura':'Left early']);
 if(S.phase==='finish'&&S.marks.length>=3){
   rows.push(['First climb',S.marks[1]?'Stayed close':'Went back',S.marks[1],auraResult(1)]);
   rows.push(['Pip',S.pipMisses?'Matched on try '+(S.pipMisses+1):'First try',null,S.pipLoss?'−'+coinCount(S.pipLoss):'No loss'])
 }
 if(S.outcome){
   const kept=S.outcome==='kept';
   rows.push(['Coinax',kept?'Walked':'Risked '+coinCount(S.atRisk),kept,
     kept?'+'+ridgeCoins+' on ridge':blown()?featherPrize+' coins':'Lost '+S.atRisk+', found '+ridgeCoins])
 }
 if(S.phase==='finish'&&S.marks[4]!=null)rows.push(['Ridge',S.marks[4]?'Stayed close':'Went back',S.marks[4],auraResult(4)]);
 return rows
}
function journalQuestion(){
 const l=S.lower;
 if(!revealOutcomes&&riverPractice)return 'Would you make the same choice again? Reveal the results to see what you earned.';
 if(!revealOutcomes)return 'Which choice would you repeat with the same information? Pick one before you look at the results.';
 if(l.overLimit)return 'You planned to stop at '+coinCount(l.limit)+'. Was there new information when you chose to continue, or did the reward feel closer?';
 if(l.riverLog.some(r=>r.chased))return 'You left the cub to recover a coin. If that coin had never been in sight, would the extra jump have seemed worth it?';
 if(l.washed)return 'You had '+coinCount(l.washed)+' before that last jump. What would you think of the same decision if the coin had landed?';
 if(l.riverLog.some(r=>!r.hit))return 'Did the missed opportunity feel like losing a coin you already owned?';
 if(S.outcome&&S.outcome!=='kept')return 'You risked '+coinCount(S.atRisk)+' on one feather. How would you judge the same decision if the wind had turned the other way?';
 if(l.marks[3]===false)return 'Using the last spark paid an extra coin. What would tell you it’s time to stop trading on a winning day?';
 if(l.route==='bridge')return 'The bridge paid exactly what you expected. What would you need to know to give up a certain gain for a chance at more?';
 if(riverPractice)return 'You stopped with '+coinCount(l.bonus)+'. How did setting your limit before the first jump change the way you felt about stopping?';
 return 'If the same decisions earned zero coins tomorrow, which rule would you still trust? What evidence would change your mind?'
}
function journalLine(){
 if(S.phase==='finish'&&current)return 'First choices shown     ·     '+auraLabel()+'     ·     '+coinCount(current.coins)+'     ·     '+seconds(current.time);
 const l=S.lower;
 return 'Glasswater  ·  '+(l.route==='bridge'?'Bridge':'Stepping stones')+(riverPractice?'     /     Practice':'     /     First choices shown')
}
function reviewStatus(kept){
 if(kept==null)return '—';
 return kept?'Kept':'Off plan'
}
function journalText(){
 return ['Decision review',journalLine(),...journalRows().map(([name,choice,kept,outcome])=>
  [name,choice,kept==null?'':reviewStatus(kept),revealOutcomes?outcome:''].filter(Boolean).join(', ')),journalQuestion()].join('. ')
}
function outlineButton(id,label,x,cy,w,bh){
 const hi=hover===id;
 buttonFace(g,x,cy-bh/2,w,bh,'choice',hi);
 word(label,x+w/2,cy,small?26:desktopType(wide&&S.phase==='finish'?19:23,16),hi?gold:paper,'center',w-18);
 control(id,x,cy-bh/2,w,bh,label)
}
function reviewActions(label,cy,bh){
 const gap=small?16:24,w=compact?330:(W-56-gap)/2,main=compact?382:w;
 const x=(W-w-main-gap)/2;
 outlineButton('journal','Review choices',x,cy,w,bh);
 button(x+w+gap,cy-bh/2,main,bh,label,null,false)
}
function showJournal(){
 const rows=journalRows(),w=small?W-42:900,rh=Math.min(small?46:39,floor((H-(small?435:377)-32)/rows.length));
 const h=(small?435:377)+rh*rows.length,x=(W-w)/2,y=(H-h)/2;
 rect(g,0,0,W,H,'#030c1adb');
 box(g,x,y,w,h,16,'#0a1821df','#ccded957',1);
 word(S.phase==='finish'?'Choices & outcomes':'Decision review',x+34,y+49,41,gold,'left',w-64,'title');
 word(journalLine(),x+35,y+95,small?22:20,fog,'left',w-70);
 const cols=[.04,.31,.58,.77,1],base=y+144;
 const cell=(str,i,yy,col,sz)=>word(str,x+w*cols[i],yy,sz,col,'left',w*(cols[i+1]-cols[i])-(i===3?24:14));
 ['Moment','Choice','Plan','Result'].forEach((str,i)=>cell(str,i,base,gold,small?22:19));
 rows.forEach(([name,choice,kept,outcome],k)=>{
   const yy=base+(k+1)*rh;
   line(g,[x+33,yy-rh/2,x+w-33,yy-rh/2],'#29465d',1.2);
   const sz=small?23:21;
   cell(name,0,yy,paper,sz);cell(choice,1,yy,paper,sz);
   cell(reviewStatus(kept),2,yy,kept==null?fog:kept?mint:red,sz);
   cell(revealOutcomes?outcome:'•••',3,yy,revealOutcomes?paper:'#6c889f',sz)
 });
 const end=base+(rows.length+.5)*rh;
 line(g,[x+33,end,x+w-33,end],'#597893',1.4);
 const cy=y+h-(small?78:66),bh=small?85:actionHeight;
 prose(journalQuestion(),x+35,(end+cy-bh/2)/2,w-70,small?26:24,small?117:100,paper,3);
 const bw=(w-92)/2;
 outlineButton('reveal',revealOutcomes?'Hide results':'Show results',x+34,cy,bw,bh);
 button(x+w-34-bw,cy-bh/2,bw,bh,'Back',null,false,'')
}

// Instructions live above the controls. Tick comments on the temptation.
function lowerCopy(){
 const l=S.lower,[first,second]=l.earned,both=first&&second;
 const reply=(task,detail,tip,hint,choices)=>({task,detail,tip,hint,choices});
 const patienceTip=['Tick  ·  Patience','The path is clear. The cub’s still catching up. Waiting feels longer when you can see the way.'];
 const bendTip=['Tick  ·  Intention','It’s surprisingly easy to make a good decision before you’re tempted to make a different one.'];
 const paceChoice=['Tick  ·  Momentum','Funny how winning can make the next risk feel smaller.'];
 const signalTip=['Tick  ·  Timing','Blue feels a lot like gold when you’re in a hurry.'];
 const oakTip=['Tick  ·  Trust','A good decision still makes sense even if you cover up the score.'];
 const recovery=['Tick  ·  Recovery','One bad step takes a second. Trying to undo it can take all afternoon.'];
 const paceTip=['Tick  ·  Discipline','Funny how fast a perfectly good plan can disappear when things speed up.'];
 const wickTip=['Tick  ·  Enough','It’s funny how often “enough” changes once you have it.'];
 const paceHint='Let go at the white mark. Wait for the bar to refill. Higher Aura gives you more time to sprint between rests.';
 switch(l.step){
 case 'begin':return reply('Earn two coins to light the lost cub’s way.','',
   ['Hi, I’m Tick.','I’ll be your guide.\nI study how people think under pressure.\nI also study flies.'],
   'Select Start the trail. You’ll stop at the first choice.');
 case 'bend':return reply(l.retry?'Back at the bend. Which pace?':'There’s a coin ahead. Walk or sprint?',
   'You need this coin to light the cub’s way.',bendTip,lowerAdvice[0],
   [['Keep walking','','walk'],['Sprint','','sprint']]);
 case 'signal':return reply('The lantern is blue. When will you continue forward?',
   'Blue means the path is dark. Gold lights the way.',first&&!l.retry?paceChoice:signalTip,lowerAdvice[1],
   [['Go on blue','Leave now','blue'],['Wait for gold','2 seconds','gold']]);
 case 'wait':return reply(S.age>=hollowGoldAt?'The lantern turned gold.':'The lantern is changing…','',S.tickLine,'It turns gold on its own.');
 case 'oak':return both?
   reply('Lower your lantern to earn the cub’s trust.','Your two coins lit it. You keep both.',oakTip,'Lower your lantern once. The cub will walk over to you.'):
   reply('The cub needs light to follow you.',(S.coins?'One more coin lights':'Two coins light')+' the lantern. You keep the coins.',recovery,
   'Retry takes you back to the missed choice. '+lowerAdvice[first?1:0]);
 case 'miss':return reply(first?'You left while the lantern was blue.':'You ran past the coin.',
   first?'Wait for gold on your next try.':'The coin is still at the bend.',recovery,lowerAdvice[first?1:0]);
 case 'invite':return reply('The cub sees your light.','',S.tickLine,'He’ll come to you on his own.');
 case 'joined':return reply('Lead the cub to the bell to call his mother.','Hold to sprint. Release to let the cub catch up.',
   ['Tick  ·  Aura','The bigger your Aura, the farther ahead you can sprint without losing the cub.\nYour Aura grows when you stay true to your intentions.'],paceHint);
 case 'pace':{
   const place={woods:'Glasswater',rise:'the Lookout',gate:'the Shrine'}[l.leg];
   const msg=l.elapsed>=l.span?'Waiting for the cub…':held&&light()<.4?'Release now! The cub is falling behind.':
      !held&&light()<.8?'Let the cub catch up.':'Hold to sprint. Release to let the cub catch up.';
   // Short connectors carry the previous insight all the way to the next stop.
   const tip=l.leg==='woods'?(l.lostOnWay?paceTip:patienceTip):
     S.tickLine;
   const detail=l.leg==='woods'&&!l.lostOnWay?'Keep the cub close all the way to Glasswater to earn 1 coin.':S.waiting?'Next stop  ·  '+place:'';
   return reply(msg,detail,tip,paceHint)
 }
 case 'separated':return reply('Go back for the cub.','You keep your coins.',recovery,paceHint);
 case 'regroup':return reply('Returning to the cub…','',S.tickLine,paceHint);
 case 'river':return reply('How will you cross Glasswater with the cub?','',
   ['Tick  ·  Opportunity','Funny how a perfectly good bridge loses its appeal the moment you see gold.'],
   'The bridge guarantees one coin. On the stones, choose a stopping point before you jump. You can earn the same Aura either way. Your original '+coinCount(S.coins)+' stay safe.',
   [['Bridge','1 coin guaranteed','bridge'],['Stepping stones','0-5 coins','stones']]);
 case 'limit':return reply('How many coins will be enough for you?',
   'Stop at your limit or sooner. Let missed coins go.',
   ['Tick  ·  Intention','It’s easier to decide when to stop before the first catch.'],
   'Choose the most river coins you’ll try for. You can stop early. Keep your limit and let missed coins go to earn ½ Aura.',
   [1,2,3].map(n=>[coinCount(n),'','']));
 case 'jump':{
   const water=bend(l),[left,right]=water.counts;
   const explanation=l.pot
     ?'If you miss, you lose '+riverCoinCount(l.pot)+'. Your original '+coinCount(S.coins)+' are safe.'
     :'The coin follows one of seven leaves. Your limit is '+coinCount(l.limit)+'.';
   const current=water.whirl
     ?'The whirlpool has a '+riverChance(water,2)+' chance of taking the coin. You can’t chase it there.'
     :'Your '+coinCount(S.coins)+' are safe.';
   const clue=left===right?'Each stone has one leaf. Neither gives you better odds.':'The '+stoneName(water.strong)+' stone has more leaves and a better chance. It can still miss.';
   return reply('Where will you jump?',
     explanation,
     riverTipFor(l),clue+' '+current,
     [['Jump left',riverChance(water,0)+' chance','leftStone'],['Jump right',riverChance(water,1)+' chance','rightStone']])
 }
 case 'air':return reply('The coin is drifting…','',S.tickLine,'You’ve already jumped. The coin will follow one of the seven leaves.');
 case 'keepOrRisk':{
   const n=l.pot,next=l.currents[n],odds=riverChance(next,next.strong),final=n===4;
   const hit=n===l.limit;
   const offer=n===1?'Next jump  ·  Left '+riverChance(next,0)+'  ·  Right '+riverChance(next,1):final?'Either stone has a '+odds+' chance.':'Best odds are '+odds+'.';
   return reply(hit?'You’ve reached your target. What now?':l.overLimit?'Keep your coins or try again?':'You caught it! Keep your coins or try again?',
     'A miss costs '+(n===1?'this river coin':n+' river coins')+'. '+offer,
     riskReflection(l),
     'You planned to stop at '+coinCount(l.limit)+'. Keep '+coinCount(n)+' to finish with '+coinCount(S.coins+n)+'. A miss washes away only the coins from this crossing.',
     [['Keep '+coinCount(n),'Finish crossing','stay'],['Try for '+(n+1)+' coins','Risk '+riverCoinCount(n),'reach']])
 }
 case 'tempt':{
   const loss=l.washed?coinCount(l.washed)+' washed away.':'Your '+coinCount(S.coins)+' are safe.';
   return reply('You missed. '+loss,
     'You can still chase this one coin. The cub will wait.',
     l.pending.odds>bend(l).weights[1-l.pending.side]?['Tick  ·  Uncertainty','You picked the stronger current. Even a good choice can miss.']:
       ['Tick  ·  Missing out','A moment ago that coin wasn’t yours. Now it feels like you’ve lost it.'],
     'Your plan ends on a miss. Chasing saves only the missed coin and breaks that plan. You’ll jump back to the cub automatically.'+(l.washed?' The earlier catches are gone.':''),
     [['Let it go','Stay with the cub','stay'],['Chase the coin','1 coin','reach']])
 }
 case 'pursuit':return reply('Catching the coin and returning to the cub…','',S.tickLine,'The return jump is automatic.');
 case 'releaseCoin':return reply('The coin drifts away.','',S.tickLine,'Your remaining coins are safe.');
 case 'transfer':return reply('On to the next jump…','',S.tickLine,'The current changes at each jump. Every catch gives you the chance to stop.');
 case 'receipt':{
   const r=l.pending;
   if(r.sunk)return reply('The whirlpool took the coin.',coinCount(l.washed)+' washed away. You keep your original '+coinCount(S.coins)+'.',outcomeTip(r),'The coin sank out of reach. Finish crossing to see your results.');
   const text=r.hit?'Five catches! You kept all 5 coins.':r.chased?'Back together. You saved 1 coin.':'You let the coin go.';
   const detail=r.chased?'You went back for the coin after a miss.':r.hit?'You and the cub made every jump together.':'Your original '+coinCount(S.coins)+' are safe.';
   return reply(text,detail,outcomeTip(r),'Finish crossing to see your coins and Aura on the far bank.')
 }
 case 'crossed':{
   const summary=l.route==='bridge'?'You took the guaranteed coin.':l.overLimit?'You went past your limit of '+coinCount(l.limit)+'.':chasedCoin(l)?'You chased a missed coin.':l.bonus&&l.bonus<l.limit?'You stopped early.':'You kept your limit.';
   return reply('Glasswater crossed  ·  +'+coinCount(l.bonus),summary+'  ·  '+crossingDelta(l),l.exitTip||riverTakeaway(l),
     riverPractice?'Choose Play again to return to the fork. Review choices shows your decisions on the river.':'Review your choices here or at the bell. Follow the trail to the Lookout.')
 }
 case 'wick':{
   const n=wickCount();
   return reply(held?'Placing sparks  ·  '+n+' of 3':'Place 3 of Wick’s sparks in the lamp for '+coinCount(wickPayout(true))+'.',
      'Leave the last spark for the next traveler.',
      ['Tick  ·  A promise','Three sparks. Three coins. A remarkably straightforward arrangement.'],
      'Hold the button or Space to move sparks from Wick’s wings to the lamp. You’ll stop at three.')
 }
 case 'offer':return reply('Wick offers 1 more coin for a brighter lamp.',
   'That would use the next traveler’s spark.',wickTip,lowerAdvice[3],
   [['Leave it',coinCount(wickPayout(true)),'spark'],['Use it',coinCount(wickPayout(false)),'extra']]);
 case 'shrinePan':return reply('The view rises from the arch to the summit bell.','',S.tickLine,'Skip to the chapter title.');
 case 'shrineTitle':return reply('Chapter Two. Shrine of Winds.','',S.tickLine,'Press Continue to return to the path.');
 case 'settled':return reply((l.marks[3]?'You left a spark':'You used the last spark')+'  ·  +'+coinCount(wickPayout(l.marks[3])),
   l.marks[3]?'Your Aura grew. The next traveler has a light.':l.wickLoss?'Your Aura fell. No sparks remain.':'Your Aura is at its lowest. No sparks remain.',
   l.marks[3]?['Tick  ·  Discipline','Sometimes the hardest part of winning is deciding you’ve won enough.']:
     ['Tick  ·  Temptation','You made more than you planned. You also did something you hadn’t planned.'],lowerAdvice[3]);
 case 'walk':
   if(l.leg==='bridge')return reply('Crossing the bridge together…','1 coin on the far bank',S.tickLine,'You and the cub will reach the far bank together.');
   if(l.leg==='stones')return reply('More leaves give a stone better odds.','',S.tickLine,'The coin follows one of seven leaves. The stone with more leaves has the better chance.');
   if(l.leg==='bank')return reply('Heading to the far bank…',l.bonus?coinCount(l.bonus)+' safely in your pouch.':'',S.tickLine,'Your totals will appear when you arrive.');
   if(l.leg==='opening')return reply('The trail bends ahead.','',S.tickLine,'You’ll stop at the bend. There’s no need to press anything.');
   if(l.leg==='start')return reply(first?'You kept your pace  ·  +1 coin':'You ran past the coin',first?(both?'Your lantern is lit.':'1 of 2 coins collected.'):'You can retry at the oak.',S.tickLine,first?'You’ll stop at the next choice.':'You can return for this coin when you reach the oak.');
   if(l.leg==='oak')return reply(l.skipEntry?'You already waited for gold.':second?'You waited for gold  ·  +1 coin':'You went too soon  ·  No coin',both?'Your lantern is lit. You keep both coins.':'You can retry at the oak.',S.tickLine,'The cub will follow only when your lantern is lit.');
 }
}
function leafMark(x,y){
 g.save();g.translate(x,y);
 poly(g,[-10,10,-12,1,-7,-10,6,-14,15,-18,13,-6,10,4,0,10,-8,10],'#16454c',mint,2.2);
 line(g,[-15,16,7,-9],mint,2.3);line(g,[-4,2,-5,-5],mint,2);line(g,[1,-3,7,-3],mint,2);g.restore()
}
function trustMeter(x,right){
 const l=S.lower,y=76,n=l.earned.filter(Boolean).length;
 $('cinder').hidden=true;
 const start=x+(small?136:174),finish=right-(small?134:174);
 topWord(l.joined?'Fox cub':'Cub’s trust',x+(small?11:18),y,small?18:20,mint);
 if(l.joined){
   line(g,[start,y,finish,y],'#286571',2);
   oval(g,(start+finish)/2,y,16,16,'#0b2332');paw((start+finish)/2,y,.85,mint);
 }else for(let i=0;i<2;i++){
   const a=mix(start,finish,i/2)+2;
   box(g,a,y-7,(finish-start)/2-5,14,4,l.earned[i]?ink(y-7,14,'#ffea9b','#e9a535'):'#122c3d',l.earned[i]?gold:'#4b667a',1.5)
 }
 topWord(l.joined?(l.step==='pursuit'?'Waiting':l.step==='separated'?'Separated':l.step==='regroup'?'Returning':onFoot()&&light()<.4?'Far behind':'With you'):n+' / 2 coins',right-(small?23:31),y,small?18:20,l.joined?mint:paper,'right',right-finish-28)
}
function journeyLog(x,y,w,accent){
 if(riverPractice){
   word('Glasswater practice',x+38,y+193,25,accent,'left',w-76);
   const rows=[['Starting Aura','2'],['Keep your plan','+'+auraUnits(riverReward)],['Go beyond your limit',auraDebit(overLimitCost)],['Chase a miss',auraDebit(chaseCost)]];
   rows.forEach(([what,value],i)=>{
     const yy=y+243+i*53;
     line(g,[x+35,yy-26,x+w-35,yy-26],'#29465d',1.2);
     word(what,x+39,yy,22,paper,'left',w-247);
     word(value,x+w-36,yy,22,i>=2?red:mint,'right',181);
   });
   word('More Aura gives the cub more room to follow.',x+38,y+464,22,paper,'left',w-76);
   return
 }
 word(S.lower.joined?'Higher Aura gives the cub more room to follow.':'Staying true to your intention grows your Aura.',x+38,y+177,21,gold,'left',w-76);
 const l=S.lower;
 const rows=lowerGoals.map((name,i)=>[name,l.marks[i],lowerGrade(i)]);
 rows.splice(3,0,['Glasswater',l.route?riverKept(l):null,waterGrade(l)]);
 rows.push(...goals.map((name,i)=>[name,S.marks[i],gradeLabel(i)]));
 rows.forEach(([v,flag,desc],i)=>{
   const yy=y+213+i*30;
   line(g,[x+35,yy-17,x+w-35,yy-17],'#2b4b66',1);
   word(v,x+39,yy,20,paper,'left',w-267);
   word(desc,x+w-36,yy,20,flag==null?fog:flag?accent:red,'right',196)
 })
}
function actionIcon(icon,x,y,tone){
 g.save();g.translate(x,y);
 if(icon==='walk'){
   for(const d of [-1,1]){
     oval(g,d*6,d*6-4,4.3,7,tone);oval(g,d*6,d*6+6,3.6,2.8,tone)
   }
 }else if(icon==='sprint'){
   boot(2,0,.9)
 }else if(icon==='wait'){
   ring(g,0,0,12,1,tone,1,2);line(g,[0,-8,0,0,6,4],tone,2)
 }else if(icon==='spark'||icon==='extra'){
   glow(g,0,0,23,'#ffb238',.56);shine(g,0,0,15,gold);
   if(icon==='extra')shine(g,12,-8,6,paper)
 }else if(icon==='stay'){
   paw(0,0,.9,tone)
 }else if(icon==='leftStone'||icon==='rightStone'){
   const d=icon==='leftStone'?-1:1;
   line(g,[-d*12,0,d*12,0,d*4,-8],tone,2.6);
   line(g,[d*12,0,d*4,8],tone,2.6)
 }else if(icon==='reach'){
   coin(0,0,1.25)
 }else if(icon==='blue'||icon==='gold'){
   const col=icon==='blue'?blue:gold;
   glow(g,0,0,27,icon==='blue'?'#358cff':'#ffad27',.6);
   ring(g,0,0,13,1,col,1,2);oval(g,0,0,8,8,col)
 }else if(icon==='bridge'){
   line(g,[-19,5,-11,-2,0,-5,11,-2,19,5],tone,3);
   for(const a of [-16,-8,8,16])line(g,[a,-8,a,10],tone,2.5)
 }else if(icon==='stones'){
   for(let i=0;i<4;i++)oval(g,i%2?6:-6,12-i*8,7,3,tone)
 }else if(icon===0){
   ring(g,0,0,12,1,tone,1,2);line(g,[-8,8,8,-8],tone,2)
 }else{line(g,[-16,10,-7,-1,1,5,15,-11,15,-2],tone,3);line(g,[15,-11,6,-11],tone,3)}
 g.restore()
}
function lowerBottom(){
 const l=S.lower,{task,detail,choices}=lowerCopy(),y=instructionTop(),h=2*instructionPad+(small?103:wide?56:73);
 const stacked=small&&canSwitchRoute(),cy=wide?desktopCenter:stacked?H-128:(y+h+instructionGap+H)/2-2;
 if(!wide)instructionBar(y,h,task,detail);
 const warning=task.includes('Missed')||task.includes('Too early')||task.includes('No coin');
 const tone=warning?red:paper;
 if(wide)desktopStrip(task,detail,tone);
 else{
 word(task,W/2,y+h/2-(detail?(small?18:13):0),small?28:27,tone,'center',W-(small?32:125));
 if(detail)word(detail,W/2,y+h/2+instructionPad+(small?21:16),small?23:20,fog,'center',W-(small?30:130));
 if(!small)for(const x of (canSwitchRoute()?[W-42]:[42,W-42]))shine(g,x,y+h/2,7,gold);
 }
 if(choices){
   const gap=small?14:wide?16:24;
   const count=choices.length,three=count===3;
   const w=wide?(three?150:230):compact?(three?213:334):(W-gap*(count-1)-34)/count,bh=wide?(choices.some(c=>c[1])?48:40):compact?Math.max(actionHeight,72):stacked?78:100;
   const x0=(W-count*w-(count-1)*gap)/2;
   $('action').hidden=true;
   choices.forEach(([headline,sub,icon],i)=>{
     const id=three?limitIds[i]:i?'risk':'safe',x=x0+i*(gap+w),a=hover===id||document.activeElement===$(id)?gold:mint;
     buttonFace(g,x,cy-bh/2,w,bh,'choice',a===gold);
     if(three)coin(x+w*.18,cy,wide?.79:1.08);
     if(icon){g.save();g.translate(x+(wide?23:small?37:34),cy);if(wide)g.scale(.77,.77);actionIcon(icon,0,0,a);g.restore()}
     word(headline,x+w*(three?.56:.5),cy-(sub?(small?16:wide?8.5:13):0),small?27:wide?desktopType(18,16):24,paper,'center',w-(icon?(wide?76:105):18));
     if(sub)word(sub,x+w/2,cy+(small?17:wide?8.5:14),small?23:wide?desktopType(15,14):20,l.step==='keepOrRisk'&&i?gold:a,'center',w-(wide?76:100));
     control(id,x,cy-bh/2,w,bh,headline+(sub?'. '+sub:''))
   });return
 }
 if(gathering()){
   const w=wide?280:compact?405:W-46,bh=small?92:actionHeight;
   const label=held?'Placing sparks…':wickCount()?'Hold to resume':'Hold to place sparks';
   button((W-w)/2,cy-bh/2,w,bh,label,null,held);
   return
 }
 const title=({crossed:riverPractice?'Play again':'Follow the trail',begin:'Start the trail',oak:S.coins===2?'Lower lantern':'Try again',miss:'Try again',joined:'Travel together',receipt:'Finish crossing',settled:'To the Shrine'})[l.step];
 const bh=small?92:actionHeight,w=wide?242:compact?375:W-56;
 if(l.step==='crossed')return reviewActions(title,cy,bh);
 if(title){
   button((W-w)/2,cy-bh/2,w,bh,title,null,false);
 }else{
   $('action').hidden=true;
   const ratio=riverSpans[l.step]?S.age/riverSpans[l.step]:l.step==='wait'?S.age/2:l.step==='invite'?S.age/2.25:S.age/l.span;
   box(g,W/2-143,cy-4,286,8,4,'#294255');
   box(g,W/2-143,cy-4,Math.max(7,286*clamp(ratio)),8,4,gold);
   if(l.joined||l.step==='invite')paw(W/2+169,cy,.93,mint);
   else if(l.step==='wait')actionIcon(S.age>=hollowGoldAt?'gold':'blue',W/2+168,cy,gold)
 }
}

