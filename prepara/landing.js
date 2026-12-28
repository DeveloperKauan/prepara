import { lista, depoimentos, equipe, lerContato, gravar } from './lista.js';
import { desenhos, cabeca, expressao, pata, banana, rabisco } from './mico.js';
import {
  provas, tempos, perda, questoes, certezas, corrigir, semanaDe, sairam, agentes, respostaDaRotina,
  temas, temasAnimados, emojis, beneficios, founderAberto, contagem, relogio, semanasAte, quando,
} from './landing-dados.js';
export { founderAberto };

// A capa é uma prova: a pessoa marca, o Mico corrige de caneta vermelha.
// O que ela marca vive só nesta visita. Só o formulário envia dados.
const inicial = { prova: '', tempo: '', sabe: 4, tema: '', escolha: '', certeza: '', agente: 'materia', nome: '', visual: 'Amarelo', emoji: '🔥', guardado: false };
const marcas = { ...inicial };
const laudo = () => (marcas.certeza ? corrigir(marcas.tema, marcas.escolha, marcas.certeza) : null);

const safe = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const botaoLanding = (url, texto) => `<a class="lp-atalho" href="#${url}">${texto}</a>`;
const botao = (acao, texto, classe = '') => `<button type="button" class="lp-btn ${classe}" data-act="lp-${acao}">${texto}</button>`;
const opcoes = (chave, itens) => itens.map(([valor, texto = valor]) =>
  `<button type="button" class="lp-op" data-act="lp-marcar-${chave}" data-valor="${valor}" aria-pressed="false">${texto}</button>`).join('');
const marcar = (chave, legenda, itens) => `<fieldset class="lp-marcar" id="lp-m-${chave}"><legend>${legenda}</legend><div>${opcoes(chave, itens)}</div></fieldset>`;
const mao = (texto, classe = '') => `<i class="lp-mao ${classe}">${texto}</i>`;
const numero = (n, extra = '') => `<p class="lp-num"><b>Questão ${n}</b>${extra}</p>`;
const pose = (nome, classe = '') => `<img class="lp-pose ${classe}" src="assets/mico-${nome}.svg" alt="" loading="lazy">`;
const externo = 'target="_blank" rel="noopener"';

const errada = (letra, texto, nota, i) => `<li><b>${letra}</b><s>${texto}${rabisco('risco', i)}</s>${mao(nota)}</li>`;
const capa = (aberto, hoje, uso) => `<section class="lp-capa" id="experimentar">
  <p class="lp-fundo" aria-hidden="true">${(aberto ? '1º dia 15/01 ' : 'Prepara ').repeat(6)}</p>
  <div class="lp-mesa">
    <article class="lp-folha">
      ${numero(1)}
      <h1>Você estuda todo dia e a nota não sai do lugar. O que está faltando?</h1>
      <ol class="lp-impressa">
        ${errada('A', 'Esforço', 'você estuda todo dia, né', 0)}
        ${errada('B', 'Dom', 'isso nem cai na prova', 1)}
        ${errada('C', 'Mais videoaula', 'tem 40 salvas aí', 2)}
        ${errada('D', 'Outro cronograma', 'durou até quarta', 3)}
        <li class="lp-certa"><b>E</b><strong>Alguém olhar para o que você erra${rabisco('volta')}</strong>${mao('é essa!')}</li>
      </ol>
      <p class="lp-sub">${aberto ? 'O Prepara abre em 15/01. Ele acha' : 'O Prepara acha'} o motivo de cada erro seu e deixa pronto o que você estuda amanhã</p>
      ${marcar('prova', 'Qual prova você vai fazer?', Object.keys(provas).map((p) => [p]))}
      <p class="lp-miudo">São 4 marcações e a sua semana aparece, sem cadastro</p>
      ${uso ? `<div class="lp-uso">${uso}</div>` : ''}
    </article>
    <div class="lp-gigante">${cabeca('pensa', 'sorriso')}</div>
    ${pata('lp-corretora')}
  </div>
  <ul class="lp-tarja">
    <li><b>200</b> aprovados da comunidade</li>
    ${aberto ? `<li><b>500</b> lugares de Founder, até 15/01</li><li><button type="button" class="lp-link" data-act="lp-ir-founder">Fecha em <time class="lp-contagem">${contagem(hoje)}</time></button></li>` : '<li>Plano, agentes e salas no mesmo lugar</li>'}
  </ul>
</section>`;

