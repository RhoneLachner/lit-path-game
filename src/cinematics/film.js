// A private drawing scope shares the game's canvas, atlas and native Tick animation.
function film(canvas,images,frames,endingOnly=false){
 const g=canvas.getContext('2d'),pen=g;
 const colors={paper:'#fff9eb'};
 let W,H,small;
 function size(width,height,portrait){ W=width;H=height;small=portrait }
 function makeCanvas(w,h){
  const canvas = document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas;
}
const clamp=(a,l=0,r=1)=>Math.max(l,Math.min(r,a)),mix=(a,b,u)=>a+(b-a)*u,
  PI=Math.PI,TAU=2*PI,{sin,cos,atan2,floor,abs,hypot,round,sqrt,pow}=Math;
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
const range=(t,a,b)=>smooth((t-a)/(b-a)),cycle=(t,a,b,c,d)=>range(t,a,b)*(1-range(t,c,d));
function curve(keys){
  const tangents=keys.map((k,i)=>k.map((z,d)=>{
    if(i===0||i===keys.length-1)return 0;
    const left=keys[i-1],right=keys[i+1],a=(z-left[d])/(k[0]-left[0]),b=(right[d]-z)/(right[0]-k[0]);
    return a*b>0?2*a*b/(a+b):0;
  }));
  return t=>{
    const idx=keys.findIndex(k=>k[0]>t);
    if(idx===-1)return keys[keys.length-1].slice(1);
    if(idx===0)return keys[0].slice(1);
    const a=keys[idx-1],b=keys[idx],span=b[0]-a[0],u=(t-a[0])/span;
    return b.map((e,d)=>mix(a[d],e,smooth(u))+u*(u-1)*span*((u-1)*tangents[idx-1][d]+u*tangents[idx][d])).slice(1);
  }
}
const hero={edge:'#311931',deep:'#6d2b2c',shade:'#b4521a',mid:'#ed8a1b',main:'#ffba2a',hi:'#ffdf62',rim:'#fff6bd',tie:'#a31728',scarf:'#ef3a1b',silk:'#ff8752',hem:'#fff097'};
const rival={edge:'#0b1031',deep:'#252561',shade:'#2e4297',mid:'#236dcc',main:'#3397ed',hi:'#78d8ff',rim:'#d9fafd',tie:'#3564bc',scarf:'#78e9fc',silk:'#edffff',hem:'#81d9ff'};
const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
const poly=(g,p,col,border=null,width=1.5)=>{
 g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](round(p[i]),round(p[i+1]));g.closePath();
 if(border){g.strokeStyle=border;g.lineWidth=width;g.lineJoin='round';g.stroke()}g.fillStyle=col;g.fill()
}
function oval(g,x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
const lights=new Map();
function glow(g,x,y,r,c,op=1){
 if(op<=0||r<=0)return;
 let img=lights.get(c);
 if(!img){img=makeCanvas(216,216);const gg=img.getContext('2d'),a=gg.createRadialGradient(108,108,0,108,108,108);a.addColorStop(0,c);a.addColorStop(.2,c+'be');a.addColorStop(.54,c+'45');a.addColorStop(1,c+'00');gg.fillStyle=a;gg.fillRect(0,0,216,216);lights.set(c,img)}
 g.save();g.globalAlpha*=clamp(op);g.globalCompositeOperation='lighter';g.drawImage(img,x-r,y-r,2*r,2*r);g.restore()
}
function line(g,p,col,w=1){
 g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](p[i],p[i+1]);g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.stroke()
}
function shine(g,x,y,n,c){
  poly(g,[x,y-n,x+n*.21,y-n*.19,x+n*.72,y,x+n*.21,y+n*.14,x,y+n,x-.18*n,y+n*.14,x-.7*n,y,x-.18*n,y-n*.19],c)
}
const jitter=i=>{let n=sin((i+913.41)*48.233)*3331.733;return n-floor(n)};
function ring(g,x,y,r,sy,c,opacity=1,th=1.3){
 g.save();g.globalAlpha=clamp(opacity);g.beginPath();g.ellipse(x,y,r,sy*r,0,0,TAU);g.strokeStyle=c;g.lineWidth=th;g.stroke();g.restore()
}
function burst(g,x,y,T,c,amount=10,extent=30){
 if(T<=0||T>=1)return;
 g.save();g.globalAlpha=1-T;
 for(let i=0;i<amount;i++){
  const b=TAU*i/amount+.73,r=(.55+jitter(345+i))*extent*(1-(1-T)*(1-T));
  let u=x+r*cos(b),v=y+r*.72*sin(b)-11*T;
  if(i%4===0)shine(g,u,v,3*(1-T)+1,c);else rect(g,u,v,1.6,1.6,c)
 }
 g.restore()
}
function box(c,x,y,w,h,corner,fill,stroke,weight=2){
 c.beginPath();
 c.moveTo(x+corner,y);c.lineTo(x+w-corner,y);c.lineTo(x+w,y+corner);
 c.lineTo(x+w,y+h-corner);c.lineTo(x+w-corner,y+h);c.lineTo(x+corner,y+h);
 c.lineTo(x,y+h-corner);c.lineTo(x,y+corner);c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
}
function ink(y,h,a,b){
 const f=pen.createLinearGradient(0,y,0,y+h);f.addColorStop(0,a);f.addColorStop(1,b);return f
}
function word(str,x,y,size,col=colors.paper,align='left',max=1300,style='sans'){
 const c=pen;
 c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;
 c.font=style==='serif'?size+'px Leaves,Georgia,serif':style==='title'?'bold '+size+'px Dawn,Georgia,serif':'600 '+size+'px system-ui,sans-serif';
 c.fillText(str,x,y,max);c.restore()
}
function prose(str,x,y,w,size,height,col=colors.paper,maxLines=2){
 const c=pen;let lines=[];
 for(;size>16;size--){
   c.font=size+'px Leaves,Georgia,serif';lines=[''];
   for(const bit of str.split(' ')){
     const i=lines.length-1,next=(lines[i]+' '+bit).trim();
     if(lines[i]&&c.measureText(next).width>w)lines.push(bit);else lines[i]=next
   }
   if(lines.length<=maxLines)break;
 }
 const gap=Math.min(size*1.29,height/lines.length);
 lines.forEach((txt,i)=>word(txt,x,y+gap*(i-(lines.length-1)/2),size,col,'left',w,'serif'));
}

const oakBanks=[];
function boughs(side){
 if(oakBanks[side])return oakBanks[side];
 const sheet=makeCanvas(696,916),c=sheet.getContext('2d');
 c.scale(2,2);
 c.translate(0,44);
 let count=side?701:9;
 const dice=()=>jitter(count++);
 const deep='#010719',edge='#0c1d35',haze='#07142b';
 const leaf=[0,0,4,-3,3,-6,6,-6,8,-10,6,-11,9,-15,8,-18,5,-16,3,-21,0,-24,-3,-23,-4,-17,-8,-18,-9,-16,-7,-11,-4,-10,-7,-7,-5,-4,-2,-4];
 function spray(x,y,a,z){
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
  for(let i=0;i<6;i++){
   c.save();c.rotate((i-2.7)*.76+dice()*.4);
   const b=.58+.55*dice();c.scale(b,b);c.translate(0,-2);
   poly(c,leaf,dice()>.28?deep:haze);
   if(dice()>.62)line(c,[0,0,0,-12],edge,.86);
   c.restore()
  }
  if(dice()>.55){
   line(c,[0,0,1,7,-1,10],deep,2);
   oval(c,-1,13,3.3,4.6,deep);
   oval(c,-1,10,4.2,2.2,edge)
  }
  c.restore()
 }
 function limb(pts,wide,tips){
  const lhs=[],rhs=[];
  for(let i=0;i<pts.length;i+=2){
   const x=pts[i]+side*(16*sin(pts[i+1]*.026)-9),y=pts[i+1]+side*24*sin(pts[i]*.026),j=Math.max(0,i-2),k=Math.min(pts.length-2,i+2);
   const a=atan2(pts[k+1]-pts[j+1],pts[k]-pts[j]);
   const w=wide*pow(1-i/(pts.length-1),1.2)*(.86+.25*dice())+.53;
   lhs.push(x-w*sin(a),y+w*cos(a));rhs.unshift(x+w*sin(a),y-w*cos(a));
  }
  poly(c,[...lhs,...rhs],deep,deep,1.1);
  if(wide>=6)line(c,rhs.slice(0,-2),edge,wide>13?1.8:1);
  for(let k=0;k<tips;k++){
   const i=pts.length-2*(k+1);
   spray(pts[i]+side*(16*sin(pts[i+1]*.026)-9),pts[i+1]+side*24*sin(pts[i]*.026),dice()*2,.54+dice()*.5)
  }
 }
 // Root flares, a hollow trunk, two gnarled forks and tapered twigs.
 poly(c,[-12,425,108,425,77,365,65,317,43,276,62,217,60,181,83,143,85,101,67,69,85,19,79,-44,-12,-44],deep);
 poly(c,[43,271,51,223,50,184,76,130,68,97,59,129,61,91,40,47,53,122,34,195,39,172,32,225],haze);
 line(c,[65,301,44,276,62,222,60,181,82,141],edge,3);
 limb([22,202,76,166,88,132,130,115,159,80,196,71,233,39,268,46,295,15],22,3);
 limb([103,122,149,119,170,100,194,105,211,88],7,2);
 limb([173,87,181,56,177,31,206,-8],9,2);
 limb([128,117,137,78,123,41,137,5,163,-18],13,3);
 limb([128,85,106,57,86,48,82,23],5,2);
 limb([61,205,97,182,132,184,149,170,170,176],6,2);
 limb([97,183,114,167,108,145,120,132],3,1);
 limb([207,57,241,62,266,75,281,69],3,1);
 limb([38,122,75,77,137,42,186,15,217,12,264,-20,306,-18],22,4);
 limb([20,330,66,331,81,301,104,277,126,282,138,260],9,2);
 limb([35,331,96,346,143,328,183,335,209,311],18,3);
 for(let i=0;i<50;i++){
   const x=dice()*292,y=47-x*.19-64*dice();
   spray(x,y,dice()*4,1+dice()*.68)
 }
 for(let i=0;i<19;i++)spray(dice()*78,65+dice()*245,dice()*4,1.2*dice()+.64);
 for(let i=0;i<19;i++)spray(dice()*175,343+dice()*39,dice()*3,1.7*dice()+.59);
 return oakBanks[side]=sheet
}

function chapterTitle(t) {
 const a=range(t,1.43,3.08), label=range(t,4.08,5.39);
 if(a<=0)return;
 const cx=W*.5, y=H*(small?.60:.58), sz=small?101:110, band=y+(small?150:143);
 g.save();g.globalAlpha=a;
 const shade=g.createLinearGradient(0,.29*H,0,H);
 shade.addColorStop(0,'#070f2800');shade.addColorStop(.28,'#07153075');
 shade.addColorStop(.58,'#071529da');shade.addColorStop(1,'#030c1cf3');
 rect(g,0,0,W,H,shade);
 if(panoramic()){const scale=betweenViews(1,.87);g.translate(cx,y);g.scale(scale,scale);g.translate(-cx,-y)}
 g.save();g.translate(0,14*(1-a));
 g.shadowColor='#010719';g.shadowBlur=16;g.shadowOffsetY=6;
 word('The Lit Path',cx,y,sz,ink(y-sz*.38,sz*.76,'#fffff4','#ffda87'),'center',W-65,'title');
 g.restore();
 // The skill comes into view between the title and the chapter name.
 g.save();g.globalAlpha=range(t,2.44,3.68);
 g.shadowColor='#02081b';g.shadowBlur=9;
 word('A journey in discipline',cx,y+(small?78:76),small?26:21,'#e6d9bdd1','center',W-96,'serif');
 g.restore();
 const ornament=range(t,2.98,3.83);
 g.globalAlpha=ornament;
 glow(g,cx,band,26,'#ffb737',.23);
 shine(g,cx,band,10,'#ffda85');
 const length=small?350:375;
 for(const side of [-1,1]){
   const x=cx+side*22, end=cx+side*length;
   const rule=g.createLinearGradient(x,0,end,0);
   rule.addColorStop(0,'#ffe4a9');rule.addColorStop(1,'#ffd57900');
   const tip=mix(x,end,ornament);
   const from=mix(x,cx+side*(small?278:238),range(t,3.72,4.48));
   line(g,[from,band,tip,band],rule,2)
 }
 g.globalAlpha=label;
 const fontSize=small?26:21;
 g.font='600 '+fontSize+'px system-ui,sans-serif';
 const tracking=small?4.2:3.8;
 const labelPart=(str,side)=>{
   const widths=[...str].map(ch=>g.measureText(ch).width);
   let left=cx+side*(small?27:26);
   if(side<0)left-=widths.reduce((p,n)=>p+n,0)+tracking*(str.length-1);
   g.shadowColor='#070b19';g.shadowBlur=7;
   for(let i=0;i<str.length;i++){
      word(str[i],left,band+1,fontSize,'#ffe2a6');
      left+=widths[i]+tracking
   }
 };
 labelPart('CHAPTER ONE',-1);
 labelPart('THE HOLLOW',1);
 g.restore()
}

