// A bound spread on desktop, a single column with paired passages on phones.
// All printing and the leaf edges share a single surface, separate from the rigid cover.
function cover(){
 const {x,y,end}=sheetBounds(),w=W-2*x,h=end-y;
 g.save();g.shadowColor='#000e';g.shadowBlur=24;g.shadowOffsetY=10;
 box(g,x-16,y-10,w+32,h+31,18,'#301c23','#a26236',2.3);g.restore();
 box(g,x-12,y-6,w+24,h+24,14,'#593137','#e9ae5b',1.3);
 box(g,x-7,y-3,w+14,h+18,11,'#321f26','#ad7541',1.3);
}
function volumePaper(y,h,x){
 const w=W-2*x,m=W/2,end=y+h;
 for(const side of (small?[1]:[-1,1])){
   g.save();g.translate(small?x:m,y);g.scale(side,1);
   const span=small?w:w/2;
   const edge=(d,b)=>{
     g.beginPath();g.moveTo(0,d);g.lineTo(span-9+b,d);
     g.quadraticCurveTo(span+b,d,span+b,d+9);
     g.lineTo(span+b,h+d-9);g.quadraticCurveTo(span+b,h+d,span-9+b,h+d);
     g.lineTo(0,h+d);g.closePath()
   };
   for(let i=4;i>0;i--){
     edge(i*1.8,i*1.08);g.fillStyle=i%2?'#b08856':'#dabb82';g.fill();g.strokeStyle='#85633c';g.lineWidth=1;g.stroke()
   }
   const p=g.createLinearGradient(0,0,span,0);
   for(const [t,c] of [[0,small?'#e4bf85':'#956238'],[.018,small?'#f0d8a2':'#d0a470'],[.058,'#efd7a2'],[.128,'#ffedc4'],[.55,'#fff2d3'],[.9,'#fae8bf'],[.984,'#efd4a1'],[1,'#dcad6b']])p.addColorStop(t,c);
   edge(0,0);g.fillStyle=p;g.fill();g.clip();
   rect(g,0,0,span,87,ink(0,88,'#ce9e5f44','#ce9e5f00'));
   rect(g,0,h-58,span,58,ink(h-58,58,'#a76e3700','#b886475f'));
   const col='#a068377a';
   line(g,[small?16:0,15,span-28,15,span-14,29,span-14,h-29,span-28,h-15,small?16:0,h-15],col,1.35);
   if(small)line(g,[16,15,16,h-15],col,1.35);
   for(const v of [25,h-25]){
     shine(g,span-24,v,6,'#986b39');
     if(small)shine(g,27,v,5,'#986b39')
   }
   g.restore()
 }
 if(!small){
   line(g,[m-.7,y,m-.7,end+7],'#522d1dc9',1.8);
   line(g,[m+1.2,y,m+1.2,end+6],'#ffde968a',1.2);
 }
}
// Project the completed paper once when turning a page. Shift columns of
// ink with the paper, including its border, type, illustrations and rules.
function curvedSheet(){
 const {x}=sheetBounds(),w=canvas.width,h=canvas.height;
 const scale=w/W,dy=h/H,margin=x*scale;
 const image=g.getImageData(0,0,w,h),px=image.data,stride=w*4;
 const half=w/2,reach=half-margin;
 for(let col=Math.max(0,Math.floor(margin)-Math.ceil(7*scale));col<w-margin+7*scale;col++){
   const u=clamp(small?(col-margin)/(2*reach):Math.abs(col+.5-half)/reach);
   const drop=small?3.8*pow(1-u,6)+1.8*u*u-1.7*sin(PI*u):
      11.2*pow(1-u,7)+2*u*u-2.7*sin(PI*u);
   const shift=drop*dy,nd=Math.floor(shift),mixAmount=shift-nd;
   const bottom=shift>=0,step=bottom?-stride:stride;
   const first=bottom?h-22:22;
   let dest=first*stride+col*4;
   for(let j=0;j<h-44;j++,dest+=step){
     const src=dest-nd*stride,other=src-stride;
     for(let k=0;k<4;k++)px[dest+k]=px[src+k]+(px[other+k]-px[src+k])*mixAmount
   }
 }
 const out=makeCanvas(w,h);out.getContext('2d').putImageData(image,0,0);return out
}

