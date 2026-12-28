// Os 200 aprovados da comunidade: 200 janelas que acendem no morro, uma para cada pessoa. A última é a de quem está lendo.
import { chamada, parado, esc, larga } from './pecas.js';
import { estado } from './dados.js';
import { depoimentos, equipe } from './lista.js';
import { htmlEquipe } from './janelas.js';
const TOTAL = 200,
  NOITE = ['#0d4f53', '#0b464a', '#105558', '#0c4a4e', '#093e43', '#0f5054'];
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const visto =
  '<svg viewBox="0 0 20 12" aria-hidden="true"><path d="m1 6.5 4 4L12 2M8 9.500l1.200 1L17 2" fill="none" stroke="#3aa8e6" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const conversa = (d, i) =>
  `<figure class="zap z${i % 3}"><figcaption>${esc(d.medo)}</figcaption><div class="z-caixa"><div class="print"><p class="z-topo"><i style="background:${['#ff9a76', '#ffd166', '#8fe3d3'][i % 3]}">${esc(d.nome[0])}</i><b>${esc(d.nome)}<small>${esc(d.detalhe)}</small></b></p>${d.mensagens.map(([t, h, eu], k) => `<p class="z-msg${eu ? ' z-eu' : ''}" style="--i:${k}">${esc(t)}<time>${h}${eu ? visto : ''}</time></p>`).join('')}</div>${d.exemplo ? '<span class="exemplo">Exemplo</span>' : ''}</div></figure>`;
export const htmlGente = () => `<section class="f-gente"><div class="palco"><canvas class="g-morro"></canvas>
  <div class="g-texto"><h2><b aria-hidden="true">0</b><span class="so-leitor">200 </span>aprovados na nossa comunidade</h2><div class="g-troca"><p>Cada janela acesa é um deles</p><div class="g-fim"><p class="g-falta"></p>${chamada('')}</div></div></div>
  <button type="button" class="g-sua" data-abre-plano tabindex="-1" aria-hidden="true"><svg viewBox="0 0 110 74" aria-hidden="true"><path d="M8 14C34 4 74 12 90 52M90 52 74 44M90 52l6-17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>a sua</span></button></div></section>`;
export const htmlConversas = () =>
  depoimentos.length || equipe.length
    ? `<section class="f-zap">${depoimentos.length ? `<h2>Quem passou também achou que não ia dar</h2><div class="z-lista" tabindex="0" role="group" aria-label="Conversas">${depoimentos.map(conversa).join('')}</div>` : ''}${htmlEquipe(equipe)}</section>`
    : '';

