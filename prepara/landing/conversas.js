// Quem já passou conta como foi, e quem ensina diz quem é. Sem depoimento real e autorizado em lista.js, o bloco não aparece.
import { esc } from './dados.js';
import { depoimentos, equipe } from './lista.js';

const exemplo = (d) => (d.exemplo ? '<span class="exemplo">Exemplo</span>' : '');
const pessoa = (d) =>
  `<p class="pessoa"><i aria-hidden="true">${esc(d.nome[0])}</i><span><b>${esc(d.nome)}</b>${esc(d.detalhe)}</span></p>`;
// de e para são a mesma nota antes e depois, e onde diz de que nota se trata.
const depoimento = (d) =>
  `<li class="quadro depoimento">${exemplo(d)}<p class="de-subiu"><b>${esc(d.de)}</b><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M1 8H37M30 1l8 7-8 7"/></svg><b>${esc(d.para)}</b><span>${esc(d.onde)}</span></p><blockquote>${esc(d.fala)}</blockquote>${pessoa(d)}</li>`;
export const htmlConversas = () =>
  depoimentos.length
    ? `<section class="secao junta depoimentos" id="aprovados"><div class="miolo"><header class="cabeca"><h2>Quem passou também duvidou</h2></header></div>
  <ul class="re-fila de-fila" aria-label="Quem passou">${depoimentos.map(depoimento).join('')}</ul>
  ${equipe.length ? `<div class="miolo equipe"><h3>Quem corrige e ensina ${exemplo({ exemplo: equipe.some((p) => p.exemplo) })}</h3><ul>${equipe.map((p) => `<li>${pessoa(p)}</li>`).join('')}</ul></div>` : ''}</section>`
    : '';
