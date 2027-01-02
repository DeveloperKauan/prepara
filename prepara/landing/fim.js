// O fim da página: as perguntas, a lista com o nome da pessoa e o rodapé com a assinatura da marca.
import { em, mao, marcador, mico } from './mico.js';
import { icone, marca } from './icones.js';
import { htmlLista } from './formulario.js';
import { ABRE, calmo, chega } from './movimento.js';
import { LUGARES } from './lista.js';
import { aberto } from './dados.js';

const perguntas = () => [
  [
    'Quanto custa?',
    aberto()
      ? `Entrar na lista é de graça. O preço sai no lançamento, dia 15 de janeiro, e os ${LUGARES} primeiros pagam menos.`
      : 'Entrar na lista é de graça. O preço aparece antes de você assinar qualquer coisa.',
  ],
  [
    'O que acontece depois que eu deixo o e-mail?',
    'Você recebe a confirmação por e-mail. Depois, a equipe entra em contato para entender o que está mais difícil nos seus estudos. Para sair da lista, é só responder.',
  ],
  [
    'A nota do Prepara é igual à do Enem?',
    'É uma estimativa, feita com o mesmo modelo da TRI que o Enem usa. Por isso ela vem com a faixa em que a sua nota pode cair, e a faixa aperta conforme você responde mais questões.',
  ],
  [
    'Já pago cursinho, preciso disso?',
    'O cursinho dá a matéria inteira para a turma inteira. O Prepara acha o pedaço que está derrubando a sua nota, e um ajuda o outro.',
  ],
  [
    'E se eu só tiver 20 minutos por dia?',
    'O plano cabe em 20 minutos e começa pelo que mais rende ponto. No dia em que nem isso der, o que faltou vai para os outros.',
  ],
  [
    'A IA inventa resposta?',
    'Toda resposta vem com a fonte aberta do lado, que pode ser o edital, a aula ou a questão, e você confere na hora.',
  ],
  [
    'Serve para Fuvest, Unicamp e Provão Paulista?',
    'Serve. Você diz qual prova vai fazer, e as questões, a redação e o plano seguem ela. Dá para estudar para mais de uma.',
  ],
];
export const htmlDuvidas = () => `<section class="secao duvidas" id="duvidas"><div class="miolo du-grade">
  <h2>Antes que você pergunte.</h2>
  <div class="du-lista">${perguntas()
    .map(([p, r]) => `<details><summary><span>${p}</span>${icone('mais')}</summary><p>${r}</p></details>`)
    .join('')}</div></div></section>`;

// A lista de quem passou, que é onde a pessoa quer se achar. Os outros nomes são só o lugar deles.
const LINHAS = [62, 48, 71, 55, 0, 66, 44, 58];
const lista = `<div class="fi-lista" aria-hidden="true"><ol>${LINHAS.map((w, i) => (w ? `<li><i style="--w:${w}"></i><i style="--w:${26 + ((i * 7) % 13)}"></i></li>` : '<li class="eu"><b>Seu nome</b><span>aprovado</span></li>')).join('')}</ol><svg class="fi-mao" viewBox="0 0 10 10">${em(0, 0, 52, marcador(150))}${mao(62, 78, 34)}</svg>${mico('so', { olhos: 'feliz', boca: 'riso' })}</div>`;
// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export const htmlFim = (entradas = '') => `<section class="secao fim"><div class="miolo">
  <div class="fi-grade"><div><h2>Imagina encontrar seu nome na lista de aprovados.</h2><p class="lead">${aberto() ? 'Por enquanto, entre na lista de espera. A gente te avisa por e-mail assim que o Prepara abrir.' : 'Deixe o seu e-mail, e a gente te chama assim que abrir uma vaga.'}</p>
    <div class="fi-inscreve">${htmlLista()}</div></div>${lista}</div>
  <footer class="rodape"><p class="fi-marca">${marca()}<b>Da primeira dúvida ao primeiro semestre.</b></p>${entradas}<p class="fi-aviso">O Prepara é independente e não tem ligação com o Inep nem com as universidades. As notas mostradas aqui são estimativas.</p></footer></div></section>`;

// Cada pergunta abre e fecha andando, uma de cada vez.
export function ligaFim(main, sinal) {
  const lista = main.querySelector('.du-lista'),
    itens = [...lista.children];
  chega(main.querySelector('.fi-lista'), sinal, undefined, '0px 0px -25%');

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
