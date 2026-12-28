import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Provão Paulista: 25 objetivas e um apoio de Humanas/Linguagens',async t=>{
 const s=await criarWeb(); t.after(()=>s.close());s.listen(0,'127.0.0.1');await once(s,'listening');
 const base='http://127.0.0.1:'+s.address().port+'/v1/questoes', imagens=new Set();
 for(const [ano,grupo,dia,numero,id,tipo,idioma,letra,figs] of [[2023,"Série 1; aplicação principal",2,41,"c5e300c94c7ab89312","Objetivas",null,"A",[]],[2023,"Série 1; aplicação principal",2,42,"5561333298b8960ff2","Apoio de estudo",null,null,[]],[2023,"Série 1; aplicação reaplicacao",2,39,"159a8bbbfdb7ee7784","Objetivas",null,"E",[]],[2023,"Série 1; aplicação reaplicacao",2,42,"b2022eb03a669d5df1","Objetivas",null,"E",[]],[2023,"Série 3; aplicação principal",2,29,"12aa2f2da6e72e51aa","Objetivas",null,"B",[]],[2023,"Série 3; aplicação reaplicacao",2,42,"bd7836a17f96a3e9ee","Objetivas",null,"C",[]],[2024,"Série 3; aplicação extra",1,6,"af2503e214b737a8ae","Objetivas",null,"C",[]],[2024,"Série 3; aplicação principal",1,1,"e7935c263e4611e74c","Objetivas",null,"A",[]],[2024,"Série 3; aplicação principal",1,2,"29d60f3d2d8247d8ff","Objetivas",null,"E",[]],[2024,"Série 3; aplicação principal",1,3,"c0e999bba56e16a6e7","Objetivas",null,"B",[]],[2024,"Série 3; aplicação principal",1,4,"2056e2fa4c263ed074","Objetivas",null,"B",[]],[2023,"Série 1; aplicação reaplicacao",1,24,"08dd1d060cc0f1e49d","Objetivas","Inglês","C",[]],[2023,"Série 2; aplicação principal",1,10,"eaa852dccb12939856","Objetivas",null,"B",[]],[2023,"Série 2; aplicação principal",1,14,"1794f36bddf2a8adeb","Objetivas",null,"B",[]],[2023,"Série 2; aplicação reaplicacao",1,5,"f35e6214208a26fd94","Objetivas",null,"D",[]],[2023,"Série 2; aplicação reaplicacao",1,11,"158a4b5bb100929e36","Objetivas",null,"A",[]],[2024,"Série 2; aplicação principal",1,18,"5d03cb1fae07faa0c3","Objetivas",null,"C",[]],[2023,"Série 3; aplicação principal",1,1,"d12a9286fe4f0b83bc","Objetivas",null,"D",["28c32ccf1cb502d20f4740b0"]],[2023,"Série 3; aplicação principal",1,7,"f9a26109e97db789cf","Objetivas",null,"A",["5a52083ee08e218156c9f8d9"]],[2023,"Série 3; aplicação principal",1,11,"9ef6ad608b1a0f30cc","Objetivas",null,"B",["ab62606e065482b6abe3af69"]],[2023,"Série 3; aplicação principal",1,12,"c4bda7b37bf1258b95","Objetivas",null,"C",["ab62606e065482b6abe3af69"]],[2024,"Série 2; aplicação principal",1,11,"8509482a97b5a096a6","Objetivas",null,"D",["f0a271b4a5a22935b23ffe34","043fc4ab48c5df20cfb5b00e"]],[2024,"Série 2; aplicação principal",1,12,"c650749ae2fff85536","Objetivas",null,"B",["f0a271b4a5a22935b23ffe34","043fc4ab48c5df20cfb5b00e"]],[2024,"Série 2; aplicação principal",1,19,"9f742ab5d9e88ae822","Objetivas","Inglês","D",["e4ef727cf989859b8b3a1762"]],[2024,"Série 2; aplicação principal",1,20,"d431f7d377f111dfc5","Objetivas","Inglês","B",["e4ef727cf989859b8b3a1762"]],[2024,"Série 2; aplicação principal",1,21,"c2948b9ff6dcb5c5b5","Objetivas","Inglês","B",["e4ef727cf989859b8b3a1762"]]]){
  const filtro={prova:'Provão Paulista',ano:String(ano),dia:String(dia),grupo,caderno:'V1',q:String(numero),origem:'Prova',tipo,...(idioma?{idioma}:{})};
  const r=await fetch(base+'?'+new URLSearchParams(filtro));assert.equal(r.status,200);const {total,questao:q}=await r.json();
  assert.equal(total,1);assert.equal(q.meta.id,id);assert.equal(q.meta.tipo,tipo);assert.equal(q.meta.condicao,undefined);
  assert.equal(q.meta.idioma??null,idioma);
  assert.ok(q.meta.materia&&q.meta.tema&&q.meta.fonte&&q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
  assert.equal(q.opcoes.length,5);assert.ok(q.opcoes.every(x=>x.trim()));
  assert.doesNotMatch(JSON.stringify(q),/"(resolucao|alternativa|explicacao|validade)":/);
  assert.deepEqual((q.figuras||[]).map(f=>f.id),figs);
  for(const f of q.figuras||[]){
   assert.ok(f.alt&&!f.inteira);const img=await fetch(base+'/imagem/'+f.id);
   assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');
   assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');imagens.add(f.id);
  }
  const resp=await (await fetch(base+'/'+id+'/resolucao')).json();assert.ok(resp.explicacao&&resp.erro);
  if(tipo==='Objetivas'){assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');}
  else{assert.equal(id,'5561333298b8960ff2');assert.equal(resp.alternativa,undefined);assert.equal(resp.validade,undefined);}
  if(id==='12aa2f2da6e72e51aa'){assert.equal(q.opcoes[3],q.opcoes[4]);assert.equal(letra,'B');}
  for(const antiga of ['Objetivas','Apoio de estudo','Catálogo','Outros enunciados'].filter(x=>x!==tipo)){
   const d=await(await fetch(base+'?'+new URLSearchParams({...filtro,tipo:antiga,origem:''}))).json();assert.equal(d.total,0);
  }
 }
 assert.equal(imagens.size,6);
});
