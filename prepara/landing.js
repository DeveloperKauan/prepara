import { lista, lerContato, gravar } from './lista.js';

// Questão do Enem 2024 (número 137), copiada do banco em servidor/questoes.
export const exemplo = {
  id: 'e9dac3325ca778b0a7',
  legenda: 'Enem 2024 · Matemática · Questão 137',
  texto: 'Ao calcular a média de suas notas em 4 provas, um estudante dividiu, por engano, a soma das notas por 5. Com isso, a média obtida foi 1 unidade menor do que deveria ser, caso fosse calculada corretamente.',
  pergunta: 'O valor correto da média das notas desse estudante é',
  opcoes: ['4.', '5.', '6.', '19.', '21.'],
  certa: 'B',
  dicas: [
    ['Como começar', 'Chame de S a soma das quatro notas.'],
    ['Dica 1', 'A média correta vale S/4 e a obtida por engano vale S/5.'],
    ['Dica 2', 'Subtraia as médias usando denominador 20.'],
  ],
  resolucao: 'Como S/4 − S/5 = 1, temos (5S − 4S)/20 = 1. A soma das notas é 20. Dividindo por quatro provas, a média correta é 5.',
};

export const botaoLanding = (url, texto) => `<a class="lp-atalho" href="#${url}">${texto}</a>`;
const mico = (pose, classe = '', lazy = true) =>
  `<img class="${classe}" src="assets/mico-${pose}.svg" alt=""${lazy ? ' loading="lazy"' : ''}>`;
const ir = (alvo, texto, classe = 'lp-btn') => `<button type="button" class="${classe}" data-act="lp-ir-${alvo}">${texto}</button>`;

export const perguntas = {
  prova: ['Qual prova você vai fazer?', ['Enem', 'Fuvest', 'Unicamp', 'Provão Paulista']],
  tempo: ['Quanto tempo você tem por dia?', ['20 minutos', '1 hora', '2 horas', '3 horas ou mais']],
  trava: ['O que mais te trava?', ['Erro por distração', 'Branco na prova', 'Redação', 'Não sei por onde começar']],
};

// O que o dia de estudo mostra para cada dificuldade. É um exemplo do que o produto vai fazer.
const focos = {
  '': ['Diagnóstico curto', 'Poucas questões para descobrir por onde começar, ajustando a cada resposta'],
  'Erro por distração': ['Leitura do comando', 'Questões em que a pergunta muda no final, até você pegar o detalhe de primeira'],
  'Branco na prova': ['Revisão sem consulta', 'O assunto volta dias depois, sem aviso, até você lembrar sem ajuda'],
  'Redação': ['Um parágrafo por dia', 'Você escreve pouco, recebe a correção e reescreve no mesmo dia'],
  'Não sei por onde começar': ['Primeiro o que mais cai', 'A ordem sai da sua prova e do que o diagnóstico mostrar que falta'],
};
const minutos = { '': 60, '20 minutos': 20, '1 hora': 60, '2 horas': 120, '3 horas ou mais': 180 };

const analises = {
  sabe: ['Para Ana, isso parece distração', 'Ana acertou 7 das últimas 8 de porcentagem, inclusive mais difíceis. Em vez de rever a aula, vêm questões curtas em que a pergunta muda no final'],
  nao: ['Para Léo, falta um pedaço da matéria', 'Léo errou 5 das últimas 8, quase sempre ao passar do desconto para o preço final. Vem uma explicação curta e três questões fáceis desse ponto'],
};

export function diaDe({ tempo = '', trava = '' } = {}) {
  const total = minutos[tempo];
  const [titulo, texto] = focos[trava];
  const foco = Math.round(total * 0.5 / 5) * 5;
  const questoes = Math.round(total * 0.3 / 5) * 5;
  return [
    [foco, titulo, texto],
    [questoes, 'Questões no seu nível', 'Escolhidas pelo que você errou nos últimos dias'],
    [total - foco - questoes, 'Revisão dos seus erros', 'Só o que ainda não ficou, para não repetir o que você já sabe'],
  ];
}
const htmlDia = (r) => diaDe(r).map(([m, t, d]) => `<li style="--peso:${m / minutos[r.tempo || '']}"><b>${m} min</b><div><h3>${t}</h3><p>${d}</p></div></li>`).join('');

