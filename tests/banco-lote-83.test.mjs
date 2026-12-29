import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2025 Natureza e UERJ 2027 História: lote 83 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["2070eb82400591eaae","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",23,"C",["c5d0b382e2f82ac33bd0a82b"],null,"texto_com_figura",null,[]],["a57b6d6980a1a4b7d4","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",19,"B",[],null,"texto",null,[]],["6df6559dfff394cab8","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",21,"A",[],null,"texto",null,[]],["459c911f7f4d9b9606","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",22,"C",[],null,"texto",null,[]],["e211414e268e8cd947","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",24,"B",[],null,"texto",null,[]],["5599418801a47a5149","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",26,"C",[],null,"texto",null,[]],["94efb54188b420d5df","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",27,"D",[],null,"texto",null,[]],["c79cb5b263fe7dbb20","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",28,"A",[],null,"texto",null,[]],["3e4b5189ee64b933e2","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",29,"C",[],null,"texto",null,[]],["80f5c48032a4c151f9","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",30,"D",[],null,"texto",null,[]],["8dad21f844bed676b6","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",32,"E",[],null,"texto",null,[]],["a30e08435dd63a0086","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",33,"D",[],null,"texto",null,[]],["922813cc5d2df7a2a5","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",34,"C",[],null,"texto",null,[]],["930d3e4cc56c64347c","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",35,"E",[],null,"texto",null,[]],["98eb1594eca90efbc9","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",36,"D",[],null,"texto",null,[]],["a2a98474baf6d15e54","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",1,null,["c479cfd7523239cf5700f6ca"],null,"texto_com_figura",null,["Resposta"]],["caf00e0e7eef19df5e","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",2,null,["4e6f53070a17713e2edb5e96"],null,"texto_com_figura",null,["Resposta"]],["6a11fd3b401e54d87c","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",3,null,["21b6436b6539458d2bd8799d"],null,"texto_com_figura",null,["Resposta"]],["d84f737f422052af18","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",4,null,["761d726db182df84573f2359"],null,"texto_com_figura",null,["Resposta"]],["b966bc3521ed02d7d2","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",5,null,["b66e8a4874ff3976cf17ceb0"],null,"texto_com_figura",null,["Resposta"]],["ca368875005e03bb65","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",7,null,["7d6c5a1da7566e9c7e1820a0"],null,"texto_com_figura",null,["Resposta"]],["55d7eeb470e25c78f6","Discursivas","UERJ",2027,2,null,"Exame Discursivo — História",9,null,["c3f3401e5177a789a8ad7173"],null,"texto_com_figura",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,8);
});
