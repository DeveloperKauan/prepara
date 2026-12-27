import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Banco público abre diretamente, filtra e separa enunciado de resolução',async t=>{
  const s=await criarWeb();
  t.after(()=>s.close());
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const base='http://127.0.0.1:'+s.address().port;
  const banco=base+'/v1/questoes';
  async function ler(params={}){
    const r=await fetch(banco+'?'+new URLSearchParams(params));
    assert.equal(r.status,200);
    const d=await r.json();
    assert.doesNotMatch(JSON.stringify(d),/"(resolucao|alternativa|explicacao|validade)":/);
    return d;
  }
  const {tipos,total,questao:q}=await ler();
  assert.deepEqual(tipos.map(x=>x.total),[3719,25,113,98,2449]);
  assert.equal(total,3719);
  assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
  const r=await (await fetch(banco+'/'+q.meta.id+'/resolucao')).json();
  assert.ok(r.explicacao&&Array.from('ABCDE').includes(r.alternativa));
  assert.deepEqual((await Promise.all(['Enem','Fuvest','Provão Paulista','Unicamp','Prepara']
    .map(prova=>ler({prova})))).map(x=>x.total),[1145,548,1760,147,119]);
  const {questao:enem}=await ler({prova:'Enem',ano:2026});
  assert.equal(enem.opcoesNaImagem,'ABCDE');
  assert.equal(enem.opcoes,undefined);
  assert.ok(enem.figuras.some(f=>f.inteira));
  const solucao=await (await fetch(banco+'/'+enem.meta.id+'/resolucao')).json();
  assert.ok(solucao.explicacao&&Array.from('ABCDE').includes(solucao.alternativa));
  assert.equal((await ler({origem:'Prova'})).total,3381);
  const originais=await ler({origem:'Prova',prova:'Unicamp'});
  assert.equal(originais.questao.meta.origem,'Prova');
  assert.equal(originais.total,13);
  assert.equal((await ler({origem:'Prova',prova:'Enem'})).total,1105);
  const semOriginais=await ler({origem:'Prova',prova:'Prepara'});
  assert.equal(semOriginais.total,0);
  assert.ok(semOriginais.filtros.origem.includes('Prova'));
  assert.equal((await ler({origem:'Prova',prova:'Enem',ano:2024})).total,0);
  const ingles=await ler({prova:'Enem',ano:2026,idioma:'Inglês'});
  assert.ok(ingles.total>0&&ingles.questao.meta.idioma==='Inglês');
  const matematica=await ler({prova:'Enem',materia:'Matemática',ano:2026});
  assert.ok(matematica.total>0&&matematica.questao.meta.materia==='Matemática');
  const img=await fetch(banco+'/imagem/'+enem.figuras[0].id);
  assert.equal(img.headers.get('content-type'),'image/webp');
  assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
  assert.equal((await ler({prova:'Unicamp'})).questao.opcoes.length,4);
  assert.equal((await ler({origem:'Modelo autoral'})).total,338);
  assert.equal((await ler({q:'razao e aproximacao decimal'})).questao.meta.id,q.meta.id);
  assert.notEqual((await ler({pos:2})).questao.meta.id,q.meta.id);
  assert.equal((await ler({ano:1500})).questao,null);
  const uni=await ler({tipo:'Discursivas',prova:'Unicamp'});
  assert.equal(uni.total,25);
  assert.deepEqual(uni.questao.partes.map(p=>p.rotulo),['a','b']);
  assert.ok(uni.questao.figuras.some(im=>im.inteira));
  const url=banco+'/'+uni.questao.meta.id+'/resolucao/';
  assert.ok((await (await fetch(url+'0')).json()).explicacao);
  assert.equal((await fetch(url+'2')).status,404);
  const cat=await ler({tipo:'Catálogo'});
  assert.equal(cat.questao.temResolucao,false);
  for(const path of ['/servidor/questoes/enem-1.json','/v1/questoes/'+cat.questao.meta.id+'/resolucao','/banco-privado-d1.js'])
    assert.equal((await fetch(base+path)).status,404);
  assert.equal((await fetch(banco+'?pos=0')).status,400);
  assert.equal((await fetch(banco,{method:'POST'})).status,405);
});
