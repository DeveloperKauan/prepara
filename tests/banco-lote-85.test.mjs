import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UERJ 2019 Português e Literaturas: lote 85 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["19a3ab2d8a9fa34e6e","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",1,null,["7237d91ccf185a78c0fcf465"],null,"texto_com_figura",null,["Resposta"]],["9d659d727869d085ce","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",2,null,["7237d91ccf185a78c0fcf465"],null,"texto_com_figura",null,["Resposta"]],["3e0c5f8f0bfc872de8","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",3,null,["83df11c789bfb4aa9cc11943"],null,"texto_com_figura",null,["Resposta"]],["66f9cfb45dd205263a","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",4,null,["db1b619f1fe93c1cf88cabbf"],null,"texto_com_figura",null,["Resposta"]],["32619498cacb4c3c94","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",5,null,["9a9ac95b79e4c8a9d9b82303"],null,"texto_com_figura",null,["Resposta"]],["f52ddf1397c1541cb3","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",6,null,["9a9ac95b79e4c8a9d9b82303"],null,"texto_com_figura",null,["Resposta"]],["9a0662df0864b8dd1f","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Língua Portuguesa e Literaturas",9,null,["d27f49cfc9620424c95678ae"],null,"texto_com_figura",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48)?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
