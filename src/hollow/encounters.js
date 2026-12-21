// Wick and the lamps use the same low-resolution shapes and world transform as Pip.
const wickWing=t=>low?.95:.86+.13*cos(t*8);
function wick(x,y,t){
 const edge='#111931',jade='#408789',rim='#aaf8c9',copper='#d58e45';
 g.save();g.translate(x,y+sin(t*3)*3);
 for(const side of [-1,1]){
   g.save();g.scale(side,1);
   const flap=wickWing(t);
   g.scale(flap,1);
   poly(g,[4,3,26,3,34,12,27,24,26,37,19,28,13,23,5,23],jade,edge,2.4);
   line(g,[28,11,24,23,25,31,17,21,8,19],rim,1.8);
   poly(g,[4,1,11,-12,27,-24,39,-27,46,-24,40,-16,38,-4,30,7,22,11,7,7],'#21737b',edge,2.4);
   poly(g,[8,1,17,-12,40,-25,34,-15,31,-5,23,6,15,6],'#84d2af');
   line(g,[8,-4,27,-21,42,-25,36,-15,35,-6,30,2],'#d2ffca',2);
   oval(g,24,-7,6,7,edge);oval(g,24,-7,4.5,5.5,copper);oval(g,24,-7,3,4,edge);rect(g,23,-9,2,2,rim);
   line(g,[5,-12,10,-22,17,-27],edge,3.4);line(g,[5,-12,10,-22,17,-27],gold,1.45);
   oval(g,17,-27,2.4,2.4,gold);glow(g,17,-27,10,'#ffb433',.54);g.restore()
 }
 poly(g,[-8,5,8,5,6,19,0,27,-6,19],'#78472d',edge,2);
 line(g,[-6,15,0,17,6,15],gold,2);
 poly(g,[-13,5,-7,3,6,3,13,6,9,10,9,14,4,13,0,17,-6,12,-11,13,-10,9],'#fff0bb',edge,1.6);
 poly(g,[-13,-8,-9,-15,-3,-14,0,-18,3,-14,9,-15,13,-8,12,0,6,6,-6,6,-12,0],copper,edge,2.2);
 poly(g,[-11,-7,-4,-10,0,-6,4,-10,11,-7,9,0,3,4,-3,4,-9,0],edge);
 for(const side of [-1,1]){
   oval(g,side*5,-4,2.6,4,'#bffff7');rect(g,side*5-1,-6,1.8,4,'#245c67')
 }
 shine(g,0,11,5,'#e29f32');g.restore()
}
// The Lookout uses the original stone and bronze lamp from the landscape.
// The post is present throughout the approach, even before Wick flies in.
function wickPost(l,u){
 const x=306,y=928,lit=wickCount(),on=lit>=3;
 g.save();g.translate(x,y);g.scale(1.07,1.07);
 oval(g,0,42,40,8,'#24103978');
 g.save();
 g.translate(-571,-842);
 const cap=[[534,879],[541,862],[548,861],[549,847],[571,839],[592,845],[595,860],[601,864],[604,883],[594,889],[551,887]];
 g.beginPath();g.moveTo(...cap[0]);for(const [a,b] of cap)g.lineTo(a,b);g.closePath();g.clip();
 terrain(g,533,837,73,54,533,837,73,54);g.restore();
 g.save();g.scale(1.15,1.15);postLantern(0,2,on?2:-1,u);g.restore();
 if(lit){
   glow(g,0,-15,40+lit*12,'#ffb12a',lit*.23);
   for(let j=0;j<Math.min(3,lit);j++)shine(g,(j-1)*8,-13-abs(j-1)*5,5,'#fffcd6')
 }
 g.restore()
}
function wickPose(l){
 // Wick is left of the lamp. Keep the sparks attached to the moving wings.
 const r=l.step==='pace'?range(legFraction(),.66,1):1;
 return {x:201+(small?12:-25)*(1-r),y:927-33*(1-r),r}
}
function lookout(l,u){
 const {x,y,r}=wickPose(l);
 if(r<.01)return;
 g.save();g.globalAlpha=r;
 wick(x,y,u);
 if(gathering()&&!held&&wickCount()===0)greeting(x,y-34,speakers.wick);
 // One spark rides each wingtip. The same four sparks remain visible
 // through pauses, the final offer and the choice to leave one behind.
 const tips=[[-44,-23],[-26,34],[44,-23],[26,34]];
 for(const [i,[dx,dy]] of tips.entries()){
   const last=i===3;
   const taken=last&&l.marks[3]===false;
   const k=last?(taken?range(S.age+(l.wickAge||0),0,.56):0):range(l.charge,lightsAt[i-1]||0,lightsAt[i]);
   if(k>=1||low&&k>0)continue;
   const sx=x+dx*wickWing(u),sy=y+dy+sin(u*3)*3;
   const tx=306+(i%3-1)*8,ty=911;
   const arc=(dy<0?48:75)+(dx>0?12:0);
   const a=mix(sx,tx,k),b=mix(sy,ty,k)-arc*sin(k*PI);
   const focus=last&&l.step==='offer';
   const size=(focus?10:7)+.65*sin(4*u+i)-2*k;
   if(k>0)for(let n=1;n<=4;n++){
     const q=Math.max(0,k-.026*n);
     oval(g,mix(sx,tx,q),mix(sy,ty,q)-arc*sin(q*PI),2.4-.42*n,2.4-.42*n,'#ffdd86c9')
   }
   glow(g,a,b,focus?27:19,'#ffad23',.94);
   shine(g,a,b,size+1.5,'#7a390e');shine(g,a,b,size,gold);shine(g,a,b,size*.68,'#ffffe6')
 }
 g.restore()
}