const semanas = (hoje) => {
  const total = semanasAte('Enem', hoje);
  return `<section class="lp-semanas" id="semanas"><div class="lp-mesa">
  <div class="lp-faltam">
    <h2><span class="lp-enorme"><span id="lp-total">${total}</span>${rabisco('risco')}</span>${mao('', 'lp-sobram')}<span class="lp-ate">semanas até <span id="lp-ate">o Enem</span></span></h2>
    ${pose('corre')}
  </div>
  <div class="lp-duas">
    <div>
      <ol class="lp-muro" id="lp-muro" aria-hidden="true"></ol>
      <p class="lp-miudo" id="lp-fonte"></p>
    </div>
    <div class="lp-ajuste">
      <div class="lp-regua">
        <label for="lp-sabe">De cada 10 horas de estudo, quantas vão para o que você já sabe?</label>
        <div><input type="range" id="lp-sabe" min="0" max="10" step="1" value="4"><output id="lp-sabe-n" for="lp-sabe">4</output></div>
        ${mao('chutei 4, arrasta para a sua', 'lp-palpite')}
      </div>
      <div class="lp-tempo">${marcar('tempo', 'Quanto tempo você tem por dia, de verdade?', Object.keys(tempos).map((t) => [t]))}${mao('20 min? dá no ônibus')}${pose('celular')}</div>
    </div>
    <div>
      <p class="lp-perda" id="lp-perda" role="status"></p>
      ${botao('seguir', 'Quero essas semanas de volta')}
    </div>
  </div>
</div></section>`;
};

// A sala. Antes da resposta, todo mundo na mesma aula. Depois, cada um na sua dúvida.
const cadeiras = [
  ['pensa', 'reta', 'Função'], ['aberto', 'sorriso', 'Citologia'], ['pisca', 'riso', 'Crase'], ['nervoso', 'onda', 'Logaritmo'],
  ['feliz', 'riso', 'Ecologia'], ['pensa', 'sorriso', 'Era Vargas'], ['aberto', 'riso', 'Vetores'], ['pensa', 'reta', 'Redação'],
  ['nervoso', 'reta', 'Estequiometria'], ['feliz', 'sorriso', 'Porcentagem'], ['aberto', 'sorriso', 'Clima'], ['pisca', 'sorriso', 'Interpretação'],
  ['pensa', 'sorriso', 'Óptica'], ['feliz', 'riso', 'Genética'], ['nervoso', 'onda', 'Trigonometria'], ['aberto', 'reta', 'Urbanização'],
  ['pensa', 'reta', 'pH'], ['aberto', 'riso', 'Probabilidade'], ['feliz', 'sorriso', 'Figuras de linguagem'], ['pisca', 'riso', 'Eletricidade'],
  ['nervoso', 'reta', 'Geometria'], ['aberto', 'sorriso', 'Brasil Colônia'], ['pensa', 'sorriso', 'Cadeia alimentar'], ['feliz', 'riso', 'Inglês'],
  ['aberto', 'reta', 'Soluções'], ['pensa', 'reta', 'Gráficos'], ['feliz', 'sorriso', 'Filosofia'],
];
const sala = () => `<section class="lp-sala" id="comunidade">
  <div class="lp-cadeira lp-voce" aria-hidden="true"><span>Você</span>${cabeca('aberto', 'reta')}<b id="lp-minha">Crase</b><time id="lp-tempo">00:00:00</time></div>
  ${cadeiras.map(([o, b, t], i) => `<div class="lp-cadeira" aria-hidden="true" style="--i:${i}" data-tema="${t}">${cabeca('aberto', 'reta')}<b>Crase</b><time data-base="${400 + ((i * 977) % 7000)}"></time></div>`).join('')}
  <div class="lp-lousa">
    <h2 id="lp-lousa-titulo">Hoje a aula é de crase, para todo mundo</h2>
    <p id="lp-lousa-texto">Quem já sabe espera acabar, e quem travou em outra coisa também. A sua dúvida é qual?</p>
    ${marcar('tema', 'Onde você trava?', Object.values(questoes).map((q) => [q.tema, q.nome]))}
    ${botao('seguir', 'Ir para a minha questão', 'lp-depois')}
  </div>
</section>`;

const questao = () => `<section class="lp-questao" id="questao"><div class="lp-mesa">
  <h2>Pode errar, essa é para isso</h2>
  <article class="lp-folha lp-dupla">
    <div class="lp-pagina">
      ${numero(4, '<span id="lp-q-materia"></span>')}
      <p class="lp-enunciado" id="lp-q-texto"></p>
      <div class="lp-alts" id="lp-q-alts" role="group" aria-label="Alternativas"></div>
      <div id="lp-q-certeza" hidden>${marcar('certeza', 'Marcou como?', Object.entries(certezas))}</div>
    </div>
    <p class="lp-micro" aria-hidden="true">${'PREPARA '.repeat(60)}</p>
    <div class="lp-pagina lp-correcao">
      <div class="lp-corretor">${cabeca('pensa', 'reta')}</div>
      <div id="lp-laudo" role="status"></div>
    </div>
  </article>
</div></section>`;

const secaoAgentes = () => `<section class="lp-agentes" id="agentes"><div class="lp-mesa">
  <div class="lp-abre">
    <h2>Ficou dúvida? Pergunte, e a resposta vem com a fonte</h2>
    <p>São três agentes de IA, cada um na sua área. A resposta diz de onde saiu, e a fonte abre com um toque para você conferir</p>
  </div>
  <div class="lp-perguntas" role="group" aria-label="Pergunte a um agente">
    ${agentes.map((a, i) => `<button type="button" id="lp-a-${a.id}" aria-controls="lp-resposta" aria-pressed="${!i}" data-act="lp-agente-${a.id}" style="--faixa:${a.cor}">${cabeca(...a.rosto)}<span><b>${a.nome}</b>${a.pergunta}</span></button>`).join('')}
  </div>
  <div class="lp-resposta" id="lp-resposta" aria-live="polite"></div>
</div></section>`;