// Articulated actors. Each cutout is a rigid joint cropped once from the game's atlas.
let cast;
function cut(name,points=null,paint=null){
 const [left,top,w,h]=frames[name], c=makeCanvas(w,h),p=c.getContext('2d');
 if(points){
   p.beginPath();
   for(let i=0;i<points.length;i+=2)p[i?'lineTo':'moveTo'](points[i],points[i+1]);
   p.closePath();p.clip()
 }
 p.drawImage(images.cast,left,top,w,h,0,0,w,h);
 if(paint)paint(p);
 return c
}
function prepareActors(){
 const wool=[0,163,144,159,208,146,199,181,210,198,234,280,0,280];
 const torso=[61,71,137,36,183,33,203,54,216,101,194,130,176,139,150,130,113,116,100,120,88,128,66,122];
 const paw=[0,0,83,0,104,49,82,82,0,90];
 const hood=[15,0,304,0,300,138,222,143,189,159,153,168,104,155,80,163,13,167];
 cast={
  hood:cut('calm',hood),body:cut('calm',wool),
  arm:cut('calm',[197,137,228,128,310,173,294,194,249,196,234,209,198,195,188,169]),
  boot:[cut('calm',[86,272,149,272,160,310,160,320,70,320]),cut('calm',[166,268,215,268,245,320,166,320])],
  lamp:cut('calm',[256,191,295,191,311,285,237,285,236,209,256,209]),
  vixen:cut('mother',[69,76,108,60,156,61,177,54,192,68,208,107,187,129,164,129,151,131,129,121,112,118,94,123,78,133,73,134,72,101,64,99]),
  brush:cut('mother',[0,0,106,0,106,72,95,77,86,84,82,93,77,119,0,133]),
  face:cut('mother',[168,0,272,0,272,117,216,128,197,143,172,145,168,131,174,112,166,100,178,85,191,76,168,58]),
  legs:[
    cut('mother',[100,113,120,119,112,148,132,176,88,176,91,144]),
    cut('mother',[185,123,206,116,222,176,187,176]),
    cut('mother',[82,102,106,110,94,130,79,147,85,176,46,176,56,142]),
    cut('mother',[159,113,183,126,178,146,187,176,146,176])
  ],
  kit:cut('cub'),kitBody:cut('cub',[0,0,135,0,145,102,153,132,137,160,0,160]),
  kitBrush:cut('cub',[130,0,212,0,212,160,144,160,138,128,132,117])
 }
}
function push(x=0,y=0,z=1,angle=0){
 g.save();g.translate(x,y);if(angle)g.rotate(angle);if(z!==1)g.scale(z,z);
}
function pop(){g.restore()}
function pivot(img,x,y,angle=0,dx=0,dy=0,s=1){
 push(x+dx,y+dy,s,angle);g.drawImage(img,-x,-y);pop()
}
function opacity(a,fn){if(a<=.001)return;g.save();g.globalAlpha*=clamp(a);fn();pop()}
function contact(x,y,w){
 oval(g,x,y,w,Math.max(w*.095,2),'#00051c59');
 oval(g,x,y,w*.72,Math.max(w*.07,1.6),'#04072187')
}
// The lamp stays attached to the wrist until its release, then becomes an independent prop.
function lamp(x,y,z,angle,fire,time){
 const flicker=fire*(.94+.06*sin(12*time));
 push(x,y,z,angle);
 glow(g,0,49,204,'#ef6209',.46*flicker);
 g.drawImage(cast.lamp,-271,-193);
 opacity(1-fire,()=>{
  rect(g,-15,36,30,29,'#3b2c44');rect(g,-13,37,26,26,'#1d253d');
  rect(g,-11,39,6,20,'#314361');rect(g,-11,39,2,12,'#8598ad');
  rect(g,8,38,2,23,'#553833');rect(g,-18,28,36,3,'#885136')
 });
 glow(g,0,50,70,'#ffb832',.78*flicker);
 glow(g,0,51,28,'#fff5a8',flicker);
 pop()
}
function rotatePoint(x,y,cx,cy,theta){
 return [cx+(x-cx)*cos(theta)-(y-cy)*sin(theta),cy+(x-cx)*sin(theta)+(y-cy)*cos(theta)]
}
function traveler({x,y,z,young=true,dir=1,pace=0,step=0,lean=0,dip=0,arm=0,head=0,light=0,carry=true,blink=false,t}){
 const stride=sin(step)*pace;
 const height=(young?35:46)-dip*32+abs(stride)*6+1.3*sin(t*3.8);
 const hand=rotatePoint(...rotatePoint(271,192,206,160,arm),163,274,lean);
 const lx=x+dir*(hand[0]-163)*z,ly=y+(hand[1]-274-height)*z;
 contact(x,y,92*z);
 glow(g,x,y-28*z,127*z,'#d1761f',light*.23);
 push(x,y,z);g.scale(dir,1);g.translate(-163,-319);
 for(let i=0;i<2;i++){
   const u=i?stride:-stride;
   pivot(cast.boot[i],i?189:125,282,0,0,-Math.max(0,u)*23)
 }
 g.translate(163,319-height);g.rotate(lean);g.translate(-163,-274);
 pivot(cast.arm,206,160,arm);
 g.drawImage(cast.body,0,0);
 push(172,151,young?1.125:1,head);
 g.translate(-172,-151);g.drawImage(cast.hood,0,0);
 if(blink)rect(g,217,81,11,22,'#3e111c');
 pop();pop();
 if(carry)lamp(lx,ly,z,pace*.13*sin(step+.5)+.018*sin(3*t),light,t);
 return [lx,ly]
}
function mother(x,y,z,dir,t,step=0,walk=0,bow=0,blink=false,relief=0,nestle=0){
 const bob=walk*2.4*abs(sin(step*2+.33))+1.1*sin(2.7*t);
 contact(x-dir*7*z,y,92*z);glow(g,x,y-63*z,110*z,'#7eb7ee',.15);
 push(x,y,z);g.scale(dir,1);g.translate(-138,-174);
 // Negative rotation swings a lifted paw toward the nose, even when mirrored.
 for(const i of [0,1]){
  let phase=step+i*PI+.53;
  pivot(cast.legs[i],i?195:108,121,-.27*walk*sin(phase),0,-walk*9*Math.max(0,cos(phase))-.2*bob)
 }
 pivot(cast.brush,86,96,.08*sin(t*2.6)+.115*walk*sin(step)+bow*.13+relief*(.14-.11*nestle)*sin(t*8.5),4,-bob);
 g.drawImage(cast.vixen,0,-bob);
 for(const i of [2,3]){
   let phase=step+(i-1)*PI+.53;
   pivot(cast.legs[i],i===3?171:90,116,-.28*walk*sin(phase),0,-walk*9*Math.max(0,cos(phase))-.25*bob)
 }
 // Lower her muzzle towards the fallen lamp, keeping a fixed neck joint.
 const turn=1.045*bow-.025*cos(t*2.15)+.03*walk*sin(step);
 // After the last step, the muzzle brushes the cub’s cheek from a fixed neck joint.
 push(179,79-bob,1,turn);g.translate(-179,-79);
 g.drawImage(cast.face,0,0);
 // The raised cheek, turned-up mouth and lower lid all move with her muzzle.
 if(relief>.02){
   const smile=range(relief,.02,.86);
   const jaw=4.8*smile*(1-nestle);
   poly(g,[225,75,235,77,247,81,256,84,250,84+jaw*.63,243,85+jaw,236,83+jaw,231,80+jaw*.72],'#fff6eb','#0b1032',3);
   if(nestle<.78)poly(g,[229,75,236,77,248,81,252,84,246,84+jaw*.5,237,82+jaw*.6,233,80+jaw*.38],'#482038');
   if(relief>.45&&nestle<.55)poly(g,[234,80,239,81,245,84,241,85,237,84],'#ed8a8a');
   poly(g,[216,70,229,68,231,72,246,77,259,82,253,84,245,82,233,77,225,74],'#fff8f2');
   if(relief>.23){
     poly(g,[230,48,242,49,248,53,251,65,247,70,236,67,227,61],'#85defc');
     poly(g,[225,63,235,59,246,62,250,68,244,66,231,66,222,72],'#f6f4ff');
     poly(g,[228,61,232,56,236,54,241,54,245,56,248,62,245,60,240,58,235,58,231,61],'#101735');
     poly(g,[220,62,227,62,225,65,233,64,227,68,218,69],'#e2e5ff')
   }
 }else if(blink){
  poly(g,[232,51,246,54,250,69,241,70,232,64],'#97e3fe');
  line(g,[234,60,240,64,246,63],'#132443',2.4)
 }
 pop();pop()
}
function cub(x,y,z,t,walk=0,step=0){
 contact(x,y,72*z);
 push(x,y,z);g.translate(-77,-157);
 const breathe=sin(t*3)*1.5+walk*abs(sin(step))*6;
 pivot(cast.kitBrush,141,110,.11*sin(t*2.5),-3,-breathe);
 g.drawImage(cast.kitBody,0,-breathe);
 if(t>25.73&&t<25.85){
   rect(g,38,47,16,24,'#eaf8ff');
   line(g,[39,59,46,61,52,58],'#202e55',3)
 }
 pop()
}

// One continuous camera system for landscapes, with screen-space atmosphere.
// Only the painted world shares the gameplay zoom. Captions stay in screen space.
let extraFloor=0,skyRoom=0,wing=0;
function sceneBounds(width,height,cx,cy,z){
 const map=width===724;
 // The cottage, bridge and den need enough height for the actors and captions.
 const span=map?W:Math.min(W,H*(width===980?1.78:1.86));
 const pad=map?sideRoom():0;
 z=Math.max(span/(width+pad*2),cinematicFactor()*Math.max(z,span/width,H/height));
 if(!map&&W>width*z){
   const left=(width-W/z)*.5,top=clamp(cy-H/(2*z),0,Math.max(0,height-H/z));
   return {left,top,z}
 }
 const left=clamp(cx-W/(2*z),-pad,Math.max(-pad,width+pad-W/z));
 const top=clamp(cy-H/(2*z),0,Math.max(0,height-H/z));
 return {left,top,z}
}
function useSceneView({left,top,z},height){
 skyRoom=Math.max(0,-top);
 wing=height===760?0:Math.max(0,-left);
 extraFloor=Math.max(0,H/z+top-height);
 push(-left*z,-top*z,z);
 return {left,top,z}
}
function sceneCamera(width,height,cx,cy,z,lift=0){
 const frame=sceneBounds(width,height,cx,cy,z);
 if(lift)frame.top=-Math.min(62,H*lift/frame.z);
 return useSceneView(frame,height)
}
// The three open-air shots used to stop at the edge of the paintings.
// Extend only their sky and high canopy. Cache one narrow strip per season.
const treetops=new Map();
function skyEdge(image,sy){
 if(treetops.has(image))return treetops.get(image);
 const w=1254,h=64,cap=makeCanvas(w,h+2),p=cap.getContext('2d');
 p.drawImage(image,0,sy,w,h,0,0,w,h);
 const src=p.getImageData(0,0,w,h).data,out=p.createImageData(w,h+2),dst=out.data;
 const pass=image===images.pass,cottage=image===images.cottage;
 for(let x=0;x<w;x++){
   // Use the neighboring patch of night sky above the moon and tree tips.
   const sky=pass?1:cottage?range(x,395,485)*(1-range(x,845,912)):1-range(abs(x-641),24,61);
   const variation=sin(x*.063)+.4*sin(x*.17)+.15*sin(x*.85);
   for(let y=0;y<h+2;y++){
     const dy=h-y,k=clamp(dy/h),fade=1-.86*range(k,0,1);
     const sy2=clamp(round(abs(dy)*(.89+.12*variation)),0,h-1);
     const sx=clamp(round(x+k*(variation*13-5)),0,w-1);
     const i=4*((dy<=0?-dy:sy2)*w+sx),j=4*(x+w*y);
     let patch=0,blend=0;
     if(sky>0){
       const center=pass?653:cottage?614:641;
       const px=center+round((pass||cottage?34:10)*sin(x*.044+dy*.013));
       patch=4*(w*(2+round(k*8))+px);
       blend=sky*range(dy,0,pass||cottage?7:13)
     }
     if(cottage&&x>875){
       patch=4*(sy2*w+1253-x);
       blend=range(x,875,916)*range(dy,1,12)
     }
     for(let c=0;c<3;c++){
       const color=mix(src[i+c],src[patch+c],blend);
       dst[j+c]=mix(c===0?2:c===1?6:19,color,fade)
     }
     dst[j+3]=255
   }
 }
 p.putImageData(out,0,0);treetops.set(image,cap);return cap
}
function skyWash(color){
 rect(g,-Math.ceil(wing),-64,1254+2*Math.ceil(wing),687+Math.ceil(extraFloor),color)
}
// A few plates already filled the height at the old zoom. Let just the lower
// foreground run farther under the vignette, below the path and the animals.
// Continue only the scenery at the edges of an extra-wide shot. Render
// characters, captions and controls once in the original coordinate space.
function scenePlate(image,sy=0,width=1254,height=623,sw=width,sh=height){
 if(wing>.01){
   for(const side of [-1,1]){
     const edge=side<0?0:width;
     // Only sample the outside trees or bark, never the lit window or moon.
     const spread=Math.max(1,wing/(width===980?68:92));
     g.save();g.translate(edge-side*.7,0);g.scale(-spread,1);g.translate(-edge,0);
     paintedPlate(image,sy,width,height,sw,sh);
     g.restore();
     const fade=g.createLinearGradient(edge,0,edge+side*wing,0);
     fade.addColorStop(0,'#02081900');fade.addColorStop(.46,'#0208199c');fade.addColorStop(1,'#020819ed');
     g.fillStyle=fade;g.fillRect(edge,-65,side*(wing+1),height+extraFloor+68)
   }
 }
 paintedPlate(image,sy,width,height,sw,sh)
}
function paintedPlate(image,sy,width,height,sw,sh){
 if(skyRoom>0)g.drawImage(skyEdge(image,sy),0,-64);
 if(extraFloor<.01){
   g.drawImage(image,0,sy,sw,sh,0,0,width,height);
   return
 }
 const band=height===552?98:118,cut=height-band;
 const ratio=sh/height;
 g.drawImage(image,0,sy,sw,(cut+1)*ratio,0,0,width,cut+1);
 g.drawImage(image,0,sy+cut*ratio,sw,band*ratio,0,cut,width,band+extraFloor+.5)
}
function shade(top,bottom,c='#030918'){
 const v=g.createLinearGradient(0,top*H,0,bottom*H);
 v.addColorStop(0,c+'00');v.addColorStop(1,c);
 g.fillStyle=v;g.fillRect(0,0,W,H)
}
const masks=new Map();
function vignette(amount=.6){
 const key=W+"x"+H;
 if(!masks.has(key)){
  const c=makeCanvas(W,H),ctx=c.getContext('2d');
  ctx.translate(W*.50,H*.47);ctx.scale(W,H);
  const r=ctx.createRadialGradient(0,0,.18,0,0,.71);
  for(const [v,a] of [[0,0],[.45,.14],[.8,.68],[1,1]])r.addColorStop(v,'rgba(0,4,19,'+a+')');
  // The optical center sits at 47% of the screen. Bleed the mask on every side.
  ctx.fillStyle=r;ctx.fillRect(-.51,-.48,1.02,1.02);masks.set(key,c)
 }
 opacity(amount,()=>g.drawImage(masks.get(key),0,0))
}
function oakFrame(t,p,opening=0,leftBank=null){
 for(const j of [0,1]){
   // The near bank of the bridge slides out to the left as the camera pans.
   if(!j&&leftBank!==null){
     const z=small?1.52:2.02;
     const inset=small?mix(.16,.218,leftBank):mix(.105,.184,leftBank);
     push(-W*inset,-H*.154,z,.008*sin(.6*t));
     g.scale(1,H*1.18/(458*z));
     g.drawImage(boughs(0),0,0,348,458);pop();
     continue
   }
   const z=(small?1.46:2)*p;
   const move=(small?151:185)+opening*(small?185:355);
   push(j?W+move:-move,-115+45*j+sin(t*.7)*3,1,.004*sin(t+j));
   g.scale((j?-1:1)*z,z);
   opacity(.91,()=>g.drawImage(boughs(j),0,0,348,458));pop()
 }
}
function haze(t,intensity){
 opacity(intensity,()=>{
   for(let i=0;i<5;i++){
    push(130+i*263+49*sin(i+1.2*t*.43),357+41*sin(i*17.3+t*.32));
    g.scale(1,.14);glow(g,0,0,289,'#71aaef',.21);pop()
   }
 })
}
function beams(t,k){
 opacity(k,()=>{
   g.save();g.globalCompositeOperation='screen';
   const grad=g.createLinearGradient(638,70,558,485);
   grad.addColorStop(0,'#ade9ff11');grad.addColorStop(.72,'#83d4ff18');grad.addColorStop(1,'#c1d5ff00');
   for(let j=0;j<6;j++){
    const x=457+j*50+12*sin(.31*t+j),y=602+j*8,b=6+25*jitter(588+j);
    poly(g,[y,96,y+6,96,x+b,487,x-b,487],grad)
   }
   pop()
 })
}
function dust(t,n=42,alpha=1){
 if(alpha<=0)return;
 opacity(alpha,()=>{
   for(let i=0;i<n;i++){
    const phase=45*jitter(i*31+37),u=t*.57+phase,z=.6+1.85*jitter(i+361);
    const x=W*jitter(i*121)-36*sin(u*.47)+13*cos(u*2);
    const y=H*(.10+.68*jitter(388+i*137))+(10+8*z)*cos(.67*u)+18*sin(u*.93);
    const strength=pow(.5+.5*sin(u*2.4),2);
    if(strength<.06)continue;
    const color=i%5===0?'#99eeff':'#ffce4f';
    glow(g,x,y,9*z,color,.29*strength);
    opacity(strength*.94,()=>rect(g,x,y,1.25*z,1.25*z,i%5===0?'#c6ffff':'#fff7a6'))
   }
 })
}
function weather(t,kind,k){
 const snow=kind===1;
 opacity(k,()=>{
  for(let i=0;i<(snow?174:43);i++){
   const z=.42+jitter(i+85),speed=(snow?146:208)*z;
   const phase=i*45.7+t*(1+.76*z);
   const x=(jitter(159+i)*W+W+t*speed*.46+(snow?13:54)*sin(phase))% (W+70)-35;
   const y=(t*speed+jitter(i)*2*H)%(H+50)-24;
   if(snow){rect(g,x,y,3*z,3*z,i%2?'#f3ffffde':'#ccf5ff91');continue}
   push(x,y,z,phase);
   const colors=kind===0?['#ed6c26','#ffaf38','#a83719']:['#f5e6db','#fca3ac','#c8fb7e'];
   const b=kind===0?1:.58;
   g.scale(.68+cos(phase)*.52,b);
   poly(g,[0,-9,4,-5,4,1,1,6,-3,5,-5,-2],colors[i%3]);
   line(g,[0,7,1,-5],'#ffde978a',1.12);
   pop()
  }
 })
}
// The text stays still through the fades and clears the traveler's hood.
function openingLine(parts,t,start,end,{hold,fade}){
 const a=cycle(t,start,hold,fade,end);
 opacity(a,()=>{
   const size=small?39:betweenViews(38,33),y=H*(small?.414:.448);
   g.shadowColor='#000';g.shadowBlur=10;g.shadowOffsetY=2;
   parts.forEach((s,i)=>word(s,W/2,y+(i-(parts.length-1)*.5)*55,size,'#fff7df','center',W-65,'serif'))
 })
}
function caption(parts,t,start,end){
 const opening=start<PRELUDE+30;
 const a=cycle(t,start,start+(opening ? .73 : .49),end-(opening ? .63 : .45),end);
 if(a<=0)return;
 opacity(a,()=>{
   const y=H*(small?.818:.844)+7*(1-a);
   g.shadowColor='#010313';g.shadowBlur=11;g.shadowOffsetY=2;
   const sz=small?33:betweenViews(32,28);
   const gy=y-(parts.length===1?45:small?52:61);
   const bar=g.createLinearGradient(W/2-110,gy,W/2+110,gy);
   bar.addColorStop(0,'#dca64f00');bar.addColorStop(.5,'#f9d27cda');bar.addColorStop(1,'#dca64f00');
   line(g,[W/2-106,gy,W/2-15,gy],bar,1.1);line(g,[W/2+15,gy,W/2+106,gy],bar,1.1);
   shine(g,W/2,gy,7,'#ffdf91');
   parts.forEach((s,i)=>word(s,W/2,y+(i-(parts.length-1)*.5)*44,sz,'#fff7df','center',W-56,'serif'))
 })
}

