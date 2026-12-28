import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["7a5135bc9d598a6203","Objetivas","Unicamp",2019,1,1,"QX",19,"A",[],null,null,null],["3f8a2f20dbb6b5556b","Objetivas","Unicamp",2019,1,1,"QX",21,"A",[],null,null,null],["e9f89df142e6085f9a","Objetivas","Unicamp",2019,1,1,"QX",40,"B",[],null,null,null],["a93c9f75ea56e9739b","Objetivas","Unicamp",2019,1,1,"QX",51,"D",[],null,null,null],["9946aac57a32cb25f4","Objetivas","Unicamp",2019,1,1,"QX",58,"D",[],null,null,null],["0157d5d49a5e309e82","Apoio de estudo","Unicamp",2019,1,1,"QX",22,null,["01d68162e1f429168f5a6106"],null,null,null],["9f871d96c4e8745b67","Objetivas","Unicamp",2019,1,1,"QX",23,"C",["7707fa69be3dc2c780a9ec49"],null,null,null],["bacb804a496a391f73","Objetivas","Unicamp",2019,1,1,"QX",37,"D",["42799f63341e5b3cde5e541f"],null,null,null],["c2363336b6ff266227","Objetivas","Unicamp",2019,1,1,"QX",39,"B",["bb08c524e43910f87c9122c7"],null,null,null],["d9cfad13e2e16b1d42","Objetivas","Unicamp",2019,1,1,"QX",41,"D",["4e1e32465800be4f2757aad0"],null,null,null],["5cc158e8baba4a120c","Objetivas","Unicamp",2019,1,1,"QX",42,"A",["4e1e32465800be4f2757aad0","d591b0a716fb52fd1c7b06e8"],null,null,null],["ced96c5f451286093c","Objetivas","Unicamp",2019,1,1,"QX",49,"B",["f59b0a74cfe9f8c589bf433b"],null,null,null],["848f7423c7a501dcd2","Objetivas","Unicamp",2018,1,1,"QX",21,"C",["b40f7fcb38de238c285c10b7","f5f93f14a003d493bdd7f347","e4841d6ca2b1199dffaf03b5","eabe5d490602fde119ec278b","3ad931431c31db1a8844c4c3"],null,null,null],["53626c36fdd30452fa","Objetivas","Unicamp",2019,1,1,"QX",63,"B",["f767d9300fb3006aff20f59e","9dc1dcfeb830329177d8e1e3","68fa4e2c19b08a112a9ab39f","6a74b152a3abcd447bfa26f9"],null,null,null],["824f8f793401a1c660","Objetivas","Unicamp",2017,1,1,"Q",36,"A",[],null,null,null],["032ecf0cfc9d75e2db","Objetivas","Unicamp",2017,1,1,"Q",37,"C",[],null,null,null],["6afb46abed0e72c802","Objetivas","Unicamp",2017,1,1,"Q",76,"D",[],null,null,null],["0ae7a307146c1a27ed","Objetivas","Unicamp",2017,1,1,"Q",78,"C",[],null,null,null],["4f2f049147d82ec3e5","Objetivas","Unicamp",2017,1,1,"Q",80,"D",[],null,null,null],["0867bb15fdc3519c67","Objetivas","Unicamp",2017,1,1,"Q",83,"B",[],null,null,null],["3874fea56609fc7afe","Objetivas","Unicamp",2017,1,1,"Q",77,"B",["4a5f1572d6cc2d94b32995b0","65e305ed81d28d92e24f8bd2","80d94846db242fb42f5a2314","717c8ce85a8d21c710c1240f"],null,null,null],["e658f946d551d814c0","Objetivas","Unicamp",2017,1,1,"Q",79,"B",["0a1ffafbf1079c7d8ebc495e"],null,null,null],["44b9d2ca72ec2d919c","Objetivas","Enem",2020,null,1,"C1-Azul",11,"B",[],null,null,null],["847180274ed84dbb43","Objetivas","Enem",2020,null,1,"C1-Azul",13,"E",[],null,null,null],["9db7771eeba30f3627","Objetivas","Enem",2020,null,1,"C1-Azul",18,"A",[],null,null,null],["f8c5e2feee52ffb72b","Objetivas","Enem",2020,null,1,"C1-Azul",20,"D",[],null,null,null],["f34e9bf8c29fbb9757","Objetivas","Enem",2020,null,1,"C1-Azul",36,"D",[],null,null,null],["9193b1d1c8052394d7","Objetivas","Enem",2020,null,1,"C1-Azul",43,"D",[],null,null,null],["7ea992a63a8cb594fe","Objetivas","Enem",2020,null,1,"C1-Azul",8,"A",[],null,null,null],["efb8c817938d09b080","Objetivas","Enem",2020,null,1,"C1-Azul",5,"E",[],null,null,"Espanhol"],["7d114d6a4ffa53ac3a","Objetivas","Enem",2021,null,1,"C1-Azul",15,"D",[],null,null,null],["efffc704b50be60174","Objetivas","Enem",2021,null,1,"C1-Azul",23,"B",[],null,null,null],["cdab58d398fda05923","Objetivas","Enem",2021,null,1,"C1-Azul",45,"C",[],null,null,null],["9786c7e971a4dcb741","Objetivas","Enem",2021,null,1,"C1-Azul",3,"E",[],null,null,"Espanhol"],["9676493397eab67ab0","Objetivas","Enem",2020,null,1,"C1-Azul",22,"A",["5b35fc20374091653cf93021"],null,null,null],["d981977b667e741da6","Objetivas","Enem",2020,null,1,"C1-Azul",26,"D",["16551a6223dc6accc3f5dd75"],"ABCDE",null,null],["0ee1dac7bab3069183","Objetivas","Enem",2020,null,1,"C1-Azul",30,"B",["76e908f0f8d12179f188bf9f"],"ABCDE",null,null],["693202c744de1f0e2d","Objetivas","Enem",2020,null,1,"C1-Azul",44,"B",["c3e0d86b4b0d0db76fd75c7d"],null,null,null]]){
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
 assert.equal(imgs.size,25);
});
