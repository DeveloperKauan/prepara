import assert from 'node:assert/strict';
import test from 'node:test';
import {fonteAposRecursosUnesp} from '../prepara/banco.js';
test('gabarito pós-recursos só para a edição, caderno e fonte confirmados', () => {
  const url='https://vestibular.unesp.br/Home/2020/gabarito_apos_recursos_vnsp1901_prova_1a_fase_15nov2019.pdf';
  const m={prova:'Unesp',ano:2020,fase:1,dia:1,caderno:'Conhecimentos Gerais 001 — imprensa V1'};
  const r={validade:'GABARITO_APOS_RECURSOS',fonteGabarito:url};
  assert.equal(fonteAposRecursosUnesp(m,r),url);
  for(const d of [{prova:'UERJ'},{ano:2021},{fase:2},{dia:2},{caderno:'V2'},{autoral:true}])
    assert.equal(fonteAposRecursosUnesp({...m,...d},r),null);
  for(const d of [{validade:'DEFINITIVIDADE_NAO_CONFIRMADA'},{fonteGabarito:undefined},{fonteGabarito:'https://example.invalid/'}])
    assert.equal(fonteAposRecursosUnesp(m,{...r,...d}),null);
});
