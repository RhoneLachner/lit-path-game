// @sound-bank
const featherRoute=true, fullTrail=true, riverPractice=false, useWideLayout=true;
// Give the fly one more loop in the den before Tick makes his entrance.
const flyDetour=1.65,denWalkExtra=1.05;
// Slow the family and tracking camera together through the entrance.
// Ease the clock back to real time as the cub settles, before the fly arrives.
function denClock(seconds){
 const easeStart=5.4,easeEnd=7.2;
 const coast=Math.max(0,Math.min(easeEnd-easeStart,seconds-easeStart));
 const travel=Math.min(seconds,easeStart)+coast*(1-.5*coast/(easeEnd-easeStart));
 return seconds-denWalkExtra*travel/((easeStart+easeEnd)*.5)
}
