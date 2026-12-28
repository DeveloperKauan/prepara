import test, {mock} from 'node:test';
import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {criarWeb} from '../servidor/web.mjs';

const pasta = new URL('../prepara/landing/', import.meta.url);
const capa = f => import(`../prepara/landing/${f}.js`);
const [{htmlTopo, htmlAbertura, ganchos}, {htmlDores, htmlTelas, ajusta}, {htmlGente, htmlConversas, turma}, {htmlFounder}, {htmlDuvidas, htmlFim},
  {htmlJanela}, {bracoInteiro, larguraOmbros, corpo, poses}] =
  await Promise.all(['abertura', 'telas', 'gente', 'founder', 'fim', 'formulario', 'mico'].map(capa));
const {provas, semanasAte, restam, aberto, leEstado} = await capa('dados');
const {depoimentos, equipe, lista, lerEmail, lerZap, gravar} = await capa('lista');

const pagina = () => [htmlTopo(null), htmlAbertura(), htmlDores(), htmlTelas(), htmlGente(), htmlConversas(), htmlFounder(), htmlDuvidas(),
  htmlFim(), htmlJanela()].join('');
const em = (data, fn) => {
  mock.timers.enable({apis: ['Date'], now: new Date(data)});
  try { return fn(); } finally { mock.timers.reset(); }
};

test('as semanas contam até a mesma semana da próxima edição', () => {
  const dezembro = new Date('2026-12-28T12:00:00-03:00');
  assert.equal(semanasAte('Enem', dezembro), 44);
  for (const [nome, p] of Object.entries(provas)) {
    assert.ok(semanasAte(nome, dezembro) > 0, nome);
    assert.match(p.fonte, /^https:\/\//, nome);
  }
});

test('a página não anuncia preço, vaga restante nem promessa de aprovação', () => {
  const html = pagina();
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes|já entraram|garantid|garantimos/i.test(html));
  assert.match(html, /200 aprovados já são da nossa comunidade/);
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
  assert.match(html, /<h1><span class="so-leitor">Descubra por que você estuda tanto e a nota não sobe<\/span><span aria-hidden="true">/);
  assert.equal(html.match(/class="gancho on"/g).length, 1);
  assert.equal(html.match(/class="gancho(?: on)?"/g).length, ganchos.length);
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  const antes = '2027-01-14T12:00:00-03:00', depois = '2027-01-15T00:00:00-03:00';
  assert.deepEqual(restam(new Date(antes)), {d: 0, h: 12, m: 0, s: 0});
  assert.equal(aberto(new Date(depois)), false);
  assert.match(em(antes, htmlFounder), /Os 500 primeiros viram Founder/);
  assert.equal(em(depois, htmlFounder), '');
  assert.ok(!/15\/01/.test(em(depois, pagina)));
});

