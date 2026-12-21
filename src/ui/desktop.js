// Desktop and tablet use a narrow header and a compact action strip.
const desktopBar=681,desktopCenter=769;
// Add space around the main line without displacing subtitles or controls.
const instructionGap=6,instructionPad=3;
const instructionTop=()=>(small?766:wide?desktopBar:720)-instructionGap-2*instructionPad;
function desktopRank(x,right,cy,other,stacked){
 const id=other?'cinder':'rank',energy=other?cinderAura():aura();
 const level=other?cinderRank():rank(),tone=other?blue:gold;
 const pulse=!other&&S.clock-S.auraAt<1.42,falling=pulse&&S.delta<0;
 const title=other?'Cinder’s Aura':stacked?'Your Aura':'Aura';
 const label=pulse?(falling?'Aura ↓':'Aura ↑'):title;
 const first=x+133,last=first+258;
 const d=(last-first+5)/5,th=stacked?11:14,top=cy-th/2;
 const height=stacked?28:58;
 if(hover===id)box(g,x+6,cy-height/2+2,right-x-12,height-4,6,'#17394d');
 topWord(label,first-14,cy,stacked?16:17,falling?red:tone,'right',109);
 if(pulse&&!low)glow(g,first+(last-first)*clamp(energy/5),cy,24,falling?'#ff6444':'#ffbd47',.7*(1-range(S.clock-S.auraAt,.1,1.3)));
 for(let i=0;i<5;i++){
  const px=first+i*d,amount=clamp(energy-i),w=d-5;
  box(g,px,top,w,th,3,'#252a31da','#747e87',1.2);
  if(amount){
   box(g,px,top,w*amount,th,3,ink(top,th,other?'#b6edff':'#ffe99b',other?'#4399ef':'#eba431'),tone,1);
   line(g,[px+3,top+1.5,px+w*amount-3,top+1.5],other?'#ddf8ff':'#fff4bc',1)
  }
 }
 topWord(level,last+14,cy,stacked?16:17,paper,'left',96);
 line(g,[right-20,cy-5,right-15,cy,right-20,cy+5],tone,1.9);
 control(id,x+2,cy-height/2,right-x-4,height,title+' · '+level+'. '+energy+' of 5. Review choices.')
}
function desktopTop(){
 const forest=inLower(),l=S.lower,river=forest&&onStones(l),cy=39;
 const margin=76;
 line(g,[margin+11,70,1280-margin-11,70],'#090a0e63',2);
 box(g,margin,9,1280-2*margin,60,10,ink(9,60,'#25272bdb','#16191de1'),'#b2aca075',1.35);
 line(g,[margin+14,11,1280-margin-14,11],'#fbf5df1a',1);
 const div=x=>line(g,[x,21,x,57],'#d6d7d04f',1.25);
 if(forest)leafMark(105,cy);else windMark(105,cy,.75,mint);
 topWord(forest?lowerArea():'Shrine of Winds',128,cy,25,paper,'left',164,'title');
 if(river){
   topWord('Jump '+(l.bend+1)+' of 5',265,cy,16,fog,'left',100);
   const lost=l.washed&&!l.bonus;
   topWord('Limit '+l.limit,420,cy-12,15,l.overLimit?red:gold,'center');
   limitMark(420+(l.limit-3)*18,cy+21,.74,l);
   for(let i=0;i<5;i++){
     const x=420+(i-2)*18;
     if(i<(lost?l.washed:l.banked?l.bonus:l.pot)){
       if(lost){ring(g,x,cy+10,7,1,red,1,1.5);line(g,[x-5,cy+15,x+5,cy+5],red,1.5)}
       else coin(x,cy+10,.72)
     }else ring(g,x,cy+10,6,1,'#658697',1,1.2)
   }
 }else trailMeter(forest?282:309,467,cy);
 div(486);
 const pop=low?0:1-range(S.clock-S.coinAt,0,.58);
 const name=river?'Safe':S.coins===1?'Coin':'Coins';
 g.save();
 g.font='600 '+topSize(21)+'px system-ui,sans-serif';
 const countWidth=g.measureText(String(S.coins)).width;
 g.font='600 '+topSize(15.5)+'px system-ui,sans-serif';
 const nameWidth=g.measureText(name).width;
 g.restore();
 const coinX=553-(26+9+countWidth+6+nameWidth)/2;
 coin(coinX+13,cy,1.14+.2*pop);
 topWord(String(S.coins),coinX+35,cy,21,gold,'left',36);
 topWord(name,coinX+35+countWidth+6,cy,15.5,fog,'left',49);
 div(620);
 desktopRank(620,1146,25,false,true);
 if(forest){
   $('cinder').hidden=true;
   const n=l.earned.filter(Boolean).length,first=753,last=1011,d=(last-first+5)/2,cy=53;
   topWord('Cub’s trust',first-14,cy,16,mint,'right',109);
   for(let i=0;i<2;i++){
     const x=first+i*d,on=i<n;
     box(g,x,cy-5.5,d-5,11,3,on?ink(cy-6,12,'#a1f5df','#4ab7aa'):'#252a31da',on?mint:'#747e87',1.2);
     if(on)line(g,[x+4,cy-4,x+d-9,cy-4],'#d2fff2',1)
   }
   const state=l.joined?'With you':n+' / 2 coins';
   topWord(state,last+14,cy,16,l.joined?mint:paper,'left',92);
   paw(1128,cy,.62,mint)
 }else desktopRank(620,1146,53,true,true);
 div(1146);
 if(hover==='pause')box(g,1151,15,47,48,7,'#1f4658');
 if(overlay||!moving()){
   ring(g,1175,cy,13.5,1,mint,1,1.7);
   topWord('i',1175,cy,18,paper,'center')
 }else for(const d of [-6,6])rect(g,1175+d-3,cy-10,6,20,mint);
 control('pause',1147,10,56,58,moving()?'Pause journey':'How scoring works')
}
// One prompt above a stable row of actions. A warm rule pulses only when
// the instruction changes. The prompt and the coach remain independent.
function desktopStrip(task,detail,tone){
 const y=instructionTop(),half=W/2,amount=instructionStrength(task,detail),edge=panoramic()?Math.ceil(half/uiFactor()-half)+2:0;
 const depth=stripDepth(y);
 const grad=ink(y+5,depth-5,'#1d1f23d9','#151619e0');
 grad.addColorStop(.54,'#191b1fde');
 rect(g,-edge,y,W+edge*2,depth,grad);
 const rim=g.createLinearGradient(0,0,W,0);
 for(const [n,c] of [[0,'#77716a'],[.29,'#ada089'],[.5,'#e9c987'],[.71,'#ada089'],[1,'#77716a']])rim.addColorStop(n,c);
 rect(g,-edge,y,W+edge*2,2,rim);
 if(amount){
   g.save();g.globalAlpha*=amount;
   const washHeight=58+2*instructionPad;
   rect(g,-edge,y,W+edge*2,washHeight,ink(y,washHeight,'#ffd47539','#ffd47500'));
   line(g,[-edge,y+1,W+edge,y+1],'#ffe298',2);g.restore()
 }
 if(S.phase==='watch'||S.phase==='echo')return;
 const space=canSwitchRoute()?W-560:W-115;
 const size=detail?desktopType(20,18):desktopType(21.5,19),mid=y+instructionPad+(detail?22:33);
 word(task,half,mid,size,tone,'center',space);
 if(detail)word(detail,half,y+43+2*instructionPad,desktopType(16.5,15),S.phase==='choice'?gold:'#d0d4db','center',space);
 // A pair of small trail markers frames the current action.
 if(!canSwitchRoute()){
   g.save();g.font='600 '+size+'px system-ui,sans-serif';
   const reach=Math.min(space,g.measureText(task).width)/2+24;
   g.restore();
   for(const dir of [-1,1]){
     const x=half+dir*reach;
     poly(g,[x,mid-4.5,x+4.5,mid,x,mid+4.5,x-4.5,mid],'#c7ab72');
     line(g,[x+dir*10,mid,x+dir*37,mid],'#627076',1)
   }
 }
}
function desktopButton(x,y,w,h,title,icon,active,key,id){
 const disabled=S.phase==='gate'&&!overlay&&(!fullTrail||!S.litAt.length);
 const hot=hover===id||document.activeElement===$(id),cy=y+h/2;
 if(disabled){
   buttonFace(g,x,y,w,h,'disabled');
   word(title,x+w/2,cy,desktopType(21,16),S.litAt.length?gold:fog,'center',w-24);
   control(id,x,y,w,h,title,false);return
 }
 buttonFace(g,x,y,w,h,active?'held':'go',hot);
 const dark='#182436';
 if(icon==='wind')windMark(x+23,cy,.58,dark);
 if(icon==='paw')paw(x+28,cy,.79,dark);
 if(icon==='bell'){oval(g,x+22,cy,12,12,'#543521');bell(x+22,cy,.55)}
 const margin=key?54:icon?43:10;
 word(title,x+w/2,cy,desktopType(18,16),dark,'center',w-2*margin);
 if(key){
   box(g,x+w-49,cy-9.5,41,19,4,'#2013071f');
   word(key,x+w-28.5,cy,12,'#463217','center',44)
 }
 control(id,x,y,w,h,title,!['return','regroup'].includes(inputScene())||!!overlay)
}

