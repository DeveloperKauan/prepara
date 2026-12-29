import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2021 Matemática e Geografia completas, comentários do Prepara sem espelho oficial com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["c615d146bc454c6fb8","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",1,null,["938bd4ad296e54277ba6762a"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["f70fd0fe6759ff4e4c","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",4,null,["5ba6fe7d5b58bb174bb604aa"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["de131fed68e6f42cc9","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",5,null,["03a6b78be40cdaf3adc31725","316161bf16824780f47b2c49"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["70d94533bdfab19da9","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",6,null,["f696e27944e8861029c0b076"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["3a6ba70cb36c233b67","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",2,null,[],null,"texto",null,["a","b","c"],"Matemática"],["2518ad2f518dcb9553","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",3,null,[],null,"texto",null,["a","b","c"],"Matemática"],["ca7d7569174de13ee7","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",1,null,["2b328d02c491b83433e74dcb"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["fe95abf189a5e9553f","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",2,null,["979d08c9b8510eb0ade60205"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["f8c840748d007baebe","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",3,null,["e63a2412fd478a3305808ddf"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["cd3b905f1f745f0070","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",5,null,["d577f7c2aaa11836e33182a9"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["5050c85119d56109f1","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",4,null,[],null,"texto",null,["a","b","c"],"Geografia"],["ce52314cbbdd35593e","Discursivas","Fuvest",2021,2,2,"Compilação do 2º dia",6,null,[],null,"texto",null,["a","b","c"],"Geografia"]]){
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
 assert.equal(imgs.size,9);
});
