// Keep the alternative separate from the primary choices. In portrait it
// has its own row below them, in landscape it sits beside the prompt.
function routeButton(){
 const title=inLower()?'Take the bridge instead':'Walk together instead';
 const w=small?432:wide?243:268,h=small?72:wide?46:53;
 const x=small?(W-w)/2:18,y=small?H-h-6:instructionTop()+instructionPad+(wide?8:((inLower()?73:65)-h)/2);
 const active=hover==='switchRoute'||document.activeElement===$('switchRoute');
 const tone=active?gold:'#c3dce9',cy=y+h/2;
 buttonFace(g,x,y,w,h,'choice',active);
 g.save();g.translate(x+(small?45:24),cy);g.scale(small?1.18:.85,small?1.18:.85);
 line(g,[-5,-12,-13,-4,-5,4],tone,2.7);
 line(g,[-12,-4,4,-4,9,-2,11,2,11,6,7,10,1,10],tone,2.7);
 g.restore();
 word(title,x+w/2+(small?16:13),cy,small?26:desktopType(20,16),tone,'center',w-(small?100:48));
 control('switchRoute',x,y,w,h,title)
}
// Key the cue to the words on the bar, independently of Tick, hover and the
// live region. A counter advancing during one held action isn't a new task.
function instructionStrength(task,detail){
 if(low||overlay)return 0;
 const key=gathering()&&held?'placing':task;
 const cue=S.instructionCue;
 if(!cue){
   S.instructionCue={key,detail,at:-1,from:0};
   return 0
 }
 const t=S.clock-cue.at;
 const strength=mix(cue.from,1,range(t,0,.14))*(1-range(t,.21,.85));
 if(key!==cue.key||detail&&detail!==cue.detail){
   // Start from the current brightness when two prompts arrive close together.
   cue.at=S.clock;cue.from=strength;cue.key=key
 }
 cue.detail=detail;
 return strength
}
function instructionBar(y,h,task,detail){
 const depth=stripDepth(y);
 box(g,0,y,W,depth,0,ink(y,depth,'#1d1f23d9','#151619e0'));
 line(g,[0,y,W,y],'#b6a686',2);line(g,[0,y+h,W,y+h],'#ccded932',1.4);
 const intensity=instructionStrength(task,detail);
 if(!intensity)return;
 // Tint only the strip behind the text. Its lettering and controls stay still.
 g.save();g.globalAlpha*=intensity;
 const wash=ink(y,h,'#ffd4752e','#ffd4752e');
 wash.addColorStop(.32,'#ffd47518');wash.addColorStop(.68,'#ffd47518');
 rect(g,0,y,W,h,wash);
 const edge=g.createLinearGradient(0,0,W,0);
 edge.addColorStop(0,'#ffd47524');edge.addColorStop(.5,'#ffe09cdb');edge.addColorStop(1,'#ffd47524');
 rect(g,0,y,W,2,edge);rect(g,0,y+h-2,W,2,edge);
 g.restore()
}
// Remember the last visible range across checkpoints. The new section
// unfolds only while the player is stationary. Sprint input takes precedence.
function sprintPresentation(){
 const to=rangeWidth();
 if(!S.sprintCue||S.sprintCue.to!==to){
   const from=Math.min(S.sprintCue?.to??to,to);
   S.sprintCue={from,to,at:null,settled:false}
 }
 const cue=S.sprintCue;
 if(low||cue.from===to)return {fraction:to,from:to,flash:0};
 if(held||!S.waiting||S.gap>0)cue.settled=true;
 if(cue.at===null&&!overlay&&(cue.settled||chapterLight()>=.7))cue.at=S.clock;
 const age=cue.at===null?0:S.clock-cue.at;
 const fraction=cue.settled?to:mix(cue.from,to,range(age,.06,.72));
 return {fraction,from:cue.from,flash:cycle(age,0,.25,.73,1.25)}
}
function drawSprintMeter(cy,step,tone){
 const cue=sprintPresentation(),w=wide?416:small?W-266:338;
 const span=w*cue.fraction;
 // Anchor the status to the track, not the fluctuating fill. Reserve room
 // for the longest status without shifting the sprint button during play.
 const x=wide?(W-1280)/2+Math.min(588-span,446-span/2):small?32+(w-span)*.5:43+(w-span)*.5;
 const label=fullTrail?'Sprint range':'Lantern light';
 const size=wide?desktopType(19,16.5):small?23:21;
 if(wide)word(label,x-18,cy,size,paper,'right',134);
 else word(label,x,cy-31,size,paper,'left',Math.max(span,156));
 const state=step==='lost'?'Separated':step==='return'?'Returning':wind()?'Tailwind':warn()?'Far':light()>.8?'Cub close':held?'Falling behind':'Catching up';
 const end=x+span;
 paw(end+(wide?25:30),cy,wide?.82:.97,tone);
 word(state,end+(wide?45:54),cy,size,tone,'left',wide?154:small?158:174);
 const y=cy-28.5;
 box(g,x,y+19,span,19,5,'#071422','#446277',1.5);
 const bar=(span-6)*light();
 if(bar>1)box(g,x+3,y+22,bar,13,Math.min(3,bar/2),tone);
 // Trace only the extra capacity. Never light up any of the depleted fill.
 const added=span-w*cue.from;
 if(cue.flash>0&&added>2){
   g.save();g.globalAlpha*=cue.flash;
   const tip=x+span-4;
   line(g,[tip-added,y+19,tip,y+19],'#ffcf70',2);
   if(bar>=span-6)glow(g,tip,y+28,19,'#ffb439',.55);
   g.restore()
 }
 const warning=x+3+(span-6)*.4;
 line(g,[warning,y+16,warning,y+40],'#fff1c8',2)
}
function bottom(){
 const step=onFoot()?({pace:'trail',separated:'lost',regroup:'return'})[S.lower.step]:S.phase;
 const briefing=step==='pass';
 const y=instructionTop(),h=2*instructionPad+(wide?56:briefing?(small?133:compact?78:70):small?91:65);
 const msg=prompt(),onTrail=step==='trail';
 const detail=barDetail(),mid=y+h/2;
 if(!wide)instructionBar(y,h,msg,detail);
 const color=S.phase==='retry'?red:onTrail&&wind()?mint:warn()&&held?red:paper;
 if(wide)desktopStrip(msg,detail,color);
 if(S.phase==='watch'||S.phase==='echo'){
   if(!overlay)$('action').hidden=true;
   patternControls(y,h);return
 }
 if(!wide){
 if(briefing){
   // Split the two actions on small screens so the instructions stay readable.
   word(msg,W/2,small?y+28+instructionPad:mid-14,small?28:26,paper,'center',W-52);
   if(small){
     word(pipSteps[0],W/2,y+69+2*instructionPad,24,fog,'center',W-40);
     word(pipSteps[1],W/2,y+100+2*instructionPad,24,fog,'center',W-40)
   }else word(detail,W/2,mid+15+instructionPad,22,fog,'center',W-128)
 }else if(detail){
   const available=small?W-46:canSwitchRoute()?W-612:W-145;
   word(msg,W/2,mid-(small?17:11),small?27:26,color,'center',available);
   word(detail,W/2,mid+instructionPad+(small?18:15),small?22:20,S.phase==='choice'?gold:fog,'center',available)
 }else if(small)proseBold(msg,W/2,mid,W-50,27,color);
 else word(msg,W/2,mid+2,28,color,'center',W-143);
 if(!small)for(const x of (canSwitchRoute()?[W-42]:[42,W-42]))shine(g,x,mid,7,gold);
 }
 const rowY=y+h+instructionGap,rowCenter=wide?desktopCenter:(rowY+H)/2-1;
 if(S.phase==='choice'||S.phase==='feathers'){
   if(!overlay)$('action').hidden=true;
   const bh=wide?Math.max(48,actionHeight):compact?Math.max(70,actionHeight):small?102:85;
   if(small&&canSwitchRoute()){finalChoice(H-168,80);return}
   finalChoice(compact?round(rowCenter-bh/2):small?H-125:rowY+15,bh);return
 }
 if(['rolling','glide','climb'].includes(S.phase)){
  if(!overlay)$('action').hidden=true;rollPanel(small?H-74:wide?rowCenter:rowY+55);return
 }
 const labels={windResult:[blown()?'Ride the wind':'Take the ridge',null],steps:['Climb together','paw'],intro:['Start the trail',null],atGate:['Continue',null],gate:[fullTrail?'Walk through the arch':S.litAt.length?'1 of 2 gold':'Waiting…',null],pass:['Continue',null],retry:['Try again',null],lost:['Go back','paw'],return:['Reuniting…','paw'],summit:['Ring the bell','bell'],finish:['Play again','wind']};
 const [cta,icon]=onTrail?[held?'Sprinting…':'Hold to sprint','wind']:labels[step];
 const bh=small?83:actionHeight,by=compact?round(rowCenter-bh/2):small?H-106:rowY+15;
 if(onTrail||step==='return'||step==='lost'){
   const sprintWidth=wide?304:392;
   const tone=step==='lost'||warn()?red:wind()?mint:gold;
   drawSprintMeter(wide?rowCenter:small?rowY+53:by+49,step,tone);
   const bx=wide?W/2+168:small?25:612;
   button(bx,by,compact?sprintWidth:W-bx-25,bh,cta,icon,rate())
 }else {
   const w=wide?242:compact?392:small?W-50:740,pip=atPipPrompt();
   if(pip)$('action').hidden=true;
   if(fullTrail&&S.phase==='finish')reviewActions(cta,by+bh/2,bh);
   else button((W-w)/2,by,w,bh,cta,icon,false,pip?'Enter':'Space',pip?'pipContinue':'action');
 }
 if(S.phase==='finish')recap()
}
function proseBold(s,x,y,w,n,color){
 g.font='600 '+n+'px system-ui,sans-serif';
 if(g.measureText(s).width<=w){word(s,x,y,n,color,'center',w);return}
 let a=s.split(' '),b=Math.floor(a.length/2);
 word(a.slice(0,b).join(' '),x,y-16,n,color,'center',w);
 word(a.slice(b).join(' '),x,y+16,n,color,'center',w)
}
function modal(){
 if(overlay==='journal'){showJournal();return}
 if(overlay==='rank'||overlay==='cinder'){rankLog(overlay==='cinder');return}
 const paused=overlay==='pause',w=small?W-54:692,h=small?427:wide?302:354,x=(W-w)/2,y=(H-h)/2-28;
 rect(g,0,0,W,H,'#030c1abf');box(g,x,y,w,h,14,'#0a1821d9','#ccded959',1);
 windMark(x+55,y+54,1,mint);
 word(overlay==='hint'?'Tick’s hint':paused?'Journey paused':'How scoring works',x+97,y+55,small?40:33,gold,'left',w-150,'title');
 prose(panelText(),x+49,y+h*.45,w-98,small?26:20,h*.45,paper,5);
 const half=compact?245:(w-88)/2,bh=compact?actionHeight:72;
 const start=W/2-half-9,by=y+h-(wide?48:68)-bh/2;
 if(paused){
   buttonFace(g,start,by,half,bh,'choice',hover==='restart');
   word('Restart',start+half/2,by+bh/2,compact?desktopType(22,16):25,paper,'center');
   control('restart',start,by,half,bh,riverPractice?'Restart at Glasswater':'Restart the journey')
 }
 const ww=paused?half:compact?264:w-70,xx=paused?W/2+9:(W-ww)/2;
 button(xx,by,ww,bh,!moving()?'Got it':'Resume',compact?null:'wind',false,'')
}
function paint(){
 if(!ready&&cinema)return;
 if(cinema&&S.phase==='finish'){drawFinale();return}
 $('endingReplay').hidden=true;
 if(shrineView()){paintShrine();return}
 if(overlay!=='journal')$('reveal').hidden=true;
 if(overlay||!(S.phase==='finish'&&fullTrail||inLower()&&S.lower.step==='crossed'))$('journal').hidden=true;
 if(S.phase!=='finish'||pages.length<2){$('prev').hidden=true;$('next').hidden=true}
 $('takes').hidden=true;
 if(inLower())lowerScene();else scene();
 if(S.welcome){
   paintTrailGuide();
   if(S.chapterFade)paintChapterFade();
   return
 }
 const headerScale=(uiFactor()+.005*viewAmount())*(wide?.932:.962);
 screenLayer(headerScale,W/2,5,top,wide?8:10,wide?headerScale*(W-1280)/2:0);
 screenLayer(uiFactor(),W,H,coach,(wide?-8:-10)-actionLift()-tickGapPx*unitsPerPixel,-tickInset());
 if(S.phase==='retry')reviewAttempt();
 if(!fullTrail&&featherRoute&&S.phase==='summit')reflection();
 const lamps=S.phase==='echo'||S.phase==='watch';
 if(!settingLimit())for(const id of limitIds)$(id).hidden=true;
 if(!lamps)for(const id of [...lampIds,'replay'])$(id).hidden=true;
 if(S.phase!=='feathers')for(const id of featherIds)$(id).hidden=true;
 if(S.phase!=='choice'&&!lowerPair())for(const id of ['risk','safe'])$(id).hidden=true;
 screenLayer(uiFactor(),W/2,H,()=>{
   if(inLower()&&!onFoot())lowerBottom();else bottom();
   if(!overlay&&canSwitchRoute())routeButton();else $('switchRoute').hidden=true
 },-actionLift());
 if(!atPipPrompt()||overlay)$('pipContinue').hidden=true;
 if(overlay){
   for(const id of ['journal','prev','next','pause','rank','cinder','ask','risk','safe',...featherIds,...lampIds,'replay'])$(id).hidden=true;
   modal();$('action').disabled=false
 }else $('restart').hidden=true;
 const lit=highlight();
 const extra=S.phase==='retry'?attemptSummary():S.phase==='watch'&&lit>=0?'Flash '+(flashIndex()+1)+' of '+sequence().length+'. '+lampNames[lit]+' lantern.':
  S.phase==='echo'&&S.answers.length?'Your taps. '+S.answers.map(v=>lampNames[v]).join(', ')+'.':'';
 const signal=S.phase==='gate'&&S.litAt.length===1?'The left lantern is gold. The right is still blue.':inLower()&&onStones(S.lower)?'River limit '+S.lower.limit+'.':'';
 const board=S.phase==='finish'?scoreSummary():'';
 // Keep optional commentary out of the live control announcements.
 const tip=overlay||cinderAtBell()?'':tickCommentary().join(' ');
 if($('commentary').textContent!==tip)$('commentary').textContent=tip;
 if(overlay==='journal')announce(journalText());
 else if(overlay==='rank'&&riverPractice)announce(rank()+' · '+S.energy+' Aura out of 5. '+panelText());
 else if(overlay==='rank')announce(rank()+' '+(fullTrail?lowerSummary():'')+goals.map((v,i)=>v+' '+gradeLabel(i)).join('. '));
 else if(overlay==='cinder')announce('Cinder’s Aura. '+cinderRank()+'. '+cinderNote());
 else if(overlay)announce(panelText());
 else announce([cinderAtBell()?'Cinder. '+cinderLine:'',!fullTrail&&featherRoute&&S.phase==='summit'?reflectionSummary():fullTrail&&S.phase==='atGate'?cinderGreeting.join(' '):gathering()?wickGreeting.join(' '):'',S.phase==='pass'?pipGreeting.join(' '):featherRoute&&S.phase==='choice'?coinaxGreeting.join(' '):'',prompt(),barDetail(),signal,extra,board].filter(Boolean).join(' '))
 if(S.chapterFade)paintChapterFade();

}

