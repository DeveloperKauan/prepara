// As dores de quem estuda, uma embaixo da outra. Tocar em uma abre a tela do Prepara que resolve, e a tela se mostra sozinha.
// Uma está sempre aberta. No computador a tela fica do lado da lista.
import { corpo, poses } from './mico.js';
import { balanca, beira, folhas } from './cenario.js';
import { CERTO } from './formulario.js';
import { calmo, cena, desliza, MOLA, palavras } from './movimento.js';
import { vivo } from './vivo.js';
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
// O preço é uma barra. Depois da resposta ela quebra em quatro, e um quarto cai.
const conta =
  '<div class="te-conta" aria-hidden="true"><i></i><i></i><i></i><i><u>R$ 20</u></i><b>R$ 80</b><b>R$ 60</b></div>';
const questao = `<p class="te-enunciado">Um livro de R$ 80 está com 25% de desconto. Quanto você paga?</p>
  <div class="te-alternativas" role="group" aria-label="Alternativas">${alternativas
    .map(
      ([l, v], i) =>
        `<button type="button" class="alternativa" style="--i:${i}" data-resposta="${l}"><b><i>${l}</i></b><span>R$ ${v}</span>${l === 'C' ? CERTO : BANANA}</button>`,
    )
    .join('')}</div>${conta}`;

