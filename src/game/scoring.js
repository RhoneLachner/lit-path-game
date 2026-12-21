// Compare like with like: totals at the bell, including the coins collected on foot.
function reflectionRows(){
 const walked=S.outcome==='kept';
 const arrival=(n,flight)=>n+' coins  ·  '+(flight?'By air':'On foot');
 return [
  [walked?'Your path':'Your feather',arrival(S.coins,blown())],
  walked?['Coinax’s offer',ridgeCoins+' or '+featherWin(S.atRisk)+' coins']:
    ['Other feather',blown()?arrival(ridgeCoins,false):arrival(featherWin(S.atRisk),true)]
 ]
}
function reflectionSummary(){
 return reflectionRows().map(pair=>pair.join(', ')+'.').join(' ')
}
function reflection(){
 const w=small?696:734,x=(W-w)/2,y=small?478:453,h=99;
 box(g,x,y,w,h,10,'#0a1821d6','#ccded957',.9);
 line(g,[W/2,y+18,W/2,y+h-18],'#547287',1.4);
 reflectionRows().forEach(([label,total],i)=>{
   const cx=x+w*(i?.75:.25);
   word(label,cx,y+29,small?22:21,i?fog:gold,'center',w/2-30);
   word(total,cx,y+66,small?25:26,i?fog:paper,'center',w/2-30)
 })
}
function gradeLabel(i){
 if(i===riskIndex&&S.phase==='feathers')return 'Undecided';
 if(i===2&&S.pipMisses)return S.marks[2]?'Retry matched':'Try again';
 if(i>=S.marks.length)return 'Ahead';
 if(S.marks[i]===null)return fullTrail&&S.outcome==='lost'?'Recovery':'Skipped';
 if(i===riskIndex)return S.marks[i]?'Kept coins':'Risked all';
 if(i===2)return 'Matched';
 if(!i)return S.marks[i]?'Both gold':'Left early';
 return S.marks[i]?'Together':'Cub fell behind'
}
function cinderNote(){
 if(S.cinder.log.length===2)return 'Cinder skipped Pip’s lantern pattern to get ahead.';
 if(S.cinder.log.length===1)return fullTrail?'Cinder walked ahead before the second lantern turned gold.':'Cinder waited for the same signal you did.';
 if(fullTrail)return 'Cinder is the traveler in blue. His climb starts here at the Shrine.';
 return 'Cinder is the traveler in blue. You both start at Restless.'
}
function rankLog(isCinder=false){
 const w=small?706:865,x=(W-w)/2,y=(H-616)/2;
 const energy=isCinder?cinderAura():aura(),accent=isCinder?blue:gold;
 rect(g,0,0,W,H,'#061123b7');box(g,x,y,w,616,16,'#0a1821df','#ccded957',1);
 word(isCinder?'Cinder’s Aura':'Your Aura',x+34,y+48,39,paper,'left',330,'title');
 word(isCinder?cinderRank():rank(),x+w-36,y+48,30,accent,'right');
 for(let i=0;i<5;i++){
  const dx=(w-46)/5,xx=x+23+dx*i;
  box(g,xx+4,y+92,dx-8,13,3,i+1<=energy?accent:'#23415a');
  if(i<energy&&energy<i+1)box(g,xx+4,y+92,(dx-8)/2,13,3,accent);
  word(levels[i],xx+dx/2,y+129,small?17:19,i===Math.max(0,floor(energy)-1)?accent:fog,'center',dx-10)
 }
 if(isCinder){
   word(cinderNote(),x+38,y+181,22,gold,'left',w-76);
   const rows=[{text:'Starting Aura',change:0},...S.cinder.log];
   rows.forEach(({text,change},i)=>{
     const yy=y+252+i*73;
     line(g,[x+35,yy-38,x+w-35,yy-38],'#2b4b66',1);
     word(text,x+39,yy,22,paper,'left',w-245);
     word(change===0?(i?'Unchanged':levels[cinderStartingAura-1]):change>0?'+1 Aura':'−1 Aura',x+w-36,yy,22,change<0?red:accent,'right',168)
   });
 }else if(fullTrail){journeyLog(x,y,w,accent)}else{
   word('Your choices set your rank. Coins never change it.',x+38,y+181,22,gold,'left',w-76);
   goals.forEach((v,i)=>{
     const yy=y+235+i*54;
     line(g,[x+35,yy-26,x+w-35,yy-26],'#2b4b66',1);
     word(v,x+39,yy,22,paper,'left',w-266);
     word(gradeLabel(i),x+w-36,yy,21,S.marks[i]==null?fog:S.marks[i]?accent:red,'right',176)
   });
 }
 const bw=compact?264:w-80,bh=compact?actionHeight:74;
 button((W-bw)/2,y+545-bh/2,bw,bh,'Back',compact?null:'wind',false,'')
}

