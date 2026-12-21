// Lower world coordinates use the original 724 × 2172 trail. Follow the bend,
// widen at the river fork, then meet the upper camera exactly at the arch.
function lowerPose(){
 const l=S.lower,walking=l.step==='walk'||onFoot(),leg=trails[l.leg];
 const t=walking?legFraction():0,d=t*leg.len;
 const running=walking&&(!onFoot()||held&&t<1||l.step==='regroup');
 const behind=onFoot()?S.gap:0;
 let [x,y]=walking?leg.at(d):l.pos;
 const [ax,ay]=leg.at(d-3),[bx,by]=leg.at(d+3);
 const faceLeft=walking&&bx<ax,dir=faceLeft?-1:1;
 let fx=543,fy=1648,side=-1;
 const arrive=walking&&l.leg==='gate'?range(t,.6,1):0;
 if(l.joined){
   let [cx,cy]=walking?leg.at(d-44):[x,y];
   let delta=hypot(cx-x,cy-y);
   // Bias the cub sideways on paths which run directly towards the camera.
   let angle=delta>0?atan2(cy-y,cx-x):.14;
   if(walking&&cy>=y&&abs(cx-x)<26){
      const bias=l.leg==='bridge'?1:-1;
      angle+=bias*.47*(1-abs(cx-x)/26)
   }
   if(walking&&l.leg==='woods'){
     angle=mix(-.31,angle,range(d,5,74));
     if(d>leg.len-105)angle=mix(angle,.16,range(d,leg.len-105,leg.len))
   }
   if(walking&&l.leg!=='woods'){
     angle=mix(.14,angle,range(d,0,75));
     if(l.leg==='bridge')angle=mix(angle,.14,range(d,leg.len-158,leg.len))
   }
   if(walking&&!['woods','bridge'].includes(l.leg))angle=mix(angle,.14,range(d,leg.len-74,leg.len));
   const follow=l.leg==='bridge'&&walking?44-7*cycle(t,.15,.32,.71,.82):44;
   fx=x+follow*cos(angle);fy=y+follow*sin(angle);
   if(walking&&l.leg==='stones')fx-=13*range(t,.8,1);
   if(l.step==='joined'){fx=504;fy=1701}
   else if(walking&&l.leg==='bank'){
     const blend=range(t,0,.46);
     x-=10*(1-blend);fx=mix(l.pos[0]+18,fx,blend);fy=mix(l.pos[1]+5,fy,blend)
   }
   if(behind>0){
     const [rearX,rearY]=leg.at(Math.max(0,d-41-behind*.74));
     const h=smooth(behind/72);
     fx=mix(fx,rearX,h);fy=mix(fy,rearY+6,h)
   }
   // The cub's feet stay inside the visible ellipse until the light runs out.
   if(onFoot()&&l.step!=='separated'){
     const radius=glowRadius(),dist=hypot(fx-x, (fy-y)/.76);
     if(dist>radius){
       fx=mix(x,fx,radius/dist);fy=mix(y,fy,radius/dist)
     }
   }
   side=walking?(fx>x?-1:1):-1
 }else if(l.step==='invite'){
   const v=cinema&&!low ? .46*range(S.age,.56,1.13)+.54*range(S.age,1.32,2.01):range(S.age,.55,2.04);
   fx=mix(543,504,v);fy=mix(1648,1701,v);
 }
 const u=low?0:S.clock,lower=l.step==='invite'?cycle(S.age,0,.54,1.85,2.25):0;
 const armX=19+lower*5,armY=-15+lower*8+(low?0:sin(u*2)),scale=1.02;
 const stride=d*.157,bounce=low?0:walking?abs(sin(stride))*2.45:sin(u*2)*.55;
 // Stay turned toward the lamp through the handoff to the Shrine camera.
 const atLamp=l.leg==='rise'&&!walking;
 const look=atLamp?-1:l.step==='regroup'?-dir:arrive>.78?1:dir;
 const p={x,y,dx:walking?(bx-ax)*3:0,dy:by-ay,a:true,scale,look,across:walking?clamp(abs(bx-ax)/5):.79,
   strength:running&&!low?1:0,stride,bounce,armX,armY,gust:0,jumpY:0,reach:lower,turn:false,
   lantern:[x+look*armX*scale,y+(armY-bounce)*scale],unlit:!l.earned.every(Boolean)};
 return {p,fx,fy,side,walking,t,running};
}
function forestCamera({p}){
 const progress=journeyProgress();
 const oak=cycle(progress,.082,.167,.17,.239);
 const forkView=cycle(progress,.268,.31,.31,.341);
 const start=1-range(progress,.001,.064);
 const arch=range(progress,.423,.49);
 // Only the stone route needs to pan east. Keep the west bridge and its rail in view.
 const river=S.lower.leg==='bridge'?0:cycle(progress,.328,.343,.407,.427);
 const base=small?2.14:2.15;
 const zoom=playZoom(mix(mix(base+(small?.15:.08)*start+.39*oak+.16*river,small?1.31:1.92,forkView),small?1.6:2,arch));
 const w=W/zoom;
 const baseX=small?p.x:mix(362,p.x,.53);
 const focus=mix(mix(mix(baseX,small?499:435,oak),321,forkView),444,river);
 // Let the Lookout settle before Wick's greeting. Keep both wings, the
 // speech bubble and the cub in frame even on the narrower portrait crop.
 const lookoutView=cycle(progress,legEnd.bridge,legEnd.rise,legEnd.rise,legEnd.gate);
 const aim=mix(mix(focus,small?368:361.19,arch),small?310:408,lookoutView);
 const cx=viewLeft(aim,w);
 const sy=small?766:wide?afterStrip():720;
 const atLantern=cycle(progress,.038,legEnd.start,.078,.128);
 const playerY=mix((small?451:440)+(small?64:56)*atLantern+oak*26+forkView*betweenViews(65,100)+river*14,small?476.8:542,arch);
 const lead=onFoot()?S.gap*.62:0;
 // Positive Y looks slightly downhill, lifting the characters above Tick.
 // Match the following camera at the arch on the last frame of this leg.
 const gateTop=874-(small?476.8:542)/zoom;
 const followY=mix(p.y-(playerY-lead+(small?36:18)*start)/zoom,gateTop,arch*arch);
 // Ease back to the parked camera as a sprinting player's cub catches up.
 const catchUp=!small&&S.lower.leg==='rise'?19*range(S.gap,0,44):0;
 // Leave room for the long first greeting above the portrait controls.
 const floorY=small?2190:2172;
 const cy=Math.min(floorY-sy/zoom,followY+(small?10:24+catchUp)*lookoutView+(wide?betweenViews(30,12)/zoom:0));
 return {cx:clamp(round(cx),-sideRoom(),724+sideRoom()-w),cy:Math.min(Math.ceil(cy),floorY-sy/zoom),w,h:sy/zoom,zoom}
}
function lowerAtmosphere(u,cam){
 const {cx,cy,w,h}=cam;
 const night=1-range(journeyProgress(),.03,.31);
 if(night>0){
   g.save();g.globalAlpha=night;
   // Round only the artwork. Bleed the wash beyond the fractional camera crop.
   g.fillStyle='#0513316a';g.fillRect(cx-2,cy-2,w+4,h+5);
   const shade=g.createRadialGradient(cx+w*.5,cy+h*.6,h*.1,cx+w*.5,cy+h*.6,w*.62);
   shade.addColorStop(0,'#04112800');shade.addColorStop(1,'#000920cc');
   g.fillStyle=shade;g.fillRect(cx-2,cy-2,w+4,h+5);
   const spots=[[282,1804],[568,1604],[147,1480],[233,1644],[109,1952],[597,2090]];
   for(const [i,[x,y]] of spots.entries()){
     const hue=i===0&&!S.lower.earned[1]?'#168cff':i<3?'#ffaf2a':'#0cceff';
     if(i===1){glow(g,x,y,49,hue,.24);continue}
     glow(g,x,y,54+5*sin(4*u+i),hue,.55);
     glow(g,x,y,14,hue,.6)
   }
   for(let i=0;i<93;i++){
     const x=64+590*jitter(71*i)+7*sin(u+i),y=1415+729*jitter(i+52)+9*cos(u*.48+i);
     if(y<cy||y>cy+h||(x>530&&x<609&&y>1560&&y<1630))continue;
     const t=.5+.47*cos(u*1.7+i);
     glow(g,x,y,8,'#d8ff6a',t*.72);rect(g,x,y,1.45,1.45,'#feff99')
   }
   g.restore()
 }
 if(cy<1300&&cy+h>1100){
   for(let i=0;i<21;i++){
     const x=170+260*jitter(i),y=1110+jitter(i*7)*104;
     const z=cos(i+2.8*u);if(z>.03)shine(g,x,y,2.7*z,'#b9fff9')
   }
 }
}
// The signal uses the hanging lantern already painted into the forest.
// Its glass shifts from blue to gold as the player waits.
function hollowSignal(l,u){
 const lit=l.earned[1]||l.step==='wait'&&S.age>=hollowGoldAt;
 const x=282,y=1804;
 if(!lit){
   glow(g,x,y,45,'#107bfb',.53);
   poly(g,[269,1798,282,1801,293,1797,293,1812,282,1817,269,1812],'#165c99','#172339',2);
   poly(g,[271,1799,280,1802,280,1814,271,1811],'#74dfff');
   poly(g,[283,1802,292,1799,292,1810,283,1814],'#38affd');
   line(g,[275,1800,275,1813],'#193c62',1.3);
   line(g,[288,1800,288,1813],'#193c62',1.3);
   glow(g,x,y,24,'#4dcaff',.66)
 }else{
   glow(g,x,y,41,'#ffac22',.74);shine(g,x,y,9,'#fff7ce')
 }
 if(l.step==='wait'&&!lit){
   g.beginPath();g.arc(x,y,22,-PI/2,-PI/2+TAU*clamp(S.age/hollowGoldAt));
   g.strokeStyle=gold;g.lineWidth=2;g.stroke()
 }
 if((l.step==='bend'||l.leg==='opening')&&!l.earned[0]){
   const yy=1970+2*sin(u*3);
   glow(g,262,yy,22,'#ffb42d',.53);
   coin(262,yy,1.05)
 }
}
const forkSigns=[[117,1146,'Bridge','safe'],[478,1170,'Stones','risk']];
function pathAt(e){
 if(!ready||overlay||!inLower())return '';
 const l=S.lower;
 if(!['river','jump'].includes(l.step))return '';
 const r=canvas.getBoundingClientRect();
 if(l.step==='jump'){
   const {left,top,scale}=stoneView();
   const px=((e.clientX-r.left)*W/r.width-left)/scale,py=((e.clientY-r.top)*H/r.height-top)/scale;
   if(Math.abs(Math.abs(px)-stoneX)>54||py<stoneY-22||py>stoneY+53)return '';
   return px<0?'safe':'risk'
 }
 const {cx,cy,zoom}=forestCamera(lowerPose());
 const x=cx+(e.clientX-r.left)*W/r.width/zoom,y=cy+(e.clientY-r.top)*H/r.height/zoom;
 if(l.step==='river'){
   if(y<1084||y>1272)return '';
   return x>60&&x<238?'safe':x>320&&x<595?'risk':''
 }
 return '';
}
function waystone(x,y,t){
 g.save();g.translate(x,y+sin(t*2.4)*2);
 glow(g,0,0,30,'#ffb640',.47);
 poly(g,[0,-15,13,0,0,15,-13,0],'#211e1e',gold,2.4);
 poly(g,[0,-8,7,0,0,8,-7,0],gold,'#fff4c1',.9);
 g.restore()
}
function lowerScene(camera=null){
 const l=S.lower,u=low?0:S.clock;
 if(onStones(l)){
   drawCurrent(l);
   if(l.step==='jump'&&!l.bend&&!low&&S.age<.32)rect(g,0,0,W,H,'rgba(5,35,50,'+(1-range(S.age,0,.32))*.96+')');
   return
 }
 const pose=lowerPose(),{p,fx,fy,side,walking,t}=pose;
 const cam=camera||forestCamera(pose),{cx,cy,w,h,zoom}=cam;
 // Clear any previous scene beneath the translucent controls.
 if((2172-cy)*zoom<H)rect(g,0,Math.floor((2172-cy)*zoom)-1,W,H,'#071326');
 g.save();g.scale(zoom,zoom);g.translate(-cx,-cy);g.imageSmoothingEnabled=!!camera;
 terrain(g);
 if(small&&cy+h>2156){
   // Extend the shaded edge of the forest behind the greeting.
   g.save();g.translate(0,4344);g.scale(1,-1);
   terrain(g,0,2108,724,64,0,2108,724,65);
   g.restore();
   rect(g,0,2155,724,64,ink(2155,64,'#040a1800','#040a18e5'))
 }
 // The opening backdrop is the bottom 760 map units of this terrain.
 if(cinema&&cy<1638&&cy+h>1562)cinema.quietOak(2172-760);
 if(cy<1248&&cy+h>946)glasswater(u);
 lowerAtmosphere(u,cam);
 if(cy<900){
  gateLanterns(u);
  if(l.leg==='gate')drawTraveler(g,u,{...person(0,false,false,false,u),look:1})
 }
 if(cy<1280&&cy+h>1080)riverWings(u,l);
 if(cy<1000&&cy+h>845)wickPost(l,u);
 if(!l.joined&&cy<2015)hollowSignal(l,u);
 if(l.step==='river'||l.leg==='woods'&&t>.83)waystone(301,1250,u);
 if(l.step==='river'){
   if(!riverPractice&&!l.marks[2])tag(p.x+101,p.y-68,'Reunited',paper,12);
   for(const [x,y,caption,id] of forkSigns){
     const highlight=hover===id||document.activeElement===$(id);
     if(highlight)glow(g,x,y,52,'#ffca40',.62);
     tag(x,y,caption,highlight?gold:paper)
   }
 }

 const hasCub=l.joined||l.leg==='oak';
 if(!p.unlit){
   const r=l.step==='invite'?mix(32,glowRadius(),range(S.age,0,1.1)):l.joined?glowRadius():32;
   glow(g,p.x,p.y-3,r+17,'#ffa423',.32);
   const dim=onFoot()&&light()<.4;
   ring(g,p.x,p.y,r,.76,dim?red:gold,dim?.92:.72,1.1);
   if(l.joined&&!dim)for(let j=0;j<floor(aura())*2;j++){
     const angle=j*PI/floor(aura())+u*.38;
     shine(g,p.x+r*cos(angle),p.y+.76*r*sin(angle),2.3+sin(j+u*2)*.5,'#fff0ac')
   }
 }else glow(g,p.x,p.y-16,60,'#86b8f5',.23);
 const drawCub=()=>cinema&&oakArrival(fx,fy,u,l)||kit(fx,fy,side,!low&&(pose.running||pacing()&&S.gap>0||l.step==='invite'&&S.age>.55&&S.age<2.04),!p.unlit,.98,u);
 if(hasCub&&fy<p.y)drawCub();
 drawTraveler(g,u+9,p);
 if(hasCub&&fy>=p.y)drawCub();

 if(l.leg==='oak'&&!walking)oakCoins(p);
 
 if(l.step==='begin')tag(p.x,p.y-73,'You',gold);
 if(l.step==='oak')tag(fx,fy-51,'Lost cub',paper,10);
 if(l.step==='joined'){burst(g,fx,fy-21,S.age/.9,'#ffdc78',18,42)}
 if(l.leg==='bridge'&&walking&&p.y<1265&&p.y>1090)bridgeRails();
 if(cy<868)foregroundArch(u);
 if(l.step==='separated')tag(fx,fy-42,'!',red,14);
 if(pacing()&&S.gap>1){
   box(g,p.x-29,p.y-76,58,7,2,'#07162bf0','#f5ebca',.7);
   rect(g,p.x-27,p.y-74,54*light(),3,light()<.4?red:gold)
 }
 if(['wick','offer','settled'].includes(l.step)||l.leg==='rise'&&t>.66||camera&&cy+h>830)lookout(l,u);
 const elapsed=S.clock-S.coinAt;
 if(elapsed<1.2&&!low){
   burst(g,p.x,p.y-33,elapsed/.82,'#ffdc70',17,47);
   g.save();g.globalAlpha=1-range(elapsed,.68,1.2);
   coin(p.x,p.y-66-29*range(elapsed,0,1.2),.9);g.restore()
 }
 g.restore();
 if(!low&&l.step==='walk'&&l.leg==='stones'&&t>.9)rect(g,0,0,W,H,'rgba(5,35,50,'+range(t,.9,1)*.96+')');
 if(!low&&l.switchedToBridge&&l.leg==='bridge'&&l.step==='walk'&&S.age<.27)
   rect(g,0,0,W,H,'rgba(5,35,50,'+(1-range(S.age,0,.27))*.96+')');
 if(journeyProgress()<.081)edgeBranches(journeyProgress());
 
}
function bridgeRails(){
 // Right rail of the bend passes in front of the walkers.
 foregroundStone([[[227,1259],[222,1248],[220,1226],[204,1216],[190,1207],[160,1171],[151,1162],[151,1144],[153,1122],[157,1103],[171,1099],[179,1103],[176,1125],[165,1128],[165,1150],[173,1153],[173,1170],[192,1189],[201,1186],[208,1190],[206,1204],[224,1217],[236,1216],[242,1222],[241,1258]]])
}
// Silhouette layers from the original Hollow. Cache the two oak profiles.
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

