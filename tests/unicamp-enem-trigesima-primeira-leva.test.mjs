import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["b7825fa69108bfb48b","Discursivas","Unicamp",2023,2,2,"CHA",10,null,[],null,"texto",null],["5ed6669e568a056b05","Discursivas","Unicamp",2023,2,2,"CHA",13,null,[],null,"texto",null],["4a8a8628d6150507cf","Discursivas","Unicamp",2020,2,2,"CBS",15,null,["e54c54ec5f1fbf94827842de"],null,"texto_com_figura",null],["c31682fb7e4c99f5e2","Discursivas","Unicamp",2020,2,2,"CBS",16,null,["a84d2183c57a689fc962fdd2"],null,"texto_com_figura",null],["03d65d3f77891b1876","Discursivas","Unicamp",2021,2,2,"CBS",14,null,["5bd66e27a4bd80559c123cd9"],null,"texto_com_figura",null],["843dd4d7b2316cd652","Discursivas","Unicamp",2021,2,2,"CBS",15,null,["9843c3fab74fc91449d20a52"],null,"texto_com_figura",null],["4e3e8d789ce1669816","Discursivas","Unicamp",2023,2,2,"CHA",11,null,["397e2f63d67c9dce153a1b29"],null,"texto_com_figura",null],["71b46176005aa2c5d1","Discursivas","Unicamp",2023,2,2,"CHA",12,null,["1ded5c2474361369dc31a4d5"],null,"texto_com_figura",null],["6923d7282c517162ca","Discursivas","Unicamp",2023,2,2,"CHA",14,null,["8645b451155cd425b704e1f5"],null,"texto_com_figura",null],["b95051de22a7534e9a","Discursivas","Unicamp",2022,2,1,"COMUM",1,null,[],null,"texto",null],["a75d869b9415a93756","Discursivas","Unicamp",2022,2,1,"COMUM",2,null,[],null,"texto",null],["b6b74bdcd31f7c3524","Discursivas","Unicamp",2022,2,1,"COMUM",4,null,[],null,"texto",null],["1bed1767ca3a849ba5","Discursivas","Unicamp",2022,2,1,"COMUM",6,null,[],null,"texto",null],["6ddc7116ea369d27ac","Discursivas","Unicamp",2022,2,1,"COMUM",5,null,["49f1374f40a4ebcbeb654928"],null,null,null],["119976c9a59acfb140","Discursivas","Unicamp",2020,2,2,"CBS",20,null,["2cf501f14868fb72b68cfdf7"],null,"texto_com_figura",null],["c61ff78706b8ae7f0f","Discursivas","Unicamp",2020,2,2,"CBS",21,null,["d6c785b9de2738e303dab531"],null,"texto_com_figura",null],["54fddb629cd18c70f8","Discursivas","Unicamp",2021,2,2,"CBS",17,null,["0f619ba506ea7560b8266582"],null,"texto_com_figura",null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else {
   assert.equal(q.opcoes,undefined);assert.equal(q.temResolucao,false);assert.equal((await fetch(base+'/'+id+'/resolucao')).status,404);
   if(formato)assert.ok(q.texto);else assert.ok(q.figuras?.some(i=>i.inteira));
   assert.deepEqual(q.partes.map(p=>p.rotulo),['a','b']);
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
