// A capa: uma página de leitura, com rolagem normal e um caminho só, que é entrar na lista de espera.
// Este módulo monta as seções na ordem, liga o que responde ao toque e desliga tudo quando a pessoa vai para o app.
import { htmlTopo, htmlAbertura, ligaAbertura } from './abertura.js';
import { htmlTelas, ligaTelas } from './telas.js';
import { htmlSala, ligaSala } from './sala.js';
import { htmlConversas, ligaConversas } from './conversas.js';
import { htmlDuvidas, htmlFim, ligaFim } from './fim.js';
import { ligaFounder } from './founder.js';
import { htmlJanela, ligaListas } from './formulario.js';
import { htmlFilme, ligaFilme } from './filme.js';
import { htmlBarra, ligaBarra } from './barra.js';
import { calmo, ligaVento } from './movimento.js';
import { ligaOlhar, pisca } from './vivo.js';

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
    Promise.allSettled(['900 20px Rubik', '500 20px Jakarta'].map((f) => document.fonts.load(f))),
    new Promise((segue) => setTimeout(segue, 2000)),
  ]);

// sinal: AbortSignal que encerra a capa. volta: [rota, texto] de quem já usou o app. entradas: links do app no rodapé.
export async function monta(main, { sinal = new AbortController().signal, volta = null, entradas = '' } = {}) {
  await folhas();
  await letras();
  if (sinal.aborted) return;

  main.className = calmo() ? 'lp' : 'lp anima';
  main.innerHTML = [
    htmlTopo(volta),
    htmlAbertura(),
    htmlTelas(),
    htmlSala(),
    htmlConversas(),
    htmlDuvidas(),
    htmlFim(entradas),
    htmlJanela(),
    htmlFilme(),
    htmlBarra(),
  ].join('');
  const janela = main.querySelector('.janela'),
    topo = main.querySelector('.topo');

  ligaOlhar(sinal);
  ligaVento(main, sinal);
  ligaAbertura(main, sinal);
  ligaTelas(main, sinal);
  ligaConversas(main, sinal);
  ligaFim(main, sinal);
  ligaFounder(main, sinal);
  ligaBarra(main, sinal);
  pisca(topo.querySelector('.marca svg'), sinal);
  // Quem entra na lista ganha o lugar dela na sala. Se entrou pelo filme, ele fecha antes de a conversa começar.
  const naSala = ligaSala(main, sinal),
    fechaFilme = ligaFilme(main, sinal);
  ligaListas(main, janela, sinal, () => {
    fechaFilme();
    naSala();
  });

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

  sinal.addEventListener('abort', () => {
    if (janela.open) janela.close();
    main.className = '';
  });
}
