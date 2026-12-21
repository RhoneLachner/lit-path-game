// The results text is lighter in scale. The title, modal pages and hit areas keep their sizes.
function resultWord(label,x,y,size,...style){
 const factor=small?.93:size<=15?.94:.89;
 word(label,x,y,Math.round(size*factor*4)/4,...style)
}
function finalLedger(){
 const x=small?28:W/2+10,y=small?239:23,w=small?704:Math.min(585,W/2-38);
 const {rows,myRow,firstRow,qualifies}=standings;
 const rowH=small?32:30,top=y+78;
 // Fixed top and bottom, with the player’s row in view on entry.
 const view=Math.min((small?4:6)*rowH,rows.length*rowH);
 const bottom=top+view+(small?74:59);
 box(g,x,y,w,bottom-y,15,'#081520ed','#abc5be60',1.4);
 const left=x+24,right=x+w-24,time=x+w*.688;
 resultWord('Leaderboard',left,y+29,small?35:33,paper,'left',w*.43,'title');
 resultWord((endingPreset?'Sample':'Local')+'   ·   Top 5 per Aura level',right,y+29,small?21:17,mint,'right',w*.54);
 const inset=rows.length*rowH>view?22:0;
 for(const [label,xx,side] of [['Player',left,'left'],['Time',time,'right'],['Coins',right-inset,'right']])
   resultWord(label,xx,top-17,small?20:17,fog,side);
 const init=Math.max(firstRow*rowH,(myRow+1)*rowH-view);
 scrollClip(scoreList,x+12,top,w-24,view,rows.length*rowH,init);
 rows.forEach(({label,r,position},k)=>{
   const mid=top+rowH*(k+.5);
   if(mid+rowH/2<top+scoreList.offset||mid-rowH/2>top+scoreList.offset+view)return;
   if(label){
     box(g,x+13,mid-rowH/2+1,w-26-inset,rowH-2,4,'#1a353d');
     resultWord(label,left,mid,small?22:18,mint);return
   }
   const me=r===current,color=me?gold:paper,sz=small?23:19;
   resultWord(position+'.   '+(me&&!r.initials?'You':runner(r)+(me?'   ·   You':'')),left,mid,sz,color,'left',time-left-102);
   resultWord(seconds(r.time),time,mid,sz,color,'right',116);
   resultWord(String(r.coins),right-inset,mid,sz,color,'right',94)
 });
 // Keep the group label in view until the next group replaces it.
 if(scoreList.offset>0){
   const index=floor(scoreList.offset/rowH);
   let group=index;
   while(group>0&&!rows[group].label)group--;
   let next=group+1;
   while(next<rows.length&&!rows[next].label)next++;
   const push=Math.min(0,next*rowH-scoreList.offset-rowH);
   const stickyY=top+scoreList.offset+push;
   rect(g,x+12,stickyY,w-24-inset,rowH,'#0a1821');
   box(g,x+13,stickyY+1,w-26-inset,rowH-2,4,'#1a353d');
   resultWord(rows[group].label,left,stickyY+rowH/2,small?22:18,mint)
 }
 scrollEnd(scoreList,x+12,top,w-24,view);
 const by=top+view+(small?38:30),canName=qualifies&&!current.initials;
 line(g,[left,top+view+3,right,top+view+3],'#395464',1);
 ledgerFooter(left,right,by,qualifies);
 return bottom
}

