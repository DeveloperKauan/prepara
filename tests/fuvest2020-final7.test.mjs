import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2020: sete identidades restantes e quatro imagens integrais',async t=>{
 const s=await criarWeb();t.after(()=>s.close());s.listen(0,'127.0.0.1');await once(s,'listening');
 const base='http://127.0.0.1:'+s.address().port+'/v1/questoes',imagens=new Set();
 for(const [numero,id,letra,integral,figs] of [[31,"52ffdcde928973bc64","C",null,[]],[64,"13f4d807453f83bfeb","E",null,[]],[66,"4c607a91c230c15e31","A",null,[]],[24,"f0fe15e2e126410c3a","A","ABCDE",["11d524906be86388f83de87c"]],[28,"f5f565bcd760b78eaf","B","ABCDE",["c78d77c5f03c3e35466ae303"]],[82,"f714d7323e20ae0c71","D","ABCDE",["e018220edea1cdae56c2d16c"]],[85,"32cc8c3835c98dd03d","E","ABCDE",["15cd64f4cc3639bc90b500e0"]]]){
  const filtro={prova:'Fuvest',ano:'2020',fase:'1',caderno:'V',q:String(numero),origem:'Prova'};
  const {total,questao:q}=await (await fetch(base+'?'+new URLSearchParams(filtro))).json();assert.equal(total,1);assert.equal(q.meta.id,id);assert.equal(q.meta.tipo,'Objetivas');assert.equal(q.meta.condicao,undefined);
  assert.ok(q.meta.tema&&q.meta.materia&&q.meta.fonte&&q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
  if(integral){assert.equal(q.opcoes,undefined);assert.equal(q.opcoesNaImagem,'ABCDE');assert.ok(q.figuras[0].inteira);assert.match(q.texto,/A\)[\s\S]+E\)/);}
  else{assert.equal(q.opcoes.length,5);assert.ok(q.opcoes.every(x=>x.trim()));}
  assert.doesNotMatch(JSON.stringify(q),/"(resolucao|alternativa|explicacao|validade)":/);
  assert.deepEqual((q.figuras||[]).map(f=>f.id),figs);
  for(const f of q.figuras||[]){assert.ok(f.alt);const img=await fetch(base+'/imagem/'+f.id);assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');imagens.add(f.id);}
  const resp=await (await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
  assert.equal((await(await fetch(base+'?'+new URLSearchParams({...filtro,tipo:'Catálogo',origem:''}))).json()).total,0);
 }
 assert.equal(imagens.size,4);
});
