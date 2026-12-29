import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp Humanas e UERJ Matemática 2019: lote 61 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["94368176fa0c41ea5b","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",46,"C",["006038381df2d38e5bb605a0"],null,"texto_com_figura",null,[]],["00b33a483bd795842e","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",47,"E",["3c76373fc66b58c4c1d76cd3"],null,"texto_com_figura",null,[]],["08a820870565753e14","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",49,"E",["e33a1328677e33fec29d1612"],null,"texto_com_figura",null,[]],["6f81321f22bbedf565","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",51,"B",["efe815f0da135305404bcf8e"],null,"texto_com_figura",null,[]],["f854d268f3c91415d2","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",52,"D",["ead5c55b1285167b1e3de67d"],null,"texto_com_figura",null,[]],["933003fa2bfb2aa37b","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",53,"A",["48f7e1523685ae26abaf4ad2"],null,"texto_com_figura",null,[]],["543cd0ec1ef89abed8","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",54,"C",["4feb715fe3f1ef536ee13ef7"],null,"texto_com_figura",null,[]],["09de7c22e1af023ae5","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",48,"A",[],null,"texto",null,[]],["851e460a8305ecb522","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",50,"B",[],null,"texto",null,[]],["b8aaaee7730613d837","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",55,"E",[],null,"texto",null,[]],["758581728a79695f17","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",56,"E",[],null,"texto",null,[]],["ceb5718775f0c46749","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",57,"D",[],null,"texto",null,[]],["0a30a9b935dd7762bf","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",59,"A",[],null,"texto",null,[]],["9009f91a6dec885ec9","Objetivas","Unesp",2019,1,1,"Conhecimentos Gerais 001 — imprensa V1",60,"B",[],null,"texto",null,[]],["82b4f3ab0715a0cc3c","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",1,null,["540268d63e38bca67699491e"],null,"texto_com_figura",null,["Resposta"]],["8a1bda40e1e177d608","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",3,null,["6381165ccebe692d85078214"],null,"texto_com_figura",null,["Resposta"]],["73dffc441427b2ff77","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",4,null,["eeb1aea52dd05282e1a8510d"],null,"texto_com_figura",null,["Resposta"]],["084a78b3c2077e4f2f","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",5,null,["1919c72b09407b65d579d1e5"],null,"texto_com_figura",null,["Resposta"]],["1a33c46d548ad03519","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",7,null,["3e372df278c9f99b7b66dbc0"],null,"texto_com_figura",null,["Resposta"]],["c92b7229d0fbbed2e8","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",8,null,["9c515fdb114a90799485b6f3"],null,"texto_com_figura",null,["Resposta"]],["081bfbfdef7f68c13b","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",9,null,["0b0c81f128542bf01d137c75"],null,"texto_com_figura",null,["Resposta"]],["c14febce8bd43969f5","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",2,null,[],null,"texto",null,["Resposta"]],["871a70ddaa6f520f99","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",6,null,[],null,"texto",null,["Resposta"]],["77da20a6742f92b273","Discursivas","UERJ",2019,2,null,"Exame Discursivo — Matemática",10,null,[],null,"texto",null,["Resposta"]]]){
  const f={tipo,prova,ano,caderno,q:numero,origem:'Prova',...(dia?{dia}:{}),...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,['Unicamp','UERJ'].includes(prova)?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,prova==='Unesp' && ano===2020 && fase===1 && dia===1 && caderno==='Conhecimentos Gerais 001 — imprensa V1'?'GABARITO_APOS_RECURSOS':'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,14);
});
