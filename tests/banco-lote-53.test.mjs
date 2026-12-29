import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp Biológicas e UERJ Matemática 2027: lote 53 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["5de48204b8122caddb","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",61,"B",["81b25c182ced577df7b01f6d","472c7679e46c9c746464693e"],null,null,null,[]],["6199eb0b730ce00bdb","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",66,"C",["25356abb8742f35915b72543"],null,null,null,[]],["bcad601832f429fa51","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",67,"B",["5ceca31b4d589c5fe0b19f03"],null,null,null,[]],["904ee096afa19fc490","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",71,"E",["f3cf9ef4f4b904a8e7d54579"],null,null,null,[]],["ec4a1779ab088a1a1d","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",74,"C",["4e3d45198189bba53c8cc4d4"],null,null,null,[]],["dbfe73e576fbb404e2","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",75,"A",["7147543fbe511d6c77cf03cd"],null,null,null,[]],["f839d17a658265fa94","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",62,"D",[],null,null,null,[]],["bd04952c4dce3070b6","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",63,"E",[],null,null,null,[]],["6f514446c8eb0b5617","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",64,"A",[],null,null,null,[]],["e8d87cdd20f15b07ee","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",69,"A",[],null,null,null,[]],["572f6a4dead9765974","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",70,"C",[],null,null,null,[]],["a40170aecc09908ce4","Objetivas","Unesp",2022,1,1,"Conhecimentos Gerais 001 — Biológicas — V1",72,"E",[],null,null,null,[]],["099ef00e78fe38628e","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",1,null,["02b6c7285584d444ca7bc537"],null,"texto_com_figura",null,["Resposta"]],["a92e5b717b8a9181ff","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",3,null,["598bee426dea8878675d2ed0"],null,"texto_com_figura",null,["Resposta"]],["a982931cfadb2935c7","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",4,null,["c9381d35fbdb0c7b2ca53ed9"],null,"texto_com_figura",null,["Resposta"]],["fe62669a1a4160fc50","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",5,null,["e1c388b5bd122448e0ef3ef1"],null,"texto_com_figura",null,["Resposta"]],["8c7eb034a0b9b0ea49","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",6,null,["91676255bcc31df8c22f733c"],null,"texto_com_figura",null,["Resposta"]],["6c8bde48e93312b0b8","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",7,null,["5920a9d57ff1e74c63e19983"],null,"texto_com_figura",null,["Resposta"]],["27214e0dcc5250a68b","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",8,null,["a4c3d4640249c81ed0fc75e7"],null,"texto_com_figura",null,["Resposta"]],["3c04cd6ba81786b66c","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",9,null,["2545796b1d24f72edd68b8e4"],null,"texto_com_figura",null,["Resposta"]],["0ae67d4448b24bf1eb","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",2,null,[],null,"texto",null,["Resposta"]],["52d4388e58594f017a","Discursivas","UERJ",2027,2,null,"Exame Discursivo — Matemática",10,null,[],null,"texto",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,15);
});
