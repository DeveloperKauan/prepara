import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { criarWeb } from '../servidor/web.mjs';

const pasta = new URL('../prepara/landing/', import.meta.url);
const capa = (f) => import(`../prepara/landing/${f}.js`);
const [
  { htmlCapa },
  { htmlTopo, htmlAbertura, frases },
  { htmlNota },
  { htmlModelos, lembra },
  { CONVERSAS },
  { htmlRecursos },
  { htmlSala, SALAS, relogio },
  { htmlConversas },
  { htmlFounder },
  { mico, nomes },
  { molas },
  { ACERTOS, QUESTOES, TROCAS, curva, nota, respostas },
] = await Promise.all(
  [
    ...['landing', 'abertura', 'nota', 'modelos', 'agentes', 'recursos', 'sala', 'conversas', 'founder'],
    ...['mico', 'movimento', 'tri'],
  ].map(capa),
);
const { restam, aberto, leEstado } = await capa('dados');
const { depoimentos, equipe, lista, LUGARES, lerEmail, lerZap, gravar } = await capa('lista');
const { GRUPOS, certasDe, htmlDiagnostico } = await capa('diagnostico');
const { semana, htmlPlano } = await capa('plano');
const { NOMES } = await capa('turma');
const { SONHOS } = await capa('formulario');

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
  assert.match(texto(html), /não tem ligação com o Inep nem com as universidades\. As notas mostradas aqui são estimativas/);
});

test('todo caminho da página leva à lista de espera', () => {
  const html = em(ANTES, htmlCapa);
  assert.equal(html.match(/<form class="lista"/g).length, 4);
  assert.match(em(ANTES, htmlAbertura), /type="email".*Garantir meu desconto/s);
  assert.match(em(DEPOIS, htmlAbertura), /type="email".*Entrar na lista de espera/s);
  assert.ok(!/href="#(?:painel|questoes|diagnostico)"/.test(html));
  // cada nome do menu tem uma seção
  for (const [, id] of htmlTopo(null).matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(` id="${id}"`), id);
});

test('a abertura troca de frase, e quem usa leitor de tela ouve uma só', () => {
  const html = htmlAbertura();
  assert.ok(frases.length >= 5);
  // três linhas curtas em toda frase, para a troca não mexer no resto da página
  for (const linhas of frases) assert.ok(linhas.length === 3 && linhas.every((l) => l.length <= 20), linhas.join(' '));
  assert.match(html, /<h1><span class="so-leitor">A mesma prova\. Mil caminhos até a matrícula\.<\/span>/);
  assert.ok(frases.some((linhas) => linhas.join(' ') === 'Uma preparação tão particular quanto o seu sonho.'));
  assert.equal(html.match(/class="frase primeira on"/g).length, 1);
  assert.equal(html.match(/class="frase(?: primeira on)?"/g).length, frases.length);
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
});

test('duas pessoas com os mesmos 25 acertos tiram a mesma nota, e cada uma perde ponto num lugar', () => {
  const [ana, bruno] = [0, 1].map(certasDe);
  for (const certas of [ana, bruno]) assert.equal(certas.filter(Boolean).length, 25);
  assert.equal(Math.round(nota(ana)), Math.round(nota(bruno)));
  assert.match(texto(htmlDiagnostico()), new RegExp(`Ana${Math.round(nota(ana))}25 acertos cadaBruno`));
  // as 45 questões da prova, uma vez cada
  assert.deepEqual(GRUPOS.flatMap(([, qs]) => qs).toSorted(), QUESTOES.map(([q]) => q).toSorted());
  // o que a página marca é onde a pessoa vai pior
  const pior = (quem) => GRUPOS.map(([nome, qs, ...certas]) => [certas[quem] / qs.length, nome]).toSorted()[0][1];
  assert.deepEqual([pior(0), pior(1)], ['Geometria', 'Proporção e porcentagem']);
});

