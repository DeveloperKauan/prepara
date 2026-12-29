import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFU 2025-2 Inglês Q41 a Q48: lote 91 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["29e77c448fc07f7906","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",44,"D",["7ec86f9c95526890994bc35a"],null,null,"Inglês",[],"Inglês"],["cef9dbec695d62ddc8","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",47,"C",["35edc7ef3ecf4e51d96919b5"],null,null,"Inglês",[],"Inglês"],["b55570f095802492da","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",41,"B",[],null,null,"Inglês",[],"Inglês"],["d2f33878a4e94d6e9a","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",42,"C",[],null,null,"Inglês",[],"Inglês"],["a2f610810ab94172fe","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",43,"B",[],null,null,"Inglês",[],"Inglês"],["8ca23260a4c9465582","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",45,"B",[],null,null,"Inglês",[],"Inglês"],["737b8f50023f57735f","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",46,"D",[],null,null,"Inglês",[],"Inglês"],["1de2c005d0746c58ea","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Inglês",48,"D",[],null,null,"Inglês",[],"Inglês"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(caderno==='2025-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,2);
});
