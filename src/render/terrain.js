// World positions stay in the original 724 x 2172 coordinate system. Every
// scenery crop, including freshly redrawn foreground masks, uses the same map.
const landscapeScale=2, wingsAtlas=new Image(), skyAtlas=new Image();
function drawWings(ctx,y=0,height=2172){
 if(!panoramic()&&!(y===0&&S.phase==='finish'&&!low))return;
 ctx.save();ctx.imageSmoothingEnabled=true;
 if(y===0)ctx.drawImage(skyAtlas,-96,-96,916,96.65);
 ctx.drawImage(wingsAtlas,0,y*2,192,height*2,-96,0,96.75,height);
 ctx.drawImage(wingsAtlas,192,y*2,192,height*2,723.25,0,96.75,height);
 ctx.restore()
}
function terrain(ctx,sx=0,sy=0,sw=724,sh=2172,dx=0,dy=0,dw=sw,dh=sh){
 const r=landscapeScale;
 ctx.save();
 // At 2x zoom the game samples the prepared map at its native resolution.
 // Linear sampling keeps small leaves stable between fractional camera steps.
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='low';
 if(sx===0&&sy===0&&sw===724&&sh===2172)drawWings(ctx);
 ctx.drawImage(bg,sx*r,sy*r,sw*r,sh*r,dx,dy,dw,dh);
 ctx.restore()
}

