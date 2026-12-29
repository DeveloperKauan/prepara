// O simulador da nota: a conta da TRI feita na hora com as 45 questões de Matemática do Enem 2024.
// O número de acertos não muda. O que muda é quais questões a pessoa acertou, e a nota anda na frente dela.
import { ACERTOS, MICRODADOS, PROVA, QUESTOES, TROCAS, chance, curva, erradaNoPasso, naEscala, nota, respostas } from './tri.js';
import { conta } from './demonstracao.js';
import { icone } from './icones.js';
import { cara, mico } from './mico.js';
import { anima, aoVer, calmo } from './movimento.js';

// O gráfico atravessa a página inteira, da nota 240 à nota 1040.
const DE = 240,
  ATE = 1040;
const lugar = (v) => ((v - DE) / (ATE - DE)) * 100;
const virgula = (v, casas) => v.toFixed(casas).replace('.', ',');

// Cada questão vira um quadradinho no lugar da dificuldade dela. Quando duas caem juntas, uma sobe em cima da outra.
// passo é quanto da nota cabe na largura de um quadradinho. O celular é mais estreito e empilha mais.
function empilha(passo) {
  const altura = {};
  return QUESTOES.map((q, i) => [naEscala(q[2]), i])
    .sort((a, b) => a[0] - b[0])
    .reduce((feitas, [v, i]) => {
      const coluna = Math.round(v / passo);
      altura[coluna] = (altura[coluna] ?? -1) + 1;
      feitas[i] = [lugar(coluna * passo), altura[coluna]];
      return feitas;
    }, []);
}
const LARGO = empilha(13.5),
  ESTREITO = empilha(30);

// Os desenhos ficam numa caixa de 1000 por 100, esticada pelo CSS.
const forma = (certas) => curva(certas, DE, ATE);
const ALTO = Math.max(...forma(respostas(0)).map(([, d]) => d));
const caminho = (c) =>
  c
    .map(([v, d], i) => `${i ? 'L' : 'M'}${(lugar(v) * 10).toFixed(1)} ${(100 - (d / ALTO) * 96).toFixed(2)}`)
    .join('');

const NOTAS = Array.from({ length: TROCAS + 1 }, (_, m) => nota(respostas(m)));
export const MAIOR = Math.round(NOTAS[0]),
  MENOR = Math.round(NOTAS[TROCAS]);
const TODAS = Math.round(nota(QUESTOES.map(() => true)));

const diz = (m) =>
  m
    ? `Errou <b>${m} ${m > 1 ? 'fáceis' : 'fácil'}</b>, acertou <b>${m} ${m > 1 ? 'difíceis' : 'difícil'}</b> no lugar e perdeu <b>${MAIOR - Math.round(NOTAS[m])} pontos</b>.`
    : `Acertou as <b>${ACERTOS} questões mais fáceis</b> da prova.`;
// O Mico assiste da ponta do gráfico, e a cara dele acompanha a nota.
const reage = (m) => (m < 3 ? {} : m < 11 ? { olhos: 'curioso', boca: 'reta' } : { olhos: 'nervoso', boca: 'onda' });
const LETRAS = [
  ['a', 'separa quem sabe'],
  ['b', 'dificuldade'],
  ['c', 'acerto no chute'],
];
const ficha = (i, valor) => {
  const [q, a, b, c, assunto, pagina] = QUESTOES[i],
    [quem, chute] = [chance((valor - naEscala(0)) / (naEscala(1) - naEscala(0)), QUESTOES[i]), c].map((v) => Math.round(v * 100));
  return `<p class="no-questao"><b>Questão ${q}, ${assunto.toLowerCase()}</b>Quem tem nota ${Math.round(valor)} acerta ${quem} em cada 100 vezes. No chute, ${chute}.
    <a href="${PROVA}#page=${pagina}" target="_blank" rel="noopener">Abrir a prova no site do Inep${icone('sai')}</a></p>
  <dl>${LETRAS.map(([l, explica], k) => `<div><dt>${conta(l)}${virgula([a, b, c][k], 2)}</dt><dd>${explica}</dd></div>`).join('')}</dl>`;
};
const variavel = (l) => `<i>${l}</i>`;
const formula = `<div><p class="no-formula m" role="img" aria-label="P de teta é igual a c mais, abre fração, 1 menos c sobre 1 mais e elevado a menos a vezes teta menos b, fecha fração"><span aria-hidden="true">${variavel('P')}(${variavel('θ')}) = ${variavel('c')} + <span class="fracao"><span>1 − ${variavel('c')}</span><span>1 + e<sup>−${variavel('a')}(${variavel('θ')} − ${variavel('b')})</sup></span></span></span></p><p class="no-chance">A chance de você acertar uma questão.</p></div>`;

