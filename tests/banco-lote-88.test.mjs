import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2024 Matemática e Física: lote 88 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["a3b2bf1f1920b5c768","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",1,"D",["892b251e08963fe004b6e371"],null,"texto_com_figura",null,[]],["28ee372c0d53e4c232","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",3,"C",["c023bc48e4483ddba57a1744"],null,"texto_com_figura",null,[]],["274953fe517959bcdb","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",7,"E",["e6c098b0c169af2f3cd1ffee"],null,"texto_com_figura",null,[]],["9ae6a394178d78f3a5","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",9,"A",["9e710853bd90e9ea4e3717db"],null,"texto_com_figura",null,[]],["cd5cebd4a4df2516ee","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",4,"C",[],null,"texto",null,[]],["fa5cdb06f571c1e3be","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",5,"E",[],null,"texto",null,[]],["d86d0485f6e1e5e5e9","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",6,"A",[],null,"texto",null,[]],["06f1b903ac318fe9b1","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",8,"D",[],null,"texto",null,[]],["637123132a63b5b870","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",10,"B",[],null,"texto",null,[]],["8be47d9d4dd01453b4","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",11,"C",[],null,"texto",null,[]],["a3196ddab2232c2d8c","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",12,"C",[],null,"texto",null,[]],["6bb6e0785c02f6b910","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",13,"D",[],null,"texto",null,[]],["83c735124a50941e8c","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",14,"C",[],null,"texto",null,[]],["a2b5bd58783f94600e","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",15,"B",[],null,"texto",null,[]],["3fbb81215bb6a4d061","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",16,"A",[],null,"texto",null,[]],["84b05f5c37624213fa","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",17,"E",[],null,"texto",null,[]],["af9c9def3a11cfc3f2","Objetivas","UFPR",2024,1,1,"Geral (ordem publicada)",18,"E",[],null,"texto",null,[]]]){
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
 assert.equal(imgs.size,4);
});
