// The Shrine and the shared journey state. Distances are measured along the path in the atlas.
const $ = id => document.getElementById(id);
const canvas=$('stage'), g=canvas.getContext('2d'), pen=g, bg=new Image();
const castImage=new Image(),poolImage=new Image();
const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow=matchMedia('(max-width:730px) and (orientation:portrait), (max-width:1024px) and (max-aspect-ratio:4/5)');
const portraitPhone=matchMedia('(max-width:540px) and (orientation:portrait) and (pointer:coarse)');
const landscapePhone=matchMedia('(max-height:540px) and (orientation:landscape) and (pointer:coarse)');
let W,H,small,compact,actionHeight,hitHeight,wide=false;
// Interpolate on the displayed width. Smaller canvases already scale the text down.
let typeReduction=0;
function desktopType(base,target){
 return Math.round(2*mix(base,target,typeReduction))/2
}
// One camera blend drives the world, film plates, edge limits and HUD.
// Use the rendered width in CSS pixels. Device pixel ratio controls sharpness only.
let autoView=0, viewOverride=null, lastLayout='';
const viewAmount=()=>viewOverride??autoView;
const betweenViews=(close,far)=>mix(close,far,viewAmount());
function panoramic(){return viewAmount()>0}
function sideRoom(){return 94*viewAmount()}
// Interpolate visible world width so the lens and the available scenery agree.
function cameraFactor(){return 1/betweenViews(1/.92,1/.755)}
function cinematicFactor(){return 1/betweenViews(1/.92,1/.765)}
function viewLeft(center,width){
 return clamp(center-width/2,-sideRoom(),724+sideRoom()-width)
}
function screenLayer(scale,x,y,draw,offsetY=0,offsetX=0){
 if(scale===1&&!offsetY&&!offsetX)return draw();
 const prior=activeLayer;
 activeLayer={scale,dx:x*(1-scale)+offsetX,dy:y*(1-scale)+offsetY};
 g.save();g.translate(activeLayer.dx,activeLayer.dy);g.scale(scale,scale);
 try{return draw()}finally{g.restore();activeLayer=prior}
}
let activeLayer=null;
// Distances in screen pixels, converted once per resize. The same layer
// transform positions the artwork and the native button hit areas.
const bottomInsetPx=14,tickGapPx=8;
// Keep a left margin for the widest portrait bubble on narrow screens.
const tickInset=()=>small?Math.min(14,7*unitsPerPixel):(wide?24:14)*unitsPerPixel;
let unitsPerPixel=1;
const actionLift=()=>bottomInsetPx*unitsPerPixel;
const stripDepth=y=>H-y+Math.ceil(actionLift()/uiFactor())+1;
const uiFactor=()=>wide?betweenViews(1,mix(.935,.86,typeReduction)):1;
function afterStrip(){return H-(H-desktopBar)*uiFactor()}

function resize(){
  const portrait=narrow.matches, phone=!portrait&&landscapePhone.matches;
  const {width:displayed,height:frameHeight}=canvas.getBoundingClientRect();
  if(!displayed&&lastLayout)return false;
  const width=displayed||(portrait?760:1280), dpr=window.devicePixelRatio||1;
  const layout=[portrait,phone,width,frameHeight,dpr].join();
  if(layout===lastLayout)return false;
  lastLayout=layout;
  small=portrait;compact=!portrait&&!phone;wide=useWideLayout&&compact;
  // Closer at 760 CSS pixels and below, fully wide at 1040 and above.
  autoView=wide?range(width,760,1040):0;
  viewOverride=null;
  const status=$('viewStatus');
  status.dataset.view='';status.textContent='';
  tickBackdrop=null;
  H=small?1038:wide?800:902;
  // Keep a square world pixel. Resize the view, not character proportions.
  const ratio=frameHeight>0?width/frameHeight:1280/H;
  W=small?760:clamp(round(H*ratio),wide?1200:1280,round(H*2.4));
  if(!small)autoView=Math.max(autoView,range(W,1280,1620));
  typeReduction=wide?clamp((width-840)/320):0;
  unitsPerPixel=Math.min(2.75,frameHeight>0?H/frameHeight:W/width);
  const density=clamp(width*dpr/W,1,2);
  const px=round(W*density),py=round(H*density);
  if(canvas.width!==px)canvas.width=px;
  if(canvas.height!==py)canvas.height=py;
  g.setTransform(px/W,0,0,py/H,0,0);
  hitHeight=clamp(Math.ceil(44*W/width),40,60);
  actionHeight=wide?40:compact?clamp(round(44*W/width),58,76):85;
  g.imageSmoothingEnabled=false;
  return true
}
