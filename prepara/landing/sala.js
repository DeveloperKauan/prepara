// A comunidade: uma sala de estudo com o cronômetro de cada um correndo.
// O da pessoa conta de verdade, desde que ela abriu a página. Os outros mostram como a sala vai ser.
import { cabeca, micoRosto } from './mico.js';
import { beira } from './cenario.js';
import { icone } from './icones.js';
import { botao, ENTRAR } from './formulario.js';
import { LUGARES } from './lista.js';
import { aberto, estado, esc } from './dados.js';

const CARAS = {
  foco: { boca: 'reta', olhar: [-0.3, 0.6] },
  calma: { boca: 'sorriso' },
  riso: { olhos: 'feliz', boca: 'riso' },
  forca: { olhos: 'forca', boca: 'onda' },
  nervo: { olhos: 'nervoso', boca: 'onda' },
  dorme: { olhos: 'dorme', boca: 'oh', ponta: 8 },
  susto: { olhos: 'curioso', boca: 'oh' },
};
// O que cada um estuda, os segundos no cronômetro, a cara e a cor do lugar. No celular aparecem os oito primeiros.
// As cores estão numa ordem em que vizinhos não se repetem, com qualquer número de colunas.
const COLEGAS = [
  ['Redação', 4981, 'foco', 'sol'],
  ['Física', 742, 'forca', 'ceu'],
  ['História', 1867, 'calma', 'brasa'],
  ['Química', 6310, 'nervo', 'ceu'],
  ['Biologia', 3125, 'riso', 'ciano'],
  ['Matemática', 9127, 'foco', 'sol'],
  ['Geografia', 2284, 'calma', 'ciano'],
  ['Inglês', 5406, 'riso', 'brasa'],
  ['Literatura', 1339, 'foco', 'ceu'],
  ['Ecologia', 7052, 'calma', 'sol'],
  ['Filosofia', 958, 'nervo', 'ceu'],
  ['Genética', 4170, 'riso', 'ciano'],
  ['Funções', 8643, 'forca', 'brasa'],
  ['Crase', 2716, 'calma', 'ciano'],
  ['Óptica', 3598, 'foco', 'brasa'],
  ['Sociologia', 1204, 'riso', 'sol'],
];
const DORMINHOCOS = [1, 6, 10];
const SONO = '5 minutinhos',
  ACORDA = 'Acordar quem disse ';
export const relogio = (s) =>
  [s / 3600, (s / 60) % 60, s % 60].map((v, i) => String(Math.floor(v)).padStart(i ? 2 : 1, '0')).join(':');

const cara = (nome) =>
  `<svg class="mico" viewBox="-24 -60 490 450" aria-hidden="true"><use href="#cara-${nome}"/></svg>`;
const lugar = ([materia, segundos, jeito, cor], i) => {
  const dorme = DORMINHOCOS.includes(i);
  return `<li class="lugar em-${cor}${dorme ? ' dorme' : ''}"><button type="button"${dorme ? '' : ' tabindex="-1"'}>${cara(dorme ? 'dorme' : jeito)}<span class="so-leitor">${dorme ? ACORDA : ''}</span><b>${dorme ? SONO : materia}</b><time>${relogio(segundos)}</time></button></li>`;
};
const partes = [
  ['sala', 'Sala do seu vestibular'],
  ['grupo', 'Grupo com seus amigos'],
  ['podio', 'Ranking da semana'],
];
export const htmlSala =
  () => `<section class="sala" id="comunidade">${beira('mar', 8)}<svg width="0" height="0" class="so-simbolos" aria-hidden="true">${Object.entries(
    CARAS,
  )
    .map(([nome, o]) => `<symbol id="cara-${nome}" overflow="visible">${cabeca(o)}</symbol>`)
    .join('')}</svg>
  <div class="miolo sa-grade">
  <div class="sa-texto"><h2>Aqui ninguém estuda sozinho</h2><p>Entra na sala, liga o cronômetro e vê quem está estudando agora. Dá até vergonha de pegar o celular</p></div>
  <div class="sa-turma"><ul aria-label="Exemplo de uma sala de estudo"><li class="sa-eu">${micoRosto({ boca: 'sorriso', olhar: [0, -0.4] })}<b></b><time>0:00:00</time></li>${COLEGAS.map(lugar).join('')}</ul>
  <p class="sa-nota">O seu cronômetro é de verdade, os outros são exemplo. Toca em quem dormiu pra acordar</p></div>
  <div class="sa-fim"><ul class="sa-partes">${partes.map(([i, t]) => `<li>${icone(i)}${t}</li>`).join('')}</ul>
  <p class="sa-prova"><b>200 aprovados</b> já são da nossa comunidade</p>${botao(ENTRAR, 'claro', 'type="button" data-entrar')}</div></div></section>`;

