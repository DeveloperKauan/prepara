// O cenário da capa: a mata do Mico, recortada em ângulos, e o ziguezague que separa um assunto do outro.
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
// Folhas que saem das bordas de um bloco: [planta, borda ('e' ou 'd'), altura em %, giro, tamanho, cor].
export const mata = (lista) =>
  `<div class="mata" aria-hidden="true">${lista.map(([nome, borda, y, giro, tam, cor]) => `<svg class="planta ${borda}" style="top:${y}%" width="1" height="1">${folhas([[nome, 0, 0, giro, tam, cor]])}</svg>`).join('')}</div>`;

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