// The moon, the flagstones and the vanishing point stay fixed through the seasons.
// All new growth is sampled from the same two forest paintings as the prologue.
const phases=[],grove=[];
function memory(home=false,context=g){
 if(context===g)scenePlate(images.memory,home?630:1);
 else context.drawImage(images.memory,0,home?630:1,1254,623,0,0,1254,623)
}
// The clearing and the passing years share one painted sky. Its moon is full.
// Move a curved shadow across it, leaving the branches and the lit texture intact.
function forestMoon(){
 const w=92,x0=598,y0=3,r=29.6;
 const patch=makeCanvas(w,w),p=patch.getContext('2d');
 p.drawImage(images.memory,x0,y0+1,w,w,0,0,w,w);
 const original=p.getImageData(0,0,w,w).data;
 const shadow=p.createImageData(w,w),rgba=shadow.data,points=[];
 const rim=makeCanvas(w,w),ctx=rim.getContext('2d'),light=ctx.createImageData(w,w);
 const a=.50,c=cos(a),s=sin(a);
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const dx=x+x0+.5-644.1,dy=y+y0+.5-49.4,d=hypot(dx,dy),i=(y*w+x)*4;
   if(d>45)continue;
   // The side of the disc that catches the light faces down and right, as on the bridge.
   const u=dx*c+dy*s,v=dy*c-dx*s,h=sqrt(Math.max(0,r*r-v*v));
   const b=original[i+2],blue=b-original[i+1];
   const sky=range(b,153,226)+range(blue,20,75)*(1-range(b,153,226));
   const edge=sky*(1-range(d,31.2,44));
   const deep=range(dy,-39,40),air=range(u,-19,36);
   rgba[i]=6+10*deep+5*air;
   rgba[i+1]=24+31*deep+22*air;
   rgba[i+2]=61+53*deep+49*air;
   rgba[i+3]=255*edge;
   points.push({i,edge,u,h,d});
   light.data[i]=198;light.data[i+1]=229;light.data[i+2]=255;
   light.data[i+3]=255*sky*(1-range(d,r-1,r+.4))*range(u-.68*h,-.9,1.3)*range(h,3,15)
 }
 ctx.putImageData(light,0,0);
 // Cache the small patch of night sky that replaces the baked-in full moon.
 const nightSky=makeCanvas(w,w);
 nightSky.getContext('2d').putImageData(shadow,0,0);
 function cover(){g.drawImage(nightSky,x0,y0)}
 let last;
 function shade(full){
   if(full<1){
     if(last!==full){
       const k=mix(.68,-1,full);
       for(const {i,edge,u,h,d} of points){
         const dark=1-range(u-k*h,-.65,1.1);
         const spill=range(d,r-.3,r+2.3)*(1-range(u,5,29));
         rgba[i+3]=255*edge*Math.max(dark,spill*(1-full))*(1-range(full,.95,1))
       }
       p.putImageData(shadow,0,0); last=full
     }
     g.drawImage(patch,x0,y0)
   }
 }
 // The moon is behind the clearing. Its screen position changes much less
 // than the foreground. Keep the path, roots, branches and actors on one camera.
 // Only the lunar glow and crescent move behind this mask of the branches.
 const aperture=makeCanvas(152,316),mask=aperture.getContext('2d');
 mask.drawImage(images.memory,568,1,152,316,0,0,152,316);
 const trees=mask.getImageData(0,0,152,316),m=trees.data;
 for(let y=0;y<316;y++)for(let x=0;x<152;x++){
    const i=4*(y*152+x),blue=m[i+2]-m[i+1];
    const opening=range(blue,11,58)*range(m[i+2],70,148);
    const gap=1-range(hypot(x+568-644,y-49),31,47);
    m[i+3]=255*mix(.19+.81*opening,1,gap);
 }
 mask.putImageData(trees,0,0);
 const sky=makeCanvas(152,316),sh=sky.getContext('2d');
 function crescent(view){
   const y=49.4+view.top*.98,x=644.1-13*range(view.top,35,169);
   const z=(H/800)*mix(1.02,1.16,range(view.z,1.02,2.11))/view.z;
   sh.clearRect(0,0,152,316);
   sh.save();sh.translate(x-568,y);sh.scale(z,z);
   glow(sh,13,8,51,'#70adff',.32);
   sh.globalAlpha=.85;
   sh.drawImage(rim,x0-644.1,y0-49.4);
   sh.restore();sh.globalCompositeOperation='destination-in';
   sh.drawImage(aperture,0,0);
   sh.globalCompositeOperation='source-over';
   g.drawImage(sky,568,0)
 }
 return {shade,cover,crescent}
}
let moonPhase;
function seasonTextures(){
 moonPhase=forestMoon();
 images.cottage=cottageAtNight();
 for(const mode of ['autumn','winter','spring']){
   const c=makeCanvas(1254,623),p=c.getContext('2d');
   p.drawImage(images.memory,0,1,1254,623,0,0,1254,623);
   const data=p.getImageData(0,0,1254,623),pix=data.data;
   for(let i=0;i<pix.length;i+=4){
     const r=pix[i],g=pix[i+1],b=pix[i+2],light=.23*r+.55*g+.22*b;
     const leaf=clamp((g-r)/36);
     if(mode==='autumn'){
       pix[i]=mix(1.05*r+.23*b,1.95*light,leaf);pix[i+1]=mix(.95*g,.68*g+.2*r,leaf);pix[i+2]=mix(b*.96,b*.21,leaf)
     }else if(mode==='winter'){
       const snow=clamp((light-80)/36+leaf*.3);
       pix[i]=mix(light*.74,light*.56+151,snow);
       pix[i+1]=mix(light*1.09,light*.47+170,snow);
       pix[i+2]=mix(light*1.28+22,light*.34+202,snow)
     }else{
       // Keep the cool blue of the mountains and bark beneath the spring leaves.
       pix[i]=r*.89+.26*light;pix[i+1]=g*1.18+.10*light;pix[i+2]=b*(1-.29*leaf)+.08*light
     }
   }
   p.putImageData(data,0,0);phases.push(c)
 }
 // Prepare these once during loading, never on the first frame of a cut.
 skyEdge(images.pass,629);skyEdge(images.cottage,0);skyEdge(images.memory,1);
 for(const phase of phases)skyEdge(phase,0);
 matureOaks();
 // Leaf groups grow from the existing branches, catching the moon on their outer tips.
 canopy(405,0,205,93,356,46,1.12,20.26);
 canopy(732,0,189,105,879,81,.96,20.63);
 canopy(256,0,114,79,475,112,.87,20.98);
 // Unfurl the ferns along the banks in small groups, leaving the center trail clear.
 tuft('pass',219,240,153,115,371,402,1.05,20.10);
 tuft('memory',1063,477,189,146,832,409,.93,20.23);
 tuft('memory',0,470,240,153,492,426,.72,20.62);
 tuft('pass',384,339,116,81,728,415,.95,20.97);
 tuft('memory',357,524,156,97,411,431,.80,21.39);
 tuft('memory',772,539,131,84,792,429,.89,21.56);
 tuft('pass',45,475,219,147,224,609,1.08,20.41);
 tuft('pass',980,486,198,136,988,610,1.19,20.34);
 tuft('memory',0,472,236,151,365,627,.97,21.02);
 tuft('memory',1054,478,199,145,867,625,.93,21.31)
}
function matureOaks(){
 // Keep the full irregular edges of the oak trunks and the dark foliage behind them.
 // Feather only the interior of the clearing, away from the roots and upper boughs.
 for(const side of [0,1]){
   const w=610,h=447,c=makeCanvas(w,h),ctx=c.getContext('2d');
   const sx=side?644:0;
   ctx.drawImage(images.pass,sx,0,w,h,0,0,w,h);
   const data=ctx.getImageData(0,0,w,h),buf=data.data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const i=(y*w+x)*4,d=side?w-x:x;
     const into=1-range(d,296+68*range(y,215,410),472+56*range(y,215,410));
     const k=into*(1-range(y,391,439))*range(d,0,63);
     buf[i+3]=255*k;
     buf[i+1]*=1.13;buf[i+2]*=.98
   }
   ctx.putImageData(data,0,0);
   grove.push({c,side,tree:true,start:side?19.81:19.74})
 }
}
function tuft(sheet,sx,sy,w,h,x,y,scale,start){
 const c=makeCanvas(w,h),ctx=c.getContext('2d');
 ctx.drawImage(images[sheet],sx,sy,w,h,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h),buf=data.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=(j*w+i)*4,dx=i/w,v=j/h;
   const edge=range(dx,0,.15)*(1-range(dx,.82,1))*range(v,0,.20)*(1-range(v,.82,1));
   const leaf=range(buf[k+1]-buf[k],8,49)*range(buf[k+1],26,76);
   const base=.91*range(v,.42,.78);
   buf[k+3]=255*edge*Math.max(leaf,base);
   buf[k+1]*=1.08
 }
 ctx.putImageData(data,0,0);grove.push({c,x,y,scale,start})
}
function canopy(sx,sy,w,h,x,y,scale,start){
 const c=makeCanvas(w,h),ctx=c.getContext('2d');
 ctx.drawImage(images.memory,sx,sy,w,h,0,0,w,h);
 const data=ctx.getImageData(0,0,w,h),buf=data.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const n=(j*w+i)*4,green=buf[n+1],blue=buf[n+2];
   const edge=range(i,0,24)*(1-range(i,w-19,w))*range(j,0,12)*(1-range(j,h-17,h));
   buf[n+3]=255*edge*range(green-blue*.59,5,38)*range(green-buf[n],-28,-5);
   buf[n]*=.84;buf[n+1]*=.92;
 }
 ctx.putImageData(data,0,0);grove.push({c,x,y,scale,start,crown:true})
}
function wildGrowth(t){
 for(const layer of grove){
   const {c,side,x,y,scale,start,tree}=layer;
   if(t<=start)continue;
   if(tree){
     // Both roots stay planted. The winter light softens the change in silhouette.
     const left=side?1254-c.width-109:112;
     opacity(range(t,start,start+1.32),()=>g.drawImage(c,left,-3-skyRoom,c.width,c.height+skyRoom));
   }else if(layer.crown){
     const growth=range(t,start,start+1.49);
     const z=scale*(.72+.28*growth);
     opacity(.94*range(t,start,start+.97),()=>g.drawImage(c,x-z*c.width*.5,y,c.width*z,c.height*z*(.50+.5*growth)));
   }else{
     const h=range(t,start,start+1.41),z=scale*(.68+.32*h);
     const rise=c.height*scale*(.33+.67*h);
     opacity(range(t,start,start+.72),()=>g.drawImage(c,x-z*c.width/2,y-rise,c.width*z,rise))
   }
 }
}

// Use the same patch of woods for the traveler and the cub, but the second time the light is gone.
function thicket(t,x,y,k,amount=1){
 scenePlate(images.pass,1);
 haze(t,.37);
 // A small pool of amber light moves with the lantern. The far treeline stays in shadow.
 const d=g.createRadialGradient(x,y,18,x,y,313);
 d.addColorStop(0,'rgba(0,3,13,'+(.76-.59*k)+')');
 d.addColorStop(.25,'rgba(0,3,13,'+(.76-.38*k)+')');
 d.addColorStop(.72,'rgba(0,3,13,.76)');
 d.addColorStop(1,'rgba(0,3,13,.79)');
 opacity(amount,()=>rect(g,-Math.ceil(wing),0,1254+2*Math.ceil(wing),623+Math.ceil(extraFloor),d));
 if(k>0){
   glow(g,x,y,150,'#fc8429',.31*k);
   push(x,477,1);g.scale(1,.17);
   glow(g,0,0,133,'#ff9926',.48*k);
   pop()
 }
}
// A foreground trunk passes close to the lens at each cut through the trees.
function passingTree(phase,wide=1){
 if(phase<=0||phase>=1)return;
 const scale=(small?.85:1)*wide;
 const center=mix(W+380*scale,-380*scale,phase);
 const wash=g.createLinearGradient(center-354*scale,0,center+354*scale,0);
 wash.addColorStop(0,'#00040f00');wash.addColorStop(.43,'#010512cb');
 wash.addColorStop(.54,'#010512cb');wash.addColorStop(1,'#00040f00');
 rect(g,center-355*scale,0,710*scale,H,wash);
 push(center,0,scale);g.scale(1,H/800/scale);
 poly(g,[-285,-2,-112,99,-87,221,-103,363,-91,521,-107,713,-204,803,250,803,103,695,78,570,114,331,115,181,142,135,346,71,173,92,242,-5],'#010510');
 poly(g,[-112,35,-101,120,-63,196,-87,353,-75,437,-69,357,-48,179,-86,133,-99,56],'#030919');
 poly(g,[114,108,80,183,84,258,54,439,77,424,106,288,97,186],'#050b18');
 poly(g,[-80,777,-45,644,-65,544,-54,471,-55,408,-74,503,-68,575,-81,633,-95,699],'#040918');
 g.drawImage(boughs(1),-259,-151,302,378);pop()
}
function alone(t,walkSeconds){
 // Anchor the first stride to the reveal so the whole traveler is in frame.
 // The camera and the cut still follow the narration clock.
 const strideTime=walkSeconds-1.3;
 const x=188+72*strideTime+16*sin(.62*strideTime),y=472+2.3*sin(x*.018);
 const zoom=mix(small?1.78:1.51,small?2.06:1.89,range(t,0,7.1));
 const cx=x+(small?65:139),cy=mix(324,368,range(t,1.7,7.3));
 sceneCamera(1254,623,cx,cy,zoom);
 const light=.79+.041*sin(11*t)+.031*sin(7*t);
 thicket(t,x+40,y-28,light);
 traveler({x,y,z:.368,step:(x-180)*.113,pace:1,head:-.08*cycle(t,2.85,3.64,4.31,5.07)+.07*sin(1.38*t),light,t});
 opacity(.26,()=>rect(g,-Math.ceil(wing),0,1254+2*Math.ceil(wing),623+Math.ceil(extraFloor),'#000619'));
 glow(g,x+39,y-26,55,'#ffbd43',.52);
 pop();
 dust(t,29,.28);oakFrame(t,1.13,range(t,-.72,6.32)*.57);trim(t,1.16);
 passingTree(clamp((t-5.36)/2.38),1.48);
 dark(range(t,6.06,6.55))
}
function bridge(s){
 const elapsed=s/6.72,walk=elapsed*714;
 const hx=162+walk,fx=hx+128+5*sin(s*2.07);
 const z=small?1.72:1.286+.147*(1-sin(PI*elapsed));
 const cx=small?hx+82:mix(470,774,elapsed);
 // Leave breathing room above the crescent through the crossing.
 sceneCamera(1254,623,cx,0,z,small?.051:.071);
 scenePlate(images.pass,629);
 // The landscape already contains a slender crescent. Preserve its rim
 // while dropping the exposure of the mountains, stone and water.
 const nightfall=g.createRadialGradient(865,43,26,865,43,205);
 nightfall.addColorStop(0,'rgba(0,4,17,.04)');
 nightfall.addColorStop(.19,'rgba(0,4,17,.38)');
 nightfall.addColorStop(.58,'rgba(0,4,17,.57)');
 nightfall.addColorStop(1,'rgba(0,4,17,.64)');
 skyWash(nightfall);
 for(let i=0;i<63;i++){
   const a=.13+.26*sin(i*2.6+2.17*s);
   if(a>0)opacity(a,()=>shine(g,237+804*jitter(81+i),4+65*jitter(955+i),1.4+jitter(i)*1.73,'#c5deff'))
 }
 for(let i=0;i<123;i++){
   const y=406+217*jitter(i+102);
   const x=629+(jitter(123+i)-.5)*(323+(y-409)*1.9)+sin(2*s+i*.42)*7;
   const glint=.125+.12*sin(3.5*s+i);
   opacity(glint,()=>line(g,[x-3,y,x+3+7*jitter(8*i),y],'#8fd7ff',1.2));
 }
 const rise=x=>274+58*(1-cos((x-622)*PI/616))*.5;
 const hy=rise(hx)+.6,fy=rise(fx);
 // A small, moving pool of light on the stones beneath the lantern.
 const fire=.94+.06*sin(12*s);
 push(hx+34,hy-2);g.scale(1,.23);
 glow(g,0,0,99,'#ff9c40',.57*fire);pop();
 glow(g,hx+34,hy-17,84,'#ff8424',.24*fire);
 glow(g,fx,fy-29,86,'#71bdfe',.095);
 mother(fx,fy,.474,1,s,(fx-120)*.093,1,0);
 traveler({x:hx,y:hy,z:.303,step:walk*.105,pace:1,t:s,head:-.055,light:1});
 opacity(.15,()=>skyWash('#020a23'));
 glow(g,hx+33,hy-20,35,'#ffab40',.32*fire);
 pop();
 oakFrame(s,.923,.46+.49*sin(PI*elapsed),elapsed);vignette(.69);shade(.69,1.09);
 dust(s,28,.29);
 dark(1-range(s,0,.87)+range(s,6.05,6.72))
}
const wanders=curve([[-1,147],[0,238],[1.92,431],[2.59,462],[3.18,462],[4.17,556],[5.9,761],[6.9,859]]);
function woodland(s){
 const x=wanders(s)[0],y=471+sin(x*.024)*3;
 const z=small?1.89+range(s,0,4.7)*.57:1.56+range(s,0,5.45)*.78;
 const v=1-cycle(s,1.84,2.58,3.16,3.86);
 const look=cycle(s,1.85,2.58,3.29,3.83);
 sceneCamera(1254,623,x+(small?67:119)-27*look,mix(340,389,range(s,.55,5.22)),z);
 thicket(s,x,y,0,.906);
 glow(g,x,y-29,92,'#81cdff',.10+.035*cos(3.4*s));
 littleFox(x,y,.431,1,s,x*.119,v,.24*look-.07,s>2.14&&s<2.26);
 opacity(.245,()=>rect(g,-Math.ceil(wing),0,1255+2*Math.ceil(wing),624+Math.ceil(extraFloor),'#020f30'));
 // The fly darts up into the canopy. The cub stops and looks for it.
 const vanish=range(s,1.51,2.52);
 opacity(1-range(s,2.08,2.44),()=>fly(x+72+sin(s*6)*13+78*vanish,408+sin(s*9)*8-135*vanish,s,.94));
 glow(g,964,347,204,'#fca648',.14*range(s,3.8,5.78));
 pop();
 dust(s,29,.27);oakFrame(s,1.11,.22+.43*range(s,0,5.8));trim(s,1.12);
 passingTree(clamp((s-4.83)/1.94),1.18);
 dark(1-range(s,0,.69)+range(s,5.36,5.8))
}
// Follow the bends and the individual treads on the real Chapter One map.
const toOak=curve([[-.68,326,321],[0,379,346],[.52,424,343],[1.2,478,321],[1.72,507,298],[2.2,506,273],[2.77,518,249],[3.23,539,236],[3.71,539,236],[4.4,538,239]]);
function oakWalk(s){
 const [x,y]=toOak(s);
 const travel=range(s,-.53,3.72),tuck=range(s,3.52,4.29);
 const close=range(s,3.05,6.65);
 const z=mix(small?3.55:2.96,small?4.4:4.13,range(s,.2,5))+close*(small?3.35:4.53);
 const cx=mix(x+52,538,travel)-1.5*close,cy=mix(y-50,211,travel)+9*close;
 hollowMap(sceneBounds(724,760,cx,cy,z),s+50.5,mix(.76,.41,travel));
 glow(g,567,202,89,'#ffb22c',.08+.09*travel);
 const walk=1-cycle(s,2.74,3.24,3.7,4.31)-range(s,3.94,4.41);
 const phase=(x-325)*.41+(346-y)*.48;
 const direction=s<3.61?1:-1;
 if(direction===1)littleFox(x,y,mix(.261,.239,travel),direction,s,phase,clamp(walk),.19*(1-tuck));
 else anxiousFox(x,y,.239,s-3.61);
 opacity(.26*(1-travel),()=>rect(g,0,0,724,760,'#03142f'));
 pop();
 dust(s,36,.27+.34*travel);trim(s);
 passingTree(clamp(.5+s/1.94),1.18);
 dark(1-range(s,0,.49)+range(s,7.48,8.3))
}

