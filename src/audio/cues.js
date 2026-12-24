// Sample state changes once per game frame. Drawing, resizing and hover never play sounds.
function createScore(mixer) {
 let prior=null,scene='',origin=0,stepAt=-1,foot=0,cubWarned=false,lastFilm=-1;
 let bellPending=false,silenced=false;
 const fx=(id,...v)=>mixer.fx(id,...v);
 // First speaking appearance per journey, even if a player retries or backs out.
 const greetings=new Map([['begin',1],['wick',1.12],['atGate',.84],['pass',1.19],['choice',.94]]);
 const greeted=new Set();
 function halt(){
   mixer.stopAll();silenced=true;
   if(prior?.key==='finish'&&prior.age<5.25)bellPending=true
 }
 function intro(t,paused,atTitle){
   scene='intro';prior=null;
   if(paused&&!silenced){
     if(atTitle){mixer.releaseOpening();mixer.stopEffects()}
     else halt()
   }
   silenced=paused;
   mixer.sync('opening',t,false,paused,.91);
   if(!paused&&lastFilm>=0&&t>=lastFilm&&t-lastFilm<.19&&!low){
     for(const [at,id] of [[22.03,'select'],[27.96,'light'],[51.58,'feather'],[71.94,'light']]){
       if(lastFilm<at&&at<=t)fx(id)
     }
     if(t>9.7&&t<21.3||t>29.55&&t<35.78||t>72.4&&t<79.86){
       if(Math.floor(lastFilm*2.08)!==Math.floor(t*2.08))steps()
     }
   }
   lastFilm=t
 }
 function steps(){
   foot=1-foot;fx('step-'+(foot+1),0,0,foot?1.015:.985)
 }
 function bell(){bellPending=true}
 function update(){
   const key=inputScene(),l=S.lower;
   const finish=S.phase==='finish';
   // Keep the existing Shrine loop through the bell and reunion, including replays.
   const inDen=finish&&S.age>=denEntryTime;
   const song=inDen?'closing':inLower()&&!shrineView()&&l.leg!=='gate'?'hollow':'shrine';
   const fresh=prior?.run!==S;
   if(fresh||song!==scene){
     origin=S.clock;scene=song;stepAt=-1;cubWarned=false;
     if(fresh){bellPending=false;greeted.clear()}
   }
   const paused=(!finish&&!!overlay)||overlay==='pause'||document.hidden;
   if(paused&&!silenced)halt();
   silenced=paused;
   const time=inDen?S.age-denEntryTime:S.clock-origin;
   const effectsOn=mixer.volume.effects>0;
   let dim=key==='rolling'?.38:.8;
   // Only the music fades. The bell and reunion shimmer use the effects bus.
   if(finish){
     const atCut=.48;
     if(inDen){
       dim=effectsOn&&S.age>24.9&&S.age<26.8?.45:mix(atCut,.90,range(time,0,denCrossfade))
     }else{
       // Stay low through all three strikes, then recover as the mother approaches.
       // Even the shorter reduced-motion reunion has its own fade into the den.
       const recoverBy=Math.min(bellHold+1.6,reunionFadeAt);
       const underBell=effectsOn?cycle(S.age,0,.45,bellHold,recoverBy):0;
       const shrine=mix(.80,.32,underBell);
       dim=mix(shrine,atCut,range(S.age,reunionFadeAt,denEntryTime))
     }
   }
   mixer.sync(song,time,true,paused,dim);
   if(paused)return;
   // Both routes share the fork at .31 and the far bank at .43.
   mixer.river(inLower()?cycle(journeyProgress(),.265,.31,.407,.457):0);
   if(finish&&bellPending){
     if(S.age<5.25)fx('summit-bell',0,S.age);
     mixer.prepare('closing');
     bellPending=false
   }
   const s={run:S,key,age:S.age,coins:S.coins,aura:S.energy,lights:S.litAt.length,
     spark:l?wickCount():0,flash:key==='watch'?flashIndex():-1,
     air:key==='air'&&S.age>=.58,gap:warn()};
   const p=prior;prior=s;
   const hello=greetings.has(key)&&!greeted.has(key);
   if(hello){
     greeted.add(key);
     fx('greeting',.04,0,greetings.get(key))
   }
   if(fresh)return;
   const changed=key!==p.key;
   const crossed=t=>!changed&&p.age<t&&t<=s.age;
   if(key==='watch'&&s.flash>=0&&(changed||p.flash!==s.flash))fx('pip-'+lampIds[sequence()[s.flash]]);
   if(s.lights>p.lights)fx('light',0,0,s.lights===1?.89:1.12);
   if(key==='wait'&&crossed(hollowGoldAt))fx('light');
   if(s.spark>p.spark&&p.key==='wick')fx('light',0,0,[1,.75,.89,1][s.spark]||1);
   if(s.gap&&!cubWarned){fx('cub-warning');cubWarned=true}
   if(light()>.68||!['pace','trail'].includes(key))cubWarned=false;
   if(s.air&&!p.air)fx('landing');
   if(changed){
     if(key==='rolling'||key==='shrinePan')fx('feather');
     if(['lost','separated','retry','miss'].includes(key))fx('miss');
     if(key==='joined'||p.key==='regroup'||p.key==='return')fx('together');
     if(key==='trail'&&p.key==='echo'||key==='shrinePan'&&l.marks[3]===true)fx('clear');
     if(p.key==='air'&&l.pending&&!l.pending.hit)fx('wash');
     if(key==='windResult'&&S.outcome==='lost'&&s.coins===p.coins)fx('miss');
     if(p.key==='bend'&&!l.earned[0]||p.key==='signal'&&key==='walk'&&!l.earned[1])fx('miss');
   }
   const coin=s.coins-p.coins,delta=s.aura-p.aura;
   if(coin)fx(coin>0?'coin-in':'coin-out',key==='retry'?.18:0,0,1,Math.abs(coin));
   if(delta)fx(delta>0?'aura-up':'aura-down',hello?.44:coin||key==='rolling'?.21:0);
   if(finish&&!inDen&&crossed(reunionLightAt))fx('reunion-shimmer',0,S.age-reunionLightAt);
   if(finish&&!low&&crossed(denAt+denWalkExtra+flyDetour+12.25))fx('tick-snap');
   const sprint=held&&(key==='trail'||key==='pace');
   const walk=['walk','climb','regroup','return'].includes(key);
   if(sprint||walk){
      if(S.clock>=stepAt){steps();stepAt=S.clock+(sprint?.315:.495)}
   }else stepAt=S.clock+.08
 }
 return {intro,update,halt,bell,fx,reset(){prior=null;scene='';bellPending=false;lastFilm=-1;halt()}}
}

