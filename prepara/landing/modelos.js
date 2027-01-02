// Como funciona: as duas perguntas que os modelos do Prepara respondem o tempo todo, por que a pessoa errou e quando ela
// vai esquecer. O que sai daqui vira o plano, em plano.js.
import { arte, icone } from './icones.js';
import { calmo, chega } from './movimento.js';

// 1. Cada alternativa errada denuncia um raciocínio, e a volta do assunto depende dele.
const LEITURAS = [
  {
    ...{ valor: 'R$ 20', diz: 'Parou no desconto', porque: 'R$ 20 é o que sai do preço. Faltou tirar dos R$ 80' },
    ...{ tipo: 'Leitura da pergunta', volta: 'Em 3 dias, com outro enunciado' },
  },
  {
    ...{ valor: 'R$ 55', diz: 'Leu 25% como R$ 25', porque: 'Um quarto de R$ 80 é R$ 20, e você tirou R$ 25' },
    ...{ tipo: 'Conceito de porcentagem', volta: 'Hoje, depois de 4 min de aula' },
  },
  {
    ...{ valor: 'R$ 60', diz: 'Acertou, e do jeito certo', porque: 'Um quarto de R$ 80 é R$ 20, e sobram R$ 60', certa: true },
    ...{ tipo: 'Nenhum', volta: 'Em 12 dias, para não esquecer' },
  },
  {
    ...{ valor: 'R$ 100', diz: 'Somou em vez de tirar', porque: 'R$ 100 é o preço com 25% de aumento' },
    ...{ tipo: 'Troca de operação', volta: 'Amanhã, com uma mais simples' },
  },
];
// O preço nunca quebra no meio, com o R$ numa linha e o número na outra.
const inteiro = (t) => t.replaceAll('R$ ', () => 'R$&nbsp;').replace(/(\d) min/g, '$1&nbsp;min');
const leitura = ({ diz, porque, tipo, volta, certa }) =>
  inteiro(`<p class="mo-diz">${icone(certa ? 'certo' : 'olho')}<span><b>${diz}</b>${porque}.</span></p>
  <dl><div><dt>Tipo do erro</dt><dd>${tipo}</dd></div><div><dt>Volta para você</dt><dd>${volta}</dd></div></dl>`);
const erro = `<article class="quadro mo-erro"><h3>Por que você errou${arte('11')}</h3><p>Escolha uma alternativa. O Mico explica como você pode ter chegado a esse valor.</p>
  <div class="mo-tela"><p class="mo-pergunta">Uma calça de R$&nbsp;80 está com 25% de desconto. Quanto você paga?</p>
  <div class="mo-opcoes" role="group" aria-label="Escolha uma resposta">${LEITURAS.map(({ valor }, i) => `<button type="button" data-opcao="${i}" aria-pressed="${!i}"><i>${'ABCD'[i]}</i>${inteiro(valor)}</button>`).join('')}</div>
  <div class="mo-leitura" aria-live="polite">${leitura(LEITURAS[0])}</div></div></article>`;

// 2. A chance de lembrar cai 10% a cada "firmeza" dias. Cada revisão devolve a lembrança e deixa ela mais firme.
const FIRMEZA = 2.07,
  REVISOES = [3, 9, 20],
  DIAS = 30;
export function lembra(dia, revisoes = []) {
  const feitas = revisoes.filter((r) => r <= dia);
  return 0.9 ** ((dia - (feitas.at(-1) || 0)) / (FIRMEZA * 2.7 ** feitas.length));
}
const traco = (revisoes) => {
  let d = '';
  for (let i = 0; i <= DIAS * 5; i++) {
    const dia = i / 5;
    // no dia da revisão a linha sobe reto
    if (revisoes.includes(dia)) d += `L${dia * 10} ${(100 - 100 * lembra(dia - 0.001, revisoes)).toFixed(2)}`;
    d += `${i ? 'L' : 'M'}${dia * 10} ${(100 - 100 * lembra(dia, revisoes)).toFixed(2)}`;
  }
  return d;
};
const cento = (v) => `${Math.round(v * 100)}%`;
const memoria = `<article class="quadro mo-memoria"><h3>Quando você vai esquecer${arte('03')}</h3><p>Veja como três revisões curtas mudam a chance de lembrar de genética um mês depois.</p>
  <figure><figcaption class="so-leitor">Depois de ${DIAS} dias, quem não revisa tem ${cento(lembra(DIAS))} de chance de lembrar, e quem fez três revisões tem ${cento(lembra(DIAS, REVISOES))}</figcaption>
  <p class="mo-titulo"><b>Genética</b><span>Chance de lembrar</span></p>
  <div class="mo-curvas" aria-hidden="true"><svg viewBox="0 0 300 100" preserveAspectRatio="none"><path class="mo-sem" d="${traco([])}"/><path class="mo-halo" d="${traco(REVISOES)}"/><path class="mo-com" d="${traco(REVISOES)}"/></svg>
    ${REVISOES.map((r, i) => `<i style="left:${(r / DIAS) * 100}%;--i:${i}"></i>`).join('')}
    <b class="mo-fim-com" style="top:${(100 - 100 * lembra(DIAS, REVISOES)).toFixed(1)}%">${cento(lembra(DIAS, REVISOES))}</b><b class="mo-fim-sem" style="top:${(100 - 100 * lembra(DIAS)).toFixed(1)}%">${cento(lembra(DIAS))}</b></div>
  <p class="mo-eixo" style="position:relative;height:32px;margin-right:56px" aria-hidden="true">${[0,...REVISOES,DIAS].map(d => `<span style="position:absolute;left:${d / DIAS * 100}%">${d}</span>`).join('')}</p>
  <p class="mo-chave" aria-hidden="true"><span><i class="com"></i>com 3 revisões de 12 min</span><span><i></i>sem revisar</span></p></figure></article>`;

export const htmlModelos = () => `<section class="secao modelos" id="como-funciona"><div class="miolo">
  <header class="cabeca par"><h2>Enquanto você estuda, o Prepara estuda você.</h2><p class="lead">Duas respostas ajudam a decidir o que entra no seu plano. Onde você se confundiu? Quando vale a pena revisar?</p></header>
  <div class="mo-grade">${erro}${memoria}</div></div></section>`;

export function ligaModelos(main, sinal) {
  const secao = main.querySelector('.modelos'),
    opcoes = [...secao.querySelectorAll('[data-opcao]')],
    lida = secao.querySelector('.mo-leitura');
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-opcao]');
      if (!b) return;
      for (const o of opcoes) o.setAttribute('aria-pressed', o === b);
      const resposta = LEITURAS[b.dataset.opcao];
      lida.innerHTML = leitura(resposta);
      secao.querySelector('.mo-erro .arte').src = `../stitch/arte-${resposta.certa ? '00' : '02'}.svg`;
      if (!calmo()) lida.animate([{ opacity: 0 }, {}], { duration: 260, easing: 'ease-out' });
    },
    { signal: sinal },
  );
  chega(secao.querySelector('.mo-memoria figure'), sinal);
}
