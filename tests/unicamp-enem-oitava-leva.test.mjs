import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato] of [["8211fa1102facee4e7","Objetivas","Unicamp",2022,1,1,"QX",37,"D",[],null,null],["f623458432ac29844b","Objetivas","Unicamp",2022,1,1,"QX",38,"A",[],null,null],["90c84672b72b0a4686","Objetivas","Unicamp",2022,1,1,"QX",65,"C",[],null,null],["a86430ef57f717de13","Objetivas","Unicamp",2022,1,1,"QX",67,"B",[],null,null],["4741731981eaf2bcf1","Objetivas","Unicamp",2022,1,1,"QX",70,"C",[],null,null],["2bc5b81c019180a0f1","Objetivas","Unicamp",2022,1,1,"QX",34,"B",["73c81cab6a75503257cca35a"],null,null],["4a85cb3ef74110d8f9","Objetivas","Unicamp",2022,1,1,"QX",35,"A",["581536afc93368551fb42e39"],null,null],["e4abc3751b902e98a4","Objetivas","Unicamp",2022,1,1,"QX",36,"C",["4971f38c4efb0df079d1f260","2263b716e7c8a41bc6544832"],null,null],["c57acf980096f4cb96","Objetivas","Unicamp",2022,1,1,"QX",39,"D",["3ca0b31d24c05198887a9afa"],null,null],["f2fc565557c16aa57e","Objetivas","Unicamp",2022,1,1,"QX",61,"C",["bc9f2abca34ed08c6b2de78b"],null,null],["229429a6ecd3b52e24","Objetivas","Unicamp",2022,1,1,"QX",63,"B",["b890a7a17982be675a9bca47"],null,null],["1ff8a2a2d50d3ed6af","Objetivas","Unicamp",2022,1,1,"QX",72,"A",["19916b830589c459efd175ac"],null,null],["619c8e851db7904f4e","Discursivas","Unicamp",2023,2,2,"CET",9,null,["e55cdc635d6846a579f36c69"],null,"texto_com_figura"],["40aa16309832d48d24","Discursivas","Unicamp",2023,2,2,"CET",10,null,["d3792d17ef315ed790274fc4"],null,"texto_com_figura"],["860b42f07cc10d4706","Discursivas","Unicamp",2023,2,2,"CET",11,null,["7f788aa5385e2ccaae94d340","bad2605826a5bdf6d73a7fbc"],null,"texto_com_figura"],["2c9db782dc1e517a54","Discursivas","Unicamp",2023,2,2,"CET",12,null,["bce6baab56a76c7b8478aa99"],null,"texto_com_figura"],["b8c27843e6fbc52ae4","Discursivas","Unicamp",2023,2,2,"CET",13,null,["b96ad42203ae35010b5a6187","01787ed42e739c107505c7f5"],null,"texto_com_figura"],["58a9f43092e88ba99d","Discursivas","Unicamp",2023,2,2,"CET",14,null,["7fb3274f98484266bdc0a49c","bfdd3642376056248e51f11f"],null,"texto_com_figura"]]){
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
 assert.equal(imgs.size,17);
});
