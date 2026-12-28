import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('UEM: somatória preserva proposições, chave definitiva e separação da resolução',async t=>{
  const s=await criarWeb();
  t.after(()=>s.close());
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const base='http://127.0.0.1:'+s.address().port+'/v1/questoes';
  async function ler(params){
    const r=await fetch(base+'?'+new URLSearchParams(params));
    assert.equal(r.status,200);
    const d=await r.json();
    assert.doesNotMatch(JSON.stringify(d),/"(resolucao|alternativa|explicacao|validade|soma|corretas|correta|porProposicao)":/);
    return d;
  }
  const filtro={tipo:'Somatórias',prova:'UEM',ano:2026,dia:1};
  const d=await ler(filtro);
  assert.ok(d.total>=28);
  assert.ok(d.filtros.prova.includes('UEM'));
  assert.ok(d.tipos.some(x=>x.tipo==='Somatórias'&&x.total>=28));
  const esperados=new Map([[15,15],[17,27],[20,23],[23,31],[45,13],[46,19],[18,23],[19,12],[21,6],[22,12],[24,19],[25,6],[29,25],[30,13],[31,10],[32,9],[33,31],[34,30],[35,7],[36,30],[37,30],[38,25],[39,27],[40,23],[41,10],[43,22],[47,25],[48,10]]),ids=new Set();
  for(const [numero,soma] of esperados){
    const {total,questao:q}=await ler({...filtro,q:numero});
    assert.equal(total,1);
    assert.equal(q.meta.numero,numero);
    assert.equal(q.meta.formato,'somatoria');
    assert.ok(q.meta.fonte&&q.meta.tema&&q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
    assert.equal(q.opcoes,undefined);assert.equal(q.opcoesNaImagem,undefined);
    assert.deepEqual(q.proposicoes.map(p=>p.codigo),['01','02','04','08','16']);
    assert.ok(q.proposicoes.every(p=>p.texto.trim()&&Object.keys(p).length===2));
    const r=await (await fetch(base+'/'+q.meta.id+'/resolucao')).json();
    assert.equal(r.soma,soma);assert.equal(r.alternativa,undefined);
    assert.equal(r.validade,'UEM_DEFINITIVO_PUBLICADO');
    assert.deepEqual(r.corretas,['01','02','04','08','16'].filter(c=>(soma&Number(c))!==0));
    assert.deepEqual(r.porProposicao.map(p=>p.codigo),q.proposicoes.map(p=>p.codigo));
    assert.ok(r.porProposicao.every(p=>p.correta===r.corretas.includes(p.codigo)&&p.explicacao.trim()));
    assert.ok(r.explicacao&&r.erro);ids.add(q.meta.id);
  }
  assert.equal(ids.size,28);
  assert.equal((await ler({tipo:'Objetivas',prova:'UEM'})).total,0);
  const objetiva=(await ler({tipo:'Objetivas'})).questao;
  assert.ok(objetiva.opcoes?.length||objetiva.opcoesNaImagem==='ABCDE');
  assert.equal(objetiva.proposicoes,undefined);
  const discursiva=(await ler({tipo:'Discursivas'})).questao;
  assert.ok(discursiva.partes.length);
  assert.equal(discursiva.proposicoes,undefined);
  assert.ok((await ler({tipo:'Apoio de estudo'})).total>0);
});
