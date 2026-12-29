import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2024 Natureza e duas questões de História: lote 89 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["397f849c13241383ac","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",19,"D",["df49447be8e0a96d6aa32dfe"],null,"texto_com_figura",null,[]],["fb41d1f61fd2b8ec4a","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",27,"B",["bcd38755565ff4ced14723b9"],null,"texto_com_figura",null,[]],["88d3ebe12c5054a7eb","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",31,"A",["523acb253159bcef98d4d62d"],null,"texto_com_figura",null,[]],["7f1db387739d039e66","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",25,"C",[],null,"texto",null,[]],["d3b4f134a0ba491494","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",28,"C",[],null,"texto",null,[]],["2d732a4f876a1f0a1a","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",30,"B",[],null,"texto",null,[]],["135009896ca19e2294","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",32,"D",[],null,"texto",null,[]],["f8bb5a0e112ddb8ad9","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",34,"B",[],null,"texto",null,[]],["04e747c2b7b2ca9d36","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",35,"E",[],null,"texto",null,[]],["6542fbeb09a099f3b4","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",36,"A",[],null,"texto",null,[]],["74cda6fe039ad52dd1","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",50,"C",[],null,"texto",null,[]],["c86f1efc4e55a683a6","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",52,"E",[],null,"texto",null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48)?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,3);
});
