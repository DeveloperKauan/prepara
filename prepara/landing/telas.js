// As dores de quem estuda, marcadas como numa questão, e a tela do Prepara que resolve cada uma.
import { cabeca, dedosNaBeira, micoCorpo, micoFigurinha, pe } from './mico.js';
import { beira, mata } from './cenario.js';
import { botao, CERTO, ENTRAR } from './formulario.js';
import { dores, estado, guarda } from './dados.js';

// O distrator é a casca de banana da questão.
const BANANA =
  '<svg class="banana" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 4l7-1 2 6C20 20 29 26 42 24q4 0 4 4-1 4-5 5C22 39 7 28 6 10Z"/><path d="M12 14c4 11 13 17 26 16"/></svg>';
// O Mico já passou por isso e responde conforme a pessoa marca.
const fala = (n) =>
  ['Eu marquei as cinco', 'Só uma? Eu marquei as cinco'][n] ||
  (n === 5 ? 'As cinco? Igualzinho a mim' : 'Tamo junto, eu marquei todas');

export const htmlDores = () => `<section class="dores">${beira('branco', 1)}<div class="miolo do-grade">
  <div class="do-texto"><h2>Quantas dessas são você?</h2><p>Toca nas que acontecem com você</p></div>
  <div class="do-lista alternativas" role="group" aria-label="O que acontece com você">${Object.entries(dores)
    .map(
      ([l, t]) =>
        `<button type="button" class="alternativa" data-dor="${l}" aria-pressed="${estado.marcou.includes(l)}"><b><i>${l}</i>${CERTO}</b><span>${t}</span></button>`,
    )
    .join('')}</div>
  <div class="do-mico"><p class="fala">${fala(estado.marcou.length)}</p>${micoCorpo('nervoso')}</div>
  <p class="do-fim">Estudar mais horas não resolve nenhuma delas</p></div></section>`;

const cabeco = (l, titulo, texto, antes = '') =>
  `<div class="so-texto">${antes}<p class="letra"><b><i>${l}</i></b><span>${dores[l]}<em>Você marcou essa</em></span></p><h3>${titulo}</h3><p>${texto}</p></div>`;
// Toda tela do app usa a faixa do Mico na testa, com o nome da tela dentro.
const testa = (nome = '') =>
  `<div class="te-testa"><svg viewBox="0 0 400 72" preserveAspectRatio="none" aria-hidden="true"><path d="M1 13 52 3 118 14 186 3 251 13 326 2 399 11 396 59 338 69 279 57 208 70 147 58 86 69 34 57 3 66Z"/></svg>${nome && `<h4>${nome}</h4>`}</div>`;

const alternativas = [
  ['A', 20, 'Achou o desconto e parou nele', 'Falta tirar os R$ 20 do preço'],
  ['B', 55, 'Tirou 25 reais em vez de 25 por cento', 'Por cento é uma parte do preço, não um valor em reais'],
  ['C', 60, 'É essa', 'Um quarto de R$ 80 é R$ 20, e sobram R$ 60'],
  ['D', 100, 'Somou o desconto em vez de tirar', 'Desconto sempre deixa o preço menor'],
];
const telaQuestao = `<div class="tela te-questao">${testa()}<p class="te-meta">Matemática, porcentagem</p>
  <p class="te-enunciado">Um livro de R$ 80 está com 25% de desconto. Quanto você paga?</p>
  <div class="alternativas" role="group" aria-label="Alternativas">${alternativas
    .map(
      ([l, v, m]) =>
        `<button type="button" class="alternativa" data-resposta="${l}"><b><i>${l}</i></b><span>R$ ${v}<em>${m}</em></span>${l === 'C' ? CERTO : BANANA}</button>`,
    )
    .join('')}</div><p class="te-motivo" aria-live="polite">Escolhe uma, sem medo de errar</p></div>`;

