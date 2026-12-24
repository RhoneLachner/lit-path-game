// The action bar owns the objective, controls and consequences of the next choice.
const coinaxGreeting=['Hi, I’m Coinax.', 'I know a shortcut.'];
const pipGreeting=fullTrail?['Hi, I’m Pip.','I guard the path.']:['Hi, I’m Pip, the owl','hoo lights the trail.'];

// Speaker identity travels with the dialogue, including unlabelled follow-ups.
// Keep the paper light and let the raised tabs and leaves carry the color.
const speakers={
 tick:{  // Evergreen
   plate:['#286054','#103a35'],title:'#fff2cd',glint:'#f9dc8d',
   paper:['#fff9e9de','#faf1deca'],ink:'#0c2a27',
   vine:'#7c6128',leaf:'#6c632f',gem:'#99701c'
 },
 wick:{  // Amber
   greeting:wickGreeting,lift:8,
   plate:['#a26412','#683505'],title:'#fff7d3',glint:'#ffdf83',
   paper:['#fffbeede','#ffedc9ca'],ink:'#392405',
   vine:'#9e620d',leaf:'#aa6508',gem:'#a45402'
 },
 cinder:{  // Sapphire
   greeting:cinderGreeting,
   plate:['#2b64ab','#143564'],title:'#f1f9ff',glint:'#9fdcff',
   paper:['#fcfdffde','#deeeffca'],ink:'#102846',
   vine:'#285787',leaf:'#215c96',gem:'#1c54aa'
 },
 pip:{  // Russet
   greeting:pipGreeting,
   plate:['#a14430','#621f1b'],title:'#fff3de',glint:'#ffc38c',
   paper:['#fff9f0de','#fae5d8ca'],ink:'#391d18',
   vine:'#953b26',leaf:'#903623',gem:'#9f411d'
 },
 coinax:{  // Midnight violet
   greeting:coinaxGreeting,lift:8,
   plate:['#624698','#301c52'],title:'#fff1ce',glint:'#e8b461',
   paper:['#fefaffde','#eee4faca'],ink:'#251739',
   vine:'#68428a',leaf:'#5a3c86',gem:'#995c12'
 }
};
const pipSteps=['Watch 7 flashes. Tap the lanterns in order.',fullTrail
  ?'First miss costs '+pipPenalty+' coins. Your Aura is safe.'
  :'+1 Aura for a match  ·  −'+pipPenalty+' coins on the first miss'];
