import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFU Francês e UERJ 2025 História: lote 81 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["c25ebc33f95c95f03b","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Francês",16,"B",[],null,null,"Francês",[]],["0a5ff07ea9a40b5399","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Francês",17,"B",[],null,null,"Francês",[]],["de995d2dc8c3d35dcc","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Francês",18,"C",[],null,null,"Francês",[]],["11929910d61789f28f","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Francês",19,"D",[],null,null,"Francês",[]],["d9c1562ba03de8af33","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Francês",20,"A",[],null,null,"Francês",[]],["0432742632ef2028f0","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",1,null,["d2af3dded7001d570b3c0b68"],null,"texto_com_figura",null,["Resposta"]],["0a1dd9dcc7847f25f5","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",2,null,["16224af7e82f11a4f97763de"],null,"texto_com_figura",null,["Resposta"]],["dbd45a5889c32fcaf8","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",3,null,["924e1cd414b0eeaf9efdc30e"],null,"texto_com_figura",null,["Resposta"]],["5b5dc4f70d8bc798c9","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",4,null,["cd0ba4e4794850c7b162a4a1"],null,"texto_com_figura",null,["Resposta"]],["1da5dbceb59c2defe7","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",6,null,["fa4f724f0199413b3e5eaa6f"],null,"texto_com_figura",null,["Resposta"]],["f6e3bf646c3d1b4623","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",7,null,["9b76e038e685bcef4218a67c"],null,"texto_com_figura",null,["Resposta"]],["0e75705f7324481895","Discursivas","UERJ",2025,2,null,"Exame Discursivo — História",9,null,["77888e2050284f5793989d37"],null,"texto_com_figura",null,["Resposta"]]]){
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
 assert.equal(imgs.size,7);
});
