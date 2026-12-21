// Native buttons sit over the painted controls for keyboard and touch access.
function control(id,x,y,w,h,title,enabled=true){
 if(activeLayer){
   const {dx,dy,scale}=activeLayer;
   x=x*scale+dx;y=y*scale+dy;w*=scale;h*=scale
 }
 // Give the painted controls extra vertical hit area without crowding the strip.
 if(wide&&h<hitHeight&&['action','pipContinue','journal','reveal','restart','safe','risk',...limitIds,...featherIds,...lampIds].includes(id)){
   const center=y+h/2;
   h=Math.min(hitHeight,2*(H-center),2*center);
   y=center-h/2
 }
 const b=$(id);
 b.hidden=false;b.disabled=!enabled;
 if(b.textContent!==title)b.textContent=title;
 const place=[x,y,w,h,W,H].join();
 if(b.dataset.at!==place){
   b.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*w/W+'%;height:'+100*h/H+'%';
   b.dataset.at=place
 }
}
function paw(x,y,z,tint){
 g.save();g.translate(x,y);g.scale(z,z);
 oval(g,0,5,8,6,tint);oval(g,-5,7,5,5,tint);oval(g,5,7,5,5,tint);
 for(const a of [-1,1]){
  oval(g,a*4,-8,3.2,4.6,tint);oval(g,a*11,-3,3.2,4,tint)
 }
 g.restore()
}
function windMark(x,y,scale,tint){
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.strokeStyle=tint;g.lineWidth=3;g.lineCap='round';
 for(const [a,b,d,e] of [[-13,-6,3,-1],[-21,1,13,-1],[-11,8,5,1]]){
  g.beginPath();g.moveTo(a,b);g.lineTo(d,b);g.bezierCurveTo(d+10,b,d+7,b+e*10,d+2,b+e*8);g.stroke()
 }
 g.restore()
}
// Only the lettering scales here. The meters and tap targets stay fixed.
const topSize=size=>Math.round(size*(small?.96:.94)*4)/4;
function topWord(text,x,y,size,...rest){
 word(text,x,y,topSize(size),...rest)
}
// Align the two rows on a common five-segment scale. Colors follow the cloaks.
function auraMeter(x,right,isCinder){
 const id=isCinder?'cinder':'rank',value=isCinder?cinderAura():aura();
 const title=isCinder?'Cinder’s Aura':'Your Aura',level=isCinder?cinderRank():rank();
 const coat=isCinder?rival:hero,accent=isCinder?blue:gold;
 const middle=isCinder?76:36,margin=small?11:18,size=small?18:20;
 const start=x+(small?136:174),finish=right-(small?134:174);
 const gap=small?4:6,b=(finish-start-4*gap)/5;
 const h=small?15:16,top=middle-h/2;
 if(hover===id)box(g,x+4,middle-18,right-x-8,36,7,'#13314a');
 const changed=fullTrail&&!isCinder&&S.clock-S.auraAt<1.42;
 const label=changed?(S.delta>0?'Aura ↑':'Aura ↓'):title;
 topWord(label,x+margin,middle,size,changed&&S.delta<0?red:accent,'left',start-x-margin-9);
 if(changed&&!low){
   const pulse=1-range(S.clock-S.auraAt,.1,1.3);
   glow(g,start+(finish-start)*clamp(value/5),middle,29,S.delta>0?'#ffbd47':'#ff6444',.62*pulse)
 }
 for(let i=0;i<5;i++){
   const a=start+i*(b+gap),on=i<value;
   const partial=fullTrail&&value>i&&value<i+1;
   const fill=on&&!partial?ink(top,h,coat.hi,coat.main):'#122c3d';
   box(g,a,top,b,h,4,fill,on?accent:'#4b667a',1.4);
   if(partial)box(g,a,top,b/2,h,3,ink(top,h,coat.hi,coat.main));
   if(on)line(g,[a+4,top+2,a+(partial?b/2:b)-4,top+2],coat.rim,1.25)
 }
 const arrow=right-margin;
 topWord(level,arrow-14,middle,size,paper,'right',arrow-finish-23);
 line(g,[arrow-5,middle-5,arrow,middle,arrow-5,middle+5],accent,1.9);
 control(id,x+2,isCinder?56:13,right-x-4,43,title+' · '+level+'. '+value+' of 5. Review choices.')
}
function trailMeter(left,right,centerY){
 const far=right-(small?18:27),progress=fullTrail?journeyProgress():S.d/end;
 const stops=fullTrail?[.17,.31,.49,.49+.51*pass/end,.49+.51*fork/end]:[pass/end,(featherRoute?fork:ledge)/end];
 // Keep the two close stops legible. Map the traveler through the same points.
 const u=[0,...stops,1],p=u.map(t=>mix(left,far,t));
 const minGap=small?12:15;
 for(let i=2;i<p.length-1;i++){
   const d=Math.max(0,minGap-p[i]+p[i-1])/2;
   p[i-1]-=d;p[i]+=d;
 }
 const i=Math.max(1,u.findIndex(t=>t>=clamp(progress)));
 const pos=mix(p[i-1],p[i],clamp((progress-u[i-1])/(u[i]-u[i-1])));
 line(g,[left,centerY,far,centerY],'#685538',3.2);
 line(g,[left,centerY,pos,centerY],gold,3.2);
 const a=small?4.4:5.5;
 for(let j=1;j<u.length-1;j++){
   const x=p[j],hit=progress+1e-6>=u[j];
   const path=[x-a,centerY,x,centerY-a,x+a,centerY,x,centerY+a];
   poly(g,path,hit?gold:'#1b2024','#1b1c20',3.1);
   poly(g,path,hit?gold:'#1b2024',gold,1.75);
 }
 const near=p.slice(1,-1).some(x=>Math.abs(x-pos)<10.5);
 if(!near)oval(g,pos,centerY,4.9,4.9,gold);
 if(near)oval(g,pos,centerY,2.9,2.9,'#593d16');
 oval(g,pos,centerY,near?1.9:2.5,near?1.9:2.5,paper);
 bell(right-(small?4:7),centerY,small?.55:.76)
}

