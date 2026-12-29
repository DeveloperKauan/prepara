// Cogui, Quivo e Nuno: os desenhos oficiais da categoria "Marca" do design system, sem mudar nenhum traço.
// Só a cor muda, e ela mora em landing.css, nas variáveis --ag-*. Voltar para o vermelho é trocar esses valores.
// Classes: ag-l contorno, ag-m miolo, ag-s sombra do miolo, ag-f faixa, ag-g dobra da faixa, ag-a capa do arquivo.
import { mico } from './mico.js';

const pinta = (d, cor) => `<path class="${cor}" d="${d}"/>`;
const contorno = (d, largura) => `<path class="ag-l ag-n" d="${d}" stroke-width="${largura}"/>`;
// O contorno é mais grosso embaixo, por causa desta cópia um pouco mais larga e deslocada.
const base = (d, largura = 24) =>
  `<path class="ag-l ag-e" d="${d}" stroke-width="${largura}" transform="translate(-3 8)"/>`;

// O rosto é o mesmo nos três: dois riscos em pé. (0,0) é o meio deles.
const rosto = (x, y) =>
  `<g transform="translate(${x} ${y})"><g class="cara"><path class="ag-l ag-n olho" d="M-29-20v40M29-20v40" stroke-width="24"/></g></g>`;

const NUVEM = 'M66 267 81 210 123 171 180 151 231 174 273 123 318 111 372 135 402 171 456 210 476 240 486 306 429 387 300 423 255 391 168 402 126 330z';
const nuno =
  pinta('M15 360 126 324 171 402 140 397 121 399 92 366z', 'ag-e') +
  base(NUVEM) +
  pinta(NUVEM, 'ag-m') +
  pinta('m126 330 128 32 48 31 122-34 62-53-57 81-129 36-45-32-87 11z', 'ag-s') +
  contorno(NUVEM, 18) +
  pinta('m62 270 118-36h63l30-21 45-48 80 6 62 37 21 34-10 6-49-20-65-12-60 48-81-3-45 48-48 15z', 'ag-f') +
  pinta('m243 234 30-21 45-48 39 51-60 48-81-3z', 'ag-g') +
  pinta('M15 360 34 326 60 270 180 234 216 261 171 309 126 324z', 'ag-f') +
  rosto(389, 298);

const CEREBRO = 'M118 312 97 277 104 230 136 200 172 193 183 156 220 134 254 141 281 117 331 119 375 145 400 183 440 200 463 240 455 285 431 305 435 340 403 373 361 377 336 363 311 391 262 401 221 388 202 366 168 381 136 364 120 332z';
const cogui =
  pinta('M18 372 126 336 150 384 130 392 106 386 84 374z', 'ag-e') +
  base(CEREBRO) +
  pinta(CEREBRO, 'ag-m') +
  pinta('m120 332 82 8 24 24 38 8 46-10 26-26 28 12 44-6 27-2-32 33-42 4-25-14-25 28-49 10-41-13-19-22-34 15-32-17z', 'ag-s') +
  contorno(CEREBRO, 18) +
  contorno('m172 193 23 6m59-58 16 19m-68 206-10-27 14-24', 13) +
  pinta('m108 300 58-52 62-10 44-52 30-12 36-3 4 33-44 8-52 58-68 10-56 42z', 'ag-f') +
  pinta('m228 238 44-52 30-12 1 38-52 58-5-2z', 'ag-g') +
  pinta('m356 171 46 9 41 23 13 22-12 5-36-18-47-7z', 'ag-f') +
  pinta('M18 372 38 338 66 292 108 272 166 248 178 280 128 334 126 338z', 'ag-f') +
  rosto(352, 288);

const ATRAS = 'M106 262 118 231 148 217 176 212 210 402 200 416 166 414 146 396z',
  FOLHAS = 'M196 404 160 206 168 174 192 157 372 117 399 125 411 147 418 182 420 300z',
  FRENTE = 'M190 388 230 222 256 201 418 171 446 181 456 208 420 372 396 392 212 416z';
const quivo =
  base(ATRAS) +
  pinta(ATRAS, 'ag-a') +
  contorno(ATRAS, 18) +
  pinta(FOLHAS, 'ag-m') +
  contorno(FOLHAS, 18) +
  base(FRENTE, 22) +
  pinta(FRENTE, 'ag-m') +
  pinta('m190 388 60-8 146-26 30-9-6 27-24 20-184 24z', 'ag-s') +
  contorno(FRENTE, 18) +
  pinta('M24 346 140 312 212 300 202 336 152 352 116 372 98 350z', 'ag-e') +
  pinta('m217 262 63-24 40-8 42-40 54-13 40 2-10 42-34 2-38 10-42 40-58 8-70 24z', 'ag-f') +
  pinta('m280 238 40-8 42-40 12 43-42 40-58 8z', 'ag-g') +
  pinta('M24 346 42 312 70 262 217 256 280 238 274 281 204 306 136 316z', 'ag-f') +
  rosto(352, 322);

const FIGURAS = { cogui, quivo, nuno };
export const NOMES = { mico: 'Mico', cogui: 'Cogui', quivo: 'Quivo', nuno: 'Nuno' };
// O desenho inteiro.
export const agente = (quem, caixa = '0 90 510 350') =>
  `<svg class="agente ${quem}" viewBox="${caixa}" aria-hidden="true">${FIGURAS[quem]}</svg>`;
// A fotinha: o rosto de perto, dentro de um círculo. Cada um tem o seu fundo. olhos muda só os do Mico.
const PERTO = { cogui: '108 96 372 372', quivo: '118 92 372 372', nuno: '92 78 420 420' };
export const foto = (quem, olhos) =>
  `<i class="foto foto-${quem}">${quem === 'mico' ? mico('so', olhos && { olhos }) : agente(quem, PERTO[quem])}</i>`;
