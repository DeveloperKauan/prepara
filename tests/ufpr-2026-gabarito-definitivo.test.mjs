import assert from 'node:assert/strict';
import test from 'node:test';
import {fonteDefinitivaUfpr} from '../prepara/banco.js';
test('UFPR: consolidação definitiva só no caderno geral de 2026, na ordem publicada pela banca',()=>{
  const url='https://servicos.nc.ufpr.br/documentos/ps2026/provas/definitivo/Geral.pdf';
  const m={prova:'UFPR',ano:2026,fase:1,dia:1,caderno:'Geral (ordem publicada)'},r={validade:'GABARITO_DEFINITIVO',fonteGabarito:url};
  assert.equal(fonteDefinitivaUfpr(m,r),url);
  for (const d of [{prova:'UFU'},{ano:2025},{fase:2},{dia:2},{caderno:'Caderno do candidato'},{autoral:true}]) assert.equal(fonteDefinitivaUfpr({...m,...d},r),null);
  for (const d of [{validade:'PRELIMINAR_NAO_DEFINITIVA'},{fonteGabarito:'https://example.invalid/'},{fonteGabarito:undefined}]) assert.equal(fonteDefinitivaUfpr(m,{...r,...d}),null);
});
