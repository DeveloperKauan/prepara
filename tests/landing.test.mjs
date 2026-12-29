import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { criarWeb } from '../servidor/web.mjs';

const pasta = new URL('../prepara/landing/', import.meta.url);
const capa = (f) => import(`../prepara/landing/${f}.js`);
const [
  { htmlCapa },
  { htmlTopo, htmlAbertura, ganchos },
  { htmlNota },
  { htmlModelos, lembra },
  { CONVERSAS },
  { htmlRecursos, ajusta },
  { htmlSala, relogio },
  { htmlConversas },
  { htmlFounder },
  { bracoInteiro, larguraOmbros, corpo, poses, MAOS, sola },
  { molas },
  { ACERTOS, QUESTOES, TROCAS, curva, nota, respostas },
] = await Promise.all(
  [
    ...['landing', 'abertura', 'nota', 'modelos', 'agentes', 'recursos', 'sala', 'conversas', 'founder'],
    ...['mico', 'movimento', 'tri'],
  ].map(capa),
);
const { restam, aberto, leEstado } = await capa('dados');
const { depoimentos, equipe, lista, lerEmail, lerZap, gravar } = await capa('lista');

// o que a pessoa lê, sem os desenhos nem as marcas em volta de cada palavra
const texto = (html) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replace(/\s+/g, ' ');
const em = (data, fn) => {
  mock.timers.enable({ apis: ['Date'], now: new Date(data) });
  try {
    return fn();
  } finally {
    mock.timers.reset();
  }
};
const ANTES = '2027-01-14T12:00:00-03:00',
  DEPOIS = '2027-01-15T00:00:00-03:00';
const fontes = async (tipo) =>
  Promise.all(
    (await readdir(pasta))
      .filter((f) => f.endsWith(tipo))
      .map(async (f) => [f, await readFile(new URL(f, pasta), 'utf8')]),
  );

test('a página não anuncia preço, vaga restante nem promessa de aprovação', () => {
  const html = em(ANTES, htmlCapa);
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes|já entraram|garantid|garantimos/i.test(html));
  assert.match(texto(html), /200\s?aprovados já são da nossa comunidade/);
  assert.match(texto(html), /não tem ligação com o Inep\. As notas mostradas aqui são estimativas/);
});

test('todo caminho da página leva à lista de espera', () => {
  const html = em(ANTES, htmlCapa);
  assert.equal(html.match(/<form class="lista"/g).length, 4);
  assert.match(htmlAbertura(), /type="email".*Entrar na lista de espera/s);
  assert.ok(!/href="#(?:painel|questoes|diagnostico)"/.test(html));
  // cada nome do menu tem uma seção
  for (const [, id] of htmlTopo(null).matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(` id="${id}"`), id);
});

test('a abertura troca de gancho, e quem usa leitor de tela ouve uma frase só', () => {
  const html = htmlAbertura();
  assert.ok(ganchos.length >= 5);
  for (const { inicio, fim, pose, leituras } of ganchos) {
    assert.ok(`você ${inicio}`.length <= 20 && fim.length <= 20, inicio);
    assert.ok(poses[pose], pose);
    assert.equal(leituras.length, 2, inicio);
  }
  assert.match(
    html,
    /<h1><span class="so-leitor">Descubra por que você estuda tanto e a nota não sobe<\/span><span aria-hidden="true">/,
  );
  assert.equal(html.match(/class="gancho on"/g).length, 1);
  assert.equal(html.match(/class="gancho(?: on)?"/g).length, ganchos.length);
});

test('a conta da TRI dá a maior nota oficial de Matemática de 2024 para quem acerta tudo', () => {
  assert.equal(QUESTOES.length, 45);
  assert.equal(Math.round(nota(QUESTOES.map(() => true))), 962);
});

