// Montar meu plano: três toques, a semana sai pendurada no varal e só então a página pede o contato.
import { Mico, mola, passo } from './mico.js';
import { Varal } from './varal.js';
import { faixa, pedra, balao, parado, esc, larga } from './pecas.js';
import { passos, provas, semanaDe, conta, estado, guarda, aberto, origem } from './dados.js';
import { lista, lerContato, gravar, marcaPasso } from './lista.js';
const x =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg>';
export const htmlPlano =
  () => `<dialog class="plano" aria-label="Montar meu plano"><button type="button" class="pl-fecha" data-fecha aria-label="Fechar">${x}</button>
  <div class="pl-perguntas"><div class="pl-corda"><svg viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 8Q195 34 400 6" fill="none" stroke="#0a1617" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${passos.map((_, i) => `<button type="button" class="pl-pano" data-volta="${i}" disabled></button>`).join('')}</div>
  <h2 tabindex="-1"></h2><div class="pl-ops"></div><p class="balao pl-fala" aria-live="polite">${balao}<span></span></p></div>
  <div class="pl-pronto"><div class="pl-cima"><h2 tabindex="-1"></h2><p class="pl-conta"></p></div><svg class="pl-varal" aria-hidden="true"></svg><ul class="so-leitor pl-lista"></ul>
  <form class="pl-form" novalidate><svg class="corte" viewBox="0 0 390 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 21V9L46 3 82 13 138 2 190 12 236 4 288 13 334 2 390 10V21Z"/></svg><label for="pl-contato">Onde você quer receber?</label><input id="pl-contato" name="contato" inputmode="email" autocomplete="email" placeholder="WhatsApp ou e-mail" aria-describedby="pl-aviso">
  ${faixa('Guardar meu plano').replace('type="button"', 'type="submit"')}<p id="pl-aviso" role="status">Sem cartão e sem vendedor te ligando</p></form></div>
  <div class="pl-fim"><h2 tabindex="-1">Seu lugar tá guardado</h2><p>${aberto() ? 'O Prepara abre dia 15/01, e seu plano já vai estar lá te esperando' : 'Seu plano já vai estar te esperando quando você entrar'}</p><p class="pl-founder"></p>${faixa('Chamar a galera', 'data-chama')}<button type="button" class="liga" data-fecha>Voltar pra página</button><p class="pl-nota" role="status"></p></div>
  <svg class="pl-mico" aria-hidden="true"></svg></dialog>`;

// A placa 1ST que o Mico segura no fim. A letra do nome encolhe até caber.
const placa = (
  nome,
) => `<g class="pl-placa" stroke-linejoin="round"><ellipse cx="4" cy="6" rx="172" ry="112" fill="#f6fdfc" stroke="#0a1617" stroke-width="16"/><ellipse cx="4" cy="6" rx="150" ry="90" fill="#1f57b5"/>
  <text x="4" y="${nome ? 28 : 44}" text-anchor="middle" fill="#fff">1ST</text>${nome ? `<text class="pl-nome" x="4" y="70" text-anchor="middle" fill="#fff" style="font-size:${Math.min(38, Math.round(360 / nome.length))}px">${esc(nome)}</text>` : ''}</g>`;