function missedTaps(){
 const plan=sequence();
 return S.answers.flatMap((side,i)=>side===plan[i]?[]:[i])
}
function attemptSummary(){
 return 'Your taps. '+S.answers.map((side,i)=>(i+1)+'. '+lampNames[side]+(sequence()[i]===side?' correct':' missed')).join(', ')+'. '+S.coins+' coins left.'
}
function prompt(){
 if(inLower())return lowerCopy().task;
 if(fullTrail)switch(S.phase){
   case 'atGate':return 'Wait for both blue lanterns to turn gold.';
   case 'gate':return ['Wait for both lanterns to turn gold.','One lantern is gold. Cinder is moving ahead.','Both lanterns are gold.'][S.litAt.length];
   case 'windResult':
    if(blown())return 'Tailwind! You won '+S.coins+' coins.';
    if(S.outcome==='lost')return 'Headwind! You lost all '+S.atRisk+' coins.';
    return 'You kept all '+S.coins+' coins.';
   case 'glide':return 'The wind carries you both to the summit steps.';
   case 'steps':return 'You reached the last steps together.';
   case 'climb':return 'Climbing the steps together…';
   case 'summit':return 'Ring the bell to call the cub’s mother.'
 }
 switch(S.phase){
  case 'intro':return 'Guide the cub to the bell. Keep every coin you find.';
  case 'atGate':return 'Wait for both blue lanterns to turn gold.';
  case 'gate':return S.litAt.length?'Wait for the right lantern to turn gold.':'Wait for both lanterns to turn gold.';
  case 'trail':
   if(wind())return 'Tailwind! Hold to sprint together.';
   if(warn()&&held)return 'Release now! The cub is falling behind.';
   if(!held&&light()<.8)return 'Let the cub catch up before sprinting again.';
   return 'Hold to sprint. Release to let the cub catch up.';
  case 'lost':return 'Go back for the cub.';
  case 'return':return 'Returning to the cub…';
  case 'pass':return fullTrail?'Pass Pip’s memory test to move forward.':'Ready for Pip’s memory test?';
  case 'retry':return S.pipMisses===1?'Pattern missed  ·  −'+S.pipLoss+' coins':'Pattern missed  ·  No coins lost';
  case 'watch':return 'Watch the flashes.';
  case 'echo':return 'Tap in the same order.';
  case 'choice':return choicePrompt();
  case 'feathers':return fullTrail?'Which feather will you choose?':'Which feather holds the tailwind?';
  case 'rolling':return featherRoute?'The wind is turning…':'1–3   Lose all coins      ·      4–6   Take the shortcut';
  case 'climb':return featherRoute?(blown()?'Tailwind! You and the cub fly to the bell.':'You and the cub climb the last steps.'):blown()?'A gust carries you ahead alone!':S.outcome==='lost'?'No shortcut. You lost all your coins.':'Walking to the bell together…';
  case 'summit':
   if(!featherRoute)return 'Ring the bell to finish your journey.';
   if(blown())return 'If you’d lost all '+S.atRisk+' coins, would you still trust that choice?';
   if(S.outcome==='lost')return 'Would winning have made it a better decision?';
   return 'Would you trust your plan if someone else won more?';
  case 'finish':return 'Journey complete'
 }
}
function barDetail(){
 if(inLower())return lowerCopy().detail||'';
 if(fullTrail)switch(S.phase){
   case 'atGate':return 'Press Continue to start. The lanterns change one at a time.';
   case 'gate':return S.litAt.length===1?'Your signal is two gold lights.':'';
   case 'choice':return 'Pick a feather and risk all '+coinCount(S.coins)+'. A loss empties your pouch.';
   case 'feathers':return 'Each feather has a 1 in '+windCount+' chance. You risk all '+coinCount(S.coins)+'.';
   case 'windResult':return blown()?'−1 Aura  ·  The cub flies with you.':(S.outcome==='lost'?'−1 Aura  ·  Recover ':'+½ Aura  ·  Collect ')+ridgeCoins+' coins on the ridge.';
   case 'trail':
     if(S.freshFork)return 'Keep the cub in your light across the ridge.';
     if(S.waiting&&!S.separated&&S.marks.length===1)return S.marks[0]?'You waited for both lanterns to turn gold.  +½ Aura':'You left while one lantern was still blue.';
     if(S.waiting&&!S.separated&&S.marks.length===3)return 'Pattern matched. Your plan for the ridge is to never risk your whole pouch.';
     break;
   case 'steps':return 'The bell is just above you.';
   case 'summit':return auraLabel()+'  ·  '+(aura()===5?'Your light reached the summit. Tick earned his crown.':'Your lantern led the cub all the way here.');
   case 'finish':return 'You and the cub reached the bell with '+S.coins+' coins.'
 }
 if(S.phase==='atGate')return 'Press Continue to start.';
 if(S.phase==='finish'){
   if(featherRoute){
     if(blown())return 'You and the cub flew to the bell with '+S.coins+' coins.';
     if(S.outcome==='lost')return 'You found four more coins and reached the bell together.';
     return 'You and the cub reached the bell with '+S.coins+' coins.';
   }
   if(blown())return 'The shortcut worked. The cub is still waiting.';
   if(S.outcome==='lost')return 'The shortcut cost every coin. The cub stayed with you.';
   return 'Cinder wanted to be first. You got the cub here safely.'
 }
 if(S.phase==='pass')return pipSteps.join(' ');
 if(S.phase==='retry')return 'Match all 7 flashes to continue. Retries are free.';
 if(S.phase==='choice')return featherRoute?'50/50 chance to fly together with '+featherWin(S.coins)+' coins or lose all '+S.coins+' and walk.':'Rolling breaks your plan (−1 Aura). A win leaves the cub behind.';
 if(S.phase==='feathers')return 'One doubles your coins. The other takes all '+S.atRisk+'.';
 if(featherRoute&&S.phase==='trail'&&S.waiting&&S.marks.length===4&&S.d===fork&&S.freshFork)
  return S.outcome==='lost'?'Headwind! You lost '+S.atRisk+' coins. Four more on the trail.':S.coins+' coins safe. Four more on the trail.';
 if(featherRoute&&S.phase==='summit')return '';
 if(S.phase==='trail'&&S.waiting&&!S.separated&&S.marks.length===3)
  return 'Pattern matched  ·  +1 Aura';
 if(S.phase==='summit')return blown()?'You reached the summit alone.':'You and the cub reached the summit together.';
 return ''
}

