// Reuse the bronze lantern from the upper trail. The origin rests on the stone cap.
function postLantern(x,y,age,t,blueSignal=false){
 const on=age>=0,flare=on&&!low?1-range(age,.04,.9):0;
 g.save();g.translate(x,y);
 oval(g,0,0,18,4,'#24132eb0');
 if(on)glow(g,0,-15,52+15*flare,'#ff9911',.54+.07*sin(t*3)+.28*flare);
 else if(blueSignal)glow(g,0,-15,67,'#075aff',.93+.05*sin(t*3));
 g.save();g.beginPath();
 const rim=[[-14,0],[-14,-25],[-18,-29],[-18,-32],[-4,-40],[-3,-44],[-6,-49],[-4,-53],[1,-54],[5,-50],[4,-46],[2,-44],[3,-40],[18,-32],[18,-28],[14,-25],[14,-1],[0,4]];
 for(const [dx,dy] of rim)g.lineTo(dx,dy);
 g.closePath();g.clip();
 terrain(g,586,486,36,58,-18,-54,36,58);
 g.restore();
 if(on){
   glow(g,0,-13,22,'#ffc951',.45+.14*sin(t*3));
   shine(g,0,-13,9+flare*6,'#fffde1');
   if(flare>0){
     ring(g,0,-16,25+20*(1-flare),1,'#ffe393',.8*flare,1.2);
     burst(g,0,-16,age/.9,'#fff6a7',12,39)
   }
 }else{
   // The gate starts blue. Pip and Wick use unlit glass between signals.
   poly(g,[-13,-26,0,-22,13,-26,13,-2,0,2,-13,-2],'#18213a','#392433',2);
   const glass=g.createLinearGradient(-12,-24,-4,0);
   glass.addColorStop(0,blueSignal?'#1352ef':'#172139');
   glass.addColorStop(.56,blueSignal?'#60afff':'#547398');
   glass.addColorStop(1,blueSignal?'#1059f6':'#18293f');
   poly(g,[-11,-24,-1,-21,-1,0,-11,-3],glass);
   poly(g,[1,-21,11,-24,11,-3,1,0],glass);
   poly(g,[1,-21,11,-24,11,-3,1,0],blueSignal?'#064fd244':'#0b163d73');
   line(g,[-10,-20,-10,-8],'#afceef',1.2);
   line(g,[-13,-15,0,-12,13,-15],'#18162c',1.5);
   line(g,[0,-23,0,1],'#271c2c',2);
   line(g,[-13,-26,0,-22,13,-26],'#936343',1.3);
   line(g,[-13,-3,0,1,13,-3],'#462733',1.6);
   if(blueSignal){
     // Keep the spill saturated blue against the turquoise runes and sunlit stone.
     glow(g,0,-13,39,'#064bff',.89+.06*sin(t*3));
     glow(g,0,-13,17,'#77bbff',.84)
   }
 }
 g.restore()
}
// The approach and the gate share the same two signals and scoring clock.
function gateLanterns(t){
 postLantern(165,844,lightAge(0),t,true);
 postLantern(571,845,lightAge(1),t,true)
}
// Stone caps and lamps come from the same landscape as the path.
const postX=[292,427,604],postY=540,lampTargets=[];
// The original shafts continue below the raised caps. The short wall on the
// inside of the turn shares the center post's silhouette, down to the steps.
const passStone=[
 [[271,567],[312,566],[317,576],[316,587],[310,595],[307,607],
  [305,621],[299,636],[296,651],[255,651],[256,636],[264,626],
  [265,610],[270,606],[271,588],[270,583]],
 [[406,563],[442,563],[450,571],[450,604],[453,608],[479,607],
  [503,603],[518,599],[535,597],[556,590],[569,584],[573,580],
  [574,547],[576,536],[591,532],[621,532],[631,538],[632,554],
  [630,561],[633,592],[634,641],[588,641],[564,629],[509,637],
  [465,650],[429,650],[424,642],[424,630],[420,627],[418,611],
  [415,604],[406,592]]
];
function stairCap(x,mirror){
 g.save();g.translate(x,postY);if(mirror)g.scale(-1,1);
 g.beginPath();
 const edge=[[-22,4],[-9,-8],[16,-8],[22,-5],[22,9],[19,14],[24,20],[24,35],[14,45],[-22,45]];
 for(const [a,b] of edge)g.lineTo(a,b);
 g.closePath();g.clip();
 // Fill the exposed face with the course of masonry directly below the cap.
 terrain(g,271,585,45,20,-22,14,46,31);
 g.beginPath();
 for(const [a,b] of [[-22,4],[-9,-8],[16,-8],[22,-5],[22,8],[14,20],[-22,20]])g.lineTo(a,b);
 g.closePath();g.clip();
 terrain(g,270,557,45,30,-22,-9,45,30);
 g.restore()
}
function passLights(t,cx,cy,zoom){
 foregroundStone(passStone);
 // Raise the two short stone caps to the height of the post on the right.
 stairCap(postX[0],false);stairCap(postX[1],true);
 const side=highlight(),matched=S.marks[2]===true;
 for(const [i,x] of postX.entries()){
   const hot=side===i,over=S.phase==='echo'&&hover===lampIds[i]&&!overlay;
   const age=hot?(S.phase==='watch'?S.age-flashStarts[flashIndex()]:S.clock-S.lastTap):matched?S.clock-S.patternEnd:-1;
   postLantern(x,postY,age,t);
   if(hot||over)ring(g,x,postY-19,32,1,hot?'#ffdf76':mint,.98,1.65);
   if(atPass()){
     lampTargets[i]={x:(x-cx)*zoom,y:(postY-21-cy)*zoom,w:34*zoom,h:39*zoom}
   }
 }
}
function lampSymbol(x,y,i,tint,z){
 if(i===1){
  poly(g,[x,y-z,x+z,y,x,y+z,x-z,y],tint);
  return
 }
 const d=i===0?-1:1;
 line(g,[x-z*.5*d,y-z,x+z*.5*d,y,x-z*.5*d,y+z],tint,z*.37)
}
// The review shows the player's seven inputs. A cross marks each mismatch.
// Keep the two groups aligned with the pause in the demonstration.
function reviewAttempt(){
 const w=small?656:614,h=85,x=(W-w)/2,y=small?480:wide?435:473;
 const stride=small?64:60,split=18,first=x+w-45-6*stride-split;
 box(g,x,y,w,h,10,'#0a1821d6','#ccded957',.9);
 word('Your taps',x+23,y+h/2,small?25:23,paper,'left',first-x-58);
 const plan=sequence();
 for(const [i,tap] of S.answers.entries()){
   const cx=first+i*stride+(i>=phraseBreak?split:0),ok=tap===plan[i],tint=ok?mint:red;
   box(g,cx-23,y+10,46,42,7,ok?'#14374a':'#512a30',ok?'#3d6576':red,1.6);
   lampSymbol(cx,y+31,tap,tint,10);
   const cy=y+66;
   if(ok)line(g,[cx-7,cy,cx-2,cy+5,cx+7,cy-5],tint,3);
   else for(const sign of [-1,1])line(g,[cx-5,cy-sign*5,cx+5,cy+sign*5],tint,3)
 }
}
function patternControls(top,height){
 const watch=S.phase==='watch',gap=compact?90:small?12:20,margin=compact?68:small?17:34;
 const w=compact?244:(W-2*margin-2*gap)/3,mid=top+height/2,h=small?108:actionHeight;
 const startX=(W-3*w-2*gap)/2;
 const row=top+height+instructionGap;
 const y=wide?desktopCenter-h/2:compact?round((row+H-h)/2-1):row+(small?25:15);
 const lit=highlight(),stride=small?24:32,split=small?12:17;
 const slotWidth=stride*flashStarts.length+split;
 // Keep the progress slots and Replay out of the three response positions.
 for(const [i,start] of flashStarts.entries()){
   const cx=margin+stride*(i+.5)+(i>=phraseBreak?split:0);
   if(!watch&&i<S.answers.length)lampSymbol(cx,mid,S.answers[i],mint,10);
   else{
     const flashed=watch&&S.age>=start;
     oval(g,cx,mid,8,8,flashed?gold:'#658097');
     if(!flashed)oval(g,cx,mid,5,5,'#0b2034')
   }
 }
 const rw=compact?148:small?164:179,rh=wide?46:compact?Math.min(54,actionHeight-12):height-2*instructionPad-(small?15:12),rx=W-margin-rw,ry=mid-rh/2;
 word(prompt(),W/2,mid,small?27:wide?desktopType(23,19):26,paper,'center',W-2*(margin+Math.max(slotWidth,rw)+10));
 if(watch){
   $('replay').hidden=true
 }else{
   const c=hover==='replay'?gold:mint;
   buttonFace(g,rx,ry,rw,rh,'choice',hover==='replay');
   const a=rx+31;
   g.beginPath();g.arc(a,mid,10,-PI*.8,PI*.93);g.strokeStyle=c;g.lineWidth=2.8;g.stroke();
   poly(g,[a-12,mid-3,a-10,mid-15,a-1,mid-7],c);
   word('Replay',rx+rw/2+(wide?9:0),mid,compact?desktopType(21,16):small?25:23,c,'center');
   control('replay',rx,ry,rw,rh,'Replay the seven flashes')
 }
 for(const [i,key] of lampIds.entries()){
   const x=startX+i*(w+gap),on=lit===i,over=hover===key&&!watch;
   
   const fg=on?gold:watch?fog:paper;
   buttonFace(g,x,y,w,h,on?'lit':watch?'disabled':'choice',over);
   lampSymbol(x+(compact?30:small?31:43),y+h/2,i,on?gold:watch?fog:mint,small?10:11);
   word(lampNames[i],x+w/2,y+h/2,compact?desktopType(23,17):small?27:28,fg,'center',w-(small?85:110));
   control(key,x,y,w,h,lampNames[i]+' lantern',!watch)
 }
}
function coin(x,y,z){
 g.save();g.translate(x,y);g.scale(z,z);
 oval(g,0,0,12,12,'#834a20');oval(g,0,-1,11,11,'#ffdd6f');oval(g,0,-1,8.5,8.5,'#c8771d');
 oval(g,0,0,7,7,'#ffb42a');line(g,[-6,-6,-3,-8,1,-8],'#fff6c4',2.3);g.restore()
}
function die(x,y,r,value,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r/22,r/22);
 box(g,-22,-21,44,44,5,'#9e703b','#382038',2);
 box(g,-22,-23,44,42,6,'#ffefc7','#ffe499',1.5);
 const p=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]]];
 p[5]=[...p[4],[0,0]];p[6]=[...p[4],[-1,0],[1,0]];
 for(const [a,b] of p[value])oval(g,a*11,b*11-2,3.7,3.7,'#39263a');
 g.restore()
}
// The raven sits on the lower lip of the rock, facing the traveler.
function raven(x,y,t){
 // The perch stays fixed as Coinax shifts his weight.
 g.save();g.translate(x,y+12);
 if(!low)g.scale(1,1+.008*sin(3.2*t));
 drawActor(g,'coinax',-43,-72,80,72);
 g.restore();
 if(S.phase==='choice')greeting(x+3,y-60,speakers.coinax);
 else if(S.phase==='feathers')tag(x+3,y-74,'Choose a Feather',mint,11)
}
// Position and color identify the same feather in the tray and in flight.
// They are independent of the one random wind drawn at the offer.
const plumes=[
 ['Blue','#78ceff','#386bbb','#edfaff','#b7e8ff'],
 ['Amber','#ffb360','#bc5530','#fff9df','#ffe19e'],
 ['Jade','#77dfdc','#4382a8','#ecfff4','#bcfff1'],
 ['Violet','#c7a3fc','#795ab3','#faf1ff','#e7caff'],
 ['Silver','#d6e4fa','#7f9aba','#ffffff','#f3fcff']
];
function plume(x,y,z,angle,mirror=1,palette=plumes[2]){
 const [,base,shadow,tip,barb]=palette;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(z*mirror,z);
 const edge='#0b142c';
 poly(g,[-3,14,-10,6,-11,0,-5,4,-11,-5,-9,-15,-4,-22,1,-25,6,-18,8,-11,5,-7,9,-9,10,-3,6,6,0,14],base,edge,2);
 poly(g,[1,-24,6,-17,7,-12,3,-5,8,-8,9,-4,5,5,0,12,-1,3],shadow);
 poly(g,[-9,-13,-4,-21,1,-24,6,-16,0,-12,-2,-8,-5,-14,-5,-10],tip);
 line(g,[-9,-6,-2,1,7,-5],barb,1.7);
 line(g,[-5,22,-2,12,-1,-5,1,-19],'#fff4bb',2);
 line(g,[-6,15,1,16],gold,2.8);
 g.restore()
}
// Both labels use the balance at the bell. A headwind clears the stake,
// but the same ridge pickups are available as on a voluntary walk.
function bellLabel(feather){
 const amount=feather?ridgeCoins+' or '+featherWin(S.coins):S.coins+ridgeCoins;
 return amount+' coins at the bell'
}
function finalChoice(y,h){
 if(fullTrail&&S.phase==='feathers'){
   const count=featherIds.length,gap=small?12:18;
   const span=compact?776:W-40,w=(span-(count-1)*gap)/count;
   featherIds.forEach((id,i)=>{
     const x=(W-span)/2+i*(w+gap),cy=y+h/2,cx=x+w/2;
     const active=hover===id||document.activeElement===$(id);
     const color=plumes[i],dir=i-(count-1)/2;
     buttonFace(g,x,y,w,h,'choice',active);
     glow(g,cx,cy,h*.61,color[1],active?.42:.22);
     plume(cx,cy+1,h/62,dir*.24,dir<0?-1:1,color);
     control(id,x,y,w,h,color[0]+' feather, '+(i+1)+' of '+count)
   });
   return
 }
 const gap=small?12:24,w=wide?335:compact?376:(W-gap-2*(small?16:28))/2,margin=(W-gap)/2-w;
 const selecting=S.phase==='feathers';
 for(const i of [0,1]){
  const id=selecting?['featherLeft','featherRight'][i]:i?'risk':'safe';
  const x=margin+i*(w+gap),tone=selecting?mint:i?gold:mint;
  const cy=y+h/2,ix=x+(wide?28:compact?38:small?36:55);
  buttonFace(g,x,y,w,h,'choice',hover===id||document.activeElement===$(id));
  if(selecting){
   const title=i?'Right feather':'Left feather',dir=i?1:-1;
   const iconX=x+w/2+dir*(compact?105:small?116:135);
   glow(g,iconX,cy,38,'#59e7ee',.24);
   plume(iconX,cy,compact?1.14:1.46,dir*.56,dir);
   word(title,x+w/2,cy,compact?desktopType(23,17):small?25:28,paper,'center',w-105);
   control(id,x,y,w,h,title);
   continue
  }
  if(i&&featherRoute)plume(ix,cy,compact?.83:1.26,.52);
  else if(i)die(ix,cy,compact?16:20,5,.18);
  else paw(ix,cy,compact?1.1:1.4,mint);
  const title=i?(featherRoute?'Choose a feather':'Roll for '+seconds(finishTenths(true))):'Walk together';
  const sub=featherRoute
    ?bellLabel(i===1)
    :(i?'50/50  ·  '+2*S.coins+' or 0 coins':seconds(finishTenths(false))+'  ·  '+S.coins+' coins');
  const tx=x+w/2,room=w-(wide?94:compact?121:small?112:155);
  word(title,tx,y+h*.32,wide?desktopType(18,16):compact?23:small?25:27,tone,'center',room);
  word(sub,tx,y+h*(wide?.68:.71),wide?desktopType(15,14):compact?20:small?22:23,paper,'center',room);
  control(id,x,y,w,h,title+'. '+sub)
 }
}
function rollPanel(y){
 if(S.phase==='rolling'){
   const u=low?0:S.age;
   if(!featherRoute){die(W/2,y-6*abs(sin(u*9)),small?38:33,1+floor(u*11)%6,u*6);return}
   const d=fullTrail?(S.selectedSide-2)/2:S.selectedSide?1:-1,x=W/2+d*sin(u*4)*37;
   const color=fullTrail?plumes[S.selectedSide]:plumes[2],dir=d<0?-1:1;
   for(let i=0;i<17;i++){
     const px=W/2+((u*245+i*67)%370)-185,py=y+sin(i*54+u*4)*29;
     if(i%3===0)shine(g,px,py,3,gold);
     else line(g,[px-8,py+2,px+6,py-2],i%2?'#88eeeb9e':'#88eeeb46',1.5)
   }
   glow(g,x,y,58,fullTrail?color[1]:'#67eeff',.33);
   plume(x,y+sin(u*8)*(wide?3:7),wide?1.12:1.6,d*.9+dir*.57*sin(u*5),dir,color)
 }else{
   if(fullTrail){
     paw(W/2-98,y,1.14,mint);
     word('Together',W/2,y,26,paper,'center');return
   }
   const txt=(blown()?'Shortcut':S.outcome==='lost'&&!featherRoute?'Wind died':'Together')+'   ·   '+S.coins+' coins';
   if(S.die)die(W/2-185,y,26,S.die);
   else if(blown())plume(W/2-185,y,1.3,.63);
   else paw(W/2-185,y,1.55,gold);
   word(txt,W/2+32,y,28,paper,'center',390)
 }
}