const formulario = (id, rotulo, texto, aberto) => `<form class="lp-form" id="lp-form-${id}" novalidate>
  <label for="lp-contato-${id}">${rotulo}</label>
  <div class="lp-assina"><input id="lp-contato-${id}" name="contato" autocomplete="email" placeholder="e-mail ou WhatsApp" maxlength="120" required aria-describedby="lp-aviso-${id}"><button class="lp-btn">${texto}</button></div>
  <input class="lp-mel" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="lp-aviso" id="lp-aviso-${id}" role="status">Você entra na lista do Prepara, de graça${aberto ? '. Entre os 500 primeiros, você já é Founder' : ''}. O contato só serve para falar com você sobre o Prepara</p>
</form>`;

const plano = (aberto) => `<section class="lp-plano" id="plano"><div class="lp-mesa">
  <h2 id="lp-plano-titulo"></h2>
  <div class="lp-pousa">
    <div class="lp-espia">${cabeca('feliz', 'sorriso')}</div>
    <article class="lp-folha lp-semana">
      <ol class="lp-dias" id="lp-dias"></ol>
      <p class="lp-saiu"><b>Saiu da sua semana</b>${sairam.map((t, i) => `<s>${t}${rabisco('risco', i)}</s>`).join('')}</p>
      ${formulario('plano', 'Assine para guardar a sua semana', 'Guardar meu plano', aberto)}
    </article>
  </div>
</div></section>`;

// Depoimentos e professores vêm de lista.js. Sem nenhum real, o bloco não aparece.
const rostos = [['feliz', 'riso'], ['pisca', 'riso'], ['aberto', 'sorriso']];
const etiqueta = (d) => (d.exemplo ? '<mark>Exemplo</mark>' : '');
export const prints = (itens = depoimentos) => !itens.length ? '' : `<div class="lp-prints">${itens.map((d, i) => `<figure class="lp-print">
  <figcaption>${cabeca(...rostos[i % 3])}<span><b>${safe(d.nome)}</b>${safe(d.detalhe)}</span>${etiqueta(d)}</figcaption>
  ${d.mensagens.map(([m, hora]) => `<blockquote>${safe(m)}<time>${safe(hora)}</time></blockquote>`).join('')}
</figure>`).join('')}</div>`;
export const banca = (itens = equipe) => !itens.length ? '' : `<div class="lp-banca"><h3>Quem corrige com o Mico</h3><ul>${itens.map((d, i) => `<li>${cabeca(...rostos[(i + 2) % 3], '', 'oculos')}<span><b>${safe(d.nome)}</b>${safe(d.aula)}<small>${safe(d.credencial)}</small></span>${etiqueta(d)}</li>`).join('')}</ul></div>`;
// Um cartão-resposta em que as 200 bolinhas preenchidas desenham o próprio número.
const algarismos = [
  '..#####..|.#######.|###..####|###...###|.....####|....####.|...####..|..####...|#########|#########|#########',
  '..#####..|.#######.|###...###|###...###|###...###|###...###|###...###|###...###|###...###|.#######.|..#####..',
].map((d) => d.split('|'));
export const preenchidas = [0, 1, 1].flatMap((d, casa) => algarismos[d].flatMap((linha, y) =>
  [...linha].flatMap((c, x) => (c === '#' ? [[x + casa * 11, y]] : []))));
const cartao = `<svg class="lp-cartao" viewBox="-20 -20 350 150" aria-hidden="true">
  <defs><pattern id="lp-vazias" width="50" height="10" patternUnits="userSpaceOnUse">${[...'ABCDE'].map((l, i) => `<circle cx="${i * 10 + 5}" cy="5" r="3.7"/><text x="${i * 10 + 5}" y="6.7">${l}</text>`).join('')}</pattern></defs>
  <rect x="-20" y="-20" width="350" height="150" fill="url(#lp-vazias)"/>
  ${preenchidas.map(([x, y], i) => `<ellipse cx="${x * 10 + 5}" cy="${y * 10 + 5}" rx="${i % 3 ? 4.2 : 3.9}" ry="${i % 4 ? 4.2 : 3.8}" style="--x:${x}"/>`).join('')}
  <path class="lp-sua" pathLength="1" d="M301 109C308 107 314 111 313 117 311 124 299 125 297 118 296 112 302 108 309 109"/>
</svg>`;
const aprovados = (hoje) => `<section class="lp-aprovados" id="aprovados">
  <div class="lp-gabaritado">${cartao}${mao('essa é a sua')}</div>
  <div class="lp-mesa">
    <h2><span class="lp-oculto">200 </span>aprovados da comunidade</h2>
    <p>São 200 bolinhas preenchidas, uma para cada pessoa daqui que passou. O resto do cartão é de quem vai fazer a prova ${quando(hoje)}</p>
  </div>
  ${prints()}${banca()}
</section>`;