test('a terça muda a semana, mas nenhum dia passa de uma hora, nenhum assunto some e o domingo é livre', () => {
  const minutos = (dias) => dias.flat().reduce((s, [, m]) => s + m, 0);
  for (const qual of [0, 1, 2, 3]) {
    const dias = semana(qual);
    assert.equal(dias.length, 7);
    assert.deepEqual(dias[5], [], 'domingo');
    for (const dia of dias) assert.ok(minutos([dia]) <= 60, `${qual}: ${JSON.stringify(dia)}`);
    const ids = dias.flat().map(([id]) => id);
    assert.equal(new Set(ids).size, ids.length, `repetiu em ${qual}`);
  }
  // quem estudou pouco ou nada na terça faz o mesmo tanto no resto da semana
  assert.equal(minutos(semana(2)), 300);
  assert.equal(minutos(semana(3)), 300);
  assert.deepEqual(semana(3)[0], []);
  assert.match(texto(htmlPlano()), /Perdeu a terça\? A quarta já está resolvida\./);
});

test('a chance de lembrar sai da mesma conta no gráfico e no histórico', () => {
  const [com, sem] = [lembra(30, [3, 9, 20]), lembra(30)].map((v) => `${Math.round(v * 100)}%`);
  assert.deepEqual([com, sem], ['97%', '22%']);
  assert.ok(texto(htmlModelos()).includes(com) && texto(htmlModelos()).includes(sem));
  assert.match(texto(CONVERSAS.find((c) => c.id === 'rotina').corpo), /Genética19 dias38%/);
  assert.equal(Math.round(lembra(19) * 100), 38);
});

test('cada agente cuida do seu assunto, e quem completa a resposta é outro', () => {
  const quem = Object.fromEntries(CONVERSAS.map((c) => [c.id, c.quem]));
  assert.deepEqual(quem, { questao: 'cogui', vestibular: 'quivo', curso: 'nuno', redacao: 'cogui', rotina: 'mico', materia: 'cogui' });
  for (const { id, quem, depois } of CONVERSAS) assert.ok(NOMES[depois[0]] && depois[0] !== quem, id);
});

test('toda resposta do tutor tem fonte: a oficial abre no original, e a inventada diz que é exemplo', () => {
  for (const { id, fonte, origem, corpo: trecho } of CONVERSAS) {
    assert.ok(fonte, id);
    assert.match(trecho, /<mark>/, id);
    assert.match(
      origem,
      /^<a href="https:\/\/(www\.in\.gov\.br|download\.inep\.gov\.br|uspdigital\.usp\.br)\/[^"]+" target="_blank" rel="noopener">|>Exemplo</,
      id,
    );
  }
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  assert.deepEqual(restam(new Date(ANTES)), { d: 0, h: 12, m: 0, s: 0 });
  assert.equal(aberto(new Date(DEPOIS)), false);
  assert.match(texto(em(ANTES, htmlCapa)), /Os 100 primeiros inscritos vão receber/);
  const depois = em(DEPOIS, htmlCapa);
  assert.ok(!/Founder|1ST|15\/01|15 de janeiro|100 primeiros|desconto exclusivo/.test(texto(depois)));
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
  // todo sonho que a pessoa pode escolher tem uma sala cheia
  assert.deepEqual(Object.keys(SALAS), SONHOS);
  for (const [sonho, gente] of Object.entries(SALAS)) assert.equal(gente.length, 7, sonho);
});

test('o Mico é só a cabeça, com no máximo duas mãos redondas, todas do mesmo tamanho', () => {
  for (const nome of nomes) {
    const desenho = mico(nome),
      maos = [...desenho.matchAll(/<circle class="t c" [^>]*r="(\d+)"/g)].map(([, r]) => r);
    assert.equal(desenho.match(/class="cara"/g).length, 1, nome);
    assert.ok(maos.length <= 2 && maos.every((r) => r === '37'), nome);
  }
  assert.ok(!mico('so').includes('<circle'));
});

