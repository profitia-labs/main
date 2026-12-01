(()=>{'use strict';const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));const ease=n=>n*n*(3-2*n);function pose(progress,count){const phase=clamp(progress)*count,index=Math.min(count-1,Math.floor(phase)),local=phase-index;
const entrance=1-ease(clamp(local/.32));const exit=index<count-1?ease(clamp((local-.68)/.32)):0;
// Swap faces exactly edge-on; both halves keep turning in the same direction.
const turn=entrance+exit;return{index,phase,rotationY:entrance*(index===0?-24:90)-exit*90,rotationX:turn*7,y:turn*20,x:-turn*35,z:-110*turn,scale:1-turn*.055};}
function transform(p){if(Math.abs(p.rotationY)+Math.abs(p.rotationX)+Math.abs(p.y)+Math.abs(p.x||0)+Math.abs(p.z||0)<.01&&Math.abs(p.scale-1)<.001)return "none";return `translate3d(${p.x||0}px,${p.y}px,${p.z||0}px) rotateX(${p.rotationX}deg) rotateY(${p.rotationY}deg) scale(${p.scale})`;}function damp(value,target,seconds,speed=14){return target+(value-target)*Math.exp(-speed*Math.max(0,seconds));}
function tracker(){let value=null,last=null;return {step(target,time,instant=false){const dt=last===null?0:Math.min(.05,Math.max(0,(time-last)/1000));last=time;value=value===null||instant?target:damp(value,target,dt);if(Math.abs(target-value)<.00001)value=target;return value;},reset(){value=null;last=null;}};}
window.ProfitiaMotion={clamp,ease,pose,transform,damp,tracker};})();
