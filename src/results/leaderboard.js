// Keep the run history intact. The visible standings count each set of
// initials once per Aura tier, including the first run when times tie.
let standings=null;
const validInitials=s=>typeof s==='string'&&/^[A-Z]{3}$/.test(s);
const runner=r=>validInitials(r.initials)?r.initials:'Run '+r.id;
function rankRuns(history,run){
 const rows=[],groups=[];
 let place=0,firstRow=0,myRow=-1;
 for(let tier=levels.length-1;tier>=0;tier--){
   const ranked=history.filter(r=>r.tier===tier).sort((a,b)=>a.time-b.time||a.id-b.id);
   const seen=new Set(),top=[];
   let n=0;
   for(const r of ranked){
     if(validInitials(r.initials)){
       if(seen.has(r.initials))continue;
       seen.add(r.initials)
     }
     n++;
     if(r===run)place=n;
     if(n<=5)top.push({r,position:n})
   }
   if(!top.length)continue;
   const first=rows.length;
   if(tier===run?.tier)firstRow=first;
   rows.push({label:auraLabel(levels[tier]),tier});
   for(const entry of top){
     if(entry.r===run)myRow=rows.length;
     rows.push(entry)
   }
   groups.push({tier,top})
 }
 return {rows,groups,place,myRow,firstRow,qualifies:myRow>=0}
}
// Demonstration names never enter records or persistent storage.
function visibleHistory(){
 if(!endingPreset)return records;
 const example=[
  ['ASH',4,568,18],['BEE',4,581,18],['SOL',4,595,17],['ZEN',4,632,17],['MAY',4,650,18],
  ['MAX',3,513,20],['SKY',3,544,19],['ELM',3,598,18],
  ['KIT',2,525,16],['RAY',2,591,17],['FIN',1,516,20],
  ['DAX',1,568,16],['LUX',0,462,50],['LEE',0,490,6]
 ];
 return [...records,...example.map(([initials,tier,time,coins],i)=>({id:i+10,initials,tier,time,coins}))]
}
function updateStandings(){
 standings=rankRuns(visibleHistory(),current);
 scoreList.reset=true;
 const details=standings.groups.map(({tier,top})=>auraLabel(levels[tier])+'. '+top.map(({r,position})=>
    position+'. '+runner(r)+(r===current?' (you)':'')+', '+seconds(r.time)+', '+coinCount(r.coins)).join('. '));
 standings.summary=(endingPreset?'Sample':'Local')+' leaderboard. Top five per Aura level by time. '+details.join('. ')+'.';
}
function rankCopy(){
 return standings.place?'#'+standings.place+'   ·   '+auraLabel():'Outside the top five'
}
function recordInitials(value){
 if(!current||!standings?.qualifies||current.initials||!validInitials(value))return false;
 // Never merge into a slower row or move someone else's best time.
 if(visibleHistory().some(r=>r!==current&&r.tier===current.tier&&r.initials===value&&
    (r.time<current.time||r.time===current.time&&r.id<current.id)))return false;
 current.initials=value;
 if(persistent)try{
   // Preserve finishes added in another tab since the bell.
   const saved=JSON.parse(localStorage.getItem(scoreKey)||'[]');
   const row=Array.isArray(saved)&&saved.find(r=>r&&r.id===current.id&&r.tier===current.tier&&r.time===current.time&&r.coins===current.coins);
   if(!row||validInitials(row.initials)&&row.initials!==value)throw Error('Score is only available in this session');
   row.initials=value;localStorage.setItem(scoreKey,JSON.stringify(saved))
 }catch{persistent=false}
 updateStandings();
 return true
}

