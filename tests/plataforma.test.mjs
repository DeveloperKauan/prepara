import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,rm} from 'node:fs/promises';
import {criarWeb} from '../servidor/web.mjs';

test('área de estudos com SQLite privado, duas contas e banco real',async t=>{
  const pasta=await mkdtemp(join(tmpdir(),'prepara-app-'));
  const origem='https://prepara.example';
  const arquivo=join(pasta,'estudo.sqlite');
  let envios=0,servidor,base;
  const iniciar=async()=>{
    servidor=await criarWeb({plataforma:{arquivo,origem,tutor:async()=>{envios++;return 'Dica externa';}}});
    servidor.listen(0,'127.0.0.1');
    await once(servidor,'listening');
    base='http://127.0.0.1:'+servidor.address().port;
  };
  const fechar=()=>new Promise(ok=>servidor.close(ok));
  t.after(async()=>{if(servidor?.listening)await fechar();await rm(pasta,{recursive:true,force:true});});
  await iniciar();
  const cliente=()=>{
    let cookie='';
    return async (rota,body,status=200,origin=origem)=>{
      const url=base+'/v1/'+(['perfil','hoje'].includes(rota)?'':'app/')+rota;
      const r=await fetch(url,{method:body?(rota==='perfil'?'PUT':'POST'):'GET',
        headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
      const v=await r.json();
      assert.equal(r.status,status,rota+' '+(v.erro||''));
      assert.equal(r.headers.get('cache-control'),'no-store');
      if(r.headers.has('set-cookie')){
        const c=r.headers.get('set-cookie');
        assert.match(c,/HttpOnly.*SameSite=Lax.*Secure/);cookie=c.split(';')[0];
      }
      return v;
    };
  };
  const ana=cliente(),bia=cliente(),outra=cliente();
  const conta={usuario:'ana',senha:randomUUID()};
  await ana('progresso',undefined,401);
  await ana('cadastrar',conta,403,'https://outra.example');
  const {codigo}=await ana('cadastrar',conta);
  await bia('cadastrar',{usuario:'bia',senha:randomUUID()});
  await outra('entrar',conta);
  await t.test('revisão e titularidade do perfil',async()=>{
    const dados={versao:0,perfil:{nome:'Ana',provas:['fuvest'],trilha:'tech',onboardingConcluido:true}};
    await ana('perfil',dados);
    await outra('perfil',dados,409);
    assert.equal((await outra('hoje')).nome,'Ana');
    assert.equal((await bia('perfil')).perfil,null);
    assert.equal((await ana('progresso')).plano[0].titulo.includes('Fuvest'),true);
  });
  await t.test('correção no servidor, repetição, revisão e XP sem duplicação',async()=>{
    const {questao}=await (await fetch(base+'/v1/questoes')).json();
    const id=questao.meta.id;
    const {alternativa}=await (await fetch(base+'/v1/questoes/'+id+'/resolucao')).json();
    const d={id,operacao:randomUUID(),escolha:alternativa==='A'?'B':'A',acerto:true};
    await ana('favorito',{id,ativo:true});
    assert.equal((await ana('responder',d)).acerto,false);
    await ana('responder',d);
    const p=await ana('progresso');
    assert.equal(p.total,1);assert.equal(p.erros[0].id,id);assert.equal(p.favoritas[0].id,id);
    await ana('responder',{...d,escolha:alternativa},409);
    for(let i=0;i<2;i++)await ana('responder',{id,operacao:randomUUID(),escolha:alternativa});
    for(let i=0;i<2;i++)await ana('aula',{id:'porcentagem',resposta:'96'});
    const fim=await ana('progresso');
    assert.equal(fim.xp,30);assert.equal(fim.erros.length,0);assert.equal(fim.ofensiva,1);
    assert.equal((await bia('progresso')).total,0);
  });
  await t.test('redações privadas e revisão local ou externa optativa',async()=>{
    const d={tema:'Educação',texto:'Uma frase de exemplo.'};
    const r=await ana('salvar-redacao',d);
    assert.equal(r.revisao.palavras,4);
    await bia('redacao',{id:r.id},404);
    await bia('salvar-redacao',{...r,...d},409);
    await ana('salvar-redacao',{...r,...d,texto:'Texto atualizado.'});
    assert.equal((await ana('redacao',{id:r.id,versao:1})).texto,d.texto);
    assert.equal((await ana('redacao',{id:r.id})).texto,'Texto atualizado.');
    await bia('redacao',{id:r.id,versao:1},404);
    await ana('salvar-redacao',{...r,...d},409);
    await ana('mico',{pergunta:'Revisar',redacao:d.texto});
    assert.equal(envios,0);
    assert.equal((await ana('mico',{pergunta:'Como revisar?',usarIA:true})).ia,true);
    assert.equal(envios,1);
  });
  await t.test('grupo por convite, comentário, ranking e moderação',async()=>{
    const {id:grupo}=await ana('criar-grupo',{nome:'Turma'});
    await bia('mural',{grupo},404);
    const {convite}=await ana('mural',{grupo});
    await bia('participar',{convite});
    const post=await ana('publicar',{grupo,texto:'Olá'});
    assert.equal(post.ranking[0].xp,30);
    const id=post.mensagens[0].id;
    const resposta=await bia('publicar',{grupo,pai:id,texto:'Oi'});
    assert.equal(resposta.convite,null);assert.equal(resposta.mensagens.length,2);
    await bia('remover',{grupo,id},404);
    assert.equal((await ana('remover',{grupo,id})).mensagens.length,0);
    await bia('sair-grupo',{grupo});await bia('mural',{grupo},404);
  });
  await t.test('persistência, código de uso único e revogação',async()=>{
    await fechar();await iniciar();
    assert.equal((await ana('progresso')).xp,30);
    const dados={...conta,codigo,senha:randomUUID()};
    const novo=await ana('recuperar',dados);
    assert.notEqual(novo.codigo,codigo);
    await outra('perfil',undefined,401);
    await outra('recuperar',dados,401);
    await outra('entrar',conta,401);
    await ana('sair',{});
    assert.equal((await ana('sessao')).usuario,null);
  });
});
