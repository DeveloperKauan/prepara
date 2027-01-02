// A comunidade: a pessoa diz com o que sonha e vê a sala de quem sonha igual, com o Ranking da semana do lado.
// O cronômetro dela conta de verdade, desde que ela abriu a página. As outras pessoas são exemplo de como a sala vai ser.
import { mico } from './mico.js';
import { icone } from './icones.js';
import { SONHOS, ehFounder } from './formulario.js';
import { aoVer, calmo } from './movimento.js';
import { estado, esc, guarda } from './dados.js';

export const relogio = (s) =>
  [s / 3600, (s / 60) % 60, s % 60].map((v, i) => String(Math.floor(v)).padStart(i ? 2 : 1, '0')).join(':');

// Quem está na sala de cada sonho: [nome, onde quer estudar].
export const SALAS = {
  Medicina: [['Lara', 'USP'], ['Téo', 'Unicamp'], ['Isa', 'UFSCar'], ['Caio', 'Unesp'], ['Nanda', 'UFMG'], ['Davi', 'Unifesp'], ['Bel', 'UERJ']],
  Direito: [['Júlia', 'USP'], ['Otávio', 'UERJ'], ['Malu', 'Unesp'], ['Breno', 'UFPR'], ['Clara', 'UFBA'], ['Igor', 'UFMG'], ['Rosa', 'UFC']],
  Engenharia: [['Manu', 'Unicamp'], ['Vitor', 'UFSCar'], ['Duda', 'UFSC'], ['Léo', 'USP'], ['Carol', 'UFRJ'], ['Enzo', 'Unesp'], ['Gui', 'UTFPR']],
  Psicologia: [['Nina', 'USP'], ['Lucas', 'UFMG'], ['Tati', 'UFSCar'], ['Bia', 'Unesp'], ['Ju', 'UnB'], ['Miguel', 'UFPE'], ['Ana', 'UFRN']],
  Computação: [['Sofia', 'Unicamp'], ['Hugo', 'USP'], ['Lívia', 'UFPE'], ['André', 'UFABC'], ['Mel', 'UFCG'], ['Pedro', 'UFSCar'], ['Ravi', 'UFRGS']],
  'Ainda não sei': [['Gabi', 'biologia ou moda'], ['Samuel', 'gosta de história'], ['Cecília', 'quer mudar de cidade'], ['Theo', 'está no 2º ano'], ['Iara', 'direito ou letras'], ['Nico', 'só sabe que é exatas'], ['Alice', 'trocou três vezes']],
};
// Os segundos de cada cadeira. Quem está em pausa não conta, e a pausa passa de um para o outro de tempos em tempos.
const TEMPOS = [4981, 742, 1867, 6310, 3125, 9127, 2284],
  PAUSA = 'em pausa';
const cadeira = ([nome, onde], i, pausa) =>
  `<li${i === pausa ? ' class="pausa"' : ''} style="--s:${TEMPOS[i] % 60}"><i aria-hidden="true">${nome[0]}</i><b>${nome}</b><span>${onde}</span><time>${i === pausa ? PAUSA : relogio(TEMPOS[i])}</time></li>`;
const eu = `<li class="sa-eu"><i aria-hidden="true">${mico('le')}</i><b></b><span></span><time>0:00:00</time></li>`;

