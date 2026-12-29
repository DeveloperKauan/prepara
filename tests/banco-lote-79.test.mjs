import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR 2026 Física e Natureza: lote 79 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["fba2eed85c54cd081e","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",10,"C",["8be8e70e112f9237866d8cfa"],null,"texto_com_figura",null,[]],["c002385bc7908848ad","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",11,"C",["8be8e70e112f9237866d8cfa"],null,"texto_com_figura",null,[]],["c8bd42dc046f1109d4","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",12,"E",["8be8e70e112f9237866d8cfa"],null,"texto_com_figura",null,[]],["c6cd75d2caee6616d3","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",13,"B",[],null,"texto",null,[]],["f3036378b0ef782253","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",14,"E",[],null,"texto",null,[]],["accf663ead01dc377a","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",16,"C",[],null,"texto",null,[]],["88c97500d23def1e46","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",17,"D",[],null,"texto",null,[]],["d8837ea343c8e39554","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",18,"C",[],null,"texto",null,[]],["91bb587c2f731e3476","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",27,"E",["8e6a4c522c83d50d1e16ba1b"],null,"texto_com_figura",null,[]],["eeea195e5af2682507","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",31,"E",["cfd42e11d0be63a8b0a9acb6"],null,"texto_com_figura",null,[]],["4c5c3b1e57fbe28cd5","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",35,"E",["7923bea4af0df5038fe03dfa"],null,"texto_com_figura",null,[]],["8bd90893c1831812ff","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",21,"C",[],null,"texto",null,[]],["2c0dceaeeb8dafe4bc","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",26,"C",[],null,"texto",null,[]],["f6037a5e817cbbf5ba","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",30,"A",[],null,"texto",null,[]],["5d8a19b4e2ba03ee09","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",32,"A",[],null,"texto",null,[]],["3bb83f4255d3175729","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",33,"E",[],null,"texto",null,[]],["d65ecf1ece574ab379","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",36,"B",[],null,"texto",null,[]]]){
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
 assert.equal(imgs.size,4);
});
