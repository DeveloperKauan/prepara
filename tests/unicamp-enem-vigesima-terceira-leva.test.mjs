import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["7eeb3c5765ed9fdae2","Objetivas","Unicamp",2020,1,1,"QX",57,"C",[],null,null,null],["8dfe66b312c803a631","Objetivas","Unicamp",2020,1,1,"QX",58,"D",[],null,null,null],["e4a5eac107f6b42f44","Objetivas","Unicamp",2020,1,1,"QX",60,"C",[],null,null,null],["9eb680c3ce11efdb11","Objetivas","Unicamp",2020,1,1,"QX",61,"D",[],null,null,null],["8e652d0f778f3c2d0d","Objetivas","Unicamp",2020,1,1,"QX",62,"B",[],null,null,null],["944a0b2343aeff3fb7","Objetivas","Unicamp",2020,1,1,"QX",63,"C",[],null,null,null],["a8f65ff08e80a4e2e6","Objetivas","Unicamp",2020,1,1,"QX",68,"B",[],null,null,null],["c8072830ed1ecd367d","Objetivas","Unicamp",2020,1,1,"QX",80,"D",[],null,null,null],["96ba86ccf72b26191d","Objetivas","Unicamp",2020,1,1,"QX",64,"D",["a87badae07a24b5ea9e12a63"],null,null,null],["a3d508295f4d2246c0","Objetivas","Unicamp",2020,1,1,"QX",67,"B",["5abe58a923a582acf89c995c"],null,null,null],["f242a40660a8f120ee","Objetivas","Unicamp",2020,1,1,"QX",2,"A",["f475e737e832351224efc025"],null,null,null],["11e745203d46e98934","Objetivas","Unicamp",2020,1,1,"QX",3,"A",["15c8d5f829699bae517797cd"],null,null,null],["d315131270c5cc1540","Objetivas","Unicamp",2020,1,1,"QX",4,"B",["8e9e11963c41099421e0274b"],null,null,null],["b17fba8be1726ccf44","Objetivas","Unicamp",2020,1,1,"QX",5,"C",["58d38b6fa35290adde4d8897"],null,null,null],["5bf89c50703d75ca60","Objetivas","Unicamp",2020,1,1,"QX",6,"D",["0c6198b6280cca9833ff26c7"],null,null,null],["ce4b9e095890916047","Objetivas","Unicamp",2020,1,1,"QX",7,"C",["2a3d657c95eb92d121624170"],null,null,null],["f63221558396705f26","Objetivas","Unicamp",2024,1,1,"QY",48,"D",[],null,null,null],["d8028c106801b13e78","Objetivas","Unicamp",2024,1,1,"QY",50,"B",[],null,null,null],["83da9932c761476966","Objetivas","Unicamp",2024,1,1,"QY",51,"D",[],null,null,null],["d0693c6fe533b144a1","Objetivas","Unicamp",2024,1,1,"QY",52,"C",[],null,null,null],["b3d15f7cfa3f730938","Objetivas","Unicamp",2024,1,1,"QY",53,"C",[],null,null,null],["2637804dec218eb618","Objetivas","Unicamp",2024,1,1,"QY",49,"C",["ffc3dd3f344d2a1674dd5349"],null,null,null],["6cf5717bcaf5a371a9","Objetivas","Unicamp",2021,1,2,"QZ",2,"B",[],null,null,null],["bd9290aa7473fa55d2","Objetivas","Unicamp",2021,1,2,"QZ",3,"D",[],null,null,null],["9720e4204fd726c6c7","Objetivas","Unicamp",2021,1,2,"QZ",4,"B",[],null,null,null],["9ac7d5824fd302da12","Objetivas","Unicamp",2021,1,2,"QZ",5,"B",[],null,null,null],["da8fbc6e4843363829","Objetivas","Unicamp",2021,1,2,"QZ",6,"B",[],null,null,null],["4ffebce4706d8ce4ed","Objetivas","Unicamp",2021,1,2,"QZ",7,"D",[],null,null,null],["bad97a2a24e7e4878b","Objetivas","Unicamp",2021,1,2,"QZ",8,"A",[],null,null,null],["401abf88871c1b5365","Objetivas","Unicamp",2021,1,2,"QZ",9,"B",[],null,null,null],["7cd0092506a14dca43","Objetivas","Unicamp",2021,1,2,"QZ",11,"C",[],null,null,null],["341a801ddcff156ae4","Objetivas","Unicamp",2021,1,2,"QZ",12,"B",[],null,null,null]]){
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
 assert.equal(imgs.size,9);
});