export class Gente {
  constructor(el) {
    this.el = el;
    const q = (s) => el.querySelector(s);
    this.palco = q('.palco');
    this.c = q('canvas');
    this.x = this.c.getContext('2d');
    this.num = q('h2 b');
    this.sua = q('.g-sua');
    this.t = 0;
    this.n = 0;
  }
  mede() {
    this.feito = -1;
    const W = (this.W = this.palco.clientWidth),
      H = (this.H = this.palco.clientHeight),
      D = (this.D = Math.min(2, devicePixelRatio || 1)),
      largo = (this.largo = larga()),
      E = (this.E = largo ? 1.25 : 1);
    this.c.width = W * D;
    this.c.height = H * D;
    const f = (this.fundo = document.createElement('canvas'));
    f.width = W * D;
    f.height = H * D;
    const g = f.getContext('2d');
    g.scale(D, D);
    const r = semente(29);
    const topo = (x) =>
      largo
        ? H * (0.86 - 0.62 * Math.exp(-((x / W - 0.76) ** 2) / 0.07) - 0.2 * Math.exp(-((x / W - 0.2) ** 2) / 0.05))
        : H * (0.62 - 0.17 * Math.exp(-((x / W - 0.74) ** 2) / 0.06) - 0.05 * Math.exp(-((x / W - 0.1) ** 2) / 0.03));
    const ceu = g.createLinearGradient(0, 0, 0, H);
    ceu.addColorStop(0, '#00363c');
    ceu.addColorStop(0.5, '#06494d');
    ceu.addColorStop(1, '#0f6a69');
    g.fillStyle = ceu;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#eafffb';
    for (let i = 0; i < (largo ? 90 : 44); i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.beginPath();
      g.arc(r() * W, r() * H * 0.6, 0.5 + r() * 1.1, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#083a3f';
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 5) g.lineTo(x, topo(x) + 12);
    g.lineTo(W, H);
    g.fill();
    const vagas = [],
      passoY = 30 * E,
      passoX = 33 * E;
    for (let k = 0; k < 40; k++)
      for (let x = -20 - (k % 2) * 16; x < W; x += passoX + r() * 12 * E) {
        const y = topo(Math.max(0, Math.min(W, x))) + k * passoY + r() * 9,
          l = (25 + r() * 17) * E,
          a = 46 * E,
          cor = NOITE[Math.floor(r() * 6)],
          tem = r();
        if (y > H + 10) continue;
        if (tem < 0.06) {
          g.fillStyle = '#0a4d46';
          g.beginPath();
          g.arc(x + l / 2, y + 12, 13 * E, 0, 7);
          g.fill();
          continue;
        }
        g.fillStyle = cor;
        g.fillRect(x, y, l, a);
        g.fillStyle = 'rgba(0,26,31,.3)';
        g.fillRect(x + l * 0.72, y, l * 0.28, a);
        g.fillStyle = 'rgba(0,26,31,.42)';
        g.fillRect(x - 1.5, y - 2.5 * E, l + 3, 3.4 * E);
        if (r() > 0.8) {
          g.fillStyle = '#1b5592';
          g.fillRect(x + l * 0.2, y - 9 * E, 9 * E, 7 * E);
        }
        const jw = 7 * E,
          jh = 8.4 * E,
          n = l > 33 * E ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const jx = x + 4.5 * E + j * 12 * E,
            jy = y + 7.5 * E;
          g.fillStyle = 'rgba(0,26,31,.5)';
          g.fillRect(jx, jy, jw, jh);
          if (jx > 6 && jx + jw < W - 6 && jy + jh < H - 8)
            vagas.push({ x: jx, y: jy, w: jw, h: jh, f: r() * 6, c: r() });
        }
      }
    const nv = g.createLinearGradient(0, H * 0.8, 0, H);
    nv.addColorStop(0, 'rgba(0,37,42,0)');
    nv.addColorStop(1, 'rgba(0,37,42,.72)');
    g.fillStyle = nv;
    g.fillRect(0, H * 0.8, W, H * 0.2);
    // a sua fica à vista, e as outras acendem a partir dela
    const ax = W * (largo ? 0.7 : 0.6),
      ay = H * (largo ? 0.6 : 0.74);
    vagas.sort((a, b) => Math.hypot(a.x - ax, a.y - ay) - Math.hypot(b.x - ax, b.y - ay));
    this.minha = vagas.shift();
    // 200 exatas, espalhadas pelo morro inteiro
    const passo = vagas.length / TOTAL;
    this.luzes = Array.from({ length: TOTAL }, (_, i) => vagas[Math.floor(i * passo)]).filter(Boolean);
    const b = (this.brilho = document.createElement('canvas'));
    b.width = b.height = 96;
    const h = b.getContext('2d'),
      gl = h.createRadialGradient(48, 48, 3, 48, 48, 48);
    gl.addColorStop(0, 'rgba(255,209,102,.6)');
    gl.addColorStop(0.35, 'rgba(255,190,90,.17)');
    gl.addColorStop(1, 'rgba(255,180,80,0)');
    h.fillStyle = gl;
    h.fillRect(0, 0, 96, 96);
    this.sua.style.left = `${this.minha.x}px`;
    this.sua.style.top = `${this.minha.y}px`;
  }
  quadro(dt, p) {
    this.t += dt;
    const { W, H, D, x, t, E } = this,
      alvo = parado ? TOTAL : Math.round((1 - (1 - Math.min(1, p / 0.66)) ** 1.6) * TOTAL);
    this.n += (alvo - this.n) * Math.min(1, dt * 8);
    const n = Math.round(this.n);
    if (this.num.textContent !== String(n)) this.num.textContent = n;
    const fim = p > 0.74 || parado;
    this.el.classList.toggle('fim', fim);
    if (Math.abs(alvo - this.n) < 0.4 && t - this.feito < 0.046) return;
    this.feito = t;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(this.fundo, 0, 0);
    x.setTransform(D, 0, 0, D, 0, 0);
    const acesa = Math.min(this.luzes.length, n),
      Q = 44 * E;
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < acesa; i++) {
      const l = this.luzes[i];
      x.globalAlpha = 0.75 + 0.25 * Math.sin(t * 1.3 + l.f);
      x.drawImage(this.brilho, l.x + l.w / 2 - Q / 2, l.y + l.h / 2 - Q / 2, Q, Q);
    }
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    for (let i = 0; i < acesa; i++) {
      const l = this.luzes[i],
        novo = Math.max(0, 1 - (n - i) / 14) * 1.6;
      x.fillStyle = l.c > 0.3 ? '#ffd166' : '#ffe7ba';
      x.fillRect(l.x - novo, l.y - novo, l.w + novo * 2, l.h + novo * 2);
    }
    const m = this.minha,
      on = !!estado.trava,
      k = 0.5 + 0.5 * Math.sin(t * 4.4);
    if (fim || on) {
      const R = (on ? 80 : 40 + k * 30) * E;
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = on ? 1 : 0.5 + k * 0.4;
      x.drawImage(this.brilho, m.x + m.w / 2 - R, m.y + m.h / 2 - R, R * 2, R * 2);
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
      const z = 3 * E;
      x.fillStyle = on || k > 0.62 ? '#fff6dc' : '#06363b';
      x.fillRect(m.x - z, m.y - z, m.w + z * 2, m.h + z * 2);
      x.lineWidth = 3;
      x.strokeStyle = '#00e5e0';
      x.strokeRect(m.x - z - 2, m.y - z - 2, m.w + z * 2 + 4, m.h + z * 2 + 4);
    }
  }
}
