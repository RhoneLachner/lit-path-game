// Web Audio transport. Music follows the scene clocks, even after seeking or pausing.
// A generation counter prevents a late decode from reviving an old scene.
const denCrossfade=1.25;
function createMixer(bank, custom, notify) {
  const fxBuffers = new Map(), voices = new Set(), recent = new Map();
  const volume = { music: .40, effects: .80, mute: false };
  let ac, music, effects, master, duck = 1, generation = 0, active = null;
  let request = null, cached = null;
  const fades={openingIn:2,openingOut:6,leaveOpening:2,denIn:denCrossfade};
  let releasing=null;
  const levels = {'step-1':.23,'step-2':.23,'select':.36,'wash':.56,'landing':.52,
    'feather':.51,'tick-snap':.65,'coin-in':.30,'coin-out':.28,'aura-up':.44,
    'aura-down':.31,'greeting':.34,'cub-warning':.83,'together':.68,'clear':.74,'miss':.65,
    'light':.54,'summit-bell':.93,'page-turn':.18,'reunion-shimmer':.42};
  function node(to){
    const n=ac.createGain(); n.connect(to); return n;
  }
  function gain(n,value,seconds=.04){
    if(!n)return;
    const now=ac.currentTime;
    n.gain.cancelScheduledValues(now);
    n.gain.setTargetAtTime(value,now,seconds);
  }
  function adjust(){
    if(!ac)return;
    gain(master,volume.mute?0:.88,.012);
    gain(music,volume.music*duck,.07);
    gain(effects,volume.effects,.018);
  }
  function bytes(b64){
    const raw=atob(b64),a=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);
    return a.buffer
  }
  function decode(data){return ac.decodeAudioData(data)}
  function enable(){
    try{
      if(!ac){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)throw new Error('No Web Audio');
        // iOS mutes Web Audio in Silent Mode unless the page asks for playback, as video does.
        try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
        ac=new Context();
        const limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-6; limiter.ratio.value=6;limiter.knee.value=5;
        limiter.connect(ac.destination);
        master=node(limiter);music=node(master);effects=node(master);
        master.gain.value=volume.mute?0:.88;
        music.gain.value=volume.music*duck;effects.gain.value=volume.effects;
        for(const [id,clip] of Object.entries(bank.fx)){
          const decoded=decode(bytes(clip)).catch(()=>null);
          if(id==='river')decoded.then(buffer=>{riverBuffer=buffer});
          else fxBuffers.set(id,decoded)
        }
      }
      if(ac.state!=='running')ac.resume().catch(()=>notify('Tap a sound control to resume audio.'));
      return true
    }catch{notify('Audio unavailable in this browser. The game still works muted.');return false}
  }
  function source(buffer,bus,level=1){
    const v=ac.createBufferSource(),f=node(bus);
    v.buffer=buffer; f.gain.value=level; v.connect(f);
    const voice={v,f};
    v.onended=()=>{
      if(releasing?.voice===voice)releasing=null;
      voices.delete(voice);v.disconnect();f.disconnect()
    };
    return voice
  }
  function stop(voice,fade=.08){
    if(!voice||voice.stopped)return;
    voice.stopped=true;
    gain(voice.f,0,fade/4);
    try{voice.v.stop(ac.currentTime+fade)}catch{}
  }
  // A single bed on the effects bus follows distance, including when the player stops.
  let riverBuffer=null,riverVoice=null,riverLevel=0;
  function river(amount){
    if(!ac||!riverBuffer)return;
    const level=volume.mute||document.hidden||!volume.effects?0:.34*amount;
    if(level===riverLevel)return;
    riverLevel=level;
    if(!level){
      stop(riverVoice,.16);riverVoice=null;
      return
    }
    if(!riverVoice){
      riverVoice=source(riverBuffer,effects,0);
      riverVoice.v.loop=true;
      riverVoice.v.start()
    }
    gain(riverVoice.f,level,.095)
  }
  let fxGeneration=0;
  async function fx(id,delay=0,offset=0,rate=1,count=1){
    if(!ac||volume.mute||volume.effects===0||document.hidden)return;
    const now=ac.currentTime;
    const counting=id==='coin-in'||id==='coin-out';
    if(!counting&&now-(recent.get(id)??-5)<.075)return;
    recent.set(id,now);
    const ticket=fxGeneration, buffer=await fxBuffers.get(id);
    if(ticket!==fxGeneration||!buffer||offset>=buffer.duration||
       (ac.currentTime-now>.26&&id!=='summit-bell'))return;
    // Schedule one strike per coin on the audio clock. Keep large payouts
    // short and quiet enough to leave room for the following scene.
    const first=Math.max(ac.currentTime,now+delay);
    const hits=counting?count:1, rapid=hits>8;
    const spacing=rapid?.05:.155;
    const level=(levels[id]??.76)*(rapid?.42:1);
    for(let i=0;i<hits;i++){
      const voice=source(buffer,effects,level);
      voice.v.playbackRate.value=rate;
      voices.add(voice);
      voice.v.start(first+i*spacing,offset)
    }
  }
  function stopEffects(){
    river(0);fxGeneration++;recent.clear();
    for(const v of voices)stop(v,.035)
  }
  function forget(fade=.12){
    generation++;
    stop(active?.voice,fade);active=null
  }
  function clearRelease(){
    if(!releasing)return;
    const {voice}=releasing;releasing=null;
    stop(voice,.055)
  }
  // Fade only the outgoing track. Effects such as the bell stay on their own bus.
  function releaseMusic(id,seconds){
    if(active?.id!==id)return;
    const voice=active.voice;
    generation++;active=null;
    if(!voice)return;
    clearRelease();
    const now=ac.currentTime,until=now+seconds;
    const param=voice.f.gain,level=param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(level,now);
    param.linearRampToValueAtTime(0,until);
    voice.v.stop(until);
    releasing={voice,until}
  }
  function releaseOpening(){releaseMusic('opening',fades.leaveOpening)}
  function stopAll(){
    clearRelease();forget();stopEffects();
  }
  // Feather the very ends of loop buffers so a nonzero last sample cannot click
  // against the first. Neither the stored recording nor its length changes.
  function softenEdges(b){
    const count=Math.min(Math.round(b.sampleRate*.009),Math.floor(b.length/2));
    for(let c=0;c<b.numberOfChannels;c++){
      const data=b.getChannelData(c);
      for(let i=0;i<count;i++){
        const k=.5-.5*Math.cos(Math.PI*i/count);
        data[i]*=k;data[b.length-1-i]*=k
      }
    }
    return b
  }
  // Apply once to the decoded intro, leaving stored samples and cue times intact.
  // Keep all channels aligned. A seek or resume lands on the same fade curve.
  function softenOpening(b){
    const channels=Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i));
    const scan=Math.min(Math.round(3*b.sampleRate),Math.floor(b.length/4));
    let first=0,last=b.length-1;
    while(first<scan&&channels.every(x=>Math.abs(x[first])<.0002))first++;
    while(last>=b.length-scan&&channels.every(x=>Math.abs(x[last])<.0002))last--;
    const span=Math.max(0,last-first);
    const rate=Math.min(b.sampleRate,span/(fades.openingIn+fades.openingOut));
    const fadeIn=Math.floor(rate*fades.openingIn),fadeOut=Math.floor(rate*fades.openingOut);
    for(const x of channels){
      x.fill(0,0,first);x.fill(0,last+1);
      for(let i=0;i<fadeIn;i++)x[first+i]*=.5-.5*Math.cos(Math.PI*i/fadeIn);
      for(let i=0;i<fadeOut;i++)x[last-i]*=.5-.5*Math.cos(Math.PI*i/fadeOut)
    }
    return b
  }
  function trackLevel(id){return Math.max(0,Math.min(8,custom[id]?.level??1))}
  function prepare(id){
    if(!ac||!custom[id]?.data)return Promise.resolve();
    return track(id).then(()=>{},()=>{})
  }
  function track(id){
    const data=custom[id]?.data;
    if(!data)return Promise.reject(new Error('No recording selected'));
    if(cached?.id!==id||cached.data!==data)cached={id,data,ready:decode(bytes(data)).then(b=>id==='opening'?softenOpening(b):softenEdges(b))};
    return cached.ready
  }
  function setDuck(d){if(d!==duck){duck=d;adjust()}}
  function sync(id,time,loop=false,paused=false,d=.88){
    request={id,time,loop,paused};setDuck(d);
    if(id==='opening'&&!paused&&releasing)clearRelease();
    if(id==='hollow'&&active?.id==='opening'&&!paused)releaseOpening();
    if(id==='closing'&&active?.id==='shrine'&&!paused){
      releaseMusic('shrine',Math.max(.08,fades.denIn-time))
    }
    if(!ac||!id||!custom[id]?.data||paused||volume.mute||document.hidden){
      if(active)forget(!id&&active.id==='shrine'?.56:.12);
      return
    }
    if(active?.id===id){
      if(active.pending)return;
      // Resynchronise a cinematic after a seek or sustained frame drop.
      if(loop||Math.abs((ac.currentTime-active.start)-time)<.115)return
    }
    const transition=active&&active.id!==id;
    forget(transition?.7:.08);
    const ticket=generation;
    active={id,pending:true};
    track(id).then(buffer=>{
      if(ticket!==generation)return;
      // Start a chapter at its first note even if decoding took a few frames.
      const at=loop?time:request.time;
      active={id,start:ac.currentTime-at};
      if(!loop&&at>=buffer.duration)return;
      const voice=source(buffer,music,0);active.voice=voice;
      voice.v.loop=loop;
      // These fades belong to scene entry. The looping source never restarts them.
      const remaining=id==='closing'?fades.denIn-at:
        id==='hollow'&&releasing?releasing.until-ac.currentTime:0;
      if(remaining>.08){
        const now=ac.currentTime;
        voice.f.gain.setValueAtTime(0,now);
        voice.f.gain.linearRampToValueAtTime(trackLevel(id),now+remaining)
      }else gain(voice.f,trackLevel(id),transition?.17:.034);
      voice.v.start(0,loop?at%buffer.duration:Math.max(0,at))
    }).catch(()=>{
      if(ticket===generation){active={id,start:ac.currentTime-request.time};notify('Music could not load. Effects are still available.')}
    })
  }
  return {volume,enable,adjust,fx,river,sync,prepare,releaseOpening,stopAll,stopEffects,
    get running(){return ac?.state==='running'}}
}