test('no simulador os acertos são sempre 25, e a nota cai a cada fácil trocada por uma difícil', () => {
  const caminho = Array.from({ length: TROCAS + 1 }, (_, m) => respostas(m)),
    notas = caminho.map(nota),
    dificuldades = QUESTOES.map(([, , b]) => b).sort((a, b) => a - b);
  for (const certas of caminho) assert.equal(certas.filter(Boolean).length, ACERTOS);
  notas.reduce((antes, agora, m) => (assert.ok(agora < antes, `passo ${m}`), agora));
  // começa nas 25 mais fáceis da prova e termina nas 25 mais difíceis
  const certasDe = (certas) => QUESTOES.filter((_, i) => certas[i]).map(([, , b]) => b);
  assert.equal(Math.max(...certasDe(caminho[0])), dificuldades[ACERTOS - 1]);
  assert.equal(Math.min(...certasDe(caminho[TROCAS])), dificuldades[QUESTOES.length - ACERTOS]);
  assert.match(texto(htmlNota()), /^ ?25 acertos podem valer 743 ou 421/);
  assert.deepEqual([notas[0], notas[TROCAS]].map(Math.round), [743, 421]);
  // a curva é uma distribuição: o pico fica perto da nota
  const [pico] = curva(caminho[0], 240, 1000).reduce((a, b) => (b[1] > a[1] ? b : a));
  assert.ok(Math.abs(pico - notas[0]) < 15, pico);
});

test('as contagens de questões da página cabem no acervo', async () => {
  const le = async (f) => JSON.parse(await readFile(new URL(`../${f}.json`, pasta), 'utf8')),
    enem = (await le('acervo-enem')).flatMap((p) => p.itens),
    provao = (await le('acervo-provao')).edicoes.flatMap((e) => e.cadernos).flatMap((c) => c.itens),
    quantas = (assunto) => enem.filter((q) => q[3] === assunto).length;
  assert.ok(enem.length >= 1839 && provao.length >= 2107);
  assert.match(texto(htmlRecursos()), /1\.839 do Enem desde 2017 e 2\.107 do Provão Paulista/);
  const assuntos = [...htmlRecursos().matchAll(/<li><span>([^<]+)<\/span><u [^>]+><\/u><b>(\d\d)<\/b>/g)];
  assert.equal(assuntos.length, 5);
  for (const [, nome, n] of assuntos) assert.ok(quantas(nome) >= n, nome);
  // no plano do dia, a contagem vem logo depois do nome do assunto
  const plano = [...htmlModelos().matchAll(/<strong>([^,<]+),[^<]+<\/strong>[^<]*?(\d+) questões/g)];
  assert.equal(plano.length, 3);
  for (const [, nome, n] of plano) assert.ok(quantas(nome) >= n, nome);
});

test('a chance de lembrar é a mesma na abertura, no plano, no gráfico e no histórico', () => {
  const dias19 = `${Math.round(lembra(19) * 100)}%`;
  assert.equal(dias19, '38%');
  const revisa = ganchos.find((g) => g.pose === 'revisa').leituras[0];
  assert.match(revisa.slice(2).join(' '), /^19 dias .*38%$/);
  assert.match(texto(htmlModelos()), /A chance de lembrar caiu para 38%/);
  assert.match(texto(CONVERSAS.find((c) => c.id === 'rotina').corpo), /Genética19 dias38%/);
  assert.ok(lembra(30, [3, 9, 20]) > 0.95 && lembra(30) < 0.25);
});

test('toda resposta do tutor tem fonte: a oficial abre no original, e a inventada diz que é exemplo', () => {
  assert.equal(CONVERSAS.length, 5);
  for (const { id, fonte, origem, corpo: trecho } of CONVERSAS) {
    assert.ok(fonte, id);
    assert.match(trecho, /<mark>/, id);
    assert.match(
      origem,
      /^<a href="https:\/\/(www\.in\.gov\.br|download\.inep\.gov\.br)\/[^"]+" target="_blank" rel="noopener">|>Exemplo</,
      id,
    );
  }
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  assert.deepEqual(restam(new Date(ANTES)), { d: 0, h: 12, m: 0, s: 0 });
  assert.equal(aberto(new Date(DEPOIS)), false);
  assert.match(texto(em(ANTES, htmlCapa)), /Os 500 primeiros entram como Founder/);
  const depois = em(DEPOIS, htmlCapa);
  assert.ok(!/Founder|1ST|15\/01|15 de janeiro/.test(texto(depois)));
  assert.equal(depois.match(/<form class="lista"/g).length, 3);
});

