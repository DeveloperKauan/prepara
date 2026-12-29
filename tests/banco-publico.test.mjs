import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {criarWeb} from '../servidor/web.mjs';

test('Banco público abre diretamente, filtra e separa enunciado de resolução',async t=>{
  const s=await criarWeb();
  t.after(()=>s.close());
  s.listen(0,'127.0.0.1');
  await once(s,'listening');
  const base='http://127.0.0.1:'+s.address().port;
  const banco=base+'/v1/questoes';
  async function ler(params={}){
    const r=await fetch(banco+'?'+new URLSearchParams(params));
    assert.equal(r.status,200);
    const d=await r.json();
    assert.doesNotMatch(JSON.stringify(d),/"(resolucao|alternativa|explicacao|validade)":/);
    return d;
  }
  const {tipos,total,questao:q}=await ler();
  const catalogo=await ler({tipo:'Catálogo'});
  assert.ok(!catalogo.filtros.origem.includes('Anulada'));
  for(const {tipo} of tipos){
    const fora=await ler({tipo,origem:'Anulada'});
    assert.equal(fora.total,0);
    assert.equal(fora.questao,null);
  }
  for(const [prova,total] of [['Enem',151],['Provão Paulista',193],['Fuvest',149],['Unicamp',578]]){
    assert.equal((await ler({tipo:'Catálogo',prova})).total,total);
  }
  assert.deepEqual(tipos.filter(x=>x.tipo!=='Somatórias').map(x=>x.total),[6437,572,108,87,1071]);
  assert.ok(tipos.find(x=>x.tipo==='Somatórias')?.total>=28);
  assert.equal(total,6437);
  assert.ok(q.texto&&q.inicio&&q.dica1&&q.dica2&&q.temResolucao);
  const r=await (await fetch(banco+'/'+q.meta.id+'/resolucao')).json();
  assert.ok(r.explicacao&&Array.from('ABCDE').includes(r.alternativa));
  assert.deepEqual((await Promise.all(['Enem','Fuvest','Provão Paulista','Unicamp','Prepara']
    .map(prova=>ler({prova})))).map(x=>x.total),[1725,736,1909,712,119]);
  const {questao:enem}=await ler({prova:'Enem',ano:2026,dia:1,caderno:'C1-Azul',idioma:'Inglês',origem:'Prova',q:1});
  assert.equal(enem.opcoesNaImagem,'ABCDE');
  assert.equal(enem.opcoes,undefined);
  assert.ok(enem.figuras.some(f=>f.inteira));
  const solucao=await (await fetch(banco+'/'+enem.meta.id+'/resolucao')).json();
  assert.ok(solucao.explicacao&&Array.from('ABCDE').includes(solucao.alternativa));
  assert.equal((await ler({origem:'Prova'})).total,6100);
  assert.equal((await ler({origem:'Prova',prova:'Unesp'})).total,1052);
  assert.equal((await ler({origem:'Prova',prova:'UEL'})).total,26);
  assert.ok((await ler()).filtros.prova.includes('UEL'));
  assert.equal((await ler({origem:'Prova',prova:'UERJ'})).total,14);
  assert.ok((await ler()).filtros.prova.includes('UERJ'));
  assert.equal((await ler({tipo:'Discursivas',prova:'UEL',ano:2027,dia:2})).total,6);
  assert.ok((await ler()).filtros.prova.includes('Unesp'));
  const originais=await ler({origem:'Prova',prova:'Unicamp'});
  assert.equal(originais.questao.meta.origem,'Prova');
  assert.equal(originais.total,579);
  const f1={prova:'Unicamp',fase:1,dia:1,origem:'Prova'};
  for(const [materia,n] of [['Biologia',58],['Química',52],['Geografia',69],['Física',55]]){
    assert.equal((await ler({...f1,materia})).total,n);
  }
  const variantes=new Set(), imagens=new Set();
  for(const [ano,caderno,numeros,dia=1,mostrarDia=false] of [
    [2017,'Q',[14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,38,40,41,43,46,47,57,60,68,69,70,72]],
    [2018,'QX',[22,23,41,42,43,44,45,46,63,67,71,72,73,77,79,83,86,87,90]],
    [2019,'W',[22,31,57,59,62,63,64,65,87,88]],[2019,'QX',[32,65,66,67]],
    [2020,'QX',[33,35,37,39,42,73]],
    [2021,'EG',[21,24,26,28,29]],
    [2022,'QX',[15,17,18,23,57,59,60,66]],
    [2023,'QZ',[30,31,32,36,46,48,49,56]],
    [2025,'QZ',[9,11,12,14,49,51,56,57,60]],
    [2026,'QX',[36,43,44,46,52,53]],
    [2021,'QZ',[50],2,true],[2026,'QX',[9,10,11,13,14],1,true]
  ])for(const numero of numeros){
    const filtro={...f1,ano,dia,caderno,q:numero};
    const {total,questao:item}=await ler(filtro);
    assert.equal(total,1);
    const credito=ano===2017&&[70,72].includes(numero)?' · Dados: IBGE':ano===2021&&numero===24?' · Dados: INPE/PRODES':'';
    assert.equal(item.meta.fonte,`Comvest · Vestibular Unicamp ${ano} · 1ª fase · ${mostrarDia?'dia '+dia+' · ':''}caderno ${caderno} · questão ${numero}`+credito);
    if(ano===2025&&numero===60)assert.equal(item.meta.materia,'Química');
    else if(({2020:[73],2021:[50],2026:[9,10,11,13,14],2017:[38,57,60],2022:[57,59,60],2023:[30,31,32,36],2025:[9,11,12,14]})[ano]?.includes(numero))assert.equal(item.meta.materia,'Física');
    else if((ano===2026&&numero===36)||(ano===2022&&numero===66))assert.equal(item.meta.materia,'Biologia');
    else if(ano>=2020)assert.equal(item.meta.materia,'Matemática');
    if(credito)assert.match(item.texto,ano===2021?/INPE/:/IBGE/);
    if(ano===2019&&caderno==='QX'&&numero===32)assert.equal(item.meta.materia,'Geografia');
    if(ano===2019&&caderno==='W'&&numero===31)assert.equal(item.meta.materia,'Biologia');
    assert.ok(item.texto&&item.inicio&&item.dica1&&item.dica2&&item.temResolucao);
    assert.equal(item.opcoes.length,4);
    const resp=await (await fetch(banco+'/'+item.meta.id+'/resolucao')).json();
    assert.equal(resp.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    assert.ok(resp.explicacao&&Array.from('ABCD').includes(resp.alternativa));
    if(ano===2019&&numero===65)variantes.add(item.meta.id);
    if(ano===2017&&numero===18)assert.deepEqual(item.figuras.map(f=>f.opcao),[undefined,'A','B','C','D']);
    if(ano===2026&&numero===13){
      assert.deepEqual(item.figuras.map(f=>f.opcao),['A','B','C','D']);
      assert.deepEqual(item.opcoes,item.figuras.map(f=>f.alt));
      assert.equal(new Set(item.figuras.map(f=>f.id)).size,4);
    }
    for(const im of item.figuras||[]){
      assert.ok(im.alt);
      assert.equal((await fetch(banco+'/imagem/'+im.id)).status,200);
      imagens.add(im.id);
    }
  }
  assert.equal((await ler({...f1,ano:2021,caderno:'QZ',q:50})).total,0);
  assert.equal(variantes.size,2);
  assert.equal(imagens.size,37);
  assert.equal((await ler({...f1,ano:2019,caderno:'QX',q:60})).total,0);
  assert.equal((await ler({origem:'Prova',prova:'Enem'})).total,1685);
  for(const [prova,ano,q,grupo] of [
    ['Enem',2022,46],['Enem',2023,90],
    ['Provão Paulista',2023,38,'Série 1; aplicação reaplicacao'],
    ['Provão Paulista',2025,18,'Série 3; aplicação principal']
  ]){
    const filtro={prova,ano,dia:1,q,...(grupo?{grupo,caderno:'V1'}:{caderno:'C1-Azul'})};
    const {total,questao:item}=await ler({...filtro,origem:'Prova'});
    assert.equal(total,1);
    assert.ok(item.meta.fonte&&item.texto&&item.inicio&&item.dica1&&item.dica2&&item.temResolucao);
    assert.equal(item.opcoes.length,5);
    const r=await (await fetch(banco+'/'+item.meta.id+'/resolucao')).json();
    assert.ok(r.explicacao&&r.erro&&Array.from('ABCDE').includes(r.alternativa));
    assert.equal(r.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    for(const tipo of ['Catálogo','Apoio de estudo'])assert.equal((await ler({...filtro,tipo})).total,0);
  }
  const semOriginais=await ler({origem:'Prova',prova:'Prepara'});
  assert.equal(semOriginais.total,0);
  assert.ok(semOriginais.filtros.origem.includes('Prova'));
  for(const [ano,esperado,cancelada,comGraficos,recortes] of [[2017,90,null,85,91],[2018,89,163,78,93],[2019,90,null,80,96],[2020,88,135,80,97],[2021,89,138,63,90],[2022,89,157,60,84],[2023,89,164,5,51],[2024,88,129,7,54],[2025,85,123,49,78]]){
    const azul={origem:'Prova',prova:'Enem',ano,dia:2,caderno:'C7-Azul'};
    const numeros=new Set();
    let graficas=0, imagens=0;
    for(let pos=1;pos<=esperado;pos++){
      const {total,questao:item}=await ler({...azul,pos});
      assert.equal(total,esperado);
      const m=item.meta;
      assert.ok(m.numero>=91&&m.numero<=180&&m.tema&&m.materia&&m.habilidade);
      assert.ok(!m.condicao&&item.inicio&&item.dica1&&item.dica2&&item.temResolucao);
      numeros.add(m.numero);
      if(item.opcoesNaImagem){
        assert.equal(item.opcoesNaImagem,'ABCDE');
        assert.ok(item.figuras.some(f=>f.inteira));
        graficas++;
      }else{
        assert.ok(item.texto&&item.opcoes.length===5&&item.opcoes.every(x=>x.trim()));
      }
      for(const f of item.figuras||[]){
        assert.ok(f.alt);
        if(ano===2019&&[130,145,161,176].includes(m.numero)&&f===item.figuras[0]){
          assert.ok(f.antes&&!f.inteira);
        }else assert.ok(f.inteira);
        const img=await fetch(banco+'/imagem/'+f.id);
        assert.equal(img.headers.get('content-type'),'image/webp');
        assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
        imagens++;
      }
      const resposta=await (await fetch(banco+'/'+m.id+'/resolucao')).json();
      assert.equal(resposta.validade,'INEP_PUBLICADO');
      assert.ok(resposta.explicacao&&Array.from('ABCDE').includes(resposta.alternativa));
    }
    assert.equal(numeros.size,esperado);
    for(const q of ['91','Q91','Questão 91','091']){
      const unica=await ler({...azul,q});
      assert.equal(unica.total,1);
      assert.equal(unica.questao.meta.numero,91);
    }
    if(cancelada)assert.equal((await ler({...azul,q:String(cancelada)})).total,0);
    assert.equal((await ler({...azul,q:String(ano)})).total,esperado);
    assert.ok(!numeros.has(cancelada));
    assert.equal(graficas,comGraficos);
    assert.equal(imagens,recortes);
    assert.equal((await ler({...azul,materia:'Matemática'})).total,cancelada?44:45);
    if(!cancelada)continue;
  }
  const c211={prova:'Provão Paulista',ano:2025,dia:1,caderno:'V1',grupo:'Série 2; aplicação extra',origem:'Prova'};
  const c211Imagens=new Set(), c211Questoes=new Map();
  for(const [numero,id,letra,visivel] of [
    [27,'5b3977c933f3a94f69','C',true],[28,'c2bfe1fdef20edc93b','E',true],
    [31,'3d02e3f3b03c948a42','C',false],[34,'372703ef197e9bfc38','A',false],
    [35,'3ef9d03ddbee56d882','B',true],[39,'77ece7f95e9831772a','B',false],
    [40,'2207b048e64e7970cb','D',true],[41,'d024301d351c12e3c6','C',true],
    [43,'b67260f84bdde06152','D',false],[47,'4b97b353f6527e6492','A',true]
  ]){
    const filtro={...c211,q:numero};
    const {total,questao:item}=await ler(filtro);
    assert.equal(total,1);
    assert.equal(item.meta.id,id);
    assert.ok(item.meta.materia&&item.meta.tema&&item.meta.fonte&&item.texto&&item.inicio&&item.dica1&&item.dica2);
    assert.equal(item.opcoes.length,5);
    assert.equal(!!item.figuras?.length,visivel);
    assert.equal((await ler({...filtro,tipo:'Catálogo',origem:''})).total,0);
    const resposta=await (await fetch(banco+'/'+id+'/resolucao')).json();
    assert.equal(resposta.alternativa,letra);
    assert.equal(resposta.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    assert.ok(resposta.explicacao&&resposta.erro);
    for(const f of item.figuras||[]){
      assert.ok(f.alt&&f.antes&&!f.inteira);
      const img=await fetch(banco+'/imagem/'+f.id);
      assert.equal(img.status,200);
      assert.equal(img.headers.get('content-type'),'image/webp');
      assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
      c211Imagens.add(f.id);
    }
    c211Questoes.set(numero,item);
  }
  assert.equal(c211Imagens.size,5);
  assert.equal(c211Questoes.get(27).figuras[0].id,c211Questoes.get(28).figuras[0].id);
  for(const numero of [36,38,48]){
    assert.equal((await ler({...c211,q:numero})).total,0);
    assert.equal((await ler({...c211,q:numero,tipo:'Catálogo',origem:''})).total,1);
  }
  // Provão: 21 ocorrências originais fornecidas pelo titular, chaves não definitivas.
  const prov21Imagens=new Set(), prov21Questoes=new Map();
  for(const [ano,grupo,dia,numero,id,letra,nfig] of [
    [2023,"Série 1; aplicação principal",1,37,"3085a46c3ac4b836c0","E",0],
    [2023,"Série 2; aplicação reaplicacao",2,3,"85364c6a9547e0da94","E",0],
    [2024,"Série 2; aplicação extra",1,40,"c999d19f2c3abc645f","B",0],
    [2024,"Série 2; aplicação principal",1,35,"54b3b2ba2ec50e55b2","A",0],
    [2024,"Série 2; aplicação principal",1,36,"579596b62d634c5ee2","E",0],
    [2024,"Série 2; aplicação principal",1,37,"a787a68f48c124bdb6","C",0],
    [2024,"Série 2; aplicação principal",1,40,"97ef50dbb8f1954be4","A",0],
    [2024,"Série 2; aplicação principal",1,44,"006e05a7238e86b6d6","B",0],
    [2024,"Série 3; aplicação principal",1,35,"b968756a2e14916984","A",0],
    [2024,"Série 3; aplicação principal",1,37,"b7486fe22f10fb1fc4","E",0],
    [2024,"Série 3; aplicação principal",1,38,"a8c16421d37bf6eedb","E",0],
    [2025,"Série 1; aplicação extra",1,28,"36bdd22a8582672aae","D",0],
    [2025,"Série 1; aplicação extra",1,35,"15717c39c27f4c9662","A",0],
    [2025,"Série 2; aplicação principal",1,31,"537363073599380e49","A",0],
    [2025,"Série 2; aplicação principal",1,48,"43fb9259fb3ced0282","D",0],
    [2025,"Série 3; aplicação principal",1,41,"73eecde43b3f24e8f9","D",0],
    [2024,"Série 3; aplicação extra",1,33,"27f6ae915b2c088d9c","B",1],
    [2024,"Série 3; aplicação principal",1,43,"b56aa15850662240df","D",2],
    [2025,"Série 1; aplicação extra",1,26,"67f90a42c899903e2e","B",6],
    [2025,"Série 1; aplicação extra",1,34,"e4cac1e509ae45e58e","D",1],
    [2025,"Série 3; aplicação extra",1,31,"6b3cffef20797eef2b","E",1],
  ]){
    const filtro={prova:'Provão Paulista',ano,grupo,dia,caderno:'V1',q:numero,origem:'Prova'};
    const {total,questao:item}=await ler(filtro);
    assert.equal(total,1);
    assert.equal(item.meta.id,id);
    assert.ok(item.meta.materia&&item.meta.tema&&item.meta.fonte&&item.texto&&item.inicio&&item.dica1&&item.dica2&&item.temResolucao);
    assert.equal(item.opcoes.length,5);
    assert.equal(item.figuras?.length||0,nfig);
    assert.equal((await ler({...filtro,tipo:'Catálogo',origem:''})).total,0);
    const resposta=await (await fetch(banco+'/'+id+'/resolucao')).json();
    assert.equal(resposta.alternativa,letra);
    assert.equal(resposta.validade,'DEFINITIVIDADE_NAO_CONFIRMADA');
    assert.ok(resposta.explicacao&&resposta.erro);
    for(const f of item.figuras||[]){
      assert.ok(f.alt&&!f.inteira);
      const img=await fetch(banco+'/imagem/'+f.id);
      assert.equal(img.status,200);
      assert.equal(img.headers.get('content-type'),'image/webp');
      assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
      prov21Imagens.add(f.id);
    }
    prov21Questoes.set(id,item);
  }
  assert.equal(prov21Imagens.size,11);
  const q26=prov21Questoes.get('67f90a42c899903e2e');
  assert.ok(q26.figuras[0].antes&&!q26.figuras[0].opcao);
  assert.deepEqual(q26.figuras.slice(1).map(f=>f.opcao),['A','B','C','D','E']);
  assert.deepEqual(q26.opcoes,q26.figuras.slice(1).map(f=>f.alt));
  assert.equal(prov21Questoes.get('b56aa15850662240df').figuras.length,2);
  assert.ok(prov21Questoes.get('b56aa15850662240df').figuras.every(f=>f.antes));
  assert.ok(prov21Questoes.get('6b3cffef20797eef2b').figuras[0].antes);
  const sp={prova:'Provão Paulista',ano:2025,dia:2,caderno:'V1',origem:'Prova'};
  for(const [ano,grupo,numeros] of [
    [2026,'Série 1; aplicação extra',[34,36]],
    [2026,'Série 2; aplicação principal',[7,18,25,30,31,33]],[2026,'Série 2; aplicação extra',[40]],
    [2026,'Série 3; aplicação principal',[23,25,26,28,33,41]],[2026,'Série 3; aplicação extra',[27]],
    [2024,'Série 1; aplicação principal',[29,35,37,41,42]],[2024,'Série 1; aplicação extra',[32]],
    [2024,'Série 2; aplicação principal',[25,31,42]],[2024,'Série 2; aplicação extra',[16,17,31]],
    [2024,'Série 3; aplicação principal',[23,26,27,30]],[2024,'Série 3; aplicação extra',[24,30]],
    [2025,'Série 1; aplicação principal',[11,42]],[2025,'Série 1; aplicação extra',[12]],
    [2025,'Série 2; aplicação principal',[10,15,23,30,32,37,39,41]],[2025,'Série 2; aplicação extra',[12,30,40]],
    [2025,'Série 3; aplicação principal',[2,10,21,23,30,32,42]],[2025,'Série 3; aplicação extra',[29,34,36]]
  ]){
    for(const numero of numeros){
      const {total,questao:item}=await ler({...sp,ano,grupo,q:String(numero)});
      assert.equal(total,1);
      assert.equal(item.meta.grupo,grupo);
      assert.equal(item.meta.numero,numero);
      assert.ok(item.meta.materia&&item.meta.tema&&item.inicio&&item.dica1&&item.dica2);
      assert.equal(item.opcoesNaImagem,'ABCDE');
      assert.ok(item.figuras[0].inteira&&item.figuras[0].alt);
      const img=await fetch(banco+'/imagem/'+item.figuras[0].id);
      assert.equal(img.headers.get('content-type'),'image/webp');
      assert.ok((await img.arrayBuffer()).byteLength>500);
      const r=await (await fetch(banco+'/'+item.meta.id+'/resolucao')).json();
      assert.ok(r.explicacao&&Array.from('ABCDE').includes(r.alternativa));
      assert.equal(r.validade,ano===2026?'PRELIMINAR_NAO_DEFINITIVA':'PROVISORIA');
    }
  }
  for(const q of ['5','34']){
    const params={...sp,grupo:'Série 2; aplicação principal',q};
    assert.equal((await ler(params)).total,0);
    assert.equal((await ler({...params,tipo:'Catálogo',origem:''})).total,0);
  }
  for(const [ano,grupo,q] of [
    ...['28','29','42'].map(n=>[2024,'Série 2; aplicação extra',n]),
    [2026,'Série 1; aplicação extra','11'],[2026,'Série 2; aplicação principal','29'],[2026,'Série 3; aplicação extra','23']
  ]){
    const params={...sp,ano,grupo,q};
    assert.equal((await ler(params)).total,0);
    const {questao:item}=await ler({...params,tipo:'Apoio de estudo'});
    assert.ok(item.figuras[0].inteira&&item.temResolucao&&item.dica2);
    const r=await (await fetch(banco+'/'+item.meta.id+'/resolucao')).json();
    assert.ok(r.explicacao&&!r.alternativa);
  }
  const ingles=await ler({prova:'Enem',ano:2026,idioma:'Inglês'});
  assert.ok(ingles.total>0&&ingles.questao.meta.idioma==='Inglês');
  const matematica=await ler({prova:'Enem',materia:'Matemática',ano:2026});
  assert.ok(matematica.total>0&&matematica.questao.meta.materia==='Matemática');
  const img=await fetch(banco+'/imagem/'+enem.figuras[0].id);
  assert.equal(img.headers.get('content-type'),'image/webp');
  assert.equal(Buffer.from(await img.arrayBuffer()).toString('ascii',8,12),'WEBP');
  assert.equal((await ler({prova:'Unicamp'})).questao.opcoes.length,4);
  assert.equal((await ler({origem:'Modelo autoral'})).total,337);
  assert.equal((await ler({q:'razao e aproximacao decimal'})).questao.meta.id,q.meta.id);
  assert.notEqual((await ler({pos:2})).questao.meta.id,q.meta.id);
  assert.equal((await ler({ano:1500})).questao,null);
  const uni=await ler({tipo:'Discursivas',prova:'Unicamp'});
  assert.equal(uni.total,316);
  for(const [ano,dia,caderno,numeros] of [
    [2018,2,'COMUM',[13,14,15,16]],[2019,2,'COMUM',[9,11,12]],
    [2018,3,'COMUM',[4,7,8]],[2019,3,'COMUM',[3,7,8,15]],
    [2025,2,'CET',[3,4,6,7,8,9,10,13]],[2026,2,'CBS',[4,6]]
  ])for(const numero of numeros){
    const {total,questao:doc}=await ler({tipo:'Discursivas',prova:'Unicamp',origem:'Prova',fase:2,ano,dia,caderno,q:numero});
    assert.equal(total,1);
    if(ano>=2025)continue;
    assert.ok(doc.meta.fonte.includes('Comvest · Vestibular Unicamp '+ano));
    assert.equal(doc.figuras.length,1);
    const [img]=doc.figuras;
    assert.ok(img.inteira&&img.alt);
    const r=await fetch(banco+'/imagem/'+img.id);
    assert.equal(r.headers.get('content-type'),'image/webp');
    assert.ok((await r.arrayBuffer()).byteLength>500);
    assert.equal(doc.temResolucao,false);
    assert.deepEqual(doc.partes.map(p=>p.rotulo),['a','b']);
    for(const [i,p] of doc.partes.entries()){
      assert.ok(p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
      const sol=await (await fetch(banco+'/'+doc.meta.id+'/resolucao/'+i)).json();
      assert.deepEqual(Object.keys(sol).sort(),['erro','explicacao']);
      assert.ok(sol.explicacao&&sol.erro);
    }
  }
  const idsComum=new Set(), figurasComum=new Set();
  for(const [dia,numeros] of [[2,[13,14,15,16,17,18]],[3,[2,5,6,7,9,11,13,14,15,16,17,18]]]){
    const filtro={tipo:'Discursivas',prova:'Unicamp',ano:2017,fase:2,dia,caderno:'COMUM',origem:'Prova'};
    for(const numero of numeros){
      const {total,questao:item}=await ler({...filtro,q:numero});
      assert.equal(total,1);
      assert.equal(item.meta.dia,dia);
      assert.equal(item.meta.numero,numero);
      assert.ok(item.meta.fonte.includes('Comvest')&&item.texto&&item.meta.tema);
      idsComum.add(item.meta.id);
      assert.deepEqual(item.partes.map(p=>p.rotulo),['a','b']);
      assert.equal(item.temResolucao,false);
      const caminho=banco+'/'+item.meta.id+'/resolucao';
      assert.equal((await fetch(caminho)).status,404);
      for(const [i,p] of item.partes.entries()){
        assert.ok(p.texto&&p.inicio&&p.dica1&&p.dica2&&p.temResolucao);
        const r=await (await fetch(caminho+'/'+i)).json();
        assert.deepEqual(Object.keys(r).sort(),['erro','explicacao']);
        assert.ok(r.explicacao&&r.erro);
      }
      for(const fig of item.figuras||[]){
        assert.ok(fig.alt);
        assert.equal((await fetch(banco+'/imagem/'+fig.id)).headers.get('content-type'),'image/webp');
        figurasComum.add(fig.id);
      }
    }
  }
  assert.equal(idsComum.size,18);
  assert.equal(figurasComum.size,10);
  for(let numero=1;numero<=6;numero++){
    const consulta={tipo:'Discursivas',prova:'Unicamp',ano:2023,fase:2,dia:2,caderno:'CET',origem:'Prova',q:numero};
    const {total,questao:doc}=await ler(consulta);
    assert.equal(total,1);
    assert.equal(doc.meta.numero,numero);
    assert.ok(doc.meta.fonte&&doc.meta.tema&&doc.texto);
    assert.deepEqual(doc.partes.map(p=>p.rotulo),['a','b']);
    assert.equal(doc.temResolucao,false);
    if(numero===1){
      const figura=await fetch(banco+'/imagem/'+doc.figuras[0].id);
      assert.equal(figura.headers.get('content-type'),'image/webp');
      assert.ok((await figura.arrayBuffer()).byteLength>500);
    }
    for(const [idx,item] of doc.partes.entries()){
      assert.ok(item.texto&&item.inicio&&item.dica1&&item.dica2&&item.temResolucao);
      const resp=await (await fetch(banco+'/'+doc.meta.id+'/resolucao/'+idx)).json();
      assert.ok(resp.explicacao&&!resp.alternativa);
    }
  }
  assert.deepEqual(uni.questao.partes.map(p=>p.rotulo),['a','b']);
  const integral=await ler({tipo:'Discursivas',prova:'Unicamp',ano:2018,fase:2,dia:2,caderno:'COMUM',q:13});
  assert.ok(integral.questao.figuras.some(im=>im.inteira));
  const url=banco+'/'+uni.questao.meta.id+'/resolucao/';
  assert.ok((await (await fetch(url+'0')).json()).explicacao);
  assert.equal((await fetch(url+'2')).status,404);
  const cat=await ler({tipo:'Catálogo'});
  assert.equal(cat.questao.temResolucao,false);
  for(const path of ['/servidor/questoes/enem-1.json','/v1/questoes/'+cat.questao.meta.id+'/resolucao','/banco-privado-d1.js'])
    assert.equal((await fetch(base+path)).status,404);
  assert.equal((await fetch(banco+'?pos=0')).status,400);
  assert.equal((await fetch(banco,{method:'POST'})).status,405);
});
