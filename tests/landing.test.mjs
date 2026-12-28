import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import {exemplo} from '../prepara/landing.js';
import {lerContato, gravar} from '../prepara/lista.js';

const base = new URL('../servidor/questoes/', import.meta.url);
const banco = [];
for (const nome of await readdir(base))
  if (!nome.startsWith('figuras-')) banco.push(...JSON.parse(await readFile(new URL(nome, base), 'utf8')));

test('a questão da capa é a mesma do banco', () => {
  const q = banco.find(x => x.meta.id === exemplo.id);
  assert.ok(q && !q.meta.autoral);
  assert.equal(q.texto.replace(/\s+/g, ' '), exemplo.texto + ' ' + exemplo.pergunta);
  assert.deepEqual(q.opcoes, exemplo.opcoes);
  assert.equal(q.resolucao.alternativa, exemplo.certa);
  assert.deepEqual([q.inicio, q.dica1, q.dica2], exemplo.dicas.map(d => d[1]));
  assert.equal(q.resolucao.explicacao, exemplo.resolucao);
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
