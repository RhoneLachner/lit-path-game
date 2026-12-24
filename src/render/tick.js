// The detailed Tick portrait, with its native talking, blinking and flying poses.
const showTick=(()=>{
let expression='talk';
function wingedTick(g,t,expression='dry'){
 const f='#0e2330',m='#3d783d',l='#7eb138',p='#b6da45',sky='#b5ecfb',warm='#ffdc82',dark='#122e2c';
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const poly=(pts,color)=>{
  const a=pts.map(v=>v[1]);
  for(let y=Math.round(Math.min(...a));y<Math.max(...a);y++){
   const ends=[];for(let k=0;k<pts.length;k++){
    let [x1,y1]=pts[k],[x2,y2]=pts[(k+1)%pts.length];if((y1<=y&&y2>y)||(y2<=y&&y1>y))ends.push(x1+(y-y1)*(x2-x1)/(y2-y1));
   }
   ends.sort((a,b)=>a-b);for(let k=0;k<ends.length-1;k+=2)box(ends[k],y,Math.ceil(ends[k+1]-ends[k]),1,color)
  }
 };
 const oval=(x,y,w,h,col)=>{for(let c=-h+1;c<h;c++){let a=Math.round(w*Math.sqrt(1-c*c/h/h));box(x-a,y+c,1+2*a,1,col)}};
 const blink=(t+.3)%3.84<.14, fl=Math.round(2*Math.sin(6*t)),rise=Math.round(.53*Math.sin(t*3.5));
 g.save();
 if(!['snap','watch','gulp','crook','smirk'].includes(expression)){
 oval(35,45,27,6,'#081933');oval(36,44,27,5,'#195453');oval(36,43,27,4,'#4b9261');
 box(13,44,9,1,'#afe177');box(53,42,9,1,'#b7dc70');box(39,46,9,1,'#83b544');
 }
 g.translate(0,rise);
 const wing=(x,y,u,v,w,h)=>{
  poly([[x,y],[x+u*.75,y+v*.35-h],[x+u,y+v-h/2],[x+u+w,y+v],[x+u+w*.85,y+v+h],[x+.7*u,y+.85*v+h],[x,y+2]],warm);
  poly([[x,y],[x+u*.7,y+v*.35-h+1],[x+u+1,y+v-h/2+1],[x+u+w-1,y+v+1],[x+u+w*.85-2,y+v+h-1],[x+.7*u,y+.85*v+h-1],[x,y+1]],'#739ebe');
 };
 // Hand-drawn translucent veins
 poly([[27,31],[13,26],[7,20],[4,12+fl],[5,9+fl],[10,9+fl],[18,14+fl],[25,25]],warm);
 poly([[25,29],[13,25],[8,19],[6,11+fl],[10,10+fl],[17,15+fl]],'#758db2');
 poly([[22,26],[9,16+fl],[11,16+fl]],'#fff0c2');box(8,12+fl,2,2,sky);
 poly([[26,29],[16,28],[9,30],[7,34-fl],[9,37-fl],[15,37-fl],[24,34]],warm);
 poly([[23,30],[16,29],[10,31],[9,34-fl],[12,36-fl],[18,35-fl]],'#769dbd');
 poly([[25,26],[17,12-fl],[16,5-fl],[18,2-fl],[22,4-fl],[26,10-fl],[29,22]],warm);
 poly([[25,24],[18,12-fl],[18,5-fl],[20,4-fl],[24,9-fl],[28,20]],'#8eb8cc');
 box(13,32-fl,5,1,'#fff3ae');box(20,7-fl,1,5,sky);
 // body, back leg and tucked toes
 oval(34,32,15,13,f);oval(35,31,14,12,m);oval(34,29,12,10,l);
 oval(41,31,10,11,dark);oval(41,31,9,10,'#b6c485');oval(41,30,8,8,'#f8e8a7');
 oval(25,36,9,8,f);oval(25,36,8,7,m);oval(25,34,6,5,l);box(21,31,5,1,p);box(20,34,2,2,m);box(23,32,2,1,m);
 poly([[27,30],[33,34],[28,41],[23,42],[30,36]],'#214a36');
 oval(23,42,8,2,f);box(18,41,10,2,l);box(17,41,4,1,p);box(21,43,3,1,p);
 for(let j of [49,34]){
   poly([[j-1,30],[j+4,31],[j+4,39],[j+8,42],[j+7,44],[j-1,44],[j,40]],f);
   box(j+1,31,2,10,l);box(j+2,38,2,4,p);box(j+1,41,5,2,l);box(j,42,2,1,p);box(j+5,42,2,1,p)
 }
 // face
 oval(40,22,17,10,f);oval(41,21,16,9,l);oval(41,25,14,5,'#e3e49b');
 box(51,19,2,2,m);box(27,19,3,2,m);box(30,22,2,1,m);box(53,21,1,1,f);box(48,21,1,1,f);
 const eyes=(x,y,r)=>{
  oval(x,y,r+2,r+2,f);oval(x,y,r+1,r+1,p);oval(x,y,r,r,dark);
  if(!blink){
   oval(x,y,r-1,r-1,'#f7a827');oval(x,y+1,r-2,r-2,'#ffdb55');oval(x+1,y,2,r-2,f);box(x+2,y-2,1,1,'#ffffdd');
   const hat=expression==='dry'?r-1:expression==='hmm'?r+1:2;
   for(let k=-r;k<-r+hat;k++){let u=Math.round(r*Math.sqrt(1-k*k/r/r));box(x-u,y+k,u*2+1,k===-r+hat-1?f:l)}
   box(x-2,y-r,4,1,'#d4f768')
  } else {oval(x,y,r,r,l);box(x-r,y,2*r+1,1,dark)}
 };
 eyes(49,14,5);eyes(34,14,7);
 const talk=expression==='talk'&&Math.sin(12*t)>.3;
 // Keep the nose-side corner fixed. Only the cheek beside the wings lifts.
 if(expression==='smirk'||expression==='crook'){
   box(53,24,3,1,f);
   if(expression==='smirk'){
     // A lifted cheek under the near eye, with a pale gap above the lip.
     box(29,21,6,2,'#e3e49b');box(29,22,10,3,'#e3e49b');
     box(43,25,10,1,f);box(39,26,5,1,f);box(35,25,5,1,f);
     box(32,24,4,1,f);box(30,23,3,1,f);box(28,22,3,1,f);
     box(28,21,1,1,f);box(30,24,2,1,'#fff5bc')
   }else{
     box(38,25,15,1,f);box(34,24,5,1,f);box(32,23,3,1,f)
   }
 }else{
   box(34,25,19,talk?2:1,f);box(53,24,3,1,f);box(32,24,2,1,f)
 }
 if(talk)box(41,26,9,1,'#ecaf68');
 if(expression==='snap'){oval(46,25,6,3,f);box(43,25,7,2,'#f29690')}
 if(expression==='gulp')oval(46,29,6,3,'#fff1a8');
 g.restore();
}
// All shapes, poses, expressions and silhouette pixels come from
// wingedTick. Every occupied pixel owns a 3 x 3 block of material detail.
const density=3, poses=new Map();
const hit=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
function tint(k,x,y,X,Y,fl,blink){
 const edge=0x08152a, moss=0x457934,skin=0x92bd32,pear=0xc9df36;
 const u=x-X,v=y-Y;
 // The pad has a stationary waterline. Wing and body coordinates are local.
 if(k===0x081933)return y>48?0x061528:0x0a2031;
 if(k===0x195453)return y>47?0x10423c:0x156349;
 if(k===0xafe177||k===0xb7dc70||k===0x83b544)return v<.66?0xc5e95b:0x89c64d;
 if(k===0x4b9261){
   if(y>=44.7+x*.015)return 0x318452;
   if(x<15||x>57)return y<43?0x94c447:0x60ad46;
   if(y<44.5&&x>18&&x<54)return 0x226b48;
   return (x+y*2)%14<3?0x66ad44:0x4f9e46;
 }
 // Wing veins and short specular streaks stay fixed to the flapping lobes.
 if(k===0xffdc82)return x<11&&y<20||x<22&&y<11?0xffefad:
     x>15&&y>=22&&v>.33?0xe59e57:0xffce75;
 if(k===0xb5ecfb)return x<12?0xeffffb:0xe5fbfe;
 if(k===0xfff0c2||k===0xfff3ae)return v<.66?0xfff7ca:0xd2f9ff;
 if(k===0x8eb8cc){
   const h=y+fl*(25-y)/19;
   if(Math.abs(x-16.6-h*.38)<.27&&h>7&&h<19)return 0xe0f9f3;
   if(x<17.5+h*.21&&h<12)return 0xcaf4ed;
   if(Math.abs(h-(x-18)*1.36-3)<.54&&x>20.8)return 0xc7f5f4;
   if(h>13.2&&h<14&&x>23.4)return 0xd4eeef;
   if(h>16&&x<23||h>20)return 0x507ba4;
   if(x>21.2&&h<9)return 0xb0ece8;
   return x<22?0x90d8df:0x74a9cd;
 }
 if(k===0x758db2){
   const h=y-fl*Math.max(0,(25-y)/15);
   if(h>14&&x>9&&x<20&&Math.abs(x*.75+8.35-h)<.34)return 0xc5f5f8;
   if(x>13&&Math.abs(x*.35+14.15-h)<.29&&h<21)return 0xaddbe7;
   if(h>22||x>18.8&&h>19)return 0x4e669c;
   if(h<13||x<7.5)return 0xb6edf2;
   if(h<15.7&&x<14.7||Math.abs(x-h+6.5)<.6&&x<15)return 0x92d3e7;
   if(h>x*.7+12)return 0x6886be;
   return 0x82a9d5;
 }
 if(k===0x769dbd){
   if(Math.abs(y+fl-36+x*.2)<.32&&x<16.5)return 0xd6f8f6;
   if(y+fl<32&&x<15)return 0xb2e4f3;
   return x>13.4||y+fl>34.6?0x5678ac:0x80afd9;
 }
 // Stock eye shape, upper eyelid, off-centre pupils and little catchlights.
 const near=x<43.5,cx=near?34.5:49.5,r=near?7:5;
 const ex=(x-cx)/r,ey=(y-14.5)/r;
 if(k===0x0e2330||k===0x122e2c){
   if(y>23.7&&y<27.2&&x>=32&&x<=56)return 0x081928;
   if(!blink&&k===0x0e2330&&Math.abs(ex)<.49&&ey>-.68&&ey<.68){
     if(Math.abs(x-(cx+1.23))<.36&&Math.abs(y-13.52)<.37)return 0xadd5e5;
     return ey>.23?0x102c3c:0x061320
   }
   return y>30&&x<40?0x0b282b:edge
 }
 if(k===0xffffdd)return 0xffffef;
 if(k===0xd4f768)return u<.34&&v<.38||x<cx?0xf5fa91:0xdaef54;
 if(k===0xb6da45&&y<23&&ex<-.4&&ey<-.25&&(ex*ex+ey*ey)>.92)return 0xf8ff9a;
 if(k===0xb6da45&&y<23)return ey<-.16?(ex<0?0xdaed50:0xaccf2d):ey>.5?0x73962b:0x9ec536;
 if(k===0xf7a827||k===0xffdb55){
   const dist=ex*ex+ey*ey;
   if(ey<-.22&&ex<-.2&&ex>-.54&&Math.abs(ey+ex*.54+.58)<.10)return 0xffed93;
   if(ey>0&&dist>(near?.61:.46))return 0xf6ac1d;
   if(ey>.22&&ex<-.10&&ex>-.55&&dist>.32&&dist<.46)return 0xfff8bb;
   if(ey<-.34||ex>.53&&ey<.05)return k===0xf7a827?0xe8841d:0xf4a624;
   if(ey>.42&&ex<.18||ey>.18&&ex<-.42)return 0xffef79;
   if(k===0xf7a827)return ey<0?0xffad18:0xffc12d;
   return ey<-.08?0xffc62a:0xffdb42;
 }
 if(k===0xecaf68)return x<42||x>49?0xd6744a:0xffac68;
 // The long, shallow mouth and nostrils are entirely source pixels.
 if(k===0xe3e49b){
   if(y>27.1+(1-Math.abs(x-41)/13)*1.39||x>53&&y>26.25)return 0xcbcb78;
   if(y<25&&y>23.4&&x>39&&x<47.8)return 0xfff4ab;
   if(y>28.9||y>26.9&&x>51.6||x<29.7&&y>25.5)return 0xd2cf7a;
   if(y>27.4)return 0xf1dd89;
   if(y<24.1&&x>44&&x<51||x<33.5&&y<25.3)return 0xfff5b4;
   return 0xf9e998
 }
 if(k===0xf8e8a7){
   if(y<32.75+Math.abs(x-41)*.077)return 0xd5b86d;
   if(hit(x,y,40.8,34.12,2.5,.6))return 0xfff7bb;
   return x>46.4||y>36.8-(x-42)*.26?0xefd577:0xffeca2;
 }
 if(k===0xb6c485)return y>38.6?0x9eac61:0xd5c772;
 if(k===0x214a36)return x+y<65.4&&y>36?0x22663d:0x174936;
 if(k===0xb6da45)return v<.67&&x<24?0xe7f356:0xc6df3a;
 if(k===0x3d783d&&y>30&&y<36&&x>18&&x<26)return y%2<1?0x477729:0x3f7327;
 if(k===0x3d783d)return y<36?0x56912e:y>40?0x27553a:0x397535;
 if(k===0x7eb138){
   if(blink&&y<20&&Math.abs(ex)<1.2)return ey<-.4?pear:ey>.4?0x73a327:skin;
   if(y<25.3){
     if(hit(x,y,26.7,20.3,1.05,.96)||hit(x,y,28.8,21.86,.71,.65)||hit(x,y,56.3,20.15,.82,.76))return moss;
     if(y<13||x<26.1&&y<22||x>54.5&&y<19.1)return pear;
     if(y>=23||x>56.5)return 0x7fa72a;
     return skin
   }
   if(x<32&&y<30)return y<27&&x>23?skin:0x659226;
   if(x<=32){
     if(y>40)return x<24?0xaec833:0x75a127;
     if(hit(x,y,24,32.55,1.3,.94)||hit(x,y,21,34.96,1.05,1.06)||hit(x,y,25.25,35.42,.85,.72))return 0x467928;
     if(hit(x,y,22.1,33.35,.56,.43)||hit(x,y,26.88,32.89,.55,.53))return 0xe6ee68;
     if(Math.abs(x*.47+y-46.88)<.37&&x>20&&x<24)return 0xc0d63e;
     if(x+y<54.9)return 0xd0df33;
     if(y>36.1+(x-20)*.21||x+y>62.25)return 0x689928;
     return x<26.4?0xa4c431:skin;
   }
   const a=x>46?50:35;
   if(y<32.6)return moss;
   if(y>40&&x>a+2.4)return v<.67?0xb7d92d:skin;
   if(y>35.2&&y<36.4&&x>a+.78&&x<a+1.95)return 0x51872a;
   return x<a+.85?0xbddb39:0x7bae28
 }
 return k
}
function poseFor(t){
 const blink=(t+.3)%3.84<.14,fl=Math.round(2*Math.sin(6*t)),rise=Math.round(.53*Math.sin(t*3.5));
 const key=[blink,fl,rise,expression==='talk'&&Math.sin(12*t)>.3,expression].join('/');
 if(poses.has(key))return poses.get(key);
 const base=makeCanvas(68,60),g=base.getContext('2d');
 g.translate(0,8);wingedTick(g,t,expression);
 let data;
 try{data=g.getImageData(0,0,68,60).data}
 catch{poses.set(key,base);return base}
 const hi=makeCanvas(68*density,60*density),d=hi.getContext('2d');
 const pixels=d.createImageData(hi.width,hi.height),out=pixels.data;
 for(let j=0;j<60;j++)for(let i=0;i<68;i++){
   const a=4*(j*68+i);if(!data[a+3])continue;
   const k=data[a]<<16|data[a+1]<<8|data[a+2];
   const pad=k===0x081933||k===0x195453||k===0x4b9261||k===0xafe177||k===0xb7dc70||k===0x83b544;
   const Y=j-8-(pad?0:rise);
   for(let sy=0;sy<density;sy++)for(let sx=0;sx<density;sx++){
     const p=4*((j*density+sy)*hi.width+i*density+sx);
     const c=tint(k,i+(sx+.5)/density,Y+(sy+.5)/density,i,Y,fl,blink);
     out[p]=c>>16;out[p+1]=c>>8&255;out[p+2]=c&255;out[p+3]=data[a+3]
   }
 }
 d.putImageData(pixels,0,0);
 poses.set(key,hi);return hi
}
// Stars are external to Tick's sprite. Their only anchors are above or behind a wing.
const anchors=[[9.5,4.3],[3.5,22.6],[6.6,27.8]];
function sparkTrack(random,stop){
 const track=[{site:0,peak:0,life:.36,size:.94}];
 let next=.52+random()*.39,last=0;
 function event(site,peak,life,size){track.push({site,peak,life,size});last=site}
 return t=>{
  while(next<Math.min(stop-.55,t+1)){
    let site=(last+1+Math.floor(random()*2))%3;
    event(site,next,.25+random()*.15,.71+random()*.35);
    if(random()<.34&&next+.27<stop-.57){
      next+=.19+random()*.11;
      event((site+1)%3,next,.23+random()*.08,.62+random()*.19)
    }
    next+=.69+random()*1.03;
  }
  const out=[];
  for(const e of track){
    const dt=Math.abs(t-e.peak);
    const gap=e.peak===0&&isFinite(stop)?Math.min(dt,Math.abs(t-stop)):dt;
    if(gap<e.life)out.push([e.site,e.size*Math.cos(Math.PI*.5*gap/e.life)**1.35]);
  }
  return out
 }
}
// Sparkle timing does not consume any of the game's chance draws.
let sparkleIndex=0;
const glints=sparkTrack(()=>jitter(++sparkleIndex),120);
function drawWingshine(ctx,t,w,h,still=false){
 const rise=Math.round(.53*Math.sin(t*3.5));
 const sx=w/68,sy=h/60;
 const rect=(x,y,rw,rh,c)=>{
  ctx.fillStyle=c;
  ctx.fillRect(Math.round(x*sx),Math.round((y+8+rise)*sy),Math.max(1,Math.round(rw*sx)),Math.max(1,Math.round(rh*sy)))
 };
 ctx.save();
 for(const [idx,amount] of still?[[0,.85]]:glints(t%120)){
   if(amount<.055)continue;
   let [x,y]=anchors[idx];
   let s=Math.max(.2,Math.round(amount*6)/6);
   const stem=.34+.49*s;
   const arm=1.84*s;
   const tail=idx===2?1.51*s:2.19*s;
   ctx.globalAlpha=Math.min(1,amount*1.85);
   rect(x-arm,y-stem/2,arm*2,stem,'#ffca59');
   rect(x-stem/2,y-tail,stem,tail*2,'#fff7c7');
   if(s>.6)rect(x-.54,y-.54,1.08,1.08,'#fffff3')
 }
 ctx.restore()
}
// Bake the soft backlight once for each pose. The cool outer shade preserves
// contrast at the summit. The close glow follows the outline of the wings.
const backlights=new WeakMap(),lightMargin=20;
function backlight(pose){
 if(backlights.has(pose))return backlights.get(pose);
 const scale=pose.width/68,pad=lightMargin*scale;
 const layer=makeCanvas(pose.width+pad*2,pose.height+pad*2);
 const ctx=layer.getContext('2d');
 ctx.shadowColor='rgba(5,25,46,.65)';ctx.shadowBlur=12*scale;
 ctx.drawImage(pose,pad,pad);
 ctx.shadowColor='rgba(229,255,191,.75)';ctx.shadowBlur=6.3*scale;
 ctx.drawImage(pose,pad,pad);
 backlights.set(pose,layer);
 return layer
}
function tickPortrait(g,t,x,y,w,h,still=false){
 if(still)t=0;
 g.save();g.translate(Math.round(x),Math.round(y));
 const pose=poseFor(t),px=lightMargin*w/68,py=lightMargin*h/60;
 g.imageSmoothingEnabled=false;
 g.drawImage(backlight(pose),-px,-py,w+2*px,h+2*py);
 drawWingshine(g,t,w,h,still);
 g.restore()
}
function addHat(face){
 const r=(x,y,w,h,c)=>rect(face,x,y,w,h,c);
 const edge='#411f17',gold='#d5891b',bright='#ffdc70';
 r(29,4,4,7,edge);r(50,4,4,7,edge);
 r(30,7,23,7,edge);r(31,11,21,4,edge);
 for(const x of [29,39,49]){
   const y=x===39?0:2;
   r(x,y,5,6,edge);r(x+1,y+1,3,4,bright);r(x+1,y+1,2,2,'#fff9cf')
 }
 for(let i=0;i<5;i++){
    r(30+i,5+i,3,4,bright);r(50-i,5+i,3,4,bright);
    r(40-i,3+i,3,6,gold);r(40+i,3+i,3,6,bright)
 }
 r(31,9,21,4,gold);r(32,10,19,1,bright);r(31,13,21,1,'#ffe08a');
 r(39,7,5,6,'#864020');r(40,8,3,4,'#257d7a');r(40,8,2,2,'#a7fff1');
 r(32,11,2,1,edge);r(49,11,2,1,edge)
}

return function(g,t,x,bottom,width,crowned,lost,action=''){
 expression=action||(lost?'hmm':cinderAtBell()&&!tickCommentary()[1]?'quiet':'talk');
 const height=round(width*60/68);
 g.save();
 g.translate(x+width,round(bottom-height+(low||action?0:4*sin(t*2.7))));
 g.scale(-1,1);
 glow(g,width*.50,height*.58,width*.75,'#d4f9a5',.28);
 tickPortrait(g,t,0,0,width,height,low);
 if(crowned){
   g.scale(width/68,height/60);
   addHat(g)
 }
 g.restore()
}
})();

