import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2022 Geografia com resolução do Prepara e UFU 2024 Linguagens com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["bf73afe96a83936caa","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",1,null,["a6f0e152c7d59083089096c2","7b8665edc003a72d59a0dff9"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["082235dd97ac7319ff","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",3,null,["5806423f266dc1a9b0270bf5"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["2b42802d2e5c7e49ef","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",4,null,["defa1004ffa0f60dc2723034"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["2c26172d736b155781","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",5,null,["926714fbec396a8819ad1166"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["e96ed8d8e70765da87","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",2,null,[],null,"texto",null,["a","b","c"],"Geografia"],["a4667049293591221a","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",49,"B",[],null,null,null,[],"Português"],["d9b469a4a4e70909f3","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",50,"D",[],null,null,null,[],"Português"],["1ffdc1d816f59915fb","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",51,"D",[],null,null,null,[],"Português"],["0515ff5fe08eca4163","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",52,"C",[],null,null,null,[],"Português"],["71c130ef53b7ae0880","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",53,"B",[],null,null,null,[],"Português"],["e33bd72c20dda23a89","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",55,"A",[],null,null,null,[],"Português"],["0086b98a3bb4911d18","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",56,"C",[],null,null,null,[],"Português"],["896a70b0b679228adf","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",57,"D",[],null,null,null,[],"Literatura"],["6857bec548e3fd870f","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",58,"B",[],null,null,null,[],"Literatura"],["8d572333d6e8cdacd2","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",59,"B",[],null,null,null,[],"Literatura"],["e66bad5a2c4426be08","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",61,"C",[],null,null,null,[],"Literatura"],["210de157781e9c7356","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",62,"C",[],null,null,null,[],"Literatura"],["3a555c516f73d60e44","Objetivas","UFU",2024,1,1,"2024-2 — Tipo 1",64,"D",[],null,null,null,[],"Literatura"]]){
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
 assert.equal(imgs.size,5);
});
