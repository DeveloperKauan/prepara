// O tutor: a pessoa pergunta, o Mico chama quem entende do assunto, e a fonte abre do lado no ponto de onde a resposta saiu.
// Edital, cartilha, prova e grade do curso são os documentos oficiais. A aula e o histórico são exemplos.
import { NOMES, foto } from './turma.js';
import { icone } from './icones.js';
import { PROVA } from './tri.js';
import { calmo, chega } from './movimento.js';
import { lembra } from './modelos.js';

const EDITAL = 'https://www.in.gov.br/web/dou/-/edital-n-64-de-21-de-maio-de-2026-707325396';
const CARTILHA =
  'https://download.inep.gov.br/publicacoes/institucionais/avaliacoes_e_exames_da_educacao_basica/a_redacao_no_enem_2025_cartilha_do_participante.pdf#page=36';
const GRADE = 'https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=17&codcur=17060&codhab=0&tipo=N';
const EXEMPLO = '<span class="exemplo">Exemplo</span>';
const abre = (url) => `<a href="${url}" target="_blank" rel="noopener">Abrir original${icone('sai')}</a>`;

const questao = `<p><b>QUESTÃO 153</b></p><p>Um instituto de pesquisa constatou que, nos últimos dez anos, o crescimento populacional de uma cidade foi de 135,25%.</p>
  <p>Qual é a <mark>representação decimal da taxa percentual</mark> desse crescimento populacional?</p>
  <ol class="ag-alternativas">${[
    ['A', '13 525,0', 'sua', 'você marcou'],
    ['B', '135,25'],
    ['C', '13,525'],
    ['D', '1,3525', 'certa', 'gabarito'],
    ['E', '0,13525'],
  ]
    .map(([l, v, classe, diz]) => `<li${classe ? ` class="${classe}"` : ''}><b>${l}</b><em>${v}</em>${diz ? `<span>${diz}</span>` : ''}</li>`)
    .join('')}</ol>`;

const GELO =
  '<svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#12327f" d="M0 0H320V150H0Z"/><path fill="#1d4bb3" d="M70 74H250V150H70Z"/><path fill="none" stroke="#6ea8ff" stroke-width="2.5" d="M70 34V150M250 34V150M70 74H128M196 74H250"/><g transform="rotate(-6 162 74)"><path fill="#dbe6f8" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" d="M132 60H194V108H132Z"/><path fill="none" stroke="#6ea8ff" stroke-width="2.5" stroke-linecap="round" d="M144 72L156 72M144 82H150M182 98H172"/></g><path fill="none" stroke="#00d9f0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M162 140V120M155 127L162 120 169 127"/></svg>';
const aula = `<div class="ag-video">${GELO}<i>${icone('toca')}</i></div>
  <div class="ag-tempo" aria-hidden="true"><b>04:12</b><span><i></i></span>11:40</div>
  <ul class="ag-falas"><li><b>04:05</b><span>Olha o que acontece quando a água congela</span></li><li><b>04:12</b><span><mark>As moléculas se organizam e sobra espaço entre elas</mark></span></li><li><b>04:19</b><span>Então a densidade cai, e é por isso que o gelo boia</span></li></ul>`;

const cartilha = `<p>Ao elaborar sua proposta, procure responder às perguntas a seguir.</p>
  <ol class="ag-perguntas"><li>O que é possível apresentar como solução para o problema?</li><li>Que ação deve ser tomada para que a solução seja alcançada?</li><li><mark>Quem deve executá-la?</mark></li><li><mark>Como viabilizar essa solução?</mark></li><li>Qual efeito ela pode alcançar?</li><li>Que outra informação pode ser acrescentada para detalhar a proposta?</li></ol>`;

const edital = `<p>14.7 A banca avaliadora poderá atribuir nota 0 (zero) à redação que:</p>
  <p>14.7.2 Não apresente texto escrito na Folha de Redação, que será considerada “Em Branco”;</p>
  <p><mark>14.7.3 Apresente até 7 (sete) linhas manuscritas, qualquer que seja o conteúdo, o que configurará “Texto insuficiente”</mark>, ou apresente até 10 (dez) linhas escritas no Sistema Braille, qualquer que seja o conteúdo, o que configurará “Texto insuficiente”;</p>`;

