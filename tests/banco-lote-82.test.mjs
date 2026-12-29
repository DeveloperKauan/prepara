import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2025 Física e Matemática: lote 82 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["30a76eda845f77b919","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",9,"D",["180c2ad6a72c1aea983a18e9"],null,"texto_com_figura",null,[]],["c32bec9a61a3b031f1","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",1,"C",[],null,"texto",null,[]],["8afb374ecc8d63f155","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",2,"D",[],null,"texto",null,[]],["afdef16d179cc29247","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",3,"E",[],null,"texto",null,[]],["a8fa1490af7063d468","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",4,"E",[],null,"texto",null,[]],["8a1fecff66f3dc89fd","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",5,"A",[],null,"texto",null,[]],["597749eb5ffcf03018","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",6,"D",[],null,"texto",null,[]],["a938fbdda9175acebf","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",7,"A",[],null,"texto",null,[]],["75b6658939eccf8415","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",8,"C",[],null,"texto",null,[]],["aaa73d836d75bd144b","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",10,"C",["7579f64cf1f21081d254044c"],null,"texto_com_figura",null,[]],["02db83e4be00de8635","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",11,"B",["7579f64cf1f21081d254044c"],null,"texto_com_figura",null,[]],["c6e67031f0b4756efc","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",12,"C",["7579f64cf1f21081d254044c"],null,"texto_com_figura",null,[]],["caa4566fbd54eff667","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",16,"E",["bffc0d0234dc2c9ae5a5a0ae"],null,"texto_com_figura",null,[]],["539b01cb84eeeab36e","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",17,"D",["bffc0d0234dc2c9ae5a5a0ae"],null,"texto_com_figura",null,[]],["16a1058dc403bebe0a","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",13,"D",[],null,"texto",null,[]],["68b0057fd2aa32218a","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",14,"A",[],null,"texto",null,[]],["dc585bfee4ba69687d","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",15,"D",[],null,"texto",null,[]],["192e24985a701c23e1","Objetivas","UFPR",2025,1,1,"Geral (ordem publicada)",18,"E",[],null,"texto",null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,3);
});
