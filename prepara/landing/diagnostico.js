// O mesmo número, duas pessoas. As duas acertam 25 das 45 questões de Matemática do Enem 2024 e tiram a mesma nota na conta
// da TRI, mas perdem ponto em lugares diferentes. As respostas são inventadas; as questões e a conta são de verdade.
import { arte } from './icones.js';
import { botao } from './formulario.js';
import { QUESTOES, nota } from './tri.js';
import { chega } from './movimento.js';

// Cada grupo: nome, questões da mais fácil para a mais difícil, quantas a Ana acertou e quantas o Bruno acertou.
const facil = (qs) => [...qs].sort((a, b) => dificuldade(a) - dificuldade(b));
const dificuldade = (n) => QUESTOES.find(([q]) => q === n)[2];
export const GRUPOS = [
  ['Geometria', [145, 150, 155, 163, 164, 171, 144, 149, 174, 175], 2, 8],
  ['Proporção e porcentagem', [136, 140, 143, 151, 153, 157, 158, 159, 160, 166, 179], 9, 3],
  ['Gráficos e estatística', [137, 139, 141, 152, 154, 178], 4, 5],
  ['Funções', [146, 148, 161, 168, 170, 176, 177], 3, 3],
  ['Números e sequências', [142, 147, 156, 162, 167, 172], 5, 4],
  ['Contagem e chance', [138, 165, 169, 173, 180], 2, 2],
].map(([nome, qs, ...certas]) => [nome, facil(qs), ...certas]);
const PESSOAS = [
  ['Ana', 0, 'Área de figuras planas', 12],
  ['Bruno', 1, 'Razão e proporção', 9],
];
// quem é 0 para a Ana e 1 para o Bruno.
export const certasDe = (quem) => {
  const certas = new Set(GRUPOS.flatMap(([, qs, ...quantas]) => qs.slice(0, quantas[quem])));
  return QUESTOES.map(([q]) => certas.has(q));
};
const NOTA = Math.round(nota(certasDe(0)));

// O radar e as barras usam os mesmos acertos que alimentam a TRI.
const eixos = ['Geometria', 'Proporção', 'Gráficos', 'Funções', 'Números', 'Contagem'];
const ponto = (i, raio) => {
  const t = 2 * Math.PI * i / GRUPOS.length;
  return [(180 + Math.sin(t) * raio).toFixed(1), (140 - Math.cos(t) * raio).toFixed(1)];
};
const poligono = (raio, classe = '') =>
  `<polygon class="${classe}" points="${GRUPOS.map((g, i) => ponto(i, raio(g))).join(' ')}"/>`;
const radar = `<figure class="di-radar" aria-hidden="true">
  <b>Perfil por habilidade</b>
  <svg viewBox="0 0 360 280" fill="none" stroke="var(--linha)">
    ${[24,48,72,96].map(r => poligono(() => r)).join('')}
    ${eixos.map((nome, i) => {
      const [x,y] = ponto(i, 117);
      return `<path d="M180 140 L${ponto(i,96)}"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" stroke="none" fill="var(--texto)">${nome}</text>`;
    }).join('')}
    ${PESSOAS.map(([nome], i) => poligono(([,qs,...n]) => 96 * n[i] / qs.length, nome)).join('')}
  </svg>
  <figcaption><span>Ana</span><span>Bruno</span></figcaption>
</figure>`;
const lado = (g, quem) => {
  const [, qs, ...quantas] = GRUPOS[g];
  return `<td class="di-lado${PESSOAS[quem][1] === g ? ' di-aqui' : ''}"><div class="di-barra">
    <i style="--acertos:${quantas[quem] / qs.length}"></i><span>${quantas[quem]}/${qs.length}</span></div></td>`;
};
const aula = ([, , nome, min]) => `<td class="di-aula"><span>Próxima aula</span><b>${nome}</b><span>${min} min</span></td>`;

export const htmlDiagnostico = () => `<section class="secao junta diagnostico"><div class="miolo">
  <header class="cabeca"><h2><span>Duas pessoas podem tirar a mesma nota</span> <span>e precisar de aulas completamente diferentes.</span></h2></header>
  <div class="di-perfis">${radar}<div class="di-painel"><table class="di-mapa"><caption class="so-leitor">Exemplo com a prova de Matemática do Enem 2024: as duas pessoas acertam 25 questões e tiram ${NOTA}</caption>
    <thead><tr><th scope="col">${PESSOAS[0][0]}</th><td class="di-nota"><b>${NOTA}</b><span>25 acertos cada</span></td><th scope="col">${PESSOAS[1][0]}</th></tr></thead>
    <tbody>${GRUPOS.map(([nome], g) => `<tr>${lado(g, 0)}<th scope="row">${nome}</th>${lado(g, 1)}</tr>`).join('')}</tbody>
    <tfoot><tr>${aula(PESSOAS[0])}<td></td>${aula(PESSOAS[1])}</tr></tfoot></table></div></div>
  <div class="di-fim"><p class="lead">${arte('10')}<span><b>Mico</b>A Ana acertou só 2 de 10 em geometria. O Bruno acertou 8. Por isso, separei uma aula diferente para cada um.</span></p>${botao('Entrar na lista', 'grande', 'type="button" data-entrar')}<p class="di-nota-pe">Ana e Bruno são exemplos. As questões são as de Matemática do Enem 2024.</p></div></div></section>`;

export function ligaDiagnostico(main, sinal) {
  chega(main.querySelector('.di-perfis'), sinal, undefined, '0px 0px -30%');
}