function formulario(id, rotulo) {
  return `<form class="lp-form" id="lp-form-${id}" novalidate>
  <label for="lp-contato-${id}">Seu e-mail ou WhatsApp</label>
  <input id="lp-contato-${id}" name="contato" autocomplete="email" placeholder="voce@email.com" maxlength="120" required aria-describedby="lp-aviso-${id}">
  <button class="lp-btn">${rotulo}</button>
  <input class="lp-mel" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="lp-aviso" id="lp-aviso-${id}" role="status">É de graça, e o contato só serve para falar do Prepara</p>
  </form>`;
}

const escolha = (chave) => {
  const [titulo, opcoes] = perguntas[chave];
  return `<fieldset data-chave="${chave}"><legend>${titulo}</legend><div>${opcoes.map((o) =>
    `<button type="button" data-act="lp-escolha-${chave}" aria-pressed="false">${o}</button>`).join('')}</div></fieldset>`;
};

function questao() {
  return `<article class="lp-prova" aria-labelledby="lp-legenda">
  ${mico('pensa', 'lp-espia')}
  <p class="lp-legenda" id="lp-legenda">${exemplo.legenda}</p>
  <div class="lp-enunciado"><p>${exemplo.texto}</p><p>${exemplo.pergunta}</p></div>
  <div class="lp-alts" role="group" aria-label="Alternativas">
  ${exemplo.opcoes.map((texto, i) => {
    const letra = 'ABCDE'[i];
    return `<button type="button" class="lp-alt" data-act="lp-alt-${letra}" aria-pressed="false"><b>${letra}</b><span>${texto}</span></button>`;
  }).join('')}
  </div>
  <p class="lp-fala" id="lp-fala" role="status">Marque uma alternativa ou peça a primeira dica</p>
  <ol class="lp-pistas" id="lp-pistas" aria-live="polite"></ol>
  <div class="lp-acoes">
    <button type="button" class="lp-dica" data-act="lp-dica">Pedir uma dica</button>
    <button type="button" class="lp-link" data-act="lp-resolucao">Ver a resolução</button>
  </div>
  <div id="lp-fim" hidden>${ir('lista', 'Quero o meu Prepara')}</div>
  </article>`;
}

const colegas = [['pensa', 'Redação', 4980], ['feliz', 'Matemática', 3125], ['aberto', 'Biologia', 1867], ['nervoso', 'Física', 742]];
export const relogio = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');

