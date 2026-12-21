// Ease off the trail and land together in the same spots as a walking finish.
function flightPose(t){
 const rise=range(t,0,.21)*(1-range(t,.8,1));
 const lift=low?0:rise*(23+2*sin(t*PI*5));
 return {rise,lift,kitLift:lift*(1+.1*sin(t*PI*6))}
}
function windRibbon(x,y,u,n){
 g.save();g.globalAlpha=n;
 glow(g,x,y,28,'#77ebff',.5);
 for(let i=0;i<3;i++){
   const phase=u*5+i*TAU/3;
   const a=x+sin(phase)*7,b=y+6*i;
   const streak=[a-23,b+5,a-11,b+1,a+4,b,a+19,b-4];
   line(g,streak,'#205878a6',3);
   line(g,streak,i===1?mint:'#c2ffffdc',1.35);
   shine(g,a+14*cos(phase),b,2.1,gold)
 }
 g.restore()
}
// Redraw foreground masonry from the atlas in the same camera transform as
// the trail. Each outline is a separate closed path in world coordinates.
function foregroundStone(outlines){
 g.save();g.beginPath();
 for(const outline of outlines){
   g.moveTo(...outline[0]);
   for(let i=1;i<outline.length;i++)g.lineTo(...outline[i]);
   g.closePath()
 }
 g.clip();terrain(g);g.restore()
}
const archOutline=[
 [220,864],[223,795],[226,756],[234,743],[242,726],[234,716],
 [253,701],[267,692],[281,682],[290,682],[306,672],[321,667],
 [338,657],[350,652],[366,646],[371,644],[388,650],[407,658],
 [416,666],[436,670],[452,680],[462,690],[478,690],[494,698],
 [502,712],[514,729],[518,764],[526,775],[527,862],
 [445,862],[449,841],[450,825],[450,794],[444,778],[433,762],
 [425,753],[418,744],[415,742],[406,738],[395,733],[389,734],
 [371,733],[351,734],[347,730],[341,734],[330,738],[319,743],
 [316,748],[305,754],[299,760],[289,775],[284,789],[281,799],
 [279,825],[281,838],[282,862]
];
function foregroundArch(t){
 foregroundStone([archOutline]);
 for(const [x,y] of [[252,792],[263,751],[297,716],[371,690],[450,718],[479,752],[488,794]])
   glow(g,x,y,28,'#0adfe9',.35+.17*sin(t*3))
}