const vagas = (hoje) => `<section class="lp-founder" id="founder"><div class="lp-mesa">
  <div class="lp-abre">
    <h2>500 lugares de Founder, e nenhum depois de 15/01</h2>
    <p>Quem entra agora chega no lançamento com o que ninguém mais vai poder ter</p>
  </div>
  <div class="lp-carteira" id="lp-carteira" data-visual="Amarelo">
    <p class="lp-titulo">Founder</p>
    <span class="lp-selo">1ST</span>
    <div class="lp-foto">${cabeca('feliz', 'riso')}</div>
    <p><b class="lp-nome">Seu nome</b> <span class="lp-emoji">🔥</span></p>
    <p class="lp-miudo">Entre os 500 primeiros do Prepara</p>
  </div>
  <div class="lp-monta">
    <label for="lp-nome">Como você quer aparecer?</label>
    <input id="lp-nome" maxlength="18" autocomplete="given-name" placeholder="Escreva seu nome">
    <fieldset><legend>7 temas, 3 deles animados</legend><div class="lp-temas">${temas.map((t, i) => `<button type="button" data-act="lp-visual-${t}" data-visual="${t}" aria-pressed="${!i}"><span></span>${t}${temasAnimados.includes(t) ? '<small>animado</small>' : ''}</button>`).join('')}</div></fieldset>
    <fieldset><legend>6 emojis animados para o lado do nome</legend><div class="lp-emojis">${emojis.map((e, i) => `<button type="button" data-act="lp-emoji-${e}" aria-pressed="${!i}"><span>${e}</span></button>`).join('')}</div></fieldset>
  </div>
  <ol class="lp-ranking" id="lp-ranking" data-visual="Amarelo" aria-label="Você no Ranking">
    <li><b>1</b>${cabeca('feliz', 'riso')}<span><b class="lp-nome">Seu nome</b> <span class="lp-emoji">🔥</span></span><mark>1ST</mark></li>
    ${[['pensa', 'reta', 46], ['aberto', 'sorriso', 38], ['pisca', 'riso', 52], ['nervoso', 'onda', 34]].map(([o, b, w], i) => `<li aria-hidden="true"><b>${i + 2}</b>${cabeca(o, b)}<i style="width:${w}%"></i></li>`).join('')}
  </ol>
  <dl class="lp-ganha">${beneficios.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  <div class="lp-fecha">
    <p>Fecha em<time class="lp-contagem">${contagem(hoje)}</time></p>
    ${formulario('founder', 'Assine para entrar como Founder', 'Quero meu lugar', true)}
  </div>
</div></section>`;

const afirmacoes = (aberto, uso) => [
  ['Vou ter que largar meu cursinho', 0, 'Fica nele. Lá a aula é para a turma toda, e aqui entra o que ficou faltando para você'],
  ['Precisa de base boa para começar', 0, 'A sua semana parte do que você marcar, mesmo que seja tudo no chute'],
  ['20 minutos por dia não adiantam', 0, 'Cabe uma questão bem corrigida dentro do ônibus. O plano se monta com o tempo que você tem de verdade'],
  ['A IA pode errar', 1, 'Pode, e por isso toda resposta abre a fonte: o edital, o trecho da videoaula ou a questão'],
  ['Entrar na lista custa alguma coisa', 0, `É de graça e não obriga a nada. O preço sai no lançamento${aberto ? ', e quem é Founder entra com desconto' : ''}`],
  ['Vocês garantem que eu passo', 0, 'Desconfie de quem garante. Aqui você vai saber onde perde ponto e o que estudar amanhã por causa disso'],
  ['Já dá para estudar hoje', 1, `As questões de prova estão abertas, com dica antes da resposta${aberto ? '. O plano, a correção de redação, os agentes e as salas chegam em 15/01' : ''}<span class="lp-uso">${uso}</span>`],
];
const duvidas = (aberto, uso) => `<section class="lp-vf" id="duvidas"><div class="lp-mesa">
  <div class="lp-chamada"><h2>Verdadeiro ou falso?</h2>${pose('prova')}</div>
  <div>${afirmacoes(aberto, uso).map(([frase, vale, porque]) => `<details class="${vale ? 'lp-v' : 'lp-f'}"><summary><span>${frase}</span><b>V</b><b>F</b></summary><p>${porque}</p></details>`).join('')}</div>
</div></section>`;