export function landing({ principal = '', secundario = '', antes = '', depois = '' }) {
  return `<div class="lp">
<section class="hero lp-topo" id="lista"><div class="wrap">
  <div class="lp-chamada">
    <h1>Descubra por que você erra e estude só o que falta</h1>
    <p class="lp-lide">O Prepara vai aprender com cada resposta sua, medir seu nível com TRI e montar o que você estuda hoje, no tempo que você tem. Entre na lista para ter o seu quando abrir</p>
    ${antes}
    ${formulario('topo', 'Quero o meu Prepara')}
    <p class="lp-passaram"><b>${lista.aprovados}</b> alunos que estudaram com a gente já passaram no vestibular</p>
    <p class="lp-atalhos">${principal}${secundario}</p>
    ${depois}
  </div>
  <div class="lp-lado">
    ${mico('aberto', 'lp-cara', false)}
    <div class="lp-ficha">
      <h2>Monte o seu aqui</h2>
      ${Object.keys(perguntas).map(escolha).join('')}
      ${ir('dia', 'Ver o meu dia de estudo', 'lp-btn lp-ver')}
    </div>
  </div>
</div></section>

<section class="lp-historia" id="historia"><div class="wrap">
  <h2>Como eu estudava, por Mico</h2>
  <ul>${[['celular', 'Videoaula no ônibus, todo santo dia'], ['prova', 'Na prova me dava branco'], ['corre', 'Errava por distração uma que eu sabia']]
    .map(([pose, t]) => `<li>${mico(pose)}<p>${t}</p></li>`).join('')}</ul>
  <p class="lp-virada">E o gabarito eu só conferia e guardava</p>
</div></section>

<section class="lp-erros" id="erros"><div class="wrap">
  <div>
    <h2>Faltava alguém olhar para os meus erros</h2>
    <p class="lp-lide">A mesma alternativa errada pode ser pressa para um aluno e matéria que faltou para outro, e é essa diferença que o Prepara vai olhar</p>
    <div class="lp-troca" role="group" aria-label="Comparar dois alunos">
      <button type="button" data-act="lp-ana-sabe" aria-pressed="true">Ana sabe a matéria</button>
      <button type="button" data-act="lp-ana-nao" aria-pressed="false">Léo ainda não sabe</button>
    </div>
  </div>
  <div class="lp-caso">
    <p>Uma livraria oferece 25% de desconto em uma coleção de R$ 80. Quanto o cliente paga?</p>
    <p class="lp-marcou">Os dois marcaram <b>R$ 20</b>, e a resposta é R$ 60</p>
    <div class="lp-bilhete" id="lp-bilhete" aria-live="polite">${mico('pensa')}<div><h3>${analises.sabe[0]}</h3><p>${analises.sabe[1]}</p></div></div>
    <p class="lp-miudo">Exemplo de como a análise vai funcionar</p>
  </div>
</div></section>

<section class="lp-dia" id="dia"><div class="wrap">
  <div class="lp-cabeca">
    <h2>Um dia seu no Prepara</h2>
    <p class="lp-lide">Mude suas escolhas e o dia muda junto. Quando a plataforma abrir, as suas respostas também vão mudar</p>
  </div>
  <ol id="lp-plano">${htmlDia({})}</ol>
  <p class="lp-miudo">Exemplo de como o plano vai funcionar</p>
</div></section>

<section class="lp-teste" id="experimentar"><div class="wrap">
  <div>
    <h2>Travou? Peça uma dica antes da resposta</h2>
    <p class="lp-lide">Esta parte já funciona. É uma questão de prova de verdade, com três níveis de dica</p>
  </div>
  ${questao()}
</div></section>

<section class="lp-sala" id="comunidade"><div class="wrap">
  <div class="lp-cabeca">
    <h2>Ninguém estuda para o vestibular sozinho aqui</h2>
    <p class="lp-lide">A ideia é ter salas de estudo com cronômetro e gente de verdade junto, no espírito do study twitter</p>
  </div>
  <ul class="lp-mesas">
    <li class="voce">${mico('feliz')}<span>Você, nesta página</span><time id="lp-tempo">00:00:00</time></li>
    ${colegas.map(([pose, materia, s]) => `<li>${mico(pose)}<span>${materia}</span><time data-base="${s}">${relogio(s)}</time></li>`).join('')}
  </ul>
  <p class="lp-miudo">Só o seu cronômetro é real. Os outros mostram como a sala vai ser</p>
</div></section>

<section class="lp-mais" id="vaiter"><div class="wrap">
  <h2>E o que mais vem junto</h2>
  <div class="lp-linhas">
    <article><div><h3>Seu nível, do jeito que o Enem mede</h3><p>Com Teoria de Resposta ao Item, acertar uma difícil pesa diferente de acertar uma fácil, e você sabe onde está antes do dia da prova</p></div>
      <div class="lp-regua" role="img" aria-label="Exemplo de evolução de nível de 434 para 612"><i style="--p:28%"><b>434</b>primeira semana</i><i style="--p:74%"><b>612</b>depois</i></div></article>
    <article><div><h3>Redação devolvida com o que consertar</h3><p>Palavra repetida, argumento pela metade e estrutura, apontados no seu próprio texto para você reescrever</p></div>
      <p class="lp-texto">A leitura é <mark>importante</mark> para a escola e também é <mark>importante</mark> para o futuro<span>Repetiu duas vezes. Diga o efeito: a leitura amplia o vocabulário</span></p></article>
    <article><div><h3>Um tutor que já sabe o que você errou</h3><p>Ele parte da questão e da alternativa que você marcou, então você não precisa explicar tudo de novo</p></div>
      <div class="lp-papo"><p>não entendi pq não é 20</p><p>20 é quanto a loja tirou. Se custava 80, quanto você entrega no caixa?</p></div></article>
  </div>
</div></section>

<section class="lp-compara"><div class="wrap">
  <h2>E o curso de videoaula que eu já pago?</h2>
  <p class="lp-lide">Aula boa ajuda, e o Prepara quer cuidar do que acontece depois dela</p>
  <table><thead><tr><td></td><th scope="col">Curso de videoaula, em geral</th><th scope="col">Prepara, quando abrir</th></tr></thead><tbody>
  ${[['Você errou uma questão', 'Mostra o gabarito e a resolução', 'Descobre se foi pressa ou matéria e muda o treino'],
    ['Você já sabe o assunto', 'Você decide se pula a aula', 'Tira da frente e traz de volta para revisar'],
    ['Você perdeu um dia', 'As aulas vão acumulando', 'Refaz a semana com o que pesa mais']]
    .map(([a, b, c]) => `<tr><th scope="row">${a}</th><td data-rotulo="Videoaula">${b}</td><td data-rotulo="Prepara">${c}</td></tr>`).join('')}
  </tbody></table>
  <div class="lp-centro">${ir('lista', 'Quero o meu Prepara')}</div>
</div></section>

<section class="lp-prova-social"><div class="wrap">
  <p class="lp-numero">${lista.aprovados}</p>
  <div><h2>alunos que estudaram com a gente já passaram no vestibular</h2>
  <p class="lp-lide">O Prepara nasce para levar esse acompanhamento para quem não está do nosso lado todo dia</p></div>
</div></section>

<section class="lp-duvidas" id="duvidas"><div class="wrap">
  <h2>Antes de entrar na lista</h2>
  <div>${[
    ['Já dá para usar?', 'A plataforma completa ainda está sendo construída. Hoje dá para resolver questões com dicas e resolução, sem cadastro'],
    ['Quando abre e quanto vai custar?', 'Ainda não temos data nem preço. Entrar na lista é de graça e não é compromisso de compra'],
    ['Já pago outro curso, preciso trocar?', 'Não precisa. Você pode usar o Prepara junto, para treinar e entender o que errou'],
    ['A inteligência artificial pode errar?', 'Pode. Por isso a explicação vai mostrar a questão de onde saiu, e você vai poder avisar quando algo não fizer sentido'],
    ['Vocês garantem que eu passo?', 'Não, e ninguém consegue garantir. Cada aluno que passou precisou de um caminho diferente'],
  ].map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>

<section class="lp-final"><div class="wrap">
  <div><h2>Eu passei, e continuo indo de ônibus</h2><p class="lp-lide">Conta qual é a sua prova e deixa seu contato, que eu aviso quando o Prepara abrir</p>
  ${formulario('fim', 'Quero o meu Prepara')}</div>
  ${mico('pula', 'lp-salto', false)}
</div></section>
<div class="lp-barra"><p id="lp-progresso">Seu Prepara está esperando</p>${ir('lista', 'Quero o meu Prepara')}</div>
</div>`;
}

