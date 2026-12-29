import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2018 e 2019 Matemática: lote 69 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["dbff4fbb3035bb9a22","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"A",["03087ea6412f18ef3577d72c","b9b298692651f6ad14ed32cb","4468ccff94945d9cccc385be"],null,null,null,[]],["d6d70eea15ce0a6ea3","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"A",["9693917206f3cf8d9016eb6a","cacf736a3b059a05b991bb5d","8f7b9f098b8fadb6449a2463","bb830d79528b32a097a20384","4780b154b58adfb9bcad6177","0ee4de4b14f8e13e9af3a56f"],null,null,null,[]],["8c9414d0bd6ea6acce","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"C",["282b4a4591f8c8148f218bf4"],null,null,null,[]],["dea138207fb270dc9e","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"D",["5b2901fb4509725cc28e7fda"],null,null,null,[]],["b46bca97b19b0a9483","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"C",["a24cd0ba54968680a74b7df2"],null,null,null,[]],["d8e4f52afc1577c1a0","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"C",[],null,null,null,[]],["eb0b656a5f93021617","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",88,"B",[],null,null,null,[]],["d9164b22930af2c29c","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",89,"C",[],null,null,null,[]],["aa6a06c4810764bb49","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"C",["573b9c5dcffa760e6b95dc92"],null,null,null,[]],["838591f03c895c4381","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"C",["033b930afe0b3f0392f0663a"],null,null,null,[]],["a3eb018b8f07874533","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"B",["2bdaa2ac462f85432b4035b0"],null,null,null,[]],["11bca48cee38f98e92","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"A",["4fa00b3043a3f27fe592ed16"],null,null,null,[]],["fe6816ec3bb7214a41","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",88,"E",["e6d3d5a13d6c7109c5a4a7f1"],null,null,null,[]],["5370005551ec39f2ee","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",89,"C",["42ad9b88474d4f883b098458"],null,null,null,[]],["1a6ee780e7eddbb5ce","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"A",["4d92da93660c3086ac9ae207"],null,null,null,[]],["d49659e152e463b5be","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"B",[],null,null,null,[]]]){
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
 assert.equal(imgs.size,19);
});
