import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2024 Matemática e Geografia: lote 95 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["b25b814236cc562f8b","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",1,null,["0b29fae10aae32ab60ed565e","59c7d249331678d5a7b9329c","30ff6840ff7afe95cc6c02ac"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["af4da0633622ae7064","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",4,null,["513cdc8925b8a520dc7c7512"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["c29e6c765d5047d553","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",5,null,["aa19153df21310f04adad650"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["11e5d1a074dd468959","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",3,null,[],null,"texto",null,["a","b","c"],"Matemática"],["99bdf0107e412d548d","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",6,null,[],null,"texto",null,["a","b","c"],"Matemática"],["b1ab4b4017ab264929","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",3,null,["c207a20c6822679286e30b73"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["837b11e07d249e30ba","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",4,null,["1ed57acba710d98f09450171"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["d0ed16f36b8fb87bae","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",6,null,["20544da6be1f27f37c402bd8"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["1e732b915c90a490fc","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",1,null,[],null,"texto",null,["a","b","c"],"Geografia"],["1045299d0fbdd77e6e","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",2,null,[],null,"texto",null,["a","b","c"],"Geografia"],["6d53a74e9f556f3571","Discursivas","Fuvest",2024,2,2,"Compilação do 2º dia",5,null,[],null,"texto",null,["a","b","c"],"Geografia"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Francês (Tipo único)' && idioma==='Francês' && numero>=41 && numero<=48?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(caderno==='2025-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,8);
});