// The extra poses share the face, ears and brush of the trail sprites.
function nestActors(){
 cast.restHead=cut('mother',[170,0,272,0,272,96,229,109,221,118,197,114,177,108,169,88,183,73,167,59],p=>{
   poly(p,[229,48,244,50,251,59,251,73,240,70,236,64,230,65],'#81ddfc');
   poly(p,[223,42,232,42,243,49,235,48],'#e5faff');
   line(p,[233,58,236,62,240,63,245,62,247,60],'#14203b',3);
   line(p,[232,56,234,61,236,62],'#1f2b48',1.7)
 });
 // Paint the curved haunches and the curled tail on a pixel grid at the sprite's native scale.
 const body=makeCanvas(144,75),p=body.getContext('2d');
 const fur=(points,color,edge)=>poly(p,points,color,edge,1.9);
 const edge='#090e28';
 fur([6,52,5,41,9,31,16,25,16,22,23,18,30,16,27,15,38,11,49,10,48,7,56,9,65,9,72,11,83,14,95,20,107,27,121,39,123,59,106,63,58,65,17,64],'#69cbf9',edge);
 fur([6,49,11,34,18,28,15,35,25,28,34,26,49,27,59,31,65,34,63,27,70,30,78,37,80,46,91,48,100,62,36,63,15,57],'#62a6ef');
 fur([15,26,24,19,35,17,34,15,42,12,55,11,67,11,65,12,52,13,44,16,48,16,31,21,25,24,23,23],'#a5f5fb');
 fur([20,20,31,17,28,19,40,14,35,17,30,19,22,21,16,26],'#fff4c6');
 fur([73,32,84,21,92,21,100,27,115,31,120,53,101,59,80,53,71,47,77,45,69,40,75,40,67,35],'#d6e8ff');
 fur([72,34,86,26,85,30,95,26,99,30,89,47,77,46,85,42,73,40,77,38],'#fdf6f2');
 fur([97,50,130,54,135,56,136,60,132,63,99,63],'#889fdf',edge);
 fur([115,54,131,55,134,58,124,58,127,60,112,60],'#e4e8ff');
 const tail=makeCanvas(144,75),q=tail.getContext('2d');
 function plume(pts,col,out){poly(q,pts,col,out,1.8)}
 plume([9,30,4,34,1,40,1,48,4,55,11,61,21,66,34,69,49,71,70,71,81,69,98,68,112,66,122,64,132,59,125,55,111,54,112,51,103,52,89,49,78,51,66,47,45,45,46,43,29,42,18,38,13,33],'#668ce3',edge);
 plume([7,35,5,44,10,52,17,57,35,61,48,61,46,63,66,64,93,61,104,56,75,53,63,48,46,45,27,43,17,39,12,34,8,32],'#80cfff');
 plume([11,34,17,38,19,38,25,42,46,44,55,48,68,51,60,52,62,55,45,52,36,53,24,49,28,52,15,46,11,40],'#91edff');
 plume([61,47,77,50,87,49,104,53,109,52,108,54,124,56,131,59,118,64,104,65,80,68,69,69,76,65,61,65,69,62,54,56,66,58,58,53,67,54],'#c4d4ff');
 plume([62,47,80,51,89,50,101,53,97,54,112,56,121,56,130,59,116,62,83,62,91,59,76,59,67,56,76,55],'#fff7f4');
 plume([6,38,9,32,12,34,16,38,12,36,10,35,8,41,9,45,6,42],'#fff2ca');
 cast.rest=body;cast.wrap=tail;
 const head=[0,0,108,0,107,58,114,75,105,85,91,92,81,100,60,104,39,103,0,93];
 cast.kitHead=cut('cub',head);
 cast.kitBlink=cut('cub',head,kitLids);
 cast.kitTrunk=cut('cub',[43,99,77,88,98,81,121,83,141,94,143,126,132,134,114,133,103,128,89,130,84,124,80,117,74,122,68,129,59,126,56,131,42,117,30,116,37,103]);
 cast.kitFeet=[
  cut('cub',[48,117,63,121,61,135,54,158,35,158,37,140,47,135]),
  cut('cub',[98,123,128,123,124,135,103,136]),
  cut('cub',[67,115,89,118,84,136,78,155,53,155,56,141,63,139]),
  cut('cub',[112,119,135,120,140,139,137,156,99,156,95,143,113,140])
 ];
}
function sleepingFox(x,y,z,t){
 const breath=1.65*sin(2.07*t-.5)+.35*sin(4.14*t);
 contact(x,y-2,131*z);
 push(x-139*z,y-145*z,z);
 g.imageSmoothingEnabled=false;
 g.drawImage(cast.rest,0,-breath,288,150);
 // The muzzle is resting on the white end of the tail. Only the shoulders and head rise.
 push(203,78-.73*breath,1.05,.255+.012*sin(2*t));g.drawImage(cast.restHead,-219,-67);pop();
 g.drawImage(cast.wrap,0,0,288,150);
 pop()
}
function littleFox(x,y,z,dir,t,phase=0,walk=0,look=0,blink=false,low=0){
 const bob=sin(3.54*t)*1.75+walk*(abs(sin(phase))-.28)*6,hip=low*17-bob;
 contact(x,y,70*z);
 push(x,y,z);g.scale(-dir,1);g.translate(-83,-153);
 const leg=(i,anchor)=>{
   const step=phase+PI*(i===1||i===2?1:0)+.45*i;
   const stride=walk*sin(step);
   const up=walk*Math.max(0,cos(step));
   pivot(cast.kitFeet[i],anchor,122,.48*stride,0,-10*up+low*1.4)
 };
 leg(0,51);leg(1,114);
 pivot(cast.kitBrush,141,110,low*.27+.09*sin(t*2.73)+walk*.095*cos(phase),-5,hip);
 g.drawImage(cast.kitTrunk,0,hip);
 leg(2,76);leg(3,124);
 push(75,90+hip,1,look+.014*sin(t*2.8)+walk*.026*cos(phase));g.drawImage(blink?cast.kitBlink:cast.kitHead,-75,-90);
 if(blink)kitDetail(expression.blink,-75,-90);
 pop();pop()
}
const away=curve([[0,494,424],[1.75,494,424],[2.35,504,422],[3.65,624,414],[4.32,662,407],[4.8,662,407],[5.4,715,392],[6.58,836,356],[7.6,882,325]]);
function nursery(s){
 const [x,y]=away(s);
 const drift=range(s,1.35,7.34);
 const focus=small?mix(429,848,drift):mix(467,742,drift);
 const z=small?mix(2.65,2.10,drift):mix(1.91,1.65,drift);
 sceneCamera(980,552,focus,mix(329,258,drift),z);
 push(980,0);g.scale(-1,1);scenePlate(images.den,0,980,552,images.den.width,images.den.height);pop();
 glow(g,138,241,104,'#ff8c13',.27+.076*sin(s*4.7)+.044*sin(s*13.5));
 glow(g,867,197,88,'#b4f7ff',.21+.04*sin(4*s));
 opacity(.29,()=>rect(g,-Math.ceil(wing),0,981+2*Math.ceil(wing),553+Math.ceil(extraFloor),'#090619'));
 sleepingFox(362,419,1.02,s);
 sleepMarks(436,277,s,1.02);
 const sneak=cycle(s,2.04,2.57,4,4.32)+cycle(s,4.8,5.22,7.35,7.9);
 const lookBack=s>=4.24&&s<4.89;
 const turn=s<2||lookBack?-1:1;
 const asleep=s<.96||s>1.12&&s<1.28||s>4.57&&s<4.68;
 littleFox(x,y,mix(.469,.214,range(s,2.35,7.55)),turn,s,(x-494)*.102,sneak,
    -.14*(1-range(s,.86,1.61))+.13*range(s,1,1.66)+.13*cycle(s,4.16,4.45,4.65,5.25),asleep,1-range(s,.87,1.65));
 opacity(.14+.22*range(s,4.7,7.45),()=>rect(g,-Math.ceil(wing),0,980+2*Math.ceil(wing),552+Math.ceil(extraFloor),'#09051c'));
 lureFly(s);
 glow(g,348,394,186,'#ffad48',.125+.028*sin(7*s));
 pop();
 dust(s,32,.51);vignette(.74);shade(.64,1.026);
 dark(1-range(s,0,.86)+range(s,6.96,7.5))
}

// The expressions use the same two-pixel steps as the cub's cheek tufts.
// Cache the color blocks once, then let the head joint carry them with the fur.
function kitFeatures(){
 const colors={
   f:'#faf1e3',p:'#edf0fe',b:'#dce4f9',l:'#c5ceed',s:'#abb8df',
   u:'#788dc1',d:'#415488',n:'#192a5d',i:'#0a1237',k:'#070d2e',
   a:'#143e8a',c:'#137acf',t:'#64ccfa',o:'#b6eeff',h:'#fffefb',
   r:'#40203c',m:'#75334f',g:'#ce7183',j:'#f09795'
 };
 function tile(x,y,rows){
   const page=makeCanvas(2*Math.max(...rows.map(r=>r.length)),2*rows.length);
   const pen=page.getContext('2d');
   rows.forEach((row,v)=>[...row].forEach((c,u)=>{
     if(c!=='.')rect(pen,2*u,2*v,2,2,colors[c]);
   }));
   return {page,x,y}
 }
 // The inner corner sits higher as the ears fall. The blue shadow is part
 // of the lid, leaving the light on the forehead uninterrupted.
 const worried=tile(30,42,[
  '..ppsllp......',
  '.pludddslb....',
  '..udnnnnduslb.',
  '..dikkkkiindsl',
  '..nikhhhkiinsb',
  '..nikhhhkiins.',
  '..sikohhiiins.',
  '..sikiiiiikns.',
  '..sikiiiinkns.',
  '..sinaaaaoins.',
  '..bnacccccndb.',
  '..bdittttcnub.',
  '...lniiiindb..',
  '....lsuussb...'
 ]);
 const tear=tile(34,64,[
  '......ohc.',
  '.othottoa.',
  '..ottttc..',
  '..po......'
 ]);
 const blink=tile(30,46,[
  '...pppppp...',
  '..pppppppbb.',
  '..pppppbbbb.',
  '..pppbbbbbbb',
  '.bpbbbbbbbbb',
  '.blbbbbbbbbb',
  '.bsdlbbbbbbl',
  '.blnnssssudl',
  '..bldiiiiidb',
  '..pbbsdddsbb',
  '...ppppppbbb',
  '...pppppppbb',
  '...bbbbbbbb.'
 ]);
 const joy=tile(30,46,[
  '...pppppp...',
  '..pppppppbb.',
  '..pppppbbbb.',
  '..pppbllbbbb',
  '..pbluddusbb',
  '.bbudiiiinds',
  '.bsdiiuudind',
  '.bsinlbbbsdn',
  '.blubppppbls',
  '..bbppppppbb',
  '...ppppppbbb',
  '...pppppppbb',
  '...bbbbbbbb.'
 ]);
 // Each open mouth includes its own chin, dark underside and warm reflected light.
 const jaw=[
   null,
   tile(10,82,[
    '...ffffffff...',
    '.ssuuuuusss...',
    '.dnnnndduss...',
    '..sllbllls....',
    '...duusss.....'
   ]),
   tile(10,82,[
    '...ffffffff...',
    '.diiiiiinnus..',
    '.dnrrrmrnds...',
    '.udmggmudls...',
    '..sllbllls....',
    '..kndduss.....',
    '....kkknn.....'
   ]),
   tile(10,82,[
    '...ffffffff...',
    '.diiiiiiiinus.',
    '.nirrrrrrnds..',
    '.nrrmmmmndls..',
    '.dmggggjuls...',
    '..slllllls....',
    '..ndduussuu...',
    '...kkkknnnn...'
   ]),
   tile(10,82,[
    '...ffffffff...',
    '.diiiiiiiiindl',
    '.nirrrrrrndss.',
    '.irrrrrrnduss.',
    '.irmmmgmudlss.',
    '.nmggggjullss.',
    '..dllbbllllss.',
    '..ndslllsssss.',
    '...kknddduuuu.',
    '.....kkkkkkk..'
   ])
 ];
 const smile=tile(10,78,[
   '............fs..',
   '..........fsunl.',
   '.....ffffsundl..',
   '..suuuudniind...',
   '..dnnirrrrnds...',
   '...nrrmmgmns....',
   '...dumgjjus.....',
   '....dllllsssu...',
   '.....knnndduu...'
 ]);
 return {worried,blink,tear,joy,jaw,smile}
}
const expression=kitFeatures();
function kitDetail(tile,dx=0,dy=0){
 if(tile)g.drawImage(tile.page,tile.x+dx,tile.y+dy);
}
// Clear the old iris on the expression heads, including the antialiased
// rim. A moving eye must never uncover a second eye underneath.
function kitLids(p){
 rect(p,34,46,21,25,'#dee4f8');
 rect(p,35,46,19,6,'#e6ebfa');
 rect(p,35,46,8,3,'#f1eff4');
 rect(p,36,69,17,3,'#dee4f8')
}
// A stepped ridge of fur joins the independently pivoted ears.
function oakCrown(){
 const page=makeCanvas(100,62),p=page.getContext('2d');
 // Outline, highlight, unlit coat, outer contour.
 const bands=[[44,44,44,68],[36,46,64,76],[31,39,70,82],[26,33,83,86],
   [22,28,90,91],[19,24,94,95],[17,21,93,96]];
 bands.forEach(([edge,left,end,right],i)=>{
   const y=26+i*4;
   rect(p,edge,y,right-edge,6,'#090f31');
   if(end>left)rect(p,left,y,end-left,6,'#dce4f9');
   const tip=[0,61,57,51,44,36,29][i];
   if(tip>left){
     rect(p,left,y,tip-left,4,'#fff9ef');
     rect(p,tip,y,6,4,'#f4f1f4')
   }
 });
 // A few tufts soften the transition under the ear as it lifts.
 rect(p,67,37,10,5,'#c8d2ef');
 rect(p,71,42,13,5,'#c1ccec');
 rect(p,75,47,16,6,'#bbc6eb');
 rect(p,79,52,14,5,'#acb9e2');
 rect(p,75,55,10,5,'#b9c6ec');
 rect(p,71,58,8,4,'#c4cfed');
 return page
}
// A single silent call from the oak. All other cub poses use the original walk cycle.
let oakKit;
function oakParts(){
 // The ears are pinned to the skull independently, so they can flick before
 // they fold. Use the same cheek, ear markings and coat pixels as the den.
 return {
  crown:oakCrown(),
  face:cut('cub',[0,53,17,49,24,44,31,40,41,34,56,34,77,39,94,50,98,55,108,56,114,75,105,85,91,92,81,100,60,104,39,103,0,93],kitLids),
  far:cut('cub',[14,1,44,1,54,29,43,33,25,45,16,50]),
  near:cut('cub',[61,33,63,25,94,0,111,0,106,35,94,55,84,45,76,40,64,39])
 }
}
function oakFace(e,parts){
 const {fold,call,alarm,shut,twitch}=e;
 // Tuck the farther ear down and back as he flinches.
 pivot(parts.far,37,38,.84*fold+.21*twitch,2*fold,5*fold+1.5);
 g.drawImage(parts.face,0,0);
 g.drawImage(parts.crown,0,0);
 pivot(parts.near,74,39,1.23*fold+.14*twitch-.08*alarm,-3*fold,5*fold);
 const lift=Math.round(-2*alarm+e.sink);
 if(shut>.47)kitDetail(expression.blink);
 else{
   kitDetail(expression.worried,lift,lift);
   if(e.sink>0)opacity(e.sink,()=>kitDetail(expression.tear,lift,lift));
 }
 kitDetail(expression.jaw[Math.round(call*4)]);
}
function reaction(t){
 const alarm=cycle(t,.04,.38,1.03,1.46);
 const cry=cycle(t,1.06,1.48,1.89,2.4);
 const call=cycle(t,1.23,1.51,1.83,2.21)*(.93+.07*sin(24*t));
 const sink=range(t,2.06,2.87);
 const fold=.37*range(t,.54,1.16)+.47*range(t,1.96,2.67)+.13*cry;
 const twitch=-.62*cycle(t,.53,.62,.7,.84)+.46*cycle(t,.83,.91,.97,1.12);
 const shut=cycle(t,.27,.34,.38,.44)+cycle(t,1.27,1.49,2,2.24)+cycle(t,3.27,3.41,3.47,3.61);
 const tremor=sin(32*t)*cycle(t,2.55,2.7,2.97,3.24)+.55*sin(27*t)*cycle(t,3.54,3.65,3.76,3.98);
 const breath=sin(t*5.75)*.86;
 const look=.145*(1-range(t,0,.58))+.11*alarm+.43*cry-.205*sink+.013*tremor;
 const down=11.5*sink+2.6*range(t,.47,1.12)-2.2*cry+breath;
 const paw=cycle(t,.13,.48,1.02,1.43);
 return {fold,alarm,call,cry,twitch,shut,sink,look,down,tremor,paw}
}
function anxiousFox(x,y,z,age,perk=0){
 const parts=oakKit||(oakKit=oakParts());
 const e=reaction(age);
 if(perk){
   e.fold*=1-perk;e.sink*=1-perk;e.down*=1-perk;
   e.look=mix(e.look,.145,perk)
 }
 const hip=e.down,tail=range(age,.68,2.93)*(1-perk);
 contact(x,y,z*(70+8*e.sink));
 push(x,y,z);
 g.translate(-83,-153);
 // The rear feet stay planted. The forepaw hesitates, then touches down.
 pivot(cast.kitFeet[0],51,122,0,0,0);
 pivot(cast.kitFeet[1],114,122,0,0,0);
 pivot(cast.kitBrush,141,110,.085*(1-tail)*sin(age*3.1-2.7)+1.084*tail,-5-12*tail,hip*(1-tail)-12*tail);
 // The ruff overlaps the shoulder as the head tips back.
 poly(g,[57,96+hip,65,76+hip,83,83+hip,97,96+hip,85,114+hip,68,107+hip],'#a3b1e0');
 g.drawImage(cast.kitTrunk,e.tremor,hip);
 pivot(cast.kitFeet[3],124,122,0,0,0);
 pivot(cast.kitFeet[2],76,122,-.46*e.paw,3*e.sink,2*e.sink-8*e.paw);
 push(75+2*e.sink+1.52*e.tremor,90+hip+2*e.cry+e.sink*1.6,1,e.look);
 g.translate(-75,-90);
 oakFace(e,parts);
 pop();pop()
}

