import { lista, lerContato, gravar } from './lista.js';

// Questão de exemplo "porcentagem-1" de demo.js. Cada alternativa errada tem um diagnóstico próprio.
export const exemplo = {
  id: 'porcentagem-1',
  texto: 'Uma livraria oferece 25% de desconto em uma coleção de R$ 80. Quanto o cliente paga, em reais?',
  opcoes: ['20', '55', '60', '100'],
  certa: '60',
  erros: {
    20: ['Você parou um passo antes', 'R$ 20 é o que a loja tirou. A conta estava certa, e a pergunta era quanto sai do seu bolso'],
    55: ['Você tratou porcentagem como dinheiro', 'Tirou R$ 25 de R$ 80, mas 25% é um quarto do preço, e um quarto de 80 é 20'],
    100: ['Você andou para o lado contrário', 'Somou R$ 20 ao preço. Desconto sempre diminui o que você paga'],
  },
  certaTexto: 'Um quarto de 80 é 20, e 80 menos 20 dá 60. O próximo passo é ver se você acerta quando a pergunta muda',
  dica: 'A pergunta pede o desconto ou o valor que sobra depois dele?',
};

// Leitura inicial: o tempo de resposta ajuda a separar pressa de dúvida. É só um primeiro indício.
export function diagnosticar(opcao, segundos, usouDica) {
  const certa = opcao === exemplo.certa;
  const [titulo, texto] = certa ? ['Essa você domina', exemplo.certaTexto] : exemplo.erros[opcao];
  const s = `${segundos} ${segundos === 1 ? 'segundo' : 'segundos'}`;
  const ritmo = certa
    ? usouDica ? `Acertou em ${s} com a dica. No dia da prova ela não vai estar lá` : `Acertou em ${s} sem ajuda`
    : segundos < 12
      ? `Respondeu em ${s}. Erro rápido assim costuma ser leitura com pressa`
      : `Respondeu em ${s}. Quem pensa e ainda erra costuma precisar rever a ideia`;
  return { certa, titulo, texto, ritmo };
}

export const perguntas = {
  prova: ['Qual é a sua prova?', ['Enem', 'Fuvest', 'Unicamp', 'Provão Paulista']],
  tempo: ['Quanto tempo você tem por dia, de verdade?', ['20 minutos', '1 hora', '2 horas', '3 horas ou mais']],
};
const minutos = { '20 minutos': 20, '1 hora': 60, '2 horas': 120, '3 horas ou mais': 180 };

// Semana de exemplo. O erro da questão abre a segunda-feira.
export function semanaDe({ tempo = '1 hora', prova = 'Enem' } = {}, errou = true) {
  const m = minutos[tempo];
  const redacao = prova === 'Provão Paulista' ? 'Redação do Provão' : `Redação no formato ${prova === 'Enem' ? 'do Enem' : 'da ' + prova}`;
  return [
    ['Seg', errou ? 'Porcentagem, do jeito que você errou' : 'Porcentagem com a pergunta trocada'],
    ['Ter', 'Diagnóstico de Matemática'],
    ['Qua', redacao],
    ['Qui', 'Diagnóstico de Linguagens'],
    ['Sex', 'Refazer o que errou na semana'],
    ['Sáb', `Questões ${prova === 'Enem' || prova === 'Provão Paulista' ? 'no ritmo do ' : 'no ritmo da '}${prova}`],
    ['Dom', 'Folga, porque descanso entra no plano'],
  ].map(([dia, tarefa]) => [dia, tarefa, dia === 'Dom' ? 0 : m]);
}
const htmlSemana = (r, errou) => semanaDe(r, errou).map(([d, t, m], i) =>
  `<li class="${i === 0 ? 'hoje' : ''}"><b>${d}</b><span>${t}</span><small>${m ? m + ' min' : 'livre'}</small></li>`).join('');

// O Enem costuma cair no começo de novembro. A data de cada ano é a do edital.
export function semanasAteNovembro(hoje = new Date()) {
  let alvo = new Date(hoje.getFullYear(), 10, 1);
  if (alvo <= hoje) alvo = new Date(hoje.getFullYear() + 1, 10, 1);
  return Math.floor((alvo - hoje) / 604800000);
}

export const botaoLanding = (url, texto) => `<a class="lp-atalho" href="#${url}">${texto}</a>`;
const mico = (pose, classe = '', lazy = true) =>
  `<img class="${classe}" src="assets/mico-${pose}.svg" alt=""${lazy ? ' loading="lazy"' : ''}>`;
