import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('UFPR Ciências Humanas e Unesp Matemática: lote 74 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["73a18433c244829fb8","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",51,"A",[],null,"texto",null,[]],["8e64513ec84e3c8b61","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",52,"B",[],null,"texto",null,[]],["23dc9256dc7a90179d","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",53,"E",[],null,"texto",null,[]],["63459f44c8b9b8c359","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",54,"D",[],null,"texto",null,[]],["9e5e044ff6df90c3cd","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",73,"B",[],null,"texto",null,[]],["78219e49ec35d2ec9c","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",74,"C",[],null,"texto",null,[]],["d8efd78534f6922099","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",75,"E",[],null,"texto",null,[]],["14f1eefaefe9cceeb5","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",76,"C",[],null,"texto",null,[]],["cf1b13c233db8727c2","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",77,"D",[],null,"texto",null,[]],["187c8bcfff4fb8f8e9","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",78,"D",[],null,"texto",null,[]],["31f55b3b3505d8b355","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",79,"B",[],null,"texto",null,[]],["6fc8c74a044e3718e4","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",80,"D",[],null,"texto",null,[]],["ac41abd4235a881e16","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",81,"A",[],null,"texto",null,[]],["35d34fb3fddf90d784","Objetivas","UFPR",2026,1,1,"Geral (ordem publicada)",82,"C",[],null,"texto",null,[]],["48ca65c198183cf230","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"E",["2cdf0f0ffc6417566c22772b"],null,null,null,[]],["53284002f31ddbf244","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"A",["3b70ee8c5af7f2276ab59bb2"],null,null,null,[]],["8adc462a6d26db8ee4","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"D",["84e0e496bcac4fb58d38e7e2"],null,null,null,[]],["9263fe87f64cc91005","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"B",["7099dc15fe89348bc277f918"],null,null,null,[]],["87349274a7969b666b","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",89,"E",["75580c5fd68c2d6d3c66b83f"],null,null,null,[]],["f20aa2931892bee824","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"A",["c2f13844e3312fed3aa2def0"],null,null,null,[]],["f8275eca0ccb5b0c1d","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"B",[],null,null,null,[]],["beba836422e23f39e4","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",88,"C",[],null,null,null,[]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(caderno==='2026-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && ano===2026 && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,6);
});