test('a carteira de Founder tem os 7 temas para provar, e os benefícios são os 8 combinados', () => {
  const html = htmlFounder();
  assert.equal(html.match(/name="fo-tema"/g).length, 7);
  assert.equal(html.match(/name="fo-tema"[^>]* checked/g).length, 1);
  assert.equal(html.split('class="fo-ganhos"')[1].match(/<li>/g).length, 8);
});

test('a mola chega no mesmo lugar em celular lento e em celular rápido', () => {
  const corre = (quadros) => {
    const m = molas([0, 10], [[140, 12]]);
    m.alvo[0] = 100;
    for (let i = 0; i < quadros * 2; i++) m.passo(1 / quadros);
    return m.v.map((v) => v.toFixed(1));
  };
  assert.deepEqual(corre(30), corre(120));
  assert.deepEqual(corre(60), ['100.0', '10.0']);
});

test('na sala, só o cronômetro de quem visita começa do zero, e a página diz que os outros não são de verdade', () => {
  const html = htmlSala();
  assert.equal(html.match(/<time>0:00:00<\/time>/g).length, 1);
  assert.match(html, /Sala de exemplo\. Só o seu cronômetro está contando de verdade/);
  assert.match(html, /aria-label="Exemplo de Ranking"/);
  assert.equal(relogio(3725.9), '1:02:05');
});

