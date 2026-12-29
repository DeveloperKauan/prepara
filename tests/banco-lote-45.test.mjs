import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp Humanas e UERJ Geografia: lote 45 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["609216dfc604f5e505","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",34,"B",["eafea44249f95c4eccd69b8c"],null,"texto_com_figura",null,[]],["b4013fd787ba2804a7","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",38,"E",["e109b5c3bd9174bdc8e0e999"],null,"texto_com_figura",null,[]],["8c6e51421675c97d9a","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",31,"B",[],null,"texto",null,[]],["b45d44f59d7ca8ca95","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",32,"B",[],null,"texto",null,[]],["df0687fa0008b8a817","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",33,"E",[],null,"texto",null,[]],["8483ec4b2f1d4bab1f","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",35,"D",[],null,"texto",null,[]],["6f26628b7ca7808710","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",36,"A",[],null,"texto",null,[]],["ad9addbb44b3d67637","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",37,"C",[],null,"texto",null,[]],["7ec015e221bb92a4d8","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",39,"C",[],null,"texto",null,[]],["822266678479e326cd","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",40,"D",[],null,"texto",null,[]],["5afbaa4877ec970fc4","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",41,"C",[],null,"texto",null,[]],["d3fb26a94ef761703a","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",42,"A",[],null,"texto",null,[]],["c113ae2e996965c868","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",43,"B",[],null,"texto",null,[]],["db76f862b6522feb53","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",1,null,["9eac1da1b9cfc1b4d7ef5109"],null,"texto_com_figura",null,["Resposta"]],["5b809f83ccc695b242","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",2,null,["2bbe85a6e62b3e26fce63ca4"],null,"texto_com_figura",null,["Resposta"]],["5f3dc87b7a8f2bb282","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",3,null,["0cb85ef406013b7c6f42e7a0"],null,"texto_com_figura",null,["Resposta"]],["2e814ddd8938c81028","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",4,null,["4378b9ae374d796f7cba2b84"],null,"texto_com_figura",null,["Resposta"]],["f27b1fa7e6c6e03ec1","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",5,null,["7c00affb4e45d37f59ae557e"],null,"texto_com_figura",null,["Resposta"]],["da0a7de053b6eb1bfc","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",7,null,["4630414dbcf1ae26e256709c"],null,"texto_com_figura",null,["Resposta"]],["e68bf63eaeeff6aafb","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",9,null,["c8b8adbe162df4697fb3f68c"],null,"texto_com_figura",null,["Resposta"]],["609fa8829db7c62127","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",10,null,["d895990bbfa07d6f51be63b1"],null,"texto_com_figura",null,["Resposta"]],["dce2a3310f44b0e0cb","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",6,null,[],null,"texto",null,["Resposta"]],["728e75d483acdb18a0","Discursivas","UERJ",2026,2,null,"Exame Discursivo — Geografia",8,null,[],null,"texto",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,10);
});