// Cinder leaves after the first light. Keep this line until the player acts.
const firstStepAside=['Tick  ·  Comparison','Cinder took one step. Suddenly we’re late.'];
// New lines belong to stops. The gate stays interactive until the player leaves.
// A new sprint leg waits indefinitely for the player's first press. Capture
// its line once, before movement, so holding or releasing cannot change it.
function refreshTick(){
 const parkedForSprint=S.waiting&&(pacing()||S.phase==='trail');
 if(moving()&&!parkedForSprint)return;
 S.tickLine=inLower()?lowerCopy().tip:shrineComment();
 if(S.phase==='finish'&&fullTrail&&useWideLayout)rememberTake(...S.tickLine)
}
const tickCommentary=()=>S.tickLine;
// Use a concrete decision that this player made. The reflection and
// the subsequent crown line each wait for their own player action.
function summitInsight(){
 const l=S.lower;
 if(blown()&&l.overLimit)return ['Tick  ·  Luck','You went past your river limit and risked the whole pouch. Would you trust those choices to earn 50 coins again?'];
 if(blown()){
   const result=S.phase==='steps'?'You won 50 coins.':'You reached the bell with 50 coins.';
   return ['Tick  ·  Luck',result+' How much of that would you trust yourself to earn again?']
 }
 if(S.outcome==='lost')return ['Tick  ·  Hindsight','You risked '+coinCount(S.atRisk)+' on one feather. If the wind had turned, would the choice have been any wiser?'];
 if(l.overLimit)return ['Tick  ·  Enough','You chose a limit of '+coinCount(l.limit)+'. What changed when the next coin appeared?'];
 if(chasedCoin(l))return ['Tick  ·  Chasing','You went back for a missed coin. Was it the coin you wanted, or a chance to undo the miss?'];
 if(l.marks[3]===false)return ['Tick  ·  The fourth spark','You knew when to stop. Then the price of changing your mind went up by one coin.'];
 if(S.marks[0]===false)return ['Tick  ·  Comparison','One lantern was still blue when you left. Would you have gone if Cinder had stayed?'];
 if(aura()===5)return ['Tick  ·  At Max','You couldn’t control every outcome. You could control who you became along the way.'];
 if(S.breaks)return ['Tick  ·  Perspective','You went back for the cub. How often do you give yourself time to recover after a mistake?'];
 return ['Tick  ·  Perspective','At the oak you had a second chance. At the ridge you kept your coins. Which decision would you repeat?']
}
const crownComment=['Tick  ·  At Max','I believe this crown belongs to you. Fortunately, it fits me.'];
function shrineComment(){
 if(fullTrail)switch(S.phase){
   case 'summit':
     if(aura()===5)return crownComment;
     return cinderAtBell()?['','']:summitInsight();
   case 'trail':if(S.marks.length===1&&!S.separated&&!S.marks[0])return ['Tick  ·  Comparison','You left on Cinder’s signal. When did his plan become yours?'];break;
   case 'atGate':return ['Tick  ·  Comparison','Cinder’s chasing a record. You’re getting a cub back to his mother.'];
   case 'windResult':return blown()?
     ['Tick  ·  Luck','One win is a very small sample. Even by frog standards.']:
     S.outcome==='lost'?['Tick  ·  Hindsight','Would winning have made that decision any better?']:
     ['Tick  ·  Discipline','Passing on an opportunity can feel remarkably similar to losing one.'];
   case 'finish':if(aura()===5)return crownComment;break;
   case 'steps':if(aura()===5||cinderFirst(climbTime(false)))return summitInsight();
    if(blown())return ['Tick  ·  Luck','A good outcome can make a broken rule look like a brilliant idea.'];break;
 }
 switch(S.phase){
  case 'intro':return ['Hi, I’m Tick.','I’ll be your guide.\nI study how people think under pressure.\nI also study flies.'];
  case 'atGate':return ['Tick  ·  Timing','Two lights. Quite a committee.'];
  case 'lost':return ['Tick  ·  Chasing a loss','After a loss, the urge to win it all back can feel like a plan.'];
  case 'trail':
   if(featherRoute&&S.marks.length===4&&(S.freshFork||!S.separated))return S.outcome==='lost'
    ?['Tick  ·  Recovery','Funny how losing something can make winning it back feel urgent.']
    :['Tick  ·  Discipline','Passing up a chance is a decision too. It rarely gets a screenshot.'];
   if(S.separated)return ['Tick  ·  Recovery','One mistake can turn into three when frustration takes over.'];
   if(S.marks.length===1)return ['Tick  ·  Patience','Patience. A terrible spectator sport.'];
   return S.pipMisses
    ?['Tick  ·  Recovery','Missing a pattern doesn’t mean you’ve forgotten how to follow a plan.']
    :['Tick  ·  Overconfidence','A win can make a risk feel safer. The math is unimpressed.'];
  case 'retry':
   return ['Tick  ·  Recovery','Funny how losing something can make winning it back feel urgent.'];
  case 'pass':case 'echo':
   return ['Tick  ·  Focus','A checklist is useful when your memory starts improvising.'];
  case 'choice':case 'feathers':
   if(featherRoute)return ['Tick  ·  Fear of missing out','Funny how someone else’s win can put your next decision on a deadline.'];
   return ['Tick  ·  Risk limits','I’ve seen people make the same “one-time exception” six times before lunch.'];
  case 'finish':
   if(blown())return ['Tick  ·  Luck','You can break your own rule and still win. A lucky result makes that easy to forget.'];
   if(S.outcome==='lost')return ['Tick  ·  Risk','One rushed choice can undo a day of patient decisions.'];
   return ['Tick  ·  Perspective','Someone else’s pace can make you forget your own plan.'];
  case 'steps':case 'summit':
   if(featherRoute&&S.phase==='summit'){
     if(blown())return ['Tick  ·  Luck','The most dangerous lesson luck can teach you is that you were right.'];
     if(S.outcome==='kept')return ['Tick  ·  Perspective','The hardest reward to let go of is the one you imagine you could have won.'];
     return ['Tick  ·  Hindsight','You chose the risk. The wind chose the rest.']
   }
   if(blown())return ['Tick  ·  Luck','You can win a pouch of gold and break every rule you made.'];
   if(S.outcome==='lost')return ['Tick  ·  Risk limits','One all-in bet can wipe out a whole streak of wins.'];
   if(aura()===5)return ['Tick  ·  Discipline','You stuck to your plan under pressure. I had a whole speech ready.'];
   if(!S.marks[1]||!S.marks[3])return ['Tick  ·  Risk limits','Someone else’s pace can make a reasonable limit feel too cautious.'];
   return ['Tick  ·  Focus','Even experts miss details under pressure. That’s why checklists exist.']
 }
}