test('o braço do Mico não passa de 1,2 vez o ombro em nenhuma pose', () => {
  assert.ok(bracoInteiro <= 1.2 * larguraOmbros);
  const mao = bracoInteiro - 114;
  for (const [nome, pose] of Object.entries(poses)) {
    const bracos = [...corpo(pose).matchAll(/class="lt" d="M(\S+) (\S+)C[^"]* (\S+) (\S+)" stroke-width="50"/g)];
    assert.equal(bracos.length, 2, nome);
    for (const [, x, y, a, b] of bracos) assert.ok(Math.hypot(a - x, b - y) + mao <= 1.2 * larguraOmbros, nome);
  }
});

test('o Mico tem quatro dedos em toda mão e em todo pé', () => {
  for (const [nome, { dedos, frente = [] }] of Object.entries(MAOS)) assert.equal(dedos.length + frente.length, 4, nome);
  // cada risco sai duas vezes, a borda e a cor. São a planta do pé e os quatro dedos
  assert.equal(sola(0, 0, 0).match(/class="lm"/g).length, 5);
  for (const [nome, { tipoE = 'solta', tipoD = 'solta' }] of Object.entries(poses))
    assert.ok(MAOS[tipoE] && MAOS[tipoD], nome);
});

test('a rolagem é sempre a da página: só o cabeçalho fica preso', async () => {
  const presos = (await fontes('.css')).flatMap(([, css]) =>
    [...css.matchAll(/([^{}]+)\{[^{}]*position:\s*(?:sticky|fixed)/g)].map((m) => m[1].trim().split('\n').at(-1)),
  );
  assert.deepEqual(presos, ['.topo']);
});

test('as letras da capa saem da lista do começo da folha, com duas fontes', async () => {
  const folhas = await fontes('.css'),
    base = folhas.find(([f]) => f === 'landing.css')[1],
    estilos = new Set();
  for (const [, nome, valor] of base.matchAll(/--([\w-]+):\s*((?:italic|\d{3}) [^;]+);/g)) {
    estilos.add(nome);
    assert.match(valor, / Instrument, system-ui, sans-serif$| Formula, serif$/, `${nome}: ${valor}`);
  }
  assert.equal(base.match(/@font-face/g).length, 2);
  for (const [f, css] of folhas) {
    const regras = css.replace(/\/\*[\s\S]*?\*\/|@font-face\s*\{[^}]*\}/g, '');
    // o expoente da fórmula é a única letra com medida própria
    for (const [, nome, valor] of regras.matchAll(/[\s;{](font(?:-family|-size|-weight)?):\s*([^;}]+)/g))
      assert.ok(
        estilos.has(valor.match(/^var\(--([\w-]+)\)$/)?.[1]) ||
          /^(font: inherit|font-weight: (400|600|inherit)( !important)?|font-size: 0\.68em)$/.test(`${nome}: ${valor}`),
        `${f}: ${nome}: ${valor}`,
      );
  }
});

test('a capa não usa emoji: o que é da interface é desenho', async () => {
  for (const [f, conteudo] of [...(await fontes('.js')), ...(await fontes('.css'))])
    assert.ok(!/\p{Extended_Pictographic}/u.test(conteudo), f);
});

test('quando o dia encolhe, a semana se ajeita sem mexer no total nem no domingo', () => {
  const soma = (s) => s.reduce((a, b) => a + b, 0);
  for (const m of [20, 40, 60, 80, 100]) {
    assert.equal(ajusta(m)[2], m);
    assert.equal(ajusta(m)[6], 0);
    assert.equal(soma(ajusta(m)), 270, m);
    assert.ok(ajusta(m).every((v) => v >= 0));
  }
});

test('depoimento só aparece quando existe, e exemplo não entra na página publicada', () => {
  assert.deepEqual([depoimentos, equipe, lista.previa], [[], [], false]);
  assert.equal(htmlConversas(), '');
  const nome = 'Ana <b>';
  depoimentos.push({ de: '480', para: '690', onde: 'em Matemática', fala: 'oi', nome, detalhe: 'passou', exemplo: true });
  equipe.push({ nome, detalhe: 'corrige redação', exemplo: true });
  try {
    const html = htmlConversas();
    assert.ok(!html.includes(nome));
    assert.equal(html.split('>Exemplo<').length, 3);
  } finally {
    depoimentos.length = equipe.length = 0;
  }
});

test('quem já usou o app volta por onde parou', () => {
  assert.match(htmlTopo(['painel', 'Continuar estudando']), /href="#painel">Continuar estudando</);
});

test('o e-mail aceita jeito de digitar, e desconfia de engano comum', () => {
  assert.deepEqual(lerEmail(' Ana@Exemplo.com '), { email: 'ana@exemplo.com' });
  assert.deepEqual(lerEmail('ana@gmial.com'), { email: 'ana@gmial.com', sugestao: 'ana@gmail.com' });
  assert.equal(lerEmail('ana@gmail').sugestao, 'ana@gmail.com');
  assert.equal(lerEmail('ana@escola.con').sugestao, 'ana@escola.com');
  assert.equal(lerEmail('ana@usp.br').sugestao, undefined);
  for (const ruim of ['', 'ana', 'ana@', 'ana@escola', '@gmail.com']) assert.ok(lerEmail(ruim).erro, ruim);
});

test('o WhatsApp é opcional, mas precisa de DDD', () => {
  assert.equal(lerZap('(11) 90000-0000'), '11900000000');
  assert.equal(lerZap('+55 11 90000-0000'), '11900000000');
  assert.equal(lerZap(''), '');
  assert.equal(lerZap('90000-0000'), null);
});

test('a lista só confirma quando a planilha confirma', async () => {
  const dados = { email: 'ana@exemplo.com' },
    url = 'https://exemplo.test';
  assert.equal(
    await gravar(dados, null, () => {
      throw Error('não deveria chamar');
    }),
    false,
  );
  assert.equal(await gravar(dados, url, async () => ({ ok: false })), false);
  assert.equal(
    await gravar(dados, url, async () => {
      throw Error('rede');
    }),
    false,
  );
  assert.equal(await gravar(dados, url, async () => ({ ok: true, json: async () => ({ erro: 'gravar' }) })), false);
  assert.equal(
    await gravar(dados, url, async () => ({
      ok: true,
      json: async () => {
        throw Error('página de erro');
      },
    })),
    false,
  );
  assert.deepEqual(
    await gravar(dados, url, async () => ({ ok: true, json: async () => ({ lugar: 37, confirmou: true }) })),
    { lugar: 37, confirmou: true },
  );
});

// Uma planilha de mentira, com o que o script usa do Google. cota é quantos e-mails ainda dá para mandar no dia.
async function planilha() {
  const linhas = [],
    cartas = [],
    google = { cota: 100, recusa: null };
  const alcance = (l, c, h = 1, w = 1) => ({
    setFontWeight() {},
    getValues: () =>
      Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => linhas[l - 1 + i]?.[c - 1 + j] ?? '')),
    setValues: ([v]) => {
      linhas[l - 1] = [...v];
    },
    setValue: (v) => {
      linhas[l - 1][c - 1] = v;
    },
    setRichTextValue: (v) => {
      linhas[l - 1][c - 1] = v;
    },
  });
  const aba = {
    getLastRow: () => linhas.length,
    appendRow: (v) => linhas.push([...v]),
    setFrozenRows() {},
    getRange: alcance,
  };
  const link = { setText: () => link, setLinkUrl: (url) => ({ build: () => url }) };
  const script = vm.createContext({
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheets: () => [aba] }),
      newRichTextValue: () => link,
      flush() {},
    },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    Utilities: { base64Decode: (t) => Buffer.from(t, 'base64'), newBlob: (bytes, tipo) => ({ bytes, tipo }) },
    MailApp: {
      getRemainingDailyQuota: () => google.cota,
      sendEmail: (c) => {
        if (c.to === google.recusa) throw Error('endereço');
        google.cota--;
        cartas.push(c);
      },
    },
  });
  vm.runInContext(await readFile(new URL('../servidor/lista-de-espera.gs', import.meta.url), 'utf8'), script);
  // o que o script devolve nasce em outro contexto, por isso a cópia
  return {
    google,
    linhas,
    cartas,
    script,
    manda: (d) => ({ ...script.doPost({ postData: { contents: JSON.stringify(d) } }) }),
  };
}

