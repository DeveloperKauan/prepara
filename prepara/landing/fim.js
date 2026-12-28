// O fim da página: as perguntas, a oferta de Founder com o último formulário e o rodapé.
import { micoCorpo } from './mico.js';
import { beira } from './cenario.js';
import { htmlFounder } from './founder.js';
import { htmlLista } from './formulario.js';
import { ABRE, calmo, cena, palavras } from './movimento.js';
import { vivo } from './vivo.js';
import { LUGARES, equipe } from './lista.js';
import { aberto, esc } from './dados.js';

const perguntas = () => [
  [
    'Quanto custa?',
    aberto()
      ? 'Entrar na lista é de graça. O preço sai no lançamento, dia 15/01, e Founder paga menos'
      : 'Entrar na lista é de graça. O preço aparece antes de você assinar qualquer coisa',
  ],
  [
    'O que chega no meu <span class="junto">e-mail?</span>',
    'A confirmação da pré-inscrição, na hora. Depois alguém da equipe te escreve para saber como você estuda e o que está te travando. Para sair da lista, é só responder',
  ],
  [
    'Já pago cursinho, preciso disso?',
    'O cursinho dá a matéria inteira pra turma inteira. O Prepara acha o pedaço que está derrubando a sua nota',
  ],
  [
    'E se eu só tiver 20 minutos por dia?',
    'O estudo de hoje cabe em 20 minutos. No dia em que nem isso der, o que faltou vai pros outros',
  ],
  [
    'A IA inventa resposta?',
    'Toda resposta vem com o link do edital, da aula ou da questão de onde saiu, e você confere na hora',
  ],
  ...(equipe.length
    ? [
        [
          'Quem faz o Prepara?',
          equipe
            .map(
              (p) =>
                `<span class="du-gente"><b>${esc(p.nome)}</b> ${esc(p.detalhe)}${p.exemplo ? ' <span class="exemplo">Exemplo</span>' : ''}</span>`,
            )
            .join(''),
        ],
      ]
    : []),
];
export const htmlDuvidas =
  () => `<section class="duvidas" id="duvidas">${beira('branco', 9)}<div class="miolo du-grade">
  <div class="du-lado"><h2>${palavras('Antes que você pergunte')}</h2><div class="du-mico">${micoCorpo('joia')}</div></div>
  <div class="du-lista">${perguntas()
    .map(
      ([p, r], i) =>
        `<details style="--i:${i}"><summary><span>${p}</span><i aria-hidden="true"></i></summary><p>${r}</p></details>`,
    )
    .join('')}</div></div></section>`;

const convite = () =>
  `<section class="founder" id="founder">${beira('sol', 14)}<div class="miolo fo-texto"><h2>${palavras('Falta só o seu e-mail')}</h2><p>A gente te chama assim que abrir uma vaga</p></div></section>`;

// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export const htmlFim = (entradas = '') => `${aberto() ? htmlFounder() : convite()}
  <div class="fecho">${beira('mar', 12)}<div class="miolo"><h3>Guarda o seu lugar</h3>${htmlLista(aberto() ? `É grátis, sem cartão, e os ${LUGARES} lugares são por ordem de chegada` : undefined)}
  <footer class="rodape">${entradas}</footer></div></div>`;

// Cada pergunta abre e fecha andando, e o Mico tem uma cara para cada resposta.
const REACOES = ['festa', 'acena', 'seila', 'valeu', 'susto', 'acena'];
export function ligaFim(main, sinal) {
  const secao = main.querySelector('.duvidas'),
    itens = [...secao.querySelectorAll('details')],
    mico = vivo(secao.querySelector('.du-mico .mico'), 'joia', { sinal });
  const anda = (d, abre) => {
    const de = d.offsetHeight;
    d.getAnimations().forEach((a) => a.cancel());
    d.classList.toggle('abriu', abre);
    d.open = true;
    const ate = abre
      ? d.offsetHeight
      : d.firstElementChild.offsetHeight + parseFloat(getComputedStyle(d).borderTopWidth);
    d.style.overflow = 'clip';
    d.animate([{ height: `${de}px` }, { height: `${ate}px` }], ABRE).onfinish = () => {
      d.style.overflow = '';
      d.open = abre;
    };
  };
  secao.addEventListener(
    'click',
    (e) => {
      const d = e.target.closest('summary')?.parentNode;
      if (!d) return;
      const abre = !d.classList.contains('abriu');
      mico.pose(abre ? REACOES[itens.indexOf(d) % REACOES.length] : 'joia');
      if (abre) mico.fala(1.4);
      if (calmo()) return void d.classList.toggle('abriu', abre);
      e.preventDefault();
      for (const o of itens) if (o !== d && o.classList.contains('abriu')) anda(o, false);
      anda(d, abre);
    },
    { signal: sinal },
  );
  cena(secao.querySelector('.du-grade'), sinal);
}
