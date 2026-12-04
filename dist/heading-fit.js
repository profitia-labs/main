// Michroma is a wide face: a heading whose longest word is wider than its column is stepped down until that word
// fits, so words never break or spill past the screen. Runs on load, when fonts arrive, on resize and on route change.
(()=>{
  const SEL='h1,h2,h3';
  function fit(h){
    if(h.closest('.platform-screen'))return;
    h.style.fontSize='';
    const cs=getComputedStyle(h),box=h.getBoundingClientRect();
    if(!h.clientWidth||!box.width)return;               // hidden right now
    // Measured on screen, so a reveal animation's scale applies to both the words and the column.
    const width=box.width*(h.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))/h.offsetWidth;
    let longest=0;const range=document.createRange(),walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()){const t=walk.currentNode,re=/\S+/g;let m;
      while((m=re.exec(t.nodeValue))){range.setStart(t,m.index);range.setEnd(t,m.index+m[0].length);
        longest=Math.max(longest,range.getBoundingClientRect().width);}}
    if(longest>width)h.style.fontSize=(parseFloat(getComputedStyle(h).fontSize)*width/longest*.97).toFixed(1)+'px';
  }
  let queued=false;
  const all=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;document.querySelectorAll(SEL).forEach(fit);});};
  all();document.fonts?.ready.then(all);addEventListener('resize',all);addEventListener('hashchange',()=>setTimeout(all,60));addEventListener('load',all);
  // Headings that animate in are re-checked once they have settled.
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)setTimeout(()=>fit(e.target),900);}));
  document.querySelectorAll(SEL).forEach(h=>io.observe(h));
})();
