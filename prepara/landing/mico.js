// O desenho do Mico. Cada pose são números, e corpo() transforma os números em texto SVG, sem depender da tela.
// Por isso quem anima (vivo.js) só precisa ir de um número ao outro.
// A cabeça é a do design system (450 de largura). No corpo, a bacia fica em (0,0) e y cresce para baixo.
// Classes: t contorno, e contorno cheio, p pelo, c cara e mãos, f faixa, l língua, a azul claro, n sem cor dentro.
// As cores vêm do CSS.
const RAD = Math.PI / 180;
const n = (v) => Math.round(v * 10) / 10;
const par = (v) => v.map(n).join(' ');
const gira = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const soma = ([a, b], [c, d]) => [a + c, b + d];
const mistura = (a, b, t) => a + (b - a) * t;
// A grossura do contorno. A do design system é 1. Aqui ele é mais fino, e quem aparece bem pequeno usa grosso().
let TRACO = 0.72;
export function grosso(desenha, quanto = 1) {
  const antes = TRACO;
  TRACO = quanto;
  try {
    return desenha();
  } finally {
    TRACO = antes;
  }
}
const risca = (d, largura, cor = 'n') => `<path class="t ${cor}" d="${d}" stroke-width="${n(largura * TRACO)}"/>`;
const pinta = (d, cor) => `<path class="${cor}" d="${d}"/>`;

const FAIXA = 'M92 134L200 88 234 104 276 60Q340 52 376 124 344 100 288 98L248 144 206 130Q160 146 128 174L96 176Z';
const PONTA = 'M-6 214Q18 168 74 140L132 116 138 166 128 174Q60 176-6 214Z';
const TUFO = 'M160 4 180-8Q196 8 208 26L268-38 290-22Q264 24 226 62L196 62Q172 36 160 4Z';
const CRANIO =
  'M112 262C84 214 74 170 96 124 116 84 156 56 210 50 296 40 354 84 370 142 382 184 392 232 398 282L366 344 246 374 172 362 128 330Z';
const ROSTO = 'M126 250 192 158 250 188 305 140 352 172 370 214 356 268 384 292 356 334 246 358 190 346 184 310Z';
const OLHO_E = 'M194 210l28-6 10 80-6 2Z',
  OLHO_D = 'M293 193l28-6-3 80-8 2Z';
const ORELHA_E = 'M116 214C82 180 28 204 28 262c0 50 44 74 94 52Z',
  ORELHA_D = 'M370 168c36-28 74 2 72 46-2 36-26 56-52 50Z';

