import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Primeiras questões UFPR e UERJ Geografia 2019: lote 73 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["eaa39b1e1b8c57b258","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",38,"B",["1530cc729b79a878623df9e4"],null,"texto_com_figura",null,[]],["28df9e008032bc0d25","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",41,"D",["c81ed3c42d33d0af08ad720e"],null,"texto_com_figura",null,[]],["da4eaa4eea1a3d48b3","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",43,"D",["842bbb652871e7a42712aa54"],null,"texto_com_figura",null,[]],["b29ddbed53ec9d53d4","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",44,"C",["3acdcf2eca76f8b89c9a1937"],null,"texto_com_figura",null,[]],["e772874ecc318e18c1","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",45,"A",["b51846e283dfef796e8ca215"],null,"texto_com_figura",null,[]],["c8f54d8a8bd415a2d3","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",37,"B",[],null,"texto",null,[]],["a6b865b40b37a656ed","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",39,"E",[],null,"texto",null,[]],["29715099cc0d195a17","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",40,"C",[],null,"texto",null,[]],["ea910035e44a0111e5","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",42,"E",[],null,"texto",null,[]],["09882c067da0ca020f","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",46,"D",[],null,"texto",null,[]],["8585d1c9fb27a3d67e","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",47,"E",[],null,"texto",null,[]],["b8b08fbb5788b59271","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",48,"B",[],null,"texto",null,[]],["9578102a20d24e8773","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",49,"C",[],null,"texto",null,[]],["1b987c8281622d4534","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",50,"A",[],null,"texto",null,[]],["d7d7b95f9b1206062e","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",1,null,["5a0b39b32e9e4d8a004a9e0a","a05ae8b93257c22ca8cfe0ed"],null,"texto_com_figura",null,["Resposta"]],["27a35499a0d3cf5f1d","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",2,null,["7ca9f11e3473d824c7631b40"],null,"texto_com_figura",null,["Resposta"]],["07b07d93c0e265fbec","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",3,null,["93c46715ecf8a9f7a38303a7"],null,"texto_com_figura",null,["Resposta"]],["b9918ec05465acaf11","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",4,null,["c1cd783a707d5bca6d5b110d"],null,"texto_com_figura",null,["Resposta"]],["b46451208b0f678b63","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",5,null,["d97c043eaaa175b217b60a56"],null,"texto_com_figura",null,["Resposta"]],["c0fdcc580fcbe3d0de","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",6,null,["600dc657de37ab0ef194cac4"],null,"texto_com_figura",null,["Resposta"]],["05f4e474f084c277b7","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",7,null,["ac8220bfbfa1a0f063f64588"],null,"texto_com_figura",null,["Resposta"]],["9f132a8355f22bdd9a","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",8,null,["8bc120bc2825b156295f4ce9"],null,"texto_com_figura",null,["Resposta"]],["2b3678a62a12d026a0","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",9,null,["a066eba65565f41e49f23402"],null,"texto_com_figura",null,["Resposta"]],["ee8b1eec75372cec42","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Geografia",10,null,["6b7e2ca0a7a58f54d5d18801"],null,"texto_com_figura",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(caderno==='2026-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && ano===2026 && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,16);
});
