// O Mico vivo: as poses de mico.js com molas no meio. Ele respira, pisca, olha para onde a pessoa mexe e reage a ela.
import { cabeca, corpo, emPe, poses } from './mico.js';
import { animaNaTela, calmo, desenha, entre, molas, vento } from './movimento.js';

// Os números de uma pose em fila. A mão chega antes, a cabeça atrasa e passa do ponto, e o tronco quase não balança.
const TRONCO = [140, 17],
  CABECA = [110, 10.5],
  MAO = [175, 17],
  GIRO = [130, 14],
  PE = [230, 26],
  OLHAR = [190, 24];
const RITMOS = [
  ...[TRONCO, CABECA, MAO, MAO, MAO, MAO, GIRO, GIRO, GIRO, GIRO],
  ...[PE, PE, PE, PE, GIRO, GIRO, GIRO, GIRO, GIRO, OLHAR, OLHAR],
];
const PULSOS = [8, 9];
const emFila = (p) => [
  ...[p.tronco, p.cab, ...p.maoE, ...p.maoD, p.cotE, p.cotD, p.angE, p.angD],
  ...[...p.peE, ...p.peD, p.joeE, p.joeD, p.angPeE, p.angPeD, p.rabo || 0, ...(p.rosto.olhar || [0, 0])],
];
const daFila = (v) => ({
  ...{ tronco: v[0], cab: v[1], maoE: [v[2], v[3]], maoD: [v[4], v[5]] },
  ...{ cotE: v[6], cotD: v[7], angE: v[8], angD: v[9], peE: [v[10], v[11]], peD: [v[12], v[13]] },
  ...{ joeE: v[14], joeD: v[15], angPeE: v[16], angPeD: v[17], rabo: v[18], olhar: [v[19], v[20]] },
});

const parte = (u, a, b) => entre((u - a) / (b - a), 0, 1);
const morro = (u) => Math.sin(Math.PI * u);
const balanca = (u, vezes) => Math.sin(Math.PI * vezes * u) * (1 - u);
// Cada gesto dura um tempo e soma na pose, com u indo de 0 a 1. m é o corpo todo: x, y e o quanto ele estica.
export const GESTOS = {
  pula: [
    0.72,
    (u, p, m) => {
      const voo = parte(u, 0.2, 0.7);
      m.y -= 76 * 4 * voo * (1 - voo);
      m.estica += 0.07 * morro(voo) - 0.1 * morro(parte(u, 0, 0.22)) - 0.09 * morro(parte(u, 0.7, 1));
    },
  ],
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
      p.sobe -= Math.abs(balanca(u, 2)) * 12;
    },
  ],
  treme: [0.5, (u, p, m) => (m.x += balanca(u, 9) * 9)],
  estica: [0.55, (u, p, m) => (m.estica += balanca(u, 3) * 0.09)],
  orelha: [0.3, (u, p) => (p.orelha += morro(u) * 10)],
};
const FALANDO = ['oh', 'sorriso', 'riso', 'reta', 'oh', 'riso'];
const piscada = (s) => (s < 0 || s > 0.19 ? 0 : s < 0.06 ? s / 0.06 : s < 0.09 ? 1 : 1 - (s - 0.09) / 0.1);
const sorte = (a, b) => a + Math.random() * (b - a);

// Para onde a pessoa está mexendo, na tela. Vale para todos os Micos da página e esquece depois de um tempo.
const visto = { x: 0, y: 0, ate: 0, lugar: 0 };
export const olhem = (x, y, por = 2600) => Object.assign(visto, { x, y, ate: performance.now() + por });
export function ligaOlhar(sinal) {
  const segue = (e) => olhem(e.clientX, e.clientY),
    mudou = () => visto.lugar++;
  for (const tipo of ['pointermove', 'pointerdown']) addEventListener(tipo, segue, { passive: true, signal: sinal });
  for (const tipo of ['scroll', 'resize']) addEventListener(tipo, mudou, { passive: true, signal: sinal });
}

