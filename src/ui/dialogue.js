// Keep each introduction on screen until the player makes a choice.
// Set type in screen pixels, so the camera never magnifies a speech bubble.
// The speaker's raised tab is separate from the inset rules on controls.
function speakerPlate(title,x,y,width,height,size,theme=speakers.tick){
 const r=Math.min(11,height*.23)*.91,R=x+width,b=y+height;
 g.save();g.beginPath();
 g.moveTo(x+r,y);g.lineTo(R-r,y);
 g.quadraticCurveTo(R-r*.82,y+r*.8,R,y+r);
 g.lineTo(R,b-r);g.quadraticCurveTo(R-r*.8,b-r*.84,R-r,b);
 g.lineTo(x+r,b);g.quadraticCurveTo(x+r*.8,b-r*.8,x,b-r);
 g.lineTo(x,y+r);g.quadraticCurveTo(x+r*.8,y+r*.8,x+r,y);g.closePath();
 g.shadowColor='#02061182';g.shadowBlur=7;g.shadowOffsetY=2;
 g.fillStyle=ink(y,height,...theme.plate);g.fill();
 g.shadowBlur=0;g.shadowOffsetY=0;g.shadowColor='transparent';
 g.clip();g.globalAlpha*=.56;
 const gloss=ink(y,height,theme.glint+'55','#0c0a1859');
 gloss.addColorStop(.12,'#ffffff08');gloss.addColorStop(.86,'#07050400');
 g.fillStyle=gloss;g.fillRect(x,y,width,height);
 const edge=g.createLinearGradient(x,0,R,0);
 edge.addColorStop(0,theme.glint+'00');edge.addColorStop(.51,theme.glint+'88');edge.addColorStop(1,theme.glint+'00');
 g.fillStyle=edge;g.fillRect(x,y,width,1);
 g.restore();
 word(title,x+width/2,y+height/2+.4,size,theme.title,'center',width-18)
}
function speakerFlourish(x,y,w,h,theme){
 const scale=small?1.22:1,span=Math.min(h*.25,18*scale);
 for(const d of [1,-1]){
   const inset=small?13:10;
   g.save();g.translate(d===1?x+inset:x+w-inset,y+h*.52);g.scale(d,1);
   g.globalAlpha*=.35;
   g.strokeStyle=theme.vine;g.lineWidth=.94*scale;
   g.beginPath();g.moveTo(2*scale,-span);
   g.quadraticCurveTo(-2*scale,0,2*scale,span);g.stroke();
   g.scale(scale,scale);
   poly(g,[-2,0,0,-3,2,0,0,3],theme.gem);
   g.restore()
 }
}
function speechShape(x,y,w,h,side,anchor,theme=speakers.tick){
 const right=x+w,bottom=y+h;
 // Clear both ends of the pointer even when Tick has a one-line reply.
 const rightTail=side==='right';
 const r=Math.min(rightTail?(small?28:24):(small?21:17),rightTail?(h-18)/2:h*.45,w*.32);
 g.beginPath();g.moveTo(x+r,y);
 g.arcTo(right,y,right,bottom,r);
 if(side==='right'){
   const cy=clamp(anchor,y+r+9,bottom-r-9);
   g.lineTo(right,cy-9);
   g.quadraticCurveTo(right,cy-7,right+3,cy-6);
   g.lineTo(right+13,cy-1);
   g.quadraticCurveTo(right+15,cy,right+13,cy+1);
   g.lineTo(right+3,cy+6);
   g.quadraticCurveTo(right,cy+7,right,cy+9)
 }
 g.arcTo(right,bottom,x,bottom,r);
 if(side==='bottom'){
   g.lineTo(anchor+7,bottom);
   g.quadraticCurveTo(anchor+5,bottom,anchor+4,bottom+1.5);
   g.lineTo(anchor+1,bottom+6);
   g.quadraticCurveTo(anchor,bottom+7.5,anchor-1,bottom+6);
   g.lineTo(anchor-4,bottom+1.5);
   g.quadraticCurveTo(anchor-5,bottom,anchor-7,bottom)
 }
 g.arcTo(x,bottom,x,y,r);g.arcTo(x,y,right,y,r);
 g.closePath();g.save();
 g.shadowBlur=8;g.shadowOffsetY=2;g.shadowColor='#04080d50';
 g.fillStyle=ink(y,h,...theme.paper);g.fill();g.restore();
 speakerFlourish(x,y,w,h,theme)
}
function floatingLabel(x,y,lines,tint,point=true,speech=null){
 const dialogue=lines.length>1;
 const tm=g.getTransform(),zoom=Math.hypot(tm.a,tm.b)*W/canvas.width;
 const f=(speech?betweenViews(1,.93):1)/zoom;
 g.save();g.translate(x,y);g.scale(f,f);
 const primary=small?21:speech?desktopType(dialogue?15.5:15,14):15;
 const body=small?19:desktopType(14.5,13.5),step=small?24:desktopType(18.5,17.5);
 const widths=lines.map((s,i)=>{
   g.font='600 '+(i?body:primary)+'px system-ui,sans-serif';
   return g.measureText(s).width
 });
 const pad=speech?(small?30:22):11;
 if(speech){
   // A wrapped reply (e.g. Cinder at the summit) is still a single quote.
   const intro=lines===speech.greeting;
   const tabH=small?37:27,tabW=Math.ceil(widths[0])+(small?44:34);
   const linesInBody=intro?lines.slice(1):lines;
   const bodyWidth=Math.ceil(Math.max(...widths.slice(intro?1:0)));
   const w=Math.max(bodyWidth+2*pad,intro?tabW+(small?34:26):0);
   const topPad=intro?(small?28:20):(small?11:9),bottomPad=small?13:10;
   const h=topPad+step*linesInBody.length+bottomPad;
   const top=dialogue?-9-h:-h/2;
   speechShape(-w/2,top,w,h,point?'bottom':'',0,speech);
   if(intro)speakerPlate(lines[0],-tabW/2,top-tabH/2-1,tabW,tabH,primary,speech);
   linesInBody.forEach((txt,i)=>word(txt,0,top+topPad+step*(i+.5),intro?body:primary,speech.ink,'center',w-2*pad+1));
   g.restore();return
 }
 const w=Math.ceil(Math.max(...widths))+2*pad;
 const head=small?19:15.5,h=dialogue?Math.ceil(2*head+step*(lines.length-1)):small?34:27;
 const r=7,tail=point?7:0;
 const b=dialogue?-tail:h/2,t=b-h,L=-w/2,R=w/2;
 const mid=Math.max(L+r+7,Math.min(R-r-7,0));
 {
   // Trail labels retain their clipped corners.
   g.beginPath();g.moveTo(L+r,t);g.lineTo(R-r,t);g.lineTo(R,t+r);g.lineTo(R,b-r);
   g.lineTo(R-r,b);
   if(point){g.lineTo(mid+6,b);g.lineTo(mid,b+tail);g.lineTo(mid-6,b)}
   g.lineTo(L+r,b);g.lineTo(L,b-r);g.lineTo(L,t+r);g.closePath();
   g.fillStyle='rgba(10,24,33,.8)';g.fill();
   g.lineWidth=.9;g.strokeStyle='rgba(209,227,218,.33)';g.stroke()
 }
 for(let i=0;i<lines.length;i++)word(lines[i],0,dialogue?t+head+step*i:0,i?body:primary,tint,'center',w-2*pad+1);
 g.restore()
}
function greeting(x,y,speaker,lines=speaker.greeting){
   const transform=g.getTransform();
   const zoom=Math.hypot(transform.a,transform.b)*W/canvas.width;
   const lift=(speaker.lift||0)/zoom;
   floatingLabel(x,y-lift,lines,speaker.ink,true,speaker)
 }