// The pool keeps the waterfall and left bank of the overview. Open water
// continues downstream under all three landing targets.
function drawPool(){
 g.save();g.imageSmoothingEnabled=true;
 // Match the width of the water only. Stones and input share stoneView().
 const span=Math.max(640,W/2);
 g.drawImage(poolImage,-span/2,0,span,span*.6);
 g.save();g.translate(-span/2,0);g.scale(span/640,span/640);
 glasswater(S.clock,true);
 g.restore();
 const depth=g.createLinearGradient(0,218,0,382);
 depth.addColorStop(0,'#03182a00');depth.addColorStop(1,'#05142d93');
 g.fillStyle=depth;g.fillRect(-span/2,218,span,166);
 g.restore()
}
function poolRock(x,y,z){
 g.save();g.translate(x,y);g.scale(z*1.82,z*1.82);
 oval(g,0,0,13,3.3,'#041d30c9');
 ring(g,0,0,14,.23,'#86e9ee',.62,.65);
 g.translate(-326,-1131);
 g.beginPath();
 for(const [a,b] of [[315,1129],[318,1124],[322,1121],[327,1120],[332,1122],[337,1126],[339,1130],[334,1131],[327,1132],[317,1131]])g.lineTo(a,b);
 g.closePath();g.clip();terrain(g,313,1119,29,16,313,1119,29,16);g.restore()
}
function poolLife(u){
 const pulse=low?.5:(u*.54)%1;
 for(const d of [-1,1]){
   const t=u*1.4+d;
   moth(g,d*(163+4*sin(t)),155+4*cos(t*1.3),1.08,t,.25*d,d>0?'#ffa743':'#4be2fc');
   moth(g,d*(187+5*sin(t*1.14)),112+6*sin(t*.7),.88,t+.3,.5*d,'#ffcf52')
 }
 for(let k=0;k<83;k++){
   const x=(jitter(37*k+2)-.5)*403,y=93+174*jitter(k+80);
   const phase=(pulse+jitter(k+52))%1;
   if(abs(x)<116&&y<196)continue;
   if(phase<.44)line(g,[x,y+phase*21,x+5,y+phase*21,x+11,y+phase*21-2],'#8eeaff5c',1);
   const t=sin(3*u+k*13);if(t>.74)shine(g,x,y,(t-.74)*10,'#cdf9ff')
 }
}
// All seven leaves remain visible and can be counted indefinitely. Never
// distinguish the selected leaf before the traveler commits to a jump.
function riverLeaf(x,y,a,z=1){
 g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);
 glow(g,0,0,18,'#fc8b29',.38);
 line(g,[-14,-5,-10,-5,-6,-3],'#dbffffa0',1);
 line(g,[-15,6,-11,5,-7,3],'#b3f7ff8a',1);
 poly(g,[-7,0,-4,-4,1,-5,8,-2,10,0,6,2,3,5,-3,4],'#f88830','#582638',2);
 poly(g,[-5,0,0,-4,6,-3,9,0,3,0],'#ffca54');
 line(g,[-10,1,-3,0,4,-1],'#ffe9a0',1.5);g.restore()
}
function whirlpool(u,count,eddy){
 const r=29+count*2;
 g.save();g.translate(eddy.x,eddy.y);g.scale(-eddy.dir,.66);
 oval(g,0,0,r+6,r+6,'#02253893');
 for(let i=0;i<4;i++){
   const pts=[];
   for(let j=0;j<=38;j++){
     const a=u*1.2+i*PI/2+j*.12,h=4+r*j/38;
     pts.push(cos(a)*h,sin(a)*h)
   }
   line(g,pts,i%2?'#57c4d9a0':'#2f9cbdc0',4.5);
   line(g,pts.slice(38,68),'#b7fbffdf',1.25)
 }
 oval(g,0,0,8,8,'#031630');g.restore()
}
function leafPreview(l,u){
 const water=bend(l);
 if(water.eddy)whirlpool(u,water.whirl,water.eddy);
 if(l.step!=='jump')return;
 const f=low?1:range(S.age,0,2.2);
 for(const leaf of water.leaves){
   const {side,slot,count}=leaf;
   if(side===-1){
     const {x,y,dir}=water.eddy,ang=-dir*u*.86+slot*TAU/count;
     riverLeaf(x+(20+count*2)*cos(ang),y+(14+count*1.25)*sin(ang),ang-dir*PI/2,.9);
   }else{
     const start=.22+.16*slot;
     const [x,y]=leaf.at(mix(start,1,f));
     riverLeaf(x+sin(u*1.9+slot)*1.85,y+sin(2*u+slot*2.1)*2,1.22+side*.62+sin(u+slot)*.3,count>3?.89:.98)
   }
 }
}
function currentStones(l,u){
 const picking=l.step==='jump';
 const start=low?0:sin(u*2)*1.1;
 stoneCopy(0,271,0,1.25);
 for(let i=0;i<2;i++){
   const d=pathSign(i),x=d*stoneX,id=i?'risk':'safe';
   const hi=picking&&(hover===id||document.activeElement===$(id));
   const col=hi?gold:mint;
   stoneCopy(x,stoneY,0,1.07);
   if(picking){
     if(hi)glow(g,x,stoneY-3,56,'#ffc44c',.64);
     ring(g,x,stoneY+1,43,.35,'#152540',.95,3);
     ring(g,x,stoneY+1,43,.35,col,1,1.6);
     const label=i?'Right':'Left',cy=stoneY+33+start;
     floatingLabel(x,cy,[label],hi?gold:paper,false)
   }
 }
}
function poolCoin(x,y,u,alpha=1){
 g.save();g.globalAlpha*=clamp(alpha);
 glow(g,x,y,29,'#ffac18',.67);ring(g,x,y+10,17,.26,'#eaffe8',.82,1.2);
 coin(x,y+sin(u*2.8)*1.4,1.06);shine(g,x+7,y-9,3+sin(u*5),'#ffffd0');g.restore()
}
function glideCoin(l,u){
 const water=bend(l),path=water.leaves[water.selected],d=pathSign(path.side),x=d*stoneX,y=stoneY-18,t=S.age;
 if(l.step==='jump')poolCoin(...path.at(0),u);
 if(l.step==='air'){
   const f=range(t,.38,2.54);
   const [a,b]=path.at(f),caught=l.pending.hit?range(t,2.49,2.84):0;
   const finish=range(f,.81,1);
   if(path.side<0&&t>1.76){
     const fade=range(t,1.76,2.56);
     g.save();g.translate(a,b);g.scale(1-.94*fade,1-.94*fade);poolCoin(0,0,u,1-fade);g.restore()
   }else poolCoin(mix(a,x,finish),mix(b,y,finish)-32*caught,u,1-caught)
 }
 if(l.step==='tempt')poolCoin(x,y,u);
 if(l.step==='releaseCoin'){
   const f=range(t,0,riverSpans.releaseCoin);
   poolCoin(x+d*61*range(f,0,.44),y+96*f,u,1-range(f,.64,1))
 }
 if(l.step==='pursuit'){
   const f=range(t,.74,1.18);
   if(f<1)poolCoin(x,y-24*f,u,1-f);
   burst(g,x,y-12,(t-.78)/.82,gold,17,32)
 }
}
function waterParty(l,u){
 const step=l.step,t=S.age,d=l.pending?pathSign(l.pending.side):1;
 const camera=step==='transfer'&&!low?range(t,.24,1.24):0;
 const travelY=step==='transfer'&&!low?128:0;
 const hop=step==='jump'?0:step==='air'?range(t,0,.7):step==='transfer'?1-range(t,0,1):1;
 const kitHop=step==='jump'?0:step==='air'?range(t,.14,.82):step==='transfer'?1-range(t,.1,1.15):1;
 const away=step==='pursuit'?cycle(t,0,.84,1.33,2.24):0;
 const x=mix(-17,d*stoneX-18,hop)-2*d*stoneX*away,y=mix(271-travelY,stoneY,hop)+travelY*camera;
 const fx=mix(21,d*stoneX+22,kitHop),fy=mix(275-travelY,stoneY+4,kitHop)+travelY*camera;
 const jump=low?0:sin(PI*hop)*26+sin(PI*away)*35;
 const cubJump=low?0:sin(PI*kitHop)*22+(((step==='receipt'||step==='keepOrRisk')&&l.pending.hit)?sin(PI*clamp(t/.57))*13:0);
 const solo=abs(fx-x)>glowRadius()*.78;
 const dir=step==='jump'?(hover==='safe'?-1:1):step==='air'&&t<.7||step==='pursuit'&&t>1.12?d:-d;
 const scale=.88,armX=19,armY=-15;
 const r=glowRadius()*.78;
 ring(g,x,y,r,.44,solo?red:gold,.85,1.2);
 for(let k=0;k<5;k++)shine(g,x+cos(u*.29+k*TAU/5)*r,y+.44*sin(u*.29+k*TAU/5)*r,2.4,'#ffed99');
 if(step==='tempt'){
   const dest=-d*stoneX-18,hi=hover==='risk'||document.activeElement===$('risk');
   // A landing outline shows the cub outside the light even on a touch display.
   ring(g,dest,stoneY,r,.44,red,hi?.96:.67,hi?2:1.4);
   for(let i=1;i<12;i++){
     const f=i/12;
     oval(g,mix(x,dest,f),y-15-sin(PI*f)*48,hi?2.3:1.8,hi?gold:'#ffe9a7')
   }
 }
 drawTraveler(g,u+31,{
   x,y,dx:0,dy:0,a:true,look:dir,scale,across:.74,strength:0,stride:0,bounce:sin(u*2)*.44,armX,armY,
   gust:0,jumpY:jump,reach:0,turn:false,lantern:[x+dir*armX*scale,y+armY*scale-jump],unlit:false
 });
 kit(fx,fy,solo?-d:-1,false,!solo,.79,u,0,cubJump);
 if(solo)tag(fx,fy-40,'!',red,13);
 if((step==='receipt'||step==='keepOrRisk')&&(l.pending.hit||l.pending.chased)){
   burst(g,x,y-33,t/1.04,gold,15,42);
   if(t<1.15&&!low){g.save();g.globalAlpha=1-range(t,.69,1.15);coin(x,y-62-28*range(t,0,1.15),.9);g.restore()}
 }
}
// Move the old ledge down the screen as the pair advance to the next pool.
// The new foreground rock is the landing surface for both jump arcs.
function shiftPool(l,u){
 const camera=range(S.age,.24,1.24);
 const t=128*camera;
 g.save();g.translate(0,t);
 if(camera<.77)currentStones(l,u);
 g.restore();
 stoneCopy(0,143+t,0,1.25);
 if(camera>.15){
   for(const d of [-1,1])stoneCopy(d*stoneX,80+t,0,1.07)
 }
 waterParty(l,u)
}
function limitMark(x,y,scale,l){
 const ink=l.overLimit?red:gold;
 poly(g,[x,y-3*scale,x+5*scale,y+3*scale,x-5*scale,y+3*scale],ink)
}
function drawCurrent(l){
 const u=low?0:S.clock;
 // The water painting ends at y=768. Clear the translucent control area
 // on every frame so the last decision cannot show through on tall screens.
 if(H>768)rect(g,0,768,W,H-768,'#081928');
 g.save();g.translate(W/2,0);g.scale(2,2);g.imageSmoothingEnabled=false;
 drawPool();
 poolLife(u);
 g.restore();
 const {left,top,scale}=stoneView();
 g.save();g.translate(left,top);g.scale(scale,scale);g.imageSmoothingEnabled=false;
 if(l.step==='transfer'&&!low){shiftPool(l,u);g.restore();return}
 if(!l.bend){poolRock(75,119,.61);poolRock(-77,119,.64)}
 else{
   const d=-bend(l).eddy.dir;
   poolRock(d*122,120,.58);
   if(l.bend===4)poolRock(d*138,139,.43)
 }
 currentStones(l,u);
 leafPreview(l,u);
 glideCoin(l,u);
 waterParty(l,u);
 g.restore();
 if(small){
   g.save();g.translate(W/2,0);g.scale(2,2);
   box(g,49,60,130,24,5,'#101d26d6','#d2c6a552',.55);
   word('Limit '+l.limit,82,72,11.5,l.overLimit?red:gold,'center',57);
   limitMark(116+(l.limit-1)*13,80,.57,l);
   for(let i=0;i<5;i++){
     const x=116+i*13;
     if(i<(l.banked?l.bonus:l.pot))coin(x,72,.5);else ring(g,x,72,4.7,1,'#648997',1,1)
   }
   g.restore()
 }
}

