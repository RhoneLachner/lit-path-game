// One clock owns the canvas at a time. The trail is inert through the title.
function loadFilm(files){
 const images={cast:castImage};
 return Promise.all(Object.entries(files).filter(([key])=>!endingPreset||key==='den').map(([key,src])=>new Promise((resolve,reject)=>{
   const im=new Image();
   im.onload=()=>{images[key]=im;resolve()};
   im.onerror=()=>reject(new Error('Unable to decode '+key));
   im.src=src
 }))).then(()=>images).catch(err=>{console.warn(err);return null})
}
async function beginOpening(){
 const images=await launchFilm;
 launchFilm=null;
 if(!images){beginTrail();return}
 if(document.fonts)await Promise.allSettled([document.fonts.load('bold 94px Dawn'),document.fonts.load('32px Leaves')]);
 const f=cinema=film(canvas,images,actorFrames,!!endingPreset);
 if(endingPreset){
   // The example never touches the player's score history.
   S=endingPreset;S.age=0;persistent=false;
   f.size(W,H,small);f.release();refreshTick();beginTrail();return
 }
 const tools=$('filmTools'),go=$('filmGo'),skip=$('filmSkip'),replay=$('filmReplay'),pause=$('filmPause'),seek=$('filmSeek');
 const label=canvas.getAttribute('aria-label');
 // Reduced motion starts paused on the fully legible first card.
 let t=low?f.cues[0][4].hold:0,paused=low||sound.waiting,over=false,previous=null,queued=false;
 const title=()=>t>=f.STOP;
 // Only a natural arrival carries the opening performance over the title.
 // A skip stops it. Hover and resize must never replay the tail.
 let titleElapsed=0,titleSince=null;
 const tail=()=>titleElapsed+(titleSince===null?0:(performance.now()-titleSince)/1000);
 function holdTitle(){titleElapsed=tail();titleSince=null}
 function sync(){
   const atTitle=title();
   const light=f.forestLight(t);
   // Keep keyboard controls available on black, including when paused.
   const show=paused?1:light;
   tools.style.opacity=String(show);
   tools.style.pointerEvents=show>0?'auto':'none';
   $('filmMatte').style.opacity=String(1-light);
   pause.hidden=skip.hidden=atTitle;
   go.hidden=replay.hidden=!atTitle;
   seek.hidden=atTitle||!paused;
   pause.textContent=paused?'Play':'Pause';
   seek.value=String(t);
   if(atTitle){
     const [x,y,w,faceHeight]=f.chapterKey();
     const h=Math.max(faceHeight,small?92:hitHeight);
     go.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*w/W+'%;height:'+100*h/H+'%;transform:translate(-50%,-50%)'
   }
 }
 function render(){
   f.size(W,H,small);
   f.draw(t,true,over);
   const sceneTime=t-f.PRELUDE;
   const cue=f.cues.find(([a,b])=>t>=a&&t<=b);
   const words=title()?'The Lit Path. A journey in discipline. Chapter One. The Hollow. Continue.':cue?.[2]||
      (sceneTime>=37.2&&sceneTime<41.4?'While his mother sleeps, a cub follows a fly out of the den.':
       sceneTime>=53.7&&sceneTime<58.8?'The cub calls for his mother beneath an old oak.':
       '');
   announce(words);
   const description=words||(t>=f.CHAPTER?'Chapter One reveal':'Prologue');
   if(canvas.getAttribute('aria-label')!==description)canvas.setAttribute('aria-label',description);
   sync();
   if(title()&&!paused&&!sound.busy&&!document.hidden&&titleSince===null)titleSince=performance.now();
   sound.intro(t+(title()?tail():0),paused,title());
   if(!sound.busy&&!paused&&!title()&&!queued){queued=true;requestAnimationFrame(advance)}
 }
 function advance(now){
   queued=false;
   if(!opening||title()||paused||sound.busy){previous=null;return}
   if(previous!==null)t=Math.min(f.STOP,t+clamp((now-previous)/1000,0,.125));
   previous=now;render()
 }
 function change(at,stop){
   if(!opening)return;
   titleElapsed=0;titleSince=null;
   t=clamp(at,0,f.STOP);paused=stop;previous=null;render()
 }
 function enter(){
   if(!opening||!title())return;
   opening=null;tools.hidden=go.hidden=true;
   for(const n of [go,pause,skip,replay,seek])n.onclick=n.oninput=n.onpointerenter=n.onpointerleave=null;
   canvas.setAttribute('aria-label',label);
   f.release();beginTrail(true)
 }
 opening={
   startMix(){change(low?f.cues[0][4].hold:0,low)},
   holdTitle,
   resumeMix(){previous=null;render()},
   resize:render,
   pause(){if(!title()&&!paused)change(t,true)},
   onKey(e){
     if(e.altKey||e.metaKey||e.ctrlKey)return;
     if(e.code==='Escape'){e.preventDefault();if(!title())change(f.STOP,true);return}
     if(e.target===seek&&e.code!=='Space')return;
     if(e.code==='Home'){e.preventDefault();change(0,false);return}
     if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();change(t+(e.code==='ArrowLeft'?-5:5),paused);return}
     if(e.code!=='Space'&&e.code!=='Enter'&&e.code!=='KeyP')return;
     if(e.target?.tagName==='BUTTON'&&!e.target.hidden&&e.code!=='KeyP')return;
     e.preventDefault();if(e.repeat)return;
     if(title())enter();else change(t,!paused)
   }
 };
 go.onpointerenter=()=>{over=true;render()};
 go.onpointerleave=()=>{over=false;render()};
 go.onclick=enter;
 pause.onclick=()=>change(t,!paused);
 skip.onclick=()=>change(f.STOP,true);
 replay.onclick=()=>change(0,false);
 seek.max=f.STOP;seek.oninput=()=>change(Number(seek.value),true);
 tools.hidden=false;$('loading').hidden=true;
 render()
}