function top(){
 if(wide)return desktopTop();
 const p=small?169:274,k=small?251:410,r=small?687:1000,y=56,tail=W-(small?73:94);
 box(g,14,12,W-28,88,11,ink(12,88,'#25272bdb','#16191de1'),'#b2aca075',1.35);
 for(const x of small?[p,k,tail]:[p,k,r,tail])line(g,[x,26,x,87],'#365367',1.8);
 const tx=small?26:75;
 if(!small){if(inLower())leafMark(44,55);else windMark(44,57,.84,mint)}
 topWord(inLower()?lowerArea():'Shrine of Winds',tx,41,small?24:30,paper,'left',p-tx-12,'title');
 if(small&&inLower()&&onStones(S.lower))topWord(lowerChapter(),tx,74,16,gold,'left',p-tx-10);
 else if(small&&riverPractice)topWord('PRACTICE',tx,74,16,gold,'left',p-tx-10);
 else if(small)trailMeter(32,p-19,74);
 else topWord(inLower()?lowerChapter():'SKILL   ·   DISCIPLINE',tx+1,76,16,gold,'left',p-tx-16);
 const inPool=inLower()&&onStones(S.lower);
 const pop=low?0:1-range(S.clock-S.coinAt,0,.58);
 if(small){
   topWord(inPool?'Safe':'Coins',(p+k)/2,38,17,fog,'center');
   coin(p+22,70,1.04+.19*pop);
   topWord(String(S.coins),p+54,70,24,gold,'center')
 }else{
   coin(p+34,56,1.55+.32*pop);
   topWord(inPool?'Safe':'Coins',p+64,38,19,fog);
   topWord(String(S.coins),p+64,71,31,gold)
 }
 line(g,[k+12,56,r-12,56],'#284454',1);
 auraMeter(k,r,false);
 if(inLower())trustMeter(k,r);else auraMeter(k,r,true);
 if(inPool&&!small){
  const l=S.lower;
  const lost=l.washed&&!l.bonus;
  topWord('River  ·  Limit '+l.limit,r+16,37,18,l.overLimit?red:fog);
  limitMark(r+28+(l.limit-1)*33,87,1,l);
  for(let i=0;i<5;i++){
    const x=r+28+i*33;
    if(i<(lost?l.washed:l.banked?l.bonus:l.pot)){
      if(lost){ring(g,x,70,10,1,red,1,1.7);line(g,[x-7,77,x+7,63],red,2)}
      else coin(x,70,.96)
    }else ring(g,x,70,10,1,'#547984',1,1.8)
  }
 }else if(riverPractice&&!small){
  topWord('Practice',r+21,38,20,mint);
  topWord('Unranked',r+21,72,19,fog)
 }else if(!small){
  topWord('To the bell',r+18,39,20,fog);
  trailMeter(r+23,tail-20,71)
 }
 const x=tail+(small?1:11);
 if(hover==='pause')box(g,x,23,60,64,9,'#245169',null);
 if(overlay||!moving()){
   oval(g,x+30,y,17,17,mint);oval(g,x+30,y,15,15,'#143349');
   topWord('i',x+30,y,23,paper,'center')
 }else for(const a of [20,33])rect(g,x+a,43,7,25,paper);
 control('pause',x-3,22,67,65,moving()?'Pause journey':'How scoring works')
}
// Fit both dimensions to the actual type. The pointer and Tick stay anchored
// while the text grows upward from the edge of the action bar.
let lastBubble;
function bubbleLayout(title,body,maxWidth,indent=0,clearWidth=maxWidth){
 const padX=small?31:wide?21:23,padY=small?15:wide?14:13,titleSize=small?22:wide?desktopType(16,14.5):20;
 const paragraphs=body.split('\n');
 const maxLines=(small?3:2)+paragraphs.length-1;
 let n=small?26:wide?desktopType(18.5,16.5):23.5;
 g.save();
 g.font='600 '+titleSize+'px system-ui,sans-serif';
 const titleWidth=g.measureText(title).width;
 g.font=n+'px Leaves, Georgia, serif';
 const widthOf=str=>g.measureText(str).width;
 // Include font measurements so a late font load refits the current message.
 const key=[title,body,maxWidth,clearWidth,n,titleSize,indent,titleWidth,widthOf(body)].join('|');
 if(lastBubble?.key===key){g.restore();return lastBubble}
 // Keep authored line breaks when balancing the text inside the bubble.
 const groups=paragraphs.map(p=>p.replace('bigger risk','bigger\u00a0risk').split(' '));
 function wrap(limit){
   const rows=[];
   for(const words of groups){
     let row='';
     for(const word of words){
       const candidate=row?row+' '+word:word;
       if(row&&widthOf(candidate)+(rows.length?0:indent)>limit){rows.push(row);row=word}
       else row=candidate
     }
     if(row)rows.push(row)
   }
   return rows
 }
 function fit(outer,minWidth=0){
   const room=outer-2*padX;
   let lines=wrap(room);
   while(lines.length>maxLines+1&&n>17.5){
     n-=.5;g.font=n+'px Leaves, Georgia, serif';lines=wrap(room)
   }
   if(lines.length>1){
     const sentences=paragraphs.flatMap(p=>p.split(/(?<=[.!?]) /));
     if(sentences.length===lines.length&&sentences.every((s,i)=>widthOf(s)+(i?0:indent)<=room)){
       lines=sentences
     }else{
       // Balance the lines within the requested width range.
       let lo=Math.max(0,minWidth-2*padX),hi=room;
       while(hi-lo>1){
         const mid=Math.floor((hi+lo)/2),rows=wrap(mid);
         if(rows.length>lines.length)lo=mid;
         else{lines=rows;hi=mid}
       }
     }
   }
   const w=Math.min(outer,Math.max(minWidth,Math.ceil(Math.max(titleWidth+(small?34:27),...lines.map((s,i)=>widthOf(s)+(i?0:indent))))+2*padX));
   const leading=Math.ceil(n*1.23),gap=small?11:7;
   const h=2*padY+titleSize+gap+leading*lines.length;
   return {key,lines,n,w,h,padX,padY,titleSize,titleWidth,gap,leading}
 }
 // Only reflow a message if it would cover the path. Keep at least three
 // quarters of its natural width whenever the space beside the party allows.
 const natural=fit(maxWidth);
 lastBubble=natural.w<=clearWidth?natural:fit(clearWidth,Math.min(clearWidth,Math.ceil(natural.w*.75)));
 g.restore();
 return lastBubble
}