test('a planilha guarda uma linha por pessoa, devolve o lugar e não aceita fórmula', async () => {
  const { linhas, manda } = await planilha();
  assert.deepEqual(manda({ email: 'ana@exemplo.com', trava: 'Redação' }), { lugar: 1, confirmou: true });
  assert.deepEqual(manda({ email: 'leo@exemplo.com', nome: '=IMPORTXML("x")' }), { lugar: 2, confirmou: true });
  assert.deepEqual(manda({ email: 'ANA@exemplo.com', nome: 'Ana', zap: '11900000000', prova: 'Enem' }), {
    lugar: 1,
    confirmou: true,
  });
  assert.deepEqual(manda({ email: 'sem arroba' }), { erro: 'email' });
  assert.equal(linhas.length, 3);
  const [, ana, leo] = linhas;
  assert.deepEqual(ana.slice(2, 7), ['ana@exemplo.com', 'Ana', "'11900000000", 'Enem', 'Redação']);
  assert.equal(ana[8], 'https://wa.me/5511900000000');
  assert.equal(leo[3], '\'=IMPORTXML("x")');
  assert.equal(leo[8], 'mailto:leo@exemplo.com');
  // quem pediu para sair teve a linha apagada, e o número dos outros não se repete
  linhas.splice(1, 1);
  assert.equal(manda({ email: 'bia@exemplo.com' }).lugar, 3);
});

test('cada pessoa recebe um e-mail só, confirmando a pré-inscrição', async () => {
  const { linhas, cartas, manda } = await planilha();
  em('2026-12-28T12:00:00-03:00', () => {
    manda({ email: 'ana@exemplo.com' });
    manda({ email: 'ana@exemplo.com', nome: 'Ana' });
  });
  assert.equal(cartas.length, 1);
  assert.equal(linhas[1][9], 'enviada');
  const [{ to, subject, body, htmlBody, inlineImages }] = cartas;
  assert.deepEqual([to, subject], ['ana@exemplo.com', 'Sua pré-inscrição no Prepara está confirmada']);
  for (const t of [body, htmlBody])
    assert.match(t, /Você é a pessoa 1 da lista, então entra como Founder.*15\/01.*Responde com a palavra sair/s);
  assert.match(htmlBody, /src="cid:mico"/);
  assert.equal(inlineImages.mico.bytes.toString('latin1', 1, 4), 'PNG');
});