const SO = {
  corpo,
  cabeca: (p) => `<g transform="rotate(${(p.cab || 0).toFixed(2)} 225 380)">${cabeca(p.rosto)}</g>`,
};
// Dá vida a um <svg class="mico">. A pose é um nome de mico.js ou a própria pose, e so diz se vem o corpo ou só a cabeça.
// veste recebe o desenho e devolve o que vai na tela, com folhas ou contorno. inteiro é para quem aparece até os pés, de rabo.
// Devolve os comandos: pose(pose), gesto(nome), fala(segundos) e entra(), que faz o Mico surgir de baixo.
export function vivo(svg, primeira, { sinal, veste = (d) => d, so = 'corpo', inteiro = false } = {}) {
  const qual = (p) => {
      const q = { ...emPe, ...(typeof p === 'string' ? poses[p] : p) };
      return inteiro ? { ...q, rabo: q.rabo ?? 0 } : q;
    },
    figura = SO[so];
  let alvo = qual(primeira);
  if (calmo()) return { pose: (p) => (svg.innerHTML = veste(figura(qual(p)))), gesto() {}, fala() {}, entra() {} };
  const m = molas(emFila(alvo), RITMOS),
    solto = molas(
      [0, 0],
      [
        [90, 5],
        [130, 6],
      ],
    ), // a ponta da faixa e o tufo, que balançam atrás da cabeça
    corre = molas([0], [[88, 11]]), // a altura do corpo todo, na entrada
    fase = sorte(0, 9),
    gestos = [];
  let { olhos = 'aberto', boca = 'sorriso' } = alvo.rosto,
    camadas = [alvo.bracoE, alvo.bracoD, alvo.tipoE, alvo.tipoD],
    agora = 0,
    piscaEm = sorte(0.6, 2),
    falaAte = 0,
    sacada = [0, 0],
    sacadaEm = 2,
    orelhaEm = sorte(2, 5),
    caixa = null,
    lugar = -1;
  const depois = [];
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
    if (agora > piscaEm + 0.3) piscaEm = agora + sorte(1.6, 4.6);
    if (agora > sacadaEm) {
      sacada = Math.random() < 0.5 ? [0, 0] : [sorte(-0.5, 0.5), sorte(-0.35, 0.35)];
      sacadaEm = agora + sorte(1, 3);
    }
    if (agora > orelhaEm) {
      gestos.push({ nome: 'orelha', t: 0 });
      orelhaEm = agora + sorte(2.5, 7);
    }

    // o olhar segue a pessoa. Sem ninguém mexendo, volta para o da pose e passeia um pouco
    const segue = olhos !== 'dorme' && performance.now() < visto.ate && mira(),
      [px, py] = alvo.rosto.olhar || [0, 0];
    m.alvo[19] = segue ? segue[0] : px + sacada[0];
    m.alvo[20] = segue ? segue[1] : py + sacada[1];
    m.alvo[1] = alvo.cab + (segue ? segue[0] * 4 : sacada[0] * 3);
    m.passo(dt);
    corre.passo(dt);

    const p = { ...alvo, ...daFila(m.v), orelha: 0 },
      corpoTodo = { x: 0, y: corre.v[0], estica: entre(corre.ligeira[0] / -5200, -0.1, 0.12) };
    p.sobe = 2.6 * Math.sin(t * 2.1);
    p.bacia = [1.6 * Math.sin(t * 0.9), 0];
    p.cab += 1.3 * Math.sin(t * 0.83);
    p.rabo = alvo.rabo === null ? null : p.rabo + 6 * Math.sin(t * 1.5);
    p.onda = 2.4 * Math.sin(t * 1.5 - 0.9);
    // a mão que está no rosto sobe e desce com a respiração
    if (camadas[0] === 'frente') p.maoE[1] -= p.sobe;
    if (camadas[1] === 'frente') p.maoD[1] -= p.sobe;
    for (let i = gestos.length - 1; i >= 0; i--) {
      const g = gestos[i],
        [dura, soma] = GESTOS[g.nome];
      g.t += dt;
      if (g.t >= dura) gestos.splice(i, 1);
      else soma(g.t / dura, p, corpoTodo);
    }

    solto.alvo[0] = m.ligeira[1] * -0.16 + corre.ligeira[0] * 0.016 + vento.forca * 26 + 3 * Math.sin(t * 1.9);
    solto.alvo[1] = m.ligeira[1] * -0.1 + vento.forca * -9 + 1.4 * Math.sin(t * 1.3);
    solto.passo(dt);

    [p.bracoE, p.bracoD, p.tipoE, p.tipoD] = camadas;
    p.rosto = {
      ...{ olhos, olhar: p.olhar, pisca: piscada(agora - piscaEm), orelha: p.orelha },
      ...{ ponta: solto.v[0], tufo: solto.v[1] },
      boca: agora < falaAte ? FALANDO[Math.floor(agora * 9) % FALANDO.length] : boca,
    };
    const e = 1 + corpoTodo.estica,
      n = (v) => v.toFixed(3);
    desenha(
      svg,
      veste(
        `<g transform="matrix(${n(2 - e)} 0 0 ${n(e)} ${n(corpoTodo.x)} ${n(corpoTodo.y)})">${figura(p)}</g>`,
        agora,
      ),
    );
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
    fala: (s) => (falaAte = agora + s),
    entra(de = 440) {
      corre.v[0] = de;
      corre.alvo[0] = 0;
      passo(0);
    },
    passo,
  };
}

// Para um Mico pequeno, que não precisa de mais nada: só os olhos piscam, de tempos em tempos.
export function pisca(svg, sinal) {
  if (calmo()) return;
  let espera;
  const fecha = () => {
    if (!document.hidden)
      for (const olho of svg.querySelectorAll('.olho'))
        olho.animate([{}, { transform: 'scaleY(.06)' }, {}], { duration: 190 });
    espera = setTimeout(fecha, sorte(2400, 6200));
  };
  espera = setTimeout(fecha, 2600);
  sinal.addEventListener('abort', () => clearTimeout(espera));
}
