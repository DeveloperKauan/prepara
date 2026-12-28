// Quem faz o Prepara, cada um na janela de casa, com a luz acesa.
import { esc } from './pecas.js';
const T = '#0a1617',
  o = `stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`,
  l = `fill="none" ${o}`;
const olhos = (x, y, d = 32) =>
  `<g class="ja-olhos"><path d="M${x - d / 2 - 3.5} ${y}h7v14h-7ZM${x + d / 2 - 3.5} ${y - 1}h7v14h-7Z" fill="${T}"/><path d="M${x - d / 2 - 3} ${y + 1}h3v4h-3ZM${x + d / 2 - 3} ${y}h3v4h-3Z" fill="#fff"/></g>`;
// rosto de frente: pele, cabelo de trás, cabelo da frente, roupa e o que a pessoa segura
const gente = [
  {
    roupa: '#8fe3d3',
    pele: '#a8683f',
    tras: `<path d="M58 78C40 70 44 44 62 42 62 22 88 14 100 24 114 12 140 22 140 42 158 46 162 70 144 80 154 100 138 118 124 112L78 112C62 118 46 100 58 78Z" fill="#3a1f1a" ${o}/>`,
    frente: `<path d="M68 78C62 60 74 50 86 56 94 44 112 44 118 54 132 50 138 64 132 78 122 70 114 66 106 70 94 64 80 68 68 78Z" fill="#3a1f1a" ${o}/><g fill="#fff" fill-opacity=".28" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M70 78h26l-1 25H74ZM104 78h26l-4 25h-21ZM95 85q5-4 10 0"/></g>`,
    mao: `<g transform="translate(150 158) rotate(16)"><path d="M-5-52h10v44l-5 10-5-10Z" fill="#f0603f" ${o}/></g><path d="M136 160q14-12 26 0 4 16-12 20-16 0-14-20Z" fill="#a8683f" ${o}/>`,
  },
  {
    roupa: '#ff9a76',
    pele: '#e3a878',
    tras: '',
    frente: `<path d="M66 82C60 50 72 34 98 34 126 28 142 46 134 82L128 68Q100 76 74 64Z" fill="#0f3b3f" ${o}/><path d="M58 84C52 36 148 36 142 84" fill="none" stroke="${T}" stroke-width="14" stroke-linecap="round"/><path d="M58 84C52 36 148 36 142 84" fill="none" stroke="#00e5e0" stroke-width="6" stroke-linecap="round"/><path d="M50 80h16v28H50ZM134 80h16v28h-16Z" fill="#00e5e0" ${o}/>`,
    mao: '',
  },
  {
    roupa: '#ffeacb',
    pele: '#8f5736',
    tras: `<path d="M56 128C46 92 48 40 100 36 154 40 154 92 144 128L124 134 76 134Z" fill="#23110f" ${o}/>`,
    frente: `<path d="M66 90C64 58 80 50 112 52 130 56 136 70 134 92 126 82 122 74 118 66 104 80 84 82 66 90Z" fill="#23110f" ${o}/>`,
    mao: `<g transform="translate(46 168) rotate(-8)"><path d="M-30-30Q-12-38 0-26 14-38 32-30V18Q14 10 0 20-14 10-30 18Z" fill="#7fb4ff" ${o}/><path d="M0-26V20" ${l}/></g>`,
  },
];
const janela = (i) => {
  const g = gente[i % 3];
  return `<svg class="ja-vidro" viewBox="-8 -4 216 238" aria-hidden="true"><defs><clipPath id="ja${i}"><path d="M24 26 177 22 180 194 21 197Z"/></clipPath></defs><path d="M8 11 192 6 196 210 5 213Z" fill="#0f7d7a" ${o}/><path class="ja-luz" d="M24 26 177 22 180 194 21 197Z"/>
  <g clip-path="url(#ja${i})"><g class="ja-gente" style="--a:${i * -0.7}s"><path d="M22 214C24 172 52 156 84 150L116 150C148 156 176 172 180 214Z" fill="${g.roupa}" ${o}/><path d="M86 118h28v30q-14 16-28 0Z" fill="${g.pele}" ${o}/><g transform="translate(100 146) scale(1.16) translate(-100 -134)"><g class="ja-cabeca">${g.tras}<path d="M68 78C68 52 132 50 134 76L128 112C122 132 80 132 74 114Z" fill="${g.pele}" ${o}/>${olhos(100, 84)}<path d="M100 98l5 7h-7M90 114q11 9 21-1" ${l} stroke-width="4"/>${g.frente}</g></g>${g.mao}</g><path class="ja-cortina" d="M24 22 62 20Q56 70 40 104 32 130 34 200L16 200Z" fill="${['#f0603f', '#f6fdfc', '#8fe3d3'][i % 3]}" ${o}/></g>
  <path d="M24 26 177 22 180 194 21 197Z" ${l}/><path d="M-3 203 203 197 205 217-5 222Z" fill="#f6fdfc" ${o}/></svg>`;
};
export const htmlEquipe = (equipe) =>
  equipe.length
    ? `<div class="equipe"><h2>Quem faz o Prepara entende de prova</h2><ul>${equipe.map((p, i) => `<li>${janela(i)}<p><b>${esc(p.nome)}</b>${esc(p.detalhe)}${p.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</p></li>`).join('')}</ul></div>`
    : '';
// A luz acende e as conversas chegam só quando aparecem na tela.
export function acendeJanelas(raiz) {
  const v = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting) {
          e.target.classList.add('acesa');
          v.unobserve(e.target);
        }
    },
    { threshold: 0.45 },
  );
  for (const e of raiz.querySelectorAll('.equipe li,.zap')) v.observe(e);
  return () => v.disconnect();
}
