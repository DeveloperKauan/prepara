import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2026 F2 Geografia e Física: lote 92 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["cd47ae93e57bb5baf1","Discursivas","Fuvest",2026,2,2,"B-W",1,null,["2bdb67c21dfcddb22609c6e4","f972165937cc02d4c25338d8"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["cb44e2aed75afd7ac7","Discursivas","Fuvest",2026,2,2,"B-W",2,null,["e2382da0cff18aea4c856342"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["8db75a41144814f006","Discursivas","Fuvest",2026,2,2,"B-W",4,null,["90095a4cbe8015a342178c7f"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["40302a2aeac8fd08b1","Discursivas","Fuvest",2026,2,2,"B-W",6,null,["15a3ab9af7f2891ba47f2cf6"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["79492906287d46ef57","Discursivas","Fuvest",2026,2,2,"B-W",3,null,[],null,"texto",null,["a","b","c"],"Geografia"],["ca1c9f957b5687324d","Discursivas","Fuvest",2026,2,2,"B-W",1,null,["e5e9f41ba62602614b6d11a2","dd30f97d0c12886a95fffc31"],null,"texto_com_figura",null,["a","b","c"],"Física"],["32108770fc019f68ed","Discursivas","Fuvest",2026,2,2,"B-W",3,null,["87eb4b21b8249793b45b2fd3"],null,"texto_com_figura",null,["a","b","c"],"Física"],["ed34dfacb243be2790","Discursivas","Fuvest",2026,2,2,"B-W",4,null,["7169ae4ef15d6caf01bcba20"],null,"texto_com_figura",null,["a","b","c"],"Física"],["1fbc223795bf4bd993","Discursivas","Fuvest",2026,2,2,"B-W",5,null,["9cbf16adb3d0d64a609eac58","3c11e21f6fd37faab9613f64"],null,"texto_com_figura",null,["a","b","c"],"Física"],["9ec93968ea332a4ee2","Discursivas","Fuvest",2026,2,2,"B-W",6,null,[],null,"texto",null,["a","b","c"],"Física"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(caderno==='2025-2 — Tipo 1 — Inglês' && idioma==='Inglês' && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,11);
});