// The transparent regions use real browser scrolling, including trackpads,
// touch momentum and keyboard access. Only the clipped rows move.
function scrollState(id){
 return {id,offset:0,limit:0,reset:true,key:'',extent:0}
}
const scoreList=scrollState('scoreScroll');
function setOffset(list,y){
 list.offset=clamp(y,0,list.limit);
 const el=$(list.id),span=el.scrollHeight-el.clientHeight;
 if(span>0&&list.limit>0)el.scrollTop=span*list.offset/list.limit
}
function scrollClip(list,x,y,w,h,extent,initial=0){
 const el=$(list.id),limit=Math.max(0,extent-h);
 const key=[W,H,x,y,w,h,extent].join(',');
 const active=!overlay;
 list.limit=limit;list.extent=extent;list.height=h;
 if(!active||!limit){
   el.hidden=true;list.key='';
   if(!limit)list.offset=0
 }else if(list.key!==key||el.hidden||list.reset){
   el.hidden=false;
   el.style.cssText='left:'+100*x/W+'%;top:'+100*y/H+'%;width:'+100*w/W+'%;height:'+100*h/H+'%';
   $(list.id+'Fill').style.height=100*extent/h+'%';
   setOffset(list,list.reset?initial:list.offset);
   list.key=key;list.reset=false
 }
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(0,-list.offset)
}
function scrollEnd(list,x,y,w,h){
 g.restore();
 if(!list.limit)return;
 const thumb=Math.max(30,h*h/list.extent),top=(h-thumb)*list.offset/list.limit;
 list.thumb=thumb;list.width=w;
 box(g,x+w-9,y,6,h,3,'#365060');
 box(g,x+w-10,y+top,8,thumb,4,'#a9ddd8')
}
function scrollKey(e){
 const list=!overlay?scoreList:null;
 if(!list||!list.limit)return false;
 const delta={ArrowUp:-43,ArrowDown:43,PageUp:-list.height*.84,PageDown:list.height*.84,
   Home:-list.limit,End:list.limit}[e.code];
 if(delta===undefined)return false;
 e.preventDefault();setOffset(list,list.offset+delta);paint();return true
}
function bindScroll(list){
 const el=$(list.id);
 el.addEventListener('scroll',()=>{
   if(el.hidden||!list.limit)return;
   const span=el.scrollHeight-el.clientHeight;
   if(span>0)list.offset=clamp(el.scrollTop/span)*list.limit
 });
 let drag=null;
 el.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'||e.button!==0||!list.limit)return;
   const r=el.getBoundingClientRect(),factor=list.height/r.height;
   const onRail=e.clientX>r.right-22/factor;
   if(onRail){
     const p=(e.clientY-r.top)*factor,at=list.offset/list.limit*(list.height-list.thumb);
     if(p<at||p>at+list.thumb)setOffset(list,(p-list.thumb/2)*list.limit/(list.height-list.thumb))
   }
   drag={id:e.pointerId,y:e.clientY,offset:list.offset,ratio:factor*(onRail?list.limit/(list.height-list.thumb):-1)};
   el.setPointerCapture(e.pointerId)
 });
 el.addEventListener('pointermove',e=>{
   if(drag&&drag.id===e.pointerId)setOffset(list,drag.offset+(e.clientY-drag.y)*drag.ratio)
 });
 el.addEventListener('lostpointercapture',()=>{drag=null})
}

let nameWarning='',cardImage=null;
function openName(){
 if(!standings.qualifies||current.initials)return;
 const field=$('initials');
 field.value='';nameWarning='';
 toggle('nameEntry');field.focus({preventScroll:true})
}
function cleanName(){
 const field=$('initials');
 field.value=field.value.replace(/[^a-zA-Z]/g,'').toUpperCase().slice(0,3);
 nameWarning=''
}
function submitName(){
 if(overlay!=='nameEntry')return;
 cleanName();
 const id=$('initials').value;
 if(!validInitials(id))nameWarning='Enter three letters from A to Z.';
 else if(!recordInitials(id))nameWarning='Those initials already have an equal or faster time here.';
 else{
   cardImage=null;$('initials').hidden=true;
   toggle('');$('share').focus({preventScroll:true});return
 }
 $('initials').focus({preventScroll:true});paint()
}
function showInitials(){
 const w=small?W-52:612,h=small?470:388,x=(W-w)/2,y=(H-h)/2-(small?84:16);
 const mid=W/2,cy=y+h-(small?76:60);
 rect(g,0,0,W,H,'#020919ce');box(g,x,y,w,h,18,'#081620fc','#aacacb99',1.6);
 word('You made the top five',mid,y+(small?64:52),small?49:43,gold,'center',w-50,'title');
 word(rankCopy()+'    ·    '+seconds(current.time),mid,y+(small?117:99),small?25:21,mint,'center',w-48);
 const field=$('initials'),ww=small?320:221,hh=small?95:76,yy=y+(small?197:168);
 box(g,mid-ww/2,yy-hh/2,ww,hh,10,'#122c3b',mint,1.8);
 field.hidden=false;
 const key=[W,H,yy].join();
 if(field.dataset.at!==key){
   field.dataset.at=key;
   field.style.cssText='left:'+100*(mid-ww/2)/W+'%;top:'+100*(yy-hh/2)/H+'%;width:'+100*ww/W+'%;height:'+100*hh/H+'%'
 }
 const helper=nameWarning||'Enter three letters. Your best time counts in each tier.';
 const storage=endingPreset?'Preview only. Initials reset when you leave.':persistent?'Saved on this browser.':'Saved for this session only.';
 word(helper,mid,y+(small?283:239),small?24:18,nameWarning?red:paper,'center',w-54);
 word(storage,mid,y+(small?322:270),small?22:17,fog,'center',w-54);
 const bw=(w-94)/2,bh=small?80:55;
 outlineButton('action','Cancel',x+36,cy,bw,bh);
 button(x+w-bw-36,cy-bh/2,bw,bh,'Save initials',null,false,'','saveName');
 announce('You made the top five. '+rankCopy()+'. '+helper+' '+storage)
}

