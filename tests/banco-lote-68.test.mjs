import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unesp 2017 História e UERJ 2020 Geografia: lote 68 com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma,rotulos] of [["eef31dc37f3b0d948a","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",33,"C",["6474a275b684213f99415d8f"],null,"texto_com_figura",null,[]],["dda1db7af83c8daa87","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",40,"B",["a8bf4316166de54733b0faad"],null,"texto_com_figura",null,[]],["b28967d6eb322ab657","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",41,"A",["2b76b321b125155301d79ce7"],null,"texto_com_figura",null,[]],["7b7483e8164c5ce6bd","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",43,"E",["455c08d0c40368c12fef2a55"],null,"texto_com_figura",null,[]],["e2c3fb5db074fb7e63","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",44,"B",["ebd4bea77e633ca4d0fa5336"],null,"texto_com_figura",null,[]],["6eb8b9e500fd8a990e","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",31,"D",[],null,"texto",null,[]],["3e7ae8e3061f229a46","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",32,"A",[],null,"texto",null,[]],["69116a717d6bd53be0","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",34,"C",[],null,"texto",null,[]],["f9bbcf9be419cda43e","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",35,"E",[],null,"texto",null,[]],["92d8645612719cd347","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",36,"E",[],null,"texto",null,[]],["85ebd128701334447c","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",37,"C",[],null,"texto",null,[]],["93f78d65cc1f25719f","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",38,"D",[],null,"texto",null,[]],["bbb10bfdfd00c17667","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",39,"A",[],null,"texto",null,[]],["a92999bebf0bbe141c","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",42,"C",[],null,"texto",null,[]],["68fee599b542734704","Objetivas","Unesp",2017,1,1,"Conhecimentos Gerais 001 — imprensa V1",45,"D",[],null,"texto",null,[]],["483e1c8a991ae00e4d","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",1,null,["485ec3a761e0d80b7f94eb38"],null,"texto_com_figura",null,["Resposta"]],["597c3a6eca207729c5","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",2,null,["d2a71ec6150ed926ffaceff9"],null,"texto_com_figura",null,["Resposta"]],["e6942a5eb85f442e6e","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",3,null,["5546ec82744a23ddeb267f57"],null,"texto_com_figura",null,["Resposta"]],["4067ea39648975156e","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",5,null,["98495ecc876fae490dfd4b79"],null,"texto_com_figura",null,["Resposta"]],["f5afe200b9b07e5b0e","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",6,null,["6020e95f9ad1ef5987f5a5e9"],null,"texto_com_figura",null,["Resposta"]],["95cb228eb95a22fa7d","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",7,null,["c78621b152234815270363b1"],null,"texto_com_figura",null,["Resposta"]],["7c0727b15a5a742521","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",8,null,["8ede2d2e2ffcc2d01becc516"],null,"texto_com_figura",null,["Resposta"]],["edb7012bd594b4d03a","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",9,null,["ec56f1d7abea364224792bda"],null,"texto_com_figura",null,["Resposta"]],["6fc8e3e1b29614b7dd","Discursivas","UERJ",2020,2,null,"Exame Discursivo — Geografia",10,null,["578010b08260e089e25a2cf6"],null,"texto_com_figura",null,["Resposta"]]]){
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
