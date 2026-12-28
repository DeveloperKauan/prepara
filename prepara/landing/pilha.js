// Tudo isso cai na prova: as matérias caem de verdade e empilham em cima do Mico.
// No meio da rolagem ele se livra de tudo, e ficam só as três do dia.
import './matter.js';
import { Mico, suave, mistura } from './mico.js';
import { objetos, svgDe } from './objetos.js';
import { chamada, parado, larga } from './pecas.js';
const { Engine, Bodies, Body, Composite, Constraint, Vertices } = globalThis.Matter;
const TINTA = '#0a1617',
  DORSO = 0x0002;
const cores = [
  ['#f6fdfc', TINTA],
  ['#ffd166', TINTA],
  ['#8fe3d3', TINTA],
  ['#ff9a76', TINTA],
  ['#0f7d7a', '#f6fdfc'],
  ['#ffeacb', TINTA],
];
// As três do dia vêm primeiro: caem antes e ficam embaixo da pilha. Uma em cada três posições vira objeto.
const palavras =
  'Logaritmo,Vargas,Crase,Redação,Mitose,Vetor,Barroco,Função,DNA,Clima,Óptica,Juros,Canudos,pH,Elipse,Sujeito,Relevo,Tese,Matriz,Enzima,Marx,Área,Gases,Biomas,Seno,Kant,Calor,Roma,Lentes,Média,Coesão,Mol,Vírgula,Fração,Ondas,Era Vargas,Genética,Trovadorismo,Eletrólise,Probabilidade'.split(
    ',',
  );
const doDia = [
  ['Logaritmo', '20 min'],
  ['Crase', '10 min'],
  ['Redação', '10 min'],
];
export const htmlPilha = `<section class="f-pilha"><div class="palco">
  <div class="alivio"></div><canvas class="a-tras"></canvas><svg class="a-mico" aria-hidden="true"></svg><canvas class="a-frente"></canvas>
  <div class="a-texto"><h2><span class="a-q1"><i>Tudo</i> <i>isso</i> <i class="a-cai">cai</i> <br><i>na</i> <i>prova</i></span> <span class="a-q2">Hoje você só precisa disto</span></h2>
  <p class="a-sub">E ninguém te fala por onde começar</p>
  <ul class="so-leitor">${doDia.map((d) => `<li>${d[0]}, ${d[1]}</li>`).join('')}</ul>
  <div class="a-fim"><p>40 minutos e tá pago</p>${chamada('')}</div></div></div></section>`;

