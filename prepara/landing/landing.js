// A capa: uma rua que começa de madrugada e amanhece conforme a pessoa rola.
// Este módulo monta as seções na ordem, liga cada cena à rolagem e desliga tudo quando a pessoa vai para o app.
import { Rua } from './rua.js';
import { Pilha, htmlPilha } from './pilha.js';
import { Celular, htmlCelular } from './celular.js';
import { Plano, htmlPlano } from './plano.js';
import { Gente, htmlGente, htmlConversas } from './gente.js';
import { acendeJanelas } from './janelas.js';
import { Founder, htmlFounder } from './founder.js';
import { Faq, Fim, htmlFaq, htmlFim } from './fim.js';
import { estado, guarda, aberto } from './dados.js';
import { marca, chamada, cara, parado, balao, beira, esc, $ } from './pecas.js';

// O título troca de dor sozinho, até a pessoa achar a dela.
const abre = 'Descubra por que você';
const dores = [
  'estuda tanto e a nota não sobe',
  'sabe a matéria e erra a questão',
  'revisa tudo e esquece na prova',
  'senta pra estudar e não rende',
];
const TROCA = 3400;
const palavras = (dor) =>
  dor
    .split(' ')
    .map((p, i) => `<i style="--i:${i}">${p}</i>`)
    .join(' ');

// Quem já usou o app encontra no canto o caminho de volta. Quem chega agora vê a data do lançamento.
const canto = (volta) =>
  volta
    ? `<a class="data" href="#${volta[0]}">${esc(volta[1])}</a>`
    : aberto()
      ? '<span class="data">Lança em 15/01</span>'
      : '';
export const htmlRua = (volta) => `<section class="s-rua"><div class="palco">
  <header class="topo">${marca}${canto(volta)}</header>
  <div class="r-texto"><h1 aria-label="${abre} ${dores[0]}"><span aria-hidden="true">${abre} <span class="dores">${dores.map((d, i) => `<span class="dor${i ? '' : ' on'}">${palavras(d)}</span>`).join('')}</span></span></h1>
  <p>O Prepara mostra o motivo de cada erro e deixa pronto o estudo de hoje</p>${chamada()}</div>
  <p class="balao">${balao}<span><b>200</b> da nossa comunidade já passaram</span></p></div></section>`;

const htmlAmanhece = `<section class="s-rua s-amanhece"><div class="palco"><p class="antes">Agora pensa no dia do resultado</p>
  <div class="r-texto surge"><h2>Qual nome vai na faixa?</h2><label><span class="so-leitor">Seu nome</span><input class="nome" maxlength="14" placeholder="Escreve o seu" autocomplete="given-name" enterkeyhint="done"></label></div></div></section>`;

// A faixa do Mico vira o botão que acompanha a leitura.
export const htmlFita = () => `<button type="button" class="fita" data-abre-plano>
  <svg viewBox="0 0 390 76" preserveAspectRatio="none" aria-hidden="true"><path d="M-4 14 40 5 78 13 132 3 188 12 236 4 290 13 340 3 394 11 391 40 394 80H-4L0 44Z"/></svg>
  <b data-cta>Montar meu plano</b><span><i></i>${aberto() ? '<i>Founder só <br>até 15/01</i>' : ''}</span></button>`;

// As folhas da capa ficam desligadas enquanto a pessoa está no app. Nada aparece antes de elas chegarem.
const folhas = () =>
  Promise.all(
    [...document.querySelectorAll('link[data-de=capa]')].map(
      (f) =>
        f.sheet ||
        new Promise((pronta) => {
          f.addEventListener('load', pronta, { once: true });
          f.addEventListener('error', pronta, { once: true });
        }),
    ),
  );

// A letra da marca entra junto com a página. Se a rede demorar, a página abre sem ela.
const letras = () =>
  Promise.race([
    Promise.allSettled(['900 20px Winky', '800 20px Figtree'].map((f) => document.fonts.load(f))),
    new Promise((segue) => setTimeout(segue, 2500)),
  ]);

