// A abertura: a dor, a promessa e o e-mail na primeira tela. Embaixo, o Mico estuda e a IA lê o que está acontecendo.
// A segunda metade do título troca sozinha, e a pose e as leituras trocam junto.
import { corpo, poses } from './mico.js';
import { caneca, livros, luminaria } from './mesa.js';
import { icone, marca } from './icones.js';
import { ENTRAR_CURTO, htmlLista } from './formulario.js';
import { aoVer, calmo } from './movimento.js';
import { olhem, vivo } from './vivo.js';
import { LUGARES } from './lista.js';
import { aberto, esc } from './dados.js';

const SECOES = [
  ['nota', 'Sua nota'],
  ['como-funciona', 'Como funciona'],
  ['ia', 'IA'],
  ['recursos', 'Recursos'],
  ['comunidade', 'Comunidade'],
  ['duvidas', 'Dúvidas'],
];
// Quem já usou o app encontra no canto o caminho de volta. Quem chega agora encontra a lista.
export const htmlTopo = (volta) => `<header class="topo"><div class="topo-linha">
  <a class="topo-marca" href="#inicio" aria-label="Prepara, início">${marca()}</a>
  <nav aria-label="Nesta página">${SECOES.map(([id, nome]) => `<a href="#${id}">${nome}</a>`).join('')}</nav>
  ${volta ? `<a class="bt pequeno" href="#${volta[0]}">${esc(volta[1])}</a>` : `<button type="button" class="bt pequeno" data-entrar>${ENTRAR_CURTO}</button>`}</div></header>`;

// O que vem depois de "Descubra por que você", a pose do Mico em mico.js e o que a IA percebe naquela hora.
// Cada leitura é [x, y, título, detalhe]: o ponto do desenho que ela marca, na medida do Mico, e o texto.
export const ganchos = [
  {
    ...{ inicio: 'estuda tanto', fim: 'e a nota não sobe', pose: 'escreve' },
    leituras: [
      [-137, -262, '6 h de estudo hoje', '4 h foram em assuntos que você já domina'],
      [108, -56, '16 pontos perdidos', 'a cada questão fácil errada na última prova'],
    ],
  },
  {
    ...{ inicio: 'sabe a matéria', fim: 'e erra a questão', pose: 'confere' },
    leituras: [
      [-60, -74, 'A conta está certa', 'o desconto é mesmo de R$ 20'],
      [150, -232, 'A pergunta era outra', 'a questão queria o preço final'],
    ],
  },
  {
    ...{ inicio: 'fica entre duas', fim: 'e marca a errada', pose: 'duvida' },
    leituras: [
      [-137, -262, '3 trocas em 2 min', 'sempre entre a alternativa B e a D'],
      [128, -92, '7 de cada 10 trocas', 'tiraram você da certa'],
    ],
  },
  {
    ...{ inicio: 'revisa tudo', fim: 'e esquece na prova', pose: 'revisa' },
    leituras: [
      [-129, -66, '19 dias sem genética', 'a chance de lembrar caiu para 38%'],
      [142, -240, '12 min de revisão', 'hoje já trazem o assunto de volta'],
    ],
  },
  {
    ...{ inicio: 'monta a rotina', fim: 'e larga na quarta', pose: 'dorme' },
    leituras: [
      [-125, -262, '3 quartas em branco', 'nas três, o plano pedia 90 minutos'],
      [132, -178, 'Com 40 minutos', 'você cumpriu o plano todas as vezes'],
    ],
  },
  {
    ...{ inicio: 'acerta em casa', fim: 'e trava na prova', pose: 'nervoso' },
    leituras: [
      [-124, -176, '4 min na questão 3', 'que era a mais difícil da página'],
      [118, -176, '11 fáceis em branco', 'porque o tempo acabou antes'],
    ],
  },
];
const TROCA = 5200;
const gancho = ({ inicio, fim }, i) =>
  `<span class="gancho${i ? '' : ' on'}"><span class="linha"><b class="so-celular">você </b>${inicio}</span> <span class="linha">${fim}</span></span>`;
const titulo = () =>
  `<h1><span class="so-leitor">Descubra por que você ${ganchos[0].inicio} ${ganchos[0].fim}</span><span aria-hidden="true"><span class="ab-fixo">Descubra por que <span class="so-larga">você</span></span><span class="ganchos">${ganchos.map(gancho).join('')}</span></span></h1>`;

