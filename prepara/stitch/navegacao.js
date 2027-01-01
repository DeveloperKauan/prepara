(() => {
  const telas = {
    inicio: 'Início', planos: 'Planos', lista: 'Lista de espera', confirmacao: 'Confirmação',
    onboarding: 'Primeiros passos', hoje: 'Hoje', aulas: 'Aulas', questoes: 'Questões',
    redacao: 'Redação', progresso: 'Progresso', comunidade: 'Comunidade', perfil: 'Perfil'
  };
  const sufixo = location.pathname.endsWith('-m.html') ? '-m.html' : '.html';
  const atual = location.pathname.split('/').pop().slice(0, -sufixo.length);
  const barra = document.createElement('div');
  barra.className = 'prepara-previa';
  const menu = document.createElement('select');
  menu.setAttribute('aria-label', 'Navegar pelas telas do Prepara');
  for (const [rota, nome] of Object.entries(telas)) {
    menu.add(new Option(nome, rota, false, rota === atual));
  }
  menu.onchange = () => location.assign(menu.value + sufixo);
  const atalho = document.createElement('a');
  const publico = ['inicio', 'planos', 'lista', 'confirmacao'].includes(atual);
  atalho.href = (publico ? 'questoes' : 'inicio') + sufixo;
  atalho.textContent = publico ? 'Questões →' : 'Voltar ao site';
  barra.append(atual === 'questoes' ? 'Banco de questões' : 'Demonstração', menu, atalho);
  document.body.prepend(barra);
  if (publico) fetch('/health').then(r=>r.json()).then(({modo})=>{
    if(modo!=='estudo')return;
    const conta=document.createElement('a');
    conta.href='estudo.html#hoje';
    conta.textContent='Minha conta →';
    barra.replaceChildren('Prepara', atalho, conta);
  }).catch(()=>{});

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