function tag(x,y,title,tint=paper){floatingLabel(x,y,[title],tint)}

function owl(x,y,t,z,flight=0){
 const edge='#0e1729',body='#ab582c',cap='#008987',trim='#5df3d4';
 g.save();g.translate(x,y);g.scale(z,z);const shape=(p,c)=>poly(g,p,c,edge,2.2);
 if(flight<.99)oval(g,0,-12,20*(1-flight),4*(1-flight),'#0e172975');
 g.save();g.translate(0,-36+sin(t*3)*.7);
 if(flight>0){
   // The long feathers fan out as Pip flaps and fold behind the cape on landing.
   for(const side of [-1,1]){
     g.save();g.translate(side*11,5);g.scale(side,1);
     g.rotate(mix(1.26,-.22+.57*sin(19*t),flight));
     g.scale(.24+.76*flight,.59+.41*flight);
     shape([-3,-3,13,-10,30,-11,45,-6,36,-1,42,1,30,5,33,8,19,11,5,8,-3,4],body);
     shape([0,-4,13,-10,29,-10,23,-3,14,1,5,3],cap);
     line(g,[6,3,16,0,24,-5],trim,1.6);
     line(g,[21,4,31,1],edge,1.4);
     g.restore()
   }
 }
 drawActor(g,'pip',-23,-26,46,53);
 g.restore();g.restore()
}