// Only Ask Tick (or H) reveals these clues. They refer to the current game state.
function hintText(){
 if(inLower())return lowerCopy().hint;
 if(fullTrail)switch(S.phase){
   case 'atGate':return 'Press Continue. Wait for both lanterns to turn gold, then walk through the arch. Cinder’s time can’t lower your score.';
   case 'gate':return S.litAt.length===2?'Both lanterns are gold. Press “Walk through the arch”.':'Watch the lanterns beside the arch. Your signal is two gold lights, even if Cinder leaves first.';
   case 'windResult':return blown()?'Ride the wind to land just below the steps. You’ll make the last climb on foot.':'Take the ridge to collect the last '+ridgeCoins+' coins. Keep sprinting in short bursts.';
   case 'glide':case 'steps':case 'climb':return 'The cub can keep up on the last stairs. There’s no need to sprint here.';
   case 'summit':return 'Ring the bell once to finish the journey and see your score.'
 }
 switch(S.phase){
  case 'intro':return 'The lanterns sit on the two low stone posts beside the arch.';
  case 'atGate':return 'Continue starts the lanterns. The cub and Cinder will wait for your first sprint.';
  case 'gate':
   return lightAge(0)<0?'Look at the two low stone posts on either side of the arch. The lanterns turn gold one at a time.':'The left lantern is gold. The right one is still blue.';
  case 'trail':
   if(wind())return 'On blue arrows the cub can keep up at full speed. Your light refills even while you sprint.';
   if(light()<.4)return 'The cub catches up while you’re stopped. A nearly full bar gives you room for another sprint.';
   return 'The white mark on the light bar is your cue to release. On blue arrows, you can keep sprinting.';
  case 'lost':case 'return':return 'You keep your coins when you go back. Shorter sprints help the cub stay inside your light.';
  case 'pass':return 'The flashes come in two groups. Remember the first three, then the last four. You can replay them for free.';
  case 'retry':{
   const i=missedTaps()[0];
   return 'On flash '+(i+1)+', you chose '+lampNames[S.answers[i]]+'. Pip lit '+lampNames[sequence()[i]]+'. The order stays the same.'
  }
  case 'watch':return 'Watch for three flashes, then four. Two flashes on the same lantern count as two taps.';
  case 'echo':{
   const pattern=sequence(),wrong=S.answers.findIndex((v,i)=>v!==pattern[i]);
   const i=wrong<0?S.answers.length:wrong;
   const clue='The '+['first','second','third','fourth','fifth','sixth','seventh'][i]+' flash was the '+lampIds[pattern[i]]+' lantern.';
   return wrong<0?clue:clue+' Replay clears your taps so you can try again.'
  }
  case 'choice':
   if(fullTrail)return 'Your plan was to protect your pouch. Walking adds '+ridgeCoins+' coins. A winning feather brings you to '+featherPrize+' coins total. After a loss you can still collect the '+ridgeCoins+' ridge coins.';
   if(featherRoute)return 'The cub stays with you either way. Four more coins lie on the trail if you walk, even after a headwind.';
   return 'A personal best spans all ranks. The leaderboard groups runs by Aura first. A faster time only moves you up within your rank.';
  case 'feathers':return fullTrail?'Each feather has the same 1 in '+windCount+' chance. The wind is already set. Color makes no difference.':'Coinax has hidden the tailwind in one feather. Neither side has better odds.';
  case 'rolling':return fullTrail?'A headwind still leaves '+ridgeCoins+' coins on the ridge.':featherRoute?'A headwind still leaves four coins on the trail.':'Only a 4, 5 or 6 gets the shortcut. A lower roll keeps you with the cub and costs all the coins.';
  case 'climb':case 'summit':case 'finish':{
   const i=S.marks.indexOf(false);
   if(fullTrail&&i===0)return 'Cinder left with one lantern still blue. Your signal was two gold lights.';
   if(i===1||!featherRoute&&i===3)return 'For a higher rank next time, release at the white mark so the cub stays in your light.';
   if(fullTrail&&i===3)return 'You staked your whole pouch. Picking a feather cost 1 Aura either way. Only the coin payout depended on the wind.';
   if(featherRoute&&i===3)return 'Your plan was to keep every coin. Risking all '+S.atRisk+' lowered your Aura before the wind turned.';
   if(featherRoute&&i===4)return 'Let the cub catch up before the light reaches the white mark on the last climb.';
   if(i===4)return 'Walking the last stretch protects the Aura you earned on the climb, even if Cinder gets there first.';
   if(fullTrail&&S.lower.marks.includes(false))return lowerAdvice[S.lower.marks.indexOf(false)];
   if(fullTrail&&S.lower.route==='stones'&&!riverKept(S.lower))return 'Your river limit was '+coinCount(S.lower.limit)+'. You can stop sooner. Letting a miss go protects your plan.';
   if(fullTrail)return 'Open Review choices. Look at the decisions first, then reveal the results. Would the same choice still feel right after a different outcome?';
   return 'For a faster run with Aura at Max, the blue arrows let you sprint without losing the cub.'
  }
 }
}

function panelText(){
 if(overlay==='hint')return hintText();
 if(riverPractice)return 'Your 3 starting coins are safe. The bridge and a crossing within your limit each earn ½ Aura. Going over costs 1 Aura. Chasing costs ½. You keep at least 1 Aura here.';
 if(fullTrail&&!S.lower.joined)return 'Staying true to your intention grows your Aura. Two coins light your lantern. You keep both. A retry can recover a coin, but only the first attempt counts toward Aura.';
 if(fullTrail)return 'Following your plan grows Aura. A wider glow lets you sprint longer before the cub falls behind. With Aura at Max, Tick earns a crown. Scores are grouped by Aura, then by time. Hints are free.';
 return 'Aura tracks how closely each traveler follows the plan. Your fastest time includes every run. Top scores are grouped by final Aura, then sorted by time. Coins show what you kept.'
}

