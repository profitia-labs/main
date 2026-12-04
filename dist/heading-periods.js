// Heading periods: a heading's closing period is dropped, so a period is kept only between sentences
// (e.g. "EVERY MOVE. A NEW DIMENSION"). Headings inside the product UI mock-ups are left alone, except the mobile
// chapter titles. Body text is untouched.
(()=>{
  const SKIP='.platform-screen :not(.mobile-chapter)>:is(h1,h2,h3,h4,h5,h6)';
  const HEADINGS='h1,h2,h3,h4,h5,h6';
  function tidy(h){
    if(h.matches(SKIP))return;
    const walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let last=null;
    while(walk.nextNode())if(walk.currentNode.nodeValue.trim())last=walk.currentNode;
    if(last&&/\.\s*$/.test(last.nodeValue))last.nodeValue=last.nodeValue.replace(/\.(\s*)$/,'$1');
  }
  document.querySelectorAll(HEADINGS).forEach(tidy);
  // Headings written later (route views, the dialog title) are tidied when they appear or change.
  new MutationObserver(list=>{
    const hs=new Set();
    for(const m of list){
      const h=(m.target.nodeType===1?m.target:m.target.parentElement)?.closest(HEADINGS);if(h)hs.add(h);
      m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches(HEADINGS))hs.add(n);n.querySelectorAll(HEADINGS).forEach(x=>hs.add(x));}});
    }
    hs.forEach(tidy);
  }).observe(document.body,{childList:true,subtree:true});
})();
