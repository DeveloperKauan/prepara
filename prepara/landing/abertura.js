// A abertura: a dor, a promessa e o e-mail na primeira tela. O Mico sobe na faixa para olhar o campo.
import { cabeca, dedosNaBeira, micoRosto } from './mico.js';
import { faixa, folhas } from './cenario.js';
import { htmlLista } from './formulario.js';
import { esc } from './dados.js';

const marca = `<span class="marca">${micoRosto()}<b>Prepara</b></span>`;
const CAIXA = '-24 -60 490 450';
// Quem já usou o app encontra no canto o caminho de volta. Quem chega agora encontra a lista.
export const htmlTopo = (
  volta,
) => `<header class="topo${volta ? ' com-volta' : ''}"><a class="topo-marca" href="#inicio" aria-label="Prepara, início">${marca}</a>
  <nav aria-label="Nesta página"><a href="#por-dentro">Por dentro</a><a href="#aprovados">Aprovados</a><a href="#founder">Founder</a><a href="#duvidas">Dúvidas</a></nav>
  ${volta ? `<a class="bt pequeno" href="#${volta[0]}"><span>${esc(volta[1])}</span></a>` : '<button type="button" class="bt pequeno" data-entrar><span>Entrar na lista</span></button>'}</header>`;

const MATA_LARGA = [
  ['larga', 300, 330, -28, 1.25, 1],
  ['larga', 130, 300, -148, 1.15, 1],
  ['lapis', -205, 470, -30, 1.1],
  ['curta', 330, 420, 2, 1.2, 1],
  ['costela', 470, 250, 42, 1.12],
  ['costela', -60, 330, -52, 0.92],
  ['curta', 300, 120, -62, 1],
  ['curta', 120, 90, -112, 0.92, 1],
];
const MATA_CELULAR = [
  ['larga', 300, 330, -20, 0.9, 1],
  ['curta', 150, 130, -150, 0.8, 1],
  ['costela', 470, 240, 40, 0.95],
  ['costela', 40, 330, -50, 1.02],
  ['lapis', -40, 150, -20, 0.72],
];
const mataDe = (lista, classe) => `<svg class="ab-mata ${classe}" viewBox="${CAIXA}">${folhas(lista)}</svg>`;
export const htmlAbertura = () => `<section class="abertura" id="inicio">
  <div class="ab-texto"><h1>Descubra por que você estuda tanto e a nota não sobe</h1><p>O app que mostra o motivo de cada erro e deixa pronto o estudo de hoje</p></div>
  <div class="ab-cena" aria-hidden="true">${mataDe(MATA_LARGA, 'so-larga')}${mataDe(MATA_CELULAR, 'so-celular')}<svg class="mico" viewBox="${CAIXA}"><g class="ab-rosto"><g transform="rotate(-5 250 340)">${cabeca({ olhos: 'curioso', olhar: [-0.8, 0.95], ponta: -4 })}</g></g><path class="fita-beira" transform="translate(220 352)" d="${faixa(-2700, 2700, { semente: 23 })}"/>${dedosNaBeira(20, 330, -4)}${dedosNaBeira(408, 326, 5)}</svg></div>
  <div class="ab-lista">${htmlLista()}</div></section>`;
