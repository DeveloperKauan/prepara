import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UEL e Unesp: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["e7ddfea108eb1bcda3","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",64,"D",[],null,null,null],["84cbb75905a7af9b09","Objetivas","UEL",2027,1,1,"T1-INGLES",2,"A",[],null,null,null],["c7b5eb95d5461c3e46","Objetivas","UEL",2027,1,1,"T1-INGLES",6,"C",[],null,null,null],["71d64b6a741c690944","Objetivas","UEL",2027,1,1,"T1-INGLES",8,"C",[],null,null,null],["c768b84daab2fceb49","Objetivas","UEL",2027,1,1,"T1-INGLES",10,"D",[],null,null,null],["bcfdf5ea5f86328411","Objetivas","UEL",2027,1,1,"T1-INGLES",11,"C",[],null,null,null],["d429afd4b104c6a231","Objetivas","UEL",2027,1,1,"T1-INGLES",12,"A",[],null,null,null],["f8e9f19dd1a74a9a68","Objetivas","UEL",2027,1,1,"T1-INGLES",23,"D",[],null,null,null],["15512440f56b0e217e","Objetivas","UEL",2027,1,1,"T1-INGLES",32,"B",[],null,null,null],["39e6265f46e6ebdd49","Objetivas","UEL",2027,1,1,"T1-INGLES",33,"C",[],null,null,null],["ae6c10bfeb66b243ab","Objetivas","UEL",2027,1,1,"T1-INGLES",35,"A",[],null,null,null],["7f8910d71dd6986ec8","Objetivas","UEL",2027,1,1,"T1-INGLES",40,"A",[],null,null,null],["0d69caaa90786d6120","Objetivas","UEL",2027,1,1,"T1-INGLES",44,"C",[],null,null,null],["562abe6942977e6714","Objetivas","UEL",2027,1,1,"T1-INGLES",45,"D",[],null,null,null],["c8a3bb5fc202c2d6ed","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",77,"C",["667877a825dd2854187a29cd"],null,null,null],["f026f179ffe52d84b6","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",78,"A",["1b6a7d23a7a5b84538f33458"],null,null,null],["be9e3bc1599e588080","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",79,"D",["7dfa046c30b584cf20155168"],null,null,null],["7135f22efd39c07df7","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",82,"B",["b6ddcd9973cfbb351d342720","a56ac815da4a129047aef2f6"],null,null,null],["4fc279ff231241c5bd","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",66,"C",["a84ab8a0b979a13dd8933bc5"],null,null,null],["96aaa1df3c286e6b3d","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",67,"D",["3f64feb8e300f3374fcb130d"],null,null,null],["f3c3284c153320a506","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",68,"A",["58da3303f44428708421e6a1","e768fecd233f43177d96dd35"],null,null,null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='UEL'?'UEL_DEFINITIVO_PUBLICADO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),['a','b']);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);}
 }
 assert.equal(imgs.size,9);
});