// A fila de revisão: quem errou mais vem antes. Cada traço é uma questão feita.
const fila = [
  ['Porcentagem', 'Errou 3 de 4', 'xxxc'],
  ['Ecologia', 'Errou 2 de 5', 'xxccc'],
  ['Escala', 'Acertou com dica', 'dc'],
  ['Velocidade média', 'Acertou sozinho', 'ccc'],
];
const telaFila = `<div class="tela te-fila">${testa('O que rever primeiro')}
  <ol>${fila.map(([nome, como, feitas], i) => `<li><b class="te-vez"><i>${i + 1}</i></b><span><b>${nome}</b>${como}</span><em aria-hidden="true">${[...feitas].map((f) => `<i class="${f}"></i>`).join('')}</em></li>`).join('')}</ol>
  <p class="te-comeca"><span>Hoje, 15 minutos de Porcentagem</span></p></div>`;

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
const telaSemana = `<div class="tela te-semana">${testa('Sua semana')}
  <div class="te-hoje"><span>Hoje eu tenho</span><button type="button" data-tempo="-20" aria-label="Menos tempo">−</button><output aria-live="polite">60 min</output><button type="button" data-tempo="20" aria-label="Mais tempo">+</button></div>
  <ul>${semana.map(([d, m], i) => `<li${i === HOJE ? ' class="hoje"' : ''}><b>${d}</b>${m ? `<span style="--m:${m}"><em>${m} min${i === HOJE ? ', hoje' : ''}</em></span>` : '<small>Livre</small>'}</li>`).join('')}</ul></div>`;
// O domingo livre: uma rede pendurada no quadro da semana.
const rede = `<svg class="mico te-rede" viewBox="0 0 640 344" aria-hidden="true"><path class="t n" stroke-width="10" d="M12-4 66 144M628-4 574 144"/><path class="t n" stroke-width="6" d="M64 140 62 196M66 140 96 204M66 140 124 218M576 140 578 196M574 140 544 204M574 140 516 218"/>
  ${pe(474, 216, -60)}${pe(440, 224, -104)}<g transform="translate(108 66) rotate(-14) scale(.6)">${cabeca({ olhos: 'dorme', ponta: 10 })}</g>
  <path class="t f" stroke-width="12" d="M54 188Q110 232 186 232 262 264 330 260 420 254 474 234 540 226 586 188 566 334 320 340 74 334 54 188Z"/><path class="t n" stroke-width="8" d="M112 272l46 20 48-14 52 30 56-16 56 16 54-28 50 8 44-24"/><g transform="translate(346 240) scale(.72)">${dedosNaBeira(0, 0, 4)}</g></svg>`;

const telaRedacao = `<div class="tela te-redacao">${testa('Seu parágrafo, comentado')}
  <p class="te-paragrafo"><mark>A leitura precisa caber na rotina da escola.</mark><sup>1</sup> Muitos alunos só encontram livros na biblioteca, que fica fechada no intervalo. <mark>Por isso, é importante mudar essa situação.</mark><sup>2</sup></p>
  <ol><li><b>Sua posição está clara</b>O leitor já sabe o que você defende</li><li><b>Falta dizer quem muda e como</b>Que tal propor a biblioteca aberta no intervalo?</li></ol></div>`;

const EDITAL = 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396';
const telaTutor = `<div class="tela te-tutor">${testa('Tutor de Redação')}${micoFigurinha('senta', 'te-tutor-mico')}
  <p class="msg minha">Fiz 7 linhas na redação do Enem. Zera?</p>
  <div class="msg"><p>Pode zerar. Até 7 linhas à mão contam como texto insuficiente, seja qual for o conteúdo</p><a href="${EDITAL}" target="_blank" rel="noopener"><b>Edital do Enem 2026</b>item 14.7.3<span>Abrir o edital</span></a></div>
  <p class="msg minha">E se eu passar das 30?</p><p class="te-digita" aria-hidden="true"><i></i><i></i><i></i></p></div>`;

const bloco = (classe, texto, tela, alto = '') =>
  `<article class="solucao ${classe}">${alto}<div class="miolo so-grade">${texto}<div class="so-tela">${tela}</div></div></article>`;