function edgeBranches(progress){
 const depth=low?0:range(progress,0,.083);
 g.save();g.globalAlpha=.87*(1-range(progress,.021,.081));
 for(let j=0;j<2;j++){
   g.save();
   const dx=(small?128:112)+(small?154:296)*depth,base=small?1.39:1.96;
   // Keep the bottom of each silhouette in place and extend the top
   // past the frame, even before the first parallax movement.
   const inset=(small?34:3)+j*18;
   g.translate(j?W+dx:-dx,-4-92*depth);
   g.scale((j?-1:1)*base,base+(inset+4)/458);
   g.imageSmoothingEnabled=true;g.drawImage(boughs(j),0,0,348,458);g.restore()
 }
 g.restore()
}
function oakCoins(p){
 const t=S.lower.step==='invite'?range(S.age,.02,.78):0;
 if(t>=1||S.lower.joined)return;
 for(let j=0;j<2;j++){
   if(!S.lower.earned[j])continue;
   const x=446+j*27,y=1628-8*t;
   glow(g,x,y,21,'#ffad1b',.59);
   coin(x,y,.81*(1-t))
 }
}
function moth(g,x,y,z,t,ang=0,c='#ffb021'){
 g.save();g.translate(round(x),round(y));g.rotate(ang);g.scale(z,z);
 glow(g,0,0,18,c,.64);
 const a=abs(sin(t*14.6))*.76+.24;
 for(let d of [-1,1]){
  let tip=d*8*a,ii=tip*.68;
  poly(g,[0,1,tip*.4,-5,tip,-7,tip,-3,ii,0,tip*.76,3,ii*.66,4,0,2],c,'#fffab9',1.35);
  rect(g,tip*.59,-3,1.2,1.7,'#fffda9')
 }
 rect(g,-.5,-1,1.5,4,'#fff4a8');g.restore()
}
// Coordinates are measured on the same world grid as the far bank. The
// cropped rocks line up with the clickable landing rings in the close-up.
const riverRocks=[
 {cx:478,cy:1159,width:86,base:32,edge:[[437,1178],[441,1161],[444,1155],[458,1149],[478,1146],[494,1147],[514,1152],[520,1158],[524,1177],[515,1182],[501,1184],[482,1187],[470,1192],[453,1191],[438,1184]]},
 {cx:500,cy:1123,width:80,base:29,edge:[[460,1140],[465,1123],[468,1119],[486,1113],[503,1111.5],[518,1113],[533,1119],[537,1123],[540,1140],[538,1145],[526,1149],[512,1151],[495,1146],[479,1145],[467,1145]]},
 {cx:508,cy:1201,width:101,base:32,edge:[[458,1226],[463,1199],[470,1195],[487,1188],[503,1185],[523,1186],[542,1190],[552,1195],[555,1201],[560,1224],[553,1230],[535,1234],[511,1231],[492,1230],[474,1232],[463,1231]]}
];
function stoneCopy(x,y,i,z){
 const k=z===undefined?[2,0,1,0][i]:(x===0?2:x>0?1:0);
 const {cx,cy,width,base,edge}=riverRocks[k];
 const scale=(z??[.91,.84,.79,.72][i])*86/width;
 g.save();g.translate(x,y);g.scale(scale,scale);
 const r=width*.51;
 const phase=low?0:S.clock*2+cx;
 // Small separated arcs follow the waterline. Full rings mark jump targets.
 function wake(extra,from,to,col,weight){
   g.beginPath();
   g.ellipse(0,base-11+sin(phase)*.55,r+extra,10+.14*extra,0,from,to);
   g.lineWidth=weight;g.strokeStyle=col;g.stroke()
 }
 oval(g,0,base-9,r+2,12,'#002638bf');
 oval(g,0,base-11,r,11,'#031833cf');
 const offset=low?3:4+1.9*sin(phase);
 wake(6+offset,2.3,3.98,'#a6edfa80',.65);
 wake(3+offset,-1.3,1.07,'#7ceef9a1',.86);
 wake(2.4,2.05,4.28,'#04c8ebdc',3);
 wake(1.6,2.1,4.11,'#caffffed',1.35);
 wake(1.6,-1.22,1.28,'#8df5faf0',1.5);
 g.save();g.translate(-cx,-cy);g.beginPath();
 for(const [a,b] of edge)g.lineTo(a,b);
 g.closePath();g.clip();
 terrain(g,cx-56,cy-20,112,60,cx-56,cy-20,112,60);
 g.restore();
 // Let the crests overlap the bottom edge of the stone.
 wake(.25,.44,1.53,'#9aeef67a',.73);
 wake(.3,1.73,2.84,'#d4ffffae',1.1);
 g.restore()
}
