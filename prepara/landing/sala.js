// A comunidade: a sala de estudo com a luz de cada mesa, o Ranking da semana e quem já passou.
// O cronômetro da pessoa conta de verdade, desde que ela abriu a página. As outras mesas mostram como a sala vai ser.
import { corpo, poses } from './mico.js';
import { icone } from './icones.js';
import { aoVer, calmo, chega } from './movimento.js';
import { vivo } from './vivo.js';
import { LUGARES } from './lista.js';
import { aberto, estado, esc } from './dados.js';

export const relogio = (s) =>
  [s / 3600, (s / 60) % 60, s % 60].map((v, i) => String(Math.floor(v)).padStart(i ? 2 : 1, '0')).join(':');

// Os segundos de cada mesa. As de EM_PAUSA estão com a luz apagada, e uma troca com outra de tempos em tempos.
const MESAS = [4981, 742, 1867, 6310, 3125, 9127, 2284, 5406],
  EM_PAUSA = [2, 5];
const PAUSA = 'pausa';
// A luminária pendurada, a luz que cai dela e o livro aberto na mesa.
const LUZ =
  '<svg viewBox="0 0 120 112" aria-hidden="true"><path class="sa-luz" d="M38 34H82L116 102H4Z"/><path class="sa-fio" d="M60 0V14M6 102H114"/><path class="sa-cupula" d="M50 14H70L86 34H34Z"/><path class="sa-livro" d="M60 96C52 90 41 89 31 92V80C41 77 52 78 60 84C68 78 79 77 89 80V92C79 89 68 90 60 96Z"/><path class="sa-dobra" d="M60 84V96"/></svg>';
const mesa = (s, i) => {
  const pausa = EM_PAUSA.includes(i);
  return `<li class="mesa${pausa ? ' pausa' : ''}" style="--i:${i}">${LUZ}<span>${pausa ? PAUSA : relogio(s)}</span></li>`;
};
// A mesa da pessoa. A luz desce da luminária até a frente da mesa, e o tampo é a parte dela que está iluminada.
const CAIXA = '-300 -650 600 710',
  comTampo = (p) => ({ ...p, tampo: '<path class="tampo" d="M-258 -40H258L292 60H-292Z"/>' });
const eu = `<li class="sa-eu"><div class="sa-foco" aria-hidden="true"><svg viewBox="${CAIXA}"><defs><linearGradient id="sa-cai" x2="0" y2="1"><stop stop-color="#a5f1fa"/><stop offset="1" stop-color="#6ea8ff"/></linearGradient></defs><path fill="url(#sa-cai)" d="M-84 -562H84L292 60H-292Z"/><path class="sa-fio" d="M0 -650V-616"/><path class="sa-cupula" d="M-36 -616H36L96 -562H-96Z"/></svg>
  <svg class="mico" viewBox="${CAIXA}">${corpo(comTampo(poses.escreve))}</svg></div><b></b><time>0:00:00</time></li>`;

// A pessoa sobe do quarto para o segundo lugar quando o Ranking aparece.
const RANKING = [
  ['Bia', '14h20'],
  ['Você', '13h45', 'eu'],
  ['Rafa', '13h10'],
  ['Léo', '11h05'],
  ['Duda', '9h30'],
  ['Nina', '8h50'],
  ['Caio', '8h15'],
  ['Manu', '7h40'],
];
export const htmlSala = () => `<section class="secao junta comunidade" id="comunidade"><div class="miolo">
  <header class="cabeca"><h2>Aqui ninguém estuda sozinho</h2><p class="lead">Tem sala de estudo, grupo e Ranking da semana, dá até vergonha de pegar o celular</p></header>
  <div class="co-grade"><div class="co-fila fila" role="group" aria-label="Sala de estudo e Ranking">
    <div class="quadro sala"><h3>Sala de estudo</h3><p>Você liga o cronômetro, e a sua luz acende para a turma</p>
      <ul class="sa-mesas" aria-label="Exemplo de uma sala de estudo">${eu}${MESAS.map(mesa).join('')}</ul>
      <p class="sa-nota">Sala de exemplo. Só o seu cronômetro está contando de verdade</p></div>
    <div class="quadro ranking"><h3>Ranking da semana</h3><p>Vale a hora de estudo, não a nota, então dá para subir desde a primeira semana</p>
      <ol aria-label="Exemplo de Ranking">${RANKING.map(([nome, horas, classe = '']) => `<li class="${classe}"><b>${nome}</b><time>${horas}</time></li>`).join('')}</ol></div></div>
    <p class="quadro aprovados"><b>200</b><span>aprovados já são da nossa comunidade</span></p>
  </div></div></section>`;

// Faz os cronômetros andarem e devolve a função que arruma o lugar de quem entrou na lista.
export function ligaSala(main, sinal) {
  const sala = main.querySelector('.sala'),
    lugar = sala.querySelector('.sa-eu'),
    meu = lugar.querySelector('time'),
    mesas = [...sala.querySelectorAll('.mesa')],
    tempo = [...MESAS],
    mico = vivo(lugar.querySelector('.mico'), 'escreve', { sinal, veste: comTampo });
  let naTela = false,
    antes = performance.now(),
    batidas = 0,
    vez = 0;
  const troca = () => {
    const acende = mesas.find((m) => m.classList.contains('pausa'));
    do vez = (vez + 3) % mesas.length;
    while (mesas[vez].classList.contains('pausa'));
    acende.classList.remove('pausa');
    mesas[vez].classList.add('pausa');
    mesas[vez].querySelector('span').textContent = PAUSA;
  };
  const passa = () => {
    const agora = performance.now(),
      d = (agora - antes) / 1000;
    antes = agora;
    mesas.forEach((m, i) => {
      if (!m.classList.contains('pausa')) tempo[i] += d;
    });
    if (!naTela) return;
    meu.textContent = relogio(agora / 1000);
    if (!calmo() && ++batidas % 6 === 0) troca();
    mesas.forEach((m, i) => {
      if (!m.classList.contains('pausa')) m.querySelector('span').textContent = relogio(tempo[i]);
    });
  };
  aoVer(
    sala,
    (ve) => {
      naTela = ve;
      passa();
    },
    sinal,
  );
  const bate = setInterval(passa, 1000);
  sinal.addEventListener('abort', () => clearInterval(bate));
  chega(sala, sinal);
  chega(main.querySelector('.ranking'), sinal, undefined, '0px 0px -30%');

  const senta = () => {
    const founder = estado.email && aberto() && !(estado.lugar > LUGARES);
    lugar.querySelector('b').innerHTML =
      `${esc((estado.nome || 'Você').split(' ')[0].slice(0, 12))}, nesta página${founder ? `<i>${icone('selo')}1ST</i>` : ''}`;
    if (estado.email) mico.pose('comemora');
  };
  senta();
  return senta;
}
