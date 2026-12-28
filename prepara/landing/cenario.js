// O cenário da capa: a mata do Mico, recortada em ângulos, e a faixa dele em ziguezague, que separa um assunto do outro.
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
// Coisas de quem estuda, escondidas no meio das folhas.
const lapis = { forma: 'M-24 0H24V-250L0-306-24-250Z', risco: 'M-24-250H24M-8-40V-236M10-40V-236M-24-30H24' };
const fone = {
  forma: 'M-92 0C-104-150 104-150 92 0L112 6 112 74 66 84 60-6 70-10C74-104-74-104-70-10L-60-6-66 84-112 74-112 6Z',
  risco: 'M-88 14V70M88 14V70',
};
const relogio = { forma: 'M0-90L64-64 90 0 64 64 0 90-64 64-90 0-64-64Z', risco: 'M0-46V4L34 26' };
const PLANTAS = { larga, curta, costela, lapis, fone, relogio };
// Cada item é [planta, x, y, giro, tamanho, de fundo]. As de fundo são mais claras.
export const folhas = (lista) =>
  lista
    .map(
      ([nome, x, y, giro = 0, tam = 1, fundo]) =>
        `<g class="${fundo ? 'fo-longe' : 'fo-perto'}" transform="translate(${x} ${y}) rotate(${giro}) scale(${tam})"><path d="${PLANTAS[nome].forma}"/><path class="fo-risco" d="${PLANTAS[nome].risco}"/></g>`,
    )
    .join('');
// Folhas que saem das bordas de um bloco: [planta, borda ('e' ou 'd'), altura em %, giro, tamanho, de fundo].
export const mata = (lista) =>
  `<div class="mata" aria-hidden="true">${lista.map(([nome, borda, y, giro, tam, fundo]) => `<svg class="planta ${borda}" style="top:${y}%" width="1" height="1">${folhas([[nome, 0, 0, giro, tam, fundo]])}</svg>`).join('')}</div>`;

// Ziguezague irregular, como o da faixa na testa do Mico. A mesma semente dá sempre o mesmo desenho.
function dentes(de, ate, { alto = 22, passo = 92, semente = 7 } = {}) {
  let r = semente;
  const sorte = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const p = [];
  for (let x = de, i = 0; x < ate; x += passo * (0.72 + sorte() * 0.62), i++)
    p.push([x, (i % 2 ? alto : -alto) * (0.7 + sorte() * 0.5), sorte(), sorte()]);
  return p;
}
// A faixa inteira, com as duas beiras.
export function faixa(de, ate, { grossura = 62, ...o } = {}) {
  const p = dentes(de, ate, o);
  const cima = p.map(([x, y, a]) => [x, y - grossura / 2 - a * 6]),
    baixo = p.map(([x, y, a, b]) => [x + (b - 0.5) * 18, y + grossura / 2 + a * 8]).reverse();
  return `M${pontos(cima)}L${pontos(baixo)}Z`;
}
// O alto de um bloco: morde o fim do bloco de cima, na cor deste. Assim a ordem dos blocos pode mudar.
export function beira(cor, semente = 1) {
  const p = dentes(-20, 2920, { alto: 13, passo: 84, semente: semente * 37 + 11 });
  return `<svg class="beira" viewBox="0 0 2880 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="var(--${cor})" d="M-20 42L${pontos(p.map(([x, y]) => [x, y + 20]))}L2920 42Z"/></svg>`;
}