function playZoom(nominal){
 return Math.max(nominal*cameraFactor(),(W+1)/(724+2*sideRoom()))
}
function scene(){
 const u=low?0:S.clock,intro=S.d===0,lost=S.phase==='lost',back=S.phase==='return';
 const done=atEnd(),climbing=S.phase==='climb'||S.phase==='glide',active=wind()||climbing&&blown()&&(!fullTrail||S.phase==='glide');
 const p=person(S.d,true,rate()||back||climbing,rate()||active,u,back);
 const flying=fullTrail?S.phase==='glide':featherRoute&&climbing&&blown();
 const flight=flying?flightPose(S.age/climbTime()):null;
 if(flying){
   p.jumpY=flight.lift;p.lantern[1]-=p.jumpY;
   p.strength*=1-flight.rise
 }
 const rivalD=cinderDistance();
 // Keep Cinder beyond the left lamp at the overlook, on the same track.
 const bend=rivalD+59*cycle(rivalD,190,300,370,575);
 const reunion=fullTrail&&S.phase==='finish';
 const q=person(bend,false,(cinderMoving()||(!S.waiting&&['trail','return','glide','climb'].includes(S.phase)))&&rivalD<foe.len,true,u);
 // Make room for the cub between the two travelers on the landing.
 if(atStart()&&(!fullTrail||!S.cinder.lead))q.look=1;
 if(fullTrail)q.x+=24*range(rivalD,foe.len-65,foe.len);
 // Cinder faces the view until the cub reaches the landing. Turn on
 // arrival and dip toward the cub, keeping both boots planted.
 if(fullTrail&&rivalD>=foe.len){
   q.look=cinderAtBell()?-1:1;
   if(cinderAtBell()&&!low)q.nod=cycle(S.age,0,.24,.36,.78)
 }
 if(atPass()||featherRoute&&['choice','feathers','rolling','windResult'].includes(S.phase)){
  p.look=-1;p.across=.8;p.unlit=true
 }
 const delay=1-range(S.d,0,87);
 // Follow the curve, leaving enough room to see both silhouettes on tight bends.
 const lag=38+S.gap*.84;
 const [ax,ay]=road.at(S.d-lag);
 const turn=1-2*range(S.d,end-176,end-93);
 const trailAngle=atan2(Math.max(ay-p.y,15),ax-p.x);
 const sideStep=(1-clamp(abs(ax-p.x)/40))*.78*turn;
 let angle=mix(.14,trailAngle-sideStep,range(S.d,0,78));
 const distance=fullTrail?mix(44,glowRadius(),1-light()):44+(1-light())*(safeGap()*.52+6);
 let x=p.x+distance*cos(angle),y=p.y+distance*sin(angle);
 if(atEnd()){
  const v=range(S.d,ledge,end);
  if(blown()&&!featherRoute){x=407;y=302}
  else {
   if(flying){
     x=mix(x,p.x+55,flight.rise);
     y=mix(y,p.y+10,flight.rise)
   }
   x=mix(x,fullTrail?373:381,v);y=mix(y,208,v)
  }
 }
 if(reunion){
   // The mother meets the cub on the platform under the bell.
   const step=low?1:range(S.age,.15,1.36);
   p.x=mix(p.x,298,step);p.y=mix(p.y,196,step);p.scale=mix(p.scale,.89,step);
   if(step>0&&step<1){
     p.stride=step*PI*2;p.strength=sin(PI*step);
     p.bounce+=Math.abs(sin(p.stride))*p.strength*1.5
   }
   x=355;y=201
 }
 const look=reunion||cinema&&cinderAtBell()?1:x>p.x?-1:1;
 // Frame both stone posts in portrait, then ease back to the usual trail camera.
 const phonePullback=small?delay:0;
 // Frame the three posts on the approach, keeping the next bend above the HUD.
 const view=cycle(S.d,pass-153,pass,pass+7,pass+139);
 const welcome=reunion&&denPlaying()&&!low;
 const nominal=mix(2-.4*phonePullback,small?1.87:2.32,view);
 const trailZoom=playZoom(nominal);
 const pull=welcome?range(S.age,.015,2.42):0;
 const approach=welcome?range(reunionAge(),-.06,2.83):0;
 const distantZoom=Math.max(trailZoom*.913,(W+1)/912);
 const pullZoom=mix(trailZoom,distantZoom,pull);
 const zoom=welcome?mix(pullZoom,playZoom(small?3.14:3.73),approach):reunion?playZoom(2.36):trailZoom;
 const w=W/zoom;
 const pathX=welcome?road.at(end)[0]:p.x;
 const trailFocus=small?mix(mix(370,pathX,.83),368,phonePullback):mix(362,pathX,.162);
 const focus=welcome?mix(mix(trailFocus,362,pull),381,approach):reunion?365:trailFocus;
 // The outer edges of the landscape open in sync with the lens.
 const margin=mix(sideRoom(),94,pull);
 const cx=clamp(mix(focus,448,view)-w/2,-margin,724+margin-w);
 const follow=p.y-191-80*delay-27*phonePullback+(blown()&&!featherRoute?29*range(S.d,ledge,end):0);
 const turnAtPip=cycle(S.d,road.stops[5]-24,road.stops[6],road.stops[7]+16,pass);
 const target=mix(follow,405,view)-15*turnAtPip;
 const minY=-87*viewAmount();
 const hudOffset=wide?betweenViews(30,12):0;
 let cy=reunion?Math.max(minY,196-H*.61/zoom):Math.max(minY,p.y-(p.y-target)*nominal/zoom);
 if(welcome){
   const initialTop=Math.max(minY,road.at(end)[1]-191*nominal/trailZoom)+hudOffset/trailZoom;
   const platformTop=Math.max(-87,196-H*mix(.51,.61,approach)/zoom);
   cy=mix(initialTop,platformTop,pull)
 }
 const left=clamp(round(cx*zoom)/zoom,-margin,724+margin-w);
 const topY=(round(cy*zoom)+(reunion?0:hudOffset))/zoom;
 g.save();g.scale(zoom,zoom);g.translate(-left,-topY);g.imageSmoothingEnabled=false;
 terrain(g);
 if(topY<134)shrineBirds(u,1-range(topY,94,134));
 if(fullTrail&&cy+H/zoom>858)wickPost(S.lower,u);
 if(cy+H/zoom>=788)gateLanterns(u);
 for(const [vx,vy] of [[520,450],[612,362],[464,318],[317,788]])
  if(vy>cy-30&&vy<cy+400)glow(g,vx,vy,28,'#ff9911',.25+.14*sin(u*4+vx));
 // Three small chevrons follow each tailwind without flooding the stones with light.
 if(!intro&&!done&&!atPass()){
  for(const a of drafts[session%3]){
   for(let i=0;i<3;i++){
    const s=(a+.074*(.24+i*.26))*end;
    if(s>ledge||s<S.d-5||s>S.d+252)continue;
    const [xx,yy]=road.at(s),[xx1,yy1]=road.at(s+4);
    g.save();g.translate(xx,yy);g.rotate(atan2(yy1-yy,xx1-xx)+PI/2);
    const wave=low?.5:.5+.5*sin(u*4-i*1.8);
    glow(g,0,0,12,'#17cde8',.23+.14*wave);
    const chevron=[-6,2,0,-2,6,2];
    g.globalAlpha=.81+.16*wave;
    line(g,chevron,'#0d3b59',3.4);line(g,chevron,'#9cfff5',1.9);g.restore()
   }
  }
  for(const k of (featherRoute?[pass,fork,ledge]:[pass,ledge])){
   if(k<=S.d||k>S.d+222)continue;
   const [xx,yy]=road.at(k);glow(g,xx,yy,30,'#ffbc33',.62);
   poly(g,[xx,yy-13,xx+9,yy,xx,yy+13,xx-9,yy],'#71532d','#fff1ac',2);
   shine(g,xx,yy,7,'#ffda70')
  }
 }
 if(!done&&!atPass()&&S.phase==='trail'){
  for(let i=S.picked;i<coinsAt.length;i++){
    const d=coinsAt[i];if(d>S.d+260||d>(S.marks.length===1?pass:featherRoute&&S.marks.length===3?fork:ledge))break;
    const [tx,ty]=road.at(d);
    // Keep the second coin below the arch and the fourth above the tailwind arrows.
    const coinY=ty+(i===1?9:i===3?-17:-10);
    glow(g,tx,coinY,25,'#ffce4a',.63);coin(tx,coinY+2*sin(u*4+i),.86)
  }
  if(S.clock-S.coinAt<.64)burst(g,p.x,p.y-23,(S.clock-S.coinAt)/.64,'#fff3a1',11,30)
 }
 breeze(cx,cy,u,active);
 if(p.y<412)glow(g,363,130,69,'#ffab18',.42+.16*cos(u*2));
 const color=lost?'#ff8866':active?'#80fff5':warn()?'#ff946e':'#ffdc77';
 const radius=glowRadius();
 // The last half-rank is earned at the steps. Leave the full ring visible
 // there, then fade it as the pair climb to the bell.
 const atMax=fullTrail&&aura()===levels.length;
 const finalLight=!atMax?0:S.phase==='steps'?1:S.phase==='climb'&&!low?1-range(S.age,0,1):0;
 if((!done&&!atPass())||finalLight>0){
  g.save();
  const opacity=done?finalLight:1;g.globalAlpha*=opacity;
  glow(g,p.x,p.y-3,radius+12,active?'#13b5dd':'#ffa21a',lost?.12:.26);
  ring(g,p.x,p.y,radius,.88,'#432534',.53*opacity,2);
  ring(g,p.x,p.y,radius,.88,color,(active||warn()?.97:.65)*opacity,1.15);
  for(let i=0;i<15;i++){
   const a=i*TAU/15+u*.4;rect(g,p.x+radius*cos(a),p.y+radius*.88*sin(a),1.7,1.7,color)
  }
  g.restore()
 }
 if(rate()||active&&climbing){
  for(let i=0;i<10;i++){
   const f=(u*1.72+i/10)%1,[a,b]=road.at(Math.max(0,S.d-51*f));
   glow(g,a+sin(i*3)*6,b,8*(1-f)+2,active?'#4cfff2':'#ff9f18',.93*(1-f));
   rect(g,a+sin(i*3)*6,b,1.8,1.8,active?mint:gold)
  }
 }
 if(S.phase==='finish'){
   if(!low)drawBellEchoes(S.age);
   for(let i=0;i<22;i++)shine(g,172+jitter(i+4)*366,70+jitter(i)*153,1.8+sin(i+3*u),'#ffeca4')
 }
 // Ease Cinder out as the light expands, leaving the landing clear for the family.
 if(reunion&&cinema){
   if(!low&&S.age<.82){
     g.save();g.globalAlpha=1-range(S.age,.03,.82);if(S.bellArrival?.rival)q.look=-1;
     drawTraveler(g,u,q);g.restore()
   }
   returningMother()
 }
 else if(reunion){
   g.save();
   g.translate(416,198);g.scale(-1,1);
   oval(g,-3,0,34,4,'#14113888');
   glow(g,0,-21,63,'#aecfff',.34);
   const height=55+(low?0:.4*sin(2.4*u));
   drawActor(g,'mother',-43,-height,85,height);
   g.restore()
 }else drawTraveler(g,u,q);
 if(atPass())rect(g,left,topY,W/zoom+1,H/zoom+1,atPipPrompt()?'#07132420':'#07132449');
 if(!lost&&!back&&!done&&!atPass()&&S.gap>13){
  const f=p.lantern;
  for(let i=0;i<14;i++){
   const a=(i/14+u*.5)%1;
   rect(g,mix(f[0],x,a),mix(f[1],y-15,a)+5*sin(a*PI),1.8,1.8,color)
  }
 }
 if(flying&&!low){
   windRibbon(p.x,p.y-p.jumpY+1,u,flight.rise);
   windRibbon(x,y-flight.kitLift+1,u+.6,flight.rise)
 }
 const running=rate()||S.gap>0&&S.phase==='trail'||done&&S.gap>1||climbing&&!flying;
 const drawKit=()=>reunion&&cinema?greetingKit(u):kit(x,y,look,running&&!low,!lost&&(featherRoute||!blown()),.98,u,lost?.19:0,flight?.kitLift||0);
 if(y<p.y)drawKit();
 drawTraveler(g,u+9,p);
 if(y>=p.y)drawKit();
 if(reunion&&cinema)reunionLight();
 // Both the traveler and the trailing cub must pass behind the posts.
 if(cy<654&&cy+H/zoom>482)passLights(u,left,topY,zoom);
 if(cy+H/zoom>643)foregroundArch(u);
 const introducingCinder=fullTrail&&S.phase==='atGate';
 if(cinderAtBell()){
   const lines=small?cinderLine.split(/ (?=were )/):[cinderLine];
   greeting(q.x+(small?4:15),q.y-(small?59:71),speakers.cinder,lines)
 }else if(introducingCinder)greeting(q.x-12,q.y-62,speakers.cinder);
 else if(fullTrail&&S.phase==='gate'&&S.litAt.length===1&&rivalD<foe.stops[1])greeting(q.x,q.y-63,speakers.cinder,['Still waiting?']);
 else if(atStart()&&(!fullTrail||!S.cinder.lead))tag(q.x-7,q.y-69,'Cinder',blue);
 if(atStart()&&!introducingCinder&&(!fullTrail||!S.cinder.lead))tag(p.x-8,p.y-78,'You',gold);
 if(atPass()||fullTrail&&S.marks.length===1&&S.pipFlightAt!==null){
   const travel=S.pipFlightAt===null?1:clamp((S.clock-S.pipFlightAt)/1.14);
   const approach=low?1:1-pow(1-travel,2);
   const open=low?0:1-range(travel,.71,1);
   const px=mix(cx-68,360,approach);
   const py=611-(low?0:66*(1-travel)+29*sin(PI*travel)+open*3*sin(19*u));
   g.save();
   if(low)g.globalAlpha=range(travel,0,.35);
   owl(px,py,u,.97,open);
   g.restore();
   if(S.phase==='pass')greeting(360,547,speakers.pip)
 }
 if(featherRoute&&S.d>=pass&&S.d<fork+108&&!atPass()){
   g.save();g.globalAlpha=low?1:range(S.d,pass+12,pass+81)*(1-range(S.d,fork+34,fork+108));
   raven(347,449,u);g.restore()
 }
 if(blown()&&!climbing&&!featherRoute)tag(x+43,y-43,'…',red,14);
 if(lost)tag(x+24,y-49,'!',red,14);
 if(!intro&&!lost&&!back&&!done&&!atPass()){
  const bx=clamp(p.x,cx+68,cx+w-68),tagY=p.y-99-39*turnAtPip,barY=p.y-73-46*turnAtPip;
  if(active)tag(bx,tagY,'Tailwind',mint,12);
  else if(warn()&&held)tag(bx,tagY,'!',red,14);
  else if(S.message&&S.clock-S.flash<1.38){
    // At the pause after Pip, the taller phone HUD covers the normal tag.
    const statusY=small&&fullTrail&&S.marks.length===3?Math.max(tagY,topY+123/zoom):tagY;
    tag(bx,statusY,S.message,gold,12)
  }
  if(S.gap>1||held){
   box(g,p.x-29,barY,58,7,2,'#07162bf0','#f5ebca',.7);rect(g,p.x-27,barY+2,54*light(),3,color)
  }
 }
 if(!atPass()&&S.message.startsWith('Aura up'))burst(g,p.x,p.y-34,(S.clock-S.flash)/.91,'#ffdd66',22,52);

 g.restore()
}

