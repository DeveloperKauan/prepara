// A demonstração da primeira dobra: uma questão de verdade, a alternativa errada e o que o Prepara faz com ela.
// A questão é a 70 da primeira fase da Fuvest 2025, prova V1, com o Progressão aritmética. O gabarito oficial é A.
// Cada passo diz o que está na tela, e o CSS faz o resto. Nada depende da animação: tocando nas partes dá para ver tudo parado.
import { arte, icone } from './icones.js';
import { em, mao, marcador } from './mico.js';
import { agente } from './turma.js';
import { anima, aoVer, calmo } from './movimento.js';

// Uma conta como ela sai impressa: conta('b_{n+1} = b_n + a_n'). As letras vão em itálico, e _ desce para o índice.
export const conta = (t) =>
  `<span class="m">${t.replace(/([abnr])(′?)(?:_(?:\{([^}]+)\}|(\w)))?/g, (_, letra, linha, varios, um) => {
    const desce = varios ?? um;
    return `<i>${letra}</i>${linha}${desce ? `<sub>${desce.replace('n', '<i>n</i>')}</sub>` : ''}`;
  })}</span>`;
const LETRAS = [
  ['A', "r′ = a_1"],
  ['B', "r′ = 2a_1"],
  ['C', 'r′ = r'],
  ['D', 'r′ = 2r'],
  ['E', 'r′ = b_1 − a_1'],
];

// As partes que a pessoa pode escolher, com o que cada uma conta para quem usa leitor de tela.
const PARTES = [
  ['A questão', 'Numa questão da Fuvest sobre progressão aritmética, a pessoa marca a alternativa C, que está errada'],
  ['O detalhe', 'O Cogui marca duas partes do enunciado e diz: Viu esse tracinho aqui? A questão pede a razão da segunda sequência'],
  ['A conta', 'Ele mostra que cada salto da segunda sequência é um termo da primeira. Como os saltos são iguais, a razão dela é o primeiro termo, alternativa A'],
  ['O caderno', 'A questão vira uma anotação no caderno de erros. Cogui: Anotei o motivo. Ela volta na quinta, antes de você esquecer'],
  ['O seu dia', 'O Mico diz: Encaixei duas questões no treino de hoje. Crase ficou pra amanhã. O plano do dia se reorganiza e um assunto vai para amanhã'],
  ['A próxima', 'Sua próxima questão depende da sua última resposta'],
];
// [parte, segundos, o que está na tela]. troca pede para a frase do título mudar.
const PASSOS = [
  [0, 1.5, 'questao aluno'],
  [0, 1.7, 'questao aluno marcou'],
  [1, 0.9, 'questao marcou cogui'],
  [1, 1.6, 'questao marcou cogui fala1 grifo1'],
  [1, 3.4, 'questao marcou cogui fala1 grifo1 grifo2'],
  [2, 3.8, 'marcou cogui fala2 conta', 'troca'],
  [2, 4.8, 'marcou cogui fala3 conta iguais certa'],
  [3, 4.4, 'caderno cogui fala4', 'troca'],
  [4, 1.1, 'dia mico'],
  [4, 5, 'dia mico fala5 mudou', 'troca'],
  [5, 6.4, 'caminhos', 'troca'],
];

const letra = ([l, c]) => `<li data-l="${l}"><b>${l}</b>${conta(c)}</li>`;
const questao = `<div class="de-tela de-questao"><p class="de-enunciado">${conta('(a_n)')} é uma PA de razão ${conta('r')}. A sequência ${conta('(b_n)')} começa em ${conta('b_1')} e segue ${conta('b_{n+1} = b_n + a_n')}. Se <mark class="de-grifo2">${conta('(b_n)')}</mark> também é uma PA, de razão <mark class="de-grifo1">${conta('r′')}</mark>, então:</p>
  <ol class="de-letras">${LETRAS.map(letra).join('')}<li class="de-dedo"></li></ol></div>`;

// A escada: cada degrau é um termo de (b_n), e o salto até o próximo é o termo de (a_n).
// Os saltos começam diferentes e ficam iguais. --desce é quanto cada peça está fora do lugar antes disso.
const X = [30, 146, 262, 378],
  Y = 196,
  IGUAL = 50,
  SALTOS = [28, 52, 70];
const alturas = (saltos) => saltos.reduce((ys, s) => [...ys, ys.at(-1) - s], [Y]);
const [ANTES, DEPOIS] = [SALTOS, [IGUAL, IGUAL, IGUAL]].map(alturas);
const LARGO = 440,
  ALTO_ESCADA = 236;
