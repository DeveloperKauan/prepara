// A abertura: a dor, a promessa e o e-mail na primeira tela. A dor troca sozinha, e o Mico passa por cada uma.
import { corpo, micoRosto, poses } from './mico.js';
import { beira, folhas } from './cenario.js';
import { htmlLista } from './formulario.js';
import { esc } from './dados.js';

const marca = `<span class="marca">${micoRosto()}<b>Prepara</b></span>`;
// Quem já usou o app encontra no canto o caminho de volta. Quem chega agora encontra a lista.
export const htmlTopo = (
  volta,
) => `<header class="topo${volta ? ' com-volta' : ''}"><a class="topo-marca" href="#inicio" aria-label="Prepara, início">${marca}</a>
  <nav aria-label="Nesta página"><a href="#por-dentro">Por dentro</a><a href="#comunidade">Comunidade</a><a href="#duvidas">Dúvidas</a><a href="#founder">Founder</a></nav>
  ${volta ? `<a class="bt pequeno" href="#${volta[0]}"><span>${esc(volta[1])}</span></a>` : '<button type="button" class="bt pequeno" data-entrar><span>Entrar na lista</span></button>'}</header>`;

// O que vem depois de "Descubra por que você", sempre em duas linhas, e como o Mico fica em cada situação.
export const ganchos = [
  ['estuda tanto', 'e a nota não sobe', 'desespero'],
  ['sabe a matéria', 'e erra a questão', 'testa'],
  ['fica entre duas', 'e marca a errada', 'unha'],
  ['revisa tudo', 'e esquece na prova', 'susto'],
  ['abre o livro', 'e pega o celular', 'disfarca'],
  ['acerta em casa', 'e trava na prova', 'seila'],
  ['monta a rotina', 'e larga na quarta', 'dorme'],
];
const TROCA = 3400;
const palavras = (texto, de = 0) =>
  texto
    .split(' ')
    .map((p, i) => `<i style="--i:${de + i}">${p}</i>`)
    .join(' ');
const titulo = `<h1><span class="so-leitor">Descubra por que você ${ganchos[0][0]} ${ganchos[0][1]}</span><span aria-hidden="true">Descubra por que<span class="ganchos">${ganchos
  .map(([a, b], i) => `<span class="gancho${i ? '' : ' on'}"><b>você</b> ${palavras(a)}<br>${palavras(b, 2)}</span>`)
  .join('')}</span></span></h1>`;

const CAIXA = '-300 -530 600 500';
const MATA_LARGA = [
  ['larga', 90, -110, -30, 1.2, 'ceu'],
  ['curta', 130, -340, -46, 0.66, 'ciano'],
  ['curta', -120, -350, -122, 0.5, 'ciano'],
  ['costela', -210, -20, -48, 0.98, 'sol'],
  ['costela', 290, -20, 26, 0.98, 'brasa'],
  ['lapis', -330, -20, -34, 0.74, 'ceu'],
];
const MATA_CELULAR = [
  ['larga', -90, -120, -158, 0.95, 'ceu'],
  ['larga', 90, -120, -24, 0.95, 'ciano'],
  ['costela', -230, -40, -30, 1.02, 'sol'],
  ['costela', 270, -40, 30, 0.95, 'brasa'],
  ['curta', 110, -330, -50, 0.7, 'longe'],
];
const mataDe = (lista, classe) => `<svg class="ab-mata ${classe}" viewBox="${CAIXA}">${folhas(lista)}</svg>`;
export const htmlAbertura = () => `<section class="abertura" id="inicio">
  <div class="ab-texto">${titulo}<p>O app que explica cada erro seu e te junta com quem também quer passar</p></div>
  <div class="ab-cena" aria-hidden="true">${mataDe(MATA_LARGA, 'so-larga')}${mataDe(MATA_CELULAR, 'so-celular')}<svg class="mico ab-mico" viewBox="${CAIXA}">${corpo(poses[ganchos[0][2]])}</svg></div>
  <div class="ab-lista">${beira('mar', 10)}${htmlLista()}</div></section>`;

// Troca o gancho e a cara do Mico. Fica parado enquanto a pessoa escreve o e-mail ou quando a abertura saiu da tela.
export function ligaAbertura(main, sinal) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const caixa = main.querySelector('.ganchos'),
    frases = [...caixa.children],
    mico = main.querySelector('.ab-mico');
  let vez = 0,
    naTela = true;
  const olho = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
  olho.observe(caixa);
  const relogio = setInterval(() => {
    if (!naTela || document.hidden || document.activeElement?.matches('input')) return;
    caixa.classList.add('trocou');
    frases[vez].className = 'gancho ja';
    vez = (vez + 1) % ganchos.length;
    frases[vez].className = 'gancho on';
    mico.innerHTML = `<g class="pulo">${corpo(poses[ganchos[vez][2]])}</g>`;
  }, TROCA);
  sinal.addEventListener('abort', () => {
    clearInterval(relogio);
    olho.disconnect();
  });
}
