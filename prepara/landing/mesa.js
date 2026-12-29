// O que fica em cima da mesa de estudo, no traço do Mico. O pé de cada objeto está em y = 0.
const t = (d, largura = 4, cor = 'n') => `<path class="t ${cor}" d="${d}" stroke-width="${largura}"/>`;
const p = (d, cor) => `<path class="${cor}" d="${d}"/>`;

// Livros deitados, de baixo para cima: [largura, altura, cor, recuo].
export const livros = (pilha) => {
  let y = 0;
  return pilha
    .map(([l, h, cor, x = 0]) => {
      y -= h;
      return `<g transform="translate(${x} ${y})">${t(`M4 0H${l - 4}Q${l} 0 ${l} 4V${h - 4}Q${l} ${h} ${l - 4} ${h}H4Q-4 ${h / 2} 4 0Z`, 4, cor)}${p(`M${l - 22} 5H${l - 3}V${h - 5}H${l - 22}Q${l - 28} ${h / 2} ${l - 22} 5Z`, 'c')}${t(`M${l - 18} ${h * 0.38}H${l - 8}M${l - 18} ${h * 0.64}H${l - 8}`, 2)}${p(`M20 ${h / 2 - 2}H${l * 0.46}V${h / 2 + 2}H20Z`, cor === 'c' ? 'a' : 'c')}</g>`;
    })
    .join('');
};
// A luz sai da cúpula e cai na mesa. O desenho da luz vem antes, para ficar atrás do braço.
export const luminaria = (luz = '') =>
  `${luz}${t('M0 -14L-34 -118L38 -196', 8)}${t('M-41 -118a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 4, 'c')}${t('M-42 0V-4Q-42 -14 -28 -14H28Q42 -14 42 -4V0Z', 4, 'p')}<g transform="translate(38 -196) rotate(-28)">${t('M-9 -16Q-9 -28 0 -28T9 -16', 4, 'p')}${t('M-14 -16H14L46 34H-46Z', 4, 'p')}${t('M-46 34H46Q34 50 0 50T-46 34Z', 4, 'f')}</g>`;
export const caneca = (comLapis = true) =>
  `${t('M34 -50Q62 -52 60 -30T32 -14', 6)}${comLapis ? t('M12 -66L22 -118 34 -114 26 -60Z', 3.5, 'f') + t('M-8 -66L-12 -128 2 -129 6 -64Z', 3.5, 'c') + t('M-20 -64L-34 -108 -22 -112 -8 -66Z', 3.5, 'a') : ''}${t('M-36 -64H36L32 -4Q31 0 26 0H-26Q-31 0 -32 -4Z', 4, 'c')}${p('M-34 -42H34L32.500 -26H-32.500Z', 'f')}`;
