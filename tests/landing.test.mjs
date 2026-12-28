import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { criarWeb } from '../servidor/web.mjs';

const pasta = new URL('../prepara/landing/', import.meta.url);
const capa = (f) => import(`../prepara/landing/${f}.js`);
const [
  { htmlTopo, htmlAbertura, ganchos },
  { htmlTelas, ajusta },
  { htmlSala, relogio },
  { htmlConversas },
  { htmlDuvidas, htmlFim },
  { htmlJanela },
  { bracoInteiro, larguraOmbros, corpo, poses, MAOS, PE },
  { CENAS },
  { GESTOS },
  { molas },
  { htmlFilme },
] = await Promise.all(
  ['abertura', 'telas', 'sala', 'conversas', 'fim', 'formulario', 'mico', 'founder', 'vivo', 'movimento', 'filme'].map(
    capa,
  ),
);
const { restam, aberto, leEstado } = await capa('dados');
const { depoimentos, equipe, lista, lerEmail, lerZap, gravar } = await capa('lista');

const pagina = () =>
  [
    htmlTopo(null),
    htmlAbertura(),
    htmlTelas(),
    htmlSala(),
    htmlConversas(),
    htmlDuvidas(),
    htmlFim(),
    htmlJanela(),
    htmlFilme(),
  ].join('');
// o que a pessoa lê, sem os desenhos nem as marcas em volta de cada palavra
const texto = (html) => html.replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, '');
const em = (data, fn) => {
  mock.timers.enable({ apis: ['Date'], now: new Date(data) });
  try {
    return fn();
  } finally {
    mock.timers.reset();
  }
};
const fontes = async (tipo) =>
  Promise.all(
    (await readdir(pasta))
      .filter((f) => f.endsWith(tipo))
      .map(async (f) => [f, await readFile(new URL(f, pasta), 'utf8')]),
  );

test('a página não anuncia preço, vaga restante nem promessa de aprovação', () => {
  const html = pagina();
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes|já entraram|garantid|garantimos/i.test(html));
  assert.match(texto(html), /200 aprovados já são da nossa comunidade/);
});

test('todo caminho da página leva à lista de espera', () => {
  const html = em('2026-12-28T12:00:00-03:00', pagina);
  assert.equal(html.match(/<form class="lista"/g).length, 4);
  assert.match(htmlAbertura(), /type="email".*Entrar na lista de espera/s);
  assert.ok(!/href="#(?:painel|questoes|diagnostico)"/.test(html));
});

test('a abertura troca de gancho, e quem usa leitor de tela ouve uma frase só', () => {
  const html = htmlAbertura();
  assert.ok(ganchos.length >= 5);
  for (const [linha1, linha2, pose] of ganchos) {
    assert.ok(`você ${linha1}`.length <= 20 && linha2.length <= 20, linha1);
    assert.ok(poses[pose], pose);
  }
  assert.match(
    html,
    /<h1><span class="so-leitor">Descubra por que você estuda tanto e a nota não sobe<\/span><span aria-hidden="true">/,
  );
  assert.equal(html.match(/class="gancho on"/g).length, 1);
  assert.equal(html.match(/class="gancho(?: on)?"/g).length, ganchos.length);
});

test('o filme só é baixado quando a pessoa pede, termina no e-mail e sai da página com a oferta de Founder', () => {
  em('2026-12-28T12:00:00-03:00', () => {
    assert.match(
      htmlAbertura(),
      /<button type="button" class="fi-ver" data-filme>.*<span class="so-leitor">Ver em 1 minuto<\/span>/,
    );
    const html = htmlFilme();
    assert.match(html, /<video playsinline preload="none"><\/video>/);
    assert.match(html, /class="fi-fim" tabindex="-1">.*<form class="lista"/s);
    // o vídeo não tem fala, então a descrição conta o que aparece nele
    assert.match(html, /aria-describedby="fi-conta">\s*<p class="so-leitor" id="fi-conta">Vídeo com música e sem fala/);
  });
  em('2027-01-15T00:00:00-03:00', () => assert.ok(!/data-filme|<video/.test(pagina())));
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  const antes = '2027-01-14T12:00:00-03:00',
    depois = '2027-01-15T00:00:00-03:00';
  assert.deepEqual(restam(new Date(antes)), { d: 0, h: 12, m: 0, s: 0 });
  assert.equal(aberto(new Date(depois)), false);
  assert.match(texto(em(antes, htmlFim)), /Os 500 primeiros viram Founder/);
  assert.ok(!/viram Founder|15\/01/.test(texto(em(depois, pagina))));
  assert.match(em(depois, htmlFim), /<form class="lista"/);
});