export const htmlTelas = () => `<section class="telas" id="por-dentro">
  <div class="so-ciano">${beira('ciano', 2)}${mata([
    ['curta', 'e', 20, 16, 0.9, 1],
    ['larga', 'e', 88, -48, 1.05],
    ['costela', 'd', 34, -62, 1.05],
    ['curta', 'd', 74, 196, 1, 1],
  ])}
  ${bloco(
    'so-a',
    cabeco(
      'A',
      'Cada erro vem com o motivo',
      'Toda alternativa errada existe para pegar alguém. Responde essa e vê qual delas pegaria você',
      '<h2>O Prepara resolve uma por uma</h2>',
    ),
    `<svg class="mico te-espia" viewBox="-60 -60 620 420" aria-hidden="true"><g data-rosto transform="translate(0 -34)">${cabeca({ olhos: 'curioso', olhar: [-0.1, 0.95] })}</g></svg>${telaQuestao}<svg class="mico te-dedos" viewBox="-60 -60 620 420" aria-hidden="true">${dedosNaBeira(48, 330, -4)}${dedosNaBeira(436, 328, 5)}</svg>`,
  )}</div>
  ${bloco('so-b', cabeco('B', 'O que mais derruba a sua nota vem primeiro', 'O Prepara junta seus erros e monta a fila. Você abre o app e já sabe por onde começar'), telaFila, beira('branco', 3))}
  ${bloco('so-c', cabeco('C', 'A semana se ajeita em volta do seu dia', 'Hoje só sobraram 40 minutos? Muda o tempo e vê o resto se arrumar, com o domingo livre'), telaSemana + rede)}
  ${bloco('so-d', cabeco('D', 'A redação volta comentada trecho por trecho', 'Você vê o que já está bom, o que falta e como deixar melhor'), telaRedacao)}
  <div class="so-noite">${beira('mar', 5)}${mata([
    ['curta', 'e', 14, 24, 0.9, 1],
    ['larga', 'd', 36, 168, 1],
    ['curta', 'e', 82, -34, 1.1],
    ['costela', 'd', 92, -28, 1.15, 1],
  ])}
  ${bloco('so-e', cabeco('E', 'Um tutor para cada assunto, na hora em que você trava', 'Ele responde com a fonte junto: o edital, a videoaula ou a questão. Você confere na hora'), telaTutor)}
  <p class="miolo so-chama">${botao(ENTRAR, 'claro', 'type="button" data-entrar')}</p></div></section>`;

export function ligaTelas(main, sinal) {
  const rosto = main.querySelector('[data-rosto]'),
    questao = main.querySelector('.te-questao'),
    motivo = questao.querySelector('.te-motivo'),
    linhas = [...main.querySelectorAll('.te-semana li')],
    relogio = main.querySelector('.te-hoje output');
  let minutos = 60;
  const marcadas = () => {
    for (const l of Object.keys(dores))
      main.querySelector(`.so-${l.toLowerCase()} .letra`).classList.toggle('marcada', estado.marcou.includes(l));
  };
  marcadas();
  main.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.dor) {
        const l = b.dataset.dor,
          tem = estado.marcou.includes(l);
        guarda({ marcou: tem ? estado.marcou.filter((o) => o !== l) : [...estado.marcou, l].sort() });
        b.setAttribute('aria-pressed', !tem);
        main.querySelector('.fala').textContent = fala(estado.marcou.length);
        marcadas();
      } else if (b.dataset.resposta) {
        const [l, , , porque] = alternativas.find((a) => a[0] === b.dataset.resposta),
          certa = l === 'C';
        questao.classList.add('viu');
        for (const o of questao.querySelectorAll('.alternativa')) {
          o.classList.toggle('escolhida', o === b);
          o.classList.toggle('certa', o.dataset.resposta === 'C');
        }
        motivo.textContent = certa
          ? `Boa, você escapou das três. ${porque}`
          : `${porque}. O Prepara guarda isso e te devolve uma parecida amanhã`;
        rosto.innerHTML = cabeca(
          certa ? { olhos: 'feliz', boca: 'riso' } : { olhos: 'nervoso', boca: 'onda', olhar: [-0.1, 0.9] },
        );
      } else if (b.dataset.tempo) {
        minutos = Math.max(20, Math.min(100, minutos + Number(b.dataset.tempo)));
        relogio.textContent = `${minutos} min`;
        ajusta(minutos).forEach((m, i) => {
          const s = linhas[i].querySelector('span');
          if (!s) return;
          s.style.setProperty('--m', m);
          s.firstElementChild.textContent = `${m} min${i === HOJE ? ', hoje' : ''}`;
        });
      }
    },
    { signal: sinal },
  );
}
