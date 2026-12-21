// The bell locks the score. Everything below is a view of that one run.
function takePlace(){
 if(inLower()){
   const step=S.lower.step;
   if(step==='begin'||step==='bend'||step==='signal')return 'The Hollow';
   if(['oak','joined','miss'].includes(step))return 'The Old Oak';
   if(step==='pace'||step==='separated')return 'The forest path';
   if(['wick','offer','settled'].includes(step))return 'Wick’s lantern';
   return 'Glasswater'
 }
 if(atPass())return 'Pip’s trial';
 if(['choice','feathers','windResult'].includes(S.phase))return 'Coinax';
 if(['steps','summit','finish'].includes(S.phase))return 'The summit';
 if(S.phase==='atGate'||S.phase==='gate')return 'The gate';
 return 'Shrine of Winds'
}
// Tick speaks about the immediate moment. In the journal, the same words
// sit under a name for the habit the player has just experienced.
function takeTopic(place,topic){
 if(topic==='Enough'&&place==='Glasswater')return S.lower.route==='bridge'?'Social comparison':'Moving the goalposts';
 if(topic==='Comparison'&&S.phase==='atGate')return 'Personal goals';
 if(topic==='Recovery'&&place==='Pip’s trial')return 'Loss chasing';
 if(topic==='Discipline'&&place==='Wick’s lantern')return 'Knowing when to stop';
 if(topic==='Discipline'&&place==='Coinax')return 'Loss aversion';
 if(topic==='Perspective'&&place==='Glasswater')return 'Risk perception';
 const concepts={
  Intention:'Precommitment',Momentum:'Overconfidence',Trust:'Outcome bias',
  Patience:'Patience',Timing:'Impulse control',Recovery:'Emotional regulation',
  Opportunity:'Reward sensitivity',Uncertainty:'Uncertainty',Choice:'Setting limits',
  'Missing out':'Loss aversion',Enough:'Moving the goalposts',
  'A promise':'Commitment',Temptation:'Short-term rewards',Comparison:'Social comparison',
  Focus:'Working memory',Luck:'Outcome bias',Hindsight:'Hindsight bias',
  'Chasing':'Loss chasing','The fourth spark':'Moving the goalposts',
  'One more':'Loss aversion','The cost':'Opportunity cost','Letting go':'Loss aversion',
  Limits:'Risk limits',Stopping:'Self-control',Risk:'Risk awareness',
  'Chasing a loss':'Loss chasing',Perspective:'Self-awareness'
 };
 return levels.includes(topic)?auraLabel(topic):concepts[topic]||topic
}