function ribbonMark(){
 const {x,y}=sheetBounds();
 const rx=small?W-x-78:W-x-64;
 poly(g,[rx-13,y-6,rx+14,y-6,rx+14,y+66,rx+1,y+56,rx-13,y+66],'#733727','#753629',2);
 poly(g,[rx-11,y-5,rx+12,y-5,rx+12,y+61,rx,y+53,rx-11,y+61],'#9c3b29');
 line(g,[rx-9,y-5,rx-9,y+56],'#e79247',1);line(g,[rx+10,y-5,rx+10,y+56],'#e79247',1);
 shine(g,rx,y+28,9,'#ffd571')
}
function marginalArt(t,x,y){
 g.save();g.translate(x,y);
 const p=t.place;
 if(p==='Glasswater'){
   for(let i=0;i<3;i++)line(g,[-28+i*5,13+i*7,-20,10+i*7,-8,14+i*7,6,10+i*7,17,13+i*7,27-i*4,9+i*7],'#397678',2.9);
   coin(0,-9,1.34);shine(g,19,-20,7,'#b27726')
 }else if(p.includes('Wick')){
   g.scale(.72,.72);wick(0,0,.34)
 }else if(p==='The gate')drawActor(g,'cinder',-31,-40,62,76);
 else if(p==='Coinax')drawActor(g,'coinax',-38,-33,76,68);
 else if(p.includes('Pip'))drawActor(g,'pip',-30,-35,60,70);
 else if(p==='The Old Oak'||p==='The forest path')drawActor(g,'cub',-36,-29,75,57);
 else if(t.body.includes('crown'))showTick(g,.4,-33,35,68,true,false,'smirk');
 else if(p==='The summit')drawActor(g,'mother',-40,-26,80,52);
 else drawActor(g,p==='The Hollow'?'calm':'wind',-36,-38,74,74);
 g.restore()
}
// Keep the journey in sequence. Balance the entries so a final lesson never
// needs an otherwise empty spread. Use a chapter break when it fits.
const volume={index:0,time:0,turnAt:-1,leaf:null,old:null,under:null,dir:1,metrics:''};
function spreads(){
 const notes=passages();
 if(volume.notes===notes)return volume.chapters;
 const out=[];
 function chapter(entries){
   const n=Math.ceil(entries.length/6);
   for(let i=0;i<n;i++){
     const a=Math.floor(i*entries.length/n),b=Math.floor((i+1)*entries.length/n);
     out.push(entries.slice(a,b))
   }
 }
 const gate=notes.findIndex(n=>n.place==='The gate');
 if(gate>=4&&notes.length-gate>=4&&Math.ceil(gate/6)+Math.ceil((notes.length-gate)/6)===Math.ceil(notes.length/6)){
   chapter(notes.slice(0,gate));chapter(notes.slice(gate))
 }else chapter(notes);
 volume.notes=notes;
 return volume.chapters=out.length?out:[[]]
}
const leafCount=()=>spreads().length;
const bookRows=()=>spreads()[volume.index]||[];