// sinal: AbortSignal que encerra a capa. volta: [rota, texto] de quem já usou o app. entradas: links do app no rodapé.
export async function monta(main, { sinal = new AbortController().signal, volta = null, entradas = '' } = {}) {
  await folhas();
  await letras();
  if (sinal.aborted) return;

  main.className = 'lp';
  main.innerHTML = cara;
  const poe = (html) => (html ? main.appendChild($(html)) : null);
  const topo = poe(htmlRua(volta)),
    cai = poe(htmlPilha),
    app = poe(htmlCelular),
    gente = poe(htmlGente()),
    papo = poe(htmlConversas()),
    manha = poe(htmlAmanhece),
    fundador = poe(htmlFounder()),
    faq = poe(htmlFaq()),
    fim = poe(htmlFim(entradas)),
    fita = poe(htmlFita());
  // Cada seção termina com um recorte na cor da próxima.
  for (const [secao, cor, i] of [
    [topo, '#00474c', 0],
    [cai, '#ffd166', 1],
    [gente, papo ? '#0a4f52' : '#00252a', 2],
    [manha, fundador ? '#ffc79a' : '#fff3dd', 0],
    [fundador, '#fff3dd', 1],
    [faq, '#ffd166', 2],
  ])
    secao?.append($(beira(cor, i)));

  const nome = manha.querySelector('.nome');
  const rua = new Rua(topo.querySelector('.palco'), { de: 0, ate: 0.1, livre: topo.querySelector('.chamada') }),
    sol = new Rua(manha.querySelector('.palco'), { de: 0.3, ate: 1, faixa: true, livre: nome }),
    casa = fundador && new Founder(fundador);

  // Cada cena recebe o tempo do quadro e o quanto da seção já passou, de 0 a 1. "pode" segura a cena até a hora dela.
  const rolou = (r) => -r.top / (r.height - innerHeight);
  const cenas = [
    { el: topo, cena: rua, passou: (r) => -r.top / r.height },
    {
      el: cai,
      cena: new Pilha(cai),
      passou: rolou,
      pode(r) {
        const chegou = r.top < innerHeight * 0.5;
        if (chegou) cai.classList.add('veio');
        return chegou;
      },
    },
    { el: app, cena: new Celular(app), passou: rolou, pode: (r) => r.top < innerHeight * 0.6 },
    { el: gente, cena: new Gente(gente), passou: (r) => (innerHeight - r.top) / r.height },
    {
      el: manha,
      cena: sol,
      passou: rolou,
      pode(r, p) {
        manha.classList.toggle('clareou', p > 0.28);
        manha.classList.toggle('vem', p > 0.5);
        return true;
      },
    },
    ...(casa ? [{ el: fundador, cena: casa, passou: () => 0 }] : []),
    { el: faq, cena: new Faq(faq), passou: () => 0 },
    { el: fim, cena: new Fim(fim), passou: () => 0 },
  ];
  const mede = () => cenas.forEach(({ cena }) => cena.mede());
  mede();

  // Todos os botões mudam juntos conforme a pessoa avança no plano, e o custo do próximo passo muda com eles.
  const janela = poe(htmlPlano());
  const botoes = main.querySelectorAll('[data-cta],.chamada .faixa span');
  const custos = [...main.querySelectorAll('.chamada small,.fi-custo')].map((el) => [el, el.textContent]);
  const mostraPlano = () => {
    const texto = estado.contato ? 'Chamar a galera' : estado.trava ? 'Guardar meu plano' : 'Montar meu plano';
    for (const b of botoes) b.textContent = texto;
    for (const [el, custo] of custos)
      el.textContent = estado.contato
        ? 'Seu plano já tá guardado'
        : estado.trava
          ? 'Só falta dizer onde você quer receber'
          : custo;
    fita.querySelector('i').innerHTML = estado.contato
      ? 'Seu plano <br>tá guardado'
      : estado.trava
        ? 'Só falta <br>seu contato'
        : '1 minuto, <br>sem cartão';
    gente.querySelector('.g-falta').textContent = estado.trava ? 'A sua já acendeu' : 'Falta acender a sua';
  };
  const plano = new Plano(janela, mostraPlano);
  mostraPlano();
  main.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-abre-plano]');
      if (b) plano.abre(b);
    },
    { signal: sinal },
  );

  if (estado.nome) {
    nome.value = sol.nome = estado.nome;
    sol.tecer();
  }
  nome.addEventListener('input', () => {
    sol.escreve(nome.value);
    guarda({ nome: nome.value.trim() });
    casa?.nome();
  });

  // Os olhos do Mico seguem o dedo ou o mouse.
  addEventListener(
    'pointermove',
    (e) => {
      rua.dedo = { x: e.clientX, y: e.clientY };
    },
    { passive: true, signal: sinal },
  );
  addEventListener(
    'pointerup',
    (e) => {
      if (e.pointerType !== 'mouse') rua.dedo = null;
    },
    { signal: sinal },
  );
  let largura = innerWidth;
  addEventListener(
    'resize',
    () => {
      // No celular, a barra do navegador muda só a altura. Isso não recomeça as cenas.
      if (Math.abs(innerWidth - largura) <= 4) return;
      largura = innerWidth;
      mede();
    },
    { signal: sinal },
  );

  const frases = [...topo.querySelectorAll('.dor')];
  let frase = 0;
  const trocaDor = () => {
    frases[frase].className = 'dor ja';
    frase = (frase + 1) % frases.length;
    frases[frase].className = 'dor on';
  };

  // A faixa de baixo só aparece quando não há outro botão igual na tela, nem uma cena que ela atrapalhe.
  const iguais = [...main.querySelectorAll('.chamada .faixa,.fi-faixa')];
  const naTela = (el, folga = 0) => {
    const r = el.getBoundingClientRect();
    return r.bottom > innerHeight * folga && r.top < innerHeight * (1 - folga);
  };
  const mostraFita = () =>
    fita.classList.toggle(
      'on',
      scrollY > innerHeight * 0.8 &&
        !iguais.some((b) => naTela(b) && getComputedStyle(b).visibility !== 'hidden') &&
        ![cai, app].some((s) => naTela(s, 0.3)) &&
        Boolean(estado.nome || !naTela(manha, 0.3)),
    );

  const apagaJanelas = acendeJanelas(main);
  let pedido,
    antes = 0,
    trocou = 0,
    olhou = 0;
  const quadro = (agora) => {
    pedido = requestAnimationFrame(quadro);
    const dt = Math.min(0.033, antes ? Math.max(0, agora - antes) / 1000 : 0.016);
    antes = agora;
    // Com o plano aberto por cima, a página descansa.
    if (plano.el.open && !plano.saindo && plano.t > 0.8) return;
    if (!parado && agora - (trocou ||= agora) > TROCA && scrollY < innerHeight * 0.7) {
      trocou = agora;
      trocaDor();
    }
    if (agora - olhou > 250) {
      olhou = agora;
      mostraFita();
    }
    for (const { el, cena, passou, pode } of cenas) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > innerHeight + 40) continue;
      const p = Math.min(1, Math.max(0, passou(r)));
      if (!pode || pode(r, p)) cena.quadro(dt, p);
    }
  };
  pedido = requestAnimationFrame(quadro);

  sinal.addEventListener('abort', () => {
    cancelAnimationFrame(pedido);
    apagaJanelas();
    if (janela.open) janela.close();
    document.documentElement.classList.remove('lp-parada');
    main.className = '';
  });
}
