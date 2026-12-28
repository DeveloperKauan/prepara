// As dores de quem estuda, uma embaixo da outra. Tocar em uma abre a tela do Prepara que resolve.
// Uma está sempre aberta. No computador a tela fica do lado da lista.
import { corpo, poses } from './mico.js';
import { beira, folhas } from './cenario.js';
import { CERTO } from './formulario.js';
import { dores, estado, guarda } from './dados.js';

// O distrator é a casca de banana da questão.
const BANANA =
  '<svg class="banana" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 4l7-1 2 6C20 20 29 26 42 24q4 0 4 4-1 4-5 5C22 39 7 28 6 10Z"/><path d="M12 14c4 11 13 17 26 16"/></svg>';
const alternativas = [
  ['A', 20, 'Esse é o desconto. Falta tirar os R$ 20 do preço'],
  ['B', 55, 'Você tirou 25 reais, mas era 25 por cento'],
  ['C', 60, 'Aí sim. Um quarto de R$ 80 é R$ 20, e sobram R$ 60'],
  ['D', 100, 'Você somou o desconto em vez de tirar'],
];
const questao = `<p class="te-enunciado">Um livro de R$ 80 está com 25% de desconto. Quanto você paga?</p>
  <div class="te-alternativas" role="group" aria-label="Alternativas">${alternativas
    .map(
      ([l, v]) =>
        `<button type="button" class="alternativa" data-resposta="${l}"><b><i>${l}</i></b><span>R$ ${v}</span>${l === 'C' ? CERTO : BANANA}</button>`,
    )
    .join('')}</div>`;

// A fila de revisão: quem errou mais vem antes. Cada traço é uma questão feita.
const fila = [
  ['Porcentagem', 'Errou 3 de 4', 'xxxc'],
  ['Ecologia', 'Errou 2 de 5', 'xxccc'],
  ['Velocidade média', 'Acertou tudo', 'ccc'],
];
const revisao = `<ol class="te-fila">${fila.map(([nome, como, feitas], i) => `<li><b class="te-vez">${i + 1}</b><span><b>${nome}</b>${como}</span><em aria-hidden="true">${[...feitas].map((f) => `<i class="${f}"></i>`).join('')}</em></li>`).join('')}</ol>`;

const semana = [
  ['Seg', 45],
  ['Ter', 30],
  ['Qua', 60],
  ['Qui', 0],
  ['Sex', 45],
  ['Sáb', 90],
  ['Dom', 0],
];
const HOJE = 2;
// Quando o dia encolhe, o que faltou vai para sexta e sábado. Domingo continua livre.
export function ajusta(minutos) {
  const m = Math.max(20, Math.min(100, minutos)),
    falta = 60 - m,
    sexta = 45 + Math.round(falta / 2 / 5) * 5;
  return semana.map(([, v], i) => (i === HOJE ? m : i === 4 ? sexta : i === 5 ? 90 + falta - (sexta - 45) : v));
}
const agenda = `<div class="te-hoje"><span>Hoje</span><button type="button" data-tempo="-20" aria-label="Menos tempo">−</button><output aria-live="polite">60 min</output><button type="button" data-tempo="20" aria-label="Mais tempo">+</button></div>
  <ul class="te-dias">${semana.map(([d, m], i) => `<li${i === HOJE ? ' class="hoje"' : ''}>${m ? `<span style="--m:${m}">${m}</span>` : '<small>livre</small>'}<b>${d}</b></li>`).join('')}</ul>`;

const redacao = `<p class="te-paragrafo"><mark>A leitura precisa caber na rotina da </mark><span class="junto"><mark>escola.</mark><sup>1</sup></span> <mark>Por isso, é importante mudar essa </mark><span class="junto"><mark>situação.</mark><sup>2</sup></span></p>
  <ol class="te-comentarios"><li><b>Sua posição está clara</b>O leitor já sabe o que você defende</li><li><b>Falta dizer quem muda e como</b>Que tal propor a biblioteca aberta no intervalo?</li></ol>`;

const EDITAL = 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396';
const tutor = `<p class="msg minha">Fiz 7 linhas na redação do Enem. Zera?</p>
  <div class="msg"><p>Pode zerar. Até 7 linhas à mão contam como texto insuficiente</p><a href="${EDITAL}" target="_blank" rel="noopener"><b>Edital do Enem 2026, item&nbsp;14.7.3</b><span>Abrir o edital</span></a></div>`;

