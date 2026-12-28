// A rua. Começa de madrugada, com uma janela acesa, e amanhece conforme a pessoa rola.
// No fim, o Mico puxa a corda e a faixa de aprovado desenrola com o nome que ela escrever.
import { Mico, suave, mistura, mola, passo } from './mico.js';
import { larga, parado } from './pecas.js';
const TINTA = '#07181b';
export const NOITE = {
  ceu: ['#021a1f', '#05333a', '#0b565a', '#2b8781'],
  longe2: '#0a4146',
  meio: '#07363c',
  meio2: '#052c32',
  perto: '#0e5c5f',
  sombra: '#0a474c',
  laje: '#157474',
  caixa: '#1d5fae',
  poste: '#04252a',
};
export const DIA = {
  ceu: ['#1fa3a3', '#86dccd', '#ffe7ba', '#ffb084'],
  longe2: '#79c4b8',
  meio: '#4aa79f',
  meio2: '#36958e',
  perto: '#ffc79a',
  sombra: '#f29b72',
  laje: '#fff0d6',
  caixa: '#3f8df2',
  poste: '#0c4346',
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const cor = (a, b, t) => {
  const x = hex(a),
    y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(mistura(v, y[i], t))).join(',')})`;
};
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// morro distante: casinhas empilhadas
function morro(g, w, h, P, dia, livre) {
  const r = semente(11),
    topo = (x) =>
      h *
      (0.52 -
        0.3 * Math.exp(-((x / w - 0.72) ** 2) / 0.05) -
        0.16 * Math.exp(-((x / w - 0.18) ** 2) / 0.03) +
        0.02 * Math.sin(x / 40));
  g.fillStyle = P.longe2;
  g.beginPath();
  g.moveTo(0, h);
  for (let x = 0; x <= w; x += 6) g.lineTo(x, topo(x));
  g.lineTo(w, h);
  g.fill();
  const cores = dia
    ? ['#ffd9b0', '#eafaf4', '#a8e4d8', '#ffc09c', '#7cc9bd', '#ffab86']
    : ['#0e5357', '#0c4b4f', '#11595c', '#0d4d52', '#0a4349', '#0f5054'];
  for (let y = 0; y < 15; y++)
    for (let x = -10; x < w; x += 17 + r() * 15) {
      const ty = topo(x) + y * 19 + r() * 7,
        l = 15 + r() * 15,
        a = 13 + r() * 9,
        k = r(),
        c = cores[Math.floor(r() * 6)],
        j = r(),
        jx = r();
      if (ty > h || k < 0.1) continue;
      g.fillStyle = c;
      g.fillRect(x, ty, l, a + 9);
      g.fillStyle = dia ? 'rgba(15,90,90,.2)' : 'rgba(2,26,31,.35)';
      g.fillRect(x + l * 0.68, ty, l * 0.32, a + 9);
      if ((dia ? j > 0.4 : j > 0.56) && livre(x + 6, ty + 7)) {
        g.fillStyle = dia ? 'rgba(12,80,84,.5)' : ['#ffd98a', '#ffc27a', '#d8f7ee'][Math.floor(jx * 3)];
        g.fillRect(x + 4 + jx * 4, ty + 5, 4, 4.6);
      }
    }
}
// quarteirão do meio: telhados, caixas d'água, antenas, árvores
function quarteirao(g, w, h, P, dia, livre) {
  const r = semente(5);
  let x = -20;
  while (x < w + 40) {
    const l = 58 + r() * 60,
      a = h * (0.4 + r() * 0.3),
      y = h - a,
      tipo = r();
    g.fillStyle = r() > 0.5 ? P.meio : P.meio2;
    g.beginPath();
    if (tipo < 0.5) {
      g.moveTo(x - 5, y + 16);
      g.lineTo(x + l / 2, y - 12);
      g.lineTo(x + l + 5, y + 16);
      g.lineTo(x + l, h);
      g.lineTo(x, h);
    } else g.rect(x, y, l, a);
    g.fill();
    if (tipo >= 0.5) {
      g.fillRect(x - 4, y - 5, l + 8, 7);
      if (r() > 0.35) {
        const tx = x + l * (0.2 + r() * 0.4);
        g.beginPath();
        g.moveTo(tx, y - 5);
        g.lineTo(tx - 3, y - 25);
        g.lineTo(tx + 25, y - 25);
        g.lineTo(tx + 22, y - 5);
        g.fill();
        g.fillRect(tx - 5, y - 29, 32, 5);
      }
    }
    if (r() > 0.55) {
      const ax = x + l * 0.75,
        ay = y - (tipo < 0.5 ? 0 : 4);
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax, ay - 30);
      g.moveTo(ax - 10, ay - 28);
      g.lineTo(ax + 10, ay - 24);
      g.moveTo(ax - 7, ay - 21);
      g.lineTo(ax + 7, ay - 18);
      g.stroke();
    }
    const j1 = r(),
      j2 = r();
    g.fillStyle = dia ? 'rgba(6,58,62,.4)' : '#ffc76a';
    if (j1 > (dia ? 0.3 : 0.72) && livre(x + l * 0.2, y + 34)) g.fillRect(x + l * 0.2, y + 28, 11, 13);
    if (j2 > (dia ? 0.3 : 0.88) && livre(x + l * 0.58, y + 40)) g.fillRect(x + l * 0.58, y + 34, 11, 13);
    if (r() > 0.62) {
      g.fillStyle = dia ? '#2c8a7f' : '#063a3c';
      const ax = x + l + 6,
        ay = h - a * 0.72;
      for (const [dx, dy, R] of [
        [0, 0, 24],
        [-17, 13, 18],
        [18, 11, 20],
        [2, 24, 22],
      ]) {
        g.beginPath();
        g.arc(ax + dx, ay + dy, R, 0, 7);
        g.fill();
      }
      g.fillRect(ax - 3, ay + 20, 6, a);
    }
    x += l + r() * 12;
  }
}
// a casa da frente, no traço do Mico. 0..250 de largura, laje em y=0
function casa(g, P, dia) {
  const st = (w = 4.5) => {
    g.lineWidth = w;
    g.strokeStyle = TINTA;
    g.lineJoin = g.lineCap = 'round';
    g.stroke();
  };
  const forma = (pts, c, w) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (w !== 0) st(w);
  };
  forma(
    [
      [6, 8],
      [186, 8],
      [186, 620],
      [6, 620],
    ],
    P.perto,
  );
  forma(
    [
      [186, 8],
      [250, 8],
      [250, 620],
      [186, 620],
    ],
    P.sombra,
  );
  g.fillStyle = dia ? 'rgba(242,155,114,.55)' : 'rgba(3,34,39,.35)';
  for (const [x, y, l] of [
    [22, 176, 26],
    [36, 187, 26],
    [132, 150, 24],
    [146, 161, 24],
    [20, 330, 24],
    [150, 40, 22],
    [140, 380, 24],
    [30, 460, 26],
  ])
    g.fillRect(x, y, l, 7);
  const jl = g.createRadialGradient(92, 84, 6, 92, 84, 74);
  if (dia) {
    jl.addColorStop(0, '#1b8f8a');
    jl.addColorStop(1, '#0f6f6d');
  } else {
    jl.addColorStop(0, '#fff0bd');
    jl.addColorStop(0.45, '#ffd166');
    jl.addColorStop(1, '#ffab5e');
  }
  g.beginPath();
  g.rect(44, 44, 100, 82);
  g.fillStyle = jl;
  g.fill();
  if (!dia) {
    // alguém estudando
    g.fillStyle = '#0a3a3f';
    g.beginPath();
    g.arc(84, 86, 13, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(62, 126);
    g.quadraticCurveTo(64, 99, 85, 98);
    g.quadraticCurveTo(103, 101, 106, 126);
    g.fill();
    g.beginPath();
    g.arc(80, 74, 8, 0, 7);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#0a3a3f';
    g.beginPath();
    g.moveTo(131, 126);
    g.lineTo(131, 104);
    g.lineTo(120, 88);
    g.stroke();
    g.beginPath();
    g.moveTo(108, 92);
    g.lineTo(122, 80);
    g.lineTo(129, 92);
    g.closePath();
    g.fill();
    g.fillRect(104, 117, 24, 4);
  } else {
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath();
    g.moveTo(54, 118);
    g.lineTo(76, 52);
    g.lineTo(86, 52);
    g.lineTo(64, 118);
    g.fill();
  }
  g.beginPath();
  g.rect(44, 44, 100, 82);
  st();
  g.beginPath();
  g.moveTo(94, 44);
  g.lineTo(94, 126);
  st(3.4);
  forma(
    [
      [36, 126],
      [152, 126],
      [152, 136],
      [36, 136],
    ],
    P.laje,
    4,
  );
  forma(
    [
      [28, 226],
      [84, 226],
      [84, 340],
      [28, 340],
    ],
    dia ? '#0f7d7a' : '#073a3f',
  );
  forma(
    [
      [108, 222],
      [172, 222],
      [172, 282],
      [108, 282],
    ],
    dia ? '#8fe3d3' : '#0b4a4e',
  );
  g.beginPath();
  for (let x = 118; x < 170; x += 11) {
    g.moveTo(x, 224);
    g.lineTo(x, 280);
  }
  st(3);
  forma(
    [
      [-6, -6],
      [262, -6],
      [262, 12],
      [-6, 12],
    ],
    P.laje,
  );
  g.beginPath();
  g.moveTo(170, -10);
  g.lineTo(163, -58);
  g.lineTo(241, -58);
  g.lineTo(234, -10);
  g.closePath();
  g.fillStyle = P.caixa;
  g.fill();
  st();
  forma(
    [
      [158, -70],
      [246, -70],
      [246, -57],
      [158, -57],
    ],
    P.caixa,
  );
  g.beginPath();
  g.moveTo(180, -44);
  g.lineTo(224, -44);
  g.moveTo(182, -30);
  g.lineTo(222, -30);
  g.lineWidth = 3;
  g.strokeStyle = dia ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.16)';
  g.stroke();
  g.beginPath();
  g.moveTo(14, -6);
  g.lineTo(14, -92);
  g.moveTo(-6, -88);
  g.lineTo(36, -78);
  g.moveTo(0, -72);
  g.lineTo(30, -65);
  g.moveTo(5, -57);
  g.lineTo(24, -53);
  st(3.6);
}
function poste(g, h, P) {
  g.fillStyle = P.poste;
  g.beginPath();
  g.moveTo(-7, h);
  g.lineTo(-5, 0);
  g.lineTo(5, 0);
  g.lineTo(7, h);
  g.fill();
  g.fillRect(-34, 16, 68, 7);
  g.fillRect(-26, 40, 52, 6);
  for (const x of [-30, -12, 10, 28]) g.fillRect(x - 2, 6, 5, 11);
  g.fillRect(9, 58, 22, 34);
  g.fillRect(12, 54, 16, 5);
}

export class Rua {
  // de, ate: faixa do dia (0 madrugada, 1 manhã) percorrida na rolagem desta seção
  constructor(palco, { de = 0, ate = 0.2, faixa = false, livre } = {}) {
    this.palco = palco;
    this.de = de;
    this.ate = ate;
    this.temFaixa = faixa;
    this.livre = livre;
    palco.insertAdjacentHTML(
      'afterbegin',
      '<canvas class="r-ceu"></canvas><canvas class="r-pano"></canvas><svg class="r-mico" aria-hidden="true"></svg>',
    );
    [this.ceu, this.pano] = palco.querySelectorAll('canvas');
    this.svg = palco.querySelector('.r-mico');
    this.cx = this.ceu.getContext('2d');
    this.cp = this.pano.getContext('2d');
    this.t = 0;
    this.p = 0;
    this.nome = '';
    this.abre = mola(0, 70, 8);
    this.puxa = 0;
    this.aves = Array.from({ length: 5 }, (_, i) => ({ x: -0.1 - i * 0.07, y: 0.24 + (i % 3) * 0.035, f: i }));
    this.papeis = [];
  }
  folha(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * this.D);
    c.height = Math.ceil(h * this.D);
    const g = c.getContext('2d');
    g.scale(this.D, this.D);
    return [c, g];
  }
  mede() {
    const W = (this.W = this.palco.clientWidth),
      H = (this.H = this.palco.clientHeight),
      // em tela grande e muito nítida o desenho fica um pouco menor, para o amanhecer não engasgar
      D = (this.D = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.2e6 / (W * H))));
    this.largo = larga();
    const E = (this.E = this.largo
      ? Math.min(1.5, H / 640)
      : Math.max(0.86, Math.min(W > 600 ? H / 700 : 1.1, W / 390)));
    for (const c of [this.ceu, this.pano]) {
      c.width = W * D;
      c.height = H * D;
    }
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.feito = -1;
    const cam = (this.cam = { lw: W * 1.16, h1: H * 0.52, h2: H * 0.4, hc: 720 * E, wc: 290 * E });
    // atrás do texto miúdo nada fica aceso: luz colada na letra parece ponto ou acento
    const canto = this.palco.getBoundingClientRect(),
      linhas = [...this.palco.querySelectorAll('.r-texto p, .r-texto small')].flatMap((e) => {
        const f = document.createRange();
        f.selectNodeContents(e);
        return [...f.getClientRects()];
      }),
      livre = (x, y) =>
        !linhas.some(
          (l) =>
            x > l.left - canto.left - 28 &&
            x < l.right - canto.left + 28 &&
            y > l.top - canto.top - 16 &&
            y < l.bottom - canto.top + 14,
        ),
      dx = (cam.lw - W) / 2;
    for (const [k, P, dia] of [
      ['n', NOITE, 0],
      ['d', DIA, 1],
    ]) {
      let [c, g] = this.folha(cam.lw, cam.h1);
      morro(g, cam.lw, cam.h1, P, dia, (x, y) => livre(x - dx, y + H * 0.9 - cam.h1));
      cam['m' + k] = c;
      [c, g] = this.folha(cam.lw, cam.h2);
      quarteirao(g, cam.lw, cam.h2, P, dia, (x, y) => livre(x - dx, y + H - cam.h2 + 14 * E));
      cam['q' + k] = c;
      [c, g] = this.folha(cam.wc, cam.hc);
      g.scale(E, E);
      g.translate(14, 100);
      casa(g, P, dia);
      cam['c' + k] = c;
      [c, g] = this.folha(80 * E, H);
      g.scale(E, E);
      g.translate(40, 4);
      poste(g, H / E, P);
      cam['p' + k] = c;
    }
    const r = semente(3);
    cam.estrelas = Array.from({ length: this.largo ? 110 : 60 }, () => [
      r() * W,
      r() * H * 0.6,
      0.5 + r() * 1.1,
      r() * 6,
    ]).filter(([x, y]) => livre(x, y));
    this.svg.replaceChildren();
    this.mico = new Mico(this.svg, (this.largo ? 0.3 : 0.27) * E);
    this.celular();
    // a laje fica logo abaixo do texto, com o Mico inteiro à mostra
    const pe = this.livre ? this.livre.getBoundingClientRect().bottom - this.palco.getBoundingClientRect().top : 0;
    this.casaX = this.largo ? W * 0.56 : W * 0.245;
    this.casaY = this.largo ? H - 340 * E : this.temFaixa ? H - 176 * E : Math.max(H - 250 * E, pe + 160 * E);
    this.pe = pe;
    this.posteX = this.largo ? W * 0.93 : W * 0.115;
    this.posteY = this.largo ? H * 0.3 : this.casaY - 74 * E;
    if (this.temFaixa) this.tecer();
    const b = this.palco.querySelector('.balao');
    if (b)
      b.style.cssText = `left:${Math.min(this.casaX + (this.largo ? 174 : 158) * E, W - b.offsetWidth - 6)}px;top:${Math.max(this.casaY - (this.largo ? 186 : 158) * E, this.largo ? 0 : pe + 3)}px`;
  }
  celular() {
    const g = this.mico.gFrente;
    g.innerHTML =
      '<g class="cel"><path d="M-22-46 24-40 18 44-28 38Z" fill="#2b4bff" stroke="#0a1617" stroke-width="10" stroke-linejoin="round"/><circle cx="-6" cy="-26" r="6" fill="#0a1617"/></g>';
    this.cel = g.firstChild;
  }
  tecer() {
    const { W, H, largo } = this,
      w = largo ? W * 0.5 : W * 0.93,
      h = largo ? w * 0.2 : Math.min(w * 0.3, H * 0.15),
      [c, g] = this.folha(w, h);
    this.tecido = { c, w, h };
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd166';
    g.fillRect(0, 0, w, h * 0.08);
    g.fillRect(0, h * 0.92, w, h * 0.08);
    const linha = `${(this.nome || 'Seu nome').trim()} passou!`;
    let f = h * 0.54;
    g.textAlign = 'center';
    g.font = `900 ${f}px Winky`;
    const m = g.measureText(linha).width;
    if (m > w * 0.89) {
      f *= (w * 0.89) / m;
      g.font = `900 ${f}px Winky`;
    }
    const y = h * 0.5 + f * 0.3;
    g.fillStyle = '#0a1617';
    g.fillText(linha, w / 2 + f * 0.05, y + f * 0.06);
    g.fillStyle = '#f0603f';
    g.fillText(linha, w / 2, y);
  }
  escreve(nome) {
    this.nome = nome;
    this.tecer();
    this.festa();
  }
  festa() {
    if (parado) return;
    if (this.abre.v > 0.6)
      for (let i = 0; i < 16; i++)
        this.papeis.push({
          x: this.W * Math.random(),
          y: this.H * 0.3,
          vx: (Math.random() - 0.5) * 160,
          vy: -160 - Math.random() * 200,
          a: Math.random() * 6,
          c: ['#ffd166', '#ff9a76', '#00e5e0', '#fffaf0', '#0f7d7a'][i % 5],
        });
  }
  cenario(P, k, dia, q) {
    // k: 'n' ou 'd'
    const { W, H, E, cx, cam, largo, t } = this,
      noite = k === 'n',
      sobe = this.temFaixa ? 0 : q;
    const g = cx.createLinearGradient(0, 0, 0, H * (noite ? 0.8 : 0.66));
    [0, 0.4, 0.74, 1].forEach((s, i) => g.addColorStop(s, P.ceu[i]));
    cx.fillStyle = g;
    cx.fillRect(0, 0, W, H);
    if (noite) {
      cx.fillStyle = '#eafffb';
      for (const [x, y, r, f] of cam.estrelas) {
        cx.globalAlpha = 0.4 + 0.35 * Math.sin(t * 1.4 + f);
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.fill();
      }
      cx.globalAlpha = 1;
      const lx = W * (largo ? 0.925 : 0.86),
        ly = largo ? Math.max(H * 0.15, 118 * E) : 112 * E,
        R = (largo ? 44 : 23) * E,
        gl = cx.createRadialGradient(lx, ly, R * 0.6, lx, ly, R * 5);
      gl.addColorStop(0, 'rgba(190,255,244,.34)');
      gl.addColorStop(1, 'rgba(190,255,244,0)');
      cx.fillStyle = gl;
      cx.fillRect(lx - R * 5, ly - R * 5, R * 10, R * 10);
      cx.fillStyle = '#f2fffb';
      cx.beginPath();
      cx.arc(lx, ly, R, 0, 7);
      cx.fill();
      cx.fillStyle = 'rgba(143,227,211,.5)';
      for (const [x, y, r] of [
        [-0.3, -0.2, 0.22],
        [0.25, 0.3, 0.28],
        [0.3, -0.38, 0.14],
      ]) {
        cx.beginPath();
        cx.arc(lx + x * R, ly + y * R, r * R, 0, 7);
        cx.fill();
      }
    } else {
      const [sx, sy] = this.sol(dia),
        Q = (largo ? 90 : 56) * E,
        gl = cx.createRadialGradient(sx, sy, Q * 0.5, sx, sy, Q * 6);
      gl.addColorStop(0, 'rgba(255,244,208,.95)');
      gl.addColorStop(0.3, 'rgba(255,221,160,.5)');
      gl.addColorStop(1, 'rgba(255,200,150,0)');
      cx.fillStyle = gl;
      cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#fff6dc';
      cx.beginPath();
      cx.arc(sx, sy, Q, 0, 7);
      cx.fill();
      cx.strokeStyle = 'rgba(6,54,59,.75)';
      cx.lineWidth = 2.4;
      cx.lineCap = 'round';
      for (const v of this.aves) {
        const x = v.x * W,
          y = (v.y + 0.012 * Math.sin(t + v.f)) * H + (largo ? 0 : H * 0.14),
          b = 7 * E,
          f = Math.sin(t * 9 + v.f * 2) * 4;
        cx.beginPath();
        cx.moveTo(x - b, y - f);
        cx.quadraticCurveTo(x - b * 0.4, y - 3, x, y);
        cx.quadraticCurveTo(x + b * 0.4, y - 3, x + b, y - f);
        cx.stroke();
      }
    }
    const dx = (cam.lw - W) / 2,
      vx = Math.sin(t * 0.1) * 4;
    cx.drawImage(cam['m' + k], -dx + vx, H - cam.h1 - H * 0.1 - sobe * H * 0.03, cam.lw, cam.h1);
    const nv = cx.createLinearGradient(0, H * 0.55, 0, H * 0.86),
      c = noite ? '43,135,129' : '255,214,170';
    nv.addColorStop(0, `rgba(${c},0)`);
    nv.addColorStop(1, `rgba(${c},${noite ? 0.4 : 0.55})`);
    cx.fillStyle = nv;
    cx.fillRect(0, H * 0.5, W, H * 0.5);
    cx.drawImage(cam['q' + k], -dx + vx * 2, H - cam.h2 + 14 * E - sobe * H * 0.06, cam.lw, cam.h2);
    const px = this.posteX,
      py = this.posteY - sobe * H * 0.08;
    cx.strokeStyle = P.poste;
    cx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      cx.beginPath();
      cx.moveTo(px, py + (20 + i * 7) * E);
      cx.quadraticCurveTo(px * 0.5, py + (54 + i * 14) * E + Math.sin(t * 0.9 + i) * 3, -20, py + (10 + i * 14) * E);
      cx.stroke();
      cx.beginPath();
      cx.moveTo(px, py + (20 + i * 7) * E);
      cx.quadraticCurveTo(
        (px + W) / 2,
        py + (largo ? 40 + i * 9 : 74 + i * 11) * E + Math.sin(t * 0.8 + i) * 3,
        W + 30,
        py + (6 + i * 10) * E,
      );
      cx.stroke();
    }
    cx.drawImage(cam['p' + k], px - 40 * E, py, 80 * E, H);
    const hx = this.casaX,
      hy = this.casaY - sobe * H * 0.1;
    if (noite) {
      const jx = hx + 104 * E,
        jy = hy + 85 * E,
        Z = 210 * E,
        gl = cx.createRadialGradient(jx, jy, 20 * E, jx, jy, Z);
      gl.addColorStop(0, `rgba(255,209,102,${0.42 + 0.03 * Math.sin(t * 7)})`);
      gl.addColorStop(1, 'rgba(255,209,102,0)');
      cx.fillStyle = gl;
      cx.fillRect(jx - Z, jy - Z, Z * 2, Z * 2);
    }
    cx.drawImage(cam['c' + k], hx, hy - 100 * E, cam.wc, cam.hc);
  }
  sol(dia) {
    const { W, H, E, largo } = this;
    return [W * (largo ? 0.3 : 0.26), mistura(H * 0.84, largo ? H * 0.5 : this.casaY - 96 * E, suave(0.2, 0.8, dia))];
  }
  quadro(dt, p) {
    this.t += dt;
    this.p += (p - this.p) * Math.min(1, dt * 9);
    const { W, H, E, cx } = this,
      q = this.p,
      dia = mistura(this.de, this.ate, q);
    for (const v of this.aves) {
      v.x += dt * 0.035;
      if (v.x > 1.15) v.x = -0.15;
    }
    // parado, o fundo é refeito 20 vezes por segundo, porque só fio, estrela e pássaro se mexem
    const [sx, sy] = this.sol(dia),
      longe = Math.hypot(W, H) * 1.1,
      raio = suave(0.3, 0.68, dia) ** 1.4 * longe;
    const refaz = Math.abs(dia - this.diaFeito) > 0.0005 || !(this.t - this.feito < 0.046);
    if (refaz) {
      this.feito = this.t;
      this.diaFeito = dia;
      cx.setTransform(this.D, 0, 0, this.D, 0, 0);
      cx.globalAlpha = 1;
    }
    if (refaz && raio < longe * 0.98) this.cenario(NOITE, 'n', dia, q);
    if (refaz && raio > 1) {
      cx.save();
      if (raio < longe * 0.98) {
        cx.beginPath();
        cx.arc(sx, sy, raio + 26 * E, 0, 7);
        cx.fillStyle = 'rgba(255,231,186,.35)';
        cx.fill();
        cx.beginPath();
        cx.arc(sx, sy, raio + 10 * E, 0, 7);
        cx.fillStyle = '#ffe7ba';
        cx.fill();
        cx.beginPath();
        cx.arc(sx, sy, raio, 0, 7);
        cx.clip();
      }
      this.cenario(DIA, 'd', dia, q);
      cx.restore();
    }
    this.raio = raio / longe;
    const sobe = this.temFaixa ? 0 : q;
    this.cp.setTransform(this.D, 0, 0, this.D, 0, 0);
    this.cp.clearRect(0, 0, W, H);
    this.atua(dt, q, this.casaX, this.casaY - sobe * H * 0.1, dia);
  }
  // o que o Mico faz em cada momento
  atua(dt, q, hx, hy) {
    const { mico, E, t } = this,
      m = mico.p,
      e = mico.escala,
      bx = hx + 100 * E;
    const senta = () => {
      m.x = bx;
      m.y = hy - 6 * E - 30 * e;
      m.rot = 0;
      m.sx = m.sy = 1;
      m.tronco = 0;
      m.cab = Math.sin(t * 1.6) * 3;
      m.peE = [-104, 40];
      m.peD = [96, 44];
      m.angPeE = 168;
      m.angPeD = 12;
      m.maoE = [-30, -50];
      m.maoD = [46, -46];
      m.angE = -20;
      m.angD = 200;
      m.cotE = 1;
      m.cotD = -1;
      mico.mao('E', 'punho');
      mico.mao('D', 'punho');
    };
    if (!this.temFaixa) {
      senta();
      this.cel.style.display = '';
      this.cel.setAttribute('transform', `translate(8 ${-56 + Math.sin(t * 1.2) * 2}) rotate(6)`);
      const ergue = Math.sin(t * 0.45) > 0.55;
      mico.cara('aberto', 'sorriso');
      this.dedo
        ? mico.olharPara((this.dedo.x - m.x) / 170, (this.dedo.y - m.y + 200 * e) / 170)
        : mico.olharPara(ergue ? -0.7 : 0.15, ergue ? -0.7 : 0.9);
      mico.quadro(dt);
      return;
    }
    this.cel.style.display = 'none';
    const aberta = q > 0.5;
    if (aberta && !this.eraAberta) this.puxa = 0;
    this.eraAberta = aberta;
    this.puxa += dt;
    const { W, H, largo, tecido } = this,
      x0 = largo ? W * 0.045 : (W - tecido.w) / 2,
      y0 = this.pe + (largo ? 34 : 20) * E;
    this.abre.alvo = aberta && this.puxa > 0.28 ? 1 : 0;
    passo(this.abre, dt);
    if (this.abre.alvo && !this.jaFesta && this.abre.v > 0.9) {
      this.jaFesta = true;
      this.festa();
    }
    if (!aberta) this.jaFesta = false;
    const chega = suave(0.12, 0.42, q);
    if (chega > 0.01) this.pendura(Math.max(0, this.abre.v), x0, y0 - (1 - chega) * (tecido.h + 60 * E + y0 * 0.4));
    if (!aberta) {
      senta();
      m.maoE = [-88, 20];
      m.maoD = [96, 14];
      m.angE = m.angD = 90;
      mico.mao('E', 'solta');
      mico.mao('D', 'solta');
      mico.cara('aberto', q > 0.2 ? 'oh' : 'sorriso');
      mico.olharPara(-0.3, q > 0.15 ? -1 : 0.2);
    } else {
      const k = this.puxa,
        sobe = suave(0, 0.2, k) - suave(0.2, 0.42, k) * 0.35,
        per = 1.02,
        f = ((k - 0.5) % per) / per,
        comemora = !parado && k > 0.5 && k < 0.5 + per * 5,
        pula = comemora ? Math.sin((Math.max(0, f - 0.14) / 0.86) * Math.PI) : 0,
        amassa = comemora && f < 0.14 ? Math.sin((f / 0.14) * Math.PI) : 0;
      m.x = bx;
      m.y = hy - 6 * E - 146 * e - pula * (this.largo ? 62 : 30) * E;
      m.sx = 1 + amassa * 0.07;
      m.sy = 1 - amassa * 0.1;
      m.tronco = 0;
      m.cab = Math.sin(t * 5) * (2 + pula * 5);
      m.angPeE = 176 - pula * 40;
      m.angPeD = 4 + pula * 34;
      m.peE = [-62, 138 - pula * 22];
      m.peD = [58, 134 - pula * 34];
      m.angE = m.angD = null;
      m.maoE = [mistura(-90, -140, sobe), mistura(20, -176, sobe) + Math.sin(t * 11) * 9 * (1 - pula)];
      m.maoD = [mistura(96, 146, sobe), mistura(14, -178, sobe) - Math.sin(t * 11) * 9 * (1 - pula)];
      mico.bracoAtras(true);
      mico.mao('E', 'aberta');
      mico.mao('D', 'aberta');
      mico.cara('feliz', 'riso');
      mico.olharPara(-0.2, -0.6);
    }
    mico.quadro(dt);
    this.solta(dt);
  }
  pendura(k, x0, y0) {
    const {
        cp,
        E,
        t,
        W,
        tecido: { c, w, h },
        largo,
      } = this,
      N = Math.ceil(w / 3),
      sw = c.width / N,
      dw = w / N,
      alt = h * k;
    const corda = (u) => y0 + Math.sin(u * Math.PI) * 13 * E + Math.sin(t * 1.3 + u * 3) * 1.6,
      onda = (u) =>
        (Math.sin(u * 9 - t * 3.1) * 5.4 + Math.sin(u * 17 - t * 4.6) * 2.2) *
        E *
        Math.min(1, u * 7, (1 - u) * 7 + 0.25) *
        Math.min(1, k + 0.1),
      baixo = (u) => corda(u) + onda(u) * 0.35 + alt + onda(u + 0.05) * 1.1;
    cp.strokeStyle = '#0a1617';
    cp.lineCap = cp.lineJoin = 'round';
    cp.lineWidth = 3;
    cp.beginPath();
    cp.moveTo(-10, y0 - 22 * E);
    cp.lineTo(x0, corda(0));
    cp.moveTo(largo ? this.casaX + 30 * E : W + 10, largo ? this.casaY - 92 * E : y0 - 28 * E);
    cp.lineTo(x0 + w, corda(1));
    cp.stroke();
    if (k > 0.02) {
      for (let i = 0; i < N; i++) {
        const u = i / N,
          a = corda(u) + onda(u) * 0.35,
          b = baixo(u) - a,
          inc = (onda(u + 0.012) - onda(u)) / (w * 0.012),
          s = Math.max(-1, Math.min(1, inc * 3.2));
        cp.drawImage(
          c,
          i * sw,
          c.height * (1 - Math.min(1, k)),
          sw,
          c.height * Math.min(1, k),
          x0 + i * dw,
          a,
          dw + 0.7,
          b,
        );
        cp.fillStyle = s > 0 ? `rgba(0,62,66,${s * 0.32})` : `rgba(255,255,255,${-s * 0.4})`;
        cp.fillRect(x0 + i * dw, a, dw + 0.7, b);
      }
      cp.lineWidth = 3.4;
      for (const fim of [corda, baixo]) {
        cp.beginPath();
        for (let i = 0; i <= N; i += 2) {
          const u = i / N,
            y = fim(u) + (fim === corda ? onda(u) * 0.35 : 0);
          i ? cp.lineTo(x0 + i * dw, y) : cp.moveTo(x0, y);
        }
        cp.stroke();
      }
      cp.beginPath();
      cp.moveTo(x0, corda(0));
      cp.lineTo(x0, baixo(0));
      cp.moveTo(x0 + w, corda(1));
      cp.lineTo(x0 + w, baixo(1));
      cp.stroke();
    }
    const rolo = Math.max(0, 1 - k) * 15 * E;
    if (rolo > 1) {
      cp.beginPath();
      for (let i = 0; i <= N; i += 3) {
        const u = i / N,
          y = baixo(u) + rolo * 0.6;
        i ? cp.lineTo(x0 + i * dw, y) : cp.moveTo(x0 + 2, y);
      }
      cp.lineWidth = rolo * 2 + 7;
      cp.stroke();
      cp.strokeStyle = '#fffaf0';
      cp.lineWidth = rolo * 2;
      cp.stroke();
      cp.strokeStyle = '#ffd166';
      cp.lineWidth = 6;
      for (const u of [0.18, 0.5, 0.82]) {
        const y = baixo(u) + rolo * 0.6;
        cp.beginPath();
        cp.moveTo(x0 + u * w, y - rolo);
        cp.lineTo(x0 + u * w, y + rolo);
        cp.stroke();
      }
    }
  }
  solta(dt) {
    const c = this.cp;
    for (let i = this.papeis.length - 1; i >= 0; i--) {
      const p = this.papeis[i];
      p.vy += 420 * dt;
      p.vx *= 0.99;
      p.vy = Math.min(p.vy, 130);
      p.x += (p.vx + Math.sin(this.t * 4 + p.a) * 40) * dt;
      p.y += p.vy * dt;
      p.a += dt * 5;
      if (p.y > this.H) {
        this.papeis.splice(i, 1);
        continue;
      }
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.a);
      c.scale(1, Math.cos(p.a * 1.7));
      c.fillStyle = p.c;
      c.fillRect(-5 * this.E, -3.4 * this.E, 10 * this.E, 7 * this.E);
      c.restore();
    }
  }
}
