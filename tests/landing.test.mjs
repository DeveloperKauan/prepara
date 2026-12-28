import test from 'node:test';
import assert from 'node:assert/strict';
import {landing, prints, banca, preenchidas, founderAberto} from '../prepara/landing.js';
import {questoes, corrigir, semanaDe, semanasAte, quando, perda, agentes, respostaDaRotina, contagem} from '../prepara/landing-dados.js';
import {bank} from '../prepara/demo.js';
import {depoimentos, equipe, lerContato, gravar} from '../prepara/lista.js';

const dezembro = new Date('2026-12-28T12:00:00-03:00');

test('cada questão da capa é a da demonstração, e cada distrator tem o seu motivo', () => {
  assert.equal(Object.keys(questoes).length, 6);
  for (const q of Object.values(questoes)) {
    const original = bank.find(x => x.id === q.id);
    assert.equal(q.texto, original.text);
    assert.deepEqual([...q.opcoes].sort(), original.choices.map(c => c.text).sort());
    assert.equal(q.certa, original.choices[original.correct].text);
    assert.deepEqual(Object.keys(q.motivos).sort(), q.opcoes.filter(o => o !== q.certa).sort());
  }
});

test('o mesmo erro ou acerto muda conforme a certeza', () => {
  const titulo = (escolha, certeza) => corrigir('porcentagem', escolha, certeza).titulo;
  assert.equal(titulo('55', 'certeza'), 'Erro teimoso');
  assert.equal(titulo('55', 'duvida'), 'Faltou um passo');
  assert.equal(titulo('55', 'chute'), 'Matéria nova');
  assert.equal(titulo('60', 'certeza'), 'Domina');
  assert.equal(titulo('60', 'duvida'), 'Quase sua');
  assert.equal(titulo('60', 'chute'), 'Sorte');
  assert.equal(corrigir('porcentagem', '60', 'chute').letra, 'C');
});

test('a segunda-feira só é preenchida pela questão respondida', () => {
  assert.equal(semanaDe()[0].tarefa, '');
  const laudo = corrigir('ecologia', 'Sapo', 'chute');
  const [segunda, , quarta] = semanaDe({prova: 'Fuvest', tempo: '20 min', tema: 'ecologia', laudo});
  assert.equal(segunda.tarefa, laudo.tarefa);
  assert.equal(segunda.min, 20);
  assert.match(quarta.tarefa, /da Fuvest/);
});

test('as semanas contam até a mesma semana da próxima edição', () => {
  assert.equal(semanasAte('Enem', dezembro), 44);
  assert.deepEqual(perda({prova: 'Enem', tempo: '1 hora', sabe: 4}, dezembro), {total: 44, perdidas: 18, sobram: 26, horas: 126});
  assert.equal(quando(dezembro), 'em 2027');
  assert.equal(quando(new Date('2027-02-01T12:00:00-03:00')), 'este ano');
});

test('a capa não anuncia preço nem vagas que não existem', () => {
  const html = landing({hoje: dezembro});
  assert.ok(!/R\$\s?\d+\s*(por mês|\/mês)|últimas vagas|vagas restantes|já entraram/i.test(html));
  assert.match(html, /200 <\/span>aprovados da comunidade/);
  assert.equal(new Set(preenchidas.map(String)).size, 200);
});

test('toda resposta de agente leva à fonte', () => {
  for (const a of agentes) {
    const {fonte} = a.resposta ? a : respostaDaRotina();
    assert.ok(fonte.trecho[1] && fonte.titulo && fonte.timbre && fonte.abrir, a.id);
    assert.ok(fonte.ir || /^(#questoes\/|https:\/\/www\.in\.gov\.br\/)/.test(fonte.url), a.id);
  }
  assert.match(respostaDaRotina({tema: 'ecologia', escolha: 'Sapo', certeza: 'chute'}).fonte.trecho.join(''), /“Sapo”, no chute/);
});

test('depoimento só aparece quando existe, e exemplo não entra na página publicada', () => {
  assert.equal(prints([]) + banca([]), '');
  assert.ok([...depoimentos, ...equipe].every(d => !d.exemplo));
  const d = {nome: 'Ana <b>', detalhe: 'passou', mensagens: [['oi', '21:47']], aula: 'Redação', credencial: 'dez anos'};
  for (const bloco of [prints, banca]) {
    assert.match(bloco([{...d, exemplo: true}]), /<mark>Exemplo<\/mark>/);
    assert.ok(!/Exemplo|Ana <b>/.test(bloco([d])));
  }
});

test('a oferta de Founder conta até 15/01 e some depois', () => {
  const antes = new Date('2027-01-14T12:00:00-03:00'), depois = new Date('2027-01-15T00:00:00-03:00');
  assert.equal(contagem(antes), '0 dias e 12:00:00');
  assert.equal(founderAberto(antes), true);
  assert.equal(founderAberto(depois), false);
  assert.match(landing({hoje: antes}), /id="founder"/);
  assert.ok(!/Founder|15\/01/.test(landing({hoje: depois})));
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
