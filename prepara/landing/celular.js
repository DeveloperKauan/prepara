// O produto por dentro: cinco situações de quem estuda, resolvidas nas telas do app.
// O Mico senta em cima do celular e estica o braço para mostrar onde toca. Quem quiser, toca também.
import { Mico, mola, passo, suave, mistura } from './mico.js';
import { parado, chamada, larga } from './pecas.js';
const ic = (d, w = 2) =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  luz: ic(
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
  ),
  volta: ic('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
  certo: ic('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'),
  xis: ic('<path d="M18 6 6 18M6 6l12 12"/>', 2.6),
  seta: ic('<path d="m9 18 6-6-6-6"/>', 2.4),
  alvo: ic('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  livro: ic(
    '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  ),
  escreve: ic(
    '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
  ),
  barras: ic('<path d="M5 21v-6M12 21V9M19 21V3"/>', 2.6),
  // o distrator é a casca de banana da questão
  casca:
    '<svg class="casca" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 4l7-1 2 6C20 20 29 26 42 24q4 0 4 4-1 4-5 5C22 39 7 28 6 10Z" fill="#ffd166" stroke="#0a1617" stroke-width="3.2" stroke-linejoin="round"/><path d="M7 4l7-1 1 5-9 1ZM41 24l5 3-3 6-4-2Z" fill="#0a1617"/><path d="M12 14c4 11 13 17 26 16" fill="none" stroke="#d99a1e" stroke-width="2.6" stroke-linecap="round"/></svg>',
};
const rosto = '<svg class="rosto" viewBox="0 0 528 470" aria-hidden="true"><use href="#mico-cara"/></svg>';
const situacoes = [
  { cor: '#ffd166', h: 'Errei de novo por bobeira', p: 'Responde essa e o app te fala onde foi', aba: 0 },
  { cor: '#8fe3d3', h: 'Não sei o que revisar', p: 'Ele põe na ordem, o mais urgente em cima', aba: 3 },
  { cor: '#ffab84', h: 'Hoje só tenho 40 minutos', p: 'A semana se ajeita sozinha em volta disso', aba: 3 },
  { cor: '#ffeacb', h: 'Minha redação não sai do 600', p: 'Cada trecho volta com o que falta nele', aba: 2 },
  {
    cor: '#00363c',
    h: 'Travei e já são 11 da noite',
    p: 'Um tutor pra cada assunto, sempre com a fonte',
    aba: 1,
    noite: 1,
  },
];
const alternativas = [
  ['A', 20, 'Você encontrou o desconto. Agora calcule o preço que sobra'],
  ['B', 55, 'Você tirou 25 reais, e o desconto era de 25 por cento'],
  ['C', 60, ''],
  ['D', 100, 'Você somou o desconto em vez de tirar'],
];
const abas = [
  ['alvo', 'Questões'],
  ['livro', 'Aulas'],
  ['escreve', 'Redação'],
  ['barras', 'Progresso'],
];
const bt = (txt, c = '', attrs = '') => `<button type="button" class="bt ${c}" ${attrs}><span>${txt}</span></button>`;
const semana = [
  ['Seg', 45],
  ['Ter', 30],
  ['Qua', 60],
  ['Qui', 0],
  ['Sex', 45],
  ['Sáb', 90],
  ['Dom', 0],
];
const telas = [
  `<p class="meta">Matemática, porcentagem</p><p class="enun">Um livro de R$ 80 está com 25% de desconto. Quanto você paga?</p>
   <div class="alts" role="group" aria-label="Alternativas">${alternativas.map(([l, v]) => `<button type="button" class="alt" data-v="${v}"><b>${l}</b><span>R$ ${v}</span><i></i></button>`).join('')}</div>
   <div class="pe-q"><div class="antes">${bt(`${I.luz}Pedir uma dica`, 'claro', 'data-dica')}${bt('Conferir resposta', '', 'data-confere disabled')}</div><div class="depois" aria-live="polite">${rosto}<div><h4></h4><p class="motivo"></p><p>Um quarto de R$ 80 é R$ 20. Tirando o desconto, você paga <b>R$ 60</b></p></div></div></div>`,
  `<h3>O que rever primeiro</h3><p class="placar"><b>5 de 8</b>certas sem ajuda</p>
   <svg class="trilha" viewBox="0 0 300 96" aria-hidden="true"><g fill="none" stroke-width="11" stroke-linejoin="miter">${['#3b7d0e', '#ff9a56', '#3b7d0e', '#00e5e0', '#ff9a56', '#3b7d0e', '#3b7d0e', '#3b7d0e'].map((c, i) => `<path pathLength="1" style="--i:${i}" d="M${i * 34 + 2} ${88 - i * 7}l20 0 14-7" stroke="${c}"/>`).join('')}</g><g class="anda">${'<svg x="-26" y="-50" width="56" height="50" viewBox="-14 -50 528 470"><use href="#mico-cara"/></svg>'}</g></svg>
   <ul class="lista">${[
     ['volta', '#ff9a56', 'Porcentagem', 'Matemática, rever'],
     ['volta', '#ff9a56', 'Ecologia', 'Biologia, rever'],
     ['luz', '#00e5e0', 'Escala cartográfica', 'Geografia, acertou com dica'],
     ['certo', '#3b7d0e', 'Velocidade média', 'Física, acertou sem ajuda'],
   ]
     .map(
       ([i, c, a, b], n) =>
         `<li style="--i:${n}"><span class="sel" style="background:${c};${c === '#3b7d0e' ? 'color:#fff' : ''}">${I[i]}</span><span><b>${a}</b>${b}</span>${I.seta}</li>`,
     )
     .join('')}</ul>`,
  `<h3>Sua semana</h3><div class="hoje"><span>Hoje eu tenho</span><button type="button" data-t="-20" aria-label="Menos tempo">−</button><output>60 min</output><button type="button" data-t="20" aria-label="Mais tempo">+</button></div>
   <ul class="semana">${semana.map(([d, m], i) => `<li class="${i === 2 ? 'ho' : ''}"><b>${d}</b>${m ? `<span style="--m:${m}"><em>${m} min</em></span>` : '<small>Livre</small>'}</li>`).join('')}</ul>
   <p class="hj">O que entra hoje</p><ul class="hojes"><li>Logaritmo<em>20 min</em></li><li>Crase<em>10 min</em></li><li>Redação<em>10 min</em></li><li class="some">Ondas<em>20 min</em></li></ul>`,
  `<h3>Seu parágrafo, comentado</h3><div class="para"><mark style="--i:0">A leitura precisa caber na rotina da escola.</mark> <sup>1</sup> Muitos alunos só encontram livros na biblioteca, que fica fechada no intervalo. <mark style="--i:1">Por isso, é importante mudar essa situação.</mark> <sup>2</sup></div>
   <ol class="notas"><li><b>Sua posição está clara.</b> O leitor já sabe o que você defende</li><li><b>Falta dizer quem muda e como.</b> Que tal propor a biblioteca aberta no intervalo?</li></ol>${bt('Reescrever o parágrafo')}<p class="liga">Ver o texto inteiro</p>`,
  `<div class="tutor">${rosto}<div><b>Tutor de Redação</b><small>responde com a fonte</small></div></div>
   <p class="bal eu">Fiz 7 linhas na redação do Enem. Zera?</p><p class="bal pensa" aria-hidden="true"><i></i><i></i><i></i></p>
   <div class="bal ele">Pode zerar. Até 7 linhas à mão contam como texto insuficiente, seja qual for o conteúdo<a href="https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396" target="_blank" rel="noopener"><b>Edital do Enem 2026</b>item 14.7.3<br><span>Abrir o edital</span></a></div><p class="campo">Pergunta o que quiser</p>`,
];
const zig = (i) =>
  `M${2 + i * 60} ${i % 2 ? 6 : 16}L${22 + i * 60} ${i % 2 ? 16 : 6} ${40 + i * 60} ${i % 2 ? 8 : 15} ${56 + i * 60} ${i % 2 ? 15 : 7}`;
export const htmlCelular = `<section class="f-app"><div class="palco">
  ${situacoes.map((s, i) => `<div class="cor" style="background:${s.cor}" ${i ? '' : 'data-0'}></div>`).join('')}
  <div class="falas"><svg class="stories" viewBox="0 0 300 22" preserveAspectRatio="xMinYMid" aria-hidden="true">${situacoes.map((_, i) => `<path d="${zig(i)}"/><path class="cheio" pathLength="1" d="${zig(i)}"/>`).join('')}</svg>
  ${situacoes.map((s) => `<div class="fala"><h2>${s.h}</h2><p>${s.p}</p></div>`).join('')}<ul class="outras">${situacoes.map((s, i) => `<li><button type="button" data-ir="${i}">${s.h}</button></li>`).join('')}</ul>${chamada('')}</div>
  <div class="cel"><div class="corpo"><div class="barra"><span>9:41</span><i></i></div><div class="ecras">${telas.map((t, i) => `<div class="ecra e${i}">${t}</div>`).join('')}</div>
  <div class="abas">${abas.map(([i, t]) => `<span>${I[i]}${t}</span>`).join('')}</div></div></div>
  <svg class="ap-mico" aria-hidden="true"></svg></div></section>`;

export class Celular {
  constructor(el) {
    this.el = el;
    const q = (s) => el.querySelector(s),
      qs = (s) => [...el.querySelectorAll(s)];
    this.q = q;
    this.qs = qs;
    this.palco = q('.palco');
    this.svg = q('.ap-mico');
    this.cel = q('.cel');
    this.corpo = q('.corpo');
    this.falas = qs('.fala');
    this.cores = qs('.cor');
    this.ecras = qs('.ecra');
    this.cheios = qs('.cheio');
    this.k = -1;
    this.t = 0;
    this.mx = mola(0, 90, 15);
    this.my = mola(0, 90, 15);
    this.toque = 0;
    this.humor = ['aberto', 'sorriso'];
    this.corpo.addEventListener(
      'pointerdown',
      (e) => {
        if (e.isTrusted) {
          this.manual = true;
          this.alvo = null;
        }
      },
      true,
    );
    qs('.alt').forEach((b) => b.addEventListener('click', () => this.marca(b)));
    q('[data-confere]').addEventListener('click', () => this.confere());
    q('[data-dica]').addEventListener('click', (e) => {
      e.currentTarget.querySelector('span').innerHTML = `${I.luz}25% é um quarto do valor`;
    });
    qs('[data-ir]').forEach((b) =>
      b.addEventListener('click', () => {
        const r = el.getBoundingClientRect();
        scrollTo({
          top: scrollY + r.top + ((r.height - innerHeight) * (Number(b.dataset.ir) + 0.15)) / situacoes.length,
          behavior: parado ? 'auto' : 'smooth',
        });
      }),
    );
    qs('[data-t]').forEach((b) => b.addEventListener('click', () => this.tempo(this.min + Number(b.dataset.t))));
  }
  mede() {
    const W = (this.W = this.palco.clientWidth),
      H = (this.H = this.palco.clientHeight);
    this.largo = larga();
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const topo = this.largo ? Math.max(170, H * 0.27) : 24 + Math.max(...this.falas.map((f) => f.offsetHeight)) + 40,
      s = Math.min((H - topo - (this.largo ? 34 : 14)) / 668, (W - 32) / 364, !this.largo && W > 600 ? 1.4 : 1.05);
    this.s = s;
    this.cel.style.cssText = `--s:${s.toFixed(4)};width:${364 * s}px;height:${668 * s}px;top:${topo}px;left:${this.largo ? W * 0.68 - 182 * s : (W - 364 * s) / 2}px`;
    this.cx = this.largo ? W * 0.68 - 182 * s : (W - 364 * s) / 2;
    this.topo = topo;
    this.svg.replaceChildren();
    this.mico = new Mico(this.svg, this.largo ? 0.4 : W > 600 ? 0.32 : 0.2);
    this.mico.p.folga = 0.54;
    Object.assign(this.mico.p, {
      x: this.cx + (this.largo ? 182 : 274) * s,
      y: topo - 30 * this.mico.escala + 4,
      peE: [-100, 44],
      peD: [92, 50],
      angPeE: 168,
      angPeD: 12,
    });
    this.mico.quadro(0.01);
  }
  marca(b) {
    if (this.feito) return;
    for (const a of this.qs('.alt')) a.setAttribute('aria-pressed', a === b);
    this.escolha = Number(b.dataset.v);
    this.q('[data-confere]').disabled = false;
    this.humor = ['nervoso', 'onda'];
  }
  confere() {
    if (!this.escolha || this.feito) return;
    this.feito = true;
    const ok = this.escolha === 60,
      r = alternativas.find((a) => a[1] === this.escolha);
    for (const a of this.qs('.alt')) {
      const v = Number(a.dataset.v),
        i = a.querySelector('i');
      a.disabled = true;
      if (v === 60) {
        a.classList.add('ok');
        i.innerHTML = I.certo;
      } else if (v === this.escolha) {
        a.classList.add('no');
        i.innerHTML = I.xis;
      } else i.innerHTML = I.casca;
    }
    const d = this.q('.depois');
    d.querySelector('h4').textContent = ok ? 'Boa' : 'Vamos rever?';
    d.querySelector('.motivo').textContent = ok ? 'Você escapou das três cascas dessa questão' : r[2];
    this.q('.pe-q').classList.add('viu');
    this.humor = ok ? ['feliz', 'riso'] : ['forca', 'dentes'];
    this.reage = 1.5;
    this.acertou = ok;
  }
  tempo(m) {
    m = Math.max(20, Math.min(100, m));
    this.min = m;
    this.q('.hoje output').textContent = `${m} min`;
    const li = this.qs('.semana li'),
      falta = 60 - m,
      por = [45, 30, m, 0, 45, 90, 0];
    por[4] = 45 + Math.round(falta / 2 / 5) * 5;
    por[5] = 90 + falta - (por[4] - 45);
    li.forEach((l, i) => {
      const s = l.querySelector('span');
      if (s) {
        s.style.setProperty('--m', por[i]);
        s.firstChild.textContent = i === 2 ? `${por[i]} min, hoje` : `${por[i]} min`;
      }
    });
    this.q('.some').classList.toggle('foi', m < 60);
  }
  zera(k) {
    // cada situação recomeça limpa quando aparece
    this.manual = false;
    this.alvo = null;
    this.tt = 0;
    this.humor = ['aberto', 'sorriso'];
    this.reage = 0;
    const e = this.ecras[k];
    if (k === 0) {
      this.feito = false;
      this.escolha = 0;
      this.q('.pe-q').classList.remove('viu');
      this.q('[data-confere]').disabled = true;
      this.q('[data-dica] span').innerHTML = `${I.luz}Pedir uma dica`;
      for (const a of this.qs('.alt')) {
        a.disabled = false;
        a.classList.remove('ok', 'no');
        a.removeAttribute('aria-pressed');
        a.querySelector('i').innerHTML = '';
      }
      this.humor = ['aberto', 'oh'];
    }
    if (k === 2) this.tempo(60);
    e.classList.remove('foi');
    void e.offsetWidth;
    e.classList.add('foi');
    const alt = this.qs('.alt')[0],
      conf = this.q('[data-confere]'),
      menos = this.q('[data-t="-20"]'),
      fonte = this.q('.ele a');
    this.roteiro = parado
      ? []
      : [
          [
            [2.2, () => this.mira(alt, 0.5)],
            [3, () => this.bate(() => this.marca(alt))],
            [3.6, () => this.mira(conf, 0.5)],
            [4.3, () => this.bate(() => this.confere())],
            [
              4.9,
              () => {
                this.alvo = null;
              },
            ],
          ],
          [
            [1.3, () => this.mira(this.qs('.lista li')[0], 0.72)],
            [2, () => this.bate(() => this.qs('.lista li')[0].classList.add('sel1'))],
            [
              2.6,
              () => {
                this.alvo = null;
                this.humor = ['feliz', 'riso'];
              },
            ],
          ],
          [
            [1, () => this.mira(menos, 0.5)],
            [1.7, () => this.bate(() => this.tempo(40))],
            [
              2.6,
              () => {
                this.alvo = null;
                this.humor = ['feliz', 'sorriso'];
              },
            ],
          ],
          [
            [
              0.4,
              () => {
                this.humor = ['nervoso', 'onda'];
              },
            ],
            [1.5, () => this.mira(this.qs('.para sup')[1], 0.5)],
            [2.2, () => this.bate()],
            [
              3,
              () => {
                this.alvo = null;
                this.humor = ['aberto', 'sorriso'];
              },
            ],
          ],
          [
            [
              0.1,
              () => {
                this.humor = ['dorme', 'reta'];
              },
            ],
            [
              2.3,
              () => {
                this.humor = ['aberto', 'sorriso'];
              },
            ],
            [2.9, () => this.mira(fonte, 0.7)],
            [3.6, () => this.bate()],
            [
              4.3,
              () => {
                this.alvo = null;
                this.humor = ['feliz', 'riso'];
              },
            ],
          ],
        ][k].slice();
    if (parado && k === 0) {
      this.marca(alt);
      this.confere();
    }
  }
  mira(el, fx) {
    const r = el.getBoundingClientRect(),
      z = this.palco.getBoundingClientRect();
    this.alvo = { x: r.left - z.left + r.width * fx, y: r.top - z.top + r.height * 0.6 };
  }
  bate(faz) {
    this.toque = 0.22;
    this.depois = faz;
  }
  troca(k) {
    this.k = k;
    this.el.style.setProperty('--mx', `${Math.round(this.cx + 182 * this.s)}px`);
    this.el.style.setProperty('--my', `${Math.round(this.topo + 300 * this.s)}px`);
    this.el.classList.toggle('noite', !!situacoes[k].noite);
    this.cores.forEach((c, i) => c.classList.toggle('on', i <= k));
    this.falas.forEach((f, i) => {
      f.classList.toggle('on', i === k);
      f.classList.toggle('ja', i < k);
    });
    this.ecras.forEach((e, i) => {
      e.style.transform = `translateX(${(i - k) * 104}%)`;
      e.inert = i !== k;
    });
    this.qs('[data-ir]').forEach((b, i) => {
      b.parentNode.hidden = i === k;
    });
    this.qs('.abas span').forEach((s, i) => s.classList.toggle('on', i === situacoes[k].aba));
    this.zera(k);
    this.pula = 0.5;
  }
  quadro(dt, p) {
    const N = situacoes.length,
      k = Math.min(N - 1, Math.floor(p * N));
    if (k !== this.k) this.troca(k);
    this.cheios.forEach((c, i) => {
      const v = Math.min(1, Math.max(0, p * N - i));
      c.style.opacity = v > 0.02 ? 1 : 0;
      c.style.strokeDashoffset = 1 - v;
    });
    this.t += dt;
    this.tt += dt;
    if (!this.manual) while (this.roteiro.length && this.tt > this.roteiro[0][0]) this.roteiro.shift()[1]();
    if (this.toque > 0) {
      this.toque -= dt;
      if (this.toque <= 0.11 && this.depois) {
        this.depois();
        this.depois = null;
      }
    }
    this.atua(dt);
  }
  atua(dt) {
    const { mico, t, largo, s } = this,
      m = mico.p,
      e = mico.escala,
      bx = this.cx + (largo ? 182 : 274) * s,
      by = this.topo;
    this.pula = Math.max(0, (this.pula || 0) - dt);
    this.reage = Math.max(0, (this.reage || 0) - dt);
    const salto = Math.sin((this.pula / 0.5) * Math.PI) * 26 * (largo ? 1.6 : 1),
      festa = this.reage > 0 && this.acertou && this.k === 0,
      treme = this.reage > 0 && !festa ? Math.sin(t * 46) * 3 : 0;
    m.x = bx + treme;
    m.y = by - 30 * e + 4 - salto - (festa ? Math.abs(Math.sin(t * 9)) * 16 : 0);
    m.peE = [-100, 44 + salto];
    m.peD = [92, 50 + salto];
    m.angPeE = 168;
    m.angPeD = 12;
    m.tronco = this.alvo ? 10 : 0;
    m.cab = Math.sin(t * 1.7) * 3 + (this.alvo ? 6 : 0);
    m.cotE = 1;
    m.maoE = festa ? [-120, -170] : [-92, 24];
    m.angE = festa ? null : 90;
    mico.mao('E', festa ? 'aberta' : 'solta');
    mico.bracoAtras(festa);
    const casa = festa ? [m.x + 126 * e, m.y - 170 * e] : [m.x + 98 * e, m.y + 18 * e],
      a = this.alvo;
    this.mx.alvo = a ? a.x : casa[0];
    this.my.alvo = (a ? a.y : casa[1]) + (this.toque > 0.11 ? 7 : 0);
    if (!this.pronto) {
      this.mx.v = casa[0];
      this.my.v = casa[1];
      this.pronto = true;
    }
    passo(this.mx, dt);
    passo(this.my, dt);
    const hx = (this.mx.v - m.x) / e,
      hy = (this.my.v - m.y) / e,
      longe = Math.hypot(hx, hy) > 175;
    m.esticaD = longe;
    const g = longe ? suave(150, 420, Math.hypot(hx, hy)) : 0;
    m.tamD = 1 + g * (largo ? 0.35 : 0.8);
    m.maoD = [hx + 26 * g * m.tamD, hy - 88 * g * m.tamD];
    m.cotD = -1;
    m.angD = longe ? mistura(80, 107, g) : festa ? null : 90;
    mico.mao('D', longe ? 'dedo' : festa ? 'aberta' : 'solta');
    const [o, b] = this.humor;
    mico.cara(this.reage > 0 || o !== 'forca' ? o : 'aberto', this.reage > 0 || o !== 'forca' ? b : 'sorriso');
    mico.olharPara(a ? (a.x - m.x) / 120 : Math.sin(t * 0.7) * 0.35 - 0.2, a ? (a.y - m.y) / 200 : 0.8);
    mico.quadro(dt);
  }
}
