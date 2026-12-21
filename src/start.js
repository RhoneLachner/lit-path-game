let cinema=null,launchFilm=null,opening=null,loadStory=null,endingPreset=null;
reset();
let ready=false,last=0,spaceDown=false,downAction='',lastPaint=-1;
const sound=createSoundControls(SOUND_BANK);

function stopHold(){pointer=null;held=false}
function toggle(next){
 stopHold();overlay=overlay?'':next;hover='';downAction='';paint();
 if(!overlay&&S.phase==='finish'&&cinema){
   const back={takes:'takes',journal:'journal',nameEntry:'addName',shareCard:'share',rank:'rank'};
   const target=$(back[next]||'journal');if(!target.hidden)target.focus({preventScroll:true});
 }else if(!$('action').hidden)$('action').focus({preventScroll:true})
}
function endHold(){stopHold()}
function release(e){
 if(e.pointerId===pointer){if(e.type==='pointerup'||!e.type)endHold();else stopHold();paint()}
}
function secondary(id){
 if(S.welcome)return;
 if(denPlaying())return;
 if(id==='endingReplay'){replayEnding();return}
 if(id==='saveName'&&overlay==='nameEntry'){submitName();return}
 if(S.phase==='finish'&&!overlay){
   if(id==='addName'){openName();return}
   if(id==='share'){shareResults();return}
 }
 if(id==='takes'&&!overlay&&S.phase==='finish'&&!denPlaying()){
   beginBook();toggle('takes');
   if(!$('next').disabled)$('next').focus({preventScroll:true});
   return
 }
 if(overlay==='takes'&&(id==='prev'||id==='next')){turnBook(volume.index+(id==='prev'?-1:1));return}
 if(overlay==='journal'&&id==='reveal'){revealOutcomes=!revealOutcomes;paint();return}
 if(overlay&&id!=='restart')return;
 if(id==='journal')revealOutcomes=S.phase==='finish';
 if(id==='pause')toggle(moving()?'pause':'info');
 else if(id==='ask')toggle('hint');
 else if(id==='rank'||id==='cinder'||id==='journal')toggle(id);
 else if(id==='prev'||id==='next')flip(id==='prev'?-1:1);
 else if(id==='restart'&&overlay==='pause'){reset();paint()}
 else if(id==='switchRoute'){switchRoute();paint()}
 else if(limitIds.includes(id)){setRiverLimit(limitIds.indexOf(id)+1);paint()}
 else if(featherIds.includes(id)){pickFeather(featherIds.indexOf(id));paint()}
 else if(id==='safe'||id==='risk'){if(inLower())lowerPick(id==='risk'?1:0);else choose(id==='risk');paint()}
 else if(lampIds.includes(id)){tap(lampIds.indexOf(id));paint()}
 else if(id==='pipContinue'||id==='replay'){playPattern(id);paint()}
}
const buttonIds=['action','endingReplay','journal','takes','share','addName','saveName','download','reveal','pipContinue','ask','pause','restart','rank','cinder',...lampIds,'replay','switchRoute','safe','risk',...limitIds,...featherIds,'prev','next'];
bindScroll(scoreList);
$('initials').addEventListener('input',cleanName);
$('initials').addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)submitName()}
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();toggle('');$('addName').focus({preventScroll:true})}
});
for(const id of buttonIds){
 const b=$(id);
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover=id});
 b.addEventListener('pointerleave',()=>{if(hover===id)hover=''});
 if(id==='download')continue;
 b.addEventListener('contextmenu',e=>e.preventDefault());
 if(id!=='action'){b.addEventListener('click',()=>secondary(id));continue}
 b.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||!ready)return;
  // Ignore a press begun on the disabled button, including a release after gold.
  downAction=b.disabled?'':overlay||inputScene();
  if(!overlay&&holdAction()){
    e.preventDefault();pointer=e.pointerId;b.setPointerCapture(e.pointerId);held=true;paint()
  }
 });
 b.addEventListener('lostpointercapture',release);
 b.addEventListener('click',e=>{
  if(!ready||b.disabled||S.phase==='return'&&!overlay)return;
  if(e.detail!==0&&downAction!==(overlay||inputScene()))return;
  if(!overlay&&holdAction()){if(e.detail===0){if(held)endHold();else held=true;paint()}return}
  startAction();paint()
 });
}
// Pointer hits follow the world-to-canvas transform, including portrait scaling.
function postAt(e){
 if(!ready||overlay||S.phase!=='echo')return -1;
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 return lampTargets.findIndex(t=>abs(t.x-x)<=t.w&&abs(t.y-y)<=t.h)
}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 const route=pathAt(e);
 if(route||inLower()&&['river','jump'].includes(S.lower.step)){
   hover=route;canvas.style.cursor=route?'pointer':'';return
 }
 const i=postAt(e);
 if(lampIds.includes(hover)||i>=0)hover=lampIds[i]||'';
 canvas.style.cursor=i>=0?'pointer':''
});
canvas.addEventListener('pointerleave',()=>{
 if(lampIds.includes(hover)||inLower())hover='';
 canvas.style.cursor=''
});
canvas.addEventListener('click',e=>{
 const route=pathAt(e);
 if(route){canvas.style.cursor='';secondary(route);return}
 const i=postAt(e);if(i<0)return;
 tap(i);if(S.phase!=='echo'){hover='';canvas.style.cursor=''}paint()
});
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
const lampKeys={ArrowLeft:0,KeyA:0,Digit1:0,ArrowDown:1,ArrowUp:1,KeyS:1,Digit2:1,ArrowRight:2,KeyD:2,Digit3:2};
window.addEventListener('keydown',e=>{
 if(sound.hotkey(e))return;
 if(e.code==='KeyV'&&wide&&e.target!==$('initials')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   e.preventDefault();if(e.repeat)return;
   // Temporary comparison only. The next size change restores automatic framing.
   viewOverride=viewAmount()<.5?1:0;tickBackdrop=null;
   const status=$('viewStatus');
   status.textContent=viewOverride?'Wider view':'Original view';
   status.dataset.view=viewOverride?'wide':'original';
   if(opening)opening.resize();else if(ready)paint();
   return
 }
 if(opening){opening.onKey(e);return}
 if(e.target===$('initials'))return;
 if(S.welcome){
   if(['Space','Enter','Escape'].includes(e.code)&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
     if(e.code!=='Escape'&&e.target?.tagName==='BUTTON'&&e.target!==$('action')&&!e.target.hidden)return;
     e.preventDefault();
     if(!spaceDown&&!e.repeat){spaceDown=e.code!=='Escape';closeTrailGuide()}
   }
   return
 }
 if(overlay==='shareCard'&&e.code==='Escape'){
   e.preventDefault();toggle('');$('share').focus({preventScroll:true});return
 }
 if(e.target===$('download')&&(e.code==='Enter'||e.code==='Space')){
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('download').click()}return
 }
 if(denPlaying()){
   if(['Escape','Enter','Space'].includes(e.code))e.preventDefault();
   return
 }
 if(!ready||e.altKey||e.ctrlKey||e.metaKey)return;
 if(S.phase==='finish'&&cinema){
   if(e.code==='KeyH')return;
   if(e.code==='Escape'&&overlay){
     e.preventDefault();if(!e.repeat)toggle(overlay);return
   }
   if(overlay==='takes'&&bookKey(e))return;
   if(scrollKey(e))return;
   if(!overlay&&e.code==='Space'&&e.target?.className==='scrollWindow'){
     e.preventDefault();const list=scoreList;
     setOffset(list,list.offset+(e.shiftKey?-1:1)*list.height*.84);paint();return
   }
   if(!overlay&&e.target?.className==='scrollWindow'&&e.code==='Enter'){e.preventDefault();return}
   if(overlay==='nameEntry'&&e.code==='KeyP')return;
 }
 if(!overlay&&canSwitchRoute()&&['ArrowUp','ArrowDown'].includes(e.code)){
   const id=e.target===$('switchRoute')?(settingLimit()?limitIds[0]:inLower()?'safe':featherIds[0]):'switchRoute';
   e.preventDefault();$(id==='safe'&&!lowerPair()?'switchRoute':id).focus({preventScroll:true});return
 }
 if(!overlay&&S.phase==='echo'&&!e.repeat){
   if(Object.prototype.hasOwnProperty.call(lampKeys,e.code)){
    e.preventDefault();tap(lampKeys[e.code]);paint();return
   }
   if(e.code==='KeyR'){secondary('replay');return}
 }
 if(!overlay&&settingLimit()&&/^Digit[123]$/.test(e.code)&&!e.repeat){
   e.preventDefault();secondary(limitIds[Number(e.code.slice(-1))-1]);return
 }
 if(!overlay&&(settingLimit()||lowerPair()||['choice','feathers'].includes(S.phase))&&['ArrowLeft','ArrowRight'].includes(e.code)){
    const options=settingLimit()?limitIds:S.phase==='feathers'?featherIds:['safe','risk'];
    const dir=e.code==='ArrowLeft'?-1:1;
    const current=options.indexOf(document.activeElement?.id);
    const next=current<0||options.length===2?(dir<0?0:options.length-1):clamp(current+dir,0,options.length-1);
    e.preventDefault();$(options[next]).focus({preventScroll:true});return
 }
 if(e.code==='Escape'||e.code==='KeyP'){
   e.preventDefault();if(!e.repeat&&(overlay||moving()))toggle('pause');return
 }
 if(e.code==='KeyH'&&!e.repeat&&!shrineView()){toggle('hint');return}
 if(e.code!=='Space'&&e.code!=='Enter')return;
 // A sprint ends on arrival. Only a new Continue activation can start Pip.
 if(!overlay&&atPipPrompt()){
   const next=$('pipContinue');
   if(e.target?.tagName==='BUTTON'&&!e.target.hidden&&e.target!==next)return;
   e.preventDefault();
   if(spaceDown||e.repeat||next.hidden)return;
   if(e.code==='Enter'||e.target===next){spaceDown=true;secondary('pipContinue')}
   return
 }
 const altButton=e.target?.tagName==='BUTTON'&&e.target.id!=='action'&&!e.target.hidden;
 if(altButton&&(S.phase==='finish'||['journal','reveal','switchRoute'].includes(e.target.id)||e.code==='Enter'||settingLimit()||lowerPair()||['choice','feathers','echo'].includes(S.phase)&&!overlay))return;
 e.preventDefault();if(spaceDown||e.repeat)return;
 spaceDown=true;
 if(holdAction()&&!overlay)held=true;
 else startAction();
 paint()
});
window.addEventListener('keyup',e=>{
 if(sound.busy)return;
 if(e.code==='Space'||e.code==='Enter'){spaceDown=false;if(pointer===null)endHold()}
});
function autoPause(){
 if(sound.busy)return;
 if(opening){opening.pause();return}
 spaceDown=false;last=0;stopHold();
 if(ready&&moving()&&!overlay)toggle('pause')
}
window.addEventListener('blur',autoPause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
function refreshSize(){
 if(!resize())return;
 if(opening)opening.resize();else if(ready)paint()
}
window.addEventListener('resize',refreshSize);
// A parent panel can resize while the browser window remains the same.
if(window.ResizeObserver){
 const frameObserver=new window.ResizeObserver(refreshSize);
 frameObserver.observe($('gameFrame'))
}
function frame(now){
 if(!ready)return;
 if(sound.busy||document.hidden){last=0;requestAnimationFrame(frame);return}
 const dt=last?Math.min((now-last)/1000,.12):0;last=now;
 update(dt);sound.frame();
 if(now-lastPaint>=(moving()?15:32)){paint();lastPaint=now}
 requestAnimationFrame(frame)
}
resize();
skyAtlas.onerror=wingsAtlas.onerror=bg.onerror=castImage.onerror=poolImage.onerror=()=>{$('loading').textContent='The path could not load. Open this file in a browser with WebP support.'};
let imagesReady=0;
skyAtlas.onload=wingsAtlas.onload=bg.onload=castImage.onload=poolImage.onload=()=>{
 if(++imagesReady!==5)return;
 if(launchFilm){beginOpening().catch(err=>{
    console.warn(err);cinema=opening=null;$('filmTools').hidden=$('filmGo').hidden=true;beginTrail()
 });return}
 beginTrail()
};
function beginTrail(fromFilm=false){
 if(ready)return;
 if(useWideLayout)$('filmMatte').hidden=true;
 $('loading').hidden=true;ready=true;sound.playMode();
 if(fromFilm)openChapter(true);
 if(fromFilm&&inLower()&&S.lower.step==='begin')showTrailGuide();
 else paint();
 requestAnimationFrame(frame);
 if(document.fonts)Promise.allSettled([document.fonts.load('32px Dawn'),document.fonts.load('22px Leaves')]).then(paint)
};

skyAtlas.src='assets/images/sky.webp';
wingsAtlas.src='assets/images/landscape-edges.webp';
bg.src='assets/images/trail.webp';
poolImage.src='assets/images/glasswater.webp';
castImage.src='assets/images/characters.png';
loadStory=()=>{launchFilm=loadFilm({"deep":"assets/images/deep-woods.png","den":"assets/images/den.webp","guide":"assets/images/guide.png","pass":"assets/images/pass.png","memory":"assets/images/memory.png","hollow":"assets/images/hollow.webp"});};loadStory();
