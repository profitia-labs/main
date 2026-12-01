(() => {
  'use strict';
  const field = document.createElement('div');
  field.className = 'space-twinkles';
  field.setAttribute('aria-hidden', 'true');
  document.body.prepend(field);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = [];
  const minimal = () => reduced.matches || document.body.classList.contains('paused');
  const place = star => {
    star.style.left = (2 + Math.random() * 96) + '%';
    star.style.top = (2 + Math.random() * 96) + '%';
    const size = .8 + Math.random() * 1.3;
    star.style.width = star.style.height = size + 'px';
  };
  function cycle(star, slot, initial = false) {
    // Reposition only while invisible, so stars never jump across the sky.
    place(star);
    const brightness = .25 + Math.random() * .4;
    const duration = 4200 + Math.random() * 5600;
    const animation = star.animate([
      {opacity:0,offset:0},
      {opacity:brightness,offset:.34},
      {opacity:brightness*.65,offset:.58},
      {opacity:0,offset:.85},
      {opacity:0,offset:1}
    ], {duration, delay:initial ? 0 : Math.random()*1200, easing:'ease-in-out', fill:'both'});
    // Start the first frame partway through each independent twinkle cycle.
    if (initial) animation.currentTime = duration * (.18 + Math.random() * .52);
    animations[slot] = animation;
    animation.onfinish = () => { animation.cancel(); cycle(star, slot); };
    if (minimal() || document.hidden) animation.pause();
  }
  for (let i=0;i<(innerWidth<700?170:340);i++) {
    const star=document.createElement('i');field.append(star);cycle(star,i,true);
  }
  function sync() {
    const stopped = minimal() || document.hidden;
    field.hidden = reduced.matches;
    animations.forEach(animation => stopped ? animation.pause() : animation.play());
  }
  addEventListener('profitia-motion',sync);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
})();
