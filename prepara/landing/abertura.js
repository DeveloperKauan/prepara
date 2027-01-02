// A primeira dobra: a oferta, a frase que troca, a demonstração e o e-mail. No celular é nessa ordem.
// No computador a demonstração fica do lado, e a carteira de Founder aparece pela metade embaixo do e-mail.
import { marca } from './icones.js';
import { ENTRAR_CURTO, htmlLista } from './formulario.js';
import { htmlDemonstracao, ligaDemonstracao } from './demonstracao.js';
import { carteira } from './carteira.js';
import { calmo } from './movimento.js';
import { LUGARES } from './lista.js';
import { aberto, esc, provas } from './dados.js';

const SECOES = [
  ['nota', 'Sua nota'],
  ['como-funciona', 'Como funciona'],
  ['plano', 'Seu plano'],
  ['ia', 'Agentes'],
  ['comunidade', 'Comunidade'],
  ['duvidas', 'Dúvidas'],
];
// Quem já usou o app encontra no canto o caminho de volta. Quem chega agora encontra a lista.
export const htmlTopo = (volta) => `<header class="topo"><div class="topo-linha">
  <a class="topo-marca" href="#inicio" aria-label="Prepara, início">${marca()}</a>
  ${volta ? `<a class="bt pequeno" href="#${volta[0]}">${esc(volta[1])}</a>` : `<button type="button" class="bt pequeno" data-entrar>${ENTRAR_CURTO}</button>`}
  <button type="button" class="topo-abre" aria-label="Menu" aria-expanded="false" aria-controls="topo-menu"></button></div>
  <nav class="topo-menu" id="topo-menu" aria-label="Nesta página">${SECOES.map(([id, nome]) => `<a href="#${id}">${nome}</a>`).join('')}</nav></header>`;

// As frases que se revezam no título, sempre em três linhas de até 20 letras. A primeira é a que o leitor de tela ouve.
export const frases = [
  ['A mesma prova.', 'Mil caminhos', 'até a matrícula.'],
  ['Uma preparação', 'tão particular', 'quanto o seu sonho.'],
  ...[
    ['você estuda tanto', 'e a nota não sobe.'],
    ['você sabe a matéria', 'e erra a questão.'],
    ['você fica entre duas', 'e marca a errada.'],
    ['você revisa tudo', 'e esquece na prova.'],
    ['você acerta em casa', 'e trava na prova.'],
  ].map((linhas) => ['Descubra por que', ...linhas]),
];
const frase = (linhas, i) =>
  `<span class="frase${i ? '' : ' primeira on'}">${linhas.map((l, k) => `<span><span style="--i:${k}">${l}</span></span>`).join('')}</span>`;
const titulo = () =>
  `<h1><span class="so-leitor">${frases[0].join(' ')}</span><span class="frases" aria-hidden="true">${frases.map(frase).join('')}</span></h1>`;

export const htmlAbertura = () => `<section class="abertura" id="inicio">
  <div class="ab-grade">
    <div class="ab-texto miolo">${aberto() ? `<a class="ab-oferta" href="#founder"><i aria-hidden="true"></i>Turma Founder · ${LUGARES} vagas com acesso antecipado</a>` : ''}
      ${titulo()}
      <p class="lead">O cursinho com IA que descobre onde você perde pontos, monta seu plano de estudos e evolui com você a cada resposta.</p></div>
    ${htmlDemonstracao()}
    <div class="ab-inscreve miolo">${htmlLista(aberto() ? 'Garantir meu desconto' : undefined)}
      ${aberto() ? `<a class="ab-carteira" href="#founder"><span class="so-leitor">Ver a carteira de </span>${carteira()}</a>` : ''}</div></div>
  <ul class="ab-provas miolo">${provas.map((p) => `<li>${p}</li>`).join('')}<li class="ab-gente"><b>200 aprovados</b> já são da nossa comunidade</li></ul></section>`;

// O menu do celular. No computador os mesmos links ficam na linha do cabeçalho.
export function ligaTopo(main, sinal) {
  const topo = main.querySelector('.topo'),
    abre = topo.querySelector('.topo-abre'),
    menu = topo.querySelector('.topo-menu');
  const poe = (sim) => {
    menu.classList.toggle('abriu', sim);
    abre.setAttribute('aria-expanded', sim);
  };
  abre.addEventListener('click', () => poe(!menu.classList.contains('abriu')), { signal: sinal });
  menu.addEventListener('click', () => poe(false), { signal: sinal });
  main.addEventListener('pointerdown', (e) => topo.contains(e.target) || poe(false), { signal: sinal });
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !menu.classList.contains('abriu')) return;
      poe(false);
      abre.focus();
    },
    { signal: sinal },
  );
  const rola = () => topo.classList.toggle('rolou', scrollY > 6);
  addEventListener('scroll', rola, { passive: true, signal: sinal });
  rola();
  // O botão do cabeçalho some enquanto um formulário está na tela, porque os dois fazem a mesma coisa.
  const botao = topo.querySelector('[data-entrar]');
  if (!botao) return;
  const vistos = new Set(),
    olho = new IntersectionObserver((es) => {
      for (const { target, isIntersecting } of es) vistos[isIntersecting ? 'add' : 'delete'](target);
      botao.classList.toggle('sobra', vistos.size > 0);
    });
  for (const c of main.querySelectorAll('.ab-inscreve, .fo-inscreve, .fi-inscreve')) olho.observe(c);
  sinal.addEventListener('abort', () => olho.disconnect());
}

export function ligaAbertura(main, sinal) {
  const secao = main.querySelector('.abertura'),
    todas = [...secao.querySelectorAll('.frase')];
  let vez = 0;
  const troca = () => {
    if (calmo()) return;
    todas.forEach((f) => f.classList.remove('ja', 'primeira'));
    todas[vez].classList.replace('on', 'ja');
    vez = (vez + 1) % todas.length;
    todas[vez].classList.add('on');
  };
  const segura = ligaDemonstracao(main, sinal, troca);
  secao.addEventListener('focusin', (e) => e.target.matches('input') && segura(true), { signal: sinal });
  secao.addEventListener('focusout', () => segura(false), { signal: sinal });
}