export const htmlNota = () => {
  const inicio = respostas(0);
  return `<section class="secao nota" id="nota"><div class="miolo">
  <header class="cabeca par"><h2>${ACERTOS} acertos podem valer ${MAIOR}&nbsp;ou&nbsp;${MENOR}.</h2><p class="lead">O Enem usa a TRI, que desconfia de quem erra as fáceis e acerta as difíceis. Arraste e veja acontecer com a prova de Matemática de 2024.</p></header></div>
  <div class="no-grafico" aria-hidden="true">
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none"><defs><linearGradient id="no-luz" x2="0" y2="1"><stop stop-color="#6ea8ff" stop-opacity=".46"/><stop offset="1" stop-color="#6ea8ff" stop-opacity=".04"/></linearGradient></defs>
      <path class="no-extremo" d="${caminho(forma(inicio))}"/><path class="no-extremo" d="${caminho(forma(respostas(TROCAS)))}"/>
      <path class="no-area" d="${caminho(forma(inicio))}V100H0Z"/><path class="no-curva" d="${caminho(forma(inicio))}"/></svg>
    <p class="no-valor" style="--x:${lugar(NOTAS[0]).toFixed(2)}%;--y:96"><b>${MAIOR}</b></p>
    <div class="no-mico">${mico('so', { olhar: [-0.9, 0.2] })}</div>
  </div>
  <ul class="no-eixo" aria-hidden="true">${[300, 400, 500, 600, 700, 800, 900, 1000].map((v) => `<li${v % 200 ? '' : ' class="so-larga"'} style="left:${lugar(v)}%">${v}</li>`).join('')}</ul>
  <div class="no-questoes" aria-hidden="true">${QUESTOES.map((q, i) => `<i data-q="${i}"${inicio[i] ? ' class="certa"' : ''} style="--xl:${LARGO[i][0].toFixed(2)}%;--yl:${LARGO[i][1]};--xe:${ESTREITO[i][0].toFixed(2)}%;--ye:${ESTREITO[i][1]}"></i>`).join('')}
    <p class="no-legenda"><span><i class="certa"></i>acertou</span><span><i></i>errou</span></p></div>
  <div class="miolo no-baixo">
    <div class="no-controle"><label for="no-arrasta" class="so-leitor">Quais ${ACERTOS} questões você acertou</label>
      <input id="no-arrasta" type="range" min="0" max="${TROCAS}" step="1" value="${TROCAS}" aria-valuetext="As mais fáceis, nota ${MAIOR}"><p><span>As mais difíceis</span><b>${ACERTOS} acertos</b><span>As mais fáceis</span></p></div>
    <p class="no-diz" role="status">${diz(0)}</p>
    <details class="no-conta"><summary>Ver a conta${icone('mais')}</summary><div class="no-dentro">${formula}<div class="no-ficha">${ficha(erradaNoPasso(1), NOTAS[0])}</div>
      <p class="no-fonte">Toque em outro quadradinho para trocar de questão. Com as 45 certas a conta dá ${TODAS}, a nota máxima oficial de Matemática em 2024. Os números de cada questão vêm dos <a href="${MICRODADOS}" target="_blank" rel="noopener">microdados do Inep</a>.</p></div></details>
  </div></section>`;
};

