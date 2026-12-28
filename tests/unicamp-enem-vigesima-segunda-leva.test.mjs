import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["6fbb3dd68569d5add0","Objetivas","Unicamp",2026,1,1,"Q/X",28,"C",[],null,null,null],["9df13df6477cc838ac","Objetivas","Unicamp",2026,1,1,"Q/X",31,"C",[],null,null,null],["6d9db74cae3d4feb2d","Objetivas","Unicamp",2027,1,1,"Q/Y",30,"A",[],null,null,null],["698054def11867fcf3","Objetivas","Unicamp",2027,1,1,"Q/Y",31,"C",[],null,null,null],["da7633bcf74267516a","Objetivas","Unicamp",2027,1,1,"Q/Y",32,"B",[],null,null,null],["695ba3433abd8e13d4","Objetivas","Unicamp",2027,1,1,"Q/Y",34,"D",[],null,null,null],["55eb987f95236ee665","Objetivas","Unicamp",2027,1,1,"Q/Y",35,"C",[],null,null,null],["e8a200d472a05596ce","Objetivas","Unicamp",2027,1,1,"Q/Y",36,"D",[],null,null,null],["38486cf9e2faae91c9","Objetivas","Unicamp",2027,1,1,"Q/Y",37,"B",[],null,null,null],["b35022896a72039da5","Objetivas","Unicamp",2026,1,1,"Q/X",33,"B",["07140567d7da0f95c26bd785","e79800e39065d9a6c6db3f5e","9711e5d0dfbbb9e9252618c5"],null,null,null],["3fd517c464666d2651","Objetivas","Unicamp",2026,1,1,"Q/X",34,"B",["8a30d7b0dae5412cf4465b23"],null,null,null],["5aaa45425cc59a053f","Objetivas","Unicamp",2027,1,1,"Q/Y",27,"D",["bc830a1ca93108dec409b4fd","a3d0a88bd779583c8f84f701"],null,null,null],["bbf142017cc79ebc54","Objetivas","Unicamp",2019,1,1,"QX",8,"D",[],null,null,null],["abf0e7c376474186b9","Objetivas","Unicamp",2019,1,1,"QX",9,"B",[],null,null,null],["aff7444affeeeb56f5","Objetivas","Unicamp",2019,1,1,"QX",10,"B",[],null,null,null],["1d73d8cc68af3ae096","Objetivas","Unicamp",2019,1,1,"QX",11,"D",[],null,null,null],["9506341c454c20c3d2","Objetivas","Unicamp",2019,1,1,"QX",12,"A",[],null,null,null],["1cb05f0a1ede30d21e","Objetivas","Unicamp",2019,1,1,"QX",14,"C",[],null,null,null],["88258e1927e4e54736","Objetivas","Unicamp",2027,1,1,"Q/Y",1,"B",[],null,null,null],["07a0b59c28229f6815","Objetivas","Unicamp",2027,1,1,"Q/Y",2,"C",[],null,null,null],["2a6351083e5fcf7f4b","Objetivas","Unicamp",2027,1,1,"Q/Y",4,"C",[],null,null,null],["f2569930712e393064","Objetivas","Unicamp",2027,1,1,"Q/Y",6,"B",[],null,null,null],["e4f0585e31aa7d66da","Objetivas","Unicamp",2025,1,1,"QZ",17,"C",["c3185362e7fb805a1cbe451a"],null,null,null],["d53b7e145a844ba7e9","Objetivas","Unicamp",2025,1,1,"QZ",20,"B",["830b034b64b215b3eabd3dbe"],null,null,null],["3edf0ae2c7c7228828","Objetivas","Unicamp",2026,1,1,"Q/X",5,"D",["3e8ab699815a0183d748e81b"],null,null,null],["e475655a5fb717e149","Objetivas","Unicamp",2026,1,1,"Q/X",7,"D",["81e3a90619c50b4b859ed82b"],null,null,null],["7b5ec1ef0ba7288649","Objetivas","Unicamp",2027,1,1,"Q/Y",5,"B",["979555419851f90e0c544dc1"],null,null,null],["4f50b35b06d272b867","Objetivas","Unicamp",2027,1,1,"Q/Y",7,"A",["f32c70709b97dff06c051343"],null,null,null]]){
  const f={tipo,prova,ano,dia,caderno,q:numero,origem:'Prova',...(fase?{fase}:{}),...(idioma?{idioma}:{})};
  const {total,questao:q}=await get(f);assert.equal(total,1,JSON.stringify(f));assert.equal(q.meta.id,id);assert.ok(q.meta.fonte&&q.meta.tema&&q.meta.materia);
  assert.doesNotMatch(JSON.stringify(q),/"(alternativa|resolucao|validade|explicacao)":/);
  if(tipo==='Objetivas'){
   assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
   if(raster){assert.equal(q.opcoesNaImagem,raster);assert.equal(q.opcoes,undefined);assert.ok(q.figuras[0].inteira);}
   else assert.equal(q.opcoes.length,prova==='Unicamp'?4:5);
   const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.equal(resp.alternativa,letra);assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');assert.ok(resp.explicacao&&resp.erro);
   assert.equal((await get({...f,origem:'',tipo:'Catálogo'})).total,0);
  } else if(tipo==='Apoio de estudo') {
   assert.equal(q.opcoes.length,4);assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);const resp=await(await fetch(base+'/'+id+'/resolucao')).json();assert.deepEqual(Object.keys(resp).sort(),['erro','explicacao']);assert.ok(resp.explicacao&&resp.erro);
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
 assert.equal(imgs.size,12);
});
