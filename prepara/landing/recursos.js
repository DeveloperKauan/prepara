// As ferramentas do app, cada uma com um pedaço da tela dela, e a comparação com o que a pessoa já conhece.
import { icone } from './icones.js';

const COMPETENCIAS = [
  ['I', 'Norma culta', 160],
  ['II', 'Tema e repertório', 160],
  ['III', 'Argumentação', 120],
  ['IV', 'Coesão', 160],
  ['V', 'Intervenção', 80],
];
const redacao = `<div class="re-redacao"><p><b>${COMPETENCIAS.reduce((s, [, , n]) => s + n, 0)}</b> de 1000</p><ul>${COMPETENCIAS.map(([l, nome, n]) => `<li${n < 100 ? ' class="falta"' : ''}><i>${l}</i><span>${nome}</span><u style="--v:${n / 2}"></u><b>${n}</b></li>`).join('')}</ul></div>`;

// A semana em minutos. Quando o dia de hoje encolhe, o que faltou vai para sexta e sábado. Domingo continua livre.
const SEMANA = [
  ['seg', 45],
  ['ter', 30],
  ['qua', 60],
  ['qui', 0],
  ['sex', 45],
  ['sáb', 90],
  ['dom', 0],
];
const HOJE = 2;
export function ajusta(minutos) {
  const m = Math.max(20, Math.min(100, minutos)),
    falta = 60 - m,
    sexta = 45 + Math.round(falta / 2 / 5) * 5;
  return SEMANA.map(([, v], i) => (i === HOJE ? m : i === 4 ? sexta : i === 5 ? 90 + falta - (sexta - 45) : v));
}
const cronograma = `<div class="re-semana"><p><span>Hoje, quarta</span><button type="button" data-tempo="-20" aria-label="Menos tempo hoje">${icone('menos')}</button><output aria-live="polite">60 min</output><button type="button" data-tempo="20" aria-label="Mais tempo hoje">${icone('mais')}</button></p>
  <ul aria-hidden="true">${SEMANA.map(([d, m], i) => `<li${i === HOJE ? ' class="hoje"' : ''}><u style="--m:${m}"></u>${d}</li>`).join('')}</ul></div>`;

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
  ['Porcentagem', 'leu pela metade', 'quinta'],
  ['Crase', 'usou antes de verbo', 'sexta'],
  ['Ecologia', 'trocou o conceito', 'dia 12'],
];
const caderno = `<ul class="re-erros">${ERROS.map(([a, porque, volta]) => `<li><span><b>${a}</b>${porque}</span><i>${icone('volta')}${volta}</i></li>`).join('')}</ul>`;

// Em cem partes da aula. O pedaço do meio vai de 30 a 34, que é de 12:30 a 14:05 numa aula de 41:20.
const TRECHOS = [13, 17, 4, 12, 9, 21, 24];
const video = `<div class="re-video"><p>${icone('toca')}<span><b>Desconto em cima de desconto</b>de 12:30 a 14:05</span></p><div aria-hidden="true">${TRECHOS.map((t, i) => `<u style="flex:${t}"${i === 2 ? ' class="este"' : ''}></u>`).join('')}</div><p class="re-dura" aria-hidden="true"><span>0:00</span><span>41:20</span></p></div>`;

const RECURSOS = [
  [redacao, 'Redação corrigida na hora', 'Uma nota em cada competência do Enem, com o comentário no trecho que perdeu ponto e o que escrever no lugar'],
  [cronograma, 'Cronograma que se refaz', 'Faltou tempo? O que ficou para trás se divide pelos próximos dias, e o seu domingo continua livre'],
  [questoes, 'Questões de prova, por assunto', '1.839 do Enem desde 2017 e 2.107 do Provão Paulista, cada uma com a habilidade que ela cobra'],
  [simulado, 'Simulado com nota pela TRI', 'A nota sai por área, com a faixa em que ela pode cair, e não só com o número de acertos'],
  [caderno, 'Caderno de erros automático', 'Cada erro entra com o motivo e a data de volta. Só sai quando você acerta de novo dias depois'],
  [video, 'Videoaula no minuto certo', 'A aula abre no pedaço que explica o seu erro, e você não assiste 40 minutos para achar 2'],
];
export const htmlRecursos = () => `<section class="secao recursos" id="recursos"><div class="miolo">
  <header class="cabeca"><h2>Tudo que você precisa até a prova, num lugar só</h2><p class="lead">O erro da questão vira revisão, a revisão entra no cronograma e o cronograma cabe no tempo que você tem</p></header></div>
  <ul class="re-fila" aria-label="Recursos do Prepara">${RECURSOS.map(([tela, nome, diz]) => `<li class="quadro"><div class="re-tela">${tela}</div><h3>${nome}</h3><p>${diz}</p></li>`).join('')}</ul></section>`;

// Cada linha: o que a pessoa quer, e como fica no Prepara, num cursinho de aula gravada e numa IA de uso geral.
const LINHAS = [
  ['Descobre por que você errou', 'Em cada questão', 'Você descobre sozinho', 'Se você souber perguntar'],
  ['Estima a sua nota pela TRI', 'Enquanto você estuda', 'Só no simulado', 'Não'],
  ['Muda o plano quando você falta', 'Na hora', 'O calendário é o da turma', 'Se você contar tudo de novo'],
  ['Mostra de onde tirou a resposta', 'Aberta do lado', 'No plantão de dúvidas', 'Nem sempre, e pode inventar'],
  ['Corrige a sua redação', 'Na hora, por competência', 'Em alguns dias', 'Sem a régua do Enem'],
  ['Tem gente estudando com você', 'Sala, grupos e Ranking', 'Depende da turma', 'Não'],
];
export const htmlComparativo = () => `<section class="secao junta comparativo"><div class="miolo">
  <header class="cabeca"><h2>O que a aula gravada e a IA comum não fazem por você</h2></header>
  <fieldset class="escolha cp-contra"><legend class="so-leitor">Comparar o Prepara com</legend><label><input type="radio" name="cp-contra" value="cursinho" checked><span>Cursinho gravado</span></label><label><input type="radio" name="cp-contra" value="ia"><span>IA comum</span></label></fieldset>
  <table class="cp"><thead><tr><td></td><th scope="col">Prepara</th><th scope="col">Cursinho gravado</th><th scope="col">IA comum</th></tr></thead>
  <tbody>${LINHAS.map(([o, p, c, i]) => `<tr><th scope="row">${o}</th><td data-em="prepara">${icone('certo')}${p}</td><td data-em="cursinho">${c}</td><td data-em="ia">${i}</td></tr>`).join('')}</tbody></table></div></section>`;

export function ligaRecursos(main, sinal) {
  const semana = main.querySelector('.re-semana'),
    dias = [...semana.querySelectorAll('u')],
    relogio = semana.querySelector('output');
  let minutos = 60;
  semana.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-tempo]');
      if (!b) return;
      minutos = Math.max(20, Math.min(100, minutos + Number(b.dataset.tempo)));
      relogio.textContent = `${minutos} min`;
      ajusta(minutos).forEach((m, i) => dias[i].style.setProperty('--m', m));
    },
    { signal: sinal },
  );
}
