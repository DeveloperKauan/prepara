// Aprimoramentos progressivos das telas públicas do Stitch.
(() => {
  const $ = seletor => document.querySelector(seletor);
  const todos = seletor => [...document.querySelectorAll(seletor)];
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const curva = 'cubic-bezier(.2,.78,.2,1)';
  const ativos = new Map();
  function animar(el, quadros, duracao = 320, delay = 0) {
    if (!el?.animate || reduzir.matches || !el.isConnected) return;
    ativos.get(el)?.cancel();
    const a = el.animate(quadros, {duration: duracao, delay, easing: curva, fill: 'backwards'});
    ativos.set(el, a);
    a.onfinish = a.oncancel = () => { if (ativos.get(el) === a) ativos.delete(el); };
  }
  reduzir.addEventListener('change', () => {
    if (reduzir.matches) for (const a of ativos.values()) a.cancel();
  });
  const aparecer = (el, atraso = 0) => animar(el, [
    {opacity: .2, translate: '0 12px'}, {opacity: 1, translate: '0 0'}
  ], 430, atraso);
  const realcar = el => animar(el, [{scale: '.94'}, {scale: '1.035', offset: .65}, {scale: '1'}], 330);
  function centralizar(el) {
    const faixa = el.parentElement;
    if (faixa.scrollWidth <= faixa.clientWidth) return;
    const caixa = el.getBoundingClientRect();
    faixa.scrollTo({left: faixa.scrollLeft + caixa.left - faixa.getBoundingClientRect().left
      + (caixa.width - faixa.clientWidth) / 2, behavior: reduzir.matches ? 'instant' : 'smooth'});
  }
  function aoAparecer(elementos, acao) {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entradas => {
      let indice = 0;
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        io.unobserve(entrada.target);
        if (!reduzir.matches) acao(entrada.target, indice++);
      }
    }, {rootMargin: '0px 0px -4% 0px'});
    elementos.forEach(el => io.observe(el));
  }

  // A curva da carteira também aparece na abertura, sem recalcular o desenho no scroll.
  function desenharOndas(raiz) {
    const tela = document.createElement('canvas');
    const ctx = tela.getContext('2d');
    if (!ctx) return;
    tela.className = 'ondas-prepara';
    tela.setAttribute('aria-hidden', 'true');
    tela.width = 1600;
    tela.height = 960;
    ctx.scale(2, 2);
    for (let i = 0; i < 23; i++) {
      ctx.beginPath();
      ctx.moveTo(-10, 370 + 4 * i);
      ctx.bezierCurveTo(210, 480 - 11 * i, 290, -190 + 27 * i, 510, 213 + 7 * i);
      ctx.bezierCurveTo(650, 470 + 3 * i, 720, 88 - 3 * i, 820, 75 + 4 * i);
      ctx.strokeStyle = i % 5 ? 'rgba(15,151,155,.17)' : 'rgba(15,151,155,.30)';
      ctx.lineWidth = .8;
      ctx.stroke();
    }
    raiz.prepend(tela);
  }
  function tracar(el, i) {
    el.setAttribute('pathLength','1');
    animar(el,[{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],1050,i*45);
  }
  function demonstracao() {
    const palco = $('#demo-stage');
    if (!palco) return;
    const cartao = palco.parentElement;
    desenharOndas($('#inicio'));
    const abas = todos('.demo-tab'), paineis = todos('.demo-panel'), frases = todos('.frase');
    const alternar = document.createElement('button');
    alternar.type = 'button';
    alternar.className = 'demo-controle';
    const faixa = document.createElement('div');
    faixa.className = 'demo-tempo';
    faixa.setAttribute('aria-hidden', 'true');
    const segmentos = abas.map(() => faixa.appendChild(document.createElement('span')));
    cartao.firstElementChild.lastElementChild.prepend(alternar);
    palco.before(faixa);
    let passo = 0, frase = 0, pausa = false, visivel = true, sobre = false;
    const estado = () => {
      alternar.hidden = reduzir.matches;
      const descricao = pausa ? 'Reproduzir demonstração e títulos' : 'Pausar demonstração e títulos';
      alternar.setAttribute('aria-label', descricao);
      alternar.title = descricao;
      alternar.classList.toggle('retomar', pausa);
      cartao.classList.toggle('pausada', pausa || document.hidden || !visivel || sobre || reduzir.matches);
    };
    function mostrar(i, manual = false) {
      const direcao = i < passo && passo !== abas.length - 1 ? -1 : 1;
      passo = i;
      if (manual) pausa = true;
      abas.forEach((aba, j) => {
        aba.id = 'etapa-' + j;
        aba.setAttribute('aria-selected', String(i === j));
        aba.setAttribute('aria-controls', 'painel-' + j);
        aba.tabIndex = i === j ? 0 : -1;
        paineis[j].id = 'painel-' + j;
        paineis[j].setAttribute('role','tabpanel');
        paineis[j].setAttribute('aria-labelledby',aba.id);
        paineis[j].setAttribute('aria-hidden',String(i !== j));
        paineis[j].classList.toggle('hidden', i !== j);
        segmentos[j].className = j === i ? 'atual' : j < i ? 'feito' : '';
      });
      centralizar(abas[i]);
      estado();
      animar(paineis[i], [{opacity:.3, translate:(direcao * 12) + 'px 0'}, {opacity:1, translate:'0 0'}]);
      paineis[i].querySelectorAll('.grid > div, .barra-cresce').forEach((el,j) => aparecer(el, 45 + 37 * j));
      paineis[i].querySelectorAll('.traca-svg').forEach(tracar);
      realcar(cartao.querySelector('img'));
    }
    abas.forEach((aba, i) => aba.addEventListener('click', () => mostrar(i, true)));
    $('#demo-next-btn').addEventListener('click', () => mostrar((passo + 1) % abas.length, true));
    alternar.addEventListener('click', () => { pausa = !pausa; estado(); });
    // O relógio CSS para fora da viewport. Não há dois temporizadores concorrendo.
    faixa.addEventListener('animationend', e => {
      if (e.animationName !== 'tempo-etapa' || reduzir.matches || pausa) return;
      mostrar((passo + 1) % abas.length);
      if (passo % 2 === 0) {
        const anterior = frases[frase];
        frase = (frase + 1) % frases.length;
        anterior.classList.remove('on', 'primeira');
        anterior.classList.add('ja');
        frases[frase].classList.add('on');
        setTimeout(() => anterior.classList.remove('ja'), 540);
      }
    });
    const interagir = valor => { sobre = valor; estado(); };
    palco.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') interagir(true); });
    palco.addEventListener('pointerleave', () => interagir(false));
    cartao.addEventListener('focusin', e => {
      if (e.target !== alternar && e.target.matches(':focus-visible')) { pausa = true; estado(); }
    });
    document.addEventListener('visibilitychange', estado);
    reduzir.addEventListener('change', estado);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([e]) => {visivel = e.isIntersecting; estado();});
      io.observe(cartao);
    }
    mostrar(0);
  }
  demonstracao();

  // Um único ciclo de pintura para o indicador de leitura e o cabeçalho.
  const progresso = $('#scroll-progress-fill');
  const links = todos('header nav a[href^="#"]:not([aria-current=page])').map(a => [a, document.getElementById(a.hash.slice(1))]).filter(([,el]) => el);
  const topo = $('body > div > header.sticky');
  if (topo || progresso) {
    let agendado = false;
    const atualizar = () => {
      agendado = false;
      const altura = document.documentElement.scrollHeight - innerHeight;
      const pos = altura > 0 ? Math.max(0, Math.min(1, scrollY / altura)) : 0;
      const secao = links.find(([,el]) => {
        const r = el.getBoundingClientRect();
        return r.top <= 128 && r.bottom > 128;
      });
      if (progresso) progresso.style.transform = 'scaleX(' + pos + ')';
      topo?.classList.toggle('em-rolagem', scrollY > 10);
      for (const [a] of links) {
        if (a === secao?.[0]) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      }
    };
    const solicitar = () => { if (!agendado) { agendado = true; requestAnimationFrame(atualizar); } };
    document.addEventListener('scroll', solicitar, {passive:true});
    window.addEventListener('resize', solicitar);
    if ('ResizeObserver' in window) new ResizeObserver(solicitar).observe(document.body);
    atualizar();
  }
  const elementos = todos('main .reveal-item, main article, main details, main > section > div > h2, main > section > div > header, main > section h2, #founder-card, #plan-week, #visao-geral .anim-enter');
  aoAparecer(elementos.filter(el => !el.parentElement.closest('.reveal-item,article,details,.anim-enter')), (el,i) => aparecer(el, Math.min(i,3)*54));
  const foraDaDemo = el => !el.closest('.demo-panel');
  aoAparecer(todos('.traca-svg, #tri-active-stroke, #founder-curves path').filter(foraDaDemo), tracar);
  aoAparecer(todos('#tri-active-fill, #tri-ghost-curves'),el => animar(el,[{opacity:0},{opacity:1}],850,100));
  aoAparecer(todos('.barra-cresce').filter(foraDaDemo),el => animar(el,[{scale:'0 1'},{scale:'1 1'}],640));
  const tri = $('#tri-slider');
  if (tri) {
    const atualizar = () => {
      tri.style.setProperty('--trocas', 100 * tri.valueAsNumber / Number(tri.max) + '%');
      realcar($('#tri-marker-dot'));
    };
    atualizar();
    tri.addEventListener('input', atualizar);
  }

  // Preservar a posição das atividades já conhecidas durante a troca de cenário.
  const blocos = () => todos('#plan-week .bloco-entra');
  function posicoes() {
    return new Map(blocos().map(el => [el.textContent.trim(), el.getBoundingClientRect()]));
  }
  let anteriores;
  const marcar = (itens, ativo) => itens.forEach(el => el.setAttribute('aria-pressed', String(el === ativo)));
  marcar(todos('.plan-btn'), $('.plan-btn.bg-light-primary'));
  marcar(todos('.course-btn'), $('.course-btn.bg-light-primary'));
  marcar(todos('.paper-filter-btn'), $('.paper-filter-btn.bg-light-primary'));
  document.addEventListener('click', e => {
    if (e.target.closest('.plan-btn') && !reduzir.matches) anteriores = posicoes();
  },true);
  document.addEventListener('click', e => {
    const botao = e.target.closest('button');
    if (!botao) return;
    if (botao.matches('.plan-btn')) {
      marcar(todos('.plan-btn'), botao);
      aparecer($('#plan-mico-text'));
      if (!anteriores || reduzir.matches) return;
      const novos = posicoes();
      blocos().forEach((el,i) => {
        const nome = el.textContent.trim(), de = anteriores.get(nome), para = novos.get(nome);
        if (!de || !para) return aparecer(el, 40 + i * 16);
        if (de.x !== para.x || de.y !== para.y)
          animar(el,[{translate:(de.x-para.x)+'px '+(de.y-para.y)+'px',opacity:.55},{translate:'0 0',opacity:1}],460);
      });
      anteriores = null;
    }
    if (botao.matches('.agent-tab')) {
      centralizar(botao);
      ['#ag-question','#ag-called','#ag-who-avatar','#ag-answer','#ag-cite','#ag-source-body','#ag-followup-text']
        .forEach((s,i) => aparecer($(s), i * 46));
    }
    if (botao.matches('.err-opt-btn')) aparecer($('#err-feedback'));
    if (botao.matches('.course-btn')) {
      marcar(todos('.course-btn'),botao);
      todos('#study-room-list > li').forEach((el,i) => aparecer(el, i*45));
    }
    if (botao.matches('.ai-mode-tab,.comm-tab')) {
      const seletor = botao.matches('.comm-tab') ? '.comm-panel' : '.ai-mode-panel';
      aparecer($(seletor + ':not(.hidden)'));
    }
    if (botao.matches('.paper-filter-btn')) {
      marcar(todos('.paper-filter-btn'), botao);
      todos('.paper-card:not([hidden])').forEach((el,i) => aparecer(el,i*36));
    }
    if (botao.matches('.billing-btn')) {
      todos('[id^="price-"],[id^="strike-"],[id^="sub-"]').forEach(el => aparecer(el));
    }
    if (botao.matches('.cmp-tab')) todos('#cmp-list > *').forEach((el,i) => aparecer(el, 27*i));
    if (botao.matches('.exam-pill')) realcar(botao);
  });

  for (const faixa of todos('[role=tablist]')) {
    const abas = [...faixa.querySelectorAll('[role=tab]')];
    if (!abas.length) continue;
    const selecionar = aba => abas.forEach(el => el.tabIndex = el === aba ? 0 : -1);
    selecionar(abas.find(el => el.getAttribute('aria-selected') === 'true') || abas[0]);
    abas.forEach(aba => aba.addEventListener('click', () => selecionar(aba)));
    faixa.addEventListener('keydown', e => {
      const i = abas.indexOf(e.target);
      if (i === -1) return;
      const j = {Home:0,End:abas.length-1, ArrowLeft:(i+abas.length-1)%abas.length, ArrowRight:(i+1)%abas.length}[e.key];
      if (!Number.isInteger(j)) return;
      e.preventDefault();
      abas[j].focus({preventScroll:true});
      abas[j].click();
      centralizar(abas[j]);
    });
  }

  function carteira() {
    const cartao = $('#founder-card'), area = $('#founder-stage');
    if (!cartao || !area) return;
    const temas = todos('[data-card-theme]');
    marcar(temas, temas.find(t => cartao.classList.contains(t.dataset.cardTheme)));
    for (const tema of temas) tema.addEventListener('click', () => {
      for (const item of temas) {
        cartao.classList.toggle(item.dataset.cardTheme, item === tema);
        item.classList.toggle('border-2', item === tema);
        item.classList.toggle('border-light-on-surface',item === tema);
        item.classList.toggle('border-light-outline-variant',item !== tema);
      }
      marcar(temas, tema);
      animar(cartao,[{scale:'.985'},{scale:'1'}],420);
      const brilho = document.createElement('span');
      brilho.className = 'reflexo';
      cartao.querySelector('.reflexo')?.remove();
      if (!reduzir.matches) {
        cartao.append(brilho);
        brilho.addEventListener('animationend',() => brilho.remove(),{once:true});
      }
    });
    let quadro;
    area.addEventListener('pointermove', e => {
      if (reduzir.matches || e.pointerType !== 'mouse') return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = area.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
        cartao.style.setProperty('--glint-x', (x*100)+'%');
        cartao.style.setProperty('--glint-y', (y*100)+'%');
        cartao.style.transform = 'rotateY('+((x-.5)*13)+'deg) rotateX('+((.5-y)*11)+'deg)';
      });
    });
    const limpar = () => { cancelAnimationFrame(quadro);cartao.style.transform=''; };
    area.addEventListener('pointerleave', limpar);
    reduzir.addEventListener('change', limpar);
  }
  carteira();
  const conversa = $('#mico-chat-panel');
  if (conversa) {
    const fab = $('#mico-chat-fab'), fechar = $('#mico-chat-close');
    fab.addEventListener('click', () => { if (!conversa.hidden) $('#mico-chat-input').focus({preventScroll:true}); });
    fechar.addEventListener('click', () => fab.focus({preventScroll:true}));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !conversa.hidden) fechar.click(); });
  }
  const modal = $('[role=dialog].anim-modal');
  if (modal) {
    const fechar = modal.querySelector('a[aria-label]');
    fechar?.focus({preventScroll:true});
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar?.click(); });
  }
})();
