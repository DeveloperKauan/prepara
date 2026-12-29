import assert from 'node:assert/strict';
import test from 'node:test';
import {fonteDefinitivaUfu} from '../prepara/banco.js';
test('UFU: mostra a fonte definitiva só para as questões e a folha correspondentes',()=>{
  const url='https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/b54b25d3e55ecd6033db40a728a21ca1';
  const m={prova:'UFU',ano:2026,fase:1,dia:1,caderno:'2026-2 — Tipo 1',numero:21},r={validade:'UFU_DEFINITIVO_PUBLICADO',fonteGabarito:url};
  assert.equal(fonteDefinitivaUfu(m,r),url);
  const en={...m,numero:16,caderno:'2026-2 — Tipo 1 — Inglês',idioma:'Inglês'};
  assert.equal(fonteDefinitivaUfu(en,r),url);
  const es={...en,numero:17,caderno:'2026-2 — Tipo 1 — Espanhol',idioma:'Espanhol'};
  assert.equal(fonteDefinitivaUfu(es,r),url);
  const fr={...en,caderno:'2026-2 — Tipo 1 — Francês',idioma:'Francês'};
  assert.equal(fonteDefinitivaUfu(fr,r),url);
  assert.equal(fonteDefinitivaUfu({...fr,caderno:es.caderno},r),null);
  assert.equal(fonteDefinitivaUfu({...es,idioma:'Inglês'},r),null);
  for(const delta of [{numero:21},{idioma:'Espanhol'},{idioma:undefined},{caderno:'2026-2 — Tipo 1'}]) assert.equal(fonteDefinitivaUfu({...en,...delta},r),null);
  for (const d of [{prova:'UEL'},{ano:2025},{fase:2},{dia:2},{caderno:'2026-2 — Tipo 2'},{autoral:true}]) assert.equal(fonteDefinitivaUfu({...m,...d},r),null);
  for (const d of [{validade:'PRELIMINAR_NAO_DEFINITIVA'},{fonteGabarito:'https://example.invalid/'},{fonteGabarito:undefined}]) assert.equal(fonteDefinitivaUfu(m,{...r,...d}),null);
});
