// Os 200 aprovados da comunidade: 200 Micos de cara pintada, e um lugar vazio, que é o de quem está lendo.
import { cabeca, contorno, dedosNaBeira, PINTURAS } from './mico.js';
import { beira, faixa } from './cenario.js';
import { botao } from './formulario.js';
import { estado, esc } from './dados.js';
import { depoimentos, equipe } from './lista.js';

const APROVADOS = 200;
const CARAS = [
  { olhos: 'feliz', boca: 'riso', pintura: PINTURAS[0] },
  { boca: 'riso', pintura: PINTURAS[1] },
  { boca: 'sorriso', pintura: PINTURAS[2] },
  { olhos: 'feliz', boca: 'sorriso', pintura: PINTURAS[3] },
  { olhos: 'curioso', boca: 'riso', olhar: [-0.6, 0.2], pintura: PINTURAS[2] },
  { boca: 'oh', olhar: [0.6, 0], pintura: PINTURAS[0] },
];
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// A foto da turma, de ponta a ponta: 200 Micos e o lugar vazio, que fica na frente, no meio.
// As filas de trás são menores e têm mais gente. A soma dá sempre 201, em qualquer largura.
// A fila da frente segura uma faixa, e é nela que fica o botão.
export function turma(largura, entrou = false) {
  const celular = largura < 700,
    [menor, maior, cresce] = celular ? [35, 112, 1.085] : [46, 158, 1.17],
    sorte = semente(41),
    lugares = APROVADOS + 1,
    filas = [];
  for (let lado = maior, soma = 0; soma < lugares; lado = Math.max(menor, lado / cresce)) {
    const cabem = largura / (lado * 0.86) + 0.6;
    filas.unshift({ lado, cabem });
    soma += cabem;
  }
  const total = filas.reduce((t, f) => t + f.cabem, 0),
    poe = (nome, classe, x, y, e, giro = 0, vira = 1) =>
      `<use href="#mico-${nome}" class="${classe}" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(giro)}) scale(${(vira * e).toFixed(3)} ${e.toFixed(3)}) translate(-234 -200)"/>`;
  let feitos = 0,
    ideal = 0,
    y = 0,
    html = '',
    vaga = '',
    maos = '';
  filas.forEach(({ lado, cabem }, f) => {
    ideal += (cabem / total) * lugares;
    const frente = f === filas.length - 1,
      n = Math.round(ideal) - feitos,
      vao = (largura + lado * 0.5) / n,
      e = lado / 400;
    feitos += n;
    y += lado * (f ? 0.62 : 0.4);
    for (let c = 0; c < n; c++) {
      // na frente, o lugar vazio fica bem no meio, com um pouco de folga dos dois lados
      const k = c - (frente ? Math.floor(n / 2) : (n - 1) / 2),
        x = largura / 2 + k * vao + (frente ? Math.sign(k) * vao * 0.16 : (f % 2 ? 1 : -1) * vao * 0.25);
      if (frente && !k) {
        vaga = entrou ? poe(0, '', x, y - lado * 0.06, e * 1.16) : poe('vaga', '', x, y, e * 1.1);
        continue;
      }
      html += poe(
        Math.floor(sorte() * CARAS.length),
        `tu-${Math.floor(sorte() * 4)}`,
        x,
        y + (sorte() - 0.5) * lado * 0.14,
        e,
        (sorte() - 0.5) * 16,
        sorte() < 0.4 ? -1 : 1,
      );
      if (frente)
        maos += [-1, 1]
          .map(
            (s) =>
              `<g transform="translate(${n1(x + s * lado * 0.36)} ${n1(y + lado * 0.36)}) scale(${(e * 0.78).toFixed(3)})">${dedosNaBeira(0, 0, s * 5)}</g>`,
          )
          .join('');
    }
  });
  const grossura = celular ? 86 : 108,
    altura = Math.round(y + filas.at(-1).lado * 0.32 + grossura / 2);
  html += `${vaga}<path class="fita-beira tu-fita" transform="translate(0 ${altura})" d="${faixa(-80, largura + 120, { grossura, alto: celular ? 6 : 9, passo: celular ? 62 : 96, semente: 9 })}"/>${maos}`;
  return { html, altura };
}
const n1 = (v) => Math.round(v * 10) / 10;
export const htmlGente =
  () => `<section class="gente" id="aprovados">${beira('ciano', 6)}<svg width="0" height="0" class="so-simbolos" aria-hidden="true">${CARAS.map((c, i) => `<symbol id="mico-${i}" overflow="visible">${cabeca(c)}</symbol>`).join('')}<symbol id="mico-vaga" overflow="visible"><g class="tu-luz">${contorno}</g><g class="tu-traco">${contorno}</g><g class="tu-miolo">${contorno}</g><text class="tu-nome" x="242" y="250" text-anchor="middle">você</text></symbol></svg>
  <div class="miolo ge-texto"><h2>200 aprovados já são da nossa comunidade</h2><p>Falta você nessa foto</p></div>
  <div class="ge-turma"><svg class="mico" aria-hidden="true"></svg>${botao('Guardar o meu lugar', 'ge-voce', 'type="button" data-entrar')}</div></section>`;

const conversa = (d) =>
  `<figure class="conversa"><figcaption>${esc(d.medo)}</figcaption><div class="co-janela"><p class="co-topo"><i>${esc(d.nome[0])}</i><b>${esc(d.nome)}<small>${esc(d.detalhe)}</small></b></p>${d.mensagens.map(([t, h, eu]) => `<p class="co-msg${eu ? ' minha' : ''}">${esc(t)}<time>${h}</time></p>`).join('')}</div>${d.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</figure>`;
export const htmlConversas = () =>
  depoimentos.length || equipe.length
    ? `<section class="conversas">${beira('branco', 7)}<div class="miolo">${depoimentos.length ? `<h2>Quem passou também achou que não ia dar</h2><div class="co-lista">${depoimentos.map(conversa).join('')}</div>` : ''}${
        equipe.length
          ? `<div class="equipe"><h3>Quem ensina e corrige</h3><ul>${equipe.map((p) => `<li><i>${esc(p.nome[0])}</i><b>${esc(p.nome)}${p.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</b>${esc(p.detalhe)}</li>`).join('')}</ul></div>`
          : ''
      }</div></section>`
    : '';

// Desenha a turma na largura da tela. Quem entra na lista vê o lugar vazio ganhar dono.
export function ligaGente(main, sinal) {
  const caixa = main.querySelector('.ge-turma'),
    svg = caixa.querySelector('svg'),
    fala = main.querySelector('.ge-texto p');
  let feito = '';
  const desenha = () => {
    const largura = caixa.clientWidth,
      pede = `${largura}${Boolean(estado.email)}`;
    if (pede === feito) return;
    feito = pede;
    const { html, altura } = turma(largura, Boolean(estado.email));
    svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
    svg.innerHTML = html;
    caixa.style.height = `${altura}px`;
    if (estado.email) fala.textContent = 'E você já está na foto';
  };
  desenha();
  addEventListener('resize', desenha, { signal: sinal });
  return desenha;
}
