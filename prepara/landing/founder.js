// A oferta de Founder: a contagem de verdade até o lançamento, a carteira com o selo 1ST e os temas que a pessoa pode provar.
import { micoRosto } from './mico.js';
import { icone, marca } from './icones.js';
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
  ['chave', 'Acesso antecipado', 'Antes de abrir para todo mundo'],
  ['preco', 'Desconto de fundador', 'Você paga menos no lançamento'],
  ['conversa', 'Fala com quem cria', 'Direto com a equipe do Prepara'],
  ['selo', 'Selo 1ST', 'Na carteira compartilhada, no perfil e no Ranking'],
  ['pincel', '7 temas, 3 com movimento', 'No Ranking e na borda da foto'],
  ['letra', '6 animações para o nome', 'Só Founder tem'],
  ['sino', 'Novidades só de Founder', 'Ninguém mais recebe'],
  ['app', 'Ícone exclusivo', 'Quando a função chegar nos apps'],
];
// O fundo da carteira é a curva da nota ficando cada vez mais estreita, ou seja, mais certa.
const CURVAS = Array.from({ length: 22 }, (_, k) => {
  const u = k / 21,
    largura = 150 - 118 * u,
    meio = 170 + 128 * u,
    alto = 40 + 292 * u ** 1.4;
  return `M${Array.from({ length: 61 }, (_, i) => [i * 7, (470 - alto * Math.exp(-(((i * 7 - meio) / largura) ** 2) / 2)).toFixed(1)].join(' ')).join('L')}`;
}).join('');

export const htmlFounder = () => `<section class="secao founder" id="founder"><div class="miolo">
  <div class="fo-grade"><div class="fo-texto"><h2>Os ${LUGARES} primeiros entram como Founder</h2><p class="lead">Só até o lançamento, dia 15 de janeiro. Depois disso ninguém mais ganha o selo 1ST</p>
    <div class="fo-relogio" role="timer" aria-label="Tempo até o lançamento">${['dias', 'horas', 'min', 'seg'].map((n) => `<span><b>00</b>${n}</span>`).join('')}</div>
    ${htmlLista(`É grátis, sem cartão, e os ${LUGARES} lugares são por ordem de chegada`)}</div>
  <div class="fo-lado"><div class="fo-carta" data-tema="ciano"><svg class="fo-curvas" viewBox="0 0 420 470" preserveAspectRatio="none" aria-hidden="true"><path d="${CURVAS}"/></svg>
      <p class="fo-topo">${marca()}<span>Founder</span></p><p class="fo-selo">1ST</p>
      <p class="fo-linha"><i class="foto">${micoRosto({ olhos: 'feliz' })}</i><b>Você</b><span>13h45</span></p></div>
    <fieldset class="fo-temas"><legend>Prove os 7 temas</legend>${TEMAS.map(([id, nome], i) => `<label title="${nome}"><input type="radio" name="fo-tema" value="${id}" aria-label="${nome}"${i ? '' : ' checked'}><i data-tema="${id}"></i></label>`).join('')}</fieldset></div></div>
  <ul class="fo-ganhos" aria-label="O que o Founder ganha">${GANHOS.map(([ic, nome, diz]) => `<li>${icone(ic)}<b>${nome}</b><span>${diz}</span></li>`).join('')}</ul></div></section>`;

export function ligaFounder(main, sinal) {
  const secao = main.querySelector('.founder');
  if (!secao) return;
  // A contagem é até a data do lançamento, de verdade, e a oferta some quando ela chega.
  const numeros = [...secao.querySelectorAll('.fo-relogio b')];
  const conta = () => {
    const r = restam();
    [r.d, r.h, r.m, r.s].forEach((v, i) => (numeros[i].textContent = String(v).padStart(2, '0')));
  };
  conta();
  const relogio = setInterval(conta, 1000);
  sinal.addEventListener('abort', () => clearInterval(relogio));

  const lado = secao.querySelector('.fo-lado'),
    carta = secao.querySelector('.fo-carta'),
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
  }, 2600);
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