// Faz os cronômetros andarem. Quem dormiu fica parado até alguém tocar, e um tempo depois outro cochila.
// Devolve a função que arruma o lugar de quem entrou na lista.
export function ligaSala(main, sinal) {
  const sala = main.querySelector('.sala'),
    eu = sala.querySelector('.sa-eu'),
    lugares = [...sala.querySelectorAll('.lugar')],
    tempo = COLEGAS.map((c) => c[1]),
    voltas = [];
  let naTela = false,
    antes = performance.now(),
    proximo = 0;
  const muda = (i, texto, jeito, dorme) => {
    const l = lugares[i];
    clearTimeout(voltas[i]);
    l.classList.toggle('dorme', dorme);
    l.firstChild.tabIndex = dorme ? 0 : -1;
    l.querySelector('span').textContent = dorme ? ACORDA : '';
    l.querySelector('b').textContent = texto;
    l.querySelector('use').setAttribute('href', `#cara-${jeito}`);
  };
  const responde = (i, texto, jeito) => {
    muda(i, texto, jeito, false);
    voltas[i] = setTimeout(() => muda(i, COLEGAS[i][0], COLEGAS[i][2], false), 1700);
  };
  const cochila = () => {
    // só cochila quem aparece na tela e está acordado
    for (let n = 0; n < COLEGAS.length; n++) {
      proximo = (proximo + 5) % COLEGAS.length;
      const l = lugares[proximo];
      if (l.offsetWidth && !l.classList.contains('dorme')) return muda(proximo, SONO, 'dorme', true);
    }
  };
  const passa = () => {
    const agora = performance.now(),
      d = (agora - antes) / 1000;
    antes = agora;
    lugares.forEach((l, i) => {
      if (!l.classList.contains('dorme')) tempo[i] += d;
    });
    if (!naTela) return;
    eu.lastElementChild.textContent = relogio(agora / 1000);
    lugares.forEach((l, i) => (l.firstChild.lastElementChild.textContent = relogio(tempo[i])));
  };
  sala.addEventListener(
    'click',
    (e) => {
      const l = e.target.closest('.lugar'),
        i = lugares.indexOf(l);
      if (i < 0) return;
      if (!l.classList.contains('dorme')) return responde(i, 'Tô estudando', 'nervo');
      responde(i, 'Acordei', 'susto');
      setTimeout(cochila, 6000);
    },
    { signal: sinal },
  );
  const olho = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    passa();
  });
  olho.observe(sala);
  const bate = setInterval(passa, 1000);
  sinal.addEventListener('abort', () => {
    clearInterval(bate);
    voltas.forEach(clearTimeout);
    olho.disconnect();
  });
  const senta = () => {
    eu.classList.toggle('entrou', Boolean(estado.email));
    const primeiro = estado.email && aberto() && !(estado.lugar > LUGARES);
    eu.querySelector('b').innerHTML =
      `${esc((estado.nome || 'Você').split(' ')[0].slice(0, 12))}, nesta página${primeiro ? ' <em>1ST</em>' : ''}`;
  };
  senta();
  return senta;
}
