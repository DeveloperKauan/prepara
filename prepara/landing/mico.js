// Mico de corpo inteiro, desenhado peça por peça para poder se mexer de verdade.
// A cabeça é a do design system. Corpo, braços, pernas e rabo são curvas recalculadas a cada quadro.
// Unidades: as da cabeça (450 de largura). A bacia fica em (0,0); y cresce para baixo.
const TINTA = '#0a1617',
  CARA = '#f6fdfc',
  PELO = '#00474c',
  FAIXA = '#00e5e0';
const NS = 'http://www.w3.org/2000/svg';
const cria = (t, a = {}, pai) => {
  const e = document.createElementNS(NS, t);
  for (const k in a) e.setAttribute(k, a[k]);
  pai?.append(e);
  return e;
};
const n = (v) => Math.round(v * 10) / 10;
export const mola = (v = 0, k = 90, c = 12) => ({ v, d: 0, alvo: v, k, c });
export function passo(m, dt) {
  m.d += ((m.alvo - m.v) * m.k - m.d * m.c) * dt;
  m.v += m.d * dt;
  return m.v;
}
export const suave = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const mistura = (a, b, t) => a + (b - a) * t;
const gira = ([x, y], a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
};
const soma = ([a, b], [c, d]) => [a + c, b + d];
export const RAD = Math.PI / 180;

const traco = (d, w, cor = 'none') => `<path d="${d}" fill="${cor}" stroke="${TINTA}" stroke-width="${w}"/>`;
const D_FAIXA = 'M92 134L200 88 234 104 276 60Q340 52 376 124 344 100 288 98L248 144 206 130Q160 146 128 174L96 176Z';
const D_PONTA = 'M-6 214Q18 168 74 140L132 116 138 166 128 174Q60 176-6 214Z';
const D_TUFO = 'M160 4 180-8Q196 8 208 26L268-38 290-22Q264 24 226 62L196 62Q172 36 160 4Z';
const olhoE = traco('M194 210l28-6 10 80-6 2Z', 12, TINTA),
  olhoD = traco('M293 193l28-6-3 80-8 2Z', 12, TINTA);
const OLHOS = {
  aberto: 1,
  nervoso: 1,
  bravo: 1,
  feliz: traco('M186 258q22-46 50-6M290 240q20-44 44-8', 15),
  forca: traco('M192 216L232 240 194 262M330 196L292 224 332 242', 15),
  dorme: traco('M190 246q22 18 46 4M288 232q22 14 44-2', 14),
  tonto: traco(
    'M212 246m-4 0a6 6 0 1 1 12 2a16 16 0 1 1-28-4a24 24 0 1 1 44 10M308 228m-4 0a6 6 0 1 1 12 2a16 16 0 1 1-28-4a24 24 0 1 1 44 10',
    9,
  ),
};
const BOCAS = {
  sorriso: traco('M262 322q24 14 46-6', 11),
  reta: traco('M268 326l30-8', 11),
  onda: traco('M250 326q10-12 20 0t20-2 22-4', 11),
  riso:
    traco('M250 314Q286 322 320 302 322 352 290 358 258 356 250 314Z', 8, TINTA) +
    '<path d="M264 338Q286 322 310 332 304 350 288 351 270 350 264 338Z" fill="#ff7d86"/>',
  oh: traco('M272 322q16-10 26 2 6 20-10 24-20 2-16-26Z', 8, TINTA),
  dentes:
    traco('M250 314Q286 322 324 302 328 334 318 340 288 350 258 346 250 336 250 314Z', 9, '#fff') +
    traco('M256 331Q290 336 324 320M274 318l2 28M298 314l3 28', 6),
};