function rememberTake(title,body){
 if(!body||!useWideLayout)return;
 const list=S.takes??(S.takes=[]);
 body=body.replace(/\s+/g,' ').trim();
 if(list.some(t=>t.body===body))return;
 const topic=title.startsWith('Tick')?title.split('·').pop().trim():'Meet Tick';
 if(topic==='Meet Tick'||topic==='Aura')return;
 const place=takePlace();
 list.push({place,topic:takeTopic(place,topic),body})
}
// Keep every line Tick actually said. Only the right-hand margin speaks as a teacher.
function pairedText({topic,body,place}){
 if(body.includes('Cinder took one step'))return 'Another trader enters while you’re waiting for a signal. Did your setup change, or did waiting just get harder?';
 if(body.includes('Cinder’s chasing'))return 'Two traders can watch the same move and have different reasons to act. Whose goal are you using to judge your day?';
 if(body.includes('bridge was worth'))return 'You close a trade as planned. The price keeps rising. Would you judge your exit the same way if you hid the next ten minutes?';
 if(body.includes('still catching up'))return 'You can see a trade forming before your entry signal arrives. Which part of your plan is still missing?';
 if(body.includes('first catch'))return 'Picture setting your daily limit before the session. Would you pick the same number after two losses?';
 if(body.includes('expert?')||body.includes('short memory'))return 'After a winning streak, try describing the next trade without mentioning your last one. What makes it worth taking?';
 if(body.includes('crown'))return 'If your trading journal gave out a crown, which habit would you want it to reward?';
 if(body.includes('could control who'))return 'At the end of a session, your balance tells one story. Which choice would you still respect on a losing day?';
 if(body.includes('screenshot'))return 'A trade you passed on leaves no entry on your statement. What would you learn by recording the reason you passed?';
 if(body.includes('Three sparks.'))return 'A clear plan gives you a way to recognize when a trade has done what you asked of it.';
 if(body.includes('recover after'))return 'Think of your first trade after a mistake. How much of that decision was about the mistake?';
 if(body.includes('feather')||topic==='Hindsight bias')return 'Imagine the same trade ended the other way. Which parts of your reasoning would you still stand by?';
 if(body.includes('very small sample'))return 'A single winning trade tells you how it ended. What evidence would you want before repeating that risk?';
 if(body.includes('went past')||body.includes('Your limit was'))return 'There’s a difference between revising a plan with new information and rewriting it because the next trade looks irresistible.';
 if(body.includes('either stone'))return 'Some trades would have lost even with a different entry. What could you realistically have known at the time?';
 if(body.includes('persuade'))return 'You can read a market closely and still be surprised. Which parts of the trade were yours to decide?';
 if(body.includes('math is unimpressed'))return 'Would you choose the same size for this trade if your last one had lost?';
 if(body.includes('enough” changes'))return 'You hit the target you set this morning. What changed in the market when you decided you wanted more?';
 if(body.includes('risking four'))return 'How much of today’s gains would you risk for one more trade? Would that exchange have appealed to you before the session?';
 if(body.includes('get it?'))return 'What did you stop paying attention to while you were trying to make back a loss?';
 if(body.includes('river doesn’t owe'))return 'After a missed move, it’s tempting to treat the next trade as money you’re owed. What would make it worth taking on its own?';
 if(body.includes('Passing on an opportunity'))return 'Watching a move you skipped can feel like losing money you never had. Would it have fit your entry rules?';
 const copy={
 'Precommitment':'Before a session, it’s easy to name the trade you’ll pass on. What might tempt you to take it anyway?',
 'Overconfidence':'A win can change how much you feel comfortable risking. What changed about the next trade itself?',
 'Outcome bias':'Cover the profit and loss column in your journal. Which trades would you still take with the information you had then?',
 'Patience':'Someone else is already in a trade. Can you tell the difference between a new signal and a growing sense of urgency?',
 'Social comparison':'If you hadn’t seen anyone else enter, would you still have taken the trade?',
 'Reward sensitivity':'Picture the possible payout getting bigger while the chance of winning stays hidden. What else would you want to know?',
 'Moving the goalposts':'You reach your planned exit and decide to stay in. What new information would justify changing your mind?',
 'Impulse control':'A trade almost fits your criteria. Which condition are you tempted to overlook?',
 'Working memory':'Under pressure, it’s easy to skip a familiar step. Which part of your entry checklist tends to disappear first?',
 'Fear of missing out':'Someone posts a big win. Suddenly the move you were happy to watch feels like a trade you have to take.',
 'Knowing when to stop':'You’ve met your goal for the session. Would another trade meet the same standard as your first?',
 'Risk limits':'A limit feels different when an opportunity is one click away. What led you to set it in the first place?',
 'Uncertainty':'A careful choice can still end in a loss. Which part of the decision would you keep next time?',
 'Loss chasing':'After a loss, ask what drew you to the next trade. Was it the setup or the chance to get back to even?',
 'Emotional regulation':'A mistake can make the next decision feel urgent. How would you judge this trade on a day that started well?',
 'Risk perception':'If you had to describe what you could lose before saying what you might gain, would you take the same trade?',
 'Loss aversion':'When a price moves without you, a missed gain can feel like a loss. How does that feeling affect your next entry?',
 'Opportunity cost':'A trade can make money and still cost you attention. What else did you miss while you were trying to rescue it?',
 'Setting limits':'A maximum of three trades can quietly become a goal of three trades. What would make one enough today?',
 'Short-term rewards':'A profitable exception can become tomorrow’s habit. Would you put it in your plan before you knew the result?',
 'Self-control':'You’ve already made money today. Would the next trade appeal to you just as much if you were starting fresh?',
 'Risk awareness':'Try describing what’s at stake in this trade before you name the payout. How does that change the choice?',
 'Discipline':'When the market speeds up, which part of your plan is easiest to forget?',
 'Self-awareness':'Think of a trade you would make again. What about your reasoning still makes sense with the result hidden?'
 };
 return copy[topic]||'Think of your last trading session. When did the choice you wanted to make differ from the one you planned?'
}
// Annotate passages in the order the player heard them.
let volumeMemo;
function passages(){
 if(volumeMemo?.owner===S&&volumeMemo.n===S.takes.length)return volumeMemo.rows;
 const pool=S.takes.map(t=>({...t,example:pairedText(t),
   topic:t.body.includes('bridge was worth')?'Hindsight bias':
     t.body.includes('could control who')?'What you can control':
     t.body.includes('crown')?'Defining success':t.topic})),l=S.lower;
 function feature(match,decision){
   const at=pool.findIndex(t=>match.test(t.body));if(at===-1)return;
   pool[at].decision=decision
 }
 if(blown())feature(/very small sample|brilliant idea/,'Your feather won 50 coins.');
 if(S.outcome==='lost')feature(/Would winning/,'You risked '+coinCount(S.atRisk)+' on a feather.');
 if(l.overLimit)feature(/Your limit was|went past your river/,'You went past your limit at Glasswater.');
 if(l.marks[3]===false)feature(/You made more than/,'You took the fourth spark.');
 feature(/Cinder took one step/,S.marks[0]?'You waited for both lanterns to turn gold.':'You left while one lantern was still blue.');
 if(l.route==='bridge')feature(/bridge was worth/,'You took the bridge for one coin.');
 else if(!l.overLimit)feature(/You kept |You stopped at |The river doesn’t owe|sound decision|rescued|would have missed either|Before you saw the next/,'You chose the stepping stones.');
 if(S.outcome==='kept')feature(/Passing on an opportunity/,'You turned down Coinax’s offer.');
 if(l.marks[3]===true)feature(/“enough” changes/,'You left the last spark for someone else.');
 const all=pool;
 volumeMemo={owner:S,n:S.takes.length,rows:all};
 return all
}

