// O plano da semana, que muda conforme o que aconteceu na terça. Cada dia é uma linha, e a largura do bloco é o tempo dele.
// Os quatro jeitos de a terça acabar estão prontos aqui embaixo. Trocar de um para o outro move os mesmos blocos de lugar.
import { arte, icone } from './icones.js';
import { aoVer, calmo } from './movimento.js';

const BLOCOS = {
  porc: 'Porcentagem',
  gene: 'Genética',
  crase: 'Crase',
  geo: 'Geometria espacial',
  hist: 'Era Vargas',
  graf: 'Gráficos',
  eco: 'Ecologia',
  reda: 'Redação',
  simu: 'Simulado',
  func: 'Funções',
  juros: 'Juros',
  volta: 'Porcentagem',
};
const DIAS = ['ter', 'qua', 'qui', 'sex', 'sáb', 'dom', 'seg'],
  NOMES = ['Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo', 'Segunda'];
// Uma hora por dia, e o domingo é livre. [bloco, minutos]
const PLANO = [
  [['porc', 20], ['gene', 20], ['crase', 20]],
  [['geo', 40], ['hist', 20]],
  [['graf', 20], ['eco', 20]],
  [['reda', 60]],
  [['simu', 40]],
  [],
  [['func', 40]],
];
// dias diz só o que muda no plano. feito e errou são os blocos da terça que já passaram.
const TERCAS = [
  {
    ...{ nome: 'Fui bem', feito: ['porc', 'gene', 'crase'] },
    dias: { 1: [['juros', 20], ['geo', 40]], 4: [['simu', 40], ['hist', 20]] },
    diz: 'Porcentagem ficou firme e só volta daqui a 12 dias. Amanhã já dá para entrar em juros.',
  },
  {
    ...{ nome: 'Errei porcentagem', feito: ['gene', 'crase'], errou: ['porc'] },
    dias: { 1: [['volta', 20], ['geo', 40]], 4: [['simu', 40], ['hist', 20]] },
    diz: 'Você leu 25% como R$&nbsp;25. A quarta começa por aí, com 4 minutos de aula, e Era Vargas foi para sábado.',
  },
  {
    ...{ nome: 'Só tive 20 minutos', feito: ['gene'] },
    dias: { 0: [['gene', 20]], 1: [['porc', 20], ['geo', 40]], 2: [['graf', 20], ['eco', 20], ['crase', 20]], 4: [['simu', 40], ['hist', 20]] },
    diz: 'Coube genética, que era o mais urgente. Porcentagem foi para quarta, crase para quinta, e o domingo continua livre.',
  },
  {
    ...{ nome: 'Não estudei', feito: [] },
    dias: { 0: [], 1: [['gene', 20], ['geo', 40]], 2: [['graf', 20], ['eco', 20], ['porc', 20]], 4: [['simu', 40], ['crase', 20]], 6: [['hist', 20], ['func', 40]] },
    diz: 'Genética é o que você está mais perto de esquecer, então abre a quarta. Era Vargas pode esperar até segunda, e o domingo continua livre.',
  },
];
const PERDIDA = 3;
export const semana = (qual) => PLANO.map((dia, i) => TERCAS[qual].dias[i] || dia);
const ondeEra = Object.fromEntries(PLANO.flatMap((dia, i) => dia.map(([id]) => [id, i])));
// O bloco mudou se não estava no plano ou se foi parar em outro dia.
const jeito = (qual, id, dia) => {
  const { feito, errou = [] } = TERCAS[qual];
  if (!dia) return feito.includes(id) ? 'feito' : errou.includes(id) ? 'errou' : '';
  return ondeEra[id] === dia ? '' : 'mudou';
};
const bloco = (id, min, classe) =>
  `<li class="${classe}" data-bloco="${id}" style="--m:${min}"><b>${BLOCOS[id]}</b><span class="so-leitor">${min} minutos</span>${icone('certo')}${icone('errado')}</li>`;
const linha = (qual) => (dia, i) =>
  `<li class="pl-dia${i ? '' : ' hoje'}"><h3 aria-label="${NOMES[i]}">${DIAS[i]}</h3><ul>${dia.map(([id, min]) => bloco(id, min, jeito(qual, id, i))).join('')}</ul><p>${i === 5 ? 'Livre' : 'Sem estudo'}</p></li>`;

