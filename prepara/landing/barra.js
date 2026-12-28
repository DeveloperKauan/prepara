// A barra de rolagem no celular: o Mico desce pendurado num pedaço de cipó enquanto a página rola e some quando ela para.
// No computador a barra continua sendo a do navegador, com as cores da marca (landing.css).
import { cabeca, micoRosto } from './mico.js';
import { anima, calmo, molas, vento } from './movimento.js';

export const htmlBarra = () => `<div class="barra" aria-hidden="true"><i>${micoRosto()}</i></div>`;
export function ligaBarra(main, sinal) {
  const barra = main.querySelector('.barra'),
    mico = barra.firstElementChild,
    desenho = mico.firstElementChild;
  let some,
    para,
    pediu = false,
    chegou = false,
    altura = 0;
  const giro = molas([0], [[70, 3.6]]),
    poe = () => {
      mico.style.transform = `translateY(${altura}px) rotate(${giro.v[0].toFixed(1)}deg)`;
    };
  const anda = () => {
    pediu = false;
    const total = document.documentElement.scrollHeight - innerHeight,
      f = total > 0 ? Math.max(0, Math.min(1, scrollY / total)) : 0;
    altura = f * (barra.clientHeight - mico.offsetHeight);
    poe();
    if (f > 0.97 !== chegou) {
      chegou = !chegou;
      desenho.innerHTML = cabeca(chegou ? { olhos: 'feliz', boca: 'riso' } : {});
    }
  };
  const balanca = (dt) => {
    giro.alvo[0] = vento.forca * 34;
    giro.passo(dt);
    poe();
  };
  const solta = () => {
    barra.classList.remove('anda');
    para?.();
    para = null;
  };
  addEventListener(
    'scroll',
    () => {
      barra.classList.add('anda');
      clearTimeout(some);
      some = setTimeout(solta, 900);
      if (!para && !calmo()) para = anima(balanca);
      if (!pediu) requestAnimationFrame(anda);
      pediu = true;
    },
    { passive: true, signal: sinal },
  );
  sinal.addEventListener('abort', () => {
    clearTimeout(some);
    solta();
  });
}