const creditLines=['A game by Rhone Lachner','Topstep Hackathon','Fly control by Tick'];
function rollingCredits(x,cy,t){
 const lineHeight=small?31:38;
 g.save();g.shadowColor='#000510';g.shadowBlur=7;
 creditLines.forEach((credit,i)=>{
   const delta=low?(i-1)*lineHeight:63-(t-.35)*18+i*lineHeight;
   const a=low?1:1-range(abs(delta),small?14:28,small?35:55);
   if(a<=0)return;
   g.save();g.globalAlpha*=a;
   resultWord(credit,x,cy+delta,small?24:22,i===0?'#fff1cf':'#e4dfd2','center',small?327:W*.68,'serif');g.restore()
 });
 g.restore()
}
// Epilogue study. The central question and the open volume share one control.
const closingQuestion='When was it hardest to follow your plan?';
const bookTitle='Lessons from your journey';
function openBookMark(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 for(const d of [-1,1]){
   g.save();g.scale(d,1);
   poly(g,[0,-8,7,-13,22,-15,27,-12,30,-12,30,15,13,14,0,19],'#9b6338','#081f24',3);
   poly(g,[0,-6,9,-12,26,-12,26,12,12,12,0,17],'#daac60','#ffe99e',1.4);
   poly(g,[0,-7,8,-12,21,-15,23,-14,23,8,12,9,0,14],d>0?'#fff4c8':'#ffdd89');
   line(g,[5,-3,11,-6,18,-7],'#bc8744',1.7);
   line(g,[5,3,10,1,18,0],'#bc8744',1.7);g.restore()
 }
 poly(g,[9,1,14,-1,14,19,11,16,9,20],'#af3d24');
 line(g,[0,-6,0,13],'#a56834',2);
 shine(g,0,-17,7,'#ffe5a1');g.restore()
}
function reflectionButton(cx,cy){
 const w=small?546:436,h=81,x=cx-w/2,y=cy-h/2;
 const hot=hover==='takes'||document.activeElement===$('takes');
 buttonFace(g,x,y,w,h,'choice',hot);
 openBookMark(x+(small?60:48),cy,small?1:.91);
 const tx=cx+(small?33:29);
 resultWord(bookTitle,tx,cy-11,small?31:desktopType(25,22),'#fff0c4','center',w-108,'serif');
 resultWord('Trading psychology with Tick',tx,cy+(small?20:18),small?21:desktopType(16,14.5),'#b7e2d6','center',w-115);
 if(!overlay)control('takes',x,y,w,h,bookTitle+'. Trading psychology with Tick.')
}
// Keep comfortable touch targets under the more compact end controls.
function endButton(id,label,x,cy,w,h,primary=false,enabled=true){
 const hi=enabled&&(hover===id||document.activeElement===$(id));
 const y=cy-h/2;
 buttonFace(g,x,y,w,h,!enabled?'disabled':primary?'go':'choice',hi);
 const caption=overlay?word:resultWord;
 caption(label,x+w/2,cy,small?22:wide?desktopType(16.5,15):19,!enabled?'#8596a3':primary?'#182436':hi?gold:paper,'center',w-17);
 const tap=Math.max(h,small?80:wide?55:74);
 control(id,x,cy-tap/2,w,tap,label,enabled)
}
function finishActions(){
 const y=small?H-77:H-55,bh=small?65:wide?43:58;
 const gap=small?17:18,ww=small?[238,169,167]:wide?[209,155,216]:[232,173,239];
 let x=(W-ww.reduce((a,b)=>a+b,0)-2*gap)/2;
 for(const [i,id,title] of [[0,'journal','Choices & outcomes'],[1,'endingReplay','Replay ending'],[2,'action',small?'Start over':'Start from beginning']]){
   endButton(id,title,x,y,ww[i],bh,i===2);
   x+=ww[i]+gap
 }
}

function ledgerFooter(left,right,by,qualifies){
 const canName=qualifies&&!current.initials;
 const place=standings.place?'#'+standings.place:'—';
 resultWord('Rank '+place,left,by,small?24:19,paper,'left',small?112:88);
 const sw=small?173:132,nw=small?168:128,gap=small?17:14;
 const shareX=right-sw,initialsX=shareX-nw-gap;
 const badgeX=canName?initialsX-(small?62:53):left+(small?174:142);
 if(qualifies){
   const r=small?48:39;
   box(g,badgeX-r,by-(small?19:15),r*2,small?38:30,7,'#143b3e');
   resultWord('Top 5',badgeX,by,small?22:17,'#b2eee1','center',2*r-6)
 }
 if(overlay)return;
 for(const [id,label,x,width] of [['addName','Add your initials',initialsX,nw],['share','Share my results',shareX,sw]]){
   if(id==='addName'&&!canName)continue;
   const hi=hover===id,h=small?39:29;
   buttonFace(g,x,by-h/2,width,h,'choice',hi);
   resultWord(label,x+width/2,by,small?18.5:desktopType(14,13.5),hi?gold:paper,'center',width-13);
   // Keep the original touch height and use the gap as extra touch space.
   const extra=small?8:6;
   control(id,x-extra,by-(small?67:49)/2,width+2*extra,small?67:49,label)
 }
}