export class Pilha {
  constructor(el) {
    this.el = el;
    const q = (s) => el.querySelector(s);
    this.q = q;
    this.palco = q('.palco');
    this.tras = q('.a-tras');
    this.frente = q('.a-frente');
    this.svg = q('.a-mico');
    this.fim = q('.a-fim');
    this.ct = this.tras.getContext('2d');
    this.cf = this.frente.getContext('2d');
    this.imgs = {};
    for (const k in objetos) {
      const i = (this.imgs[k] = new Image());
      i.src = 'data:image/svg+xml,' + encodeURIComponent(svgDe(k));
    }
    let s = 7;
    this.acaso = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const aponta = (ev, f) => {
        const r = this.palco.getBoundingClientRect();
        this.dedo = { x: ev.clientX - r.left, y: ev.clientY - r.top, f };
      },
      solta = () => {
        this.dedo = null;
      };
    this.palco.addEventListener('pointermove', (ev) => aponta(ev, 0.0042));
    this.palco.addEventListener('pointerdown', (ev) => aponta(ev, 0.02));
    this.palco.addEventListener('pointerleave', solta);
    this.palco.addEventListener('pointercancel', solta);
    this.palco.addEventListener('pointerup', (ev) => {
      if (ev.pointerType !== 'mouse') solta();
    });
  }
  mede() {
    const W = (this.W = this.palco.clientWidth),
      H = (this.H = this.palco.clientHeight),
      D = (this.D = Math.min(2, devicePixelRatio || 1));
    this.largo = larga();
    for (const c of [this.tras, this.frente]) {
      c.width = W * D;
      c.height = H * D;
    }
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.comeca();
  }
  contorno(w, h) {
    const p = [],
      N = 9,
      { acaso } = this;
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2 + (acaso() - 0.5) * 0.22,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 0.56,
        r = 1 + (acaso() - 0.5) * 0.07;
      p.push({
        x: ((Math.sign(c) * Math.abs(c) ** e * w) / 2) * r,
        y: ((Math.sign(s) * Math.abs(s) ** e * h) / 2) * r,
      });
    }
    return Vertices.hull(p);
  }
  caminho(vs, r) {
    const P = new Path2D(),
      N = vs.length;
    for (let i = 0; i < N; i++) {
      const a = vs[(i + N - 1) % N],
        b = vs[i],
        c = vs[(i + 1) % N],
        l1 = Math.hypot(a.x - b.x, a.y - b.y),
        l2 = Math.hypot(c.x - b.x, c.y - b.y),
        k = Math.min(r, l1 / 2.2, l2 / 2.2);
      const p = [b.x + ((a.x - b.x) / l1) * k, b.y + ((a.y - b.y) / l1) * k],
        z = [b.x + ((c.x - b.x) / l2) * k, b.y + ((c.y - b.y) / l2) * k];
      i ? P.lineTo(...p) : P.moveTo(...p);
      P.quadraticCurveTo(b.x, b.y, ...z);
    }
    P.closePath();
    return P;
  }
  faz(item, x, y) {
    const { E, cf, acaso, eng } = this,
      op = { restitution: 0.18, friction: 0.55, frictionAir: 0.008, density: 0.0012 };
    let b;
    if (item.obj) {
      const o = objetos[item.obj],
        s = item.s * E,
        vs = o.h.map(([a, c]) => ({ x: a * s, y: c * s })),
        c = Vertices.centre(vs);
      b = Bodies.fromVertices(x, y, [vs], op);
      b.des = { obj: item.obj, s, dx: -c.x, dy: -c.y };
    } else {
      cf.font = `900 ${item.f * E}px Winky`;
      const w = cf.measureText(item.txt).width + item.f * E * 1.25,
        h = item.f * E * 1.85,
        vs = this.contorno(w, h),
        c = Vertices.centre(vs);
      b = Bodies.fromVertices(x, y, [vs], op);
      b.des = {
        txt: item.txt,
        f: item.f * E,
        cor: item.cor,
        w,
        dx: -c.x,
        dy: -c.y,
        p: this.caminho(
          vs.map((v) => ({ x: v.x - c.x, y: v.y - c.y })),
          13 * E,
        ),
      };
    }
    Body.setAngle(b, (acaso() - 0.5) * (item.obj ? 1.2 : 0.7));
    Body.setAngularVelocity(b, (acaso() - 0.5) * 0.06);
    Body.setVelocity(b, { x: (acaso() - 0.5) * 2, y: 9 + acaso() * 4 });
    // as primeiras passam pela frente do Mico e forram o chão
    if (this.n++ < (this.largo ? 7 : 6)) {
      b.collisionFilter.mask = 0xffffffff & ~DORSO;
      b.forra = 1;
    }
    b.item = item;
    this.corpos.push(b);
    Composite.add(eng.world, b);
    return b;
  }
  comeca() {
    const { W, H, largo, acaso, cf } = this;
    this.corpos = [];
    this.estado = 'cai';
    this.t = 0;
    this.n = 0;
    this.dado = false;
    this.el.classList.remove('limpo');
    this.svg.replaceChildren();
    const E = (this.E = largo ? Math.min(1.5, W / 1060) : Math.max(0.92, W / 400));
    this.eng = Engine.create({ positionIterations: 8, velocityIterations: 6 });
    this.eng.gravity.y = 1.25;
    const w = this.eng.world,
      par = { isStatic: true, friction: 0.8 };
    Composite.add(w, [
      Bodies.rectangle(W / 2, H + 68, W * 3, 120, par),
      Bodies.rectangle(-62, 0, 120, H * 6, par),
      Bodies.rectangle(W + 62, 0, 120, H * 6, par),
    ]);
    this.e1 = largo ? 0.62 * Math.min(1.15, W / 1300) : (0.5 * W) / 390;
    this.mico = new Mico(this.svg, this.e1);
    const r = 205 * this.e1,
      ax = largo ? W * 0.7 : W * 0.55,
      ay = H - (largo ? 178 : 130) * E - r * 0.55;
    this.cabeca = Bodies.circle(ax, ay, r, {
      density: 0.004,
      friction: 0.3,
      restitution: 0.3,
      inertia: Infinity,
      collisionFilter: { category: DORSO },
    });
    this.casa = { x: ax, y: ay };
    Object.assign(this.mico.p, { x: ax, y: ay + 345 * this.e1 });
    this.mico.quadro(0.01);
    Composite.add(w, [
      this.cabeca,
      Constraint.create({ pointA: { x: ax, y: ay }, bodyB: this.cabeca, stiffness: 0.012, damping: 0.08, length: 0 }),
    ]);
    // Enche até a altura combinada, para a pilha nunca subir no texto.
    const F = [27, 23, 30, 24, 28, 22],
      ob = Object.keys(objetos),
      chao = this.q('.a-sub').getBoundingClientRect().bottom - this.palco.getBoundingClientRect().top + 40 * E;
    let cabe = (largo ? W * (H - chao) * 0.5 : W * (H - chao) * 0.66) - Math.PI * r * r,
      i = 0,
      o = 0;
    const fila = (this.fila = []);
    while (cabe > 0 && fila.length < 70) {
      if (i % 3 === 1 && o * 3 <= i) {
        const it = { obj: ob[o++ % ob.length], s: (largo ? 0.66 : 0.6) + acaso() * 0.2 },
          v = objetos[it.obj].v;
        fila.push(it);
        cabe -= v[0] * v[1] * 0.8 * (it.s * E) ** 2;
        if (o * 3 > i) {
          i++;
          continue;
        }
      }
      const txt = palavras[i % palavras.length],
        f = F[i % 6] * (txt.length > 10 ? 0.86 : 1);
      cf.font = `900 ${f * E}px Winky`;
      fila.push({ txt, f, cor: cores[i % cores.length] });
      cabe -= (cf.measureText(txt).width + f * E * 1.25) * f * E * 1.85;
      i++;
    }
    fila.reverse();
    this.prox = 0.5;
    this.extra = 4;
    if (parado) {
      while (fila.length) this.faz(fila.pop(), W * (0.1 + acaso() * 0.8), H * 0.5 - fila.length * 30);
      for (let k = 0; k < 260; k++) Engine.update(this.eng, 16);
    }
  }
  solta(item, onde) {
    const { W, largo, acaso } = this,
      x = largo ? 0.4 + acaso() * 0.6 : acaso();
    return this.faz(item, onde ?? W * (0.08 + x * 0.84), -80 - acaso() * 60);
  }
  limpa() {
    const { corpos, cabeca, W, palco, acaso } = this;
    this.estado = 'limpo';
    this.tl = 0;
    this.el.classList.add('limpo');
    this.el.style.setProperty('--mx', `${Math.round(cabeca.position.x)}px`);
    this.el.style.setProperty('--my', `${Math.round(cabeca.position.y)}px`);
    for (const [nome] of doDia)
      if (!corpos.some((b) => b.item.txt === nome))
        this.faz({ txt: nome, f: 27, cor: cores[palavras.indexOf(nome)] }, W / 2, -80);
    this.fila = [];
    const z = palco.getBoundingClientRect(),
      r = this.q('.a-q2').getBoundingClientRect(),
      k = this.E * (this.largo ? 1 : Math.min(1, this.H / 690));
    this.vaga = (i) => ({
      x: r.left - z.left + [0, 22, 6][i] * k,
      y: r.height + this.q('.a-texto').offsetTop + this.q('h2').offsetTop + (this.largo ? 58 : 42) * k + i * 62 * k,
    });
    const fimY = this.vaga(2).y + 46 * k;
    this.fim.style.top = `${Math.round(fimY)}px`;
    const base = fimY + this.fim.offsetHeight + 14;
    this.e2 = this.largo ? this.e1 : Math.max(0.2, Math.min(0.42, (this.H - base) / 728));
    this.vai = this.largo
      ? { x: W * 0.74, y: this.H - 150 * this.e2 - 18 }
      : { x: W * 0.7, y: this.H - 150 * this.e2 - 6 };
    for (const b of corpos) {
      const i = doDia.findIndex((p) => p[0] === b.item.txt);
      b.collisionFilter.mask = 0;
      b.fica = i;
      if (i < 0) {
        const dx = b.position.x - cabeca.position.x,
          a = Math.atan2(b.position.y - cabeca.position.y - 260, dx),
          v = 20 + acaso() * 16;
        Body.setVelocity(b, { x: Math.cos(a) * v * 1.2, y: Math.sin(a) * v - 9 });
        Body.setAngularVelocity(b, (acaso() - 0.5) * 0.5);
      } else b.de = { x: b.position.x, y: b.position.y, a: b.angle % (Math.PI * 2) };
    }
  }
  pinta(b) {
    const { E, ct, cf, cabeca, tl, estado } = this,
      d = b.des,
      fica = estado === 'limpo' && b.fica >= 0,
      c = fica || b.forra || b.position.y > cabeca.position.y + 120 * this.e1 ? cf : ct;
    c.save();
    c.translate(b.position.x, b.position.y);
    c.rotate(b.angle);
    c.scale(b.z || 1, b.z || 1);
    if (d.obj) {
      const o = objetos[d.obj],
        i = this.imgs[d.obj];
      if (i.complete) c.drawImage(i, d.dx - 4 * d.s, d.dy - 4 * d.s, (o.v[0] + 8) * d.s, (o.v[1] + 8) * d.s);
    } else {
      c.fillStyle = d.cor[0];
      c.fill(d.p);
      c.lineWidth = 4.6 * E;
      c.strokeStyle = TINTA;
      c.stroke(d.p);
      c.fillStyle = d.cor[1];
      c.font = `900 ${d.f}px Winky`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(d.txt, d.dx, d.dy + d.f * 0.02);
      if (fica) {
        c.globalAlpha = suave(0.9 + b.fica * 0.12, 1.3 + b.fica * 0.12, tl);
        c.fillStyle = '#06363b';
        c.textAlign = 'left';
        c.font = `800 ${21 * E}px Figtree`;
        c.fillText(doDia[b.fica][1], d.w / 2 + 14 * E, d.dy);
      }
    }
    c.restore();
  }
  quadro(dt, p) {
    const { W, H, D, ct, cf, eng, cabeca, mico, acaso } = this,
      C = this.corpos;
    if (!this.dado && p > 0.52) {
      this.dado = true;
      this.limpa();
    } else if (this.dado && p < 0.4) this.comeca();
    if (this.estado !== 'cai' && this.estado !== 'limpo') return;
    this.t += dt;
    const t = this.t,
      dedo = this.dedo;
    if (this.estado === 'cai') {
      this.prox -= dt;
      const fila = this.fila;
      if (fila.length && this.prox < 0) {
        this.prox = this.largo ? 0.062 : 0.08;
        this.solta(fila.pop());
      } else if (!fila.length && !parado && (this.extra -= dt) < 0) {
        this.extra = 2.4 + acaso() * 2.2;
        const alto = C.filter((b) => b.position.y < cabeca.position.y + 60 && !b.sai).sort(
            (a, b) => a.position.y - b.position.y,
          ),
          b = alto[Math.floor(acaso() * Math.min(5, alto.length))];
        if (b) {
          b.sai = 1;
          b.collisionFilter.mask = 0;
          Body.setVelocity(b, { x: (acaso() - 0.5) * 6, y: -13 });
          this.solta(b.item, cabeca.position.x + (acaso() - 0.5) * 60);
        }
      }
      if (dedo)
        for (const b of C) {
          const dx = b.position.x - dedo.x,
            dy = b.position.y - dedo.y,
            d = Math.hypot(dx, dy),
            R = 105 * this.E;
          if (d < R && d > 1) {
            const f = (1 - d / R) * dedo.f * b.mass;
            Body.applyForce(b, b.position, { x: (dx / d) * f, y: (dy / d) * f - f * 0.4 });
          }
        }
      Body.applyForce(cabeca, cabeca.position, {
        x: Math.sin(t * 1.3) * 0.0009 * cabeca.mass,
        y: -Math.max(0, Math.sin(t * 2.1)) * 0.0016 * cabeca.mass,
      });
      for (const b of C) if (b.des.txt) b.torque -= Math.sin(b.angle) * b.inertia * 0.000011; // tentam ficar de pé, para dar para ler
    } else {
      this.tl += dt;
      for (const b of C)
        if (b.fica >= 0) {
          const a = parado ? 1 : suave(0.12 + b.fica * 0.1, 0.85 + b.fica * 0.1, this.tl),
            z = this.vaga(b.fica),
            w = (b.des.w * 1.12) / 2;
          Body.setVelocity(b, { x: 0, y: 0 });
          Body.setPosition(b, {
            x: mistura(b.de.x, z.x + w, a),
            y: mistura(b.de.y, z.y, a) - Math.sin(a * Math.PI) * 46,
          });
          Body.setAngle(b, mistura(b.de.a, [-0.035, 0.03, -0.02][b.fica] + Math.sin(t * 1.6 + b.fica) * 0.012, a));
          Body.setAngularVelocity(b, 0);
          b.z = mistura(1, 1.12, a);
        }
    }
    Engine.update(eng, dt * 1000);
    for (let i = C.length - 1; i >= 0; i--) {
      const b = C[i],
        y = b.position.y;
      if (
        b.sai
          ? y > H + 200 || y < -400
          : this.estado === 'limpo' && b.fica < 0 && (y < -300 || y > H + 300 || Math.abs(b.position.x - W / 2) > W)
      ) {
        Composite.remove(eng.world, b);
        C.splice(i, 1);
      }
    }
    ct.setTransform(D, 0, 0, D, 0, 0);
    cf.setTransform(D, 0, 0, D, 0, 0);
    ct.clearRect(0, 0, W, H);
    cf.clearRect(0, 0, W, H);
    for (const b of C) this.pinta(b);
    this.atua(dt, t);
    mico.quadro(dt);
  }
  atua(dt, t) {
    const { mico, cabeca, casa, largo, E, dedo } = this,
      p = mico.p,
      e1 = this.e1,
      x = cabeca.position.x,
      y = cabeca.position.y;
    if (this.estado === 'cai') {
      mico.escala = e1;
      p.x = x;
      p.y = y + 345 * e1;
      p.rot = (x - casa.x) * 0.35;
      p.cab = Math.sin(t * 2.4) * 3;
      const cheio = this.corpos.length > 14;
      p.maoE = [-210, -150 - Math.max(0, Math.sin(t * 2.1)) * 26];
      p.maoD = [215, -160 - Math.max(0, Math.sin(t * 2.1 + 1.2)) * 26];
      p.angE = -115;
      p.angD = -65;
      p.peE = [-62, 138];
      p.peD = [58, 134];
      mico.mao('E', 'aberta');
      mico.mao('D', 'aberta');
      mico.bracoAtras(true);
      if (Math.hypot(cabeca.velocity.x, cabeca.velocity.y) > 2.6) this.susto = 0.5;
      this.susto = (this.susto || 0) - dt;
      mico.cara(
        this.susto > 0 ? 'forca' : cheio ? 'nervoso' : 'aberto',
        this.susto > 0 ? 'dentes' : cheio ? 'onda' : 'oh',
      );
      if (dedo) mico.olharPara((dedo.x - x) / 160, (dedo.y - y) / 160);
      else mico.olharPara(Math.sin(t * 0.8) * 0.6, this.fila.length ? -1 : Math.sin(t * 0.5) * 0.3 - 0.2);
      return;
    }
    const tl = this.tl,
      k = parado ? 1 : suave(0.05, 0.75, tl),
      pulo = Math.sin(Math.min(1, Math.max(0, (tl - 0.75) / 0.55)) * Math.PI),
      g = tl > 1.3 ? Math.abs(Math.sin((tl - 1.3) * 5.2)) * Math.max(0, 1 - (tl - 1.3) / 2.2) : 0,
      alto = Math.max(pulo, g);
    mico.escala = mistura(e1, this.e2, k);
    mico.bracoAtras(tl < 3.4);
    p.x = mistura(x, this.vai.x, k);
    p.y = mistura(y + 345 * e1, this.vai.y, k) - pulo * (largo ? 90 : 34) * E - g * (largo ? 34 : 16) * E;
    p.rot *= 0.9;
    p.cab = Math.sin(t * 3) * 4;
    p.maoE = [mistura(-104, -150, alto), mistura(30, -190, Math.min(1, alto * 1.6))];
    p.maoD = [mistura(130, 150, alto), mistura(-70, -190, Math.min(1, alto * 1.6))];
    p.angE = p.angD = null;
    p.peE = [-62, 138 - alto * 34];
    p.peD = [58, 134 - alto * 14];
    mico.mao('E', 'aberta');
    mico.mao('D', 'aberta');
    if (tl > 3.4) {
      p.maoE = [-168 + Math.sin(t * 3) * 6, -128];
      p.angE = 212;
      mico.olharPara(-0.8, -0.6);
      mico.cara('aberto', 'riso');
    } else mico.cara('feliz', 'riso');
  }
}
