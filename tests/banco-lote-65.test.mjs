import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2020 Natureza e UERJ 2017 Matemática: lote 65 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["593c24360fe1a9d68c","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",61,"B",["b7bd95d4ccc2e7b8d930c7e8"],null,null,null,[]],["aa8e3192cabd1b00b3","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",64,"C",["20f4bfc84387748afd2e9bf7"],null,null,null,[]],["527439a93ab54e1072","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",67,"D",["dc884383501b251ba90d9abb","f0349c7e77d3c21cdc81070e"],null,null,null,[]],["bd9cad4d30c508c58c","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",68,"E",["13676bfc6c2a91edfeb12fef","e2cc262d61a2b9c57d160007","baae70398d80bf8e841d7bcd"],null,null,null,[]],["26f35f80619b8dd7cb","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",70,"A",["66839e4157ccc860dadeee89"],null,null,null,[]],["a54f141ad4e8f9c40d","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",71,"A",["d6e4301f3f261ab7d1e89376"],null,null,null,[]],["ed7aeb90994453615c","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",73,"C",["b781b6b99f750cdd0d32e7ee"],null,null,null,[]],["d4ddcc7d7d4aacf343","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",65,"A",[],null,null,null,[]],["dfef71e0e07bec40ce","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",66,"E",[],null,null,null,[]],["36804675b562c46d50","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",69,"A",[],null,null,null,[]],["f934dd2076371bc4bf","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",72,"C",[],null,null,null,[]],["43af2fe53a18594c85","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",74,"B",[],null,null,null,[]],["d8686ab658487c8955","Objetivas","Unesp",2020,1,1,"Conhecimentos Gerais 001 — imprensa V1",75,"D",[],null,null,null,[]],["d1cb6e501a2ac925c6","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",6,null,["8ca438a1a0bd4ddf42182644"],null,"texto_com_figura",null,["Resposta"]],["fb6a3d7c7a1a91146b","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",7,null,["fa20dd73a34f6c9d7a7f46ab"],null,"texto_com_figura",null,["Resposta"]],["c8db8ee86da6df34a7","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",8,null,["d14f3e0cfc7e6561b2e10b85"],null,"texto_com_figura",null,["Resposta"]],["3ae3605ea5e4fdace4","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",10,null,["dc2269ff4f6f2929ceafe25c","d1c8872d321023dbd21bcada"],null,"texto_com_figura",null,["Resposta"]],["62534013d8376efaf5","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",1,null,[],null,"texto",null,["Resposta"]],["1be82aaa9e58e3b231","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",2,null,[],null,"texto",null,["Resposta"]],["6ea37831f9073cf637","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",3,null,[],null,"texto",null,["Resposta"]],["b0d85d460716726caa","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",4,null,[],null,"texto",null,["Resposta"]],["179cfdef3a830a9ceb","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",5,null,[],null,"texto",null,["Resposta"]],["62d51ca788c4c27662","Discursivas","UERJ",2017,2,null,"Exame Discursivo — Matemática",9,null,[],null,"texto",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  const antesDeResponder = structuredClone(q);
  for (const fig of antesDeResponder.figuras || []) if (Object.hasOwn(fig,'alternativa')) { assert.match(fig.alternativa,/^[A-E]$/); delete fig.alternativa; }
  assert.doesNotMatch(JSON.stringify(antesDeResponder),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,15);
});
