// O caminho inteiro, da primeira questão à matrícula: cada parada mostra um pedaço da tela que resolve aquele momento.
// Depois, a comparação com o que a pessoa já conhece.
import { arte, icone } from './icones.js';
import { foto } from './turma.js';
import { calmo } from './movimento.js';

const COMPETENCIAS = [
  ['I', 'Norma culta', 160],
  ['II', 'Tema e repertório', 160],
  ['III', 'Argumentação', 120],
  ['IV', 'Coesão', 160],
  ['V', 'Intervenção', 80],
];
const redacao = `<div class="re-redacao"><p><b>${COMPETENCIAS.reduce((s, [, , n]) => s + n, 0)}</b> de 1000</p><ul>${COMPETENCIAS.map(([l, nome, n]) => `<li${n < 100 ? ' class="falta"' : ''}><i>${l}</i><span>${nome}</span><u style="--v:${n / 2}"></u><b>${n}</b></li>`).join('')}</ul></div>`;

// As contagens são do acervo do Prepara, com as provas de 2017 a 2026.
const ASSUNTOS = [
  ['Variação linguística', 19],
  ['Geometria espacial', 15],
  ['Leitura de gráficos', 13],
  ['Circuitos elétricos', 12],
  ['Separação de misturas', 10],
];
const questoes = `<ul class="re-assuntos">${ASSUNTOS.map(([nome, n]) => `<li><span>${nome}</span><u style="--v:${(n / 19) * 100}"></u><b>${n}</b></li>`).join('')}</ul>`;

// Cada área com a nota estimada e a faixa em que ela pode cair, de 300 a 1000.
const AREAS = [
  ['Linguagens', 604, 26],
  ['Humanas', 641, 24],
  ['Natureza', 552, 33],
  ['Matemática', 687, 22],
];
const noEixo = (v) => ((v - 300) / 7).toFixed(1);
const simulado = `<ul class="re-areas">${AREAS.map(([nome, n, faixa]) => `<li><span>${nome}</span><u style="--de:${noEixo(n - faixa)};--ate:${noEixo(n + faixa)};--v:${noEixo(n)}"></u><b>${n}</b></li>`).join('')}</ul>`;

const ERROS = [
  ['Porcentagem', 'leu pela metade', 'volta na quinta'],
  ['Crase', 'usou antes de verbo', 'volta na sexta'],
  ['Ecologia', 'trocou o conceito', 'volta no dia 12'],
];
const caderno = `<ul class="re-erros">${ERROS.map(([a, porque, volta]) => `<li><span><b>${a}</b>${porque}</span><i>${volta}</i></li>`).join('')}</ul>`;

// Em cem partes da aula. O pedaço do meio vai de 30 a 34, que é de 12:30 a 14:05 numa aula de 41:20.
const TRECHOS = [13, 17, 4, 12, 9, 21, 24];
const video = `<div class="re-video"><p>${icone('toca')}<span><b>Desconto em cima de desconto</b>de 12:30 a 14:05</span></p><div aria-hidden="true">${TRECHOS.map((t, i) => `<u style="flex:${t}"${i === 2 ? ' class="este"' : ''}></u>`).join('')}</div><p class="re-dura" aria-hidden="true"><span>0:00</span><span>41:20</span></p></div>`;

// Os dias e a posição são de exemplo. Quem lê o edital e a lista de verdade é o Quivo.
const inscricao = `<div class="re-prazos"><ul><li class="feito">${icone('certo')}<b>Pedido de isenção</b><span>enviado</span></li><li class="falta">${icone('sino')}<b>Inscrição</b><span>fecha na sexta</span></li><li>${icone('calendario')}<b>Local de prova</b><span>em 3 semanas</span></li></ul><p>${foto('quivo')}Falta a sua foto 3x4. O resto já está certo.</p></div>`;
const NA_FRENTE = 11,
  VAGAS = 24;
const chamada = `<div class="re-chamada"><p><b>${NA_FRENTE + 1}º</b> da lista de espera</p><div aria-hidden="true">${Array.from({ length: VAGAS }, (_, i) => `<i${i === NA_FRENTE ? ' class="eu"' : ''}></i>`).join('')}</div><p>${foto('quivo')}No ano passado a lista andou até o 19º. Fica de olho na segunda chamada.</p></div>`;

