// Native atlas coordinates. The saved PNGs and the crop list live in assets/sprites and tools/atlas.cjs.
const actorFrames={
  "calm": [
    4,
    4,
    320,
    320
  ],
  "wind": [
    332,
    4,
    320,
    320
  ],
  "cinder": [
    660,
    4,
    262,
    320
  ],
  "cub": [
    4,
    332,
    212,
    160
  ],
  "pip": [
    224,
    332,
    180,
    208
  ],
  "coinax": [
    412,
    332,
    232,
    208
  ],
  "mother": [
    652,
    332,
    272,
    176
  ]
};
function drawActor(ctx,name,x,y,w,h){
 ctx.save();
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(castImage,...actorFrames[name],x,y,w,h);
 ctx.restore()
}
function drawTraveler(ctx,t,P){
 const {a,x,y,look,scale,stride,strength,across,bounce,jumpY,reach}=P;
 const calm=a&&inLower()&&S.lower.leg!=='gate';
 const name=a?(calm?'calm':'wind'):'cinder';
 const [sx,sy,w,h]=actorFrames[name];
 const pivot=a?163:87,split=a?160:88,hem=a?286:278;
 const unit=62/320;
 oval(ctx,x,y,Math.max(4,16*scale-jumpY*.26),4*scale,'#08072399');
 if(a)glow(ctx,x,y-5,48,P.unlit?'#667abb':'#ff921b',.16);
 else glow(ctx,x,y-17,26,'#3079ff',.36);
 ctx.save();
 ctx.translate(x,y-jumpY);
 ctx.scale((a?look:-look)*scale*unit,scale*unit);
 ctx.translate(-pivot,-h);
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
 const rise=bounce/unit,step=sin(stride)*strength,lift=cos(stride)*strength;
 // The gold traveler's boots are rigid. The moving leg is drawn behind
 // the hem, with the other sole planted at the path anchor.
 const pace=low||jumpY>0?0:step;

 for(const side of [-1,1]){
   const x0=side<0?0:split,width=side<0?split:w-split;
   if(a){
     const up=round(17*Math.max(0,side*pace));
     const left=side<0?110:174,bootWidth=side<0?32:33;
     // A small dark cuff behind the hem covers the gap as the coat bobs.
     if(rise>up){
       rect(ctx,left,hem-Math.ceil(rise)-1,bootWidth,Math.ceil(rise)-up+2,'#2e1722');
       rect(ctx,left+6,hem-Math.ceil(rise)-1,bootWidth-12,Math.ceil(rise)-up+2,'#63302b')
     }
     ctx.drawImage(castImage,sx+x0,sy+hem,width,h-hem,x0,hem-up,width,h-hem);
     continue
   }
   // Cinder retains the original stride.
   const dx=side*(step*(13+19*across)+Math.min(16,jumpY*.5));
   const dy=-Math.max(0,side*lift)*22-Math.min(12,jumpY*.4);
   const ankle=pivot+side*34;
   ctx.save();ctx.translate(ankle,hem-rise);
   ctx.transform(1,0,dx/(h-hem),1+(rise+dy)/(h-hem),0,0);
   ctx.drawImage(castImage,sx+x0,sy+hem,width,h-hem,x0-ankle,0,width,h-hem);
   ctx.restore()
 }
 // The traveler leans down to offer the lamp to the cub at the oak.
 ctx.translate(pivot+reach*15,hem-rise+reach*13);
 if(P.nod)ctx.rotate(-.105*P.nod);
 ctx.transform(1,0,-.088*reach,1-.101*reach,0,0);
 ctx.translate(-pivot,-hem);
 ctx.drawImage(castImage,sx,sy,w,hem,0,0,w,hem);
 if(a){
   if(P.unlit){
     // Preserve the brass frame while the glass is dark.
     rect(ctx,251,229,40,29,'#392d45');
     rect(ctx,254,231,34,25,'#625c79');
     rect(ctx,259,232,24,22,'#8697ae');
     rect(ctx,260,232,5,21,'#c0d5e0');
     rect(ctx,271,232,4,21,'#aabbc9')
   }else{
     glow(ctx,271,242,127+sin(8*t)*11,'#ff9511',.71);
     glow(ctx,271,242,54,'#fff383',.76);
     if(t>6.41&&t<30.95)for(let i=0;i<4;i++){
       const f=(t*1.24+i*.253)%1;
       rect(ctx,271+sin(i*4+f*5)*21-f*P.dx*.32,202-f*87,7,7,'#ffef8d')
     }
   }
 }
 ctx.restore()
}