// A fila de revisão: quem errou mais vem antes. Cada traço é uma questão feita.
const fila = [
  ['Porcentagem', 'Errou 3 de 4', 'xxxc'],
  ['Ecologia', 'Errou 2 de 5', 'xxccc'],
  ['Velocidade média', 'Acertou tudo', 'ccc'],
];
const revisao = `<ol class="te-fila">${fila.map(([nome, como, feitas], i) => `<li style="--l:${i}"><b class="te-vez"><i>${i + 1}</i></b><span><b>${nome}</b>${como}</span><em aria-hidden="true">${[...feitas].map((f, j) => `<i class="${f}" style="--i:${j}"></i>`).join('')}</em></li>`).join('')}</ol>`;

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
  <ul class="te-dias">${semana.map(([d, m], i) => `<li${i === HOJE ? ' class="hoje"' : ''} style="--i:${i}">${m ? `<span style="--m:${m}">${m}</span>` : '<small>livre</small>'}<b>${d}</b></li>`).join('')}</ul>`;

const redacao = `<p class="te-paragrafo"><mark>A leitura precisa caber na rotina da </mark><span class="junto"><mark>escola.</mark><sup>1</sup></span> <mark>${palavras('Por isso, é importante mudar essa')} </mark><span class="junto"><mark>${palavras('situação.', 6)}</mark><sup>2</sup></span></p>
  <ol class="te-comentarios"><li><b>Sua posição está clara</b>O leitor já sabe o que você defende</li><li><b>Falta dizer quem muda e como</b>Que tal propor a biblioteca aberta no intervalo?</li></ol>`;

const EDITAL = 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396';
const tutor = `<p class="msg minha">Fiz 7 linhas na redação do Enem. Zera?</p>
  <div class="te-resposta"><p class="pensa" aria-hidden="true"><i></i><i></i><i></i></p><div class="msg"><p>${palavras('Pode zerar. Até 7 linhas à mão contam como texto insuficiente')}</p><a href="${EDITAL}" target="_blank" rel="noopener"><b>Edital do Enem 2026, item&nbsp;14.7.3</b><span>Abrir o edital</span></a></div></div>`;

// O título de cada tela, o que tem nela e o que o Mico, que já passou por todas, comenta embaixo.
const TELAS = {
  A: ['Cada erro vem com o motivo', questao, 'Responde sem medo, é pra errar mesmo'],
  B: ['O que mais te derruba vem primeiro', revisao, '15 minutos disso hoje e pronto'],
  C: ['Perdeu um dia, a&nbsp;semana se ajeita', agenda, 'Muda o tempo de hoje e vê o resto se arrumar'],
  D: ['A redação volta comentada', redacao, 'A minha voltava com 640 e boa sorte'],
  E: ['O Mico responde e mostra a fonte', tutor, 'E eu que perguntava pro teto'],
};
const pe = (texto) =>
  `<div class="te-pe"><svg class="mico" viewBox="-264 -540 484 430" aria-hidden="true">${corpo(poses.espia)}</svg><p class="fala" aria-live="polite">${texto}</p></div>`;
const dor = ([l, texto], aberta, i) => {
  const [titulo, tela, comenta] = TELAS[l],
    on = l === aberta;
  return `<div class="dor${on ? ' aberta' : ''}" data-dor="${l}" style="--i:${i}"><h3><button type="button" class="alternativa" aria-expanded="${on}" aria-disabled="${on}" aria-controls="tela-${l}"><b><i>${l}</i></b><span>${texto}</span></button></h3>
  <div class="tela" id="tela-${l}"><h4 class="te-testa">${titulo}</h4>${tela}${pe(comenta)}</div></div>`;
};
// No computador sobra fundo em volta da tela, e a mata sai de trás dela. O desenho ocupa a metade direita do bloco.
const MATA = [
  ['costela', 190, 170, -40, 0.66, 'ciano'],
  ['larga', 560, 230, -38, 0.6, 'ceu'],
  ['curta', 590, 420, 10, 0.72, 'sol'],
  ['costela', 560, 620, 128, 0.7, 'brasa'],
  ['curta', 170, 630, 118, 0.56, 'ceu'],
];
export const htmlTelas = () => {
  const aberta = estado.marcou.at(-1) || 'A';
  return `<section class="dentro" id="por-dentro">${beira('branco', 1)}<svg class="de-mata" viewBox="0 0 720 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${folhas(MATA)}</svg><div class="miolo de-grade">
  <div class="de-texto"><h2>${palavras('Qual dessas é você?')}</h2><p>Toca na sua e o Mico te mostra como sair dela</p></div>
  ${Object.entries(dores)
    .map((d, i) => dor(d, aberta, i))
    .join('')}</div></section>`;
};

export function ligaTelas(main, sinal) {
  const secao = main.querySelector('.dentro'),
    itens = [...secao.querySelectorAll('.dor')],
    dias = [...secao.querySelectorAll('.te-dias li')],
    lista = secao.querySelector('.te-dias'),
    relogio = secao.querySelector('.te-hoje output'),
    micos = new Map(itens.map((i) => [i, vivo(i.querySelector('.te-pe .mico'), 'espia', { sinal })]));
  let minutos = 60,
    mexeu = false,
    espera = 0;
  balanca(secao.querySelector('.de-mata'), MATA, sinal);

  const comenta = (dentro, pose, texto, depois = '') => {
    const item = dentro.closest('.dor'),
      fala = item.querySelector('.fala');
    micos.get(item).pose(pose);
    micos.get(item).fala(texto.length * 0.03);
    // o comentário pode ter mais linhas que o de antes, e quem está embaixo desce junto
    desliza([...itens.slice(itens.indexOf(item) + 1).map((i) => i.firstElementChild), secao.nextElementSibling], () => {
      fala.innerHTML = `${texto}${depois && `<small>${depois}</small>`}`;
    });
    if (calmo()) return;
    fala.getAnimations().forEach((a) => a.cancel());
    fala.animate([{ transform: 'scale(.5) rotate(-6deg)', opacity: 0 }, { opacity: 1, offset: 0.25 }, {}], {
      duration: 520,
      easing: MOLA,
    });
  };

  // Os minutos que saem de um dia voam até os que recebem, dez em cada ficha.
  const fichas = (antes, depois) => {
    const saem = [],
      chegam = [];
    depois.forEach((m, i) => {
      for (let q = Math.abs(m - antes[i]); q > 0; q -= 10) (m < antes[i] ? saem : chegam).push(i);
    });
    const base = lista.getBoundingClientRect(),
      topo = (i) => {
        const r = (dias[i].querySelector('span') || dias[i]).getBoundingClientRect();
        return [r.left + r.width / 2 - base.left, r.top - base.top];
      };
    chegam.forEach((para, i) => {
      const [x0, y0] = topo(saem[i % saem.length]),
        [x1, y1] = topo(para),
        ficha = lista.parentNode.insertBefore(document.createElement('i'), lista.nextSibling),
        arco = Array.from({ length: 9 }, (_, k) => {
          const u = k / 8;
          return {
            transform: `translate(${x0 + (x1 - x0) * u}px, ${y0 + (y1 - y0) * u - 70 * 4 * u * (1 - u)}px) skewX(-12deg) rotate(${u * 180}deg)`,
          };
        });
      ficha.className = 'te-ficha';
      ficha.style.top = `${lista.offsetTop}px`;
      ficha.style.left = `${lista.offsetLeft}px`;
      const voo = ficha.animate(arco, {
        duration: 520,
        delay: i * 70,
        easing: 'cubic-bezier(.4,.1,.6,1)',
        fill: 'both',
      });
      voo.onfinish = () => {
        ficha.remove();
        dias[para]
          .querySelector('span')
          ?.animate([{ transform: 'scale(1.08,.94)' }, { transform: 'none' }], { duration: 380, easing: MOLA });
      };
    });
  };
  const muda = (b) => {
    const antes = ajusta(minutos),
      eram = minutos;
    minutos = Math.max(20, Math.min(100, minutos + Number(b.dataset.tempo)));
    const novo = ajusta(minutos);
    relogio.textContent = `${minutos} min`;
    if (!calmo() && eram !== minutos) fichas(antes, novo);
    novo.forEach((m, i) => {
      const s = dias[i].querySelector('span');
      if (!s) return;
      s.style.setProperty('--m', m);
      s.textContent = m;
    });
    if (minutos < 60) comenta(b, 'espia', `Os ${60 - minutos} que faltaram foram pra sexta e sábado`);
    else if (minutos > 60) comenta(b, 'festa', `Adiantou ${minutos - 60}, e o fim de semana agradece`);
    else comenta(b, 'espia', TELAS.C[2]);
  };

  // O que cada tela faz sozinha quando abre, além das animações de telas.css.
  const MOSTRA = {
    // a fila começa pelo que é fácil, e o que derruba passa na frente
    B(tela) {
      const linhas = [...tela.querySelectorAll('.te-fila li')],
        vao = linhas[1].offsetTop - linhas[0].offsetTop - linhas[0].offsetHeight;
      let y = linhas[0].offsetTop;
      return linhas.reverse().map((l, i) => {
        const d = y - l.offsetTop;
        y += l.offsetHeight + vao;
        return l.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], {
          ...{ duration: 760, delay: 1150 + (2 - i) * 60, easing: MOLA, fill: 'backwards' },
        });
      });
    },
    // alguém tira 20 minutos de hoje, se a pessoa ainda não mexeu
    C(tela) {
      const menos = tela.querySelector('[data-tempo="-20"]');
      espera = setTimeout(() => {
        if (mexeu || !tela.closest('.aberta')) return;
        menos.animate([{}, { transform: 'scale(.82)' }, {}], { duration: 260 });
        muda(menos);
      }, 2100);
      return [];
    },
  };
  // Deixa a tela no primeiro instante. Quando ela aparece para a pessoa, começa.
  const ensaia = (item) => {
    const tela = item.querySelector('.tela'),
      l = item.dataset.dor;
    clearTimeout(espera);
    if (calmo() || (l === 'C' && mexeu)) return;
    tela.classList.remove('cena');
    void tela.offsetWidth;
    const soltos = l === 'B' ? MOSTRA.B(tela) : [];
    soltos.forEach((a) => a.pause());
    cena(tela, sinal, () => {
      soltos.forEach((a) => a.play());
      if (l === 'C') MOSTRA.C(tela);
      micos.get(item).fala(1.1);
    });
  };

  const abre = (item, b) => {
    const l = item.dataset.dor,
      antes = b.getBoundingClientRect().top,
      proximo = secao.nextElementSibling;
    desliza([...itens.map((i) => i.firstElementChild), proximo], () => {
      for (const i of itens) {
        const on = i === item,
          botao = i.querySelector('button');
        i.classList.toggle('aberta', on);
        botao.setAttribute('aria-expanded', on);
        botao.setAttribute('aria-disabled', on);
      }
      // a tela de cima fechou, então a linha tocada volta para baixo do dedo
      scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: 'instant' });
    });
    micos.get(item).pose('espia');
    ensaia(item);
    guarda({ marcou: [...estado.marcou.filter((o) => o !== l), l] });
  };
  const corrige = (b) => {
    const [l, , porque] = alternativas.find((a) => a[0] === b.dataset.resposta),
      grupo = b.parentNode,
      mico = micos.get(b.closest('.dor'));
    grupo.classList.add('viu');
    for (const o of grupo.children) {
      o.classList.toggle('escolhida', o === b);
      o.classList.toggle('certa', o.dataset.resposta === 'C');
    }
    if (l === 'C') {
      comenta(b, 'festa', porque);
      mico.gesto('pula');
    } else {
      comenta(b, 'desespero', porque, 'Amanhã volta uma parecida');
      mico.gesto('treme');
    }
  };
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.resposta) corrige(b);
      else if (b.dataset.tempo) {
        mexeu = true;
        muda(b);
      } else if (!b.closest('.aberta')) abre(b.closest('.dor'), b);
    },
    { signal: sinal },
  );
  cena(secao.querySelector('.de-grade'), sinal);
  ensaia(itens.find((i) => i.classList.contains('aberta')));
  sinal.addEventListener('abort', () => clearTimeout(espera));
}
