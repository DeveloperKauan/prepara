// Desenhos da capa: a cabeça do Mico (do design system do Prepara), a pata com a caneta e os riscos.
// Cada desenho entra uma vez em <defs> e é repetido com <use>. As cores são variáveis, então
// trocar --faixa, --pelo ou --caneta num elemento muda só aquele Mico.
const tinta = 'var(--traco,#0a1617)', cara = 'var(--cara,#f6fdfc)', pelo = 'var(--pelo,#00474c)', faixa = 'var(--faixa,#00e5e0)';
const caneta = 'var(--caneta,#f0372a)';
const traco = (d, w, cor = 'none') => `<path d="${d}" fill="${cor}" stroke="${tinta}" stroke-width="${w}"/>`;

const FAIXA = 'M92 134L200 88 234 104 276 60Q340 52 376 124 344 100 288 98L248 144 206 130Q160 146 128 174L96 176Z';
const PONTA = 'M-6 214Q18 168 74 140L132 116 138 166 128 174Q60 176-6 214Z';
const TUFO = 'M160 4 180-8Q196 8 208 26L268-38 290-22Q264 24 226 62L196 62Q172 36 160 4Z';
const base = traco('M370 168c36-28 74 2 72 46-2 36-26 56-52 50Z', 15, cara) + traco('M414 188c-12 4-16 18-10 32', 11)
  + traco('M116 214C82 180 28 204 28 262c0 50 44 74 94 52Z', 15, cara)
  + traco('M58 270c0-22 14-34 30-32M84 292c12-4 18-16 14-28', 11)
  + traco(FAIXA, 15, faixa) + traco(PONTA, 15, faixa) + traco(TUFO, 15, pelo)
  + traco('M112 262C84 214 74 170 96 124 116 84 156 56 210 50 296 40 354 84 370 142 382 184 392 232 398 282L366 344 246 374 172 362 128 330Z', 15, pelo)
  + `<path d="${TUFO}" fill="${pelo}"/>`
  + `<path d="M126 250 192 158 250 188 305 140 352 172 370 214 356 268 384 292 356 334 246 358 190 346 184 310Z" fill="${cara}"/>`
  + `<path d="${FAIXA}" fill="${faixa}"/><path d="${PONTA}" fill="${faixa}"/>`
  + traco('M264 290l38-5-17 17Z', 9, tinta);