// The last memory is framed down the path. Coordinates are in traveler heights
// in camera space, with the origin at the center of the forest's vanishing point.
let guideParts;
function makeGuide(){
 const art=images.guide;
 function piece(x,y,w,h,outline,light=1){
   const cell=makeCanvas(w,h),p=cell.getContext('2d');
   p.translate(-x,-y);
   if(outline){
     p.beginPath();
     for(let i=0;i<outline.length;i+=2)p[i?'lineTo':'moveTo'](outline[i],outline[i+1]);
     p.closePath();p.clip()
   }
   p.drawImage(art,0,0);
   if(light){
     // The right side is warmed by the lamp. Keep blue shadows on the far shoulder.
     p.globalCompositeOperation='source-atop';
     const r=p.createRadialGradient(924,937,92,924,937,805);
     r.addColorStop(0,'#ffc23908');r.addColorStop(.29,'#5313232e');
     r.addColorStop(.75,'#120e2a58');r.addColorStop(1,'#07163273');
     rect(p,x,y,w,h,r)
   }
   return {cell,x,y}
 }
 return {
   hood:piece(326,123,560,457,[327,119,895,119,895,541,809,578,773,568,743,553,649,573,554,574,476,555,408,579,326,552]),
   coat:piece(336,508,490,554,[393,536,782,531,791,629,731,676,716,718,753,791,780,864,824,1028,793,1059,394,1059,339,1032,399,849,398,819,451,642,393,627]),
   scarf:piece(390,529,415,173,[397,576,474,548,557,565,653,565,737,545,802,570,802,636,741,659,671,701,502,701,390,633]),
   left:piece(292,611,208,297,[294,622,461,625,432,719,392,854,380,901,291,903]),
   right:piece(690,603,293,238,[691,647,800,607,986,676,975,782,928,793,880,776,838,838,781,845,695,741]),
   light:piece(831,771,189,285,[886,772,906,778,920,790,948,785,954,772,991,774,1021,1049,832,1049,842,788,866,787],0),
   shoes:[piece(408,1067,147,138),piece(612,1067,157,138)]
 }
}
function part(o,cx,cy,angle=0,scale=1){
 push(cx,cy,scale,angle);g.drawImage(o.cell,o.x-cx,o.y-cy);pop()
}
function beamOnGround(x,y,rise,r,energy){
 // Project the warm pool onto the stones. It follows the same point as the flame.
 push(x,y);g.scale(1,rise);
 const gold=g.createRadialGradient(0,0,0,0,0,r);
 gold.addColorStop(0,'#ffbf48bf');gold.addColorStop(.22,'#ff922566');
 gold.addColorStop(.53,'#f775172a');gold.addColorStop(1,'#ec550000');
 g.globalAlpha*=energy;g.globalCompositeOperation='screen';
 g.fillStyle=gold;g.fillRect(-r,-r,2*r,2*r);
 pop()
}
function guideDepth(n){return 2.84+.269*Math.max(0,n-.5*range(n,0,1))}
function guideFigure(s,scale,depth,q,F,eye){
 const a=guideParts||(guideParts=makeGuide());
 const moving=range(s,.5,1.39),wave=PI*q;
 const lean=moving*sin(wave);
 const bob=moving*(1-cos(2*wave))*.0095;
 const sway=moving*.015*sin(wave-.17);
 const feet=F*eye/depth;
 const h=scale;
 const base=feet-h*(bob+.0027*sin(3*s));
 const bodyX=h*(sway-.033);
 const arm=.069*moving*cos(wave-.32)-.022*cycle(s,.44,1.17,1.59,2.6);
 const shoulder=rotatePoint(924,779,730,661,arm);
 const swing=.068*moving*sin(wave-.47)+.013*sin(4.5*s);
 const hingeX=bodyX+h*(shoulder[0]-590)/1064;
 const hingeY=base+h*(shoulder[1]-1198)/1064;
 const lightX=hingeX-h*.156*sin(swing),lightY=hingeY+h*.156*cos(swing);
 const fire=.98+.027*sin(9*s)+.017*cos(14.9*s);
 beamOnGround(lightX,feet,.25+.55/depth,h*.92,fire*.89);
 beamOnGround(lightX,feet+.012*h,.13+.19/depth,h*.47,fire*.54);
 glow(g,lightX,lightY,h*.61,'#ff5f12',.17*fire);
 // Pool of ambient occlusion, followed by the shadow opposite the lantern.
 push(-h*.135,feet);
 g.scale(1,.112);glow(g,0,0,h*.59,'#36131e',.16);pop();
 push(-.035*h,feet);g.scale(1,.18);
 const occlusion=g.createRadialGradient(0,0,0,0,0,h*.327);
 occlusion.addColorStop(0,'#030518cd');occlusion.addColorStop(.53,'#03061882');occlusion.addColorStop(1,'#01051400');
 rect(g,-.33*h,-.33*h,.66*h,.66*h,occlusion);pop();
 push(-.14*h,feet);
 g.rotate(-.09);g.scale(1,.12);
 const castShadow=g.createRadialGradient(0,0,0,0,0,h*.7);
 castShadow.addColorStop(0,'#020414b0');castShadow.addColorStop(.56,'#02071d56');castShadow.addColorStop(1,'#00031800');
 rect(g,-.7*h,-.7*h,1.4*h,1.4*h,castShadow);
 pop();
 // Each foot stays planted for one step while the other travels forward.
 // Keep the projection of a planted heel fixed to its own point on the path.
 const stride=floor(q),f=q-stride;
 const shoes=[];
 for(let i=0;i<2;i++){
   const air=(stride%2===i);
   const start=Math.max(0,stride-.5);
   const at=air?mix(start,stride+1.5,range(f,.04,.97)):(stride===0?0:stride+.5);
   const d=guideDepth(at),sz=F/d;
   const lift=air?.059*pow(sin(f*PI),1.35):0;
   const x=sz*((i?.093:-.103)-.033);
   const ground=eye*sz,y=ground-sz*lift;
   oval(g,x,ground,sz*.073,sz*.017,'rgba(4,3,16,'+(.72-lift*7)+')');
   shoes.push({i,x,y,sz,d,lift})
 }
 for(const {i,x,y,sz,lift} of shoes.sort((u,v)=>v.d-u.d)){
   const foot=a.shoes[i];
   const hipX=bodyX+h*(i?.08:-.085),hipY=base-.245*h;
   line(g,[hipX,hipY,x,y-.090*sz],'#260e1d',.078*sz);
   line(g,[hipX,hipY,x,y-.092*sz],'#542123',.052*sz);
   push(x,y,sz/1064);
   g.drawImage(foot.cell,foot.x-(i?688:482),foot.y-1198);
   if(lift>.006)opacity(range(lift,.006,.044),()=>{
     poly(g,[-58,-15,-52,-37,-40,-42,43,-42,57,-31,57,-7,48,-1,-49,-1],'#311424','#200c1a',6);
     line(g,[-35,-28,35,-28],'#583032',5)
   });
   pop()
 }
 push(bodyX,base,h/1064);g.translate(-590,-1198);
 poly(g,[455,633,485,660,441,780,410,830,382,826,403,722],'#73301c','#31162a',8);
 part(a.left,452,667,-.068*cos(wave-.15)*moving);
 part(a.right,730,661,arm);
 part(a.coat,586,673,-.018*lean);
 part(a.scarf,596,625,.006*lean);
 part(a.hood,604,534,.011*lean+.008*sin(s*2.3));
 pop();
 push(hingeX,hingeY,h/1064,swing);g.translate(-924,-779);part(a.light,924,779);pop();
 glow(g,lightX,lightY,h*.33,'#ff8c17',.28*fire);
 glow(g,lightX,lightY,h*.128,'#ffd141',.62*fire);
 glow(g,lightX,lightY,h*.058,'#ffffc5',.88);
}
function guide(s){
 const pull=range(s,.22,7.52);
 // A lens pullback plus actual travel in depth. The walk continues after
 // the lens settles. There is no horizontal camera translation.
 const q=1.78*(s<.54?0:s<1.36?(s-.54)**2/1.64:s-.95);
 const depth=guideDepth(q);
 const zoom=cinematicFactor()*(small?2.20:2.78)*pow((small?1.06:1.026)/(small?2.20:2.78),pull);
 const F=H*zoom*1.042,h=F/depth;
 const vanishing=H*mix(small?.123:.083,.498,pull);
 const eye=1.038;
 const frameScale=Math.max(H/992*zoom,(W+1)/1586,(vanishing+1)/507,(H-vanishing+1)/485);
 push(W*.5,vanishing);
 g.drawImage(images.deep,-793*frameScale,-507*frameScale,1586*frameScale,992*frameScale);
 opacity(.49-.11*pull,()=>rect(g,-W,-H,2*W,2*H,'#010515'));
 glow(g,0,-H*.072,.25*H,'#145ed1',.075);
 // Tiny pools of drifting mist beyond the traveler.
 for(let i=0;i<4;i++){
   push((jitter(i*18)-.54)*H*.67+17*sin(i+.44*s),H*(.027*i-.019));g.scale(1,.12);
   glow(g,0,0,H*.22,'#6ab7ee',.088);pop()
 }
 guideFigure(s,h,depth,q,F,eye);pop();
 // Closer silhouettes enter the edges faster than the distant canopy.
 opacity(.84*range(s,2.2,7.16),()=>oakFrame(s,.95,1.33-1.04*pull));
 dust(s,39,.18+.44*pull);vignette(.51+.27*pull);
 shade(mix(.9,.64,range(s,1.34,3.9)),1.028);
 dark(1-range(s,0,.85)+range(s,7.54,8.5))
}

// A recognizable little fly in both scenes. A pale wing edge catches the moonlight.
function fly(x,y,t,z=1,dir=1){
 // Keep the flight path and the point of contact with Tick's tongue fixed.
 push(x,y,z);g.scale(dir,1);
 const pulse=.5+.5*sin(t*4.5+.24*sin(t*3.1));
 glow(g,-2,-1,33,'#e1ff7d',.21+.07*pulse);
 glow(g,-2,-1,16,'#ffd646',.51+.13*pulse);
 g.scale(.76,.76);
 const f=.56+.44*sin(t*54);

 const dark='#15142b';
 for(const side of [-1,1]){
   push(side,-2,1,side*(.22+f*.92));
   poly(g,[-2,0,-4,-6,-3,-10,1,-11,3,-9,3,-5,1,0],'#d5f5f1',dark,2.1);
   line(g,[-2,-6,-2,-9,1,-10],'#fffdea',1.7);
   pop()
 }
 line(g,[-5,5,-3,2,1,2,4,5],dark,1.45);
 oval(g,-1,0,6,3.7,dark);
 oval(g,-4,0,2.65,2.45,'#ffd53d');
 rect(g,-6,-2,3,3,'#fffed5');
 glow(g,-4,0,8,'#ffc83d',.58+.22*pulse);
 oval(g,3,0,3.9,4.3,dark);
 rect(g,3,-2,2,2,'#fff0bb');
 pop()
}
function sleepMarks(x,y,t,z=1){
 // A short trail of three hand-lettered Zs floats up from the muzzle.
 for(let i=0;i<3;i++){
   const p=((t*.29+i/3)%1);
   opacity(.88*cycle(p,0,.18,.65,.98),()=>{
     push(x-z*(13*p+sin(6*p)*5),y-z*64*p,z*(.6+.7*p),-.19+.29*p);
     const pts=[-5,-5,5,-5,-5,5,5,5];
     line(g,pts,'#101633b0',4.5);
     line(g,pts,'#ffeac4',2.3);
     pop()
   })
 }
}
const lure=curve([[0,327,281],[.67,412,344],[1.05,448,382],[1.43,445,371],[1.75,472,338],[2.14,534,350],[2.65,582,365],[3.17,636,321],[3.98,696,349],[4.39,726,323],[4.78,719,314],[5.64,788,329],[6.13,843,295],[6.84,903,274],[7.52,939,217]]);
function lureFly(t){
 const [x,y]=lure(t);
 fly(x+sin(16*t)*2.1,y+sin(t*13)*3.1,t,mix(1.05,.65,range(t,2.5,7.3)))
}
function hop(t,a,b){
 const u=clamp((t-a)/(b-a));
 return 4*u*(1-u)
}
// Feet fold under the chest in the air. The brush leads the rise and settles last.
function joyfulKit(x,y,z,dir,t,air=0,squint=1,press=0,angle=.11,nestle=0){
 contact(x,y,68*z*(1-.29*air));
 push(x,y-air*z*78,z);g.scale(-dir,1);g.translate(-83,-153);
 const hip=press*8+sin(4.4*t)*1.56;
 const paw=(i,cx)=>pivot(cast.kitFeet[i],cx,122,(i%2?-.64:.69)*air,0,-air*(i%2?8:13));
 paw(0,52);paw(1,116);
 pivot(cast.kitBrush,141,110,-.12+(.27-.20*nestle)*sin(t*12.8)+.19*air,-6,hip);
 g.drawImage(cast.kitTrunk,0,hip);
 paw(2,74);paw(3,124);
 push(75-5*nestle,90+hip-3*nestle,1,angle+(.038-.027*nestle)*sin(6.8*t));g.translate(-75,-90);
 g.drawImage(squint>.4?cast.kitBlink:cast.kitHead,0,0);
 if(squint>.4)kitDetail(expression.joy);
 kitDetail(expression.smile);
 pop();pop()
}

