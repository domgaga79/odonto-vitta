(() => {
  'use strict';
  const section = document.getElementById('avaliacoes');
  if (!section) return;
  const status = document.getElementById('googleReviewsStatus');
  const content = document.getElementById('googleReviewsContent');
  const grid = document.getElementById('googleReviewsGrid');
  const fallback = document.getElementById('googleReviewsFallback');
  const mapsLink = document.getElementById('googleMapsLink');
  const writeLink = document.getElementById('googleWriteReviewLink');
  const number = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const integer = new Intl.NumberFormat('pt-BR');
  let requested = false;

  function safeUrl(value) {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
    catch (_) { return ''; }
  }
  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function link(text, value, className) {
    const href = safeUrl(value);
    const item = el(href ? 'a' : 'span', className, text);
    if (href) { item.href = href; item.target = '_blank'; item.rel = 'noopener noreferrer'; }
    return item;
  }
  function stars(rating) {
    const wrap = el('span', 'google-stars');
    const value = Math.max(0, Math.min(5, Number(rating) || 0));
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', number.format(value) + ' de 5 estrelas');
    const base = el('span', 'google-stars-base', '★★★★★');
    const fill = el('span', 'google-stars-fill', '★★★★★');
    base.setAttribute('aria-hidden', 'true'); fill.setAttribute('aria-hidden', 'true');
    fill.style.width = (value / 5 * 100) + '%';
    wrap.append(base, fill); return wrap;
  }
  function renderReview(review, index) {
    const card = el('article', 'google-review-card');
    const header = el('div', 'google-review-author');
    const avatar = el('span', 'google-review-avatar', (review.author || 'G').trim().charAt(0).toUpperCase());
    const photo = safeUrl(review.photoUrl);
    if (photo) {
      const img = el('img'); img.src = photo; img.alt = ''; img.width = 44; img.height = 44;
      img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => img.remove(), { once: true }); avatar.append(img);
    }
    const author = el('div');
    author.append(link(review.author || 'Usuário do Google', review.authorUrl, 'google-review-name'));
    const time = el('time', 'google-review-time', review.relativeTime || 'Avaliação no Google');
    if (review.publishTime && !Number.isNaN(Date.parse(review.publishTime))) time.dateTime = review.publishTime;
    author.append(time); header.append(avatar, author); card.append(header);
    if (typeof review.rating === 'number' && Number.isFinite(review.rating)) card.append(stars(review.rating));
    if (review.text) {
      const text = el('p', 'google-review-text', review.text); text.id = 'google-review-text-' + index;
      if (review.language) text.lang = review.language;
      card.append(text);
      if (review.text.length > 220) {
        text.classList.add('is-collapsed');
        const toggle = el('button', 'google-review-more', 'Ler comentário completo'); toggle.type = 'button';
        toggle.setAttribute('aria-controls', text.id); toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
          const collapsed = text.classList.toggle('is-collapsed');
          toggle.setAttribute('aria-expanded', String(!collapsed));
          toggle.textContent = collapsed ? 'Ler comentário completo' : 'Mostrar menos';
        }); card.append(toggle);
      }
    } else card.append(el('p', 'google-review-text google-review-no-text', 'Avaliação sem comentário.'));
    card.append(link('Ver avaliação no Google Maps ↗', review.reviewUrl || mapsLink.href, 'google-review-source'));
    return card;
  }
  function setLinks(data) {
    const maps = safeUrl(data.mapsUrl); if (maps) { mapsLink.href = maps; mapsLink.textContent = 'Ver no Google Maps ↗'; }
    const write = safeUrl(data.writeReviewUrl); if (write) { writeLink.href = write; writeLink.hidden = false; }
  }
  function showFallback(data = {}) {
    setLinks(data); content.hidden = true; grid.replaceChildren();
    status.textContent = ''; fallback.hidden = false;
    section.setAttribute('aria-busy', 'false');
  }
  async function load() {
    if (requested) return; requested = true;
    section.setAttribute('aria-busy', 'true'); status.textContent = 'Consultando avaliações no Google…';
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch('api/google-reviews.php', { signal: controller.signal, cache: 'no-store', credentials: 'same-origin' });
      const data = await response.json(); setLinks(data);
      if (!response.ok || data.status !== 'ok') { showFallback(data); return; }
      fallback.hidden = true; content.hidden = false;
      const rating = document.getElementById('googleRating');
      const starContainer = document.getElementById('googleRatingStars');
      starContainer.replaceChildren();
      if (typeof data.rating === 'number' && Number.isFinite(data.rating) && data.rating >= 1 && data.rating <= 5) {
        rating.textContent = number.format(data.rating); starContainer.append(stars(data.rating));
      } else rating.textContent = 'Sem nota';
      const total = Number.isInteger(data.total) && data.total >= 0 ? data.total : 0;
      document.getElementById('googleReviewTotal').textContent = integer.format(total) + (total === 1 ? ' avaliação no Google' : ' avaliações no Google');
      document.getElementById('googleReviewPlace').textContent = data.name || 'Odonto Vitta';
      grid.replaceChildren();
      const reviews = Array.isArray(data.reviews) ? data.reviews.slice(0, 5) : [];
      reviews.forEach((review, index) => grid.append(renderReview(review, index)));
      const order = document.getElementById('googleReviewsOrder'); order.hidden = reviews.length === 0;
      document.getElementById('googleReviewsEmpty').hidden = reviews.length > 0;
      const providers = document.getElementById('googleReviewProviders'); providers.replaceChildren();
      (Array.isArray(data.attributions) ? data.attributions : []).forEach(provider => {
        if (provider.name) providers.append(link(provider.name, provider.url, 'google-provider'));
      });
      status.textContent = 'Dados consultados no Google agora.';
      section.setAttribute('aria-busy', 'false');
    } catch (_) { showFallback(); }
    finally { clearTimeout(timeout); }
  }
  // Uma consulta por abertura, apenas quando a pessoa se aproxima da seção.
  // Sem armazenamento de notas/comentários no navegador ou no servidor.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); load(); }
    }, { rootMargin: '250px 0px' }); observer.observe(section);
  } else load();
})();