const pupilaE = traco('M194 210l28-6 10 80-6 2Z', 12, tinta), pupilaD = traco('M293 193l28-6-3 80-8 2Z', 12, tinta);
const brilho = (a, b) => `<path d="M${a}l14-3 3 17-13 3ZM${b}l14-3 1 17-13 3Z" fill="${cara}"/>`;
const abertos = pupilaE + pupilaD + brilho('197 215', '297 198');
const partes = {
  base,
  aberto: abertos,
  pensa: pupilaE + pupilaD + brilho('207 208', '306 191'),
  nervoso: abertos + traco('M188 194Q206 190 218 178M290 168Q306 178 328 172', 12),
  feliz: traco('M186 258q22-46 50-6M290 240q20-44 44-8', 15),
  pisca: pupilaE + `<path d="M197 215l14-3 3 17-13 3Z" fill="${cara}"/>` + traco('M334 200Q306 208 288 226 312 226 338 234', 14),
  sorriso: traco('M262 322q24 14 46-6', 11),
  reta: traco('M268 326l30-8', 11),
  onda: traco('M250 326q10-12 20 0t20-2 22-4', 11),
  riso: traco('M250 314Q286 322 320 302 322 352 290 358 258 356 250 314Z', 8, tinta)
    + '<path d="M264 338Q286 322 310 332 304 350 288 351 270 350 264 338Z" fill="#ff7d86"/>',
  oculos: traco('M172 208 242 197 250 294 184 303ZM272 193 340 182 344 276 278 287ZM246 246l28-5M174 232l-38 7M342 212l24-5', 10),
  // A ponta da caneta fica em (14, 306) para poder seguir um risco na tela.
  pata: traco('M250 236 420 330V190L292 150Z', 15, pelo)
    + traco('M14 306 32 252 60 278Z', 11, '#fff') + traco('M14 306l9-24 13 13Z', 4, tinta)
    + traco('M32 252 262 22 292 50 60 278Z', 13, caneta) + traco('M262 22l16-14c8-6 26 12 20 22L292 50Z', 8, tinta)
    + '<path d="M60 246 236 70" fill="none" stroke="#fff" stroke-width="7" opacity=".55"/>'
    + traco('M128 186C104 160 116 118 156 112 160 80 208 70 230 96 262 84 300 104 298 142 322 172 306 226 262 234 224 260 160 246 146 222 124 218 118 200 128 186Z', 15, cara)
    + traco('M156 112c-6 16 2 32 18 38M128 186c10 8 26 6 34-2M146 222c12 0 22-8 26-20M230 96c-14 6-18 22-10 36', 12),
  // Marca do distrator: a alternativa errada feita para parecer certa.
  banana: traco('M20 6l7-3 3 7c10 16 4 38-16 45-6 2-11 1-12-3 15-7 22-25 18-46Z', 4, '#ffd02e') + traco('M20 6l7-3 3 7-9 2Z', 3, tinta),
};
export const desenhos = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(partes)
  .map(([nome, d]) => `<g id="m-${nome}" stroke-linejoin="round" stroke-linecap="round">${d}</g>`).join('')}</defs></svg>`;

const usar = (nome) => `<use href="#m-${nome}"/>`;
export const cabeca = (olhos = 'aberto', boca = 'sorriso', classe = '', extra = '') =>
  `<svg class="lp-cab ${classe}" viewBox="-24 -60 490 450" aria-hidden="true">${usar('base')}<g class="lp-olhos">${usar(olhos)}</g>${usar(boca)}${extra && usar(extra)}</svg>`;
export function expressao(svg, olhos, boca) {
  const [, o, b] = svg.querySelectorAll('use');
  o.setAttribute('href', '#m-' + olhos);
  b.setAttribute('href', '#m-' + boca);
}
export const pata = (classe = '') => `<svg class="lp-pata ${classe}" viewBox="0 0 420 340" aria-hidden="true">${usar('pata')}</svg>`;
export const banana = '<svg class="lp-banana" viewBox="-2 0 38 60" aria-hidden="true"><use href="#m-banana"/></svg>';

// Riscos de caneta. pathLength 1 deixa o desenho do traço igual em qualquer tamanho.
const formas = {
  risco: ['0 0 200 20', ['M2 11C40 6 90 14 130 8S180 12 198 7', 'M2 8C50 13 80 5 120 11S170 6 198 12', 'M2 12C30 8 70 13 110 7S170 13 198 9', 'M2 9C60 5 100 14 140 9S180 6 198 11']],
  volta: ['0 0 400 60', ['M60 12C160-4 330-2 386 20 412 40 330 58 200 58 80 58 0 48 6 28 12 8 120 0 250 4', 'M340 9C250-3 60-2 14 22-12 42 80 59 210 58 330 57 402 46 394 27 386 8 270 0 150 5']],
  xis: ['0 0 40 40', ['M6 7C14 15 25 27 34 34M34 6C26 13 13 26 6 35', 'M5 9C15 14 27 25 35 33M32 5C27 14 15 27 7 33', 'M8 5C13 17 26 26 33 35M35 9C24 14 14 25 5 32']],
  certo: ['0 0 40 40', ['M5 22C10 26 14 31 16 35 20 22 27 11 36 5']],
  sublinha: ['0 0 200 20', ['M3 8C60 3 140 4 197 7 140 9 80 12 40 17']],
};
export function rabisco(forma, variante = 0, classe = '') {
  const [caixa, tracos] = formas[forma];
  return `<svg class="lp-traco lp-${forma} ${classe}" viewBox="${caixa}" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${tracos[variante % tracos.length]}"/></svg>`;
}