test('sem cota, a pessoa entra na lista do mesmo jeito e o e-mail sai depois', async () => {
  const { google, linhas, cartas, script, manda } = await planilha();
  google.cota = 0;
  assert.deepEqual(manda({ email: 'ana@exemplo.com' }), { lugar: 1, confirmou: false });
  assert.deepEqual(manda({ email: 'leo@exemplo.com' }), { lugar: 2, confirmou: false });
  assert.deepEqual(
    linhas.map((l) => l[9]),
    ['Confirmação', 'pendente', 'pendente'],
  );
  Object.assign(google, { cota: 100, recusa: 'leo@exemplo.com' });
  assert.deepEqual(manda({ email: 'bia@exemplo.com' }), { lugar: 3, confirmou: true });
  assert.deepEqual(
    cartas.map((c) => c.to),
    ['bia@exemplo.com', 'ana@exemplo.com'],
  );
  assert.deepEqual(
    linhas.map((l) => l[9]),
    ['Confirmação', 'enviada', 'não saiu', 'enviada'],
  );
  script.mandaPendentes();
  assert.equal(cartas.length, 2);
});

test('o que ficou guardado no aparelho volta, e o que veio quebrado não atrapalha', () => {
  assert.deepEqual(leEstado('{"email":"ana@exemplo.com","lugar":3}'), { email: 'ana@exemplo.com', lugar: 3 });
  for (const ruim of [null, '', '{"email":', 'null']) assert.deepEqual(leEstado(ruim), {});
});

test('o servidor entrega cada arquivo da capa, e o HTML liga todas as folhas dela', async () => {
  const arquivos = await readdir(pasta),
    html = await readFile(new URL('../index.html', pasta), 'utf8');
  const web = await criarWeb();
  await new Promise((pronto) => web.listen(0, '127.0.0.1', pronto));
  const base = `http://127.0.0.1:${web.address().port}`;
  try {
    for (const f of arquivos) assert.equal((await fetch(`${base}/landing/${f}`)).status, 200, f);
    for (const f of arquivos.filter((f) => f.endsWith('.css'))) {
      assert.ok(html.includes(`href="landing/${f}" data-de="capa" media="not all"`), f);
      for (const [, arquivo] of (await readFile(new URL(f, pasta), 'utf8')).matchAll(/url\(\.\.\/(assets\/[^)]+)\)/g))
        assert.equal((await fetch(`${base}/${arquivo}`)).status, 200, arquivo);
    }
  } finally {
    web.closeAllConnections();
    web.close();
  }
});

test('o HTML adianta todos os módulos que a capa usa, e nenhum a mais', async () => {
  const raiz = new URL('../', pasta),
    html = await readFile(new URL('index.html', raiz), 'utf8');
  const listas = [...html.matchAll(/'([a-z ]+)'\.split\(' '\)/g)].map(([, nomes]) => nomes.split(' '));
  const adiantados = [...listas[0], ...listas[1].map((nome) => `landing/${nome}`)].map((nome) => `${nome}.js`);
  const usados = new Set(),
    fila = ['app.js', 'landing/landing.js'];
  while (fila.length) {
    const arquivo = fila.pop();
    if (usados.has(arquivo)) continue;
    usados.add(arquivo);
    const daqui = new URL(arquivo, raiz);
    for (const [, outro] of (await readFile(daqui, 'utf8')).matchAll(/^(?:import|export|\})[^'\n]*from '([^']+)'/gm))
      fila.push(new URL(outro, daqui).href.slice(raiz.href.length));
  }
  usados.delete('app.js');
  assert.deepEqual(adiantados.toSorted(), [...usados].toSorted());
});
