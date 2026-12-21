// Only the narrow strip of sky crossed by the birds needs a foreground mask.
// Coordinates follow the original 724-unit map at any camera zoom or pixel density.
let birdStrip;
function createBirdStrip(){
  const width=512*4,height=64*4;
  const layer=makeCanvas(width,height),occluders=makeCanvas(width,height);
  const ctx=occluders.getContext('2d');
  ctx.scale(4,4);
  ctx.translate(-106,-70);
  ctx.fillStyle = '#000';
  function cut(...v) {
    ctx.beginPath(); ctx.moveTo(v[0],v[1]);
    for(let j=2;j<v.length;j+=2) ctx.lineTo(v[j],v[j+1]);
    ctx.closePath();ctx.fill();
  }
  cut(266,74,456,74,456,87,452.5,87,452.5,95,270,95,270,89,267,88);
  cut(284.5,88,309.5,88,309.5,160,284,160);
  cut(413.2,88,438.2,88,438.2,160,413.2,160);
  cut(285,91,278,97,274,103,278,104,275.5,107,278,110,279,115,282,115,285,108);
  cut(437,91,442,95,447,101,445,107,446,111,443,114,437,105);
  cut(306,110,321,92,331,93,309,117);
  cut(391,94,396,92,416,111,415,118);
  cut(325,100,321.5,109,320.5,119,318,121,319,133,321,133,324,125,324,119,323,115,326,109,326,103);
  cut(396,102,397,110,402,116,400,123,403,135,406,134,405,118,407,114,402,106,399,102);
  cut(329,94,336,92,334,106,330,104);
  cut(388,93,394,93,393,102,388,102);
  cut(358,93,365,93,365,102,358,102);
  ctx.beginPath();ctx.arc(361.5,104,8.3,0,Math.PI*2);ctx.fill();
  cut(355,109,368,109,375,111,379,116,379,134,381,138,386,143,386,149,382,151,341,151,337,148,337,143,342,137,344,133,344,118,347,113,352,111);
  return {layer,occluders}
}