export class Plano {
  constructor(el, aoMudar = () => {}) {
    this.el = el;
    const q = (this.q = (s) => el.querySelector(s));
    this.aoMudar = aoMudar;
    this.svg = q('.pl-mico');
    this.varal = new Varal(q('.pl-varal'));
    this.t = 0;
    this.k = 0;
    this.r = {};
    this.y = mola(0, 90, 13);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('fecha' in b.dataset) this.fecha();
      else if (b.dataset.volta) this.vai(Number(b.dataset.volta));
      else if (b.dataset.op) this.escolhe(b);
      else if ('chama' in b.dataset) this.chama();
    });
    el.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.fecha();
    });
    q('form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.envia();
    });
    el.addEventListener('pointermove', (e) => {
      this.dedo = [e.clientX, e.clientY];
    });
  }
  abre(de) {
    if (this.el.open) return;
    const r = de?.getBoundingClientRect();
    this.el.style.setProperty('--mx', `${r ? r.left + r.width / 2 : innerWidth / 2}px`);
    this.el.style.setProperty('--my', `${r ? r.top + r.height / 2 : innerHeight / 2}px`);
    this.volta = de;
    marcaPasso('abriu');
    this.el.showModal();
    document.documentElement.classList.add('lp-parada');
    this.mede();
    this.r = { prova: estado.prova, tempo: estado.tempo, trava: estado.trava };
    if (estado.contato) this.mostra('fim');
    else if (this.r.prova && this.r.tempo && this.r.trava) this.pronto();
    else this.vai(['prova', 'tempo', 'trava'].findIndex((c) => !this.r[c]));
    this.ant = 0;
    const laco = (a) => {
      if (!this.el.open) return;
      requestAnimationFrame(laco);
      const dt = Math.min(0.033, this.ant ? Math.max(0, a - this.ant) / 1000 : 0.016);
      this.ant = a;
      this.quadro(dt);
    };
    requestAnimationFrame(laco);
  }
  fecha() {
    if (this.saindo) return;
    this.saindo = true;
    this.el.classList.add('sai');
    setTimeout(
      () => {
        this.el.close();
        this.el.classList.remove('sai');
        this.saindo = false;
        document.documentElement.classList.remove('lp-parada');
        this.volta?.focus?.({ preventScroll: true });
        this.aoMudar();
      },
      parado ? 0 : 380,
    );
  }
  mede() {
    const W = (this.W = this.el.clientWidth),
      H = (this.H = this.el.clientHeight);
    this.largo = larga();
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.replaceChildren();
    this.mico = new Mico(this.svg, (this.e0 = this.largo ? 0.8 : Math.min(0.56, H / 1290)));
    this.y.v = 400;
  }
  mostra(parte) {
    this.parte = parte;
    this.el.dataset.parte = parte;
    this.mico.escala = this.e0;
    if (parte === 'fim') {
      const f = this.founder ?? estado.founder;
      this.placa = f !== false && aberto();
      this.q('.pl-founder').textContent = !aberto()
        ? ''
        : f
          ? 'Você entrou como Founder: chega antes, paga menos e leva o selo 1ST'
          : f === false
            ? 'Os 500 lugares de Founder já foram, e o seu plano continua guardado'
            : 'Os 500 primeiros viram Founder: chegam antes, pagam menos e levam o selo 1ST';
      // No celular o Mico comemora no espaço que sobra embaixo do texto, com folga para o pulo.
      if (!this.largo)
        this.mico.escala = Math.min(0.4, (this.H - this.q('.pl-nota').getBoundingClientRect().bottom - 14) / 820);
    }
    if (this.placa && parte === 'fim') this.mico.gFrente.innerHTML = placa(estado.nome);
    const h = this.q(`.pl-${parte} h2`);
    setTimeout(() => h.focus({ preventScroll: true }), 60);
  }
  vai(k) {
    this.k = k;
    const s = passos[k];
    this.mostra('perguntas');
    this.q('.pl-perguntas h2').textContent = s.h;
    this.falou = 0;
    this.q('.pl-fala').classList.remove('on');
    const ops = this.q('.pl-ops');
    ops.className = `pl-ops n${s.op.length}`;
    ops.innerHTML = s.op
      .map(([o], i) =>
        pedra(o, i + k, `data-op="${o}" style="--i:${i}"${this.r[s.id] === o ? ' aria-pressed="true"' : ''}`),
      )
      .join('');
    this.pendura();
  }
  pendura() {
    passos.forEach((s, i) => {
      const b = this.q(`[data-volta="${i}"]`),
        v = this.r[s.id];
      b.disabled = !v;
      b.classList.toggle('on', !!v);
      b.innerHTML = v
        ? `<svg viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path d="M3 3 97 3Q94 24 98 40 74 45 50 40T2 41Q6 22 3 3Z" fill="${['#ff9a76', '#ffd166', '#f6fdfc'][i]}" stroke="#0a1617" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span>${v}</span>`
        : '';
      b.setAttribute('aria-label', v ? `${v}, trocar` : '');
    });
  }
  escolhe(b) {
    if (this.falou) return;
    const s = passos[this.k],
      v = b.dataset.op;
    this.r[s.id] = v;
    guarda({ [s.id]: v });
    marcaPasso('respondeu', { [s.id]: v });
    this.falou = 1;
    for (const o of this.el.querySelectorAll('[data-op]')) {
      o.setAttribute('aria-pressed', o === b);
      o.classList.toggle('cai', o !== b);
    }
    this.q('.pl-fala span').textContent = s.op.find((o) => o[0] === v)[1];
    this.q('.pl-fala').classList.add('on');
    this.pulo = 0.5;
    this.pendura();
    const falta = ['prova', 'tempo', 'trava'].findIndex((c) => !this.r[c]);
    setTimeout(
      () => {
        if (!this.el.open || this.parte !== 'perguntas') return;
        falta < 0 ? this.pronto() : this.vai(falta);
      },
      parado ? 500 : 1150,
    );
  }
  pronto() {
    const { prova } = this.r,
      c = conta(this.r),
      sem = semanaDe(this.r);
    this.mostra('pronto');
    marcaPasso('viu a semana');
    const nome = estado.nome?.trim();
    this.q('.pl-pronto h2').textContent = nome ? `${nome}, sua semana tá pronta` : 'Sua semana tá pronta';
    this.q('.pl-conta').innerHTML =
      `Faltam <b>${c.semanas} semanas</b> ${provas[prova].pro} ${prova}. Nesse ritmo são <b>${c.horas} horas</b> só no que falta pra você`;
    this.q('.pl-lista').innerHTML =
      sem.map((s) => `<li>${s.dia}: ${esc(s.o)}, ${s.m} minutos</li>`).join('') + '<li>Domingo: folga</li>';
    this.varal.veste(sem, !parado);
    this.aoMudar();
  }
  async envia() {
    const campo = this.q('input'),
      aviso = this.q('#pl-aviso'),
      contato = lerContato(campo.value);
    aviso.className = '';
    if (!contato) {
      aviso.className = 'erro';
      aviso.textContent = campo.value.trim()
        ? 'Confere se faltou algum número ou o @ do e-mail'
        : 'Escreve seu WhatsApp com DDD ou seu e-mail';
      campo.setAttribute('aria-invalid', 'true');
      campo.focus();
      return;
    }
    campo.removeAttribute('aria-invalid');
    aviso.textContent = 'Guardando';
    const r = lista.previa
      ? { founder: true }
      : await gravar({ contato, ...this.r, nome: estado.nome || '', origem, quando: new Date().toISOString() });
    if (!r) {
      aviso.className = 'erro';
      aviso.textContent = lista.endereco
        ? 'Não consegui guardar agora. Tenta de novo em um minuto'
        : 'A lista ainda não está ligada, então seu contato não foi guardado';
      return;
    }
    this.founder = r.founder;
    if (!lista.previa) guarda({ contato: true, founder: r.founder });
    marcaPasso('guardou');
    this.q('.pl-nota').textContent = lista.previa ? 'Prévia: nenhum contato foi guardado' : '';
    this.mostra('fim');
  }
  async chama() {
    marcaPasso('chamou');
    const d = {
        title: 'Prepara',
        text: 'Montei meu plano de estudo em um minuto. Monta o seu também',
        url: `${location.origin}${location.pathname}?de=convite`,
      },
      n = this.q('.pl-nota');
    try {
      if (navigator.share) await navigator.share(d);
      else {
        await navigator.clipboard.writeText(`${d.text}: ${d.url}`);
        n.textContent = 'Link copiado, é só colar na conversa';
      }
    } catch (e) {
      if (e.name !== 'AbortError') n.textContent = 'Não deu pra copiar daqui. Copia o endereço da página';
    }
  }
  quadro(dt) {
    this.t += dt;
    const { mico, t, W, H, largo } = this,
      m = mico.p,
      e = mico.escala;
    if (this.parte === 'pronto') this.varal.quadro(dt);
    this.pulo = Math.max(0, (this.pulo || 0) - dt);
    const some = this.parte === 'pronto',
      fim = this.parte === 'fim';
    this.y.alvo = some ? 460 * e + 260 : 0;
    passo(this.y, dt);
    const s = Math.sin((this.pulo / 0.5) * Math.PI) * 46 * e,
      g = fim ? Math.abs(Math.sin(t * 5)) * 50 * e : 0;
    m.x = largo ? W * 0.78 : fim ? W * 0.5 : W * 0.6;
    m.y = H + (fim ? -176 : largo ? -40 : 74) * e + this.y.v - s - g;
    m.cab = Math.sin(t * 1.8) * 4 + (this.falou ? -5 : 0);
    if (fim) {
      const pl = this.placa;
      m.maoE = pl ? [-158, 14] : [-140, -180];
      m.maoD = pl ? [160, -96 + Math.sin(t * 9) * 20] : [146, -180];
      m.angE = pl ? 60 : null;
      m.angD = null;
      m.cotE = 1;
      mico.bracoAtras(!pl);
      mico.mao('E', pl ? 'agarra' : 'aberta');
      mico.mao('D', 'aberta');
      mico.cara('feliz', 'riso');
      mico.olharPara(0, -0.4);
    } else {
      mico.bracoAtras(false);
      const ok = this.falou;
      m.maoE = ok ? [-104, -60 + Math.sin(t * 14) * 5] : [-70, -34 + Math.max(0, Math.sin(t * 3)) * 6];
      m.maoD = ok ? [130, -90] : [74, -40 + Math.max(0, Math.sin(t * 3 + 1.4)) * 6];
      m.angE = ok ? null : -70;
      m.angD = ok ? null : -110;
      mico.mao('E', ok ? 'aberta' : 'punho');
      mico.mao('D', ok ? 'aberta' : 'punho');
      mico.cara(ok ? 'feliz' : this.k === 2 ? 'nervoso' : 'aberto', ok ? 'riso' : this.k === 2 ? 'onda' : 'sorriso');
      const d = this.dedo;
      if (d) mico.olharPara((d[0] - m.x) / 160, (d[1] - m.y + 220 * e) / 200);
      else mico.olharPara(Math.sin(t * 0.9) * 0.5, -0.7);
    }
    mico.quadro(dt);
  }
}