// Recompose the game's original art on a fixed square canvas. This avoids
// including any other names, interface chrome or the player's review.
function buildCard(){
 const image=makeCanvas(1200,1200),p=image.getContext('2d');
 const label=(s,x,y,n,c,face='sans',width=1110)=>{
   p.save();p.textAlign='center';p.textBaseline='middle';p.fillStyle=c;
   p.font=face==='title'?'bold '+n+'px Dawn,Georgia,serif':face==='serif'?n+'px Leaves,Georgia,serif':'600 '+n+'px system-ui,sans-serif';
   p.fillText(s,x,y,width);p.restore()
 };
 p.fillStyle='#081321';p.fillRect(0,0,1200,1200);
 p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high';
 p.drawImage(bg,144,0,1160,754,0,0,1200,780);
 glow(p,600,264,159,'#ffc36b',.36);
 for(const [x,y,w] of [[435,404,61],[626,417,52],[803,414,92]]){
   oval(p,x,y,w,12,'#170f2b68');oval(p,x,y,w*.68,8,'#15092950')
 }
 drawActor(p,'wind',326,195,216,216);
 p.save();p.translate(686,0);p.scale(-1,1);drawActor(p,'cub',0,309,149,112);p.restore();
 p.save();p.translate(908,0);p.scale(-1,1);drawActor(p,'mother',0,271,230,149);p.restore();
 glow(p,513,369,70,'#ffb039',.32);
 const shade=p.createLinearGradient(0,413,0,790);
 for(const [stop,color] of [[0,'#08132100'],[.25,'#08132169'],[.57,'#081321ed'],[1,'#081321']])shade.addColorStop(stop,color);
 p.fillStyle=shade;p.fillRect(0,413,1200,377);
 glow(p,600,725,506,'#194460',.27);
 p.strokeStyle='#ffdb9a96';p.lineWidth=2;
 p.strokeRect(31,31,1138,1138);
 for(const x of [31,1169])for(const y of [31,1169])shine(p,x,y,10,'#ffe9a7');
 p.save();p.shadowColor='#020712';p.shadowBlur=18;p.shadowOffsetY=5;
 label('The Lit Path',600,601,118,'#fff1c9','title');p.restore();
 const name=validInitials(current.initials)?current.initials:'Traveler';
 label(name+'    ·    Journey complete',600,696,36,'#d0e2e6','serif');
 for(const d of [-1,1])line(p,[600+222*d,758,600+d*22,758],'#d1b576ad',2);
 shine(p,600,758,12,gold);
 label(auraLabel(),600,832,75,mint,'title');
 for(let n=0;n<5;n++){
   const x=410+n*78;
   box(p,x,885,68,13,6,'#27414c','#87a7ae',1);
   const f=clamp(aura()-n);
   if(f)box(p,x,885,68*f,13,6,gold)
 }
 for(const [i,[num,unit]] of [[standings.place?'#'+standings.place:'—','Local tier rank'],[String(current.coins),'Coins'],[seconds(current.time),'Trail time']].entries()){
   const x=600+327*(i-1);
   if(i)line(p,[x-164,955,x-164,1084],'#50708099',2);
   label(num,x,993,66,i?paper:gold,'sans',304);
   label(unit,x,1069,32,'#c0d5dc','serif',307)
 }
 return image
}
function shareResults(){
 if(!current||overlay)return;
 if(!cardImage){
   cardImage=buildCard();
   const link=$('download');
   link.download='The-Lit-Path-'+(current.initials||'Traveler')+'.png';
   link.href=cardImage.toDataURL('image/png')
 }
 toggle('shareCard');$('download').focus({preventScroll:true})
}
function showCard(){
 const size=Math.min(W-100,H-(small?266:202),small?652:570);
 const x=(W-size)/2,y=(H-size)/2-(small?45:14),cy=y+size+(small?76:53);
 rect(g,0,0,W,H,'#010511db');
 word('Share my results',W/2,y-(small?56:39),small?46:36,paper,'center',W-70,'title');
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(cardImage,x,y,size,size);g.restore();
 const bw=(size-18)/2,bh=small?83:56;
 outlineButton('action','Back',x,cy,bw,bh);
 button(x+size-bw,cy-bh/2,bw,bh,'Download PNG',null,false,'','download');
 announce('Share my results. '+auraLabel()+'. '+rankCopy()+'. '+coinCount(current.coins)+'. '+seconds(current.time)+'. Download PNG.')
}

