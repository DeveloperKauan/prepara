// O desenho do Mico: a cabeça do design system e, na frente dela, duas mãos soltas e um objeto de estudo.
// Ele não tem corpo nem braço. Cada cena diz a cara, o que está na frente e o recorte que cabe no quadro.
// Classes: t contorno, e contorno cheio, p pelo, c branco, f faixa, l língua, a azul claro, n sem cor dentro.
// As cores, a piscada e o olhar vêm do CSS. O olhar são as variáveis --ox e --oy do svg, de -1 a 1.
const n = (v) => Math.round(v * 10) / 10;
const risca = (d, largura, cor = 'n') => `<path class="t ${cor}" d="${d}" stroke-width="${largura}"/>`;
const pinta = (d, cor) => `<path class="${cor}" d="${d}"/>`;

const FAIXA = 'M92 134L200 88 234 104 276 60Q340 52 376 124 344 100 288 98L248 144 206 130Q160 146 128 174L96 176Z';
const PONTA = 'M-6 214Q18 168 74 140L132 116 138 166 128 174Q60 176-6 214Z';
const TUFO = 'M160 4 180-8Q196 8 208 26L268-38 290-22Q264 24 226 62L196 62Q172 36 160 4Z';
const CRANIO =
  'M112 262C84 214 74 170 96 124 116 84 156 56 210 50 296 40 354 84 370 142 382 184 392 232 398 282L366 344 246 374 172 362 128 330Z';
const ROSTO = 'M126 250 192 158 250 188 305 140 352 172 370 214 356 268 384 292 356 334 246 358 190 346 184 310Z';
const ORELHA_E = 'M116 214C82 180 28 204 28 262c0 50 44 74 94 52Z',
  ORELHA_D = 'M370 168c36-28 74 2 72 46-2 36-26 56-52 50Z';

// Cada olho aberto tem o brilho dentro, que corre para onde ele olha.
const olho = (forma, luz) =>
  `<g class="olho">${risca(forma, 12, 'e')}<path class="c brilho" d="${luz}"/></g>`;
const ABERTOS =
  olho('M194 210l28-6 10 80-6 2Z', 'M197 215l14-3 3 17-13 3Z') +
  olho('M293 193l28-6-3 80-8 2Z', 'M297 198l14-3 1 17-13 3Z');
const OLHOS = {
  aberto: ABERTOS,
  feliz: risca('M186 258q22-46 50-6M290 240q20-44 44-8', 15),
  nervoso: ABERTOS + risca('M186 192Q206 188 218 174M290 162Q306 174 330 168', 12),
  curioso: ABERTOS + risca('M184 178Q202 164 222 172M288 156Q308 142 328 152', 12),
};
const BOCAS = {
  sorriso: risca('M262 322q24 14 46-6', 11),
  reta: risca('M268 326l30-8', 11),
  onda: risca('M250 326q10-12 20 0t20-2 22-4', 11),
  riso:
    risca('M250 314Q286 322 320 302 322 352 290 358 258 356 250 314Z', 8, 'e') +
    pinta('M264 338Q286 322 310 332 304 350 288 351 270 350 264 338Z', 'l'),
};
export const cara = ({ olhos = 'aberto', boca = 'sorriso' } = {}) =>
  `${OLHOS[olhos]}${risca('M264 290l38-5-17 17Z', 9, 'e')}${BOCAS[boca]}`;
const cabeca = (o) =>
  `<g class="orelhas">${risca(ORELHA_D, 15, 'c')}${risca('M414 188c-12 4-16 18-10 32', 11)}${risca(ORELHA_E, 15, 'c')}${risca('M58 270c0-22 14-34 30-32M84 292c12-4 18-16 14-28', 11)}</g>` +
  risca(FAIXA, 15, 'f') +
  risca(PONTA, 15, 'f') +
  risca(TUFO, 15, 'p') +
  risca(CRANIO, 15, 'p') +
  pinta(TUFO, 'p') +
  pinta(ROSTO, 'c') +
  pinta(FAIXA, 'f') +
  pinta(PONTA, 'f') +
  `<g class="cara">${cara(o)}</g>`;

