// Quem passou conta como foi. Sem conversa real e autorizada em lista.js, o bloco não aparece.
import { beira } from './cenario.js';
import { esc } from './dados.js';
import { depoimentos } from './lista.js';

const conversa = (d) =>
  `<li class="conversa"><h3>${esc(d.medo)}</h3><div class="co-janela"><p class="co-topo"><i>${esc(d.nome[0])}</i><b>${esc(d.nome)}<small>${esc(d.detalhe)}</small></b>${d.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</p>${d.mensagens.map(([t, h, eu]) => `<p class="co-msg${eu ? ' minha' : ''}">${esc(t)}<time>${h}</time></p>`).join('')}</div></li>`;
export const htmlConversas = () =>
  depoimentos.length
    ? `<section class="conversas" id="aprovados">${beira('ciano', 7)}<div class="miolo"><h2>Quem passou também duvidou</h2></div><ul class="co-lista" tabindex="0" aria-label="Conversas com quem passou">${depoimentos.map(conversa).join('')}</ul></section>`
    : '';