// O título de cada tela, o que tem nela e o que o Mico, que já passou por todas, comenta embaixo.
const TELAS = {
  A: ['Cada erro vem com o motivo', questao, 'Responde sem medo, é pra errar mesmo'],
  B: ['O que mais te derruba vem primeiro', revisao, '15 minutos disso hoje e pronto'],
  C: ['Perdeu um dia, a&nbsp;semana se ajeita', agenda, 'Muda o tempo de hoje e vê o resto se arrumar'],
  D: ['A redação volta comentada', redacao, 'A minha voltava com 640 e boa sorte'],
  E: ['Um tutor que mostra a fonte', tutor, 'E eu que perguntava pro teto'],
};
const pe = (texto) =>
  `<div class="te-pe"><svg class="mico" viewBox="-264 -540 484 430" aria-hidden="true">${corpo(poses.espia)}</svg><p class="fala" aria-live="polite">${texto}</p></div>`;
const dor = ([l, texto], aberta) => {
  const [titulo, tela, comenta] = TELAS[l],
    on = l === aberta;
  return `<div class="dor${on ? ' aberta' : ''}" data-dor="${l}"><h3><button type="button" class="alternativa" aria-expanded="${on}" aria-disabled="${on}" aria-controls="tela-${l}"><b><i>${l}</i></b><span>${texto}</span></button></h3>
  <div class="tela" id="tela-${l}"><h4 class="te-testa">${titulo}</h4>${tela}${pe(comenta)}</div></div>`;
};
// No computador sobra fundo em volta da tela, e a mata sai de trás dela. O desenho ocupa a metade direita do bloco.
const MATA = folhas([
  ['costela', 190, 170, -40, 0.66, 'ciano'],
  ['larga', 560, 230, -38, 0.6, 'ceu'],
  ['curta', 590, 420, 10, 0.72, 'sol'],
  ['costela', 560, 620, 128, 0.7, 'brasa'],
  ['curta', 170, 630, 118, 0.56, 'ceu'],
]);
export const htmlTelas = () => {
  const aberta = estado.marcou.at(-1) || 'A';
  return `<section class="dentro" id="por-dentro">${beira('branco', 1)}<svg class="de-mata" viewBox="0 0 720 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${MATA}</svg><div class="miolo de-grade">
  <div class="de-texto"><h2>Qual dessas é você?</h2><p>Toca na sua e vê o que o Prepara faz com ela</p></div>
  ${Object.entries(dores)
    .map((d) => dor(d, aberta))
    .join('')}</div></section>`;
};

export function ligaTelas(main, sinal) {
  const secao = main.querySelector('.dentro'),
    itens = [...secao.querySelectorAll('.dor')],
    dias = [...secao.querySelectorAll('.te-dias li')],
    relogio = secao.querySelector('.te-hoje output');
  let minutos = 60;
  const comenta = (dentro, pose, texto, depois = '') => {
    const p = dentro.closest('.tela').lastElementChild;
    p.firstElementChild.innerHTML = `<g class="pulo">${corpo(poses[pose])}</g>`;
    p.lastElementChild.innerHTML = `${texto}${depois && `<small>${depois}</small>`}`;
  };
  const abre = (item, b) => {
    const l = item.dataset.dor,
      antes = b.getBoundingClientRect().top;
    for (const i of itens) {
      const on = i === item,
        botao = i.querySelector('button');
      i.classList.toggle('aberta', on);
      botao.setAttribute('aria-expanded', on);
      botao.setAttribute('aria-disabled', on);
    }
    // a tela de cima fechou, então a linha tocada volta para baixo do dedo
    scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: 'instant' });
    guarda({ marcou: [...estado.marcou.filter((o) => o !== l), l] });
  };
  const corrige = (b) => {
    const [l, , porque] = alternativas.find((a) => a[0] === b.dataset.resposta),
      grupo = b.parentNode;
    grupo.classList.add('viu');
    for (const o of grupo.children) {
      o.classList.toggle('escolhida', o === b);
      o.classList.toggle('certa', o.dataset.resposta === 'C');
    }
    if (l === 'C') comenta(b, 'festa', porque);
    else comenta(b, 'desespero', porque, 'Amanhã volta uma parecida');
  };
  const muda = (b) => {
    minutos = Math.max(20, Math.min(100, minutos + Number(b.dataset.tempo)));
    relogio.textContent = `${minutos} min`;
    ajusta(minutos).forEach((m, i) => {
      const s = dias[i].querySelector('span');
      if (!s) return;
      s.style.setProperty('--m', m);
      s.textContent = m;
    });
    if (minutos < 60) comenta(b, 'espia', `Os ${60 - minutos} que faltaram foram pra sexta e sábado`);
    else if (minutos > 60) comenta(b, 'festa', `Adiantou ${minutos - 60}, e o fim de semana agradece`);
    else comenta(b, 'espia', TELAS.C[2]);
  };
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.resposta) corrige(b);
      else if (b.dataset.tempo) muda(b);
      else abre(b.closest('.dor'), b);
    },
    { signal: sinal },
  );
}
