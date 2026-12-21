// Scoring is already complete when the bell rings. These scenes only read the result.
// One ring action. Three diminishing resonances share the visual time base.
const bellHold=4.98, reunionFade=5.06, denAt=bellHold+reunionFade+.72;
const denEntryTime=low?bellHold+1.88:denAt;
const reunionLightAt=bellHold+(low?0:3.14);
const reunionFadeAt=low?denEntryTime-.72:bellHold+4.61;
const bellStrikes=[[0,1],[1.4,.72],[2.88,.51]];
function drawBellEchoes(h){
 for(const [at,energy] of bellStrikes){
   const elapsed=h-at;
   if(elapsed<0||elapsed>2.1)continue;
   const t=elapsed/2.1;
   const edge=24+190*(1-(1-t)**1.55);
   const fade=energy*(1-t)**1.35;
   glow(g,361,132,100,'#ffb324',.48*energy*Math.exp(-elapsed*3));
   glow(g,361,137,47,'#fff5ae',.60*energy*Math.exp(-elapsed*4.2));
   ring(g,361,145,edge,.63,'#ffe989',.91*fade,1.75);
   if(t>.08)ring(g,361,145,edge-19,.63,'#fff3b8',.45*fade,1);
   burst(g,362,135,elapsed/1.48,'#fff1a4',Math.round(40*energy),163*energy)
 }
}
const resultsAt=denAt+denWalkExtra+14.6+flyDetour;
const reunionAge=()=>S.age-bellHold;
const endTime=()=>low?bellHold+3.96:resultsAt;
function denPlaying(){
 return !!cinema&&S.phase==='finish'&&S.age<endTime()
}
// Return to the same bell without creating another run or advancing the timer.
function replayEnding(){
 if(!cinema||S.phase!=='finish'||denPlaying()||overlay)return;
 hideFinalControls();hover='';downAction='';phase('summit');paint()
}
function startFromBeginning(){
 sound.score.reset();
 hideFinalControls();
 if(endingPreset){
   endingPreset=null;records.length=0;pages=[];page=0;bestLabel='';persistent=true
 }
 current=null;standings=null;cardImage=null;session++;reset();revealOutcomes=false;
 if(!loadStory)return;
 ready=false;last=0;lastPaint=-1;downAction='';hover='';spaceDown=false;
 for(const id of buttonIds)$(id).hidden=true;
 $('filmMatte').hidden=false;$('filmMatte').style.opacity='1';
 $('commentary').textContent='';announce('');
 loadStory();
 beginOpening().catch(err=>{console.warn(err);opening=cinema=null;beginTrail()})
}
function bounding(t,start,end){
 const u=clamp((t-start)/(end-start));
 return 4*u*(1-u)
}
function oakArrival(x,y,u,l){
 const invite=l.step==='invite';
 if(l.joined&&l.step!=='joined')return false;
 if(!l.joined&&(!invite||S.age<.34)){
   cinema.anxiousFox(x,y,.229,4.36+u,invite?range(S.age,.02,.34):0);
   return true
 }
 const a=invite?S.age:2.25+S.age;
 const hop=low?0:.71*bounding(a,.56,1.13)+bounding(a,1.32,2.01);
 const press=low?0:cycle(a,.37,.49,.55,.69)+cycle(a,1.04,1.13,1.22,1.4)+cycle(a,1.92,2.01,2.07,2.21);
 const smile=low?1:Math.max(cycle(a,.43,.61,1.07,1.25),cycle(a,1.31,1.52,2.69,2.94));
 cinema.joyfulKit(x,y,.229,-1,u,hop,smile,press,.145);
 return true
}
// Land, exchange a smile, then lean together. The two poses use one clock.
function reunionPose(){
 const a=low?(reunionAge()<0?0:4.36):Math.max(0,reunionAge());
 const close=range(a,2.92,3.61);
 const brush=cycle(a,3.46,3.94,4.02,4.61);
 return {a,close,brush}
}
// A single gathering of light when the foxes touch. These world coordinates
// follow the summit camera. The open center keeps both faces unobstructed.
const reunionGlints=[
 // x, y, delay after contact, radius, rise
 [377,164,0,4.6,9], [413,148,.07,4.7,11], [396,140,.21,3.2,10],
 [361,166,.23,3.4,7], [428,158,.27,3.2,9], [441,148,.40,4.8,12],
 [386,149,.49,2.6,7], [353,181,.58,3.5,9], [424,137,.68,2.9,8],
 [404,137,.79,4.1,12], [373,166,.9,2.8,7], [453,161,.93,2.8,9]
];
function reunionLight(){
 const elapsed=S.age-reunionLightAt;
 if(elapsed<0||elapsed>2.21)return;
 const strength=low?.66:cycle(elapsed,0,.45,1.03,2.17);
 glow(g,397,163,40,'#ffbd54',.14*strength);
 for(const [cx,cy,delay,size,rise] of reunionGlints){
   if(low&&size<3.3)continue;
   const p=low?.46:(elapsed-delay)/1.24;
   if(p<=0||p>=1)continue;
   const k=cycle(p,0,.35,.43,1),x=cx+(cx-399)*p*.077,y=cy-rise*p;
   const r=size*(.48+.52*k);
   g.save();
   g.globalAlpha*=k*(low?.82:1);
   glow(g,x,y,3.25*r,'#ffbc3d',.68);
   shine(g,x,y,r*1.34,'#ce781c');
   shine(g,x,y,r,'#fffde3');
   if(!low){
     const dx=cx<399?-1:1;
     shine(g,x+dx*4,y+3.1,.34*r,'#fff2a5');
     rect(g,x-dx*4.4,y-3,.95,.95,'#fffde3')
   }
   g.restore()
 }
}
function returningMother(){
 if(reunionAge()<0)return;
 const {a,close,brush}=reunionPose();
 const walk=cycle(a,.12,.59,1.82,2.32)+.3*cycle(a,2.99,3.19,3.34,3.61);
 const x=mix(517,434,range(a,.14,2.28))-6.5*close;
 const bow=.31*range(a,1.94,2.65)-.17*close+.13*brush+.05*range(a,4.21,4.83);
 const relief=range(a,1.86,2.44);
 g.save();g.globalAlpha*=range(a,.1,.74);
 cinema.mother(x,198,.312,-1,low?0:S.clock,(517-x)*.267,walk,bow,false,relief,close);
 g.restore()
}
function greetingKit(u){
 if(!low&&reunionAge()<.36){
   // The cub steps back beside the traveler, then turns when his mother appears.
   const step=range(S.age,.54,1.93),cameOver=S.bellArrival?.cub||0;
   const x=mix(373+18*cameOver,341,step),y=mix(208-6*cameOver,201,step);
   kit(x,y,step>.01?-1:1,step>0&&step<1,true,.98,u);
   return
 }
 const {a,close,brush}=reunionPose();
 const x=341+15*range(a,.69,1.43)+19*range(a,1.74,2.54)+7*close;
 const hop=.75*bounding(a,.69,1.43)+.91*bounding(a,1.74,2.54)+.12*bounding(a,2.96,3.53);
 const press=cycle(a,.48,.63,.69,.77)+cycle(a,1.36,1.46,1.63,1.8)+cycle(a,2.4,2.54,2.65,2.81)+.36*brush;
 const lean=.12+.12*range(a,2.43,2.89)+.19*close-.095*brush;
 cinema.joyfulKit(x,201,.229,1,u,hop,range(a,.7,.96),press,lean,close)
}
function paintEnding(){
 const t=denClock(S.age-denAt);
 const inDen=S.age>=denEntryTime;
 if(inDen){
   cinema.size(W,H,small);
   cinema.denEnding(t,aura()===5,-1)
 }else{
   scene();
   if(!low){
     g.save();g.globalAlpha=range(S.age,bellHold+reunionFade,denAt);
     rect(g,0,0,W,H,'#01040d');g.restore()
   }
 }
 const line=reunionAge()<0?'The summit bell rings.':
   !inDen&&(low||reunionAge()>=3.24)?'The mother fox and cub nuzzle beneath the bell.':
   !inDen?'The cub bounds up to his mother beneath the bell.':
   low||t>=12.54+flyDetour?'The foxes sleep in their den. Tick caught the fly.':
   t<4.61?'The foxes walk into their den.':t<8.05?'The cub curls up beside his mother.':
   t<9.56+flyDetour?'The little fly from the woods circles above the sleeping foxes.':
   'The foxes sleep. Tick spots the little fly from the woods.';
 announce(line)
}