function resultsScreen(t){
 if(overlay==='takes'){showTakes();return}
 const modalUp=!!overlay;
 const shade=ink(0,small?564:433,'#030913ef','#050a1400');
 rect(g,0,0,W,small?564:433,shade);
 const footer=small?H-245:H-158;
 rect(g,0,footer,W,H-footer,ink(footer,H-footer,'#03091500','#020715ef'));
 const left=small?W*.5:W/2-307;
 const dy=small?29:66;
 g.save();g.shadowColor='#030619';g.shadowBlur=11;
 word('Journey complete',left,dy,small?45:betweenViews(57,50),'#fff0ce','center',small?660:542,'title');
 g.restore();
 const cy=dy+(small?41:58),dx=small?204:177;
 const stats=[[auraLabel(),gold],[coinCount(current.coins),paper],[seconds(current.time),paper]];
 stats.forEach(([label,color],i)=>{
   resultWord(label,left+(i-1)*dx,cy,small?23:20,color,'center',dx-16);
   if(i)shine(g,left+(i-1.5)*dx,cy,4.5,'#d0a565')
 });
 if(!modalUp)control('rank',left-dx*1.47,cy-22,dx*.94,44,'Your Aura. '+rank()+'. See your progress.');
 const base=finalLedger();
 if(!small){
   line(g,[left-117,cy+32,left-13,cy+32],'#e1c1818c',1);
   line(g,[left+13,cy+32,left+117,cy+32],'#e1c1818c',1);
   shine(g,left,cy+32,6.8,gold)
 }
 const lesson=[closingQuestion,bookTitle+'. Trading psychology with Tick.'];
 g.save();g.shadowColor='#020816';g.shadowBlur=8;g.shadowOffsetY=1;
 resultWord(closingQuestion,left,small?112:205,small?23.5:20,'#c7bdad','center',small?697:568,'serif');
 g.restore();
 screenLayer(betweenViews(1,.91),left,205,()=>reflectionButton(left,small?188:296));
 // Keep the sleeping foxes clear in portrait. When the board is
 // tall, use the empty space on the right instead of crossing the ears.
 const beside=small&&base>432;
 rollingCredits(small?(beside?W*.745:left):W/2+302,small?(beside?Math.max(553,base+47):base+47):base+67,t);
 screenLayer(betweenViews(1,.93),W/2,H,finishActions);
 if(modalUp){
   for(const id of ['journal','takes','share','addName','endingReplay','prev','next','rank'])$(id).hidden=true;
   if(overlay==='nameEntry')showInitials();
   else if(overlay==='shareCard')showCard();

   else if(overlay==='journal'){showJournal();announce(journalText())}
   else {rankLog(false);announce(rank()+'. '+lowerSummary()+' '+goals.map((v,i)=>v+' '+gradeLabel(i)).join('. '))}
 }else announce('Journey complete. '+auraLabel()+'. '+coinCount(current.coins)+'. '+seconds(current.time)+'. '+lesson.join(' ')+' Rank '+standings.place+(standings.qualifies?' in the top five. ':'. ')+scoreSummary()+' '+creditLines.join('. ')+'.')
}
function hideFinalControls(){
 for(const id of ['prev','next','scoreScroll','initials','addName','saveName','download','share'])$(id).hidden=true
}
function drawFinale(){
 const playing=denPlaying();
 // Only hide inactive controls. Re-hiding a focused element every frame
 // disrupts keyboard navigation on some browsers.

 if(playing||overlay!=='nameEntry')$('initials').hidden=true;
 if(playing||overlay)$('scoreScroll').hidden=true;
 const active=playing?[]:overlay==='nameEntry'?['action','saveName']:overlay==='shareCard'?['action','download']:
   overlay==='journal'?['action','reveal']:overlay==='takes'?['action','prev','next']:overlay?['action']:
   ['action','journal','takes','endingReplay','share','rank',...(standings.qualifies&&!current.initials?['addName']:[])];
 for(const id of buttonIds)if(!active.includes(id))$(id).hidden=true;
 $('commentary').textContent='';
 if(playing){paintEnding();return}
 const t=Math.max(0,S.age-endTime());
 cinema.size(W,H,small);
 if(overlay==='takes')prepareSpread();
 cinema.denEnding(denClock(S.age-denAt),aura()===5,t);
 g.save();
 if(!low&&!overlay)g.globalAlpha=.3+.7*range(t,0,.56);
 resultsScreen(t);g.restore()
}

