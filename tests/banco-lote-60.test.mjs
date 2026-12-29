import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2021 Natureza duas aplicações e 2019 História: lote 60 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["d6fbf8f2a57df24bb6","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",62,"D",["dae26030aac8a1e0b8ea10fe"],null,null,null,[]],["65982ee01c6a51612f","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",65,"C",["647293504525c6fb52aec170"],null,null,null,[]],["5027b1d26117f34b49","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",61,"E",[],null,null,null,[]],["0ec1e58c90af4df726","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",66,"E",[],null,null,null,[]],["955def8bd44be1661b","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",67,"A",[],null,null,null,[]],["746fb924539dd3536f","Objetivas","Unesp",2021,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",69,"E",[],null,null,null,[]],["3f035e0112e603f402","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",67,"C",["92c021288560a770a87ade29"],null,null,null,[]],["19fed1030538b872f3","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",62,"C",[],null,null,null,[]],["99af021ee1e3bc6b80","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",63,"A",[],null,null,null,[]],["ed7477488fd1f18da2","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",64,"E",[],null,null,null,[]],["008310ae8c8b78c5ad","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",68,"C",[],null,null,null,[]],["05176616e7742509c0","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",38,"C",["37d4211235f65dd4c6b8d58e"],null,"texto_com_figura",null,[]],["51741e032f19c33e8d","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",40,"A",["deb20399b18c595ffe064037"],null,"texto_com_figura",null,[]],["eb715e99ccfd1d9ae7","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",31,"B",[],null,"texto",null,[]],["b986bb22efc6723eda","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",32,"B",[],null,"texto",null,[]],["dae4ca77050ff8ee20","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",33,"B",[],null,"texto",null,[]],["c59602860f1574a4e8","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",34,"E",[],null,"texto",null,[]],["ce2a6a7b37a6678faa","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",36,"E",[],null,"texto",null,[]],["27030dfb731e98e975","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",37,"A",[],null,"texto",null,[]],["5db36e92b7eba1521b","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",42,"E",[],null,"texto",null,[]],["6f63be36a185d9ed91","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",43,"E",[],null,"texto",null,[]],["01e0fb7e35dbdfb4d9","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",44,"E",[],null,"texto",null,[]],["374c5b622f30707a62","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",45,"A",[],null,"texto",null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),rotulos);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);}
 }
 assert.equal(imgs.size,5);
});
