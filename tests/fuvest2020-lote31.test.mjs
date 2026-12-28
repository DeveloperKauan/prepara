import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Fuvest 2020 V: 31 identidades promovidas, alternativas A–E e correção separada', async t=>{
  const s=await criarWeb(); t.after(()=>s.close()); s.listen(0,'127.0.0.1'); await once(s,'listening');
  const base=`http://127.0.0.1:${s.address().port}/v1/questoes`;
  const pares={1:'D',3:'E',5:'E',9:'A',12:'C',13:'E',14:'B',15:'D',29:'E',30:'B',33:'C',34:'E',35:'A',37:'D',38:'D',39:'D',40:'B',41:'C',49:'A',51:'E',53:'B',59:'A',67:'B',68:'C',69:'B',70:'A',71:'A',75:'D',76:'D',77:'A',88:'A'};
  const visuais=new Set([1,3,5,9,12,13,15,51,53,71,75,76,77]);
  const ids=new Set(),figuras=new Set();
  for(const [numero,letra] of Object.entries(pares)){
    const filtro={prova:'Fuvest',ano:'2020',fase:'1',caderno:'V',q:numero,origem:'Prova'};
    const ler=async tipo=>{
      const r=await fetch(base+'?'+new URLSearchParams({...filtro,tipo})); assert.equal(r.status,200); return r.json();
    };
    const {total,questao:q}=await ler('Objetivas'); assert.equal(total,1); assert.equal(q.meta.numero,+numero);
    assert.ok(!ids.has(q.meta.id));ids.add(q.meta.id);
    assert.ok(q.meta.tema&&q.meta.habilidade&&q.meta.fonte&&q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
    assert.equal(q.resolucao,undefined);
    assert.equal((await ler('Catálogo')).total,0);
    if(visuais.has(+numero)){
      assert.equal(q.opcoesNaImagem,'ABCDE');assert.equal(q.opcoes,undefined);
      assert.match(q.texto,/Descrição da figura:/);for(const l of 'ABCDE')assert.ok(q.texto.includes(l+') '));
      assert.equal(q.figuras.length,1);const f=q.figuras[0];assert.ok(f.inteira&&f.alt&&!f.antes&&!f.opcao);
      assert.ok(!figuras.has(f.id));figuras.add(f.id);
      const img=await fetch(base+'/imagem/'+f.id);assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
    }else{assert.equal(q.opcoesNaImagem,undefined);assert.equal(q.opcoes.length,5);assert.ok(q.opcoes.every(x=>x.trim()));assert.equal(q.figuras,undefined);}
    const r=await fetch(base+'/'+q.meta.id+'/resolucao');assert.equal(r.status,200);const sol=await r.json();
    assert.equal(sol.alternativa,letra);assert.equal(sol.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(sol.explicacao&&sol.erro);
  }
  assert.equal(ids.size,31); assert.equal(figuras.size,13);
});