test('a foto da turma tem 200 aprovados e um lugar, em qualquer tela', () => {
  for (const largura of [320, 390, 768, 1366, 2560]) {
    const usos = html => html.match(/<use href="#mico-(\w+)"/g);
    const falta = usos(turma(largura).html), entrou = usos(turma(largura, true).html);
    assert.equal(falta.length, 201, largura);
    assert.equal(falta.filter(u => u.includes('vaga')).length, 1, largura);
    assert.equal(entrou.length, 201, largura);
    assert.ok(!entrou.some(u => u.includes('vaga')), largura);
  }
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

test('a rolagem é sempre a da página: só o cabeçalho fica preso', async () => {
  let presos = [];
  for (const f of await readdir(pasta)) if (f.endsWith('.css'))
    presos = presos.concat((await readFile(new URL(f, pasta), 'utf8')).match(/[^{}]+\{[^{}]*position:\s*(?:sticky|fixed)/g) ?? []);
  assert.equal(presos.length, 1);
  assert.match(presos[0], /\.topo \{/);
});

test('quando o dia encolhe, a semana se ajeita sem mexer no total nem no domingo', () => {
  const soma = s => s.reduce((a, b) => a + b, 0);
  for (const m of [20, 40, 60, 80, 100]) {
    assert.equal(ajusta(m)[2], m);
    assert.equal(ajusta(m)[6], 0);
    assert.equal(soma(ajusta(m)), 270, m);
    assert.ok(ajusta(m).every(v => v >= 0));
  }
});

test('a resposta do tutor leva à fonte oficial', () => {
  assert.match(htmlTelas(), /<a href="https:\/\/www\.in\.gov\.br\/[^"]+" target="_blank" rel="noopener">/);
});

test('depoimento só aparece quando existe, e exemplo não entra na página publicada', () => {
  assert.equal(htmlConversas(), '');
  assert.equal(lista.previa, false);
  const nome = 'Ana <b>';
  depoimentos.push({nome, detalhe: 'passou', medo: 'Não dá tempo', mensagens: [['oi', '21:47']]});
  equipe.push({nome, detalhe: 'corrige redação', exemplo: true});
  try {
    const html = htmlConversas();
    assert.ok(!html.includes(nome));
    assert.equal(html.split('>Exemplo<').length, 2);
  } finally { depoimentos.length = equipe.length = 0; }
});

test('quem já usou o app volta por onde parou', () => {
  assert.match(htmlTopo(['painel', 'Continuar estudando']), /href="#painel"><span>Continuar estudando</);
});

test('o e-mail aceita jeito de digitar, e desconfia de engano comum', () => {
  assert.deepEqual(lerEmail(' Ana@Exemplo.com '), {email: 'ana@exemplo.com'});
  assert.deepEqual(lerEmail('ana@gmial.com'), {email: 'ana@gmial.com', sugestao: 'ana@gmail.com'});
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
  const dados = {email: 'ana@exemplo.com'}, url = 'https://exemplo.test';
  assert.equal(await gravar(dados, null, () => { throw Error('não deveria chamar'); }), false);
  assert.equal(await gravar(dados, url, async () => ({ok: false})), false);
  assert.equal(await gravar(dados, url, async () => { throw Error('rede'); }), false);
  assert.equal(await gravar(dados, url, async () => ({ok: true, json: async () => ({erro: 'gravar'})})), false);
  assert.equal(await gravar(dados, url, async () => ({ok: true, json: async () => { throw Error('página de erro'); }})), false);
  assert.deepEqual(await gravar(dados, url, async () => ({ok: true, json: async () => ({lugar: 37})})), {lugar: 37});
});

test('a planilha guarda uma linha por pessoa, devolve o lugar e não aceita fórmula', async () => {
  const linhas = [];
  const alcance = (l, c, h = 1) => ({
    setFontWeight() {},
    getValues: () => Array.from({length: h}, (_, i) => [linhas[l - 1 + i]?.[c - 1] ?? '']),
    setValues: ([v]) => { linhas[l - 1] = [...v]; },
    setValue: v => { linhas[l - 1][c - 1] = v; },
    setRichTextValue: v => { linhas[l - 1][c - 1] = v; },
  });
  const aba = {getLastRow: () => linhas.length, appendRow: v => linhas.push(v), setFrozenRows() {}, getRange: alcance};
  const link = {setText: () => link, setLinkUrl: url => ({build: () => url})};
  const google = vm.createContext({
    LockService: {getScriptLock: () => ({waitLock() {}, releaseLock() {}})},
    SpreadsheetApp: {getActiveSpreadsheet: () => ({getSheets: () => [aba]}), newRichTextValue: () => link},
    ContentService: {MimeType: {}, createTextOutput: t => ({setMimeType: () => JSON.parse(t)})},
  });
  vm.runInContext(await readFile(new URL('../servidor/lista-de-espera.gs', import.meta.url), 'utf8'), google);
  const manda = d => google.doPost({postData: {contents: JSON.stringify(d)}});

  assert.deepEqual(manda({email: 'ana@exemplo.com', marcou: 'AC'}), {lugar: 1});
  assert.deepEqual(manda({email: 'leo@exemplo.com', nome: '=IMPORTXML("x")'}), {lugar: 2});
  assert.deepEqual(manda({email: 'ANA@exemplo.com', nome: 'Ana', zap: '11900000000', prova: 'Enem'}), {lugar: 1});
  assert.deepEqual(manda({email: 'sem arroba'}), {erro: 'email'});
  assert.equal(linhas.length, 3);
  const [, ana, leo] = linhas;
  assert.deepEqual([ana[2], ana[3], ana[4], ana[5], ana[7]], ['ana@exemplo.com', 'Ana', "'11900000000", 'Enem', 'Erra a mesma coisa, Larga o cronograma']);
  assert.equal(ana[9], 'https://wa.me/5511900000000');
  assert.equal(leo[3], '\'=IMPORTXML("x")');
  assert.equal(leo[9], 'mailto:leo@exemplo.com');
});

test('dor guardada que não existe mais entre as opções não vale', () => {
  assert.deepEqual(leEstado('{"marcou":["A","Z"],"nome":"Ana"}'), {marcou: ['A'], nome: 'Ana'});
  for (const ruim of [null, '', '{"marcou":', 'null', '{"marcou":"A"}']) assert.deepEqual(leEstado(ruim), {marcou: []});
});

test('o servidor entrega cada arquivo da capa, e o HTML liga todas as folhas dela', async () => {
  const arquivos = await readdir(pasta), html = await readFile(new URL('../index.html', pasta), 'utf8');
  const web = await criarWeb();
  await new Promise(pronto => web.listen(0, '127.0.0.1', pronto));
  const base = `http://127.0.0.1:${web.address().port}`;
  try {
    for (const f of arquivos) assert.equal((await fetch(`${base}/landing/${f}`)).status, 200, f);
    for (const f of arquivos.filter(f => f.endsWith('.css'))) {
      assert.ok(html.includes(`href="landing/${f}" data-de="capa" media="not all"`), f);
      for (const [, fonte] of (await readFile(new URL(f, pasta), 'utf8')).matchAll(/url\(\.\.\/(assets\/[^)]+)\)/g))
        assert.equal((await fetch(`${base}/${fonte}`)).status, 200, fonte);
    }
  } finally { web.closeAllConnections(); web.close(); }
});
