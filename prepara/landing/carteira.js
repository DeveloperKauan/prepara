// A mesma curva une a abertura, o convite e a carteira numerada.
import { arte, icone, marca } from './icones.js';

const curvas = Array.from({ length: 17 }, (_, i) =>
  `M-10 ${95 + 6 * i} C130 ${325 - i * 10} 286 ${-72 + i * 15} 510 ${81 + 7 * i}`,
).join('');
export const ondas = (classe) =>
  `<svg class="${classe}" viewBox="0 0 500 250" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="${curvas}"/></svg>`;

export const numerada = (n) => String(n).padStart(3, '0');
export const convite = () => `<a class="ab-carteira" href="#founder" data-tema="ciano">
  ${ondas('ca-curvas')}${arte('01')}
  <span>Carteira Founder · 1ª geração<b>Escolha a cor da sua carteira</b></span>
  <span class="ca-ir">1ST ${icone('segue')}</span></a>`;

// O número individual só aparece na entrega, depois da confirmação da lista.
export const carteira = ({ tema = 'ciano', linha, pe } = {}) =>
  `<div class="carteira" data-tema="${tema}">
    ${ondas('ca-curvas')}
    <p class="ca-topo">${marca()}<span>1ST &nbsp; FOUNDER</span></p>
    ${arte('05', 'ca-mico')}
    <p class="ca-linha"><span>Carteira de estudante</span>${linha}</p>
    <p class="ca-pe">${pe}</p>
  </div>`;