const OLHOS = {
  feliz: risca('M186 258q22-46 50-6M290 240q20-44 44-8', 15),
  forca: risca('M192 216L232 240 194 262M330 196L292 224 332 242', 15),
  dorme: risca('M190 246q22 18 46 4M288 232q22 14 44-2', 14),
};
const SOBRANCELHAS = {
  nervoso: risca('M186 192Q206 188 218 174M290 162Q306 174 330 168', 12),
  curioso: risca('M184 178Q202 164 222 172M288 156Q308 142 328 152', 12),
};
const BOCAS = {
  sorriso: risca('M262 322q24 14 46-6', 11),
  reta: risca('M268 326l30-8', 11),
  onda: risca('M250 326q10-12 20 0t20-2 22-4', 11),
  riso:
    risca('M250 314Q286 322 320 302 322 352 290 358 258 356 250 314Z', 8, 'e') +
    pinta('M264 338Q286 322 310 332 304 350 288 351 270 350 264 338Z', 'l'),
  oh: risca('M272 322q16-10 26 2 6 20-10 24-20 2-16-26Z', 8, 'e'),
};
// olhar vai de -1 a 1 em x e y: o rosto anda para esse lado, as orelhas para o outro, e o brilho do olho corre.
// pisca vai de 0, olho aberto, a 1, fechado.
export const MEIO_DO_OLHO = [246, 229];
export function rosto({ olhos = 'aberto', boca = 'sorriso', olhar: [ox, oy] = [0, 0], pisca = 0 }) {
  const brilho = `translate(${n((ox + 1) * 5 - 1)} ${n(oy * (oy > 0 ? 34 : 3))})`,
    abre = 1 - 0.94 * pisca;
  const olho =
    OLHOS[olhos] ||
    [
      [OLHO_E, 'M197 215l14-3 3 17-13 3Z'],
      [OLHO_D, 'M297 198l14-3 1 17-13 3Z'],
    ]
      .map(
        ([forma, luz], i) =>
          `<g class="olho" transform="matrix(1 0 0 ${abre.toFixed(3)} 0 ${n(MEIO_DO_OLHO[i] * (1 - abre))})">${risca(forma, 12, 'e')}<path class="c" transform="${brilho}" d="${luz}"/></g>`,
      )
      .join('');
  return `<g transform="translate(${n(ox * 13)} ${n(oy * 10)})">${olho}${SOBRANCELHAS[olhos] || ''}${risca('M264 290l38-5-17 17Z', 9, 'e')}${BOCAS[boca]}</g>`;
}
// ponta, orelha e tufo são giros: o que balança quando a cabeça mexe. Com rosto: false vem só a cabeça, sem a cara.
export const cabeca = (o = {}) => {
  const [ox, oy] = o.olhar || [0, 0],
    preso = (giro, x, y, dentro) => `<g transform="rotate(${n(giro || 0)} ${x} ${y})">${dentro}</g>`,
    ponta = (dentro) => preso(o.ponta, 130, 146, dentro),
    tufo = (dentro) => preso(o.tufo, 182, 60, dentro);
  return (
    `<g transform="translate(${n(ox * -5)} ${n(oy * -4)})">` +
    preso(-o.orelha, 372, 214, risca(ORELHA_D, 15, 'c') + risca('M414 188c-12 4-16 18-10 32', 11)) +
    preso(
      o.orelha,
      114,
      256,
      risca(ORELHA_E, 15, 'c') + risca('M58 270c0-22 14-34 30-32M84 292c12-4 18-16 14-28', 11),
    ) +
    '</g>' +
    risca(FAIXA, 15, 'f') +
    ponta(risca(PONTA, 15, 'f')) +
    tufo(risca(TUFO, 15, 'p')) +
    risca(CRANIO, 15, 'p') +
    tufo(pinta(TUFO, 'p')) +
    pinta(ROSTO, 'c') +
    pinta(FAIXA, 'f') +
    ponta(pinta(PONTA, 'f')) +
    (o.rosto === false ? '' : rosto(o))
  );
};

// Medidas do corpo, na unidade da cabeça. O braço inteiro, do ombro à ponta do dedo,
// não passa de 1,2 vez a largura dos ombros. O teste da capa confere em todas as poses.
const MEDIDAS = { ombro: 50, grossura: 50, osso: 57, mao: 0.82, dedos: 77, perna: 66 };
export const larguraOmbros = 2 * MEDIDAS.ombro + MEDIDAS.grossura;
export const bracoInteiro = 2 * MEDIDAS.osso + MEDIDAS.mao * MEDIDAS.dedos;
const BORDA = 17;
const borda = () => BORDA * TRACO;

