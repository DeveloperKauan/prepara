// Founder: 500 lugares, até o lançamento. As horas aparecem em placas de número de casa, e o Mico dá brilho na placa 1ST.
import { Mico, mola, passo } from './mico.js';
import { chamada, parado } from './pecas.js';
import { restam, aberto, estado } from './dados.js';
const temas = [
    ['Sol', '#ffd166'],
    ['Menta', '#8fe3d3'],
    ['Coral', '#ff8a66'],
    ['Azul', '#7fb4ff'],
    ['Onda', ''],
    ['Pulso', ''],
    ['Brilho', ''],
  ],
  emojis = ['🔥', '🚀', '🧠', '⚡', '🎯', '🐒'];
const oval = (c) =>
  `<svg viewBox="0 0 100 76" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="38" rx="48" ry="36" fill="#f6fdfc" stroke="#0a1617" stroke-width="3" vector-effect="non-scaling-stroke"/><ellipse cx="50" cy="38" rx="43.500" ry="31.500" fill="${c}"/></svg>`;
const tira =
  '<svg class="tira" viewBox="0 0 340 74" preserveAspectRatio="none" aria-hidden="true"><path d="M10 12Q60 2 120 9T230 7 332 5Q328 34 336 66 280 74 222 66T108 69 6 67Q14 38 10 12Z" vector-effect="non-scaling-stroke"/></svg>';
const ganhos = [
  ['Entra antes', 'Acesso enquanto o resto ainda espera'],
  ['Paga menos', 'Desconto de fundador'],
  ['Fala com quem faz', 'Contato direto com a equipe que cria o Prepara'],
  ['Vê primeiro', 'Novidades só de Founder e um ícone exclusivo no app'],
];
export const htmlFounder = () =>
  aberto()
    ? `<section class="f-founder"><div class="fo-topo"><div class="fo-texto"><h2>Só os 500 primeiros viram Founder</h2><p class="fo-sub">E só até o lançamento, dia 15/01</p>
  <div class="fo-hora" role="timer" aria-label="Tempo até o lançamento">${['dias', 'horas', 'min', 'seg'].map((n) => `<span>${oval('#1f57b5')}<b>00</b><small>${n}</small></span>`).join('')}</div></div>
  <div class="fo-placa"><svg class="fo-1st" viewBox="0 0 340 230" role="img" aria-label="Placa 1ST de Founder"><defs><clipPath id="fo-c"><ellipse cx="170" cy="118" rx="150" ry="92"/></clipPath><linearGradient id="fo-g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <ellipse cx="176" cy="128" rx="163" ry="105" fill="#d98a5f"/><ellipse cx="170" cy="118" rx="163" ry="105" fill="#f6fdfc" stroke="#0a1617" stroke-width="5"/><ellipse cx="170" cy="118" rx="150" ry="92" fill="#1f57b5"/><g fill="#c9d6d8" stroke="#0a1617" stroke-width="3"><circle cx="34" cy="118" r="7"/><circle cx="306" cy="118" r="7"/></g>
  <text x="170" y="146" text-anchor="middle" class="fo-t">1ST</text><text x="170" y="182" text-anchor="middle" class="fo-n">Seu nome</text><g clip-path="url(#fo-c)"><path class="fo-luz" d="M-90 0H-20L-70 240H-140Z" fill="url(#fo-g)"/></g></svg><svg class="fo-mico" aria-hidden="true"></svg></div></div>
  <ul class="fo-ganhos">${ganhos.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul>
  <div class="fo-rank"><div><h3>Todo mundo vê no Ranking</h3><p>Seu selo 1ST vai junto na carteira e no perfil. Testa um tema e um emoji</p></div>
  <ol><li class="fo-outro"><b>3</b><i></i></li><li class="fo-eu" data-tema="0"><span class="fo-tira">${tira}</span><b>4</b><svg class="foto" viewBox="0 0 528 470" aria-hidden="true"><use href="#mico-cara"/></svg><strong>Seu nome</strong><em aria-hidden="true">🔥</em><span class="fo-st">1ST</span></li><li class="fo-outro"><b>5</b><i></i></li></ol>
  <div class="fo-troca"><div class="fo-temas" role="group" aria-label="Tema da sua linha">${temas.map(([n, c], i) => `<button type="button" data-tema="${i}" aria-pressed="${!i}" aria-label="${n}${i > 3 ? ', animado' : ''}" style="${c ? `--c:${c}` : ''}"></button>`).join('')}</div>
  <div class="fo-emojis" role="group" aria-label="Emoji ao lado do nome">${emojis.map((e, i) => `<button type="button" data-emoji="${i}" aria-pressed="${!i}">${e}</button>`).join('')}</div></div></div>
  ${chamada('Seu lugar de Founder vem junto com o plano')}</section>`
    : '';

