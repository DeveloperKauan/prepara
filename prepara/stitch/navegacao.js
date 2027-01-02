(() => {
  const sufixo=location.pathname.endsWith('-m.html')?'-m.html':'.html';
  const atual=location.pathname.split('/').pop().replace(/(-m)?\.html$/,'');
  for (const [id, rota] of Object.entries({
    'btn-open-lesson': 'aulas', 'btn-focus-block': 'questoes', 'btn-mobile-start': 'questoes'
  })) {
    document.getElementById(id)?.addEventListener('click', () => location.assign(rota + sufixo));
  }

  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  if (atual === 'inicio' || reduzir.matches || !window.IntersectionObserver) return;
  const observador = new IntersectionObserver(itens => {
    let atraso = 0;
    for (const item of itens) {
      if (!item.isIntersecting) continue;
      observador.unobserve(item.target);
      if (reduzir.matches) continue;
      item.target.animate([
        {opacity: 0.3, translate: '0 12px'}, {opacity: 1, translate: '0 0'}
      ], {duration: 380, easing: 'cubic-bezier(.2,.75,.25,1)', delay: atraso, fill: 'backwards'});
      atraso = Math.min(120, atraso + 40);
    }
  });
  document.querySelectorAll('main section, main article').forEach(el => {
    if (!el.parentElement.closest('section, article')) observador.observe(el);
  });
})();