// Curva suave por uma lista de pontos, aberta ou fechada.
function curva(p, fecha) {
  const N = p.length,
    g = (i) => (fecha ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
  let d = `M${par(p[0])}`;
  for (let i = 0; i < (fecha ? N : N - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${par([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${par([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${par(c)}`;
  }
  return d + (fecha ? 'Z' : '');
}
// Membro de dois ossos iguais. Se o alvo estiver longe demais, ele estica até o limite e para.
function membro(o, alvo, osso, lado) {
  let [dx, dy] = [alvo[0] - o[0], alvo[1] - o[1]];
  const d = Math.hypot(dx, dy) || 1,
    max = 2 * osso * 0.998,
    k = Math.min(1, max / d);
  const t = [o[0] + dx * k, o[1] + dy * k],
    dobra = Math.acos(Math.min(1, (d * k) / (2 * osso))) * lado,
    a = Math.atan2(dy, dx) + dobra,
    j = [o[0] + Math.cos(a) * osso, o[1] + Math.sin(a) * osso],
    perto = (p) => [mistura(p[0], j[0], 0.7), mistura(p[1], j[1], 0.7)];
  return {
    d: `M${par(o)}C${par(perto(o))} ${par(perto(t))} ${par(t)}`,
    t,
    ang: Math.atan2(t[1] - j[1], t[0] - j[0]) / RAD,
  };
}
const tubo = (d, largura, cor) => `<path class="${cor}" d="${d}" stroke-width="${n(largura)}"/>`;
// Mãos e pés: o punho fica em (0,0) e os dedos apontam para +x. Cada parte é um risco grosso: [x, y, ângulo, comprimento, grossura].
// Toda mão tem três dedos e o polegar, e todo pé tem quatro dedos. O teste da capa confere.
const riscos = (partes, classe, mais = 0) =>
  partes
    .map(
      ([x, y, a, c, w]) =>
        `<path class="${classe}" d="M${x} ${y}l${n(Math.cos(a * RAD) * c)} ${n(Math.sin(a * RAD) * c)}" stroke-width="${n(w + mais)}"/>`,
    )
    .join('');
// A borda vai embaixo do pelo, e a cor, por cima. frente é o dedo que passa na frente da mão fechada.
const monta = ({ palma, dedos, frente = [], linhas = '', leva = '' }) => ({
  borda: riscos([palma, ...dedos], 'lt', borda()),
  cor: riscos([palma, ...dedos], 'lm') + (linhas && risca(linhas, 7)) + (leva ? leva() : '') + riscos(frente, 'lt', 14 * TRACO) + riscos(frente, 'lm'),
});
// O lápis: a ponta fica em (0,0) e a borracha, no fim. x, y e giro são na medida da mão.
export const lapis = (x, y, giro, c = 128) =>
  `<g transform="translate(${x} ${y}) rotate(${giro})"><path class="t e" stroke-width="${n(15 * TRACO)}" d="M0 0L30-10H${c}V10H30Z"/><path class="c" d="M2 0L30-9V9Z"/><path class="f" d="M30-9H${c - 18}V9H30Z"/><path class="e" d="M0 0L11-3.6V3.6Z"/><path class="c" d="M${c - 18}-9h7V9h-7Z"/><path class="a" d="M${c - 11}-9h11V9h-11Z"/></g>`;
// A folha vai de deitada na mesa, em perspectiva, até em pé na mão. No meio do caminho os cantos e as linhas andam juntos.
const DEITADA = [-66, -30, 66, -30, 92, 38, -92, 38],
  EM_PE = [-60, -74, 60, -74, 60, 74, -60, 74],
  LINHAS = [
    [-46, -14, 34, -14, -36, -34, 30, -34],
    [-52, 3, 46, 3, -36, -12, 38, -12],
    [-58, 20, 18, 20, -36, 10, 10, 10],
    [-58, 20, 18, 20, -36, 40, 34, 40],
  ];
export const folha = ([x, y, giro, emPe]) => {
  const meio = (a, b) => a.map((v, i) => n(mistura(v, b[i], emPe))),
    c = meio(DEITADA, EM_PE),
    linhas = LINHAS.map((l) => meio(l.slice(0, 4), l.slice(4))).map((l) => `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`);
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(giro)})"><path class="t c" stroke-width="${n(9 * TRACO)}" d="M${c[0]} ${c[1]}L${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}Z"/><path class="escrito" d="${linhas.join('')}"/></g>`;
};
const FECHADA = [
  [14, -13, 0, 18, 25],
  [16, 4, 0, 21, 24],
  [13, 20, -4, 18, 22],
];
const NOS = 'M26-4l15-1M26 13l14-2';
export const MAOS = {
  aberta: {
    palma: [2, 2, 0, 20, 46],
    dedos: [
      [6, -8, -84, 30, 23],
      [20, -9, -36, 36, 23],
      [25, 3, 2, 39, 23],
      [19, 14, 40, 35, 23],
    ],
  },
  solta: {
    palma: [2, 2, 0, 18, 46],
    dedos: [
      [6, -10, -50, 26, 21],
      [22, -9, -4, 32, 21],
      [22, 6, 6, 36, 21],
      [16, 19, 14, 32, 20],
    ],
    linhas: 'M42-2l16 1M38 14l18 4',
  },
  punho: { palma: [0, 2, 0, 18, 50], dedos: FECHADA, frente: [[2, -20, -14, 22, 17]], linhas: NOS },
  escreve: {
    palma: [0, 0, 0, 18, 48],
    dedos: [
      [14, -13, 14, 22, 23],
      [16, 3, 8, 21, 23],
      [12, 18, 0, 17, 21],
    ],
    frente: [[4, -19, 22, 26, 17]],
    linhas: 'M27-2l14 3M25 13l13 1',
    leva: () => lapis(80, 6, -170, 150),
  },
  // a borracha do lápis vai na boca
  morde: {
    palma: [0, 0, 0, 18, 48],
    dedos: [
      [14, -13, 14, 22, 23],
      [16, 3, 8, 21, 23],
      [12, 18, 0, 17, 21],
    ],
    frente: [[4, -19, 22, 26, 17]],
    linhas: 'M27-2l14 3M25 13l13 1',
    leva: () => lapis(-60, 34, -20, 150),
  },
  segura: {
    palma: [0, 2, 0, 16, 48],
    dedos: [
      [5, 15, 54, 24, 20],
      [16, -14, -4, 22, 22],
      [18, 2, 0, 24, 22],
      [15, 17, 4, 20, 20],
    ],
    linhas: 'M30-6l14 0M30 10l13 1',
  },
  joia: { palma: [0, 2, 0, 18, 50], dedos: [[8, -14, -78, 34, 23], ...FECHADA], linhas: NOS },
};
// A sola do pé, vista de frente: calcanhar em (0,0) e dedos para cima.
const SOLA = {
  palma: [0, -16, -90, 40, 52],
  dedos: [
    [-18, -58, -100, 19, 19],
    [-5, -63, -93, 22, 19],
    [8, -62, -87, 20, 18],
    [20, -56, -78, 16, 16],
  ],
  linhas: 'M-14-28q14 9 27 0',
};
export const sola = (x, y, giro, c = 1) => {
  const { borda, cor } = monta(SOLA);
  return `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${c} ${Math.abs(c)})">${borda}${cor}</g>`;
};
// O que toda pose tem. A folha é [x, y, giro, em pé], de 0, deitada na mesa, a 1, em pé na mão.
export const base = {
  bacia: [0, 0],
  sobe: 0,
  tronco: 0,
  cab: 0,
  cabX: 0,
  cabY: 0,
  maoE: [-92, 0],
  maoD: [92, 0],
  cotE: 1,
  cotD: -1,
  tipoE: 'solta',
  tipoD: 'solta',
  angE: 24,
  angD: 156,
  bracoE: 'meio',
  bracoD: 'meio',
  folha: [0, 14, 0, 0],
  rosto: {},
  tampo: '',
  cima: '',
};
// O Mico sentado à mesa, do peito para cima. A borda de trás da mesa fica em y = -40, e o tampo cobre o que está abaixo.
// bacia leva o corpo e deixa a mesa parada, sobe enche o peito. maoE e maoD são onde os punhos chegam.
// bracoE e bracoD dizem a camada: meio, atrás da cabeça, ou frente do rosto. tampo entra na frente do corpo e atrás da folha.
export function corpo(pose = {}) {
  const p = { ...base, ...pose },
    M = MEDIDAS,
    giro = p.tronco * RAD,
    peito = gira([0, -112 - p.sobe], giro),
    C = (x, y) => soma(peito, gira([x, y], giro));
  const tronco = curva(
    [C(-46, -10), C(0, -26), C(46, -10), C(52, 40), [58, 4], [42, 38], [0, 46], [-42, 38], [-58, 4], C(-52, 40)],
    true,
  );
  const b = [
    ...[C(-20, 8), C(4, 26), C(28, -2), C(36, 44), C(42, 74), [34, 0]],
    ...[[32, 20], [-22, 28], [-24, 0], [-30, -26], C(-28, 46)],
  ].map(par);
  const barriga = `M${b[0]}L${b[1]}L${b[2]}C${b[3]} ${b[4]} ${b[5]}C${b[6]} ${b[7]} ${b[8]}C${b[9]} ${b[10]} ${b[0]}Z`;
  const braco = (lado, sinal) => {
    const m = membro(C(sinal * (M.ombro - 6), 14), p['mao' + lado], M.osso, p['cot' + lado]),
      { borda: bordaDaMao, cor } = monta(MAOS[p['tipo' + lado]]),
      poe = `<g transform="translate(${par(m.t)}) rotate(${n(p['ang' + lado])}) scale(${M.mao} ${sinal * M.mao})">`;
    return {
      camada: p['braco' + lado],
      tudo: `${tubo(m.d, M.grossura, 'lt')}${tubo(m.d, M.grossura - borda(), 'lp-osso')}${poe}${bordaDaMao}${cor}</g>`,
    };
  };
  const bracos = [braco('D', 1), braco('E', -1)],
    na = (camada) => bracos.map((x) => (x.camada === camada ? x.tudo : '')).join(''),
    anda = (dentro) => `<g transform="translate(${par(p.bacia)})">${dentro}</g>`,
    naMao = [p.tipoE, p.tipoD].some((t) => MAOS[t].leva);
  return (
    anda(risca(tronco, BORDA, 'p') + pinta(tronco, 'p') + pinta(barriga, 'c')) +
    p.tampo +
    (p.folha ? folha(p.folha) + (naMao ? '' : lapis(120, 34, -14, 118)) : '') +
    anda(
      na('meio') +
        `<g transform="translate(${par(C(p.cabX - 4, p.cabY - 8))}) rotate(${n(p.cab + p.tronco)}) translate(-250 -360)">${cabeca(p.rosto)}</g>` +
        na('frente'),
    ) +
    p.cima
  );
}
// O que ele faz na mesa de estudo. jeito é o movimento que a pose tem sozinha, em vivo.js.
export const poses = {
  escreve: {
    folha: [4, 14, -3, 0],
    maoE: [-88, 0],
    angE: 30,
    maoD: [70, -34],
    tipoD: 'escreve',
    angD: 128,
    cab: 8,
    cabX: -2,
    cabY: 10,
    rosto: { boca: 'reta', olhar: [0.2, 0.95] },
    jeito: 'escrevendo',
  },
  confere: {
    folha: [-2, -14, -2, 1],
    maoE: [-76, -26],
    tipoE: 'segura',
    angE: 4,
    maoD: [74, -30],
    tipoD: 'segura',
    angD: 176,
    cab: -4,
    cabY: -16,
    rosto: { olhos: 'nervoso', boca: 'onda', olhar: [0, 0.9] },
    jeito: 'tremendo',
  },
  duvida: {
    folha: [-10, 14, -3, 0],
    maoD: [82, -84],
    tipoD: 'morde',
    angD: 214,
    bracoD: 'frente',
    cab: 5,
    rosto: { olhos: 'curioso', boca: 'reta', olhar: [-0.7, 0.6] },
    jeito: 'batucando',
  },
  revisa: {
    folha: [-60, -16, -8, 1],
    maoE: [-120, -2],
    tipoE: 'segura',
    angE: -4,
    maoD: [40, -24],
    tipoD: 'escreve',
    angD: 168,
    cab: -7,
    cabX: 6,
    cabY: -12,
    rosto: { boca: 'sorriso', olhar: [-0.6, 0.8] },
    jeito: 'marcando',
  },
  dorme: {
    folha: [-20, 14, -3, 0],
    maoE: [-84, -2],
    tipoE: 'escreve',
    angE: 60,
    maoD: [112, -162],
    tipoD: 'punho',
    angD: -96,
    cotD: 1,
    bracoD: 'frente',
    cab: 13,
    cabX: 4,
    cabY: 18,
    rosto: { olhos: 'dorme', boca: 'oh' },
    jeito: 'cochilando',
  },
  nervoso: {
    folha: [0, 14, 2, 0],
    maoE: [-112, -160],
    angE: -76,
    cotE: -1,
    bracoE: 'frente',
    maoD: [106, -160],
    angD: -104,
    cotD: 1,
    bracoD: 'frente',
    cabY: 6,
    rosto: { olhos: 'nervoso', boca: 'onda', olhar: [0, 0.9] },
    jeito: 'tremendo',
  },
  // Enquanto a pessoa escreve o e-mail, ele levanta o lápis e olha para ela.
  espera: {
    folha: [-10, 14, -3, 0],
    maoD: [96, -58],
    tipoD: 'escreve',
    angD: 40,
    cab: 4,
    rosto: { olhos: 'curioso', boca: 'sorriso', olhar: [0, -0.6] },
  },
  // Deu certo: punhos para cima, sem largar a mesa.
  comemora: {
    maoE: [-124, -150],
    tipoE: 'punho',
    angE: -100,
    bracoE: 'frente',
    maoD: [124, -150],
    tipoD: 'punho',
    angD: -80,
    bracoD: 'frente',
    cab: -4,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  joia: {
    maoD: [122, -88],
    tipoD: 'joia',
    angD: -14,
    bracoD: 'frente',
    cab: 4,
    rosto: { olhos: 'feliz', boca: 'sorriso' },
  },
  // O plano do dia acabou: mãos atrás da cabeça e pés na mesa.
  descansa: {
    folha: null,
    maoE: [-70, -150],
    tipoE: 'punho',
    angE: -60,
    cotE: -1,
    maoD: [70, -150],
    tipoD: 'punho',
    angD: -120,
    cotD: 1,
    cab: 7,
    cabY: 4,
    cima: sola(-110, -22, -14, -1) + sola(110, -22, 14),
    rosto: { olhos: 'feliz', boca: 'sorriso' },
  },
};

export const micoRosto = (o) =>
  `<svg class="mico" viewBox="-24 -60 490 450" aria-hidden="true">${cabeca(o)}</svg>`;