// Estado da capa. Vive só nesta visita; só o formulário envia dados.
let pistas = 0, respostas = {}, cronometro;
const $ = (s) => document.querySelector(s);
export function reiniciarExemplo() {
  pistas = 0;
  respostas = {};
  if (typeof document === 'undefined' || cronometro) return;
  const inicio = Date.now();
  cronometro = setInterval(() => {
    const tempo = $('#lp-tempo');
    if (!tempo) return;
    const s = Math.floor((Date.now() - inicio) / 1000);
    tempo.textContent = relogio(s);
    document.querySelectorAll('.lp-mesas time[data-base]').forEach((t) => (t.textContent = relogio(Number(t.dataset.base) + s)));
  }, 1000);
}
const humor = (seletor, pose) => {
  $(seletor).src = `assets/mico-${pose}.svg`;
};
function mostrarPista(titulo, texto) {
  const li = document.createElement('li');
  const b = document.createElement('b');
  b.textContent = titulo;
  li.append(b, ' ', texto);
  $('#lp-pistas').append(li);
}
function encerrar(fala) {
  $('.lp-prova').classList.add('lp-resolvida');
  document.querySelectorAll('.lp-alt').forEach((alt) => {
    if (alt.dataset.act === 'lp-alt-' + exemplo.certa) alt.classList.add('lp-certa');
    alt.setAttribute('aria-disabled', 'true');
  });
  $('#lp-pistas').replaceChildren();
  mostrarPista('Resolução', exemplo.resolucao);
  $('#lp-fala').textContent = fala;
  $('#lp-fim').hidden = false;
  $('.lp-acoes').hidden = true;
  humor('.lp-espia', 'feliz');
}
export function acaoLanding(acao, arg, alvo) {
  if (acao === 'ir') {
    // Rolagem sem trocar o hash, para não redesenhar a página e apagar o que foi digitado.
    document.getElementById(arg).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    if (arg === 'lista') $('#lp-contato-topo')?.focus({ preventScroll: true });
    return;
  }
  if (acao === 'ana') {
    alvo.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
    $('#lp-bilhete h3').textContent = analises[arg][0];
    $('#lp-bilhete p').textContent = analises[arg][1];
    return;
  }
  if (acao === 'escolha') {
    respostas[arg] = alvo.textContent;
    alvo.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
    humor('.lp-cara', arg === 'trava' ? 'nervoso' : 'feliz');
    $('#lp-plano').innerHTML = htmlDia(respostas);
    if (arg === 'prova') document.querySelectorAll('.lp-form .lp-btn, .lp-barra .lp-btn').forEach((b) => (b.textContent = `Quero o meu Prepara para ${alvo.textContent.startsWith('F') || alvo.textContent.startsWith('U') ? 'a' : 'o'} ${alvo.textContent}`));
    const n = Object.keys(respostas).length;
    $('#lp-progresso').textContent = n === 3 ? 'Seu Prepara está montado' : `Seu Prepara: ${n} de 3 escolhas`;
    return;
  }
  if ($('.lp-resolvida')) return;
  if (acao === 'dica') {
    const [titulo, texto] = exemplo.dicas[pistas++];
    mostrarPista(titulo, texto);
    $('#lp-fala').textContent = 'Agora tente de novo';
    humor('.lp-espia', 'aberto');
    if (pistas === exemplo.dicas.length) $('.lp-dica').hidden = true;
  } else if (acao === 'resolucao') {
    encerrar(`A resposta é a alternativa ${exemplo.certa}`);
  } else if (acao === 'alt') {
    if (arg === exemplo.certa) return encerrar('Acertou, a média correta é 5');
    alvo.classList.add('lp-errada');
    alvo.setAttribute('aria-pressed', 'true');
    $('#lp-fala').textContent = pistas < exemplo.dicas.length
      ? `Ainda não é a ${arg}. Peça uma dica e tente outra`
      : `Ainda não é a ${arg}. Veja a resolução ou tente outra`;
    humor('.lp-espia', 'nervoso');
  }
}

export async function enviarLista(form) {
  const campo = form.elements.contato, aviso = form.querySelector('.lp-aviso'), botao = form.querySelector('.lp-btn');
  const contato = lerContato(campo.value);
  campo.setAttribute('aria-invalid', String(!contato));
  if (!contato) {
    aviso.textContent = 'Confira o contato: um e-mail completo ou um WhatsApp com DDD';
    campo.focus();
    return;
  }
  if (form.elements.site.value || botao.disabled) return;
  botao.disabled = true;
  aviso.textContent = 'Enviando…';
  const ok = await gravar({ contato, ...respostas, origem: 'landing' });
  botao.disabled = false;
  if (!ok) {
    aviso.textContent = lista.endereco
      ? 'Não deu para salvar agora. Seu contato continua no campo, tente de novo'
      : 'A lista ainda não está recebendo contatos, então nada foi salvo';
    return;
  }
  const pronto = document.createElement('p');
  pronto.className = 'lp-pronto';
  pronto.setAttribute('role', 'status');
  pronto.textContent = 'Seu lugar está guardado. A gente avisa quando o Prepara abrir';
  form.replaceChildren(pronto);
}
