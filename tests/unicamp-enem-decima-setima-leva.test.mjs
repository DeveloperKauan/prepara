import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';
test('Unicamp e Enem: nova leva com Questões, imagens, resolução e discursivas sem nota',async t=>{
 const server=await criarWeb();t.after(()=>server.close());server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+'/v1/questoes';
 const get=async(p)=>{const r=await fetch(base+'?'+new URLSearchParams(p));assert.equal(r.status,200);return await r.json();};
 const imgs=new Set();
 for(const [id,tipo,prova,ano,fase,dia,caderno,numero,letra,figs,raster,formato,idioma] of [["0a91efd1f0409fbc76","Objetivas","Unicamp",2020,1,1,"QX",82,"B",[],null,null,null],["ec01fdbdb82b3c8c6f","Objetivas","Unicamp",2020,1,1,"QX",83,"D",[],null,null,null],["bde9ca52760ac69e90","Objetivas","Unicamp",2020,1,1,"QX",84,"B",[],null,null,null],["45b966534322254d39","Objetivas","Unicamp",2020,1,1,"QX",85,"A",[],null,null,null],["926626cf36c570b99d","Objetivas","Unicamp",2020,1,1,"QX",87,"C",[],null,null,null],["797f82fd1540afce80","Objetivas","Unicamp",2020,1,1,"QX",88,"C",[],null,null,null],["ae491d01a05c6977e7","Objetivas","Unicamp",2020,1,1,"QX",89,"D",[],null,null,null],["a6cd646200cea859b1","Objetivas","Unicamp",2021,1,1,"EG",19,"D",[],null,null,null],["9bb53da38824ace53e","Objetivas","Unicamp",2023,1,1,"QZ",71,"B",[],null,null,null],["de5084be8477cd2c80","Objetivas","Unicamp",2027,1,1,"Q/Y",60,"C",[],null,null,null],["27ad4ea15e4e1b506a","Objetivas","Unicamp",2026,1,1,"Q/X",54,"B",[],null,null,null],["41f7d34ce03dddf0d2","Objetivas","Unicamp",2026,1,1,"Q/X",55,"A",[],null,null,null],["ef47f6b0c1171a5c66","Objetivas","Unicamp",2026,1,1,"Q/X",56,"C",[],null,null,null],["23cb257975a1a2f6f9","Objetivas","Unicamp",2026,1,1,"Q/X",60,"B",[],null,null,null],["14272a9fb7f64876db","Objetivas","Unicamp",2026,1,1,"Q/X",61,"D",[],null,null,null],["3a64aca8e4d40fdc96","Objetivas","Unicamp",2026,1,1,"Q/X",62,"A",[],null,null,null],["215e57407270da145b","Objetivas","Unicamp",2026,1,1,"Q/X",63,"B",[],null,null,null],["77fdab5b247f4670ea","Objetivas","Unicamp",2020,1,1,"QX",23,"A",[],null,null,null],["c8095f980786d3a50e","Objetivas","Unicamp",2020,1,1,"QX",24,"D",[],null,null,null],["19c49301096f25a4e3","Objetivas","Unicamp",2020,1,1,"QX",27,"C",[],null,null,null],["32fe9aa28919548b89","Objetivas","Unicamp",2020,1,1,"QX",29,"B",[],null,null,null],["2e6082b39a875de657","Objetivas","Unicamp",2020,1,1,"QX",30,"B",[],null,null,null],["1174d8dec0dd066b02","Objetivas","Unicamp",2020,1,1,"QX",31,"C",[],null,null,null],["63e959c160aab94bfe","Objetivas","Unicamp",2020,1,1,"QX",70,"A",["12c7ed42c18413031b5f50bf","db654e6c0d6a1aafc1bf3dfc","df58b0c6cba441bfbf7f33cc","e43779eef6afee4c36a71200"],null,null,null],["997d84f38083518176","Objetivas","Unicamp",2020,1,1,"QX",74,"A",["3cca15ca8b4cbb29516ee892"],null,null,null],["9b6c27015714078fee","Objetivas","Unicamp",2020,1,1,"QX",86,"D",["001e60719dfb76bc9ff1c08e"],null,null,null],["dc583d56a533c9f4d4","Objetivas","Unicamp",2018,1,1,"QX",35,"C",["d5724166ee19d8390f50228b"],null,null,null],["eae7de6957083b90bb","Objetivas","Unicamp",2026,1,1,"Q/X",57,"A",["169c1ed38e3e6713e1daa579"],null,null,null],["8364e98f8226c638e4","Objetivas","Unicamp",2026,1,1,"Q/X",58,"D",["ee5244075333f029b350f10b"],null,null,null],["9e58875e6680999a4d","Objetivas","Unicamp",2026,1,1,"Q/X",59,"C",["aff3fe523d83d7042f164b1e"],null,null,null],["8c59087261dbe5b79f","Objetivas","Unicamp",2020,1,1,"QX",25,"D",["7867fb297ba88b757b59c925"],null,null,null],["edb4e209e57f90c1c2","Objetivas","Unicamp",2020,1,1,"QX",26,"D",["ba316ee880e02efb80c81eab"],null,null,null],["66831b93a1dd2a272c","Objetivas","Unicamp",2020,1,1,"QX",28,"A",["3273faf0a11456ac0a39f8dc"],null,null,null],["8263910e0f8e3c2a5a","Objetivas","Unicamp",2019,1,1,"QX",72,"D",[],null,null,null],["c9701d9d4dc4eb84eb","Objetivas","Unicamp",2019,1,1,"QX",74,"B",[],null,null,null],["f098a89744730b1952","Objetivas","Unicamp",2019,1,1,"QX",75,"C",[],null,null,null],["3835c000a9324a408b","Objetivas","Unicamp",2019,1,1,"QX",76,"A",[],null,null,null],["a023946f36817871bf","Objetivas","Unicamp",2019,1,1,"QX",77,"A",[],null,null,null],["86b28c7483ec10bbd5","Objetivas","Unicamp",2019,1,1,"QX",80,"D",[],null,null,null],["e3709029f9aad76ccf","Objetivas","Unicamp",2019,1,1,"QX",81,"A",[],null,null,null],["f671abbaa6422568e0","Objetivas","Unicamp",2019,1,1,"QX",56,"B",[],null,null,null],["eb9fbc021653bc8e08","Objetivas","Unicamp",2019,1,1,"QX",57,"C",[],null,null,null],["960ee169f57ca91611","Objetivas","Unicamp",2019,1,1,"QX",73,"B",["de9f000d158772c89626d54f"],null,null,null]]){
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
 assert.equal(imgs.size,14);
});
