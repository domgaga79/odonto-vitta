/* Efeitos isolados: uma falha em outro recurso não bloqueia as animações. */
(() => {
  'use strict';
  const whatsapp = document.querySelector('.whatsapp-float');
  // Ativadas desde a abertura, conforme configuração solicitada para este site.
  const running = new Map();
  const seen = new WeakSet();
  let waAnimation;
  const targets = [...document.querySelectorAll('.hero .eyebrow,.hero h1,.hero-copy,.hero-actions,.trust-item,.proof-intro,.proof-item,.section-head > *,.treatment,.step,.about-visual,.about-copy > *,.booking-copy > *,.field,.booking-form > .btn,.location-grid > div:first-child > *,.map')];
  function reveal(el, delay = 0) {
    if (typeof el.animate !== 'function' || el.contains(document.activeElement)) return;
    running.get(el)?.cancel();
    const index = targets.indexOf(el);
    const horizontal = el.classList.contains('treatment') ? (index % 2 ? 30 : -30) : 0;
    const animation = el.animate([
      {opacity:0,transform:'translate('+horizontal+'px, 48px) scale(.97)'},
      {opacity:1,transform:'translate(0, 0) scale(1)'}
    ],{duration:1000,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
    running.set(el,animation);
    animation.onfinish = () => {if(running.get(el) === animation) running.delete(el);};
  }
  function stopWhatsApp(){waAnimation?.cancel();}
  function startWhatsApp(){
    stopWhatsApp();
    if(document.hidden || whatsapp.matches(':hover,:focus') || !whatsapp.animate) return;
    waAnimation = whatsapp.animate([
      {transform:'translate(0px, 0px)',offset:0},
      {transform:'translate(-15px, 0px)',offset:.5},
      {transform:'translate(0px, 0px)',offset:1}
    ],{duration:5000,iterations:Infinity,easing:'ease-in-out'});
  }
  function replayVisible(){
    let i=0;
    targets.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom>0 && r.top<innerHeight){reveal(el,Math.min(i++ * 150,650));}});
  }
  document.addEventListener('focusin',e=>{targets.forEach(el=>{if(el.contains(e.target))running.get(el)?.cancel();});});
  whatsapp.addEventListener('mouseenter',stopWhatsApp);
  whatsapp.addEventListener('mouseleave',startWhatsApp);
  whatsapp.addEventListener('focus',stopWhatsApp);
  whatsapp.addEventListener('blur',startWhatsApp);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWhatsApp();else startWhatsApp();});
  document.documentElement.dataset.motion='on';
  startWhatsApp();
  // Observe após a primeira pintura: entrada inicial não é consumida antes de renderizar.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        let sequence=0;
        entries.forEach(entry=>{
          if(entry.isIntersecting && !seen.has(entry.target)){
            seen.add(entry.target);reveal(entry.target,Math.min(sequence++ * 150,650));
          } else if(!entry.isIntersecting){seen.delete(entry.target);}
        });
      },{threshold:0,rootMargin:'0px 0px -24px 0px'});
      targets.forEach(el=>observer.observe(el));
    }else replayVisible();
  }));
})();