// Only the ending rank determines a group. Coins are displayed, never used for sorting.
const scoreKey=fullTrail?'litpath.hollow-to-bell.v2':featherRoute?'litpath.winds.shortcut.v1':'litpath.winds.discipline.v1';
const seconds=value=>(value/10).toFixed(1)+'s';
const fastestTime=()=>records.reduce((best,r)=>best===null||r.time<best?r.time:best,null);
let bestLabel='';
let records=[],persistent=true,page=0,pages=[],current=null;
function loadScores(){
 try{
  const data=JSON.parse(localStorage.getItem(scoreKey)||'[]');
  if(Array.isArray(data))records=data.filter(r=>r&&Number.isSafeInteger(r.id)&&r.id>0&&r.id<1e12&&
    Number.isInteger(r.tier)&&r.tier>=0&&r.tier<5&&Number.isSafeInteger(r.time)&&r.time>0&&
    // Keep older runs alongside the new Wick payouts and six-coin recoveries.
    (fullTrail?[4,6,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,28,30,32,34,36,featherPrize]:featherRoute?[4,8,10,12]:[0,8,10,16,20]).includes(r.coins))
 }catch{persistent=false}
}
function paginate(){
 if(useWideLayout)updateStandings();
 // Leave the landing visible beneath a full page of scores.
 const pageSize=fullTrail?4:8;
 const out=[];let rows=[],h=0;
 for(let k=4;k>=0;k--){
   const group=records.filter(r=>r.tier===k).sort((a,b)=>a.time-b.time||a.id-b.id);
   for(let i=0;i<group.length;i++){
    if(h+(i?1:2)>pageSize){out.push(rows);rows=[];h=0}
    if(i===0||!rows.length){rows.push({label:levels[k]});h++}
    rows.push({record:group[i],position:i+1});h++
   }
 }
 if(rows.length)out.push(rows);
 pages=out;page=0
}
function logRun(){
 if(current)return;
 cardImage=null;
 if(persistent)loadScores();
 current={id:records.reduce((m,r)=>Math.max(m,r.id),0)+1,tier:Math.max(0,floor(S.energy)-1),time:round((S.time+(S.lower?.time||0))*10),coins:S.coins};
 const prior=fastestTime();
 records.push(current);
 const label=prior!==null&&current.time<prior?'New personal best':'Fastest time';
 bestLabel=label+'   '+seconds(fastestTime());
 if(persistent)try{localStorage.setItem(scoreKey,JSON.stringify(records))}catch{persistent=false}
 paginate()
}
function flip(direction){page=clamp(page+direction,0,pages.length-1);paint()}
function scoreSummary(){
 if(useWideLayout&&cinema&&standings)return standings.summary;
 const rows=pages[page].map(row=>row.label?auraLabel(row.label):(
   row.position+'. Run '+row.record.id+(row.record===current?' (you)':'')+
   ', '+(row.record.time/10).toFixed(1)+' seconds, '+row.record.coins+' coins.'
 ));
 return ' Top scores. '+bestLabel+'. Page '+(page+1)+' of '+pages.length+'. '+rows.join(' ');
}
function recap(){
 const w=small?714:940,x=(W-w)/2,y=115,h=Math.min(441,170+34*pages[page].length);
 box(g,x,y,w,h,14,'#0a1821e6','#ccded957',1);
 word('Top scores',x+26,y+37,small?34:38,paper,'left',242,'title');
 word(bestLabel,x+w-26,y+37,small?20:22,mint,'right',w-284);
 const xx=x+30,timeX=x+w*.68,coinX=x+w-34;
 word('Run',xx,y+83,20,fog);
 word('Coins',coinX,y+83,20,fog,'right');
 word('Time',timeX,y+83,20,fog,'right');
 let top=y+117;
 for(const lineItem of pages[page]){
   if(lineItem.label){
     box(g,x+15,top-16,w-30,32,6,'#16354a');
     word(lineItem.label,xx,top,22,mint);
   }else{
     const r=lineItem.record,me=current===r,tone=me?gold:paper;
     word(lineItem.position+'.   Run '+r.id+(me?'   ·   You':''),xx,top,22,tone);
     word(String(r.coins),coinX,top,22,tone,'right');
     word((r.time/10).toFixed(1)+'s',timeX,top,22,tone,'right')
   }
   top+=34
 }
 const cy=y+h-33;
 line(g,[xx,cy-26,coinX,cy-26],'#486072',1.3);
 word('Your journey   ·   '+rank()+'   ·   '+(current.time/10).toFixed(1)+'s',xx,cy,20,gold,'left',w-335);
 if(pages.length>1){
   const a=x+w-280;
   for(const d of [-1,1]){
    const tx=d<0?a:a+184,ok=d<0?page>0:page<pages.length-1;
    buttonFace(g,tx,cy-19,68,38,ok?'choice':'disabled');
    word(d<0?'Prev':'Next',tx+34,cy,desktopType(18,16),ok?mint:fog,'center');
    control(d<0?'prev':'next',tx,cy-19,68,38,d<0?'Previous scores':'Next scores',ok)
   }
   word((page+1)+' / '+pages.length,a+126,cy,18,paper,'center')
 }else word('Grouped by final Aura',coinX,cy,19,fog,'right',w-365)
}

const cinderLine='I thought we were racing.';
const cinderGreeting=['I’m Cinder.','I’m here to set a record.'];
const wickGreeting=['Hi, I’m Wick.','My arms are too short','to reach the lamp.'];