export function ligaNota(main, sinal) {
  const secao = main.querySelector('.nota'),
    arrasta = secao.querySelector('#no-arrasta'),
    valor = secao.querySelector('.no-valor'),
    numero = valor.querySelector('b'),
    [area, linha] = secao.querySelectorAll('.no-area,.no-curva'),
    quadrados = [...secao.querySelectorAll('.no-questoes [data-q]')],
    caixa = secao.querySelector('.no-questoes'),
    frase = secao.querySelector('.no-diz'),
    lado = secao.querySelector('.no-ficha'),
    rosto = secao.querySelector('.no-mico .cara');
  let passo = 0,
    olhando = erradaNoPasso(1),
    agora = forma(respostas(0)),
    alvo = agora,
    nota_ = NOTAS[0],
    para = null,
    demonstra = 0;

  const pinta = () => {
    const d = caminho(agora),
      topo = Math.max(...agora.map(([, h]) => h));
    linha.setAttribute('d', d);
    area.setAttribute('d', `${d}V100H0Z`);
    valor.style.setProperty('--x', `${lugar(nota_).toFixed(2)}%`);
    valor.style.setProperty('--y', ((topo / ALTO) * 96).toFixed(2));
    numero.textContent = Math.round(nota_);
  };
  const mostraFicha = () => {
    quadrados.forEach((q, i) => q.classList.toggle('vista', i === olhando));
    lado.innerHTML = ficha(olhando, NOTAS[passo]);
  };
  const vai = (m) => {
    if (m === passo) return;
    passo = m;
    const certas = respostas(m);
    quadrados.forEach((q, i) => q.classList.toggle('certa', certas[i]));
    alvo = forma(certas);
    olhando = erradaNoPasso(Math.max(1, m));
    mostraFicha();
    frase.innerHTML = diz(m);
    rosto.innerHTML = cara(reage(m));
    arrasta.setAttribute('aria-valuetext', `${diz(m).replace(/<[^>]+>/g, '')} Nota ${Math.round(NOTAS[m])}`);
    if (calmo()) {
      agora = alvo;
      nota_ = NOTAS[m];
      return pinta();
    }
    para ||= anima((dt) => {
      const k = 1 - Math.exp(-dt * 11);
      agora = agora.map(([v, d], i) => [v, d + (alvo[i][1] - d) * k]);
      nota_ += (NOTAS[passo] - nota_) * k;
      if (Math.abs(NOTAS[passo] - nota_) < 0.3) {
        agora = alvo;
        nota_ = NOTAS[passo];
        para();
        para = null;
      }
      pinta();
    });
  };
  const puxa = (v) => {
    arrasta.value = v;
    arrasta.style.setProperty('--cheio', v / TROCAS);
    vai(TROCAS - Math.round(v));
  };
  const largaDemonstracao = () => {
    cancelAnimationFrame(demonstra);
    demonstra = -1;
  };
  arrasta.addEventListener(
    'input',
    () => {
      largaDemonstracao();
      puxa(Number(arrasta.value));
    },
    { signal: sinal },
  );
  arrasta.addEventListener('pointerdown', largaDemonstracao, { signal: sinal });
  // O dedo é maior que o quadradinho, então vale o que estiver mais perto dele.
  caixa.addEventListener(
    'click',
    ({ clientX, clientY }) => {
      largaDemonstracao();
      let menor = 40;
      quadrados.forEach((q, i) => {
        const r = q.getBoundingClientRect(),
          d = Math.hypot(clientX - r.left - r.width / 2, clientY - r.top - r.height / 2);
        if (d < menor) [menor, olhando] = [d, i];
      });
      mostraFicha();
      if (menor < 40) secao.querySelector('.no-conta').open = true;
    },
    { signal: sinal },
  );
  puxa(TROCAS);
  mostraFicha();
  if (calmo()) return;

  // Uma vez, quando a pessoa chega: o controle vai sozinho até as difíceis e volta, para ela entender o que ele faz.
  const suave = (u) => u * u * (3 - 2 * u);
  aoVer(
    secao.querySelector('.no-controle'),
    (ve, olho) => {
      if (!ve) return;
      olho.disconnect();
      if (demonstra) return;
      const comeco = performance.now() + 500;
      const anda = (t) => {
        const s = Math.max(0, t - comeco) / 1000,
          u = s < 2.6 ? suave(s / 2.6) : s < 3.8 ? 1 : 1 - suave(Math.min(1, (s - 3.8) / 1.8));
        puxa(TROCAS * (1 - u));
        demonstra = s < 5.6 ? requestAnimationFrame(anda) : -1;
      };
      demonstra = requestAnimationFrame(anda);
    },
    sinal,
  );
  sinal.addEventListener('abort', () => {
    cancelAnimationFrame(demonstra);
    para?.();
  });
}
