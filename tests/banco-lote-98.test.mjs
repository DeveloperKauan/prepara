import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2023 Física F01–06 e UFU 2024 Matemática com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["953a7837266572fbdb","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",65,"C",["20020234a7509b91ba8aab75"],null,null,null,[],"Matemática"],["7a91b131e6bc2023c5","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",67,"D",["663cc4d6865d1cced8f8feff"],null,null,null,[],"Matemática"],["1dd8ac39aa6111ff26","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",68,"C",["f09b93491b07d69196f72c13"],null,null,null,[],"Matemática"],["c38d2e4f2a575aefe3","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",69,"B",["e4e66d5245048a2daf871582"],null,null,null,[],"Matemática"],["df726b8ad7677f32d5","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",72,"A",["f7cfb6379a554290653b8831"],null,null,null,[],"Matemática"],["80e87cdc2b568f9ebc","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",66,"C",[],null,null,null,[],"Matemática"],["e01603997de84e0254","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",70,"B",[],null,null,null,[],"Matemática"],["4cfe6614a7b4276abe","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",71,"A",[],null,null,null,[],"Matemática"],["cc4c84ff5520180b8a","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",1,null,["fa17d4b57dadd19705589a72"],null,"texto_com_figura",null,["a","b","c"],"Física"],["82ab89e217f6595569","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",2,null,["44b2e2e0bf0b3ba4a0a9f866","767dd1f53c0f366eae2f047d"],null,"texto_com_figura",null,["a","b","c"],"Física"],["5cf74b0d7ba5da9f81","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",4,null,["d27ecee59579e177bba6bec9"],null,"texto_com_figura",null,["a","b","c"],"Física"],["762d198d6d40439790","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",6,null,["495da32f8a26843a797c5eda"],null,"texto_com_figura",null,["a","b","c"],"Física"],["5775d02a9b193a671c","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",3,null,[],null,"texto",null,["a","b","c"],"Física"],["d5d163367a09e29dc3","Discursivas","Fuvest",2023,2,2,"Compilação do 2º dia",5,null,[],null,"texto",null,["a","b","c"],"Física"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2024 && dia===1 && fase===1 && caderno==='2024-2 — Tipo 1' && !idioma && (numero<41||numero>48)?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Francês (Tipo único)' && idioma==='Francês' && numero>=41 && numero<=48?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(['Inglês','Espanhol'].includes(idioma) && caderno==='2025-2 — Tipo 1 — '+idioma && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,10);
});
