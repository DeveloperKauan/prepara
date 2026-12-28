// O cenário da capa: a mata do Mico, recortada em ângulos, e o ziguezague que separa um assunto do outro.
import { animaNaTela, calmo, entre, molas, vento } from './movimento.js';

const n = (v) => Math.round(v * 10) / 10;
const pontos = (l) => l.map((p) => p.map(n).join(' ')).join('L');

// Folha de bananeira deitada, com os rasgos que o vento faz. Base em (0,0), ponta em (c,0).
function bananeira(c = 470, w = 104, lobos = 6) {
  const meia = (t) => w * Math.sin(Math.PI * Math.min(0.995, 0.06 + t * 0.93)) ** 0.7;
  const lado = (s) => {
    const p = [];
    for (let i = 0; i < lobos; i++) {
      const a = i / lobos,
        b = (i + 1) / lobos,
        fim = i === lobos - 1;
      p.push(
        [a * c + 6, s * meia(a) * (i ? 1 : 0.6)],
        [((a + b) / 2) * c, s * meia((a + b) / 2) * 1.04],
        [b * c - 5, fim ? 0 : s * meia(b) * 0.95],
      );
      if (!fim) p.push([b * c - 26 - (i % 2) * 10, s * meia(b) * (i % 2 ? 0.3 : 0.52)]);
    }
    return p;
  };
  const nervos = Array.from({ length: lobos - 1 }, (_, i) => {
    const t = (i + 0.5) / lobos,
      h = meia(t) * 0.62;
    return `M${n(t * c)} 0l${n(h * 0.62)} ${n(-h)}M${n(t * c)} 0l${n(h * 0.62)} ${n(h)}`;
  });
  return {
    forma: `M${pontos([[0, 0], ...lado(-1), [c + 8, 0], ...lado(1).reverse()])}Z`,
    risco: `M-60 0L${c * 0.9} 0${nervos.join('')}`,
  };
}
const larga = bananeira(620, 128, 7),
  curta = bananeira();
// Costela-de-adão olhando para cima, com a base em (0,0).
const costela = {
  forma:
    'M0 0L-52 26-112 18-158-20-96-34-176-52-190-108-112-98-184-142-166-196-96-158-136-222-92-262-46-204-48-290 0-330 48-290 46-204 92-262 136-222 96-158 166-196 184-142 112-98 190-108 176-52 96-34 158-20 112 18 52 26Z',
  risco:
    'M0 70V-270M0-30L-104 2M0-30L104 2M0-84L-140-78M0-84L140-78M0-138L-128-160M0-138L128-160M0-190L-88-226M0-190L88-226',
};
// Um lápis escondido no meio das folhas.
const lapis = { forma: 'M-24 0H24V-250L0-306-24-250Z', risco: 'M-24-250H24M-8-40V-236M10-40V-236M-24-30H24' };
const PLANTAS = { larga, curta, costela, lapis };
// Cada item é [planta, x, y, giro, tamanho, cor]. As cores estão em landing.css: perto, longe, ciano, sol, brasa e ceu.
export const folhas = (lista) =>
  lista
    .map(
      ([nome, x, y, giro = 0, tam = 1, cor = 'perto']) =>
        `<g class="fo-${cor}" transform="translate(${x} ${y}) rotate(${giro}) scale(${tam})"><path d="${PLANTAS[nome].forma}"/><path class="fo-risco" d="${PLANTAS[nome].risco}"/></g>`,
    )
    .join('');
