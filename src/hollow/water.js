// Glasswater. Coordinates follow the terrain at the fork and a 640-wide
// painting on the stones. A fixed shoreline keeps moving light off the banks.
const glassBanks=[
 [-96,1063,-35,1089,27,1106,56,1112,41,1141,44,1194,35,1211,1,1202,-43,1184,-96,1170],
 [171,1153,182,1141,199,1145,213,1130,210,1107,226,1102,251,1117,275,1112,313,1122,296,1133,328,1138,360,1132,407,1121,438,1115,449,1127,457,1140,437,1153,432,1181,460,1196,451,1229,410,1235,389,1212,374,1228,350,1218,320,1225,316,1204,292,1200,309,1182,300,1178,281,1185,281,1160,228,1159,216,1182,199,1175],
 [524,1104,558,1099,585,1101,672,1103,653,1127,678,1141,702,1147,756,1131,820,1120,820,1215,719,1216,683,1155,653,1188,622,1173,609,1164,587,1161,565,1179,561,1202,550,1188,527,1183,529,1164,549,1149,545,1120],
];
const poolBanks=[
 [62,171,86,150,111,112,133,86,173,70,216,66,267,46,401,33,474,62,560,71,563,98,604,116,640,115,640,261,570,323,536,384,98,384,34,344,48,299,94,260,75,220]
];
// Broken caustics. Cache one tile, then drift two layers at different
// speeds so the light splits and reconnects as it crosses the riverbed.
let riverLightTile;
function glassTile(){
 const w=320,h=160,c=makeCanvas(2*w,2*h),p=c.getContext('2d');
 p.scale(2,2);
 const node=(i,j)=>{
   const k=31*((j+32)%32)+(i+10)%10;
   return [32*i+16*(j&1)+9*jitter(k+1),j*5+4*jitter(k+87)]
 };
 for(let j=-2;j<34;j++)for(let i=-1;i<=10;i++){
   const [x,y]=node(i,j),m=(i+10)%10+10*((j+32)%32);
   for(let d=0;d<2;d++){
     const [a,b]=node(i+(j&1)-d,j+1);
     const k=m*2+d,r=jitter(k+19);
     if(r<.22)continue;
     const dx=(x+a)/2,dy=(y+b)/2+jitter(k+619)*3.8-1.9;
     p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(dx,dy,a,b);
     p.lineWidth=2.8;p.strokeStyle='rgba(44,222,226,'+r*.15+')';p.stroke();
     p.lineWidth=.6+.64*jitter(k+40);
     p.strokeStyle='rgba(121,253,248,'+r*r*.72+')';p.stroke()
   }
   if(jitter(m+141)>.79)oval(p,x,y,2.6,.74,'#d5fffdac')
 }
 return c
}
function glassSurface(u,pool){
 const x0=pool?0:-96,y0=pool?30:1060,w=pool?640:916,h=pool?354:180;
 g.save();g.beginPath();
 for(const bank of (pool?poolBanks:glassBanks)){
   g.moveTo(bank[0],bank[1]);
   for(let k=2;k<bank.length;k+=2)g.lineTo(bank[k],bank[k+1]);
   g.closePath()
 }
 g.clip();
 if(!riverLightTile)riverLightTile=glassTile();
 g.imageSmoothingEnabled=true;
 for(let i=0;i<2;i++){
   const z=pool?1.45:1,scale=z*(i?1.28:1),tw=320*scale,th=160*scale;
   const dx=((i?145:0)+(i?5.6:12.3)*u+1.3*sin(u*.9+i))%tw;
   const dy=(th+(i?4:-2.8)*u%th+1.4*sin(u*.94+i))%th;
   g.globalAlpha=(pool?.195:.29)*(i?.72:1);
   for(let y=y0-dy;y<y0+h;y+=th)
     for(let x=x0-dx;x<x0+w;x+=tw)g.drawImage(riverLightTile,x,y,tw+.14,th+.14)
 }
 // Short reflected crests follow the water. Keep the central jump area quiet.
 for(let i=0;i<(pool?58:100);i++){
   const k=(u*(.29+.22*jitter(i+80))+jitter(i+510))%1;
   const x=x0+w*jitter(i+121)-k*26,y=y0+h*jitter(i+584)+k*5+sin(4*k+i);
   if(pool&&abs(x-320)<131&&y<248)continue;
   const length=3+9*jitter(i+312);
   g.globalAlpha=.47*sin(PI*k)**2;
   line(g,[x-length,y+1,x-length*.4,y+.1,x,y,x+length*.37,y-.7],'#73e6e7',.72);
   if(i%3===1)line(g,[x-2,y,x+2,y-.3],'#effffa',1.02)
 }
 g.restore()
}
// Some waves catch the light only on one side of a piling or stone.
const bankWakes=[[56,1212,18,7],[194,1143,15,6],[251,1110,17,6],[326,1131,18,5],[480,1114,39,9],[497,1140,45,11],[478,1179,45,11],[506,1224,53,12],[694,1137,42,9]];
const poolWakes=[[81,142,12,5],[111,107,13,6],[135,77,12,5],[170,66,15,6],[603,100,43,10]];
function glassWakes(u,pool){
 const wakes=pool?poolWakes:bankWakes;
 g.save();
 for(let i=0;i<wakes.length;i++){
   const [x,y,rx,ry]=wakes[i];
   for(let side=0;side<2;side++){
     const k=(u*.53+jitter(i+7)+side*.5)%1;
     g.globalAlpha=.56*sin(k*PI);
     if((i===wakes.length-1&&pool||!pool&&i===8)&&!side)continue;
     const a=side?2.24:-.6;
     g.beginPath();g.ellipse(x,y,rx+13*k,ry+5*k,0,a+.25*k,a+1.44-.08*k);
     g.strokeStyle='#86edf5';g.lineWidth=.86;g.stroke()
   }
 }
 g.restore()
}
// Local origin at the foot of the falls. Streaks accelerate over the lip,
// break into foam, and throw spray on short ballistic arcs.
function glassFalls(u,pool){
 g.save();
 g.translate(pool?562:656,pool?67:1102);
 if(!pool){
   for(let i=0;i<10;i++){
     const r=(u*.94+jitter(i+9))%1,off=(i-5)*2.25;
     g.globalAlpha=.57*sin(PI*r);
     const x=off+37-28*r,y=-143+15*r*r;
     line(g,[x+5,y-4*r,x,y,x-1.8,y+2*r],'#b6fcff',1.16)
   }
 }
 g.save();
 g.beginPath();
 g.moveTo(-1,-131);g.bezierCurveTo(-15,-114,-15,-76,-16,-35);
 g.lineTo(14,-30);g.bezierCurveTo(14,-99,19,-115,25,-127);g.closePath();g.clip();
 // Narrow the head of each ribbon, then taper the tail into the current.
 const xAt=(v,x)=>x+12*(1-v)**3-2*v;
 for(let i=0;i<49;i++){
   const phase=(u*(1.07+.42*jitter(i+175))+jitter(i+35))%1;
   const t=phase*(.5+.5*phase),x=(jitter(i+251)-.5)*32+.47*sin(i+3*u);
   const length=(.06+.19*jitter(i+121))*(.56+t);
   const a=xAt(t,x),b=xAt(t-length,x),y=-135+119*t;
   g.globalAlpha=.84*cycle(t,.06,.18,.74,.94);
   const light=i%3!==0,w=(light?1.12:1.94)*(.5+jitter(i+60));
   const m=xAt(t-length*.5,x),mid=y-59.5*length;
   g.fillStyle=light?'#78efff9e':'#00528586';
   g.beginPath();g.moveTo(b,y-119*length);
   g.quadraticCurveTo(m-w,mid,a-w*.59,y-3);
   g.lineTo(a,y);g.lineTo(a+w*.59,y-3);
   g.quadraticCurveTo(m+w,mid,b,y-119*length);g.fill();
   if(light){
     const q=.016+.057*jitter(i+82);
     line(g,[xAt(t-q,x),y-q*119,a,y],i%2?'#e1ffffd0':'#b4ffffa2',.56+.99*jitter(i+56))
   }
 }
 g.restore();
 // Churning foam, drifting rings, and fine droplets at the point of impact.
 for(let i=0;i<4;i++){
   const t=(i*.25+u*.27)%1;
   g.globalAlpha=.66*sin(PI*t);
   g.beginPath();g.ellipse(-11-18*t,-1,20+54*t,3+18*t,0,.98+.13*i,2.86-.15*i);
   g.strokeStyle='#90fbff';g.lineWidth=1.7-t;g.stroke()
 }
 // Uneven white tips curl up from the base of the spray.
 for(let i=0;i<52;i++){
   const t=(jitter(i+16)+u*(1.15+jitter(i+36)))%1,d=i%2?-1:1;
   const x=-4+d*(2+23*t)*(.5+jitter(i+284)),y=-2-14*jitter(i+91)*(1-t)-12*sin(PI*t);
   const r=1+2.1*jitter(i+744);
   g.globalAlpha=.84*sin(PI*t);
   oval(g,x,y,r*1.32,r,'#56d3ff');
   line(g,[x-r,y,x-r*.33,y-r,x+.4*r,y-.38*r,x+r,y-r*.64],'#edffff',1.32);
   if(i%3===0)oval(g,x+r,y-2*r,.85,.85,'#bafaff')
 }
 for(let i=0;i<49;i++){
   const t=(jitter(i+621)+u*(1.07+.9*jitter(i+11)))%1,d=i%2?-1:1;
   const x=-1+d*(3+(11+39*jitter(i+27))*t),y=-16*(1-t)-(14+25*jitter(i+893))*4*t*(1-t);
   const r=.45+.77*jitter(i+731);
   g.globalAlpha=.9*cycle(t,0,.15,.65,1);
   oval(g,x,y,r,r*(1+abs(2*t-1)*.67),i%3===0?'#6fe6ff':'#efffff')
 }
 g.restore()
}
function glasswater(u,pool=false){
 if(low)return;
 glassSurface(u,pool);glassWakes(u,pool);glassFalls(u,pool)
}

function riverWings(u,l){
 for(const [i,pair] of stonePairs.entries())stoneCopy(...pair[0],i);
 if(l.leg==='bank'||l.leg==='gate'||l.leg==='rise')return;
 for(let i=0;i<4;i++){

   for(const [side,[x,y]] of stonePairs[i].entries()){
     const flutter=low?0:4*sin(u*3.2+i+side);
     moth(g,x+flutter,y-14+flutter*.44,1.16,u+i,.13,side?'#ff9225':'#43dcf5')
   }
 }
}