const dedo = (a, c) => {
  const r = a * RAD;
  return `M20 0L${n(20 + Math.cos(r) * c)} ${n(Math.sin(r) * c)}`;
};
const MAOS = {
  // apontam para +x
  aberta: { d: [dedo(-74, 34), dedo(-30, 44), dedo(4, 45), dedo(38, 40)].join(''), w: 25, r: 27, cx: 18 },
  solta: { d: [dedo(-46, 26), dedo(-10, 34), dedo(20, 32)].join(''), w: 25, r: 26, cx: 16 },
};
function desenhaMao(g, tipo) {
  g.replaceChildren();
  if (tipo === 'dedo') {
    g.innerHTML =
      `<path d="M-14-20C0-32 20-32 32-24L78-20C94-18 94 4 78 6L46 8C48 26 34 36 14 34-12 34-26 10-14-20Z" fill="${CARA}" stroke="${TINTA}" stroke-width="18" paint-order="stroke" stroke-linejoin="round"/>` +
      `<path d="M44 8q-14-2-18 6M38 24q-12-4-17 3M8-6q12-6 24 0" fill="none" stroke="${TINTA}" stroke-width="8"/>`;
    return;
  }
  if (tipo === 'punho' || tipo === 'agarra') {
    g.innerHTML =
      `<path d="M-14-22C2-38 38-36 46-14 54 14 40 36 14 34-12 34-26 10-14-22Z" fill="${CARA}" stroke="${TINTA}" stroke-width="18" paint-order="stroke"/>` +
      `<path d="M44-10q-18-2-24 6M46 8q-18-4-26 6M36 26q-14-6-20 2" fill="none" stroke="${TINTA}" stroke-width="8"/>`;
    return;
  }
  const m = MAOS[tipo] || MAOS.solta;
  g.innerHTML =
    `<g stroke="${TINTA}" fill="${TINTA}"><path d="${m.d}" stroke-width="${m.w + 18}"/><circle cx="${m.cx}" r="${m.r + 9}" stroke="none"/></g>` +
    `<g stroke="${CARA}" fill="${CARA}"><path d="${m.d}" stroke-width="${m.w}"/><circle cx="${m.cx}" r="${m.r}" stroke="none"/></g>`;
}
const PE = `<path d="M-26 16C-36-10-14-30 16-28 50-28 78-14 78 6 76 24 52 30 22 28 0 28-20 28-26 16Z" fill="${CARA}" stroke="${TINTA}" stroke-width="18" paint-order="stroke"/><path d="M74 4q-12-8-22 2M66 22q-8-10-20-4" fill="none" stroke="${TINTA}" stroke-width="8"/>`;

