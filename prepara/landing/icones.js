// Os ícones da capa, desenhados com o traço do Mico: contorno grosso e cor chapada, em 48 por 48.
// p é contorno com cor dentro, r é só o risco, e q é cor sem contorno.
const p = (d, cor) => `<path d="${d}" fill="var(--${cor})"/>`;
const r = (d, largura = 4) => `<path d="${d}" fill="none" stroke-width="${largura}"/>`;
const q = (d, cor) => `<path d="${d}" fill="var(--${cor})" stroke="none"/>`;
const bola = (x, y, raio) =>
  `M${x - raio} ${y}a${raio} ${raio} 0 1 1 ${2 * raio} 0a${raio} ${raio} 0 1 1 ${-2 * raio} 0Z`;

const ICONES = {
  // Os que quem é Founder põe ao lado do nome.
  fogo:
    p('M25 3c1 9 14 13 14 27a15 15 0 0 1-30 0c0-6 3-10 6-13 0 4 2 6 5 6 0-8 1-14 5-20Z', 'brasa') +
    q('M25 25c1 4 6 6 6 11a7 7 0 0 1-14 0c0-3 2-5 4-6 0 2 1 3 2 3 0-3 0-5 2-8Z', 'sol'),
  foguete:
    p('M13 31C8 32 5 36 4 44c8-1 12-4 13-9Z', 'sol') +
    p('M19 17 10 18 5 28l9-1ZM31 29l-1 9-10 5 1-9Z', 'brasa') +
    p('M15 28C17 14 27 5 43 5c0 16-9 26-23 28Z', 'branco') +
    p(bola(31, 17, 4), 'ciano'),
  cerebro:
    p('M24 11C23 4 12 4 11 11c-6 1-8 9-4 13-3 6 1 13 7 13 2 6 10 6 10 0Z', 'rosa') +
    p('M24 11c1-7 12-7 13 0 6 1 8 9 4 13 3 6-1 13-7 13-2 6-10 6-10 0Z', 'rosa') +
    r('M17 17c-3 0-4 3-3 5M31 17c3 0 4 3 3 5M17 30c2 1 4 0 4-3M31 30c-2 1-4 0-4-3', 3.4),
  raio: p('M29 4 9 27h12l-4 17 22-25H26Z', 'sol'),
  alvo:
    p(bola(22, 26, 18), 'branco') +
    q(bola(22, 26, 11.5), 'brasa') +
    q(bola(22, 26, 4.5), 'branco') +
    r('M22 26 38 10') +
    p('M35 5l1 7 7 1 3-6-5 0 0-5Z', 'ciano'),
  // Comunidade
  sala: p('M9 5h30v38H9Z', 'sol') + r('M24 5v38M9 23h30'),
  grupo:
    p('M21 43c0-10 4-15 11-15s12 5 12 15Z', 'ciano') +
    p(bola(32, 17, 8), 'ciano') +
    p('M4 43c0-9 4-14 11-14s11 5 11 14Z', 'sol') +
    p(bola(15, 20, 7.5), 'sol'),
  podio: p('M4 43V27h14v16ZM30 43V32h14v11Z', 'ciano') + p('M17 43V14h14v29Z', 'sol') + r('M22 22l3-2v9', 3.4),
  // O que o Founder ganha
  chave: p('M21 21 43 43h-8v-5h-6v-6h-6l-4-5', 'sol') + p(bola(15, 15, 10.5), 'sol') + q(bola(13, 13, 3.6), 'fundo'),
  etiqueta: p('M5 8l19-3 20 20-18 19L6 25Z', 'ciano') + p(bola(16, 16, 2.6), 'branco') + r('M22 31l9-9', 3.4),
  balao: p('M5 8h38v26H25l-11 9v-9H5Z', 'branco') + r('M15 21h.1M24 21h.1M33 21h.1', 5),
  selo: p('M24 4l14 5 6 14-5 15-15 6-15-6L4 23l6-14Z', 'sol') + r('M19 18l6-4v20M19 34h12', 4.6),
  estrela: p('M24 4l6 13 14 1-10 10 3 15-13-7-13 7 3-15L4 18l14-1Z', 'brasa'),
};
export const icone = (nome, classe = '') =>
  `<svg class="icone ${classe}" viewBox="0 0 48 48" aria-hidden="true">${ICONES[nome]}</svg>`;