const VISTOS = [
  ['Genética', 19],
  ['Crase', 8],
  ['Revolução Francesa', 5],
  ['Porcentagem', 2],
];
const historico = `<table class="ag-historico"><thead><tr><th>Assunto</th><th>Sem ver</th><th>Chance de lembrar</th></tr></thead><tbody>${VISTOS.map(([nome, dias], i) => {
  const v = Math.round(lembra(dias) * 100);
  return `<tr><td>${i ? nome : `<mark>${nome}</mark>`}</td><td>${dias} dias</td><td><i style="--v:${v}"></i>${v}%</td></tr>`;
}).join('')}</tbody></table>`;

// As matérias do primeiro semestre, como estão na grade do JúpiterWeb.
const grade = `<p><b>Informática Biomédica</b><br>Faculdade de Medicina de Ribeirão Preto, 8 semestres</p>
  <ol class="ag-grade" aria-label="Primeiro semestre"><li><mark>Introdução à Computação I</mark></li><li><mark>Biologia Celular e Molecular</mark></li>${['Introdução à Informática Biomédica', 'Fundamentos de Matemática', 'Bioquímica Geral', 'Histologia', 'Anatomia Humana Sistêmica'].map((m) => `<li>${m}</li>`).join('')}</ol>`;

// quem responde, e depois quem completa: [quem, o que diz]
export const CONVERSAS = [
  {
    ...{ id: 'questao', nome: 'Questões', quem: 'cogui', pergunta: 'Marquei A na 153 do Enem 2024 e não vi o erro.' },
    ...{ resposta: 'Porcentagem vira decimal quando você divide por 100, e você multiplicou. 135,25 dividido por 100 dá 1,3525, a alternativa D.' },
    ...{ fonte: 'Enem 2024, caderno azul, página 20', origem: abre(`${PROVA}#page=20`), corpo: questao },
    depois: ['mico', 'Já deixei duas parecidas no seu plano de amanhã.'],
  },
  {
    ...{ id: 'vestibular', nome: 'Vestibulares', quem: 'quivo', pergunta: 'Fiz 7 linhas na redação do Enem. Zera?' },
    ...{ resposta: 'Pode zerar. O edital trata até 7 linhas escritas à mão como texto insuficiente, seja qual for o conteúdo. Escreva pelo menos 8.' },
    ...{ fonte: 'Edital do Enem 2026, item 14.7.3', origem: abre(EDITAL), corpo: edital },
    depois: ['cogui', 'Me manda as 7 que a gente acha a oitava.'],
  },
  {
    ...{ id: 'curso', nome: 'Curso', quem: 'nuno', pergunta: 'Gosto de biologia e de programação. Vou ter que escolher uma?' },
    ...{ resposta: 'Não precisa. Em Informática Biomédica, na USP de Ribeirão Preto, computação e biologia celular já estão no primeiro semestre.' },
    ...{ fonte: 'Grade do curso na USP, 1º semestre', origem: abre(GRADE), corpo: grade },
    depois: ['quivo', 'Quando a inscrição abrir, eu te aviso.'],
  },
  {
    ...{ id: 'redacao', nome: 'Redação', quem: 'cogui', pergunta: '“É importante mudar essa situação” serve de proposta de intervenção?' },
    ...{ resposta: 'Ainda não, porque falta dizer quem faz e como. Um caminho: as prefeituras podem abrir as bibliotecas das escolas no fim de semana, com monitores da própria comunidade.' },
    ...{ fonte: 'Cartilha da redação do Enem 2025, página 34', origem: abre(CARTILHA), corpo: cartilha },
    depois: ['mico', 'A reescrita ficou para quinta. São 15 minutos.'],
  },
  {
    ...{ id: 'rotina', nome: 'Rotina', quem: 'mico', pergunta: 'Perdi dois dias. Por onde eu volto?' },
    ...{ resposta: 'Por genética, que é o assunto que você está mais perto de esquecer. São 12 minutos. O resto dos dois dias já foi dividido entre sexta e sábado.' },
    ...{ fonte: 'Seu histórico de estudo', origem: EXEMPLO, corpo: historico },
    depois: ['nuno', 'Todo mundo perde uns dias. A sala está aberta, se quiser companhia.'],
  },
  {
    ...{ id: 'materia', nome: 'Matérias', quem: 'cogui', pergunta: 'Por que o gelo boia se ele também é água?' },
    ...{ resposta: 'Porque ele ocupa mais espaço. Quando a água congela, as moléculas se afastam, e a mesma massa passa a ter mais volume. O gelo fica menos denso que a água líquida e boia.' },
    ...{ fonte: 'Aula de densidade, minuto&nbsp;04:12', origem: EXEMPLO, corpo: aula },
    depois: ['mico', 'Guardei para revisar na sexta, antes de você esquecer.'],
  },
];
const fala = (quem, texto, classe = '') =>
  `<div class="ag-fala ${classe}">${foto(quem)}<div><b>${NOMES[quem]}</b><p>${texto}</p></div></div>`;