function copyStage(){
 const sheet=makeCanvas(canvas.width,canvas.height);
 sheet.getContext('2d').putImageData(g.getImageData(0,0,canvas.width,canvas.height),0,0);
 return sheet
}
function beginBook(){
 Object.assign(volume,{index:0,time:low?2:0,turnAt:-1,old:null,leaf:null,under:low?null:copyStage(),metrics:''})
}
function turnBook(n){
 const to=clamp(n,0,leafCount()-1);
 if(to===volume.index)return;
 const v=volume,focus=document.activeElement;
 v.old=low?null:v.leaf;v.leaf=null;v.dir=Math.sign(to-v.index);v.index=to;
 v.time=Math.max(1.9,v.time);v.turnAt=v.time;v.under=null;
 sound.score.fx('page-turn',0,0,v.dir===1?1:.96);
 paint();
 if(focus===$('prev')&&focus.disabled)$('next').focus({preventScroll:true});
 if(focus===$('next')&&focus.disabled)$('prev').focus({preventScroll:true})
}
function bookKey(e){
 const n=volume.index;
 const dest={PageUp:n-1,PageDown:n+1,ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:leafCount()-1}[e.code];
 if(dest===undefined)return false;
 e.preventDefault();if(!e.repeat)turnBook(dest);return true
}
function sheetBounds(){
 const x=small?23:43,y=small?65:76,end=H-(small?101:95);
 const first=y+(small?68:71),body=end-first-(small?21:23);
 return {x,y,end,first,body}
}
// Minimize widows without putting a single caption on the next page.
function noteLines(s,width,sz){
 g.font=sz+'px Leaves,Georgia,serif';
 const words=s.split(' ');
 const wrap=limit=>{
   const lines=[''];
   for(const bit of words){
     const i=lines.length-1,test=(lines[i]+' '+bit).trim();
     if(lines[i]&&g.measureText(test).width>limit)lines.push(bit);else lines[i]=test
   }
   return lines
 };
 let lines=wrap(width);
 if(lines.length>1&&g.measureText(lines[lines.length-1]).width<width*.32){
   for(const f of [.94,.89,.84,.79,.74]){
     const other=wrap(width*f);
     if(other.length>lines.length)break;
     lines=other;
     if(g.measureText(lines[lines.length-1]).width>width*.48)break
   }
 }
 return lines
}
function rowLayout(t,n,a,b){
 const q=noteLines('“'+t.body+'”',a,n);
 const r=noteLines((small?'In trading   ·   ':'')+t.example,b,n);
 const d=t.decision?(small?21:18):0,lineH=n*(small?1.16:1.19);
 const textHeight=small?lineH*(q.length+r.length)+d+7:
     Math.max(q.length*lineH+d,r.length*lineH);
 const height=textHeight+(small?34:32);
 return {t,q,r,n,d,lineH,height}
}
// All rows can borrow space from shorter neighbors on the same spread.
function planRows(rows,a,b,body){
 let blocks,used;
 for(let n=small?21.5:18.5;n>=15;n-=.5){
   blocks=rows.map(t=>rowLayout(t,n,a,b));
   used=blocks.reduce((sum,p)=>sum+p.height,0);
   if(used<=body||n===15)break
 }
 let slack=body-used;
 const baseline=body/Math.max(5,rows.length);
 // Equalize until only the longest entries need extra room.
 for(const p of [...blocks].sort((a,b)=>a.height-b.height)){
   const request=Math.max(0,baseline-p.height);
   const give=Math.min(slack,request);
   p.height+=give;slack-=give
 }
 if(slack>0){
   const more=Math.min(20,slack/blocks.length);
   for(const p of blocks)p.height+=more;
   slack-=blocks.length*more
 }
 return {blocks,offset:slack/2}
}
// Stamp the connectors after bending the paper so the arrows stay horizontal.
function pairMark(ctx,cy){
 ctx.save();ctx.translate(W/2,cy);
 const bronze='#916133',dark='#22574f';
 const shaft=[-27,0,23,0];
 line(ctx,shaft,'#ffebba',4.8);
 line(ctx,shaft,dark,2.2);
 poly(ctx,[-32,0,-26,-5,-21,0,-26,5],bronze,'#f6d498',1.3);
 poly(ctx,[14,-7,30,0,14,7,18,0],dark,'#f5d79c',1.2);
 ctx.restore()
}
function typesetPassage(p,top,left,right,aw,rw,iconWidth){
 const {q,r,n,t,lineH,d,height}=p;
 const dark='#342728',maroon='#853725',teal='#1d534f';
 const x=left+iconWidth;
 const lines=(a,l,y,w,col)=>{
   a.forEach((s,i)=>word(s,l,y+i*lineH,n,col,'left',w,'serif'))
 };
 if(small){
   const stack=(q.length+r.length)*lineH+d+7;
   const yy=top+(height-stack-24)/2;
   g.save();g.translate(left+22,yy+27);g.scale(.59,.59);marginalArt(t,0,0);g.restore();
   word(t.place,x,yy+10,19.5,maroon,'left',aw*.44);
   word(t.topic,W-left,yy+10,18.5,teal,'right',aw*.54);
   const qy=yy+24+lineH*.5;
   lines(q,x,qy,aw,dark);
   if(d)word(t.decision,x,qy+q.length*lineH-lineH/2+d*.49,17.5,teal,'left',aw);
   lines(r,left,qy+q.length*lineH+d+7,rw,teal);return
 }
 const blockH=Math.max(lineH*q.length+d,lineH*r.length);
 const yy=top+(height-blockH-22)/2;
 const base=yy+22+lineH*.5;
 g.save();g.translate(left+iconWidth*.415,top+height*.5);g.scale(.77,.77);marginalArt(t,0,0);g.restore();
 word(t.place,x,yy+8,16.5,maroon,'left',aw);
 lines(q,x,base,aw,dark);
 if(d)word(t.decision,x,base+lineH*(q.length-.5)+d*.5,15.5,teal,'left',aw);
 word(t.topic,right,yy+8,16.5,teal,'left',rw);
 lines(r,right,base,rw,dark)
}
function paintPaper(){
 const {x,y,first,end,body}=sheetBounds(),m=W/2,rows=bookRows(),h=end-y;
 const mid=small?m:(m+x)/2;
 const left=x+(small?35:33),right=m+46,iconWidth=small?54:67;
 const aw=(small?W-left:m-46)-left-iconWidth,rw=small?W-2*left:W-x-35-right;
 const begin=x+(small?18:16),finish=W-begin;
 volumePaper(y,h,x);
 const {blocks,offset}=planRows(rows,aw,rw,body);
 const dark='#342728';
 // Center the visible ink between the inner frame and the first rule.
 // Warp the headings with the paper so the two margins stay equal.
 const bandMid=(y+15+first-1)/2;
 const mx=mid-(small?138:143);
 showTick(g,.22,mx,bandMid+(small?25:24),small?54:52,aura()===5,false,'smirk');
 g.save();g.font='bold 32px Dawn,Georgia,serif';g.fillStyle=dark;
 g.textAlign='center';g.textBaseline='alphabetic';
 const heading=(label,center)=>{
   const metrics=g.measureText(label);
   const offset=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
   g.fillText(label,center,bandMid+(Number.isFinite(offset)?offset:10),278)
 };
 heading('Tick’s hot takes',mid+26);
 if(!small)heading('In trading',W-mid);
 g.restore();
 line(g,[begin+13,first-1,finish-13,first-1],'#9f6536ac',1.45);
 if(!small)shine(g,m,first-1,6,'#ffe4a1');
 const connectors=[];
 let top=first+offset;
 for(const [i,p] of blocks.entries()){
   if(i%2===1)rect(g,begin,top,finish-begin,p.height,'#ae6b2110');
   if(i||offset>4)line(g,[begin+6,top,finish-6,top],'#97602862',1.25);
   typesetPassage(p,top,left,right,aw,rw,iconWidth);
   if(!small)connectors.push(top+p.height*.5+4);
   top+=p.height
 }
 if(offset>4)line(g,[begin+6,top,finish-6,top],'#97602862',1.25);
 return connectors
}

