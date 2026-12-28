import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Fuvest: dezoito ocorrências originais completadas no mesmo ID',async t=>{
  const s=await criarWeb();
  t.after(()=>s.close());
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const base='http://127.0.0.1:'+s.address().port+'/v1/questoes';
  const registros = [[2023,"V",52,"79af047cfaf87631aa","E",[]],[2025,"V1",13,"adf3a9503d8a2e0d9a","B",[]],[2023,"V",3,"3d6fa2184cb86460d4","D",[]],[2023,"V",5,"83f22d8fa4034f1853","A",[]],[2023,"V",6,"0ba4ff1f2a06f31665","C",[]],[2023,"V",24,"615ea0f9f07fd6c85c","B",[]],[2023,"V",25,"6f6b38c7da809d2190","C",[]],[2023,"V",31,"4ba5a837b452bdb1af","C",[]],[2023,"V",41,"ab68c30ffcfa630103","B",[]],[2023,"V",42,"b5dc1d798227c51dbf","C",[]],[2023,"V",43,"e462d207100fe0a31d","E",[]],[2023,"V",45,"788aa761a7073281bf","A",[]],[2023,"V",46,"b5e9a58f6365060c74","D",[]],[2023,"V",47,"fd5e59f039396ee6e7","C",[]],[2023,"V",57,"0fb5f03077c878f796","D",[]],[2023,"V",59,"5cd66b89e8b69b9820","B",[]],[2023,"V",23,"b08be5d1e285655a03","B",["035d871cfa73dfaf2b6b2be9"]],[2025,"V1",69,"2d547a3ccaa1e263cc","B",["d7a75c763b65629aa7fa1112"]]];
  for(const [ano,caderno,numero,id,letra,imagens] of registros){
    const filtro={prova:'Fuvest',ano:String(ano),caderno,fase:'1',q:String(numero),origem:'Prova'};
    const r=await fetch(base+'?'+new URLSearchParams(filtro));
    assert.equal(r.status,200);
    const {total,questao:q}=await r.json();
    assert.equal(total,1);
    assert.equal(q.meta.id,id);
    assert.equal(q.meta.tipo,'Objetivas');
    assert.equal(q.meta.origem,'Prova');
    assert.ok(q.meta.materia&&q.meta.tema&&q.meta.fonte);
    assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
    assert.equal(q.opcoes.length,5);
    assert.ok(q.opcoes.every(x=>x.trim()));
    assert.doesNotMatch(JSON.stringify(q),/"(resolucao|alternativa|explicacao|validade)":/);
    assert.deepEqual((q.figuras||[]).map(i=>i.id),imagens);
    for(const figura of q.figuras||[]){
      assert.ok(figura.alt&&figura.antes);
      const img=await fetch(base+'/imagem/'+figura.id);
      assert.equal(img.status,200);
      assert.equal(img.headers.get('content-type'),'image/webp');
      assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
    }
    if(ano===2025&&numero===69){
      assert.deepEqual(q.opcoes,['Gráfico A da figura.','Gráfico B da figura.','Gráfico C da figura.','Gráfico D da figura.','Gráfico E da figura.']);
      assert.equal(q.figuras.length,1);
    }
    const sol=await fetch(base+'/'+id+'/resolucao');
    assert.equal(sol.status,200);
    const resp=await sol.json();
    assert.equal(resp.alternativa,letra);
    assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    assert.ok(resp.explicacao&&resp.erro);
    for(const tipo of ['Catálogo','Outros enunciados']){
      const antiga=await fetch(base+'?'+new URLSearchParams({...filtro,tipo}));
      assert.equal((await antiga.json()).total,0);
    }
  }
});