// A single response to Cinder. The head turns at the neck while the feet
// and white brush keep their usual anchors. Positive yaw faces Cinder.
// The nose stays on Cinder's side of the muzzle. The far eye remains hidden.
const replyTurn=curve([[.72,1],[1.01,.555],[1.26,.995],[1.52,.602],[1.84,1]]);
const faceTiles=new Map();
function replyFace(yaw,blink){
 const key=round(yaw*24);
 const code=key+(blink?100:0);
 if(faceTiles.has(code))return faceTiles.get(code);
 const page=makeCanvas(72,56),p=page.getContext('2d');
 p.scale(.5,.5);p.translate(12,0);
 const ink='#091336',pale='#eef1ff',snow='#fff7e9',shade='#abb9e5';
 const v=abs(key/24),cx=63-3*v;
 if(key<0){p.translate(126,0);p.scale(-1,1)}
 // Ear height and separation foreshorten with the far eye. Their dark
 // indigo edges follow the small steps of the original cub sprite.
 const shape=(front,side,col,width=0)=>poly(p,front.map((a,i)=>mix(a,side[i],v)),col,width?ink:null,width);
 shape([21,54,14,14,14,6,21,6,47,30,43,51],[23,55,20,20,21,7,27,7,51,29,43,49],pale,6);
 shape([23,42,19,14,23,14,42,36],[26,45,25,14,28,14,44,35],'#7786bf');
 shape([25,36,22,19,35,31,30,30,33,38],[28,34,27,16,40,31,36,30,38,37],'#354780');
 shape([78,34,101,9,108,5,113,7,109,38,101,57,83,57],[60,29,91,6,99,4,104,6,102,35,94,57,72,57],pale,6);
 shape([88,39,106,15,102,38,98,48],[69,32,99,13,95,35,88,49],'#9daee2');
 shape([89,39,106,15,100,38,99,32,94,41],[70,36,99,13,93,37,91,30,84,42],'#485a9e');
 shape([18,53,24,41,38,31,56,26,70,26,83,28,97,41,104,58,114,63,105,72,113,78,99,88,80,97,63,101,45,97,25,89,13,79,21,73,12,65],
       [18,57,24,42,36,34,49,29,63,28,75,33,88,45,93,56,105,62,98,71,104,77,94,86,74,95,50,99,31,96,13,88,7,81,17,73,14,66],pale,5);
 shape([20,53,30,38,49,29,70,28,56,35,64,35,38,43],[21,55,29,41,45,32,66,29,56,35,62,35,30,45],snow);
 shape([76,33,94,41,103,56,87,69,57,80,63,61,71,52],[63,34,84,46,96,56,71,72,35,80,47,63,63,49],'#dfe4fc');
 shape([18,73,35,82,55,87,81,82,103,71,94,80,103,79,83,91,63,98,35,91],[12,79,22,85,42,85,70,81,99,69,86,79,99,76,72,91,50,97,29,93],shade);
 shape([17,64,36,69,50,73,69,72,110,61,95,76,65,89,45,84,27,79],[16,66,27,70,44,70,55,68,102,59,80,76,47,86,15,86,6,80],snow);
 const eye=(x,w,near)=>{
   if(w<2)return;
   if(blink){
     poly(p,[x-w,63,x-3,65,x+w,62,x+w,66,x,69,x-w,67],ink);return
   }
   const a=near?1:-1;
   p.save();p.translate(x,60);p.scale(w/7,1);
   poly(p,[-7,5,-7,-6,-4,-10,5,-10,7,-7,7,9,-5,9],ink);
   rect(p,-4,-1,8,7,'#135294');rect(p,-3,3,6,3,'#2ca2dc');
   rect(p,-3-2*a,-7,6,6,'#fffbf4');
   p.restore()
 };
 eye(mix(38,17,v),7*(1-range(v,.17,.71)),false);
 eye(mix(85,44,v),7.2,true);
 const nose=mix(cx,9,v),ny=mix(79,75,v);
 poly(p,[nose-8,ny-5,nose+7,ny-5,nose+7,ny+1,nose+2,ny+7,nose-2,ny+7,nose-8,ny],ink);
 rect(p,nose-5,ny-4,6,2,'#435689');
 faceTiles.set(code,page);return page
}
function replyToCinder(age){
 // Keep the original legs and shoulder underneath the head.
 g.drawImage(cast.kitTrunk,0,0);
 g.drawImage(cast.kitFeet[0],0,0,212,131,0,0,212,131);
 g.drawImage(cast.kitFeet[2],0,0,212,131,0,0,212,131);
 const [yaw]=replyTurn(age);
 const blink=age>.966&&age<1.08;
 const lead=cycle(age,.72,.9,1.68,1.84);
 push(65+7*(1-yaw),88+lead,1,-.026*lead*yaw);
 g.drawImage(replyFace(yaw,blink),-77,-88,144,112);pop()
}

// Coordinates use the mother's 272 × 176 sprite. Each foot keeps a contact
// point on the straw while the shoulder and hip descend independently.
const outlineInk='#090e28';
const bodyStage=makeCanvas(194,99), furPen=bodyStage.getContext('2d');
const tailTop=curve([
 [0, 94,85,83,71,73,60,57,51,48,44,44,38,44,32,47,26,56,18,66,14],
 [1, 81,96,70,77,54,67,39,64,17,65,1,69,-15,68,-29,62,-36,56,-39,49],
 [2, 56,110,37,113,25,120,17,130,11,141,5,150,0,153,-8,158,-18,160,-25,160],
 [2.34, 47,112,32,118,24,124,18,134,14,146,13,157,14,165,17,171,21,176,26,179]
]);
const nearTop=curve([
 [2.34, 41,115,40,125,42,136,45,143,50,151,51,160,48,168,43,172,36,176,26,179],
 [2.62, 40,115,38,127,40,138,44,147,53,152,64,155,76,157,86,159,93,161,100,166],
 [3, 40,116,38,126,43,134,51,141,65,148,81,151,100,149,116,144,133,142,153,145],
 [4, 41,111,49,121,64,129,85,130,106,135,131,136,154,141,181,141,210,144,240,151]
]);
const tailBottom=curve([
 [0, 87,107,73,115,58,122,46,120,33,114,17,101,6,84,4,64,8,44,19,28,43,14,57,10,64,11],
 [1, 72,117,60,123,42,126,23,127,5,124,-11,116,-27,104,-35,94,-41,83,-44,74,-44,66,-42,56,-41,52],
 [2, 75,126,67,145,63,155,57,163,46,171,34,176,22,179,12,179,1,177,-9,174,-16,170,-22,165,-24,163],
 [2.34, 65,124,64,136,61,149,57,155,53,161,51,166,47,170,43,172,39,174,35,176,32,177,29,178,27,179]
]);
const nearBottom=curve([
 [2.34, 32,119,24,124,18,134,15,144,13,154,13,159,14,165,16,169,18,173,20,175,22,177,24,178,25,179],
 [2.62, 32,121,26,128,23,137,24,148,27,158,36,167,46,172,58,176,68,177,79,175,85,173,91,170,98,167],
 [3, 35,122,30,130,30,145,32,155,38,164,48,171,64,175,82,176,101,172,121,165,140,155,145,150,151,146],
 [4, 35,118,33,132,34,143,40,154,56,164,77,170,98,173,129,174,161,172,193,170,210,166,226,161,235,155]
]);
// One continuous brush sweeps down behind the hip, then forward over the paws.
// The two edges carry the same coloured bands around the bend.
function curlBrush(u){
 // As the tip points at the viewer, its two visible edges trade sides.
 const p=furPen,hi=u<2.34?tailTop(u):nearTop(u),lo=u<2.34?tailBottom(u):nearBottom(u);
 const sample=(a,k)=>{
   const f=k*(a.length/2-1),i=floor(f)*2;
   return [0,1].map(j=>mix(a[i+j],a[i+j+2]??a[i+j],f%1))
 };
 const pt=(v,k)=>{
   const a=sample(hi,v),b=sample(lo,v);
   return a.map((s,i)=>mix(s,b[i],k))
 };
 const band=(a,c)=>poly(p,a.flatMap(([v,h])=>pt(v,h)),c);
 const reverse=[];
 for(let j=lo.length-2;j>=0;j-=2)reverse.push(lo[j],lo[j+1]);
 p.save();poly(p,[...hi,...reverse],'#82d6ff',outlineInk,4);p.clip();
 band([[0,.4],[.19,.59],[.26,.5],[.43,.67],[.58,.65],[.54,.72],[.81,.81],[1,.77],[1,1],[0,1]],'#79a3ee');
 band([[0,.03],[.31,.09],[.48,.18],[.39,.21],[.53,.3],[.33,.29],[.25,.21],[.27,.3],[.11,.2]],'#a6efff');

 const tip=(a,b,points,tone)=>{
   // Follow every vertex at the white tip, including when it hooks back.
   poly(p,[...hi.slice(a*2),...reverse.slice(0,(13-b)*2),
     ...points.flatMap(([v,k])=>pt(v,k))],tone)
 };
 tip(4,5,[[.57,.78],[.44,.6],[.60,.68],[.54,.51],[.67,.55],[.54,.28]],'#c5d7ff');
 tip(5,7,[[.64,.71],[.57,.52],[.70,.61],[.55,.30],[.62,.34]],'#fff8f2');
 band([[.53,.2],[.65,.36],[.60,.37],[.67,.48],[.57,.39]],'#effbff');
 p.restore()
}
function curlBody(front,hip,breath){
 const p=furPen;
 const pose=(from,to,c,o=0)=>{
   const a=[];
   for(let i=0;i<from.length;i+=2){
     const f=mix(hip,front,range(from[i],100,180));
     a.push(mix(from[i],to[i],f),mix(from[i+1],to[i+1]-breath*range(165-to[i+1],0,55),f))
   }
   poly(p,a,c,o?outlineInk:null,o)
 };
 // Far legs and folded paws.
 const foot=(x,reach,f,k)=>{
   p.save();p.translate(x+reach*f,0);
   poly(p,[-10,169,-9,157,1,154,9,157,12,161,16,163,18,169,15,173,-7,173],k,4);
   rect(p,6,166,2,6,'#38538b');p.restore()
 };
 for(const [x,dir,k] of [[114,-1,hip],[200,1,front]]){
   const e=x+(dir<0?-13:7)*(1-k);
   poly(p,[x-15,108+27*k,x+7,104+27*k,e+6,145,x+7,166,x-8,166,e-9,147],'#516dc0',outlineInk,3);
   foot(x,dir<0?-4:7,k,'#5171c5')
 }
 foot(76,25,hip,'#7f9fe7');foot(173,46,front,'#91b2f2');
 pose([77,113,80,95,87,86,94,79,105,74,121,71,132,70,141,72,154,74,168,73,185,69,199,77,206,89,204,110,197,125,183,133,157,130,132,122,112,116,89,127],
      [39,144,41,123,48,109,58,100,69,94,86,88,101,86,110,85,126,87,142,90,157,96,177,104,192,115,212,137,218,146,208,159,161,164,129,165,95,162,68,161],'#79d7fc',4);
 pose([79,110,84,95,97,84,93,90,107,83,127,80,150,81,141,84,180,76,156,74,121,72,97,79,85,91],
      [43,133,53,111,67,101,62,108,79,99,105,94,124,94,117,96,169,102,148,94,103,87,73,95,55,107],'#99ebff');
 pose([85,91,94,80,112,74,133,72,116,75,107,76,100,80,103,80],
      [55,109,69,97,88,91,112,88,95,91,85,93,76,97,79,97],'#e0f9ff');
 pose([79,111,97,105,110,101,127,99,146,105,166,107,157,100,174,96,193,109,187,131,168,132,151,128,110,115,92,123],
      [43,136,60,116,76,112,98,115,119,122,136,126,131,120,146,124,174,133,183,153,154,161,128,162,77,159,55,155],'#67baf6');
 pose([98,116,114,111,136,114,163,124,169,130,151,128,129,120,110,115],
      [72,146,98,142,128,145,156,151,164,161,143,161,108,159,78,156],'#adcdf5');
 // The nearer hock folds forward. A shallow arc in the elbow keeps the wrist grounded.
 pose([79,102,75,122,67,139,62,153,62,164,65,168,76,167,77,163,75,154,81,146,97,129,113,106],
      [49,113,40,125,39,142,44,154,56,162,76,166,95,167,100,163,108,159,110,151,102,134,84,122],'#77c6fc',3);
 pose([79,98,89,95,102,98,112,103,102,119,84,128,77,123],
      [47,118,64,112,92,118,102,131,104,144,69,144,45,133],'#70c1f9');
 pose([158,109,157,130,156,145,157,155,160,164,171,164,175,153,188,131,193,112],
      [149,135,144,145,151,161,172,165,202,166,219,165,218,154,199,148,182,136],'#83b7f2',3);
 pose([155,104,168,98,184,104,192,114,183,131,170,138,159,130],
      [141,131,159,129,184,128,199,141,178,152,159,151,149,141],'#77c6fb');
 pose([186,73,176,93,188,100,179,115,203,112,200,126,220,113,214,93],
      [175,106,147,127,154,134,145,142,181,143,179,151,208,142,212,122],'#e4eafe');
}
function tuckMother(t){
 const front=range(t,5.18,6.06),hip=range(t,5.49,6.35);
 const wrap=range(t,5.19,6.99);
 const brush=4*wrap;
 const breath=hip*(1.5*sin(2.07*t-.5)+.3*sin(4.14*t));
 const nuzzle=cycle(t,4.62,5.09,5.29,5.81);
 const headDown=range(t,5.43,6.83);
 const z=.97;
 contact(350,413,100+16*hip);
 push(350,414,z);g.translate(-138,-174);
 const p=furPen;
 p.save();p.clearRect(0,0,194,99);p.scale(.5,.5);p.translate(82,10);
 const frontTail=brush>=2.34;
 if(!frontTail)curlBrush(brush);
 curlBody(front,hip,breath);
 p.restore();
 g.imageSmoothingEnabled=false;
 g.drawImage(bodyStage,-82,-10,388,198);
 // Same face and neck throughout. Her chin follows the cub down to the straw.
 const pitch=.035+.34*nuzzle+.26*headDown-.026*hip+.008*sin(2*t);
 push(179-46*headDown,79+28*front+16*headDown-.77*breath,1,pitch);
 g.drawImage(t<5.63?cast.face:cast.restHead,-179,-79);pop();
 if(frontTail){
   p.save();p.clearRect(0,0,194,99);p.scale(.5,.5);p.translate(82,10);curlBrush(brush);p.restore();
   g.drawImage(bodyStage,-82,-10,388,198)
 }
 pop()
}

// Return through the opening the cub used in the prologue. Depth and
// stride follow the slope from the moonlit tunnel onto the bedding.
const homeVixen=curve([[0,870,318,.232],[.9,796,354,.424],[1.74,688,378,.62],
 [2.68,540,394,.79],[3.52,397,409,.92],[4.06,346,414,.96],[4.68,350,414,.97]]);
const homeKit=curve([[.59,873,320,.124],[1.58,803,359,.22],[2.62,694,401,.34],
 [3.56,596,430,.423],[4.54,509,445,.49],[5.26,491,445,.51],[5.7,492,446,.51],
 [6.54,458,427,.51]]);
const familyPan=curve([[0,847,279],[1.13,787,291],[2.33,671,313],
 [3.87,472,334],[5.58,420,341],[7.7,426,343],[9.4,488,335],[12.34,472,336]]);
