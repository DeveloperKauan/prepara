// A capa: uma página de leitura, com rolagem normal e um caminho só, que é entrar na lista de espera.
// Este módulo monta as seções na ordem, liga o que responde ao toque e desliga tudo quando a pessoa vai para o app.
import { htmlTopo, htmlAbertura, ligaAbertura } from './abertura.js';
import { htmlDores, htmlTelas, ligaTelas } from './telas.js';
import { htmlGente, htmlConversas, ligaGente } from './gente.js';
import { htmlFounder, ligaFounder } from './founder.js';
import { htmlDuvidas, htmlFim, escreveFaixa } from './fim.js';
import { htmlJanela, ligaListas } from './formulario.js';
import { estado, guarda } from './dados.js';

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

  main.className = 'lp';
  main.innerHTML = [
    htmlTopo(volta),
    htmlAbertura(),
    htmlDores(),
    htmlTelas(),
    htmlGente(),
    htmlConversas(),
    htmlFounder(),
    htmlDuvidas(),
    htmlFim(entradas),
    htmlJanela(),
  ].join('');
  const janela = main.querySelector('.janela'),
    topo = main.querySelector('.topo'),
    nomes = main.querySelectorAll('[data-nome]');

  // O nome vale na página inteira: Ranking, faixa e conversa com a equipe.
  const nomeia = (de) => {
    for (const c of nomes) if (c !== de) c.value = estado.nome || '';
    escreveFaixa(main);
  };
  main.addEventListener(
    'input',
    (e) => {
      if (!e.target.matches('[data-nome]')) return;
      guarda({ nome: e.target.value.trim() });
      nomeia(e.target);
    },
    { signal: sinal },
  );
  nomeia();

  ligaAbertura(main, sinal);
  ligaTelas(main, sinal);
  ligaFounder(main, sinal);
  const desenhaTurma = ligaGente(main, sinal);
  ligaListas(main, janela, sinal, () => {
    nomeia();
    desenhaTurma();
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
