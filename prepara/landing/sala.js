// A comunidade: uma sala de estudo com o cronômetro de cada um correndo e todo mundo vivo.
// O da pessoa conta de verdade, desde que ela abriu a página. Os outros mostram como a sala vai ser.
import { cabeca, micoRosto, rosto } from './mico.js';
import { beira } from './cenario.js';
import { botao, ENTRAR } from './formulario.js';
import { aoVer, calmo, cena, palavras, rola } from './movimento.js';
import { olhem, vivo } from './vivo.js';
import { LUGARES } from './lista.js';
import { aberto, estado, esc } from './dados.js';

const CARAS = {
  foco: { boca: 'reta', olhar: [-0.3, 0.6] },
  calma: { boca: 'sorriso' },
  riso: { olhos: 'feliz', boca: 'riso' },
  forca: { olhos: 'forca', boca: 'onda' },
  nervo: { olhos: 'nervoso', boca: 'onda' },
  dorme: { olhos: 'dorme', boca: 'oh' },
  susto: { olhos: 'curioso', boca: 'oh' },
};
// As que têm olho para piscar. Cada uma tem uma irmã de olho fechado, com o mesmo nome e um traço.
const PISCAM = ['foco', 'calma', 'nervo', 'susto'];
// Os segundos no cronômetro, a cara e a cor de cada lugar. Aparecem cinco no celular, oito no tablet e doze no computador.
// As cores estão numa ordem em que vizinhos não se repetem em nenhum dos três.
const COLEGAS = [
  [4981, 'foco', 'sol'],
  [742, 'forca', 'ceu'],
  [1867, 'calma', 'brasa'],
  [6310, 'nervo', 'ceu'],
  [3125, 'riso', 'ciano'],
  [9127, 'foco', 'sol'],
  [2284, 'calma', 'ciano'],
  [5406, 'riso', 'brasa'],
  [1339, 'foco', 'ceu'],
  [7052, 'calma', 'sol'],
  [958, 'nervo', 'brasa'],
  [4170, 'riso', 'ciano'],
];
const DORMINHOCOS = [1, 6];
const SONO = '5 minutinhos',
  ACORDA = 'Acordar quem disse ',
  EI = ['Ei, acorda', 'Já deu os 5', 'Bora voltar'];
export const relogio = (s) =>
  [s / 3600, (s / 60) % 60, s % 60].map((v, i) => String(Math.floor(v)).padStart(i ? 2 : 1, '0')).join(':');

const simbolos = () =>
  [
    ['sala-cabeca', cabeca({ rosto: false })],
    ...Object.entries(CARAS).map(([nome, o]) => [`cara-${nome}`, rosto(o)]),
    ...PISCAM.map((nome) => [`cara-${nome}-`, rosto({ ...CARAS[nome], pisca: 1 })]),
  ]
    .map(([id, desenho]) => `<symbol id="${id}" overflow="visible">${desenho}</symbol>`)
    .join('');
const cara = (nome) =>
  `<svg class="mico" viewBox="-24 -60 490 450" aria-hidden="true"><use href="#sala-cabeca"/><use class="sa-cara" href="#cara-${nome}"/></svg>`;
// O sono sobe em ziguezague.
const ZZ =
  '<svg class="sa-sono" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 22h14L4 38h14"/><path d="M28 12h12L28 26h12"/><path d="M46 2h10L46 13h10"/></svg>';
const lugar = ([segundos, jeito, cor], i) => {
  const dorme = DORMINHOCOS.includes(i);
  return `<li class="lugar em-${cor}${dorme ? ' dorme' : ''}"><button type="button"${dorme ? '' : ' tabindex="-1"'}>${cara(dorme ? 'dorme' : jeito)}<span class="so-leitor">${dorme ? ACORDA : ''}</span><b>${dorme ? SONO : relogio(segundos)}</b></button>${ZZ}</li>`;
};
export const htmlSala =
  () => `<section class="sala" id="comunidade">${beira('mar', 8)}<svg width="0" height="0" class="so-simbolos" aria-hidden="true">${simbolos()}</svg>
  <div class="miolo sa-grade">
  <div class="sa-texto"><h2>${palavras('Aqui ninguém estuda sozinho')}</h2><p>Tem sala, grupo e ranking da semana, dá até vergonha de pegar o celular</p></div>
  <div class="sa-turma"><ul aria-label="Exemplo de uma sala de estudo"><li class="sa-eu">${micoRosto({ boca: 'sorriso', olhar: [0, -0.4] })}<b></b><time>0:00:00</time><i class="sa-ei" aria-hidden="true"></i></li>${COLEGAS.map(lugar).join('')}</ul>
  <p class="sa-nota">Só o seu cronômetro é de verdade</p></div>
  <div class="sa-fim"><p class="sa-prova"><b>200 aprovados<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 10L30 4 52 11 88 3 112 11 146 4 170 10 198 3"/></svg></b> já são da nossa comunidade</p>${botao(ENTRAR, 'claro', 'type="button" data-entrar')}</div></div></section>`;