const ir = (alvo, texto, classe = 'lp-btn') => `<button type="button" class="${classe}" data-act="lp-ir-${alvo}">${texto}</button>`;
const CTA = 'Montar meu plano';

const escolha = (chave) => {
  const [titulo, opcoes] = perguntas[chave];
  return `<fieldset><legend>${titulo}</legend><div>${opcoes.map((o) =>
    `<button type="button" data-act="lp-escolha-${chave}" aria-pressed="false">${o}</button>`).join('')}</div></fieldset>`;
};

const abas = [
  ['questoes', 'Questões', 'Já funciona', 'Dica antes da resposta', 'Provas anteriores com três níveis de dica e resolução comentada, para você terminar a conta com a sua cabeça', 'feliz'],
  ['plano', 'Plano', 'Em construção', 'Você abre e já sabe o que fazer', 'O plano vai nascer do seu diagnóstico e se refazer quando você perder um dia', 'aberto'],
  ['redacao', 'Redação', 'Em construção', 'Correção que mostra o que consertar', 'Palavra repetida, argumento pela metade e estrutura, apontados no seu texto. Hoje já dá para escrever com um roteiro de revisão', 'pensa'],
  ['tutor', 'Tutor', 'Em construção', 'Sua dúvida sem começar do zero', 'O tutor vai saber qual questão você errou e o que marcou antes de você perguntar', 'aberto'],
  ['evolucao', 'Evolução', 'Em construção', 'Seu nível medido com TRI', 'A mesma teoria usada na nota do Enem, para você saber onde está antes do dia da prova', 'feliz'],
];

// Founder: as primeiras 500 pessoas, e só até o lançamento. A oferta some da página quando a data chega.
// O limite de 500 precisa ser contado por quem recebe os contatos; a página não mostra vagas restantes.
export const LANCAMENTO = new Date('2027-01-15T00:00:00-03:00');
export const founderAberto = (hoje = new Date()) => hoje < LANCAMENTO;
export function contagem(hoje = new Date()) {
  const s = Math.max(0, Math.floor((LANCAMENTO - hoje) / 1000));
  const d = Math.floor(s / 86400);
  return `${d} ${d === 1 ? 'dia' : 'dias'} e ${relogio(s % 86400)}`;
}

// O que o Founder ganha quando o Prepara abrir. As prévias são ilustrativas.
const temas = ['Ciano', 'Mata', 'Noite', 'Listras', 'Onda', 'Pulso', 'Brilho'];
const animados = ['Onda', 'Pulso', 'Brilho'];
const emojis = ['🔥', '🚀', '🧠', '⚡', '🎯', '🐒'];
const founder = (hoje) => `<section class="lp-founder" id="founder"><div class="wrap">
  <h2>500 lugares de Founder, e nenhum depois do lançamento</h2>
  <p class="lp-lide">As primeiras 500 pessoas da lista ficam com o que os outros não vão ter. Monte agora a sua linha no Ranking</p>
  <p class="lp-relogio">Fecha em <time class="lp-contagem">${contagem(hoje)}</time></p>
  <ul class="lp-ganha">
    <li><b>Acesso antecipado</b><span>Você começa a usar antes de todo mundo</span></li>
    <li><b>Desconto de fundador</b><span>Um preço que é só de quem acreditou no começo</span></li>
    <li><b>Selo 1ST</b><span>No seu perfil, no Ranking e na carteira que você compartilha</span></li>
  </ul>
  <div class="lp-ficha">
    <div class="lp-linha" id="lp-linha" data-tema="Ciano">
      <b>#1</b><img src="assets/mico-feliz.svg" alt="" loading="lazy"><span>Você <i id="lp-emoji">🔥</i></span><em>1ST</em>
    </div>
    <fieldset><legend>7 temas para a linha e a borda da foto, 3 deles animados</legend><div>${temas.map((t, i) =>
      `<button type="button" data-act="lp-tema-${t}" aria-pressed="${i === 0}">${t}${animados.includes(t) ? '<small>animado</small>' : ''}</button>`).join('')}</div></fieldset>
    <fieldset><legend>6 emojis animados ao lado do seu nome</legend><div class="lp-emojis">${emojis.map((e, i) =>
      `<button type="button" data-act="lp-emoji-${e}" aria-pressed="${i === 0}"><span>${e}</span></button>`).join('')}</div></fieldset>
    <p class="lp-miudo">Prévia ilustrativa de como vai ficar</p>
  </div>
  <div class="lp-mais">
    <p>E também contato direto com a equipe que está criando o Prepara, novidades que só Founders recebem e um ícone exclusivo quando os apps tiverem essa função</p>
    <p class="lp-urgencia">A partir de 15/01, dia do lançamento, não dá mais para virar Founder</p>
    ${ir('plano', CTA)}
  </div>
</div></section>`;

