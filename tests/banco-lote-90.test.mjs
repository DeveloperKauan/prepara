import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2026 segunda fase Matemática e UFU 2025 Natureza: lote 90 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const fu={tipo:'Discursivas',prova:'Fuvest',ano:2026,fase:2,dia:2,caderno:'B-W',origem:'Prova'};
 assert.equal((await get({...fu,materia:'Matemática'})).total,6);
 assert.equal((await get({...fu,materia:'Matemática',q:5})).questao.meta.id,'0308748546adcd0a5c');
 assert.equal((await get({...fu,materia:'Biologia',q:4})).questao.meta.id,'98c97ae54340953778');
 assert.equal((await get({...fu,materia:'Biologia',q:6})).questao.meta.id,'39e0c707b0ae0c7526');
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["e8a9deab18383c5e5e","Discursivas","Fuvest",2026,2,2,"B-W",1,null,["b754d0ef2e63aaf355b51d64"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["d368e1af869e0efba3","Discursivas","Fuvest",2026,2,2,"B-W",3,null,["d19cf28851bacbcb6fc2f7a8"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["5f0cdf0e528e1ad47f","Discursivas","Fuvest",2026,2,2,"B-W",2,null,[],null,"texto",null,["a","b","c"],"Matemática"],["9b6e7298127866aa35","Discursivas","Fuvest",2026,2,2,"B-W",4,null,[],null,"texto",null,["a","b","c"],"Matemática"],["a68ddce53c0b3e27ee","Discursivas","Fuvest",2026,2,2,"B-W",6,null,[],null,"texto",null,["a","b","c"],"Matemática"],["e5d646ecf995300a12","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",2,"A",["4ec276016dd06954372b316b"],null,null,null,[],"Biologia"],["fd0f7bedb86510a12a","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",6,"C",["2615b02e1e2ec98fd4dec60a"],null,null,null,[],"Biologia"],["c9fdfc2265aed52c13","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",7,"C",["4953816995134bf67cb4cd97"],null,null,null,[],"Biologia"],["521d56eddd4cb39a9f","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",17,"D",["9da6fc9c58a08f5adfa66622"],null,null,null,[],"Física"],["dd6599aa376de082ad","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",19,"A",["7587120db54ae6823cdda4d6"],null,null,null,[],"Física"],["49736988a6e5634ec1","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",20,"C",["8d938363d19ed200a4203e8c"],null,null,null,[],"Física"],["07b01488a6dc365b62","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",21,"B",["6f92d9202607ceec8fd5a7aa"],null,null,null,[],"Física"],["d580f9f2309fba4e7e","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",24,"B",["4abbcbc4e8e3d3a63701d0bd"],null,null,null,[],"Física"],["dc625c841167b4eb9b","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",1,"D",[],null,null,null,[],"Biologia"],["90809b07118cd97204","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",3,"A",[],null,null,null,[],"Biologia"],["b67f58b15742c45648","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",4,"C",[],null,null,null,[],"Biologia"],["8fb0d86c813779f5ab","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",5,"B",[],null,null,null,[],"Biologia"],["82df14cda1005bdda0","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",18,"A",[],null,null,null,[],"Física"],["062add8f5652a57535","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",22,"C",[],null,null,null,[],"Física"],["b73877c5cbfb18f9ab","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",23,"B",[],null,null,null,[],"Física"],["c9fc0d0cff1d62543a","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",73,"B",[],null,null,null,[],"Química"],["e9a8b678c3f37b70d8","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",75,"C",[],null,null,null,[],"Química"],["049183bf1be806cf7e","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",76,"A",[],null,null,null,[],"Química"],["7e03b6ca676719de8d","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",77,"B",[],null,null,null,[],"Química"],["663c069a6fd57fafbd","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",78,"B",[],null,null,null,[],"Química"],["7165162c16baa677ca","Objetivas","UFU",2025,1,1,"2025-2 — Tipo 1",79,"A",[],null,null,null,[],"Química"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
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
 assert.equal(imgs.size,10);
});