const PARADAS = [
  [questoes, 'A primeira questão, do assunto certo', '1.839 do Enem desde 2017 e 2.107 do Provão Paulista, cada uma com a habilidade que ela cobra.'],
  [caderno, 'O primeiro erro, com o motivo anotado', 'Cada erro entra no caderno com o porquê e a data de volta. Só sai quando você acerta de novo dias depois.'],
  [video, 'A primeira aula, no minuto certo', 'Ela abre no pedaço que explica o seu erro, e você não assiste 40 minutos para achar 2.'],
  [redacao, 'A primeira redação, corrigida na hora', 'Uma nota em cada competência do Enem, com o comentário no trecho que perdeu ponto e o que escrever no lugar.'],
  [simulado, 'O primeiro simulado, com nota pela TRI', 'A nota sai por área, com a faixa em que ela pode cair, e não só com o número de acertos.'],
  [inscricao, 'A primeira inscrição, sem perder o prazo', 'Edital, isenção, documento e data, explicados no dia em que importam.', true],
  [chamada, 'A primeira chamada, e a lista de espera', 'O seu nome pode sair depois. A gente acompanha a lista e diz o que fazer até a matrícula.', true],
];
export const htmlRecursos = () => `<section class="secao recursos" id="recursos"><div class="miolo">
  <header class="cabeca par"><div><span class="re-marca">${arte('12')} Prepara</span><h2>Da primeira dúvida ao primeiro semestre.</h2></div><p class="lead">${arte('13')}Veja como uma questão vira uma revisão e como o Prepara acompanha você até a matrícula.</p></header></div>
  <ol class="fila re-fila" aria-label="O caminho no Prepara">${PARADAS.map(([tela, nome, diz, exemplo]) => `<li><div class="re-tela">${exemplo ? '<span class="exemplo">Exemplo</span>' : ''}${tela}</div><h3>${nome}</h3><p>${diz}</p></li>`).join('')}<li class="re-fim"><p>O primeiro semestre já é com você.</p></li></ol>
  <div class="miolo re-anda so-larga"><button type="button" data-anda="-1" aria-label="Voltar no caminho">${icone('anda')}</button><button type="button" data-anda="1" aria-label="Seguir no caminho">${icone('anda')}</button></div></section>`;

// Cada linha: o que a pessoa quer, e como fica no Prepara, num cursinho de aula gravada e numa IA de uso geral.
const LINHAS = [
  ['Descobre por que você errou', 'A cada questão', 'Por sua conta', 'Se você perguntar'],
  ['Estima a sua nota pela TRI', 'Todo dia', 'Só no simulado', 'Não'],
  ['Muda o plano quando você falta', 'Na hora', 'Calendário da turma', 'Se contar de novo'],
  ['Mostra de onde tirou a resposta', 'Aberta do lado', 'No plantão', 'Às vezes inventa'],
  ['Corrige a sua redação', 'Na mesma hora', 'Em alguns dias', 'Sem a régua do Enem'],
  ['Tem gente estudando com você', 'Sala e Ranking', 'Depende da turma', 'Não'],
];
export const htmlComparativo = () => `<section class="secao junta comparativo"><div class="miolo">
  <header class="cabeca"><h2>O que a aula gravada e a IA comum não fazem por você.</h2></header>
  <fieldset class="escolha cp-contra"><legend class="so-leitor">Comparar o Prepara com</legend><label><input type="radio" name="cp-contra" value="cursinho" checked><span>Cursinho gravado</span></label><label><input type="radio" name="cp-contra" value="ia"><span>IA comum</span></label></fieldset>
  <table class="cp"><thead><tr><td></td><th scope="col" data-em="prepara">Prepara</th><th scope="col" data-em="cursinho">Cursinho gravado</th><th scope="col" data-em="ia">IA comum</th></tr></thead>
  <tbody>${LINHAS.map(([o, p, c, i]) => `<tr><th scope="row">${o}</th><td data-em="prepara">${icone('certo')}${p}</td><td data-em="cursinho">${c}</td><td data-em="ia">${i}</td></tr>`).join('')}</tbody></table></div></section>`;

// Os botões passam uma tela de paradas por vez, e se apagam nas pontas.
export function ligaRecursos(main, sinal) {
  const secao = main.querySelector('.recursos'),
    fila = secao.querySelector('.re-fila'),
    botoes = [...secao.querySelectorAll('[data-anda]')];
  const acerta = () => {
    botoes[0].disabled = fila.scrollLeft < 8;
    botoes[1].disabled = fila.scrollLeft > fila.scrollWidth - fila.clientWidth - 8;
  };
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-anda]');
      if (!b) return;
      const passo = fila.children[1].offsetLeft - fila.children[0].offsetLeft;
      fila.scrollBy({ left: b.dataset.anda * passo * Math.max(1, Math.floor((fila.clientWidth * 0.8) / passo)), behavior: calmo() ? 'auto' : 'smooth' });
    },
    { signal: sinal },
  );
  fila.addEventListener('scroll', acerta, { passive: true, signal: sinal });
  addEventListener('resize', acerta, { signal: sinal });
  acerta();
}
