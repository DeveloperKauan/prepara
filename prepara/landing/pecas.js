// Peças de texto e botão usadas na página inteira.
export const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tela deitada de computador. Celular e tablet em pé usam o desenho de celular, que cresce junto. O CSS usa a mesma conta.
export const larga = () => matchMedia('(min-width:761px) and (min-aspect-ratio:9/10)').matches;
export const simbolo = `<svg viewBox="-14 -50 528 560" aria-hidden="true"><path d="M194 14 220-2Q242 18 258 42L334-38 364-18Q332 42 286 92L242 92Q210 56 194 14Z" fill="currentColor"/><ellipse cx="88" cy="292" rx="62" ry="66" fill="currentColor" stroke="var(--fundo)" stroke-width="22"/><path d="M64 300c0-24 16-38 36-36" fill="none" stroke="var(--fundo)" stroke-width="15" stroke-linecap="round"/><path d="M176 72H372q30 0 48 24l46 66q12 18 8 40l-18 92q-6 24-26 38l-52 38q-16 12-36 12H226l-22 118H76L134 164q14-92 42-92Z" fill="currentColor"/><g fill="var(--fundo)" stroke="var(--fundo)" stroke-width="12" stroke-linejoin="round"><path d="M236 252l30-6 0 66-9 2Z"/><path d="M352 238l30-6-12 68-9 2Z"/></g><path d="M296 322l40-6-20 18Z" fill="var(--fundo)" stroke="var(--fundo)" stroke-width="9" stroke-linejoin="round"/><path d="M-6 214Q30 160 104 142L250 82 292 104 350 46Q440 36 500 134 450 100 366 92L312 160 256 140Q190 158 140 196 66 184-6 214Z" fill="var(--fundo)" stroke="var(--fundo)" stroke-width="26" stroke-linejoin="round"/><path d="M-6 214Q30 160 104 142L250 82 292 104 350 46Q440 36 500 134 450 100 366 92L312 160 256 140Q190 158 140 196 66 184-6 214Z" fill="#00e5e0"/></svg>`;
export const marca = `<span class="marca">${simbolo}Prepara</span>`;
// O botão principal é a faixa que o Mico usa na testa.
export const faixa = (texto, attrs = '') =>
  `<button type="button" class="faixa" ${attrs}><svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path class="rabicho" d="M34 20C16 20 2 30-18 28-8 36-10 46-20 58 4 58 18 50 36 50Z"/><path class="pano" d="M14 13C52 3 96 13 150 8 200 3 246 10 291 4 296 20 287 30 298 57 250 63 204 53 152 58 104 63 62 53 20 61 10 46 22 32 14 13Z"/></svg><span>${texto}</span></button>`;
export const chamada = (extra = 'Leva 1 minuto, sem cadastro e sem cartão') =>
  `<div class="chamada">${faixa('Montar meu plano', 'data-abre-plano')}${extra ? `<small>${extra}</small>` : ''}</div>`;
// Contornos irregulares, um diferente do outro. Servem de fundo para as respostas.
const SEIXOS = [
  'M9 30C12 12 34 5 62 7 96 3 142 6 168 5 188 8 196 24 193 46 196 70 188 90 164 93 128 97 92 91 54 95 26 96 8 86 7 62 4 50 6 40 9 30Z',
  'M14 20C28 5 60 9 92 5 128 4 160 3 180 14 196 28 194 52 191 70 184 92 156 92 126 94 88 98 56 92 30 93 10 88 5 70 8 50 6 38 8 28 14 20Z',
  'M6 48C5 24 20 10 46 9 82 7 118 10 150 5 178 5 194 18 194 42 195 66 190 84 170 90 134 96 100 91 66 95 34 97 14 90 8 72 6 64 6 56 6 48Z',
  'M12 26C22 8 48 6 78 8 112 9 144 3 172 9 192 16 197 36 192 58 190 82 172 94 142 92 108 92 74 97 42 93 18 90 6 76 8 54 6 44 8 34 12 26Z',
];
export const seixo = (i = 0) =>
  `<svg class="seixo" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${SEIXOS[i % 4]}" vector-effect="non-scaling-stroke"/></svg>`;
export const pedra = (texto, i, attrs = '') =>
  `<button type="button" class="pedra p${i % 4}" ${attrs}>${seixo(i)}<span>${texto}</span></button>`;
export const $ = (h) => {
  const t = document.createElement('template');
  t.innerHTML = h.trim();
  return t.content.firstElementChild;
};
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Rosto do Mico pronto para usar com <use href="#mico-cara">.
export const cara = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mico-cara" viewBox="-14 -50 528 470" overflow="visible"><g stroke="#0a1617" stroke-linejoin="round" stroke-linecap="round"><path d="M370 168c36-28 74 2 72 46-2 36-26 56-52 50Z" fill="#f6fdfc" stroke-width="16"/><path d="M116 214C82 180 28 204 28 262c0 50 44 74 94 52Z" fill="#f6fdfc" stroke-width="16"/><path d="M58 270c0-22 14-34 30-32M414 188c-12 4-16 18-10 32" fill="none" stroke-width="12"/><path d="M-6 214Q18 168 74 140L132 116 138 166 128 174Q60 176-6 214Z" fill="#00e5e0" stroke-width="16"/><path d="M160 4 180-8Q196 8 208 26L268-38 290-22Q264 24 226 62L196 62Q172 36 160 4Z" fill="#00474c" stroke-width="16"/><path d="M112 262C84 214 74 170 96 124 116 84 156 56 210 50 296 40 354 84 370 142 382 184 392 232 398 282L366 344 246 374 172 362 128 330Z" fill="#00474c" stroke-width="16"/><path d="M126 250 192 158 250 188 305 140 352 172 370 214 356 268 384 292 356 334 246 358 190 346 184 310Z" fill="#f6fdfc" stroke="none"/><path d="M92 134L200 88 234 104 276 60Q340 52 376 124 344 100 288 98L248 144 206 130Q160 146 128 174L96 176Z" fill="#00e5e0" stroke-width="10"/><path d="M194 210l28-6 10 80-6 2ZM293 193l28-6-3 80-8 2Z" fill="#0a1617" stroke-width="12"/><path d="M197 215l14-3 3 17-13 3ZM297 198l14-3 1 17-13 3Z" fill="#f6fdfc" stroke="none"/><path d="M264 290l38-5-17 17Z" fill="#0a1617" stroke-width="9"/><path d="M262 322q24 14 46-6" fill="none" stroke-width="12"/></g></symbol></svg>`;
// Fala do Mico: contorno irregular, com o bico para a esquerda.
export const balao =
  '<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M22 34C24 12 52 6 92 7 138 5 178 6 190 26 200 48 196 82 182 98 160 114 112 112 78 112 48 112 28 104 23 84L2 74 20 60Z" fill="#f6fdfc" stroke="#0a1617" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
// Beira entre dois blocos de cor, com o recorte da faixa do Mico. Fica no fim de um bloco, com a cor do próximo.
const BEIRAS = [
  'M0 24V14L35 3 82 17 133 1 183 15 226 4 277 20 324 2 363 16 390 6V24Z',
  'M0 24V4L47 17 101 2 148 19 207 5 250 16 308 1 351 14 390 3V24Z',
  'M0 24V18L55 4 109 15 160 0 218 18 269 3 320 16 367 2 390 12V24Z',
];
export const beira = (cor, i = 0) =>
  `<svg class="beira" viewBox="0 0 390 24" preserveAspectRatio="none" aria-hidden="true"><path d="${BEIRAS[i % 3]}" fill="${cor}"/></svg>`;
