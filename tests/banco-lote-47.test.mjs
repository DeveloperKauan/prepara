import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp e UERJ Matemática: lote 47 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["527e272300599ccaef","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",83,"E",["5272811d1840bcfee7b76e40"],null,null,null,[]],["9bbfdb35944438f72c","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",84,"E",["077c040f676a2578e14a091d"],null,null,null,[]],["6ca5999648cf04e945","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",86,"B",["30237a83ece6a0a9f15539ec"],null,null,null,[]],["99babe98cfe163c308","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",87,"D",["43f8d4b4e44182b97762d7e2"],null,null,null,[]],["59c1a23425e7374e96","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",88,"C",["0b7156d9796311075148dac5"],null,null,null,[]],["60f6b40bc9edabcb69","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",89,"A",["2adc4793dfc951e7de894077"],null,null,null,[]],["3a2dbc69ec4dc60a51","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",90,"B",["fa074ecd42b417dbbca6b58f"],null,null,null,[]],["866b0190d09c110f3d","Objetivas","Unesp",2023,1,1,"Conhecimentos Gerais 001 — imprensa V1",85,"C",[],null,null,null,[]],["6ca5d463176c044a7b","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",2,null,["58b269dee843932f39546019"],null,"texto_com_figura",null,["Resposta"]],["4d198c869729d6a96b","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",5,null,["7a9ddc6783704c97756b5a83"],null,"texto_com_figura",null,["Resposta"]],["e220fc1118e45bd87b","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",6,null,["b5377f8689a92916fe4ceeaf"],null,"texto_com_figura",null,["Resposta"]],["e2fa9c5f7983216a6e","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",7,null,["7f88aabd3b165bdd03f62e23"],null,"texto_com_figura",null,["Resposta"]],["0c2f8cb0d8035228db","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",8,null,["06c0ef166d79f021f4ee4c15"],null,"texto_com_figura",null,["Resposta"]],["4a48ba68e41353f238","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",1,null,[],null,"texto",null,["Resposta"]],["2dab75ebba54809be3","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",3,null,[],null,"texto",null,["Resposta"]],["72c862cbd4625c7fa6","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",4,null,[],null,"texto",null,["Resposta"]],["0c7fa43295d55afd2f","Discursivas","UERJ",2025,2,null,"Exame Discursivo — Matemática",9,null,[],null,"texto",null,["Resposta"]]]){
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
 assert.equal(imgs.size,12);
});
