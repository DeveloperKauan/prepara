// A barra de rolagem no celular: o Mico desce por um cipó enquanto a página rola e some quando ela para.
// No computador a barra continua sendo a do navegador, com as cores da marca (landing.css).
import { cabeca, micoRosto } from './mico.js';

export const htmlBarra = () => `<div class="barra" aria-hidden="true"><i>${micoRosto()}</i></div>`;
export function ligaBarra(main, sinal) {
  const barra = main.querySelector('.barra'),
    mico = barra.firstElementChild,
    desenho = mico.firstElementChild;
  let some,
    pediu = false,
    chegou = false;
  const anda = () => {
    pediu = false;
    const total = document.documentElement.scrollHeight - innerHeight,
      f = total > 0 ? Math.max(0, Math.min(1, scrollY / total)) : 0;
    mico.style.transform = `translateY(${f * (barra.clientHeight - mico.offsetHeight)}px)`;
    if (f > 0.97 !== chegou) {
      chegou = !chegou;
      desenho.innerHTML = cabeca(chegou ? { olhos: 'feliz', boca: 'riso' } : {});
    }
  };
  addEventListener(
    'scroll',
    () => {
      barra.classList.add('anda');
      clearTimeout(some);
      some = setTimeout(() => barra.classList.remove('anda'), 900);
      if (!pediu) requestAnimationFrame(anda);
      pediu = true;
    },
    { passive: true, signal: sinal },
  );
  sinal.addEventListener('abort', () => clearTimeout(some));
}
