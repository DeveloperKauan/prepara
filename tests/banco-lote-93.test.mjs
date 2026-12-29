import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2025 F2 Matemática e Geografia; UFU Francês tipo único: lote 93 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["4705a1e23e7862fa80","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",41,"C",[],null,null,"Francês",[],"Francês"],["ac8021eafdb48054a0","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",42,"D",[],null,null,"Francês",[],"Francês"],["d9fdd7d1aa4a26ccba","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",43,"B",[],null,null,"Francês",[],"Francês"],["098f74ee246fbf878d","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",44,"B",[],null,null,"Francês",[],"Francês"],["f3afc1e302bf02771e","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",45,"C",[],null,null,"Francês",[],"Francês"],["6b47111125391bf3f5","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",46,"A",[],null,null,"Francês",[],"Francês"],["1523614a82738c176f","Objetivas","UFU",2025,1,1,"2025-2 — Francês (Tipo único)",48,"C",[],null,null,"Francês",[],"Francês"],["3bcec44987aef98c8c","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",1,null,["475a0037471a81a87912eec1"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["fa590ee028eb5d69be","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",2,null,["7be93a824fa8828a8773c7ab"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["407fca537e377eed80","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",3,null,["484220d1b1f2f84fa778f098"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["acc12528e11ba8cada","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",6,null,["e796e6bdfc7b234a933026bc","d44dd57baa09de5098bcaba1"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["c016a4bac236c34367","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",4,null,[],null,"texto",null,["a","b","c"],"Matemática"],["e0d5dd0cfdfae20b75","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",5,null,[],null,"texto",null,["a","b","c"],"Matemática"],["51f7f9c7ee4e5408ee","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",1,null,["519ee1ab673dfb5be654dc82"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["5d6594f3d28d31cd56","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",2,null,["a2ffdcf6ae63586f67d99c2d"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["1eef0ddd15c8afe347","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",3,null,["45ae1612e789ff1e496d7c63","49310308a5c91a69c06437ee"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["d1a9ae886948cfadb2","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",4,null,["badf533c7f103fdb8d63631e"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["ede23730f5e0a9c984","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",5,null,["c50330bc6a2e67789776bb60"],null,"texto_com_figura",null,["a","b","c"],"Geografia"],["d0ad36886b7feccbc1","Discursivas","Fuvest",2025,2,2,"Compilação do 2º dia",6,null,["4601afe415703c5837bbf326"],null,"texto_com_figura",null,["a","b","c"],"Geografia"]]){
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
 assert.equal(imgs.size,12);
});
