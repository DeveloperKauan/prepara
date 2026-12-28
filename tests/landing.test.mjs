import test, {mock} from 'node:test';
import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import {criarWeb} from '../servidor/web.mjs';

// Os módulos da capa perguntam ao navegador o tamanho da tela e se a pessoa prefere menos movimento.
globalThis.matchMedia = () => ({matches: false});
const capa = f => import(`../prepara/landing/${f}.js`);
const [{htmlRua, htmlFita}, {htmlPilha}, {htmlCelular}, {htmlGente, htmlConversas}, {htmlFounder}, {htmlFaq, htmlFim}, {htmlPlano}] =
  await Promise.all(['landing', 'pilha', 'celular', 'gente', 'founder', 'fim', 'plano'].map(capa));
const {passos, provas, semanasAte, semanaDe, conta, restam, aberto, leEstado} = await capa('dados');
const {depoimentos, equipe, lista, lerContato, gravar} = await capa('lista');

const dezembro = new Date('2026-12-28T12:00:00-03:00');
const pagina = () => [htmlRua(null), htmlPilha, htmlCelular, htmlGente(), htmlConversas(), htmlFounder(), htmlFaq(), htmlFim(),
  htmlFita(), htmlPlano()].join('');
const em = (data, fn) => {
  mock.timers.enable({apis: ['Date'], now: new Date(data)});
  try { return fn(); } finally { mock.timers.reset(); }
};

test('as semanas contam até a mesma semana da próxima edição', () => {
  assert.equal(semanasAte('Enem', dezembro), 44);
  assert.deepEqual(conta({prova: 'Enem', tempo: '1 hora'}, dezembro), {semanas: 44, horas: 264});
  for (const [nome, p] of Object.entries(provas)) {
    assert.ok(semanasAte(nome, dezembro) > 0, nome);
    assert.match(p.fonte, /^https:\/\//, nome);
  }
});

test('a semana começa pelo que mais derruba, cabe no tempo e não repete assunto', () => {
  const [prova, tempo, trava] = passos.map(p => p.op.map(([o]) => o));
  for (const t of trava) for (const m of tempo) for (const p of prova) {
    const semana = semanaDe({prova: p, tempo: m, trava: t});
    assert.equal(semana.length, 6);
    assert.equal(new Set(semana.map(d => d.o)).size, 6, t);
    assert.equal(new Set(semana.map(d => d.m)).size, 1);
  }
  assert.equal(semanaDe({trava: 'Humanas'})[0].o, 'Era Vargas');
  assert.equal(semanaDe({prova: 'Fuvest'})[5].o, 'Prova da Fuvest');
});

test('a página não anuncia preço, vaga restante nem promessa de aprovação', () => {
  const html = pagina();
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes|já entraram|garantid|garantimos/i.test(html));
  assert.match(html, /<b>200<\/b> da nossa comunidade/);
  assert.match(html, /sem cadastro e sem cartão/);
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  const antes = '2027-01-14T12:00:00-03:00', depois = '2027-01-15T00:00:00-03:00';
  assert.deepEqual(restam(new Date(antes)), {d: 0, h: 12, m: 0, s: 0});
  assert.equal(aberto(new Date(depois)), false);
  assert.match(em(antes, pagina), /Só os 500 primeiros viram Founder/);
  assert.ok(!/Founder|15\/01/.test(em(depois, pagina)));
});

test('a resposta do tutor leva à fonte oficial', () => {
  assert.match(htmlCelular, /<a href="https:\/\/www\.in\.gov\.br\/[^"]+" target="_blank" rel="noopener">/);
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
  assert.match(htmlRua(['painel', 'Continuar estudando']), /<a class="data" href="#painel">Continuar estudando<\/a>/);
});

test('o contato precisa ser um e-mail ou um telefone com DDD', () => {
  assert.equal(lerContato(' Ana@Exemplo.com '), 'ana@exemplo.com');
  assert.equal(lerContato('(11) 90000-0000'), '11900000000');
  for (const ruim of ['', 'ana@', 'ana', '12345', 'liga 11900000000']) assert.equal(lerContato(ruim), null, ruim);
});

test('a lista só confirma quando o servidor confirma', async () => {
  const dados = {contato: 'ana@exemplo.com'}, url = 'https://exemplo.test';
  assert.equal(await gravar(dados, null, () => { throw Error('não deveria chamar'); }), false);
  assert.equal(await gravar(dados, url, async () => ({ok: false})), false);
  assert.equal(await gravar(dados, url, async () => { throw Error('rede'); }), false);
  assert.deepEqual(await gravar(dados, url, async () => ({ok: true, json: async () => ({founder: false})})), {founder: false});
  assert.deepEqual(await gravar(dados, url, async () => ({ok: true, json: async () => { throw Error('sem corpo'); }})), {});
});

test('resposta guardada que não existe mais entre as opções não vale', () => {
  assert.deepEqual(leEstado('{"prova":"Enem","tempo":"5 horas","nome":"Ana"}'), {prova: 'Enem', nome: 'Ana'});
  for (const ruim of [null, '', '{"prova":', 'null']) assert.deepEqual(leEstado(ruim), {});
});

test('o servidor entrega cada arquivo da capa, e o HTML liga todas as folhas dela', async () => {
  const pasta = new URL('../prepara/landing/', import.meta.url), arquivos = await readdir(pasta);
  const html = await readFile(new URL('../index.html', pasta), 'utf8');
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