function shrineBirds(seconds,opacity=1){
  if(opacity<=0)return;
  if(!birdStrip)birdStrip=createBirdStrip();
  const {layer,occluders}=birdStrip;
  const ctx=layer.getContext('2d');
  ctx.clearRect(0,0,layer.width,layer.height);
  ctx.save();
  ctx.scale(4,4);
  ctx.translate(-106,-70);
  const wave = Math.sin;
  // Variations in height allow glimpses through both sides of the arch.
  const flock = [[0,102,5.7],[27,91,4.7],[65,110,5.4],[107,112,5.1],[155,102,4.9]];
  for (const [i,[off,base,span]] of flock.entries()) {
    const x = 609 - ((117 + off + seconds * 21.25) % 493);
    const y = base + 3.2 * wave(seconds * .74 + i * 1.38) + 1.1 * wave(seconds * 1.43 + i);
    const k = wave(seconds * (4.7 + .12*i) + i * 2.1);
    const l = span * (.95 - .12 * k * k);
    const lift = 2.6 * k - .85;
    const tip = lift - .57 + 1.08 * wave(seconds * (4.7 + .12*i) + i * 2.1 - .56);
    ctx.save();
    ctx.translate(x,y);
    ctx.globalAlpha = .83 * Math.max(0, Math.min(1, (x - 116) / 39, (609 - x) / 36));
    ctx.fillStyle = '#41233d';
    ctx.beginPath();
    ctx.moveTo(-l-.5,tip);
    ctx.quadraticCurveTo(-l*.44, lift - 1.25, 0, .03);
    ctx.quadraticCurveTo(l*.45, lift - 1.38, l+.6, tip-.4);
    ctx.quadraticCurveTo(l*.42, lift+.85, .58, 1.16);
    ctx.lineTo(-.53,1.28);
    ctx.quadraticCurveTo(-l*.5, lift+.65, -l-.5,tip);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.drawImage(occluders,0,0);
  ctx.restore();
  g.save();
  g.imageSmoothingEnabled=true;
  g.globalAlpha*=opacity;
  g.drawImage(layer,106,70,512,64);
  g.restore()
}

// The chapter break borrows the same landscape as the playable trail.
// Only the camera leaves Wick's lookout. Begin resumes the original gate leg.
const revealDuration=7;
// Keep the gust, camera and lettering on the same authored timeline.
const shrineTime=seconds=>5.55*clamp(seconds/revealDuration);
const shrineView=()=>inLower()&&(S.lower.step==='shrinePan'||S.lower.step==='shrineTitle');
const summitSweep=curve([[0,0],[.72,.041],[1.76,.241],[3.32,.778],[4.95,1]]);
function shrineCamera(seconds){
 const t=shrineTime(seconds);
 const here=forestCamera(lowerPose());
 const pull=range(t,.08,2.93),rise=summitSweep(t)[0];
 const zoom=mix(here.zoom,small?1.32:W/(724+sideRoom()*1.9),pull);
 const w=W/zoom,h=H/zoom;
 const center=mix(here.cx+here.w/2,362,pull);
 const cx=viewLeft(center,w);
 return {cx,cy:here.cy*(1-rise)-52*rise*viewAmount(),zoom,w,h}
}
// A gust rises through the runes, follows the ridge, then disperses at the bell.
const gustCourse=curve([
 [0,403,920],[.56,357,846],[1.13,372,688],[1.64,428,601],
 [2.1,552,536],[2.68,441,456],[3.15,543,377],
 [3.66,372,279],[4.15,335,191],[4.52,361,139],[5,434,106]
]);
function mountainWind(cam,t,u){
 const {cx,cy,zoom}=cam;
 g.save();g.scale(zoom,zoom);g.translate(-cx,-cy);
 const light=range(t,3.06,4.8);
 shrineBirds(u,light);
 glow(g,363,54,125,'#ffc47a',light*(.19+.045*cos(1.3*u)));
 glow(g,361,133,52,'#ffd568',light*(.23+.08*sin(2*u)));
 const glint=light*(.6+.39*cos(u*2.7));
 if(glint>0)shine(g,345,125,6*glint,'#fffdd9');
 if(!low&&t<5.2){
   const alpha=cycle(t,.1,.74,4.19,5.1);
   for(let j=-1;j<=1;j++){
     const tip=t-.074*abs(j);
     const point=a=>{
       const [x,y]=gustCourse(a),spin=a*7+u*1.5+j*2.1;
       return [x+12*sin(spin),y+6*cos(spin)]
     };
     const [hx,hy]=point(tip);
     g.save();g.globalAlpha=alpha;
     glow(g,hx,hy,22,'#adffff',.52);
     const stroke=g.createLinearGradient(hx,hy,hx,hy+88);
     stroke.addColorStop(0,'#f6fff9e0');stroke.addColorStop(.43,'#a2fff690');stroke.addColorStop(1,'#65f9ff00');
     const path=[];
     for(let i=0;i<39;i++)path.push(...point(tip-i*.013));
     line(g,path,stroke,j===0?1.7:.9);
     shine(g,hx,hy,j===0?5:3,'#ffffe2');g.restore()
   }
 }

 g.restore()
}
function highAir(t,u){
 if(low)return;
 // Sunlit leaves drift across the camera at different depths.
 g.save();g.globalAlpha=range(t,.22,1.32);
 for(let i=0;i<23;i++){
   const d=jitter(i+54),s=1+d*3.2,v=u*(.55+d*.9);
   const x=W*((jitter(i+42)+v*.083)%1.12-.06);
   const y=H*(jitter(i+31)*.89+.064)+18*sin(v+i)+52*cycle(t,.3,2.5,3,5);
   g.save();g.translate(x,y);g.rotate(i+.8*sin(v*1.5)-.56);
   glow(g,0,0,4*s,'#ffc186',.16);
   oval(g,0,0,s,s*(.14+.26*abs(sin(v*2.5+i))),i%3?'#ffdc8eb5':'#fcf6d29e');
   g.restore()
 }
 g.restore()
}
function chapterTitle(t){
 const a=range(t,4.05,5.45);
 if(a<=0)return;
 const cx=W/2,y=H*(small?.699:.703),sz=small?86:94;
 g.save();g.globalAlpha=a;
 const shade=g.createLinearGradient(0,.32*H,0,H);
 shade.addColorStop(0,'#070f2800');shade.addColorStop(.31,'#07153070');
 shade.addColorStop(.58,'#071529cf');shade.addColorStop(1,'#030c1cf5');
 rect(g,0,0,W,H,shade);
 if(panoramic()){const scale=betweenViews(1,.87);g.translate(cx,y);g.scale(scale,scale);g.translate(-cx,-y)}
 g.translate(0,17*(1-a));
 const band=y-(small?92:88);
 const text='CHAPTER TWO',spacing=small?26:22,halfSpan=(text.length-1)*spacing/2;
 g.save();g.shadowColor='#020616';g.shadowBlur=8;
 for(let i=0;i<text.length;i++)word(text[i],cx-halfSpan+i*spacing,band,small?24:20,'#ffdf9b','center');
 g.restore();
 for(const direction of [-1,1]){
   const x=cx+direction*(halfSpan+30);
   const rule=g.createLinearGradient(x,0,x+direction*133,0);
   rule.addColorStop(0,'#ffe4a9');rule.addColorStop(1,'#ffd57900');
   line(g,[x,band,x+direction*133,band],rule,1.6);
   shine(g,x,band,7,'#ffda85')
 }
 const faceColor=ink(y-sz*.37,sz*.74,'#fffff4','#ffdf9b');
 g.save();g.shadowColor='#01071a';g.shadowOffsetY=4;g.shadowBlur=12;
 word('Shrine of Winds',cx,y,sz,faceColor,'center',W-56,'title');
 g.restore();g.restore()
}
function paintShrine(){
 const seconds=S.lower.step==='shrineTitle'?revealDuration:S.age;
 const t=shrineTime(seconds);
 const u=low?0:S.clock;
 const cam=shrineCamera(seconds);
 lowerScene(cam);
 mountainWind(cam,t,u);
 highAir(t,u);
 chapterTitle(t);
 for(const id of buttonIds)if(id!=='action')$(id).hidden=true;
 $('commentary').textContent='';
 if(overlay){
   modal();$('action').disabled=false;announce('Journey paused.');return
 }
 if(S.lower.step==='shrineTitle'){
   const w=small?386:wide?betweenViews(248,215):334,h=small?90:wide?betweenViews(40,38):Math.max(65,actionHeight);
   button((W-w)/2,H*.858-h/2,w,h,'Continue',null,false,'');
 }else{
   const w=small?146:108,h=small?78:wide?actionHeight:Math.max(48,actionHeight-10);
   const x=W-w-24,y=H-h-23;
   buttonFace(g,x,y,w,h,'choice',hover==='action');
   word('Skip',x+w/2,y+h/2,small?26:desktopType(20,16),paper,'center');
   control('action',x,y,w,h,'Skip')
 }
 announce(prompt())
}
// Both chapter openings share the same fade from night. Only Chapter 2
// has a preceding title frame. Never charge the journey clock for either.
const chapterFadeSeconds=1.4,titleFadeSeconds=.36;
function openChapter(fromTitle=false){
 if(low)return;
 let title=null;
 if(fromTitle&&ready){
   title=makeCanvas(canvas.width,canvas.height);title.getContext('2d').drawImage(canvas,0,0)
 }
 S.chapterFade={at:S.clock,title}
}
function chapterLight(){
 if(!S.chapterFade)return 1;
 const {at,title}=S.chapterFade;
 const elapsed=S.clock-at-(title?titleFadeSeconds:0);
 return range(elapsed,0,chapterFadeSeconds)
}
function paintChapterFade(){
 const {at,title}=S.chapterFade;
 const visible=chapterLight();
 // If the player has already begun moving, show their input immediately.
 if(visible>=1||overlay||held||!inLower()||
    !(S.lower.step==='begin'||pacing()&&S.lower.leg==='gate'&&S.waiting)){
   S.chapterFade=null;return
 }
 g.save();
 g.globalAlpha=1-visible;
 rect(g,0,0,W,H,'#050d1b');
 if(title&&S.clock-at<titleFadeSeconds&&title.width===canvas.width&&title.height===canvas.height){
   g.globalAlpha=1-range(S.clock-at,0,titleFadeSeconds);
   g.drawImage(title,0,0,W,H)
 }
 g.restore()
}