export function landing({ principal = '', secundario = '', antes = '', depois = '', hoje = new Date() }) {
  const aberto = founderAberto(hoje);
  const semanas = semanasAteNovembro();
  return `<div class="lp">
<section class="hero lp-topo" id="experimentar"><div class="wrap">
  <div class="lp-chamada">
    <h1>Errou de novo por bobeira? Aqui você descobre por quê</h1>
    <p class="lp-lide">Responda a questão. Em segundos o Mico diz o que aconteceu na sua cabeça e monta a sua primeira semana de estudo</p>
    ${antes}
    <p class="lp-prova-social"><b>200 aprovados</b> já fazem parte da nossa comunidade</p>
    ${aberto ? `<p class="lp-oferta">Founder só para as primeiras 500 pessoas, até o lançamento em 15/01. Fecha em <time class="lp-contagem">${contagem(hoje)}</time></p>` : ''}
    <p class="lp-miudo">Grátis, sem cadastro para começar</p>
    <p class="lp-atalhos">${principal}${secundario}</p>
    ${depois}
  </div>
  <article class="lp-prova" aria-labelledby="lp-legenda">
    ${mico('pensa', 'lp-espia', false)}
    <p class="lp-legenda" id="lp-legenda">Sua vez, sem caneta e sem pressa</p>
    <p class="lp-enunciado">${exemplo.texto}</p>
    <div class="lp-alts" role="group" aria-label="Alternativas">
    ${exemplo.opcoes.map((o, i) => `<button type="button" class="lp-alt" data-act="lp-alt-${o}" aria-pressed="false"><b>${'ABCD'[i]}</b><span>R$ ${o}</span></button>`).join('')}
    </div>
    <p class="lp-pista" id="lp-pista" role="status" hidden></p>
    <button type="button" class="lp-link" data-act="lp-dica">Me dá uma dica</button>
    <div class="lp-laudo" id="lp-laudo" role="status" hidden>
      <h2></h2><p></p><p class="lp-ritmo"></p>
      ${ir('plano', CTA)}
    </div>
  </article>
</div></section>

<section class="lp-plano" id="plano"><div class="wrap">
  <div>
    <h2>Pare de gastar a noite decidindo o que estudar</h2>
    <p class="lp-lide">Duas respostas e a sua semana aparece, começando pelo que você acabou de mostrar na questão</p>
    ${Object.keys(perguntas).map(escolha).join('')}
  </div>
  <div class="lp-ficha">
    <h3 id="lp-titulo-semana">Sua primeira semana</h3>
    <ol id="lp-semana">${htmlSemana()}</ol>
    <p class="lp-miudo">Exemplo de como o plano vai funcionar. Depois do diagnóstico completo ele muda com as suas respostas</p>
    <form class="lp-form" id="lp-form-topo" novalidate>
      <label for="lp-contato-topo">Não perca este plano. Deixe seu e-mail ou WhatsApp</label>
      <input id="lp-contato-topo" name="contato" autocomplete="email" placeholder="voce@email.com" maxlength="120" required aria-describedby="lp-aviso-topo">
      <button class="lp-btn">${CTA}</button>
      <input class="lp-mel" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="lp-aviso" id="lp-aviso-topo" role="status">Você entra na lista de espera com este plano. É de graça${aberto ? ', e entre os 500 primeiros você é Founder' : ''}. O contato só serve para falar do Prepara</p>
    </form>
  </div>
</div></section>

${aberto ? founder(hoje) : ''}

<section class="lp-dor"><div class="wrap">
  <h2>Você conhece essa noite</h2>
  <ul>${[['corre', 'Era uma que você sabia', 'Leu rápido, marcou e só percebeu no gabarito'], ['prova', 'Deu branco na hora', 'Você viu a aula, entendeu, e na prova não veio'], ['celular', 'Três abas abertas e nada feito', 'Videoaula, lista, resumo, e a dúvida de por onde começar']]
    .map(([pose, t, d]) => `<li>${mico(pose)}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
  <p class="lp-virada">${semanas > 1 ? `Faltam cerca de ${semanas} semanas até novembro, quando o Enem costuma cair. Cada uma gasta revisando o que você já sabe não volta` : 'A prova está chegando, e cada hora gasta no que você já sabe não volta'}</p>
</div></section>

<section class="lp-como" id="como"><div class="wrap">
  <h2>Do primeiro erro ao dia da prova</h2>
  <ol>${[['Você responde', 'Um diagnóstico curto mostra o que você domina, o que só parece dominar e o que ainda não viu'], ['O plano aparece', 'Cada dia tem poucas tarefas, na ordem do que mais pesa para a sua prova'], ['Você treina', 'Questões no seu nível, com dica antes da resposta e o erro explicado'], ['Tudo se ajusta', 'Acertou, o assunto sai da frente. Errou, ele volta de outro jeito dias depois']]
    .map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
</div></section>

<section class="lp-dentro" id="dentro"><div class="wrap">
  <h2>Um lugar só, do primeiro diagnóstico à redação</h2>
  <div class="lp-abas" role="tablist" aria-label="Partes do Prepara">${abas.map(([id, nome], i) => `<button type="button" role="tab" id="lp-t-${id}" aria-controls="lp-p-${id}" aria-selected="${i === 0}" data-act="lp-aba-${id}">${nome}</button>`).join('')}</div>
  ${abas.map(([id, , estado, titulo, texto, pose], i) => `<div class="lp-painel" role="tabpanel" id="lp-p-${id}" aria-labelledby="lp-t-${id}"${i ? ' hidden' : ''}>${mico(pose)}<div><p class="lp-estado${i ? '' : ' pronto'}">${estado}</p><h3>${titulo}</h3><p>${texto}</p></div></div>`).join('')}
</div></section>

<section class="lp-sala" id="comunidade"><div class="wrap">
  <h2>Estudar sozinho cansa, então não estude</h2>
  <p class="lp-lide">Salas com cronômetro, gente do mesmo vestibular e aquele empurrão de ver o outro estudando, como no study twitter</p>
  <ul class="lp-mesas">
    <li class="voce">${mico('feliz')}<span>Você, nesta página</span><time id="lp-tempo">00:00:00</time></li>
    ${[['pensa', 'Redação', 4980], ['feliz', 'Matemática', 3125], ['aberto', 'Biologia', 1867], ['nervoso', 'Física', 742]].map(([pose, materia, s]) => `<li>${mico(pose)}<span>${materia}</span><time data-base="${s}">${relogio(s)}</time></li>`).join('')}
  </ul>
  <p class="lp-miudo">Só o seu cronômetro é real. Os outros mostram como a sala vai ser</p>
</div></section>

<section class="lp-compara"><div class="wrap">
  <h2>Quem olha para o seu erro hoje?</h2>
  <table><thead><tr><td></td><th scope="col">Sozinho</th><th scope="col">Cursinho tradicional</th><th scope="col">Prepara, quando abrir</th></tr></thead><tbody>
  ${[['O que estudar hoje', 'Você decide, toda noite', 'O cronograma da turma', 'O seu plano, pronto'],
    ['Quando você erra', 'Confere o gabarito', 'Depende de sobrar tempo para perguntar', 'Explicação do seu erro na hora'],
    ['Quando perde um dia', 'O atraso acumula', 'A turma segue', 'A semana se refaz'],
    ['Quem estuda com você', 'Ninguém', 'Colegas, no horário da aula', 'A sala, na hora que você sentar']]
    .map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td data-rotulo="Sozinho">${b}</td><td data-rotulo="Cursinho">${c}</td><td data-rotulo="Prepara">${d}</td></tr>`).join('')}
  </tbody></table>
</div></section>

<section class="lp-duvidas" id="duvidas"><div class="wrap">
  <h2>Antes que você feche a aba</h2>
  <div>${[
    ['Minha base é fraca, vou acompanhar?', 'O plano vai partir do que o diagnóstico mostrar, sem supor que você já viu a matéria'],
    ['Quase não tenho tempo, adianta?', 'O plano parte do tempo que você disser, a partir de 20 minutos por dia'],
    ['Quanto custa?', `O preço ainda não foi definido${aberto ? ', e Founder vai ter desconto' : ''}. Entrar na lista é de graça e não é compromisso de compra`],
    ['Já dá para usar?', 'Dá para resolver questões com dicas e resolução agora, sem cadastro. O lançamento está marcado para 15/01. Plano, correção de redação, tutor e salas ainda estão em construção'],
    ['A redação é corrigida?', 'Ainda não. Hoje existe um roteiro para você revisar o próprio texto, e a correção está em construção'],
    ['Vocês garantem que eu passo?', 'Não, e desconfie de quem garante. O que dá para prometer é mostrar onde você está errando'],
  ].map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>
</div></section>

<section class="lp-final"><div class="wrap">
  <div><h2>Na próxima, você não marca a errada por bobeira</h2>
  <p class="lp-lide">Comece pela sua semana${aberto ? ' e pegue um dos 500 lugares de Founder antes de 15/01' : ' e guarde o seu lugar na lista'}</p>
  ${ir('plano', CTA)}</div>
  ${mico('pula', 'lp-salto', false)}
</div></section>
<div class="lp-barra"><p id="lp-progresso">Seu plano começa em uma questão</p>${ir('plano', CTA)}</div>
</div>`;
}

export const relogio = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');

// Estado da capa. Vive só nesta visita; só o formulário envia dados.
let respostas = {}, resultado = null, usouDica = false, inicio = 0, cronometro;
const $ = (s) => document.querySelector(s);
export function reiniciarExemplo() {
  respostas = {};
  resultado = null;
  usouDica = false;
  if (typeof document === 'undefined') return;
  inicio = Date.now();
  if (cronometro) return;
  const chegada = Date.now();
  cronometro = setInterval(() => {
    document.querySelectorAll('.lp-contagem').forEach((t) => (t.textContent = contagem()));
    const tempo = $('#lp-tempo');
    if (!tempo) return;
    const s = Math.floor((Date.now() - chegada) / 1000);
    tempo.textContent = relogio(s);
    document.querySelectorAll('.lp-mesas time[data-base]').forEach((t) => (t.textContent = relogio(Number(t.dataset.base) + s)));
  }, 1000);
}
const rolar = (id) => document.getElementById(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

export function acaoLanding(acao, arg, alvo) {
  // Rolagem sem trocar o hash, para não redesenhar a página e apagar o que foi respondido.
  if (acao === 'ir') return rolar(arg);
  if (acao === 'aba') {
    document.querySelectorAll('.lp-abas button').forEach((b) => b.setAttribute('aria-selected', String(b === alvo)));
    document.querySelectorAll('.lp-painel').forEach((p) => (p.hidden = p.id !== 'lp-p-' + arg));
    return;
  }
  if (acao === 'tema' || acao === 'emoji') {
    alvo.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
    if (acao === 'tema') $('#lp-linha').dataset.tema = arg;
    else $('#lp-emoji').textContent = arg;
    return;
  }
  if (acao === 'escolha') {
    respostas[arg] = alvo.textContent;
    alvo.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
    $('#lp-semana').innerHTML = htmlSemana(respostas, !resultado?.certa);
    const pronto = Object.keys(respostas).length === 2;
    $('#lp-titulo-semana').textContent = pronto ? `Sua primeira semana para ${respostas.prova}` : 'Sua primeira semana';
    $('#lp-progresso').textContent = pronto ? 'Seu plano está pronto para guardar' : 'Falta uma resposta para o seu plano';
    return;
  }
  if (resultado) return;
  if (acao === 'dica') {
    usouDica = true;
    $('#lp-pista').textContent = exemplo.dica;
    $('#lp-pista').hidden = false;
    alvo.hidden = true;
    return;
  }
  resultado = diagnosticar(arg, Math.max(1, Math.round((Date.now() - inicio) / 1000)), usouDica);
  alvo.setAttribute('aria-pressed', 'true');
  alvo.classList.add(resultado.certa ? 'lp-certa' : 'lp-errada');
  document.querySelectorAll('.lp-alt').forEach((b) => {
    if (b.dataset.act === 'lp-alt-' + exemplo.certa) b.classList.add('lp-certa');
    b.setAttribute('aria-disabled', 'true');
  });
  $('.lp-prova .lp-link').hidden = true;
  const laudo = $('#lp-laudo');
  laudo.querySelector('h2').textContent = resultado.titulo;
  laudo.querySelector('p').textContent = resultado.texto;
  laudo.querySelector('.lp-ritmo').textContent = resultado.ritmo;
  laudo.hidden = false;
  $('.lp-espia').src = `assets/mico-${resultado.certa ? 'feliz' : 'nervoso'}.svg`;
  $('#lp-semana').innerHTML = htmlSemana(respostas, !resultado.certa);
  $('#lp-progresso').textContent = resultado.certa ? 'Agora monte a sua semana' : 'Seu erro já abre a segunda-feira';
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
  pronto.textContent = founderAberto()
    ? 'Contato guardado. Se você estiver entre os 500 primeiros, é Founder'
    : 'Contato guardado. A gente fala com você sobre o Prepara';
  form.replaceChildren(pronto);
}