export const htmlPlano = () => `<section class="secao junta plano" id="plano"><div class="miolo pl-grade">
  <div class="pl-texto"><h2>O que você aprende hoje muda o que você estuda amanhã.</h2><p class="lead">Perdeu a terça? A quarta já está resolvida.</p>
    <fieldset class="escolha pl-terca"><legend>Como foi a sua terça?</legend>${TERCAS.map(({ nome }, i) => `<label><input type="radio" name="pl-terca" value="${i}"${i === PERDIDA ? ' checked' : ''}><span>${nome}</span></label>`).join('')}</fieldset></div>
  <ol class="pl-semana" aria-label="Exemplo de semana, uma hora por dia">${semana(PERDIDA).map(linha(PERDIDA)).join('')}<li class="pl-chave"><i></i>mudou por causa da terça</li></ol>
  <div class="pl-mico">${arte('06')}<p aria-live="polite"><b>Mico</b><span>${TERCAS[PERDIDA].diz}</span></p></div></div></section>`;

export function ligaPlano(main, sinal) {
  const secao = main.querySelector('.plano'),
    dias = [...secao.querySelectorAll('.pl-dia ul')],
    fala = secao.querySelector('.pl-mico span');
  const molde = document.createElement('ul');
  let agora = PERDIDA;
  const blocos = () => new Map([...secao.querySelectorAll('[data-bloco]')].map((b) => [b.dataset.bloco, b]));

  const poe = (qual, anda = !calmo()) => {
    if (qual === agora) return;
    agora = qual;
    const feitos = blocos(),
      antes = new Map([...feitos].map(([id, b]) => [id, b.getBoundingClientRect()]));
    semana(qual).forEach((dia, i) =>
      dias[i].replaceChildren(
        ...dia.map(([id, min]) => {
          let b = feitos.get(id);
          if (!b) {
            molde.innerHTML = bloco(id, min, '');
            b = molde.firstChild;
          }
          b.className = jeito(qual, id, i);
          b.style.setProperty('--m', min);
          return b;
        }),
      ),
    );
    fala.innerHTML = TERCAS[qual].diz;
    secao.querySelector('.pl-mico img').src = `../stitch/arte-${['08', '07', '13', '06'][qual]}.svg`;
    if (!anda) return;
    // Cada bloco sai de onde estava e anda até o lugar novo. Quem não estava na semana aparece no lugar.
    for (const [id, b] of blocos()) {
      const de = antes.get(id),
        para = b.getBoundingClientRect();
      if (!de) b.animate([{ opacity: 0, transform: 'scale(.9)' }, {}], { duration: 360, delay: 240, easing: 'ease-out', fill: 'backwards' });
      else if (de.left !== para.left || de.top !== para.top)
        b.animate(
          [{ transform: `translate(${de.left - para.left}px,${de.top - para.top}px)`, zIndex: 1 }, { transform: 'none', zIndex: 1 }],
          { duration: 620, easing: 'cubic-bezier(.4,0,.1,1)' },
        );
    }
    fala.animate([{ opacity: 0 }, {}], { duration: 300, delay: 260, easing: 'ease-out', fill: 'backwards' });
  };
  let escolheu = false;
  secao.addEventListener(
    'change',
    (e) => {
      escolheu = true;
      poe(Number(e.target.value));
    },
    { signal: sinal },
  );
  if (calmo()) return;
  // A semana começa como se a terça tivesse dado certo, e desarruma e se arruma de novo quando a pessoa chega.
  poe(0, false);
  secao.querySelector('[value="0"]').checked = true;
  aoVer(
    secao.querySelector('.pl-semana'),
    (ve, olho) => {
      if (!ve) return;
      olho.disconnect();
      const espera = setTimeout(() => {
        if (escolheu) return;
        secao.querySelector(`[value="${PERDIDA}"]`).checked = true;
        poe(PERDIDA);
      }, 900);
      sinal.addEventListener('abort', () => clearTimeout(espera));
    },
    sinal,
    '0px 0px -35%',
  );
}
