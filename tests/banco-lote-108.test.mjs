import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Fuvest 2020 Física e 2019 Matemática, resoluções próprias sem espelho oficial com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos,materia] of [["058ad74869b65185b1","Discursivas","Fuvest",2019,2,2,"Compilação do 2º dia",2,null,["c7433a79a7f191aa9bdc9711"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["c5bef6c795ddef5cbb","Discursivas","Fuvest",2019,2,2,"Compilação do 2º dia",3,null,["cdbd11385b1bcdf853dfdf35"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["02df64677b830c02bc","Discursivas","Fuvest",2019,2,2,"Compilação do 2º dia",5,null,["596d78ba6739aa098ca9288d"],null,"texto_com_figura",null,["a","b","c"],"Matemática"],["8dc7ada7b3061fbd2d","Discursivas","Fuvest",2019,2,2,"Compilação do 2º dia",1,null,[],null,"texto",null,["a","b","c"],"Matemática"],["d66b56dabb289e03b8","Discursivas","Fuvest",2019,2,2,"Compilação do 2º dia",4,null,[],null,"texto",null,["a","b","c"],"Matemática"],["12205f32c24d9902f9","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",1,null,["6510c771241dc050ad11e969","0e1448f82fbd766896858afc"],null,"texto_com_figura",null,["a","b","c"],"Física"],["1d188685ef234e6056","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",4,null,["7da59473a38584ed8bdd3935"],null,"texto_com_figura",null,["a","b","c"],"Física"],["e998d3568771d3f0c6","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",5,null,["fc4ab9c7a3e95c53c5969ba0"],null,"texto_com_figura",null,["a","b","c"],"Física"],["78676fa5db471be711","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",6,null,["f852b6f38688f3adc577854b"],null,"texto_com_figura",null,["a","b","c"],"Física"],["8bda9f19c5db651537","Discursivas","Fuvest",2020,2,2,"Compilação do 2º dia",2,null,[],null,"texto",null,["a","b","c"],"Física"]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(prova==='Fuvest' && tipo==='Discursivas'?{materia}:{}),...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ','UFU'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':prova==='UFU' && ano===2024 && dia===1 && fase===1 && caderno==='2024-2 — Tipo 1' && !idioma && (numero<41||numero>48)?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && caderno==='2025-2 — Francês (Tipo único)' && idioma==='Francês' && numero>=41 && numero<=48?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2025 && dia===1 && fase===1 && ((caderno==='2025-2 — Tipo 1' && !idioma && (numero<41||numero>48))||(['Inglês','Espanhol'].includes(idioma) && caderno==='2025-2 — Tipo 1 — '+idioma && numero>=41 && numero<=48))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFU' && ano===2026 && dia===1 && fase===1 && (caderno==='2026-2 — Tipo 1'||(['Inglês','Espanhol','Francês'].includes(idioma) && caderno==='2026-2 — Tipo 1 — '+idioma && numero>=16 && numero<=20))?'UFU_DEFINITIVO_PUBLICADO':prova==='UFPR' && [2024,2025,2026].includes(ano) && dia===1 && fase===1 && caderno==='Geral (ordem publicada)'?'GABARITO_DEFINITIVO':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
