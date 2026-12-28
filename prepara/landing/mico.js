// Mico parado. Cada pose vira um desenho pronto, em texto SVG, sem depender da tela.
// A cabeça é a do design system (450 de largura). No corpo, a bacia fica em (0,0) e y cresce para baixo.
// Classes: t contorno, e contorno cheio, p pelo, c cara e mãos, f faixa, l língua, n sem cor dentro. As cores vêm do CSS.
const RAD = Math.PI / 180;
const n = (v) => Math.round(v * 10) / 10;
const par = (v) => v.map(n).join(' ');
const gira = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const soma = ([a, b], [c, d]) => [a + c, b + d];
const mistura = (a, b, t) => a + (b - a) * t;
const risca = (d, largura, cor = 'n') => `<path class="t ${cor}" d="${d}" stroke-width="${largura}"/>`;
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
// Tinta no rosto de quem passou.
export const PINTURAS = [
  '<path class="f" d="M196 296l44 10-3 13-44-10ZM194 320l38 9-3 12-34-8Z"/>',
  '<path class="f" d="M318 286l44-10 3 13-44 10ZM322 309l36-8 2 13-36 8Z"/>',
  '<path class="f" d="M196 296l44 10-3 13-44-10ZM318 286l44-10 3 13-44 10Z"/>',
  '<path class="p" d="M194 300l40 9-3 12-40-9ZM320 290l40-9 3 12-40 9Z"/>',
];
// olhar vai de -1 a 1 em x e y: o rosto anda um pouco e o brilho do olho corre para o lado.
function rosto({ olhos = 'aberto', boca = 'sorriso', olhar: [ox, oy] = [0, 0] }) {
  const brilho = `translate(${n((ox + 1) * 5 - 1)} ${n(oy * (oy > 0 ? 34 : 3))})`;
  const olho =
    OLHOS[olhos] ||
    risca(OLHO_E, 12, 'e') +
      risca(OLHO_D, 12, 'e') +
      `<path class="c" transform="${brilho}" d="M197 215l14-3 3 17-13 3ZM297 198l14-3 1 17-13 3Z"/>`;
  return `<g transform="translate(${n(ox * 11)} ${n(oy * 9)})">${olho}${SOBRANCELHAS[olhos] || ''}${risca('M264 290l38-5-17 17Z', 9, 'e')}${BOCAS[boca]}</g>`;
}
export const cabeca = (o = {}) => {
  const ponta = `<g transform="rotate(${o.ponta || 0} 130 146)">`;
  return (
    risca(ORELHA_D, 15, 'c') +
    risca('M414 188c-12 4-16 18-10 32', 11) +
    risca(ORELHA_E, 15, 'c') +
    risca('M58 270c0-22 14-34 30-32M84 292c12-4 18-16 14-28', 11) +
    risca(FAIXA, 15, 'f') +
    `${ponta}${risca(PONTA, 15, 'f')}</g>` +
    risca(TUFO, 15, 'p') +
    risca(CRANIO, 15, 'p') +
    pinta(TUFO, 'p') +
    pinta(ROSTO, 'c') +
    pinta(FAIXA, 'f') +
    `${ponta}${pinta(PONTA, 'f')}</g>` +
    (o.pintura || '') +
    rosto(o)
  );
};

// Só o contorno da cabeça, para o lugar que ainda está vazio.
export const contorno = `<path d="${ORELHA_E}"/><path d="${ORELHA_D}"/><path d="${TUFO}"/><path d="${CRANIO}"/>`;