// After Cinder speaks, the cub pads closer, plants his paws and shakes his head.
function cubAnswer(age){
 const a=range(age,.41,.82),b=range(age,.82,1.23);
 return {distance:(a+b)*.5,stride:sin(PI*a)-sin(PI*b),head:age-.73}
}
function kit(x,y,dir,running,inLight,size,clock,tilt=0,lift=0){
 const answer=cinema&&!low&&cinderAtBell()?cubAnswer(S.age):null;
 const step=answer?answer.stride:running?sin(clock*15):0,unit=37/160;
 if(answer){x+=18*answer.distance;y-=6*answer.distance}
 const [sx,sy,w,h]=actorFrames.cub;
 g.save();
 g.translate(x,y);g.scale(-dir*size,size);
 oval(g,0,0,Math.max(5,18-lift*.26),3.1,'#131130ac');
 g.translate(0,-lift/size);
 if(inLight)glow(g,3,-14,40,'#ffad21',.62);
 glow(g,0,-13,26,'#c4dcff',inLight?.14:.28);
 g.translate(0,-abs(step)*(answer?1.42:2.3));
 g.rotate(-tilt);
 g.scale(unit,unit);
 g.translate(-76,-h);
 g.imageSmoothingEnabled=true;
 g.imageSmoothingQuality='high';
 // The white brush moves about its root, behind the haunch.
 const tail=143,hip=131;
 g.save();
 g.translate(tail,117);g.rotate(low?0:.075*cos(clock*3)+step*.12);
 g.drawImage(castImage,sx+tail,sy,w-tail,h,-1,-117,w-tail,h);
 g.restore();
 if(answer&&answer.head>.72&&answer.head<1.84)cinema.replyToCinder(answer.head);
 else g.drawImage(castImage,sx,sy,tail,hip,0,0,tail,hip);
 for(const side of [-1,1]){
   const x0=side<0?0:90,width=side<0?90:tail-90;
   g.save();g.translate(x0,hip);
   if(answer){
     const lift=Math.max(0,side*step);
     g.translate(-side*step*5,abs(step)*5.8-lift*9);
     g.transform(1,0,-side*step*.18,1,0,0)
   }else g.transform(1,0,side*step*.38,1-Math.max(0,side*step)*.2,0,0);
   g.drawImage(castImage,sx+x0,sy+hip,width,h-hip,0,0,width,h-hip);
   g.restore()
 }
 g.restore()
}

// Pixel art, fox and travelers share the palette and canvas art of Starlight.
function boot(x,y,z){
 g.save();g.translate(x,y);g.scale(z,z);
 const edge='#32223a';
 poly(g,[-10,-16,6,-16,6,-8,3,-6,4,1,13,6,15,12,-9,12,-10,5,-7,1,-8,-8], '#bf591a',edge,3);
 poly(g,[-6,-13,3,-13,1,-4,1,3,10,7,-6,7,-4,0], '#f29925');
 rect(g,-11,-16,18,5,'#ffca44');rect(g,-11,-16,18,2,'#fff298');
 rect(g,-9,8,23,3,'#ffe88a');rect(g,-9,11,23,2,edge);
 rect(g,-5,-6,8,3,'#56303b');rect(g,-4,-6,4,3,'#ffeb71');
 poly(g,[-5,3,-12,3,-18,0,-14,0,-21,-5,-16,-5,-23,-13,-14,-10,-8,-7], '#a9e9ff',edge,2.7);
 poly(g,[-6,-1,-16,-7,-18,-10,-9,-7],'#fffdee');line(g,[-15,-3,-9,0],'#f3ffff',1.5);
 shine(g,-7,1,5,'#fffacd');g.restore()
}
function bell(x,y,z=1){
 g.save();g.translate(x,y);g.scale(z,z);
 oval(g,0,13,4,5,gold);oval(g,0,-14,3,4,gold);
 poly(g,[-15,10,-11,5,-10,-4,-7,-11,0,-14,7,-11,10,-4,11,5,15,10],gold);
 line(g,[-14,10,14,10],'#ffe9ae',2.5);
 line(g,[-6,2,-6,-5,-3,-9],'#fffbea',2.4);g.restore()
}

function person(d,me,traveling,run,clock,reverse=false){
 const lane=me?road:foe;
 const [x,y]=lane.at(d),[a,b]=lane.at(d-4),[c,e]=lane.at(d+4);
 const dx=(c-a)*(reverse?-1:1),dy=(e-b)*(reverse?-1:1);
 const look=traveling?(abs(dx)<.8?(me?1:-1):Math.sign(dx)):me?1:-1;
 const strength=traveling&&!low?1:0,across=clamp(abs(dx)/6),stride=d*.194;
 const scale=me?1.02:.86,bounce=traveling?strength*abs(sin(stride))*2.4:sin(clock*2)*.55;
 const armX=19+across*2,armY=-15+(strength?cos(stride)*2:sin(clock*2));
 return {x,y,a:me,dx:dx*4,dy,scale,look,stride,bounce,strength,across,armX,armY,
    gust:run?1:0,jumpY:0,turn:reverse,reach:0,
    lantern:[x+armX*look*scale,y+(armY-bounce)*scale]}
}
function breeze(cx,cy,u,active){
 for(let i=0;i<(active?48:20);i++){
   const f=(jitter(i+100)+u*(active?.76:.19))%1;
   const x=cx+(jitter(i+13)*670+80*sin(f*3+i)+620)%650,y=cy+392-f*420;
   if(active&&i%4===0)line(g,[x,y,x+1,y+6,x+5,y+14,x+6,y+23],'#a4fffaba',1.3);
   else{
    g.save();g.translate(x,y);g.rotate(f*6.3+i);
    oval(g,0,0,active?4:2.4,1.2,active?'#aafff5':i%2?'#fff8a6':'#ffc588');g.restore()
   }
 }
}