const final = (hoje) => `<section class="lp-final" id="fim"><div class="lp-mesa">
  <div>
    <p>Transcreva no seu cartão-resposta a frase abaixo</p>
    <h2>${mao(`${quando(hoje).replace('e', 'E')} eu passo da quarta-feira`)}</h2>
    <p class="lp-sub" id="lp-final-texto"></p>
    ${botao('seguir', 'Montar meu plano', 'lp-segue')}
  </div>
  ${pose('pula')}
</div></section>
<div class="lp-gabarito" id="lp-gabarito"><ol aria-label="Seu gabarito">${[['prova', 'Prova'], ['tempo', 'Tempo'], ['tema', 'Dúvida'], ['certeza', 'Questão']].map(([k, t], i) => `<li data-q="${k}"><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ol>${botao('seguir', 'Montar meu plano', 'lp-segue')}</div>`;

export function landing({ principal = '', secundario = '', antes = '', depois = '', voltando = false, hoje = new Date() } = {}) {
  const aberto = founderAberto(hoje), uso = antes + principal + secundario + depois;
  return `<div class="lp">${desenhos}${capa(aberto, hoje, voltando ? uso : '')}${semanas(hoje)}${sala()}${questao()}${secaoAgentes()}${plano(aberto)}${aprovados(hoje)}${aberto ? vagas(hoje) : ''}${duvidas(aberto, voltando ? '' : uso)}${final(hoje)}</div>`;
}

const $ = (s) => document.querySelector(s);
const todos = (s) => [...document.querySelectorAll(s)];
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const respondidas = () => ['prova', 'tempo', 'tema', 'certeza'].filter((k) => marcas[k]);
const proxima = () => (!marcas.prova ? 'experimentar' : !marcas.tempo ? 'semanas' : !marcas.tema ? 'comunidade' : !marcas.certeza ? 'questao' : 'plano');
const rolar = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calmo() ? 'instant' : 'smooth' });
const texto = (s, t) => { const e = $(s); if (e && e.textContent !== t) e.textContent = t; };
// Só redesenha o que mudou, para não perder o foco nem repetir animação e leitura em voz alta.
const desenhados = new WeakMap();
const desenhar = (s, html) => {
  const e = $(s);
  if (desenhados.get(e) === html) return;
  desenhados.set(e, html);
  e.innerHTML = html;
};

function pintarSemanas() {
  const { total, perdidas, sobram, horas } = perda(marcas), prova = provas[marcas.prova || 'Enem'], nome = marcas.prova || 'Enem';
  texto('#lp-total', total);
  texto('.lp-sobram', sobram);
  texto('#lp-ate', `${prova.de === 'do' ? 'o' : 'a'} ${nome}`);
  desenhar('#lp-muro', Array.from({ length: total }, (_, i) => `<li style="--i:${i}"><b>${i + 1}</b>${rabisco('xis', i)}</li>`).join(''));
  todos('#lp-muro li').forEach((li, i) => li.classList.toggle('lp-foi', i < perdidas));
  texto('#lp-sabe-n', marcas.sabe);
  desenhar('#lp-perda', perdidas
    ? `${perdidas} ${perdidas === 1 ? 'semana vai' : 'semanas vão'} embora no que você já sabe${horas ? `. São <strong>${horas} horas</strong> que não mexem na sua nota` : ''}`
    : 'Nenhuma semana perdida. Se for verdade, quero estudar com você');
  desenhar('#lp-fonte', `Conta até a mesma semana da última edição, ${prova.ultima.split('-').reverse().join('/')}. A próxima data ainda não saiu. Fonte: <a href="${prova.fonte}" ${externo}>${prova.documento}</a>`);
}

function pintarSala() {
  const q = questoes[marcas.tema];
  $('.lp-sala').classList.toggle('lp-acesa', Boolean(q));
  texto('#lp-lousa-titulo', q ? 'Agora cada um está na sua' : 'Hoje a aula é de crase, para todo mundo');
  texto('#lp-lousa-texto', q
    ? `Você em ${q.nome.toLowerCase()}, o vizinho em outra coisa, e o cronômetro correndo para os dois. As salas do Prepara são assim`
    : 'Quem já sabe espera acabar, e quem travou em outra coisa também. A sua dúvida é qual?');
  texto('#lp-minha', q ? q.nome : 'Crase');
  const eu = $('.lp-voce .lp-cab');
  expressao(eu, q ? 'feliz' : 'aberto', q ? 'riso' : 'reta');
  todos('.lp-cadeira[data-tema]').forEach((c, i) => {
    c.querySelector('b').textContent = q ? c.dataset.tema : 'Crase';
    expressao(c.querySelector('.lp-cab'), ...(q ? cadeiras[i] : ['aberto', 'reta']));
  });
}

function pintarQuestao() {
  const q = questoes[marcas.tema || 'porcentagem'], l = laudo();
  texto('#lp-q-materia', `${q.materia}, ${q.nome.toLowerCase()}`);
  texto('#lp-q-texto', q.texto);
  desenhar('#lp-q-alts', q.opcoes.map((o, i) => `<button type="button" class="lp-alt${l ? (o === q.certa ? ' lp-era' : ' lp-distrator') : ''}" data-act="lp-alt" data-valor="${safe(o)}" aria-pressed="${marcas.escolha === o}"${l ? ' aria-disabled="true"' : ''}>
    <b>${'ABCD'[i]}</b><span><span>${o}${l && o === q.certa ? rabisco('volta') : ''}</span>${!l ? '' : `<small>${o === q.certa ? q.caminho : banana + q.motivos[o]}</small>`}</span></button>`).join(''));
  $('#lp-q-certeza').hidden = !marcas.escolha || Boolean(l);
  $('.lp-dupla').classList.toggle('lp-corrigida', Boolean(l));
  const rosto = $('.lp-corretor .lp-cab');
  expressao(rosto, ...(!l ? ['pensa', marcas.escolha ? 'sorriso' : 'reta'] : l.titulo === 'Domina' ? ['feliz', 'riso'] : l.certa ? ['pisca', 'sorriso'] : ['nervoso', 'onda']));
  desenhar('#lp-laudo', l
    ? `<p class="lp-carimbo">${l.titulo}</p><p class="lp-motivo">${l.sentido}</p><p>${l.porque}</p>
       <p class="lp-entrou"><span>Entrou na sua segunda</span><b>${l.tarefa}</b></p>
       <p>O gabarito diria só ${l.letra}</p>
       <div class="lp-saidas">${botao('ir-plano', 'Ver no meu plano')}<button type="button" class="lp-link" data-act="lp-ir-agentes">Perguntar para um agente</button><button type="button" class="lp-link" data-act="lp-refazer">Trocar de questão</button></div>`
    : mao(marcas.escolha ? 'agora me conta como você marcou' : 'marca uma, eu olho o resto'));
}

function pintarAgente() {
  const a = agentes.find((x) => x.id === marcas.agente);
  const { resposta, fonte: f } = a.resposta ? a : { ...a, ...respostaDaRotina(marcas) };
  todos('.lp-perguntas button').forEach((b) => b.setAttribute('aria-pressed', String(b.id === 'lp-a-' + a.id)));
  const abrir = f.ir ? `<button type="button" class="lp-link" data-act="lp-ir-${f.ir}">${f.abrir}</button>` : `<a class="lp-link" href="${f.url}" ${externo}>${f.abrir}</a>`;
  desenhar('#lp-resposta', `<p class="lp-disse">${resposta}</p>
    <figure class="lp-recorte lp-de-${a.id}">
      <p class="lp-timbre">${f.timbre}</p>
      <blockquote>${safe(f.trecho[0])}<mark>${safe(f.trecho[1])}</mark>${safe(f.trecho[2])}</blockquote>
      <figcaption class="lp-origem"><b>${f.tipo}</b>${f.titulo} ${abrir}</figcaption>
    </figure>
    ${a.id === 'materia' ? '<div class="lp-video"><span class="lp-tela" aria-hidden="true"></span><p class="lp-origem"><b>Videoaula</b>Aula de porcentagem, do 4:12 ao 5:03 <mark>Exemplo</mark></p></div>' : ''}`);
}

function pintarPlano() {
  const dias = semanaDe({ ...marcas, laudo: laudo() }), n = respondidas().length, falta = 4 - n;
  texto('#lp-plano-titulo', n === 4 ? `Sua primeira semana para ${provas[marcas.prova].de === 'do' ? 'o' : 'a'} ${marcas.prova}` : n ? `Sua semana está quase pronta, ${falta === 1 ? 'falta 1 marcação' : `faltam ${falta} marcações`}` : 'Aqui vai ficar a sua primeira semana');
  desenhar('#lp-dias', dias.map((d, i) => `<li class="${i === 0 ? 'lp-hoje' : ''}"><b>${d.dia}</b><small>${d.min ? (d.min < 60 ? d.min + ' min' : `${d.min / 60} h`) : ''}</small><span>${d.tarefa || `<button type="button" class="lp-link" data-act="lp-ir-${marcas.tema ? 'questao' : 'comunidade'}">Em branco</button>`}</span>${d.nota ? mao(d.nota) : ''}</li>`).join(''));
  todos('.lp-segue').forEach((b) => (b.textContent = n === 4 ? (marcas.guardado ? 'Ver meu plano' : 'Guardar meu plano') : !n ? 'Montar meu plano' : b.closest('.lp-gabarito') ? 'Continuar' : 'Continuar minha prova'));
  texto('#lp-final-texto', n === 4 ? 'As 4 marcações estão feitas e a sua semana está pronta. Falta dizer para onde ela vai' : n ? `Você já marcou ${n} de 4. ${falta === 1 ? 'Falta uma' : `Faltam ${falta}`} para a sua semana ficar pronta` : 'São 4 marcações e a sua primeira semana aparece, do tamanho do tempo que você tem');
  todos('#lp-gabarito li').forEach((li) => li.classList.toggle('lp-cheia', Boolean(marcas[li.dataset.q])));
  recolherGabarito();
}

// O gabarito some quando a pessoa já está na próxima marcação ou diante de um formulário.
let secao = '';
const recolherGabarito = () => $('#lp-gabarito')?.classList.toggle('lp-recolhe', secao === proxima() || secao === 'fim' || Boolean($('.lp-form.lp-na-tela')));

function pintarFounder() {
  if (!$('#founder')) return;
  todos('.lp-nome').forEach((e) => (e.textContent = marcas.nome.trim() || 'Seu nome'));
  todos('.lp-emoji').forEach((e) => (e.textContent = marcas.emoji));
  todos('#lp-carteira, #lp-ranking').forEach((e) => (e.dataset.visual = marcas.visual));
  todos('.lp-temas button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.visual === marcas.visual)));
  todos('.lp-emojis button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === marcas.emoji)));
}

function pintar() {
  for (const k of ['prova', 'tempo', 'tema', 'certeza'])
    todos(`#lp-m-${k} button`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.valor === marcas[k])));
  pintarSemanas();
  pintarSala();
  pintarQuestao();
  pintarAgente();
  pintarPlano();
  pintarFounder();
}

