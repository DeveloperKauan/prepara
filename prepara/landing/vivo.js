// O olhar da turma: quem está na tela acompanha o mouse ou o último toque, só com os olhos e um pouco do rosto.
// O desenho e a piscada são CSS. Aqui só mudam --ox e --oy de cada svg, de -1 a 1.
import { calmo, entre } from './movimento.js';

export function ligaOlhar(main, sinal) {
  if (calmo()) return;
  const naTela = new Set(),
    olho = new IntersectionObserver((es) => {
      for (const { target, isIntersecting } of es) naTela[isIntersecting ? 'add' : 'delete'](target);
    });
  // Quem já olha para alguma coisa, como o livro ou a questão, continua olhando para ela.
  const chama = () => {
    for (const m of main.querySelectorAll('.mico:not([style]), .agente')) if (!m.closest('.foto')) olho.observe(m);
  };
  let quadro = 0;
  const olha = ({ clientX, clientY }) => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      for (const m of naTela) {
        const r = m.getBoundingClientRect();
        if (!r.width) continue;
        const x = clientX - r.left - r.width / 2,
          y = clientY - r.top - r.height / 2,
          longe = Math.max(260, Math.hypot(x, y));
        m.style.setProperty('--ox', entre((x / longe) * 1.1, -1, 1).toFixed(2));
        m.style.setProperty('--oy', entre((y / longe) * 1.1, -1, 1).toFixed(2));
      }
    });
  };
  chama();
  main.addEventListener('pointermove', olha, { passive: true, signal: sinal });
  main.addEventListener('pointerdown', olha, { passive: true, signal: sinal });
  sinal.addEventListener('abort', () => {
    olho.disconnect();
    cancelAnimationFrame(quadro);
  });
}
