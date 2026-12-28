// A oferta de Founder: a contagem de verdade até o lançamento e um palco em que cada benefício acontece.
// Entre um e outro, a boca em ziguezague fecha, a cena troca por trás dela e abre de novo.
// No celular o palco passa como os stories: toca na direita para ir, na esquerda para voltar, e segurar para.
import { corpo, micoRosto, poses, selo } from './mico.js';
import { balanca, beira, folhas } from './cenario.js';
import { animaNaTela, aoVer, calmo, cena, palavras, rola } from './movimento.js';
import { vivo } from './vivo.js';
import { LUGARES } from './lista.js';
import { restam } from './dados.js';

const MATA = [
  ['larga', 6, 356, -80, 0.44, 'ceu'],
  ['costela', 52, 372, -14, 0.5, 'sol'],
  ['larga', 336, 350, -112, 0.5, 'branco'],
  ['costela', 300, 372, 22, 0.52, 'brasa'],
];
const TEMAS = ['ciano', 'brasa', 'rosa', 'sol', 'raio', 'mata', 'mare'];
const temas = TEMAS.map((t, i) => `<i class="tema ${t}" style="--i:${i}"></i>`).join('');
const linha = (nome, horas, classe = '') =>
  `<li class="${classe}">${classe ? temas : ''}<span class="foto">${classe ? temas : ''}${micoRosto(classe ? { olhos: 'feliz', boca: 'riso' } : {})}</span><b>${nome}</b><time>${horas}</time></li>`;
const ondeUsa = ['na carteira', 'no perfil', 'no Ranking'];

// Cada benefício: o que ele diz na lista, o que aparece no palco, onde o Mico fica (esquerda e largura, em 35 avos do palco)
// e o que ele faz, em milissegundos depois que a boca abre.
export const CENAS = [
  {
    diz: 'Entra antes e ganha novidades só de Founder',
    palco: `<svg class="ce-mata" viewBox="0 0 350 344" preserveAspectRatio="xMidYMax slice">${folhas(MATA)}</svg><p>Você já tá dentro</p>`,
    mico: [12.5, 19],
    atos: [
      [0, 'festa'],
      [250, '!pula'],
      [1150, '!pula'],
    ],
  },
  {
    diz: 'Paga menos, com desconto de fundador',
    palco:
      '<p>Founder paga menos</p><svg class="ce-preco" viewBox="0 0 350 80" preserveAspectRatio="xMinYMid slice"><path d="M12 5L700 5V75L4 75 18 64 3 53 19 41 5 30 20 18Z"/></svg><b class="ce-rotulo">Preço</b><span class="ce-farelo"><i></i><i></i><i></i><i></i><i></i></span>',
    mico: [-1.8, 15],
    anda: 3.5,
    atos: [
      [0, 'espera'],
      [450, 'morde'],
      [700, 'mastiga'],
      [1150, 'morde'],
      [1400, 'mastiga'],
      [1850, 'morde'],
      [2100, 'mastiga'],
      [2150, '~1'],
    ],
  },
  {
    diz: 'Fala direto com quem faz o Prepara',
    palco: `<p class="ce-topo">${micoRosto()}<b>Equipe Prepara</b></p><p class="msg minha">Tive uma ideia pro app</p><div class="te-resposta"><p class="pensa"><i></i><i></i><i></i></p><p class="msg">Conta aqui, é a gente que faz</p></div><p class="msg minha">Ué, responderam</p>`,
    mico: [0, 13],
    atos: [
      [0, 'atento'],
      [1700, '~0.9'],
      [1750, '!concorda'],
      [2900, 'valeu'],
      [2950, '!pula'],
    ],
  },
  {
    diz: 'Usa o selo 1ST na carteira, no perfil e no Ranking',
    palco: `<div class="ce-carteira"><span class="foto">${micoRosto({ olhos: 'feliz', boca: 'riso' })}</span><b>Você</b><small>Founder do Prepara</small><i class="ce-vaga"></i>${selo('ce-selo')}</div><ul class="ce-usa">${ondeUsa.map((t, i) => `<li style="--i:${i}">${selo()}${t}</li>`).join('')}</ul>`,
    mico: [20.5, 13.5],
    atos: [
      [0, 'espera'],
      [620, 'campeao'],
      [640, '!pula'],
    ],
  },
  {
    diz: '7 temas pro Ranking e pra foto, 3 com movimento',
    palco: `<ol class="ce-ranking">${linha('Bia', '14h20')}${linha('Você', '14h25', 'eu')}${linha('Léo', '11h05')}</ol><p class="ce-quantos">${TEMAS.map((t, i) => `<i style="--i:${i}"></i>`).join('')}</p>`,
    mico: [24, 10.5],
    atos: [
      [0, 'espera'],
      [560, 'campeao'],
      [600, '!pula'],
      [2900, 'valeu'],
    ],
  },
  {
    diz: '6 animações pro nome e ícone exclusivo nos apps',
    palco: `<p class="ce-nome" aria-hidden="true">${[...'Você'].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</p><div class="ce-telinha"><i></i><i></i><i></i><i></i><i></i><i></i><span class="ce-icone"><b class="frente">${micoRosto()}</b><b class="verso">${micoRosto({ olhos: 'feliz', boca: 'riso' })}${selo()}</b></span></div>`,
    mico: [1, 12],
    atos: [
      [0, 'atento'],
      [1100, 'susto'],
      [1900, 'valeu'],
      [1950, '!pula'],
    ],
  },
];
const DURA = 4600;