// As mãos são redondas e soltas. Os objetos nascem em volta de (0,0), e em() põe cada um no lugar, com o giro dele.
export const mao = (x, y, r = 37) => `<circle class="t c" cx="${x}" cy="${y}" r="${r}" stroke-width="15"/>`;
export const em = (x, y, giro, dentro) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(giro)})">${dentro}</g>`;
// Livro aberto visto pela capa: a lombada no meio e as folhas aparecendo em cima.
const livro =
  risca('M0 -12Q-64 -78 -138 -64L-150 -20 0 30 150 -20 138 -64Q64 -78 0 -12Z', 15, 'c') +
  risca('M0 -12V20', 11) +
  risca('M0 8L-150 -44Q-164 -48 -164 -34L-160 104Q-160 116 -148 120L0 170Z', 15, 'f') +
  risca('M0 8L150 -44Q164 -48 164 -34L160 104Q160 116 148 120L0 170Z', 15, 'f') +
  risca('M0 8V170', 13);
const LINHAS = 'class="escrito" stroke-width="10"';
const folha =
  risca('M-112 -92L104 -100 114 112 -104 122Z', 15, 'c') +
  `<path ${LINHAS} d="M-74 -46L62 -51M-72 -8L70 -13M-70 30L30 26"/>` +
  risca('M-68 74l18 16 30-34', 12);
// Do lápis e do marca-texto, a ponta fica em (0,0) e o fim, em x = c.
const lapis = (c = 200) =>
  risca(`M0 0L42 -17H${c}V17H42Z`, 15, 'e') +
  pinta('M6 0L42 -14V14Z', 'c') +
  pinta('M0 0L16 -6V6Z', 'e') +
  pinta(`M42 -14H${c - 34}V14H42Z`, 'f') +
  pinta(`M${c - 34} -14h12V14h-12Z`, 'c') +
  pinta(`M${c - 22} -14h22V14h-22Z`, 'a');
export const marcador = (c = 180) =>
  risca('M0 -11L26 -17V17L0 5Z', 13, 'f') +
  risca('M26 -24H58V24H26Z', 13, 'c') +
  risca(`M58 -30H${c}Q${c + 10} -30 ${c + 10} -20V20Q${c + 10} 30 ${c} 30H58Z`, 14, 'p') +
  pinta(`M78 -9H${c - 22}V9H78Z`, 'f');
// Uma questão num cartão: o enunciado e duas alternativas.
const cartao =
  risca('M-70 -92H70Q82 -92 82 -80V80Q82 92 70 92H-70Q-82 92 -82 80V-80Q-82 -92 -70 -92Z', 14, 'c') +
  `<path ${LINHAS} d="M-50 -52H40M-50 -22H52M-16 24H40M-16 58H28"/><circle class="t n" stroke-width="9" cx="-44" cy="24" r="10"/><circle class="t f" stroke-width="9" cx="-44" cy="58" r="10"/>`;

// [recorte, cara, o que fica na frente da cabeça, giro da cabeça, olhar]
const CENAS = {
  so: ['-24 -60 490 450', {}],
  // lendo, com o livro na frente da boca, como no desenho que serviu de modelo
  le: ['-24 -60 490 620', { boca: 'reta' }, em(262, 372, -4, livro) + mao(104, 452) + mao(424, 430), -3, [-0.1, 0.9]],
  escreve: ['-24 -60 500 640', { boca: 'reta' }, em(232, 452, -6, folha) + em(300, 446, -52, lapis()) + mao(362, 366) + mao(112, 486), 5, [0.1, 0.9]],
  mostra: ['-24 -60 520 640', { olhos: 'feliz', boca: 'riso' }, em(400, 420, 14, cartao) + em(340, 432, -8, cartao) + mao(360, 506), 0],
  pensa: ['-24 -60 490 520', { olhos: 'curioso', boca: 'reta' }, em(250, 420, -28, lapis()) + mao(352, 366), -5, [-0.4, -0.5]],
};
export const nomes = Object.keys(CENAS);
const olhando = ([x, y] = [0, 0]) => (x || y ? ` style="--ox:${x};--oy:${y}"` : '');
// A cena pronta. so é a cabeça sem nada, que serve de foto. o troca a cara ou o olhar da cena.
export const mico = (cena = 'so', o = {}) => {
  const [caixa, jeito, frente = '', giro = 0, olhar] = CENAS[cena];
  return `<svg class="mico" viewBox="${caixa}" aria-hidden="true"${olhando(o.olhar || olhar)}><g${giro ? ` transform="rotate(${giro} 250 200)"` : ''}>${cabeca({ ...jeito, ...o })}</g>${frente}</svg>`;
};
