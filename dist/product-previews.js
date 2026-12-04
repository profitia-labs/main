(() => {
  'use strict';
  const captures = window.ProfitiaProductCaptures;
  if (!captures) return;
  const labels = { multiscreen: 'Multiscreen · Four-chart workspace', perps: 'Perpetuals terminal', tokens: 'Token discovery', funded: 'Funded accounts · Coming soon' };
  const widths = 1920;
  const heights = {perps:1000,tokens:1000,funded:1200,multiscreen:1000};
  const observer = new ResizeObserver(entries => entries.forEach(({target}) => fit(target)));
  function fit(view) {
    const frame = view.querySelector('iframe');
    if (!frame) return;
    const key = view.classList.contains('capture-multiscreen') ? 'multiscreen' : view.classList.contains('capture-tokens') ? 'tokens' : view.classList.contains('capture-funded') ? 'funded' : 'perps';
    const scale = view.clientWidth / widths;
    frame.style.width = widths + 'px';
    frame.style.height = heights[key] + 'px';
    frame.style.transform = `scale(${scale})`;
    view.style.height = heights[key] * scale + 'px';
  }
  function view(key) {
    const el = document.createElement('div');
    el.className = 'authentic-view capture-' + key;
    const frame = document.createElement('iframe');
    frame.title = labels[key] + ' — captured Profitia interface, 4 December 2026';
    frame.setAttribute('sandbox','');
    frame.setAttribute('tabindex','-1');
    frame.setAttribute('scrolling','no');
    frame.srcdoc = captures[key];
    el.append(frame);
    return el;
  }
  function install(host,key) {
    if (!host) return;
    host.classList.add('authentic-host');
    // Retain original nodes for existing demo listeners; never show invented data over real views.
    Array.from(host.children).forEach(el => {
      if(el.classList.contains('mobile-chapter')) return;
      el.hidden = true; el.inert = true; el.setAttribute('aria-hidden','true');
    });
    host.append(view(key));
    const bar=document.createElement('div');bar.className='capture-caption';
    const note=document.createElement('span');note.textContent=labels[key]+' · Captured 04 Dec 2026';
    const expand=document.createElement('button');expand.type='button';expand.className='capture-expand';expand.dataset.capture=key;expand.textContent='Expand interface ↗';
    bar.append(note,expand);host.append(bar);
  }
  install(document.querySelector('.trading-shell'),'perps');
  install(document.querySelector('[data-screen="0"]'),'tokens');
  install(document.querySelector('[data-screen="1"]'),'perps');
  install(document.querySelector('[data-screen="2"]'),'multiscreen');
  const fundedPreview=document.createElement('article');fundedPreview.className='platform-screen';fundedPreview.setAttribute('aria-label','Profitia funded accounts preview');install(fundedPreview,'funded');window.profitiaFundedPreview=fundedPreview;
  const dialog=document.createElement('dialog');dialog.className='capture-dialog';
  dialog.setAttribute('aria-label','Profitia captured interface');
  dialog.innerHTML='<header><div><strong>Inside Profitia</strong><span>Captured product interface · 04 Dec 2026 · Not live trading</span></div><button type="button" class="capture-close" aria-label="Close interface preview">Close ×</button></header><div class="capture-dialog-scroll"></div><footer><span>Captured Profitia interfaces and charts · Not live market data.</span><a href="https://profitia-sepia.vercel.app/" target="_blank" rel="noopener noreferrer">Open Profitia app ↗</a></footer>';
  document.body.append(dialog);
  let returnFocus;
  document.addEventListener('click',event=>{
    const button=event.target.closest('.capture-expand');if(!button)return;
    returnFocus=button;
    const area=dialog.querySelector('.capture-dialog-scroll');area.replaceChildren(view(button.dataset.capture));
    dialog.showModal();sync();dialog.querySelector('.capture-close').focus();
  });
  dialog.querySelector('.capture-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>returnFocus?.focus());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  function sync(){document.querySelectorAll('.authentic-view').forEach(el=>{observer.observe(el);fit(el);});}
  // Detail-page leases and decorative hero clones share these same captured views.
  addEventListener('profitia-route',()=>requestAnimationFrame(sync));
  addEventListener('resize',()=>requestAnimationFrame(sync));
  // Views cloned into route heroes after load must be fitted as well.
  new MutationObserver(()=>requestAnimationFrame(sync)).observe(document.body,{childList:true,subtree:true});
  requestAnimationFrame(sync);
})();