async function mandar(alvo) {
  const convite = { title: 'Prepara', text: 'Estou montando minha semana de estudo aqui', url: location.href.split('#')[0] };
  try {
    if (navigator.share) return await navigator.share(convite);
    await navigator.clipboard.writeText(convite.url);
    alvo.textContent = 'Link copiado';
  } catch { /* A pessoa fechou a janela de compartilhar. */ }
}

export function acaoLanding(acao, arg, alvo) {
  if (acao === 'mandar') return mandar(alvo);
  // Rolagem sem trocar o hash, para não redesenhar a página.
  if (acao === 'ir') {
    $('#menu').classList.remove('open');
    $('.menu').setAttribute('aria-expanded', 'false');
    return rolar(arg);
  }
  if (acao === 'seguir') {
    const id = proxima();
    rolar(id);
    if (id === 'experimentar') $('#lp-m-prova').classList.add('lp-chama');
    if (id === 'plano') setTimeout(() => $('#lp-contato-plano')?.focus({ preventScroll: true }), calmo() ? 0 : 700);
    return;
  }
  if (acao === 'marcar') {
    marcas[arg] = alvo.dataset.valor;
    if (arg === 'tema') marcas.escolha = marcas.certeza = '';
    if (arg === 'prova') setTimeout(() => proxima() !== 'experimentar' && scrollY < innerHeight / 2 && rolar('semanas'), calmo() ? 0 : 700);
  } else if (acao === 'alt') {
    if (marcas.certeza) return;
    marcas.escolha = alvo.dataset.valor;
    marcas.tema ||= 'porcentagem';
  } else if (acao === 'refazer') {
    marcas.escolha = marcas.certeza = '';
    const temasDaQuestao = Object.keys(questoes);
    marcas.tema = temasDaQuestao[(temasDaQuestao.indexOf(marcas.tema) + 1) % temasDaQuestao.length];
  } else marcas[acao] = arg;
  pintar();
  if (acao === 'alt') $(`#lp-q-alts [aria-pressed=true]`)?.focus({ preventScroll: true });
  // No celular o resultado sai embaixo das alternativas, fora da tela.
  if (acao === 'marcar' && arg === 'certeza') {
    $('#lp-laudo .lp-btn').focus({ preventScroll: true });
    $('.lp-carimbo').scrollIntoView({ block: 'nearest', behavior: calmo() ? 'instant' : 'smooth' });
  }
}