export const htmlFounder = () => `<section class="founder" id="founder">${beira('sol', 14)}<div class="miolo fo-grade">
  <div class="fo-texto"><h2>${palavras(`Os ${LUGARES} primeiros viram Founder`)}</h2><p>Só até o lançamento, dia 15/01</p>
    <div class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${['dias', 'horas', 'min', 'seg'].map((n, i) => `<span style="--i:${i}"><b>00</b><small>${n}</small></span>`).join('')}</div></div>
  <div class="fo-palco" aria-hidden="true"><div class="fo-cenas">${CENAS.map(({ palco }, i) => `<div class="ce c${i}${i === 3 ? ' on' : ''}">${palco}</div>`).join('')}</div>
    <svg class="mico fo-mico" viewBox="-270 -530 540 700">${corpo(poses.campeao)}</svg>
    <div class="fo-boca"><i><b>Abre 15/01</b></i><i></i></div></div>
  <ul class="fo-ganhos" aria-label="O que o Founder ganha">${CENAS.map(({ diz }, i) => `<li style="--i:${i}"><button type="button" data-cena="${i}"${i === 3 ? ' aria-current="true"' : ''}><i><u></u></i><span>${diz}</span></button></li>`).join('')}</ul></div></section>`;

export function ligaFounder(main, sinal) {
  const secao = main.querySelector('.founder'),
    numeros = [...secao.querySelectorAll('.fo-relogio b')];
  if (!numeros.length) return;
  // A contagem é até a data do lançamento, de verdade, e a oferta some quando ela chega.
  const conta = () => {
    const r = restam();
    [r.d, r.h, r.m, r.s].forEach((v, i) => {
      const s = String(v).padStart(2, '0');
      if (numeros[i].textContent !== s) rola(numeros[i], s);
    });
  };
  conta();
  const relogio = setInterval(conta, 1000);
  sinal.addEventListener('abort', () => clearInterval(relogio));

  const palco = secao.querySelector('.fo-palco'),
    boca = secao.querySelector('.fo-boca'),
    cenas = [...secao.querySelectorAll('.ce')],
    botoes = [...secao.querySelectorAll('[data-cena]')],
    desenho = secao.querySelector('.fo-mico'),
    mico = vivo(desenho, 'campeao', { sinal, inteiro: true });
  let vez = 3,
    marcados = [],
    andou = 0,
    correu = 0,
    parado = false,
    comecou = false,
    naTela = false;
  const poe = (i, passo = 0) => {
    const { mico: onde, anda = 0 } = CENAS[i];
    desenho.style.setProperty('--x', onde[0] + passo * anda);
    desenho.style.setProperty('--w', onde[1]);
  };
  const daqui = (ms, faz) => marcados.push(setTimeout(faz, ms));
  const escolhe = (i) => {
    vez = i;
    botoes.forEach((b, j) => {
      if (j === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      b.style.setProperty('--p', Number(j < i));
    });
  };
  const troca = (i) => {
    cenas.forEach((c, j) => c.classList.toggle('on', j === i));
    andou = 0;
    poe(i);
  };
  // A boca abre, e a cena começa. A primeira fica fechada um pouco mais, para dar tempo de ler a data.
  const atua = (i) => {
    boca.classList.remove('fecha');
    palco.classList.remove('espera');
    for (const [ms, ato] of CENAS[i].atos)
      daqui(ms, () => {
        if (ato[0] === '!') mico.gesto(ato.slice(1));
        else if (ato[0] === '~') mico.fala(Number(ato.slice(1)));
        else mico.pose(ato);
        if (ato === 'morde') poe(i, ++andou);
      });
  };
  const mostra = (n) => {
    const i = (n + CENAS.length) % CENAS.length;
    escolhe(i);
    comecou = true;
    correu = 0;
    if (calmo()) {
      troca(i);
      mico.pose(CENAS[i].atos.findLast(([, a]) => !/^[!~]/.test(a))[1]);
      return;
    }
    marcados.forEach(clearTimeout);
    marcados = [];
    boca.classList.add('fecha');
    boca.classList.toggle('data', i === 0);
    daqui(260, () => {
      palco.classList.add('espera');
      troca(i);
      mico.pose(CENAS[i].atos[0][1]);
      daqui(i ? 90 : 1300, () => atua(i));
    });
  };
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-cena]');
      if (b) mostra(Number(b.dataset.cena));
    },
    { signal: sinal },
  );
  // O toque no palco: para o lado, na direita ou na esquerda.
  let toque = null;
  const solta = () => {
    toque = null;
    parado = false;
  };
  const NO_PALCO = {
    pointerdown(e) {
      toque = e;
      parado = true;
    },
    pointerup(e) {
      if (!toque) return;
      const r = palco.getBoundingClientRect(),
        arrastou = e.clientX - toque.clientX,
        segurou = e.timeStamp - toque.timeStamp > 450;
      solta();
      if (Math.abs(arrastou) > 36) mostra(vez - Math.sign(arrastou));
      else if (!segurou) mostra(vez + ((e.clientX - r.left) / r.width < 0.3 ? -1 : 1));
    },
    pointercancel: solta,
    pointerleave: solta,
  };
  for (const [tipo, faz] of Object.entries(NO_PALCO)) palco.addEventListener(tipo, faz, { signal: sinal });
  poe(vez);
  escolhe(vez);
  if (calmo()) return;

  balanca(secao.querySelector('.ce-mata'), MATA, sinal, false);
  cena(secao.querySelector('.fo-texto'), sinal);
  cena(secao.querySelector('.fo-ganhos'), sinal);
  // Passa sozinho de um benefício ao outro enquanto está na tela.
  aoVer(
    palco,
    (ve) => {
      naTela = ve;
      if (ve && !comecou) mostra(0);
    },
    sinal,
    '-25% 0px',
  );
  animaNaTela(
    palco,
    (dt) => {
      if (!comecou || !naTela || parado || document.hidden) return;
      correu += dt * 1000;
      botoes[vez].style.setProperty('--p', Math.min(1, correu / DURA).toFixed(3));
      if (correu >= DURA) mostra(vez + 1);
    },
    sinal,
  );
  sinal.addEventListener('abort', () => marcados.forEach(clearTimeout));
}