const rotulo = (x, y, desce, classe, texto) =>
  `<p class="${classe}" style="left:${((x / LARGO) * 100).toFixed(2)}%;top:${((y / ALTO_ESCADA) * 100).toFixed(2)}%;--desce:${desce.toFixed(1)}">${conta(texto)}</p>`;
const degraus = X.map((x, i) => {
  const desce = ANTES[i] - DEPOIS[i];
  return [
    `<g style="--desce:${desce}px"><path class="de-chao" d="M${x} ${DEPOIS[i]}H${x + (i < 3 ? 116 : 44)}"/><circle cx="${x}" cy="${DEPOIS[i]}" r="6.5"/></g>`,
    rotulo(x - 9, DEPOIS[i] - 24, desce, 'de-termo', `b_${i + 1}`),
  ];
});
const saltos = SALTOS.map((s, i) => {
  const x = X[i + 1],
    meio = DEPOIS[i] - IGUAL / 2,
    desce = ANTES[i] - s / 2 - meio;
  return [
    `<path class="de-salto" style="--desce:${desce}px;--estica:${(s / IGUAL).toFixed(3)};transform-origin:${x}px ${meio}px" d="M${x} ${DEPOIS[i]}V${DEPOIS[i + 1]}"/>`,
    rotulo(x + 12, meio, desce, 'de-antes', `+ a_${i + 1}`) + rotulo(x + 12, meio, desce, 'de-depois', '+ r′'),
  ];
});
const escada = `<div class="de-tela de-conta"><div class="de-escada"><svg viewBox="0 0 ${LARGO} ${ALTO_ESCADA}">${[...saltos, ...degraus].map(([d]) => d).join('')}</svg>${[...degraus, ...saltos].map(([, r]) => r).join('')}</div>
  <ol class="de-letras"><li data-l="C"><b>C</b>${conta(LETRAS[2][1])}</li><li data-l="A"><b>A</b>${conta(LETRAS[0][1])}</li></ol></div>`;

const nota = (titulo, diz, volta) => `<li><b>${titulo}</b><span>${diz}</span><i>${volta}</i></li>`;
const caderno = `<div class="de-tela de-caderno"><p class="de-nome">Caderno de erros</p><ul>${nota(`${conta('r′')} não é ${conta('r')}`, 'Antes de marcar, ver de qual sequência é a razão', 'Volta na quinta')}${nota('25% não é R$&nbsp;25', 'Sempre é 25% de alguma coisa', 'Volta amanhã')}${nota('“É preciso mudar isso”', 'Faltou dizer quem faz e como', 'Volta no sábado')}${nota('“Exceto” muda tudo', 'Grifar a palavra que vira a pergunta do avesso', 'Volta no domingo')}</ul></div>`;

// Hoje e amanhã na mesma lista. --de e --ate são as linhas de cada tarefa antes e depois da resposta.
const TAREFAS = [
  ['', 1, 'Duas questões de sequência', 10, 'nova'],
  [1, 2, 'Revisar genética', 12],
  [2, 3, 'Geometria espacial', 23],
  [3, 5, 'Crase', 10, 'adia'],
  [5, 6, 'Leitura de gráficos', 20],
];
const dia = `<div class="de-tela de-dia"><ul><li class="de-nome" style="--de:0;--ate:0">Hoje<i>45 min</i></li><li class="de-nome" style="--de:4;--ate:4">Amanhã</li>${TAREFAS.map(([de, ate, nome, min, classe = '']) => `<li class="${classe}" style="--de:${de || ate};--ate:${ate}"><b>${nome}</b><i>${min} min</i></li>`).join('')}</ul></div>`;

// Os mil caminhos: cada ponto é uma questão e se abre em três. O da pessoa desce quando ela erra e sobe quando acerta.
// As curvas saem da tela de propósito.
const NIVEIS = [46, 186, 342, 530, 800],
  ALTO = 460;
const curva = ([x, y], [a, b]) => `M${x} ${y.toFixed(1)}C${x + (a - x) * 0.5} ${y.toFixed(1)} ${x + (a - x) * 0.5} ${b.toFixed(1)} ${a} ${b.toFixed(1)}`;
const abre = (ponto, nivel, faixa) =>
  nivel > 3
    ? []
    : [-1, 0, 1].flatMap((lado) => {
        const filho = [NIVEIS[nivel + 1], ponto[1] + lado * faixa];
        return [curva(ponto, filho), ...abre(filho, nivel + 1, faixa * 0.38)];
      });