// The scenery under Tick is sampled before painting his sprite. Reuse the same
// small canvases across frames and rebuild the soft edge only when its size changes.
let tickBackdrop;
function makeBackdrop(size,crowned,bottom,sy,dy){
 const mask=makeCanvas(152,138),m=mask.getContext('2d');
  m.save();m.translate(76,69);m.scale(76,69);
  const rim=m.createRadialGradient(0,0,0,0,0,1);
  // A continuous bell-shaped falloff has no flat middle and no sudden cutoff.
  const edgeOpacity=Math.exp(-4.65);
  for(let i=0;i<=80;i++){
    const t=i/80;
    const opacity=(Math.exp(-4.65*t*t)-edgeOpacity)/(1-edgeOpacity);
    rim.addColorStop(t,'rgba(0,0,0,'+opacity+')')
  }
  m.fillStyle=rim;m.fillRect(-1,-1,2,2);m.restore();
  // Fade out before the instruction bar, even with the crown.
  const fadeEnd=(bottom+48-sy)/(2*dy)*mask.height;
  m.globalCompositeOperation="destination-in";
  const fade=m.createLinearGradient(0,fadeEnd-25,0,fadeEnd);
  for(let j=0;j<=32;j++){
    const u=j/32;
    fade.addColorStop(u,'rgba(0,0,0,'+(1-u*u*(3-2*u))+')');
  }
  m.fillStyle=fade;m.fillRect(0,0,mask.width,mask.height);
  const back=makeCanvas(152,138),soft=makeCanvas(152,138);
  const sample=makeCanvas(92,84).getContext('2d',{willReadFrequently:true});
  return {mask,size,crowned,back,soft,sample,amount:0,last:-1,owner:null}
}
function quietScenery(x,bottom,size,crowned){
 const cx=x+size*.5,cy=bottom-size*(crowned?.465:.38);
 const rx=size*.93,ry=size*(crowned?.865:.785),dx=rx*1.65,dy=ry*1.65;
 const factor=activeLayer?.scale||1, ox=(activeLayer?.dx||0)/factor,oy=(activeLayer?.dy||0)/factor;
 const sx=cx-dx,sy=cy-dy,scaleX=canvas.width/W*factor,scaleY=canvas.height/H*factor;
 if(!tickBackdrop||tickBackdrop.size!==size||tickBackdrop.crowned!==crowned)
  tickBackdrop=makeBackdrop(size,crowned,bottom,sy,dy);
 const cache=tickBackdrop,{back,soft,sample,mask}=cache;
 if(cache.unavailable)return;
 // Sample brightness a few times a second while traveling. Dark scenes need no shade.
 if(cache.owner!==S||S.clock-cache.last>=.16||S.clock<cache.last){
  sample.imageSmoothingEnabled=true;sample.imageSmoothingQuality='high';
  sample.drawImage(canvas,(cx-rx+ox)*scaleX,(cy-ry+oy)*scaleY,rx*2*scaleX,ry*2*scaleY,0,0,92,84);
  // Some privacy settings disable pixel sampling. Retain normal controls and the
  // existing glow if the browser denies access to this optional effect.
  let bytes;
  try{bytes=sample.getImageData(23,21,46,42).data}
  catch(error){
   if(error.name!=='SecurityError')throw error;
   cache.unavailable=true;
   return
  }
  let squares=0;
  for(let i=0;i<bytes.length;i+=4)squares+=(.2126*bytes[i]+.7152*bytes[i+1]+.0722*bytes[i+2])**2;
  const factor=clamp((Math.sqrt(squares*4/bytes.length)-54)/83,0,1);
  cache.target=factor*(2-factor);
  if(cache.owner!==S||S.clock<cache.last)cache.amount=cache.target;
  cache.last=S.clock;cache.owner=S
 }
 cache.amount=mix(cache.amount,cache.target,range(S.clock-cache.last,0,.15));
 if(cache.amount<.002)return;
 const b=back.getContext('2d'),m=soft.getContext('2d');
 b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';
 const copy=()=>b.drawImage(canvas,(sx+ox)*scaleX,(sy+oy)*scaleY,2*dx*scaleX,2*dy*scaleY,0,0,back.width,back.height);
 copy();
 // Reflect the texture at the right edge to keep the feathered shadow continuous.
 const edge=(W-sx)*back.width/(2*dx);
 if(edge<back.width){b.save();b.translate(2*edge,0);b.scale(-1,1);copy();b.restore()}
 m.clearRect(0,0,soft.width,soft.height);
 m.save();m.filter='blur(1.55px)';m.drawImage(back,0,0);m.restore();
 m.fillStyle='rgba(5,21,35,.61)';m.fillRect(0,0,soft.width,soft.height);
 m.save();m.globalCompositeOperation='destination-in';m.drawImage(mask,0,0);m.restore();
 g.save();g.globalAlpha*=cache.amount;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(soft,sx,sy,2*dx,2*dy);g.restore()
}
// Reserve a stable text column when the path nears Tick. Reflow only as
// the viewport changes, never in response to a step, jump or lantern swing.
function tickTextWidth(inset,limit){
 if(small)return limit;
 const l=S.lower;
 let reserve=0;
 if(inLower()){
   if(l.leg==='opening'&&(l.step==='begin'||l.step==='walk'))reserve=72; // traveler and lantern
   else if(onStones(l))reserve=100; // starting stone and cub
   else if(l.leg==='gate'||l.step==='crossed'||(l.leg==='rise'&&onFoot()))reserve=140;
 }else if(S.phase==='atGate'||S.phase==='gate')reserve=140;
 if(!reserve)return limit;
 // Left edge of the bubble in the same coordinates as the scaled HUD.
 const left=(W/2+reserve-activeLayer.dx)/activeLayer.scale;
 return Math.min(limit,Math.floor(W-inset-left))
}
function coach(){
 const inset=small?140:wide?176:181,high=aura()===5,[title,body]=tickCommentary();
 const tw=small?115:wide?124:142,tx=W-tw-(small?11:wide?34:18),bottom=small?697:wide?627:657;
 quietScenery(tx,bottom,tw,high);
 showTick(g,S.clock,tx,bottom,tw,high,S.phase==='lost'||(inLower()&&S.lower.step==='separated'));
 if(overlay==='hint')return;
 const askInset=wide?7:0,askHeight=small?50:wide?38:43;
 buttonFace(g,tx+askInset,bottom+4,tw-askInset*2,askHeight,'choice',hover==='ask');
 word('Ask Tick',tx+tw/2,bottom+4+askHeight/2,small?21:wide?desktopType(18,16):20,'#cefff3','center');
 control('ask',tx+askInset,bottom+4,tw-askInset*2,askHeight,'Ask Tick for a hint');
 if(cinderAtBell())return;
 if(!overlay&&S.phase!=='finish')rememberTake(title,body);
 const alert=inLower()&&S.lower.step==='joined';
 const indent=alert?(small?23:19):0;
 // At the Oak, keep the final sentence intact after the green callout.
 const maxWidth=small?W-inset-19:wide?(alert?416:396):626;
 const layout=bubbleLayout(title,body,maxWidth,indent,tickTextWidth(inset,maxWidth));
 const {lines,n,h,padX,padY,titleSize,gap,leading}=layout,w=layout.w;
 const x=W-inset-w,y=(small?751:wide?667:704)-h,a=clamp(bottom-31,y+22,y+h-22);
 const tabH=small?42:wide?30:37,tabInset=small?18:14;
 const tabW=Math.min(w-2*tabInset,Math.ceil(layout.titleWidth)+(small?57:44));
 const panelY=y+(small?15:11);
 // Keep the same line breaks and anchor by Tick. Landscape phones already
 // render smaller type. Leave the sprite and the Ask Tick hit area at full size.
 const bubbleScale=small&&portraitPhone.matches?.88:landscapePhone.matches?.92:1;
 if(bubbleScale!==1){
   g.save();
   g.translate((x+w)*(1-bubbleScale),(y+h)*(1-bubbleScale));
   g.scale(bubbleScale,bubbleScale)
 }
 speechShape(x,panelY,w,y+h-panelY,'right',a);
 speakerPlate(title,x+tabInset,panelY-tabH/2-1,tabW,tabH,titleSize);
 const top=y+padY;
 const bodyY=top+titleSize+gap+leading/2;
 if(alert){
   // A dark edge keeps the green mark legible over the translucent bubble.
   g.save();g.translate(x+padX+indent*.4,bodyY);g.scale(n/22,n/22);
   poly(g,[-4,-12,4,-12,2.6,2,-2.6,2],'#39ff63','#07522c',1.8);
   oval(g,0,7.4,4.2,4.2,'#07522c');oval(g,0,7.4,2.6,2.6,'#39ff63');
   g.restore()
 }
 // Keep the established wrapping and bubble geometry. Only the dialogue
 // itself gets smaller on phones, including after an orientation change.
 const textScale=bubbleScale===1 ? 1 : (small ? .91 : .94);
 lines.forEach((s,i)=>word(s,x+padX+(i?0:indent),bodyY+i*leading,n*textScale,speakers.tick.ink,'left',w-2*padX-(i?0:indent),'serif'))
 if(bubbleScale!==1)g.restore()
}
function button(x,y,w,h,title,icon,active,key='Space',id='action'){
 if(wide)return desktopButton(x,y,w,h,title,icon,active,key,id);
 if(S.phase==='gate'&&!overlay&&(!fullTrail||!S.litAt.length)){
   buttonFace(g,x,y,w,h,'disabled');
   word(title,x+w/2,y+h/2,compact?22:small?26:27,S.litAt.length?gold:fog,'center',w-32);
   control('action',x,y,w,h,title,false);
   return
 }
 const hi=active||hover===id;
 buttonFace(g,x,y,w,h,active?'held':'go',hi);
 const cy=y+h/2,dx=x+(compact?35:small?44:62),label='#20202a';
 if(icon==='boot')boot(dx,cy,1.38);
 else if(icon==='paw')paw(dx,cy,compact?1:1.3,'#433028');
 else if(icon==='bell'){const r=compact?19:26;oval(g,dx,cy,r,r,'#603920');bell(dx,cy,compact?.86:1.12)}
 else if(icon==='wind')windMark(dx,cy,compact?.84:1.06,label);
 const showKey=!small&&key,wk=showKey?(compact?86:114):12;
 const center=x+w/2,margin=Math.max(wk,icon?dx-x+(compact?25:35):12);
 word(title,center,cy,compact?23:small?28:29,label,'center',w-2*margin);
 if(showKey){
   const kw=compact?62:80,kh=compact?30:38,kx=x+w-kw-(compact?15:22);
   box(g,kx,cy-kh/2,kw,kh,6,'#131c29df');
   word(key,kx+kw/2,cy,compact?16:18,paper,'center',kw-8)
 }
 control(id,x,y,w,h,title,!['return','regroup'].includes(inputScene())||!!overlay)
}