// Medidas do corpo, na unidade da cabeça. O braço inteiro, do ombro à ponta do dedo,
// não passa de 1,2 vez a largura dos ombros. O teste da capa confere em todas as poses.
const MEDIDAS = { ombro: 50, grossura: 50, osso: 57, mao: 0.82, dedos: 77, perna: 66 };
export const larguraOmbros = 2 * MEDIDAS.ombro + MEDIDAS.grossura;
export const bracoInteiro = 2 * MEDIDAS.osso + MEDIDAS.mao * MEDIDAS.dedos;
const BORDA = 17;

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
const tubo = (d, largura, cor) => `<path class="${cor}" d="${d}" stroke-width="${largura}"/>`;
const dedo = (a, c) => `M20 0L${n(20 + Math.cos(a * RAD) * c)} ${n(Math.sin(a * RAD) * c)}`;
// Mãos e pés: o punho fica em (0,0) e os dedos apontam para +x. A borda vai embaixo do pelo, e a cor, por cima.
const cheia = (d, linhas) => ({
  borda: `<path class="t e" stroke-width="${BORDA}" d="${d}"/>`,
  cor: `<path class="c" d="${d}"/><path class="t n" stroke-width="7" d="${linhas}"/>`,
});
const deDedos = (d, w, r, cx, linhas) => ({
  borda: `<g class="lc"><path d="${d}" stroke-width="${w + BORDA}"/><circle cx="${cx}" r="${r + BORDA / 2}"/></g>`,
  cor: `<g class="cc"><path d="${d}" stroke-width="${w}"/><circle cx="${cx}" r="${r}"/></g><path class="t n" stroke-width="7" d="${linhas}"/>`,
});
const MAOS = {
  aberta: deDedos([dedo(-78, 34), dedo(-32, 44), dedo(2, 45), dedo(36, 40)].join(''), 26, 28, 18, 'M10 16q12 2 17-9'),
  solta: cheia(
    'M-14-20C-2-34 26-32 42-24 58-24 70-12 66-2 70 8 62 18 52 18 48 28 32 30 18 26-2 30-22 10-14-20Z',
    'M66-3Q52-4 44-8M53 18Q44 14 38 6',
  ),
  punho: cheia(
    'M-14-22C2-38 38-36 46-14 54 14 40 36 14 34-12 34-24 10-14-22Z',
    'M45-10q-18-2-24 6M47 8q-18-4-26 6M36 26q-14-6-20 2',
  ),
  joia: cheia(
    'M-14-20C-4-32 6-34 8-50 10-70 34-68 34-48 34-38 32-32 30-28 48-26 52-12 48-4 54 14 40 36 14 34-12 34-24 6-14-20Z',
    'M48-4q-18-4-26 2M47 11q-18-4-24 3M36 26q-12-6-18 1',
  ),
};
const PE = cheia(
  'M-24 18C-36-8-16-30 16-28 50-28 78-14 78 6 76 24 52 30 22 28 0 28-18 28-24 18Z',
  'M74 4q-12-8-22 2M66 22q-8-10-20-4',
);
const RABO = [
  [-20, 26],
  [-86, 58],
  [-150, 56],
  [-192, 14],
  [-188, -44],
  [-146, -72],
  [-108, -46],
  [-122, -14],
];
const emPe = {
  tronco: 0,
  cab: 0,
  maoE: [-80, 4],
  maoD: [80, 4],
  cotE: 1,
  cotD: -1,
  tipoE: 'solta',
  tipoD: 'solta',
  angE: 104,
  angD: 76,
  bracoE: 'meio',
  bracoD: 'meio',
  peE: [-58, 134],
  peD: [54, 132],
  joeE: 1,
  joeD: -1,
  angPeE: 176,
  angPeD: 4,
  rabo: 0,
  rosto: {},
  atras: '',
  frente: '',
};
// maoE e maoD são onde os punhos chegam. bracoE e bracoD dizem a camada: atras do corpo, meio, ou frente do rosto.
export function corpo(pose = {}) {
  const p = { ...emPe, ...pose },
    M = MEDIDAS,
    giro = p.tronco * RAD,
    peito = gira([0, -112], giro),
    C = (x, y) => soma(peito, gira([x, y], giro));
  const tronco = curva(
    [C(-46, -10), C(0, -26), C(46, -10), C(52, 40), [58, 4], [42, 38], [0, 46], [-42, 38], [-58, 4], C(-52, 40)],
    true,
  );
  const b = [
    C(-20, 8),
    C(4, 26),
    C(28, -2),
    C(36, 44),
    C(42, 74),
    [34, 0],
    [32, 20],
    [-22, 28],
    [-24, 0],
    [-30, -26],
    C(-28, 46),
  ].map(par);
  const barriga = `M${b[0]}L${b[1]}L${b[2]}C${b[3]} ${b[4]} ${b[5]}C${b[6]} ${b[7]} ${b[8]}C${b[9]} ${b[10]} ${b[0]}Z`;
  const poe = (m, peca, ang, vira, escala) => {
    const g = `<g transform="translate(${par(m.t)}) rotate(${n(ang ?? m.ang)}) scale(${escala} ${vira * escala})">`;
    return { borda: `${g}${peca.borda}</g>`, cor: `${g}${peca.cor}</g>` };
  };
  const braco = (lado, sinal) => {
    const o = C(sinal * (M.ombro - 6), 14),
      m = membro(o, p['mao' + lado], M.osso, p['cot' + lado]),
      mao = poe(m, MAOS[p['tipo' + lado]], p['ang' + lado], sinal, M.mao);
    return {
      camada: p['braco' + lado],
      tudo: tubo(m.d, M.grossura, 'lt') + mao.borda + tubo(m.d, M.grossura - BORDA, 'lp-osso') + mao.cor,
      ombro: tubo(`M${par(o)}L${par(C(sinal * 32, 22))}`, M.grossura - BORDA, 'lp-osso'),
    };
  };
  const perna = (lado, sinal) => {
    const m = membro([sinal * 30, 14], p['pe' + lado], M.perna, p['joe' + lado]),
      ang = p['angPe' + lado],
      pe = poe(m, PE, ang, Math.cos(ang * RAD) < 0 ? -1 : 1, 1);
    return { borda: tubo(m.d, 58, 'lt') + pe.borda, cor: tubo(m.d, 58 - BORDA, 'lp-osso') + pe.cor };
  };
  const bracos = [braco('D', 1), braco('E', -1)],
    na = (camada) => bracos.filter((x) => x.camada === camada),
    [pE, pD] = [perna('E', -1), perna('D', 1)];
  const cauda = p.rabo === null ? '' : curva(RABO.map((v) => gira(v, p.rabo * RAD)));
  return (
    p.atras +
    (cauda && tubo(cauda, 46, 'lt cauda') + tubo(cauda, 46 - BORDA, 'lp-osso')) +
    na('atras')
      .map((x) => x.tudo)
      .join('') +
    pE.borda +
    pD.borda +
    risca(tronco, BORDA, 'p') +
    pE.cor +
    pD.cor +
    pinta(tronco, 'p') +
    na('atras')
      .map((x) => x.ombro)
      .join('') +
    pinta(barriga, 'c') +
    na('meio')
      .map((x) => x.tudo + x.ombro)
      .join('') +
    p.frente +
    `<g transform="translate(${par(C(-4, -8))}) rotate(${n(p.cab + p.tronco)}) translate(-250 -360)">${cabeca(p.rosto)}</g>` +
    na('frente')
      .map((x) => x.tudo + x.ombro)
      .join('')
  );
}
// Medalha de Founder, pendurada no peito.
const medalha =
  '<path class="t n" stroke-width="26" d="M-34-106Q-10-60 0-40 12-60 34-106"/><path class="n fita" stroke-width="13" d="M-34-106Q-10-60 0-40 12-60 34-106"/>' +
  '<g transform="translate(0 0)"><path class="t f" stroke-width="13" d="M0-52L30-40 48-14 44 18 20 40-14 42-42 22-48-10-32-38Z"/><text class="e placa" y="9" text-anchor="middle">1ST</text></g>';
