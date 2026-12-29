import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2021 D2 História e UERJ 2027 Geografia: lote 56 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["3e453fa08dc89ee025","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",36,"E",["41b52028c3a62b774d8354a8"],null,"texto_com_figura",null,[]],["cdafd3ae5c3d2f1934","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",31,"C",[],null,"texto",null,[]],["e2a0eb6cd65f7c85b0","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",32,"B",[],null,"texto",null,[]],["863a24fe94969ab988","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",33,"A",[],null,"texto",null,[]],["419dd9e468d85be059","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",34,"C",[],null,"texto",null,[]],["fb4dce93027a47343d","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",35,"D",[],null,"texto",null,[]],["f3e592c28dd567b33c","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",37,"B",[],null,"texto",null,[]],["4e02103d8dbbd3237b","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",38,"B",[],null,"texto",null,[]],["d54f5cfc156b96dc5d","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",39,"B",[],null,"texto",null,[]],["33f5fa1ecfdbfc331a","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",40,"D",[],null,"texto",null,[]],["f8a87d14139f82b3bb","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",41,"B",[],null,"texto",null,[]],["bc24117c425889c50b","Objetivas","Unesp",2021,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",42,"C",[],null,"texto",null,[]],["bb905043fb86cd6e7a","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",1,null,["c65c19566a5d8035ce75a4a1"],null,"texto_com_figura",null,["Resposta"]],["41563065bfda11bc60","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",6,null,["6e5040d9482ba2daa27abed5"],null,"texto_com_figura",null,["Resposta"]],["4c607136b39a4fcbbb","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",7,null,["879e5b98715b440495e6d00e"],null,"texto_com_figura",null,["Resposta"]],["e2b28d16928a2904dc","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",10,null,["b7028615877dd8f5134e67b3"],null,"texto_com_figura",null,["Resposta"]],["290f735ce93fd737c0","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",2,null,[],null,"texto",null,["Resposta"]],["1b8b738de04dc5f1cb","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",3,null,[],null,"texto",null,["Resposta"]],["4ed9d31eded107bddf","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",4,null,[],null,"texto",null,["Resposta"]],["4708ebe645f693bec8","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",5,null,[],null,"texto",null,["Resposta"]],["57e075b42c49735299","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Geografia",8,null,[],null,"texto",null,["Resposta"]]]){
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
 assert.equal(imgs.size,5);
});