const RAIZ = [NIVEIS[0], ALTO * 0.55];
const MEU = [0, 128, 128 - 48.6, 128 - 48.6 - 18.5, 128 - 48.6 - 18.5 - 7].map((y, i) => [NIVEIS[i], RAIZ[1] + y]);
const caminhos = `<div class="de-caminhos"><p>Sua próxima questão depende da sua última resposta.</p>
  <svg viewBox="0 0 780 ${ALTO}" preserveAspectRatio="xMinYMid slice"><path class="de-galhos" d="${abre(RAIZ, 0, 128).join('')}"/><path class="de-meu" pathLength="1" d="${MEU.slice(1).map((p, i) => curva(MEU[i], p)).join('')}"/>${MEU.slice(0, 4).map(([x, y], i) => `<g style="--i:${i}"><circle cx="${x}" cy="${y}" r="${i ? 9 : 13}"/><text x="${x}" y="${y + (i ? 38 : 44)}">${i ? 'acertou' : 'errou'}</text></g>`).join('')}</svg></div>`;

const fala = (n, quem, texto) => `<p class="de-fala" data-fala="${n}"><b>${quem}</b>${texto}</p>`;
export const htmlDemonstracao = () => `<div class="demo" role="group" aria-label="Demonstração do Prepara com questão resumida da Fuvest" data-tem="questao">
  <ol class="so-leitor">${PARTES.map(([, diz]) => `<li>${diz}</li>`).join('')}</ol>
  <div class="de-palco" aria-hidden="true">
    <div class="de-folha"><p class="de-fonte"><b>Fuvest 2025 · Q70</b><span>Progressão aritmética</span></p><div class="de-telas">${questao}${escada}${caderno}${dia}</div></div>
    <div class="de-turma">
      <div class="de-quem" data-quem="aluno">${arte('10')}</div><div class="de-quem" data-quem="cogui">${agente('cogui')}</div><div class="de-quem" data-quem="mico">${arte('06')}</div>
      ${fala(0, 'Mico', 'Olha a alternativa C. Tem um detalhe no enunciado que muda a resposta.')}
      ${fala(1, 'Cogui', 'Viu o tracinho? A questão pede a razão da segunda sequência.')}${fala(2, 'Cogui', 'Cada salto da segunda é um termo da primeira.')}${fala(3, 'Cogui', `Como ela também é PA, os saltos são todos iguais. Então ${conta('r′ = a_1')}.`)}${fala(4, 'Cogui', 'Anotei a troca de sequências. Vamos rever isso na quinta.')}${fala(5, 'Mico', 'Encaixei duas questões no treino de hoje. Crase ficou pra amanhã.')}</div>
    ${caminhos}
    <svg class="de-mao" viewBox="0 0 10 10">${em(0, 0, 52, marcador(150))}${mao(62, 78, 34)}</svg>
  </div>
  <div class="de-controle"><div class="de-partes">${PARTES.map(([nome], i) => `<button type="button" data-parte="${i}" aria-label="${nome}"><i></i><span aria-hidden="true">${nome}</span></button>`).join('')}</div>
    <button type="button" class="de-pausa" aria-label="Pausar a demonstração">${icone('pausa')}${icone('toca')}</button></div></div>`;

const primeiro = (parte) => PASSOS.findIndex(([p]) => p === parte),
  ultimo = (parte) => PASSOS.findLastIndex(([p]) => p === parte);
const DURA = PARTES.map((_, i) => PASSOS.filter(([p]) => p === i).reduce((s, [, t]) => s + t, 0));

