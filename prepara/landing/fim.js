// Perguntas e fechamento. No fim, o Mico puxa a faixa que é o botão.
import { Mico, suave } from './mico.js';
import { marca, parado, larga, beira } from './pecas.js';
import { provas, semanasAte, estado, aberto } from './dados.js';
const risco =
  '<svg class="risco" viewBox="0 0 340 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 5Q40 1 84 4T170 4 252 5 338 3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
const perguntas = () => [
  [
    'Quanto vai custar?',
    aberto()
      ? 'O preço sai no lançamento, dia 15/01. Montar o plano e entrar na lista não custa nada, e quem é Founder paga menos'
      : 'Montar o plano e entrar na lista não custa nada. O preço aparece antes de você assinar qualquer coisa',
  ],
  [
    'Minha base é fraca. Dá tempo?',
    `Você começa do ponto em que erra hoje, mesmo que seja porcentagem. Faltam ${semanasAte('Enem')} semanas pro Enem, e o plano gasta elas no que mais pesa pra você`,
  ],
  [
    'Já pago cursinho. Por que mais um?',
    'O cursinho dá a matéria inteira pra turma inteira. O Prepara mostra qual pedaço dela está derrubando a sua nota, e aí você usa a aula que já paga',
  ],
  [
    'E se eu só tiver 20 minutos?',
    'O plano sai com 20 minutos. No dia em que der menos, você avisa e a semana se ajeita',
  ],
  [
    'A IA inventa resposta?',
    'Toda resposta vem com o link do edital, da aula ou da questão de onde ela saiu, e você confere na hora',
  ],
  [
    'O que vocês fazem com meu contato?',
    'A gente guarda seu plano e te avisa quando abrir. Ninguém te liga pra vender, e você sai quando quiser',
  ],
];
export const htmlFaq = () =>
  `<section class="f-faq"><h2>O que você deve estar pensando</h2><div class="fa-lista"><svg class="fa-mico" aria-hidden="true"></svg>${perguntas()
    .map(
      ([p, r]) =>
        `${risco}<details><summary><span>${p}</span><i aria-hidden="true"></i></summary><p>${r}</p></details>`,
    )
    .join('')}${risco}</div></section>`;