// Faz os cronômetros andarem. Quem dormiu fica parado até alguém tocar nele ou chamar, e um tempo depois outro cochila.
// Devolve a função que arruma o lugar de quem entrou na lista.
export function ligaSala(main, sinal) {
  const sala = main.querySelector('.sala'),
    turma = sala.querySelector('.sa-turma'),
    eu = sala.querySelector('.sa-eu'),
    lugares = [...sala.querySelectorAll('.lugar')],
    caras = lugares.map((l) => l.querySelector('.sa-cara')),
    textos = lugares.map((l) => l.querySelector('b')),
    jeitos = COLEGAS.map((c, i) => (DORMINHOCOS.includes(i) ? 'dorme' : c[1])),
    tempo = COLEGAS.map((c) => c[0]),
    voltas = [],
    ei = eu.querySelector('.sa-ei'),
    meu = eu.querySelector('time'),
    mico = vivo(eu.querySelector('.mico'), { rosto: { boca: 'sorriso', olhar: [0, -0.4] } }, { sinal, so: 'cabeca' });
  let naTela = false,
    antes = performance.now(),
    proximo = 0,
    chamado = 0,
    chamou = 0;
  const veste = (i, fecha = '') => caras[i].setAttribute('href', `#cara-${jeitos[i]}${fecha}`);
  // Com um texto, o lugar para de contar enquanto ele aparece.
  const muda = (i, texto, jeito, dorme) => {
    const l = lugares[i];
    clearTimeout(voltas[i]);
    voltas[i] = 0;
    l.classList.toggle('dorme', dorme);
    l.firstChild.tabIndex = dorme ? 0 : -1;
    l.querySelector('span').textContent = dorme ? ACORDA : '';
    textos[i].textContent = texto || relogio(tempo[i]);
    jeitos[i] = jeito;
    veste(i);
    caras[i].style.transform = '';
  };
  const responde = (i, texto, jeito) => {
    muda(i, texto, jeito, false);
    if (!calmo())
      lugares[i]
        .querySelector('.mico')
        .animate(
          [{}, { transform: 'translateY(6%) scale(1.1,.86)' }, { transform: 'translateY(-26%) scale(.94,1.08)' }, {}],
          { duration: 620, easing: 'ease-in-out' },
        );
    voltas[i] = setTimeout(() => muda(i, '', COLEGAS[i][1], false), 1700);
  };
  const cochila = () => {
    // só cochila quem aparece na tela e está acordado
    for (let n = 0; n < COLEGAS.length; n++) {
      proximo = (proximo + 5) % COLEGAS.length;
      const l = lugares[proximo];
      if (l.offsetWidth && !l.classList.contains('dorme')) return muda(proximo, SONO, 'dorme', true);
    }
  };
  const acorda = (i) => {
    responde(i, 'Acordei', 'susto');
    mico.gesto('concorda');
    clearTimeout(chamado);
    chamado = setTimeout(() => {
      cochila();
      chamado = setTimeout(chama, 5200);
    }, 4800);
  };
  // Se ninguém tocar em quem dormiu, o Mico do meio olha para ele e chama.
  const chama = () => {
    const i = lugares.findIndex((l) => l.offsetWidth && l.classList.contains('dorme'));
    if (i < 0 || calmo()) return;
    if (!naTela || document.hidden) return void (chamado = setTimeout(chama, 1500));
    const r = lugares[i].getBoundingClientRect();
    olhem(r.left + r.width / 2, r.top + r.height / 2, 2200);
    chamado = setTimeout(() => {
      ei.textContent = EI[chamou++ % EI.length];
      ei.animate(
        [
          { opacity: 0, transform: 'scale(.4) rotate(9deg)' },
          { opacity: 1, transform: 'none', offset: 0.18 },
          { opacity: 1, transform: 'none', offset: 0.86 },
          { opacity: 0, transform: 'scale(.8)' },
        ],
        { duration: 1500, easing: 'cubic-bezier(.2,.9,.3,1)' },
      );
      mico.fala(0.7);
      chamado = setTimeout(() => acorda(i), 780);
    }, 420);
  };
  const passa = () => {
    const agora = performance.now(),
      d = (agora - antes) / 1000;
    antes = agora;
    lugares.forEach((l, i) => {
      if (!l.classList.contains('dorme')) tempo[i] += d;
    });
    if (!naTela) return;
    rola(meu, relogio(agora / 1000));
    lugares.forEach((l, i) => {
      if (!voltas[i] && !l.classList.contains('dorme')) textos[i].textContent = relogio(tempo[i]);
    });
  };
  sala.addEventListener(
    'click',
    (e) => {
      const l = e.target.closest('.lugar'),
        i = lugares.indexOf(l);
      if (i < 0) return;
      if (!l.classList.contains('dorme')) return responde(i, 'Tô estudando', 'nervo');
      acorda(i);
    },
    { signal: sinal },
  );
  aoVer(
    sala,
    (ve) => {
      naTela = ve;
      passa();
    },
    sinal,
  );
  const bate = setInterval(passa, 1000);
  let vida = 0;
  sinal.addEventListener('abort', () => {
    clearInterval(bate);
    clearInterval(vida);
    clearTimeout(chamado);
    voltas.forEach(clearTimeout);
  });

  if (!calmo()) {
    // a turma senta do seu lugar para fora, em onda
    const meio = [eu.offsetLeft + eu.offsetWidth / 2, eu.offsetTop + eu.offsetHeight / 2];
    for (const l of [eu, ...lugares])
      l.style.setProperty(
        '--d',
        (
          Math.hypot(l.offsetLeft + l.offsetWidth / 2 - meio[0], (l.offsetTop + l.offsetHeight / 2 - meio[1]) * 1.4) /
          eu.offsetHeight
        ).toFixed(2),
      );
    cena(sala.querySelector('.sa-texto'), sinal);
    cena(turma, sinal, () => (chamado = setTimeout(chama, 3600)));
    cena(sala.querySelector('.sa-fim'), sinal);
    // de vez em quando alguém pisca ou dá uma olhada para o lado
    const olhaPara = (i, x, y) => (caras[i].style.transform = `translate(${x * 26}px, ${y * 20}px)`),
      acordados = () => lugares.map((l, i) => i).filter((i) => jeitos[i] !== 'dorme' && lugares[i].offsetWidth);
    let seguindo = 0;
    vida = setInterval(() => {
      if (!naTela || document.hidden) return;
      const todos = acordados(),
        i = todos[Math.floor(Math.random() * todos.length)];
      if (i === undefined) return;
      if (PISCAM.includes(jeitos[i]) && Math.random() < 0.6) {
        veste(i, '-');
        setTimeout(() => veste(i), 120);
      } else if (performance.now() > seguindo) {
        olhaPara(i, Math.random() * 2 - 1, Math.random() - 0.5);
        setTimeout(() => olhaPara(i, 0, 0), 900);
      }
    }, 260);
    // com o mouse ou o dedo na sala, a turma toda olha para ele
    let pediu = false;
    turma.addEventListener(
      'pointermove',
      ({ clientX, clientY }) => {
        seguindo = performance.now() + 1200;
        if (pediu) return;
        pediu = true;
        requestAnimationFrame(() => {
          pediu = false;
          for (const i of acordados()) {
            const r = lugares[i].getBoundingClientRect(),
              [x, y] = [clientX - r.left - r.width / 2, clientY - r.top - r.height / 2],
              d = Math.hypot(x, y) || 1,
              f = Math.min(1, d / 60);
            olhaPara(i, (x / d) * f, (y / d) * f);
          }
        });
      },
      { passive: true, signal: sinal },
    );
    turma.addEventListener('pointerleave', () => acordados().forEach((i) => olhaPara(i, 0, 0)), { signal: sinal });
  }

  const senta = () => {
    eu.classList.toggle('entrou', Boolean(estado.email));
    const primeiro = estado.email && aberto() && !(estado.lugar > LUGARES);
    eu.querySelector('b').innerHTML =
      `${esc((estado.nome || 'Você').split(' ')[0].slice(0, 12))}, nesta página${primeiro ? ' <em>1ST</em>' : ''}`;
    if (estado.email) mico.pose({ rosto: { olhos: 'feliz', boca: 'riso' } });
  };
  senta();
  return senta;
}