export class Founder {
  constructor(el) {
    this.el = el;
    const q = (this.q = (s) => el.querySelector(s));
    this.nums = [...el.querySelectorAll('.fo-hora b')];
    this.svg = q('.fo-mico');
    this.t = 0;
    this.px = mola(0, 60, 11);
    this.py = mola(0, 60, 11);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tema],button[data-emoji]');
      if (b) {
        this.mexeu = true;
        this.veste(b);
      }
    });
  }
  veste(b) {
    const { q } = this,
      tipo = 'tema' in b.dataset ? 'tema' : 'emoji';
    for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b);
    const eu = q('.fo-eu');
    if (tipo === 'tema') eu.dataset.tema = b.dataset.tema;
    else {
      const m = eu.querySelector('em');
      m.textContent = b.textContent;
      m.style.animation = 'none';
      void m.offsetWidth;
      m.style.animation = '';
    }
    eu.classList.remove('oi');
    void eu.offsetWidth;
    eu.classList.add('oi');
  }
  mede() {
    this.svg.replaceChildren();
    this.svg.setAttribute('viewBox', '-60 -150 460 380');
    this.mico = new Mico(this.svg, 0.3);
    this.mico.gFrente.innerHTML = '';
    this.nome();
  }
  nome() {
    const nome = estado.nome || 'Seu nome',
      linha = this.q('.fo-eu strong');
    this.q('.fo-n').textContent = linha.textContent = nome;
    // nome comprido encolhe para caber inteiro na linha do Ranking
    linha.style.setProperty('--encolhe', Math.min(1, 9 / nome.length));
  }
  quadro(dt) {
    this.t += dt;
    const { t, mico } = this,
      volta = Math.floor(t / 1.7);
    if (!this.mexeu && !parado && volta !== this.volta) {
      this.volta = volta;
      const y = this.q('.fo-eu').getBoundingClientRect().top;
      if (y > 60 && y < innerHeight - 120) {
        this.n = (this.n || 0) + 1;
        this.veste(this.el.querySelectorAll('button[data-tema]')[[4, 5, 6, 0, 1, 2, 3][this.n % 7]]);
        if (this.n % 2) this.veste(this.el.querySelectorAll('button[data-emoji]')[((this.n + 1) / 2) % 6]);
      }
    }
    const m = mico.p,
      e = mico.escala,
      r = restam(),
      v = [r.d, r.h, r.m, r.s];
    this.nums.forEach((b, i) => {
      const s = String(v[i]).padStart(2, '0');
      if (b.textContent !== s) {
        b.textContent = s;
        if (i === 3) b.parentNode.classList.toggle('tic');
      }
    });
    // sentado na placa, passando o pano
    const ciclo = t % 7,
      passa = ciclo < 4.6 && !parado,
      vai = Math.sin(t * 4.2);
    m.x = 214;
    m.y = 24 - 30 * e;
    m.peE = [-96, 46];
    m.peD = [92, 50];
    m.angPeE = 168;
    m.angPeD = 12;
    m.cab = Math.sin(t * 1.7) * 3 + (passa ? -8 : 0);
    m.tronco = passa ? -6 : 0;
    this.px.alvo = passa ? 128 + vai * 74 : m.x - 88 * e;
    this.py.alvo = passa ? 96 + Math.cos(t * 2.1) * 34 : m.y + 24 * e;
    if (!this.pronto) {
      this.px.v = this.px.alvo;
      this.py.v = this.py.alvo;
      this.pronto = 1;
    }
    passo(this.px, dt);
    passo(this.py, dt);
    const hx = (this.px.v - m.x) / e,
      hy = (this.py.v - m.y) / e,
      longe = Math.hypot(hx, hy) > 172;
    m.esticaE = longe;
    m.maoE = [hx, hy];
    m.cotE = 1;
    m.angE = longe ? 120 : 90;
    mico.mao('E', 'punho');
    mico.bracoAtras(false);
    m.maoD = [98, 20];
    m.angD = 90;
    mico.mao('D', 'solta');
    if (!this.pano) {
      mico.maoE.insertAdjacentHTML(
        'afterend',
        '<path class="fo-pano" fill="#ffd166" stroke="#0a1617" stroke-width="14" stroke-linejoin="round"/>',
      );
      this.pano = mico.g.querySelector('.fo-pano');
    }
    const w = Math.sin(t * 8) * 8;
    this.pano.setAttribute('transform', `translate(${hx} ${hy + 26})`);
    this.pano.setAttribute(
      'd',
      passa
        ? `M-54 ${-14 + w} Q-10 -34 52 ${-12 - w}L${64 + w} 34Q14 ${54 - w} -46 ${40 + w}Z`
        : `M-22-6Q0-18 26-6L34 58Q8 ${66 + w} -28 54Z`,
    );
    mico.cara(passa ? 'aberto' : 'feliz', passa ? 'sorriso' : 'riso');
    mico.olharPara(passa ? (this.px.v - m.x) / 110 : 0, passa ? 0.8 : 0.1);
    mico.quadro(dt);
    const l = this.q('.fo-luz'),
      k = ciclo > 4.6 ? (ciclo - 4.6) / 1.1 : 0;
    l.setAttribute('transform', `translate(${k * 560} 0)`);
  }
}
