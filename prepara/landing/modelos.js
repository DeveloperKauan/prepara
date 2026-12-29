// Como funciona: os três modelos que decidem o que a pessoa estuda. Cada quadro é uma tela do app que responde ao toque.
import { icone } from './icones.js';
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
  inteiro(`<p class="mo-diz${certa ? ' certa' : ''}">${icone(certa ? 'certo' : 'olho')}<span><b>${diz}</b>${porque}</span></p>
  <dl><div><dt>Tipo do erro</dt><dd>${tipo}</dd></div><div><dt>Volta para você</dt><dd>${volta}</dd></div></dl>`);
const erro = `<article class="quadro mo-erro"><h3>Por que você errou</h3><p>Cada alternativa errada entrega um raciocínio. A IA reconhece o seu e decide como o assunto volta</p>
  <div class="cartao"><p class="mo-pergunta">Uma calça de R$&nbsp;80 está com 25% de desconto. Quanto você paga?</p>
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
const memoria = `<article class="quadro mo-memoria"><h3>Quando você vai esquecer</h3><p>A IA estima a chance de você ainda lembrar de cada assunto e chama a revisão antes de ele sumir</p>
  <figure><figcaption class="so-leitor">Depois de ${DIAS} dias, quem não revisa tem ${cento(lembra(DIAS))} de chance de lembrar, e quem fez três revisões tem ${cento(lembra(DIAS, REVISOES))}</figcaption>
  <div class="mo-curvas" aria-hidden="true"><svg viewBox="0 0 300 100" preserveAspectRatio="none"><path class="mo-sem" d="${traco([])}"/><path class="mo-com" d="${traco(REVISOES)}"/></svg>
    ${REVISOES.map((r, i) => `<i style="left:${(r / DIAS) * 100}%;--i:${i}"></i>`).join('')}
    <b class="mo-fim-com" style="top:${(100 - 100 * lembra(DIAS, REVISOES)).toFixed(1)}%">${cento(lembra(DIAS, REVISOES))}</b><b class="mo-fim-sem" style="top:${(100 - 100 * lembra(DIAS)).toFixed(1)}%">${cento(lembra(DIAS))}</b></div>
  <p class="mo-eixo" aria-hidden="true"><span>Aula de genética</span><span>${DIAS} dias depois</span></p>
  <p class="mo-chave" aria-hidden="true"><span><i class="com"></i>com 3 revisões de 12 min</span><span><i></i>sem revisar</span></p></figure></article>`;

// 3. O que cai mais, onde a pessoa perde mais e o tempo de hoje viram uma fila. As contagens são do acervo do Prepara.
const TEMPOS = [
  [30, '30 min'],
  [60, '1 hora'],
  [120, '2 horas'],
];
const FILA = [
  { min: 12, faz: 'Revisar genética', porque: 'A chance de lembrar caiu para 38%', em: [30, 60, 120] },
  { min: 18, faz: 'Porcentagem, 6 questões', porque: '12 questões desde 2017, e você acerta 4 em cada 10', em: [30, 60, 120] },
  { min: 30, faz: 'Geometria espacial, aula e 5 questões', porque: 'O que mais caiu em Matemática, com 15 questões', em: [60, 120] },
  { min: 35, faz: 'Reescrever a conclusão da redação', porque: 'Faltou dizer quem faz e como, e isso vale até 200 pontos', em: [120] },
  { min: 25, faz: 'Leitura de gráficos, 8 questões', porque: '13 questões desde 2017, e você resolve rápido', em: [120] },
];
const INICIO = 60;
const plano = `<article class="quadro mo-plano"><div class="mo-lado"><h3>O que estudar agora</h3><p>O que mais cai, onde você perde ponto e o tempo que você tem hoje entram na mesma conta</p>
  <fieldset class="escolha"><legend>Quanto tempo você tem hoje?</legend>${TEMPOS.map(([m, nome]) => `<label><input type="radio" name="mo-tempo" value="${m}"${m === INICIO ? ' checked' : ''}><span>${nome}</span></label>`).join('')}</fieldset></div>
  <div class="cartao"><p class="mo-hoje"><b>Hoje</b><span class="exemplo">Exemplo</span></p><ol aria-live="polite">${FILA.map(({ min, faz, porque, em }) => `<li${em.includes(INICIO) ? '' : ' class="fora" aria-hidden="true"'}><div><b>${min} min</b><span><strong>${faz}</strong>${porque}</span></div></li>`).join('')}</ol></div></article>`;

export const htmlModelos = () => `<section class="secao junta modelos" id="como-funciona"><div class="miolo">
  <header class="cabeca"><h2>Enquanto você estuda, o Prepara estuda você</h2><p class="lead">Cada resposta sua alimenta três modelos de inteligência artificial, e o plano do dia sai deles</p></header>
  <div class="mo-grade fila" role="group" aria-label="Os três modelos">${erro}${memoria}${plano}</div></div></section>`;

export function ligaModelos(main, sinal) {
  const secao = main.querySelector('.modelos'),
    opcoes = [...secao.querySelectorAll('[data-opcao]')],
    lida = secao.querySelector('.mo-leitura'),
    linhas = [...secao.querySelectorAll('.mo-plano li')];
  secao.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-opcao]');
      if (!b) return;
      for (const o of opcoes) o.setAttribute('aria-pressed', o === b);
      lida.innerHTML = leitura(LEITURAS[b.dataset.opcao]);
      if (!calmo()) lida.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 380, easing: 'ease-out' });
    },
    { signal: sinal },
  );
  secao.addEventListener(
    'change',
    (e) => {
      const tempo = Number(e.target.value);
      linhas.forEach((l, i) => {
        const fica = FILA[i].em.includes(tempo);
        l.classList.toggle('fora', !fica);
        if (fica) l.removeAttribute('aria-hidden');
        else l.setAttribute('aria-hidden', 'true');
      });
    },
    { signal: sinal },
  );
  chega(secao.querySelector('.mo-memoria figure'), sinal);
}