// curva suave fechada ou aberta por uma lista de pontos
function curva(p, fecha) {
  const N = p.length,
    g = (i) => (fecha ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < (fecha ? N : N - 1); i++) {
    const a = g(i - 1),
      b = g(i),
      c = g(i + 1),
      e = g(i + 2);
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + (fecha ? 'Z' : '');
}
// membro de dois ossos: devolve o caminho da curva e o ângulo da ponta
function membro(o, alvo, l1, l2, lado) {
  let dx = alvo[0] - o[0],
    dy = alvo[1] - o[1],
    d = Math.hypot(dx, dy) || 1;
  const max = (l1 + l2) * 0.995;
  let t = alvo;
  if (d > max) {
    t = [o[0] + (dx / d) * max, o[1] + (dy / d) * max];
    dx = t[0] - o[0];
    dy = t[1] - o[1];
    d = max;
  }
  const a = Math.atan2(dy, dx),
    k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const j = [o[0] + Math.cos(a + k * lado) * l1, o[1] + Math.sin(a + k * lado) * l1];
  const p = 0.72;
  return {
    d: `M${n(o[0])} ${n(o[1])}C${n(mistura(o[0], j[0], p))} ${n(mistura(o[1], j[1], p))} ${n(mistura(t[0], j[0], p))} ${n(mistura(t[1], j[1], p))} ${n(t[0])} ${n(t[1])}`,
    t,
    ang: Math.atan2(t[1] - j[1], t[0] - j[0]),
    j,
  };
}

export class Mico {
  constructor(pai, escala = 0.5) {
    this.escala = escala;
    const g = (this.g = cria('g', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, pai));
    const linha = (w, cor, q = g) => cria('path', { fill: 'none', stroke: cor, 'stroke-width': w }, q);
    this.gRabo = cria('g', {}, g);
    this.raboT = linha(47, TINTA, this.gRabo);
    this.raboF = linha(28, PELO, this.gRabo);
    // lado de trás
    this.bDT = linha(60, TINTA);
    this.bDF = linha(42, PELO);
    this.maoD = cria('g', {}, g);
    this.pDT = linha(66, TINTA);
    this.pET = linha(66, TINTA);
    this.peDg = cria('g', {}, g);
    this.peDg.innerHTML = PE;
    this.peEg = cria('g', {}, g);
    this.peEg.innerHTML = PE;
    this.tronT = cria('path', { fill: TINTA, stroke: TINTA, 'stroke-width': 18 }, g);
    this.pDF = linha(48, PELO);
    this.pEF = linha(48, PELO);
    this.tronF = cria('path', { fill: PELO }, g);
    this.ombroD = linha(42, PELO);
    this.barriga = cria('path', { fill: CARA }, g);
    this.gFrente = cria('g', {}, g); // objetos entre o corpo e o braço da frente
    // cabeça
    this.cab = cria('g', {}, g);
    this.cab.innerHTML =
      '<g class="or">' +
      traco('M370 168c36-28 74 2 72 46-2 36-26 56-52 50Z', 15, CARA) +
      traco('M414 188c-12 4-16 18-10 32', 11) +
      traco('M116 214C82 180 28 204 28 262c0 50 44 74 94 52Z', 15, CARA) +
      traco('M58 270c0-22 14-34 30-32M84 292c12-4 18-16 14-28', 11) +
      '</g>' +
      traco(D_FAIXA, 15, FAIXA) +
      `<g class="pt">${traco(D_PONTA, 15, FAIXA)}</g><g class="tf">${traco(D_TUFO, 15, PELO)}</g>` +
      traco(
        'M112 262C84 214 74 170 96 124 116 84 156 56 210 50 296 40 354 84 370 142 382 184 392 232 398 282L366 344 246 374 172 362 128 330Z',
        15,
        PELO,
      ) +
      `<g class="tf"><path d="${D_TUFO}" fill="${PELO}"/></g><g class="mc"><path d="M126 250 192 158 250 188 305 140 352 172 370 214 356 268 384 292 356 334 246 358 190 346 184 310Z" fill="${CARA}"/></g>` +
      `<path d="${D_FAIXA}" fill="${FAIXA}"/><g class="pt"><path d="${D_PONTA}" fill="${FAIXA}"/></g>` +
      `<g class="ros"><g class="ab"><g class="oe">${olhoE}<path class="b1" d="M197 215l14-3 3 17-13 3Z" fill="${CARA}"/></g><g class="od">${olhoD}<path class="b2" d="M297 198l14-3 1 17-13 3Z" fill="${CARA}"/></g></g><g class="sb"></g><g class="ol"></g>${traco('M264 290l38-5-17 17Z', 9, TINTA)}<g class="bo"></g></g>`;
    const q = (c) => [...this.cab.querySelectorAll('.' + c)];
    [this.eAb] = q('ab');
    [this.eOe] = q('oe');
    [this.eOd] = q('od');
    [this.b1] = q('b1');
    [this.b2] = q('b2');
    [this.sob] = q('sb');
    [this.eOl] = q('ol');
    [this.eBo] = q('bo');
    [this.ros] = q('ros');
    this.pts = q('pt');
    this.tfs = q('tf');
    // braço da frente
    this.bET = linha(60, TINTA);
    this.bEF = linha(42, PELO);
    this.ombroE = linha(42, PELO);
    this.maoE = cria('g', {}, g);
    desenhaMao(this.maoE, 'solta');
    desenhaMao(this.maoD, 'solta');
    this.tipoE = this.tipoD = 'solta';
    this.p = {
      x: 0,
      y: 0,
      rot: 0,
      sx: 1,
      sy: 1,
      tronco: 0,
      cab: 0,
      cabY: 0,
      maoE: [-78, 34],
      maoD: [92, 24],
      angE: null,
      angD: null,
      cotE: 1,
      cotD: -1,
      peE: [-62, 138],
      peD: [58, 134],
      angPeE: 176,
      angPeD: 4,
      joeE: 1,
      joeD: -1,
      rabo: 205,
      curl: -30,
      rabo2: 0,
      raboN: 8,
      esticaE: false,
      esticaD: false,
      folga: 0.56,
      tamD: 1,
    };
    this.olhar = { x: mola(0, 160, 20), y: mola(0, 160, 20) };
    this.ponta = mola(0, 70, 7);
    this.tufo = mola(0, 160, 9);
    this.pisca = 2 + Math.random() * 2;
    this.piscaT = -1;
    this.t = Math.random() * 9;
    this.ant = null;
    this.cara('aberto', 'sorriso');
  }
  cara(olhos, boca) {
    if (this.olhos === olhos && this.boca === boca) return;
    this.olhos = olhos;
    this.boca = boca;
    const des = typeof OLHOS[olhos] === 'string';
    this.eAb.style.display = des ? 'none' : '';
    this.eOl.innerHTML = des ? OLHOS[olhos] : '';
    this.sob.innerHTML =
      olhos === 'nervoso'
        ? traco('M186 192Q206 188 218 174M290 162Q306 174 330 168', 12)
        : olhos === 'bravo'
          ? traco('M182 180L228 196M288 178L334 152', 13)
          : '';
    this.eBo.innerHTML = BOCAS[boca] || '';
  }
  mao(lado, tipo) {
    const k = 'tipo' + lado;
    if (this[k] === tipo) return;
    this[k] = tipo;
    desenhaMao(this['mao' + lado], tipo);
  }
  // com o braço para cima, ele passa por trás da cabeça
  bracoAtras(sim) {
    if (this.atras === sim) return;
    this.atras = sim;
    const ps = [this.bET, this.bEF, this.ombroE, this.maoE];
    for (const e of ps) sim ? this.g.insertBefore(e, this.cab) : this.g.append(e);
  }
  olharPara(x, y) {
    this.olhar.x.alvo = Math.max(-1, Math.min(1, x));
    this.olhar.y.alvo = Math.max(-1, Math.min(1, y));
  }
  quadro(dt) {
    const p = this.p;
    this.t += dt;
    const t = this.t;
    // inércia da faixa e do tufo pela velocidade da cabeça
    const cx = p.x + Math.sin(p.rot * RAD) * 200,
      cy = p.y - Math.cos(p.rot * RAD) * 200;
    const a = this.ant || [cx, cy];
    const vx = (cx - a[0]) / Math.max(dt, 0.001),
      vy = (cy - a[1]) / Math.max(dt, 0.001);
    this.ant = [cx, cy];
    const lim = (v, m) => Math.max(-m, Math.min(m, v));
    this.ponta.alvo = lim(-vy * 0.03 + vx * 0.012, 34) + Math.sin(t * 2.1) * 3.5;
    this.tufo.alvo = lim(-vx * 0.02, 20) + Math.sin(t * 1.7) * 2;
    passo(this.ponta, dt);
    passo(this.tufo, dt);
    for (const e of this.pts) e.setAttribute('transform', `rotate(${n(this.ponta.v)} 130 146)`);
    for (const e of this.tfs) e.setAttribute('transform', `rotate(${n(this.tufo.v)} 212 58)`);
    // olhos
    const ox = passo(this.olhar.x, dt),
      oy = passo(this.olhar.y, dt);
    this.pisca -= dt;
    if (this.pisca < 0) {
      this.piscaT = 0;
      this.pisca = 1.6 + Math.random() * 3.4;
    }
    let ab = 1;
    if (this.piscaT >= 0) {
      this.piscaT += dt;
      ab = Math.abs(1 - this.piscaT / 0.075);
      if (this.piscaT > 0.15) {
        this.piscaT = -1;
        ab = 1;
      }
    }
    ab = Math.max(0.08, Math.min(1, ab));
    this.ros.setAttribute('transform', `translate(${n(ox * 11)} ${n(oy * 9)})`);
    this.eOe.setAttribute('transform', `translate(211 246) scale(1 ${n(ab * 100) / 100}) translate(-211 -246)`);
    this.eOd.setAttribute('transform', `translate(307 228) scale(1 ${n(ab * 100) / 100}) translate(-307 -228)`);
    const bx = (ox + 1) * 5 - 1,
      by = oy > 0 ? oy * 34 : oy * 3;
    this.b1.setAttribute('transform', `translate(${n(bx)} ${n(by)})`);
    this.b2.setAttribute('transform', `translate(${n(bx)} ${n(by)})`);
    // esqueleto
    const at = p.tronco * RAD,
      peito = gira([0, -112], at);
    const P = (x, y) => [x, y],
      C = (x, y) => soma(peito, gira([x, y], at));
    const oE = C(-40, 12),
      oD = C(40, 12);
    const tr = [
      C(-46, -14),
      C(0, -26),
      C(46, -14),
      C(54, 40),
      P(62, 6),
      P(44, 40),
      P(0, 48),
      P(-44, 40),
      P(-62, 6),
      C(-52, 40),
    ];
    const dT = curva(tr, true);
    this.tronT.setAttribute('d', dT);
    this.tronF.setAttribute('d', dT);
    const b = [C(-20, 10), C(6, 26), C(30, 0), C(38, 46), P(36, 0), P(8, 22), P(-26, 0), C(-30, 48)];
    this.barriga.setAttribute(
      'd',
      `M${b[0].map(n)}L${b[1].map(n)}L${b[2].map(n)}C${b[3].map(n)} ${soma(b[3], [6, 30]).map(n)} ${b[4].map(n)}C${soma(b[4], [-2, 20]).map(n)} ${soma(b[6], [2, 28]).map(n)} ${b[6].map(n)}C${soma(b[6], [-6, -26]).map(n)} ${b[7].map(n)} ${b[0].map(n)}Z`,
    );
    const osso = (o, m, livre) => (livre ? Math.max(82, Math.hypot(m[0] - o[0], m[1] - o[1]) * p.folga) : 82);
    const lbD = osso(oD, p.maoD, p.esticaD),
      lbE = osso(oE, p.maoE, p.esticaE);
    const bD = membro(oD, p.maoD, lbD, lbD - 2, p.cotD),
      bE = membro(oE, p.maoE, lbE, lbE - 2, p.cotE);
    this.bDT.setAttribute('d', bD.d);
    this.bDF.setAttribute('d', bD.d);
    this.bET.setAttribute('d', bE.d);
    this.bEF.setAttribute('d', bE.d);
    this.ombroD.setAttribute('d', `M${oD.map(n)}L${C(24, 22).map(n)}`);
    this.ombroE.setAttribute('d', `M${oE.map(n)}L${C(-22, 24).map(n)}`);
    this.maoD.setAttribute(
      'transform',
      `translate(${bD.t.map(n)}) rotate(${n(p.angD ?? bD.ang / RAD)}) scale(${n(p.tamD * 100) / 100})`,
    );
    this.maoE.setAttribute('transform', `translate(${bE.t.map(n)}) rotate(${n(p.angE ?? bE.ang / RAD)}) scale(1 -1)`);
    const qE = P(-32, 14),
      qD = P(32, 14);
    const lE = membro(qE, p.peE, 70, 68, p.joeE),
      lD = membro(qD, p.peD, 70, 68, p.joeD);
    this.pET.setAttribute('d', lE.d);
    this.pEF.setAttribute('d', lE.d);
    this.pDT.setAttribute('d', lD.d);
    this.pDF.setAttribute('d', lD.d);
    const pe = (g, m, ang) => {
      const vira = Math.cos(ang * RAD) < 0 ? -1 : 1;
      g.setAttribute('transform', `translate(${m.t.map(n)}) rotate(${n(ang)}) scale(1 ${vira})`);
    };
    pe(this.peEg, lE, p.angPeE);
    pe(this.peDg, lD, p.angPeD);
    // rabo
    const pts = [];
    let r = [-22, 24],
      ang = p.rabo * RAD;
    pts.push(r);
    for (let i = 0; i < p.raboN; i++) {
      const k = i / p.raboN;
      r = [r[0] + Math.cos(ang) * 34, r[1] + Math.sin(ang) * 34];
      pts.push(r);
      ang += (p.curl * (0.25 + k * 1.5) + Math.sin(t * 2.2 - i * 0.55) * 7 + p.rabo2 * k) * RAD * -1;
    }
    const dR = curva(pts);
    this.raboT.setAttribute('d', dR);
    this.raboF.setAttribute('d', dR);
    this.pontaRabo = pts[pts.length - 1];
    // cabeça
    const pc = C(-4, -10 + p.cabY);
    this.cab.setAttribute('transform', `translate(${pc.map(n)}) rotate(${n(p.cab + p.tronco)}) translate(-250 -360)`);
    this.pescoco = pc;
    const s = this.escala;
    this.g.setAttribute(
      'transform',
      `translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.rot)}) scale(${n(s * p.sx * 1000) / 1000} ${n(s * p.sy * 1000) / 1000})`,
    );
  }
}
