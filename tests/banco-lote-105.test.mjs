import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2022 Física e 2020 Geografia, resoluções do Prepara com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["505e7ad94e6ee421a7","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",1,null,["3654b48efc08ebee9ff29d06"],null,"texto_com_figura",null,["a","b","c"],"Física"],["f006d37361206fea59","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",2,null,["c892d40a18c4a507d896267d"],null,"texto_com_figura",null,["a","b","c"],"Física"],["1ab461bd7fa3f8f573","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",3,null,["2f29860ea4fe5b1e90b97341"],null,"texto_com_figura",null,["a","b","c"],"Física"],["d42e041c7148098761","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",4,null,["caddb780faeeb575ccde8f29"],null,"texto_com_figura",null,["a","b","c"],"Física"],["d7c93a731ed5a8a7f7","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",5,null,["93025ed60c699453ad37483e"],null,"texto_com_figura",null,["a","b","c"],"Física"],["4e3bec451ec25c7502","Discursivas","Fuvest",2022,2,2,"Compilação do 2º dia",6,null,["0b658429e877b148e80b1363"],null,"texto_com_figura",null,["a","b","c"],"Física"],["40d72ffdf5c1aa8399","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",2,null,["57518bd140b8f701a967895f"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["1eccd6c5d21eb4ab69","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",3,null,["2b243e9c6b6dbed7346095dc"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["960c7ef7fcf72e0e3d","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",4,null,["83eb54fde5e44b10348ba35c"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["ea9b14031e029b09eb","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",6,null,["1ca93440917b9c4108d8ea6c"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["67f36008b23faaf974","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",5,null,[],null,"texto",null,["a","b","c"],"Geografia"]]){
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