// Faz as folhas de um <svg> balançarem: a brisa de sempre, o vento da rolagem e o dedo ou o mouse que passa perto.
// lista é a mesma que foi para folhas(). nascem: as folhas crescem uma atrás da outra quando aparecem.
const BRISA = { larga: 1.5, curta: 2.4, costela: 2, lapis: 0.7 };
const PARA_CIMA = ['costela', 'lapis'];
export function balanca(svg, lista, sinal, nascem = true) {
  if (calmo()) return;
  const giros = molas(
      lista.map(() => 0),
      [[60, 4.2]],
    ),
    tamanhos = molas(
      lista.map(() => (nascem ? 0 : 1)),
      [[95, 9.5]],
    ),
    fases = lista.map(([, x, y], i) => (x + y) * 0.013 + i * 1.7),
    folha = [...svg.children];
  tamanhos.alvo.fill(nascem ? 0 : 1);
  let t = 0;
  const passo = (dt) => {
    t += dt;
    lista.forEach(([nome, x, y, giro = 0, tam = 1], i) => {
      if (t > 0.12 + i * 0.07) tamanhos.alvo[i] = 1;
      giros.alvo[i] =
        BRISA[nome] * (Math.sin(t * 1.1 + fases[i]) + 0.5 * Math.sin(t * 2.7 + fases[i] * 2)) + vento.forca * 24;
      const s = Math.max(0.001, tamanhos.v[i]) * tam,
        // a lâmina vira um pouco de lado, como folha no vento
        vira = s * (1 - 0.06 * (1 + Math.sin(t * 1.9 + fases[i])) - Math.min(0.3, Math.abs(giros.ligeira[i]) / 420)),
        largo = PARA_CIMA.includes(nome) ? [vira, s] : [s, vira];
      folha[i].setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${(giro + giros.v[i] - (1 - tamanhos.v[i]) * 50).toFixed(2)}) scale(${largo.map((v) => v.toFixed(3)).join(' ')})`,
      );
    });
    giros.passo(dt);
    tamanhos.passo(dt);
  };
  passo(0);
  animaNaTela(svg, passo, sinal);
  let antes = null;
  addEventListener(
    'pointermove',
    (e) => {
      const m = svg.getScreenCTM();
      if (!m || !svg.clientWidth) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()),
        [dx, dy] = antes ? [p.x - antes.x, p.y - antes.y] : [0, 0];
      antes = p;
      lista.forEach(([nome, x, y, giro = 0, tam = 1], i) => {
        // o meio da folha, e o quanto a mão que passou empurra para o lado
        const a = ((giro - (PARA_CIMA.includes(nome) ? 90 : 0)) * Math.PI) / 180,
          [cx, cy] = [x + Math.cos(a) * 230 * tam, y + Math.sin(a) * 230 * tam],
          perto = 1 - Math.hypot(p.x - cx, p.y - cy) / (260 * tam);
        if (perto > 0) giros.ligeira[i] += entre(dy * Math.cos(a) - dx * Math.sin(a), -40, 40) * perto * 4;
      });
    },
    { passive: true, signal: sinal },
  );
}
// O alto de um bloco: um ziguezague irregular, como o da testa do Mico, que morde o fim do bloco de cima na cor deste.
// Assim a ordem dos blocos pode mudar. A mesma semente dá sempre o mesmo desenho.
export function beira(cor, semente = 1) {
  let r = semente * 37 + 11;
  const sorte = () => (r = (r * 16807) % 2147483647) / 2147483647,
    p = [];
  for (let x = -20, i = 0; x < 2920; x += 84 * (0.72 + sorte() * 0.62), i++)
    p.push([x, 20 + (i % 2 ? 13 : -13) * (0.7 + sorte() * 0.5)]);
  return `<svg class="beira" viewBox="0 0 2880 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="var(--${cor})" d="M-20 42L${pontos(p)}L2920 42Z"/></svg>`;
}

// Uma chuva de folhas e ziguezagues, que sai do meio do alto e cai. Some sozinha.
const PEDACOS = ['folha', 'raio', 'corte'];
export function solta(onde, quantos = 34) {
  const { width: largura, height: alto } = onde.getBoundingClientRect(),
    chuva = document.createElement('div');
  chuva.className = 'chuva';
  chuva.setAttribute('aria-hidden', 'true');
  onde.append(chuva);
  const caem = Array.from({ length: quantos }, (_, i) => {
    const p = chuva.appendChild(document.createElement('i')),
      para = (Math.random() * 2 - 1) * largura * 0.62,
      sobe = alto * (0.16 + Math.random() * 0.3),
      giro = (Math.random() * 2 - 1) * 900,
      dura = 1500 + Math.random() * 1100;
    p.className = `${PEDACOS[i % PEDACOS.length]} p${i % 5}`;
    // sobe rápido, freia no alto e cai balançando
    const quadros = Array.from({ length: 13 }, (_, k) => {
      const u = k / 12,
        y = -sobe * 4 * u * (1 - u) * (1 - u) * 1.7 + alto * 1.05 * u * u * u;
      return {
        transform: `translate(${para * (1 - (1 - u) ** 2.2) + Math.sin(u * 9 + i) * 14 * u}px, ${y}px) rotate(${giro * u}deg) rotateX(${u * 720 + i * 40}deg)`,
      };
    });
    return p.animate(quadros, { duration: dura, delay: Math.random() * 160, fill: 'both' }).finished;
  });
  Promise.allSettled(caem).then(() => chuva.remove());
}
