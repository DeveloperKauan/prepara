import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["12ff6f560aaa799d40","Objetivas","Enem",2026,null,1,"C1-Azul",54,"D",["191d7c1c358bfd52f9d44c1c"],"ABCDE",null],["2c1f315d0d6a7e164d","Objetivas","Enem",2026,null,1,"C1-Azul",64,"C",["f54418714cd57613ed739282"],"ABCDE",null],["6ac481165bf1565f7d","Objetivas","Enem",2026,null,1,"C1-Azul",69,"E",["2c9435420eaf8a98004cfae6"],"ABCDE",null],["2be682e6db2de5efda","Objetivas","Enem",2026,null,1,"C1-Azul",71,"B",["5c70205297c3d1bae486ac2c"],"ABCDE",null],["0f349457da31418f5f","Objetivas","Enem",2026,null,1,"C1-Azul",73,"D",["a9b0e91d47f40d016743141e"],"ABCDE",null],["22d3b5373da048de3e","Objetivas","Enem",2026,null,1,"C1-Azul",81,"D",["8fae6d23e7f98b6aaf45d5b2"],"ABCDE",null],["9f3a9ea82e563bb458","Objetivas","Unicamp",2024,1,1,"QY",35,"B",[],null,null],["7c591198c7214dca41","Objetivas","Unicamp",2024,1,1,"QY",41,"D",[],null,null],["b357c55d6105b76316","Objetivas","Unicamp",2024,1,1,"QY",45,"B",[],null,null],["04cebbd8bd2f6c6ea3","Objetivas","Unicamp",2024,1,1,"QY",22,"A",[],null,null],["40065bd521d66c8962","Objetivas","Unicamp",2024,1,1,"QY",39,"D",["ca599424246acc989813d493"],null,null],["6cdac140306724769e","Objetivas","Unicamp",2024,1,1,"QY",46,"B",["8b1fc3763c5b69d706400ad1"],null,null],["7eb67fad0e50e1a850","Objetivas","Unicamp",2024,1,1,"QY",23,"D",["e495babb756b3264b854b998"],null,null],["f15194fe5e2450fdcc","Objetivas","Unicamp",2024,1,1,"QY",24,"C",["1fbdb1d3643edad89f91b095"],null,null],["ef702222da51e6fcb4","Objetivas","Unicamp",2024,1,1,"QY",25,"B",["58f30a72efc6ae5e0970b5d0"],null,null],["22e9d5439bdc08f412","Objetivas","Unicamp",2027,1,1,"Q/Y",65,"D",["0738c44417066a4c73bf9726"],null,null],["d8508c845d77cb5c71","Objetivas","Unicamp",2027,1,1,"Q/Y",67,"B",["9f1c29b33de2aed8cfa179ba","a98c6239eb1f8630d4f47068","ddf8d746ed7c3b7ca0e4b09a","1d2479d0409bfafe27623539"],null,null],["97d80ec15a28207f9d","Objetivas","Unicamp",2027,1,1,"Q/Y",69,"D",["b618ffb4c15bb499af428164"],null,null],["5dc7492df527ff5514","Discursivas","Unicamp",2024,2,2,"CET",4,null,[],null,"texto"],["9c2e59289f55a26dcf","Discursivas","Unicamp",2024,2,2,"CET",7,null,[],null,"texto"],["4c998ff802988d68cb","Discursivas","Unicamp",2024,2,2,"CET",8,null,[],null,"texto"],["4f5134dea8b2b41ecd","Discursivas","Unicamp",2024,2,2,"CET",3,null,["fdb05f110a0c8cd68d4ab87e"],null,"texto_com_figura"],["24de076503eec3a9b6","Discursivas","Unicamp",2024,2,2,"CET",5,null,["1da2195e656d55f137564510"],null,"texto_com_figura"],["fc8557591d570840f7","Discursivas","Unicamp",2024,2,2,"CET",6,null,["f1ac965d8ae4869dba89cdae"],null,"texto_com_figura"],["cb46b02de8817e8f62","Discursivas","Unicamp",2020,2,2,"CET",7,null,["7aafba49c21745dee1381a1a"],null,null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,21);
});