// A correção da primeira tela: a caneta passa por cima de cada alternativa e circula a certa.
async function corrigirCapa() {
  const mesa = $('.lp-capa .lp-mesa'), mico = $('.lp-corretora'), cab = $('.lp-gigante .lp-cab');
  const tracos = todos('.lp-impressa path'), notas = todos('.lp-impressa .lp-mao');
  mesa.classList.add('lp-corrigindo');
  // Onde a ponta da caneta descansa. Dali sai a distância até cada ponto do risco.
  const pouso = mico.getBoundingClientRect(), inicio = mesa.getBoundingClientRect(), escala = pouso.width / 420;
  const caneta = { x: pouso.left - inicio.left + 14 * escala, y: pouso.top - inicio.top + 306 * escala };
  const ponta = (path, t) => {
    const p = path.getPointAtLength(path.getTotalLength() * t).matrixTransform(path.getScreenCTM()), m = mesa.getBoundingClientRect();
    // Girada, a pata fica embaixo da linha e não cobre a pergunta.
    return { translate: `${p.x - m.left - caneta.x}px ${p.y - m.top - caneta.y}px`, rotate: '64deg' };
  };
  await espera(700);
  for (const [i, path] of tracos.entries()) {
    if (!path.isConnected) return;
    const passos = Array.from({ length: 21 }, (_, n) => ponta(path, n / 20)), duracao = i === 4 ? 700 : 230;
    // O traço não acompanha a escala do desenho, então o quanto falta dele depende do tamanho na tela.
    const esticado = path.ownerSVGElement.getBoundingClientRect().width / path.ownerSVGElement.viewBox.baseVal.width;
    cab.querySelector('.lp-olhos').style.translate = `-11px ${i * 2 - 1}px`;
    await mico.animate([passos[0]], { duration: i ? 150 : 350, easing: 'ease-in-out', fill: 'forwards' }).finished;
    path.animate([{ strokeDashoffset: 3 }, { strokeDashoffset: 3 - Math.max(1, esticado) * 1.05 }], { duration: duracao, fill: 'forwards' });
    await mico.animate(passos, { duration: duracao, fill: 'forwards' }).finished;
    notas[i].classList.add('lp-escrita');
  }
  cab.querySelector('.lp-olhos').style.translate = '';
  expressao(cab, 'pisca', 'riso');
  await mico.animate([{ translate: '0 0', rotate: '0deg' }], { duration: 500, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }).finished;
  mesa.classList.remove('lp-corrigindo');
  mico.getAnimations().forEach((a) => a.cancel());
  await espera(900);
  expressao(cab, 'pensa', 'sorriso');
}