// aoTrocar é chamado quando a frase do título deve mudar. Devolve segura(sim), que para tudo enquanto a pessoa escreve o e-mail.
export function ligaDemonstracao(main, sinal, aoTrocar) {
  const demo = main.querySelector('.demo'),
    palco = demo.querySelector('.de-palco'),
    botoes = [...demo.querySelectorAll('[data-parte]')],
    pausa = demo.querySelector('.de-pausa'),
    caneta = demo.querySelector('.de-mao');
  const quieta = calmo();
  let passo = 0,
    foi = 0,
    parada = quieta,
    escrevendo = false,
    naTela = false,
    para = null;

  // A mão solta do Cogui vai até o pedaço do enunciado e passa o marca-texto da esquerda para a direita.
  let ponta = null;
  const poeMao = (tem, seco) => {
    const alvo = ['grifo2', 'grifo1'].find((g) => tem.includes(g)),
      base = palco.getBoundingClientRect();
    let vai;
    if (alvo) {
      const r = palco.querySelector(`.de-${alvo}`).getBoundingClientRect();
      vai = [r.left, r.right].map((x) => [x - base.left, r.bottom - base.top - r.height * 0.22]);
    } else {
      const r = palco.querySelector('[data-quem=cogui]').getBoundingClientRect();
      vai = [[r.left - base.left + r.width * 0.86, r.top - base.top + r.height * 0.34]];
    }
    const forma = ([x, y]) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`,
      de = ponta || vai[0];
    ponta = vai.at(-1);
    caneta.style.transform = forma(ponta);
    if (seco || quieta) return;
    caneta.animate(
      alvo
        ? [
            { transform: forma(de), easing: 'cubic-bezier(.3,0,.2,1)' },
            { transform: forma(vai[0]), offset: 0.55, easing: 'linear' },
            { transform: forma(vai[1]) },
          ]
        : [{ transform: forma(de), easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: forma(ponta) }],
      { duration: alvo ? 800 : 500 },
    );
  };
  // O r′ da conta anda até o título da anotação, e a questão inteira cabe nele.
  const viraNota = () => {
    const de = palco.querySelector('.de-conta [data-l=A] .m').getBoundingClientRect(),
      titulo = palco.querySelector('.de-caderno li b'),
      para = titulo.getBoundingClientRect();
    if (de.width)
      titulo.animate(
        [{ transform: `translate(${de.left - para.left}px,${de.top - para.top}px)`, opacity: 0.2 }, {}],
        { duration: 620, easing: 'cubic-bezier(.3,0,.1,1)' },
      );
  };
  const mostra = (n, seco) => {
    const antes = demo.dataset.tem.split(' ');
    passo = n;
    foi = 0;
    const [parte, , tem, troca] = PASSOS[n],
      lista = tem.split(' ');
    demo.dataset.tem = tem;
    const mico = demo.querySelector('[data-quem="aluno"] img');
    const pose = lista.includes('marcou') ? '07' : '10';
    if (!mico.src.endsWith(`arte-${pose}.svg`)) mico.src = `../stitch/arte-${pose}.svg`;
    botoes.forEach((b, i) => {
      b.classList.toggle('esta', i === parte);
      if (i === parte) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    enche();
    if (lista.includes('cogui') || antes.includes('cogui')) poeMao(lista, seco || !antes.includes('cogui'));
    if (!seco && !quieta && lista.includes('caderno') && antes.includes('certa')) viraNota();
    if (!seco && troca) aoTrocar();
  };
  const enche = () => {
    const parte = PASSOS[passo][0],
      andou = PASSOS.slice(primeiro(parte), passo).reduce((s, [, t]) => s + t, foi);
    botoes.forEach((b, i) => b.style.setProperty('--p', i < parte ? 1 : i > parte ? 0 : quieta ? 1 : (andou / DURA[i]).toFixed(3)));
  };
  const anda = (dt) => {
    foi += dt;
    if (foi >= PASSOS[passo][1]) mostra((passo + 1) % PASSOS.length);
    else enche();
  };
  // Anda só com a demonstração na tela, sem pausa e sem ninguém escrevendo.
  const acerta = () => {
    const corre = naTela && !parada && !escrevendo;
    if (corre) para ||= anima(anda);
    else {
      para?.();
      para = null;
    }
    demo.classList.toggle('parada', parada);
    pausa.setAttribute('aria-label', parada ? 'Continuar a demonstração' : 'Pausar a demonstração');
  };
  demo.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === pausa) parada = !parada;
      else {
        const parte = Number(b.dataset.parte);
        mostra(parada ? ultimo(parte) : primeiro(parte));
      }
      acerta();
    },
    { signal: sinal },
  );
  demo.addEventListener('keydown', (e) => {
    const i = botoes.indexOf(e.target);
    if (i < 0) return;
    const n = botoes.length;
    const destino = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    botoes[destino].focus({ preventScroll: true });
    botoes[destino].click();
  }, { signal: sinal });
  addEventListener('resize', () => PASSOS[passo][2].includes('cogui') && poeMao(PASSOS[passo][2].split(' '), true), { signal: sinal });
  aoVer(palco, (ve) => ((naTela = ve), acerta()), sinal, '-20% 0px');
  sinal.addEventListener('abort', () => para?.());
  // Quem pede menos movimento começa na explicação, que é a parte que diz mais sozinha.
  mostra(quieta ? ultimo(1) : 0, true);
  acerta();
  return (sim) => {
    escrevendo = sim;
    acerta();
  };
}