// entradas: os links do app, que ui.js monta conforme o que a pessoa já fez.
export function htmlFim(entradas = '') {
  const prova = estado.prova || 'Enem',
    artigo = provas[prova].pro === 'pro' ? 'o' : 'a',
    fontes = Object.entries(provas).map(([n, p]) => `<a href="${p.fonte}" target="_blank" rel="noopener">${n}</a>`);
  return `<section class="f-fim"><div class="fi-texto"><h2><span class="fi-n">${semanasAte(prova)} semanas</span> até ${artigo} ${prova}</h2><p>Toda semana sem plano vira matéria acumulada</p></div>
  <div class="fi-cena"><button type="button" class="fi-faixa" data-abre-plano><svg viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true"><path/></svg><span data-cta>Montar meu plano</span></button><svg class="fi-mico" aria-hidden="true"></svg></div><p class="fi-custo">Leva 1 minuto, sem cadastro e sem cartão</p>
  <footer>${beira('#00252a', 0)}${marca}${entradas}<p>As semanas contam até a mesma época da última edição. A data muda aqui quando a prova oficial sair: ${fontes.join(', ')}</p></footer></section>`;
}
// Sentado na primeira linha, ele acompanha a pergunta que a pessoa abre.
export class Faq {
  constructor(el) {
    this.el = el;
    this.svg = el.querySelector('.fa-mico');
    this.t = 0;
    this.pulo = 0;
    this.itens = [...el.querySelectorAll('details')];
    for (const d of this.itens)
      d.addEventListener('toggle', () => {
        if (d.open) for (const o of this.itens) if (o !== d) o.open = false;
        this.pulo = 0.5;
      });
  }
  mede() {
    this.largo = larga();
    this.svg.replaceChildren();
    this.svg.setAttribute('viewBox', '0 0 150 190');
    this.mico = new Mico(this.svg, 0.245);
  }
  quadro(dt) {
    this.t += dt;
    const { t, mico } = this,
      m = mico.p,
      e = mico.escala,
      i = this.itens.findIndex((d) => d.open),
      tem = i >= 0;
    this.pulo = Math.max(0, this.pulo - dt);
    const s = Math.sin((this.pulo / 0.5) * Math.PI) * 16;
    m.x = 70;
    m.y = 150 - 42 * e - s;
    m.cab = Math.sin(t * 1.5) * 3 + (tem ? 7 : 0);
    m.tronco = tem ? -5 : 2;
    const b = (f) => Math.sin(t * 2.6 + f) * 15;
    m.peE = [-50 + b(0), 132];
    m.peD = [48 + b(1.7), 130];
    m.angPeE = 150;
    m.angPeD = 30;
    m.joeE = -1;
    m.joeD = 1;
    m.rabo = 160;
    m.curl = 26;
    m.maoE = tem ? [-104, -84 + Math.sin(t * 5) * 6] : [-92, 40];
    m.maoD = [94, 40];
    m.angE = tem ? null : 100;
    m.angD = 80;
    mico.mao('E', tem ? 'aberta' : 'solta');
    mico.mao('D', 'solta');
    mico.cara(tem ? 'feliz' : 'aberto', tem ? 'riso' : 'sorriso');
    mico.olharPara(-0.7, 0.75);
    mico.quadro(dt);
  }
}
export class Fim {
  constructor(el) {
    this.el = el;
    const q = (s) => el.querySelector(s);
    this.cena = q('.fi-cena');
    this.svg = q('.fi-mico');
    this.pano = q('.fi-faixa path');
    this.t = 0;
    this.veio = 0;
  }
  mede() {
    const W = (this.W = this.cena.clientWidth),
      H = (this.H = this.cena.clientHeight);
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.replaceChildren();
    this.mico = new Mico(this.svg, larga() ? 0.56 : W > 600 ? 0.5 : 0.3);
  }
  quadro(dt) {
    this.t += dt;
    const visto = this.cena.getBoundingClientRect().top < innerHeight * 0.82;
    this.veio = Math.min(1, Math.max(0, this.veio + (visto || parado ? dt : -dt) * (parado ? 99 : 0.8)));
    const { t, W, H, mico } = this,
      m = mico.p,
      e = mico.escala,
      k = suave(0, 1, this.veio),
      ampla = larga(),
      ponta = (ampla ? 0.74 : 0.72) * W * k,
      chegou = this.veio >= 1;
    // o pano: do canto esquerdo até a mão do Mico
    const Y = (u) => 24 + Math.sin(u * 7 - t * 4) * 5 * (1 - u * 0.6),
      B = (u) => 96 + Math.sin(u * 7 - t * 4 + 0.7) * 6 * (1 - u * 0.6),
      N = 14,
      x = (u) => u * 390;
    let d = `M-6 ${Y(0)}`;
    for (let i = 1; i <= N; i++) d += `L${x(i / N).toFixed(1)} ${Y(i / N).toFixed(1)}`;
    d += 'L396 52 384 66 392 90';
    for (let i = N; i >= 0; i--) d += `L${x(i / N).toFixed(1)} ${B(i / N).toFixed(1)}`;
    this.pano.setAttribute('d', d + 'Z');
    this.el.style.setProperty('--ponta', `${Math.max(1, ponta)}px`);
    const corre = !chegou,
      f = t * 13;
    m.x = ponta + 118 * e;
    m.y = H - 146 * e - 6 - (corre ? Math.abs(Math.sin(f)) * 14 * e * 2 : 0);
    m.tronco = corre ? 14 : -8;
    m.rot = 0;
    m.cab = corre ? 4 : Math.sin(t * 2) * 4;
    if (corre) {
      m.peE = [Math.cos(f) * 74 - 8, 122 + Math.min(0, Math.sin(f)) * 44];
      m.peD = [Math.cos(f + Math.PI) * 74 + 8, 122 + Math.min(0, Math.sin(f + Math.PI)) * 44];
      m.angPeE = m.angPeD = 4;
    } else {
      m.peE = [-74, 138];
      m.peD = [66, 136];
      m.angPeE = 176;
      m.angPeD = 4;
    }
    m.maoE = [-112, -46 + Math.sin(t * 6) * 3];
    m.angE = 180;
    m.cotE = 1;
    m.maoD = corre ? [96, -20 + Math.sin(f) * 30] : [128, -112 + Math.sin(t * 7) * 12];
    m.angD = corre ? null : -58;
    mico.mao('E', 'agarra');
    mico.mao('D', corre ? 'punho' : 'aberta');
    mico.cara(corre ? 'forca' : 'feliz', corre ? 'dentes' : 'riso');
    mico.olharPara(corre ? 1 : -0.4, corre ? 0 : 0.2);
    mico.quadro(dt);
  }
}