// A head-on in-between for the mother's turn. The ears, mask and ruff
// come from the same profile as the walking fox.
function turnHome(x,y,z,t){
 const u=range(t,3.91,4.61),sx=-cos(PI*u);
 const depth=sin(PI*u);
 contact(x,y,86*z);
 push(x,y,z);
 // The brush sweeps around behind the haunches as she shifts her weight.
 push(-sx*42,-81,1,sx*.05);
 g.scale(sx,1);g.drawImage(cast.brush,-86,-96);pop();
 for(const i of [0,1,2,3]){
   const side=i%2?1:-1;
   const at=[108,195,90,171][i];
   const xx=mix((at-138)*sx,side*(i<2?34:18)*(sx<0?-1:1),depth*.42);
   const lift=hop(u,i%2?.48:.02,i%2?.98:.52);
   g.save();g.translate(xx,-174-lift*9);g.scale(sx<0?-1:1,1);
   g.drawImage(cast.legs[i],-at,0);pop()
 }
 push(0,-174+4*depth);g.scale((sx<0?-1:1)*(1-.53*depth),1);
 g.drawImage(cast.vixen,-138,0);pop();
 if(abs(sx)>.60){
   push(80*sx,-106+6*depth);g.scale(sx<0?-1:1,1);
   g.drawImage(cast.face,-218,-68);pop();
 }else{
   push(sx*73,-102+4*depth,.96);
   for(const d of [-1,1]){
     g.save();g.scale(d,1);
     g.drawImage(cast.face,233,0,36,46,14,-68,35,46);
     g.drawImage(cast.face,218,32,51,56,-.5,-36,49,56);
     poly(g,[-1,-37,10,-37,23,-32,31,-24,27,-18,12,-17,-1,-21],'#83e1fb');
     line(g,[-1,-38,10,-38,21,-34],'#0d1635',2.6);
     poly(g,[-1,31,10,23,27,11,40,5,33,23,23,19,27,35,14,30,10,41,-1,46],'#e6f6fe');
     poly(g,[-1,6,13,1,27,6,14,19,-1,24],'#fcfaff');
     pop()
   }
   poly(g,[-8,12,7,12,5,18,0,21,-6,18],'#16203b');pop()
 }
 pop()
}
// The cub stays in the walking sprite's 212 × 160 coordinate system.
// Each section is a pair of points on the near and far edges of the same
// brush. The tip swings out and down, passes the hip, then covers the paws.
const kitTailPath=curve([
 [6.48,127,91,126,119, 146,84,144,128, 154,70,162,127, 162,60,180,121, 175,52,193,109, 184,47,198,93, 191,43,199,69, 194,39,194,39],
 [6.95,128,96,125,124, 149,93,144,136, 165,87,159,143, 178,80,175,143, 190,76,191,137, 205,77,205,122, 216,80,215,106, 222,84,222,84],
 [7.29,132,102,124,129, 154,101,132,142, 169,104,143,151, 187,111,157,157, 196,123,174,159, 200,136,189,158, 197,149,193,156, 190,157,190,157],
 [7.46,132,102,124,132, 147,105,125,145, 161,111,128,153, 168,122,131,157, 168,134,133,159, 163,147,135,160, 151,156,136,160, 132,160,132,160],
 [7.72,142,105,131,109, 159,116,127,124, 162,132,114,128, 155,145,105,130, 141,154,93,136, 122,158,84,140, 100,157,78,144, 71,149,71,149],
 [8.06,139,102,126,110, 157,118,117,120, 154,134,106,125, 145,145,93,128, 126,154,76,130, 98,158,57,132, 62,156,35,136, 7,144,7,144]
]);
const kitNest=makeCanvas(122,86),nestPen=kitNest.getContext('2d');
function kitBrushFold(t){
 const p=nestPen, pts=kitTailPath(t);
 const rib=(n,w)=>{
   const i=n*4;
   return [mix(pts[i],pts[i+2],w),mix(pts[i+1],pts[i+3],w)]
 };
 const strip=(a,c,b)=>poly(p,a.flatMap(pair=>rib(...pair)),c,b?'#0b1433':null,4);
 const all=[0,1,2,3,4,5,6,7],back=[6,5,4,3,2,1,0];
 strip([...all.map(i=>[i,0]),...back.map(i=>[i,1])],'#95afe5',true);
 p.save();p.clip();
 const near=t>=7.47;
 const side=(i,h)=>[i,near?1-h:h];
 strip([...all.map(i=>side(i,i===0?.24:i===2?.44:.62)),...back.map(i=>side(i,1))],'#647fc2');
 strip([...all.map(i=>side(i,.83)),...back.map(i=>side(i,1))],'#4965ae');
 strip([side(1,.1),side(2,0),side(3,.02),side(4,.07),side(2,.22)],'#c6d6f6');
 strip([side(1,.13),side(2,0),side(3,0),side(4,0),side(5,0),side(6,0),[7,0],
   side(6,1),side(5,.91),side(5,.48),side(4,.65),side(3,.69),side(4,.46),side(2,.47),side(1,.3)],'#e1e6ff');
 strip([side(1,.14),side(2,0),side(3,0),side(4,0),side(5,0),side(6,0),[7,0],
   side(6,1),side(5,.68),side(5,.39),side(3,.55),side(4,.31),side(2,.37)],'#fff4e3');
 p.restore()
}
function kitFoldBody(front,hip,breath){
 const p=nestPen,edge='#0b1433';
 const shape=(a,b,c,outline=false)=>{
   const points=[];
   for(let i=0;i<a.length;i+=2){
     const k=mix(front,hip,range(a[i],71,121));
     points.push(mix(a[i],b[i],k),mix(a[i+1],b[i+1]-breath*range(151-b[i+1],0,50),k))
   }
   poly(p,points,c,outline?edge:null,4)
 };
 // Paws reach toward the mother before the chest comes to rest.
 const paw=(x,y,stretch,shade)=>{
   p.save();p.translate(x-stretch,y);
   poly(p,[-13,0,-13,-6,-9,-11,-2,-13,5,-12,12,-8,13,0],shade,edge,4);
   poly(p,[-12,-2,-11,-7,-6,-10,1,-10,-2,-4,-5,-4,-6,-2],'#fff6ee');
   p.restore()
 };
 shape([44,104,65,123,54,149,42,147,46,132],[38,132,59,136,35,149,23,145,34,141],'#6175ae',true);
 paw(47,153,22*front,'#7485bf');
 shape([101,114,125,119,119,150,105,146,110,135],[96,130,121,133,109,148,84,144,94,140],'#677bb5',true);
 paw(111,151,13*hip,'#707fb8');
 shape([44,94, 66,86, 98,82, 119,84, 133,92, 139,104,139,119,132,133,103,130,92,128, 80,128,66,126,48,120],
       [36,132, 61,111, 96,96, 117,95, 135,101, 146,115,146,131,137,146,109,148,92,148, 78,147,54,146,39,142],'#c8d2f2',true);
 shape([54,111,79,104,87,110,100,113,112,122,132,119,137,111,135,125,130,132,108,130,99,126,72,127],
       [45,132,66,127,86,132,103,134,117,137,135,132,144,122,142,134,133,144,113,146,91,146,56,145],'#99abe0');
 shape([70,91,96,85,111,85,106,88,122,89,114,96,101,103,87,105,85,98],
       [60,114,96,99,114,98,110,101,128,101,116,107,98,114,84,118,71,120],'#ecedff');
 shape([115,111,122,103,129,102,132,109,128,118,118,121,109,117],
       [112,117,123,109,134,109,137,116,135,124,119,128,107,125],'#d8e1fc');
 // Hocks fold, forelegs bend and the toes remain planted.
 shape([110,124,130,125,135,144,131,152,106,152,106,145,116,139],
       [105,129,135,128,136,143,128,151,85,151,84,144,98,139],'#94a8df');
 paw(117,153,24*hip,'#a6b8e9');
 shape([64,116,85,116,80,135,72,148,57,148,64,136],
       [52,129,86,130,83,144,66,150,38,150,42,139],'#aebfe9');
 paw(67,152,27*front,'#c5cdf1');
 shape([45,94,87,89,105,99,87,109,87,116,79,114,72,127,65,121,54,128,53,120,41,123,42,114,32,114],
       [31,127,81,113,100,118,82,130,87,133,77,133,65,143,57,139,47,144,45,138,33,143,32,137,25,136],'#fff5e5');
}
function tuckKit(t){
 const [x,y,z]=homeKit(t);
 const front=range(t,6.5,7.16),hip=range(t,6.76,7.49),chin=range(t,7.02,7.93);
 const breath=1.46*sin(2.5*t)*hip;
 const near=t>=7.47,p=nestPen;
 contact(x,y-1,mix(70,83,hip)*z);
 push(x,y,z);g.translate(-83,-153);
 function layer(draw){
   p.clearRect(0,0,122,86);p.save();p.scale(.5,.5);draw();p.restore();
   g.drawImage(kitNest,0,0,244,172)
 }
 layer(()=>{
   if(!near)kitBrushFold(t);
   kitFoldBody(front,hip,breath)
 });
 const sleepy=t>=7.13;
 push(75-7*front-4*chin,90+24*front+21*chin-breath-1.75*sin(3.54*t)*(1-front),
    1,.014*sin(t*2.8)*(1-front)-.095*front-.17*chin);
 g.drawImage(sleepy?cast.kitBlink:cast.kitHead,-75,-90);
 if(sleepy)kitDetail(expression.blink,-75,-90);
 pop();
 if(near)layer(()=>kitBrushFold(t));
 pop()
}

function settle(t){
 const [x,y,z]=homeVixen(t),[kx,ky,kz]=homeKit(t);
 if(t<3.91){
   // Integrate stride over depth so distant steps don't slide.
   const step=15.8*Math.log(z/.232)+.031*(870-x);
   mother(x,y,z,-1,t,step,1-range(t,3.65,3.91),.05*sin(t*3),t>2.38&&t<2.5)
 }else if(t<4.61)turnHome(x,y,z,t);
 else tuckMother(t);
 if(t<6.48){
   const pace=cycle(t,.54,.81,4.71,5.2)+cycle(t,5.71,5.98,6.26,6.48);
   const glance=cycle(t,4.26,4.84,5.47,5.97);
   opacity(range(t,.52,.98),()=>littleFox(kx,ky,kz,-1,t,(873-kx)*.167,pace,.16*glance,t>5.08&&t<5.33))
 }else tuckKit(t);
 if(t>8.03)opacity(range(t,8.03,8.59)*(1-range(t,12.73,13.75)),()=>sleepMarks(409,272,t,.91))
}
// The extra loop stays inside the portrait crop, above the sleeping cub.
const fireflyPath=curve([[8.05,869,273],[8.62,797,296],[9.26,650,260],
 [9.70,547,274],[10.08,482,329],[10.34,455,360],[10.57,453,361],
 [10.83,485,347],[11.23,553,283],[11.50,565,263],[11.76,550,248],
 ...[[10.48,513,282],[11.04,466,354],[11.24,470,360],[11.6,521,346],[11.92,500,359],[12.25,510,351]]
   .map(([t,x,y])=>[t+flyDetour,x,y])]);
// Tick's mouth and his catch use the same anchor. After contact the fly
// travels back along the tongue instead of disappearing at a distance.
function catchFly(elapsed,crowned){
 // The fly keeps moving at full speed. Tick, the catch and the zoom share a later cue.
 const t=elapsed-flyDetour,hit=12.25;
 const strike=cycle(t,12.09,hit,12.3,12.54),gulp=cycle(t,12.5,12.65,12.82,13.08);
 const air=hop(t,9.71,10.45)+hop(t,10.83,11.37);
 const tx=mix(small?685:793,small?605:630,range(t,9.71,10.45))-(small?31:56)*range(t,10.83,11.37);
 const ty=431-54*air+3*gulp+4*cycle(t,11.94,12.06,12.09,12.17);
 opacity(range(t,9.56,9.93),()=>{
   contact(tx,432,23-air*8);
   const mouth=strike>.08?'snap':gulp>.26?'gulp':
    t<13.14||t>=14.47?'watch':t<13.24||t>14.35?'crook':'smirk';
   showTick(g,t,tx-38.5,ty+7.2,77,crowned,false,mouth)
 });
 const u=Math.min(t,hit),f=fireflyPath(u+flyDetour);
 const x=f[0]+2*sin(u*12),y=f[1]+2*cos(u*11);
 const mx=tx-13.2,my=ty-22.8,ex=mix(mx,x,strike),ey=mix(my,y,strike);
 if(strike>0){
   line(g,[mx,my,ex,ey],'#512339',4.7);
   line(g,[mx,my,ex,ey],'#ff96a0',2.6);oval(g,ex,ey,3,3,'#fc8688')
 }
 const dir=(elapsed>=10.57&&elapsed<11.50)||(t>=11.04&&t<11.6)||t>=11.92?-1:1;
 if(t<12.52)opacity(cycle(elapsed,8.05,8.54,12.38+flyDetour,12.52+flyDetour),
   ()=>fly(t<hit?x:ex,t<hit?y:ey,t,1.35*(t<hit?1:.32+.68*strike),dir))
}
// Feet above the buttons, flight below the score panel. The two arcs have
// different lengths so Tick alternates a long glide with little ground hops.
function roamTick(t,crowned,startX,startY,width){
 const period=14.6,p=t%period;
 const landing=small?H-246:H-116;
 const left=W*.087,right=W*.913;

 let x=right,y=landing,air=0,face=-1;
 if(t<1.75){
   const f=range(t,0,1.75);
   x=mix(startX,right,f);
   y=mix(startY,landing,f)-hop(t,0,1.75)*72;face=1;
   width=mix(width,small?102:100,f)
 }else{
   width=small?102:100;
   // A gentle takeoff, one crossing and a hop at each end.
   const outbound=p>=2.02&&p<8.93;
   const flight=outbound?range(p,3.22,7.15):range(p,9.82,13.95);
   const h=outbound?hop(p,2.22,2.87):hop(p,8.94,9.55);
   const b=outbound?range(p,2.22,2.87):range(p,8.94,9.55);
   const a=outbound?range(p,7.47,8.08):range(p,14.04,14.57);
   const short=outbound?hop(p,7.47,8.08):hop(p,14.04,14.57);
   const side=outbound?1:-1;
   face=-side;
   const near=outbound?right:left,far=outbound?left:right;
   const d=W*.076;
   x=mix(near-side*d*b,far+side*d,flight)-side*d*a;
   air=4*flight*(1-flight);
   // Dip along the foreground beneath the sleeping pair, then rise
   // through the clear space on the right, out of the way of the text.
   const lift=(small?94:163)*range(x/W,small?.734:.54,.81);
   const loft=lift*range(air,0,.24)*(outbound?1:.75);
   y=landing-loft-air*(16+5*sin(p*8))-(small?37:49)*(h+short);
   if(p<2.02){x=right;y=landing;face=-1}
 }
 // The sprite is drawn left-facing by default. Turn the crown with him.
 const grounded=1-range(landing-y,5,132);
 opacity(grounded,()=>contact(x,landing,width*.32));
 push(x,y,1,air*.075*sin(p*5.6));g.scale(-face,1);
 showTick(g,t*(air>0?2:1),-width/2,7,width,crowned,false,'watch');pop()
}
function denEnding(t,crowned,resultsTime){
 const quiet=low,u=quiet?13.12:t;
 // Let the swallow finish, then give the expression a full beat.
 const pull=quiet?1:range(u-flyDetour,14.40,16.08);
 const [cx,cy]=familyPan(u);
 const hero=small?1.884:1.79;
 const z=mix(hero,small?1.91:H/552,pull);
 // Keep both noses and tails inside the narrow portrait frame.
 const pair=homeVixen(u)[0]*.68+homeKit(u)[0]*.32-10;
 const framePair=mix(pair,363,cycle(u,4.88,5.65,6.1,6.85));
 const follow=small?mix(framePair,430,range(u,7.49,9.87)):cx;
 const center=mix(follow,small?411:490,pull),aim=mix(cy,small?295:276,pull);
 const view=sceneCamera(980,552,center,aim,z);
 push(980,0);g.scale(-1,1);scenePlate(images.den,0,980,552,images.den.width,images.den.height);pop();
 glow(g,138,241,120,'#ff9520',.32+.043*sin(u*4.7));
 glow(g,867,197,88,'#b4f7ff',.14);
 opacity(.32,()=>rect(g,-Math.ceil(wing),0,981+2*Math.ceil(wing),553+Math.ceil(extraFloor),'#090619'));
 glow(g,368,407,231,'#ff9e39',.21+.027*sin(u*4));
 const settleY=(H-(small?355:220))/view.z+view.top;
 push(350,mix(427,settleY,pull),mix(1,small?.685:.94,pull));
 g.translate(-350,-427);settle(u);pop();
 if(resultsTime<0&&!quiet&&u>=8.05)catchFly(u,crowned);
 pop();dust(u,18,.28);vignette(.70);
 if(!quiet)dark(1-range(u,0,.74));
 if(resultsTime>=0||quiet){
   if(quiet)showTick(g,0,W*.84,H-(small?236:108),small?104:100,crowned,false,'smirk');
   else roamTick(resultsTime,crowned,(574-view.left)*view.z,(431-view.top)*view.z,77*view.z)
 }
}

