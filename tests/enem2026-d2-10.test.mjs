import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Enem 2026 C7: dez questões completas recuperadas individualmente',async t=>{
 const s=await criarWeb();t.after(()=>s.close());s.listen(0,'127.0.0.1');await once(s,'listening');
 const base='http://127.0.0.1:'+s.address().port+'/v1/questoes';
 for(const [id,numero,key,fig] of [["0d07f1fc78b5004921",101,"C","5cd69347860e8a2876d60e1f"],["75d624d470c752d262",104,"D","e3020754ad5ef4a9def8f3f6"],["325c8b5758fd7cb54b",105,"E","4812b220999967c1835aa063"],["b4b52758f16dc6e2a1",113,"E","0a2669de8ea33d877b0e4fe4"],["753a3639264cd818a4",115,"B","4410742fe539fd9f88216033"],["ee68b2fe722324cf01",118,"D","ea9d04ebc2d038cb36dd66a2"],["800a980e3e71cd328c",120,"C","e59ea39c97413501a33d0d98"],["b76d50ddcae56243b5",127,"A","f65bda5560554704154b3138"],["4874a1be2d99c62563",154,"E","2731698defc090e9f7cc1a5d"],["73503130c4b381077d",176,"B","6e7afd2c1d0e3e57eb5e0a3d"]]){
  const p={prova:'Enem',ano:2026,dia:2,caderno:'C7-Azul',q:numero,origem:'Prova'};
  const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);const {total,questao:q}=await r.json();assert.equal(total,1);
  assert.equal(q.meta.id,id);assert.equal(q.opcoes,undefined);assert.equal(q.opcoesNaImagem,'ABCDE');assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao&&q.meta.materia&&q.meta.tema);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  assert.equal(q.figuras.length,1);assert.ok(q.figuras[0].inteira&&q.figuras[0].alt);assert.equal(q.figuras[0].id,fig);
  const im=await fetch(base+'/imagem/'+fig);assert.equal(im.status,200);assert.equal(Buffer.from(await im.arrayBuffer()).toString('ascii',8,12),'WEBP');
  const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,key);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
  assert.equal((await(await fetch(base+'?'+new URLSearchParams({...p,origem:'',tipo:'Catálogo'}))).json()).total,0);
 }
});
