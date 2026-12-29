import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2024 Física F01–06 e UFU 2025-2 Espanhol com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["3479e6282f4bd07080","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",43,"C",["a7dc9e6c714d2bbc01595197"],null,null,"Espanhol",[],"Espanhol"],["3b2805f79c3ba7902a","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",44,"B",["63fe6e3a8d0dd2665b93d5d6"],null,null,"Espanhol",[],"Espanhol"],["b763508f42d8497ca0","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",45,"C",["221c95e3df0d477ccdc883ec"],null,null,"Espanhol",[],"Espanhol"],["972f6c466dbc247502","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",41,"A",[],null,null,"Espanhol",[],"Espanhol"],["a4b5638fe535dd8f1d","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",42,"A",[],null,null,"Espanhol",[],"Espanhol"],["fa2219fdba14265133","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",46,"B",[],null,null,"Espanhol",[],"Espanhol"],["8040857edbe43e88ce","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",47,"A",[],null,null,"Espanhol",[],"Espanhol"],["75b5e7d686e3698f86","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1 — Espanhol",48,"A",[],null,null,"Espanhol",[],"Espanhol"],["09a6a97a268d4ac6bb","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",2,null,["13c9938a0233af2f860aeffc"],null,"texto_com_figura",null,["a","b","c"],"Física"],["37a4927d913804c8fe","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",3,null,["c31b2e1d985ee0c9fbe2804f"],null,"texto_com_figura",null,["a","b","c"],"Física"],["2c39c6cc23e6f3bf9e","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",5,null,["af68f4653ba2d10da4e599cb","95901233a01899730e1c38c5"],null,"texto_com_figura",null,["a","b","c"],"Física"],["03fdb0a7773b7195cc","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",1,null,[],null,"texto",null,["a","b","c"],"Física"],["04f122b2082aca1182","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",4,null,[],null,"texto",null,["a","b","c"],"Física"],["fa974befa936f8ac13","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",6,null,[],null,"texto",null,["a","b","c"],"Física"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Francês (Tipo único)' && idioma==='Francês' && numero>=41 && numero<=48?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(['Inglês','Espanhol'].includes(idioma) && caderno==='2025-2 — Tipo 1 — '+idioma && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
