import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,materia] of [["447687cde868bc693b","Objetivas","Unicamp",2017,1,1,"Q",85,"B",["0168bf06ad129ae125dfac4f"],null,null,null,"Inglês"],["2eff41d98f14d9f409","Objetivas","Unicamp",2017,1,1,"Q",86,"A",["1a52e3dc0f874f4ce72d0db7"],null,null,null,"Inglês"],["d0a9cb587454ba0c26","Objetivas","Unicamp",2017,1,1,"Q",87,"B",["2f3b9b1895fdcbfa13f122f8"],null,null,null,"Inglês"],["dbb437d272ec3a198d","Objetivas","Unicamp",2017,1,1,"Q",88,"D",["d043d3188a8f2603d844bc03"],null,null,null,"Inglês"],["21301af3bf907bac38","Objetivas","Unicamp",2017,1,1,"Q",90,"D",["ff26d6522b37e8116ac0c6d1"],null,null,null,"Inglês"],["fd737ab689eef57d9e","Objetivas","Unicamp",2021,1,1,"EG",1,"B",["62c0c8840e493216be1d17f9"],null,null,null,"Artes"],["3c5585870cd514ced4","Objetivas","Unicamp",2021,1,1,"EG",9,"C",["d19d1541f2660551c8be323b"],null,null,null,"Português"],["2557b495765c355fe1","Objetivas","Unicamp",2021,1,1,"EG",12,"D",["c075ef290ca4b68e632c8249"],null,null,null,"Português"],["98c97ae54340953778","Discursivas","Fuvest",2026,2,2,"B-W",4,null,["b84b4b2b575fbccc80fe6fa9"],null,"texto_com_figura",null,"Biologia"],["39e0c707b0ae0c7526","Discursivas","Fuvest",2026,2,2,"B-W",6,null,["7b0453ffb1b5771d82692fea"],null,"texto_com_figura",null,"Biologia"],["0308748546adcd0a5c","Discursivas","Fuvest",2026,2,2,"B-W",5,null,["c8bfd4719d35f656c6a0383d"],null,"texto_com_figura",null,"Matemática"]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{}),materia};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else if(tipo==='Apoio de estudo') {
   assert.equal(q.opcoes.length,4);assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),['a','b','c']);
   for(const [i,p] of q.partes.entries()){
    assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
    const resp=await(await fetch(base+'/'+id+'/resolucao/'+i)).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
   }
  }
  assert.deepEqual((q.figuras||[]).map(i=>i.id),figs);
  for(const im of q.figuras||[]){assert.ok(im.alt);const r=await fetch(base+'/imagem/'+im.id);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP');imgs.add(im.id);}
 }
 assert.equal(imgs.size,11);
});
