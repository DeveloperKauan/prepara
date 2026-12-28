// O fim da página: as perguntas, a oferta de Founder com o último formulário e o rodapé.
import { micoCorpo, micoFigurinha, micoRosto } from './mico.js';
import { beira, folhas } from './cenario.js';
import { icone } from './icones.js';
import { htmlLista } from './formulario.js';
import { LUGARES, equipe } from './lista.js';
import { restam, aberto, esc } from './dados.js';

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
  <div class="du-lado"><h2>Antes que você pergunte</h2>${micoCorpo('joia')}</div>
  <div class="du-lista">${perguntas()
    .map(
      ([p, r]) =>
        `<details name="duvida"><summary><span>${p}</span><i aria-hidden="true"></i></summary><p>${r}</p></details>`,
    )
    .join('')}</div></div></section>`;

const ganhos = [
  ['chave', 'Entra antes e recebe novidades só de Founder'],
  ['etiqueta', 'Paga menos, com desconto de fundador'],
  ['balao', 'Fala direto com quem faz o Prepara'],
  ['selo', 'Usa o selo 1ST no perfil, na carteira e no Ranking'],
  ['estrela', 'Escolhe entre 7 temas e 6 ícones pro nome, e muda até o ícone do app'],
];
const doNome = ['fogo', 'foguete', 'cerebro', 'raio', 'alvo'];
// Folhas dos dois lados do Mico, como os louros de quem chegou primeiro.
const LOUROS = folhas([
  ['curta', -60, 60, -146, 0.86, 'ciano'],
  ['curta', 60, 60, -34, 0.86, 'ciano'],
  ['curta', -50, 110, -176, 0.66, 'brasa'],
  ['curta', 50, 110, -4, 0.66, 'brasa'],
]);
const founder = () => `<section class="founder" id="founder">${beira('sol', 14)}<div class="miolo fo-grade">
  <div class="fo-texto"><h2>Os ${LUGARES} primeiros viram Founder</h2><p>Só até o lançamento, dia 15/01</p>
    <div class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${['dias', 'horas', 'min', 'seg'].map((n) => `<span><b>00</b><small>${n}</small></span>`).join('')}</div></div>
  <div class="fo-mico">${micoFigurinha('founder', '', LOUROS)}</div>
  <div class="fo-ganhos"><ul>${ganhos.map(([i, t]) => `<li>${icone(i)}<span>${t}</span></li>`).join('')}</ul><p aria-hidden="true">${doNome.map((i) => icone(i)).join('')}${micoRosto({ olhos: 'feliz', boca: 'riso' })}</p></div></div></section>`;
const convite = () =>
  `<section class="founder" id="founder">${beira('sol', 14)}<div class="miolo fo-texto"><h2>Falta só o seu e-mail</h2><p>A gente te chama assim que abrir uma vaga</p></div></section>`;

// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export const htmlFim = (entradas = '') => `${aberto() ? founder() : convite()}
  <div class="fecho">${beira('mar', 12)}<div class="miolo"><h3>Guarda o seu lugar</h3>${htmlLista(aberto() ? `É grátis, sem cartão, e os ${LUGARES} lugares são por ordem de chegada` : undefined)}
  <footer class="rodape">${entradas}</footer></div></div>`;

// A contagem é até a data do lançamento, de verdade, e a oferta some quando ela chega.
export function ligaFim(main, sinal) {
  const numeros = [...main.querySelectorAll('.fo-relogio b')];
  if (!numeros.length) return;
  const conta = () => {
    const r = restam();
    [r.d, r.h, r.m, r.s].forEach((v, i) => {
      const s = String(v).padStart(2, '0');
      if (numeros[i].textContent !== s) numeros[i].textContent = s;
    });
  };
  conta();
  const relogio = setInterval(conta, 1000);
  sinal.addEventListener('abort', () => clearInterval(relogio));
}
