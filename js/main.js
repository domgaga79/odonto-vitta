'use strict';
// País + DDD + telefone oficial da clínica.
const WHATSAPP_NUMBER = '5575981085493';
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
function closeMenu() {
  menu.classList.remove('open'); document.body.classList.remove('menu-open');
  menuBtn.textContent = '☰'; menuBtn.setAttribute('aria-expanded','false');
  menuBtn.setAttribute('aria-label','Abrir menu');
}
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  document.body.classList.toggle('menu-open', open);
  menuBtn.textContent = open ? '×' : '☰';
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {if(e.key === 'Escape' && menu.classList.contains('open')){closeMenu();menuBtn.focus();}});
window.addEventListener('resize', () => {if(innerWidth > 900) closeMenu();});
const header = document.querySelector('.header');
const progress = document.querySelector('.reading-progress');
const backTop = document.querySelector('.back-top');
let ticking = false;
function updateScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 36);
  backTop.classList.toggle('shown', y > 600);
  const available = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (available > 0 ? Math.min(y / available,1) : 0) + ')';
  ticking = false;
}
window.addEventListener('scroll', () => {if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}}, {passive:true});
backTop.addEventListener('click', () => document.querySelector('#inicio').scrollIntoView());
updateScroll();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window) {
  const active = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting) menu.querySelectorAll('a[href^="#"]').forEach(a => {
      if(a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }), {rootMargin:'-15% 0px -55% 0px', threshold:0});
  document.querySelectorAll('section[id]').forEach(el => active.observe(el));
}
const interests = ['Avaliação geral','Ortodontia / aparelho','Clareamento','Implante ou prótese','Tratamento de canal','Atendimento infantil'];
document.querySelectorAll('.treatment a').forEach((a,i) => a.addEventListener('click', () => {
  document.getElementById('interest').value = interests[i];
}));
const phone = document.getElementById('phone');
phone.addEventListener('input', () => {
  const digits = phone.value.replace(/\D/g,'').slice(0,11);
  const split = digits.length > 10 ? 7 : 6;
  phone.value = digits.length > split ? '('+digits.slice(0,2)+') '+digits.slice(2,split)+'-'+digits.slice(split) : digits.length>2 ? '('+digits.slice(0,2)+') '+digits.slice(2) : digits;
  phone.setCustomValidity('');
});
document.getElementById('bookingForm').addEventListener('submit', e => {
  e.preventDefault();
  const digits = phone.value.replace(/\D/g,'');
  if(digits.length < 10){phone.setCustomValidity('Informe um telefone válido com DDD.');phone.reportValidity();return;}
  const data = new FormData(e.currentTarget);
  const name = String(data.get('name')).trim();
  if(!name){document.getElementById('name').focus();return;}
  const text = ['Olá, equipe Odonto Vitta! Gostaria de solicitar uma avaliação.','',
    'Nome: '+name, 'Telefone: '+phone.value, 'Atendimento: '+data.get('interest'),
    'Melhor período: '+data.get('period'), 'Observação: '+(String(data.get('message')).trim() || 'Não informada'),
    '', 'Aguardo a confirmação de disponibilidade.'].join('\n');
  const url = 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(text);
  const status = document.getElementById('formStatus');
  status.textContent = 'Mensagem preparada. Envie no WhatsApp e aguarde a confirmação do horário pela clínica. ';
  const fallback = document.createElement('a');fallback.href = url;fallback.target = '_blank';fallback.rel = 'noopener';
  fallback.textContent = 'Abrir WhatsApp';status.append(fallback);status.classList.add('show');
  // Abertura síncrona ao clique. Nenhuma mensagem é enviada automaticamente.
  window.open(url,'_blank','noopener');
});
document.getElementById('year').textContent = new Date().getFullYear();
