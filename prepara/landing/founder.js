// A oferta de Founder: a primeira geração do Prepara, com a carteira numerada, os temas que a pessoa pode provar e a contagem
// de verdade até o lançamento. Sem cara de promoção.
import { carteira } from './carteira.js';
import { icone } from './icones.js';
import { htmlLista } from './formulario.js';
import { anima, aoVer, calmo, molas } from './movimento.js';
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
  ['chave', 'Acesso antecipado', 'Antes de abrir para todo mundo.'],
  ['preco', 'Desconto de fundador', 'Você paga menos no lançamento.'],
  ['conversa', 'Fala com quem cria', 'Direto com a equipe do Prepara.'],
  ['selo', 'Selo 1ST', 'Na carteira compartilhada, no perfil e no Ranking.'],
  ['pincel', '7 temas, 3 com movimento', 'No Ranking e na borda da foto.'],
  ['letra', '6 animações para o nome', 'Só Founder tem.'],
  ['sino', 'Novidades só de Founder', 'Ninguém mais recebe.'],
  ['app', 'Ícone exclusivo', 'Quando a função chegar nos apps.'],
];
const VEZES = [
  ['d', 'dias'],
  ['h', 'horas'],
  ['m', 'minutos'],
];

export const htmlFounder = () => `<section class="secao founder" id="founder"><div class="miolo">
  <div class="fo-grade"><div class="fo-texto"><h2>Você chegou antes de todo mundo.</h2><p class="lead">Estamos formando a primeira geração do Prepara. Os ${LUGARES} primeiros inscritos vão receber condições exclusivas de lançamento e uma carteira Founder numerada.</p>
    <div class="fo-inscreve">${htmlLista('Quero fazer parte')}</div>
    <p class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${VEZES.map(([v, nome]) => `<span><b data-v="${v}">0</b> ${nome}</span>`).join('')}<span class="fo-ate">até o lançamento, em 15 de janeiro</span></p></div>
  <div class="fo-lado"><div class="fo-carta">${carteira({ linha: '<b>Você</b><span>13h45</span>', pe: `<span>Primeira geração</span><span><b>Nº 001</b> a <b>${LUGARES}</b></span>` })}</div>
    <fieldset class="fo-temas"><legend>Prove os 7 temas</legend>${TEMAS.map(([id, nome], i) => `<label title="${nome}"><input type="radio" name="fo-tema" value="${id}" aria-label="${nome}"${i ? '' : ' checked'}><i data-tema="${id}"></i></label>`).join('')}</fieldset></div></div>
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
    temas = [...secao.querySelectorAll('.fo-temas input')];
  let escolheu = false,
    vez = 0;
  secao.addEventListener(
    'change',
    (e) => {
      if (e.target.name !== 'fo-tema') return;
      escolheu = true;
      carta.dataset.tema = e.target.value;
    },
    { signal: sinal },
  );
  if (calmo()) return;

  // Até a pessoa escolher um, a carteira passa pelos temas.
  let naTela = false;
  aoVer(lado, (ve) => (naTela = ve), sinal);
  const passa = setInterval(() => {
    if (escolheu || !naTela || document.hidden) return;
    vez = (vez + 1) % temas.length;
    temas[vez].checked = true;
    carta.dataset.tema = temas[vez].value;
  }, 3400);
  sinal.addEventListener('abort', () => clearInterval(passa));

  // Com o mouse em cima, a carteira inclina para ele.
  const giro = molas([0, 0], [[120, 15]]);
  let para = null;
  const inclina = (dt) => {
    giro.passo(dt);
    const [x, y] = giro.v;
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
      const r = lado.getBoundingClientRect();
      aponta(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    },
    { passive: true, signal: sinal },
  );
  carta.addEventListener('pointerleave', () => aponta(0, 0), { signal: sinal });
  sinal.addEventListener('abort', () => para?.());
}
