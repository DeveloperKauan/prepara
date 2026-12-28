// Founder: 500 lugares, só até o lançamento. A pessoa se vê no Ranking antes de entrar.
import { micoFigurinha, micoRosto } from './mico.js';
import { beira, folhas, mata } from './cenario.js';
import { CERTO, htmlLista } from './formulario.js';
import { LUGARES } from './lista.js';
import { restam, aberto } from './dados.js';

// Os três primeiros temas são animados no app. As cores de cada um ficam em gente.css.
const temas = ['Onda', 'Pulso', 'Brilho', 'Branco', 'Azul', 'Amarelo', 'Rosa'],
  emojis = ['🔥', '🚀', '🧠', '⚡', '🎯', '🐒'];
const ganhos = [
  ['Entra antes', 'Acesso enquanto o resto ainda espera'],
  ['Paga menos', 'Desconto de fundador'],
  ['Fala com quem faz', 'Contato direto com a equipe que cria o Prepara'],
  ['Vê primeiro', 'Novidades só de Founder e um ícone exclusivo no app'],
];
// Folhas dos dois lados do Mico, como os louros de quem chegou primeiro.
const LOUROS = folhas([
  ['curta', -60, 60, -146, 0.86, 'sol'],
  ['curta', 60, 60, -34, 0.86, 'sol'],
  ['curta', -50, 110, -176, 0.66, 'brasa'],
  ['curta', 50, 110, -4, 0.66, 'brasa'],
]);
const linha = (pos) => `<li class="ra-outra" aria-hidden="true"><b>${pos}</b><i></i><u></u></li>`;
export const htmlFounder = () =>
  aberto()
    ? `<section class="founder" id="founder">${beira('mar', 8)}${mata([
        ['curta', 'e', 30, 12, 1, 'longe'],
        ['larga', 'd', 22, 160, 1.2],
        ['curta', 'd', 80, 204, 1.1, 'longe'],
      ])}
  <div class="miolo fo-grade"><div class="fo-texto"><h2>Os ${LUGARES} primeiros viram Founder</h2><p>Só até o lançamento, dia 15/01</p>
    <div class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${['dias', 'horas', 'min', 'seg'].map((n) => `<span><b>00</b><small>${n}</small></span>`).join('')}</div></div>
  <div class="fo-mico">${micoFigurinha('founder', '', LOUROS)}</div>
  <ul class="fo-ganhos">${ganhos.map(([a, b]) => `<li><i>${CERTO}</i><b>${a}</b>${b}</li>`).join('')}</ul>
  <div class="ranking"><h3>É assim que te veem no Ranking</h3><p>São ${temas.length} temas, 3 deles animados, e ${emojis.length} emojis só de Founder. O selo 1ST também vai na sua carteira e no seu perfil</p>
    <ol>${linha(3)}<li class="ra-voce" data-tema="0"><b>4</b>${micoRosto({ boca: 'sorriso' })}<label class="so-leitor" for="ra-nome">Seu nome</label><input id="ra-nome" data-nome maxlength="16" placeholder="Seu nome" autocomplete="given-name" enterkeyhint="done"><em aria-hidden="true">🔥</em><strong>1ST</strong></li>${linha(5)}</ol>
    <div class="ra-troca"><div role="group" aria-label="Tema da sua linha">${temas.map((n, i) => `<button type="button" class="ra-tema" data-tema="${i}" aria-pressed="${!i}" aria-label="${n}${i < 3 ? ', animado' : ''}"></button>`).join('')}</div>
    <div role="group" aria-label="Emoji ao lado do nome">${emojis.map((e, i) => `<button type="button" class="ra-emoji" data-emoji aria-pressed="${!i}">${e}</button>`).join('')}</div></div></div>
  <div class="fo-lista"><h3>Garante o seu 1ST</h3>${htmlLista(`É grátis, sem cartão, e os ${LUGARES} lugares são por ordem de chegada`)}</div></div></section>`
    : '';

export function ligaFounder(main, sinal) {
  const el = main.querySelector('.founder');
  if (!el) return;
  const voce = el.querySelector('.ra-voce'),
    numeros = [...el.querySelectorAll('.fo-relogio b')];
  const conta = () => {
    const r = restam();
    [r.d, r.h, r.m, r.s].forEach((v, i) => {
      const s = String(v).padStart(2, '0');
      if (numeros[i].textContent !== s) numeros[i].textContent = s;
    });
  };
  conta();
  const relogio = setInterval(conta, 1000);
  sinal.addEventListener('abort', () => clearInterval(relogio));
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.ra-tema,.ra-emoji');
    if (!b) return;
    for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b);
    if (b.dataset.tema) voce.dataset.tema = b.dataset.tema;
    else voce.querySelector('em').textContent = b.textContent;
  });
}
