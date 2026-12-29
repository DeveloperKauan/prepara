// O Mico vivo: as poses de mico.js com molas no meio. Ele respira, pisca, escreve, olha para quem mexe na página e reage.
import { base, corpo, poses } from './mico.js';
import { animaNaTela, calmo, desenha, entre, molas } from './movimento.js';

// Os números de uma pose em fila. A mão chega antes, a cabeça atrasa um pouco e a folha vai junto com a mão.
const TRONCO = [140, 19],
  CABECA = [110, 14],
  MAO = [150, 18],
  GIRO = [130, 17],
  OLHAR = [190, 24];
const RITMOS = [
  ...[TRONCO, CABECA, CABECA, CABECA, MAO, MAO, MAO, MAO, GIRO, GIRO, GIRO, GIRO],
  ...[MAO, MAO, GIRO, GIRO, OLHAR, OLHAR],
];
const PULSOS = [10, 11],
  OLHO = [16, 17];
const emFila = (p) => [
  ...[p.tronco, p.cab, p.cabX, p.cabY, ...p.maoE, ...p.maoD, p.cotE, p.cotD, p.angE, p.angD],
  ...[...(p.folha || base.folha), ...(p.rosto.olhar || [0, 0])],
];
const daFila = (v) => ({
  ...{ tronco: v[0], cab: v[1], cabX: v[2], cabY: v[3], maoE: [v[4], v[5]], maoD: [v[6], v[7]] },
  ...{ cotE: v[8], cotD: v[9], angE: v[10], angD: v[11] },
  ...{ folha: [v[12], v[13], v[14], entre(v[15], 0, 1)], olhar: [v[16], v[17]] },
});

// O que cada pose faz sozinha. A ponta do lápis anda em cima da folha.
const vaiEVem = (t, s) => 1 - Math.abs(((t / s) % 2) - 1);
const JEITOS = {
  escrevendo(p, t) {
    p.maoD[0] += 18 * vaiEVem(t, 1.9) - 9 + 2.4 * Math.sin(t * 15);
    p.maoD[1] += 2.2 * Math.cos(t * 15);
    p.angD += 3 * Math.sin(t * 15);
  },
  marcando(p, t) {
    const passa = Math.max(0, Math.sin(t * 1.7));
    p.maoD[0] += 9 * Math.sin(t * 5) * passa;
    p.maoD[1] += 9 * Math.sin(t * 0.85);
  },
  batucando(p, t) {
    p.angD += 5 * Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 1.3) > 0 ? 1 : 0);
  },
  tremendo(p, t) {
    const treme = 0.9 * Math.sin(t * 34) * (0.5 + 0.5 * Math.sin(t * 1.6));
    p.folha[0] += treme * p.folha[3];
    p.maoE[0] += treme;
    p.maoD[0] += treme;
  },
  cochilando(p, t) {
    const cai = Math.sin(t * 1.15);
    p.cabY += 5 * cai;
    p.cab += 1.6 * cai;
    p.maoD[1] += 4 * cai;
  },
};

const morro = (u) => Math.sin(Math.PI * u);
const balanca = (u, vezes) => Math.sin(Math.PI * vezes * u) * (1 - u);
// Cada gesto dura um tempo e soma na pose, com u indo de 0 a 1.
export const GESTOS = {
  nega: [
    0.8,
    (u, p) => {
      p.olhar[0] += balanca(u, 5) * 1.3;
      p.cab += balanca(u, 5) * 5;
    },
  ],
  concorda: [
    0.7,
    (u, p) => {
      p.olhar[1] += Math.abs(balanca(u, 2)) * 1.3;
      p.cabY += Math.abs(balanca(u, 2)) * 12;
    },
  ],
  anima: [0.6, (u, p) => (p.sobe += balanca(u, 3) * 12)],
  orelha: [0.3, (u, p) => (p.orelha += morro(u) * 8)],
};
const piscada = (s) => (s < 0 || s > 0.19 ? 0 : s < 0.06 ? s / 0.06 : s < 0.09 ? 1 : 1 - (s - 0.09) / 0.1);
const sorte = (a, b) => a + Math.random() * (b - a);

// Para onde a pessoa está mexendo, na tela. Vale para todos os Micos da página e esquece depois de um tempo.
const visto = { x: 0, y: 0, ate: 0, lugar: 0 };
export const olhem = (x, y, por = 2200) => Object.assign(visto, { x, y, ate: performance.now() + por });
export function ligaOlhar(sinal) {
  const mudou = () => visto.lugar++;
  addEventListener('pointerdown', (e) => olhem(e.clientX, e.clientY), { passive: true, signal: sinal });
  for (const tipo of ['scroll', 'resize']) addEventListener(tipo, mudou, { passive: true, signal: sinal });
}

