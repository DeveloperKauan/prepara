// A capa: uma página de leitura, com rolagem normal e um caminho só, que é entrar na lista de espera.
// Este módulo monta as seções na ordem, liga o que responde ao toque e desliga tudo quando a pessoa vai para o app.
import { htmlTopo, htmlAbertura, ligaAbertura } from './abertura.js';
import { htmlNota, ligaNota } from './nota.js';
import { htmlModelos, ligaModelos } from './modelos.js';
import { htmlAgentes, ligaAgentes } from './agentes.js';
import { htmlRecursos, htmlComparativo, ligaRecursos } from './recursos.js';
import { htmlSala, ligaSala } from './sala.js';
import { htmlConversas } from './conversas.js';
import { htmlFounder, ligaFounder } from './founder.js';
import { htmlDuvidas, htmlFim, ligaFim } from './fim.js';
import { htmlJanela, ligaListas } from './formulario.js';
import { calmo } from './movimento.js';
import { ligaOlhar } from './vivo.js';
import { aberto } from './dados.js';

// As folhas da capa ficam desligadas enquanto a pessoa está no app. Nada aparece antes de elas chegarem.
const folhas = () =>
  Promise.all(
    [...document.querySelectorAll('link[data-de=capa]')].map(
      (f) =>
        f.sheet ||
        new Promise((pronta) => {
          f.addEventListener('load', pronta, { once: true });
          f.addEventListener('error', pronta, { once: true });
        }),
    ),
  );
// As letras da marca entram junto com a página. Se a rede demorar, a página abre sem elas.
const letras = () =>
  Promise.race([
    Promise.allSettled([document.fonts.load('600 20px Instrument'), document.fonts.load('italic 20px Formula', 'θ')]),
    new Promise((segue) => setTimeout(segue, 2000)),
  ]);

// A página na ordem. volta: [rota, texto] de quem já usou o app. entradas: links do app no rodapé.
export const htmlCapa = (volta = null, entradas = '') =>
  [
    htmlTopo(volta),
    htmlAbertura(),
    htmlNota(),
    htmlModelos(),
    htmlAgentes(),
    htmlRecursos(),
    htmlSala(),
    htmlConversas(),
    htmlComparativo(),
    aberto() ? htmlFounder() : '',
    htmlDuvidas(),
    htmlFim(entradas),
    htmlJanela(),
  ].join('');

// sinal: AbortSignal que encerra a capa.
export async function monta(main, { sinal = new AbortController().signal, volta, entradas } = {}) {
  await folhas();
  await letras();
  if (sinal.aborted) return;

  main.className = calmo() ? 'lp' : 'lp anima';
  main.innerHTML = htmlCapa(volta, entradas);
  const janela = main.querySelector('.janela'),
    topo = main.querySelector('.topo');

  ligaOlhar(sinal);
  for (const liga of [ligaAbertura, ligaNota, ligaModelos, ligaAgentes, ligaRecursos, ligaFounder, ligaFim])
    liga(main, sinal);
  // Quem entra na lista ganha o lugar dela na sala de estudo.
  ligaListas(main, janela, sinal, ligaSala(main, sinal));

  // Os links desta página só rolam até a seção. O endereço não muda, porque depois do # ficam as rotas do app.
  main.addEventListener(
    'click',
    (e) => {
      const alvo = e.target.closest('.topo a[href^="#"]')?.hash,
        secao = alvo && main.querySelector(alvo);
      if (!secao) return;
      e.preventDefault();
      secao.tabIndex = -1;
      secao.focus({ preventScroll: true });
      secao.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    },
    { signal: sinal },
  );
  const rola = () => topo.classList.toggle('rolou', scrollY > 6);
  addEventListener('scroll', rola, { passive: true, signal: sinal });
  rola();
  // Em tela estreita os quadros passam para o lado, e aí o teclado também para na fila e anda por ela.
  const filas = [...main.querySelectorAll('.fila,.re-fila')];
  const mede = () => {
    for (const f of filas)
      if (f.scrollWidth > f.clientWidth + 1) f.tabIndex = 0;
      else f.removeAttribute('tabindex');
  };
  addEventListener('resize', mede, { signal: sinal });
  mede();

  sinal.addEventListener('abort', () => {
    if (janela.open) janela.close();
    main.className = '';
  });
}
