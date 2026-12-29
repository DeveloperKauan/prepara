// A carteira de Founder. A mesma aparece pela metade na primeira dobra, inteira na oferta e com o número da pessoa depois da inscrição.
import { marca } from './icones.js';
import { foto } from './turma.js';

// O fundo é a curva da nota ficando cada vez mais estreita, ou seja, mais certa.
const CURVAS = Array.from({ length: 22 }, (_, k) => {
  const u = k / 21,
    largura = 150 - 118 * u,
    meio = 170 + 128 * u,
    alto = 40 + 292 * u ** 1.4;
  return `M${Array.from({ length: 61 }, (_, i) => [i * 7, (470 - alto * Math.exp(-(((i * 7 - meio) / largura) ** 2) / 2)).toFixed(1)].join(' ')).join('L')}`;
}).join('');

// 37 vira 037, como está impresso na carteira.
export const numerada = (n) => String(n).padStart(3, '0');
// linha é o nome da pessoa do jeito que aparece no Ranking, com a cor do tema. pe é o que vai escrito embaixo.
export const carteira = ({ tema = 'ciano', linha = '', pe = '' } = {}) =>
  `<div class="carteira" data-tema="${tema}"><svg class="ca-curvas" viewBox="0 0 420 470" preserveAspectRatio="none" aria-hidden="true"><path d="${CURVAS}"/></svg>
  <p class="ca-topo">${marca()}<span>Founder</span></p><p class="ca-selo">1ST</p>${linha && `<p class="ca-linha">${foto('mico', 'feliz')}${linha}</p>`}<p class="ca-pe">${pe}</p></div>`;