const leitura = ([x, y, diz, detalhe], lado) =>
  `<p class="leitura ${lado}" style="--x:${x};--y:${y}"><i class="anel"></i><span><b>${diz}</b>${detalhe}</span></p>`;
const leituras = ({ leituras: [a, b] }) => leitura(a, 'esq') + leitura(b, 'dir');

const objeto = (nome, caixa, desenho) => `<svg class="objeto ${nome}" viewBox="${caixa}">${desenho}</svg>`;
const PILHA = [
  [210, 34, 'p'],
  [190, 28, 'f', 12],
  [176, 32, 'c', -6],
  [150, 26, 'a', 22],
];
const FATOS = [
  ['200 aprovados', 'na nossa comunidade'],
  ['1.839 questões', 'do Enem de 2017 a 2026, por assunto e habilidade'],
  ['Nota pela TRI', 'o mesmo modelo que o Enem usa'],
  ['Quatro vestibulares', 'Enem, Fuvest, Unicamp e Provão Paulista'],
];
export const CUSTO = () =>
  aberto()
    ? `É grátis e sem cartão. Os ${LUGARES} primeiros entram como Founder, só até 15 de janeiro`
    : 'É grátis, sem cartão, e a confirmação chega na hora no seu e-mail';
export const htmlAbertura = () => `<section class="abertura" id="inicio">
  <div class="miolo ab-texto">${titulo()}
    <p class="lead">Com os mesmos acertos, a nota do Enem pode variar mais de 300 pontos. A IA do Prepara acha o que derruba a sua e monta o que estudar hoje</p>
    ${htmlLista(CUSTO())}</div>
  <div class="ab-cena" aria-hidden="true"><div class="ab-mesa"></div>
    ${objeto('livros', '-10 -124 236 128', livros(PILHA))}${objeto('caneca', '-42 -134 108 138', caneca())}${objeto('luminaria', '-60 -240 170 246', luminaria())}
    <svg class="mico ab-mico" viewBox="-300 -520 600 580">${corpo(poses[ganchos[0].pose])}</svg>
    <div class="leituras">${leituras(ganchos[0])}</div></div>
  <div class="ab-frente"><div class="miolo"><p class="ab-legenda">${icone('olho')}<span>Exemplo do que a IA percebe<span class="so-larga"> enquanto você estuda</span></span></p>
    <ul class="fatos">${FATOS.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div></div></section>`;

// Quando a pessoa vai para o e-mail, a troca para e o Mico acompanha a digitação.
export function ligaAbertura(main, sinal) {
  const secao = main.querySelector('.abertura'),
    mico = vivo(secao.querySelector('.ab-mico'), ganchos[0].pose, { sinal }),
    caixa = secao.querySelector('.ganchos'),
    frases = [...caixa.children],
    lidas = secao.querySelector('.leituras');
  let vez = 0,
    escrevendo = false,
    naTela = true;

  const acompanha = (campo) => {
    const r = campo.getBoundingClientRect();
    olhem(r.left + Math.min(r.width, 40 + campo.value.length * 9), r.top + r.height / 2, 5000);
  };
  secao.addEventListener(
    'focusin',
    (e) => {
      if (!e.target.matches('input')) return;
      escrevendo = true;
      mico.pose('espera');
      acompanha(e.target);
    },
    { signal: sinal },
  );
  secao.addEventListener('input', (e) => acompanha(e.target), { signal: sinal });
  secao.addEventListener(
    'focusout',
    () => {
      escrevendo = false;
      mico.pose(ganchos[vez].pose);
    },
    { signal: sinal },
  );
  // formulario.js conta o que aconteceu com o e-mail
  secao.addEventListener('lista', ({ detail }) => mico.gesto(detail), { signal: sinal });

  if (calmo()) return;
  aoVer(caixa, (ve) => (naTela = ve), sinal);
  let volta = 0;
  const relogio = setInterval(() => {
    if (!naTela || document.hidden || escrevendo) return;
    frases[vez].className = 'gancho ja';
    vez = (vez + 1) % ganchos.length;
    frases[vez].className = 'gancho on';
    mico.pose(ganchos[vez].pose);
    lidas.classList.add('sai');
    clearTimeout(volta);
    volta = setTimeout(() => {
      lidas.innerHTML = leituras(ganchos[vez]);
      lidas.classList.remove('sai');
    }, 420);
  }, TROCA);
  sinal.addEventListener('abort', () => {
    clearInterval(relogio);
    clearTimeout(volta);
  });
}