const RANKING = [
  ['Bia', '14h20'],
  ['Você', '13h45', 'eu'],
  ['Rafa', '13h10'],
  ['Léo', '11h05'],
  ['Duda', '9h30'],
  ['Nina', '8h50'],
  ['Caio', '8h15'],
];
const INICIO = SONHOS[0];
export const htmlSala = () => `<section class="secao comunidade" id="comunidade"><div class="miolo">
  <header class="cabeca par"><h2>Tem mais gente sonhando com a mesma coisa que você.</h2><p class="lead">Escolha o curso que você quer fazer e conheça uma sala de estudo. No ranking da semana, cada minuto de estudo conta.</p></header>
  <div class="co-grade">
    <div class="sala"><fieldset class="escolha sa-sonhos"><legend>Com o que você sonha?</legend>${SONHOS.map((s) => `<label><input type="radio" name="sa-sonho" value="${s}"${s === INICIO ? ' checked' : ''}><span>${s}</span></label>`).join('')}</fieldset>
      <ul class="sa-cadeiras" aria-label="Exemplo de uma sala de estudo">${eu}${SALAS[INICIO].map((p, i) => cadeira(p, i, 2)).join('')}</ul>
      <p class="sa-nota">Sala de exemplo. Só o seu cronômetro está contando de verdade.</p></div>
    <div class="ranking"><h3>Ranking da semana</h3><p>Vale a hora de estudo, não a nota, então dá para subir desde a primeira semana.</p>
      <ol aria-label="Exemplo de Ranking">${RANKING.map(([nome, horas, classe = '']) => `<li class="${classe}"><b>${nome}</b><time>${horas}</time></li>`).join('')}</ol></div></div>
  <p class="aprovados"><b>200</b><span>aprovados já são da nossa comunidade.</span></p></div></section>`;

// Faz os cronômetros andarem e devolve a função que arruma o lugar de quem entrou na lista.
export function ligaSala(main, sinal) {
  const secao = main.querySelector('.comunidade'),
    lista = secao.querySelector('.sa-cadeiras'),
    lugar = lista.querySelector('.sa-eu'),
    meu = lugar.querySelector('time'),
    tempo = [...TEMPOS];
  let sonho = INICIO,
    naTela = false,
    antes = performance.now(),
    batidas = 0,
    pausa = 2;
  const outros = () => [...lista.children].slice(1);

  const senta = () => {
    const nome = (estado.nome || 'Você').split(' ')[0].slice(0, 12);
    lugar.querySelector('b').innerHTML = `${esc(nome)}${ehFounder() ? `<em>${icone('selo')}1ST</em>` : ''}`;
    lugar.querySelector('span').textContent = 'aqui agora';
  };
  const abre = (qual) => {
    sonho = qual;
    lista.replaceChildren(lugar);
    lista.insertAdjacentHTML('beforeend', SALAS[qual].map((p, i) => cadeira(p, i, pausa)).join(''));
    if (!calmo())
      outros().forEach((li, i) =>
        li.animate([{ opacity: 0, transform: 'translateY(10px)' }, {}], { duration: 320, delay: 40 * i, easing: 'cubic-bezier(.22,.9,.24,1)', fill: 'backwards' }),
      );
    passa();
  };
  const passa = () => {
    const agora = performance.now(),
      d = (agora - antes) / 1000;
    antes = agora;
    tempo.forEach((_, i) => i !== pausa && (tempo[i] += d));
    if (!naTela) return;
    meu.textContent = relogio(agora / 1000);
    lugar.style.setProperty('--s', Math.floor(agora / 1000) % 60);
    const gente = outros();
    if (!calmo() && ++batidas % 7 === 0) {
      gente[pausa].classList.remove('pausa');
      pausa = (pausa + 3) % gente.length;
      gente[pausa].classList.add('pausa');
    }
    gente.forEach((li, i) => {
      li.querySelector('time').textContent = i === pausa ? PAUSA : relogio(tempo[i]);
      li.style.setProperty('--s', Math.floor(tempo[i]) % 60);
    });
  };
  secao.addEventListener(
    'change',
    (e) => {
      if (e.target.name !== 'sa-sonho') return;
      // o sonho escolhido aqui já vai preenchido na pergunta depois da inscrição
      guarda({ sonho: e.target.value });
      abre(e.target.value);
    },
    { signal: sinal },
  );
  aoVer(
    secao.querySelector('.sala'),
    (ve) => {
      naTela = ve;
      passa();
    },
    sinal,
  );
  const bate = setInterval(passa, 1000);
  sinal.addEventListener('abort', () => clearInterval(bate));
  if (SALAS[estado.sonho] && estado.sonho !== sonho) {
    secao.querySelector(`[value="${estado.sonho}"]`).checked = true;
    abre(estado.sonho);
  }
  senta();
  return senta;
}