export const poses = {
  oi: { maoD: [140, -96], tipoD: 'aberta', angD: -52, cotD: -1, bracoD: 'frente', cab: 3, rosto: { boca: 'riso' } },
  nervoso: {
    maoE: [-34, -82],
    tipoE: 'punho',
    angE: -30,
    bracoE: 'frente',
    maoD: [36, -80],
    tipoD: 'punho',
    angD: 210,
    bracoD: 'frente',
    peE: [-40, 136],
    peD: [40, 136],
    rosto: { olhos: 'nervoso', boca: 'onda' },
  },
  pula: {
    maoE: [-138, -146],
    tipoE: 'aberta',
    angE: -128,
    bracoE: 'frente',
    maoD: [138, -146],
    tipoD: 'aberta',
    angD: -52,
    bracoD: 'frente',
    peE: [-92, 92],
    peD: [92, 66],
    angPeE: 196,
    angPeD: -24,
    cab: -3,
    rabo: 14,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  // Peito estufado e mãos para trás: quem aparece é a medalha.
  founder: {
    maoE: [-26, -26],
    bracoE: 'atras',
    maoD: [26, -26],
    bracoD: 'atras',
    cab: 3,
    frente: medalha,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  // Sentado numa beirada, com as pernas penduradas e a mão no ar.
  senta: {
    peE: [-44, 92],
    peD: [44, 88],
    angPeE: 150,
    angPeD: 30,
    maoE: [-84, 10],
    maoD: [136, -108],
    tipoD: 'aberta',
    angD: -56,
    cotD: -1,
    bracoD: 'frente',
    rabo: -26,
    cab: -3,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  // Atrás de uma tela, da cintura para cima e de olho no que está nela.
  espia: { rabo: null, rosto: { olhos: 'curioso', olhar: [-0.1, 0.95] } },
  acena: {
    maoD: [132, -170],
    tipoD: 'aberta',
    angD: -58,
    bracoD: 'frente',
    cab: 3,
    rabo: null,
    rosto: { boca: 'riso', olhar: [-0.3, 0.7] },
  },
  valeu: {
    maoD: [140, -150],
    tipoD: 'joia',
    angD: -22,
    bracoD: 'frente',
    cab: -3,
    rabo: null,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  festa: {
    maoE: [-132, -168],
    tipoE: 'aberta',
    angE: -122,
    bracoE: 'frente',
    maoD: [132, -168],
    tipoD: 'aberta',
    angD: -58,
    bracoD: 'frente',
    cab: -3,
    rabo: null,
    rosto: { olhos: 'feliz', boca: 'riso' },
  },
  // Na abertura, uma para cada situação.
  desespero: {
    maoE: [-104, -176],
    angE: -72,
    bracoE: 'frente',
    maoD: [100, -176],
    angD: -108,
    bracoD: 'frente',
    rabo: null,
    rosto: { olhos: 'nervoso', boca: 'onda', olhar: [0, -0.4] },
  },
  testa: {
    maoE: [-78, -2],
    maoD: [60, -196],
    tipoD: 'aberta',
    angD: -128,
    bracoD: 'frente',
    cab: 5,
    rabo: null,
    rosto: { olhos: 'forca', boca: 'onda' },
  },
  unha: {
    maoE: [-34, -112],
    tipoE: 'punho',
    angE: -40,
    bracoE: 'frente',
    maoD: [44, -112],
    tipoD: 'punho',
    angD: 220,
    bracoD: 'frente',
    rabo: null,
    rosto: { olhos: 'nervoso', boca: 'reta', olhar: [-1, 0.5] },
  },
  susto: {
    maoE: [-112, -168],
    tipoE: 'aberta',
    angE: -76,
    bracoE: 'frente',
    maoD: [112, -168],
    tipoD: 'aberta',
    angD: -104,
    bracoD: 'frente',
    rabo: null,
    rosto: { olhos: 'curioso', boca: 'oh', olhar: [0, -0.8] },
  },
  disfarca: {
    maoE: [-60, 0],
    tipoE: 'punho',
    angE: 30,
    maoD: [60, 0],
    tipoD: 'punho',
    angD: 150,
    cab: 6,
    rabo: null,
    rosto: { olhos: 'curioso', boca: 'oh', olhar: [1, -1] },
  },
  seila: {
    maoE: [-140, -132],
    tipoE: 'aberta',
    angE: 226,
    cotE: -1,
    bracoE: 'frente',
    maoD: [142, -138],
    tipoD: 'aberta',
    angD: -46,
    cotD: 1,
    bracoD: 'frente',
    cab: -6,
    rabo: null,
    rosto: { olhos: 'curioso', boca: 'reta', olhar: [0.8, 0.2] },
  },
  dorme: {
    maoE: [-78, -2],
    maoD: [112, -162],
    tipoD: 'punho',
    angD: -96,
    bracoD: 'frente',
    cab: 11,
    rabo: null,
    rosto: { olhos: 'dorme', boca: 'oh' },
  },
  joia: {
    maoD: [126, -78],
    tipoD: 'joia',
    angD: -14,
    cotD: -1,
    bracoD: 'frente',
    rosto: { olhos: 'curioso', boca: 'sorriso', olhar: [0.7, 0.3] },
  },
};

const svg = (caixa, dentro, classe = '') =>
  `<svg class="mico ${classe}" viewBox="${caixa}" aria-hidden="true">${dentro}</svg>`;
export const micoRosto = (o, classe) => svg('-24 -60 490 450', cabeca(o), classe);
export const micoCorpo = (pose, classe, caixa = '-270 -530 540 700') => svg(caixa, corpo(poses[pose]), classe);
// Contorno branco em volta do desenho, como numa figurinha. Sem ele, o pelo some no fundo azul-marinho.
const figurinha = (desenho) =>
  `<g class="figurinha">${desenho.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${Number(v) + 31}"`)}</g>${desenho}`;
export const micoFigurinha = (pose, classe, atras = '') =>
  svg('-270 -530 540 700', atras + figurinha(corpo(poses[pose])), classe);
export const pe = (x, y, giro) => `<g transform="translate(${x} ${y}) rotate(${giro})">${PE.borda}${PE.cor}</g>`;
