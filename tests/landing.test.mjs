import test from 'node:test';
import assert from 'node:assert/strict';
import {exemplo, diagnosticar, landing, semanasAteNovembro, founderAberto, contagem} from '../prepara/landing.js';
import {bank} from '../prepara/demo.js';
import {lerContato, gravar} from '../prepara/lista.js';

test('a questão da capa é a da demonstração, e cada erro tem a sua explicação', () => {
  const q = bank.find(x => x.id === exemplo.id);
  assert.ok(exemplo.texto === q.text);
  assert.deepEqual([...exemplo.opcoes].sort(), q.choices.map(c => c.text).sort());
  assert.equal(exemplo.certa, q.choices[q.correct].text);
  for (const o of exemplo.opcoes.filter(o => o !== exemplo.certa)) assert.ok(exemplo.erros[o]);
});

test('o laudo separa pressa de dúvida e lembra a dica', () => {
  assert.match(diagnosticar('20', 4, false).ritmo, /pressa/);
  assert.match(diagnosticar('20', 30, false).ritmo, /rever/);
  assert.match(diagnosticar('60', 30, true).ritmo, /dica/);
  assert.equal(diagnosticar('60', 1, false).certa, true);
});

test('a capa não anuncia preço, prazo nem vagas que não existem', () => {
  const html = landing({hoje: new Date('2026-12-28T12:00:00Z')});
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes/i.test(html));
  assert.match(html, /200 aprovados<\/b> já fazem parte/);
  assert.equal(semanasAteNovembro(new Date(2026, 11, 28)), 44);
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  const antes = new Date('2027-01-14T12:00:00-03:00'), depois = new Date('2027-01-15T00:00:00-03:00');
  assert.equal(contagem(antes), '0 dias e 12:00:00');
  assert.equal(founderAberto(antes), true);
  assert.equal(founderAberto(depois), false);
  assert.match(landing({hoje: antes}), /id="founder"/);
  assert.ok(!/Founder/.test(landing({hoje: depois})));
});

test('o contato precisa ser um e-mail ou um telefone com DDD', () => {
  assert.equal(lerContato(' Ana@Exemplo.com '), 'ana@exemplo.com');
  assert.equal(lerContato('(11) 90000-0000'), '11900000000');
  for (const ruim of ['', 'ana@', 'ana', '12345', 'liga 11900000000']) assert.equal(lerContato(ruim), null, ruim);
});

test('a lista só confirma quando o servidor confirma', async () => {
  const dados = {contato: 'ana@exemplo.com'};
  assert.equal(await gravar(dados, null, () => { throw Error('não deveria chamar'); }), false);
  assert.equal(await gravar(dados, 'https://exemplo.test', async () => ({ok: false})), false);
  assert.equal(await gravar(dados, 'https://exemplo.test', async () => { throw Error('rede'); }), false);
  assert.equal(await gravar(dados, 'https://exemplo.test', async () => ({ok: true})), true);
});
