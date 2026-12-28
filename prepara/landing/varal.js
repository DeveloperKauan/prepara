// A semana pendurada no varal: cada dia é uma roupa que balança, e no domingo o Mico está na rede.
import { Mico } from './mico.js';
import { esc } from './pecas.js';
const T = '#0a1617',
  o = `stroke="${T}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;
const f = `fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".32"`;
// roupa: contorno, dobras, e onde começa o texto. A corda passa em y = 0
const roupas = [
  {
    p: 'M-50 2-24-4Q0 14 24-4L50 2 84 30 62 52 52 44 54 112Q0 120-54 112L-52 44-62 52-84 30Z',
    d: 'M-44 60Q-40 84-46 104M44 62Q38 86 45 102',
    y: 40,
    w: 98,
    c: '#ff9a76',
  },
  {
    p: 'M-76-2 76-2 78 106Q54 116 28 107T-26 109-78 106Z',
    d: 'M-77 84 77 84M-77 94 77 94',
    y: 26,
    w: 140,
    c: '#f6fdfc',
  },
  {
    p: 'M-64 0 64 0 78 110 12 116 0 84-12 116-78 110Z',
    d: 'M-62 12 62 12M-58 26Q-54 60-62 96M58 26Q54 60 62 96',
    y: 30,
    w: 114,
    c: '#8fe3d3',
  },
  {
    p: 'M-40-2-22-2Q0 34 22-2L40-2Q42 32 66 42L64 112Q0 120-64 112L-66 42Q-42 32-40-2Z',
    d: 'M-52 66Q-48 88-54 104M52 66Q47 88 54 104',
    y: 48,
    w: 112,
    c: '#ffd166',
  },
  {
    p: 'M-46 0Q0 24 46 0L74 18 86 102 62 107 54 58 54 113Q0 120-54 113L-54 58-62 107-86 102-74 18Z',
    d: 'M-26 96Q0 88 26 96M-54 106Q0 112 54 106',
    y: 34,
    w: 98,
    c: '#ffeacb',
  },
  {
    p: 'M-80-2 80-2Q76 56 82 112 56 118 34 110T-20 113-82 110Q-76 56-80-2Z',
    d: 'M-50 0Q-46 50-54 106M52 0Q46 54 54 108',
    y: 26,
    w: 144,
    c: '#8fe3d3',
  },
];
const prende = (x) => `<path d="M${x - 5}-9h10v20l-5 5-5-5Z" fill="#ffd166" ${o.replace('4.5', '3')}/>`;
const fio = (y, s = 13) =>
  `M-900 ${y - 30}Q-300 ${y - 12} -20 ${y - 4}Q195 ${y + s} 410 ${y - 4}Q690 ${y - 12} 1290 ${y - 30}`;
const LINHAS = [22, 156, 290];
export const altoDaCorda = (x, y, s = 13) => {
  const u = (x + 20) / 430;
  return y - 4 + 2 * u * (1 - u) * (s + 4);
};
export class Varal {
  constructor(svg) {
    this.svg = svg;
    svg.setAttribute('viewBox', '0 0 390 516');
    svg.setAttribute('overflow', 'visible');
    this.t = 0;
    this.quando = 9;
  }
  // semana: [{ dia, o, m }]. Com cai = true, as roupas chegam uma a uma
  veste(semana, cai = true) {
    this.quando = cai ? -0.15 : 9;
    this.svg.innerHTML = `<path class="v-poste" d="M2-60V620" stroke="#0c4346" stroke-width="13" stroke-linecap="round"/><g fill="none" stroke="${T}" stroke-width="3">${LINHAS.map((y) => `<path d="${fio(y)}"/>`).join('')}</g>${semana
      .map((s, i) => {
        const r = roupas[i];
        return `<g class="roupa"><path d="${r.p}" fill="${r.c}" ${o}/><path d="${r.d}" ${f}/>${prende(-38)}${prende(38)}<g text-anchor="middle" fill="${T}"><text y="${r.y}" class="v-dia">${s.dia}</text><text y="${r.y + 21}" class="v-o">${esc(s.o)}</text><text y="${r.y + 39}" class="v-m">${s.m} min</text></g></g>`;
      })
      .join('')}<g class="rede-t"></g><g class="v-mico"></g><g class="rede"></g>`;
    this.svg.querySelectorAll('.v-o').forEach((t, i) => {
      const l = t.getComputedTextLength(),
        w = roupas[i]?.w;
      if (w && l > w) t.style.fontSize = `${((19 * w) / l).toFixed(1)}px`;
    });
    this.roupas = [...this.svg.querySelectorAll('.roupa')];
    this.rede = this.svg.querySelector('.rede');
    this.redeT = this.svg.querySelector('.rede-t');
    this.mico = new Mico(this.svg.querySelector('.v-mico'), 0.185);
    this.mico.cara('dorme', 'sorriso');
    this.mico.mao('E', 'solta');
    this.mico.mao('D', 'solta');
  }
  quadro(dt) {
    if (!this.roupas) return;
    this.t += dt;
    this.quando += dt;
    const t = this.t;
    this.roupas.forEach((g, i) => {
      const x = i % 2 ? 291 : 99,
        y = altoDaCorda(x, LINHAS[i >> 1]),
        k = Math.min(1, Math.max(0, (this.quando - i * 0.11) / 0.5)),
        e = 1 - (1 - k) ** 3,
        bate = k > 0 && k < 1 ? Math.sin(k * 9) * (1 - k) * 14 : 0,
        v = Math.sin(t * 1.5 - i * 0.9) + 0.5 * Math.sin(t * 2.7 - i * 1.7);
      g.setAttribute(
        'transform',
        `translate(${x} ${(y - (1 - e) * 420).toFixed(1)}) rotate(${(v * 1.5 + bate).toFixed(2)}) skewX(${(-v * 2.6 - bate * 0.6).toFixed(2)}) scale(1 ${(1 + Math.sin(t * 2.2 + i) * 0.012).toFixed(3)})`,
      );
      g.style.opacity = k > 0 ? 1 : 0;
    });
    // a rede do domingo
    const b = Math.sin(t * 1.3) * 9,
      m = this.mico,
      p = m.p;
    const y0 = 420,
      fundo = 482;
    this.redeT.innerHTML = `<path d="M-30 ${y0 - 34}Q60 ${y0 - 6} ${96 + b} ${y0 + 6}M420 ${y0 - 34}Q330 ${y0 - 6} ${294 + b} ${y0 + 6}" fill="none" stroke="${T}" stroke-width="3"/><path d="M${84 + b} ${y0 + 2}Q${195 + b} ${y0 + 44} ${306 + b} ${y0 + 2}Q${290 + b} ${fundo + 6} ${195 + b} ${fundo + 12} ${100 + b} ${fundo + 6} ${84 + b} ${y0 + 2}Z" fill="#c9573a" ${o}/>`;
    p.x = 214 + b;
    p.y = 462;
    p.rot = -66 + b * 0.3;
    p.cab = 22;
    p.maoE = [-70, -150];
    p.maoD = [60, 20];
    p.peE = [20, 130];
    p.peD = [96, 96];
    p.angPeE = 40;
    p.angPeD = 30;
    p.raboN = 2;
    m.quadro(dt);
    this.rede.innerHTML = `<path d="M${84 + b} ${y0 + 2}Q${150 + b} ${fundo - 6} ${215 + b} ${fundo - 16}T${306 + b} ${y0 + 2}Q${292 + b} ${fundo + 14} ${195 + b} ${fundo + 18} ${98 + b} ${fundo + 14} ${84 + b} ${y0 + 2}Z" fill="#f47857" ${o}/><text x="${196 + b}" y="${fundo + 3}" text-anchor="middle" class="v-o" fill="${T}" style="font-size:15.5px">Domingo é folga</text>`;
  }
}