// The walk starts a little earlier on the same path. Keep the clock for
// the narration and the later shots independent of this fade.
const PRELUDE=13;
const WALK_FADE=9.2;
const forestLight=elapsed=>range(elapsed,WALK_FADE,WALK_FADE+1.95);
function openingCard(start,hold,fade,end,...lines){
 return [start,end,lines.join(' '),lines,{hold,fade}]
}
const cards=[
 openingCard(.5,4,6,7.62,'Long ago…'),
 openingCard(7.75,10.5,11.95,13.05,'…you lost your way','in these woods.')
];
// Each cue has a complete accessible phrase and a deliberate portrait wrap.
const trailCues=[
 [11.05,15.94,'A stranger found you.'],
 [18.42,23,'Through the darkness,'],
 [23,28.65,'she led you home.'],
 [30.44,36.33,'Years passed,','and the forest grew.'],
 [41.41,46.92,'Now, another has lost his way.'],
 [62.14,66.52,'It is your turn','to guide the way.']
].map(([start,end,...lines])=>[start+PRELUDE,end+PRELUDE,lines.join(' '),lines]);
const cues=[...cards,...trailCues];
const CHAPTER=PRELUDE+67.3, STOP=PRELUDE+74.3;
const night='#01040d';
function dark(a){
 opacity(a,()=>rect(g,0,0,W,H,night))
}
function trim(t,amount=1){
 vignette(.84*amount);shade(.61,1.025);shade(.16,-.1,'#000617')
}
const lostWalk=curve([[0,275],[2.2,338],[4.07,459],[4.74,503],[5.12,500],[6.5,500]]);
const foxApproach=curve([[0,945],[5.96,945],[6.98,876],[8.40,720],[8.83,718],[9.52,677],[9.78,677],[10.94,736]]);
const moonFocus=curve([[0,567,310,1.29],[2.9,538,324,1.40],[5.32,553,352,1.70],[7,635,371,1.86],[8.66,613,391,2.25],[10.94,603,390,2.35],[12.1,603,390,2.29]]);
function lost(t){
 const [hx]=lostWalk(t);
 const fx=foxApproach(t)[0]-(small?86*(1-range(t,6.19,8.43)):0);
 const [X,Y,z]=moonFocus(t);
 const cx=small?mix(hx+83,X,range(t,3.45,5.7))+57*cycle(t,4.38,6.13,6.57,8.63)+34*range(t,8.18,11.57):X;
 const zz=small?mix(1.677,1.66,range(t,2,7))+range(t,7.3,10)*.24:z;
 const view=sceneCamera(1254,623,cx,Y,zz);
 memory();moonPhase.cover();beams(t,.9);haze(t,.73);
 const blackout=cycle(t,4.45,5.28,8.34,11.27);
 opacity(.61+.206*blackout-.20*range(t,9.88,11.26),()=>rect(g,-Math.ceil(wing),0,1255+2*Math.ceil(wing),624+Math.ceil(extraFloor),'#00061c'));
 moonPhase.crescent(view);
 glow(g,hx+45,438,108,'#ff9533',.205*(1-blackout));
 const approach=range(t,6.04,7.77),bow=cycle(t,8.08,8.92,9.58,10.82);
 const foxY=465,foxZ=.749;
 if(approach>0){
   opacity(approach,()=>mother(fx,foxY,foxZ,-1,t,(945-fx)*.107,cycle(t,6,6.45,8,8.48)+cycle(t,9.85,10.11,10.57,10.91),bow,t>8.92&&t<9.02));
 }
 const eyes=cycle(t,5.68,6.16,6.75,7.46);
 if(eyes>0){
   const u=fx-75,v=foxY-85;
   opacity(eyes,()=>{
    const facing=1-range(t,6.39,6.86);
    for(const side of [1,-1]){
     const ex=side===1?u:u-19*facing;
     opacity(side===1?1:facing,()=>{
       glow(g,ex,v,20,'#75edff',.67);
       oval(g,ex,v,2.9,4,'#9bffff');rect(g,ex,v-3,1.3,3,'#ffffff')
     })
    }
   })
 }
 const trip=cycle(t,4.22,4.67,4.78,5.46),crouch=cycle(t,4.4,4.91,5.46,6.5);
 const pickup=cycle(t,9.23,10.13,10.37,11.31);
 const relight=range(t,9.85,10.81);
 const hand=traveler({x:hx,y:464,z:.46,step:(hx-338)*.091,pace:1-range(t,4.27,4.84),t,
   lean:.24*trip+.14*crouch+.185*pickup,arm:trip*(-.48)+.15*crouch+.09*pickup,
   dip:crouch*.86+pickup*.54,head:.135*cycle(t,4.87,5.33,5.75,6.45)+pickup*.09,
   light:(1-range(t,3.80,4.65))*.85+relight,carry:false,blink:t>4.54&&t<4.89||t>7.16&&t<7.27});
 const [lx,ly]=hand;
 // Hard release, a short arc, a bounce on the rim, and a slower roll.
 if(t<4.43){
    lamp(lx,ly,.46,.14*sin((hx-338)*.091+.5),1-range(t,3.83,4.60),t)
 }else if(t<10.16){
    const fall=clamp((t-4.43)/.43),bounce=clamp((t-4.86)/.35);
    const roll=1-pow(1-clamp((t-4.43)/1.24),2);
    const touch=range(t,8.94,9.56),returning=range(t,9.18,9.99);
    const angle=.14*sin((hx-338)*.091+.5)*(1-range(t,4.43,4.66))+1.54*range(t,4.45,5.18)+.19*sin(PI*bounce)-.225*touch-.16*returning;
    const lampX=mix(545,654,roll)-41*touch-51*returning;
    const lampY=mix(408,437,fall*fall)-7*sin(fall*PI)-9*sin(bounce*PI)+15*range(t,4.85,5.27)-5*returning;
    const take=range(t,9.81,10.16);
    contact(lampX-16,464,20);
    lamp(mix(lampX,lx,take),mix(lampY,ly,take),.46,angle*(1-take),relight,t)
 }else lamp(lx,ly,.46,0,relight,t);
 opacity(.16+.10*blackout,()=>rect(g,-Math.ceil(wing),0,1254+2*Math.ceil(wing),623+Math.ceil(extraFloor),'#00072a'));
 if(!relight&&t<4.45)glow(g,lx,ly+20,45,'#ffad36',.48*(1-range(t,3.8,4.45)));
 if(relight)glow(g,lx,ly+20,115,'#ff9e2e',relight*.22);
 pop();
 oakFrame(t,1.11,range(t,0,5.5));
 dust(t,34,.35+.58*relight);trim(t);
 passingTree(clamp(.5+(t-2.4)/2.38),1.48);
 dark(1-range(t,2.4,2.89)+range(t,11.41,12.13))
}
// Shade the cottage panorama once in world space, so the warm patches
// on its windows and steps stay locked to the painting during the pan.
function cottageAtNight(){
 const page=makeCanvas(1254,623),p=page.getContext('2d');
 memory(true,p);
 const data=p.getImageData(0,0,1254,623),pixels=data.data;
 for(let y=0,i=0;y<623;y++){
   const roof=range(y,64,155),ground=range(y,330,450);
   for(let x=0;x<1254;x++,i+=4){
     const r=pixels[i],v=pixels[i+1],b=pixels[i+2];
     const house=range(x,630,810)*roof;
     // Let the brightest glass keep its white center; leave the moss in shade.
     const warmth=range(r-b,8,101)*range(r-v,-23,25);
     const lit=house*range(r,76,230)*mix(warmth,1,range(r,218,253));
     const night=.3+.09*ground+.08*house;
     pixels[i]=mix(r*night+1,r,lit);
     pixels[i+1]=mix(v*(night+.035)+3,v,lit);
     pixels[i+2]=mix(b*(night+.113)+10,b,lit);
   }
 }
 p.putImageData(data,0,0);
 return page
}
const homeWalk=curve([[12,241],[13.65,485],[15,685],[16.21,824],[16.93,892],[17.48,948]]);
const guideWalk=curve([[12,427],[13.65,667],[15.25,822],[15.7,826],[16.05,807],[17.52,548]]);
function home(t){
 const x=homeWalk(t)[0],fox=guideWalk(t)[0];
 const guided=range(t,12,16.5);
 const cx=small?mix((x+fox)*.5+24,845,range(t,13.4,16.72)):mix(510,760,guided);
 const zoom=small?1.68:1.29+.12*guided;
 sceneCamera(1254,623,cx,0,zoom,small?.028:wide?betweenViews(.012,.052):.031);
 scenePlate(images.cottage);
 for(let i=0;i<72;i++){
    const px=282+jitter(i)*542,py=16+jitter(103+i)*80;
    const v=.25+.21*sin(i+t*2.9);
    opacity(v,()=>shine(g,px,py,2.5*jitter(10+i),'#ceefff'))
 }
 for(const [wx,wy] of [[854,266],[1127,264],[970,140]]){
   glow(g,wx,wy,64,'#ff9b31',.39+sin(t*4+wx)*.035)
 }
 glow(g,980,305,108,'#ff9625',.22);
 glow(g,920,442,147,'#ff901d',.16+.03*sin(t*5));
 // Carry the same small pool of light from the bridge up the path.
 const climb=range(t,16.06,17.47),feet=475-climb*111;
 const lantern=.44*(1-.7*range(x,660,890));
 push(x+38,feet-2);g.scale(1,.25);
 glow(g,0,0,102,'#ff9b3b',lantern);pop();
 // The homeward pair separate at the cottage. The fox slips back into the trees.
 const vanish=1-range(t,16.01,17.18);
 opacity(vanish,()=>mother(fox,449,.52,t<15.64?1:-1,t,(t<15.64?fox:2*guideWalk(15.64)[0]-fox)*.126,1-cycle(t,14.88,15.33,15.62,16),0));
 traveler({x,y:feet,z:.366-.08*climb,step:x*.126,t,
   pace:1-.38*range(t,15.63,16.55),head:-.11*range(t,14.6,15.5),light:1});
 opacity(.135-.075*guided,()=>skyWash('#020920'));
 pop();
 dust(t,32,.35);vignette(.72);shade(.67,1.03);
 dark(1-range(t,12.13,12.83)+range(t,17.01,17.55))
}
function seasons(t){
 const autumn=cycle(t,17.65,18.42,18.7,19.51);
 const winter=cycle(t,18.85,19.56,19.92,20.62);
 const spring=cycle(t,20.06,20.62,21.02,21.98);
 const z=small?1.68:1.29;
 sceneCamera(1254,623,612,0,z,small?.027:betweenViews(.026,.052));memory();
 [autumn,winter,spring].forEach((a,i)=>opacity(a,()=>scenePlate(phases[i])));
 wildGrowth(t);
 glow(g,640,53,141,'#c7f6ff',.32);
 // A narrow wash of moonlight connects the canopy to the clearing.
 push(619,201,1,.24);g.scale(.31,1);
 glow(g,0,0,238,'#95e5ff',.12+.04*spring);
 pop();haze(t,.63);
 opacity(.19,()=>skyWash(night));
 const x=mix(small?396:303,604,range(t,20.98,23.85));
 const pace=1-range(t,23,23.76);
 opacity(range(t,21.02,21.87),()=>traveler({x,y:473,z:.63,young:false,t,pace,step:x*.093,head:-.12*range(t,22.15,23.5),light:0}));
 pop();
 weather(t,0,cycle(t,17.74,18.20,18.72,19.45));
 weather(t,1,cycle(t,18.73,19.39,20.02,20.70));
 weather(t,2,cycle(t,20,20.7,21.16,21.93));
 dust(t,54,range(t,20.6,22.14));
 trim(t);
 dark(1-range(t,17.55,18.1)+range(t,23.12,23.7))
}

// Both views use the same oak. Recess the painted star clusters behind a
// small pool of amber light, feathered inside the leaves, bark and roots.
function hollowLight(){
 const page=makeCanvas(166,152),p=page.getContext('2d');
 p.scale(2,2);p.translate(-532,-150);
 const amber=p.createRadialGradient(580,206,0,580,206,47);
 for(const [d,c] of [[0,'#e67a0a'],[.24,'#bf5404'],[.52,'#762f02'],[.84,'#221004'],[1,'#0c0602']])amber.addColorStop(d,c);
 for(const [x,y,w,h] of [[580,178,14,17],[560,181,7,5],
     [555,191,10,7],[579,197,24,15],[580,205,23,14],[598,193,8,6],[596,205,9,6]]){
   p.save();p.translate(x,y);p.scale(w,h);
   const mask=p.createRadialGradient(0,0,.51,0,0,1);
   mask.addColorStop(0,'#fff');mask.addColorStop(.74,'#ffffff44');mask.addColorStop(1,'#ffffff00');
   p.fillStyle=mask;p.fillRect(-1,-1,2,2);p.restore()
 }
 p.globalCompositeOperation='source-atop';p.fillStyle=amber;
 p.fillRect(532,150,83,76);
 return page
}
const amberHollow=hollowLight();
function quietOak(offset=0){
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(amberHollow,532,150+offset,83,76);
 g.restore()
}
function oakMotes(t){
 for(let i=0;i<4;i++){
   const x=560+11*i+2.4*sin(i*2.8+t*.88);
   const y=214-(i*10.5+t*(4.8+i*.47))%48;
   const amount=cycle(y,166,177,201,214)*(.57+.24*sin(t*1.86+i));
   glow(g,x,y,4.2,'#ffad47',amount*.53);
   opacity(amount,()=>rect(g,x,y,1,1,'#fff3ab'))
 }
}
function hollowMap(view,t,depth=.18){
 const c=useSceneView(view,760);
 drawWings(g,1412,760);
 g.drawImage(images.hollow,0,0,724,760);
 quietOak();
 opacity(depth,()=>rect(g,-sideRoom(),0,724+sideRoom()*2,760,'#00102a'));
 for(const [xx,yy,r] of [[283,389,49],[149,66,43],[574,196,82]]){
    glow(g,xx,yy,r,'#ffa329',xx===574?.1+.01*sin(2*t):.22+.08*sin(5*t+xx)+.036*sin(16*t))
 }
 oakMotes(t);
 return c
}
// Resolve both edges before moving. Interpolating the two screen transforms
// keeps the oak on a single path even when the final view reaches the map edge.
function titleCamera(s){
 const start=sceneBounds(724,760,357,628,small?3.33:3.49);
 const end=sceneBounds(724,760,small?465:395,small?295:301,small?2.15:1.89);
 const p=clamp((s+.65)/6.53);
 if(p===1)return end;
 const u=p*p*(6-8*p+3*p*p),z=mix(start.z,end.z,u);
 const axis=k=>mix(start[k]*start.z,end[k]*end.z,u)/z;
 return {left:axis('left'),top:axis('top'),z}
}
function reveal(elapsed){
 const t=elapsed-PRELUDE,s=elapsed-CHAPTER;
 hollowMap(titleCamera(s),t,.1);
 anxiousFox(538,239,.236,4.28+s);pop();
 dust(t,63,.64);oakFrame(t,1.11,range(s,-.5,5));
 vignette(.67);shade(.26,-.26);
 chapterTitle(5.45*clamp(s/6.07));
 dark(1-range(s,0,1.34))
}
function chapterKey(){
 return [W*.5,H*(small?.89:.896),small?316:betweenViews(203,174),small?77:betweenViews(37,33)]
}
function cta(label,[cx,cy,w,h],a,over=false){
 opacity(a,()=>{
   const x=cx-w/2,y=cy-h/2;
   buttonFace(g,x,y,w,h,'go',over);
   word(label,cx,cy+.8,small?24:desktopType(16.5,15),'#231e25','center')
 })
}
function draw(elapsed,controls=true,over=false){
 const t=elapsed-PRELUDE;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality="low";
 rect(g,0,0,W,H,elapsed<=WALK_FADE?'#000':night);
 if(t<6.55){
   if(elapsed>WALK_FADE){
     alone(t,elapsed-WALK_FADE);
     opacity(1-forestLight(elapsed),()=>rect(g,0,0,W,H,'#000'))
   }
 }
 else if(t<16.28)lost(t-4.15);
 else if(t<23)bridge(t-16.28);
 else if(t<30)home(12.13+(t-23)*5.42/7);
 else if(t<37.2)seasons(17.55+(t-30)*6.15/7.2);
 else if(t<44.7)nursery(t-37.2);
 else if(t<50.5)woodland(t-44.7);
 else if(t<58.8)oakWalk(t-50.5);
 else if(elapsed<CHAPTER)guide(t-58.8);
 else reveal(Math.min(STOP,elapsed));
 for(const cue of cues){
   const [a,b,text,lines,card]=cue;
   if(elapsed<a||elapsed>b)continue;
   if(card)openingLine(small?lines:[text],elapsed,a,b,card);
   else caption(small?lines:[text],elapsed,a,b)
 }
 if(controls&&elapsed>=STOP-.65&&elapsed<=STOP)cta('Continue',chapterKey(),range(elapsed,STOP-.65,STOP-.16),over);
 g.restore();
}

 prepareActors();nestActors();if(!endingOnly)seasonTextures();
 // Only the actors, the small oak light and the den are needed once the player steps onto the trail.
 function release(){
   phases.length=0;grove.length=0;treetops.clear();moonPhase=null;
   for(const key of Object.keys(images))if(key!=='cast'&&key!=='den')delete images[key];
 }
 return {draw,size,replyToCinder,chapterKey,PRELUDE,forestLight,CHAPTER,STOP,cues,release,quietOak,anxiousFox,joyfulKit,mother,denEnding}
}

