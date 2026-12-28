import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UEL e Unesp: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["ad2779ff9b2174afde","Objetivas","UEL",2026,1,1,"T1-INGLES",1,"D",[],null,null,null],["e9b9116f6cc31d0bd4","Objetivas","UEL",2026,1,1,"T1-INGLES",5,"D",[],null,null,null],["d146d6d1be3fbdd9c2","Objetivas","UEL",2026,1,1,"T1-INGLES",39,"A",[],null,null,null],["da76a572b2d05337d9","Objetivas","UEL",2026,1,1,"T1-INGLES",40,"D",[],null,null,null],["652e01d7fc6cf318b7","Objetivas","UEL",2026,1,1,"T1-INGLES",47,"E",[],null,null,null],["c8803353e1202ac3cf","Objetivas","UEL",2026,1,1,"T1-INGLES",54,"D",[],null,null,null],["660faab65aeffb5a37","Objetivas","UEL",2026,1,1,"T1-INGLES",57,"E",[],null,null,"Inglês"],["3b5e711fdacd61b878","Objetivas","UEL",2026,1,1,"T1-INGLES",58,"E",[],null,null,"Inglês"],["729283c0525dcfca90","Objetivas","UEL",2026,1,1,"T1-INGLES",59,"D",[],null,null,"Inglês"],["c82d3c81320700cdc8","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",41,"E",[],null,"texto",null],["a94ef4582b4919f1a8","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",42,"E",[],null,"texto",null],["22030a7d47482c336c","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",46,"C",[],null,"texto",null],["22253d531d09d0becc","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",49,"B",[],null,"texto",null],["7f9b67b44823b412ad","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",50,"E",[],null,"texto",null],["a95d6008745233ea43","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",54,"D",[],null,"texto",null],["1908b2842b16ac1fe5","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",44,"D",["455fb3dd61726f3452a905d0"],null,"texto_com_figura",null],["447c1ef0ecfc8d61c3","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",45,"A",["b672c627a2283854b86396cc"],null,"texto_com_figura",null],["94cea85eb330099435","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",51,"A",["cbfab9c72edc89cbc215d24b"],null,"texto_com_figura",null],["7f017fa07c5fbcc1c4","Objetivas","Unesp",2027,1,1,"Conhecimentos Gerais 001 — imprensa V1",52,"C",["6ada7dbf02ff71a3315d5174"],null,"texto_com_figura",null],["e314e09a6b9898ece1","Discursivas","Unicamp",2027,2,2,"CHA",14,null,["c848cd16e0e83b2a2fb36bc1"],null,"texto_com_figura",null],["d41d4d00c15aa41f1d","Discursivas","Unicamp",2027,2,2,"CHA",15,null,["70c522c9e6d2d1802a11d38f"],null,"texto_com_figura",null],["400b0bbec27fe69447","Discursivas","Unicamp",2027,2,2,"CHA",16,null,["10834d66d7ac748e3e23ca4d"],null,"texto_com_figura",null],["c66d4707236a443e65","Discursivas","Unicamp",2027,2,2,"CHA",17,null,["a9c85ce47f0c2241857fcada"],null,"texto_com_figura",null],["42f374a31a992cd4a1","Discursivas","Unicamp",2027,2,2,"CHA",18,null,["edfa730955d59447635fee64"],null,"texto_com_figura",null]]){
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
