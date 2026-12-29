// O movimento da capa: um relógio só para a página inteira, molas e quem está na tela.
// Quem pede menos movimento no aparelho recebe a página pronta e parada, e nada daqui liga.
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const entre = (v, a, b) => Math.max(a, Math.min(b, v));

const passos = new Set();
let quadro = 0,
  antes = 0;
function roda(agora) {
  // aba que ficou escondida volta sem dar um salto
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  for (const passo of passos) passo(dt, agora / 1000);
  quadro = passos.size ? requestAnimationFrame(roda) : 0;
}
// Chama passo(dt, t), em segundos, a cada quadro. Devolve a função que para.
export function anima(passo) {
  passos.add(passo);
  if (!quadro) {
    antes = performance.now();
    quadro = requestAnimationFrame(roda);
  }
  return () => passos.delete(passo);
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
// Uma vez só, quando a pessoa chega no elemento. Até lá ele tem a classe espera, e o CSS diz como ele espera.
export function chega(el, sinal, comeca = () => {}, margem = '0px 0px -18%') {
  if (calmo()) return;
  el.classList.add('espera');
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

// Muda a altura de um elemento andando, sem salto. Abrir e fechar usam a mesma curva.
export const ABRE = { duration: 420, easing: 'cubic-bezier(.22,.9,.24,1)' };
