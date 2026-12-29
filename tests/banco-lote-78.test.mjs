import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFU Espanhol e UFPR 2025 Humanas: lote 78 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["f7c68d667ab28da850","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",51,"E",[],null,"texto",null,[]],["eb2e55eb7ab93c3a53","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",52,"A",[],null,"texto",null,[]],["90ec5e6c04c8124a98","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",53,"A",[],null,"texto",null,[]],["5ad244ff568cbee4f3","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",54,"C",[],null,"texto",null,[]],["75a4449a7e65957193","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",73,"B",[],null,"texto",null,[]],["e994e0f6f265987e6e","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",74,"C",[],null,"texto",null,[]],["c1ace76a4a7a95a897","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",75,"D",[],null,"texto",null,[]],["bd88f13b94f9e78937","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",76,"E",[],null,"texto",null,[]],["52d4fded3928dd091b","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",77,"A",[],null,"texto",null,[]],["a99fcc794b1b181049","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",78,"D",[],null,"texto",null,[]],["6d59cde6e9689ba670","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",79,"A",[],null,"texto",null,[]],["aceb17df213426147a","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",80,"E",[],null,"texto",null,[]],["c81b5452c501422796","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",81,"C",[],null,"texto",null,[]],["f778b5d1725bdfa998","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",82,"A",[],null,"texto",null,[]],["192ae5596aa0abfa55","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Espanhol",17,"D",["bf0c8c767e7c40a0f0bdf0a8"],null,null,"Espanhol",[]],["fa47cb043998f99ab5","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Espanhol",19,"D",["b0cf96a587509658a6a47e56"],null,null,"Espanhol",[]],["99b8a4325d33805bf7","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Espanhol",18,"A",[],null,null,"Espanhol",[]],["42aeeb25daed0d75e3","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Espanhol",20,"A",[],null,null,"Espanhol",[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