test('a rolagem é sempre a da página: só o cabeçalho fica preso', async () => {
  const presos = (await fontes('.css')).flatMap(([, css]) =>
    [...css.matchAll(/([^{}]+)\{[^{}]*position:\s*(?:sticky|fixed)/g)].map((m) => m[1].trim().split('\n').at(-1)),
  );
  assert.deepEqual(presos, ['.topo']);
});

test('a capa usa duas letras: uma para tudo e outra só para as contas', async () => {
  const folhas = await fontes('.css'),
    base = folhas.find(([f]) => f === 'landing.css')[1],
    estilos = new Set();
  for (const [, nome, valor] of base.matchAll(/--([\w-]+):\s*(\d{3} [^;]+);/g)) {
    estilos.add(nome);
    assert.match(valor, / Instrument, system-ui, sans-serif$/, `${nome}: ${valor}`);
  }
  const familias = [...base.matchAll(/@font-face\s*\{\s*font-family: (\w+)/g)].map(([, nome]) => nome);
  assert.deepEqual([...new Set(familias)], ['Instrument', 'Formula']);
  for (const [f, css] of folhas) {
    const regras = css.replace(/\/\*[\s\S]*?\*\/|@font-face\s*\{[^}]*\}/g, '');
    for (const [, nome, valor] of regras.matchAll(/[\s;{](font(?:-family|-weight)?):\s*([^;}]+)/g))
      assert.ok(
        estilos.has(valor.match(/^var\(--([\w-]+)\)$/)?.[1]) ||
          /^(font: inherit|font-weight: (400|600|inherit)( !important)?|font-family: var\(--conta\))$/.test(`${nome}: ${valor}`),
        `${f}: ${nome}: ${valor}`,
      );
  }
});

test('a capa não usa emoji: o que é da interface é desenho', async () => {
  for (const [f, conteudo] of [...(await fontes('.js')), ...(await fontes('.css'))])
    assert.ok(!/\p{Extended_Pictographic}/u.test(conteudo), f);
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
  for (const resposta of [{}, {lugar:0,confirmou:true}, {lugar:1}, {lugar:1,confirmou:'sim'}])
    assert.equal(await gravar({}, 'https://exemplo.test', async () => ({ok:true,json:async()=>resposta})),false);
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
  assert.deepEqual(manda({ email: 'ANA@exemplo.com', nome: 'Ana', zap: '11900000000', prova: 'Enem', sonho: 'Direito na USP' }), {
    lugar: 1,
    confirmou: true,
  });
  assert.deepEqual(manda({ email: 'sem arroba' }), { erro: 'email' });
  assert.equal(linhas.length, 3);
  const [, ana, leo] = linhas;
  assert.deepEqual(ana.slice(2, 7), ['ana@exemplo.com', 'Ana', "'11900000000", 'Enem', 'Redação']);
  assert.equal(ana[8], 'https://wa.me/5511900000000');
  assert.deepEqual([linhas[0][10], ana[10]], ['Onde quer chegar', 'Direito na USP']);
  assert.equal(leo[3], '\'=IMPORTXML("x")');
  assert.equal(leo[8], 'mailto:leo@exemplo.com');
  // quem pediu para sair teve a linha apagada, e o número dos outros não se repete
  linhas.splice(1, 1);
  assert.equal(manda({ email: 'bia@exemplo.com' }).lugar, 3);
});

test('cada pessoa recebe um e-mail só, confirmando a pré-inscrição', async () => {
  const { linhas, cartas, manda, script } = await planilha();
  em('2026-12-28T12:00:00-03:00', () => {
    manda({ email: 'ana@exemplo.com' });
    manda({ email: 'ana@exemplo.com', nome: 'Ana' });
  });
  assert.equal(cartas.length, 1);
  assert.equal(linhas[1][9], 'enviada');
  const [{ to, subject, body, htmlBody, inlineImages }] = cartas;
  assert.deepEqual([to, subject], ['ana@exemplo.com', 'Sua pré-inscrição no Prepara está confirmada']);
  for (const t of [body, htmlBody])
    assert.match(t, /Você é um dos primeiros.*Nº\u00a0001\/100.*15 de janeiro.*aviso é automático.*Responde com a palavra sair/s);
  assert.match(htmlBody, /src="cid:mico"/);
  assert.equal(inlineImages.mico.bytes.toString('latin1', 1, 4), 'PNG');
  // a página e a planilha contam as mesmas carteiras
  const carta = (lugar) => em('2026-12-28T12:00:00-03:00', () => vm.runInContext(`carta('ana@exemplo.com', ${lugar}).body`, script));
  assert.match(carta(LUGARES), /A sua carteira Founder/);
  assert.match(carta(LUGARES + 1), new RegExp(`As ${LUGARES} carteiras de Founder já saíram`));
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
