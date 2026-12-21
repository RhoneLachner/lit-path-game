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

