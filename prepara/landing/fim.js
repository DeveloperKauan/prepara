// O fim da página: as perguntas, o último convite com o Mico de folga e o rodapé.
import { corpo, poses } from './mico.js';
import { icone } from './icones.js';
import { htmlLista } from './formulario.js';
import { ABRE, calmo } from './movimento.js';
import { vivo } from './vivo.js';
import { aberto } from './dados.js';

// O tampo esconde o que fica embaixo da mesa, porque nesta pose não tem folha na frente dele.
const comTampo = (p) => ({ ...p, tampo: '<path class="tampo" d="M-300 -40H300V54H-300Z"/>' });

const perguntas = () => [
  [
    'Quanto custa?',
    aberto()
      ? 'Entrar na lista é de graça. O preço sai no lançamento, dia 15 de janeiro, e Founder paga menos'
      : 'Entrar na lista é de graça. O preço aparece antes de você assinar qualquer coisa',
  ],
  [
    'O que acontece depois que eu deixo o e-mail?',
    'A confirmação da pré-inscrição chega na hora. Depois alguém da equipe te escreve para saber como você estuda e o que está te travando. Para sair da lista, é só responder',
  ],
  [
    'A nota do Prepara é igual à do Enem?',
    'É uma estimativa, feita com o mesmo modelo da TRI que o Enem usa. Por isso ela vem com a faixa em que a sua nota pode cair, e a faixa aperta conforme você responde mais questões',
  ],
  [
    'Já pago cursinho, preciso disso?',
    'O cursinho dá a matéria inteira para a turma inteira. O Prepara acha o pedaço que está derrubando a sua nota, e um ajuda o outro',
  ],
  [
    'E se eu só tiver 20 minutos por dia?',
    'O plano cabe em 20 minutos e começa pelo que mais rende ponto. No dia em que nem isso der, o que faltou vai para os outros',
  ],
  [
    'A IA inventa resposta?',
    'Toda resposta vem com a fonte aberta do lado, que pode ser o edital, a aula ou a questão, e você confere na hora',
  ],
  [
    'Serve para Fuvest, Unicamp e Provão Paulista?',
    'Serve. Você diz qual prova vai fazer, e as questões, a redação e o plano seguem ela. Dá para estudar para mais de uma',
  ],
];
export const htmlDuvidas = () => `<section class="secao duvidas" id="duvidas"><div class="miolo du-grade">
  <h2>Antes que você pergunte</h2>
  <div class="du-lista">${perguntas()
    .map(([p, r]) => `<details><summary><span>${p}</span>${icone('mais')}</summary><p>${r}</p></details>`)
    .join('')}</div></div></section>`;

// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export const htmlFim = (entradas = '') => `<section class="fim">
  <div class="fi-cena" aria-hidden="true"><div class="ab-mesa"></div><svg class="mico fi-mico" viewBox="-300 -520 600 580">${corpo(comTampo(poses.descansa))}</svg></div>
  <div class="fi-frente"><div class="miolo"><h2>Descubra o que está derrubando a sua nota</h2><p class="lead">Deixe o seu e-mail, e a gente te chama antes de abrir para todo mundo</p>
    ${htmlLista()}
  <footer class="rodape">${entradas}<p>O Prepara é independente e não tem ligação com o Inep. As notas mostradas aqui são estimativas</p></footer></div></div></section>`;

// Cada pergunta abre e fecha andando, uma de cada vez.
export function ligaFim(main, sinal) {
  const lista = main.querySelector('.du-lista'),
    itens = [...lista.children],
    fim = main.querySelector('.fim'),
    mico = vivo(fim.querySelector('.mico'), 'descansa', { sinal, veste: comTampo });
  fim.addEventListener('lista', ({ detail }) => mico.gesto(detail), { signal: sinal });

  const anda = (d, abre) => {
    const de = d.offsetHeight;
    d.getAnimations().forEach((a) => a.cancel());
    d.classList.toggle('abriu', abre);
    d.open = true;
    const ate = abre ? d.offsetHeight : d.firstElementChild.offsetHeight + parseFloat(getComputedStyle(d).borderTopWidth);
    d.style.overflow = 'clip';
    d.animate([{ height: `${de}px` }, { height: `${ate}px` }], ABRE).onfinish = () => {
      d.style.overflow = '';
      d.open = abre;
    };
  };
  lista.addEventListener(
    'click',
    (e) => {
      const d = e.target.closest('summary')?.parentNode;
      if (!d) return;
      const abre = !d.classList.contains('abriu');
      if (calmo()) return void d.classList.toggle('abriu', abre);
      e.preventDefault();
      for (const o of itens) if (o !== d && o.classList.contains('abriu')) anda(o, false);
      anda(d, abre);
    },
    { signal: sinal },
  );
}