// Dá vida a um <svg class="mico">. primeira é o nome de uma pose de mico.js. veste recebe a pose pronta e pode somar o tampo.
// Devolve os comandos: pose(nome) e gesto(nome).
export function vivo(svg, primeira, { sinal, veste = (p) => p }) {
  const qual = (nome) => ({ ...base, ...poses[nome] }),
    figura = (p) => corpo(veste(p));
  let alvo = qual(primeira);
  if (calmo()) return { pose: (p) => (svg.innerHTML = figura(qual(p))), gesto() {} };
  const m = molas(emFila(alvo), RITMOS),
    solto = molas(
      [0, 0],
      [
        [90, 6],
        [130, 8],
      ],
    ), // a ponta da faixa e o tufo, que balançam atrás da cabeça
    fase = sorte(0, 9),
    gestos = [],
    depois = [];
  let { olhos = 'aberto', boca = 'sorriso' } = alvo.rosto,
    camadas = [alvo.bracoE, alvo.bracoD, alvo.tipoE, alvo.tipoD],
    agora = 0,
    piscaEm = sorte(0.6, 2),
    sacada = [0, 0],
    sacadaEm = 2,
    orelhaEm = sorte(3, 7),
    caixa = null,
    lugar = -1;
  const aos = (s, faz) => depois.push([agora + s, faz]);

  const mira = () => {
    if (lugar !== visto.lugar || !caixa) {
      caixa = svg.getBoundingClientRect();
      lugar = visto.lugar;
    }
    if (!caixa.width) return null;
    return [
      entre((visto.x - caixa.left - caixa.width / 2) / 420, -1, 1),
      entre((visto.y - caixa.top - caixa.height * 0.45) / 340, -1, 1),
    ];
  };
  const passo = (dt) => {
    agora += dt;
    const t = agora + fase;
    for (let i = depois.length - 1; i >= 0; i--) if (depois[i][0] <= agora) depois.splice(i, 1)[0][1]();
    if (agora > piscaEm + 0.3) piscaEm = agora + sorte(1.8, 5);
    if (agora > sacadaEm) {
      sacada = Math.random() < 0.6 ? [0, 0] : [sorte(-0.3, 0.3), sorte(-0.2, 0.2)];
      sacadaEm = agora + sorte(1.2, 3.4);
    }
    if (agora > orelhaEm) {
      gestos.push({ nome: 'orelha', t: 0 });
      orelhaEm = agora + sorte(4, 9);
    }

    // o olhar segue o toque da pessoa. Sem ninguém tocando, volta para o da pose
    const segue = olhos !== 'dorme' && performance.now() < visto.ate && mira(),
      [px, py] = alvo.rosto.olhar || [0, 0];
    m.alvo[OLHO[0]] = segue ? segue[0] : px + sacada[0];
    m.alvo[OLHO[1]] = segue ? segue[1] : py + sacada[1];
    m.alvo[1] = alvo.cab + (segue ? segue[0] * 3 : sacada[0] * 3);
    m.passo(dt);

    const p = { ...alvo, ...daFila(m.v), orelha: 0 };
    if (!alvo.folha) p.folha = null;
    p.sobe = 2.4 * Math.sin(t * 2);
    p.bacia = [1.2 * Math.sin(t * 0.9), 0];
    p.cab += 1 * Math.sin(t * 0.83);
    // a mão que está no rosto sobe e desce com a respiração
    if (camadas[0] === 'frente') p.maoE[1] -= p.sobe;
    if (camadas[1] === 'frente') p.maoD[1] -= p.sobe;
    JEITOS[alvo.jeito]?.(p, t);
    for (let i = gestos.length - 1; i >= 0; i--) {
      const g = gestos[i],
        [dura, soma] = GESTOS[g.nome];
      g.t += dt;
      if (g.t >= dura) gestos.splice(i, 1);
      else soma(g.t / dura, p);
    }

    solto.alvo[0] = m.ligeira[1] * -0.14 + 2.4 * Math.sin(t * 1.7);
    solto.alvo[1] = m.ligeira[1] * -0.08 + Math.sin(t * 1.3);
    solto.passo(dt);

    [p.bracoE, p.bracoD, p.tipoE, p.tipoD] = camadas;
    p.rosto = {
      ...{ olhos, boca, olhar: p.olhar, pisca: piscada(agora - piscaEm), orelha: p.orelha },
      ...{ ponta: solto.v[0], tufo: solto.v[1] },
    };
    desenha(svg, figura(p));
  };
  svg.dataset.vivo = '';
  passo(0);
  animaNaTela(svg, passo, sinal);
  return {
    pose(p) {
      alvo = qual(p);
      const fila = emFila(alvo);
      // o punho gira pelo caminho mais curto
      for (const i of PULSOS) fila[i] += Math.round((m.v[i] - fila[i]) / 360) * 360;
      fila.forEach((v, i) => (m.alvo[i] = v));
      // a cara troca no meio da piscada. O braço que vai para a frente do rosto passa na hora, e o que sai, depois
      piscaEm = agora;
      aos(0.075, () => ({ olhos = 'aberto', boca = 'sorriso' } = alvo.rosto));
      camadas = [alvo.bracoE, alvo.bracoD].map((b, i) => (b === 'frente' ? b : camadas[i])).concat(camadas.slice(2));
      aos(0.12, () => (camadas = [alvo.bracoE, alvo.bracoD, alvo.tipoE, alvo.tipoD]));
    },
    gesto: (n) => gestos.push({ nome: n, t: 0 }),
  };
}
