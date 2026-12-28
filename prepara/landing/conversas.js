// Quem passou conta como foi. Sem conversa real e autorizada em lista.js, o bloco não aparece.
import { beira } from './cenario.js';
import { cena, palavras } from './movimento.js';
import { esc } from './dados.js';
import { depoimentos } from './lista.js';

const conversa = (d) =>
  `<li class="conversa"><h3>${esc(d.medo)}</h3><div class="co-janela"><p class="co-topo"><i>${esc(d.nome[0])}</i><b>${esc(d.nome)}<small>${esc(d.detalhe)}</small></b>${d.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</p>${d.mensagens.map(([t, h, eu], i) => `<p class="co-msg${eu ? ' minha' : ''}" style="--i:${i}">${esc(t)}<time>${h}</time></p>`).join('')}</div></li>`;
export const htmlConversas = () =>
  depoimentos.length
    ? `<section class="conversas" id="aprovados">${beira('ciano', 7)}<div class="miolo"><h2>${palavras('Quem passou também duvidou')}</h2></div><ul class="co-lista" tabindex="0" aria-label="Conversas com quem passou">${depoimentos.map(conversa).join('')}</ul></section>`
    : '';

// Cada conversa acontece quando aparece, uma mensagem depois da outra. No celular a próxima espera a pessoa passar para ela.
export function ligaConversas(main, sinal) {
  const secao = main.querySelector('.conversas');
  if (!secao) return;
  cena(secao.querySelector('.miolo'), sinal);
  for (const c of secao.querySelectorAll('.conversa')) cena(c, sinal, undefined, '0px -25% -20% 0px');
}
