import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp Humanas 002 e UERJ Física: lote 51 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["7ba7764d113a5ec0ba","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",44,"A",["b10eda54f9c25d8c8c44e54c"],null,"texto_com_figura",null,[]],["f3dce98768e90511d7","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",45,"A",["ae85edee6a81338a4a10c90a"],null,"texto_com_figura",null,[]],["f5df9e48e225af495d","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",50,"A",["aac1b215f2148c70f5741b30"],null,"texto_com_figura",null,[]],["9491ba2b1ea4505a51","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",53,"C",["4697e57eb049460537b84f15"],null,"texto_com_figura",null,[]],["2e60b4877cba80ad3f","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",46,"B",[],null,"texto",null,[]],["11e2297d3a03f04e28","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",47,"B",[],null,"texto",null,[]],["a87437fa58b3ca3225","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",48,"E",[],null,"texto",null,[]],["3f6884ba4853e969b2","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",49,"C",[],null,"texto",null,[]],["c642e993a572eecad5","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",51,"E",[],null,"texto",null,[]],["a4ba7f30806ea48452","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",52,"A",[],null,"texto",null,[]],["2a88c8c7c0a989997f","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",54,"D",[],null,"texto",null,[]],["ef750a458d0f98fdda","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",55,"A",[],null,"texto",null,[]],["d94ff83e9c3091ae08","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",56,"B",[],null,"texto",null,[]],["76fc453e38009188e8","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",57,"C",[],null,"texto",null,[]],["60455a841983911b22","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",58,"E",[],null,"texto",null,[]],["218ee608ddf4eda99b","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",59,"D",[],null,"texto",null,[]],["d2649d6f4ba67462be","Objetivas","Unesp",2022,1,2,"Conhecimentos Gerais 002 — Exatas/Humanidades — V1",60,"A",[],null,"texto",null,[]],["cae9711924ef44029f","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",1,null,["03a6b0b43da7dad3dc0674a0"],null,"texto_com_figura",null,["Resposta"]],["406565913fe6fc7e1d","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",2,null,["d3bb78b522a74d7759e7da06"],null,"texto_com_figura",null,["Resposta"]],["48b856ab67609f1962","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",10,null,["575a30a5cb22bf89ebbf596a"],null,"texto_com_figura",null,["Resposta"]],["b907c96f4859571cc8","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",4,null,[],null,"texto",null,["Resposta"]],["09e3434b10ad327667","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",5,null,[],null,"texto",null,["Resposta"]],["aeb249d0339e6c45d0","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",6,null,[],null,"texto",null,["Resposta"]],["4846d87194fb46ed06","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",7,null,[],null,"texto",null,["Resposta"]],["84e55878de40524b6f","Discursivas","UERJ",2024,2,null,"Exame Discursivo — Física",8,null,[],null,"texto",null,["Resposta"]]]){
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
 assert.equal(imgs.size,7);
});
