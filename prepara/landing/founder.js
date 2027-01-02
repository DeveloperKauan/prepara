// A oferta de Founder: a primeira geração do Prepara, com a carteira numerada, os temas que a pessoa pode provar e a contagem
// de verdade até o lançamento. Sem cara de promoção.
import { carteira } from './carteira.js';
import { icone } from './icones.js';
import { htmlLista } from './formulario.js';
import { anima, calmo, molas } from './movimento.js';
import { LUGARES } from './lista.js';
import { restam } from './dados.js';

// Os três últimos se mexem.
const TEMAS = [
  ['ciano', 'Ciano'],
  ['azul', 'Azul'],
  ['prata', 'Prata'],
  ['ouro', 'Ouro'],
  ['mare', 'Maré'],
  ['aurora', 'Aurora'],
  ['brilho', 'Brilho'],
];
const GANHOS = [
  ['chave', 'Acesso antecipado', 'Entre antes da abertura ao público.'],
  ['preco', 'Desconto de fundador', 'Pague menos quando o Prepara abrir.'],
  ['selo', 'Selo 1ST', 'Na carteira, no perfil e no ranking.'],
  ['pincel', 'Sete temas', 'Três deles têm movimento. Experimente na carteira.'],
  ['conversa', 'Contato com a equipe', 'Converse com quem cria o Prepara.'],
  ['letra', 'Seu nome em movimento', 'Escolha entre seis animações para o ranking.'],
  ['sino', 'Novidades em primeira mão', 'Conheça os próximos recursos antes.'],
  ['app', 'Ícone exclusivo', 'Para usar no celular quando o app chegar.'],
];
const VEZES = [
  ['d', 'dias'],
  ['h', 'horas'],
  ['m', 'minutos'],
];

export const htmlFounder = () => `<section class="secao founder" id="founder"><div class="miolo">
  <div class="fo-grade"><div class="fo-texto"><span class="fo-turma">Turma Founder · 1ª geração</span><h2>Você chegou antes de todo mundo.</h2><p class="lead">Os ${LUGARES} primeiros inscritos vão receber uma carteira numerada, acesso antecipado e desconto no lançamento.</p>
    <div class="fo-inscreve">${htmlLista('Quero fazer parte')}</div>
    <p class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${VEZES.map(([v, nome]) => `<span><b data-v="${v}">0</b> ${nome}</span>`).join('')}<span class="fo-ate">até o lançamento, em 15 de janeiro</span></p></div>
  <div class="fo-lado"><div class="fo-carta">${carteira({ linha: '<b>Você</b>', pe: `<span>1ª geração · 2027</span><span><b>Nº 001</b> a <b>${LUGARES}</b></span>` })}</div>
    <fieldset class="fo-temas"><legend>Escolha a cor da sua carteira</legend>${TEMAS.map(([id, nome], i) => `<label title="${nome}"><input type="radio" name="fo-tema" value="${id}" aria-label="${nome}"${i ? '' : ' checked'}><i data-tema="${id}"></i></label>`).join('')}</fieldset></div></div>
  <ul class="fo-ganhos" aria-label="O que o Founder ganha">${GANHOS.map(([ic, nome, diz]) => `<li>${icone(ic)}<b>${nome}</b><span>${diz}</span></li>`).join('')}</ul></div></section>`;

export function ligaFounder(main, sinal) {
  const secao = main.querySelector('.founder');
  if (!secao) return;
  // A contagem é até a data do lançamento, de verdade, e a oferta some quando ela chega.
  const conta = () => {
    const r = restam();
    for (const b of secao.querySelectorAll('.fo-relogio b')) b.textContent = r[b.dataset.v];
  };
  conta();
  const relogio = setInterval(conta, 20000);
  sinal.addEventListener('abort', () => clearInterval(relogio));

  const lado = secao.querySelector('.fo-lado'),
    carta = secao.querySelector('.carteira'),
    convite = main.querySelector('.ab-carteira');
  // A escolha manual não muda sozinha enquanto a pessoa lê.
  const aplica = (tema) => {
    carta.dataset.tema = tema;
    if (convite) convite.dataset.tema = tema;
  };
  secao.addEventListener(
    'change',
    (e) => {
      if (e.target.name !== 'fo-tema') return;
      aplica(e.target.value);
      if (!calmo()) carta.querySelector('.ca-mico').animate([
        { translate: '0 0' }, { translate: '0 -8px', offset: .42 }, { translate: '0 0' },
      ], { duration: 380, easing: 'ease-out' });
    },
    { signal: sinal },
  );
  if (calmo()) return;

  // Com o mouse em cima, a carteira inclina para ele.
  const giro = molas([0, 0], [[120, 15]]);
  let para = null;
  const inclina = (dt) => {
    giro.passo(dt);
    const [x, y] = giro.v;
    carta.style.setProperty('--reflexo', `${50 + x * 45}% ${50 + y * 45}%`);
    carta.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
    if (!giro.alvo[0] && !giro.alvo[1] && Math.hypot(x, y, ...giro.ligeira) < 0.004) {
      para();
      para = null;
      carta.style.transform = '';
    }
  };
  const aponta = (x, y) => {
    giro.alvo[0] = x;
    giro.alvo[1] = y;
    para ||= anima(inclina);
  };
  carta.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = lado.querySelector('.fo-carta').getBoundingClientRect();
      aponta(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    },
    { passive: true, signal: sinal },
  );
  carta.addEventListener('pointerleave', () => aponta(0, 0), { signal: sinal });
  sinal.addEventListener('abort', () => para?.());
}
