(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let context=null,lenis=null,ticker=null;let minimal=reduced.matches||document.body.classList.contains('paused');
if(!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
function teardown(){if(context){context.revert();context=null;}if(lenis){lenis.destroy();lenis=null;window.profitiaLenis=null;}if(ticker){gsap.ticker.remove(ticker);ticker=null;}}
function configure(){teardown();document.body.classList.toggle('motion-minimal',minimal);const home=!document.getElementById('home-page').hidden;const mobile=innerWidth<=600;
 if(!minimal&&!('ontouchstart' in window)){lenis=new Lenis({duration:1.08,smoothWheel:true,syncTouch:false,anchors:false,prevent:node=>!!node.closest('dialog')});window.profitiaLenis=lenis;lenis.on('scroll',ScrollTrigger.update);ticker=time=>lenis.raf(time*1000);gsap.ticker.add(ticker);gsap.ticker.lagSmoothing(0);}
 context=gsap.context(()=>{
 gsap.to('.page-progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:()=>ScrollTrigger.maxScroll(window),scrub:true}});
 if(minimal)return;
 if(home){
  gsap.fromTo('.hero h1',{y:45,opacity:.2},{y:0,opacity:1,duration:1,ease:'power3.out'});
  gsap.fromTo('.hero-description',{y:20,opacity:0},{y:0,opacity:1,duration:.9,delay:.2,ease:'power2.out'});
  if(!mobile){gsap.fromTo('.trading-shell',{rotationX:13,rotationY:-4,y:12},{rotationX:0,rotationY:0,y:0,ease:'none',scrollTrigger:{trigger:'.terminal-stage',start:'top 75%',end:'center 35%',scrub:1}});gsap.to('.hud-a',{y:-65,x:20,rotation:0,scrollTrigger:{trigger:'.terminal-stage',start:'top 80%',end:'bottom top',scrub:1}});gsap.to('.hud-b',{y:50,x:-15,rotation:0,scrollTrigger:{trigger:'.terminal-stage',start:'top 80%',end:'bottom top',scrub:1}});}
  gsap.to('.wire-grid',{y:140,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.utils.toArray('.execution-panel').forEach((el,i)=>gsap.fromTo(el,{rotationY:i?-24:24,rotationX:12,y:70},{rotationY:0,rotationX:0,y:0,ease:'none',scrollTrigger:{trigger:'.execution-grid',start:'top 95%',end:'center 55%',scrub:1}}));
  gsap.fromTo('.staking-screen',{rotationY:-22,rotationX:8,y:80},{rotationY:0,rotationX:0,y:0,ease:'none',scrollTrigger:{trigger:'.token-section',start:'top 95%',end:'center 65%',scrub:1}});
  gsap.fromTo('.closing-section h2',{scale:.85,y:45},{scale:1,y:0,ease:'none',scrollTrigger:{trigger:'.closing-section',start:'top 90%',end:'center 60%',scrub:1}});
 }else{
  if(document.querySelector('.route-hero h1'))gsap.from('.route-hero h1',{y:35,opacity:0,duration:.8,ease:'power3.out'});
  gsap.utils.toArray('.detail-card').forEach((el,i)=>gsap.from(el,{y:30,rotationY:8,opacity:.4,duration:.7,delay:i*.06,scrollTrigger:{trigger:el,start:'top 94%',once:true}}));
  if(document.querySelector('.route-card-scene'))gsap.fromTo('.route-card-scene .lux-card',{rotationY:-30,rotationZ:-12},{rotationY:15,rotationZ:5,scrollTrigger:{trigger:'.route-card-scene',start:'top bottom',end:'bottom top',scrub:1}});
  if(document.querySelector('.about-wordmark'))gsap.fromTo('.about-wordmark',{x:-35},{x:35,scrollTrigger:{trigger:'.about-wordmark',start:'top bottom',end:'bottom top',scrub:1}});
 }
 });ScrollTrigger.refresh();
}
window.addEventListener('profitia-route-before',teardown);window.addEventListener('profitia-route',()=>requestAnimationFrame(configure));window.addEventListener('profitia-motion',e=>{minimal=e.detail.paused;configure();});
let width=innerWidth;window.addEventListener('resize',()=>{if(Math.abs(innerWidth-width)>80){width=innerWidth;configure();}});
function book(price=148.32){const fmt=n=>n.toFixed(price>10000?0:2);document.getElementById('book-mid').innerHTML=fmt(price)+' <small>↗</small>';for(const [id,sign] of [['book-asks',1],['book-bids',-1]])document.getElementById(id).innerHTML=Array.from({length:6},(_,i)=>`<div class="book-row ${sign===1?'ask':'bid'}" style="--depth:${24+(i*17)%67}%"><span>${fmt(price*(1+sign*(sign===1?6-i:i+1)*.0008))}</span><span>${(1.24+i*.47).toFixed(2)}</span><span>${(5.21+i*2.34).toFixed(2)}</span></div>`).join('');}
window.addEventListener('profitia-market',e=>book(e.detail.price));book();configure();
})();
