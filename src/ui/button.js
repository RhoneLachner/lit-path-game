// One inset rule, with an equal perpendicular offset from all eight sides.
function buttonFace(c,x,y,w,h,kind='choice',hot=false){
 const corner=Math.min(13,Math.max(6,Math.round(h*.205)));
 const inset=h<34?3:h<47?3.5:h<62?4:5;
 const innerCut=corner-(2-Math.SQRT2)*inset;
 const bright=kind==='go'||kind==='held',inactive=kind==='disabled';
 const [top,bottom,rule]=kind==='go'
   ?[hot?'#fff0b1':'#ffe49e',hot?'#f9c967':'#eab055','#84501891']
   :kind==='held'?['#b8f5e8','#63c2b5','#185754aa']
   :inactive?['#243842','#16242e','#7e939a61']
   :kind==='lit'?['#845424','#402613','#ffd477da']
   :hot?['#4c716a','#28504d','#ffe6a8cd']
   :['#385b56','#183637','#d6e6bd75'];
 const wash=c.createLinearGradient(0,y,0,y+h);
 wash.addColorStop(0,top);wash.addColorStop(1,bottom);
 c.save();
 c.shadowBlur=7;c.shadowColor='#02091380';c.shadowOffsetY=2;
 box(c,x,y,w,h,corner,wash);
 c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent';
 c.clip();
 const rim=c.createLinearGradient(0,y,0,y+h);
 rim.addColorStop(0,bright?'#fff9dc76':'#e9fff04a');
 rim.addColorStop(.11,'#fbffff08');rim.addColorStop(.83,'#1b151100');
 rim.addColorStop(1,'#100c1c41');
 c.fillStyle=rim;c.fillRect(x,y,w,h);
 c.lineJoin='miter';
 box(c,x+inset,y+inset,w-2*inset,h-2*inset,innerCut,null,rule,h>62?1.28:1);
 c.restore()
}

