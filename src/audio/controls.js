// The soundtrack and mix ship with the game. One speaker controls both buses.
function createSoundControls(bank){
  const menu=$('audioStart'),icon=$('mixButton');
  const tracks=JSON.parse($('userMusic').textContent);
  const mixer=createMixer(bank,tracks,message=>console.warn(message));
  const score=createScore(mixer);
  for(const bus of ['music','effects']){
    const level=tracks.levels?.[bus];
    if(Number.isFinite(level)&&level>=0&&level<=1)mixer.volume[bus]=level
  }

  let started=false,starting=false,checked=false;
  function placement(inGame){
    const style=(mixer.volume.mute?'off ':'')+(inGame?'playing':'');
    if(icon.className!==style)icon.className=style
  }
  function controls(){
    const label=mixer.volume.mute?'Unmute sound':'Mute sound';
    icon.setAttribute('aria-label',label);
    icon.title=label+' (M)';
    placement(ready&&S.phase!=='finish'&&!shrineView())
  }
  async function chooseStart(){
    if(started||starting||!opening)return;
    starting=true;
    if(!mixer.volume.mute&&!mixer.enable())mixer.volume.mute=true;
    mixer.adjust();menu.hidden=true;icon.hidden=true;
    if(!mixer.volume.mute)await mixer.prepare('opening');
    starting=false;started=true;controls();opening.startMix()
  }
  // Keep the first black frame still when the browser requires a gesture.
  function checkAutoplay(){
    if(checked)return;
    checked=true;
    const available=mixer.enable();
    setTimeout(()=>{
      if(started||starting||!opening)return;
      icon.hidden=false;
      if(!available||mixer.running)chooseStart();
      else menu.hidden=false
    },available&&!mixer.running?180:0)
  }
  function toggleMute(){
    if(!mixer.volume.mute){
      mixer.volume.mute=true;
      score.halt()
    }else if(mixer.enable()){
      mixer.volume.mute=false
    }
    mixer.adjust();controls();
    if(!mixer.volume.mute&&opening&&started)opening.resumeMix()
  }

  $('soundBegin').onclick=chooseStart;
  icon.onclick=e=>{
    toggleMute();
    if(e?.detail)icon.blur()
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){opening?.holdTitle();score.halt()}
    else if(started){
      if(!mixer.volume.mute)mixer.enable();
      opening?.resumeMix()
    }
  });
  document.addEventListener('click',e=>{
    if(!started||mixer.volume.mute||icon.contains(e.target)||e.target===icon)return;
    mixer.enable();
    // A real page turn plays its own paper sound. Reward cues replace clicks.
    if(overlay==='takes'&&(e.target.id==='next'||e.target.id==='prev'))return;
    if(['safe','risk'].includes(e.target.id)&&['bend','offer','keepOrRisk'].includes(inputScene()))return;
    if(e.target.tagName==='BUTTON'&&!['soundBegin','action','filmGo','left','center','right','pipContinue'].includes(e.target.id))mixer.fx('select')
  },true);
  function hotkey(e){
    if(e.target===$('initials'))return false;
    if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
      e.preventDefault();
      if(!e.repeat&&(opening||ready))toggleMute();
      return true
    }
    if(!started){
      if(e.target?.tagName==='BUTTON')return true;
      if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)chooseStart()}
      return true
    }
    if(e.target===icon&&['Space','Enter'].includes(e.code))return true;
    if(!mixer.volume.mute&&!e.repeat)mixer.enable();
    return false
  }
  controls();
  return {hotkey,score,
    get waiting(){return !started},
    get busy(){return !started},
    intro(t,paused,atTitle=false){
      $('filmTools').hidden=!started;
      if(!started){checkAutoplay();return}
      icon.hidden=false;placement(false);
      score.intro(t,paused,atTitle)
    },
    playMode(){
      if(!started){started=true;menu.hidden=true;if(!mixer.enable())mixer.volume.mute=true}
      icon.hidden=false;controls()
    },
    frame(){
      if(!started)return;
      placement(S.phase!=='finish'&&!shrineView());
      score.update()
    }
  }
}

