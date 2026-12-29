import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2019 Natureza e UERJ 2026 História: lote 71 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["0438e517692aa71528","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",63,"B",["256d68dd8e5638ec5c80fca3"],null,null,null,[]],["0aa3225331d0b29d01","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",64,"A",["14a59af7053367268da29e92"],null,null,null,[]],["8fbb3e7ce806629d3a","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",66,"E",["324e685901f3c089695f35c5"],null,null,null,[]],["13b930f128900aff7b","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",69,"C",["25ac8fe006f875f6bbaed7f5"],null,null,null,[]],["68be927256bc640180","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",70,"C",["73a122fa3d535498dd40e7b5"],null,null,null,[]],["5882f3a2790bd45726","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",71,"D",["73a122fa3d535498dd40e7b5","88779d433a520d17b1215b54"],null,null,null,[]],["32f84c33aa8940a6b9","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",72,"A",["97dd8d4a63ea9d1dec0df728"],null,null,null,[]],["a7c0a2421d821b98f1","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",75,"E",["8e6438bb92bef2fa5e792adf"],null,null,null,[]],["72efff0611fb08c1ea","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",61,"C",[],null,null,null,[]],["e072e6db40f149e657","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",65,"D",[],null,null,null,[]],["83328e6a8a25a5edd4","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",67,"E",[],null,null,null,[]],["f86181396738a04eeb","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",68,"C",[],null,null,null,[]],["1b06f9d512d4016042","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",73,"B",[],null,null,null,[]],["0e77111278cc1d37ed","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",74,"E",[],null,null,null,[]],["bb65da522e25109857","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",1,null,["051dc444aa985cfaa6dc69e2"],null,"texto_com_figura",null,["Resposta"]],["5a11a91b798f980bce","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",4,null,["65f1b8bdc819b726d14c8b75"],null,"texto_com_figura",null,["Resposta"]],["f7acde7bc9b4f3663e","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",6,null,["a9818448949ef861142aa2a4"],null,"texto_com_figura",null,["Resposta"]],["a97bc0a049d53564dc","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",8,null,["d08ffa0a56c6a00234dda71d"],null,"texto_com_figura",null,["Resposta"]],["99e6eed87f2efd492f","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",9,null,["ed84c03746a2281f4fc1a088"],null,"texto_com_figura",null,["Resposta"]],["de6d8c4fa59d2b0126","Discursivas","UERJ",2026,2,null,"Exame Discursivo — História",10,null,["ae8f1aa895651a79a936e705"],null,"texto_com_figura",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && caderno==='2026-2 — Tipo 1'?'UFU_DEFINITIVO_PUBLICADO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,14);
});
