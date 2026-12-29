import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2025 Humanas e 2026 Matemática: lote 77 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["d9cd7129dfb9581165","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",37,"A",[],null,"texto",null,[]],["6d1fbc802835b63aa8","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",38,"D",[],null,"texto",null,[]],["6e6b9e57e50e80e632","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",40,"C",[],null,"texto",null,[]],["5f9a8dde007c93836b","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",41,"D",[],null,"texto",null,[]],["2ed078c45e379c7688","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",42,"E",[],null,"texto",null,[]],["a3827001ee7a1ad89f","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",43,"A",[],null,"texto",null,[]],["bd3f0d67181258936a","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",44,"C",[],null,"texto",null,[]],["0c9f094f2692e1a97b","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",45,"B",[],null,"texto",null,[]],["cb1d09b3ae3d2b0478","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",46,"B",[],null,"texto",null,[]],["e04b6196f62f5f9dbd","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",47,"D",[],null,"texto",null,[]],["c6747ad89fce9f0d2d","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",48,"C",[],null,"texto",null,[]],["58d167156c3ce743b7","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",49,"B",[],null,"texto",null,[]],["7bdbcb748ade2c8479","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",50,"E",[],null,"texto",null,[]],["52c325169c3cef2b5c","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",2,"D",["a80489cf11a9b52fd0daf788"],null,"texto_com_figura",null,[]],["7b0dab37f22ef5557a","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",4,"E",["313a911b2e4adf07e1f3dcd5"],null,"texto_com_figura",null,[]],["1326459d65bb4ae7a6","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",5,"A",["9c02b3c55179c8c16cb38b66"],null,"texto_com_figura",null,[]],["e65c3ebba75e2448a9","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",7,"D",["9fe37381ccd26200271f3b95"],null,"texto_com_figura",null,[]],["827761c7e8440a28a3","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",1,"B",[],null,"texto",null,[]],["45f0181d9ffd5e1088","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",3,"C",[],null,"texto",null,[]],["b59caa680251f36142","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",6,"C",[],null,"texto",null,[]],["8d3cdd01b925b8ace3","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",8,"C",[],null,"texto",null,[]],["a03a433cbefb7dc007","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",9,"E",[],null,"texto",null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(caderno==='2026-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