// O Mico é quem recebe a pergunta. Quando ela é de outro, ele chama.
const chamou = (quem) => (quem === 'mico' ? '' : `<p class="ag-chamou">Mico chamou o ${NOMES[quem]}</p>`);
const conversa = ({ quem, pergunta, resposta, fonte, origem, corpo, depois }) =>
  `<div class="ag-papo"><p class="ag-pergunta">${pergunta}</p>${chamou(quem)}${fala(quem, `${resposta}<span class="ag-cita">${icone('livro')}${fonte}</span>`, 'ag-resposta')}${fala(...depois, 'ag-depois')}</div>
  <div class="ag-fonte"><p class="ag-nome"><b>${fonte}</b>${origem}</p><div class="ag-corpo">${corpo}</div></div>`;

export const htmlAgentes = () => `<section class="secao agentes" id="ia"><div class="miolo">
  <header class="cabeca par"><h2>Tem uma dúvida? A&nbsp;gente sabe quem chamar.</h2><p class="lead">E a resposta mostra de onde saiu. A aula, a prova ou o edital abre do lado, no ponto exato, para você conferir.</p></header>
  <div class="ag-abas" role="tablist" aria-label="Assuntos">${CONVERSAS.map(({ id, nome, quem }, k) => `<button type="button" role="tab" id="aba-${id}" aria-controls="ag-painel" aria-selected="${!k}" tabindex="${k ? -1 : 0}">${foto(quem)}${nome}</button>`).join('')}</div>
  <div class="ag-painel" id="ag-painel" role="tabpanel" aria-labelledby="aba-${CONVERSAS[0].id}">${conversa(CONVERSAS[0])}</div></div></section>`;

export function ligaAgentes(main, sinal) {
  const secao = main.querySelector('.agentes'),
    painel = secao.querySelector('.ag-painel'),
    abas = [...secao.querySelectorAll('[role=tab]')];
  const abreAba = (i, foca) => {
    abas.forEach((a, k) => {
      a.setAttribute('aria-selected', k === i);
      a.tabIndex = k === i ? 0 : -1;
    });
    painel.innerHTML = conversa(CONVERSAS[i]);
    painel.setAttribute('aria-labelledby', abas[i].id);
    if (foca) abas[i].focus({ preventScroll: true });
    // no celular as abas passam da tela, e a escolhida vem para o meio
    const fila = abas[i].parentNode;
    fila.scrollTo({
      left: abas[i].offsetLeft - (fila.clientWidth - abas[i].offsetWidth) / 2,
      behavior: calmo() ? 'auto' : 'smooth',
    });
  };
  secao.addEventListener(
    'click',
    (e) => {
      const i = abas.indexOf(e.target.closest('[role=tab]'));
      if (i >= 0) abreAba(i);
    },
    { signal: sinal },
  );
  secao.addEventListener(
    'keydown',
    (e) => {
      const i = abas.indexOf(e.target),
        para = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
      if (i < 0 || para === undefined) return;
      e.preventDefault();
      abreAba((para + abas.length) % abas.length, true);
    },
    { signal: sinal },
  );
  chega(painel, sinal);
}
