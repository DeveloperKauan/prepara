import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2018 Natureza e UFU Linguagens e Inglês: lote 72 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["f4aee9e8671df8b65a","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",2,"B",["f98c42a7479f5b551f371b3c"],null,null,null,[]],["a0bff86918d7a74948","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",11,"D",["d61c50357bf2bee714b2459a"],null,null,null,[]],["12d5a91486af32d213","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Inglês",20,"C",["26cb84aff3acd9d931f8b357"],null,null,"Inglês",[]],["ef3e83e47bd7602c0d","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",1,"B",[],null,null,null,[]],["8bae1f0695e3373168","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",3,"C",[],null,null,null,[]],["71264f532e89314b85","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",4,"A",[],null,null,null,[]],["550db472a485c89a6d","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",5,"C",[],null,null,null,[]],["46d01b72c1bcd8400c","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",7,"D",[],null,null,null,[]],["d301a1f02120d53ec9","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",8,"A",[],null,null,null,[]],["8e661225dd4d11f136","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",9,"B",[],null,null,null,[]],["0fdcf165c57e85b26b","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",10,"B",[],null,null,null,[]],["9a1956be3f53d77ffc","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",12,"B",[],null,null,null,[]],["70bd0386674b9efc2f","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",13,"C",[],null,null,null,[]],["0a1d69d09e2234f3bf","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1",15,"D",[],null,null,null,[]],["6652a55df4eb4a3378","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Inglês",16,"D",[],null,null,"Inglês",[]],["1987483e7d6980de0c","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Inglês",17,"D",[],null,null,"Inglês",[]],["2e1fae59bd56112b67","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Inglês",18,"B",[],null,null,"Inglês",[]],["3c3b91f68d79b293e6","Objetivas","UFU",2026,1,1,"2026-2 — Tipo 1 — Inglês",19,"A",[],null,null,"Inglês",[]],["2be4d5c2aa1692bfeb","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",62,"E",["ad3c6b4ebefd3775c1fd6765"],null,null,null,[]],["7c30d512a07edd8c08","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",63,"C",["fed9940abd3987925e68902e"],null,null,null,[]],["be03fc76882096e8b0","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",64,"E",["dcc6e3b51a26848a625e0b4b","0ea970555e42f8514de5e85f"],null,null,null,[]],["5237bd2d9d6b8e2aad","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",65,"A",["e93ea7db1a8a78b242e181b8"],null,null,null,[]],["7f56b93c0639c8b556","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",68,"E",["df056c7d78f5a2c19cc6f9e8"],null,null,null,[]],["d9d0bfefd0fa518d26","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",70,"D",["9b9dfe1c811d2aaed2f2c5b0"],null,null,null,[]],["882a6a6929494ed4fd","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",73,"C",["7c84dd248f856bcd32c612a5"],null,null,null,[]],["3eee3218a0cc989f6b","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",75,"B",["e0f235737e1b65b536c99831"],null,null,null,[]],["5d9fda7ef4fe610a3d","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",66,"D",[],null,null,null,[]],["0d32e46b10875a4e6a","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",69,"B",[],null,null,null,[]],["6ec851b2140b8bbaad","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",71,"C",[],null,null,null,[]],["1456e6b19911d2d830","Objetivas","Unesp",2018,1,1,"Conhecimentos Gerais 001 — imprensa V1",72,"C",[],null,null,null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(caderno==='2026-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,12);
});