let cronometro, chegada, corrigida = false, observadores = [], titulo = '';
const observar = (alvos, ver, opcoes) => {
  const o = new IntersectionObserver((vistos) => vistos.forEach((v) => ver(v.target, v.isIntersecting, o)), opcoes);
  todos(alvos).forEach((e) => o.observe(e));
  observadores.push(o);
};
// Chamada depois que a capa entra na página.
export function ligarLanding() {
  pintar();
  const nome = $('#lp-nome');
  if (nome) nome.value = marcas.nome;
  $('#lp-sabe').value = marcas.sabe;
  observadores.forEach((o) => o.disconnect());
  observadores = [];
  observar('.lp-faltam, .lp-muro, .lp-pousa, .lp-saiu, .lp-gabaritado, .lp-final h2', (e, visivel, o) => {
    if (!visivel) return;
    e.classList.add('lp-vista');
    o.unobserve(e);
  }, { threshold: 0.35 });
  observar('.lp > section', (e, visivel) => {
    if (visivel) secao = e.id;
    recolherGabarito();
  }, { rootMargin: '-50% 0px' });
  observar('.lp-form', (e, visivel) => {
    e.classList.toggle('lp-na-tela', visivel);
    recolherGabarito();
  });
  if (!corrigida && !calmo() && scrollY < 200) document.fonts.ready.then(() => $('.lp-corretora') && corrigirCapa());
  corrigida = true;
  if (cronometro) return;
  chegada = Date.now();
  cronometro = setInterval(() => {
    todos('.lp-contagem').forEach((t) => (t.textContent = contagem()));
    if (!$('#lp-tempo')) return;
    const s = Math.floor((Date.now() - chegada) / 1000);
    texto('#lp-tempo', relogio(s));
    if ($('.lp-acesa')) todos('.lp-cadeira time[data-base]').forEach((t) => (t.textContent = relogio(Number(t.dataset.base) + s)));
  }, 1000);
  document.addEventListener('input', ({ target: t }) => {
    if (t.id === 'lp-sabe') { marcas.sabe = Number(t.value); $('.lp-palpite').textContent = marcas.sabe >= 7 ? 'a gente precisa conversar' : marcas.sabe ? 'anotado' : 'sério?'; pintarSemanas(); }
    if (t.id === 'lp-nome') { marcas.nome = t.value; pintarFounder(); }
  });
  // Verdadeiro ou falso: dá para responder na bolinha, e a certa aparece circulada.
  document.addEventListener('click', (e) => {
    const bolinha = e.target.closest?.('.lp-vf summary b');
    if (!bolinha) return;
    e.preventDefault();
    bolinha.closest('details').open = true;
    bolinha.parentElement.querySelectorAll('b').forEach((b) => b.classList.toggle('lp-marcou', b === bolinha));
  });
  // Os olhos do Mico seguem o ponteiro na primeira tela.
  document.addEventListener('pointermove', (e) => {
    const cab = $('.lp-gigante .lp-olhos');
    if (!cab || calmo() || scrollY > innerHeight) return;
    const r = cab.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1;
    cab.style.translate = `${(x / d) * 9}px ${(y / d) * 7}px`;
  }, { passive: true });
  // Quem troca de aba no meio vê o que falta no título.
  document.addEventListener('visibilitychange', () => {
    const n = respondidas().length;
    if (!document.hidden) {
      if (titulo) document.title = titulo;
      titulo = '';
    } else if ($('.lp') && n && !marcas.guardado) {
      titulo = document.title;
      document.title = n === 4 ? 'Seu plano ficou sem guardar' : `${n} de 4 marcadas · Prepara`;
    }
  });
}

export async function enviarLista(form) {
  const campo = form.elements.contato, aviso = form.querySelector('.lp-aviso'), enviar = form.querySelector('.lp-btn');
  const contato = lerContato(campo.value);
  campo.setAttribute('aria-invalid', String(!contato));
  if (!contato) {
    aviso.textContent = 'Confira o contato: um e-mail completo ou um WhatsApp com DDD';
    campo.focus();
    return;
  }
  if (form.elements.site.value || enviar.disabled) return;
  enviar.disabled = true;
  aviso.textContent = 'Guardando…';
  const { prova, tempo, tema, nome } = marcas;
  const ok = await gravar({ contato, prova, tempo, tema, nome: nome.trim(), diagnostico: laudo()?.titulo ?? '', origem: form.id });
  enviar.disabled = false;
  if (!ok) {
    aviso.textContent = lista.endereco
      ? 'Não deu para guardar agora. Seu contato continua no campo, tente de novo'
      : 'A lista ainda não está recebendo contatos, então nada foi guardado';
    return;
  }
  marcas.guardado = true;
  pintarPlano();
  todos('.lp-form').forEach((f) => {
    f.innerHTML = `<div class="lp-pronto" role="status">${cabeca('pisca', 'riso')}<p><b>Guardado</b>${founderAberto() ? 'Se você está entre os 500 primeiros, já é Founder' : 'A gente fala com você sobre o Prepara'}</p></div>${botao('mandar', 'Mandar para quem estuda comigo')}`;
  });
  form.querySelector('.lp-btn').focus({ preventScroll: true });
}
