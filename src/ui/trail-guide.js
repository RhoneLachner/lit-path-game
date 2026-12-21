// Chapter One's guide is untimed. Only the acknowledgement is interactive
// until it hands the action button back to the first trail prompt.
const trailGuide = {
  title:'Guide the cub home',
  rows:[
    ['At the top', 'Track your coins, Aura, and the cub’s trust.'],
    ['At the bottom', 'Read the prompt, then choose an action.'],
    ['Tick is your guide', 'He shares tips. Choose Ask Tick for a hint.']
  ]
};
function showTrailGuide(){
  S.welcome=true;
  const action=$('action');
  action.setAttribute('aria-describedby','state');
  announce([trailGuide.title+'.',...trailGuide.rows.map(row=>row.join('. '))].join(' '));
  $('commentary').textContent='';
  paint();
  action.focus({preventScroll:true})
}
function closeTrailGuide(){
  S.welcome=false;
  S.age=0;
  $('action').removeAttribute('aria-describedby');
  hover='';downAction='';
  paint();
  $('action').focus({preventScroll:true})
}

function guideBranch(x,y,dir){
  g.save();g.translate(x,y);g.scale(dir,1);
  line(g,[0,0,18,-2,35,-6,53,-14],'#bba67c',1.35);
  for(const [a,b,r] of [[7,-1,-.99],[15,-2,.47],[24,-3,-1.13],[33,-6,.26],[41,-9,-1.04],[48,-12,-.34]]){
    g.save();g.translate(a,b);g.rotate(r);
    poly(g,[0,0,5,-3,13,0,5,3],a>35?'#baa664':'#73aa93');
    g.restore()
  }
  g.restore()
}
function guideIcon(i,x,y,t){
  g.save();g.translate(x,y);
  if(!i){
    coin(-5,-7,1.22);
    paw(15,-4,.71,mint);
    for(let a=0;a<5;a++)box(g,a*11-27,13,9,7,1.7,a<2?gold:'#34494b',a<2?'#ffecad':'#728b89',.8)
  }else if(i===1){
    line(g,[-20,-15,20,-15],'#e9f8ed',2);
    line(g,[-12,-9,12,-9],'#9bb8b8',1.6);
    box(g,-26,-2,24,16,3,'#ffd37b','#fff0ba',1);
    box(g,2,-2,24,16,3,'#215459','#8dc6bf',1);
    poly(g,[-15,5,-13,23,-9,19,-5,26,0,23,-4,16,2,15],'#fffbed','#0a1a21',3.8)
  }else{
    showTick(g,t,-33,28,66,false,false,'smirk')
  }
  g.restore()
}

function paintTrailGuide(){
  const t=low?0:S.clock;
  const scale=small?1.29:clamp(unitsPerPixel*.98, .95, 1.44);
  const w=542, h=small?482:444;
  const cx=W/2,cy=H/2+25*scale;
  const left=cx-w/2,top=cy-h/2;
  rect(g,0,0,W,H,'#030b18a6');
  screenLayer(scale,cx,cy,()=>{
    const wash=ink(top,h,'#143539f9','#091823f7');
    wash.addColorStop(.50,'#10272df9');
    g.save();g.shadowColor='#010711bf';g.shadowBlur=32;g.shadowOffsetY=10;
    box(g,left,top,w,h,19,wash,'#d1b37a',1.35);g.restore();
    box(g,left+6,top+6,w-12,h-12,15,null,'#f4d59342',1);
    // The cub rests on the frame, in the same moonlight as the trail.
    glow(g,cx,top-12,91,'#76c3ff',.23);
    for(const dir of [-1,1]){
      guideBranch(cx+dir*64,top-2,dir);
      shine(g,cx+dir*79,top-24,4.4,gold);
      shine(g,cx+dir*136,top-7,3,'#f7d898')
    }
    kit(cx-7,top+4,1,false,false,2.04,t);
    word(trailGuide.title,cx,top+48,small?42:39,paper,'center',w-66,'title');
    const grad=g.createLinearGradient(left+32,0,left+w-32,0);
    grad.addColorStop(0,'#dabb7b00');grad.addColorStop(.5,'#dabb7ba6');grad.addColorStop(1,'#dabb7b00');
    line(g,[left+32,top+83,left+w-32,top+83],grad,1);
    shine(g,cx,top+83,7,gold);
    const x=left+124,space=w-158,step=small?94:84;
    trailGuide.rows.forEach(([name,detail],i)=>{
      const y=top+131+i*step;
      if(i)line(g,[left+39,y-step/2,left+w-39,y-step/2],'#93c7bd30',1);
      guideIcon(i,left+76,y,t);
      word(name,x,y-14,small?25:20,i===2?mint:gold,'left',space);
      word(detail,x,y+13,small?24:20.5,'#f3f1e6','left',space,'serif')
    });
    const bw=small?224:198,bh=small?63:48,by=top+h-bh-29;
    const hot=hover==='action';
    buttonFace(g,cx-bw/2,by,bw,bh,'go',hot);
    word('Got it',cx,by+bh/2,small?26:19,'#192532','center');
    control('action',cx-bw/2,by,bw,bh,'Got it')
  })
}

