// Perguntas e fechamento: a faixa com o nome da pessoa, pendurada na rua, e o último convite.
import { micoCorpo } from './mico.js';
import { beira, mata } from './cenario.js';
import { htmlLista } from './formulario.js';
import { provas, semanasAte, aberto, estado } from './dados.js';

const perguntas = () => [
  [
    'Quanto vai custar?',
    aberto()
      ? 'O preço sai no lançamento, dia 15/01. Entrar na lista não custa nada, e quem é Founder paga menos'
      : 'Entrar na lista não custa nada. O preço aparece antes de você assinar qualquer coisa',
  ],
  [
    'O que acontece depois que eu deixo o <span class="junto">e-mail?</span>',
    'Alguém da equipe te escreve para entender como você estuda e o que está te travando. Quando o Prepara abrir, você é avisado antes de todo mundo',
  ],
  [
    'Minha base é fraca. Dá tempo?',
    `Você começa do ponto em que erra hoje, mesmo que seja porcentagem. Faltam ${semanasAte('Enem')} semanas pro Enem, e o Prepara gasta elas no que mais pesa pra você`,
  ],
  [
    'Já pago cursinho. Por que mais um?',
    'O cursinho dá a matéria inteira pra turma inteira. O Prepara mostra qual pedaço dela está derrubando a sua nota, e aí você usa a aula que já paga',
  ],
  [
    'E se eu só tiver 20 minutos por dia?',
    'O estudo de hoje sai com 20 minutos. No dia em que der menos, a semana se ajeita',
  ],
  [
    'A IA inventa resposta?',
    'Toda resposta vem com o link do edital, da aula ou da questão de onde ela saiu, e você confere na hora',
  ],
  [
    'O que vocês fazem com o meu contato?',
    'A gente usa só para falar com você sobre o Prepara. Ninguém te liga pra vender, e você sai da lista quando quiser, é só responder o e-mail',
  ],
];
export const htmlDuvidas =
  () => `<section class="duvidas" id="duvidas">${beira('branco', 9)}<div class="miolo du-grade">
  <div class="du-lado"><h2>O que você deve estar pensando</h2>${micoCorpo('joia')}</div>
  <div class="du-lista">${perguntas()
    .map(
      ([p, r], i) =>
        `<details${i ? '' : ' open'}><summary><span>${p}</span><i aria-hidden="true"></i></summary><p>${r}</p></details>`,
    )
    .join('')}</div></div></section>`;

// A faixa de pano que a família pendura na rua quando alguém passa.
const pano = `<div class="fi-faixa"><svg viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M12 20-90-18M388 14 490-26M18 128-90 168M382 120 490 160"/><path class="fi-pano" d="M12 20Q120 44 210 36T388 14Q394 62 382 120 300 138 200 138T18 128Q6 74 12 20Z"/><path class="fi-dobra" d="M24 32Q34 48 34 66M30 116Q40 106 42 92M376 28Q364 42 364 60M370 110Q360 100 358 88"/></svg><b></b></div>`;
// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export function htmlFim(entradas = '') {
  const fontes = Object.entries(provas).map(([n, p]) => `<a href="${p.fonte}" target="_blank" rel="noopener">${n}</a>`);
  return `<section class="fim">${beira('ciano', 4)}${mata([
    ['curta', 'e', 16, 14, 1, 'longe'],
    ['costela', 'd', 34, -58, 1.05, 'sol'],
    ['larga', 'e', 66, -40, 1.1, 'brasa'],
    ['curta', 'd', 70, 200, 1],
  ])}
  <div class="miolo fi-texto"><h2>Já imaginou o seu nome na faixa?</h2><label class="fi-nome"><span class="so-leitor">Seu nome na faixa</span><input data-nome maxlength="16" placeholder="Escreve seu nome" autocomplete="given-name" enterkeyhint="done"></label></div>
  <div class="fi-rua" aria-hidden="true">${pano}${micoCorpo('pula', 'fi-mico')}</div>
  <div class="fi-lista">${beira('mar', 12)}<div class="miolo">${htmlLista()}</div></div></section>
  <footer class="rodape">${beira('fundo', 13)}<div class="miolo"><p class="ro-marca" aria-hidden="true">Prepara</p><div class="ro-linhas">${entradas}<p>As semanas até o Enem contam até a mesma época da última edição, e mudam quando a data oficial sair. Datas das últimas edições: ${fontes.join(', ')}</p></div></div></footer>`;
}
// O nome da pessoa entra na faixa enquanto ela digita, aqui ou no Ranking.
export function escreveFaixa(main) {
  const faixa = main.querySelector('.fi-faixa b');
  faixa.textContent = `${(estado.nome || '').split(' ')[0].slice(0, 14) || 'Você'} passou!`;
  faixa.style.setProperty('--letras', faixa.textContent.length);
}