test('cada benefício de Founder tem uma cena, e o Mico sabe fazer tudo o que ela pede', () => {
  const html = em('2027-01-14T12:00:00-03:00', htmlFim);
  assert.equal(CENAS.length, 6);
  assert.equal(html.match(/data-cena="/g).length, CENAS.length);
  assert.equal(html.match(/aria-current="true"/g).length, 1);
  for (const { diz, atos } of CENAS) {
    assert.ok(html.includes(`<span>${diz}</span>`), diz);
    assert.ok(poses[atos[0][1]], diz);
    for (const [, ato] of atos)
      assert.ok(poses[ato] || GESTOS[ato.slice(1)] || /^~[\d.]+$/.test(ato), `${diz}: ${ato}`);
  }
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
  assert.equal(html.match(/<li class="lugar/g).length, 12);
  assert.equal(html.match(/<time>0:00:00<\/time>/g).length, 1);
  assert.match(html, /Só o seu cronômetro é de verdade/);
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
  for (const [nome, { dedos, frente = [] }] of Object.entries({ ...MAOS, pé: PE }))
    assert.equal(dedos.length + frente.length, 4, nome);
  for (const [nome, { tipoE = 'solta', tipoD = 'solta' }] of Object.entries(poses))
    assert.ok(MAOS[tipoE] && MAOS[tipoD], nome);
});

test('a rolagem é sempre a da página: só o cabeçalho e a barra ficam presos', async () => {
  const presos = (await fontes('.css')).flatMap(([, css]) =>
    [...css.matchAll(/([^{}]+)\{[^{}]*position:\s*(?:sticky|fixed)/g)].map((m) => m[1].trim().split('\n').at(-1)),
  );
  assert.deepEqual(presos.sort(), ['.barra', '.topo']);
});

test('a capa usa duas fontes, nos cinco tamanhos do começo da folha', async () => {
  for (const [f, css] of await fontes('.css')) {
    const regras = css.replace(/\/\*[\s\S]*?\*\/|@font-face\s*\{[^}]*\}|\.placa\s*\{[^}]*\}/g, '');
    for (const [, nome, valor] of regras.matchAll(/[\s;{](font(?:-family|-size|-weight)?):\s*([^;}]+)/g))
      assert.match(
        `${nome}: ${valor}`,
        /^(font: (var\(--(t1|t2|t3|corpo|mini)\)|inherit)|font-weight: (700|inherit))$/,
        `${f}: ${nome}: ${valor}`,
      );
    for (const [, valor] of regras.matchAll(/--(?:t[123]|corpo|mini):\s*([^;]+);/g))
      assert.match(valor, /Rubik, sans-serif$|Jakarta, system-ui, sans-serif$/, valor);
  }
});

test('a capa não usa emoji: o que é da interface é desenho', async () => {
  for (const [f, texto] of [...(await fontes('.js')), ...(await fontes('.css'))])
    assert.ok(!/\p{Extended_Pictographic}/u.test(texto), f);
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

test('uma dor está sempre aberta, e a resposta do tutor leva à fonte oficial', () => {
  const html = htmlTelas();
  assert.equal(html.match(/aria-expanded="true"/g).length, 1);
  assert.equal(html.match(/aria-expanded="false"/g).length, 4);
  assert.match(html, /<a href="https:\/\/www\.in\.gov\.br\/[^"]+" target="_blank" rel="noopener">/);
});

test('depoimento só aparece quando existe, e exemplo não entra na página publicada', () => {
  assert.equal(htmlConversas(), '');
  assert.ok(!htmlDuvidas().includes('Quem faz o Prepara?'));
  assert.equal(lista.previa, false);
  const nome = 'Ana <b>';
  depoimentos.push({ nome, detalhe: 'passou', medo: 'Não dá tempo', mensagens: [['oi', '21:47']], exemplo: true });
  equipe.push({ nome, detalhe: 'corrige redação', exemplo: true });
  try {
    const html = htmlConversas() + htmlDuvidas();
    assert.ok(!html.includes(nome));
    assert.equal(html.split('>Exemplo<').length, 3);
  } finally {
    depoimentos.length = equipe.length = 0;
  }
});

test('quem já usou o app volta por onde parou', () => {
  assert.match(htmlTopo(['painel', 'Continuar estudando']), /href="#painel"><span>Continuar estudando</);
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
  assert.deepEqual(manda({ email: 'ana@exemplo.com', marcou: 'AC' }), { lugar: 1, confirmou: true });
  assert.deepEqual(manda({ email: 'leo@exemplo.com', nome: '=IMPORTXML("x")' }), { lugar: 2, confirmou: true });
  assert.deepEqual(manda({ email: 'ANA@exemplo.com', nome: 'Ana', zap: '11900000000', prova: 'Enem' }), {
    lugar: 1,
    confirmou: true,
  });
  assert.deepEqual(manda({ email: 'sem arroba' }), { erro: 'email' });
  assert.equal(linhas.length, 3);
  const [, ana, leo] = linhas;
  assert.deepEqual(
    [ana[2], ana[3], ana[4], ana[5], ana[7]],
    ['ana@exemplo.com', 'Ana', "'11900000000", 'Enem', 'Erra a mesma coisa, Larga o cronograma'],
  );
  assert.equal(ana[9], 'https://wa.me/5511900000000');
  assert.equal(leo[3], '\'=IMPORTXML("x")');
  assert.equal(leo[9], 'mailto:leo@exemplo.com');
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
  assert.equal(linhas[1][10], 'enviada');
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
    linhas.map((l) => l[10]),
    ['Confirmação', 'pendente', 'pendente'],
  );
  Object.assign(google, { cota: 100, recusa: 'leo@exemplo.com' });
  assert.deepEqual(manda({ email: 'bia@exemplo.com' }), { lugar: 3, confirmou: true });
  assert.deepEqual(
    cartas.map((c) => c.to),
    ['bia@exemplo.com', 'ana@exemplo.com'],
  );
  assert.deepEqual(
    linhas.map((l) => l[10]),
    ['Confirmação', 'enviada', 'não saiu', 'enviada'],
  );
  script.mandaPendentes();
  assert.equal(cartas.length, 2);
});

test('dor guardada que não existe mais entre as opções não vale', () => {
  assert.deepEqual(leEstado('{"marcou":["A","Z"],"nome":"Ana"}'), { marcou: ['A'], nome: 'Ana' });
  for (const ruim of [null, '', '{"marcou":', 'null', '{"marcou":"A"}'])
    assert.deepEqual(leEstado(ruim), { marcou: [] });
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

test('o servidor entrega o filme em pedaços, que é como o iPhone pede', async () => {
  const web = await criarWeb();
  await new Promise((pronto) => web.listen(0, '127.0.0.1', pronto));
  const base = `http://127.0.0.1:${web.address().port}/assets/filme`;
  const pede = async (arquivo, range) => {
    const r = await fetch(`${base}${arquivo}.mp4`, { headers: range ? { range } : {} });
    return { r, corpo: Buffer.from(await r.arrayBuffer()), faixa: r.headers.get('content-range') };
  };
  try {
    for (const [arquivo, limite] of [
      ['', 10e6],
      ['-leve', 6e6],
    ]) {
      const inteiro = await pede(arquivo);
      assert.deepEqual(
        [inteiro.r.status, inteiro.r.headers.get('content-type'), inteiro.r.headers.get('accept-ranges')],
        [200, 'video/mp4', 'bytes'],
      );
      // o começo do arquivo traz o índice, então o filme toca antes de chegar inteiro
      assert.ok(inteiro.corpo.indexOf('moov') < inteiro.corpo.indexOf('mdat'), arquivo);
      assert.ok(inteiro.corpo.length < limite, `filme${arquivo}.mp4 pesa ${inteiro.corpo.length}`);
      // a barra de andar usa a duração escrita em filme.js, e ela precisa ser a do arquivo
      const cabeca = inteiro.corpo.indexOf('mvhd'),
        dura = inteiro.corpo.readUInt32BE(cabeca + 20) / inteiro.corpo.readUInt32BE(cabeca + 16),
        barra = em('2026-12-28T12:00:00-03:00', htmlFilme).match(/class="fi-anda"[^>]* max="(\d+)"/)[1];
      assert.ok(Math.abs(dura - barra) < 0.1, `filme${arquivo}.mp4 dura ${dura} e a barra vai até ${barra}`);
      const n = inteiro.corpo.length;
      for (const [range, de, ate] of [
        ['bytes=0-1', 0, 1],
        ['bytes=1000-1999', 1000, 1999],
        [`bytes=${n - 10}-`, n - 10, n - 1],
        ['bytes=-5', n - 5, n - 1],
        [`bytes=${n - 3}-${n + 50}`, n - 3, n - 1],
      ]) {
        const { r, corpo, faixa } = await pede(arquivo, range);
        assert.deepEqual([r.status, faixa], [206, `bytes ${de}-${ate}/${n}`], range);
        assert.ok(corpo.equals(inteiro.corpo.subarray(de, ate + 1)), range);
      }
      const { r, faixa } = await pede(arquivo, `bytes=${n}-`);
      assert.deepEqual([r.status, faixa], [416, `bytes */${n}`]);
      assert.equal((await pede(arquivo, 'linhas=1-2')).r.status, 200);
    }
  } finally {
    web.closeAllConnections();
    web.close();
  }
});