// Cache only the two sides needed for the current turn. Rebuild on resize.
function prepareSpread(){
 const key=[canvas.width,canvas.height,W,H].join();
 if(volume.metrics!==key){
   if(volume.metrics)volume.under=null;
   volume.metrics=key;volume.old=volume.leaf=null
 }
 if(!volume.leaf){
   g.save();g.clearRect(0,0,W,H);
   const connectors=paintPaper();g.restore();
   volume.leaf=curvedSheet();g.clearRect(0,0,W,H);
   if(connectors.length){
     const paper=volume.leaf.getContext('2d');
     paper.save();paper.scale(volume.leaf.width/W,volume.leaf.height/H);
     for(const y of connectors)pairMark(paper,y);
     paper.restore()
   }
 }
}
function turnLeaves(){
 const v=volume,progress=range(v.time-v.turnAt,0,.72);
 if(!v.old||low||progress===1){
   v.old=null;g.drawImage(v.leaf,0,0,W,H);return
 }
 const {x,y,end}=sheetBounds(),m=W/2,spine=small?x:m;
 const forward=v.dir===1,first=progress<.5;
 const source=small?(forward?v.old:v.leaf):(first?v.old:v.leaf);
 const side=small?1:first?v.dir:-v.dir;
 const span=W-spine-x;
 const k=small?(forward?1-progress:progress):Math.abs(mix(1-2*progress,cos(PI*progress),.52));
 const curl=small?sin(progress*PI):sin((first?progress:1-progress)*PI);
 const dx=v.leaf.width/W,dy=v.leaf.height/H;
 function base(im,start,w){g.drawImage(im,start*dx,0,w*dx,im.height,start,0,w,H)}
 if(small)base(forward?v.leaf:v.old,0,W);
 else{base(forward?v.old:v.leaf,0,m);base(forward?v.leaf:v.old,m,m)}
 const edge=spine+side*k*span;
 g.save();
 g.beginPath();g.rect(x-2,y-24,W-2*x+4,end-y+41);g.clip();
 const cast=g.createLinearGradient(edge,0,edge+side*58,0);
 cast.addColorStop(0,'rgba(48,23,8,'+(.36*curl)+')');cast.addColorStop(1,'rgba(48,23,8,0)');
 rect(g,edge,y,side*58,end-y+5,cast);
 // Project vertical strips of the illustrated leaf as it lifts at the binding.
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(k*span>=1){
   const bands=56;
   for(let i=0;i<bands;i++){
     const u=i/bands,du=(i+1)/bands;
     const px=spine+side*span*(side>0?u:du);
     const x0=spine+side*span*k*(side>0?u:du);
     const rise=curl*(12*sin(PI*u)+5*u);
     g.drawImage(source,px*dx,(y-4)*dy,span*dx/bands,(end-y+17)*dy,x0,y-4-rise,k*span/bands+.57,end-y+17+rise*1.3)
   }
   const wash=g.createLinearGradient(spine,0,edge,0);
   wash.addColorStop(0,'rgba(89,43,9,'+(.31*curl)+')');
   wash.addColorStop(.65,'rgba(255,252,215,'+(.33*curl)+')');
   wash.addColorStop(1,'rgba(87,45,12,'+(.12*curl)+')');
   rect(g,spine,y,side*k*span,end-y+4,wash);
   line(g,[edge,y+6,edge,end-4],'#f8d898',1.8)
 }
 g.restore()
}
function bookGlints(t){
 if(low||t>1.86)return;
 const {x,y,end}=sheetBounds();
 // Brief flecks of light along the gilt edges, away from the lines of type.
 for(let i=0;i<24;i++){
   const side=i%2===0?1:-1,outer=i%3!==0;
   const z=(t-.1-jitter(i+40)*.86)/(.56+.26*jitter(i+100));
   if(z<=0||z>=1)continue;
   const blink=sin(z*PI),reach=small?19:34;
   const xx=outer?(side===1?W-x:x)+side*(jitter(i+74)-.25)*reach+5*sin(z*2.3+i):
     x+(W-2*x)*jitter(23+i);
   const yy=(outer?mix(y+60,end-26,jitter(i+75)):i%2?end+17:y+12)-z*32;
   const radius=(6+jitter(i+24)*9)*blink;
   glow(g,xx,yy,3.7*radius,i%4?'#ffc35d':'#a8ffeb',.47*blink);
   g.save();g.globalAlpha*=blink;shine(g,xx,yy,radius,i%4?'#ffde75':'#a2f7e6');shine(g,xx,yy,radius*.65,'#fffce9');g.restore()
 }
}
function showTakes(){
 const v=volume,enter=low?1:range(v.time,0,.76);
 if(v.under&&enter<1){g.save();g.globalAlpha=1-range(v.time,0,.58);g.drawImage(v.under,0,0,W,H);g.restore()}
 else v.under=null;
 g.save();g.globalAlpha*=enter;
 rect(g,0,0,W,H,'#010a15ba');
 word(bookTitle,W*.5,small?30:33,small?36:40,'#fff0c9','center',W-80,'title');
 cover();turnLeaves();ribbonMark();
 const by=H-(small?41:40),gap=small?13:16,ww=151,hh=small?63:43;
 const count=leafCount(),left=small?30:65;
 const total=2*ww+(small?132:143)+gap*2;
 const origin=small?W-left-total:(W-total)/2;
 endButton('action','Close book',left,by,small?164:146,hh);
 endButton('prev',small?'Previous':'Previous page',origin,by,ww,hh,false,v.index>0);
 word((small?'':'Page ')+(v.index+1)+' of '+count,origin+total/2,by,small?22:17,paper,'center',small?130:141);
 endButton('next','Next page',origin+total-ww,by,ww,hh,true,v.index<count-1);
 g.restore();bookGlints(v.time);
 announce([bookTitle,'Page '+(v.index+1)+' of '+count,...bookRows().map(t=>[t.place,t.body,t.decision,'In trading. '+t.topic,t.example].filter(Boolean).join(' '))].join('. '))
}

