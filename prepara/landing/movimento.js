// O movimento da capa: um relógio só para a página inteira, molas, quem está na tela e o vento da rolagem.
// Quem pede menos movimento no aparelho recebe a página pronta e parada, e nada daqui liga.
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const entre = (v, a, b) => Math.max(a, Math.min(b, v));

const passos = new Set();
let quadro = 0,
  antes = 0;
export let seguro = false;
function roda(agora) {
  // aba que ficou escondida volta sem dar um salto
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  for (const passo of passos) passo(dt, agora / 1000);
  quadro = passos.size && !seguro ? requestAnimationFrame(roda) : 0;
}
function comeca() {
  if (quadro || seguro || !passos.size) return;
  antes = performance.now();
  quadro = requestAnimationFrame(roda);
}
// Chama passo(dt, t), em segundos, a cada quadro. Devolve a função que para.
export function anima(passo) {
  passos.add(passo);
  comeca();
  return () => passos.delete(passo);
}
// Segura o relógio da página inteira enquanto alguma coisa cobre ela toda, como o filme.
export function segura(sim) {
  seguro = sim;
  comeca();
}

// Uma fila de molas. Cada valor persegue o alvo com a sua rigidez, que é a pressa, e o seu freio, que é o quanto balança
// antes de parar. O passo é curto e fixo, para um celular lento chegar no mesmo lugar que um rápido.
export function molas(valores, ritmos) {
  const v = [...valores],
    alvo = [...valores],
    ligeira = v.map(() => 0);
  return {
    v,
    alvo,
    ligeira,
    passo(dt) {
      for (let resta = dt; resta > 1e-6; resta -= 1 / 120) {
        const h = Math.min(resta, 1 / 120);
        for (let i = 0; i < v.length; i++) {
          const [rigidez, freio] = ritmos[i] || ritmos[0];
          ligeira[i] += ((alvo[i] - v[i]) * rigidez - ligeira[i] * freio) * h;
          v[i] += ligeira[i] * h;
        }
      }
    },
  };
}
// A mesma mola em forma de curva, para o que o navegador anima sozinho. Em landing.css ela é --mola.
export const MOLA = globalThis.CSS?.supports('transition-timing-function', 'linear(0,1)')
  ? 'linear(0,.036,.128,.253,.392,.531,.659,.77,.862,.934,.986,1.022,1.044,1.055,1.058,1.056,1.05,1.043,1.035,1.027,1.02,1.014,1.009,1.005,1.002,1,.999,.998,.998,.998,1)'
  : 'cubic-bezier(.3,1.4,.5,1)';

// Avisa quando o elemento entra e sai da tela. margem encolhe ou estica a tela, como no navegador.
export function aoVer(el, avisa, sinal, margem = '0px') {
  const olho = new IntersectionObserver((es) => avisa(es.at(-1).isIntersecting, olho), { rootMargin: margem });
  olho.observe(el);
  sinal.addEventListener('abort', () => olho.disconnect());
}
// Chama passo a cada quadro, só enquanto o elemento está na tela.
export function animaNaTela(el, passo, sinal) {
  let para;
  aoVer(
    el,
    (ve) => {
      para?.();
      para = ve ? anima(passo) : null;
    },
    sinal,
    '80px',
  );
  sinal.addEventListener('abort', () => para?.());
}

// Uma cena espera a pessoa chegar: até lá fica no primeiro instante das animações dela, e depois roda uma vez.
// comeca é o que mais acontece junto. .cena e .espera estão em landing.css.
export function cena(el, sinal, comeca = () => {}, margem = '0px 0px -9%') {
  if (calmo()) return;
  el.classList.add('cena', 'espera');
  aoVer(
    el,
    (ve, olho) => {
      if (!ve) return;
      olho.disconnect();
      el.classList.remove('espera');
      comeca();
    },
    sinal,
    margem,
  );
}
// Cada palavra num elemento, com a vez dela em --i, para o título cair palavra por palavra.
export const palavras = (texto, de = 0) =>
  texto
    .split(' ')
    .map((p, i) => `<i style="--i:${de + i}">${p}</i>`)
    .join(' ');

// Redesenha um SVG mexendo só no que mudou. Dois textos feitos pela mesma função têm os mesmos elementos na mesma ordem,
// então basta comparar o que está entre aspas. Quando os elementos mudam, o desenho é refeito.
const feitos = new WeakMap();
export function desenha(el, texto) {
  const novo = texto.split('"'),
    feito = feitos.get(el);
  if (!feito || feito.partes.length !== novo.length || novo.some((p, i) => !(i % 2) && p !== feito.partes[i])) {
    el.innerHTML = texto;
    const todos = el.querySelectorAll('*');
    let k = -1;
    const donos = novo.map((p, i) => {
      if (i % 2) return null;
      k += p.match(/<\w/g)?.length || 0;
      return [todos[k], p.match(/([\w-]+)=$/)?.[1]];
    });
    feitos.set(el, { partes: novo, donos });
    return;
  }
  for (let i = 1; i < novo.length; i += 2)
    if (novo[i] !== feito.partes[i]) feito.donos[i - 1][0].setAttribute(feito.donos[i - 1][1], novo[i]);
  feito.partes = novo;
}

// O vento: rolar depressa sopra a página, e ele acalma sozinho. Vai de -1 a 1.
export const vento = { forca: 0 };
export function ligaVento(main, sinal) {
  const beiras = [...main.querySelectorAll('.beira')];
  let y = scrollY,
    para = null;
  const sopra = (dt) => {
    const agora = scrollY,
      bruto = entre((agora - y) / Math.max(dt, 0.004) / 2600, -1, 1);
    y = agora;
    vento.forca += (bruto - vento.forca) * (1 - Math.exp(-dt * (Math.abs(bruto) > Math.abs(vento.forca) ? 14 : 5)));
    if (Math.abs(vento.forca) < 0.004 && !bruto) {
      vento.forca = 0;
      para();
      para = null;
    }
    // os dentes do ziguezague crescem com a pressa e voltam ao tamanho deles
    for (const b of beiras) b.style.transform = vento.forca ? `scaleY(${1 + Math.abs(vento.forca) * 1.1})` : '';
  };
  addEventListener(
    'scroll',
    () => {
      if (para) return;
      y = scrollY;
      para = anima(sopra);
    },
    { passive: true, signal: sinal },
  );
  sinal.addEventListener('abort', () => para?.());
}

// Muda a página e leva cada elemento do lugar antigo para o novo, sem salto. Abrir e fechar andam na mesma curva.
export const ABRE = { duration: 440, easing: 'cubic-bezier(.22,.9,.24,1)' };
export function desliza(itens, muda) {
  if (calmo()) return muda();
  const de = itens.map((i) => i.getBoundingClientRect().top);
  muda();
  itens.forEach((item, i) => {
    const d = de[i] - item.getBoundingClientRect().top;
    if (Math.abs(d) > 1) item.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], ABRE);
  });
}
// Troca um número de algarismo em algarismo, e só o que mudou rola.
export function rola(el, texto) {
  if (calmo()) return void (el.textContent = texto);
  const casas = [...el.children];
  if (casas.length !== texto.length) {
    el.innerHTML = [...texto].map((c) => `<i>${c}</i>`).join('');
    return;
  }
  casas.forEach((casa, i) => {
    if (casa.textContent === texto[i]) return;
    casa.textContent = texto[i];
    casa.animate([{ transform: 'translateY(-55%)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none' }], {
      duration: 380,
      easing: MOLA,
    });
  });
}
